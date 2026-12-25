"""Run: python test_dock.py. Checks the contract, the target rule and the exact values."""
import itertools

import numpy as np

import autoreset
import clock
from dock import (FERRY, GAMMA, PLANKS, Dock, Shift, TimeLimit, cut_share,
                  exact_values, move, plan_with_clock, td_target)


def raises(kind, call):
    try:
        call()
    except kind:
        return True
    return False


def start_at(env, plank):
    env.reset()
    inner = env
    while hasattr(inner, "env"):
        inner = inner.env
    inner.plank = plank
    return env


def test_contract():
    env = Dock()
    assert raises(RuntimeError, lambda: env.step(0))
    env.reset(seed=0)
    assert raises(ValueError, lambda: env.step(3))
    start_at(env, 4)
    assert env.step(2) == (FERRY, 30.0, True, False, {})
    assert raises(RuntimeError, lambda: env.step(0))


def test_limit_reports_truncated():
    env = start_at(TimeLimit(Dock(), 2), 4)
    assert env.step(1) == (4, 3.0, False, False, {})
    assert env.step(1) == (4, 3.0, False, True, {})
    assert raises(RuntimeError, lambda: env.step(1))
    env = start_at(TimeLimit(Dock(), 1), 4)
    assert env.step(2)[2:4] == (True, True)            # boards on the last step: both


def test_shift_reports_terminated():
    env = start_at(Shift(Dock(), 2), 4)
    assert env.step(1) == ((4, 1), 3.0, False, False, {})
    assert env.step(1) == ((4, 0), 3.0, True, False, {})
    assert raises(RuntimeError, lambda: env.step(1))


def test_target():
    assert td_target(3, False, 60, 0.95) == 60
    assert td_target(30, True, 999, 0.95) == 30


def simulate(limit, episodes, seed):
    rng, hits, seen = np.random.default_rng(seed), np.zeros((PLANKS, 3)), np.zeros((PLANKS, 3))
    env = TimeLimit(Dock(), limit)
    for k in range(episodes):
        obs, _ = env.reset(seed if k == 0 else None)
        over = False
        while not over:
            action = int(rng.integers(3))
            new, _, terminated, truncated, _ = env.step(action)
            seen[obs, action] += 1
            hits[obs, action] += truncated and not terminated
            obs, over = new, terminated or truncated
    return hits / seen


def test_cut_share():
    assert np.abs(simulate(6, 60_000, 3) - cut_share(6)).max() < 0.01


def best_plan_value(discount):
    """Independent check: try all 243 plans and solve each one's linear equations."""
    values = []
    for plan in itertools.product(range(3), repeat=PLANKS):
        A, b = np.eye(PLANKS), np.zeros(PLANKS)
        for plank, action in enumerate(plan):
            obs, b[plank], terminated = move(plank, action)
            if not terminated:
                A[plank, obs] -= discount[plank, action]
        values.append(np.linalg.solve(A, b))
    return np.max(values, axis=0)


def test_exact_values():
    for limit in (None, 4, 6, 11, 12, 50):
        c = np.zeros((PLANKS, 3)) if limit is None else cut_share(limit)
        assert np.allclose(exact_values(limit).max(1), best_plan_value(GAMMA * (1 - c)), atol=1e-8)
    assert np.allclose(exact_values()[4], [0.95**2 * 60, 60, 30])


def test_clock():
    V, act = plan_with_clock(6)
    # Independent check: all 3^6 action lists from each plank.
    for plank in range(PLANKS):
        best = 0
        for plan in itertools.product(range(3), repeat=6):
            here, total = plank, 0.0
            for action in plan:
                here, reward, terminated = move(here, action)
                total += reward
                if terminated:
                    break
            best = max(best, total)
        assert best == V[6, plank]
    assert act[1:, 4].tolist() == [2, 1, 1, 1, 1, 1] and V[6].mean() == 39
    assert clock.value_without_clock(1) == 30 and clock.value_without_clock(0) == 12


def test_batches():
    """Both reset rules must hand a careful learner the same kind of row."""
    for rule in ("next step", "same step"):
        batch = autoreset.Batch(3, 6, rule)
        obs, rng = batch.reset(1), np.random.default_rng(2)
        skip = np.zeros(3, bool)
        for _ in range(500):
            actions = rng.integers(3, size=3)
            new, reward, terminated, truncated, info = batch.step(actions)
            over = terminated | truncated
            last = np.where(info["final_obs"] >= 0, info["final_obs"], new)
            for i in range(3):
                if not skip[i]:
                    assert (last[i], reward[i], terminated[i]) == move(obs[i], actions[i])
                else:
                    assert reward[i] == 0 and not over[i]
            skip = over if rule == "next step" else np.zeros(3, bool)
            obs = new


if __name__ == "__main__":
    for name, test in list(globals().items()):
        if name.startswith("test_"):
            test()
            print("passed", name)
