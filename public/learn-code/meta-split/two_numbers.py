"""A learned ruler with two numbers per drawing, by hand. Whose habits did it learn?

    python two_numbers.py

Ann and Bo draw the past signs. Bo's first number is always 4 larger than Ann's. The second number
only wobbles by 1. So around a sign's own mean the first number varies by 2, the second by 1.
"""
import numpy as np

PAST = np.array([[[-2, 1], [2, -1]], [[3, -1], [7, 1]], [[-6, 4], [-2, 2]]], float)     # [signs, (Ann, Bo), numbers]
A, B = np.array([0.0, 0.0]), np.array([3.0, 3.0])                                      # the examples on the card


def ruler(past):
    """Average squared deviation of a drawing from the mean of its own sign, for each number."""
    return ((past - past.mean(1, keepdims=True)) ** 2).mean((0, 1))


def answer(query, spread):
    to_a, to_b = ((query - A) ** 2 / spread).sum(), ((query - B) ** 2 / spread).sum()
    return to_a, to_b, "A" if to_a < to_b else "B"


if __name__ == "__main__":
    learned = ruler(PAST)
    print("average squared deviations in the past signs:", learned)
    for who, query in (("Bo draws sign A", [4, 0]), ("Di draws sign A", [0, 4])):
        for name, spread in (("plain", np.ones(2)), ("ruler", learned)):
            to_a, to_b, says = answer(np.array(query, float), spread)
            print(f"{who}, {name}: to A {to_a:g}, to B {to_b:g} -> {says}")
