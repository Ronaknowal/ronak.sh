"""The training comparison. Every call is one short job and writes one file into results/.

python experiment.py tune ARM          three step sizes x three seeds
python experiment.py tune ARM 0.004    more step sizes, same seeds
python experiment.py final ARM PART    five fresh runs (parts 0, 1, ...)
"""
import json
import sys
import time

import numpy as np

from fit import fit, record, test_pushes
from learn import policy_of, train, untrained
from slide import draw_machines, draw_starts, good_trays, per_tray, play

# arm: (trained on, what the acting part sees)
ARMS = {
    "A": ("drawing", "+ past looks"),     # one setting
    "B": ("narrow", "+ past looks"),
    "C": ("wide", "+ past looks"),
    "G": ("wide", "+ own pushes"),
    "E": ("wide", "last look"),
    "D": ("fitted", "+ past looks"),      # settings fitted to one recording of its own machine
    "S": ("fitted to a sticking machine", "+ past looks"),
    "F": ("own", "+ past looks"),         # its own hidden machine
    "C2": ("wide", "+ past looks"),       # C, G and E again after a longer search for the step size
    "G2": ("wide", "+ own pushes"),
    "E2": ("wide", "last look"),
    "B2": ("narrow", "+ past looks"),     # two checks: B at 0.008 and C at 0.016
    "C16": ("wide", "+ past looks"),
}
STEP_SIZES = (5e-4, 1e-3, 2e-3)
TRAYS = 20


def test_sets():
    """Hidden machines for the final scores. Never used for a choice."""
    inside = draw_machines(np.random.default_rng(32001), "wide", 200)
    strong, late = (draw_machines(np.random.default_rng(s), "wide", 100) for s in (32002, 32003))
    strong["strength"] = np.random.default_rng(32004).uniform(2.5, 4, 100)
    late["delay"] = np.full(100, 5)
    first = lambda k: {key: v[:k].copy() for key, v in inside.items()}
    drawing = draw_machines(np.random.default_rng(0), "drawing", 10)
    return {
        "inside": inside, "strong": strong, "late": late, "drawing": drawing,
        "drawing, one step late": dict(drawing, delay=np.ones(10, int)),
        "load x2": dict(first(20), lag=2 * inside["lag"][:20]),
        "load x4": dict(first(20), lag=4 * inside["lag"][:20]),
        "sticking": dict(first(100), stick=np.full(100, 0.05)),
    }


def score(policy, machines, seed):
    rng, count = np.random.default_rng(seed), len(machines["strength"])
    runs = policy.runs                           # every run gets the same trays and the same sensor errors
    starts = np.tile(draw_starts(rng, count * TRAYS), (runs, 1))
    path, _ = play(policy, per_tray(machines, TRAYS), starts, rng)
    good = good_trays(path).reshape(runs, count, TRAYS).sum(-1)
    return good, np.abs(path).mean(0).reshape(runs, count, TRAYS).mean(-1)


def one(machines, i):
    return {k: v[i].item() for k, v in machines.items()}


def fitted(machine, i):
    pushes = test_pushes(np.random.default_rng(33000 + i))
    found = fit(record(machine, pushes, np.random.default_rng(34000 + i)), pushes)
    return dict(strength=found["strength"], delay=found["delay"], lag=found["lag"], stick=0.0), found["miss"]


def save(name, data):
    with open(f"results/{name}.json", "w") as f:
        json.dump(data, f)


if __name__ == "__main__":
    kind, arm = sys.argv[1:3]
    clock = time.process_time()
    if kind == "tune":
        # "one" stands for all learners of a single machine: A, D, S and F share its step size
        own = [one(draw_machines(np.random.default_rng(31000), "wide", 3), i) for i in range(3)]
        place, sees = (own, "+ past looks") if arm == "one" else ARMS[arm]
        check = {k: np.array([m[k] for m in own]) for k in own[0]} if arm == "one" else \
            draw_machines(np.random.default_rng(31001), place, 60)
        rows = []
        more = [float(x) for x in sys.argv[3:]]
        for step_size in more or STEP_SIZES:
            actor = train(place, sees, [1001, 1002, 1003], step_size)
            good, away = score(policy_of(actor, sees), check, 31002)
            if arm == "one":
                good, away = np.diag(good)[:, None], np.diag(away)[:, None]
            rows.append(dict(step_size=step_size, works=(good >= 18).mean(1).tolist(), good=good.tolist(), distance=away.mean(1).tolist()))
            print(arm, step_size, "works on", np.round((good >= 18).mean(1), 3), "distance", np.round(away.mean(1), 2), flush=True)
        save("-".join(["tune", arm] + sys.argv[3:]), dict(rows=rows, seconds=time.process_time() - clock))
        sys.exit()

    part, updates = int(sys.argv[3]), int(sys.argv[4]) if len(sys.argv) > 4 else 120
    step_size = json.load(open("results/step-sizes.json"))["one" if arm in "ADSF" else arm]
    seeds = [5000 + 1000 * list(ARMS).index(arm) + 5 * part + i for i in range(5)]
    sets, (place, sees), notes = test_sets(), ARMS[arm], None
    if arm in "DSF":
        index = [5 * part + i for i in range(5)] if arm != "F" else [part * 3 + i for i in range(3)]
        seeds = seeds[:len(index)] if arm != "F" else [12000 + i for i in index]
        source = sets["sticking"] if arm == "S" else sets["inside"]
        true = [one(source, i) for i in index]
        found = [(m, 0.0) for m in true] if arm == "F" else [fitted(m, i) for m, i in zip(true, index)]
        place = [f[0] for f in found]
        notes = dict(machines=index, true=true, trained_on=place, miss=[f[1] for f in found])
    actor = train(place, sees, seeds, step_size, updates)
    name = f"{arm}{updates if updates != 120 else ''}-{part}"
    out = dict(arm=arm, updates=updates, seeds=seeds, step_size=step_size, notes=notes, good={}, distance={})
    for i, (key, machines) in enumerate(sets.items()):
        good, away = score(policy_of(actor, sees), machines, 35000 + i)
        out["good"][key], out["distance"][key] = good.tolist(), np.round(away, 3).tolist()
    if arm == "C" and updates == 120 and part == 0:
        out["untrained"] = [score(policy_of(untrained(seeds), sees), sets["inside"], 35000)[0].tolist()]
    out["seconds"] = time.process_time() - clock
    save(name, out)
    np.savez_compressed(f"results/{name}.npz", *[w.detach().numpy() for w in actor])
    print(name, "seconds", round(out["seconds"]), "works on inside", np.round((np.array(out["good"]["inside"]) >= 18).mean(1), 3))
