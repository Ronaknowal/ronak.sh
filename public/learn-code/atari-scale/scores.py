"""One number for 57 games: the same scores, averaged in five ways. The figures printed in the paper's
Table 1 are recomputed from the per-game table, and the program stops if they differ."""
import csv
import pathlib

import numpy as np

path = pathlib.Path(__file__).with_name("scores.csv")
rows = list(csv.DictReader(line for line in path.open(encoding="utf8") if not line.startswith("#")))
games = [r["game"] for r in rows]
human, random = (np.array([float(r[k]) for r in rows]) for k in ("human", "random"))


def normalised(agent):
    """100 is the human tester, 0 is random play."""
    score = np.array([float(r[agent]) for r in rows])
    return 100 * (score - random) / (human - random)


def middle_half(x):
    """Drop 14 games at each end, average the 29 in between."""
    return np.sort(x)[14:43].mean()


def capped(x, cap=100):
    return np.clip(x, 0, cap).mean()


PAPER = {"agent57": (57, 100.00, 4766.25, 1933.49), "muzero": (51, 89.92, 5661.84, 2381.51)}

if __name__ == "__main__":
    print("agent     mean   median   middle half   mean capped at 100   games above human")
    for agent, printed in PAPER.items():
        x = normalised(agent)
        ours = ((x > 100).sum(), capped(x), x.mean(), np.median(x))
        assert all(abs(a - b) < 0.02 for a, b in zip(ours, printed)), (agent, ours, printed)
        print(f"{agent:8s} {ours[2]:6.1f} {ours[3]:8.1f} {middle_half(x):11.1f} {ours[1]:17.1f} {ours[0]:19d}")
    a, m = normalised("agent57"), normalised("muzero")
    caps = np.arange(20, 20000)
    leads = [capped(a, c) > capped(m, c) for c in caps]
    last = caps[np.flatnonzero(leads)[-1]]
    assert all(leads[:last - 19]) and not any(leads[last - 19:])
    print(f"\nAgent57 leads the capped mean for every cap up to {last}%, MuZero above it")
    print(f"Agent57 is ahead of MuZero in {(a > m).sum()} games, level in {(a == m).sum()}")
    top = a.argmax()
    print(f"{games[top]}: {a[top]:.0f}% of human, {a[top] / a.sum():.1%} of Agent57's mean;"
          f" without that game {np.delete(a, top).mean():.0f}")
    print("MuZero not above the human:", ", ".join(f"{games[i]} {m[i]:.1f}" for i in np.flatnonzero(m <= 100)))
    low = a.argmin()
    print(f"Agent57's smallest result: {games[low]} {a[low]:.1f}")
