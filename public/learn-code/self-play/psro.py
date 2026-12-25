"""Grow a population: solve the small table, find the best answer among all plans, add it."""
import numpy as np
from posts import balance, name, plans, share, table


def grow(win, first, rng=None, solve=balance):
    """Returns the population and, per step, (mix, true gap, best answers). Ties: first in the list, or drawn."""
    population, steps = [first], []
    while True:
        mix = np.zeros(len(win))
        mix[population] = solve(win[np.ix_(population, population)])
        results = win @ mix
        true_gap = max(0.0, results.max())
        best = np.flatnonzero(results > results.max() - 1e-9)
        steps.append((mix, true_gap, best))
        if true_gap < 1e-9:
            return population, steps
        population.append(int(best[0] if rng is None else rng.choice(best)))


if __name__ == "__main__":
    P = plans(); win = table(P)
    population, steps = grow(win, 0)
    print("size  added   true gap  mix on the population")
    for k, (mix, true_gap, _) in enumerate(steps):
        inside = (win[population[:k + 1]] @ mix).max()
        assert abs(inside) < 1e-9                       # inside the population nothing is to be gained
        print(f"  {k + 1:2d}  {name(P[population[k]])}  {true_gap:.3f}     " + ", ".join(f"{name(P[i])} {mix[i]:.2f}" for i in np.flatnonzero(mix > 1e-9)))
    rng = np.random.default_rng(0)
    runs = [grow(win, int(rng.integers(21)), rng) for _ in range(200)]
    sizes = [len(p) for p, _ in runs]; rose = [any(np.diff([s[1] for s in steps]) > 1e-9) for _, steps in runs]
    print(f"200 random starts and ties: {min(sizes)} to {max(sizes)} plans, median {np.median(sizes):.0f}; the true gap rose at some step in {share(sum(rose), 200)}")
    print("From 5-0-0 with other settings of the solver (every one returns a balanced mix of the small table):")
    turned = lambda method: lambda w: balance(w[::-1, ::-1], method)[::-1]
    for label, solve in (("simplex", lambda w: balance(w, "highs-ds")), ("interior point", lambda w: balance(w, "highs-ipm")),
                         ("plans in reverse order", turned("highs")), ("interior point, reverse order", turned("highs-ipm"))):
        p, steps = grow(win, 0, solve=solve); print(f"  {label:30s}{len(p):2d} plans, true gap", " ".join(f"{s[1]:.3f}" for s in steps))
