"""Training return and evaluation return of three learners on the cliff, 1,000 runs each.

Step sizes were chosen on other seeds. `--save` writes two-scores.json for the drawings
and two-scores-runs.json with the training return of every single run.
"""
import json
import sys
import numpy as np
from many_runs import ENDS, road_counts, train
from cliff import epsilon_greedy, expected_return

METHODS = ("SARSA", "expected SARSA", "Q-learning")
BEST_STEP = {"SARSA": 0.5, "expected SARSA": 1.0, "Q-learning": 0.9}
RUNS, EPISODES, EPSILON = 1000, 500, 0.1


def middle_mean(x):
    """Interquartile mean: the average of the middle half of the runs."""
    cut = len(x) // 4
    return float(np.sort(x)[cut:len(x) - cut].mean())


def middle_half(x):
    low, high = np.percentile(x, [25, 75])
    return low, middle_mean(x), high


def interval(x, y, rng, draws=4000):
    """95% bootstrap interval, over runs, for the difference of two interquartile means."""
    gaps = [middle_mean(rng.choice(x, len(x))) - middle_mean(rng.choice(y, len(y))) for _ in range(draws)]
    return np.percentile(gaps, [2.5, 97.5])


def main():
    seeds = iter(np.random.SeedSequence(7506).spawn(9))
    saved, every = {}, {}
    for setting in ("step size 0.5 for all", "each at its best step size"):
        same = setting.startswith("step")
        print(setting)
        last = {}
        for method in METHODS:
            step = 0.5 if same else BEST_STEP[method]
            Q, returns = train(method, RUNS, EPISODES, np.random.default_rng(next(seeds)), step, EPSILON)
            last[method] = returns[:, -100:].mean(axis=1)
            every[f"{method}, {setting}"] = np.round(last[method], 2).tolist()
            low, middle, high = middle_half(last[method])
            exact = [expected_return(epsilon_greedy(table, EPSILON)) for table in Q]
            counts = road_counts(Q)
            print(f"  {method:15s} step {step}")
            print(f"    training return, episodes 401 to 500: middle mean {middle:.1f}, middle half {low:.1f} to {high:.1f},"
                  f" mean {last[method].mean():.1f}; all 500 episodes: mean {returns.mean():.1f}")
            print(f"    exact training return of the last table: middle mean {middle_mean(exact):.1f}")
            print("    exploration off, runs per road: " + ", ".join(f"{name} {counts[name]}" for name in ENDS))
            if same:
                saved[method] = {"mean": np.round(returns.mean(axis=0), 2).tolist(), "counts": counts,
                                 "last": [round(float(v), 1) for v in (low, middle, high)]}
        rng = np.random.default_rng(next(seeds))
        for one, two in (("expected SARSA", "SARSA"), ("SARSA", "Q-learning")):
            a, b = interval(last[one], last[two], rng)
            print(f"  {one} minus {two}, difference of middle means: 95% interval {a:.1f} to {b:.1f}")
    print("double Q-learning, step size 0.5 (section 9)")
    Q, returns = train("double Q-learning", RUNS, EPISODES, np.random.default_rng(next(seeds)), 0.5, EPSILON)
    every["double Q-learning"] = np.round(returns[:, -100:].mean(axis=1), 2).tolist()
    low, middle, high = middle_half(returns[:, -100:].mean(axis=1))
    counts = road_counts(Q)
    print(f"    training return, episodes 401 to 500: middle mean {middle:.1f}, middle half {low:.1f} to {high:.1f}")
    print("    exploration off, runs per road: " + ", ".join(f"{name} {counts[name]}" for name in ENDS))
    if "--save" in sys.argv:
        with open("two-scores.json", "w") as file:
            json.dump(saved, file)
        with open("two-scores-runs.json", "w") as file:
            json.dump(every, file)


if __name__ == "__main__":
    main()
