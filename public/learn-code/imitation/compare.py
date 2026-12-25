"""All measured comparisons of the lesson. Every run is saved, so every number can be computed again.

python compare.py run NAME FIRST LAST     runs seeds FIRST to LAST - 1 and writes runs/NAME-FIRST.json
python compare.py tables                  prints the tables from the saved runs

NAME: answers, calm, tuning, gail, ends, walks, nofall
"""
import json
import sys
from pathlib import Path

import numpy as np
from clone import clone
from dagger import gather
from gail import PAYS, counted_shares, exact_shares, gail, note_walks
from mountain_path import MountainPath, best, outcome, walk

RUNS = Path(__file__).with_name("runs")
BUDGETS = [25, 50, 100, 200, 400, 800]
RULES = ["commonest", "nearest"]
SETTINGS = [(step, floor) for step in (0.1, 0.3) for floor in (1e-4, 1e-3, 1e-2)]
OWN_STEPS = 5000
CHOSEN = Path(__file__).with_name("chosen.json")          # written after the tuning runs, read by the final ones


def after(history, own_steps=None):
    """The policy after the last round, or after the last round with at most `own_steps` own steps."""
    rows = history if own_steps is None else history[history[:, 0] <= own_steps]
    if not len(rows):
        return None                                       # the first round alone took more steps
    row = rows[-1]
    return dict(own_steps=int(row[0]), own_walks=int(row[1]), own_falls=int(row[2]), hut=row[3], ravine=row[4], walking=row[5])


def gail_run(world, porter, seed, labels, **settings):
    walks = note_walks(world, porter, labels, np.random.default_rng(seed))
    notes = [pair for steps, _, _ in walks for pair in steps]
    history = gail(world, walks, seed + 10 ** 6, **settings)
    return dict(seed=seed, labels=labels, **settings, last=after(history), at5000=after(history, OWN_STEPS),
                copies={rule: outcome(world, clone(world, notes, rule))[0] for rule in RULES})


def run(name, first, last):
    world, rows = MountainPath(), []
    porter = best(world)[2]
    keys = ["hut", "own_steps", "own_walks", "own_falls", "porter_falls", "places"]
    calm = walk(MountainPath(slide=0.0), porter, np.random.default_rng(0))[0]
    for seed in range(first, last):
        if name == "answers":
            for rule in RULES:
                for method in ("clone", "dagger"):
                    for labels, x in gather(world, porter, rule, BUDGETS, seed, method).items():
                        rows.append(dict(seed=seed, rule=rule, method=method, labels=labels, **dict(zip(keys, map(float, x)))))
        elif name == "calm":
            for rule in RULES:
                rows.append(dict(seed=seed, rule=rule, method="calm notes only", labels=100, hut=outcome(world, clone(world, calm, rule))[0]))
                for labels, x in gather(world, porter, rule, [25, 50, 100], seed, "dagger", first=calm).items():
                    rows.append(dict(seed=seed, rule=rule, method="calm notes, then questions", labels=labels, **dict(zip(keys, map(float, x)))))
        elif name == "tuning":
            grid = SETTINGS + ([tuple(x) for x in json.loads(CHOSEN.read_text())["extension"]] if CHOSEN.exists() else [])
            for step, floor in grid:
                for labels in (25, 100):
                    rows.append(gail_run(world, porter, seed, labels, step=step, floor=floor))
        else:
            chosen = json.loads(CHOSEN.read_text())
            setting = dict(step=chosen["step"], floor=chosen["floor"])
            if name == "gail":
                rows += [gail_run(world, porter, seed, labels, **setting) for labels in (25, 100)]
            elif name == "ends":
                rows += [gail_run(world, porter, seed, 100, pay=pay, end_is_place=end, **setting) for pay in PAYS for end in (True, False)]
            elif name == "walks":
                rows += [gail_run(world, porter, seed, 100, end_is_place=False, per_round=n, rounds=40, **setting) for n in (10, 100, 600)]
            elif name == "nofall":                            # planned only after the results of `gail` were seen
                walks = note_walks(world, porter, 100, np.random.default_rng(seed))
                kept = [w for w in walks if w[1] != 1]        # whole walks that end in the ravine are taken out
                if len(kept) < len(walks):
                    history = gail(world, kept, seed + 10 ** 6, **setting)
                    rows.append(dict(seed=seed, labels=sum(len(steps) for steps, _, _ in kept), **setting, last=after(history)))
            else:
                sys.exit(__doc__)
    RUNS.mkdir(exist_ok=True)
    (RUNS / f"{name}-{first}.json").write_text("[\n" + ",\n".join(json.dumps(row) for row in rows) + "\n]\n")


def load(name):
    files = sorted(RUNS.glob(f"{name}-*.json"), key=lambda f: int(f.stem.split("-")[-1]))
    return [row for f in files for row in json.loads(f.read_text())]


def interval(x, times=10000):
    """Mean with a 95% bootstrap interval over runs."""
    x = np.asarray(x, float)
    means = x[np.random.default_rng(0).integers(0, len(x), (times, len(x)))].mean(1)
    return x.mean(), *np.percentile(means, [2.5, 97.5])


def text(x, digits=3):
    m, lo, hi = interval(x)
    return f"{m:.{digits}f} [{lo:.{digits}f}, {hi:.{digits}f}]"


def tables():
    pick = lambda rows, **want: [r for r in rows if all(r[k] == v for k, v in want.items())]
    column = lambda rows, key: np.array([r[key] for r in rows])
    world = MountainPath()
    top = outcome(world, best(world)[2])[0]
    rows = load("answers")
    if rows:
        print("THE SAME NUMBER OF ANSWERS. Chance to reach the hut, mean over runs")
        for rule in RULES:
            print(f"rule for places without notes: {rule} move" if rule == "commonest" else f"rule for places without notes: {rule} noted place")
            print("labels     copy    DAgger   difference, 95% interval     failed walks removed   runs below 0.9   own steps  own falls  porter's falls")
            for labels in BUDGETS:
                a, b = (pick(rows, rule=rule, method=m, labels=labels) for m in ("clone", "dagger"))
                x, y = column(a, "hut"), column(b, "hut")
                removed = (y.mean() - x.mean()) / (1 - x.mean())
                print(f"{labels:6}  {x.mean():7.3f}  {y.mean():8.3f}   {text(y - x)}   {removed:18.0%}   {(x < 0.9).sum():6} {(y < 0.9).sum():6}   "
                      f"{column(b, 'own_steps').mean():9.1f}  {column(b, 'own_falls').mean():9.2f}  {column(a, 'porter_falls').mean():6.2f} {column(b, 'porter_falls').mean():6.2f}")
        print(f"runs: {len(x)}; the porter reaches the hut with chance {top:.4f}")
    rows = load("calm")
    if rows:
        print("\nCALM NOTES, THEN QUESTIONS ON THE WET PATH")
        for rule in RULES:
            base = column(pick(rows, rule=rule, method="calm notes only"), "hut")
            for labels in (25, 50, 100):
                b = pick(rows, rule=rule, method="calm notes, then questions", labels=labels)
                y = column(b, "hut")
                print(f"{rule:10} {labels:4} labels: calm notes only {base[0]:.3f}, with questions {text(y)}, difference {text(y - base)}, own falls {column(b, 'own_falls').mean():.2f}, own steps {column(b, 'own_steps').mean():.0f}")
        print(f"runs: {len(y)}")
    rows = load("tuning")
    if rows:
        print("\nGAIL, CHOOSING THE SETTING. Mean chance over 25 and 100 labels")
        for step, floor in dict.fromkeys((r["step"], r["floor"]) for r in rows):
            two = [np.mean([r["last"]["hut"] for r in pick(rows, step=step, floor=floor, labels=n)]) for n in (25, 100)]
            print(f"step {step:<5} floor {floor:<7g} mean {np.mean(two):.4f}   25 labels {two[0]:.4f}   100 labels {two[1]:.4f}")
    rows = load("gail")
    if rows:
        print("\nGAIL AGAINST COPIES OF THE SAME NOTES")
        for labels in (25, 100):
            group = pick(rows, labels=labels)
            copies = {rule: np.array([r["copies"][rule] for r in group]) for rule in RULES}
            better = max(RULES, key=lambda rule: copies[rule].mean())
            print(f"{labels} labels, {len(group)} runs: " + ", ".join(f"copy ({rule}) {text(x)}" for rule, x in copies.items()))
            for when in ("at5000", "last"):
                y, get = np.array([r[when]["hut"] for r in group]), lambda key: np.array([r[when][key] for r in group])
                removed = (y.mean() - copies[better].mean()) / (1 - copies[better].mean())
                print(f"  {'at most 5,000 own steps' if when == 'at5000' else 'after 200 rounds':24} hut {text(y)}, against the better copy {text(y - copies[better])}, failed walks removed {removed:.0%}, "
                      f"lowest {y.min():.3f}, own steps {get('own_steps').mean():,.0f}, own walks {get('own_walks').mean():,.0f}, own falls {get('own_falls').mean():,.0f} ({get('own_falls').min()} to {get('own_falls').max()})")
    again = load("nofall")
    if rows and again:
        print("\nWHY 100 LABELS ENDED BELOW 25. Looked at after the results were seen")
        walks = {(n, seed): note_walks(world, best(world)[2], n, np.random.default_rng(seed)) for n in (25, 100) for seed in {r["seed"] for r in rows}}
        fell = lambda r: sum(end == 1 for _, end, _ in walks[r["labels"], r["seed"]])
        for n in (25, 100):
            for some in (False, True):
                y = np.array([r["last"]["hut"] for r in pick(rows, labels=n) if (fell(r) > 0) == some])
                if len(y):
                    print(f"{n:4} labels, notes {'with a fall' if some else 'without   '}: {len(y):2} sets, hut mean {y.mean():.4f}, {y.min():.3f} to {y.max():.3f}")
        print(f"the ravine's share of the porter's time: {exact_shares(world, best(world)[2])[1][1]:.3f}")
        print("seed   falls in the notes   ravine's share in the notes   hut    own falls   the falling walk taken out: labels   hut    own falls")
        for b in again:
            a = pick(rows, labels=100, seed=b["seed"])[0]
            print(f"{b['seed']}   {fell(a):18}   {counted_shares(world, walks[100, b['seed']])[1][1]:27.3f}   {a['last']['hut']:.3f}  {a['last']['own_falls']:9}   {b['labels']:34}   {b['last']['hut']:.3f}  {b['last']['own_falls']:9}")
    rows = load("ends")
    if rows:
        print("\nTHE END RULE. 100 labels, policy after 200 rounds, means")
        print("pay         end               hut, 95% interval       ravine  still walking   runs below 0.5   own falls   own steps")
        for pay in PAYS:
            for end in (True, False):
                group = [r["last"] for r in pick(rows, pay=pay, end_is_place=end)]
                y = column(group, "hut")
                print(f"{pay:10}  {'as a place' if end else 'worth 0':11}  {text(y)}  {column(group, 'ravine').mean():9.3f}  {column(group, 'walking').mean():13.3f}   {(y < 0.5).sum():6} of {len(y)}   {column(group, 'own_falls').mean():9,.0f}   {column(group, 'own_steps').mean():9,.0f}")
    rows = load("walks")
    if rows:
        print("\nWALKS PER ROUND. Difference of logs, end worth 0, 40 rounds, every run")
        for n in (10, 100, 600):
            group = pick(rows, per_round=n)
            y = np.sort([r["last"]["hut"] for r in group])
            print(f"{n:4} walks: " + " ".join(f"{v:.2f}" for v in y) + f"   median {np.median(y):.2f}   own steps {np.mean([r['last']['own_steps'] for r in group]):,.0f}")


if __name__ == "__main__":
    if sys.argv[1:2] == ["run"] and len(sys.argv) == 5:
        run(sys.argv[2], int(sys.argv[3]), int(sys.argv[4]))
    elif sys.argv[1:] == ["tables"]:
        tables()
    else:
        sys.exit(__doc__)
