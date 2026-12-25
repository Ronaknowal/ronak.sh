"""Practice 7: does giving both learners the same seeds narrow the interval?

    python paired.py run     trains both copies with shared seeds (about a minute)
    python paired.py         reads paired-scores.json
"""
import json
import sys
from pathlib import Path

import numpy as np

from compare import train
from report import difference, redraw


def shared_runs(copy, step_size):
    return train("CartPole", 50, copy, step_size, 0.0, 30_000, 200, (31415, 9)).tolist()


if __name__ == "__main__":
    if sys.argv[1:] == ["run"]:
        scores = {"keeps": shared_runs("keeps", 0.5), "stops": shared_runs("stops", 0.1)}
        Path("paired-scores.json").write_text(json.dumps(scores))
    scores = json.loads(Path("paired-scores.json").read_text())
    a, b = np.array(scores["keeps"]), np.array(scores["stops"])
    rng, average = np.random.default_rng(12), lambda x: x.mean(-1)
    gap, low, high = difference(a, b, rng, average)
    print(f"correlation over seeds: {np.corrcoef(a, b)[0, 1]:.2f}")
    print(f"runs redrawn separately: {gap:.1f} [{low:.1f}, {high:.1f}]")
    low, high = np.percentile(average(redraw(a - b, 10_000, rng)), [2.5, 97.5])
    print(f"pairs redrawn together:  {gap:.1f} [{low:.1f}, {high:.1f}]")
