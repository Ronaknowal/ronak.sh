"""What dividing by the batch's own spread does to the average update, exactly.

One state, two actions, each with chance 1/2. The steady one always pays 1. The other
pays 20 with a small chance and otherwise 0. Every possible batch is listed.
A positive number pushes toward the steady action.
"""
from itertools import product

import numpy as np


def averages(rare, batch):
    outcomes = [(1, 1.0, 0.5), (0, 20.0, 0.5 * rare), (0, 0.0, 0.5 * (1 - rare))]
    raw = centred = scaled = 0.0
    for draws in product(outcomes, repeat=batch):
        chance = np.prod([d[2] for d in draws])
        score = np.array([d[0] - 0.5 for d in draws])
        reward = np.array([d[1] for d in draws])
        gap = reward - reward.mean()
        raw += chance * (reward * score).mean()
        centred += chance * (gap * score).mean()
        scaled += chance * (gap / (reward.std() + 1e-8) * score).mean()
    return raw, centred, scaled


if __name__ == "__main__":
    print("chance of 20   batch   as it is   mean subtracted   also divided by the spread")
    for rare in (0.1, 0.2):
        for batch in (2, 4, 8):
            raw, centred, scaled = averages(rare, batch)
            print(f"{rare:12} {batch:7} {raw:10.3f} {centred:17.3f} {scaled:28.3f}")
