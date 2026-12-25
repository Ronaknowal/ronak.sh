"""Reads runs/ and prints the tables of the lesson.   python report.py

Middle = mean of the middle half of the runs. Intervals: bootstrap over runs, 10,000 draws.
"""
import json
import pathlib

import numpy as np

HERE = pathlib.Path(__file__).parent
ARMS = [("none", 0), ("none", 32), ("policy", 32), ("vtrace", 32), ("none", 128), ("policy", 128), ("vtrace", 128)]
GOAL, BUDGET, EVERY = 400, 204_800, 10_240


def load(name):
    return [r for p in sorted((HERE / "runs").glob(f"{name}-*.json")) for r in json.loads(p.read_text())]


def middle(x):
    x = np.sort(x, -1)
    cut = x.shape[-1] // 4
    return x[..., cut:x.shape[-1] - cut].mean(-1)


def draws(x, rng):
    x = np.asarray(x, float)
    return middle(x[rng.integers(0, len(x), (10_000, len(x)))])


def span(d, level=95):
    return np.percentile(d, [(100 - level) / 2, (100 + level) / 2])


def score(run):
    return float(np.mean(run["checks"]))


def show(x, d, level=95, digits=0):
    low, high = span(d, level)
    note = "" if low > 0 or high < 0 else "  not settled"
    return f"{x:+.{digits}f} [{low:+.{digits}f}, {high:+.{digits}f}]{note}"


def tuned(runs, key, value):
    """Mean of `value` for every arm and step size."""
    table = {}
    for r in runs:
        table.setdefault(key(r), {}).setdefault(r["alpha"], []).append(value(r))
    return {k: {a: float(np.mean(v)) for a, v in sorted(rates.items())} for k, rates in table.items()}


def lag_tables(summary):
    arm = lambda r: (r["correction"], r["lag"])
    tuning = tuned(load("lag-tune"), arm, score)
    print("LAG ON CARTPOLE. Mean score by step size, 20 tuning runs each (* = chosen)")
    rates = sorted({a for t in tuning.values() for a in t})
    print("correction lag  ", " ".join(f"{a:>7g}" for a in rates))
    for k in ARMS:
        if k in tuning:
            best = max(tuning[k], key=tuning[k].get)
            print(f"{k[0]:10s} {k[1]:3d}  ", " ".join(f"{tuning[k].get(a, float('nan')):6.0f}{'*' if a == best else ' '}" for a in rates))
            summary["tuning"].append(dict(correction=k[0], lag=k[1], rates=rates, scores=[round(tuning[k][a], 1) for a in rates]))
    finals = {}
    for r in load("lag-final"):
        finals.setdefault(arm(r), []).append(r)
    if not finals:
        return
    rng = np.random.default_rng(0)
    print("\nFresh runs, evaluation return averaged over 10 checks")
    print("correction lag  alpha runs  middle  95% interval   lowest  highest  last check at least 400")
    x, d = {}, {}
    for k in ARMS:
        x[k], d[k] = np.array([score(r) for r in finals[k]]), None
        d[k] = draws(x[k], rng)
        low, high = span(d[k])
        held = sum(r["checks"][-1] >= GOAL for r in finals[k])
        print(f"{k[0]:10s} {k[1]:3d} {finals[k][0]['alpha']:6g} {len(x[k]):4d} {middle(x[k]):7.0f}  [{low:.0f}, {high:.0f}] {x[k].min():9.0f} {x[k].max():8.0f} {held:8d}")
        summary["lag"].append(dict(correction=k[0], lag=k[1], alpha=finals[k][0]["alpha"], middle=round(float(middle(x[k])), 1),
                                   low=round(low, 1), high=round(high, 1), held=held, runs=[round(v, 1) for v in x[k]]))
    untrained = np.array([r["untrained"] for r in finals[ARMS[0]]])
    print(f"the untrained networks: middle {middle(untrained):.0f}, highest {untrained.max():.0f}")
    print("\nThe main question, 95% interval")
    a, b = ("vtrace", 32), ("none", 32)
    print(f"V-trace minus none at lag 32: {show(middle(x[a]) - middle(x[b]), d[a] - d[b])}")
    print("All other differences, 99% intervals")
    pairs = [((c, l), ("none", l)) for l in (32, 128) for c in ("policy", "vtrace")] + [(("vtrace", l), ("policy", l)) for l in (32, 128)]
    pairs += [(k, ("none", 0)) for k in ARMS[1:]]
    for a, b in pairs:
        if (a, b) != (("vtrace", 32), ("none", 32)):
            print(f"{a[0]:6s} lag {a[1]:3d} minus {b[0]:6s} lag {b[1]:3d}: {show(middle(x[a]) - middle(x[b]), d[a] - d[b], 99)}")
    last_check_tables(finals)
    step_size_tables()


def share(k, n, z=1.96):
    """95% interval for a share of k in n runs (Wilson), in percent."""
    centre, half = (k + z * z / 2) / (n + z * z), z / (n + z * z) * np.sqrt(k * (n - k) / n + z * z / 4)
    return f"{k:2d} of {n} [{abs(100 * (centre - half)):.0f}%, {100 * (centre + half):.0f}%]"


def mean_draws(x, rng):
    x = np.asarray(x, float)
    return x[rng.integers(0, len(x), (10_000, len(x)))].mean(1)


def step_size_tables():
    rng, runs = np.random.default_rng(1), {}
    for r in load("lag-tune"):
        runs.setdefault((r["correction"], r["lag"], r["alpha"]), []).append(score(r))
    print("\nThe tuning runs again: difference of the mean score to no correction at the same step size, 99% intervals")
    for lag in (32, 128):
        for a in sorted({k[2] for k in runs}):
            b = runs["none", lag, a]
            print(f"lag {lag:3d}, step {a:6g}:", "  ".join(
                f"{c} {show(np.mean(runs[c, lag, a]) - np.mean(b), mean_draws(runs[c, lag, a], rng) - mean_draws(b, rng), 99)}" for c in ("policy", "vtrace")))


def last_check_tables(finals):
    rng = np.random.default_rng(2)
    held = {k: np.array([100 * (r["checks"][-1] >= GOAL) for r in finals[k]], float) for k in ARMS}
    print("\nRuns at 400 or more in the last check, 95% intervals")
    for k in ARMS:
        print(f"{k[0]:6s} lag {k[1]:3d}: {share(int(held[k].sum() / 100), len(held[k]))}")
    print("Differences in points of 100, 95% intervals")
    for a, b in ((("none", 32), ("none", 0)), (("none", 128), ("none", 0)), (("policy", 32), ("none", 32)), (("vtrace", 32), ("none", 32)),
                 (("policy", 128), ("none", 128)), (("vtrace", 128), ("none", 128))):
        d = mean_draws(held[a], rng) - mean_draws(held[b], rng)
        print(f"{a[0]:6s} lag {a[1]:3d} minus {b[0]:6s} lag {b[1]:3d}: {show(held[a].mean() - held[b].mean(), d)}")


def first_success(run):
    at = [i for i, v in enumerate(run["checks"]) if v >= GOAL]
    return (at[0] + 1) * EVERY if at else BUDGET


def pole_tables(summary):
    runs = load("poles-tune")
    if not runs:
        return
    steps, scores = tuned(runs, lambda r: r["poles"], first_success), tuned(runs, lambda r: r["poles"], score)
    print("\n\nMORE POLES AT ONCE. Mean steps to a check of at least 400 (a miss counts as 204,800), 10 tuning runs each")
    for n in sorted(steps):
        best = min(steps[n], key=lambda a: (steps[n][a], -scores[n][a]))
        print(f"{n:4d} poles  ", "  ".join(f"{a:g}: {v:,.0f}{'*' if a == best else ''}" for a, v in steps[n].items()))
    finals = {}
    for r in load("poles-final"):
        finals.setdefault(r["poles"], []).append(r)
    if not finals:
        return
    rng, x, d, speed = np.random.default_rng(0), {}, {}, {}
    print("\nFresh runs. The clock is SIMULATED: 12 ms to collect a piece, 2 ms + 0.02 ms per step to learn")
    print("poles alpha runs updates  steps/ms   steps to success       simulated s          misses  mean score")
    for n in sorted(finals):
        x[n] = np.array([first_success(r) for r in finals[n]], float)
        d[n], speed[n] = draws(x[n], rng), 10 * n / (14 + 0.2 * n)
        misses = sum(max(r["checks"]) < GOAL for r in finals[n])
        low, high = span(d[n])
        s = 1 / speed[n] / 1000
        print(f"{n:4d} {finals[n][0]['alpha']:6g} {len(x[n]):4d} {BUDGET // (10 * n):6d} {speed[n]:8.1f}   {middle(x[n]):,.0f} [{low:,.0f}, {high:,.0f}]"
              f"   {middle(x[n]) * s:.1f} [{low * s:.1f}, {high * s:.1f}] {misses:6d} {np.mean([score(r) for r in finals[n]]):8.0f}")
        summary["poles"].append(dict(poles=n, alpha=finals[n][0]["alpha"], speed=round(speed[n], 1), misses=misses, steps=[int(v) for v in x[n]]))
    for n in sorted(finals):
        x_mean, rng_mean = [score(r) for r in finals[n]], np.random.default_rng(3)
        low, high = span(mean_draws(x_mean, rng_mean))
        misses = sum(max(r["checks"]) < GOAL for r in finals[n])
        print(f"{n:4d} poles: mean score over the whole budget {np.mean(x_mean):.0f} [{low:.0f}, {high:.0f}]; never got there {share(misses, len(x_mean))}")
    for a, b in ((512, 8), (512, 64), (64, 8)):
        more = d[a] - d[b]
        time = d[a] / speed[a] / 1000 - d[b] / speed[b] / 1000
        times = (d[b] / speed[b]) / (d[a] / speed[a])
        print(f"{a} against {b}: speed x {speed[a] / speed[b]:.1f}; more steps {show(middle(x[a]) - middle(x[b]), more)};"
              f" simulated s {show((middle(x[a]) / speed[a] - middle(x[b]) / speed[b]) / 1000, time, digits=1)};"
              f" sooner by a factor {middle(x[b]) / speed[b] / (middle(x[a]) / speed[a]):.1f} [{span(times)[0]:.1f}, {span(times)[1]:.1f}]")


if __name__ == "__main__":
    summary = dict(tuning=[], lag=[], poles=[])
    lag_tables(summary)
    pole_tables(summary)
    (HERE / "runs-summary.json").write_text(json.dumps(summary, separators=(",", ":")))
