"""The ice-cream van: exact values, and what V-trace settles on.   python van.py

Three stops (beach, market, depot), two actions (sell, drive), gamma = 0.9, no end.
Only the market row differs between the old plan (beta) and the new plan (pi).
"""
import numpy as np

STOPS, GAMMA = ("beach", "market", "depot"), 0.9
#                 sell                drive           rows: beach, market, depot
NEXT = np.array([[[.5, 0, .5],       [0, 1, 0]],
                 [[0, .5, .5],       [0, 0, 1]],
                 [[0, 0, 1],         [.5, .5, 0]]])
REWARD = np.array([[2, -1], [8, -1], [0, -1]], float)
BETA = np.array([[.5, .5], [.4, .6], [.25, .75]])
PI = np.array([[.5, .5], [.8, .2], [.25, .75]])


def values(plan):
    """Exact v of a plan: solve v = reward + gamma * next v."""
    step = np.einsum("sa,sax->sx", plan, NEXT)
    return np.linalg.solve(np.eye(3) - GAMMA * step, (plan * REWARD).sum(1))


def sell_minus_drive(v, stop=0):
    q = REWARD[stop] + GAMMA * NEXT[stop] @ v
    return q[0] - q[1]


def pi_clip(rho_max, beta=BETA, pi=PI):
    """The plan whose value the clipped target measures."""
    part = np.minimum(rho_max * beta, pi)
    return part / part.sum(1, keepdims=True)


def sweep(rho_max, c_max, beta=BETA, pi=PI):
    """One exact V-trace sweep over all stops, written as  new V = A V + b."""
    rho = pi / beta
    w, c = np.minimum(rho_max, rho), np.minimum(c_max, rho)
    reach = np.linalg.inv(np.eye(3) - GAMMA * np.einsum("sa,sax->sx", beta * c, NEXT))
    first = GAMMA * np.einsum("sa,sax->sx", beta * w, NEXT) - np.diag((beta * w).sum(1))
    return np.eye(3) + reach @ first, reach @ (beta * w * REWARD).sum(1)


def settle(rho_max, c_max, close=0.01, **plans):
    """Where the sweeps end, how much one sweep shrinks the worst error, and how many are needed."""
    A, b = sweep(rho_max, c_max, **plans)
    end = np.linalg.solve(np.eye(3) - A, b)
    v, count = np.zeros(3), 0
    while np.abs(v - end).max() > close:
        v, count = A @ v + b, count + 1
    return end, np.abs(A).sum(1).max(), count


def spread_of_a_target(rho_max, c_max, start=1, draws=100_000, steps=20, seed=1):
    """Standard deviation of one sampled 20-step target from the market, with V already settled."""
    v, _, _ = settle(rho_max, c_max)
    rng = np.random.default_rng(seed)
    s, trace, target = np.full(draws, start), np.ones(draws), np.full(draws, v[start])
    for t in range(steps):
        a = (rng.random(draws) >= BETA[s, 0]).astype(int)
        rho = PI[s, a] / BETA[s, a]
        after = (rng.random(draws)[:, None] > NEXT[s, a].cumsum(1)).sum(1)
        target += GAMMA**t * trace * np.minimum(rho_max, rho) * (REWARD[s, a] + GAMMA * v[after] - v[s])
        trace *= np.minimum(c_max, rho)
        s = after
    return target.std()


if __name__ == "__main__":
    print("plan                beach  market   depot   at the beach: sell minus drive")
    for name, plan in (("old, beta", BETA), ("new, pi", PI), ("pi_clip, rho_max 1", pi_clip(1))):
        v = values(plan)
        print(f"{name:18s}", " ".join(f"{x:7.2f}" for x in v), f"{sell_minus_drive(v):+10.2f}")

    print("\nrho_max c_max   settles at (beach, market, depot)   shrink  sweeps   spread of a target")
    for rho_max, c_max in ((.5, 0), (.5, .5), (1, 0), (1, .5), (1, 1), (1.5, 1), (2, 0), (2, 1), (2, 2)):
        end, shrink, count = settle(rho_max, c_max)
        assert np.allclose(end, values(pi_clip(rho_max)))
        print(f"{rho_max:7} {c_max:5}  ", " ".join(f"{x:8.2f}" for x in end),
              f"{shrink:15.3f} {count:7d} {spread_of_a_target(rho_max, c_max):14.1f}")
    print(f"c_max 2 above rho_max 1: one sweep can stretch the worst error by {settle(1, 2)[1]:.2f}")

    beta, pi = np.array([[.5, .5], [.25, .75], [.2, .8]]), np.array([[.5, .5], [.75, .25], [.2, .8]])
    print("\nA larger change: the market row moves from 0.25 to 0.75")
    for name, plan in (("old", beta), ("new", pi), ("pi_clip, rho_max 1", pi_clip(1, beta, pi))):
        print(f"{name:18s} sell minus drive at the beach {sell_minus_drive(values(plan)):+.2f}")
    best = max((np.eye(2)[[a, b, c]] for a in (0, 1) for b in (0, 1) for c in (0, 1)), key=lambda p: values(p).sum())
    print("\nbest plan:", ", ".join(f"{s} {('sell', 'drive')[int(row[1])]}" for s, row in zip(STOPS, best)),
          "| worth", " ".join(f"{x:.2f}" for x in values(best)))
