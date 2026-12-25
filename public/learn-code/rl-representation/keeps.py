"""The matching task: the head by hand, and the least loss of an encoder that keeps one property."""
from math import comb, log

import numpy as np


def matching_loss(anchors, positives, match_matrix):
    """Row i of anchors belongs to row i of positives. Returns the scores and the loss of each row."""
    scores = anchors @ match_matrix @ positives.T
    highest = scores.max(1, keepdims=True)
    return scores, highest[:, 0] + np.log(np.exp(scores - highest).sum(1)) - np.diag(scores)


def least_loss(kinds, batch=32):
    """The encoder knows a property with `kinds` equally likely values and nothing else.

    Pictures that share the value cannot be told apart: the loss is ln(1 + how many others share it).
    """
    p = 1 / kinds
    return sum(comb(batch - 1, n) * p ** n * (1 - p) ** (batch - 1 - n) * log(1 + n) for n in range(batch))


if __name__ == "__main__":
    anchors = np.array([[1.0, 0.0], [0.0, 1.0], [1.0, 1.0]])
    positives = np.array([[0.9, 0.1], [0.2, 0.8], [1.0, 0.9]])
    scores, loss = matching_loss(anchors, positives, 2 * np.eye(2))
    print("scores, one row for each anchor\n", scores.round(2))
    print("loss of each row", loss.round(3), " mean", loss.mean().round(3), " guessing: ln 3 =", round(log(3), 3))
    print("\nproperty kept                 kinds   least loss, batch 32   batch 128")
    for name, kinds in (("nothing", 1), ("the berry's square", 25), ("cloud, 64 patterns", 64),
                        ("duck and berry", 600)):
        print(f"{name:28s}{kinds:7d}{least_loss(kinds):18.2f}{least_loss(kinds, 128):15.2f}")
