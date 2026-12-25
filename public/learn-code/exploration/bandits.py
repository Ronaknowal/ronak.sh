"""Choosing while learning: greedy, epsilon-greedy, optimistic starts, UCB1 and Thompson sampling.

Rewards are 1 (on time) or 0 (late). Every rule sees two numbers per arm: `on_time` and `pulls`.
Arrays may have shape (K,) for one learner or (runs, K) for many learners side by side.
Run it: python bandits.py    prints the hand traces of the lesson.
"""
import os
os.environ.setdefault("OMP_NUM_THREADS", "1"); os.environ.setdefault("OPENBLAS_NUM_THREADS", "1")
import numpy as np

ROUTES = ("Hill", "Canal", "Market")
Q_TRUE = np.array([0.5, 0.6, 0.7])          # the courier never sees these
UCB1 = np.sqrt(2)                           # the bonus constant of UCB1


def best_with_ties(score, rng):
    """An arm with the largest score. Equal scores share the choice at random."""
    top = score == score.max(axis=-1, keepdims=True)
    return np.argmax(np.where(top, 1 + rng.random(score.shape), 0), axis=-1)


def averages(on_time, pulls):
    """Q_t(a). An arm never tried counts as infinitely good, so each arm is tried early."""
    return np.divide(on_time, pulls, out=np.full(np.shape(pulls), np.inf), where=pulls > 0)


def epsilon_greedy(on_time, pulls, t, rng, epsilon):
    greedy = best_with_ties(averages(on_time, pulls), rng)
    explore = rng.random(greedy.shape) < epsilon
    return np.where(explore, rng.integers(0, pulls.shape[-1], greedy.shape), greedy)   # all K arms


def decaying_epsilon(on_time, pulls, t, rng, c):
    epsilon_t = min(1.0, c * pulls.shape[-1] / (t + 1))
    return epsilon_greedy(on_time, pulls, t, rng, epsilon_t)


def optimistic(on_time, pulls, t, rng, m):
    """Greedy, but every arm starts with m successes that never happened."""
    return best_with_ties((on_time + m) / (pulls + m), rng)


def ucb_totals(on_time, pulls, t, c_bonus=UCB1):
    bonus = c_bonus * np.sqrt(np.log(max(t, 1)) / np.maximum(pulls, 1e-12))
    return np.where(pulls > 0, averages(on_time, pulls) + bonus, np.inf)


def ucb(on_time, pulls, t, rng, c_bonus=UCB1):
    return best_with_ties(ucb_totals(on_time, pulls, t, c_bonus), rng)


def ucb1_tuned(on_time, pulls, t, rng, _=None):
    """The variance version of Auer and others (2002). For 0/1 rewards the sample variance is Q(1 - Q)."""
    q, n = averages(on_time, pulls), np.maximum(pulls, 1e-12)
    log_t = np.log(max(t, 1))
    q_safe = np.where(pulls > 0, q, 0)
    v = q_safe * (1 - q_safe) + np.sqrt(2 * log_t / n)
    return best_with_ties(np.where(pulls > 0, q_safe + np.sqrt(log_t / n * np.minimum(0.25, v)), np.inf), rng)


def thompson(on_time, pulls, t, rng, prior=(1, 1)):
    draws = rng.beta(prior[0] + on_time, prior[1] + pulls - on_time)
    return np.argmax(draws, axis=-1)


def random_choice(on_time, pulls, t, rng, _=None):
    return rng.integers(0, pulls.shape[-1], pulls.shape[:-1])


def reward_tables(q, pulls, rng):
    """tables[run, arm, n] is the reward of the n-th try of that arm: the same for every rule compared."""
    return (rng.random((*q.shape, pulls)) < q[..., None]).astype(np.int8)


def play(choose, setting, q, tables, rng, marks=()):
    """Many learners side by side. Returns Reg_t at each mark, realised regret, on_time and pulls."""
    runs, arms, length = tables.shape
    on_time, pulls, r = np.zeros((runs, arms)), np.zeros((runs, arms)), np.arange(runs)
    gap = q.max(1, keepdims=True) - q
    regret, received, at_mark = np.zeros(runs), np.zeros(runs), {}
    for t in range(length):
        a = choose(on_time, pulls, t, rng, setting)
        reward = tables[r, a, pulls[r, a].astype(int)]
        on_time[r, a] += reward
        pulls[r, a] += 1
        regret += gap[r, a]
        received += reward
        if t + 1 in marks:
            at_mark[t + 1] = regret.copy()
    return {"regret": regret, "realised": length * q.max(1) - received, "marks": at_mark,
            "on_time": on_time, "pulls": pulls}


def chance_best(x, y, points=20001):
    """Chance that each Beta(x[a], y[a]) draw is the largest one, by summing over a fine grid."""
    from scipy.stats import beta
    grid = (np.arange(points) + 0.5) / points
    density = np.array([beta.pdf(grid, i, j) for i, j in zip(x, y)])
    below = np.array([beta.cdf(grid, i, j) for i, j in zip(x, y)])
    return np.array([(density[a] * np.prod(np.delete(below, a, 0), 0)).mean() for a in range(len(x))])


def interval(values, seed=1, draws=4000):
    """95% bootstrap interval of a mean over runs."""
    rng, values = np.random.default_rng(seed), np.asarray(values, float)
    means = [values[rng.integers(0, len(values), len(values))].mean() for _ in range(draws)]
    return np.quantile(means, [0.025, 0.975])


if __name__ == "__main__":
    on_time, pulls = np.array([2, 6, 3]), np.array([4, 10, 6])
    t = int(pulls.sum())
    q, total = averages(on_time, pulls), ucb_totals(on_time, pulls, t)
    print(f"After t = {t} mornings")
    print("route    on time  average   bonus   total")
    for a, name in enumerate(ROUTES):
        print(f"{name:7} {on_time[a]:3d} of {pulls[a]:2d}   {q[a]:.3f}   {total[a] - q[a]:.3f}   {total[a]:.3f}")
    print("greedy takes", ROUTES[int(q.argmax())], "- UCB1 takes", ROUTES[int(total.argmax())])

    x, y = 1 + on_time, 1 + pulls - on_time
    print("\nBeliefs, starting from Beta(1, 1)")
    for a, name in enumerate(ROUTES):
        print(f"{name:7} Beta({x[a]}, {y[a]})   mean {x[a] / (x[a] + y[a]):.3f}")
    rng = np.random.default_rng(3)
    print("five separate draws from these beliefs")
    for _ in range(5):
        draws = rng.beta(x, y)
        print("  ", "  ".join(f"{d:.3f}" for d in draws), "->", ROUTES[int(draws.argmax())])
    print("chance of being chosen:", ", ".join(f"{n} {p:.3f}" for n, p in zip(ROUTES, chance_best(x, y))))
    print("Beta(2, 1) against Beta(1, 2):", np.round(chance_best([2, 1], [1, 2]), 4))
