"""The pools: one task is one day at one pool. NumPy only.
x: hours after 9:00, 0 to 10. y: swimmers in the water, in tens (exact, fractions allowed).
same: p * noon + r * afternoon, p and r each uniform on [.5, 6]          (same clock, new mixture)
own:  p * (noon + .6 * afternoon), p uniform on [2, 4], shifted by u uniform on [-3, 3] hours   (own clock)
noon and afternoon are bells of width .6 hours at 12:00 and 16:00."""
import numpy as np
WIDTH, NOON, AFTERNOON = .6, 3., 7.
GRID = np.linspace(0, 10, 101)


def bell(x, centre): return np.exp(-.5 * ((x - centre) / WIDTH) ** 2)


def pools(rng, region, shape):
    a, b = rng.uniform(0, 1, shape), rng.uniform(0, 1, shape)
    return (.5 + 5.5 * a, .5 + 5.5 * b) if region == "same" else (2 + 2 * a, 6 * b - 3)


def day(region, pool, x):
    p, s = (z[..., None] for z in pool)
    if region == "same": return p * bell(x, NOON) + s * bell(x, AFTERNOON)
    return p * (bell(x - s, NOON) + .6 * bell(x - s, AFTERNOON))


def exam(region, split, n=600, counts=5):
    """validation 5201 chooses settings; test 5202 is opened once"""
    rng = np.random.default_rng({"validation": 5201, "test": 5202}[split]); pool = pools(rng, region, (n,))
    x = rng.uniform(0, 10, (n, counts))
    return pool, x, day(region, pool, x), day(region, pool, GRID)
