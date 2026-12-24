"""Two outputs, two voices: which output is which?"""
from itertools import permutations

import numpy as np


def pair_losses(outputs, voices):
    """Entry [i, j]: squared difference between output i and voice j, summed over all numbers."""
    outputs, voices = np.asarray(outputs, float), np.asarray(voices, float)
    if outputs.ndim < 2 or outputs.shape != voices.shape or len(outputs) == 0:
        raise ValueError("need as many outputs as voices, all of one shape")
    return ((outputs[:, None] - voices[None])**2).reshape(len(outputs), len(voices), -1).sum(2).tolist()


def best_order(losses):
    """Try every order. Entry i of the result is the voice given to output i."""
    n = len(losses)
    return min(permutations(range(n)), key=lambda order: sum(losses[i][order[i]] for i in range(n)))


def total(losses):
    return sum(losses[i][j] for i, j in enumerate(best_order(losses)))


if __name__ == "__main__":
    A, B = [4, 0], [0, 4]
    outputs = [[1, 3], [3, 1]]
    losses = pair_losses(outputs, [A, B])
    print("pair losses, one row per output:", losses)
    print("as written:", losses[0][0] + losses[1][1], "  swapped:", losses[0][1] + losses[1][0], "  best order:", best_order(losses))

    print("\nthe same mixture twice, the names exchanged the second time")
    for name, y in (("half the mixture twice", [[2, 2], [2, 2]]), ("the two voices", [A, B])):
        fixed = [sum(pair_losses(y, v)[i][i] for i in (0, 1)) for v in ([A, B], [B, A])]
        free = [total(pair_losses(y, v)) for v in ([A, B], [B, A])]
        print(f"  {name:23s} fixed order {fixed}   best order {free}")

    print("\nfour moments, one number per voice and moment")
    voices = np.array([[4, 4, 3, 4], [1, 0, 1, 1.0]])
    outputs = np.array([[4, 0, 3, 1], [1, 4, 1, 4.0]])        # the voices change places at moments 2 and 4
    each = [pair_losses(outputs[:, [t]], voices[:, [t]]) for t in range(4)]
    print("  best order at each moment:", *[best_order(c) for c in each], "  loss", sum(total(c) for c in each))
    c = pair_losses(outputs, voices)
    print("  one order for the clip:   ", best_order(c), "  loss", total(c))

    print("\nvoices, pair losses, orders:", *[(n, n * n, len(list(permutations(range(n))))) for n in (2, 3, 4)])
