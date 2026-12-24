"""Which changes to the training pictures help? Decided on the validation pictures only.

python augment.py SEED [A|B]   trains five networks, one per policy, and saves their validation answers
python augment.py              compares the policies over the seeds that have been run
"""
import json
import sys
import time

import numpy as np

from network import DEVICE, POLICIES, scores, train
from shelf import WORK, load


def run(seed, data):
    t, v, start = load(f"train-{data}"), load("validation"), time.time()
    answers = {name: scores(train(t["x"], t["y"], seed, steps), v["x"]).argmax(1).tolist() for name, steps in POLICIES.items()}
    (WORK / f"augment-{data}-{seed}.json").write_text(json.dumps(answers))
    print(f"training set {data}, seed {seed}: five networks in {time.time() - start:.0f} s on {DEVICE}")


def compare(data):
    v = load("validation")
    files = sorted(WORK.glob(f"augment-{data}-*.json"))
    names, objects = list(POLICIES), np.unique(v["object"])
    right = np.array([[np.array(json.loads(f.read_text())[n]) == v["y"] for n in names] for f in files])
    by_object = np.stack([right[..., v["object"] == o].mean(-1) for o in objects], -1)     # seed, policy, object
    kind, mean = objects // 1000, by_object.mean((0, 2))
    best, g = mean.argmax(), np.random.default_rng(0)
    draws = np.concatenate([g.choice(np.flatnonzero(kind == k), (4000, (kind == k).sum())) for k in range(5)], 1)
    seeds = g.integers(len(files), size=(4000, len(files)))
    print(f"\ntraining set {data}, {len(files)} seeds, {len(v['y'])} validation pictures of {len(objects)} objects")
    print(f"{'policy':40} correct  lowest-highest seed  behind the best (95% interval)")
    for i, name in enumerate(names):
        gap = np.array([(by_object[s][:, best] - by_object[s][:, i])[:, d].mean() for s, d in zip(seeds, draws)])
        low, high = np.percentile(gap, [2.5, 97.5]) + 0
        per_seed = by_object[:, i].mean(1)
        print(f"{name:40} {mean[i]:.3f}    {per_seed.min():.3f}-{per_seed.max():.3f}         "
              + ("best" if i == best else f"{mean[best] - mean[i]:.3f} ({low:.3f} to {high:.3f})"))


if __name__ == "__main__":
    if len(sys.argv) > 1:
        run(int(sys.argv[1]), sys.argv[2] if len(sys.argv) > 2 else "A")
    else:
        for data in "AB":
            if list(WORK.glob(f"augment-{data}-*.json")):
                compare(data)
