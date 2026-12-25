"""Tests for paddle_ball.py. Each one names the mistake it would catch."""
import math
import numpy as np
from bounce import rises, spring
from paddle_ball import CONTROL, G, HIGHEST, LIMIT, LOWEST, PaddleBall, PaddleBallBatch, Physics, exact_motion, spring_step


def test_first_step_by_hand():
    """Catches: a wrong sign, a wrong order of updates, a paddle that moves too far."""
    env = PaddleBall(h=0.025)                                 # two physics steps in one control step
    env.reset(seed=0)
    env.z = 1.0
    obs, reward, terminated, truncated, _ = env.step(0.4)
    z = 1.0 - 0.025 * (G * 0.025) - 0.025 * (2 * G * 0.025)
    assert np.allclose(obs, [z, -0.05 * G, 0.02])
    assert math.isclose(reward, 1 - abs(z + (0.05 * G) ** 2 / (2 * G) - 1) / 0.5)
    assert not terminated and not truncated


def test_free_fall_error_has_the_predicted_size():
    """Catches: an update rule that is not the one we think it is."""
    z, u, y = 1.0, 0.0, -9.0
    for _ in range(40):
        z, u, y = spring_step(z, u, y, 0.0, 0.01, 0.0, 0.0, "speed first")
    assert math.isclose(z - (1 - G * 0.4**2 / 2), -G * 0.01 * 0.4 / 2, rel_tol=1e-9)


def test_exact_world_against_the_formula():
    """Catches: a reference that is itself wrong."""
    fall = math.sqrt(2 / G)
    z, u, _ = exact_motion(np.ones(1), np.zeros(1), np.zeros(1), np.zeros(1), 1.8 * fall)
    assert np.allclose([z[0], u[0]], [0.64, 0.0])
    start = np.random.default_rng(0).uniform([0.4, -3, 0, -1], [1.2, 3, 0.4, 1], (1000, 4)).T
    whole = exact_motion(*start, 0.2)
    halves = exact_motion(*exact_motion(*start, 0.1), start[3], 0.1)
    assert np.allclose(whole, halves, atol=1e-7)              # one long jump equals two short ones


def test_smaller_steps_help():
    """Catches: an error that does not come from the step at all."""
    drops = np.linspace(0.5, 1.5, 201)
    worst = [np.abs(rises(spring(h, "speed first"), drops, h)[0] / drops - 0.64).max() for h in (0.004, 0.002, 0.001)]
    assert worst[0] > worst[1] > worst[2]


def no_bounce_gains_height(rule, h):
    heights = np.vstack([np.ones(1), rises(spring(h, rule), [1.0], h, 5)])
    return bool((np.diff(heights, axis=0) < 0).all())


def test_no_bounce_gains_height():
    """Catches: energy from nowhere."""
    assert no_bounce_gains_height("speed first", 0.001)


def test_same_seed_same_run():
    """Catches: random numbers drawn from somewhere else."""
    runs = []
    for _ in range(2):
        env = PaddleBall()
        first, _ = env.reset(seed=7)
        runs.append([first] + [env.step(math.sin(i))[0] for i in range(50)])
    assert np.array_equal(*runs)


def test_batch_equals_single():
    """Catches: balls that influence each other, and a batch whose physics differs."""
    actions = np.random.default_rng(1).uniform(-1.2, 1.2, (LIMIT + 10, 500))
    batch, singles = PaddleBallBatch(500), [PaddleBall() for _ in range(500)]
    batch.reset(seed=3)
    for i, env in enumerate(singles):
        env.reset()
        env.z = batch.z[i]
    for row in actions:
        obs, reward, _, truncated, info = batch.step(row)
        for i, env in enumerate(singles):
            one, one_reward, _, one_truncated, _ = env.step(row[i])
            assert np.array_equal(one, info["final_obs"][i] if truncated[i] else obs[i])
            assert one_reward == reward[i] and one_truncated == truncated[i]
            if one_truncated:
                env.reset()
                env.z = batch.z[i]


def test_the_time_limit():
    """Catches: an episode that is one step too long, or that calls a time limit a failure."""
    env = PaddleBall()
    env.reset(seed=0)
    flags = [env.step(0.0)[2:4] for _ in range(LIMIT)]
    assert flags == [(False, False)] * (LIMIT - 1) + [(False, True)]
    try:
        env.step(0.0)
    except RuntimeError:
        return
    raise AssertionError("a finished episode went on")


def test_bad_actions():
    """Catches: a broken policy that goes unnoticed because the physics accepts anything."""
    a, b = PaddleBall(), PaddleBall()
    a.reset(seed=0), b.reset(seed=0)
    assert np.array_equal(a.step(1.7)[0], b.step(1.0)[0])     # too large is cut, as documented
    for bad in (float("nan"), None, [0.1, 0.2], float("inf")):
        try:
            a.step(bad)
        except ValueError:
            continue
        raise AssertionError(f"{bad!r} was accepted")


def test_paddle_stays_between_its_stops():
    """Catches: a paddle that drifts through its stop."""
    batch = PaddleBallBatch(100, Physics("exact"))
    batch.reset(seed=0)
    random = np.random.default_rng(0)
    for _ in range(LIMIT - 1):
        batch.step(random.choice([-1.0, 1.0], 100))
        assert (batch.y >= LOWEST - 1e-12).all() and (batch.y <= HIGHEST + 1e-12).all()


if __name__ == "__main__":
    for name, test in list(globals().items()):
        if name.startswith("test_"):
            test()
            print("passed", name)
    print("\nThe same energy test on other rules:")
    for rule, h in (("move first", 0.001), ("move first", 0.0005), ("runge-kutta", 0.001)):
        print(f"   {rule}, h = {1000 * h} ms: {'passes' if no_bounce_gains_height(rule, h) else 'FAILS'}")
