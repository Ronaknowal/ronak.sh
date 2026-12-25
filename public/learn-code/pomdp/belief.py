"""Carry a belief: move it, then weigh it by the new reading."""
from itertools import product

import numpy as np

from bridges import FLASH_N, FLASH_S, FOG, P, START, Z


def move(b, P=P):
    """The world takes one step that we do not see."""
    return b @ P


def weigh(b, o, Z=Z):
    """A reading o arrives. Returns the new belief and the chance of that reading."""
    joint = b * Z[:, o]
    chance = joint.sum()
    if chance <= 0:
        raise ValueError(f"reading {o} is impossible under this model")
    return joint / chance, chance


def update(b, o):
    return weigh(move(b), o)[0]


def after(readings):
    """The belief after a string of readings at the lamp, such as 'SSN' (F is fog)."""
    codes = [{"N": FLASH_N, "S": FLASH_S, "F": FOG}[letter] for letter in readings]
    b = weigh(START, codes[0])[0]                      # the first reading: nothing has moved yet
    for o in codes[1:]:
        b = update(b, o)
    return b


def by_listing(readings):
    """The same number the long way: add up every path of the hidden bridge."""
    codes, total = ["NSF".index(letter) for letter in readings], np.zeros(2)
    for path in product((0, 1), repeat=len(codes)):
        chance = START[path[0]] * Z[path[0], codes[0]]
        for t in range(1, len(codes)):
            chance *= P[path[t - 1], path[t]] * Z[path[t], codes[t]]
        total[path[-1]] += chance
    return total / total.sum()


if __name__ == "__main__":
    b = after("N")
    print("after one flash north      ", b)
    b = move(b)
    print("one step later             ", b)
    b, chance = weigh(b, FLASH_N)
    print("after a second flash north ", b.round(4), " chance of that flash", round(chance, 4))
    print()
    for readings in ["FFN", "SSN", "NN", "NNN", "NFN", "NFFFFF", "SSSN"]:
        print(f"{readings:7s} chance that north is open {after(readings)[0]:.4f}   by listing paths {by_listing(readings)[0]:.4f}")
