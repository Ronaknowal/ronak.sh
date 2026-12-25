"""Every string of readings with its chance, and the exact return of a policy on all of them."""
import numpy as np

from bridges import COST, LOOKS, P, PRIZE, START, Z


def listing():
    """{readings: joint}: joint[s] is the chance of these readings and of s being open now."""
    level = {(o,): START * Z[:, o] for o in range(3)}
    table = dict(level)
    for _ in range(LOOKS - 1):
        level = {h + (o,): (joint @ P) * Z[:, o] for h, joint in level.items() for o in range(3)}
        table.update(level)
    return table


def crossing(joint, road):
    """Chance times reward for going north and for going south, the road included."""
    joint_there, chance = joint @ np.linalg.matrix_power(P, road), joint.sum()
    gain = PRIZE * (joint_there[0] - joint_there[1])
    return gain - road * COST * chance, -gain - road * COST * chance


def exact_return(decide, road=0):
    """decide(readings, looks_left) gives 'wait', 'north' or 'south'. No sampling."""
    total, level = 0.0, {(o,): START * Z[:, o] for o in range(3)}
    while level:
        following = {}
        for h, joint in level.items():
            act = decide(h, LOOKS - len(h))
            if act == "wait":
                if len(h) == LOOKS:
                    raise ValueError("no look is left")
                total -= COST * joint.sum()
                for o in range(3):
                    following[h + (o,)] = (joint @ P) * Z[:, o]
            else:
                total += crossing(joint, road)[0 if act == "north" else 1]
        level = following
    return total
