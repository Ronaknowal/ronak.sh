"""Scores that need no network: the nearest training picture gives the answer.

python floors.py choose    strength of the random changes, on development digits
python floors.py result    every floor on other people's digits"""
import json
import os
import sys

import numpy as np
import torch

from draw import SECOND
from study import FOLDER, STRENGTHS, change, drawn, load, save, split


def nearest(x, y, asked):
    """Label of the training picture with the smallest squared distance, 200 questions at a time."""
    x, asked = x.float(), asked.float()
    return torch.cat([y[torch.cdist(q, x).argmin(1)] for q in asked.split(200)]).cpu().numpy()


def copies(x, y, strength, seed, each=80):
    g = torch.Generator(x.device).manual_seed(seed)
    many = x.repeat(each, 1)
    u = torch.rand(len(many), 15, device=x.device, generator=g)
    return change(many, u, torch.full((len(many),), float(strength), device=x.device)).reshape(-1, 64), y.repeat(each)


if __name__ == "__main__":
    os.makedirs(FOLDER, exist_ok=True)
    torch.set_num_threads(4)
    x, y = (torch.tensor(a) for a in load("tra"))
    x = x.float()
    look, develop, few, _ = split(y.numpy())
    if sys.argv[1] == "choose":
        score = {s: float(np.mean([(nearest(*copies(x[few[d]], y[few[d]], s, 1000 + d), x[develop]) == y[develop].numpy()).mean() for d in range(5)]))
                 for s in (.25, *STRENGTHS, 3)}
        best = max(score, key=score.get)
        json.dump({"strength": best, "develop": score}, open(f"{FOLDER}/floor.json", "w"))
        print(score, "chosen", best)
    else:
        strength = json.load(open(f"{FOLDER}/floor.json"))["strength"]
        test = torch.tensor(load("tes")[0]).float()
        made_x, made_y = (a.cpu() for a in drawn("second", SECOND, 10000, 11))
        out = {}
        for d in range(5, 25):
            own = np.random.default_rng(500 + d).permutation(10000)[:4000]
            real, made = (x[few[d]], y[few[d]]), (made_x[own], made_y[own])
            changed = copies(*real, strength, 1000 + d)
            sets = {"50 real": real, "changed copies": changed, "drawn": made,
                    "50 real and drawn": tuple(map(torch.cat, zip(real, made))), "changed copies and drawn": tuple(map(torch.cat, zip(changed, made))),
                    "50 and 200 real": (x[np.r_[few[d], develop]], y[np.r_[few[d], develop]])}
            for name, pair in sets.items():
                out.setdefault(name, []).append(nearest(*pair, test))
        save(f"{FOLDER}/floors.npz", names=np.array(list(out)), answers=np.array(list(out.values())).astype(np.uint8))
        print("saved", list(out))
