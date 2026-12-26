"""The soft sheet with a learned start: the published idea in miniature.

The soft sheet keeps all 18 candidate columns at once. Column c has a strength exp(a_c);
one more number is the log of the penalty. For any strengths the weights are solved exactly
(ridge), so only the 19 numbers a are searched. Their score is the leave-one-out check error.

  even           a = 0 (every column equally strong, penalty 1): nothing learned, 1 training
  even + J       J slope steps on the new task's own check score, starting from a = 0
  start          one shared a learned on the 24 past tasks (80 steps), used unchanged
  start + J      the learned start, then J slope steps on the new task

A slope is taken by differences in 19 directions: one step costs 20 fits here. With exact
slopes a step costs about as much as two or three fits.

Run:  python -I -B soft_start.py <likeness> <out-folder> <world> [<world> ...]
"""
import json
import os
import sys
import time

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))   # -I leaves the script folder out
import meta_arch as base  # noqa: E402

STEPS = [0, 3, 10, 30]
RECORD_STEPS = 80
RATE = 0.2
N_A = 19
SMALL = 1e-3


def check_scores(A, Z, y):
    """Leave-one-out mean squared error of the soft sheet for each row of strengths in A."""
    X = np.concatenate([np.ones((len(A), len(Z), 1)), Z[None] * np.exp(0.5 * A[:, None, :18])], axis=2)
    penalty = np.exp(A[:, 18])[:, None, None] * np.eye(N_A)[None]
    penalty[:, 0, 0] = 0.0
    inverse = np.linalg.inv(np.einsum("bni,bnj->bij", X, X) + penalty)
    hat = np.einsum("bni,bij,bnj->bn", X, inverse, X)
    beta = np.einsum("bij,bnj,n->bi", inverse, X, y)
    residual = y[None] - np.einsum("bni,bi->bn", X, beta)
    return np.mean((residual / np.clip(1.0 - hat, 1e-6, None)) ** 2, axis=1)


def slope(a, tasks):
    """Forward differences of the mean check score (each task's divided by the spread of its hours)."""
    A = np.concatenate([a[None], a[None] + SMALL * np.eye(N_A)])
    g = np.zeros(N_A)
    for Z, y, spread in tasks:
        scores = check_scores(A, Z, y)
        g += (scores[1:] - scores[0]) / spread
    return g / (SMALL * len(tasks))


def descend(a, tasks, steps, marks):
    """Adam on the check score; returns the strengths at each marked number of steps."""
    a = a.copy()
    m, v = np.zeros(N_A), np.zeros(N_A)
    out = {}
    for t in range(steps + 1):
        if t in marks:
            out[t] = a.copy()
        if t == steps:
            break
        g = slope(a, tasks)
        m = 0.9 * m + 0.1 * g
        v = 0.999 * v + 0.001 * g * g
        a = a - RATE * (m / (1 - 0.9 ** (t + 1))) / (np.sqrt(v / (1 - 0.999 ** (t + 1))) + 1e-8)
        a = np.clip(a, -8.0, 8.0)
    return out


def prepared(task):
    Z = (base.candidate_columns(task["book_x"]) - base.COLUMN_MEAN) / base.COLUMN_SCALE
    return Z, task["book_y"], float(np.var(task["book_y"])) + 1e-9


def exam_error(a, task):
    def design(readings):
        Z = (base.candidate_columns(readings) - base.COLUMN_MEAN) / base.COLUMN_SCALE
        return np.column_stack([np.ones(len(Z)), Z * np.exp(0.5 * a[:18])])
    X = design(task["book_x"])
    penalty = np.exp(a[18]) * np.eye(N_A)
    penalty[0, 0] = 0.0
    beta = np.linalg.solve(X.T @ X + penalty, X.T @ task["book_y"])
    return float(np.sqrt(np.mean((task["exam_y"] - design(task["exam_x"]) @ beta) ** 2)))


def run_world(likeness, world):
    rng = np.random.default_rng(world)
    favourite = int(rng.choice(base.TRUE_SECONDS))
    past = [base.draw_task(rng, likeness, favourite) for _ in range(24)]
    new = [base.draw_task(rng, likeness, favourite) for _ in range(20)]
    record = [prepared(t) for t in past]
    learned = descend(np.zeros(N_A), record, RECORD_STEPS, {RECORD_STEPS})[RECORD_STEPS]
    lost = {f"even + {j}": [] for j in STEPS}
    lost.update({f"start + {j}": [] for j in STEPS})
    for task in new:
        _, exam = base.score_task(task)
        best_of_space = float(exam.min())
        plain_average = float(np.sqrt(np.mean((task["exam_y"] - task["book_y"].mean()) ** 2)))
        span = max(plain_average - best_of_space, 1e-9)
        own = [prepared(task)]
        for name, begin in (("even", np.zeros(N_A)), ("start", learned)):
            for j, a in descend(begin, own, max(STEPS), set(STEPS)).items():
                lost[f"{name} + {j}"].append((exam_error(a, task) - best_of_space) / span)
    names = [f"first term {op}" for op in base.FIRSTS]
    for op in base.FIRSTS:
        names += [f"{op} x wear", f"{op} x obstacles"]
    names += ["obstacles x wear", "length x wear", "obstacles + wear", "length + obstacles",
              "obstacles", "wear", "log penalty"]
    return {"likeness": likeness, "world": world, "favourite_second": base.SECONDS[favourite][0],
            "learned_start": dict(zip(names, [float(v) for v in learned])),
            "mean": {k: float(np.mean(v)) for k, v in lost.items()},
            "median": {k: float(np.median(v)) for k, v in lost.items()}}


def main():
    likeness = float(sys.argv[1])
    folder = sys.argv[2]
    os.makedirs(folder, exist_ok=True)
    for world in [int(v) for v in sys.argv[3:]]:
        begin = time.process_time()
        out = run_world(likeness, world)
        out["processor_seconds"] = time.process_time() - begin
        with open(os.path.join(folder, f"soft_likeness{likeness}_world{world}.json"), "w", encoding="utf-8") as handle:
            json.dump(out, handle)
        print(f"soft likeness {likeness} world {world}: {out['processor_seconds']:.1f} processor seconds", flush=True)


if __name__ == "__main__":
    main()
