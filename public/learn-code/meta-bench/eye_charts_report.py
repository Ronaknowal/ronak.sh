"""Tables of the three experiments from the saved worlds. Run: python -B eye_charts_report.py     (needs SciPy)

Every interval is a 95% t interval over worlds; a world has its own signs, writers and training.
"""
import glob
import json

import numpy as np
from scipy.stats import t as student

ASKED = 600 * 75                                              # answers of one reader in one world, one exam
runs = sorted((json.load(open(name, encoding="utf8")) for name in glob.glob("runs/world-*.json")), key=lambda r: r["seed"])
PAIRS = {"close": ("8 passes", "8 passes, other start"), "far": ("linear map", "8 passes")}


def interval(values):
    values = np.asarray(values, float)
    return values.mean(), student.ppf(0.975, len(values) - 1) * values.std(ddof=1) / len(values) ** 0.5


def scores(part, chart, reader, exam="1 shot"):
    """Share of right answers of a reader in each world."""
    return np.array([sum(run[part][chart][reader][exam]) / ASKED for run in runs])


def on_paper(chart, reader, exam="1 shot"):
    return scores("A", "1", reader, exam) if chart == "ordinary" else scores("C", chart, reader, exam)


def chart_gaps(pair, size):
    """Gap of a pair in points on each chart: [worlds, charts]."""
    one, two = PAIRS[pair]
    return 100 * np.array([np.subtract(run["B"][str(size)][one], run["B"][str(size)][two]) for run in runs])


def reversals(pair, size):
    """Charts on which the order differs from the order of the means over the five charts of 160 signs."""
    whole = chart_gaps(pair, 160).mean(1, keepdims=True)
    return (np.sign(chart_gaps(pair, size)) != np.sign(whole)).sum(1)


def spread_ratio(pair):
    small, large = (chart_gaps(pair, size).std(1, ddof=1) for size in (20, 160))
    middle, half = interval(np.log(small / large))
    return small, large, np.exp([middle, middle - half, middle + half])


if __name__ == "__main__":
    readers, factors = list(runs[0]["A"]["1"]), ("0.25", "0.5", "1", "1.5")
    print(len(runs), "worlds:", *[run["seed"] for run in runs], "  ridge:", *[run["ridge"] for run in runs])
    for exam in ("1 shot", "5 shots"):
        print(f"\nA. Right answers in %, 5 ways, {exam}, by difficulty")
        for reader in readers:
            print(f"  {reader:18s}" + "".join("  {:6.2f} +/- {:.2f}".format(*(100 * x for x in interval(scores("A", f, reader, exam)))) for f in factors))
        for one, two in (("8 passes", "1 pass"), ("8 passes", "stroke directions"), ("linear map", "stroke directions"), ("linear map", "8 passes")):
            print(f"  {one} minus {two}")
            for f in factors:
                gap = 100 * (scores("A", f, one, exam) - scores("A", f, two, exam))
                print(f"    {f:5s} {interval(gap)[0]:7.3f} +/- {interval(gap)[1]:.3f}   worlds: " + " ".join(f"{g:.2f}" for g in gap))
    for f in factors:
        wrong = {reader: np.round(ASKED * (1 - scores("A", f, reader))).astype(int) for reader in ("1 pass", "8 passes")}
        print(f"  mistakes in {ASKED} answers, 1 shot, difficulty {f}: 1 pass {wrong['1 pass'].tolist()}, 8 passes {wrong['8 passes'].tolist()}")

    print("\nB. Gap on separate charts, 5 ways, 1 shot, exact scores, in points")
    for pair, (one, two) in PAIRS.items():
        small, large, (ratio, low, high) = spread_ratio(pair)
        print(f"  {pair}: {one} minus {two}; mean gap per world " + " ".join(f"{g:.2f}" for g in chart_gaps(pair, 160).mean(1)))
        print(f"    spread on 20 signs {small.mean():.2f}, on 160 signs {large.mean():.2f}, ratio {ratio:.2f} ({low:.2f} to {high:.2f})")
        for size in (20, 160):
            back = reversals(pair, size)
            print(f"    reversed on {size} signs: {back.sum()} of {len(runs) * 800 // size}   by world: {back.tolist()}")

    print("\nC. Gap to stroke directions in points, by paper")
    for exam in ("1 shot", "5 shots"):
        for reader in ("linear map", "8 passes"):
            rows = {chart: 100 * (on_paper(chart, reader, exam) - on_paper(chart, "stroke directions", exam)) for chart in ("ordinary", "specks", "negative", "pale")}
            rows["mean of four"] = np.mean(list(rows.values()), 0)
            for chart, gap in rows.items():
                print(f"  {exam}, {reader:10s} {chart:12s} {interval(gap)[0]:6.2f} +/- {interval(gap)[1]:.2f}   ahead in {(gap > 0).sum()} of {len(gap)}   " + " ".join(f"{g:.1f}" for g in gap))
        for reader in ("linear map", "8 passes", "stroke directions"):
            print(f"  {exam}, {reader:18s}" + "".join(f"  {chart} {100 * on_paper(chart, reader, exam).mean():.1f}" for chart in ("ordinary", "specks", "negative", "pale")))
