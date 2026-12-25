"""Run: python test_rooms.py. A copy of rooms.py in another folder must pass too."""
import numpy as np

import rooms as rm


def raises(kind, call):
    try:
        call()
    except kind:
        return True
    return False


def test_constants():
    assert (rm.ROOMS, rm.KEEP, rm.EFFORT, rm.MAX_ACTION) == (4, 0.9, 0.5, 1.0)
    assert (rm.START, rm.LIMIT, rm.GAMMA) == (2.0, 20, 0.9)


def test_hand_traced_step():
    # Squares 4, 1, 0, 1 and actions -1, 0.5, 0, 3 (clipped to 1): mean of 4.5, 1.125, 0, 1.5.
    state, reward = rm.advance([2.0, -1.0, 0.0, -1.0], [-1.0, 0.5, 0.0, 3.0])
    assert np.allclose(state, [0.8, -0.4, 0.0, 0.1]) and np.isclose(reward, -1.78125)


def test_only_truncated_at_the_limit():
    env = rm.Rooms(limit=3)
    env.reset(seed=1)
    flags = [env.step(np.zeros(4))[2:4] for _ in range(3)]
    assert flags == [(False, False), (False, False), (False, True)]
    assert raises(RuntimeError, lambda: env.step(np.zeros(4)))


def test_last_observation_belongs_to_the_old_episode():
    env = rm.Rooms(limit=1)
    first, _ = env.reset(seed=1)
    last = env.step(np.zeros(4))[0]
    assert np.allclose(last, 0.9 * first)


def test_blur_touches_only_the_reading():
    clean, blurred = rm.RoomsBatch(4000), rm.RoomsBatch(4000, blur=2.0)
    clean.reset(seed=3), blurred.reset(seed=3)
    a = np.random.default_rng(0).uniform(-1, 1, (4000, 4))
    s0, r0, *_ = clean.step(a)
    s1, r1, _, _, info = blurred.step(a)
    assert np.array_equal(s0, s1) and np.array_equal(r0, info["clean_reward"])
    assert abs((r1 - r0).mean()) < 0.1 and abs((r1 - r0).std() - 2) < 0.07


def test_seed_repeats():
    a, b = rm.Rooms(), rm.Rooms()
    assert np.array_equal(a.reset(seed=5)[0], b.reset(seed=5)[0])
    assert not np.array_equal(a.reset()[0], b.reset(seed=5)[0])


def test_exact_value_of_the_rule():
    # Without limits and cuts, the rule -k*s is worth -cost_factor * s^2 per room.
    k, s = 0.4, np.full((1, 4), 0.7)
    cost_factor = (1 + 0.5 * k * k) / (1 - 0.9 * (0.9 - k) ** 2)
    total, fade = 0.0, 1.0
    for _ in range(200):
        s, r = rm.advance(s, -k * s)
        total, fade = total + fade * r[0], fade * 0.9
    assert np.isclose(total, -cost_factor * 0.49)


def test_bad_input_is_refused():
    env = rm.Rooms()
    env.reset(seed=0)
    for bad in ([0.0], [0.0, 0.0, 0.0, float("nan")], []):
        assert raises(ValueError, lambda: env.step(bad))
    assert raises(ValueError, lambda: rm.Rooms(limit=0)) and raises(ValueError, lambda: rm.Rooms(blur=-1))


if __name__ == "__main__":
    for name, test in list(globals().items()):
        if name.startswith("test_"):
            test()
            print("passed", name)
