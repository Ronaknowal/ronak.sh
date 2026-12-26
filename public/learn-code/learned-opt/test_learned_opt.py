"""Tests of the programs and of the saved results. python test_learned_opt.py (about ten seconds)"""
import json
import numpy as np
import pins
from rules import F, RULES, CosineAdam, Net, exam, learn, make_pianos, train
from second_memory import AXES, Changed, near
from tuning import USES, dials


def test_slope_against_small_changes():
    rng = np.random.default_rng(0)
    for net in (Net(), Net((2, 5, 4, 1), "relu")):
        w = net.start(rng, 1).astype(float); x = rng.uniform(-1, 1, (1, 8, 2)); y = rng.normal(size=(1, 8))
        loss = lambda v: ((net.forward(v, x)[0] - y) ** 2).mean() / 2
        g = net.slope(w, x, y)[0]
        for k in range(net.dim):
            d = np.zeros_like(w); d[0, k] = 1e-6
            assert abs((loss(w + d) - loss(w - d)) / 2e-6 - g[k]) < 1e-6


def test_adam_against_a_plain_one():
    net = Net(); rng = np.random.default_rng(1); rule = CosineAdam(); rule.begin(np.atleast_2d(rule.common_start(.1, .5)), (1, 1, net.dim), net)
    m = v = np.zeros(net.dim)
    for t in range(5):
        g = rng.normal(size=net.dim); m = .5 * m + .5 * g; v = .99 * v + .01 * g * g
        want = -.1 * .5 * (1 + np.cos(np.pi * t / 5)) * (m / (1 - .5 ** (t + 1))) / (np.sqrt(v / (1 - .99 ** (t + 1))) + 1e-8)
        assert np.allclose(rule.change(None, g[None, None].astype(F), t, t / 5)[0, 0], want, rtol=1e-4)


def test_common_start_is_the_tuned_plain_rule():
    step, memory, _ = json.load(open("runs/tune_home.json"))["best"]["2 dials"]
    plain = exam(CosineAdam(0, 4), dials(step, memory, 1.), Net(), 100, 11, 10)
    for make in RULES.values(): rule = make(); assert np.allclose(exam(rule, rule.common_start(step, memory), Net(), 100, 11, 10), plain, atol=1e-3)


def test_learning_repeats():
    rule = RULES["schedule"](); a, b = (learn(rule, rule.common_start(.64, .5), Net(), 3, 10, 5)[0] for _ in range(2)); assert np.array_equal(a, b)


def test_equal_sharpness_makes_greedy_best():
    one, n, A = np.ones(2), np.array([.05, .35]), np.array([.2, 1.8]); end = lambda steps, h: pins.score(pins.turns(steps, h, n, A)[-1], h)
    for J in (5, 20): assert abs(end(pins.greedy(J, one, n, A), one) - end(pins.schedule(J, one, n, A), one)) < 1e-6
    assert pins.score(pins.turns(pins.greedy(20))[-1]) > 5 * pins.score(pins.turns(pins.schedule(20))[-1])      # control: unequal strings


def test_saved_exam_is_repeated():
    net, turns, loud, _, seed, n = USES["25 turns"]; saved = np.load("runs/exam_25_turns.npz"); theta = np.load("runs/blocks_21_100.npz")["theta"]
    assert np.allclose(exam(RULES["blocks"](), theta, net, turns, seed, n, loud)[0], saved["blocks_21"], atol=1e-3)


def test_no_exam_piano_was_used_for_tuning():
    tuning, first = {u[3] for u in USES.values()}, {u[4] for u in USES.values()}; assert not tuning & first and not (tuning | first) & {q + 200 for q in first}


def test_best_four_dials_have_neighbours():
    for use in USES:
        T = json.load(open(f"runs/tune4_{use.replace(' ', '_')}.json")); have = {tuple(q[:4]): q[4] for q in T["scores"]}; best = T["best"]["4 dials"]
        assert have[tuple(best)] == min(have.values())
        for k, axis in enumerate(AXES):
            i = int(np.argmin([abs(a - best[k]) for a in axis])); assert all(tuple(best[:k] + [axis[j]] + best[k + 1:]) in have for j in near(axis, i)) and 0 < i < len(axis) - 1


def test_changed_rule_with_factor_one_is_the_rule():
    theta = np.load("runs/network_21_100.npz")["theta"]; assert np.array_equal(exam(Changed(), theta, Net(), 100, 11, 10), exam(RULES["network"](), theta, Net(), 100, 11, 10))


if __name__ == "__main__":
    for name, f in list(globals().items()):
        if name.startswith("test_"): f(); print("passed", name[5:].replace("_", " "))
