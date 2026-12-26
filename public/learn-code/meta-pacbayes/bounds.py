"""Every promise of the lesson as a function. Run it to print the sums done by hand."""
from math import comb, log, sqrt

import numpy as np
from scipy.stats import beta

DELTA = 0.05        # chance of a false promise that we accept
TINY = 1e-300       # keeps 0 * log(0) equal to 0


def price(after, before):
    """KL divergence: the price of moving shares from `before` to `after` (sum over the last axis)."""
    after = np.asarray(after, float)
    return np.maximum((after * (np.log(np.maximum(after, TINY)) - np.log(before))).sum(-1), 0)


def coin_kl(seen, true):
    """KL divergence between two coins that show heads with chances `seen` and `true`."""
    seen, true = np.asarray(seen, float), np.asarray(true, float)
    heads = seen * np.log(np.maximum(seen, TINY) / np.maximum(true, TINY))
    tails = (1 - seen) * np.log(np.maximum(1 - seen, TINY) / np.maximum(1 - true, TINY))
    return heads + tails


def largest_error(seen, budget):
    """The largest true error with coin_kl(seen, true) <= budget, by halving an interval."""
    seen, budget = np.broadcast_arrays(np.asarray(seen, float), np.asarray(budget, float))
    low, high = seen.copy(), np.ones_like(seen)
    for _ in range(40):
        middle = (low + high) / 2
        allowed = coin_kl(seen, middle) <= budget
        low, high = np.where(allowed, middle, low), np.where(allowed, high, middle)
    return high


def lemma_sum(n):
    """Maurer's sum: the average of exp(n * coin_kl(seen, true)) for n independent yes/no errors."""
    return sum(comb(n, k) * (k / n) ** k * (1 - k / n) ** (n - k) for k in range(n + 1))


def named_beforehand(seen, n, delta=DELTA):
    """One rule, named before the n examples. Returns (square-root form, sharper form).

    The sharper form is Chernoff's limit. It equals exact_limit without errors and is somewhat larger with errors.
    """
    budget = log(1 / delta) / n
    return seen + sqrt(budget / 2), float(largest_error(seen, budget))


def picked_from_list(seen, n, rules, delta=DELTA):
    """One rule picked after looking at the n examples: every rule of the list gets an equal part of delta."""
    return named_beforehand(seen, n, delta / rules)


def one_task(seen, paid, n, delta=DELTA):
    """PAC-Bayes for one task: `paid` is the price of the shares after. Returns both forms."""
    budget = (np.asarray(paid) + log(2 * sqrt(n) / delta)) / n
    return seen + np.sqrt(budget / 2), largest_error(seen, budget)


def new_task(seen, paid, tasks, walks, learners, delta=DELTA):
    """Promise for new tasks from `tasks` past ones with `walks` examples each.

    seen      average error on the examples that the learner adapted to
    paid      average price per task
    learners  length of the list from which the learner was picked
    Half of delta goes to each gap. Returns (gap one, gap two, square-root form, sharper form).
    """
    examples = tasks * walks
    budget_one = (tasks * np.asarray(paid) + log(learners) + log(4 * sqrt(examples) / delta)) / examples
    budget_two = (log(learners) + log(4 * sqrt(tasks) / delta)) / tasks
    gap_one, gap_two = np.sqrt(budget_one / 2), sqrt(budget_two / 2)
    return gap_one, gap_two, seen + gap_one + gap_two, largest_error(largest_error(seen, budget_one), budget_two)


def hidden_example(share_wrong, tasks, learners=1, delta=DELTA):
    """Promise from one score per task on examples that the learner did not see."""
    return largest_error(share_wrong, log(learners / delta) / tasks)


def exact_limit(wrong, n, delta=DELTA):
    """Exact upper limit for a chance after `wrong` errors in n independent yes/no trials."""
    wrong = np.asarray(wrong, float)
    return np.where(wrong < n, beta.ppf(1 - delta, wrong + 1, np.maximum(n - wrong, 1e-9)), 1.0)


def wilson(count, n, z=1.96):
    """95% interval for a share that was seen `count` times in n tries."""
    p, d = count / n, 1 + z * z / n
    centre, half = (p + z * z / (2 * n)) / d, z * sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / d
    return centre - half, centre + half


if __name__ == "__main__":
    walks = [(1, 1), (2, 1), (2, 1), (3, 1), (4, 0), (5, 0), (5, 0), (6, 0)]     # (rain, went out?)
    errors = [sum((rain <= limit) != bool(went) for rain, went in walks) for limit in range(7)]
    print("errors of the limits 0 to 6:", errors)
    show = lambda name, both: print(f"{name:42s} square root {both[0]:.3f}   sharper {both[1]:.3f}")
    show("limit 3 named before the walks", named_beforehand(0, 8))
    show("limit 3 picked from a list of seven", picked_from_list(0, 8, 7))
    print(f"price of all shares on limit 3, from even shares: ln 7 = {log(7):.2f}")
    show("the same, paid in shares", one_task(0, log(7), 8))
    peaked = np.exp(-2.0 * abs(np.arange(7) - 3)); peaked /= peaked.sum()
    print("peaked shares before:", np.round(peaked, 3), f"price {-log(peaked[3]):.2f}")
    show("the same from the peaked shares", one_task(0, -log(peaked[3]), 8))
    print("sum of the lemma, and 2 sqrt(n):", [(n, round(lemma_sum(n), 3), round(2 * sqrt(n), 3)) for n in (1, 2, 5, 8, 100, 800)])
