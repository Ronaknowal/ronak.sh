"""Step sizes: a guess that falls too slowly, and Q-learning on the courier grid.

The actor picks every action at random, so each pair is tried again and again;
gamma = 0.9. Only the step size alpha_k of the k-th update of a pair differs.
"""
import os
for name in ("OMP_NUM_THREADS", "OPENBLAS_NUM_THREADS", "MKL_NUM_THREADS"):
    os.environ.setdefault(name, "1")
import numpy as np
from courier_grid import INDEX, LIVE, START, build

GAMMA, RUNS = 0.9, 100
STEPS = {"1/k": lambda k: 1 / k, "k^-0.7": lambda k: k ** -0.7,
         "0.1 always": lambda k: 0.1, "0.5 always": lambda k: 0.5}
MARKS = (10_000, 100_000, 300_000)


def one_state():
    """One state, one action, reward 0, first guess 1. The true value is 0 and nothing is random."""
    print("one state, no noise: the guess after k updates")
    print("  k            1/k      k^-0.7")
    guess = {"1/k": 1.0, "k^-0.7": 1.0}
    for k in range(1, 1_000_001):
        for name in guess:
            guess[name] += STEPS[name](k) * (0 + GAMMA * guess[name] - guess[name])
        if k in (100, 10_000, 1_000_000):
            print(f"  {k:<9,d}{guess['1/k']:8.3f}{guess['k^-0.7']:12.2g}")


def exact(P, R):
    r, Q = (P * R).sum(axis=2), np.zeros(P.shape[:2])
    for _ in range(1000):
        v = Q.max(axis=1)
        v[LIVE:] = 0.0
        Q = r + GAMMA * P @ v
    return Q[:LIVE]


def learn(step, rng, P, R, q_star):
    marks = P.cumsum(axis=2)
    marks /= marks[:, :, -1:]
    which, home = np.arange(RUNS), INDEX[START]
    Q, count, s = np.zeros((RUNS,) + P.shape[:2]), np.zeros((RUNS,) + P.shape[:2]), np.full(RUNS, home)
    rows = []
    for t in range(1, MARKS[-1] + 1):
        a = rng.integers(P.shape[1], size=RUNS)
        s_next = (rng.random(RUNS)[:, None] >= marks[s, a]).sum(axis=1)
        end = s_next >= LIVE
        count[which, s, a] += 1
        target = R[s, a, s_next] + GAMMA * np.where(end, 0.0, Q[which, s_next].max(axis=1))
        Q[which, s, a] += step(count[which, s, a]) * (target - Q[which, s, a])
        s = np.where(end, home, s_next)
        if t in MARKS:
            error = np.abs(Q[:, :LIVE] - q_star).max(axis=(1, 2))
            right = (Q[:, :LIVE].argmax(axis=2) == q_star.argmax(axis=1)).all(axis=1)
            rows.append((np.median(error), int(right.sum())))
    return rows


def main():
    one_state()
    P, R = build()
    q_star = exact(P, R)
    print(f"\ncourier grid, {RUNS} runs: median over runs of the largest error in the table,"
          "\nand in brackets the runs whose best move is right in all nine cells")
    print("  step size " + "".join(f"{m:>17,d}" for m in MARKS) + "  steps")
    seeds = np.random.SeedSequence(75060).spawn(len(STEPS))
    for (name, step), seed in zip(STEPS.items(), seeds):
        rows = learn(step, np.random.default_rng(seed), P, R, q_star)
        print(f"  {name:10s}" + "".join(f"{error:11.2f} ({right:3d})" for error, right in rows), flush=True)


if __name__ == "__main__":
    main()
