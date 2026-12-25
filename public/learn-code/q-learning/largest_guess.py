"""How far the largest of several noisy averages lies above the largest true value.

Counted for two options, integrated exactly for bell-shaped noise, and checked by simulation.
"""
from itertools import product
import numpy as np
from scipy.integrate import quad
from scipy.stats import norm


def one_table(options, samples, lead=0.0):
    """Expected largest average minus the best true value. Option 1 is truly worth lead, the rest 0;
    every average has standard deviation 1 / sqrt(samples)."""
    sd, others = samples ** -0.5, options - 1

    def density_times_x(x):
        best, rest = norm.pdf(x, lead, sd), norm.pdf(x, 0, sd)
        below, rest_below = norm.cdf(x, lead, sd), norm.cdf(x, 0, sd)
        value = best * rest_below ** others
        if others:
            value += others * rest * below * rest_below ** (others - 1)
        return x * value
    return quad(density_times_x, -9 * sd, lead + 9 * sd, limit=400)[0] - lead


def two_tables(options, samples, lead=0.0):
    """Half of the samples name the option, the other half value it."""
    if options == 1:
        return 0.0
    sd = (samples / 2) ** -0.5
    named_best = quad(lambda x: norm.pdf(x, lead, sd) * norm.cdf(x, 0, sd) ** (options - 1),
                      lead - 9 * sd, lead + 9 * sd, limit=400)[0]
    return named_best * lead - lead


def simulated(options, samples, lead, rng, runs=200_000):
    truth = np.zeros(options)
    truth[0] = lead
    half = (samples / 2) ** -0.5
    first, second = truth + half * rng.standard_normal((2, runs, options))
    both = (first + second) / 2                               # all the samples in one table
    return both.max(axis=1).mean() - lead, second[np.arange(runs), first.argmax(axis=1)].mean() - lead


def main():
    print("two options, both truly 0, each guess +1 or -1 with equal chance")
    largest = [max(guesses) for guesses in product((1, -1), repeat=2)]
    print("  largest of each of the four tables:", largest, " average", np.mean(largest))

    print("\nten options, noise 1 per sample: error of the value given to the best option")
    print("  lead of the best  samples     one table      two tables")
    rng = np.random.default_rng(7510)
    for lead in (0.0, 0.5):
        for samples in (4, 20, 100):
            a, b = simulated(10, samples, lead, rng)
            print(f"  {lead:16.1f}{samples:9d}{one_table(10, samples, lead):+9.2f} ({a:+.2f})"
                  f"{two_tables(10, samples, lead):+8.2f} ({b:+.2f})")
    print("  in brackets: 200,000 simulated tables")

    step = 0.1
    spread = (step / (2 - step)) ** 0.5                        # where a constant step leaves the noise
    print(f"\nten options of true value -0.1, constant step size {step}:")
    print(f"  the largest guess settles at {-0.1 + spread * one_table(10, 1):+.3f} on average")


if __name__ == "__main__":
    main()
