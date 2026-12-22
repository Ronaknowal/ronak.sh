"""Conditioning strength w against guidance scale s, for a ControlNet trained on all pairs.

A ControlNet and an adapter are trained around base.pt on all 1,257 training images and their
stroke maps, then judged on the 540 held-out maps:
  1. every strength with three guidance scales, prompt and map from the same image;
  2. guidance with the control in both predictions, or only in the prompted one;
  3. a prompt that contradicts the map;
  4. the control switched off for the last part of sampling.
Writes control.pt, adapter.pt and strength.json.
"""
import json

import numpy as np
import torch

from control_core import NAMES, Adapter, ControlNet, UNet, iou, parameters, predictor, sample, stroke_map, train
from ldm_core import Judge, Schedule, as_images, as_pixels, linear_betas, load_digit_splits, rounded

torch.set_num_threads(1)
STRENGTHS, SCALES = (0, 0.25, 0.5, 0.75, 1, 1.5, 2), (1, 2, 4)
pixels, labels, train_idx, val, test = load_digit_splits()
held = np.concatenate([val, test])
images, digits = as_images(pixels), torch.tensor(labels)
sched, judge = Schedule(linear_betas(1000)), Judge(pixels, labels, train_idx)
base = UNet()
base.load_state_dict(torch.load("base.pt"))
base.requires_grad_(False)
maps, asked = stroke_map(images[held]), digits[held]
matching = [f"a {NAMES[d]}" for d in asked.tolist()]
wrong = (asked + 5) % 10
contradicting = [f"a {NAMES[d]}" for d in wrong.tolist()]
SHOW = [int((asked == d).nonzero()[1]) for d in (0, 2, 3, 4, 7, 8)]

nets = {}
for name, make in (("control", lambda: ControlNet(base)), ("adapter", Adapter)):
    torch.manual_seed(5)
    nets[name] = make()
    nets[name].requires_grad_(True)
    train(predictor(base, nets[name]), nets[name].parameters(), sched, images[train_idx], digits[train_idx], steps=2000,
          seed=5, maps=stroke_map(images[train_idx]))
    torch.save(nets[name].state_dict(), f"{name}.pt")
eps = predictor(base, nets["control"])
out = {"strengths": STRENGTHS, "scales": SCALES, "maps": [rounded(v.flatten(), 0) for v in maps[SHOW]],
       "real": [rounded(pixels[held][i], 2) for i in SHOW], "digits": asked[SHOW].tolist(), "wrong": wrong[SHOW].tolist(), "runs": {}}


def judged(x):
    p = as_pixels(x)
    read = torch.tensor(judge.digits(p))
    return {"overlap": float(iou(stroke_map(x), maps).mean()), "frechet": judge.frechet(p, pixels[held]),
            "map_digit": float((read == asked).float().mean()), "wrong_digit": float((read == wrong).float().mean()),
            "outside": float((x.abs() > 1.1).float().mean())}


def show(name, r):
    print(f"{name:<26}{r['overlap']:8.3f}{r['map_digit']:10.3f}{r['frechet']:10.2f}{r['outside']:12.3f}", flush=True)


def keep(key, x, r):
    out["runs"][key] = {**{k: round(v, 2 if k == "frechet" else 3) for k, v in r.items()}, "pictures": [rounded(v, 2) for v in as_pixels(x)[SHOW]]}


head = f"{'':<26}{'overlap':>8}{'read as':>10}{'Frechet':>10}{'pixels':>12}\n{'':<26}{'with map':>8}{'asked':>10}{'':>10}{'past 1.1':>12}"
print(f"ControlNet {parameters(nets['control']):,} trained weights, adapter {parameters(nets['adapter']):,}\n\n1. prompt and map from the same held-out image\n{head}")
for s in SCALES:
    for w in STRENGTHS:
        x = sample(eps, sched, matching, maps, w=w, s=s, seed=20)
        r = judged(x)
        show(f"s = {s}, w = {w}", r)
        keep(f"match|{s}|{w}", x, r)
print(f"\nadapter, s = 1\n{head}")
side = predictor(base, nets["adapter"])
for w in STRENGTHS[1:]:
    x = sample(side, sched, matching, maps, w=w, seed=20)
    r = judged(x)
    show(f"adapter, w = {w}", r)
    keep(f"adapter|1|{w}", x, r)

print(f"\n2. guidance with the control only in the prompted prediction\n{head}")
for s in SCALES[1:]:
    for w in (0.25, 0.5, 1):
        show(f"s = {s}, w = {w}, one side", judged(sample(eps, sched, matching, maps, w=w, s=s, control_null=False, seed=20)))

print("\n3. a prompt that names another digit than the map's (d + 5, modulo 10)")
print(f"{'':<16}{'overlap':>8}{'read as map digit':>20}{'read as prompt':>17}{'Frechet':>10}")
for s in SCALES:
    for w in STRENGTHS:
        x = sample(eps, sched, contradicting, maps, w=w, s=s, seed=20)
        r = judged(x)
        print(f"s = {s}, w = {w:<6}{r['overlap']:8.3f}{r['map_digit']:20.3f}{r['wrong_digit']:17.3f}{r['frechet']:10.2f}", flush=True)
        keep(f"clash|{s}|{w}", x, r)

print(f"\n4. s = 1, w = 1, control used only for the steps above a limit (of 1000)\n{head}")
for until in (0, 200, 400, 600, 800):
    show(f"steps above {until}", judged(sample(eps, sched, matching, maps, until=until, seed=20)))

with open("strength.json", "w") as f:
    json.dump(out, f, separators=(",", ":"))
print("saved strength.json")
