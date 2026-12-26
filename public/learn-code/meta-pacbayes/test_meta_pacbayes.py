"""Run with: python test_meta_pacbayes.py"""
from math import exp, log, sqrt

import numpy as np
from scipy.optimize import brentq
from scipy.stats import binomtest

from bounds import coin_kl, exact_limit, hidden_example, largest_error, lemma_sum, named_beforehand, new_task, one_task, price
from dogs import CHANCE, FAMILY, LEARNERS, TRUE_ERROR, WRONG, adapt, exact_table, notebooks

rng = np.random.default_rng(1)


def test_true_errors_follow_from_the_walks():
    assert np.allclose(CHANCE.sum(1), 1) and np.allclose(WRONG.T @ CHANCE.T, TRUE_ERROR)
    assert abs(TRUE_ERROR[3] @ FAMILY - 0.1775) < 1e-12


def test_largest_error_against_a_root_finder():
    for seen, budget in ((0, 0.3), (0.02, 0.01), (0.2, 0.05), (0.7, 0.1)):
        root = brentq(lambda p: coin_kl(seen, p) - budget, seen + 1e-12, 1 - 1e-12)
        assert abs(largest_error(seen, budget) - root) < 1e-9
    assert abs(largest_error(0, 0.3) - (1 - exp(-0.3))) < 1e-9
    seen, budget = rng.random(1000), rng.random(1000)
    assert (largest_error(seen, budget) <= seen + np.sqrt(budget / 2) + 1e-9).all()       # the square root is never lower


def test_lemma_sum():
    """At most 2 sqrt(n), also below n = 8; equal chances for all examples are the worst case."""
    assert all(lemma_sum(n) <= 2 * sqrt(n) + 1e-9 for n in (*range(1, 60), 100, 400, 800))
    for n in (4, 8, 20, 60):
        for _ in range(200):
            chances = rng.beta(*rng.uniform(0.1, 3, 2), n)
            count = np.array([1.0])
            for p in chances:
                count = np.convolve(count, [1 - p, p])
            average = (count * np.exp(n * coin_kl(np.arange(n + 1) / n, chances.mean()))).sum()
            assert average <= lemma_sum(n) * (1 + 1e-9)


def test_change_of_measure():
    """Average of f after, minus the price, is at most ln of the average of exp(f) before."""
    for _ in range(500):
        before, after, f = rng.dirichlet(np.ones(7)), rng.dirichlet(np.ones(7) * 0.3), rng.normal(0, 3, 7)
        assert after @ f - price(after, before) <= log(before @ np.exp(f)) + 1e-9


def test_one_task_promise_holds_for_every_choice_of_shares():
    """Exact: chance, over all notebooks of eight walks, that any of the learners' promises is broken."""
    books = notebooks(8)
    from math import lgamma
    lf = np.array([lgamma(i + 1) for i in range(9)])
    chance = np.exp(lf[8] - lf[books].sum(1) + books @ np.log(CHANCE[3]))
    errors = books @ WRONG
    broken = np.zeros(len(books), bool)
    place, sharpness = 0, 1                                      # shares before that are badly wrong for this dog
    before = np.exp(-sharpness * np.arange(7.0)); before /= before.sum()
    for trust in (0, 1, 2, 4, 8, 16):
        after = adapt((place, sharpness, trust), errors)
        broken |= one_task((after * errors).sum(1) / 8, price(after, before), 8)[1] < after @ TRUE_ERROR[:, 3]
    assert abs(chance.sum() - 1) < 1e-9 and chance[broken].sum() < 0.05


def test_table_for_three_walks_by_brute_force():
    """Three walks: list all 12**3 ordered notebooks and adapt one at a time."""
    t = exact_table(3)
    for g in (LEARNERS.index((3, 4, 16)), LEARNERS.index((1, 1, 2))):
        place, sharpness, trust = LEARNERS[g]
        before = np.exp(-float(sharpness) * abs(np.arange(7) - place)); before /= before.sum()
        truth = missed = 0.0
        for a in range(12):
            for b in range(12):
                pair = before * np.exp(-trust * (WRONG[a] + WRONG[b])); pair /= pair.sum()
                after = before * np.exp(-trust * (WRONG[a] + WRONG[b] + WRONG)); after /= after.sum(1, keepdims=True)
                for dog in range(7):
                    weight = FAMILY[dog] * CHANCE[dog, a] * CHANCE[dog, b]
                    truth += weight * (CHANCE[dog] @ (after @ TRUE_ERROR[:, dog]))
                    missed += weight * (CHANCE[dog] @ (WRONG @ pair))
        assert abs(truth - t["truth"][g]) < 1e-6 and abs(missed - t["truth_one_fewer"][g]) < 1e-6


def test_promises():
    assert abs(named_beforehand(0, 8)[0] - 0.4327) < 1e-4 and abs(one_task(0, log(7), 8)[0] - 0.6459) < 1e-4
    one, two, root, sharp = new_task(0.1, 0.5, 100, 8, 174)
    assert abs(root - (0.1 + one + two)) < 1e-12 and sharp < root
    assert new_task(0.1, 0.5, 100, 8, 174, 0.01)[3] > sharp and hidden_example(0.1, 100, 174) > hidden_example(0.1, 100)
    for wrong, n in ((0, 20), (18, 100), (9, 60)):
        assert abs(exact_limit(wrong, n) - binomtest(wrong, n, alternative="less").proportion_ci(0.95).high) < 1e-9


if __name__ == "__main__":
    for name, test in list(globals().items()):
        if name.startswith("test_"):
            test()
            print("passed", name)
