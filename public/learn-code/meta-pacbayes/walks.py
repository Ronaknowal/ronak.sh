"""More walks for each dog, one dog alone, and two ways to make a promise void.

python walks.py more      which learner gets the best promise with 4 to 128 walks for each dog
python walks.py alone     one dog, nothing to spare: all walks and the bound, or a split
python walks.py void      shares chosen after looking; a kennel that meets other dogs
"""
import json
import sys
from math import log

import numpy as np

from bounds import DELTA, hidden_example, largest_error, new_task, one_task, price, wilson
from dogs import FAMILY, LEARNERS, TRUE_ERROR, WRONG, adapt, draw_dogs, draw_walks, shares_before

THREE = {"none": (3, 8, 0), "mild": (3, 1, 1), "strong": (3, 4, 16)}       # the three learners of the lab


def average(learner, limits, errors, walks):
    """Support error, price and true error, averaged over the drawn dogs."""
    after = adapt(learner, errors)
    true = (after @ TRUE_ERROR)[np.arange(len(limits)), limits]
    return (after * errors).sum(1).mean() / walks, price(after, shares_before(*learner[:2])).mean(), true.mean()


def more(dogs=40_000):
    rng, saved = np.random.default_rng(9300), {}
    print("picked by the sharper promise, averages over 40,000 dogs for each number of walks")
    for walks in (4, 8, 16, 32, 64, 128):
        limits, kinds = draw_dogs(rng, dogs, walks)
        errors = kinds @ WRONG
        seen, paid, truth = np.array([average(g, limits, errors, walks) for g in LEARNERS]).T
        line = f"{walks:4d} walks, best learner {truth.min():.3f} |"
        for tasks in (100, 1000, 10**9):
            _, _, root, sharp = new_task(seen, paid, tasks, walks, len(LEARNERS))
            h, g = sharp.argmin(), root.argmin()
            line += f" {tasks:,} dogs: {LEARNERS[h]} {sharp[h]:.3f}, truth {truth[h]:.3f} (square root {LEARNERS[g]} {root[g]:.3f}, {truth[g]:.3f}) |"
        print(line)
        saved[walks] = {k: [round(float(x[LEARNERS.index(v)]), 6) for x in (seen, paid, truth)] for k, v in THREE.items()}
    with open("runs/more-walks-dogs40000-seed9300.json", "w", newline="\n") as f:
        json.dump(saved, f, indent=1)


def alone(dogs=40_000):
    """Settings are chosen on seed 9400 by the average promise and scored on seed 9401."""
    print("walks | all walks: promise, truth | split: promise, truth, walks kept back | split minus all, promise")
    for walks in (10, 20, 40, 80):
        options = [("all", s, trust, 0) for s in (1, 2) for trust in (1, 2, 4, 8)]
        options += [("split", s, trust, round(walks * part)) for s in (1, 2) for trust in (1, 2, 4, 8) for part in (0.4, 0.5, 0.6, 0.7)]

        def score(option, seed):
            way, s, trust, kept = option
            rng = np.random.default_rng(seed)
            limits = rng.choice(7, dogs, p=FAMILY)
            errors = draw_walks(rng, limits, walks - kept) @ WRONG
            after = adapt((3, s, trust), errors)
            if way == "all":
                promise = one_task((after * errors).sum(1) / walks, price(after, shares_before(3, s)), walks)[1]
            else:
                promise = hidden_example((after * (draw_walks(rng, limits, kept) @ WRONG)).sum(1) / kept, kept)
            return promise, (after @ TRUE_ERROR)[np.arange(dogs), limits]

        final = {}
        for way in ("all", "split"):
            choice = min((o for o in options if o[0] == way), key=lambda o: score(o, 9400)[0].mean())
            final[way] = (choice, *score(choice, 9401))
        a, b = final["all"], final["split"]
        gap = b[1] - a[1]
        half = 1.96 * gap.std() / dogs ** 0.5
        broken = [int((x[1] < x[2]).sum()) for x in (a, b)]
        print(f"{walks:4d} | {a[1].mean():.3f}, {a[2].mean():.3f} | {b[1].mean():.3f}, {b[2].mean():.3f}, {b[0][3]} | {gap.mean():+.3f} [{gap.mean() - half:+.3f}, {gap.mean() + half:+.3f}] | broken {broken[0] / dogs:.2%}, {broken[1] / dogs:.2%}")


def void(dogs=400_000, walks=8):
    """A dog that decides by coin. The rules are all 64 tables 'goes / stays' over the six strengths."""
    rng = np.random.default_rng(9500)
    rain, went = rng.integers(0, 6, (dogs, walks)), rng.integers(0, 2, (dogs, walks))
    fewest = sum(np.minimum(((rain == x) & (went == 1)).sum(1), ((rain == x) & (went == 0)).sum(1)) for x in range(6))
    for name, paid in (("'this table was my choice from the start'", 0.0), ("paid from even shares over 64 tables", log(64))):
        broken = int((one_task(fewest / walks, paid, walks)[1] < 0.5).sum())
        low, high = wilson(broken, dogs)
        print(f"{name:45s} broken {broken / dogs:.1%}, 95% interval {low:.2%} to {high:.2%}")
    from dogs import exact_table
    t = exact_table()
    print("\nThe kennel of 1,000 dogs from our family, and then only dogs with limit 6")
    for learner in ((3, 8, 0), (3, 4, 16)):
        g = LEARNERS.index(learner)
        sharp = float(new_task(t["mean_seen"][g], t["mean_paid"][g], 1000, 8, len(LEARNERS))[3])
        print(f"{learner}: promise {sharp:.3f}, truth for the family {t['truth'][g]:.3f}, for limit 6 {t['by_limit'][g][6]:.3f}")


if __name__ == "__main__":
    dict(more=more, alone=alone, void=void)[sys.argv[1]]()
