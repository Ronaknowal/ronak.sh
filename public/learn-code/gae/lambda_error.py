"""Bias and variance of the GAE gradient at the hut, against the exact answer.

`sees` is how much of the rope the critic can see: 0 means that it knows only the
morning (its values are averages over walks with and without a rope), 1 means exact.
"""
import numpy as np

from rope_trail import CARRY, all_walks, exact_values

LAMBDAS = (0, 0.5, 0.8, 0.9, 0.95, 1)
WALKS = (1, 3, 10, 30, 100, 1000)


def critic(days, sees, gamma=1.0):
    """V[rope][morning] for every morning, with 0 after the river."""
    v, _ = exact_values(days)
    table = np.zeros((2, days + 3))
    for rope in (0, 1):
        table[rope, 0] = v[0, 0]
        for morning in range(1, days + 2):
            day_only = (1 - CARRY) * v[morning, 0] + CARRY * v[morning, 1]
            table[rope, morning] = day_only + sees * (v[morning, rope] - day_only)
    return table


def from_all_walks(days, sees, lam):
    """Average and variance of one walk's estimate, by listing the walks."""
    V, mean, square = critic(days, sees), 0.0, 0.0
    for chance, rope, rewards in all_walks(days):
        v = V[rope]
        advantage = sum(lam ** t * (r + v[t + 1] - v[t]) for t, r in enumerate(rewards))
        estimate = (rope - float(CARRY)) * advantage
        mean += float(chance) * estimate
        square += float(chance) * estimate ** 2
    return mean, square - mean ** 2


def from_formula(days, sees, lam):
    """The same two numbers from the independent pieces of a walk, for any number of days."""
    V, p, mean, square = critic(days, sees), float(CARRY), 0.0, 0.0
    day_variance = 4.75      # of one day: checked below
    for rope, chance in ((1, p), (0, 1 - p)):
        v, river = V[rope], 5.0 + 5.0 * rope
        average = -2.0 * rope + v[1] - v[0] + lam ** (days + 1) * (river - v[days + 1])
        variance = sum(lam ** (2 * t) for t in range(1, days + 1)) * day_variance
        variance += lam ** (2 * days + 2) * (0.0 if rope else 25.0)
        mean += chance * (rope - p) * average
        square += chance * (rope - p) ** 2 * (average ** 2 + variance)
    return mean, square - mean ** 2


def best_lambda(days, sees, walks, truth):
    """Least expected squared error on a grid of 0.01."""
    def error(lam):
        mean, variance = from_formula(days, sees, lam)
        return (mean - truth) ** 2 + variance / walks
    return min(np.arange(101) / 100, key=error)


def explained_variance(days, sees):
    """1 - variance(return - guess) / variance(return), over all steps of all walks."""
    V, rows = critic(days, sees), []
    for chance, rope, rewards in all_walks(days):
        for t in range(days + 2):
            rows.append((float(chance) / (days + 2), sum(rewards[t:]), V[rope][t]))
    weight, returns, guess = np.array(rows, float).T

    def variance(x):
        return weight @ (x - weight @ x) ** 2
    return 1 - variance(returns - guess) / variance(returns)


if __name__ == "__main__":
    # One day: ridge 6 or 0, valley 2, with chances 1/4, 1/4, 1/2.
    day = np.array([6.0, 0.0, 2.0]) - 2.5
    assert day @ [0.25, 0.25, 0.5] == 0 and day ** 2 @ [0.25, 0.25, 0.5] == 4.75
    for sees in (0, 0.3, 1):
        for lam in LAMBDAS:
            assert np.allclose(from_all_walks(3, sees, lam), from_formula(3, sees, lam))
    truth = 0.5625
    for days in (3, 20):
        print(f"{days} days: estimate of the gradient from one walk (truth {truth})")
        print("lambda             " + "".join(f"{lam:8}" for lam in LAMBDAS))
        for sees in (0, 0.5, 1):
            rows = [from_formula(days, sees, lam) for lam in LAMBDAS]
            print(f"sees {sees:4.0%}  average " + "".join(f"{m:8.3f}" for m, _ in rows))
            print("           variance" + "".join(f"{s:8.2f}" for _, s in rows))
        print(f"with a blind critic the sign is right only above lambda = {0.4 ** (1 / (days + 1)):.3f}")
        print("lambda of least squared error, by number of walks averaged")
        print("walks              " + "".join(f"{n:8}" for n in WALKS))
        for sees in (0, 0.5, 1):
            print(f"sees {sees:4.0%}         " + "".join(f"{best_lambda(days, sees, n, truth):8.2f}" for n in WALKS))
        print()

    print("gamma: credit of carrying when the critic is exact for each gamma, 3 days")
    for gamma in (1, 0.95, 0.9, 0.8, 0.75):
        _, q = exact_values(3, gamma=gamma)
        print(f"  {gamma:4}  {float(q[1] - q[0]):6.2f}")

    print("every walk cut after 3 steps, lambda = 1, value of the next morning kept")
    for sees in (0, 0.5, 1):
        V = critic(3, sees)
        average = sum(float(c) * (rope - 0.25) * (sum(r[:3]) + V[rope][3] - V[rope][0]) for c, rope, r in all_walks())
        print(f"  sees {sees:4.0%}  average {average:6.3f}")

    print("explained variance of the critic, 3 days")
    for sees in (0, 0.5, 1):
        print(f"  sees {sees:4.0%}  {explained_variance(3, sees):.2f}")
