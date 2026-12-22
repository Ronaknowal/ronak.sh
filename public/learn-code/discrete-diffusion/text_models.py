"""Masked diffusion against next-token prediction on real text, 27 characters, windows of 64.

Same network size, same windows, same number of steps, same rule for choosing the checkpoint
(best score on half of the tune split's windows). The next-token score is an exact likelihood; the masked score
is an upper bound on -log2 p, estimated by hiding every number of characters from 1 to 64.
Writes text-results.json and text-next.pt, text-masked.pt, text-masked-long.pt (seed 0). Every finished network is
kept in runs/ and reused. "python text_models.py next 0" (model, seed) trains one network only: the
five networks of the lesson were trained that way, in separate processes, and this program then
loaded them and printed the table. "masked-long" is the masked model with three times the steps,
one seed.
"""
import json
import math
import sys
import time
from pathlib import Path

import torch
import torch.nn.functional as F

from d3_core import TokenNet, masked_bound_bits, masked_loss, next_token_bits, next_token_loss, parameters

torch.set_num_threads(1)
CHARS, L = " abcdefghijklmnopqrstuvwxyz", 64
K, WIDTH, LAYERS, STEPS, BATCH, CHECK = len(CHARS), 96, 3, 6000, 32, 1000
BOOKS = json.load(open("novels-27.json"))


def encode(text):
    return torch.tensor([CHARS.index(c) for c in text])


def windows(split):
    """Non-overlapping windows of 64 characters; none crosses from one book to another."""
    return torch.cat([encode(t)[: len(t) // L * L].view(-1, L) for t in BOOKS[split].values()])


train_streams = [encode(t) for t in BOOKS["train"].values()]
starts = torch.cat([torch.stack([torch.full((len(s) - L + 1,), i), torch.arange(len(s) - L + 1)], 1)
                    for i, s in enumerate(train_streams)])
tune, test = windows("tune"), windows("test")


def batch(generator):
    picks = starts[torch.randint(len(starts), (BATCH,), generator=generator)]
    return torch.stack([train_streams[i][j:j + L] for i, j in picks.tolist()])


def train(kind, seed):
    kept = Path("runs") / f"text-{kind}-{seed}.pt"
    if kept.exists():
        weights, step, curve = torch.load(kept, weights_only=True)
        net = TokenNet(K, L, width=WIDTH, layers=LAYERS, causal=kind == "next", dropout=0.1, distances=True)
        net.load_state_dict(weights)
        return net.eval(), step, curve
    torch.manual_seed(seed)
    steps = STEPS * (3 if kind == "masked-long" else 1)
    data, noise = torch.Generator().manual_seed(100 + seed), torch.Generator().manual_seed(200 + seed)
    net = TokenNet(K, L, width=WIDTH, layers=LAYERS, causal=kind == "next", dropout=0.1, distances=True)
    opt = torch.optim.AdamW(net.parameters(), lr=2e-3, weight_decay=0.05)
    plan = torch.optim.lr_scheduler.LambdaLR(opt, lambda s: min(1, (s + 1) / 200) * 0.5 * (1 + math.cos(math.pi * s / steps)))
    best, curve = (1e9, None, None), []
    for step in range(1, steps + 1):
        net.train()
        x = batch(data)
        loss = next_token_loss(net, x) if kind == "next" else masked_loss(net, x, noise)
        opt.zero_grad()
        loss.backward()
        torch.nn.utils.clip_grad_norm_(net.parameters(), 1.0)
        opt.step()
        plan.step()
        if step % CHECK == 0:
            net.eval()
            score = score_bits(net, tune[::2], kind, 1).mean().item() / L
            curve.append(score)
            if score < best[0]:
                best = (score, step, {k: v.clone() for k, v in net.state_dict().items()})
            print(kind, seed, step, f"{score:.4f}", file=sys.stderr, flush=True)
    net.load_state_dict(best[2])
    kept.parent.mkdir(exist_ok=True)
    torch.save((best[2], best[1], curve), kept)
    return net.eval(), best[1], curve


def score_bits(net, x, kind, draws):
    """Bits per window: exact for the next-token model, an upper bound for the masked one."""
    if kind == "next":
        return next_token_bits(net, x)
    return masked_bound_bits(net, x, draws, torch.Generator().manual_seed(9)).sum(1)


def counted_baseline(order):
    """A count model: the last order - 1 characters, mixed with the shorter-context estimate at
    the weight of 5 extra counts."""
    total = torch.zeros(len(test))
    tables = []
    for n in range(order):
        counts = torch.zeros(K ** n, K)
        for s in train_streams:
            context = sum(s[i:len(s) - n + i] * K ** (n - 1 - i) for i in range(n)) if n else torch.zeros(len(s), dtype=torch.long)
            counts.index_put_((context, s[n:]), torch.ones(len(s) - n), accumulate=True)
        tables.append(counts)
    for j in range(L):
        prob = torch.full((len(test), K), 1 / K)
        for n in range(min(order - 1, j) + 1):
            context = sum(test[:, j - n + i] * K ** (n - 1 - i) for i in range(n)) if n else torch.zeros(len(test), dtype=torch.long)
            c = tables[n][context]
            prob = (c + 5 * prob) / (c.sum(1, keepdim=True) + 5)
        total -= prob.gather(1, test[:, j:j + 1])[:, 0].log2()
    return total


if __name__ == "__main__" and len(sys.argv) == 3:
    train(sys.argv[1], int(sys.argv[2]))
elif __name__ == "__main__":
    print(f"training text {sum(len(s) for s in train_streams):,} characters; "
          f"test {len(test)} windows of {L}; every network {parameters(TokenNet(K, L, WIDTH, LAYERS, distances=True)):,} parameters\n")
    for order in [1, 3, 5]:
        print(f"counting, {order - 1} characters of context: {counted_baseline(order).mean() / L:.3f} bits per character, exact")
    results, bits = {"runs": []}, {}
    print("\nmodel        seed   step chosen   bits per character on the test windows")
    for seed in range(2):
        for kind in ["next", "masked", "masked-long"][: 3 - seed]:
            start = time.time()
            net, step, curve = train(kind, seed)
            b = score_bits(net, test, kind, 4) / L
            bits[kind, seed] = b
            label = "exact" if kind == "next" else "upper bound"
            print(f"{kind:11s} {seed:5d}   {step:11d}   {b.mean():.3f} ({label})")
            results["runs"].append(dict(kind=kind, seed=seed, step=step, tune=curve, bits=b.mean().item()))
            if seed == 0:
                torch.save(net.state_dict(), f"text-{kind}.pt")
                if kind == "masked-long":
                    terms = masked_bound_bits(net, test, 4, torch.Generator().manual_seed(9))
                    results["by_count"] = terms.mean(0).tolist()
            print(f"{time.time() - start:.0f} s", file=sys.stderr, flush=True)
        for kind in ["masked", "masked-long"][: 2 - seed]:
            gap = bits[kind, seed] - bits["next", seed]
            print(f"  {kind} minus next, window by window: {gap.mean():.3f} ± {gap.std() / math.sqrt(len(gap)):.3f} (standard error)")
    again = masked_bound_bits(net, test, 4, torch.Generator().manual_seed(10)).sum(1).mean() / L
    print(f"\nthe last bound with other random hidden sets: {again:.3f}")
    json.dump(results, open("text-results.json", "w"))
