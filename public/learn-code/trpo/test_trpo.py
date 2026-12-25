"""Run: python test_trpo.py. Checks the parts of trpo.py against slower, independent routes."""
import pathlib

import numpy as np
import torch

import cartpole
import trpo
from trpo import Aimer, Chooser


def small_batch(kind, seed=0, n=40):
    torch.manual_seed(seed)
    policy = kind(3, 2)
    for w in policy.parameters():                 # an ordinary point, not the special start
        w.data += 0.3 * torch.randn_like(w)
    obs = torch.randn(n, 3)
    action = torch.randint(2, (n,)) if kind is Chooser else torch.randn(n, 2)
    advantage = torch.randn(n)
    return policy, obs, action, advantage - advantage.mean()


def explicit_fisher(policy, obs, damping=0.0):
    times = trpo.fisher_times(policy, obs, damping)
    return torch.stack([times(e) for e in torch.eye(len(trpo.get_weights(policy)))])


def test_same_cartpole():
    shared = pathlib.Path(__file__).resolve().parent.parent / "rl-contracts" / "cartpole.py"
    if shared.exists():
        assert shared.read_bytes() == pathlib.Path(cartpole.__file__).read_bytes()
    new = cartpole.advance(np.zeros(4), 1)        # at rest, one push to the right, by hand
    assert np.allclose(new, [0, 0.02 * 400 / 41, 0, -0.02 * 600 / 41], atol=1e-14)


def test_fisher_is_average_outer_product_of_scores():
    policy, obs, _, _ = small_batch(Chooser, n=6)
    total = 0
    for state in obs:
        for a in range(2):
            out = policy(state[None])
            score = trpo.slope(out[0, a], policy)
            total = total + out[0, a].exp().detach() * torch.outer(score, score) / len(obs)
    assert torch.allclose(explicit_fisher(policy, obs), total, atol=1e-12)


def test_fisher_against_measured_kl():
    """KL(old || old + s v) / s^2 must approach v F v / 2, for both kinds of policy."""
    for kind in (Chooser, Aimer):
        policy, obs, _, _ = small_batch(kind)
        old, start = policy(obs).detach(), trpo.get_weights(policy)
        v = torch.randn_like(start)
        wanted = float(0.5 * v @ trpo.fisher_times(policy, obs, 0.0)(v))
        errors = []
        for s in (1e-3, 1e-4):
            trpo.set_weights(policy, start + s * v)
            errors.append(abs(float(policy.kl(old, policy(obs)).mean()) / s**2 - wanted))
        assert errors[1] < errors[0] / 5 and errors[1] < 1e-2 * wanted


def test_kl_order_and_size():
    policy = Aimer(1, 1)
    old, new = torch.tensor([[0.0, 0.0]]), torch.tensor([[1.0, np.log(2.0)]])
    x = torch.linspace(-12, 12, 200001)[:, None]
    p = policy.log_prob(old.expand(len(x), 2), x)
    q = policy.log_prob(new.expand(len(x), 2), x)
    by_sum = float((p.exp() * (p - q)).sum() * (x[1] - x[0]))
    assert abs(float(policy.kl(old, new)) - by_sum) < 1e-9
    assert abs(float(policy.kl(new, old)) - by_sum) > 0.1


def test_solver():
    policy, obs, action, advantage = small_batch(Chooser)
    out = policy(obs)
    g = trpo.slope((policy.log_prob(out, action) * advantage).mean(), policy)
    x = trpo.conjugate_gradient(trpo.fisher_times(policy, obs, 0.1), g, 10)
    exact = torch.linalg.solve(explicit_fisher(policy, obs, 0.1), g)
    assert (x - exact).norm() < 0.05 * exact.norm()
    x = trpo.conjugate_gradient(trpo.fisher_times(policy, obs, 0.1), g, 200)
    assert (x - exact).norm() < 1e-6 * exact.norm()


def test_update_keeps_its_limit_and_ignores_the_scale():
    for kind in (Chooser, Aimer):
        policy, obs, action, advantage = small_batch(kind)
        start = trpo.get_weights(policy)
        old = policy(obs).detach()
        log = trpo.trpo_update(policy, obs, action, advantage, max_kl=0.02)
        first = trpo.get_weights(policy)
        measured = float(policy.kl(old, policy(obs)).mean())
        assert abs(measured - log["kl"]) < 1e-12 and 0 < measured <= 0.02 and log["gain"] > 0
        trpo.set_weights(policy, start)
        trpo.trpo_update(policy, obs, action, 1000 * advantage, max_kl=0.02)
        assert torch.allclose(first, trpo.get_weights(policy), atol=1e-9)


def test_failed_search_restores_every_weight():
    policy, obs, action, advantage = small_batch(Chooser)
    start = trpo.get_weights(policy)
    log = trpo.trpo_update(policy, obs, action, advantage, max_kl=0.5, damping=1e-6, tries=0)
    assert torch.equal(start, trpo.get_weights(policy)) and log["kl"] == 0
    policy.kl = lambda old, new: (old.exp() * (old - new)).sum(1) + 1.0      # never within the limit
    log = trpo.trpo_update(policy, obs, action, advantage)
    assert torch.equal(start, trpo.get_weights(policy)) and log["cuts"] == 10
    del policy.kl
    trpo.trpo_update(policy, obs, action, 0 * advantage)                     # nothing to learn
    assert torch.equal(start, trpo.get_weights(policy))


def test_advantages_at_ends_and_cuts():
    # two copies, two steps, gamma 0.5, lambda 1; the first step ends (copy 0) or is cut (copy 1)
    reward, value, after = np.ones((2, 2)), np.full((2, 2), 4.0), np.full((2, 2), 8.0)
    ended, cut = np.array([[1.0, 0], [0, 0]]), np.array([[0, 1.0], [0, 0]])
    got = trpo.gae(reward, value, after, ended, cut, 0.5, 1.0)
    # last step ran out: 1 + 0.5*8 - 4 = 1. An end: 1 - 4 = -3. A cut: 1 + 0.5*8 - 4 = 1.
    assert np.allclose(got, [[-3, 1], [1, 1]])
    wrong = trpo.gae(reward, value, after, ended + cut, 0 * cut, 0.5, 1.0)
    assert not np.allclose(got, wrong)            # a cut treated as an end is noticed


def test_two_runs_agree():
    run = lambda: trpo.train(lambda *b: trpo.trpo_update(*b), seed=3, updates=2)[0]
    assert run() == run()


if __name__ == "__main__":
    tests = [f for name, f in list(globals().items()) if name.startswith("test_")]
    for test in tests:
        test()
        print("ok  ", test.__name__)
