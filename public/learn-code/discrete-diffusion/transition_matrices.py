"""Transition matrices for tokens: one step, two steps, and one step back, by hand and by simulation.

Vocabulary: small, old, red (and MASK for absorbing corruption). Rows are the current token,
columns the next one, so a row is a probability distribution and q(x_t | x_0) is a row of
Q_1 Q_2 ... Q_t.
"""
import numpy as np

words = ["small", "old", "red", "MASK"]
alphas = [0.7, 0.4]                                  # keep-probabilities of the two steps
uniform = np.array([1 / 3, 1 / 3, 1 / 3, 0.0])       # where a redrawn token comes from
absorb = np.array([0.0, 0.0, 0.0, 1.0])


def one_step(alpha, pi):
    """Q = alpha I + (1 - alpha) 1 pi^T; the MASK row is left alone (nothing leaves MASK)."""
    Q = alpha * np.eye(4) + (1 - alpha) * np.outer(np.ones(4), pi)
    Q[3] = [0, 0, 0, 1]
    return Q


def posterior(Q1, Q2, x0, x2):
    """q(x_1 | x_2, x_0) by Bayes' rule: (row x0 of Q1) times (column x2 of Q2), normalised."""
    joint = Q1[x0] * Q2[:, x2]
    return joint / joint.sum(), joint


rng = np.random.default_rng(0)
for name, pi in [("uniform", uniform), ("absorbing", absorb)]:
    Q1, Q2 = (one_step(a, pi) for a in alphas)
    both = Q1 @ Q2
    print(f"{name}: Q1 Q2, rows small / old / red")
    for row in both[:3]:
        print("   ", " ".join(f"{v:.2f}" for v in row))
    print("    same as one step with keep-probability 0.7 x 0.4 = 0.28:",
          np.allclose(both, one_step(0.28, pi)))
    n = 200_000                                      # simulate 'red' for two steps
    x1 = rng.choice(4, size=n, p=Q1[2])
    x2 = np.array([rng.choice(4, size=n, p=Q2[k]) for k in range(4)])[x1, np.arange(n)]
    print("    red after two steps, simulated:",
          " ".join(f"{np.mean(x2 == k):.3f}" for k in range(4)))
    seen = 1 if name == "uniform" else 3
    exact, joint = posterior(Q1, Q2, 2, seen)
    print(f"    x0 = red, x2 = {words[seen]}: products", " ".join(f"{v:.2f}" for v in joint),
          "  sum", f"{joint.sum():.2f}")
    print("    q(x1 | x2, x0)           ", " ".join(f"{v:.4f}" for v in exact))
    kept = x1[x2 == seen]
    print("    the same, simulated      ", " ".join(f"{np.mean(kept == k):.4f}" for k in range(4)))

print()
T = 4                                                # the schedule beta_t = 1 / (T - t + 1)
keep = 1.0
for t in range(1, T + 1):
    beta = 1 / (T - t + 1)
    before, keep = 1 - keep, keep * (1 - beta)
    print(f"step {t} of {T}: beta {beta:.4f}  masked so far {1 - keep:.2f}  "
          f"chance that a masked token was masked in this very step {(1 - keep - before) / (1 - keep):.4f}")
