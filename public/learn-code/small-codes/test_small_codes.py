"""python -m pytest test_small_codes.py   (seconds)"""
import numpy as np
import pytest
import torch
import small_codes as sc
import sine_tasks as st

torch.set_default_dtype(torch.float64)
r = np.random.default_rng(3)
A, b = st.sample_tasks(r, (2, 6))
X, Y = (torch.tensor(v) for v in st.sample_points(r, A, b, 10))


def net(arm):
    m = sc.frozen(sc.build(arm, [0, 1]))
    return {**m, "theta": [p.double() for p in m["theta"]], "C": m["C"].double(), "reader": [p.double() for p in m["reader"]]}


def drawn(m, alpha, steps):
    return sc.predict(m, sc.inner_steps(m, X, Y, alpha, steps), X).detach()


@pytest.mark.parametrize("arm", ["code3", "fixed2", "free", "last2", "guess2"])
def test_shared_pass_equals_full_weights(arm):
    m = net(arm)
    z = torch.tensor(r.normal(size=(2, 6, 1, m["C"].shape[2])))
    assert (st.forward(sc.full_weights(m, z), X) - sc.predict(m, z, X)).abs().max() < 1e-12


def test_free_biases_are_plain_steps_on_the_biases():
    m = net("free")
    phi = st.fine_tune(st.spread(m["theta"], 6), X, Y, [None, 0.05, None, None, None, None], 3)
    assert (m["theta"][1] + sc.inner_steps(m, X, Y, 0.05, 3) - phi[1]).abs().max() < 1e-12


def test_extra_inputs_are_a_shift_of_the_biases():
    """CAVIA as printed in the paper: z joined to the input of the first layer."""
    m = net("code3")
    z = torch.tensor(r.normal(size=(2, 6, 1, 3)))
    joined = torch.cat([X, z.expand(2, 6, 10, 3)], -1)
    W1, b1, *rest = m["theta"]
    h = torch.relu(joined @ torch.cat([W1, m["C"]], 2) + b1)
    assert (torch.relu(h @ rest[0] + rest[1]) @ rest[2] + rest[3] - sc.predict(m, z, X)).abs().max() < 1e-12


@pytest.mark.parametrize("arm", ["code2", "last2"])
def test_wiring_undoes_the_step_size(arm):
    m = net(arm)
    assert (drawn(m, 0.5, 7) - drawn({**m, "C": 10 * m["C"]}, 0.005, 7)).abs().max() < 1e-10
    assert (drawn(m, 0.5, 7) - drawn(m, 0.005, 7)).abs().max() > 1e-3


def test_one_step_is_linear_in_the_heights():
    """z after one step from zero = something that depends on the places + a weighted sum of the y values."""
    m = net("code2")
    zero, one, two = (sc.inner_steps(m, X, k * Y, 1.0, 1) for k in (0.0, 1.0, 2.0))
    assert ((two - one) - (one - zero)).abs().max() < 1e-12


def test_a_learned_start_is_a_shared_shift():
    m, start = net("code2"), torch.tensor([[[[0.3, -0.7]]]]).expand(2, 6, 1, 2)
    moved = {**m, "theta": [m["theta"][0], m["theta"][1] + start[:, :1] @ m["C"], *m["theta"][2:]]}
    a = sc.predict(m, sc.inner_steps(m, X, Y, 0.5, 4, z=start.clone()), X)
    assert (a - sc.predict(moved, sc.inner_steps(moved, X, Y, 0.5, 4), X)).abs().max() < 1e-12
