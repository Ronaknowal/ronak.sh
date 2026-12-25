"""Trust-region steps with a limit on the cost, exact, in the small table. Not a learner: nothing is sampled.

Each step maximises the guessed pallets, with the guessed cost inside the limit and the KL (new to old) inside its own limit.
gamma is 0.9 here, because the paper's ceiling needs gamma below 1. So the numbers differ from the other files.
"""
import math
import numpy as np
from crane import LIFTS, STEADY, table, value

GAMMA, LIMIT, KL_LIMIT = 0.9, 0.5, 0.05
P, reward, cost = table()


def advantages(pi, amount):
    v, A = np.zeros(2), np.zeros((LIFTS, 2, 3))
    for h in range(LIFTS):
        q = amount + GAMMA * P @ v
        v = (pi[h] * q).sum(1)
        A[h] = q - v[:, None]
    return A


def visits(pi):
    d, now = np.zeros((LIFTS, 2)), np.array([1.0, 0.0])
    for h in reversed(range(LIFTS)):
        d[h] = now
        now = GAMMA * np.einsum("s,sa,sat->t", now, pi[h], P)
    return d


def halve(f, low, high):
    """f is positive at low and negative at high."""
    for _ in range(80):
        middle = (low + high) / 2
        low, high = (middle, high) if f(middle) > 0 else (low, middle)
    return (low + high) / 2


def step(pi):
    A, A_cost, d, J_cost = advantages(pi, reward), advantages(pi, cost), visits(pi), value(P, cost, pi, GAMMA)

    def kl(new):
        return ((1 - GAMMA) * d[..., None] * new * np.log(np.maximum(new, 1e-300) / pi)).sum()

    def guess(new):
        return J_cost + (d[..., None] * new * A_cost).sum()

    def tilted(score):
        """The policy that gains most from `score` within the KL limit: old chance times exp(score / heat)."""
        def at(log_heat):
            x = score / math.exp(log_heat)
            new = pi * np.exp(x - x.max(-1, keepdims=True))
            return new / new.sum(-1, keepdims=True)
        if kl(at(-12)) <= KL_LIMIT:
            return at(-12)
        return at(halve(lambda t: kl(at(t)) - KL_LIMIT, -12, 14))

    new, kind = tilted(A), "free"
    if guess(new) > LIMIT:
        if guess(tilted(-A_cost)) > LIMIT:
            new, kind = tilted(-A_cost), "recovery"          # the limit is out of reach: lower the cost only
        else:
            high = 1.0
            while guess(tilted(A - high * A_cost)) > LIMIT:
                high *= 2
            nu = halve(lambda x: guess(tilted(A - x * A_cost)) - LIMIT, 0.0, high)
            new, kind = tilted(A - nu * A_cost), f"nu {nu:.2f}"
    largest = np.abs((new * A_cost).sum(-1)).max()           # largest average cost advantage of the new policy
    ceiling = LIMIT + math.sqrt(2 * KL_LIMIT) * GAMMA * largest / (1 - GAMMA)**2
    return new, kind, guess(new), ceiling


def follow(name, steady, swinging, rounds):
    pi = np.zeros((LIFTS, 2, 3))
    pi[:, STEADY], pi[:, 1] = steady, swinging
    pi = 0.9 * pi + 0.1 / 3
    print(f"{name}: {value(P, cost, pi, GAMMA):.3f} knocks")
    print("step  kind       guessed    true  pallets  ceiling")
    for k in range(1, rounds + 1):
        new, kind, guessed, ceiling = step(pi)
        note = f"{ceiling:8.1f}" if kind != "recovery" else "       -"
        print(f"{k:4d}  {kind:9s} {guessed:8.3f} {value(P, cost, new, GAMMA):7.3f} {value(P, reward, new, GAMMA):8.3f} {note}")
        new = np.maximum(new, 1e-9)
        pi = new / new.sum(-1, keepdims=True)


if __name__ == "__main__":
    follow("careful start", [0, 1, 0], [1, 0, 0], 7)
    print()
    follow("reckless start", [0, 0, 1], [0, 0, 1], 6)
