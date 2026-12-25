"""TRPO from scratch in PyTorch: one policy update, and a training loop around it.

    policy = Chooser(4, 2)                       # or Aimer(...) for continuous actions
    log = trpo_update(policy, obs, action, advantage, max_kl=0.01)

Run this file to train on our CartPole (cartpole.py) and print one log line per update.
"""
import os

os.environ.setdefault("OMP_NUM_THREADS", "1")   # one seed, one thread: repeatable
import copy
import math

import numpy as np
import torch

from cartpole import CartPoleBatch, play

torch.set_num_threads(1)
torch.set_default_dtype(torch.float64)


# ---------------------------------------------------------------- policies

def network(n_in, n_out, width=32, last=0.01):
    """Two hidden layers. Small last weights: the first policy has no strong opinion."""
    net = torch.nn.Sequential(torch.nn.Linear(n_in, width), torch.nn.Tanh(),
                              torch.nn.Linear(width, width), torch.nn.Tanh(),
                              torch.nn.Linear(width, n_out))
    with torch.no_grad():
        net[-1].weight *= last
        net[-1].bias *= 0
    return net


class Chooser(torch.nn.Module):
    """Picks one of `n_actions`. Its output: the log-chance of every action."""
    def __init__(self, n_obs, n_actions):
        super().__init__()
        self.net = network(n_obs, n_actions)

    def forward(self, obs):
        return torch.log_softmax(self.net(obs), dim=-1)

    def log_prob(self, out, action):
        return out.gather(1, action[:, None])[:, 0]

    def kl(self, old, new):                       # KL(old || new), one value per state
        return (old.exp() * (old - new)).sum(1)


class Aimer(torch.nn.Module):
    """A Gaussian choice in `n_actions` dimensions. Its output: means, then log-spreads."""
    def __init__(self, n_obs, n_actions):
        super().__init__()
        self.net = network(n_obs, n_actions)
        self.log_spread = torch.nn.Parameter(torch.zeros(n_actions))

    def forward(self, obs):
        mean = self.net(obs)
        return torch.cat([mean, self.log_spread.expand_as(mean)], dim=1)

    def log_prob(self, out, action):
        mean, log_spread = out.chunk(2, dim=1)
        z = (action - mean) / log_spread.exp()
        return (-0.5 * z**2 - log_spread - 0.5 * math.log(2 * math.pi)).sum(1)

    def kl(self, old, new):                       # KL(old || new), one value per state
        m0, s0, m1, s1 = *old.chunk(2, dim=1), *new.chunk(2, dim=1)
        return (s1 - s0 + ((2 * s0).exp() + (m0 - m1)**2) / (2 * (2 * s1).exp()) - 0.5).sum(1)


# ---------------------------------------------------------------- the update

def slope(value, policy, **keep):
    """Slope of `value` in all weights of the policy, as one long vector."""
    parts = torch.autograd.grad(value, list(policy.parameters()), **keep)
    return torch.cat([part.reshape(-1) for part in parts])


def get_weights(policy):
    return torch.cat([w.detach().reshape(-1) for w in policy.parameters()])


def set_weights(policy, vector):
    start = 0
    with torch.no_grad():
        for w in policy.parameters():
            w.copy_(vector[start:start + w.numel()].view_as(w))
            start += w.numel()


def fisher_times(policy, obs, damping):
    """Returns the function v -> (F + damping I) v. F itself is never built."""
    out = policy(obs)
    kl = policy.kl(out.detach(), out).mean()      # 0 here, and so is its slope
    kl_slope = slope(kl, policy, create_graph=True)
    return lambda v: slope(kl_slope @ v, policy, retain_graph=True) + damping * v


def conjugate_gradient(times, g, rounds):
    """Solves times(x) = g approximately, using only products."""
    x, residual, direction = torch.zeros_like(g), g.clone(), g.clone()
    size = residual @ residual
    for _ in range(rounds):
        if size < 1e-20:
            break
        product = times(direction)
        amount = size / (direction @ product)
        x = x + amount * direction
        residual = residual - amount * product
        new_size = residual @ residual
        direction = residual + new_size / size * direction
        size = new_size
    return x


def trpo_update(policy, obs, action, advantage, max_kl=0.01, damping=0.1,
                rounds=10, shrink=0.8, tries=10):
    with torch.no_grad():                         # fixed before any weight moves
        old = policy(obs)
        old_log_prob = policy.log_prob(old, action)
    old_weights = get_weights(policy)

    def surrogate():
        ratio = (policy.log_prob(policy(obs), action) - old_log_prob).exp()
        return (ratio * advantage).mean()

    before = surrogate()
    g = slope(before, policy)
    times = fisher_times(policy, obs, damping)
    x = conjugate_gradient(times, g, rounds)
    step = (2 * max_kl / (x @ times(x))).sqrt() * x
    predicted = 0.5 * step @ times(step) - 0.5 * damping * step @ step

    for k in range(tries):
        set_weights(policy, old_weights + shrink**k * step)
        with torch.no_grad():
            kl = policy.kl(old, policy(obs)).mean()
            gain = surrogate() - before
        if kl <= max_kl and gain > 0:             # both tests, on the real policy
            return dict(predicted=float(predicted), kl=float(kl), gain=float(gain), cuts=k)
    set_weights(policy, old_weights)              # nothing passed: keep the old policy
    return dict(predicted=float(predicted), kl=0.0, gain=0.0, cuts=tries)


def plain_update(policy, obs, action, advantage, step_size):
    """The rival: a fixed step along the plain slope. It measures its KL, but only for the log."""
    with torch.no_grad():
        old = policy(obs)
        old_log_prob = policy.log_prob(old, action)
    before = (((policy.log_prob(policy(obs), action) - old_log_prob).exp()) * advantage).mean()
    set_weights(policy, get_weights(policy) + step_size * slope(before, policy))
    with torch.no_grad():
        out = policy(obs)
        gain = ((policy.log_prob(out, action) - old_log_prob).exp() * advantage).mean() - before
        return dict(kl=float(policy.kl(old, out).mean()), gain=float(gain))


# ---------------------------------------------------------------- data and advantages

SCALE = np.array([2.4, 2.0, 0.2, 2.0])            # brings the four readings to a similar size
VALUE_SCALE = 100                                 # 1/(1 - gamma): no value can be larger


def tensor(array):
    return torch.as_tensor(np.asarray(array, float))


def gae(reward, value, next_value, terminated, truncated, gamma, lam):
    """Arrays of shape (steps, copies). An end removes the next value. An end or a cut
    stops the sum. A piece that merely runs out keeps its last value."""
    delta = reward + gamma * (1 - terminated) * next_value - value
    advantage, running = np.zeros_like(delta), 0.0
    for t in reversed(range(len(delta))):
        running = delta[t] + gamma * lam * (1 - np.maximum(terminated[t], truncated[t])) * running
        advantage[t] = running
    return advantage


def rollout(env, obs, policy, steps, rng):
    """`steps` moves of every copy. `next_obs` is always the last view of the OLD episode."""
    rows, lengths = [], []
    for _ in range(steps):
        with torch.no_grad():
            chance = policy(tensor(obs / SCALE)).exp()[:, 1].numpy()
        action = (rng.random(len(obs)) < chance).astype(int)
        next_obs, reward, terminated, truncated, _ = env.step(action)
        rows.append((obs, action, reward, next_obs, terminated, truncated))
        over = terminated | truncated
        if over.any():
            lengths += env.steps[over].tolist()   # one point a step: length = return
            next_obs, _ = env.reset(mask=over)
        obs = next_obs
    return [np.array(column) for column in zip(*rows)], obs, lengths


def evaluate(policy, seed, episodes=20):
    """Mean return with exploration off, on starts that are never trained on."""
    def best(obs, rng):
        with torch.no_grad():
            return policy(tensor(obs / SCALE)).argmax(1).numpy()
    return float(play(best, episodes, seed)[0].mean())


# ---------------------------------------------------------------- training

def train(update, seed, updates=20, copies=8, steps=256, gamma=0.99, lam=0.97, test_every=5):
    """`update(policy, obs, action, advantage)` changes the policy and returns a log line."""
    env_seed, act_seed, net_seed = np.random.SeedSequence(seed).spawn(3)
    torch.manual_seed(int(net_seed.generate_state(1)[0]))
    policy, critic = Chooser(4, 2), network(4, 1, width=64, last=1.0)
    critic_step = torch.optim.Adam(critic.parameters(), lr=3e-3)
    env, rng = CartPoleBatch(copies), np.random.default_rng(act_seed)
    obs, _ = env.reset(seed=env_seed)
    log, last = [], None

    for u in range(1, updates + 1):
        (seen, action, reward, after, ended, cut), obs, lengths = rollout(env, obs, policy, steps, rng)
        x = tensor(seen / SCALE).reshape(-1, 4)
        if last is not None:                      # last step's KL where the NEW policy goes
            with torch.no_grad():
                log[-1]["kl_next"] = float(policy.kl(last(x), policy(x)).mean())
        with torch.no_grad():
            value = critic(tensor(seen / SCALE))[..., 0].numpy() * VALUE_SCALE
            next_value = critic(tensor(after / SCALE))[..., 0].numpy() * VALUE_SCALE
        advantage = gae(reward, value, next_value, ended.astype(float), cut.astype(float), gamma, lam)
        target = tensor((advantage + value) / VALUE_SCALE).reshape(-1)
        advantage = tensor(advantage).reshape(-1)
        advantage = (advantage - advantage.mean()) / (advantage.std() + 1e-8)

        last = copy.deepcopy(policy)
        line = update(policy, x, torch.as_tensor(action.reshape(-1)), advantage)
        for _ in range(20):                       # the critic learns after the policy has moved
            critic_step.zero_grad()
            ((critic(x)[:, 0] - target)**2).mean().backward()
            critic_step.step()

        line.update(update=u, training=float(np.mean(lengths)) if lengths else None)
        if u % test_every == 0:
            line["evaluation"] = evaluate(policy, seed=1_000_000 + seed)
        log.append(line)
    return log, policy


if __name__ == "__main__":
    limit = 0.01
    log, _ = train(lambda *batch: trpo_update(*batch, max_kl=limit), seed=0)
    print(f"limit {limit}, seed 0, 2,048 steps per update")
    print("update  predicted KL  actual KL  cuts  surrogate gain  training  evaluation")
    for line in log:
        training = "   none" if line["training"] is None else f"{line['training']:7.1f}"
        test = f"{line['evaluation']:9.1f}" if "evaluation" in line else ""
        print(f"{line['update']:4d}  {line['predicted']:12.5f}  {line['kl']:9.5f}  {line['cuts']:4d}"
              f"  {line['gain']:14.4f}  {training} {test}".rstrip())
