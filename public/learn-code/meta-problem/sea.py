"""Real data: a year is a task. June and July are its support examples, August to December its query examples."""
import csv

import numpy as np
from scipy import stats

with open("nino12.csv", encoding="utf8", newline="") as f:
    table = np.array([[float(v) for v in row] for row in list(csv.reader(f))[1:]])
YEAR, SEA = table[:, 0].astype(int), table[:, 1:]
PAST, NEW = YEAR <= 1989, YEAR >= 1990
SUPPORT, QUERY = [5, 6], [7, 8, 9, 10, 11]


def departures(rows, reference):
    """How much warmer than the usual temperature of that month."""
    return rows - reference.mean(axis=0)


def slope(z):
    """The line across years, through zero: learned trust in June and July."""
    m = z[:, SUPPORT].mean(axis=1)
    return (m * z[:, QUERY].mean(axis=1)).sum() / (m**2).sum()


def errors(z, trust):
    """Mean squared error of each year, August to December."""
    return ((z[:, QUERY] - trust * z[:, SUPPORT].mean(axis=1, keepdims=True)) ** 2).mean(axis=1)


def interval(d, rng=None):
    picks = np.random.default_rng(3).integers(0, len(d), (10_000, len(d)))
    return np.quantile(d[picks].mean(axis=1), [0.025, 0.975])


def formula_trust(z):
    """K / (K + K0), with both spreads estimated from June and July alone."""
    a, b = z[:, SUPPORT[0]], z[:, SUPPORT[1]]
    between, within = np.cov(a, b)[0, 1], (a - b).var(ddof=1) / 2
    return between / (between + within / 2)


if __name__ == "__main__":
    past, new = SEA[PAST], SEA[NEW]
    z = departures(past, past)
    learned = slope(z)
    print(f"past years {YEAR[PAST][0]} to {YEAR[PAST][-1]}: learned trust {learned:.3f}, trust from the formula {formula_trust(z):.3f}")
    m = z[:, SUPPORT].mean(axis=1)
    print("month      Aug   Sep   Oct   Nov   Dec")
    print("slope    ", " ".join(f"{(m * z[:, k]).sum() / (m**2).sum():5.2f}" for k in QUERY))
    print("correl.  ", " ".join(f"{np.corrcoef(m, z[:, k])[0, 1]:5.2f}" for k in QUERY))
    out = []
    for i in range(len(past)):                   # leave one past year out, monthly averages included
        rest = np.delete(past, i, axis=0)
        zi = departures(past[i:i + 1], rest)
        out.append([errors(zi, t)[0] for t in (slope(departures(rest, rest)), 1.0, 0.0)])
    print("past years, each left out once: learned %.2f, believe fully %.2f, month's average %.2f" % tuple(np.mean(out, axis=0)))

    z = departures(new, past)
    e = np.stack([errors(z, t) for t in (learned, 1.0, 0.0, formula_trust(departures(past, past)))], axis=1)
    print("\nnew years, mean squared error (degrees squared): learned %.2f, believe fully %.2f, month's average %.2f, formula %.2f" % tuple(e.mean(axis=0)))
    for name, j in (("believe fully", 1), ("month's average", 2)):
        d = e[:, j] - e[:, 0]
        low, high = interval(d)
        top = np.argmax(np.abs(d))
        rest = np.delete(d, top)
        l2, h2 = interval(rest)
        print(f"{name} minus learned: {d.mean():.2f} [{low:.2f}, {high:.2f}], learned better in {(d > 0).sum()} of {len(d)} years; "
              f"without {YEAR[NEW][top]}: {rest.mean():.2f} [{l2:.2f}, {h2:.2f}]")
    print("the same as t intervals")
    for name, j in (("believe fully", 1), ("month's average", 2)):
        for which, d in (("all years", e[:, j] - e[:, 0]), ("without 1997", np.delete(e[:, j] - e[:, 0], 7))):
            low, high = stats.t.interval(0.95, len(d) - 1, d.mean(), d.std(ddof=1) / np.sqrt(len(d)))
            print(f"  {name}, {which}: {low:.2f} to {high:.2f}")
    print("trust that would have been best in the new years: %.2f" % slope(z))
    print("\nyear  Jun-Jul  Aug-Dec  learned  fully  average")
    for y, row, er in zip(YEAR[NEW], z, e):
        print(f"{y}  {row[SUPPORT].mean():7.2f}  {row[QUERY].mean():7.2f}  {er[0]:7.2f}  {er[1]:5.2f}  {er[2]:7.2f}")
