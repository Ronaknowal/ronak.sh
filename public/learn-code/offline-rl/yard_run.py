"""The yard run: one state, three sails, and a critic that is a straight line.

Every day the same short run. Sail 0 earns 0, sail 1 earns 1, sail 2 tears: truly -5.
The notebook holds sails 0 and 1 only."""
import numpy as np

EARNS = np.array([0.0, 1.0, -5.0])


def line_critic(passes, gamma=0.9):
    """Q-learning on the notebook; the line through sails 0 and 1 also speaks for sail 2."""
    q = np.zeros(3)
    for _ in range(passes):
        zero, one = EARNS[:2] + gamma * q.max()
        q = np.array([zero, one, 2 * one - zero])
    return q


def table_critic(passes, start, gamma=0.9):
    """The same in a table: sail 2 has no line in the notebook, so nothing moves it."""
    q = np.array([0.0, 0.0, start])
    for _ in range(passes):
        q[:2] = EARNS[:2] + gamma * q.max()
    return q


def logged_only(passes, gamma=0.9):
    """The maximum may use only the sails in the notebook."""
    q = np.zeros(2)
    for _ in range(passes):
        q = EARNS[:2] + gamma * q.max()
    return q


if __name__ == "__main__":
    print("true value of the best policy (always sail 1):", round(1 / (1 - 0.9), 2))
    print("true value of sail 2 once, then sail 1:", round(-5 + 0.9 * 10, 2))
    print("true value of sail 2 every day:", round(-5 / (1 - 0.9), 2))
    for passes in (1, 2, 3, 5, 10, 20, 50, 200):
        print(f"line critic, {passes:3d} passes:", line_critic(passes).round(2))
    print("line critic, 200 passes, gamma 0:", line_critic(200, 0).round(2))
    print("only logged sails in the maximum:", logged_only(2000).round(2))
    for start in (0, 5, 12):
        print(f"table, sail 2 starts at {start:2d}:", table_critic(2000, start).round(2))
