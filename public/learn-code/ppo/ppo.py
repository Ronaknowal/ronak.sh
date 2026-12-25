"""PPO from scratch in PyTorch: the whole training loop in one file.

    python ppo.py                    # our CartPole, seed 0, one line per update
    python ppo.py pendulum           # our Pendulum

One update: collect experience with the current policy, freeze what must not move,
go over it several times in small batches, throw it away.
"""
import os

os.environ.setdefault("OMP_NUM_THREADS", "1")    # one seed, one thread: repeatable
import math
import sys
from dataclasses import dataclass, replace

import numpy as np
import torch

from cartpole import CartPoleBatch
from pendulum import MAX_TORQUE, PendulumBatch

torch.set_num_threads(1)


@dataclass
class Settings:
    task: str = "cartpole"
    updates: int = 30
    copies: int = 8                # environments side by side
    n_steps: int = 256             # steps in each of them, so 2,048 per update
    epochs: int = 10               # passes over those 2,048 steps
    batch_size: int = 256          # so 8 gradient steps in a pass
    step_size: float = 1e-3
    decay: bool = True             # step size falls in a straight line to 0
    gamma: float = 0.99
    lam: float = 0.95
    objective: str = "clip"        # "clip", "penalty" or "none"
    clip: float = 0.2
    c_pen: float = 1.0             # weight of the KL penalty; adapted after each update
    delta_kl: float = 0.01         # the KL that the penalty aims at
    stop_kl: float = None          # end the passes when the batch's KL is above this
    normalise: bool = True         # advantages, inside each minibatch
    clip_value: bool = False
    c_v: float = 0.5
    c_ent: float = 0.0
    max_norm: float = 0.5          # limit on the length of the joint gradient; None = off
    start: str = "orthogonal"      # "orthogonal", "default"
    reward_scale: float = 1.0


CARTPOLE = Settings()
PENDULUM = Settings(task="pendulum", gamma=0.9, reward_scale=0.1)


# ---------------------------------------------------------------- networks

def orthogonal(rng, n_out, n_in, gain):
    """Rows (or columns) at right angles, all of length `gain`."""
    q, r = np.linalg.qr(rng.standard_normal((max(n_out, n_in), min(n_out, n_in))))
    q = q * np.sign(np.diag(r))
    return gain * (q if n_out >= n_in else q.T)


def start_weights(rng, sizes, last_gain, kind):
    """[(weights, bias), ...] for a network with these layer sizes, as NumPy arrays."""
    layers = []
    for n_in, n_out in zip(sizes[:-1], sizes[1:]):
        if kind == "orthogonal":
            gain = last_gain if len(layers) == len(sizes) - 2 else math.sqrt(2)
            layers.append((orthogonal(rng, n_out, n_in, gain), np.zeros(n_out)))
        else:                                     # what torch.nn.Linear does by itself
            edge = 1 / math.sqrt(n_in)
            layers.append((rng.uniform(-edge, edge, (n_out, n_in)),
                           rng.uniform(-edge, edge, n_out)))
    return layers


def network(layers):
    parts = []
    for weights, bias in layers:
        linear = torch.nn.Linear(weights.shape[1], weights.shape[0])
        with torch.no_grad():
            linear.weight.copy_(tensor(weights))
            linear.bias.copy_(tensor(bias))
        parts += [linear, torch.nn.Tanh()]
    return torch.nn.Sequential(*parts[:-1])


class Chooser(torch.nn.Module):
    """Left or right. Its output: the log-chance of each action."""
    def __init__(self, layers):
        super().__init__()
        self.net = network(layers)

    def forward(self, obs):
        return torch.log_softmax(self.net(obs), dim=-1)

    def draw(self, out, rng):
        return (rng.random(len(out)) < out[:, 1].exp().numpy()).astype(int)

    def best(self, out):
        return out.argmax(1).numpy()

    def log_prob(self, out, action):
        return out.gather(1, action.long()[:, None])[:, 0]

    def entropy(self, out):
        return -(out.exp() * out).sum(1)

    def kl(self, old, new):                       # KL(old || new), one value per state
        return (old.exp() * (old - new)).sum(1)


class Aimer(torch.nn.Module):
    """One number from a bell curve. Its output: mean, log-spread."""
    def __init__(self, layers):
        super().__init__()
        self.net = network(layers)
        self.log_spread = torch.nn.Parameter(torch.zeros(1))

    def forward(self, obs):
        mean = self.net(obs)
        return torch.cat([mean, self.log_spread.expand_as(mean)], dim=1)

    def draw(self, out, rng):                     # not limited: the environment does that
        out = out.numpy()
        return out[:, 0] + np.exp(out[:, 1]) * rng.standard_normal(len(out))

    def best(self, out):
        return out[:, 0].numpy()

    def log_prob(self, out, action):              # of the number drawn, before any limit
        z = (action - out[:, 0]) / out[:, 1].exp()
        return -0.5 * z**2 - out[:, 1] - 0.5 * math.log(2 * math.pi)

    def entropy(self, out):
        return out[:, 1] + 0.5 * math.log(2 * math.pi * math.e)

    def kl(self, old, new):
        shift = (old[:, 0] - new[:, 0])**2
        return new[:, 1] - old[:, 1] + ((2 * old[:, 1]).exp() + shift) / (2 * (2 * new[:, 1]).exp()) - 0.5


# ---------------------------------------------------------------- experience

def tensor(array):
    return torch.as_tensor(np.asarray(array), dtype=torch.get_default_dtype())


def make(task, copies):
    """The environment, and the function that turns an action into its input."""
    if task == "cartpole":
        return CartPoleBatch(copies), lambda action: action
    return PendulumBatch(copies), lambda action: MAX_TORQUE * action


def collect(env, to_env, obs, policy, n_steps, rng):
    """n_steps moves of every copy. `next_obs` is always the last view of the OLD episode."""
    rows = []
    for _ in range(n_steps):
        with torch.no_grad():
            action = policy.draw(policy(tensor(obs)), rng)
        next_obs, reward, terminated, truncated, _ = env.step(to_env(action))
        rows.append((obs, action, reward, next_obs, terminated, truncated))
        over = terminated | truncated
        obs = env.reset(mask=over)[0] if over.any() else next_obs
    return [np.array(column) for column in zip(*rows)], obs


def gae(reward, value, next_value, terminated, truncated, gamma, lam):
    """Arrays of shape (steps, copies). An end removes the next value. An end or a cut
    stops the sum. A piece that merely runs out keeps its last value."""
    delta = reward + gamma * (1 - terminated) * next_value - value
    advantage, running = np.zeros_like(delta), 0.0
    for t in reversed(range(len(delta))):
        running = delta[t] + gamma * lam * (1 - np.maximum(terminated[t], truncated[t])) * running
        advantage[t] = running
    return advantage


# ---------------------------------------------------------------- the losses

def policy_loss(ratio, advantage, kl, c_pen, s):
    plain = ratio * advantage
    if s.objective == "clip":
        return -torch.min(plain, ratio.clamp(1 - s.clip, 1 + s.clip) * advantage).mean()
    if s.objective == "penalty":
        return -(plain - c_pen * kl).mean()
    return -plain.mean()


def value_loss(value, old_value, target, s):
    error = (value - target)**2
    if s.clip_value:
        near = old_value + (value - old_value).clamp(-s.clip, s.clip)
        error = torch.max(error, (near - target)**2)
    return error.mean()


# ---------------------------------------------------------------- one update

def update(policy, critic, optimiser, batch, c_pen, s, rng):
    """Many small steps on one batch. Everything in `batch` stays fixed throughout."""
    obs, action, old_out, old_log_prob, old_value, advantage, target = batch
    weights = [w for group in optimiser.param_groups for w in group["params"]]
    log = dict(steps=0, first_ratio=None)

    for epoch in range(s.epochs):
        order = torch.as_tensor(rng.permutation(len(obs)))
        for start in range(0, len(obs), s.batch_size):
            pick = order[start:start + s.batch_size]
            out = policy(obs[pick])
            ratio = (policy.log_prob(out, action[pick]) - old_log_prob[pick]).exp()
            if log["first_ratio"] is None:        # nothing has moved yet: must be 1
                log["first_ratio"] = float((ratio - 1).abs().max())
            adv = advantage[pick]
            if s.normalise:
                adv = (adv - adv.mean()) / (adv.std() + 1e-8)

            loss = (policy_loss(ratio, adv, policy.kl(old_out[pick], out), c_pen, s)
                    + s.c_v * value_loss(critic(obs[pick])[:, 0], old_value[pick], target[pick], s)
                    - s.c_ent * policy.entropy(out).mean())
            optimiser.zero_grad()
            loss.backward()
            if s.max_norm:
                torch.nn.utils.clip_grad_norm_(weights, s.max_norm)
            optimiser.step()
            log["steps"] += 1

        if s.stop_kl is not None:
            with torch.no_grad():
                if policy.kl(old_out, policy(obs)).mean() > s.stop_kl:
                    break                         # the step that went too far is kept

    with torch.no_grad():                         # the instruments: whole batch, last weights
        out = policy(obs)
        ratio = (policy.log_prob(out, action) - old_log_prob).exp()
        outside = (ratio - 1).abs() > s.clip
        sign = advantage - advantage.mean() if s.normalise else advantage
        silent = torch.where(sign > 0, ratio > 1 + s.clip, ratio < 1 - s.clip)
        log.update(kl=float(policy.kl(old_out, out).mean()),
                   clip_fraction=float(outside.double().mean()),
                   silent=float(silent.double().mean()), max_ratio=float(ratio.max()),
                   explained=float(1 - (target - old_value).var() / target.var()),
                   entropy=float(policy.entropy(out).mean()))
    return log


def adapt(c_pen, kl, delta_kl):
    """Half the weight if the policy hardly moved, twice the weight if it moved too far."""
    return c_pen / 2 if kl < delta_kl / 1.5 else c_pen * 2 if kl > delta_kl * 1.5 else c_pen


# ---------------------------------------------------------------- training

def evaluate(policy, task, episodes=50, seed=10**6):
    """Mean return with exploration off, on starts that every run shares. Original rewards."""
    env, to_env = make(task, episodes)
    obs, _ = env.reset(seed=seed)
    total, open_ = np.zeros(episodes), np.ones(episodes, bool)
    while open_.any():
        with torch.no_grad():
            action = policy.best(policy(tensor(obs)))
        obs, reward, terminated, truncated, _ = env.step(to_env(action))
        total += reward * open_
        over = terminated | truncated
        open_ &= ~over
        if over.any() and open_.any():
            obs, _ = env.reset(mask=over)         # keeps the batch full; not counted
    return float(total.mean())


def train(s, seed, test_every=5, report=None):
    streams = np.random.SeedSequence(seed).spawn(4)
    net_rng, act_rng, mix_rng = (np.random.default_rng(q) for q in streams[1:])
    env, to_env = make(s.task, s.copies)
    obs, _ = env.reset(seed=streams[0])
    if s.task == "cartpole":
        policy = Chooser(start_weights(net_rng, [env.n_obs, 64, 64, 2], 0.01, s.start))
    else:
        policy = Aimer(start_weights(net_rng, [env.n_obs, 64, 64, 1], 0.01, s.start))
    critic = network(start_weights(net_rng, [env.n_obs, 64, 64, 1], 1.0, s.start))
    optimiser = torch.optim.Adam([*policy.parameters(), *critic.parameters()], lr=s.step_size, eps=1e-5)
    c_pen, logs = s.c_pen, []

    for u in range(1, s.updates + 1):
        if s.decay:
            optimiser.param_groups[0]["lr"] = s.step_size * (1 - (u - 1) / s.updates)
        rows, obs = collect(env, to_env, obs, policy, s.n_steps, act_rng)
        seen, action, reward, after, terminated, truncated = rows
        with torch.no_grad():                     # all of this is frozen during the passes
            value = critic(tensor(seen))[..., 0]
            next_value = critic(tensor(after))[..., 0]
            advantage = tensor(gae(reward * s.reward_scale, value.numpy(), next_value.numpy(),
                                   terminated.astype(float), truncated.astype(float), s.gamma, s.lam))
            flat = tensor(seen).reshape(-1, env.n_obs)
            old_out, action = policy(flat), tensor(action).reshape(-1)
            batch = (flat, action, old_out, policy.log_prob(old_out, action), value.reshape(-1),
                     advantage.reshape(-1), (advantage + value).reshape(-1))
        log = update(policy, critic, optimiser, batch, c_pen, s, mix_rng)
        log.update(update=u, c_pen=c_pen)         # the weight this update used
        if s.objective == "penalty":
            c_pen = adapt(c_pen, log["kl"], s.delta_kl)
        if u % test_every == 0:
            log["evaluation"] = evaluate(policy, s.task)
        logs.append(log)
        if report:
            report(log)
    return logs, policy, critic


def show(log):
    test = f"{log['evaluation']:10.1f}" if "evaluation" in log else ""
    print(f"{log['update']:6d}  {log['kl']:7.4f}  {log['clip_fraction']:13.3f}  {log['silent']:6.3f}"
          f"  {log['max_ratio']:9.2f}  {log['explained']:9.3f}  {log['entropy']:7.3f} {test}".rstrip())


if __name__ == "__main__":
    settings = PENDULUM if "pendulum" in sys.argv[1:] else CARTPOLE
    print(f"our {settings.task}, seed 0, {settings.copies * settings.n_steps:,} steps per update, "
          f"{settings.epochs} passes")
    print("update       KL  clip fraction  silent  max ratio  explained  entropy  evaluation")
    train(settings, seed=0, report=show)
