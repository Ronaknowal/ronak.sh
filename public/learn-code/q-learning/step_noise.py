"""Where 5,000 episodes lead, when only the step size changes and when exploration shrinks,
and what a second table does here. 200 runs for every line. `--save` writes step-noise.json for the drawing.
"""
import json
import sys
import numpy as np
from many_runs import ENDS, road_counts, train

RUNS, EPISODES = 200, 5000


def report(label, Q):
    counts = road_counts(Q)
    print(f"  {label:26s}" + "  ".join(f"{name} {counts[name]:3d}" for name in ENDS), flush=True)
    return counts


def main():
    print("SARSA, epsilon 0.1 all the time; exploration off after 5,000 episodes")
    seeds = iter(np.random.SeedSequence(7507).spawn(3))
    saved = {}
    for label, step in (("step size 0.3", 0.3), ("step size 0.05", 0.05), ("step size k^-0.7", lambda k: k ** -0.7)):
        Q, _ = train("SARSA", RUNS, EPISODES, np.random.default_rng(next(seeds)), step, 0.1)
        saved[label] = report(label, Q)

    print("\nepsilon = 0.1 for 100 episodes, then 10 / episode; step size 0.2")
    print(f"  epsilon in the last episode: {10 / EPISODES}")
    seeds = iter(np.random.SeedSequence(7508).spawn(3))
    for method in ("SARSA", "expected SARSA", "Q-learning"):
        Q, _ = train(method, RUNS, EPISODES, np.random.default_rng(next(seeds)), 0.2,
                     lambda episode: np.minimum(0.1, 10 / episode))
        saved["shrinking, " + method] = report(method, Q)

    print("\none table and two; epsilon 0.1 all the time, step size 0.5")
    seeds = iter(np.random.SeedSequence(7511).spawn(2))
    for method in ("Q-learning", "double Q-learning"):
        Q, _ = train(method, RUNS, EPISODES, np.random.default_rng(next(seeds)), 0.5, 0.1)
        report(method, Q)
    if "--save" in sys.argv:
        with open("step-noise.json", "w") as file:
            json.dump(saved, file)


if __name__ == "__main__":
    main()
