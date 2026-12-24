"""Score the saved continuations and the saved copies. Usage: python score_tunes.py folder"""
import glob
import json
import os
import random
import sys

from tunes import make_sets, rule_score, same_places

PLANNED, OTHER = (0, 4), (1, 2, 3, 5, 6)


def interval(values):
    """95% interval of the mean from 10,000 draws of whole openings."""
    pick, n = random.Random(0), len(values)
    means = sorted(sum(pick.choices(values, k=n)) / n for _ in range(10_000))
    return means[250], means[9749]


def score(name, tunes):
    mean = lambda values: sum(values) / len(values)
    back = [same_places(t, 4) for t in tunes]
    low, high = interval(back)
    print(f"{name:34}{mean([rule_score(t) for t in tunes]):7.3f}{mean(back):9.3f} [{low:.3f}, {high:.3f}]"
          f"{mean([same_places(t, 4, PLANNED) for t in tunes]):9.3f}{mean([same_places(t, 4, OTHER) for t in tunes]):8.3f}"
          f"{mean([same_places(t, 3) for t in tunes]):8.3f}{mean([same_places(t, 2) for t in tunes]):8.3f}")


def copies(written, tunes):
    same = [sum(a == b for a, b in zip(w, t[16:24])) for w, t in zip(written, tunes)]
    return sum(s == 8 for s in same), sum(s >= 7 for s in same)


if __name__ == "__main__":
    sets, folder = make_sets(), sys.argv[1]
    runs = [json.load(open(path)) for path in sorted(glob.glob(os.path.join(folder, "*-?-?.json")))]
    print("Continued tunes, 200 test openings. Columns: rules, phrase 4 like the opening (seven places, interval),")
    print("only places 1 and 5, only the other five, phrase 3 like the opening, phrase 2 like the opening")
    score("repeat the opening", [list(x) * 4 for x in sets["test"]])
    for name, tunes in json.load(open(os.path.join(folder, "tables.json"))).items():
        score("table, " + name, tunes)
    for run in runs:
        for moment in ("best", "last"):
            score(f"{run['kind']}, width {run['width']}, seed {run['seed']}, step {run[moment]['step']}", run[moment]["answers"]["test"])
    print("\nDevelopment loss per tune (a perfect long-memory writer needs 8.43; a plan-first loss also counts the plan)")
    for run in runs:
        print(f"{run['kind']:5} width {run['width']} seed {run['seed']}: best {run['best']['development']:.2f} at step {run['best']['step']}, last {run['curve'][-1]['development']:.2f}")
    print("\nCopies of phrase 3, of 30 tunes: exact / at least 7 of 8")
    print(f"{'':34}{'trained 20 times':>18}{'once':>10}{'never':>10}")
    for run in runs:
        for moment in ("best", "last"):
            cells = ["{} / {}".format(*copies(run[moment]["answers"][g], sets[g])) for g in ("repeated", "once", "never")]
            print(f"{run['kind']}, width {run['width']}, seed {run['seed']}, step {run[moment]['step']}".ljust(34) + f"{cells[0]:>18}{cells[1]:>10}{cells[2]:>10}")
