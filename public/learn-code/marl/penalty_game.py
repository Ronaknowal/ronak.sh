"""Solution of the main practice task: the penalty game.
Two good corners worth 10, a safe middle worth 2, and k when the hands choose opposite corners."""
import numpy as np
from dark_change import RUNS, learn, steady_pairs


def table(k):
    return np.array([[10, 0, k], [0, 2, 0], [k, 0, 10.0]])


def corner_border(k):
    """Largest epsilon at which a good corner is steady: 10(1 - 2e/3) + k e/3 >= 2e/3."""
    return min(1.0, 30 / (22 - k))


def middle_border(k):
    """Largest epsilon at which the middle is steady: 2(1 - 2e/3) >= (10 + k) e/3."""
    return min(1.0, 6 / (14 + k)) if k > -14 else 1.0


if __name__ == "__main__":
    print("   k   corner steady up to   middle steady up to   epsilon   exact steady worths   runs of 2,000 ending in a corner")
    for k in (0, -10, -30, -100):
        for epsilon in (0.1, 0.4, 0.8):
            worths = sorted({table(k)[p] for p in steady_pairs(epsilon, table(k))}, reverse=True)
            good = int((table(k)[learn("independent", epsilon, table=table(k))] == 10).sum())
            print(f"{k:4d} {corner_border(k):21.3f} {middle_border(k):21.3f} {epsilon:9.1f}   {', '.join(f'{w:g}' for w in worths):<21} {good:6,d}")
