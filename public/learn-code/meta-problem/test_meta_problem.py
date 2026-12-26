"""python test_meta_problem.py"""
import numpy as np
import torch

import beyond_a_line as b
import how_many_tasks as h
import sea
from two_loops import learn
from walkers import (K0, MU, SIGMA, SIGMA_TASK, adapt, avoidable_error, best_weight, draw_people,
                     error_for_one, outer_gradient, outer_loss)


def test_error_formula_against_simulation():
    rng = np.random.default_rng(0)
    pace, support, query = draw_people(rng, 400_000, k=2, q=1)
    for theta, alpha in ((12, 1 / 3), (10, 0.5), (12, 0), (12, 1)):
        seen = ((adapt(theta, alpha, support) - query[:, 0]) ** 2).mean() - SIGMA**2
        assert abs(seen - avoidable_error(theta, alpha)) < 0.09, (theta, alpha, seen)


def test_best_weight_is_a_minimum():
    grid = np.linspace(0, 1, 100_001)
    for k in range(1, 13):
        e = avoidable_error(MU, grid, k)
        assert abs(grid[e.argmin()] - best_weight(k)) < 2e-5
        assert abs(e.min() - SIGMA**2 / (k + K0)) < 1e-8


def test_break_even():
    for k in (1, 2, 5):
        d = np.sqrt(2 * SIGMA_TASK**2 + SIGMA**2 / k)
        assert abs(error_for_one(MU + d, best_weight(k), k) - SIGMA**2 / k) < 1e-12


def test_outer_gradient_against_autograd():
    rng = np.random.default_rng(1)
    _, s, q = draw_people(rng, 50)
    theta, alpha = torch.tensor(9.0, dtype=torch.float64, requires_grad=True), torch.tensor(0.4, dtype=torch.float64, requires_grad=True)
    ts, tq = torch.tensor(s), torch.tensor(q)
    inner_start = theta.expand(50)
    inner_loss = 0.5 * ((inner_start[:, None] - ts) ** 2).mean(1).sum()
    step, = torch.autograd.grad(inner_loss, inner_start, create_graph=True)
    phi = inner_start - alpha * step                         # a gradient step, not our closed form
    assert np.allclose(phi.detach(), adapt(9.0, 0.4, s))
    loss = 0.5 * ((phi[:, None] - tq) ** 2).mean()
    assert abs(loss.item() - outer_loss(9.0, 0.4, s, q)) < 1e-12
    assert np.allclose([g.item() for g in torch.autograd.grad(loss, (theta, alpha))], outer_gradient(9.0, 0.4, s, q))


def test_outer_loop_ends_at_the_least_squares_line():
    _, s, q = draw_people(np.random.default_rng(2), 1000)
    assert np.allclose(learn(s, q), b.start_well(s.mean(1), q.mean(1)), atol=1e-6)


def test_support_score_gives_full_trust():
    _, s, q = draw_people(np.random.default_rng(3), 100)
    assert abs(learn(s, q, score_on="support")[1] - 1) < 1e-6


def test_people_do_not_leak():
    pace, s, q = draw_people(np.random.default_rng(4), 200_000)
    noise_s, noise_q = s - pace[:, None], q - pace[:, None]
    assert abs(np.corrcoef(noise_s.mean(1), noise_q.mean(1))[0, 1]) < 0.01


def test_best_curve_against_simulation():
    pace, s, _ = draw_people(np.random.default_rng(5), 2_000_000, runners=True)
    m = s.mean(1)
    for low in (4, 7, 8.5, 10, 13):
        near = np.abs(m - low) < 0.05
        assert abs(pace[near].mean() - b.best_curve(np.array([float(low)]), True)[0][0]) < 0.06
    exact = b.Exact(True)
    assert abs(((b.best_curve(m, True)[0] - pace) ** 2).mean() - exact.best) < 0.02
    assert abs(exact.error(exact.m) - 4.5) < 1e-3 and abs(exact.weight.sum() - 1) < 1e-4
    error, slope = exact.best_line()
    assert abs(exact.error(9 + slope * (exact.m - 9)) - error) < 1e-3


def test_how_many_formulas_agree():
    assert abs(h.line_error((1 - 0.4) * 11, 0.4) - avoidable_error(11, 0.4)) < 1e-12


def test_sea_table():
    assert sea.SEA.shape == (61, 12) and list(sea.YEAR) == list(range(1950, 2011))
    assert sea.PAST.sum() == 40 and sea.NEW.sum() == 21 and not np.isnan(sea.SEA).any()


if __name__ == "__main__":
    for name, f in list(globals().items()):
        if name.startswith("test_"):
            f()
            print("passed", name)
