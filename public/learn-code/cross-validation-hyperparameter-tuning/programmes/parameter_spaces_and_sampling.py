"""Candidate grammars, sampling laws and exact hit probabilities."""

from itertools import product
from math import comb, exp, expm1, log, log1p, isfinite
from fractions import Fraction
import random


def cartesian_grid(parameters):
    names = sorted(parameters)
    if any(not parameters[name] for name in names):
        raise ValueError("Every parameter needs a nonempty list.")
    values = product(*(parameters[name] for name in names))
    return [dict(zip(names, row)) for row in values]


def conditional_grid(branches):
    return [
        card for branch in branches for card in cartesian_grid(branch)
    ]


def independent_hit(mass, draws):
    if not 0 <= mass <= 1 or type(draws) is not int or draws < 0:
        raise ValueError("Need a probability and a draw count >= 0.")
    if draws == 0 or mass == 0:
        return 0.0
    if mass == 1:
        return 1.0
    return -expm1(draws * log1p(-mass))


def finite_hit(size, acceptable, draws):
    counts = (size, acceptable, draws)
    if any(type(value) is not int for value in counts):
        raise ValueError("Sizes and draw counts must be integers.")
    if not 0 <= acceptable <= size or not 0 <= draws <= size:
        raise ValueError("Need 0 <= acceptable, draws <= size.")
    if draws <= size - acceptable:
        misses = comb(size - acceptable, draws)
    else:
        misses = 0
    return 1 - Fraction(misses, comb(size, draws))


def log_uniform(u, low, high):
    if not all(isfinite(value) for value in (u, low, high)):
        raise ValueError("Inputs must be finite.")
    if not 0 <= u <= 1 or not 0 < low < high:
        raise ValueError("Need u in [0, 1] and 0 < low < high.")
    return exp(log(low) + u * (log(high) - log(low)))


def main():
    grid = {"k": [3, 5, 11], "scaler": ["standard", "robust"]}
    branches = [
        {"kernel": ["linear"], "C": [1, 10]},
        {"kernel": ["rbf"], "C": [1, 10], "gamma": [0.1, 1]},
    ]
    print("six cards:")
    for card in cartesian_grid(grid):
        print("  ", card)
    print("conditional cards:")
    for card in conditional_grid(branches):
        print("  ", card)

    rng = random.Random(19)
    print("with replacement", [rng.randrange(6) for _ in range(3)])
    print("without replacement", rng.sample(range(6), 3))
    print(
        "hit probability, 6 cards, 2 acceptable, 3 draws:",
        finite_hit(6, 2, 3), "vs", 1 - Fraction(4, 6) ** 3,
    )
    print("T=60, p=0.05:", independent_hit(0.05, 60))
    print("T=60, p=0.01:", independent_hit(0.01, 60))
    edges = [
        round(log_uniform(i / 6, 0.001, 1000), 8) for i in range(7)
    ]
    print("equal-mass log edges", edges)
    masses = [str(Fraction(1, 2) / n) for n in [2, 8]]
    print("branch-first per-setting mass", masses)

    grid2d = list(product([0.0, 0.5, 1.0], repeat=2))
    samples = [(rng.random(), rng.random()) for _ in range(9)]
    print("grid points (x, y):")
    for start in range(0, 9, 3):
        print("  ", grid2d[start : start + 3])
    print("random points (x, y):")
    for x, y in samples:
        print(f"  ({x:.8f}, {y:.8f})")
    print(
        "distinct x values: grid", len({row[0] for row in grid2d}),
        "random", len({row[0] for row in samples}),
    )

    from sklearn.model_selection import (
        ParameterGrid, ParameterSampler, RandomizedSearchCV,
    )
    from sklearn.neighbors import KNeighborsClassifier
    from scipy.stats import loguniform

    same = list(ParameterGrid(grid)) == cartesian_grid(grid)
    print("ParameterGrid agrees", same)
    agrees = list(ParameterGrid(branches)) == conditional_grid(branches)
    print("conditional ParameterGrid agrees", agrees)
    print("lists only (without replacement):")
    for card in ParameterSampler(grid, n_iter=3, random_state=19):
        print("  ", card)
    distribution = {"n_neighbors": [1, 3], "p": loguniform(1, 2)}
    print("with a distribution (with replacement):")
    for card in ParameterSampler(
        distribution, n_iter=3, random_state=19
    ):
        print(
            f"   n_neighbors {card['n_neighbors']}, p {card['p']:.10f}"
        )
    # Configuration only: proposing candidates needs no data.
    search = RandomizedSearchCV(
        KNeighborsClassifier(), {"n_neighbors": [1, 3, 5]}, n_iter=2,
        cv=3, random_state=19, n_jobs=1, error_score="raise",
    )
    print("configured search: n_iter", search.n_iter)
    print("  space", search.param_distributions)


if __name__ == "__main__":
    main()
