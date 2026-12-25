"""Checks of the update rules against exact answers. python test_predict.py"""
import os
import sys

import numpy as np

import courier_grid
from batch_answers import batch_td, finished_sheet, replay_td
from first_visit import run_first_visit
from learning_curves import run_n_step, run_trace
from look_ahead import target_moments
from predict import (backward, forward, lambda_returns, monte_carlo, n_step, returns, td0, true_online)
from worlds import COUNTER, POST, TEST, collect, courier_process, random_walk, repair_desk

rng = np.random.default_rng(7)


def random_sheet(size, longest, repeats=True, cut=False):
    length = int(rng.integers(1, longest + 1))
    states = rng.integers(size, size=length) if repeats else rng.permutation(size)[:length]
    after = list(states[1:]) + [int(rng.integers(size)) if cut else None]
    return [(int(s), float(rng.normal()), a if a is None else int(a), a is None) for s, a in zip(states, after)]


def online_forward(sheet, V0, alpha, lam, gamma):
    """The online forward view, the slow way: after each step h, start again from V0 and
    update every state visited so far with a lambda-return that ends at step h."""
    history = [V0]
    for h in range(1, len(sheet) + 1):
        V = V0.copy()
        for k in range(h):
            total, rewards = 0.0, 0.0
            for n in range(1, h - k + 1):
                _, reward, after, terminated = sheet[k + n - 1]
                rewards += gamma ** (n - 1) * reward
                look = rewards + (0.0 if terminated else gamma ** n * history[k + n - 1][after])
                total += (lam ** (n - 1) * ((1 - lam) if n < h - k else 1.0)) * look
            state = sheet[k][0]
            V[state] += alpha * (total - V[state])
        history.append(V)
    return history[-1]


def cases(count, **settings):
    for _ in range(count):
        yield random_sheet(5, 5 if settings.get("repeats") is False else 9, **settings), \
            rng.normal(size=5) * 3, rng.uniform(0.01, 1), rng.uniform(), rng.uniform(0.3, 1)


def test_offline_views_agree():
    for cut in (False, True):
        for sheet, V, alpha, lam, gamma in cases(1000, cut=cut):
            assert np.allclose(forward(sheet, V, alpha, lam, gamma), backward(sheet, V, alpha, lam, gamma, online=False))


def test_no_repeat_all_agree():
    for sheet, V, alpha, lam, gamma in cases(1000, repeats=False):
        wanted = forward(sheet, V, alpha, lam, gamma)
        for got in (backward(sheet, V, alpha, lam, gamma), true_online(sheet, V, alpha, lam, gamma),
                    backward(sheet, V, alpha, lam, gamma, trace="replacing")):
            assert np.allclose(got, wanted)


def test_lambda_0_is_td0():
    for sheet, V, alpha, _, gamma in cases(300):
        for got in (backward(sheet, V, alpha, 0, gamma), true_online(sheet, V, alpha, 0, gamma),
                    n_step(sheet, V, alpha, 1, gamma)):
            assert np.allclose(got, td0(sheet, V, alpha, gamma))


def test_true_online_is_the_online_forward_view():
    for cut in (False, True):
        for sheet, V, alpha, lam, gamma in cases(300, cut=cut):
            for h in range(1, len(sheet) + 1):
                assert np.allclose(true_online(sheet[:h], V, alpha, lam, gamma), online_forward(sheet[:h], V, alpha, lam, gamma))


def test_lambda_1_is_monte_carlo():
    for sheet, V, alpha, _, gamma in cases(300):
        visit_by_visit, summed = V.copy(), V.copy()
        for (state, *_), G in zip(sheet, returns(sheet, gamma)):
            visit_by_visit[state] += alpha * (G - visit_by_visit[state])
            summed[state] += alpha * (G - V[state])
        assert np.allclose(true_online(sheet, V, alpha, 1, gamma), visit_by_visit)
        assert np.allclose(n_step(sheet, V, alpha, 99, gamma), visit_by_visit)
        assert np.allclose(backward(sheet, V, alpha, 1, gamma, online=False), summed)


def test_batch_td_is_the_counted_model():
    desk = repair_desk()
    desk.rng = np.random.default_rng(1)
    for _ in range(5):
        sheets = [collect(desk) for _ in range(12)] + [finished_sheet(POST, 1), finished_sheet(COUNTER, 0)]
        assert np.allclose(batch_td(sheets, 4), replay_td(sheets, 4, 0.01, 20_000), atol=1e-6)


def test_ends_and_cuts():
    V = np.array([10.0, 20.0])
    assert td0([(0, 1.0, 1, False)], V, 1.0)[0] == 21.0          # cut: the next value counts
    assert td0([(0, 1.0, None, True)], V, 1.0)[0] == 1.0         # ended: nothing follows
    assert lambda_returns([(0, 1.0, 1, False)], V, 0.5) == [21.0]
    assert lambda_returns([(0, 1.0, None, True)], V, 0.5) == [1.0]


def test_unseen_states():
    V = monte_carlo([finished_sheet(POST, 0)], 4)
    assert np.isnan(V[COUNTER]) and V[POST] == 2 and V[TEST] == 1
    assert np.isnan(monte_carlo([], 4)).all() and np.isnan(batch_td([], 4)).all()


def test_worlds():
    for world, gamma in ((repair_desk(), 1.0), (random_walk(5), 1.0), (courier_process()[0], 0.9)):
        P, r = world.tables()
        for s, options in enumerate(world.moves):
            assert np.isclose(sum(chance for chance, *_ in options), 1)
        v = world.exact_values(gamma)
        assert np.allclose(r + gamma * P @ v, v)                 # the Bellman equation
        for n in (1, 2, 3):                                      # a right V has no target bias
            assert np.isclose(target_moments(world, 0, n, v, gamma)[0], v[0])
    limited = repair_desk(limit=4)
    limited.rng = np.random.default_rng(2)
    ends = [collect(limited)[-1] for _ in range(200)]
    assert {end for *_, end in ends} == {True, False}
    assert all((after is None) == end for _, _, after, end in ends)


def test_grid_process_matches_the_stepped_grid():
    world, policy = courier_process()
    P, r = world.tables()
    env, live = courier_grid.CourierGrid(), courier_grid.LIVE
    env.reset(seed=5)
    counts, rewards = np.zeros((live, len(courier_grid.STATES))), np.zeros(live)
    draws = 4000
    for s in range(live):
        for a in env.rng.choice(4, size=draws, p=policy[s]):
            env.s = s
            after, reward, terminated, truncated, _ = env.step(int(a))
            assert terminated == (after >= live) and not truncated
            counts[s, after] += 1
            rewards[s] += reward
    assert abs(counts[:, :live] / draws - P).max() < 0.03 and abs(rewards / draws - r).max() < 0.3


def test_fast_learners_match_the_plain_ones():
    steps = np.array([0.05, 0.4])
    for _ in range(50):
        sheets = [random_sheet(5, 9) for _ in range(3)]
        for n in (1, 3, 10 ** 9):
            V = np.zeros(5)
            for sheet in sheets:
                V = n_step(sheet, V, 0.4, n, 0.9)
            assert np.allclose(run_n_step(sheets, 5, steps, n, 0.9)[-1][:, 1], V)
        V = np.zeros(5)
        for sheet in sheets:
            V = backward(sheet, V, 0.4, 0.7, 0.9)
        assert np.allclose(run_trace(sheets, 5, steps, 0.7, 0.9)[-1][:, 1], V)


def test_first_visit_learner():
    for _ in range(50):
        sheet = random_sheet(5, 9)
        V = run_first_visit([sheet], 5, np.array([1.0]), 0.9)[-1][:, 0]
        mean = monte_carlo([sheet], 5, 0.9, visits="first")     # one sheet: step 1 gives the return itself
        assert np.allclose(V, np.nan_to_num(mean))


def test_grid_file_is_the_shared_one():
    """Only where the lesson on Markov decision processes stands beside this folder."""
    path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "mdp", "courier_grid.py")
    if not os.path.exists(path):
        print("  (the other copy is not here: skipped)")
        return
    with open(path, "rb") as theirs, open(courier_grid.__file__, "rb") as mine:
        assert theirs.read().replace(b"\r", b"") == mine.read().replace(b"\r", b"")
    from importlib.util import module_from_spec, spec_from_file_location
    spec = spec_from_file_location("other_grid", path)
    other = module_from_spec(spec)
    spec.loader.exec_module(other)
    for mine, theirs in zip(courier_grid.build(), other.build()):
        assert np.array_equal(mine, theirs)


if __name__ == "__main__":
    sys.dont_write_bytecode = True
    for name, check in list(globals().items()):
        if name.startswith("test_"):
            check()
            print("ok", name[5:].replace("_", " "))
