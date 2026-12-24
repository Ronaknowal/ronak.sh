"""One recipe for damage, traced on a short row, and two pictures that it turns into the same pixel."""
import numpy as np

from digit_world import pictures, shrink, spread


def blur(row):
    """Each value becomes a quarter of its left neighbour, half of itself, a quarter of its right one."""
    padded = np.pad(row, 1, mode="edge")
    return (padded[:-2] + 2 * padded[1:-1] + padded[2:]) / 4


if __name__ == "__main__":
    np.set_printoptions(precision=2, suppress=True, linewidth=110)
    sharp = np.array([40, 40, 40, 40, 200, 200, 200, 200.0])
    soft = blur(sharp)
    small = soft.reshape(-1, 2).mean(axis=1)
    noise = np.array([3, -5, 2, -4])
    print("sharp     ", sharp)
    print("blurred   ", soft)
    print("shrunk    ", small)
    print("with noise", small + noise)

    A = np.array([[40, 160], [40, 160.0]])
    B = A[:, ::-1]
    print("\ntwo pictures of 2 x 2:", A.tolist(), "and", B.tolist())
    print("their averages:", A.mean(), B.mean(), "  the difference between them:", (B - A).tolist())
    grey = np.full((2, 2), 100.0)
    cost = lambda answer, true: np.mean((answer - true) ** 2)
    for name, answer in (("grey", grey), ("A", A), ("B", B)):
        a, b = cost(answer, A), cost(answer, B)
        print(f"answer {name:5s} mean squared error {a:6.0f} if A is true, {b:6.0f} if B is true, {(a + b) / 2:5.0f} on average")
    best = 0.7 * A + 0.3 * B
    print("if A has chance 0.7, the best answer is", best[0], "with an average error of", round(0.7 * cost(best, A) + 0.3 * cost(best, B)),
          " always answering A costs", round(0.3 * cost(A, B)))

    digits, _ = pictures()
    five = digits[5 * 9 + 4]
    j = shrink(five, 4)
    plain = spread(j, 4)
    rest = five - plain
    print("\na 16 x 12 picture of a 5 (0 black, 1 white), shrunk by 4:")
    print(j)
    print("spread out again and shrunk once more, largest change:", np.abs(shrink(plain, 4) - j).max())
    print("what is left of the 5 after taking that away averages, block by block, to at most", np.abs(shrink(rest, 4)).max())
    print("numbers in the picture:", five.size, "  numbers in the small one:", j.size, "  left open:", five.size - j.size)
