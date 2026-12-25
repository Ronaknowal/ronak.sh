"""Four ways to weigh a score, on our CartPole.

    python compare.py run <arm> <alpha> <first seed> <how many> <folder>
    python compare.py table <folder>        summary of the runs saved in a folder

Fixed before the final runs: 60,000 steps, 8 episodes per update (A2C: 8
environments x 5 steps), gamma 0.99, Adam. The score of a run is the mean of its
evaluation returns at 10 evenly spaced checks. A run has FAILED if its last
evaluation return is below 200. Step sizes were chosen on seeds 100 to 102.
"""
import json
import sys
from pathlib import Path

import numpy as np

from a2c import ARMS, train

FAILED_BELOW = 200


def iqm(x):
    """Interquartile mean along the last axis: drop the lowest and highest quarter."""
    x = np.sort(np.asarray(x, float), axis=-1)
    cut = x.shape[-1] // 4
    return x[..., cut:x.shape[-1] - cut].mean(-1)


def interval(x, y=None, draws=20_000, seed=0):
    """95% bootstrap interval over RUNS, of IQM(x) or of IQM(x) - IQM(y)."""
    rng = np.random.default_rng(seed)
    x = np.asarray(x, float)
    stat = iqm(rng.choice(x, (draws, len(x))))
    if y is not None:
        y = np.asarray(y, float)
        stat = stat - iqm(rng.choice(y, (draws, len(y))))
    return np.quantile(stat, [0.025, 0.975])


def load(folder):
    runs = {}
    for path in sorted(Path(folder).glob("*.json")):
        log = json.loads(path.read_text())
        runs.setdefault((log["arm"], log["alpha"]), []).append(log)
    return runs


def table(folder):
    runs = load(folder)
    print("arm       alpha  runs   score: IQM  95% interval      last check  failed   cut")
    score = {}
    for (arm, alpha), logs in sorted(runs.items(), key=lambda kv: (ARMS.index(kv[0][0]), kv[0][1])):
        s = score[arm] = np.array([log["score"] for log in logs])
        last = np.array([log["evaluation"][-1] for log in logs])
        low, high = interval(s)
        cut = sum(log["cut"] for log in logs) / sum(log["episodes"] for log in logs)
        print(f"{arm:8s}  {alpha:5.3f}  {len(s):4d}   {iqm(s):10.0f}  {low:5.0f} to {high:4.0f}"
              f"   {iqm(last):13.0f}  {(last < FAILED_BELOW).sum():3d}/{len(s)}  {cut:5.1%}")
    if len(runs) == len(ARMS):
        print("\ndifference of IQM scores               95% interval")
        for a, b in (("average", "none"), ("critic", "average"), ("a2c", "critic")):
            low, high = interval(score[a], score[b])
            verdict = "not settled" if low <= 0 <= high else "settled"
            print(f"{a:8s} minus {b:8s}  {iqm(score[a]) - iqm(score[b]):6.0f}"
                  f"        {low:5.0f} to {high:4.0f}   {verdict}")


if __name__ == "__main__":
    if sys.argv[1] == "table":
        table(sys.argv[2])
    else:
        arm, alpha, first, count, folder = sys.argv[2:7]
        Path(folder).mkdir(parents=True, exist_ok=True)
        for seed in range(int(first), int(first) + int(count)):
            log, _ = train(arm, float(alpha), seed)
            path = Path(folder) / f"{arm}_{alpha}_{seed}.json"
            part = path.with_suffix(".part")
            part.write_text(json.dumps(log))
            part.replace(path)
