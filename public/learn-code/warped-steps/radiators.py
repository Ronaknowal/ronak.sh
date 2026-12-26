"""A street of houses with six radiators. One step = one evening. Everything the engineer uses is a reading:
the slope of the discomfort at the present setting, with noise."""
import numpy as np

ROOMS, EVENINGS, NOISE = 6, 4, 0.5


def street(rng, houses, vary, pump=False):
    """Building plans (degrees in each room for one turn of each valve) and wishes."""
    i = np.arange(ROOMS)
    plan = np.exp(-abs(i[:, None] - i) / 2.0)
    if pump:                                   # same directions, steep and flat exchanged
        back = np.linalg.inv(plan)
        plan = back * np.linalg.norm(plan, 2) / np.linalg.norm(back, 2)
    plans = plan + vary * rng.normal(size=(houses, ROOMS, ROOMS)) / np.sqrt(ROOMS)
    return plans, rng.normal(size=(houses, ROOMS))


def reading(plans, wishes, w, rng, noise=NOISE):
    miss = np.einsum('nij,nj->ni', plans, w) - wishes + noise * rng.normal(size=w.shape)
    return np.einsum('nij,ni->nj', plans, miss)


def discomfort(plans, wishes, w):
    return 0.5 * ((np.einsum('nij,nj->ni', plans, w) - wishes) ** 2).sum(1)


def walk(plans, wishes, noise, P, rates, momentum=0.0, trace=False):
    """Move by -rate * (matrix P applied to the slope), once an evening."""
    w, speed, places = np.zeros_like(wishes), 0.0, []
    for j, rate in enumerate(rates):
        miss = np.einsum('nij,nj->ni', plans, w) - wishes + noise[j]
        slope = np.einsum('nij,ni->nj', plans, miss)
        speed = momentum * speed + slope @ P.T
        w = w - rate * speed
        places.append(w)
    return places if trace else w


def curvature_from_nudges(plans, wishes, rng, noise=NOISE):
    """Five readings in every past house: one at rest, four after a random nudge of all valves."""
    rest = np.zeros_like(wishes)
    first = reading(plans, wishes, rest, rng, noise)
    moves, changes = [], []
    for _ in range(4):
        nudge = rng.normal(size=wishes.shape)
        moves.append(nudge)
        changes.append(reading(plans, wishes, nudge, rng, noise) - first)
    moves, changes = np.concatenate(moves), np.concatenate(changes)
    H = np.linalg.solve(moves.T @ moves, moves.T @ changes)     # one shared curvature, least squares
    return (H + H.T) / 2


def learn_box(plans, wishes, rng, start, visits=300, group=50, rate=0.05, noise=NOISE, diagonal=False):
    """Learn T, with P = T T', from slopes only.

    Each evening is one step from a visited place. The slope read on the NEXT evening is the slope after it,
    so the slope of the discomfort in P is -(slope after)(slope before)'. Nothing goes back through the walk."""
    T, first, second = start.copy(), 0.0, 0.0
    shrink = 1 / (1 + np.arange(EVENINGS))
    for t in range(visits):
        k = rng.choice(len(plans), min(group, len(plans)), replace=False)
        P, w, slopes = T @ T.T, np.zeros((len(k), ROOMS)), []
        for j in range(EVENINGS + 1):
            slopes.append(reading(plans[k], wishes[k], w, rng, noise))
            if j < EVENINGS:
                w = w - shrink[j] * slopes[j] @ P
        dP = -sum(shrink[j] * slopes[j + 1].T @ slopes[j] for j in range(EVENINGS)) / len(k)
        dT = (dP + dP.T) @ T
        if diagonal:
            dT = np.diag(np.diag(dT))
        dT = dT * min(1, 10 / np.linalg.norm(dT))
        first, second = 0.9 * first + 0.1 * dT, 0.99 * second + 0.01 * dT ** 2      # Adam for the outer step
        size = np.sqrt(second / (1 - 0.99 ** (t + 1))) + 1e-9
        T = T - rate * (1 - t / visits) * first / (1 - 0.9 ** (t + 1)) / size
    return T @ T.T
