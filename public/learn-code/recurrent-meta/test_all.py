"""Checks of the programs in this folder. Runs in about a minute, trains nothing: python test_all.py"""
from itertools import product

import numpy as np
import torch

import boarding
import hiding_cat
from cats import (FISH_CATS, always_dry, best_with_one_meal, course, fish, from_list, greedy, one_line, plain, plan, ucb, value)
from compare import after, finger
from sitter import Sitter, credit
from train_sitter import draw_cats, exact, stay

torch.set_grad_enabled(False)
count = lambda *v: [np.array([k]) for k in v]


def by_hand(family, meals, seen=(0, 0, 0, 0)):
    """The best value by plain recursion, sharing no code with plan()."""
    if meals == 0:
        return 0.0
    chance, best = family(*count(*seen)), []
    for bowl in (0, 1):
        p, yes, no = float(chance[bowl][0]), list(seen), list(seen)
        yes[2 * bowl] += 1
        no[2 * bowl + 1] += 1
        best.append(p * (1 + by_hand(family, meals - 1, tuple(yes))) + (1 - p) * by_hand(family, meals - 1, tuple(no)))
    return max(best)


def test_plan_against_plain_recursion():
    for family in (fish, plain):
        for meals in (1, 3, 6):
            assert abs(value(family, plan(family, meals), meals) - by_hand(family, meals)) < 1e-12


def test_one_line_rule_is_the_best_rule_on_fish_cats():
    assert abs(value(fish, one_line) - value(fish, plan(fish))) < 1e-9


def test_course_adds_up_to_value():
    for family, rule in product((fish, plain), (one_line, greedy, ucb(0.2), always_dry)):
        assert abs(sum(course(family, rule)) - value(family, rule)) < 1e-9


def test_one_meal_of_memory_lies_below_the_plan():
    assert 12 < best_with_one_meal(*FISH_CATS) < value(fish, plan(fish))


def test_network_score_by_sequences_agrees_with_drawn_stays():
    net = Sitter(3, 4, 2, torch.Generator().manual_seed(5))
    net.weights[6] *= 20                                              # make the untrained choices vary
    for name, family in (("fish", fish), ("plain", plain)):
        sure = [r["meals"] for r in exact(net, {name: family}, meals=8)[name]]
        g = torch.Generator().manual_seed(6)
        drawn = stay(net, draw_cats(name, 3, 20000, g), g, 8, best=True)[2].sum(2).mean(1).tolist()
        assert max(abs(a - b) for a, b in zip(sure, drawn)) < 0.05, (sure, drawn)


def test_the_emptied_switch_empties():
    net = Sitter(4, 4, 2, torch.Generator().manual_seed(7))
    one, other = "F1 F1 D0 F0", "D1 D0 F0"                            # different stays, same last meal
    assert after(net, one, emptied=True) == after(net, other, emptied=True)
    assert after(net, one) != after(net, other)


def test_playing_changes_no_weight():
    net, g = Sitter(2, 4, 2, torch.Generator().manual_seed(8)), torch.Generator().manual_seed(9)
    before = finger(net)
    stay(net, draw_cats("fish", 2, 50, g), g)
    assert finger(net) == before


def test_credit_over_the_whole_stay():
    reward, guess = torch.rand(1, 1, 5), torch.rand(1, 1, 5)
    whole = reward.flip(2).cumsum(2).flip(2) - guess
    assert torch.allclose(credit(reward, guess, 1.0, 1.0), whole, atol=1e-6)
    assert torch.allclose(credit(reward, guess, 0.0, 0.9), reward - guess)


def test_a_new_day_empties_only_when_asked():
    net = Sitter(1, 6, 4, torch.Generator().manual_seed(1), memory=8)
    room = torch.zeros(1, 500, dtype=torch.long)
    logp, _, found, _ = hiding_cat.stay(net, room, torch.Generator().manual_seed(2), keep=False)
    start = logp[0, 0, 0]
    again = logp[:, :, 1:][found[:, :, :-1] == 1]
    assert len(again) > 100 and torch.allclose(again, start.expand_as(again))
    logp, _, found, _ = hiding_cat.stay(net, room, torch.Generator().manual_seed(2), keep=True)
    assert not torch.allclose(logp[:, :, 1:][found[:, :, :-1] == 1][0], start)


def test_boarding_house_sees_nothing_of_later_meals():
    for kind in ("gru", "attention", "conv+attention"):
        g = torch.Generator().manual_seed(3)
        net = boarding.House(kind, 2, True, g)
        x = boarding.stay(net, 20, g)[0]
        changed = x.clone()
        changed[:, :, 9:] = torch.rand(changed[:, :, 9:].shape)
        a, b = net.run(x), net.run(changed)
        assert torch.allclose(a[:, :, :9], b[:, :, :9], atol=1e-6) and not torch.allclose(a[:, :, 9:], b[:, :, 9:])


def test_boarding_house_best_score():
    rng, total = np.random.default_rng(4), 0
    for _ in range(20000):
        likes, tried = rng.integers(3, size=4), [set() for _ in range(4)]
        for cat in rng.integers(4, size=16):
            if likes[cat] in tried[cat]:
                total += 1
                continue
            bowl = min(set(range(3)) - tried[cat])
            tried[cat].add(bowl)
            total += bowl == likes[cat]
    assert abs(total / 320000 - boarding.best_possible()) < 0.004


if __name__ == "__main__":
    for name, test in list(globals().items()):
        if name.startswith("test_"):
            test()
            print("passed ", name[5:].replace("_", " "))
