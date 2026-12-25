"""Run: python test_td3.py. Each test guards against one silent fault of td3.py."""
from dataclasses import replace

import numpy as np
import torch

import many_td3
import rooms
from td3 import DDPG, TD3, Agent, Buffer


def batch(n=32, seed=0, n_obs=4, n_actions=4):
    r = np.random.default_rng(seed)
    f = lambda x: torch.tensor(x, dtype=torch.float32)
    return [f(r.normal(size=(n, n_obs))), f(r.uniform(-1, 1, (n, n_actions))), f(r.normal(size=n)),
            f(r.normal(size=(n, n_obs))), torch.zeros(n)]


def weights(net):
    return torch.cat([p.detach().flatten().clone() for p in net.parameters()])


def test_an_end_drops_the_next_value_and_a_cut_keeps_it():
    agent = Agent(4, np.ones(4), DDPG)
    _, _, reward, nxt, zero = batch()
    ended = agent.target(reward, nxt, torch.ones(32))
    kept = agent.target(reward, nxt, zero)
    value = agent.slow_critics[0](nxt, agent.slow_actor(nxt)).detach()
    assert torch.equal(ended, reward) and torch.allclose(kept, reward + 0.9 * value)


def test_actor_step_leaves_the_critic_alone():
    both, late = Agent(4, np.ones(4), DDPG, 1), Agent(4, np.ones(4), replace(DDPG, actor_every=2), 1)
    both.update(*batch()), late.update(*batch())
    assert torch.equal(weights(both.critics), weights(late.critics))
    assert not torch.equal(weights(both.actor), weights(late.actor))


def test_target_has_no_exploration_noise():
    _, _, reward, nxt, zero = batch()
    calm, wild = (Agent(4, np.ones(4), replace(DDPG, sigma_exp=x), 2) for x in (0.0, 5.0))
    assert torch.equal(calm.target(reward, nxt, zero), wild.target(reward, nxt, zero))


def test_smoothing_noise_is_cut_twice_and_scaled_per_joint():
    a_max = np.array([1.5, 20.0])
    agent = Agent(3, a_max, TD3, 3)
    asked = []
    for q in agent.slow_critics:
        q.register_forward_pre_hook(lambda net, x: asked.append(x[1]))
    nxt = batch(n_obs=3)[3]
    agent.target(torch.zeros(32), nxt, torch.zeros(32), xi=torch.full((32, 2), 100.0))
    plain = agent.slow_actor(nxt).detach()
    limit = torch.tensor(a_max, dtype=torch.float32)
    assert torch.allclose(asked[0], torch.minimum(plain + 0.5 * limit, limit))   # cut at 0.5 a_max, then at a_max


def test_equal_critics_change_nothing():
    agent = Agent(4, np.ones(4), replace(DDPG, two_critics=True), 4)
    agent.slow_critics[1].load_state_dict(agent.slow_critics[0].state_dict())
    one = Agent(4, np.ones(4), DDPG, 4)
    one.slow_critics[0].load_state_dict(agent.slow_critics[0].state_dict())
    one.slow_actor.load_state_dict(agent.slow_actor.state_dict())
    _, _, reward, nxt, zero = batch()
    assert torch.equal(agent.target(reward, nxt, zero), one.target(reward, nxt, zero))


def test_actor_slope_equals_finite_difference():
    agent = Agent(4, np.ones(4), DDPG, 5)
    agent.actor.double(), agent.critics.double()
    obs = batch()[0].double()
    f = lambda: agent.critics[0](obs, agent.actor(obs)).mean()
    w = agent.actor.u[4].weight
    slope = torch.autograd.grad(f(), w)[0][0, 0].item()
    with torch.no_grad():
        w[0, 0] += 1e-5; up = f().item()
        w[0, 0] -= 2e-5; down = f().item()
    assert np.isclose(slope, (up - down) / 2e-5, rtol=1e-4)


def test_buffer_overwrites_the_oldest():
    b = Buffer(3, 1, 1)
    for i in range(4):
        b.add([i], [0], i, [i], False)
    assert sorted(b.reward) == [1, 2, 3]


def test_side_by_side_equals_the_readable_version():
    """Repeat many_td3's first updates with td3.py: same start, same data, same noise."""
    for s in (DDPG, TD3):
        kept, plain = {}, many_td3.Nets.__init__
        made = []

        def spy(self, sizes, rngs):
            plain(self, sizes, rngs)
            made.append((self, [p.detach().clone() for p in self.p]))
        many_td3.Nets.__init__ = spy
        try:
            steps, first = 43, 40
            many_td3.train_many("rooms", s, [7, 8], steps, first, blur=2.0, check_every=10**9)
        finally:
            many_td3.Nets.__init__ = plain
        nets = made[:2 + s.two_critics]
        for run, seed in enumerate((7, 8)):
            agent = Agent(4, np.ones(4), s)
            live = [agent.actor.u] + [c.q for c in agent.critics]
            slow = [agent.slow_actor.u] + [c.q for c in agent.slow_critics]
            for group in (live, slow):
                for net, (_, start) in zip(group, nets):
                    for layer, i in zip((0, 2, 4), (0, 2, 4)):
                        net[layer].weight.data = start[i][run].T.clone()
                        net[layer].bias.data = start[i + 1][run][0].clone()
            # The same random numbers, in the order many_td3 draws them.
            r = np.random.default_rng(seed)
            for sizes in ((4, 64, 64, 4), (8, 64, 64, 1), (8, 64, 64, 1)):
                for a, b in zip(sizes[:-1], sizes[1:]):
                    r.uniform(-1, 1, (a, b)), r.uniform(-1, 1, (1, b))
            even = r.uniform(size=(first, 4)) * 2 - 1
            xi_exp, xi_blur = r.normal(size=(steps, 4)), r.normal(size=steps)
            starts = r.uniform(-2, 2, (steps // 20 + 1, 4))
            picks = r.random(size=(steps, 64)).astype("f")
            smooth = np.random.default_rng([seed, 1])
            buffer, state = Buffer(steps, 4, 4), starts[0]
            for t in range(steps):
                a = even[t] if t < first else np.clip(agent.act(state) + 0.1 * xi_exp[t], -1, 1)
                nxt, reward = rooms.advance(state, a)
                buffer.add(state, a, reward + 2.0 * xi_blur[t], nxt, False)
                state = starts[(t + 1) // 20] if (t + 1) % 20 == 0 else nxt
                if t >= first:
                    i = np.minimum((picks[t] * (t + 1)).astype(int), t)
                    data = [torch.from_numpy(x[i]) for x in
                            (buffer.obs, buffer.action, buffer.reward, buffer.next_obs, buffer.terminated)]
                    xi = torch.tensor(smooth.normal(size=(64, 4)), dtype=torch.float32) if s.sigma_smooth else None
                    agent.update(*data, xi=xi)
            for net, (batched, _) in zip(live, nets):
                for layer in (0, 2, 4):
                    assert torch.allclose(net[layer].weight, batched.p[layer][run].T, atol=2e-5)


if __name__ == "__main__":
    for name, test in list(globals().items()):
        if name.startswith("test_"):
            test()
            print("passed", name)
