"""Table learners look for the ring: 100 runs each, 20,000 steps.

Found: the step on which the ring is first reached. Solved: at a check every 250 steps, the best path of a second table,
which learns from the real reward only, reaches the ring within 20 steps.
"""
import json, sys
import numpy as np
from house import A, CELLS, EVENING, GAMMA, NEXT, RING, S, START, best_values

RUNS, STEPS, C = 100, 20000, 0.1


def run(seed, epsilon=0.0, start=0.0, paid=0.0, at_choice=0.0, phi=None, B=RUNS, steps=STEPS, alpha=0.5):
    rng, runs = np.random.default_rng(seed), np.arange(B)
    phi = np.zeros(S) if phi is None else phi
    Q, Q_real = np.full((B, S, A), float(start)), np.zeros((B, S, A))
    N, N_sa = np.zeros((B, S)), np.zeros((B, S, A))
    s, clock, found, solved = np.full(B, START), np.zeros(B, int), np.full(B, -1), np.full(B, -1)
    N[:, START] = 1
    for t in range(1, steps + 1):
        score = Q[runs, s] + at_choice / np.sqrt(np.maximum(N_sa[runs, s], 0.01)) + rng.random((B, A)) * 1e-9
        a = np.where(rng.random(B) < epsilon, rng.integers(A, size=B), score.argmax(1))
        s2 = NEXT[s, a]
        end = s2 == RING
        N[runs, s2] += 1
        N_sa[runs, s, a] += 1
        bonus = paid / np.sqrt(N[runs, s2]) + GAMMA * np.where(end, 0, phi[s2]) - phi[s]
        for table, reward in ((Q, end + bonus), (Q_real, end * 1.0)):
            table[runs, s, a] += alpha * (reward + GAMMA * np.where(end, 0, table[runs, s2].max(1)) - table[runs, s, a])
        clock += 1
        found = np.where((found < 0) & end, t, found)
        over = end | (clock >= EVENING)
        s, clock = np.where(over, START, s2), np.where(over, 0, clock)
        N[runs[over], START] += 1
        if t % 250 == 0:
            x, reached = np.full(B, START), np.zeros(B, bool)
            for _ in range(20):
                x = NEXT[x, Q_real[runs, x].argmax(1)]
                reached |= x == RING
            solved = np.where((solved < 0) & reached, t, solved)
    return {"found": found, "solved": solved, "cells": (N > 0).sum(1)}


def median(x):
    """Median over the runs; runs that never made it count as later than all others."""
    m = np.median(np.where(x < 0, 10 ** 9, x))
    return "later" if m > STEPS else f"{m:,.0f}"


def interval(x, y, seed=0):
    """95% interval of the difference of two medians, runs resampled separately."""
    rng = np.random.default_rng(seed)
    a, b = (np.median(rng.choice(z, (10000, len(z))), 1) for z in (x, y))
    return np.percentile(a - b, [2.5, 97.5])


_, v = best_values()
score = {"best values": v, "rows plus columns": np.array([GAMMA ** (abs(r - 8) + abs(c - 11)) for r, c in CELLS]),
         "stay near the start": np.array([-0.05 * (r - 1 + c - 1) for r, c in CELLS])}
OPTIMISTIC = C / (1 - GAMMA)                                      # the most that bonuses of at most C can be worth
ARMS = {
    "random 5%": dict(epsilon=0.05), "random 10%": dict(epsilon=0.1), "random 30%": dict(epsilon=0.3), "random 100%": dict(epsilon=1.0),
    "bonus at the choice": dict(at_choice=C),
    "bonus paid, zero start": dict(paid=C), "bonus paid, random 2%": dict(paid=C, epsilon=0.02),
    "bonus paid, random 10%": dict(paid=C, epsilon=0.1), "bonus paid, random 30%": dict(paid=C, epsilon=0.3),
    "optimistic start only": dict(start=OPTIMISTIC), "optimistic start and bonus": dict(start=OPTIMISTIC, paid=C),
    **{f"score: {k}": dict(phi=p, epsilon=0.1) for k, p in score.items()},
    "score: stay near, random 30%": dict(phi=score["stay near the start"], epsilon=0.3),
}

if __name__ == "__main__":
    out = {}
    print(f"{'arm':30s} never found  median found  never solved  median solved  cells seen (median)")
    for name, setting in ARMS.items():
        o = out[name] = run(5101, **setting)
        print(f"{name:30s} {(o['found'] < 0).sum():11d}  {median(o['found']):>12s}  {(o['solved'] < 0).sum():12d}  {median(o['solved']):>13s}  {np.median(o['cells']):.0f}", flush=True)
    a, b = out["optimistic start only"], out["optimistic start and bonus"]
    for what in ("found", "solved"):
        if min(a[what].min(), b[what].min()) > 0:
            lo, hi = interval(a[what], b[what])
            print(f"optimistic start only minus with bonus, median {what}: {np.median(a[what]) - np.median(b[what]):,.0f} steps, 95% interval {lo:,.0f} to {hi:,.0f}")
    with open("results/count_bonus.json", "w") as f:
        json.dump({k: {w: x.tolist() for w, x in o.items()} for k, o in out.items()}, f)
