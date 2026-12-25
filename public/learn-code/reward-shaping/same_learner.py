"""One learner is paid for shaping, the other starts its table at the potential. Same coins for both."""
import numpy as np
from house import A, GAMMA, NEXT, RING, S, LostRing


def compare(potential_at_cut, steps=20000, alpha=0.5, epsilon=0.1, seed=0):
    rng, env = np.random.default_rng(seed), LostRing()
    phi = rng.normal(size=S)
    phi[RING] = 0
    paid, started = np.zeros((S, A)), np.repeat(phi[:, None], A, 1)
    (s, _), different = env.reset(), 0
    for _ in range(steps):
        coin, anything, order = rng.random(), rng.integers(A), rng.permutation(A)
        best = [order[np.argmax(np.round(Q[s][order], 9))] for Q in (paid, started)]
        different += best[0] != best[1]
        a = anything if coin < epsilon else best[0]
        s2, reward, terminated, truncated, _ = env.step(a)
        ahead = 0.0 if terminated or (truncated and potential_at_cut == "dropped") else phi[s2]
        go_on = 1 - terminated                             # a cut keeps the value of the last cell
        paid[s, a] += alpha * (reward + GAMMA * ahead - phi[s] + GAMMA * go_on * paid[s2].max() - paid[s, a])
        started[s, a] += alpha * (reward + GAMMA * go_on * started[s2].max() - started[s, a])
        s = env.reset()[0] if terminated or truncated else s2
    rest = np.arange(S) != RING
    return np.abs(paid + phi[:, None] - started)[rest].max(), different


if __name__ == "__main__":
    for rule in ("kept", "dropped"):
        gap, different = compare(rule)
        print(f"potential {rule:7s} at a cut: tables differ by at most {gap:.2g}, other best action on {different:,} of 20,000 steps")
