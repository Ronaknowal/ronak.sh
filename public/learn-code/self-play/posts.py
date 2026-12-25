"""Two camps, five scouts, three posts. More scouts at a post takes it; more posts takes the day."""
import numpy as np
from scipy.optimize import linprog
from scipy.stats import beta


def plans(scouts=5):
    """Every way to send the scouts to boathouse, oak and ring. 5-0-0 comes first."""
    return [(a, b, scouts - a - b) for a in range(scouts, -1, -1) for b in range(scouts - a, -1, -1)]


def day(mine, theirs):
    """The day's result for the first camp: 1, 0 or -1."""
    posts = sum(np.sign(a - b) for a, b in zip(mine, theirs))
    return int(np.sign(posts))


def table(P):
    """win[i, j] is the result of plan i against plan j."""
    return np.array([[day(p, q) for q in P] for p in P], float)


def name(p):
    return "-".join(map(str, p))


def gap(win, mix):
    """What the best single plan earns against this mix. The value of the contest is 0."""
    return float((win @ mix).max())


def share(k, n):
    """k of n with the exact (Clopper-Pearson) 95% interval of the share."""
    lo = beta.ppf(.025, k, n - k + 1) if k else 0; hi = beta.ppf(.975, k + 1, n - k) if k < n else 1
    return f"{k} of {n} ({100 * lo:.1f} to {100 * hi:.1f}%)"


def balance(win, method="highs"):
    """A mix that no plan beats, found by a linear program. There can be several; this returns one."""
    n = len(win)
    r = linprog(np.r_[np.zeros(n), 1], A_ub=np.c_[win, -np.ones(n)], b_ub=np.zeros(n),
                A_eq=[[1] * n + [0]], b_eq=[1], bounds=[(0, 1)] * n + [(None, None)], method=method)
    mix = np.clip(r.x[:n], 0, None)
    return mix / mix.sum()


CIRCLE = [(3, 2, 0), (2, 1, 2), (1, 3, 1)]     # each beats the one after it

if __name__ == "__main__":
    P = plans()
    win = table(P)
    print(len(P), "plans. Won, drawn, lost against all of them:")
    for p, row in zip(P, win):
        print(f"  {name(p)}  {int((row > 0).sum()):2d} {int((row == 0).sum()):2d} {int((row < 0).sum()):2d}")
    print("The circle:\n", table(CIRCLE).astype(int))
    print("Unbeaten plans:", int(((win > 0).sum(0) == 0).sum()))
    print(f"Gap of the even draw: {gap(win, np.full(21, 1 / 21)):.3f}")
    mix = balance(win)
    print("One balanced mix:", {name(p): round(float(x), 3) for p, x in zip(P, mix) if x > 1e-9}, f"gap {abs(gap(win, mix)):.3f}")
    moves = [(i, j) for i in range(21) for j in range(21) if sum(abs(a - b) for a, b in zip(P[i], P[j])) == 2]
    print(f"Moving one scout: {len(moves)} moves, all of them draws: {all(win[i, j] == 0 for i, j in moves)}")
