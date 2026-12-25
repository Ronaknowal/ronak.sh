"""How much work do value iteration and policy iteration need for the same promise?

Four worlds with 1,600 states, 2 actions and 4 possible next states each:
              forgets slowly          forgets fast
 cheap solve  tank, leak 0.0005       tank, leak 0.3
 dear solve   random, leak 0.0005     random, leak 0.3
Tank: the level moves by at most one, or (leak) jumps to one fixed level.
Random: two blocks of 800 states, three random next states in the own block, or (leak) one in the other.

Usage: python compare_work.py WORLD LEAK SEED [SEED ...]     results go to work-WORLD-LEAK-FIRSTSEED.json
"""
import os
os.environ["OMP_NUM_THREADS"] = os.environ["OPENBLAS_NUM_THREADS"] = "1"
import json
import sys
import time
import numpy as np
import scipy.sparse as sp
from scipy.sparse.linalg import splu

STATES, ACTIONS, TOL = 1600, 2, 0.01
GAMMAS = (0.9, 0.99, 0.999, 0.9999)
REPEATS = 3                         # timed runs of every method, all methods mixed in random order
METHODS = (0, 5, 20, None)          # evaluation sweeps after each improvement; None = exact solve


def tank(leak, rng):
    """Action 1 pumps: the level then tends to rise. A band of levels pays 1."""
    level = np.arange(STATES)
    jump_to = int(rng.integers(STATES))
    low = int(rng.integers(0, STATES - 160))
    band = ((level >= low) & (level < low + 160)).astype(float)
    cost = rng.uniform(0.1, 0.9)
    P = []
    for up, down in ((0.2, 0.3), (0.3, 0.2)):
        weights = np.concatenate([np.full(STATES, w * (1 - leak)) for w in (up, down, 1 - up - down)]
                                 + [np.full(STATES, leak)])
        targets = np.concatenate([np.minimum(level + 1, STATES - 1), np.maximum(level - 1, 0),
                                  level, np.full(STATES, jump_to)])
        P.append(sp.csr_matrix((weights, (np.tile(level, 4), targets)), (STATES, STATES)))
    return sp.vstack(P).tocsr(), np.stack([band, band - cost], 1)


def random_blocks(leak, rng):
    """Block two pays 0.5 more on average, so it matters in which block you are."""
    half, state = STATES // 2, np.arange(STATES)
    block = state // half
    P = []
    for _ in range(ACTIONS):
        inside = np.array([rng.choice(half, 3, replace=False) for _ in state]) + (block * half)[:, None]
        outside = rng.integers(0, half, STATES) + (1 - block) * half
        weights = np.column_stack([rng.dirichlet(np.ones(3), STATES) * (1 - leak), np.full(STATES, leak)])
        P.append(sp.csr_matrix((weights.ravel(), (np.repeat(state, 4),
                 np.column_stack([inside, outside]).ravel())), (STATES, STATES)))
    return sp.vstack(P).tocsr(), rng.random((STATES, ACTIONS)) + 0.5 * block[:, None]


def solve_policy(P, r, gamma, pi):
    """Exact values of a policy, and the multiply-adds of the sparse factorisation and its two solves."""
    s = np.arange(STATES)
    factor = splu((sp.identity(STATES) - gamma * P[pi * STATES + s]).tocsc())
    return factor.solve(r[s, pi]), factor


def solve_work(factor):
    below = np.diff(factor.L.tocsc().indptr) - 1        # entries under the diagonal, per column of L
    right = np.diff(factor.U.tocsr().indptr) - 1        # entries right of the diagonal, per row of U
    return int((below.astype(np.int64) * right).sum() + below.sum() + factor.L.nnz + factor.U.nnz)


def run(P, r, gamma, between, rule):
    """Stop when the promise 'loss of the returned policy <= TOL' holds. Returns policy and work."""
    s, V, solve_total = np.arange(STATES), np.zeros(STATES), 0
    improvements = sweep_reads = solves = 0
    counting = 0.0                                      # time spent counting is taken out of the clock
    start = time.perf_counter()
    while True:
        Q = r + gamma * (P @ V).reshape(ACTIONS, STATES).T
        pi = Q.argmax(1)
        new_V = Q[s, pi]
        improvements += 1
        sweep_reads += P.nnz
        change = new_V - V
        size = np.ptp(change) if rule == "span" else 2 * np.abs(change).max()
        if gamma / (1 - gamma) * size <= TOL:
            break
        if between is None:
            V, factor = solve_policy(P, r, gamma, pi)
            pause = time.perf_counter()
            solve_total += solve_work(factor)
            solves += 1
            del factor
            counting += time.perf_counter() - pause
            continue
        V = new_V
        if between:
            P_pi, r_pi = P[pi * STATES + s], r[s, pi]
            for _ in range(between):
                V = r_pi + gamma * (P_pi @ V)
            sweep_reads += between * P_pi.nnz
    seconds = time.perf_counter() - start - counting
    return pi, dict(improvements=improvements, sweep_work=sweep_reads, solves=solves,
                    solve_work=solve_total, seconds=seconds)


def best_values(P, r, gamma):
    s, pi = np.arange(STATES), np.zeros(STATES, int)
    while True:
        v, _ = solve_policy(P, r, gamma, pi)
        Q = r + gamma * (P @ v).reshape(ACTIONS, STATES).T
        better = Q.max(1) > Q[s, pi] + 1e-9
        if not better.any():
            return v, pi
        pi = np.where(better, Q.argmax(1), pi)


def main(world, leak, seeds):
    rows = []
    for seed in seeds:
        rng = np.random.default_rng(seed)
        P, r = {"tank": tank, "random": random_blocks}[world](leak, rng)
        for gamma in GAMMAS:
            v_best, pi_best = best_values(P, r, gamma)
            memory = None
            if gamma == 0.999 and seed == seeds[0]:
                sizes = np.sort(np.abs(np.linalg.eigvals(P[pi_best * STATES + np.arange(STATES)].toarray())))
                memory = float(sizes[-2])
            # the largest-change rule is left out at 0.9999, where it needs over 100,000 sweeps
            jobs = [(m, rule) for m in METHODS for rule in ("span", "largest")
                    if not (rule == "largest" and gamma == 0.9999)]
            times = {job: [] for job in jobs}
            results = {}
            for _ in range(REPEATS):
                for k in rng.permutation(len(jobs)):
                    pi, result = run(P, r, gamma, *jobs[k])
                    times[jobs[k]].append(result["seconds"])
                    results[jobs[k]] = pi, result
            for (between, rule), (pi, result) in results.items():
                result["seconds"] = times[between, rule]
                loss = float((v_best - solve_policy(P, r, gamma, pi)[0]).max())
                rows.append(dict(world=world, leak=leak, seed=seed, gamma=gamma, between=between,
                                 rule=rule, loss=loss, memory=memory, entries=int(P.nnz), **result))
        print(world, leak, "seed", seed, "done", flush=True)
    return rows


if __name__ == "__main__":
    world, leak, seeds = sys.argv[1], float(sys.argv[2]), [int(x) for x in sys.argv[3:]]
    rows = main(world, leak, seeds)
    with open(f"work-{world}-{leak}-{seeds[0]}.json", "w") as f:
        json.dump(rows, f, indent=0)
