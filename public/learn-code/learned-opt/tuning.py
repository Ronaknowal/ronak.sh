"""Plain trying of the dials of a cosine Adam: step, memory and ratio (speed of the first layer over the last).

python tuning.py home     writes runs/tune_home.json. The list grows wherever a best value lies at its edge.
"""
import json, sys, time
import numpy as np
from rules import CosineAdam, Net, exam, logit

USES = {  # name: network, turns, loudness, seed of the tuning pianos, seed of the exam pianos, exam pianos
    "home": (Net(), 100, 1., 701, 601, 200), "25 turns": (Net(), 25, 1., 702, 602, 100), "400 turns": (Net(), 400, 1., 703, 603, 100),
    "1000 turns": (Net(), 1000, 1., 704, 604, 100), "48 hidden units": (Net((2, 48, 1)), 100, 1., 705, 605, 100),
    "two hidden layers": (Net((2, 16, 16, 1)), 100, 1., 706, 606, 100), "ReLU": (Net((2, 16, 1), "relu"), 100, 1., 707, 607, 100),
    "5 times louder": (Net(), 100, 5., 708, 608, 100)}
PIANOS = 30


def dials(step, memory, ratio):
    """The first layer (in deeper networks: every hidden layer) gets the root of the ratio, the last one is divided by it."""
    half = .5 * np.log(ratio)
    return np.r_[np.log(step), logit(max(memory, 1e-9)), logit(.99), half, half, -half, -half]


def beyond(axis, value):
    """The next value outside the list; memory ends at 0."""
    up = value == max(axis)
    if max(axis) < 1: return (1 - (1 - value) / 2 if up else 0.) if value > 0 else None
    return value * 2 if up else value / 2


def tune(use, log=print):
    net, turns, loud, seed, _, _ = USES[use]
    axes = [[.02 * 2 ** k for k in range(8)], [.2, .5, .75, .9], [1., 2., 4., 8., 16.]]; score = {}
    while True:
        todo = [(s, m, r) for s in axes[0] for m in axes[1] for r in axes[2] if (s, m, r) not in score]
        for i in range(0, len(todo), 32):
            part = todo[i:i + 32]; e = exam(CosineAdam(0, 4), np.array([dials(*q) for q in part]), net, turns, seed, PIANOS, loud).mean(1)
            score.update(zip(part, e.tolist()))
        grown = False
        for free in (2, 3):         # the rival with two dials (ratio 1) and the one with three
            best = min((q for q in score if free == 3 or q[2] == 1), key=score.get)
            for k in range(free):
                if best[k] in (min(axes[k]), max(axes[k])):
                    new = beyond(axes[k], best[k])
                    if new is not None and new not in axes[k]: axes[k] = sorted(axes[k] + [new]); grown = True
        if not grown or len(score) > 600: break
        log("list grows:", [[round(v, 4) for v in a] for a in axes], flush=True)
    return axes, score


if __name__ == "__main__":
    for use in sys.argv[1:]:
        c = time.process_time(); axes, score = tune(use); pick = lambda ok: min((q for q in score if ok(q)), key=score.get)
        small = lambda q: q[0] in (.08, .16, .32, .64) and q[1] in (.5, .75) and q[2] in (1, 4, 16)
        best = {"2 dials": pick(lambda q: q[2] == 1), "3 dials": pick(lambda q: True), "2 dials, small list": pick(lambda q: small(q) and q[2] == 1), "3 dials, small list": pick(small)}
        json.dump({"use": use, "axes": axes, "best": best, "settings tried": {"2 dials": sum(q[2] == 1 for q in score), "3 dials": len(score), "2 dials, small list": 8, "3 dials, small list": 24},
                   "scores": [[*q, round(e, 5)] for q, e in score.items()], "cpu": time.process_time() - c}, open(f"runs/tune_{use.replace(' ', '_')}.json", "w"))
        print(use, {k: (v, round(10 ** score[v], 4)) for k, v in best.items()}, len(score), "settings", f"{time.process_time() - c:.1f} s", flush=True)
