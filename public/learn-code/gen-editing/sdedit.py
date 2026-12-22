"""SDEdit: noise the source part of the way, then denoise with the new prompt.

200 held-out scenes, one digit to change in each. The strength is the share of the 1,000 steps
that the source is noised by. First the guide is the source image itself, then a rough edit: the
same image with a blocky printed digit pasted over the old one. Guidance scale 2, and for the
source image also 1, to compare with other methods at equal scales. Reads base.pt, writes sdedit.json.
"""
import json

import torch

from edit_core import HALF, Reader, ddim, grid_steps, half, load, pick_half, rms, setup, show

images, labels, train, held, sched, tasks = setup()
net, reader = load("base.pt"), Reader(images, labels, train)
rows = torch.arange(200)
noise = torch.randn(tasks.x.shape, generator=torch.Generator().manual_seed(11))
real = torch.cat([tasks.x[..., :HALF], tasks.x[..., HALF:]])

# 4 x 7 printed digits, one string per row
GLYPHS = ["1111 1001 1001 1001 1001 1001 1111", "0010 0110 0010 0010 0010 0010 0111", "1111 0001 0001 1111 1000 1000 1111",
          "1111 0001 0001 0111 0001 0001 1111", "1001 1001 1001 1111 0001 0001 0001", "1111 1000 1000 1111 0001 0001 1111",
          "1111 1000 1000 1111 1001 1001 1111", "1111 0001 0001 0010 0010 0100 0100", "1111 1001 1001 1111 1001 1001 1111",
          "1111 1001 1001 1111 0001 0001 1111"]


def printed(digits):
    out = -torch.ones(len(digits), 8, 8)
    for i, d in enumerate(digits.tolist()):
        out[i, :7, 2:6] = torch.tensor([[2.0 * int(c) - 1 for c in row] for row in GLYPHS[d].split()])
    return out


def paste(x, side, digits, shift):
    """x with the chosen half replaced by a printed digit."""
    out, new = x.clone(), half(printed(digits), shift)
    for i, k in enumerate(side.tolist()):
        out[i, :, :, k * HALF:(k + 1) * HALF] = new[i]
    return out


def sdedit(guide, prompts, strength, s=2.0, S=50):
    """Noise the guide to step 1000 * strength, then sample down from there."""
    steps = [t for t in grid_steps(S) if t <= round(1000 * strength)]
    if len(steps) < 2:
        return guide
    start = sched.q_sample(guide, torch.full((len(guide),), steps[0]), noise)
    return ddim(net, sched, start, prompts, steps, s)


rough = paste(tasks.x, tasks.side, tasks.new, tasks.shift[rows, tasks.side])
out = {"source": show(tasks.x[:4]), "rough": show(rough[:4]), "before": tasks.before[:4], "after": tasks.after[:4], "side": tasks.side[:4].tolist(), "runs": {}}
print(f"printed digits pasted into the scenes: read as the new digit {tasks.score(reader, rough)['edited']:.3f}")
print("\nguide          s   strength   edited as asked   kept half: RMS change   digit lost   Frechet, edited halves")
for name, guide, s in (("source image", tasks.x, 2), ("source image", tasks.x, 1), ("rough paste", rough, 2)):
    for strength in (0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1):
        y = sdedit(guide, tasks.after, strength, s)
        r = tasks.score(reader, y)
        r["frechet"] = reader.frechet(pick_half(y, tasks.side), real)
        out["runs"][f"{name}|{strength}" + ("|s = 1" if s == 1 else "")] = {**{k: round(v, 3) for k, v in r.items()}, "pictures": show(y[:4])}
        print(f"{name:<14} {s}   {strength:<8}   {r['edited']:.3f}             {r['kept']:.3f}                   {r['moved']:.3f}        {r['frechet']:.2f}", flush=True)

# how much of the source is left in the noisy start?
print("\nstrength   sqrt(alpha_bar): share of the source kept in the start   noise standard deviation")
for strength in (0.2, 0.4, 0.6, 0.8):
    a = float(sched.alpha_bar[round(1000 * strength)])
    print(f"{strength}        {a ** 0.5:.3f}                                                 {(1 - a) ** 0.5:.3f}")
with open("sdedit.json", "w") as f:
    json.dump(out, f, separators=(",", ":"))
print("\nsaved sdedit.json")
