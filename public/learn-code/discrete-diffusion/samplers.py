"""How many words per call, and which ones? Sampling the toy language in 7, 4, 3, 2 and 1 calls.

Two denoisers: the best possible one (true conditional probabilities) and the network trained by
train_toy.py. Two ways to choose the words a call commits: at random, or the most confident.
"""
import json

import numpy as np
import torch

import toy_language as toy
from d3_core import TokenNet, unmask

torch.set_num_threads(2)
N, L = 20_000, toy.L
SENT, P = torch.tensor(toy.SENTENCES), torch.tensor(toy.P)
HOT = torch.nn.functional.one_hot(SENT, toy.K).double()        # [432, 7, 15]


def ideal(x):
    """Scores of the best denoiser: word probabilities under the sentences that fit x."""
    distinct, back = torch.unique(x, dim=0, return_inverse=True)
    fits = ((distinct[:, None] == SENT) | (distinct[:, None] == toy.MASK)).all(2) * P
    stuck = fits.sum(1) == 0                                   # x already breaks a rule: guess freely
    prob = torch.einsum("ns,slk->nlk", fits / fits.sum(1, keepdim=True).clamp_min(1e-30), HOT)
    prob[stuck] = torch.einsum("s,slk->lk", P, HOT)
    return prob.clamp_min(1e-30).log()[back]


net = TokenNet(toy.K, L)
net.load_state_dict(torch.load("toy-masked.pt", weights_only=True))
net.eval()


def report(samples):
    """Share that keeps every rule, share of each broken rule, and distance from the language."""
    broken = [toy.rules_broken(s) for s in samples.tolist()]
    counts = np.zeros(len(toy.P))
    for s, b in zip(samples.tolist(), broken):
        if not b:
            counts[toy.INDEX[tuple(s)]] += 1
    share = counts / N
    distance = 0.5 * (np.abs(share - toy.P).sum() + 1 - share.sum())
    kinds = [np.mean([k in b for b in broken]) for k in ["noun and number", "verb and number", "same animal twice"]]
    return 1 - np.mean([bool(b) for b in broken]), kinds, distance, int((counts > 0).sum())


rng = np.random.default_rng(1)
floor = [0.5 * np.abs(rng.multinomial(N, toy.P) / N - toy.P).sum() for _ in range(200)]
print(f"{N:,} sentences per row; a sample of that size drawn from the language itself is at distance "
      f"{np.mean(floor):.3f} (5% to 95%: {np.quantile(floor, .05):.3f} to {np.quantile(floor, .95):.3f})\n")
print("denoiser   order       calls   rules kept   number-noun  number-verb  same animal   distance   sentences seen")
saved = []
for name, predict in [("ideal", ideal), ("trained", net)]:
    for order in ["random", "confident"]:
        for steps in [7, 4, 3, 2, 1]:
            generator = torch.Generator().manual_seed(steps)
            x = unmask(predict, torch.full((N, L), toy.MASK), toy.MASK, steps, order, generator)
            kept, kinds, distance, seen = report(x)
            saved.append(dict(denoiser=name, order=order, calls=steps, kept=float(kept), broken=[float(k) for k in kinds],
                              distance=float(distance), seen=seen))
            print(f"{name:9s}  {order:9s}  {steps:5d}   {kept:10.3f}   " + "".join(f"{k:11.3f}  " for k in kinds)
                  + f"{distance:9.3f}   {seen:14d}")

print("\none run of the trained network, 3 calls, confident words first")
trace = []
unmask(net, torch.full((1, L), toy.MASK), toy.MASK, 3, "confident", torch.Generator().manual_seed(4), trace=trace)
for step, x in enumerate(trace, 1):
    print(f"  call {step}: {toy.text(x[0].tolist())}")

print("\nprompt with a gap in the middle: the last word is given")
prompt = [toy.MASK] * 6 + [toy.WORDS.index("cats")]
x = unmask(net, torch.tensor([prompt] * N), toy.MASK, 6, "random", torch.Generator().manual_seed(5))
print(f"  {toy.text(prompt)}")
for s in x[:3].tolist():
    print(f"  {toy.text(s)}")
print(f"  rules kept in {np.mean([not toy.rules_broken(s) for s in x.tolist()]):.3f} of {N:,} completions")
json.dump(saved, open("toy-samplers.json", "w"), indent=1)
