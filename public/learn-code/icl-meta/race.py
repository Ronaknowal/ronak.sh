"""A race between a habit and many memories, with three numbers (needs scipy).
w: how strongly the barman says what stands on the list. m: how well one regular's usual is known.
b: how sharply he finds the right line on the list; the share of his look that lands there is a = e^b / (e^b + 5).
Second rounds are answered with a*w + m, first visits with m. Every step lowers the loss a little."""
import numpy as np
from scipy.integrate import solve_ivp

STEP = 0.1


def slopes(_, z, p, C):
    w, m, b = z
    a = np.exp(b) / (np.exp(b) + 5)
    again, first = 1 / (1 + np.exp(a * w + m)), 1 / (1 + np.exp(m))        # what is still wrong
    return [STEP * p * again * a, STEP / C * (p * again + (1 - p) * first), STEP * p * again * w * a * (1 - a)]


def race(p, C, sharp, visits=1e7):
    at = np.concatenate([[0], np.geomspace(1, visits, 400)])
    w, m, b = solve_ivp(slopes, (0, visits), [0, 0, sharp], args=(p, C), t_eval=at, method="LSODA", rtol=1e-8, atol=1e-10).y
    return at, np.exp(b) / (np.exp(b) + 5) * w, m


if __name__ == "__main__":
    print("largest lead of the list over memory, in the first ten million visits, p = 0.5")
    for name, sharp in (("the look is sharp from the start", 20), ("the look must sharpen first", -6)):
        print(name)
        for C in (64, 256, 1024, 4096, 16384):
            at, use, m = race(0.5, C, sharp)
            print(f"  {C:6} regulars   {max(0, (use - m).max()):.2f}")
