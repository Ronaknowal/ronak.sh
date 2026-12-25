"""python test_phone.py : checks of the world, the exact answers and the learners."""
import numpy as np

import learners
from phone import (ANSWERS, COUNT, EIGHT, K, LIMIT, LOG_REF, OPEN, R, REF, TABLE, UNTIL, WELCOME, YES, INDEX, agreements,
                   as_gain, ask, at_kl, best_of, capped_tilt, features, fit, kl, sigmoid, tilt, win_rate)

rng = np.random.default_rng(1)
psi = fit(COUNT, *ask(rng, REF, 1000))
score = as_gain(COUNT @ psi)


def test_every_answer_is_listed():
    assert len(ANSWERS) == 9331 and abs(np.exp(LOG_REF).sum() - 1) < 1e-12


def test_a_reward_by_hand():
    assert abs(R[INDEX[(YES, UNTIL, EIGHT, WELCOME)]] - (2 + 1.5 + 1 - 1.2)) < 1e-12 and abs(R.max() - 3.3) < 1e-12
    assert abs(R[INDEX[(UNTIL,) * 5]] - (-4 - 1.5)) < 1e-12


def test_the_fifth_word_ends_the_answer():
    """An answer of five words pays no END; an answer of four words does."""
    five, four = (YES, OPEN, UNTIL, EIGHT, WELCOME), (YES, OPEN, UNTIL, EIGHT)
    steps = lambda a: sum(np.log(TABLE[u, v]) for u, v in zip((K,) + a, a))
    assert abs(LOG_REF[INDEX[five]] - steps(five)) < 1e-12
    assert abs(LOG_REF[INDEX[four]] - steps(four) - np.log(TABLE[EIGHT, K])) < 1e-12


def test_the_tilt_is_the_best_policy():
    """V minus the goal of any other policy is tau_ref KL(pi || tilt), which is never negative."""
    for tau_ref in (1.0, 0.25):
        best, v = tilt(score, tau_ref)
        assert abs(best @ score - tau_ref * kl(best) - v) < 1e-10
        for _ in range(20):
            other = rng.dirichlet(np.ones(len(R)))
            goal = other @ score - tau_ref * kl(other)
            assert abs(v - goal - tau_ref * kl(other, np.log(best))) < 1e-8 and goal < v


def test_values_of_prefixes_give_the_same_policy():
    tau_ref, value = 0.5, {}
    for a in reversed(ANSWERS):                                 # long answers first
        last = a[-1] if a else K
        value[a] = score[INDEX[a]] if len(a) == LIMIT else tau_ref * np.log(
            TABLE[last, K] * np.exp(score[INDEX[a]] / tau_ref)
            + sum(TABLE[last, w] * np.exp(value[a + (w,)] / tau_ref) for w in range(K)))
    best, v = tilt(score, tau_ref)
    assert abs(value[()] - v) < 1e-12
    for i in rng.integers(0, len(ANSWERS), 200):
        assert abs(np.exp(LOG_REF[i] + (score[i] - value[()]) / tau_ref) - best[i]) < 1e-12


def test_slope_is_the_covariance():
    for tau_ref in (1, 0.5, 0.25):
        p, h = tilt(score, tau_ref)[0], 1e-5
        up, down = (tilt(score, 1 / (1 / tau_ref + d))[0] for d in (h, -h))
        assert abs((up - down) @ R / (2 * h) - (p @ (R * score) - (p @ R) * (p @ score))) < 1e-6
        assert abs((up - down) @ score / (2 * h) - (p @ score ** 2 - (p @ score) ** 2)) < 1e-6


def test_sac_with_a_changed_reward():
    """E[score] - tau KL(pi || ref) = E[score + tau log ref] + tau H(pi), for any policy."""
    p, tau_ref = rng.dirichlet(np.ones(len(R))), 0.7
    assert abs(p @ score - tau_ref * kl(p) - (p @ (score + tau_ref * LOG_REF) - tau_ref * (p @ np.log(p)))) < 1e-10


def test_best_of_n():
    best = best_of(score, 4)
    drawn = rng.choice(len(REF), (200000, 4), p=REF)
    sent = drawn[np.arange(200000), score[drawn].argmax(1)]     # the first of equal scores: drawn by the reference
    assert abs(best @ R - R[sent].mean()) < 0.02 and abs(best @ score - score[sent].mean()) < 0.02
    for n in (2, 8, 64):
        best = best_of(score, n)
        assert (best / REF).max() <= n + 1e-9 and kl(best) <= np.log(n) - (n - 1) / n


def test_the_cap_holds():
    p = capped_tilt(score, 0.2, 8)
    assert (p / REF).max() < 8 * (1 + 1e-6) and abs(p.sum() - 1) < 1e-12
    assert abs(capped_tilt(score, 1, 1e9) - tilt(score, 1)[0]).max() < 1e-9
    assert abs(kl(tilt(score, at_kl(lambda t: tilt(score, t)[0], 1.0))[0]) - 1) < 1e-6


def test_agreements_against_sampled_pairs():
    p = tilt(score, 0.35)[0]
    p /= p.sum()
    i, j, won = ask(rng, p, 400000)
    d, liked = np.round(score[i] - score[j], 9), np.round(R[i] - R[j], 6)
    named = np.where(d == 0, 0.5, (d > 0) == (won == 1)).mean()
    differ = (d != 0) & (liked != 0)
    order, choices = agreements(p, score)
    assert abs(order - ((d > 0) == (liked > 0))[differ].mean()) < 0.004 and abs(choices - named) < 0.004
    assert abs(win_rate(REF) - 0.5) < 1e-12


def test_dpo_in_the_same_family():
    """Fit the policy pi_ref e^(psi x / tau) / sum to the comparisons themselves: the same policy as scorer + tilt."""
    from scipy.optimize import minimize
    tau_ref = 0.5
    i, j, won = ask(np.random.default_rng(3), REF, 1000)
    sign = np.where(won == 1, 1.0, -1.0)

    def loss(w):
        log_pi = np.log(tilt(COUNT @ w, tau_ref)[0])
        margin = tau_ref * ((log_pi - LOG_REF)[i] - (log_pi - LOG_REF)[j])
        return np.logaddexp(0, -sign * margin).sum() + 0.5 * w @ w
    w = minimize(loss, np.zeros(K), method="BFGS", options={"gtol": 1e-7}).x
    assert abs(tilt(COUNT @ w, tau_ref)[0] - tilt(COUNT @ fit(COUNT, i, j, won), tau_ref)[0]).max() < 1e-6


def test_both_views_give_the_exact_slope():
    """Average gradient over all answers, whole-answer credit and word-by-word credit, against finite differences."""
    tau_ref = 0.5
    theta = learners.LOG_REF_STATE + rng.normal(0, 0.3, learners.LOG_REF_STATE.shape)
    logs = learners.log_softmax(theta)
    used = learners.USED.astype(float)
    p = np.exp(used @ logs.ravel())
    paid = used * (tau_ref * (logs - learners.LOG_REF_STATE)).ravel()
    whole = score - paid.sum(1)
    visits = used.reshape(len(p), -1, K + 1)
    slope = lambda credit: (np.einsum("n,ns,nsa->sa", p, credit, visits)
                            - np.einsum("n,ns,ns->s", p, credit, visits.sum(2))[:, None] * np.exp(logs))
    one_choice = slope(np.repeat(whole[:, None], learners.STATES, 1))
    after = np.zeros((len(p), learners.STATES))
    per_state = paid.reshape(len(p), -1, K + 1).sum(2)
    order = np.array([0] + [1 + (t - 1) * K + u for t in range(1, LIMIT) for u in range(K)])
    time = np.array([0] + [t for t in range(1, LIMIT) for u in range(K)])
    for s in order:
        after[:, s] = score - per_state[:, time >= time[s]].sum(1)
    many_choices = slope(after)

    def goal(x):
        l = learners.log_softmax(x)
        q = np.exp(used @ l.ravel())
        return q @ (score - tau_ref * (used @ (l - learners.LOG_REF_STATE).ravel()))
    for s, a in ((0, 1), (0, K), (3, 2), (9, K), (20, 4)):
        h = np.zeros_like(theta)
        h[s, a] = 1e-5
        exact = (goal(theta + h) - goal(theta - h)) / 2e-5
        assert abs(one_choice[s, a] - exact) < 1e-7 and abs(many_choices[s, a] - exact) < 1e-7


def test_what_each_scorer_can_tell_apart():
    a, b = INDEX[(YES, UNTIL, EIGHT)], INDEX[(YES, EIGHT, UNTIL)]
    for kind, differs in (("words", False), ("words+repeats", False), ("no pairs", False), ("hears more", True)):
        X = features(kind)
        assert (X[a] != X[b]).any() == differs


if __name__ == "__main__":
    tests = [(n, f) for n, f in list(globals().items()) if n.startswith("test_")]
    for name, f in tests:
        f()
        print("ok ", name[5:].replace("_", " "))
    print(len(tests), "checks passed")
