"""Equal networks, different objectives, on the toy language; every likelihood is exact.

Four networks of the same size, trained for the same number of steps on the same stream of
sentences: the next-token model, masked diffusion (rate uniform, weight 1/rate), the same
without the weight, and a model that always hides 15% of the words. Writes toy-results.json and
toy-masked.pt (the masked-diffusion network of seed 0). Every finished network is kept in runs/
and reused, so they can be trained side by side first: "python train_toy.py 0" does one seed.
"""
import json
import math
import sys
import time
from pathlib import Path

import numpy as np
import torch
import torch.nn.functional as F

import toy_language as toy
from d3_core import TokenNet, hide, masked_loss, next_token_bits, next_token_loss, parameters

torch.set_num_threads(1)
K, L, STEPS, BATCH = toy.K, toy.L, 3000, 128
X, P = torch.tensor(toy.SENTENCES), torch.tensor(toy.P)
SETS = torch.tensor(toy.SUBSETS)                     # [128, 7], True = hidden
SIZE = SETS.sum(1)


KINDS = ["next token", "masked, weight 1/rate", "masked, no weight", "always 15% hidden"]


def plain_loss(net, x, generator):
    """Rate uniform but no weight: the total cross-entropy over all hidden words, per word."""
    rates = ((torch.rand(1, generator=generator) + torch.arange(len(x)) / len(x)) % 1).clamp_min(1e-3)
    noisy, hidden = hide(x, rates, net.K, generator)
    return (F.cross_entropy(net(noisy).transpose(1, 2), x, reduction="none") * hidden).sum() / x.numel()


def fixed_rate_loss(net, x, generator):
    noisy, hidden = hide(x, torch.full((len(x),), 0.15), net.K, generator)
    ce = F.cross_entropy(net(noisy).transpose(1, 2), x, reduction="none")
    return (ce * hidden).sum() / hidden.sum().clamp_min(1)


def train(kind, seed):
    kept = Path("runs") / f"toy-{KINDS.index(kind)}-{seed}.pt"
    if kept.exists():
        net = TokenNet(K, L, causal=kind == "next token")
        net.load_state_dict(torch.load(kept, weights_only=True))
        return net.eval()
    torch.manual_seed(seed)                          # the initial weights
    data, noise = torch.Generator().manual_seed(100 + seed), torch.Generator().manual_seed(200 + seed)
    net = TokenNet(K, L, causal=kind == "next token")
    opt = torch.optim.AdamW(net.parameters(), lr=2e-3, weight_decay=0.01)
    plan = torch.optim.lr_scheduler.LambdaLR(opt, lambda s: 0.5 * (1 + math.cos(math.pi * s / STEPS)))
    for _ in range(STEPS):
        x = X[torch.multinomial(P, BATCH, replacement=True, generator=data)]
        loss = {"next token": lambda: next_token_loss(net, x),
                "masked, weight 1/rate": lambda: masked_loss(net, x, noise),
                "masked, no weight": lambda: plain_loss(net, x, noise),
                "always 15% hidden": lambda: fixed_rate_loss(net, x, noise)}[kind]()
        opt.zero_grad()
        loss.backward()
        opt.step()
        plan.step()
    kept.parent.mkdir(exist_ok=True)
    torch.save(net.state_dict(), kept)
    return net.eval()


@torch.no_grad()
def tables(net):
    """log2 probability of the right word: [hidden set, sentence, slot], 0 where visible."""
    out = []
    for hidden in SETS:
        ids = torch.where(hidden, toy.MASK, X)
        lp = net(ids).log_softmax(-1).gather(2, X[..., None])[..., 0] / math.log(2)
        out.append((lp * hidden).double().numpy())
    return np.array(out)


def one_at_a_time(table):
    """Exact probability of every sentence when hidden words are filled one per call, in random
    order: the average over all 7! orders, by recursion over the sets of hidden slots."""
    reach = np.zeros((2 ** L, len(X)))
    reach[-1] = 1.0
    for b in range(2 ** L - 1, 0, -1):               # a set is finished before any smaller one is read
        slots = [i for i in range(L) if b >> i & 1]
        for s in slots:
            reach[b - (1 << s)] += reach[b] * np.exp2(table[b][:, s]) / len(slots)
    return reach[0]


if len(sys.argv) == 2:
    for kind in KINDS:
        train(kind, int(sys.argv[1]))
    sys.exit()

results = {"entropy": toy.ENTROPY, "runs": []}
print(f"entropy of the language: {toy.ENTROPY:.4f} bits per sentence")
print(f"every network: {parameters(TokenNet(K, L)):,} parameters, {STEPS} steps of {BATCH} sentences\n")
print("objective               seed   bound (bits)   exact (bits)   rules kept")
for kind in KINDS:
    for seed in range(3):
        start = time.time()
        net = train(kind, seed)
        run = {"kind": kind, "seed": seed}
        if kind == "next token":
            bits = next_token_bits(net, X).double().numpy()
            run.update(exact=float((toy.P * bits).sum()), valid=float(np.exp2(-bits).sum()))
            print(f"{kind:23s} {seed:4d}   {'—':>12s}   {run['exact']:12.4f}   {run['valid']:10.4f}")
        else:
            table = tables(net)
            loss = -(table * toy.P[None, :, None]).sum((1, 2))
            by_count = [float(loss[SIZE.numpy() == k].mean() / k) for k in range(1, L + 1)]
            model = one_at_a_time(table)
            run.update(bound=sum(by_count), by_count=by_count, exact=float(-(toy.P * np.log2(model)).sum()),
                       valid=float(model.sum()))
            print(f"{kind:23s} {seed:4d}   {run['bound']:12.4f}   {run['exact']:12.4f}   {run['valid']:10.4f}")
            if kind == "masked, weight 1/rate" and seed == 0:
                torch.save(net.state_dict(), "toy-masked.pt")
        results["runs"].append(run)
        print(f"{kind}, seed {seed}: {time.time() - start:.0f} s", file=sys.stderr)

print("\nmean bits per hidden word, by number of hidden words (seed 0)")
print("objective               " + "".join(f"{f'k={k}':>9s}" for k in range(1, L + 1)))
for run in results["runs"]:
    if run["seed"] == 0 and "by_count" in run:
        print(f"{run['kind']:23s} " + "".join(f"{v:9.4f}" for v in run["by_count"]))
json.dump(results, open("toy-results.json", "w"), indent=1)
