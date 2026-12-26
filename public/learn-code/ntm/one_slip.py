"""One write, one read and the slope behind them, by hand-sized numbers. Needs only NumPy.

Columns: taxi, breakfast, wake-up. Rows: holes 0 to 3.
"""
import numpy as np


def soft_write(memory, shares, erase, add):
    left = memory * (1 - shares[:, None] * erase)      # rub out
    return left, left + shares[:, None] * add          # then add


def read(memory, shares):
    return shares @ memory


def softmax(score):
    e = np.exp(score - score.max())
    return e / e.sum()


RACK = np.array([[1, 0, 0], [0, 1, 1], [1, 1, 0], [0, 0, 0]], float)
SHARES = np.array([0, 0.1, 0.9, 0])
NEW_SLIP = np.array([0, 0, 1.0])

if __name__ == "__main__":
    np.set_printoptions(precision=3, suppress=True)
    print("the old slip, read before writing:", read(RACK, np.array([0, 0, 1.0, 0])))
    left, after = soft_write(RACK, SHARES, np.ones(3), NEW_SLIP)
    print("after rubbing out, holes 1 and 2:", left[1], left[2])
    print("after adding,      holes 1 and 2:", after[1], after[2])
    print("read with the same shares:", read(after, SHARES), "cut at one half:", (read(after, SHARES) > 0.5).astype(int))
    blurred = RACK + SHARES[:, None] * NEW_SLIP
    print("without rubbing out:", read(blurred, SHARES), "cut at one half:", (read(blurred, SHARES) > 0.5).astype(int))

    score, wanted = np.array([0, 1, 1.2, 0]), np.array([0, 1, 1.0])
    shares = softmax(score)
    seen = read(RACK, shares)
    slope = (np.diag(shares) - np.outer(shares, shares)) @ RACK @ (2 * (seen - wanted))
    print("\nsoft choice: shares", shares, "read", seen, "loss %.3f" % ((seen - wanted) ** 2).sum())
    print("slope of the loss in the four scores:", slope)
    better = softmax(score - slope)
    print("after one step of size 1: shares", better, "loss %.3f" % ((read(RACK, better) - wanted) ** 2).sum())
    hard = lambda s: ((RACK[s.argmax()] - wanted) ** 2).sum()
    print("hard choice: loss", hard(score), "slope", np.array([hard(score + 0.01 * np.eye(4)[i]) - hard(score) for i in range(4)]) / 0.01)
