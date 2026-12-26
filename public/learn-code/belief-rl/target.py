"""What does a foretelling score teach before the first walk? The lowest point of the score, without a network.

A score asks "tea behind door d?" and is lowest, for each door on its own, at the share of askings with tea.
Four chances that must add up to 1 meet these wishes as well as they can.

    python target.py
"""
import numpy as np

SHARE = np.array([.4, .3, .2, .1])


def lowest(asked, tea):
    """asked: how often each door is asked about; tea: the share of these askings with tea."""
    score = np.log(SHARE)
    for _ in range(40000):
        p = np.exp(score - score.max())
        p /= p.sum()
        slope = asked * ((1 - tea) / (1 - p) - tea / p)
        score = score - .2 * p * (slope - (slope * p).sum())
    return p


if __name__ == "__main__":
    # The week is played by the list: door 1, and the next door only if all before it were empty.
    asked = np.array([1, .6, .3, .1])
    rows = {"every door, answer looked up later": (np.ones(4), SHARE), "every door the list tried that week": (asked, SHARE / asked)}
    print("asked before the first walk            tea when asked            the score teaches")
    for name, (a, t) in rows.items():
        print(f"{name:36s}" + " ".join(f"{v:5.3f}" for v in t) + "   " + " ".join(f"{v:5.3f}" for v in lowest(a, t)))
