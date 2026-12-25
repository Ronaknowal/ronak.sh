"""Answer yesterday, the later half of the past, or everyone you have been. Best answers are exact."""
import numpy as np
from posts import CIRCLE, gap, name, plans, table


def play(win, first, rounds, whom="all", rng=None):
    """Each round adds the best answer to the chosen opponents. Ties: first in the list, or drawn with rng.
    Returns the plans used, the gap of the last plan and the gap of the average, one per round."""
    used, last, average = [first], [], []
    counts = np.zeros(len(win)); counts[first] = 1
    while True:
        last.append(win[:, used[-1]].max())
        average.append(gap(win, counts / counts.sum()))
        if len(used) == rounds:
            return used, np.array(last), np.array(average)
        begin = {"present": len(used) - 1, "half": len(used) // 2, "all": 0}[whom]
        totals = win[:, used[begin:]].sum(1) if whom != "all" else win @ counts
        best = np.flatnonzero(totals > totals.max() - 1e-9)
        answer = int(best[0] if rng is None else rng.choice(best))
        used.append(answer); counts[answer] += 1


if __name__ == "__main__":
    circle = table(CIRCLE)
    print("By hand, answering everyone. Plans in the order", ", ".join(map(name, CIRCLE)))
    used, last, average = play(circle, 0, 20000)
    for t in range(1, 13):
        counts = np.bincount(used[:t], minlength=3)
        print(f"  round {t:2d}  counts {counts}  totals {(circle @ counts).astype(int)}  gap {average[t - 1]:.3f}  next {name(CIRCLE[used[t]])}")
    print("  gap of the average after", ", ".join(f"{t}: {average[t - 1]:.4f}" for t in (30, 100, 1000, 10000)))
    print("  gap of the last plan, smallest of 20,000 rounds:", last.min())

    win, rng = table(plans()), np.random.default_rng(0)
    runs = np.array([play(win, int(rng.integers(21)), 3000, rng=rng)[2] for _ in range(100)])
    print("All 21 plans, answering everyone, 100 runs. Median (lowest, highest) gap of the average:")
    for t in (100, 1000, 3000):
        x = runs[:, t - 1]; print(f"  round {t}: {np.median(x):.3f} ({x.min():.3f}, {x.max():.3f})")

    print("All 21 plans, 100 rounds, 400 runs. Median (quartiles):")
    for whom in ("present", "half", "all"):
        ends = np.array([[r[-1] for r in play(win, int(rng.integers(21)), 100, whom, rng)[1:]] for _ in range(400)])
        a, b, c = np.percentile(ends[:, 1], [25, 50, 75])
        print(f"  {whom:8s} gap of the average {b:.3f} ({a:.3f}, {c:.3f});  of the last plan {np.median(ends[:, 0]):.0f}")

    seconds, share = [], []
    for _ in range(200):
        used = play(win, int(rng.integers(21)), 31, "present", rng)[0]
        seconds.append(next(k for k in range(1, 31) if used[k] in used[:k]))
        share.append([(win[used[-1], used[:-1]] > 0).mean(), (win[used[-1], used[:-1]] < 0).mean()])
    print(f"Answering yesterday, 200 runs: an old plan returns after {np.median(seconds):.0f} answers (median), {max(seconds)} at most here;")
    print("  after 30 answers the last plan beats {:.0%} of its own past and loses to {:.0%}".format(*np.mean(share, 0)))

    back = win[::-1, ::-1]                      # the list from its end: ties then go to the last plan
    print("The same with a fixed rule for ties, one run from each of the 21 starts. Median (lowest, highest) gap of the average:")
    for whom in ("present", "half", "all"):
        for rule, w in (("first", win), ("last", back)):
            x = [play(w, k, 100, whom)[2][-1] for k in range(21)]
            print(f"  {whom:8s} ties to the {rule:5s} plan  {np.median(x):.3f} ({min(x):.3f}, {max(x):.3f})")
    loop = play(win, 0, 100, "present")[0][-8:]
    print("  yesterday, ties to the first plan, from 5-0-0, the last 8 evenings:", ", ".join(name(plans()[k]) for k in loop))

    double = circle.copy(); double[0, 1], double[1, 0] = 2, -2
    print("One win counts double (3-2-0 over 2-1-2). Gap of the average after 3,000 rounds:")
    print(f"  present  {play(double, 0, 3000, 'present')[2][-1]:.3f} (no ties: yesterday's plan has one best answer)")
    print(f"  all      ties to the first plan {play(double, 0, 3000)[2][-1]:.3f}, to the last {play(double[::-1, ::-1], 2, 3000)[2][-1]:.3f}", end="")
    drawn = [play(double, 0, 3000, rng=np.random.default_rng(k))[2][-1] for k in range(100)]
    print(f", drawn at random {np.median(drawn):.3f} (median of 100 runs, {min(drawn):.3f} to {max(drawn):.3f})")
