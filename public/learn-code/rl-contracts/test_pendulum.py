"""Run: python test_pendulum.py. A copy of pendulum.py in another folder must pass too."""
import math

import numpy as np

import pendulum as pd


def raises(kind, call):
    try:
        call()
    except kind:
        return True
    return False


def test_constants():
    assert (pd.GRAVITY, pd.MASS, pd.LENGTH, pd.TICK) == (10.0, 1.0, 1.0, 0.05)
    assert (pd.MAX_SPEED, pd.MAX_TORQUE, pd.LIMIT) == (8.0, 2.0, 200)
    assert (pd.START_ANGLE, pd.START_SPEED) == (math.pi, 1.0)


def test_hand_traced_steps():
    # Level rod at rest, torque 2: push = 15 + 6 = 21, speed 1.05, angle moves by 0.0525.
    state, reward = pd.advance([math.pi / 2, 0.0], 2.0)
    assert np.allclose(state, [math.pi / 2 + 0.0525, 1.05], atol=1e-14)
    assert np.isclose(reward, -(math.pi**2 / 4 + 0.004), atol=1e-14)        # state before the step
    state, reward = pd.advance([0.0, 0.0], 5.0)                             # clipped to 2
    assert np.allclose(state, [0.015, 0.3]) and np.isclose(reward, -0.004)
    state, _ = pd.advance([math.pi / 2, 7.9], 2.0)                          # speed clipped to 8
    assert state[1] == 8.0 and np.isclose(state[0], math.pi / 2 + 0.4)
    assert np.isclose(pd.advance([2 * math.pi + 0.1, 0.0], 0.0)[1], -0.01)  # wrapped in the reward


def test_reward_bounds():
    worst = -(math.pi**2 + 6.4 + 0.004)
    rng = np.random.default_rng(0)
    states = np.column_stack([rng.uniform(-20, 20, 10_000), rng.uniform(-8, 8, 10_000)])
    reward = pd.advance(states, rng.uniform(-2, 2, 10_000))[1]
    assert worst <= reward.min() and reward.max() <= 0


def test_energy():
    """Without torque the exact motion keeps speed^2/6 + 5 cos(angle). Ours must
    approach that as the tick shrinks."""
    old, drift = pd.TICK, []
    try:
        for tick in (1e-3, 1e-4):
            pd.TICK, s = tick, np.array([1.0, 0.5])
            start, worst = s[1] ** 2 / 6 + 5 * np.cos(s[0]), 0.0
            for _ in range(round(1 / tick)):
                s, _ = pd.advance(s, 0.0)
                worst = max(worst, abs(s[1] ** 2 / 6 + 5 * np.cos(s[0]) - start))
            drift.append(worst)
    finally:
        pd.TICK = old
    assert drift[1] < 1e-2 and 8 < drift[0] / drift[1] < 12


def test_only_truncated():
    env = pd.Pendulum()
    env.reset(seed=1)
    flags = [env.step(2.0)[2:4] for _ in range(200)]
    assert flags[:-1] == [(False, False)] * 199 and flags[-1] == (False, True)
    assert raises(RuntimeError, lambda: env.step(0.0))
    env = pd.Pendulum(limit=None)
    env.reset(seed=1)
    assert not any(any(env.step(0.0)[2:4]) for _ in range(1000))


def test_refusals():
    env = pd.Pendulum()
    assert raises(RuntimeError, lambda: env.step(0.0))
    env.reset(seed=0)
    for bad in (float("nan"), float("inf"), [0.0, 1.0], []):
        assert raises(ValueError, lambda: env.step(bad))
    assert env.step([1.0])[0].shape == (3,)                                 # shape (1,) is fine
    batch = pd.PendulumBatch(3)
    batch.reset(seed=0)
    for bad in (0.0, [0.0, 0.0], [[0.0, 0.0, 0.0]], [0.0, 0.0, float("nan")]):
        assert raises(ValueError, lambda: batch.step(bad))
    assert raises(ValueError, lambda: pd.Pendulum(limit=0))


def test_seeds_and_starts():
    env = pd.Pendulum()
    first, second = env.reset(seed=5)[0], env.reset()[0]
    assert np.array_equal(first, env.reset(seed=5)[0]) and np.array_equal(second, env.reset()[0])
    assert not np.array_equal(first, second)
    batch = pd.PendulumBatch(20_000)
    obs, _ = batch.reset(seed=2)
    assert np.abs(batch.state[:, 0]).max() <= math.pi and np.abs(batch.state[:, 1]).max() <= 1
    assert np.abs(batch.state.mean(0)).max() < 0.05
    assert np.allclose(obs[:, 0] ** 2 + obs[:, 1] ** 2, 1, atol=1e-6)


def test_batch_equals_single():
    rng, batch = np.random.default_rng(3), pd.PendulumBatch(4, limit=30)
    batch.reset(seed=4)
    singles = [pd.Pendulum(limit=30) for _ in range(4)]
    for env, state in zip(singles, batch.state):
        env.reset()
        env.state = state.copy()
    for t in range(100):
        torque = rng.uniform(-3, 3, 4)
        obs, reward, terminated, truncated, _ = batch.step(torque[:, None] if t % 2 else torque)
        for i, env in enumerate(singles):
            o, r, te, tr, _ = env.step(torque[i])
            assert np.array_equal(o, obs[i]) and (r, te, tr) == (reward[i], terminated[i], truncated[i])
        over = truncated | (np.arange(4) == t % 7)       # also restart some early
        kept = batch.state[~over].copy()
        if truncated.any():
            assert raises(RuntimeError, lambda: batch.step(torque))
        batch.reset(mask=over)
        assert np.array_equal(kept, batch.state[~over])
        for i in np.flatnonzero(over):
            singles[i].reset()
            singles[i].state = batch.state[i].copy()


if __name__ == "__main__":
    for name, test in list(globals().items()):
        if name.startswith("test_"):
            test()
            print("passed", name)
