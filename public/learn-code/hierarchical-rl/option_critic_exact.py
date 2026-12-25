"""Option-critic's two gradients with exact values: do two learned options shrink, and what does a margin change?

    python option_critic_exact.py 0.05        one margin, three starting tables
"""
import json
import sys
import numpy as np
from fields import GAMMA, NEXT, S, TROUGH, distances

K, EPSILON, UPDATES, RATE = 2, 0.05, 400, 20.0           # two options; 5% of the choices among options are random
arrives = NEXT == TROUGH                                 # [cell, move]
start = np.where(np.arange(S) == TROUGH, 0.0, 1 / (S - 1))


def solve(pi, beta, mu):
    """Exact option values Q and expected discounted visits of (cell, option)."""
    n = np.arange(S)
    chain = np.zeros((S * K, S * K))
    for a in range(4):
        z, go = NEXT[:, a], ~arrives[:, a]
        for o in range(K):
            i, w = n * K + o, pi[:, o, a] * go
            chain[i, z * K + o] += w * (1 - beta[z, o])
            for other in range(K):
                chain[i, z * K + other] += w * beta[z, o] * mu[z, other]
    chain[TROUGH * K:TROUGH * K + K] = 0
    reward = (pi * arrives[:, None, :]).sum(2)
    reward[TROUGH] = 0
    eye = np.eye(S * K)
    q = np.linalg.solve(eye - GAMMA * chain, reward.ravel()).reshape(S, K)
    visits = np.linalg.solve(eye - GAMMA * chain.T, (start[:, None] * mu).ravel()).reshape(S, K)
    return q, visits


def train(seed, margin):
    rng = np.random.default_rng(seed)
    theta, phi, q, history = rng.normal(0, 0.1, (S, K, 4)), rng.normal(0, 0.1, (S, K)), np.zeros((S, K)), []
    for update in range(UPDATES + 1):
        pi = np.exp(theta - theta.max(2, keepdims=True))
        pi /= pi.sum(2, keepdims=True)
        beta = 1 / (1 + np.exp(-phi))                    # chance to end on arriving in a cell
        for _ in range(2):                               # the choice among options follows its own values
            mu = np.full((S, K), EPSILON / K)
            mu[np.arange(S), q.argmax(1)] += 1 - EPSILON
            q, visits = solve(pi, beta, mu)
        v = (mu * q).sum(1)
        arrive = (1 - beta) * q + beta * v[:, None]      # value of arriving with an option running
        came = np.zeros((S, K))                          # how often a cell is entered with an option running
        for a in range(4):
            go = ~arrives[:, a]
            np.add.at(came, NEXT[go, a], (visits * pi[:, :, a])[go])
        history.append([update, start @ v, (came * beta).sum() / came.sum(), visits.sum(0).max() / visits.sum()])
        by_move = np.stack([np.where(arrives[:, a, None], 1.0, GAMMA * arrive[NEXT[:, a]]) for a in range(4)], 2)
        theta += RATE * visits[:, :, None] * pi * (by_move - (pi * by_move).sum(2, keepdims=True))
        phi -= RATE * GAMMA * came * beta * (1 - beta) * (q - v[:, None] + margin)
    return np.array(history)


if __name__ == "__main__":
    margins = [float(x) for x in sys.argv[1:]] or [0.0, 0.01, 0.05]
    d = distances(TROUGH)
    print(f"best possible value, mean over all starts: {sum(GAMMA ** (d[s] - 1) for s in range(S) if s != TROUGH) / (S - 1):.3f}")
    for margin in margins:
        runs = np.array([train(seed, margin) for seed in (1, 2, 3)])
        print(f"margin {margin}: three starting tables")
        for u in (0, 25, 100, 200, 400):
            _, value, ending, share = runs[:, u].T
            print(f"  update {u:3d}: value {value.min():.3f} to {value.max():.3f}, chance to end {ending.min():.3f} to {ending.max():.3f}, "
                  f"steps with the busier option {share.min():.0%} to {share.max():.0%}", flush=True)
        with open(f"results/option-critic-{margin}.json", "w") as f:
            json.dump(runs[:, :, 1:].round(4).tolist(), f, separators=(",", ":"))
