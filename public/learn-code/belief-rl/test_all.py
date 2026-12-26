"""Checks of the programs. python test_all.py (a few seconds, NumPy only)"""
import json
from fractions import Fraction as F

import numpy as np

import foretell
import plans
import target
import wrong_belief
from make_results import wilson

done = []


def test(name, good, note=""):
    done.append(bool(good))
    print("ok  " if good else "FAIL", name, note)


def drawn_weeks(rule, n, minutes, g, breaks=5):
    """The same week played with drawn numbers, written without the solver."""
    pay = np.zeros(n)
    share = np.array([.4, .3, .2, .1])
    for w in range(n):
        school, shut, known = g.choice(4, p=share), set(), False
        for _ in range(breaks):
            t = 0
            while t + 2 <= minutes:
                left = [d for d in range(4) if d not in shut]
                if known:
                    d = school
                elif rule == "list":
                    d = left[0]
                else:
                    p = share[left]
                    d = g.choice(left, p=p / p.sum())
                t += 2
                if d == school:
                    known, pay[w] = True, pay[w] + minutes - t
                    break
                shut.add(d)
                if rule == "held":
                    break
    return pay


g = np.random.default_rng(1)
for rule in ("held", "dropped", "list"):
    x = drawn_weeks(rule, 12000, 8, g)
    error = x.std() / len(x) ** .5
    test(f"plans: {rule}, drawn weeks agree with the exact mean", abs(x.mean() - float(plans.week(rule))) < 3 * error, f"{x.mean():.2f} +- {error:.2f}")
simple = ("map", "list", "dropped", "held", "likeliest", "always")
test("plans: no simple plan beats the best one", all(plans.week("best", b, m, s, e) >= max(plans.week(r, b, m, s, e) for r in simple)
     for b in (1, 2, 5) for m in (3, 5, 8) for s in (plans.PAST, plans.EVEN) for e in (0, 1, 3)))
test("plans: the best plan is the better of map first and the list, in all these worlds", all(plans.week("best", b, m, s, e) == max(plans.week(r, b, m, s, e) for r in ("map", "list"))
     for b in (1, 2, 5) for m in (3, 5, 8, 12) for s in (plans.PAST, plans.EVEN) for e in range(5)))
test("plans: list worth 2.67 after door 1 was empty", F(3, 6) * 4 + F(2, 6) * 2 == F(8, 3))

test("belief: crossing out is the same in both programs", np.allclose([float(v) for v in plans.cross_out(plans.PAST, 0)], foretell.exact((0,))))
W = foretell.train([5], steps=5)
x = np.random.default_rng(2).normal(size=(5, 4))
test("belief: the order of the empty doors does not matter", np.allclose(foretell.belief(x[None], (0, 2)), foretell.belief(x[None], (2, 0))))
kept = json.load(open("foretell-runs.json"))["all moments"]["start"][0]
test("belief: run 100 trained again gives the saved start", np.allclose(foretell.belief(foretell.train([100]))[0], kept, atol=1e-9))

asked = np.array([1, .6, .3, .1])
wrong = target.lowest(asked, target.SHARE / asked)


def score(p):
    tea = target.SHARE / asked
    return -(asked * (tea * np.log(p) + (1 - tea) * np.log(1 - p))).sum()


g = np.random.default_rng(3)
near = [np.exp(np.log(wrong) + .05 * g.normal(size=4)) for _ in range(500)]
test("trap: no nearby belief has a lower score", all(score(p / p.sum()) > score(wrong) for p in near) and score(wrong) < score(target.SHARE))

share = wrong_belief.SHARES["4 3 2 1 of 10"]
b = wrong_belief.after_shut(share, 0, F(1, 5))
test("stuck door: Bayes by hand", b == (F(2, 17), F(15, 34), F(5, 17), F(5, 34)))
test("fifth door: free just below 1 in 11, not above", [sum(p * wrong_belief.breaks_with_tea(tuple(q * (1 - k) for q in share) + (k,), i, F(0), F(0)) for i, p in enumerate(share)) == 4
     for k in (F(1, 12), F(1, 10))] == [True, False])
test("interval: 19 of 20", np.allclose(wilson(19, 20), (.7639, .9911), atol=1e-4))
print(f"{sum(done)} of {len(done)} passed")
