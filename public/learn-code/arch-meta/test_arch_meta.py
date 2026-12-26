"""Checks of the programs: python -I -B test_arch_meta.py   (about two processor seconds)"""
import json
import os
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import meta_arch as m  # noqa: E402

sys.stdout.reconfigure(encoding="utf-8")

assert (m.N_SHAPES, m.N_DIALS, m.N_SETTINGS) == (28, 33, 924)
assert len(m.ALL_JOBS) == 308 and len(m.DEFAULT_SHAPES) == 28
assert m.PENALTIES[m.DEFAULT_PENALTY] == 0.1 and m.RECENT[m.DEFAULT_RECENT] == 1.0
print("space: 28 shapes, 33 dial settings, 924 settings, 308 on all jobs: ok")

# the closed-form check score equals leaving each job out in turn
rng = np.random.default_rng(7)
task = m.draw_task(rng, 0.5, 3)
check, exam = m.score_task(task)
for cell in ((0, 0, 5, 0), (1, 4, 2, 0), (0, 6, 7, 2)):
    j, s, li, ri = cell
    keep = max(6, int(round(m.RECENT[ri] * task["n_jobs"])))
    X = m.node_columns(task["book_x"], j, s)[-keep:]
    y = task["book_y"][-keep:]
    penalty = m.PENALTIES[li] * np.eye(5)
    penalty[0, 0] = 0.0
    errors = []
    for i in range(keep):
        rest = np.arange(keep) != i
        beta = np.linalg.solve(X[rest].T @ X[rest] + penalty, X[rest].T @ y[rest])
        errors.append(y[i] - X[i] @ beta)
    slow = float(np.sqrt(np.mean(np.square(errors))))
    assert abs(slow - check[cell]) < 1e-8, (cell, slow, check[cell])
print("check score = leave-one-out by hand for three settings: ok")

# shortest window
assert min(max(6, int(round(0.3 * n))) for n in (10, 14, 20, 30)) == 6
print("smallest window 6 jobs for 5 weights: ok")

# the even soft sheet holds 18 columns and an intercept
assert m.soft_design(task["book_x"]).shape[1] == 19
print("soft sheet: 18 columns and an intercept: ok")

# one final world gives the stored numbers again
again = m.run_world(0.5, 3601)
stored = json.load(open(os.path.join(HERE, "results", "likeness0.5_world3601.json"), encoding="utf-8"))
worst = max(abs(again["mean"][name][b] - stored["mean"][name][b]) for name in stored["mean"] for b in stored["mean"][name])
assert worst < 1e-9, worst
print(f"world 3601 run again: largest difference from the stored file {worst:.1e}: ok")
