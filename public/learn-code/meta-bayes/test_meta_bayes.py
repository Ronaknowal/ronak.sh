"""Tests. Run: python test_meta_bayes.py"""
import numpy as np
import torch
from scipy.stats import norm
import books, clocks, network, particles
from clocks import DAYS, READINGS, SPREAD, WOBBLE


def grid_belief(m, before, days=DAYS):
    """Belief about the result by brute force: a fine grid of habits, no formula for bells."""
    habit = np.linspace(-14, 14, 56001)
    share = before(habit) * norm.pdf(m, habit, WOBBLE / np.sqrt(READINGS))
    share /= share.sum()
    return lambda y: share @ norm.cdf((y - days * habit) / (WOBBLE * np.sqrt(days)))


def test_beliefs_against_a_grid():
    one = lambda h: norm.pdf(h, 0, SPREAD)
    two = lambda h: norm.pdf(h, -1.92, .56) + norm.pdf(h, 1.92, .56)
    for m in (-2.0, 0.0, 0.4, 3.0):
        for before, rule in ((one, clocks.one_maker), (two, clocks.two_makers)):
            for days in (1, 30):
                b, upto = rule(np.array([m]), days=days), grid_belief(m, before, days)
                for chance in (.025, .3, .975):
                    assert abs(upto(clocks.edge(b, chance)[0]) - chance) < 1e-4


def test_marks_against_drawn_clocks():
    rng = np.random.default_rng(5)
    _, x, off = clocks.draw_clocks(rng, 200_000, "two makers")
    b = clocks.one_maker(x.mean(1))
    hit = (off > clocks.edge(b, .025)) & (off < clocks.edge(b, .975))
    near = np.abs(x.mean(1)) < .7
    c, u, w, s, us = clocks.summary(clocks.mark(clocks.one_maker(clocks.MEANS), clocks.two_makers(clocks.MEANS)), clocks.cell_shares())
    assert abs(hit.mean() - c) < .002 and abs(hit[near].mean() - u) < .008
    assert abs(clocks.log_score(b, off).mean() - s) < .006 and abs(clocks.log_score(b, off)[near].mean() - us) < .03


def test_closed_forms():
    m, truth = clocks.MEANS, clocks.one_maker(clocks.MEANS)
    c = clocks.mark(clocks.point(m), truth)[0]
    assert np.allclose(c, clocks.point_cover(30), atol=1e-6)
    assert np.allclose(clocks.mark(truth, truth)[0], .95, atol=1e-6)
    rng = np.random.default_rng(6)
    habit = 4 + rng.normal(0, SPREAD, 200_000)                          # another maker
    y = DAYS * habit + rng.normal(0, WOBBLE * np.sqrt(DAYS), len(habit))
    mean = habit + rng.normal(0, WOBBLE / np.sqrt(3), len(habit))
    assert abs((np.abs(y - 22.5 * mean) < norm.ppf(.975) * np.sqrt(1020)).mean() - clocks.moved_cover(4, 3)) < .004


def test_books():
    _, x, off = clocks.draw_clocks(np.random.default_rng(7), 20_000, "two makers")
    centre, spread, wobble = books.bell(x, off)
    assert abs(centre) < .05 and abs(spread - 2) < .03 and abs(wobble - 2) < .02
    share, centres, spreads, _ = books.two_bells(x, off)
    assert np.allclose(np.sort(centres), [-1.92, 1.92], atol=.04) and np.allclose(spreads, .56, atol=.03) and np.allclose(share, .5, atol=.02)
    # a large book as belief before comes close to the exact belief
    b, exact = books.crowd(np.array([0., 1.]), x[:3000], off[:3000]), clocks.two_makers(np.array([0., 1.]))
    for y in (-50., 0., 50.):
        assert np.all(np.abs(clocks.chance_below(b, np.full(2, y)) - clocks.chance_below(exact, np.full(2, y))) < .06)


def test_averaging_against_a_grid():
    _, x, off = clocks.draw_clocks(np.random.default_rng(8), 5)
    habit, wobble = books.past_habits(x, off)
    centre, spread = np.meshgrid(np.linspace(-60, 60, 4801), (np.arange(60) + .5) / 5, indexing="ij")
    fit = sum(norm.logpdf(h, centre, np.sqrt(spread**2 + wobble**2 / 33)) for h in habit)
    share = np.exp(fit - fit.max()) * norm.pdf(1.5, centre, np.sqrt(spread**2 + wobble**2 / 3))
    share /= share.sum()
    trust = spread**2 / (spread**2 + wobble**2 / 3)
    middle, sd = DAYS * (centre + trust * (1.5 - centre)), np.sqrt(DAYS**2 * (1 - trust) * spread**2 + DAYS * wobble**2)
    b = books.averaged_belief(np.array([1.5]), x, off)
    for y in (-60., 0., 40., 100.):
        assert abs((share * norm.cdf((y - middle) / sd)).sum() - clocks.chance_below(b, np.array([y]))[0]) < 2e-3


def test_particles():
    slope = lambda p: -(p - 2.25)
    p = particles.step(torch.tensor([[1., 2., 4.]]), slope(torch.tensor([[1., 2., 4.]])), .5, True, near=1.0)
    e = lambda d: np.exp(-d * d)
    by_hand = 1 + .5 / 3 * (1.25 + e(1) * .25 + e(3) * -1.75 + 2 * (-1) * e(1) + 2 * (-3) * e(3))
    assert abs(p[0, 0].item() - by_hand) < 1e-12
    one = particles.step(torch.tensor([[1.]]), slope(torch.tensor([[1.]])), .5, True)
    assert abs(one.item() - 1.625) < 1e-12                               # one particle: the plain slope


def test_network_score():
    torch.manual_seed(0)
    net = network.Net(2, 1)
    m, s, y = np.array([.3, -1.]), np.array([1.5, 2.]), np.array([20., -35.])
    b = network.write_belief(net, 2., m, s)
    direct = network.score(net, network.features(torch.tensor(m), torch.tensor(s)), torch.tensor(y), 2.)[0].detach().numpy()
    assert np.allclose(clocks.log_score(b, y), direct)


if __name__ == "__main__":
    for name, test in list(globals().items()):
        if name.startswith("test_"):
            test()
            print("passed:", name[5:].replace("_", " "))
