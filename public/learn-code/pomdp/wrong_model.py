"""The world stays the same; the filter believes a wrong number about it."""
import numpy as np

from belief import move, weigh
from bridges import COST, LOOKS, P, PRIZE, START, Z


def play(road=0, lamp=0.75, swap=0.05):
    """Exact return in the true world of the policy that is best for the believed one.

    lamp: believed chance that a visible flash is right (truly 0.75). swap: believed swap chance (0.05).
    """
    shown = 1 - Z[0, 2]
    Zb = np.array([[shown * lamp, shown * (1 - lamp), Z[0, 2]], [shown * (1 - lamp), shown * lamp, Z[0, 2]]])
    Pb = np.array([[1 - swap, swap], [swap, 1 - swap]])
    far_b, far = np.linalg.matrix_power(Pb, road), np.linalg.matrix_power(P, road)
    memo = {}

    def plan(b, looks_left):
        """Value and act under the believed model."""
        key = (round(b[0], 11), looks_left)
        if key not in memo:
            there = b @ far_b
            best = (PRIZE * abs(there[0] - there[1]) - COST * road, "north" if there[0] >= there[1] else "south")
            if looks_left:
                wait = -COST
                for o in range(3):
                    new, chance = weigh(move(b, Pb), o, Zb)
                    wait += chance * plan(new, looks_left - 1)[0]
                if wait > best[0] + 1e-12:
                    best = (wait, "wait")
            memo[key] = best
        return memo[key]

    def run(b, joint, looks_left):
        act = plan(b, looks_left)[1]
        if act == "wait":
            return -COST * joint.sum() + sum(
                run(weigh(move(b, Pb), o, Zb)[0], move(joint) * Z[:, o], looks_left - 1) for o in range(3))
        there = joint @ far
        return PRIZE * (there[0] - there[1]) * (1 if act == "north" else -1) - COST * road * joint.sum()

    return sum(run(weigh(START, o, Zb)[0], START * Z[:, o], LOOKS - 1) for o in range(3))


if __name__ == "__main__":
    lamps = [0.55, 0.60, 0.65, 0.70, 0.75, 0.80, 0.85, 0.90, 0.95, 0.99]
    print("believes a visible flash is right with chance")
    print("          " + "".join(f"{x:7.2f}" for x in lamps))
    for road in (0, 3):
        print(f"road = {road}  " + "".join(f"{play(road, lamp=x):7.2f}" for x in lamps))
    swaps = [0.001, 0.02, 0.05, 0.10, 0.20, 0.30]
    print("believes the bridges swap with chance")
    print("          " + "".join(f"{x:7.3f}" for x in swaps))
    for road in (0, 3):
        print(f"road = {road}  " + "".join(f"{play(road, swap=x):7.2f}" for x in swaps))
