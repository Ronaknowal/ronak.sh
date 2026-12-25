"""Learners that see only their own act and the shared reward, on the dark change.
First exact: which greedy pairs are steady while the partner explores.
Then 2,000 runs of each learner."""
import sys
import numpy as np
from games import ACTS, DARK_CHANGE

ALPHA, STEPS, RUNS = 0.1, 3000, 2000


def explored(greedy, epsilon, n_acts=3):
    """Chances of an epsilon-greedy hand: the drawn act may be the greedy one again."""
    chance = np.full(n_acts, epsilon / n_acts)
    chance[greedy] += 1 - epsilon
    return chance


def steady_pairs(epsilon, table=DARK_CHANGE):
    """Greedy pairs in which each greedy act is best against the other hand's explored behaviour."""
    pairs = []
    for i, j in np.ndindex(table.shape):
        mira, joss = table @ explored(j, epsilon), explored(i, epsilon) @ table
        if mira[i] >= mira.max() and joss[j] >= joss.max():
            pairs.append((i, j))
    return pairs


def learn(kind, epsilon, seed=0, table=DARK_CHANGE):
    """kind: 'independent' (own table each), 'sum' (one team value = sum of two scores),
    'joint' (one table for pairs of acts: a single mind chooses both)."""
    rng, run = np.random.default_rng(seed), np.arange(RUNS)
    mira, joss, joint = np.zeros((RUNS, 3)), np.zeros((RUNS, 3)), np.zeros((RUNS, 9))
    best = lambda q: (q + 1e-9 * rng.random(q.shape)).argmax(1)
    for _ in range(STEPS):
        i, j = np.divmod(best(joint), 3) if kind == "joint" else (best(mira), best(joss))
        i = np.where(rng.random(RUNS) < epsilon, rng.integers(3, size=RUNS), i)
        j = np.where(rng.random(RUNS) < epsilon, rng.integers(3, size=RUNS), j)
        reward = table[i, j]
        if kind == "independent":
            mira[run, i] += ALPHA * (reward - mira[run, i])
            joss[run, j] += ALPHA * (reward - joss[run, j])
        elif kind == "sum":
            miss = reward - mira[run, i] - joss[run, j]
            mira[run, i] += ALPHA / 2 * miss
            joss[run, j] += ALPHA / 2 * miss
        else:
            joint[run, 3 * i + j] += ALPHA * (reward - joint[run, 3 * i + j])
    i, j = np.divmod(joint.argmax(1), 3) if kind == "joint" else (mira.argmax(1), joss.argmax(1))
    return i, j


if __name__ == "__main__":
    print("epsilon   steady greedy pairs (Mira/Joss, worth)")
    for epsilon in (0.0, 0.05, 0.1, 0.2, 0.5, 0.55):
        print(f"{epsilon:7.2f}   " + ", ".join(f"{ACTS[i]}/{ACTS[j]} {DARK_CHANGE[i, j]:.0f}" for i, j in steady_pairs(epsilon)))
    print(f"\n{RUNS:,} runs of {STEPS:,} rounds: worth of the final greedy pair")
    print("learner       epsilon     11      7      6      5   other")
    for kind in ("independent", "joint", "sum"):
        for epsilon in (0.1, 0.3):
            worth = DARK_CHANGE[learn(kind, epsilon)]
            counts = [int((worth == w).sum()) for w in (11, 7, 6, 5)]
            print(f"{kind:<13} {epsilon:7.1f} " + " ".join(f"{c:6,d}" for c in counts) + f" {RUNS - sum(counts):7,d}")
