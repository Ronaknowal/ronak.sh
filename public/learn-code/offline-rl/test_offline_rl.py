"""Tests, each tied to a mistake that would not raise an error. python test_offline_rl.py"""
import inspect

import numpy as np
import torch

import coverage
import cql
import many_runs
import make_notebooks as m
import penalty
import sail_cart as w
import yard_run


def test_model_agrees_with_the_cart():
    """The exact arrays describe the same world as step()."""
    counts, reward = np.zeros((w.STATES, w.SAILS, w.STATES)), np.zeros((w.STATES, w.SAILS))
    for seed in range(20):
        N, r, T = m.count_table(m.make_notebook("random", 10000, seed))
        counts += T * N[..., None]
        reward += r * N
    N = np.maximum(sum(m.count_table(m.make_notebook("random", 10000, s))[0] for s in range(20)), 1)
    noise = 5 * np.sqrt(0.25 / N)
    assert (np.abs(counts / N[..., None] - w.P) < noise[..., None] + 1e-9).all()
    assert (np.abs(reward / N - w.R) < 5 * 20 * np.sqrt(0.25 / N) + 1e-9).all()


def test_hand_step():
    """8 miles left, wind 4, sail 4: sum 8, tips over with chance 0.9."""
    s = w.state_index(8, 4)
    assert abs(w.R[s, 4] - (-1 - 0.9 * 20)) < 1e-12 and abs(w.P[s, 4].sum() - 0.1) < 1e-12


def small_book(terminated, truncated):
    return dict(miles=np.array([1]), wind=np.array([0]), sail=np.array([0]), reward=np.array([-1.0]), next_miles=np.array([1]),
                next_wind=np.array([1]), terminated=np.array([terminated]), truncated=np.array([truncated]), trip=np.array([0]), full_trip=np.array([True]))


def test_end_and_cut():
    """After an end nothing follows; after a cut the last state keeps its value."""
    assert m.count_table(small_book(True, False))[2].sum() == 0
    assert m.count_table(small_book(False, True))[2][0, 0, 1] == 1
    assert m.count_table(small_book(True, True))[2].sum() == 0


def test_unfinished_trip():
    """A notebook that stops in mid-trip marks a cut, and that trip is never one of the best trips."""
    book = next(b for b in (m.make_notebook("random", 500, s) for s in range(50)) if not b["full_trip"][-1])
    assert book["truncated"][-1] and not book["terminated"][-1]
    assert not m.best_trips(book, 1.0)[-1] and m.best_trips(book, 1.0)[0]
    full = next(b for b in (m.make_notebook("random", 500, s) for s in range(200)) if b["full_trip"][-1])
    assert m.best_trips(full, 1.0).all()


def test_two_worlds_one_notebook():
    for name in ("careful", "master"):
        storm, calm = (m.make_notebook(name, 2000, 5, calm) for calm in (False, True))
        assert all(np.array_equal(storm[k], calm[k]) for k in storm)
    storm, calm = (m.make_notebook("mixed", 2000, 5, calm) for calm in (False, True))
    assert len(storm["reward"]) == len(calm["reward"]) and not np.array_equal(storm["reward"], calm["reward"])


def test_missing_pair_keeps_its_start():
    N, r, T = m.count_table(m.make_notebook("careful", 2000, 0))
    assert (coverage.table_q(N, r, T, 7.0)[N == 0] == 7.0).all()
    assert abs(yard_run.table_critic(2000, 5)[2] - 5) < 1e-12 and abs(yard_run.line_critic(500)[2] - 20) < 1e-6


def test_penalty_formula():
    """The formula is the lowest point of the loss, and the mean under the logged shares never moves."""
    pi, c = np.array([0.3, 0.7]), 0.7
    q = penalty.pushed(penalty.REWARDS, penalty.SHARES, pi, c)
    slope = c * (pi - penalty.SHARES) + penalty.SHARES * (q - penalty.REWARDS)
    assert np.abs(slope).max() < 1e-12
    for c in (0.1, 1, 5):
        q = penalty.log_sum_form(penalty.REWARDS, penalty.SHARES, c)
        slope = c * (penalty.softmax(q) - penalty.SHARES) + penalty.SHARES * (q - penalty.REWARDS)
        assert np.abs(slope).max() < 1e-9 and abs(penalty.SHARES @ q - 2.2) < 1e-9


def tables(name="mixed", seed=0):
    return [torch.tensor(x, dtype=torch.float32) for x in m.count_table(m.make_notebook(name, 2000, seed))]


def test_dials_at_their_ends():
    """c_cql = 0 and an open gate are both plain Q-learning; a large c_cql is not."""
    t = tables()
    plain = cql.learn_values(t, 1, updates=60)
    assert torch.equal(plain, cql.learn_values(t, 1, allowed=torch.ones(40, 5, dtype=torch.bool), updates=60))
    assert torch.equal(plain, cql.learn_values(t, 1, c_cql=0.0, updates=60))
    assert not torch.allclose(plain, cql.learn_values(t, 1, c_cql=1.0, updates=60), atol=1e-3)


def test_alone_equals_together():
    """A run does not depend on the runs beside it, and many_runs has the same update as cql."""
    a, b = tables("mixed", 0), tables("careful", 1)
    both = [torch.stack(x) for x in zip(a, b)]
    out, _ = many_runs.train("values", both, [3, 4], [1e-3, 3e-3], 150, kappa=[0.03, 0.03], c_cql=[0.1, 0.5])
    assert torch.allclose(out[0], cql.learn_values(a, 3, c_cql=0.1, updates=150), atol=1e-3)
    assert torch.allclose(out[1], cql.learn_values(b, 4, c_cql=0.5, updates=150, lr=3e-3), atol=1e-3)
    out, _ = many_runs.train("clone", both, [3, 4], 1e-3, 150)
    assert torch.allclose(torch.softmax(out[0], 1), cql.clone(a, 3, 150), atol=1e-3)


def test_learners_do_not_see_the_model():
    """No learning function reads the exact arrays or the calm switch."""
    for f in (cql.clone, cql.learn_values, cql.train, many_runs.train, m.count_table, m.best_trips, coverage.table_q):
        words = inspect.getsource(f)
        assert "w.P" not in words and "calm" not in words and "BEST" not in words and "model(" not in words
        assert not {"P", "R", "BEST", "model"} & set(f.__code__.co_names)


def test_evaluation_is_fair_where_the_notebook_covers():
    """Fitted Q evaluation of the master on 20,000 of the master's own hours comes near the exact value."""
    t = [x.unsqueeze(0) for x in [torch.tensor(y, dtype=torch.float32) for y in m.count_table(m.make_notebook("master", 20000, 0))]]
    policy = torch.tensor(w.BEST, dtype=torch.float32).unsqueeze(0)
    out, _ = many_runs.train("evaluate", t, [0], 1e-3, 2000, kappa=0.03, policy=policy)
    value = float(cql.SCALE * (policy * out).sum(2)[0] @ torch.tensor(w.START, dtype=torch.float32))
    assert abs(value - w.BEST_VALUE) < 0.6, value


if __name__ == "__main__":
    for name, test in list(globals().items()):
        if name.startswith("test_"):
            test()
            print("passed:", name)
