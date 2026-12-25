"""From saved scores to a statement: every number of sections 8 to 11.

    python report.py            reads scores.json and prints the tables
    python report.py collect    first gathers runs/*.json into scores.json
"""
import json
import sys
from pathlib import Path

import numpy as np

COMPARISONS = [("CartPole", 50), ("CartPole", 500), ("Pendulum", 50),
               ("Mountain Car", 200), ("Grid", 20)]
# mean evaluation return of random moves and of a simple rule (tasks.py)
REFERENCE = {"CartPole": (21.7, 500.0), "Pendulum": (-1202.6, -146.1),
             "Mountain Car": (-999.8, -119.3), "Grid": (-34.1, 3.1)}
FAILED = {"CartPole": 21.7, "Pendulum": -1202.6, "Mountain Car": -1000.0, "Grid": 0.0}


def iqm(scores):
    """Interquartile mean along the last axis: drop the lowest and the highest
    quarter (rounded down), average the rest."""
    x = np.sort(scores, axis=-1)
    cut = x.shape[-1] // 4
    return x[..., cut: x.shape[-1] - cut].mean(-1)


def redraw(scores, times, rng):
    """`times` samples of whole runs, drawn with replacement."""
    return scores[rng.integers(len(scores), size=(times, len(scores)))]


def difference(a, b, rng, summary=iqm, times=10_000):
    """summary(a) - summary(b) and its 95% percentile interval over runs."""
    draws = summary(redraw(a, times, rng)) - summary(redraw(b, times, rng))
    low, high = np.percentile(draws, [2.5, 97.5])
    return summary(a) - summary(b), low, high


def chance_ahead(a, b):
    """P(X > Y) for one run of each learner; a tie counts one half."""
    return (a[:, None] > b).mean() + 0.5 * (a[:, None] == b).mean()


def normalise(scores, task):
    low, high = REFERENCE[task]
    return (scores - low) / (high - low)


def pooled(groups, times, rng):
    """IQM over all tasks together, redrawn inside each task."""
    parts = [redraw(g, times, rng) for g in groups]
    return iqm(np.concatenate(parts, axis=1))


def profile(groups, levels):
    """Share of runs above each level, every task counting the same."""
    return np.mean([[(g > x).mean() for x in levels] for g in groups], axis=0)


def coverage(a, b, size, rng, studies=2000, times=1000):
    """Small studies drawn from the 200 saved runs. How often does the interval
    contain the IQM of all 200 runs, call one learner different from itself,
    and find the gap between the two learners?"""
    hit = false = found = 0
    for _ in range(studies):
        x, twin, y = rng.choice(a, size), rng.choice(a, size), rng.choice(b, size)
        dx, dt, dy = (iqm(redraw(s, times, rng)) for s in (x, twin, y))
        low, high = np.percentile(dx, [2.5, 97.5])
        hit += low <= iqm(a) <= high
        low, high = np.percentile(dx - dt, [2.5, 97.5])
        false += low > 0 or high < 0
        low, high = np.percentile(dx - dy, [2.5, 97.5])
        found += low > 0 or high < 0
    return 100 * hit / studies, 100 * false / studies, 100 * found / studies


def collect():
    data = {"final": {}, "tuning": {}}
    for file in sorted(Path("runs").glob("*.json")):
        kind, _, key = file.stem.partition(" ")
        result = json.loads(file.read_text())
        if kind == "final":
            data["final"][key] = {"step_size": result["step_size"],
                                  "scores": [round(x, 4) for x in result["scores"]]}
        else:
            data["tuning"][key] = {k: round(float(iqm(np.array(v))), 2) for k, v in result.items()}
    Path("scores.json").write_text(json.dumps(data))


def main():
    final = json.loads(Path("scores.json").read_text())["final"]
    steps = {"CartPole": 30_000, "Pendulum": 60_000, "Mountain Car": 60_000, "Grid": 1_000}

    def runs(task, limit, copy, constant=0, count=None):
        return np.array(final[f"{task} {limit} {copy} {constant} {count or steps[task]}"]["scores"])

    rng = np.random.default_rng(2027)
    print("task, limit          mean keeps/stops    IQM keeps/stops   IQM difference [95%]"
          "      P(X>Y)  failed of 200")
    for task, limit in COMPARISONS:
        a, b = runs(task, limit, "keeps"), runs(task, limit, "stops")
        gap, low, high = difference(a, b, rng)
        fails = (a <= FAILED[task]).sum(), (b <= FAILED[task]).sum()
        print(f"{task + ', ' + str(limit):18s} {a.mean():8.2f} /{b.mean():8.2f}  {iqm(a):8.2f} /{iqm(b):8.2f}"
              f"  {gap:7.2f} [{low:7.2f}, {high:7.2f}]  {chance_ahead(a, b):5.2f}   {fails[0]:3d} /{fails[1]:3d}")

    extra = np.random.default_rng(2029)
    print("\nfailed runs in percent, keeps - stops [95%]")
    for task, limit in COMPARISONS:
        a, b = (100.0 * (runs(task, limit, copy) <= FAILED[task]) for copy in ("keeps", "stops"))
        gap, low, high = difference(a, b, extra, lambda x: x.mean(-1))
        print(f"  {task}, {limit}: {gap:.1f} [{low:.1f}, {high:.1f}]")

    four = [c for c in COMPARISONS if c != ("CartPole", 500)]
    groups = {copy: [normalise(runs(t, l, copy), t) for t, l in four] for copy in ("keeps", "stops")}
    print("\nfour tasks together, normalised (random moves 0, simple rule 1), CartPole at limit 50")
    draws = {copy: pooled(g, 10_000, rng) for copy, g in groups.items()}
    for copy, g in groups.items():
        low, high = np.percentile(draws[copy], [2.5, 97.5])
        print(f"  {copy}: IQM {iqm(np.concatenate(g)):.3f} [{low:.3f}, {high:.3f}]"
              f"   per task {[round(float(iqm(x)), 2) for x in g]}")
    low, high = np.percentile(draws["keeps"] - draws["stops"], [2.5, 97.5])
    print(f"  difference [{low:.3f}, {high:.3f}]")
    ahead = np.mean([chance_ahead(a, b) for a, b in zip(groups["keeps"], groups["stops"])])
    print(f"  probability of improvement, mean over tasks: {ahead:.3f}")
    for copy, g in groups.items():
        owner = np.repeat(np.arange(len(g)), 200)[np.argsort(np.concatenate(g), kind="stable")]
        middle = np.bincount(owner[len(owner) // 4: -(len(owner) // 4)], minlength=len(g))
        print(f"  runs of {copy} inside the pooled middle half, by task: {middle.tolist()}")
    levels = np.array([0, 0.25, 0.5, 0.75, 1.0])
    for copy, g in groups.items():
        print(f"  share of {copy} runs above {levels.tolist()}: {profile(g, levels).round(2).tolist()}")

    usual = {copy: [normalise(runs("CartPole", 500, copy), "CartPole"), *g[1:]] for copy, g in groups.items()}
    other = np.random.default_rng(2028)
    low, high = np.percentile(pooled(usual["keeps"], 10_000, other) - pooled(usual["stops"], 10_000, other), [2.5, 97.5])
    print(f"  with CartPole at limit 500 instead: IQM {iqm(np.concatenate(usual['keeps'])):.3f}"
          f" and {iqm(np.concatenate(usual['stops'])):.3f}, difference [{low:.3f}, {high:.3f}]")

    print("\nadding a constant (training limit 50): mean scores; change of 'stops' over pairs of runs")
    for task, constants in (("Pendulum", (0, 5, 17)), ("CartPole", (0, -1, -2))):
        keeps = [runs(task, 50, "keeps", c) for c in constants]
        stops = [runs(task, 50, "stops", c) for c in constants]
        print(f"  {task}: keeps identical in every run:", all((k == keeps[0]).all() for k in keeps))
        for i, c in enumerate(constants):
            gap, low, high = difference(keeps[i], stops[i], rng, lambda x: x.mean(-1))
            line = f"    {c:3d}: keeps {keeps[i].mean():7.1f}  stops {stops[i].mean():7.1f}  keeps - stops {gap:6.1f} [{low:.1f}, {high:.1f}]"
            if i:
                change = stops[i] - stops[i - 1]
                low, high = np.percentile(redraw(change, 10_000, rng).mean(1), [2.5, 97.5])
                line += f"  change {change.mean():6.1f} [{low:.1f}, {high:.1f}]"
            print(line)
            if i:
                gap, low, high = difference(keeps[i], stops[i], extra)
                print(f"         IQM: keeps - stops {gap:.1f} [{low:.1f}, {high:.1f}]")
    a, b = (runs("Pendulum", 50, copy, 0, 200_000) for copy in ("keeps", "stops"))
    gap, low, high = difference(b, a, rng, lambda x: x.mean(-1))
    print(f"  Pendulum, 200,000 steps, no constant, means: keeps {a.mean():.1f}  stops {b.mean():.1f}  stops - keeps {gap:.1f} [{low:.1f}, {high:.1f}]")
    gap, low, high = difference(b, a, extra)
    print(f"  the same runs, IQM: keeps {iqm(a):.1f}  stops {iqm(b):.1f}  stops - keeps {gap:.1f} [{low:.1f}, {high:.1f}]")

    a, b = runs("CartPole", 50, "keeps"), runs("CartPole", 50, "stops")
    few = np.array([abs(rng.choice(a, 5).mean() - rng.choice(a, 5).mean()) for _ in range(20_000)])
    best = np.array([rng.choice(a, 5).max() for _ in range(20_000)])
    print(f"\nCartPole keeps, limit 50: mean {a.mean():.1f}, 5th to 95th percentile of runs {np.percentile(a, [5, 95]).round(0)}")
    print(f"  two groups of 5 runs of this one learner: median gap {np.median(few):.1f}, one in ten above {np.percentile(few, 90):.1f}")
    print(f"  best of 5 runs, on average: {best.mean():.1f}")
    print("\nsmall studies, CartPole at limit 50, in percent\n runs  interval holds the IQM  same learner twice 'different'  real gap found")
    for size in (3, 5, 10, 20, 50):
        hit, false, found = coverage(a, b, size, rng)
        print(f" {size:4d} {hit:15.1f} {false:25.1f} {found:22.1f}")


if __name__ == "__main__":
    if sys.argv[1:] == ["collect"]:
        collect()
    main()
