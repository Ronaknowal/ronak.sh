"""Exact bias and variance of the targets, by listing every path of the desk.

Nothing is sampled here. V is held fixed while the target is averaged.
"""
import numpy as np

from worlds import FIX, TEST, repair_desk


def target_moments(world, start, n, V, gamma=1.0, tiny=1e-15):
    """Mean and variance of the n-step target; n = None looks to the end."""
    mean = square = 0.0
    paths = [(start, 0.0, 1.0, 1.0, 0)]           # state, rewards, discount, chance, steps
    while paths:
        state, total, discount, chance, steps = paths.pop()
        if state is None or steps == n or chance < tiny:
            G = total + (0.0 if state is None else discount * V[state])
            mean += chance * G
            square += chance * G * G
            continue
        for p, reward, after in world.moves[state]:
            paths.append((after, total + discount * reward, discount * gamma, chance * p, steps + 1))
    return mean, square - mean ** 2


def average_after(jobs, longest=60):
    """Mean and mean squared error of the average at Test after some jobs.

    A job with K failed tests has K + 1 visits to Test. Their returns are
    1, 4, ..., 1 + 3K, so only two sums matter: of K and of K(K + 1)/2.
    """
    chances = {(0, 0): 1.0}
    for _ in range(jobs):
        grown = {}
        for (a, b), p in chances.items():
            for K in range(longest):
                q = p * 0.5 ** (K + 1)
                if q < 1e-13:
                    break
                key = (a + K, b + K * (K + 1) // 2)
                grown[key] = grown.get(key, 0.0) + q
        chances = grown
    result = {}
    for name, estimate in (("first", lambda a, b: 1 + 3 * a / jobs),
                           ("every", lambda a, b: 1 + 3 * b / (a + jobs))):
        mean = sum(p * estimate(*key) for key, p in chances.items())
        error = sum(p * (estimate(*key) - 4) ** 2 for key, p in chances.items())
        result[name] = (mean, error)
    return result


if __name__ == "__main__":
    print("average at Test (true value 4)")
    print("jobs   first visit: mean, squared error   every visit: mean, squared error")
    for jobs in (1, 2, 6, 7):
        r = average_after(jobs)
        print(f"{jobs:4d}   {r['first'][0]:8.2f} {r['first'][1]:8.2f}"
              f"                {r['every'][0]:8.2f} {r['every'][1]:8.2f}")

    desk = repair_desk()
    v = desk.exact_values(1.0)
    print("\ntargets from Test: squared bias + variance = squared error")
    for share in (0.0, 0.5, 0.9):
        print(f"V is {share:.0%} of the true values")
        for n in (1, 2, 3, 4, 6, 8, None):
            mean, variance = target_moments(desk, TEST, n, share * v)
            bias2 = (mean - v[TEST]) ** 2
            print(f"  n = {n or 'end':<4} {bias2:5.2f} + {variance:5.2f} = {bias2 + variance:5.2f}")

    V = np.array([0.0, 0.0, 2.5, 0.0])
    print("\none-step target from Fix when V(Test) = 2.5: mean {:.2f}, variance {:.2f}".format(
        *target_moments(desk, FIX, 1, V)))
