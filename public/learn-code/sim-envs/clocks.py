"""Act more or less often in the exact world, and tune the same policy again for every interval."""
import csv
import sys
import numpy as np
from paddle_ball import Physics
from soft_and_hard import choose
from tuned_in_simulation import (SEEDS, TEST_STARTS, change_with_interval, middle_mean, play,
                                 settings_for, tune)

INTERVALS = (0.0125, 0.025, 0.05, 0.1, 0.2, 0.4)


def run():
    physics, scores = Physics("exact"), np.zeros((len(INTERVALS), len(SEEDS)))
    for j, seed in enumerate(SEEDS):
        settings, starts = settings_for(seed)
        for i, control in enumerate(INTERVALS):
            best = tune(physics, settings, starts, control)
            scores[i, j] = play(physics, lambda z, u, y: choose(z, u, y, best), TEST_STARTS, control)[0].mean()
    with open("clocks.csv", "w", newline="") as file:
        writer = csv.writer(file, lineterminator="\n")
        writer.writerow(["interval_s", *SEEDS])
        writer.writerows([[control, *(f"{v:.4f}" for v in row)] for control, row in zip(INTERVALS, scores)])


def report():
    with open("clocks.csv") as file:
        scores = np.array([[float(v) for v in row[1:]] for row in list(csv.reader(file))[1:]])
    reference = scores[INTERVALS.index(0.05)]
    print("interval   actions   score: middle mean (lowest, highest)   change from 50 ms, 95% interval")
    print("           in 10 s   of 20 tuning seeds")
    for control, row in zip(INTERVALS, scores):
        change, low, high = change_with_interval(row, reference)
        interval = f"{change:+.3f} [{low:+.3f}, {high:+.3f}]" if control != 0.05 else "reference"
        print(f"{1000 * control:>5.1f} ms   {round(10 / control):>4}      {middle_mean(row):.3f} ({row.min():.3f}, {row.max():.3f})                {interval}")
    print("\nA discount of 0.99 per action at 50 ms, kept the same per second:")
    print("   " + ", ".join(f"{1000 * c:g} ms: {0.99 ** (c / 0.05):.4f}" for c in INTERVALS))


if __name__ == "__main__":
    if "--report" not in sys.argv:                             # --report reads the saved scores
        run()
    report()
