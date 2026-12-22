"""Two controls at once, trained apart and added at sampling time.

One ControlNet is trained on the upper halves of the stroke maps (rows 1 to 4), another on the
lower halves (rows 5 to 8), each alone around the locked base.pt. Sampling adds their residuals,
each times its own strength. Judged on the 540 held-out images, half by half. Writes combine.json.
"""
import json

import numpy as np
import torch

from control_core import NAMES, ControlNet, UNet, iou, predictor, sample, stroke_map, train
from ldm_core import Judge, Schedule, as_images, as_pixels, linear_betas, load_digit_splits, rounded

torch.set_num_threads(1)
pixels, labels, train_idx, val, test = load_digit_splits()
held = np.concatenate([val, test])
images, digits = as_images(pixels), torch.tensor(labels)
sched, judge = Schedule(linear_betas(1000)), Judge(pixels, labels, train_idx)
base = UNet()
base.load_state_dict(torch.load("base.pt"))
base.requires_grad_(False)
halves = {"upper": torch.zeros(1, 1, 8, 8), "lower": torch.zeros(1, 1, 8, 8)}
halves["upper"][:, :, :4], halves["lower"][:, :, 4:] = 1, 1
asked, maps = digits[held], stroke_map(images[held])
prompts = [f"a {NAMES[d]}" for d in asked.tolist()]
SHOW = [int((asked == d).nonzero()[1]) for d in (0, 2, 3, 4, 7, 8)]

nets = {}
for seed, (name, half) in enumerate(halves.items(), start=6):
    torch.manual_seed(seed)
    nets[name] = ControlNet(base)
    nets[name].requires_grad_(True)
    train(predictor(base, nets[name]), nets[name].parameters(), sched, images[train_idx], digits[train_idx], steps=2000,
          seed=seed, maps=stroke_map(images[train_idx]) * half)


def both(wu, wl):
    """The base model with the two ControlNets' residuals added; c holds the two half maps."""
    def eps(x, t, ids, mask, c, w=1.0):
        up, low = (nets[k](base, x, t, ids, mask, c[:, i:i + 1]) for i, k in enumerate(("upper", "lower")))
        return base(x, t, ids, mask, residuals=[wu * u + wl * l for u, l in zip(up, low)])
    return eps


def run(name, wu, wl, upper, lower, texts, target, key=None):
    x = sample(both(wu, wl), sched, texts, torch.cat([upper, lower], 1), seed=40)
    p, ink = as_pixels(x), stroke_map(x)
    r = [float(iou(ink[:, :, a:b], target[:, :, a:b]).mean()) for a, b in ((0, 4), (4, 8))]
    fd = judge.frechet(p, pixels[held])
    print(f"{name:<40}{r[0]:8.3f}{r[1]:8.3f}{judge_sure(p):10.3f}{fd:10.2f}", flush=True)
    if key:
        out["runs"][key] = {"upper": round(r[0], 3), "lower": round(r[1], 3), "sure": round(judge_sure(p), 3), "frechet": round(fd, 2),
                            "pictures": [rounded(v, 2) for v in p[SHOW]]}


judge_sure = judge.sure
up, low = maps * halves["upper"], maps * halves["lower"]
mix = torch.cat([torch.nonzero(asked == (d + 5) % 10)[k % 40] for k, d in enumerate(asked.tolist())])     # another digit's lower half
out = {"upper": [rounded(v.flatten(), 0) for v in up[SHOW]], "lower": [rounded(v.flatten(), 0) for v in low[SHOW]],
       "other": [rounded(v.flatten(), 0) for v in low[mix][SHOW]], "digits": asked[SHOW].tolist(), "runs": {}}
print(f"{'':<40}{'overlap':>8}{'overlap':>8}{'reader':>10}\n{'both halves from the same image, prompt':<40}{'upper':>8}{'lower':>8}{'sure':>10}{'Frechet':>10}")
print(f"{'the held-out images themselves':<40}{1:8.3f}{1:8.3f}{judge_sure(pixels[held]):10.3f}")
for wu, wl in ((0, 0), (1, 0), (0, 1), (0.5, 0.5), (1, 1), (1.5, 1.5)):
    run(f"upper x {wu}, lower x {wl}", wu, wl, up, low, prompts, maps, f"same|{wu}|{wl}")
print("\nboth halves from the same image, empty prompt")
for wu, wl in ((0, 0), (1, 0), (0, 1), (1, 1), (1.5, 0.5), (0.5, 1.5)):
    run(f"upper x {wu}, lower x {wl}", wu, wl, up, low, [""] * len(held), maps, f"empty|{wu}|{wl}")
print("\nlower half from an image of another digit (d + 5, modulo 10), empty prompt")
mixed = up + low[mix]
for wu, wl in ((1, 0), (0, 1), (1, 1), (1.5, 0.5), (0.5, 1.5)):
    run(f"upper x {wu}, lower x {wl}", wu, wl, up, low[mix], [""] * len(held), mixed, f"mixed|{wu}|{wl}")
with open("combine.json", "w") as f:
    json.dump(out, f, separators=(",", ":"))
print("saved combine.json")
