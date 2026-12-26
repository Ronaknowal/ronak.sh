"""The small calculations of the lesson, step by step."""
import numpy as np

desk = np.array([[3, 1], [1, -3], [-1, 3], [-3, -1.]])
store = np.array([[1, 1], [3, -3], [-1, 3], [-3, -1.]])


def table(a, b):
    a, b = [(z - z.mean(0)) / z.std(0) for z in (a, b)]
    return a.T @ b / len(a)


def parts(C):
    diagonal = ((1 - np.diag(C)) ** 2).sum()
    return diagonal, (C ** 2).sum() - (np.diag(C) ** 2).sum()


def count_directions(singular_values):
    p = np.array(singular_values, float) / np.sum(singular_values)
    p = p[p > 0]
    return np.exp(-(p * np.log(p)).sum())


if __name__ == "__main__":
    np.set_printoptions(precision=3, suppress=True)
    C = table(desk, store)
    d, o = parts(C)
    print("cross-correlation, row = desk, column = store\n", C + 0.)
    print(f"diagonal part {d:.3f}, off-diagonal part {o:.3f}, loss with weight .1: {d + .1 * o:.3f}")
    copy = table(desk[:, [0, 0]], store[:, [0, 0]])
    d, o = parts(copy)
    print(f"output 2 copies output 1: every entry {copy[0, 0]:.1f}, loss {d + .1 * o:.3f}")
    print(f"directions for singular values 3 and 1: {count_directions([3, 1]):.2f}; for 2 and 2: {count_directions([2, 2]):.2f}")
    s = np.linspace(0, 1.2, 12001)
    for r in (.9, .6, 0):
        on_std = 2 * s ** 2 * (1 - r) + np.maximum(0, 1 - s)
        on_variance = 2 * s ** 2 * (1 - r) + np.maximum(0, 1 - s ** 2)
        print(f"agreement {r}: best spread {s[on_std.argmin()]:.3f} with the hinge on the standard deviation, "
              f"{s[on_variance.argmin()]:.3f} with the hinge on the variance")
    print(f"two outputs: copying colour and adding shape cost the same at weight {.03 / 1.62:.4f}")
    for A in ([[1, 1], [1, -1], [-1, 1], [-1, -1]], [[1, 1], [1, 1], [-1, -1], [-1, -1]]):
        A = np.array(A)
        print("columns", (A.T @ A).tolist(), "squares add to", ((A.T @ A) ** 2).sum(), "| rows", ((A @ A.T) ** 2).sum())
    print(f"width 512, batch 128: least redundancy per output {512 / 127 - 1:.2f}, unrelated outputs {511 / 127:.2f}")
