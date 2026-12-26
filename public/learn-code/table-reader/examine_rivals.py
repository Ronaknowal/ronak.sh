"""python examine_rivals.py   scores the ordinary methods on the carts and tables of examine.py; saves runs/scores-rivals.npz."""
import json, time
import numpy as np
from carts import draw, log_score
import rivals as R
from real_tables import all_cuts

SIZES, CARTS, SEED = (3, 6, 12, 24, 40), 400, 1001
KINDS = ("step", "slope", "ring")
start = time.process_time()
best = {name: tried[0][1] for name, tried in json.load(open("runs/tuning-rivals.json")).items()}
print(best)
NAMES = ["process", "five", "near", "logistic", "share"]


def all_methods(x, y, asked):
    parts = R.five_parts(x, y, asked, *best["process"])
    return np.stack([parts[0][0], R.weigh(parts, *best["five"]), R.near(x, y, asked, *best["near"]), R.logistic(x, y, asked, *best["logistic"]), R.share_of_sweet(x, y, asked)])


out = np.zeros((len(NAMES), len(KINDS), len(SIZES), CARTS), np.float32)
for a, kind in enumerate(KINDS):
    for b, n in enumerate(SIZES):
        x, y = draw(np.random.default_rng([SEED, a, n]), {kind: 1.}, CARTS, n + 20)
        out[:, a, b] = log_score(all_methods(x[:, :n], y[:, :n], x[:, n:]), y[:, n:]).mean(-1)
    print(kind, out[:, a].mean(-1).round(3).tolist(), f"{time.process_time() - start:.0f} s", flush=True)
real, keys = [], []
for name, seed, n, (x, y, q, answer) in all_cuts():
    real.append(log_score(all_methods(x, y, q), answer).mean((1, 2)))
    keys.append(f"{name}|{seed}|{n}")
np.savez_compressed("runs/scores-rivals.npz", names=NAMES, scores=out.astype(np.float16), real=np.array(real), real_keys=keys)
print(f"time {time.process_time() - start:.0f} s")
