"""Sample from a density with Langevin dynamics, and measure the step-size bias.

Langevin dynamics dX = -U'(X) dt + sqrt(2) dW leaves the density exp(-U)/Z unchanged.
Its Euler-Maruyama discretization (the unadjusted Langevin algorithm, ULA) has a slightly
different stationary law for every fixed step h. For U = x^2 / (2 s2) the chain is
X' = (1 - h/s2) X + sqrt(2h) Z, whose stationary variance has an exact formula.
Standard library only.
"""
import math
import random


def ula_variance(h, s2=1.0):
    """Stationary variance of ULA for the Gaussian target with variance s2."""
    rho = 1 - h / s2
    if abs(rho) >= 1:
        return math.inf          # the variance recursion v' = rho^2 v + 2h has no fixed point
    return 2 * h / (1 - rho * rho)


def ula_chain(h, steps, seed, s2=1.0, burn_in=1000):
    rng = random.Random(seed)
    x, samples = 0.0, []
    for k in range(burn_in + steps):
        x = x - h * x / s2 + math.sqrt(2 * h) * rng.gauss(0.0, 1.0)
        if k >= burn_in:
            samples.append(x)
    return samples


def batch_means_se(values, batches=100):
    """Standard error of a mean of correlated draws, from the spread of batch means."""
    size = len(values) // batches
    means = [sum(values[i * size:(i + 1) * size]) / size for i in range(batches)]
    centre = sum(means) / batches
    spread = sum((m - centre) ** 2 for m in means) / (batches - 1)
    return math.sqrt(spread / batches)


def double_well_normaliser(points=200_000, lo=-3.0, hi=3.0):
    """Midpoint-rule integral of exp(-(x^2-1)^2); the tails beyond |x|=3 are negligible."""
    dx = (hi - lo) / points
    return sum(math.exp(-((lo + (i + 0.5) * dx) ** 2 - 1) ** 2) for i in range(points)) * dx


def main():
    for h in (0.1, 0.5, 1.0, 1.9):
        print(f"h={h}: exact ULA stationary variance {ula_variance(h):.6f} (target 1)")
    h = 0.5
    samples = ula_chain(h, steps=200_000, seed=11)
    squares = [x * x for x in samples]
    estimate = sum(squares) / len(squares)
    print(f"seeded ULA chain at h={h}: mean of X^2 {estimate:.4f}, "
          f"batch-means SE {batch_means_se(squares):.4f}, exact {ula_variance(h):.4f}")
    z = double_well_normaliser()
    print(f"double well U=(x^2-1)^2: Z={z:.6f}, density at 0 {math.exp(-1) / z:.6f}, "
          f"at +-1 {1 / z:.6f}")


if __name__ == "__main__":
    main()
