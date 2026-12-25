"""Checks for the programs in this folder.   python test_policy_gradients.py

Each important rule is tested twice: the right version must pass, and the usual
wrong version must be caught.
"""
import math

import numpy as np
import torch

import a2c
from a2c import (GaussianPolicy, SoftmaxPolicy, collect_episodes, collect_piece,
                 n_step_targets, network, tensor, update)
from cartpole import CartPoleBatch, advance
from corridors import EAST, MIDDLE, WEST, WEST_END, Corridors, exact, settles, spread
from no_hill import round_trip
from one_decision import score_gaussian, score_softmax, slope, softmax
from reinforce import gradient_estimate, play_episode, rewards_to_go


def test_corridor_moves():
    env = Corridors()
    env.reset(seed=0)
    env.place = WEST
    seen, places = [], []
    for action in (0, 0, 1, 1):                    # wrong, back, east, dock
        obs, reward, terminated, truncated, _ = env.step(action)
        seen.append((obs, reward, terminated, truncated))
        places.append(env.place)
    assert places == [WEST_END, WEST, MIDDLE, MIDDLE]
    assert seen[0] == ("end wall", -1.0, False, False)
    assert seen[3][2] and not seen[3][3]
    env = Corridors(limit=6)
    env.reset(seed=0)
    env.place = EAST
    flags = [env.step(1)[2:4] for _ in range(6)]   # always east: never home
    assert flags == [(False, False)] * 5 + [(False, True)]


def test_corridor_values():
    for p in (0.2, 0.5, 0.8):
        for gamma in (0.7, 0.9, 1.0):
            for share in (0.5, 0.8):
                e, theta, h = exact(p, gamma, share), math.log(p / (1 - p)), 1e-6
                J = lambda x: exact(1 / (1 + math.exp(-x)), gamma, share)["J"]
                assert abs((J(theta + h) - J(theta - h)) / (2 * h) - e["gradient"]) < 1e-5
                v = p * e["q_right"][0] + (1 - p) * e["q_wrong"][0]
                assert abs(v - e["v"][0]) < 1e-12
    assert abs(settles("gradient", 1.0) - 2 / 3) < 1e-9
    assert exact(0.9, 0.9)["gradient"] != exact(0.9, 0.9)["without"]


def test_estimates_average_to_the_gradient():
    env, rng = Corridors(), np.random.default_rng(1)
    env.reset(seed=2)
    p, gamma = 0.3, 0.9
    rows = []
    for _ in range(20_000):
        episode = play_episode(env, math.log(p / (1 - p)), rng)
        rows.append([gradient_estimate(*episode, gamma=gamma),
                     gradient_estimate(*episode, gamma=gamma, weight="whole return"),
                     gradient_estimate(*episode, gamma=gamma, outer=False)])
    rows = np.array(rows)
    error = rows.std(0) / math.sqrt(len(rows))
    truth = exact(p, gamma)
    aim = np.array([truth["gradient"], truth["gradient"], truth["without"]])
    assert (abs(rows.mean(0) - aim) < 4 * error).all()
    assert abs(rows[:, 2].mean() - truth["gradient"]) > 4 * error[2]   # the other update
    for weight in ("whole return", "reward to go", "reward to go - v", "one-step target - v"):
        assert abs(spread(weight)[0] - 1.2) < 1e-9


def test_scores():
    theta = np.array([0.3, -1.0, 0.7, 0.1])
    for a in range(4):
        assert np.allclose(score_softmax(theta, a), slope(lambda t: math.log(softmax(t)[a]), theta))
    log_density = lambda t: -t[1] - 0.5 * ((0.4 - t[0]) / math.exp(t[1])) ** 2
    assert np.allclose(score_gaussian(1.2, -0.3, 0.4), slope(log_density, [1.2, -0.3]))


def test_no_hill():
    assert abs(round_trip(0.5, True).sum()) < 1e-6
    square = (1 / (1 + math.exp(-1)) - 1 / (1 + math.exp(1))) ** 2
    assert abs(round_trip(0.5, False).sum() - 0.5 * square) < 1e-6


def targets_with_a_loop(reward, terminated, truncated, value_next, gamma):
    """The rule in words, one entry at a time: k rewards, then maybe a value."""
    n, N = reward.shape
    out = np.zeros((n, N))
    for i in range(N):
        for t in range(n):
            total, k = 0.0, t
            while True:
                total += gamma ** (k - t) * reward[k, i]
                if terminated[k, i] or truncated[k, i] or k == n - 1:
                    break
                k += 1
            keep = 0.0 if terminated[k, i] else 1.0
            out[t, i] = total + gamma ** (k - t + 1) * keep * value_next[k, i]
    return out


def test_n_step_targets():
    # four environments: ended, cut, both flags at once, ran out
    reward = np.ones((3, 4))
    terminated = np.zeros((3, 4), bool)
    truncated = np.zeros((3, 4), bool)
    terminated[1, 0] = truncated[1, 1] = terminated[1, 2] = truncated[1, 2] = True
    value = np.full((3, 4), 10.0)
    value[2] = 20.0
    G = n_step_targets(reward, terminated, truncated, value, 0.5)
    assert np.allclose(G[:, 0], [1.5, 1.0, 11.0])      # ended: nothing after step 1
    assert np.allclose(G[:, 1], [4.0, 6.0, 11.0])      # cut: 10 is kept
    assert np.allclose(G[:, 2], G[:, 0])               # both: the end decides
    assert np.allclose(G[:, 3], [4.25, 6.5, 11.0])     # ran out: the last value is kept
    rng = np.random.default_rng(0)
    for _ in range(300):
        n, N = rng.integers(1, 8), rng.integers(1, 4)
        case = (rng.normal(size=(n, N)), rng.random((n, N)) < 0.2, rng.random((n, N)) < 0.2,
                rng.normal(size=(n, N)), 0.9)
        assert np.allclose(n_step_targets(*case), targets_with_a_loop(*case))
    # three usual faults give other numbers
    assert not np.allclose(n_step_targets(reward, terminated | truncated, truncated, value, 0.5), G)
    assert not np.allclose(n_step_targets(reward, terminated, truncated & False, value, 0.5), G)
    restarted = value.copy()
    restarted[1, 1] = 3.0                              # value of the NEXT episode's start
    assert not np.allclose(n_step_targets(reward, terminated, truncated, restarted, 0.5), G)
    # adding gamma V to the reward at a cut and then calling it an end is the same
    folded = reward + 0.5 * value * (truncated & ~terminated)
    assert np.allclose(n_step_targets(folded, terminated | truncated, truncated, value, 0.5), G)


def test_piece_keeps_the_true_last_observation():
    torch.manual_seed(0)
    env = CartPoleBatch(2, limit=3)
    obs, _ = env.reset(seed=0)
    policy, critic = SoftmaxPolicy(4, 2), network(4, 1)
    piece, _ = collect_piece(env, obs, policy, critic, 6)
    assert piece["truncated"][2].all() and piece["truncated"][5].all()
    last = advance(piece["obs"][2], piece["action"][2])
    value = critic(tensor(last)).squeeze(-1).detach().numpy()
    assert np.allclose(piece["value_next"][2], value, atol=1e-5)
    start = critic(tensor(piece["obs"][3])).squeeze(-1).detach().numpy()
    assert not np.allclose(piece["value_next"][2], start, atol=1e-5)


def test_episodes():
    torch.manual_seed(0)
    env = CartPoleBatch(3, limit=5)
    env.reset(seed=0)
    policy, critic = SoftmaxPolicy(4, 2), network(4, 1)
    ep, G, cut = collect_episodes(env, policy, None, 0.5)
    assert cut.all() and ep["mask"].all() and np.allclose(G[:, 0], [1.9375, 1.875, 1.75, 1.5, 1])
    ep, G, cut = collect_episodes(env, policy, critic, 0.5)
    last = critic(tensor(advance(ep["obs"][4], ep["action"][4]))).squeeze(-1).detach().numpy()
    assert np.allclose(G[4], 1 + 0.5 * last, atol=1e-5)
    assert rewards_to_go([], 1.0) == [] and rewards_to_go([3.0], 1.0) == [3.0]


def test_update_direction_and_separation():
    torch.manual_seed(0)
    obs, action = np.zeros((1, 4)), np.array([1])
    for make, act in ((lambda: SoftmaxPolicy(4, 2), action), (lambda: GaussianPolicy(4), np.array([0.7]))):
        policy = make()
        opt = [torch.optim.SGD(policy.parameters(), lr=0.1)]
        before = policy(tensor(obs)).log_prob(tensor(act)).item()
        update(policy, None, opt, obs, act, np.array([2.0]), 0.0)
        after = policy(tensor(obs)).log_prob(tensor(act)).item()
        assert after > before                                    # a good outcome: likelier
        update(policy, None, opt, obs, act, np.array([-9.0]), 0.0)
        assert policy(tensor(obs)).log_prob(tensor(act)).item() < after       # a bad one
    # with c_v = 0 the critic must receive no gradient at all from the policy's part
    policy, critic = SoftmaxPolicy(4, 2), network(4, 1)
    opt = [torch.optim.SGD(net.parameters(), lr=0.0) for net in (policy, critic)]
    update(policy, critic, opt, obs, action, np.array([2.0]), None, c_v=0.0)
    assert all(q.grad.abs().sum() == 0 for q in critic.parameters())
    value = critic(tensor(obs)).squeeze(-1)                                   # the faulty version
    (-(policy(tensor(obs)).log_prob(tensor(action)) * (2.0 - value))).sum().backward()
    assert any(q.grad.abs().sum() > 0 for q in critic.parameters())


def test_same_seed_same_run():
    logs = [a2c.train(arm, 0.003, 3, steps=400, checks=1)[0] for arm in ("a2c", "critic") for _ in "ab"]
    assert logs[0] == logs[1] and logs[2] == logs[3]


if __name__ == "__main__":
    tests = [(name, f) for name, f in list(globals().items()) if name.startswith("test_")]
    for name, f in tests:
        f()
        print("ok  ", name)
    print(f"{len(tests)} checks passed")
