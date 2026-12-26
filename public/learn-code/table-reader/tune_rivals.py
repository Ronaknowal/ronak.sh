"""Settings of the ordinary methods: 30 for each, scored on made-up carts of the program with steps and slopes."""
import json, sys, time
from itertools import product
import numpy as np
from carts import BOTH, draw, log_score
import rivals as R

SIZES, CARTS, SEED = (6, 12, 24, 40), 300, 902
start = time.process_time()
exams = []
for n in SIZES:
    x, y = draw(np.random.default_rng([SEED, n]), BOTH, CARTS, n + 20)
    exams.append((x[:, :n], y[:, :n], x[:, n:], y[:, n:]))


def score(method):
    return float(np.mean([log_score(method(x, y, q), a).mean() for x, y, q, a in exams]))


def show(name, tried):
    tried.sort(key=lambda t: -t[0])
    print(name, len(tried), "settings; best", [(tuple(s), round(v, 4)) for v, s in tried[:4]], "worst", round(tried[-1][0], 4), f"{time.process_time() - start:.0f} s", flush=True)
    return tried


out = {}
out["process"] = show("Gaussian process (length, size)", [(score(lambda *a: R.process(*a, (l, l), s)[0]), (l, s)) for l, s in product((1.8, 2.7, 4, 6, 9), (8, 12, 18, 27, 40, 60))])
length, size = out["process"][0][1]
parts = [R.five_parts(x, y, q, length, size) for x, y, q, _ in exams]
out["five"] = show("five processes (share of the smooth one, trust)", [(float(np.mean([log_score(R.weigh(p, s, t), e[3]).mean() for p, e in zip(parts, exams)])), (s, t)) for s, t in product((.5, .7, .85, .95, .98, .995), (.5, .75, 1, 1.5, 2))])
out["near"] = show("near neighbours (width, doubt)", [(score(lambda *a: R.near(*a, w, d)), (w, d)) for w, d in product((.2, .3, .4, .5, .6), (.05, .1, .2, .3, .5, 1))])
out["logistic"] = show("logistic regression (pull, bends)", [(score(lambda *a: R.logistic(*a, p, b)), (p, b)) for p, b in product((.01, .02, .03, .05, .07, .1, .14, .2, .3, .45, .7, 1, 2, 4, 8), (False, True))])
json.dump(out, open("runs/tuning-rivals.json", "w"))
print(f"time {time.process_time() - start:.0f} s")
