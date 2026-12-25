"""Checks of all programs of this lesson. python test_self_play.py"""
import numpy as np
import fictitious_play, learn_from_days, league, pbt, psro, ratings
from posts import CIRCLE, balance, day, gap, plans, table

P = plans(); win = table(P)


def test_world():
    assert len(P) == 21 and all(sum(p) == 5 for p in P)
    assert day((3, 2, 0), (2, 1, 2)) == 1                       # takes boathouse and oak
    assert (win == -win.T).all() and (np.diag(win) == 0).all()  # what one wins the other loses
    assert ((win > 0).sum(0) > 0).all()                         # every plan is beaten by some plan


def test_one_scout_moves_draw():
    for i in range(21):
        assert all(win[i, j] == 0 for j in league.NEXT_TO[i])


def test_hand_rounds():
    used, last, average = fictitious_play.play(table(CIRCLE), 0, 12)
    assert np.bincount(used[:10]).tolist() == [5, 3, 2]
    assert np.allclose(average[[0, 1, 2, 3, 8, 9]], [1, 1 / 2, 1 / 3, 1 / 4, 1 / 9, 2 / 10]) and (last == 1).all()
    assert fictitious_play.play(table(CIRCLE), 0, 5, "present")[0] == [0, 2, 1, 0, 2]


def test_ratings():
    a, b = ratings.update(1200, 1200, 1)
    assert (a, b) == (1216, 1184)
    true = np.array([200., 50, -250]); score = ratings.expected(true[:, None], true[None])
    assert np.allclose(ratings.fit(score), true)                # a table that ranks is recovered
    four = table(CIRCLE + [(5, 0, 0)]); long = table(CIRCLE + [(5, 0, 0)] * 3)
    short_way, long_way = ratings.fit((four + 1) / 2, [1, 1, 1, 3]), ratings.fit((long + 1) / 2)
    assert np.allclose(short_way[:3] - short_way[0], long_way[:3] - long_way[0], atol=1e-4)
    ranks, circles = ratings.split(win)
    assert np.allclose(ranks + circles, win) and np.allclose(circles.sum(1), 0) and abs((ranks * circles).sum()) < 1e-9


def test_psro_ends_at_a_balance():
    _, steps = psro.grow(win, 0)
    assert steps[-1][1] < 1e-9 and all(abs(m.sum() - 1) < 1e-9 for m, _, _ in steps)


def test_gradient():
    """The sampled gradient, averaged over many days, against the exact slope of the expected result."""
    rng = np.random.default_rng(3); h, foe = rng.normal(size=21), learn_from_days.policy(rng.normal(size=21))
    pi = learn_from_days.policy(h); value = win @ foe
    exact = pi * (value - pi @ value)
    n = 400_000; mine, theirs = learn_from_days.draw(pi, rng.random(n)), learn_from_days.draw(foe, rng.random(n))
    result = win[mine, theirs]; better = result - result.mean(); sampled = -better.mean() * pi
    np.add.at(sampled, mine, better / n)
    assert np.abs(sampled - exact).max() < 0.004


def test_every_arm_begins_at_the_even_draw_and_plays_equal_days():
    for start in ("fresh", "carried"):
        for whom in ("present", "half", "all"):
            selves = learn_from_days.train(start, whom, 1.0, [7, 8], generations=3, updates=2)
            assert selves.shape == (4, 2, 21) and np.allclose(selves[0], 1 / 21) and np.allclose(selves.sum(-1), 1)


def test_a_run_does_not_depend_on_its_neighbours():
    a = learn_from_days.train("fresh", "all", 1.0, [5], generations=4, updates=3)
    b = learn_from_days.train("fresh", "all", 1.0, [4, 5, 6], generations=4, updates=3)
    assert np.allclose(a[:, 0], b[:, 1])


def test_measures():
    even = np.full((2, 1, 21), 1 / 21)
    average, last, beats = learn_from_days.measure(even)
    assert np.isclose(average[0], 6 / 21) and np.isclose(last[0], 6 / 21) and beats[0] == 0


def test_copies():
    curve = np.array([1., .1]); step = np.full((3, 8), .03)
    x, history = pbt.population(step, curve, 0., np.random.default_rng(0), True, False, False)
    alone = pbt.run(np.full((3, 200), .03), 1, curve, 0., np.random.default_rng(0))
    assert np.allclose(pbt.loss(x, curve), alone) and (history == .03).all()    # without noise copying changes nothing
    assert np.isclose(pbt.toy(1, 1, 0, 0), pbt.toy(0, 0, 0, 0))                 # two equal workers are one


if __name__ == "__main__":
    for label, check in list(globals().items()):
        if label.startswith("test_"): check(); print("ok", label)
