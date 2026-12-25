"""Practice 6: the two-weight pair with a target copy that follows slowly (Polyak)."""
import numpy as np

from runaway_pair import ALPHA, GAMMA, GO_ON, TWO, learn


def follow_slowly(kappa, f=0.8, updates=2000):
    share, w = np.array([f, 1 - f]), np.array([1.0, 0.0])
    w_target = w
    for _ in range(updates):
        V, next_value = TWO @ w, (TWO @ w_target)[1]
        target = GAMMA * np.array([next_value, GO_ON * next_value])
        w = w + ALPHA * TWO.T @ (share * (target - V))
        w_target = (1 - kappa) * w_target + kappa * w      # instead of a hard copy
    return abs(TWO @ w).max()


if __name__ == "__main__":
    print("largest |V| after 2,000 updates, start 2")
    for kappa in (1, 0.1, 0.05, 0.03, 0.02, 0.01, 0.005, 0.001):
        print(f"  kappa {kappa:5.3f}: {follow_slowly(kappa):.2g}")
    print(f"  hard copy, C = 50: {abs(learn(TWO, [1, 0], 0.8, 2000, 50)[-1] @ TWO.T).max():.2g}")
