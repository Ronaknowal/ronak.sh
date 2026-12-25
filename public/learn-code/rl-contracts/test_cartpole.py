"""Run: python test_cartpole.py. A copy of cartpole.py in another folder must pass too."""
import numpy as np

import cartpole as cp


def raises(kind, call):
    try:
        call()
    except kind:
        return True
    return False


def test_constants():
    assert (cp.GRAVITY, cp.CART_MASS, cp.POLE_MASS, cp.HALF_LENGTH) == (9.8, 1.0, 0.1, 0.5)
    assert (cp.PUSH, cp.TICK, cp.MAX_POSITION, cp.LIMIT, cp.START) == (10.0, 0.02, 2.4, 500, 0.05)
    assert abs(np.degrees(cp.MAX_ANGLE) - 12) < 1e-12


def test_hand_traced_step():
    # At rest and upright, push right: pull = 10/1.1; spin change = -pull/(0.5 (4/3 - 0.1/1.1))
    # = -600/41; speed change = pull + 0.05 (600/41)/1.1 = 400/41. Positions use the old speeds.
    new = cp.advance(np.zeros(4), 1)
    assert np.allclose(new, [0, 0.02 * 400 / 41, 0, -0.02 * 600 / 41], atol=1e-14)
    assert np.allclose(cp.advance(np.zeros(4), 0), -new, atol=1e-14)      # mirror image
    again = cp.advance(new, 1)
    assert np.allclose(again[[0, 2]], 0.02 * new[[1, 3]], atol=1e-14)


def test_energy():
    """Without a push the exact motion keeps its energy; ours must approach that
    as the tick shrinks. This checks the equations, not only the arithmetic."""
    def energy(s):
        x, v, a, w = s
        m, half, total = cp.POLE_MASS, cp.HALF_LENGTH, cp.TOTAL_MASS
        return (0.5 * total * v**2 + m * half * v * w * np.cos(a)
                + 0.5 * (4 / 3) * m * half**2 * w**2 + m * cp.GRAVITY * half * np.cos(a))
    old_push, old_tick, drift = cp.PUSH, cp.TICK, []
    try:
        cp.PUSH = 0.0
        for tick in (1e-3, 1e-4):
            cp.TICK, s = tick, np.array([0, 0.3, 0.4, -0.5])
            start = energy(s)
            for _ in range(round(0.5 / tick)):
                s = cp.advance(s, 1)
            drift.append(abs(energy(s) - start))
    finally:
        cp.PUSH, cp.TICK = old_push, old_tick
    assert drift[1] < 1e-3 and 8 < drift[0] / drift[1] < 12               # first order


def test_endings():
    env = cp.CartPole(limit=3)
    env.reset(seed=1)
    flags = [env.step(k % 2)[2:4] for k in range(3)]
    assert flags == [(False, False), (False, False), (False, True)]       # only stopped
    assert raises(RuntimeError, lambda: env.step(0))
    env = cp.CartPole()
    env.reset(seed=1)
    steps, terminated = 0, False
    while not terminated:
        obs, reward, terminated, truncated, _ = env.step(1)
        steps += 1
        assert reward == 1.0 and not truncated
    assert steps < 15 and abs(obs[2]) > cp.MAX_ANGLE                      # fell
    env = cp.CartPole(limit=steps)                                        # both at once
    env.reset(seed=1)
    for _ in range(steps):
        last = env.step(1)
    assert last[2] and last[3]
    edge = np.zeros((4, 4))
    edge[:, 0] = [2.4, 2.41, -2.4, -2.41]
    assert cp.fallen(edge).tolist() == [False, True, False, True]         # "exceeds"


def test_refusals():
    env = cp.CartPole()
    assert raises(RuntimeError, lambda: env.step(0))                      # no reset yet
    env.reset(seed=0)
    for bad in (2, -1, 0.5, None, "1"):
        assert raises(ValueError, lambda: env.step(bad))
    batch = cp.CartPoleBatch(2)
    batch.reset(seed=0)
    for bad in ([0], [0, 2], [[0, 1]]):
        assert raises(ValueError, lambda: batch.step(bad))
    assert raises(ValueError, lambda: cp.CartPole(limit=0))


def test_seeds():
    env = cp.CartPole()
    first, second = env.reset(seed=5)[0], env.reset()[0]
    assert np.array_equal(first, env.reset(seed=5)[0]) and not np.array_equal(first, second)
    assert np.array_equal(second, env.reset()[0])                         # the whole stream repeats
    assert np.abs(first).max() <= 0.05


def test_batch_equals_single():
    rng, batch = np.random.default_rng(3), cp.CartPoleBatch(6, limit=30)
    batch.reset(seed=4)
    singles = [cp.CartPole(limit=30) for _ in range(6)]
    for env, state in zip(singles, batch.state):
        env.reset()
        env.state = state.copy()
    for _ in range(200):
        actions = rng.integers(2, size=6)
        obs, reward, terminated, truncated, _ = batch.step(actions)
        for i, env in enumerate(singles):
            o, r, te, tr, _ = env.step(int(actions[i]))
            assert np.array_equal(o, obs[i]) and (r, te, tr) == (reward[i], terminated[i], truncated[i])
        over = terminated | truncated
        if over.any():
            assert raises(RuntimeError, lambda: batch.step(actions))
            kept = batch.state[~over].copy()
            batch.reset(mask=over)
            assert np.array_equal(kept, batch.state[~over])               # others untouched
            for i in np.flatnonzero(over):
                singles[i].reset()
                singles[i].state = batch.state[i].copy()


if __name__ == "__main__":
    for name, test in list(globals().items()):
        if name.startswith("test_"):
            test()
            print("passed", name)
