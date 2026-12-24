"""Small numbers of sections 2 and 8: a transducer grid, letters chosen alone, sounds stretched to frames."""
from itertools import combinations_with_replacement, groupby, product
from math import log

import numpy as np

SOUNDS = ["t", "oo"]                                     # what was said
# chances in every state: column 1 to 3, and what is already written
#        go on  write t  write oo
STATE = {
    0: [(.3, .6, .1), (.4, .5, .1), (.6, .3, .1)],       # nothing yet
    1: [(.8, .1, .1), (.5, .1, .4), (.2, .1, .7)],       # t
    2: [(.9, .05, .05), (.9, .05, .05), (.9, .05, .05)],  # t oo
}


def transducer(state, wanted, columns):
    """alpha[j, u]: chance of being in column j with u sounds written. `wanted`: 1 = t, 2 = oo."""
    alpha = np.zeros((columns, len(wanted) + 1))
    alpha[0, 0] = 1
    for j in range(columns):
        for u in range(len(wanted) + 1):
            if j:
                alpha[j, u] += alpha[j - 1, u] * state[u][j - 1][0]              # go on
            if u:
                alpha[j, u] += alpha[j, u - 1] * state[u - 1][j][wanted[u - 1]]  # write
    return alpha, alpha[-1, -1] * state[len(wanted)][-1][0]


if __name__ == "__main__":
    assert all(abs(sum(p) - 1) < 1e-12 for row in STATE.values() for p in row)
    alpha, total = transducer(STATE, [1, 2], 3)
    print("alpha: rows are columns 1 to 3, entries are 0, 1, 2 sounds written")
    print(alpha.round(4))
    print(f"last step: {alpha[-1, -1]:.4f} x 0.9 = {total:.5f},  loss -log = {-log(total):.3f}")
    print("the placings (column of t, column of oo):")
    together = 0
    for a, b in combinations_with_replacement(range(3), 2):
        p = 1
        for j in range(3):
            if a == j:
                p *= STATE[0][j][1]
            if b == j:
                p *= STATE[1][j][2]
            p *= STATE[(a <= j) + (b <= j)][j][0]
        together += p
        print(f"  {a + 1}, {b + 1}   {p:.5f}")
    print(f"  sum    {together:.5f}")

    print("\nlast two letters chosen alone, i or r and then r or e, each 0.5:")
    words = {}
    for x, y in product("ir", "re"):
        word = "".join(k for k, _ in groupby("the" + x + y))      # equal neighbours join
        words[word] = words.get(word, 0) + .25
    print("  " + "   ".join(f"{w} {p}" for w, p in sorted(words.items())))

    frames = {"s": 17, "ee": 25, "t": 13, "oo": 27}               # frames of 10 ms
    long = [name for name, n in frames.items() for _ in range(n)]
    print(f"\nsee two: {len(frames)} sounds, {len(long)} frames, frames 40 to 44 are", long[40:45])
    rise, fall = np.array([100, 120, 150]), np.array([150, 120, 100])
    print("rising", rise, " falling", fall, " mean", (rise + fall) / 2, "Hz")
