"""Checks for ppo.py, many_ppo.py and request_hour.py.   python test_ppo.py"""
import copy
import math
import pathlib
from dataclasses import replace

import numpy as np
import torch

import request_hour as hour
from many_ppo import train_many
from ppo import (CARTPOLE, PENDULUM, Aimer, Chooser, adapt, collect, gae, make, network, policy_loss,
                 start_weights, tensor, train, update, value_loss)

torch.set_default_dtype(torch.float64)


def slope_of(function, x):
    x = torch.tensor(float(x), requires_grad=True)
    return float(torch.autograd.grad(function(x), x)[0])


def test_six_cases():
    s = CARTPOLE
    silent = {(1, 1.3), (-1, 0.7)}                # the only two of the six
    for advantage in (1, -1):
        for ratio in (0.7, 1.0, 1.3):
            f = lambda r: policy_loss(r[None], torch.tensor([float(advantage)]), 0, 0, s)
            want = 0 if (advantage, ratio) in silent else -advantage
            assert slope_of(f, ratio) == want
            assert bool(hour.silent(np.array(ratio), np.array(advantage), 0.2)) == (want == 0)


def test_value_clip_goes_flat():
    s = replace(PENDULUM, clip_value=True)
    f = lambda v: value_loss(v[None], torch.tensor([-40.0]), torch.tensor([-60.0]), s)
    assert abs(slope_of(f, -40.1) - 2 * 19.9) < 1e-9 and slope_of(f, -40.3) == 0


def small_batch(seed=0, aimer=False):
    rng = np.random.default_rng(seed)
    n_obs, n_out = (3, 1) if aimer else (4, 2)
    policy = (Aimer if aimer else Chooser)(start_weights(rng, [n_obs, 8, n_out], 1.0, "orthogonal"))
    critic = network(start_weights(rng, [n_obs, 8, 1], 1.0, "orthogonal"))
    obs = tensor(rng.standard_normal((64, n_obs)))
    with torch.no_grad():
        out = policy(obs)
        action = tensor(policy.draw(out, rng))
        value = critic(obs)[:, 0]
        advantage = tensor(rng.standard_normal(64))
    batch = (obs, action, out, policy.log_prob(out, action), value, advantage, value + advantage)
    weights = [*policy.parameters(), *critic.parameters()]
    return policy, critic, torch.optim.Adam(weights, lr=1e-2, eps=1e-5), batch


def test_first_step_is_the_plain_policy_gradient():
    for aimer in (False, True):
        policy, _, _, (obs, action, old, old_log_prob, _, advantage, _) = small_batch(aimer=aimer)
        weights = list(policy.parameters())
        ratio = (policy.log_prob(policy(obs), action) - old_log_prob).exp()
        a = torch.autograd.grad(policy_loss(ratio, advantage, None, 0, CARTPOLE), weights)
        b = torch.autograd.grad(-(policy.log_prob(policy(obs), action) * advantage).mean(), weights)
        assert all(torch.allclose(x, y, atol=1e-12) for x, y in zip(a, b))


def test_frozen_parts_and_first_ratio():
    for aimer in (False, True):
        policy, critic, optimiser, batch = small_batch(aimer=aimer)
        before = [x.clone() for x in batch]
        log = update(policy, critic, optimiser, batch, 1.0, replace(CARTPOLE, batch_size=16),
                     np.random.default_rng(0))
        assert all(torch.equal(x, y) for x, y in zip(before, batch))
        assert log["first_ratio"] < 1e-12 and log["steps"] == 40 and log["max_ratio"] > 1.05


def test_stop_keeps_the_step_that_crossed():
    policy, critic, optimiser, batch = small_batch()
    s = replace(CARTPOLE, batch_size=16, stop_kl=1e-6)
    log = update(policy, critic, optimiser, batch, 1.0, s, np.random.default_rng(0))
    assert log["steps"] == 4 and log["kl"] > s.stop_kl


def test_kl_and_entropy():
    old, new = torch.tensor([[0.5, 0.5]]).log(), torch.tensor([[0.9, 0.1]]).log()
    chooser = small_batch()[0]
    assert abs(float(chooser.kl(old, new)) - math.log(0.5 / math.sqrt(0.09))) < 1e-12
    aimer = small_batch(aimer=True)[0]            # the bell-curve formula against a sum over a grid
    x = torch.linspace(-15, 15, 300_001)
    a, b = torch.tensor([[0.3, -0.2]]), torch.tensor([[-0.4, 0.25]])
    pa, pb = (aimer.log_prob(q.expand(len(x), 2), x) for q in (a, b))
    dx = float(x[1] - x[0])
    assert abs(float((pa.exp() * (pa - pb)).sum() * dx - aimer.kl(a, b))) < 1e-8
    assert abs(float(-(pa.exp() * pa).sum() * dx - aimer.entropy(a))) < 1e-8


def test_two_masks():
    reward, value, after = np.ones((3, 1)), np.full((3, 1), 5.0), np.full((3, 1), 7.0)
    no, yes = np.zeros((3, 1)), np.array([[0.0], [1.0], [0.0]])
    ran_out = gae(reward, value, after, no, no, 0.5, 1.0)[:, 0]
    ended = gae(reward, value, after, yes, no, 0.5, 1.0)[:, 0]
    cut = gae(reward, value, after, no, yes, 0.5, 1.0)[:, 0]
    assert np.allclose(ran_out, [-0.875, -0.75, -0.5])
    assert np.allclose(ended, [-0.5 - 2.0, -4.0, -0.5])           # the value after an end is gone
    assert np.allclose(cut, [-0.75, -0.5, -0.5])                  # kept, but the sum stops
    assert not np.allclose(ended, cut) and not np.allclose(cut, ran_out)


def test_next_observation_is_the_old_episode():
    env, to_env = make("cartpole", 4)
    policy = Chooser(start_weights(np.random.default_rng(0), [4, 8, 2], 0.01, "orthogonal"))
    obs, _ = env.reset(seed=0)
    rows, _ = collect(env, to_env, obs, policy, 200, np.random.default_rng(1))
    seen, _, _, after, terminated, truncated = rows
    over = (terminated | truncated)[:-1]
    assert over.any() and np.allclose(after[:-1][~over], seen[1:][~over])
    assert not np.isclose(after[:-1][over], seen[1:][over]).all(1).any()
    assert (np.abs(after[terminated][:, 2]) > 0.2).any()


def test_penalty_finds_the_exact_answer():
    by_style = np.array([-0.3, -0.9, 2.1])
    for c_pen in (2, 5):
        exact = hour.penalty_answer(c_pen, hour.OLD, by_style)
        assert abs(exact.sum() - 1) < 1e-9
        assert np.allclose(hour.climb(20_000, "penalty", c_pen), exact, atol=1e-6)
    assert [adapt(1, x, 0.01) for x in (0.006, 0.0067, 0.015, 0.016)] == [0.5, 1, 1, 2]


def test_orthogonal_start():
    layers = start_weights(np.random.default_rng(0), [3, 64, 64, 1], 0.01, "orthogonal")
    a, b, c = (w for w, _ in layers)
    assert np.allclose(a.T @ a, 2 * np.eye(3)) and np.allclose(b @ b.T, 2 * np.eye(64))
    assert np.allclose(c @ c.T, 1e-4)


def test_many_runs_equal_single_runs():
    changes = (dict(), dict(objective="penalty", clip_value=True, start="default", decay=False,
                            reward_scale=1.0, max_norm=None), dict(objective="none", normalise=False))
    for change in changes:
        s = replace(PENDULUM, updates=2, epochs=2, **change)
        table, (actor, _, critic) = train_many(s, [3, 4], test_every=2)
        logs, policy, one_critic = train(s, 4, test_every=2)
        for name in ("kl", "clip_fraction", "silent", "max_ratio", "explained", "c_pen"):
            assert np.allclose([log[name] for log in logs], table[name][:, 1], atol=1e-9), name
        assert abs(logs[-1]["evaluation"] - table["evaluation"][0, 1]) < 1e-6
        assert torch.allclose(policy.net[0].weight, actor[0][1].T, atol=1e-10)
        assert torch.allclose(one_critic[4].weight, critic[4][1].T, atol=1e-10)


def test_shared_files_are_copies():
    here = pathlib.Path(__file__).resolve().parent
    for name in ("cartpole.py", "pendulum.py"):
        original = here.parent / "rl-contracts" / name
        if original.exists():                     # only in the site's own folder tree
            assert original.read_bytes() == (here / name).read_bytes()


if __name__ == "__main__":
    for name, test in list(globals().items()):
        if name.startswith("test_"):
            test()
            print("passed", name[5:].replace("_", " "))
