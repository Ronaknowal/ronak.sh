"""Does the full return need a small step because states come back?

The full return is learned in two ways: every visit is an update, or only the
first visit of each episode. Everything else is the same. TD(0) stands beside
them. Steps are chosen on 50 tuning runs and scored on 200 fresh ones; no
episode is shared with learning_curves.py.

python first_visit.py run      tune, then score (about 1 minute)
python first_visit.py print    the table, from the saved results
"""
import json
import sys

import numpy as np

from learning_curves import FULL, STEPS, WORLDS, episode_error, interval, run_n_step, sheets_of
from predict import returns

TUNING, FRESH = range(5000, 5050), range(6000, 6200)


def run_first_visit(sheets, size, steps, gamma):
    """One update per state and episode, towards the return after its first visit."""
    V, kept = np.zeros((size, len(steps))), []
    for sheet in sheets:
        seen = set()
        for (state, *_), G in zip(sheet, returns(sheet, gamma)):
            if state not in seen:
                seen.add(state)
                V[state] += steps * (G - V[state])
        kept.append(V.copy())
    return kept


ARMS = {
    "every visit": lambda sheets, size, steps, gamma: run_n_step(sheets, size, steps, FULL, gamma),
    "first visit": run_first_visit,
    "TD(0)": lambda sheets, size, steps, gamma: run_n_step(sheets, size, steps, 1, gamma),
}


def visits_per_state(sheets):
    """How often a state is visited in an episode that visits it at all."""
    return sum(map(len, sheets)) / sum(len({row[0] for row in sheet}) for sheet in sheets)


def run():
    results = {}
    for name, (world, gamma, episodes, _) in WORLDS.items():
        size, truth = len(world.names), world.exact_values(gamma)
        tuning = {arm: [] for arm in ARMS}
        for seed in TUNING:
            sheets = sheets_of(world, seed, episodes)
            for arm, learn in ARMS.items():
                tuning[arm].append(episode_error(learn(sheets, size, STEPS, gamma), truth))
        means = {arm: np.mean(rows, axis=0) for arm, rows in tuning.items()}
        best = {arm: int(np.argmin(mean)) for arm, mean in means.items()}
        errors, visits = {arm: [] for arm in ARMS}, []
        for seed in FRESH:
            sheets = sheets_of(world, seed, episodes)
            visits.append(visits_per_state(sheets))
            for arm, learn in ARMS.items():
                step = STEPS[[best[arm]]]
                errors[arm].append(float(episode_error(learn(sheets, size, step, gamma), truth)[0]))
        results[name] = {"visits": float(np.mean(visits)), "steps": STEPS.tolist(),
                         "best": best, "tuning": {a: m.tolist() for a, m in means.items()},
                         "errors": errors}
    with open("first_visit.json", "w") as file:
        json.dump(results, file, separators=(",", ":"))


def show():
    with open("first_visit.json") as file:
        results = json.load(file)
    for name, result in results.items():
        errors = {arm: np.array(rows) for arm, rows in result["errors"].items()}
        print(f"{name}: a state that is visited is visited {result['visits']:.1f} times in the episode")
        print("  full return   step  median  middle half      minus every visit  minus TD(0)")
        for arm, rows in errors.items():
            low, high = np.percentile(rows, (25, 75))
            a, b = interval(rows - errors["every visit"]), interval(rows - errors["TD(0)"])
            print(f"  {arm:12s}{result['steps'][result['best'][arm]]:6.3f} {np.median(rows):7.3f}  "
                  f"{low:.3f} to {high:.3f}   {a[0]:+.3f} to {a[1]:+.3f}   {b[0]:+.3f} to {b[1]:+.3f}")


if __name__ == "__main__":
    {"run": run, "print": show}[sys.argv[1] if len(sys.argv) > 1 else "print"]()
