"""The small tables of the lesson: a moving partner, equilibria, a contest, an early exit.
Exact answers, no learning except the last lines of the contest."""
import itertools
import numpy as np

GAMMA = 0.9
ACTS = ["backdrop", "wagon", "stool"]
# The climbing game of Claus and Boutilier (1998), acts renamed. Rows: Mira, columns: Joss.
DARK_CHANGE = np.array([[11, -30, 0], [-30, 7, 6], [0, 0, 5.0]])
# The side door. Rows: the child goes to the door or the window. Columns: the usher guards one. The child's pay.
SIDE_DOOR = np.array([[0, 1.0], [0.6, 0]])

# The tangled rope. Rows: Mira works on the rope or tidies. Columns: Joss, the same.
ROPE_REWARD = {"free": np.array([[10, 0], [0, 2.0]]), "tangled": np.array([[0, 1], [1, 2.0]])}
ROPE_STAYS_FREE = {"free": np.array([[1, 0], [0, 1.0]]), "tangled": np.array([[1, 0.5], [0.5, 0]])}


def mira_mdp(p_lift, sweeps=2000, gamma=GAMMA):
    """Fix Joss: he works the free rope with chance p_lift, and always untangles. What is left is an MDP for Mira."""
    joss = {"free": np.array([p_lift, 1 - p_lift]), "tangled": np.array([1.0, 0.0])}
    reward = {s: ROPE_REWARD[s] @ joss[s] for s in joss}          # average over Joss's acts
    free = {s: ROPE_STAYS_FREE[s] @ joss[s] for s in joss}
    v = {"free": 0.0, "tangled": 0.0}
    for _ in range(sweeps):
        q = {s: reward[s] + gamma * (free[s] * v["free"] + (1 - free[s]) * v["tangled"]) for s in joss}
        v = {s: q[s].max() for s in joss}
    return reward, free, q


def one_controller(sweeps=2000):
    """Best value if one mind chose both acts."""
    v = {"free": 0.0, "tangled": 0.0}
    for _ in range(sweeps):
        v = {s: (ROPE_REWARD[s] + GAMMA * (ROPE_STAYS_FREE[s] * v["free"] + (1 - ROPE_STAYS_FREE[s]) * v["tangled"])).max() for s in v}
    return v


def equilibria(table_1, table_2):
    """Pairs of fixed acts in which nobody gains by changing alone."""
    return [(i, j) for i, j in np.ndindex(table_1.shape)
            if table_1[i, j] >= table_1[:, j].max() and table_2[i, j] >= table_2[i].max()]


def follow(i, j, mira_first, table=DARK_CHANGE):
    """Take turns: each switches to the best answer to the other's act, until nothing changes."""
    path, turn = [(i, j)], mira_first
    while len(path) < 3 or len(set(path[-3:])) > 1:
        if turn:
            i = int(table[:, j].argmax())
        else:
            j = int(table[i].argmax())
        path.append((i, j))
        turn = not turn
    return path[-1]


def val(m):
    """Value of a two-by-two contest, chance of the first row, chance of the first column."""
    low, high = m.min(1).max(), m.max(0).min()
    if low >= high:                                             # a steady pair of fixed acts exists
        return low, float(m.min(1).argmax() == 0), float(m.max(0).argmin() == 0)
    (a, b), (c, d) = m
    size = a + d - b - c
    return (a * d - b * c) / size, (d - c) / size, (d - b) / size


def tries(count):
    """Met at the guarded place: sent back with one try fewer. One small contest per number of tries left."""
    v, rows = 0.0, []
    for h in range(1, count + 1):
        v, door, guard = val(np.array([[v, 1.0], [0.6, v]]))
        rows.append((h, v, door, guard))
    return rows


def two_learners(steps, step_size=0.1):
    """Both adjust logits along the exact slope of their own average pay."""
    softmax = lambda z: np.exp(z - z.max()) / np.exp(z - z.max()).sum()
    child, usher, path = np.zeros(2), np.zeros(2), []
    for _ in range(steps + 1):
        p, q = softmax(child), softmax(usher)
        path.append((p[0], q[0]))
        pay_child, pay_usher = SIDE_DOOR @ q, -(p @ SIDE_DOOR)
        child = child + step_size * p * (pay_child - p @ pay_child)
        usher = usher + step_size * q * (pay_usher - q @ pay_usher)
    return np.array(path)


if __name__ == "__main__":
    print("THE ROPE: what Mira faces when it is free")
    print("Joss lifts   reward of lifting   stays free   value: lift    tidy")
    for p in (0.9, 0.5, 0.2, 0.1):
        reward, free, q = mira_mdp(p)
        print(f"{p:10.1f} {reward['free'][0]:19.1f} {free['free'][0]:12.1f} {q['free'][0]:13.2f} {q['free'][1]:7.2f}")
    print("one mind for both hands:", {s: round(float(v), 1) for s, v in one_controller().items()})

    print("\nTHE DARK CHANGE")
    print("equilibria:", [f"{ACTS[i]}/{ACTS[j]} {DARK_CHANGE[i, j]:.0f}" for i, j in equilibria(DARK_CHANGE, DARK_CHANGE)])
    for start in ((2, 2), (0, 1)):
        ends = [follow(*start, first) for first in (True, False)]
        print(f"from {ACTS[start[0]]}/{ACTS[start[1]]}: Mira first -> {DARK_CHANGE[ends[0]]:.0f}, Joss first -> {DARK_CHANGE[ends[1]]:.0f}")
    print("average against an even partner: Mira", DARK_CHANGE.mean(1).round(2), " Joss", DARK_CHANGE.mean(0).round(2))

    print("\nTHE SIDE DOOR")
    print("equilibria in fixed choices:", equilibria(SIDE_DOOR, -SIDE_DOOR))
    print("tries left   value   child at door   usher at door")
    for h, v, door, guard in tries(3):
        print(f"{h:10d} {v:7.3f} {door:15.3f} {guard:15.3f}")
    path = two_learners(20000)
    for t in (0, 500, 5000, 20000):
        print(f"two learners, step {t:6,d}: distance from the balance {np.hypot(*(path[t] - [0.375, 0.625])):.3f}")
    print("their averages over all steps:", path.mean(0).round(3))
