"""Checks of the world, the two fits, the policy step and the network agent. python test_iql.py"""
import inspect

import numpy as np
import torch
import arms
import iql
from barrel import (ACTIONS, FAIRS, GAMMA, MONTHS, PRICE, SELL, STORE, WRITERS, Barrel, best_values, make_notebook,
                    value_of, world)
from expectile import expectile, lopsided_square, quantile
from table_iql import expectile_rows, implied_policy, two_fits, weighted_clone

P, R = world()
BETA = np.tile(WRITERS, (MONTHS, 1))


def test_expectile_minimises_the_lopsided_square():
    rng = np.random.default_rng(0)
    for _ in range(50):
        n, tau = rng.integers(1, 7), rng.uniform(0.01, 0.99)
        x, shares = rng.normal(size=n), rng.dirichlet(np.ones(n))
        m = expectile(x, shares, tau)
        here = lopsided_square(m, x, shares, tau)
        assert all(here <= lopsided_square(m + d, x, shares, tau) + 1e-15 for d in (-0.1, -1e-3, 1e-3, 0.1))
        assert abs(m - expectile_rows(x[None], shares[None], tau)[0]) < 1e-10
    assert abs(expectile([0, 1, 5], np.ones(3), 0.8) - 3.5) < 1e-12        # a swapped lean gives 1.0
    assert quantile([0, 1, 5], np.ones(3), 0.5) == 1


def test_level_one_half_is_the_writers_value():
    Q, V = two_fits(BETA, R, P, 0.5)
    assert np.allclose(V, value_of(BETA), atol=1e-9)


def test_level_near_one_is_the_best_logged_action():
    assert np.allclose(two_fits(BETA, R, P, 1 - 1e-7)[1], best_values(), atol=1e-3)
    shares = BETA.copy()
    shares[:, STORE] = 0                                                    # never stored: 1 is the best there is
    V = two_fits(shares, R, P, 1 - 1e-7)[1]
    assert np.allclose(V, PRICE, atol=1e-3)


def test_V_is_the_value_of_the_implied_policy():
    for tau_V in (0.5, 0.7, 0.9, 0.99):
        Q, V = two_fits(BETA, R, P, tau_V)
        assert np.allclose(V, value_of(implied_policy(Q, V, BETA, tau_V)), atol=1e-9)


def test_untried_pairs_have_no_value_and_no_chance():
    shares = BETA.copy()
    shares[2] = [0.5, 0.5, 0, 0, 0]
    Q, V = two_fits(shares, R, P, 0.9)
    assert np.isnan(Q[2, 2:]).all() and np.isfinite(V).all()
    pi = weighted_clone(Q, V, shares, 3)
    assert (pi[2, 2:] == 0).all() and np.allclose(pi.sum(1), 1)


def test_cap_and_constant():
    beta, Q = np.array([[0.9, 0.1]]), np.array([[2.0, 4.0]])
    assert abs(weighted_clone(Q, np.zeros(1), beta, 3)[0, 1] - 0.1) < 1e-9          # both weights stand at 100
    free = [weighted_clone(Q, np.array([v]), beta, 3, u_max=np.inf) for v in (0.0, 1.5)]
    assert np.allclose(*free) and free[0][0, 1] > 0.97                      # without a cap V drops out


def test_ended_and_cut_lines():
    book = {k: np.array(v) for k, v in dict(trip=[0, 1], obs=[5, 6], action=[STORE, SELL], reward=[0.0, 1.0],
                                            next_obs=[6, 6], terminated=[False, True], truncated=[True, False]).items()}
    N, r, T = arms.counts(book)
    assert T[5, STORE, 6] == 1 and T[6].sum() == 0
    Q, V = two_fits(N / np.maximum(N.sum(1, keepdims=True), 1), r, T, 0.9)
    assert abs(V[5] - GAMMA * 1.0) < 1e-12                                  # the cut line keeps the value of month 6
    assert iql.states_nobody_left(book) == []
    book["next_obs"][0] = 7
    assert iql.states_nobody_left(book) == [7]


def test_world_and_environment_agree():
    book = make_notebook(20000, seed=5)
    N, r, T = arms.counts(book)
    assert np.abs(r[:, SELL] - PRICE).max() == 0
    assert np.abs(r[:, 2:].mean() - 0.5) < 0.05 and np.abs(T - P).max() < 0.03
    env = Barrel()
    first = [env.reset(seed=3)[0], env.step(STORE), env.reset(seed=3)[0], env.step(STORE)]
    assert first[0] == first[2] and first[1] == first[3]
    assert not env.step(SELL)[3]


def test_no_arm_reads_the_world():
    for arm in (arms.clone, arms.best_trips, arms.iql, arms.one_step, arms.allowed_actions, arms.cql, two_fits):
        source = inspect.getsource(arm)
        assert "world" not in source and "PRICE" not in source and "value_of" not in source


def test_cql_reaches_its_minimum():
    N, r, T = arms.counts(make_notebook(300, seed=1))
    assert (arms.cql(None, N, r, T, 1e-6) == arms.allowed_actions(None, N, r, T, 0)).all()
    assert (arms.cql(None, N, r, T, 1e4) == arms.clone(None, N, r, T)).all()


def test_sail_cart_tables():
    import cart
    from sail_cart import BEST, GAMMA as gamma, always, score
    book = cart.make_notebook("random", 500, 7)
    N, r, T = cart.true_averages(cart.count_table(cart.make_notebook("random", 40000, 7)))
    every = arms.allowed_actions(None, N, r, T, 0, gamma=gamma)              # every sail logged, true averages
    assert abs(score(always(every)) - 100) < 1e-6 and abs(score(BEST) - 100) < 1e-6
    lines = np.arange(10)                                                    # taking lines out takes out exactly those
    assert cart.count_table(book)[0].sum() - cart.without(book, lines)[0].sum() == 10


def test_network_update():
    agent = iql.IQL(0, tau_V=0.9, sharpness=1.0)
    obs, action = iql.features(np.array([0, 3])), torch.tensor([[1], [0]])
    reward, ended = torch.tensor([[0.0], [0.1]]), torch.tensor([[0.0], [1.0]])
    seen = []
    agent._step = lambda i, loss: (agent.adam[i].zero_grad(), loss.backward(), seen.append(i))
    slow = [p.clone() for p in agent.q_slow.parameters()]
    agent.update(obs, action, reward, iql.features(np.array([1, 3])), ended)
    assert seen == [0, 2, 1]                                                # V, policy, Q
    assert all(p.grad is None for p in agent.q_slow.parameters())
    assert all(torch.equal(a, b) for a, b in zip(slow, agent.q_slow.parameters()))   # q itself did not move here
    with torch.no_grad():                                                   # the slopes by hand
        q, v = agent.q_slow(obs).gather(1, action), agent.v(obs)
        w = torch.where(q > v, 0.9, 0.1)
        target = reward + GAMMA * (1 - ended) * agent.v(iql.features(np.array([1, 3])))
        gq = 2 * (agent.q(obs).gather(1, action) - target)
        gv = -2 * w * (q - v)
        u = torch.exp(10.0 * (q - v)).clamp(max=100)
        gp = u * (torch.softmax(agent.policy(obs), 1) - torch.eye(ACTIONS)[action[:, 0]])
    assert torch.allclose(agent.v[-1].bias.grad, gv.mean(0), atol=1e-6)
    assert torch.allclose(agent.q[-1].bias.grad, (torch.eye(ACTIONS)[action[:, 0]] * gq).mean(0), atol=1e-6)
    assert torch.allclose(agent.policy[-1].bias.grad, gp.mean(0), atol=1e-6)


if __name__ == "__main__":
    tests = [(n, f) for n, f in list(globals().items()) if n.startswith("test_")]
    for name, test in tests:
        test()
        print("ok ", name)
    print(f"{len(tests)} tests passed")
