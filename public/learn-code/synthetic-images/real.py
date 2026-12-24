"""The real digits, and which of them each step may see.

Rows of optdigits.tra (30 writers): 50 to look at while building the drawing program, 200 for choosing settings, and 25 draws
of 50 "few real" digits out of the rest. optdigits.tes (13 other writers) is the test."""
from pathlib import Path

import numpy as np


def load(part):
    for folder in (Path("."), Path("../image-classification")):
        if (folder / f"optdigits.{part}").exists():
            table = np.loadtxt(folder / f"optdigits.{part}", delimiter=",").astype(int)
            return table[:, :64], table[:, 64]
    raise SystemExit(f"optdigits.{part} not found: put it beside this program")


def equal_share(rng, rows, labels, each):
    """`each` rows of every digit, in random order inside a digit."""
    return np.concatenate([rng.permutation(rows[labels[rows] == d])[:each] for d in range(10)])


def split(labels):
    rng = np.random.default_rng(2026)
    everything = np.arange(len(labels))
    look = equal_share(rng, everything, labels, 5)
    rest = np.setdiff1d(everything, look)
    develop = equal_share(rng, rest, labels, 20)
    rest = np.setdiff1d(rest, develop)
    few = [equal_share(np.random.default_rng(100 + draw), rest, labels, 5) for draw in range(25)]
    return look, develop, few, rest


if __name__ == "__main__":
    x, y = load("tra")
    look, develop, few, rest = split(y)
    print(f"look at: {len(look)}   choose on: {len(develop)}   left: {len(rest)}   each draw: {len(few[0])}")
    print("overlap between the three parts:", len(set(look) & set(develop)) + len(set(np.concatenate(few)) & (set(look) | set(develop))))
