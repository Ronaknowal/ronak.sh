"""Practice 6: a lift with a dead display. Filter, exact plan, and every policy with a short window."""
from functools import lru_cache
from itertools import product

import numpy as np

FLOORS, TARGET, WORKS, STEPS = 5, 1, 0.8, 8
DOWN, UP, HAND_OVER = "down", "up", "hand over"
BOTTOM, MIDDLE, TOP = range(3)
START = np.array([0, 1, 1, 1, 0]) / 3
SEEN = np.zeros((FLOORS, 3))                           # what each floor looks like through the glass
SEEN[0, BOTTOM] = SEEN[1:4, MIDDLE] = SEEN[4, TOP] = 1


def moving(direction):
    M = np.zeros((FLOORS, FLOORS))
    for s in range(FLOORS):
        M[s, min(max(s + direction, 0), FLOORS - 1)] += WORKS
        M[s, s] += 1 - WORKS
    return M


MOVE = {DOWN: moving(-1), UP: moving(1)}


def hand_over(joint):
    return 10 * joint[TARGET] - 10 * (joint.sum() - joint[TARGET])


@lru_cache(None)
def best(joint, steps):
    """Best value times chance, and the act. joint[s]: chance of the past and of floor s."""
    b = np.array(joint)
    if steps == 0 or b.sum() < 1e-14:
        return 0.0, None
    options = [(hand_over(b), HAND_OVER)]
    for act, M in MOVE.items():
        options.append((sum(best(tuple(b @ M * SEEN[:, o]), steps - 1)[0] for o in range(3)), act))
    value, act = max(options)
    return value - b.sum(), act


def score(policy, k):
    """Exact return of a fixed policy {last k views: act}."""
    total, now = 0.0, {(MIDDLE,): START}
    for _ in range(STEPS):
        following = {}
        for view, joint in now.items():
            total -= joint.sum()
            if policy[view] == HAND_OVER:
                total += hand_over(joint)
                continue
            for o in range(3):
                new = joint @ MOVE[policy[view]] * SEEN[:, o]
                if new.sum() > 0:
                    key = (view + (o,))[-k:]
                    following[key] = following.get(key, 0) + new
        now = following
    return total


def best_window(k):
    """Try every fixed policy. At the two ends handing over is plainly wrong, so two acts are left there."""
    views = [(MIDDLE,)] if k > 1 else []
    views += [v for v in product(range(3), repeat=k) if {BOTTOM, TOP} - set(v)]    # never both ends at once
    acts = [(DOWN, UP) if v[-1] != MIDDLE else (DOWN, UP, HAND_OVER) for v in views]
    return max((score(dict(zip(views, choice)), k), choice, views) for choice in product(*acts))


if __name__ == "__main__":
    print(f"exact best {best(tuple(START), STEPS)[0]:.3f}")
    for k in (1, 2):
        value, choice, views = best_window(k)
        print(f"window of {k}: {value:.3f}")
        for view, act in zip(views, choice):
            print("   ", " then ".join(["bottom", "middle", "top"][o] for o in view), "->", act)
    p = np.linspace(0, 1, 1001)
    chance = []
    for x in p:                                        # one view, but in the middle a coin decides
        total, j = 0.0, START
        for _ in range(STEPS):
            total += x * hand_over(j * SEEN[:, MIDDLE]) - j.sum()
            j = (1 - x) * (j * SEEN[:, MIDDLE]) @ MOVE[DOWN] + (j * SEEN[:, BOTTOM]) @ MOVE[UP] + (j * SEEN[:, TOP]) @ MOVE[DOWN]
        chance.append(total)
    print(f"window of 1 with a coin in the middle: {max(chance):.3f}, handing over with chance {p[int(np.argmax(chance))]:.2f}")
