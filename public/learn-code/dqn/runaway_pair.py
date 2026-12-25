"""Two values that are truly 0, learned with a table, one shared weight, or two weights.

s1 leads to s2. s2 leads back to itself, or ends the episode with chance 0.1.
Every reward is 0. Each update applies the exact average change, so no draw is involved.
"""
import numpy as np

GAMMA, GO_ON, ALPHA = 0.95, 0.9, 0.1
ONE = np.array([[1.0], [2.0]])                  # V(s1) = w,   V(s2) = 2w
TWO = np.array([[1.0, 0.0], [2.0, 1.0]])        # V(s1) = w1,  V(s2) = 2 w1 + w2
TABLE = np.eye(2)                               # one weight per state


def learn(features, start, f, updates, copy_every=1, bootstrap=True):
    """f is the share of updates made at s1. Returns the weights after every update."""
    share, w = np.array([f, 1 - f]), np.array(start, float)
    history = [w]
    for t in range(updates):
        if t % copy_every == 0:
            w_target = w                        # the frozen copy, w^-
        V, V_target = features @ w, features @ w_target
        target = GAMMA * np.array([V_target[1], GO_ON * V_target[1]]) if bootstrap else np.zeros(2)
        w = w + ALPHA * features.T @ (share * (target - V))
        history.append(w)
    return np.array(history)


if __name__ == "__main__":
    print("by hand, one update at s1 with w = 10:")
    target = GAMMA * 20
    w = 10 + ALPHA * (target - 10)
    print(f"  value 10, target {target:.0f}, new weight {w:.1f}, next target {GAMMA * 2 * w:.2f}")

    border = 4 * (1 - GAMMA * GO_ON) / (2 * GAMMA - 1 + 4 * (1 - GAMMA * GO_ON))
    print(f"\nshare of s1 when the process is simply followed: {0.1 / 1.1:.3f}")
    print(f"one weight grows without limit when that share exceeds {border:.4f}")

    print("\nafter 500 updates, one shared weight started at 1")
    for f in (0.1 / 1.1, 0.5, 0.8):
        print(f"  share {f:.3f}: w = {learn(ONE, [1], f, 500)[-1, 0]:.3g}")
    print("remove a leg, share 0.5")
    print("  table, V =", learn(TABLE, [1, 2], 0.5, 500)[-1].round(3))
    print(f"  real returns as targets, w = {learn(ONE, [1], 0.5, 500, bootstrap=False)[-1, 0]:.1g}")

    print("\na frozen copy, share 0.8, one weight, after 500 updates")
    for copy_every in (1, 10, 50):
        print(f"  copy every {copy_every:3d}: w = {learn(ONE, [1], 0.8, 500, copy_every)[-1, 0]:.3g}")
    f = 0.8
    refit = (2 * GAMMA * f + 4 * GAMMA * GO_ON * (1 - f)) / (f + 4 * (1 - f))
    print(f"  a complete refit to the frozen copy multiplies w by {refit:.3f}")

    print("\na frozen copy, share 0.8, two weights, largest |V| after 2,000 updates")
    for copy_every in (1, 10, 20, 50, 100, 200):
        weights = learn(TWO, [1, 0], 0.8, 2000, copy_every)
        print(f"  copy every {copy_every:3d}: {abs(weights[-1] @ TWO.T).max():.2g}")
    fit = np.linalg.solve(TWO.T @ np.diag([f, 1 - f]) @ TWO,
                          TWO.T @ np.diag([f, 1 - f]) @ (GAMMA * np.array([[0, 1], [0, GO_ON]]) @ TWO))
    print(f"  a complete refit multiplies the error, in the long run, by {max(abs(np.linalg.eigvals(fit))):.3f}")
