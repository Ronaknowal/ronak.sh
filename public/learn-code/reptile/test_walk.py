"""Tests of the walk. Run: python -m pytest -q test_walk.py"""
import hashlib

import numpy as np
import pytest
import torch

import series
import sine_tasks as st
import train_walk as tw


def setting(dtype=torch.float64, steps=2, tasks=7, seed=3):
    g = np.random.default_rng(seed)
    A, b = st.sample_tasks(g, (2, tasks))
    x, y = (st.tensor(v, dtype).view(2, tasks, steps, 10, 1).permute(2, 0, 1, 3, 4) for v in st.sample_points(g, A, b, 10 * steps))
    theta = [p.detach() for p in st.init_params([1, 2], dtype=dtype)]
    return theta, list(x), list(y)


def apart(u, v):
    return max(float((p - q).abs().max()) for p, q in zip(u, v))


def test_the_shared_program_is_unchanged():
    for file, sha in (("sine_tasks.py", "85df90875d1d28720cf31999053509d2a28676d5143027bba47fc9d6d54aafc2"),
                      ("test_sine_tasks.py", "6283d186702eb063ac389fe71324e6e282449e9a63b946094b4d916759af212a")):
        assert hashlib.sha256(open(file, "rb").read()).hexdigest() == sha


def test_one_step_is_joint_training():
    theta, x, y = setting(steps=1)
    tw.WALK["one"] = 1
    walk = tw.outer_slope("one", theta, x, y, 0.3)
    assert apart(walk, tw.slope(st.spread(theta, 7), x[0], y[0])) < 1e-12


@pytest.mark.parametrize("alpha", [0.01, 0.3])
def test_walk_is_joint_slope_plus_first_order_slopes(alpha):
    theta, x, y = setting(steps=4)
    start = st.spread(theta, 7)
    total = tw.slope(start, x[0], y[0])
    for j in range(1, 4):                       # first-order MAML with j inner steps, scored on batch j + 1
        phi = [p.detach().requires_grad_() for p in start]
        for i in range(j):
            phi = [p.detach().requires_grad_() for p in st.step(phi, [alpha] * 6, x[i], y[i], st.task_loss, False)]
        total = [a + b for a, b in zip(total, tw.slope(phi, x[j], y[j]))]
    walk = [4 * w for w in tw.outer_slope("reptile5", theta, x, y, alpha)]
    assert apart(walk, total) < 1e-9 * max(1.0, max(float(t.abs().max()) for t in total))


def test_maml_and_first_order_agree_with_the_shared_program():
    theta, x, y = setting()
    for arm, second in (("maml", True), ("first", False)):
        p = [q.clone().requires_grad_() for q in theta]
        st.task_loss(st.adapt(p, x[0], y[0], 0.01, 1, second), x[1], y[1]).mean(1).sum().backward()
        ours = [g.mean(1, keepdim=True) for g in tw.outer_slope(arm, theta, x, y, 0.01)]
        assert apart(ours, [q.grad for q in p]) < 1e-12


def test_other_task_control_uses_the_neighbours_step():
    theta, x, y = setting()
    start = st.spread(theta, 7)
    g1 = tw.slope(start, x[0], y[0])
    moved = [torch.stack([s[:, i] - 0.01 * g[:, (i - 1) % 7] for i in range(7)], 1) for s, g in zip(start, g1)]
    g2 = tw.slope(moved, x[1], y[1])
    assert apart(tw.outer_slope("other", theta, x, y, 0.01), [(a + b) / 2 for a, b in zip(g1, g2)]) < 1e-12


def test_adam_is_pytorchs_adam():
    theta, x, y = setting(dtype=torch.float32)
    p = [q.clone().requires_grad_() for q in theta]
    theirs, ours, adam = torch.optim.Adam(p, lr=0.003), theta, tw.Adam(theta, 0.003)
    for i in range(5):
        g = [torch.sin(q + i) for q in theta]
        for q, d in zip(p, g):
            q.grad = d
        theirs.step()
        ours = adam.step(ours, g)
    assert apart(ours, [q.detach() for q in p]) < 1e-6


def test_every_arm_meets_the_same_tasks_and_batches():
    two, five = tw.Deal(4), tw.Deal(4)
    for _ in range(3):
        (x2, y2), (x5, y5) = two(2), five(5)
        assert np.array_equal(x2, x5[:2]) and np.array_equal(y2, y5[:2])
    points = np.sort(np.concatenate([x5[2], x5[3]], 1), 1)
    assert np.array_equal(points, np.sort(np.concatenate([x5[0], x5[1]], 1), 1))


@pytest.mark.parametrize("arm", tw.CALLS)
def test_calls_are_counted_not_claimed(arm, monkeypatch):
    theta, x, y = setting(steps=tw.WALK.get(arm, 2))
    seen, true = [], torch.autograd.grad
    monkeypatch.setattr(torch.autograd, "grad", lambda *a, **k: seen.append(1) or true(*a, **k))
    tw.outer_slope(arm, theta, x, y, 0.01)
    # MAML's last pass goes back through the query batch and through the step: two calls in our count
    assert len(seen) + (arm == "maml") == tw.CALLS[arm]


def test_two_rides_by_hand():
    r = series.two_rides(45, 0.1)
    assert np.allclose(r["g1"], [-4, 0]) and np.allclose(r["g2"], [-2, -2])
    assert np.isclose(r["product"], 8) and np.isclose(r["true_change"], -0.72) and np.isclose(r["predicted"], -0.8)
    assert np.allclose(r["mean_walk"], [5.7, 1.8]) and np.allclose(r["formula"], [5.7, 1.8])


def test_arms_side_by_side_are_the_same_as_alone():
    cells = [(0.003, 0.01, 1), (0.01, 0.02, 2)]
    both = tw.train(["other", "first"], cells, 500, device="cpu")
    for i, arm in enumerate(("other", "first")):
        alone = tw.train(arm, cells[i:i + 1], 500, device="cpu")
        assert apart([p[i:i + 1] for p in both], alone) < 1e-6
