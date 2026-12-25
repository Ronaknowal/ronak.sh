"""Run: python test_sac.py. Each test guards against one silent fault of sac.py or many_sac.py."""
import math

import numpy as np
import torch

import many_sac
import rooms
from sac import Agent, Buffer, Settings, log_slope

F = lambda x: torch.tensor(x, dtype=torch.float32)


def batch(n=32, seed=0, n_obs=4, n_actions=4):
    r = np.random.default_rng(seed)
    return [F(r.normal(size=(n, n_obs))), F(r.uniform(-1, 1, (n, n_actions))), F(r.normal(size=n)),
            F(r.normal(size=(n, n_obs))), torch.zeros(n)]


def noise(n=32, n_actions=4, seed=1):
    return F(np.random.default_rng(seed).normal(size=(n, n_actions)))


def weights(net):
    return torch.cat([p.detach().flatten().clone() for p in net.parameters()])


def test_log_probability_is_a_density():
    """Chance of a small stretch around a, by the normal distribution, over its width."""
    actor = Agent(4, np.ones(1), Settings(), 1).actor.double()
    obs, h = batch(n=200)[0].double(), 1e-5
    with torch.no_grad():
        a, log_pi = actor(obs, noise(200, 1).double())
        m, log_sigma = actor.net(obs).chunk(2, -1)
        cdf = lambda x: 0.5 * (1 + torch.erf((torch.atanh(x) - m) / log_sigma.exp() / math.sqrt(2)))
        assert torch.allclose(((cdf(a + h) - cdf(a - h)) / (2 * h))[:, 0].log(), log_pi, atol=1e-4)


def test_log_slope_is_safe_far_out():
    u = torch.tensor([-20.0, -10.0, 0.0, 10.0, 20.0], requires_grad=True)
    log_slope(u).sum().backward()
    assert torch.allclose(log_slope(u).detach(), F([-38.613706, -18.613706, 0, -18.613706, -38.613706]))
    assert torch.allclose(u.grad, F([2, 2, 0, -2, -2]))


def test_an_end_drops_value_and_entropy_and_a_cut_keeps_both():
    agent, xi = Agent(4, np.ones(4), Settings(tau_ent=0.5)), noise()
    _, _, reward, nxt, zero = batch()
    assert torch.equal(agent.target(reward, nxt, torch.ones(32), xi), reward)
    with torch.no_grad():
        share, log_pi = agent.actor(nxt, xi)
        q = torch.minimum(*(c(nxt, share) for c in agent.slow_critics))
    assert torch.allclose(agent.target(reward, nxt, zero, xi), reward + 0.9 * (q - 0.5 * log_pi))


def test_each_loss_moves_only_its_own_part():
    agent = Agent(4, np.ones(4), Settings())
    obs, *_ = batch()
    loss, log_pi = agent.actor_loss(obs, noise())
    loss.backward()
    assert agent.log_tau.grad is None
    before = weights(agent.critics)
    agent.actor_opt.step()
    assert torch.equal(before, weights(agent.critics))
    agent.actor_opt.zero_grad()
    agent.temperature_loss(log_pi).backward()
    assert all(p.grad is None for p in agent.actor.parameters())


def test_temperature_moves_the_right_way():
    agent = Agent(4, np.ones(4), Settings())
    for entropy, sign in ((-3.0, 1), (-5.0, -1)):                 # target_entropy is -4
        agent.tau_opt.zero_grad()
        agent.temperature_loss(torch.full((8,), -entropy)).backward()
        assert np.sign(agent.log_tau.grad.item()) == sign         # Adam steps against the slope


def test_actor_slope_equals_finite_difference():
    agent = Agent(4, np.ones(4), Settings(tau_ent=0.3), 5)
    agent.actor.double(), agent.critics.double()
    obs, xi, w = batch()[0].double(), noise().double(), agent.actor.net[4].weight
    slope = torch.autograd.grad(agent.actor_loss(obs, xi)[0], w)[0]
    for i in ((0, 0), (5, 3)):                                    # one weight of m, one of log sigma
        with torch.no_grad():
            w[i] += 1e-6; up = agent.actor_loss(obs, xi)[0].item()
            w[i] -= 2e-6; down = agent.actor_loss(obs, xi)[0].item()
            w[i] += 1e-6
        assert np.isclose(slope[i].item(), (up - down) / 2e-6, rtol=1e-4)


def watched(seeds, s=Settings(), **kw):
    """many_sac's run, with its networks and their starting weights."""
    made, plain = [], many_sac.Nets.__init__

    def spy(self, sizes, rngs):
        plain(self, sizes, rngs)
        made.append((self, [p.detach().clone() for p in self.p]))
    many_sac.Nets.__init__ = spy
    try:
        return many_sac.train_many("rooms", s, seeds, **kw), made
    finally:
        many_sac.Nets.__init__ = plain


def test_a_run_does_not_depend_on_the_runs_beside_it():
    kw = dict(steps=60, random_steps=20, blur=2.0, check_every=30, eval_starts=5, eval_states=10)
    alone, nets = watched([7], **kw)
    for seeds, place in (([7, 8, 9], 0), ([3, 7], 1)):
        beside, others = watched(seeds, **kw)
        for name in alone:
            assert np.allclose(alone[name][:, 0], beside[name][:, place], rtol=1e-3, atol=1e-3), name
        for (a, _), (b, _) in zip(nets, others):
            assert all(torch.allclose(x[0], y[place], atol=2e-5) for x, y in zip(a.p, b.p))
    assert not np.allclose(alone["evaluation"], watched([8], **kw)[0]["evaluation"])


def test_side_by_side_equals_the_readable_version():
    """Repeat many_sac's first updates with sac.py: same start, same data, same noise."""
    steps, first = 60, 40
    for s in (Settings(), Settings(tau_ent=0.2, learn_temperature=False)):
        out, nets = watched([7, 8], s, steps=steps, random_steps=first, blur=2.0, check_every=steps)
        for run, seed in enumerate((7, 8)):
            agent = Agent(4, np.ones(4), s)
            live, slow = [agent.actor.net] + [c.q for c in agent.critics], [c.q for c in agent.slow_critics]
            for group, start in ((live, nets), (slow, nets[1:])):
                for net, (_, p) in zip(group, start):
                    for i in (0, 2, 4):
                        net[i].weight.data, net[i].bias.data = p[i][run].T.clone(), p[i + 1][run][0].clone()
            r, gen = np.random.default_rng(seed), np.random.default_rng([seed, 1])
            for sizes in ((4, 64, 64, 8), (8, 64, 64, 1), (8, 64, 64, 1)):          # as many_sac draws them
                for a, b in zip(sizes[:-1], sizes[1:]):
                    r.uniform(-1, 1, (a, b)), r.uniform(-1, 1, (1, b))
            even = r.uniform(size=(first, 4)) * 2 - 1
            xi_play, xi_blur = r.normal(size=(steps, 4)), r.normal(size=steps)
            starts, picks = r.uniform(-2, 2, (steps // 20 + 1, 4)), r.random(size=(steps, 64)).astype("f")
            buffer, state = Buffer(steps, 4, 4), starts[0]
            for t in range(steps):
                with torch.no_grad():
                    a = even[t].astype("f") if t < first else agent.actor(F(state), F(xi_play[t]))[0].numpy()
                nxt, reward = rooms.advance(state, a)
                buffer.add(state, a, reward + 2.0 * xi_blur[t], nxt, False)
                state = starts[(t + 1) // 20] if (t + 1) % 20 == 0 else nxt
                if t >= first:
                    i = np.minimum((picks[t] * (t + 1)).astype(int), t)
                    data = [torch.from_numpy(x[i]) for x in (buffer.obs, buffer.action, buffer.reward,
                                                             buffer.next_obs, buffer.terminated)]
                    xi = [torch.from_numpy(gen.standard_normal((64, 4), np.float32)) for _ in range(2)]
                    agent.update(*data, *xi)
            for net, (batched, _) in zip(live, nets):
                assert all(torch.allclose(net[i].weight, batched.p[i][run].T, atol=5e-5) for i in (0, 2, 4))
            assert np.isclose(agent.log_tau.exp().item(), out["temperature"][-1][run], rtol=1e-4)


if __name__ == "__main__":
    for name, test in list(globals().items()):
        if name.startswith("test_"):
            test()
            print("passed", name)
