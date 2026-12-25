"""How a small chance of a mistake grows with the length of the task.

On the path a step costs 0, off the path it costs 1. The copy leaves the path by mistake.
Off the path it finds back with chance `heal` in each step.
"""
import numpy as np


def cost(mistakes, heal):
    """Expected total cost. mistakes[t] is the chance of a mistake in step t, if still on the path."""
    off = total = 0.0
    for eps in mistakes:
        off = off * (1 - heal) + (1 - off) * eps
        total += off
    return total


def even(eps_c, T):
    return np.full(T, eps_c)


def all_first(eps_c, T):
    """The same average chance per step, all of it spent in the first step."""
    mistakes = np.zeros(T)
    mistakes[0] = min(1.0, eps_c * T)
    return mistakes


if __name__ == "__main__":
    eps_c, lengths = 0.01, (10, 20, 50, 100, 200)
    print("eps_c = 0.01, T =                      " + "".join(f"{T:9d}" for T in lengths))
    rows = [("bound: T^2 eps_c, never above T", lambda T: min(T, T * T * eps_c)),
            ("all in the first step, no way back", lambda T: cost(all_first(eps_c, T), 0)),
            ("spread evenly, no way back", lambda T: cost(even(eps_c, T), 0)),
            ("spread evenly, heal 0.5", lambda T: cost(even(eps_c, T), 0.5))]
    for name, f in rows:
        print(f"{name:39}" + "".join(f"{f(T):9.2f}" for T in lengths))
