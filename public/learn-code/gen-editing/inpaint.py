"""Four ways to fill a hole in a scene.

The hole is the lower half (4 rows) of one digit, so a good fill has to continue the strokes that
cross its upper edge. The prompt names the digits that were there. Compared on 200 held-out scenes:
  paste        sample a whole new scene from the prompt and cut the hole out of it
  replace      at every step, put a freshly noised copy of the known pixels in place (DDPM steps)
  resample     RePaint: the same, but every stretch of the way down is walked r times
  mask input   the base model with a mask and the masked image as extra inputs, trained further
Then the hole is a whole half and the prompt asks for a new digit: inpainting as an edit.
Reads base.pt; writes inpaint.pt and inpaint.json.
"""
import json
import math
import os
import time

import torch

from edit_core import (HALF, Reader, fit, grid_steps, load, make_scenes, predict, prompts_for, rms, setup, show, tokenize, widen)
from two_pixels import visits

images, labels, train, held, sched, tasks = setup()
base, reader = load("base.pt"), Reader(images, labels, train)
rows = torch.arange(200)


def hole(side, top):
    """1 where pixels must be filled: rows top..7 of the chosen half."""
    m = torch.zeros(len(side), 1, 8, 20)
    for i, k in enumerate(side.tolist()):
        m[i, :, top:, k * HALF:(k + 1) * HALF] = 1
    return m


def random_holes(n, g):
    """Rectangles of random size and place, for training."""
    m = torch.zeros(n, 1, 8, 20)
    for i in range(n):
        h, w = int(torch.randint(2, 9, (1,), generator=g)), int(torch.randint(4, 21, (1,), generator=g))
        r, c = int(torch.randint(0, 9 - h, (1,), generator=g)), int(torch.randint(0, 21 - w, (1,), generator=g))
        m[i, :, r:r + h, c:c + w] = 1
    return m


@torch.no_grad()
def fill(net, x0, m, prompts, S=100, jump=10, r=1, replace=True, s=1.0, seed=20):
    """DDPM sampling (fresh noise at every step) over S steps, with the known pixels put back at
    each step if `replace`. Returns the filled scenes and the number of model calls per scene."""
    g = torch.Generator().manual_seed(seed)
    draw = lambda: torch.randn(x0.shape, generator=g)
    grid, (ids, mask) = grid_steps(S)[::-1], tokenize(prompts)
    extra = torch.cat([m, x0 * (1 - m)], 1) if net.extra else None
    x, path, calls = draw(), visits(S, jump, r), 0
    for i, j in zip(path[:-1], path[1:]):
        a, b = float(sched.alpha_bar[grid[i]]), float(sched.alpha_bar[grid[j]])
        if j > i:                                                              # back up: add noise
            x = math.sqrt(b / a) * x + math.sqrt(1 - b / a) * draw()
            continue
        if replace:
            x = m * x + (1 - m) * (math.sqrt(a) * x0 + math.sqrt(1 - a) * draw())
        eps = predict(net, x, grid[i], ids, mask, s, extra=extra)
        guess = ((x - math.sqrt(1 - a) * eps) / math.sqrt(a)).clamp(-1, 1)
        eps = (x - math.sqrt(a) * guess) / math.sqrt(1 - a)
        sd = math.sqrt((1 - b) / (1 - a) * (1 - a / b))
        x = math.sqrt(b) * guess + math.sqrt(max(0.0, 1 - b - sd ** 2)) * eps + (sd * draw() if j else 0)
        calls += 1
    return x, calls


def batch(g, n=64):
    x, pair, _ = make_scenes(images, labels, train, n, g)
    m, empty = random_holes(n, g), torch.rand(n, generator=g) < 0.1
    return x, ["" if e else p for e, p in zip(empty.tolist(), prompts_for(pair))], torch.cat([m, x * (1 - m)], 1)


if os.path.exists("inpaint.pt"):
    trained = load("inpaint.pt", extra=2)
else:
    start = time.time()
    trained = fit(widen(torch.load("base.pt"), 2), sched, batch, steps=2000, seed=3, report=(500, 1000, 1500, 2000))
    torch.save(trained.state_dict(), "inpaint.pt")
    print(f"training with a mask input took {(time.time() - start) / 60:.0f} minutes (varies from machine to machine)\n")

m = hole(tasks.side, 4)


def seam(y):
    """Mean step in ink, 0 to 1, between the last known row and the first filled row."""
    p = (y.clamp(-1, 1) + 1) / 2
    return float(((p[:, :, 3] - p[:, :, 4]).abs() * m[:, :, 4]).sum() / m[:, :, 4].sum())


def judge(y):
    read = reader.halves(y)[rows, tasks.side]
    err = (((y.clamp(-1, 1) - tasks.x) / 2) ** 2 * m).sum((1, 2, 3)) / m.sum((1, 2, 3))
    return {"read": float((read == tasks.pair[rows, tasks.side]).float().mean()), "seam": seam(y), "error": float(err.sqrt().mean())}


out = {"source": show(tasks.x[:4]), "hole": m[:4].flatten(1).int().tolist(), "prompts": tasks.before[:4], "runs": {}}
r0 = judge(tasks.x)
print("lower half of one digit missing          model calls   digit read   step at the edge   RMS error in the hole")
print(f"{'the real scenes':<40} {'':>11}   {r0['read']:.3f}        {r0['seam']:.3f}")
runs = (("paste", base, dict(replace=False)), ("replace, 100 steps", base, {}), ("replace, 500 steps", base, dict(S=500)),
        ("resample, 100 steps, r = 2", base, dict(r=2)), ("resample, 100 steps, r = 5", base, dict(r=5)),
        ("resample, 100 steps, r = 10", base, dict(r=10)), ("mask input, 100 steps", trained, dict(replace=False)))
for name, net, options in runs:
    raw, calls = fill(net, tasks.x, m, tasks.before, **options)
    y = m * raw + (1 - m) * tasks.x
    r = judge(y)
    out["runs"][name] = {**{k: round(v, 3) for k, v in r.items()}, "calls": calls, "pictures": show(y[:4])}
    print(f"{name:<40} {calls:>11}   {r['read']:.3f}        {r['seam']:.3f}              {r['error']:.3f}", flush=True)
drift = ((((raw.clamp(-1, 1) - tasks.x) / 2) ** 2 * (1 - m)).sum((1, 2, 3)) / (1 - m).sum((1, 2, 3))).sqrt().mean()
print(f"\nmask input, before the known pixels are pasted back: RMS change outside the hole {drift:.3f}")

whole = hole(tasks.side, 0)
print("\ninpainting as an edit: the whole half is the hole, the prompt names the new digit, s = 2")
for name, net, options in (("replace, 100 steps", base, {}), ("mask input, 100 steps", trained, dict(replace=False))):
    raw, _ = fill(net, tasks.x, whole, tasks.after, s=2.0, **options)
    y = whole * raw + (1 - whole) * tasks.x
    r = tasks.score(reader, y)
    out["runs"]["edit|" + name] = {**{k: round(v, 3) for k, v in r.items()}, "pictures": show(y[:4])}
    print(f"{name:<24} edited as asked {r['edited']:.3f}   kept half: RMS change {r['kept']:.3f}")
with open("inpaint.json", "w") as f:
    json.dump(out, f, separators=(",", ":"))
print("\nsaved inpaint.pt and inpaint.json")
