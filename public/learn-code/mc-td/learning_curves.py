"""How fast do they learn? n-step targets and traces on three worlds.

python learning_curves.py tune     choose each step size on 50 tuning runs
python learning_curves.py score    200 fresh runs with the chosen steps
python learning_curves.py print    the tables, from the saved results
"""
import json
import sys

import numpy as np

from worlds import collect, courier_process, random_walk

STEPS = np.geomspace(0.01, 1, 12)
TUNING, FRESH = range(1000, 1050), range(2000, 2200)
FULL = 10 ** 9
WORLDS = {
    # name: (world, discount, episodes, values of n)
    "walk, 19 states": (random_walk(19), 1.0, 10, (1, 2, 4, 8, 16, FULL)),
    "walk, 5 states": (random_walk(5), 1.0, 10, (1, 2, 4, 8, 16, FULL)),
    "courier grid": (courier_process()[0], 0.9, 30, (1, 2, 4, 8, FULL)),
}
LAMBDAS = (0.0, 0.4, 0.8, 0.9, 1.0)


def run_n_step(sheets, size, steps, n, gamma):
    """The n-step learner of predict.py, for several step sizes at once."""
    V, kept = np.zeros((size, len(steps))), []
    for sheet in sheets:
        T = len(sheet)
        G_full, G = [], 0.0
        for _, reward, _, _ in reversed(sheet):
            G = reward + gamma * G
            G_full.append(G)
        G_full = G_full[::-1] + [0.0]
        for t in range(T):
            last = min(t + n, T)
            _, _, after, terminated = sheet[last - 1]
            target = G_full[t] - gamma ** (last - t) * G_full[last]      # the rewards in between
            if not terminated:
                target = target + gamma ** (last - t) * V[after]
            state = sheet[t][0]
            V[state] += steps * (target - V[state])
        kept.append(V.copy())
    return kept


def run_trace(sheets, size, steps, lam, gamma):
    """Accumulating trace, online, for several step sizes at once."""
    V, kept = np.zeros((size, len(steps))), []
    np.seterr(over="ignore", invalid="ignore")         # large steps can blow up; counted later
    for sheet in sheets:
        z = np.zeros(size)
        for state, reward, after, terminated in sheet:
            delta = reward - V[state] + (0.0 if terminated else gamma * V[after])
            z *= gamma * lam
            z[state] += 1.0
            V += z[:, None] * (steps * delta)
        kept.append(V.copy())
    return kept


def episode_error(kept, truth):
    """Root mean square over states, averaged over the episodes. A run that blows up gets inf."""
    with np.errstate(over="ignore", invalid="ignore"):
        error = np.mean([np.sqrt(((V - truth[:, None]) ** 2).mean(axis=0)) for V in kept], axis=0)
    return np.where(np.isfinite(error), error, np.inf)


def sheets_of(world, seed, episodes):
    world.rng = np.random.default_rng(seed)
    return [collect(world) for _ in range(episodes)]


def arms(ns):
    return [("n", n, run_n_step) for n in ns] + [("lambda", lam, run_trace) for lam in LAMBDAS]


def label(kind, value):
    return f"{kind} = {'to the end' if value == FULL else f'{value:g}'}"


def tune():
    chosen = {}
    for name, (world, gamma, episodes, ns) in WORLDS.items():
        size, truth = len(world.names), world.exact_values(gamma)
        table = {label(k, v): [] for k, v, _ in arms(ns)}
        for seed in TUNING:
            sheets = sheets_of(world, seed, episodes)
            for kind, value, run in arms(ns):
                table[label(kind, value)].append(episode_error(run(sheets, size, STEPS, value, gamma), truth))
        chosen[name] = {arm: {"mean error at each step": np.mean(rows, axis=0).tolist(),
                              "step": float(STEPS[np.argmin(np.mean(rows, axis=0))])}
                        for arm, rows in table.items()}
    with open("learning_curves.tuning.json", "w") as file:
        json.dump({"steps": STEPS.tolist(), "worlds": chosen}, file, indent=1)


def score():
    with open("learning_curves.tuning.json") as file:
        chosen = json.load(file)["worlds"]
    results = {}
    for name, (world, gamma, episodes, ns) in WORLDS.items():
        size, truth = len(world.names), world.exact_values(gamma)
        rows = {label(k, v): [] for k, v, _ in arms(ns)}
        lengths = []
        for seed in FRESH:
            sheets = sheets_of(world, seed, episodes)
            lengths += [len(sheet) for sheet in sheets]
            for kind, value, run in arms(ns):
                arm = label(kind, value)
                step = np.array([chosen[name][arm]["step"]])
                rows[arm].append(float(episode_error(run(sheets, size, step, value, gamma), truth)[0]))
        results[name] = {"mean steps in an episode": float(np.mean(lengths)),
                         "error of V = 0": float(np.sqrt((truth ** 2).mean())), "errors": rows}
    with open("learning_curves.json", "w") as file:
        json.dump(results, file, separators=(",", ":"))


def interval(differences, draws=10_000):
    """95% interval of the mean difference: draw the runs again, with repeats."""
    rng = np.random.default_rng(0)
    picks = rng.integers(len(differences), size=(draws, len(differences)))
    return np.percentile(differences[picks].mean(axis=1), (2.5, 97.5)).round(3) + 0.0      # no "-0.000"


def show():
    with open("learning_curves.json") as file:
        results = json.load(file)
    with open("learning_curves.tuning.json") as file:
        chosen = json.load(file)["worlds"]
    for name, result in results.items():
        errors = {arm: np.array(rows) for arm, rows in result["errors"].items()}
        full = errors["n = to the end"]
        print(f"{name}: {result['mean steps in an episode']:.1f} steps in an episode, "
              f"V = 0 has error {result['error of V = 0']:.3f}")
        print("  arm             step  median  middle half      minus n = 1       minus to the end")
        for arm, rows in errors.items():
            low, high = np.percentile(rows, (25, 75))
            a, b = interval(rows - errors["n = 1"]), interval(rows - full)
            print(f"  {arm:15s}{chosen[name][arm]['step']:5.2f} {np.median(rows):7.3f}  {low:.3f} to {high:.3f}"
                  f"  {a[0]:+.3f} to {a[1]:+.3f}  {b[0]:+.3f} to {b[1]:+.3f}")
        bad = {arm: int((~np.isfinite(rows)).sum()) for arm, rows in errors.items()}
        print("  runs that overflowed:", sum(bad.values()))


if __name__ == "__main__":
    {"tune": tune, "score": score, "print": show}[sys.argv[1] if len(sys.argv) > 1 else "print"]()
