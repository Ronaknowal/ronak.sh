"""The potter's kiln: a small world whose return distribution can be written down exactly.

raw    fire the pot, reward -1; it cracks with chance 0.4 (raw again), else it is fired
fired  plain sells for 3; bold sells for 10 or 0 with chance 1/2 each; the sale ends the episode

A law (a distribution of the return) is a pair of arrays: atoms in rising order, and their chances.
"""
import numpy as np

RAW, FIRED = 0, 1
PLAIN, BOLD = 0, 1
CRACK, PRICE, GAMMA = 0.4, 3.0, 0.9
SALES = {PLAIN: ([PRICE], [1.0]), BOLD: ([0.0, 10.0], [0.5, 0.5])}


class Kiln:
    """obs is RAW or FIRED. In RAW every action means: fire the pot."""

    def __init__(self, limit=None):
        self.limit = limit                              # an outside time limit truncates

    def reset(self, seed=None):
        if seed is not None or not hasattr(self, "rng"):
            self.rng = np.random.default_rng(seed)
        self.state, self.t = RAW, 0
        return self.state, {}

    def step(self, action):
        self.t += 1
        if self.state == RAW:
            reward, terminated = -1.0, False
            self.state = RAW if self.rng.random() < CRACK else FIRED
        else:
            values, chances = SALES[action]
            reward, terminated = values[0] if self.rng.random() < chances[0] else values[-1], True
        truncated = not terminated and self.limit is not None and self.t >= self.limit
        return self.state, reward, terminated, truncated, {}


def law(values, chances):
    """Sort the atoms and join equal ones."""
    atoms, place = np.unique(np.round(np.asarray(values, float), 10), return_inverse=True)
    return atoms, np.bincount(place, np.asarray(chances, float))


def exact_law(glaze, most=60):
    """Return from RAW when glaze(cracks) names the glaze. Every episode is k cracks and one sale."""
    values, chances = [], []
    for k in range(most + 1):
        fuel = -sum(GAMMA ** i for i in range(k + 1))
        for sale, p in zip(*SALES[glaze(k)]):
            values.append(fuel + GAMMA ** (k + 1) * sale)
            chances.append((1 - CRACK) * CRACK ** k * p)
    return law(values, chances)


def mean(z):
    return float(z[0] @ z[1])


def sd(z):
    return float(np.sqrt(z[1] @ (z[0] - mean(z)) ** 2))


def quantile(z, level):
    """The smallest atom with at least `level` of the chance at or below it."""
    return z[0][np.minimum(np.searchsorted(np.cumsum(z[1]), np.asarray(level) - 1e-12), len(z[0]) - 1)]


def w1(a, b):
    """W_1: the area between the two CDFs."""
    x = np.union1d(a[0], b[0])
    cdf = [np.concatenate([[0], np.cumsum(p)])[np.searchsorted(v, x, side="right")] for v, p in (a, b)]
    return float(np.abs(cdf[0] - cdf[1])[:-1] @ np.diff(x))


def w_inf(a, b):
    """W_inf: the largest sideways gap between the two CDFs."""
    levels = np.unique(np.round(np.concatenate([[0], np.cumsum(a[1]), np.cumsum(b[1])]), 13))
    middle = (levels[1:] + levels[:-1]) / 2
    return float(np.abs(quantile(a, middle) - quantile(b, middle)).max())


def worst_share(z, c):
    """CVaR_c of a return: the average of the worst share c. The last atom may count in part."""
    counted = np.clip(c - (np.cumsum(z[1]) - z[1]), 0, z[1])
    return float(z[0] @ counted / c)


def main():
    print("return from raw   mean     sd       chance of a loss")
    for name, glaze in (("always bold", BOLD), ("always plain", PLAIN)):
        z = exact_law(lambda cracks: glaze)
        print(f"  {name:13s} {mean(z):8.5f} {sd(z):8.3f} {z[1][z[0] < 0].sum():8.3f}")
    z = exact_law(lambda cracks: BOLD)
    print("commonest returns, always bold:")
    for i in np.argsort(-z[1], kind="stable")[:6]:
        print(f"  {z[0][i]:6.2f} with chance {z[1][i]:.3f}")

    env, returns = Kiln(), []
    env.reset(seed=0)
    for _ in range(20_000):
        env.reset()
        total, weight, terminated = 0.0, 1.0, False
        while not terminated:
            _, reward, terminated, _, _ = env.step(BOLD)
            total, weight = total + weight * reward, weight * GAMMA
        returns.append(total)
    print(f"20,000 played episodes: mean {np.mean(returns):.3f}, sd {np.std(returns):.3f}, "
          f"chance of a loss {np.mean(np.array(returns) < 0):.3f}")


if __name__ == "__main__":
    main()
