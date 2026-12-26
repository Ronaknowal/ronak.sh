"""The simple rival: measure past cats, write the results in a list, plan exactly with it.

Every past cat gets ten meals from each bowl. The measured shares become the list of
possible cats. The plan made with this list is scored on the true family of fish cats.
The whole thing is repeated 500 times with other past cats.
"""
import sys

import numpy as np

from cats import FISH_CATS, fish, from_list, plan, ucb, value

MEALS_EACH = 10


def measured_plan(rng, n):
    lovers = rng.random(n) < FISH_CATS[1][0]
    true = np.where(lovers[:, None], FISH_CATS[0][0], FISH_CATS[0][1])
    eaten = rng.binomial(MEALS_EACH, true)
    shares, times = np.unique((eaten + 0.5) / (MEALS_EACH + 1), axis=0, return_counts=True)
    return plan(from_list(shares, times / n))


if __name__ == "__main__":
    repeats = int(sys.argv[1]) if len(sys.argv) > 1 else 500
    line = value(fish, ucb(0.15))
    print("Meals eaten out of 20 on fish cats, planned from measured cats")
    print("past cats  meals used    mean  spread   lowest 5% below   worst   under UCB (13.277)")
    for n in (10, 30, 100):
        rng = np.random.default_rng(1000 + n)
        scores = np.array([value(fish, measured_plan(rng, n)) for _ in range(repeats)])
        print(f"{n:>9}{2 * n * MEALS_EACH:>12}{scores.mean():>8.3f}{scores.std():>8.3f}{np.quantile(scores, 0.05):>18.3f}"
              f"{scores.min():>8.3f}{(scores < line).sum():>9} of {repeats}", flush=True)
