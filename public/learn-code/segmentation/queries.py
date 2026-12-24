"""Masks from queries on a strip of eight pixels: pair them with the truth, then read them in two ways."""
import numpy as np
from scipy.optimize import linear_sum_assignment

# three queries: probabilities of plate, table and "no object", and one mask each
C = np.array([[0.90, 0.02, 0.08], [0.80, 0.05, 0.15], [0.05, 0.90, 0.05]])
M = np.array([[0.9, 0.9, 0.8, 0.4, 0.1, 0.1, 0.0, 0.0],
              [0.1, 0.1, 0.3, 0.7, 0.9, 0.9, 0.2, 0.1],
              [0.1, 0.0, 0.0, 0.1, 0.1, 0.2, 0.8, 0.9]])
# the truth: plate one, plate two, table
T = np.array([[1, 1, 1, 0, 0, 0, 0, 0], [0, 0, 0, 1, 1, 1, 0, 0], [0, 0, 0, 0, 0, 0, 1, 1]])
KIND = np.array([0, 0, 1])


def costs(C, M, T, kind, w_class=2, w_pixel=5, w_dice=5):
    """Rows: queries. Columns: true segments. Two parts: class, and mask (cross-entropy and Dice, sum of p)."""
    p = np.clip(M, 0.01, 0.99)[:, None]                        # keeps the logarithm finite in this example
    pixel = -(T * np.log(p) + (1 - T) * np.log(1 - p)).mean(-1)
    dice = 1 - 2 * (M[:, None] * T).sum(-1) / (M.sum(-1)[:, None] + T.sum(-1))
    return -w_class * C[:, kind], w_pixel * pixel + w_dice * dice


if __name__ == "__main__":
    np.set_printoptions(precision=2, suppress=True, floatmode="fixed")
    by_class, by_mask = costs(C, M, T, KIND)
    print("cost from the class\n", by_class)
    print("cost from the mask\n", by_mask)
    print("best pairs (query, segment):", [tuple(int(v) for v in pair) for pair in zip(*linear_sum_assignment(by_class + by_mask))])

    everyone = C[:, :2].T @ M
    print("\nclass map: probability x mask, added over the queries\nplate", everyone[0], "\ntable", everyone[1])
    print("class of each pixel:", " ".join(("plate", "table")[c] for c in everyone.argmax(0)))
    kind = C.argmax(1)
    kept = np.flatnonzero(kind < 2)                            # drop queries that say "no object"
    owner = kept[(C[kept, kind[kept]][:, None] * M[kept]).argmax(0)]
    print("owner of each pixel: ", " ".join(f"query {q + 1}" for q in owner))
