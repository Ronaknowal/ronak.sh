"""Write with the two character models: calls against quality, one prompt, and a gap to fill.

Reads text-next.pt and text-masked-long.pt from text_models.py. Writes text-samples.json.
"""
import json
import math

import torch
import torch.nn.functional as F

from d3_core import TokenNet, next_token_bits, next_token_sample, unmask
from text_models import BOOKS, CHARS, K, L, LAYERS, WIDTH, encode, test

N, MASK = 400, K
KNOWN = set(" ".join(BOOKS["train"].values()).split())


def load(kind):
    net = TokenNet(K, L, width=WIDTH, layers=LAYERS, causal=kind == "next", distances=True)
    net.load_state_dict(torch.load(f"text-{kind}.pt", weights_only=True))
    return net.eval()


def text(ids):
    return "".join("_" if i == MASK else CHARS[i] for i in ids)


def whole_words(row):
    """Words that lie completely inside the window: the two cut at its edges are dropped."""
    return text(row).split(" ")[1:-1]


def report(name, calls, x):
    words = [w for row in x.tolist() for w in whole_words(row) if w]
    known = sum(len(w) for w in words if w in KNOWN) / sum(len(w) for w in words)
    print(f"{name:32s} {calls:5d}   {known:12.3f}   {len(set(words)) / len(words):14.3f}   {sum(map(len, words)) / len(words):11.2f}")
    return known


next_net, masked_net = load("next"), load("masked-long")
blank = torch.full((N, L), MASK)
print("source                           calls   known words   distinct words   word length")
report("held-out text (225 windows)", 0, test)
saved = {"runs": []}
for seed in range(3):
    report(f"next token, seed {seed}", L, next_token_sample(next_net, blank, 0, torch.Generator().manual_seed(seed)))
for order in ["random", "confident"]:
    for calls in [64, 32, 16, 8, 4, 1]:
        for seed in range(3 if calls in (64, 16) and order == "random" else 1):
            trace = []
            x = unmask(masked_net, blank, MASK, calls, order, torch.Generator().manual_seed(seed), trace=trace)
            known = report(f"masked, {order}, seed {seed}", calls, x)
            if seed == 0:                            # the first three samples, with the call that wrote each character
                stack = torch.stack(trace)[:, :3]
                when = (stack == MASK).sum(0) + 1
                saved["runs"].append(dict(order=order, calls=calls, known=known, samples=[text(r) for r in x[:3].tolist()],
                                          call=when.tolist()))

print("\nthe same prompt for both, three samples each")
prompt = "the time traveller "
start = torch.cat([encode(prompt), torch.full((L - len(prompt),), MASK)]).repeat(3, 1)
for row in next_token_sample(next_net, start, len(prompt), torch.Generator().manual_seed(0)).tolist():
    print("  next token, 45 calls:", text(row))
for row in unmask(masked_net, start, MASK, 45, "random", torch.Generator().manual_seed(0)).tolist():
    print("  masked, 45 calls:    ", text(row))

# ---- a gap of 8 characters in the middle of each held-out window
a, b = 28, 36
gap = torch.zeros(L, dtype=torch.bool)
gap[a:b] = True


@torch.no_grad()
def gap_bound(right_side, draws=16):
    """Bound on -log2 p(gap | what is visible): hide k = 1..8 of the gap's characters at a time."""
    generator, total = torch.Generator().manual_seed(1), torch.zeros(len(test))
    for k in range(1, b - a + 1):
        for _ in range(draws):
            order = torch.rand(len(test), b - a, generator=generator).argsort(1)[:, :k] + a
            hidden = torch.zeros_like(test, dtype=torch.bool).scatter_(1, order, True)
            seen_as_mask = hidden.clone()
            if not right_side:
                seen_as_mask[:, b:] = True
            ce = F.cross_entropy(masked_net(torch.where(seen_as_mask, MASK, test)).transpose(1, 2), test, reduction="none")
            total += (ce * hidden).sum(1) / k / draws
    return total / math.log(2) / (b - a)


@torch.no_grad()
def gap_next():
    ce = F.cross_entropy(next_net(torch.cat([torch.full((len(test), 1), MASK), test[:, :-1]], 1)).transpose(1, 2), test, reduction="none")
    return ce[:, a:b].sum(1) / math.log(2) / (b - a)


print(f"\nan 8-character gap in each of the {len(test)} held-out windows, bits per hidden character")
left, both, nxt = gap_bound(False), gap_bound(True), gap_next()
for name, v in [("next token, left side only (exact)", nxt), ("masked, left side only (bound)", left), ("masked, both sides (bound)", both)]:
    print(f"  {name:36s} {v.mean():.3f}")
d = nxt - both
print(f"  next token minus masked with both sides: {d.mean():.3f} ± {d.std() / math.sqrt(len(d)):.3f}")
fill = unmask(masked_net, torch.where(gap, MASK, test), MASK, b - a, "random", torch.Generator().manual_seed(2))
for i in [3, 90, 200]:
    print("  gap:   ", text(torch.where(gap, MASK, test)[i].tolist()))
    print("  filled:", text(fill[i].tolist()))
    print("  text:  ", text(test[i].tolist()))
json.dump(saved, open("text-samples.json", "w"))
