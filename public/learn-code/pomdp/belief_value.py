"""The best value of a belief, with k looks left: exact, as straight lines."""
import numpy as np

from belief import move, update, weigh
from bridges import COST, LOOKS, P, PRIZE, START, Z


def leaving(road=0):
    """Two plans without another look, each as (value if north is open, value if south is open)."""
    now = np.array([[PRIZE, -PRIZE], [-PRIZE, PRIZE]])
    return now @ np.linalg.matrix_power(P, road).T - COST * road


def upper_edge(lines, tol=1e-9):
    """Keep only the lines that are highest somewhere on 0 <= b(north) <= 1."""
    slope, at0 = lines[:, 0] - lines[:, 1], lines[:, 1]
    b, kept = 0.0, []
    i = max(range(len(lines)), key=lambda j: (round(at0[j], 9), slope[j]))
    while True:
        kept.append(i)
        steeper = np.flatnonzero(slope > slope[i] + tol)
        if len(steeper) == 0:
            break
        cross = (at0[i] - at0[steeper]) / (slope[steeper] - slope[i])
        b = max(b, cross.min())
        if b >= 1 - tol:
            break
        tied = steeper[cross <= cross.min() + tol]
        i = tied[np.argmax(slope[tied])]
    return lines[kept]


def one_more_look(lines):
    """Every plan 'wait, then follow one of these lines, chosen by the reading'."""
    plans = np.zeros((1, 2))
    for o in range(Z.shape[1]):
        part = lines * Z[:, o] @ P.T                   # value now of following a line after reading o
        plans = upper_edge((plans[:, None] + part[None]).reshape(-1, 2))
    return plans - COST


def edges(k, road=0):
    """A list: the lines of v_0, v_1, ..., v_k."""
    leave = leaving(road)
    out = [upper_edge(leave)]
    for _ in range(k):
        out.append(upper_edge(np.vstack([leave, one_more_look(out[-1])])))
    return out


def value(lines, b):
    return float((lines @ b).max())


def best_return(road=0):
    """Expected return of the best policy from the start, and the mean number of readings it uses."""
    lines, leave = edges(LOOKS - 1, road), leaving(road)
    total = used = 0.0
    beliefs = {}
    for o in range(3):
        b, chance = weigh(START, o)
        total += chance * value(lines[LOOKS - 1], b)
        beliefs[tuple(b)] = chance
    for k in range(LOOKS - 1, -1, -1):                 # k looks left
        used += sum(beliefs.values())
        following = {}
        for b, chance in beliefs.items():
            b = np.array(b)
            if value(lines[k], b) > value(leave, b) + 1e-12:
                for o in range(3):
                    new, c = weigh(move(b), o)
                    following[tuple(new)] = following.get(tuple(new), 0) + chance * c
        beliefs = following
    return total, used


if __name__ == "__main__":
    leave, table = leaving(), edges(5)
    print(" k  lines  v(0.50)  v(0.75)   wait while b(north) is between")
    grid = np.linspace(0, 1, 100001)
    B = np.stack([grid, 1 - grid], 1)
    for k, lines in enumerate(table):
        waits = grid[(B @ lines.T).max(1) > (B @ leave.T).max(1) + 1e-9]
        where = f"{waits[0]:.3f} and {waits[-1]:.3f}" if len(waits) else "never"
        print(f"{k:2d}  {len(lines):4d}  {value(lines, START):7.2f}  {value(lines, np.array([.75, .25])):7.2f}   {where}")
    print()
    for road in (0, 3):
        total, used = best_return(road)
        told = leaving(road)[0, 0]
        print(f"road = {road}: best policy {total:.4f} with {used:.2f} readings on average;"
              f" told the open bridge at the lamp {told:.2f}; no lamp {value(leaving(road), START):.2f}")
