"""What V is worth: the expectile against the best policy that shifts the logged odds by at most tau / (1 - tau).

Needs SciPy, for a linear program that knows nothing about expectiles."""
import numpy as np
from scipy.optimize import linprog
from expectile import expectile


def best_average(q, beta, tau):
    """Largest sum of beta * y * q over factors y with sum(beta * y) = 1 and (1 - tau) c <= y <= tau c, c free."""
    n, one = len(q), np.ones((len(q), 1))
    A = np.block([[np.eye(n), -tau * one], [-np.eye(n), (1 - tau) * one]])
    found = linprog(np.append(-beta * q, 0), A_ub=A, b_ub=np.zeros(2 * n),
                    A_eq=[np.append(beta, 0)], b_eq=[1], bounds=[(0, None)] * (n + 1))
    return -found.fun


if __name__ == "__main__":
    rng, gap = np.random.default_rng(0), 0.0
    for case in range(300):
        n, tau = int(rng.integers(2, 7)), rng.uniform(0.5, 0.99)
        beta, q = rng.dirichlet(np.ones(n)), rng.normal(size=n)
        gap = max(gap, abs(best_average(q, beta, tau) - expectile(q, beta, tau)))
    print(f"300 random cases, largest gap between the two: {'below 1e-9' if gap < 1e-9 else gap}")
    beta, q = np.array([45, 10]) / 55, np.array([0.0, 5.0])
    print(f"juice, tau 0.9: linear program {best_average(q, beta, 0.9):.4f}, expectile {expectile(q, beta, 0.9):.4f}")
