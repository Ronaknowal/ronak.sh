"""One SAC run, written to be read. The names are those of the lesson.

    python sac.py 1000                 # run number; four rooms, no blur, learned temperature
    python sac.py 1000 0.2             # the same with the temperature held at 0.2

pi_theta(a | s): u = m_theta(s) + sigma_theta(s) * xi,  a = a_max * tanh(u),  xi standard normal.
Log-probabilities here are those of the action as a SHARE of a_max, so each number lies in
[-1, 1]. In real units log pi is smaller by log a_max for each action number.
"""
import os
os.environ.setdefault("OMP_NUM_THREADS", "1")
import copy
import math
import sys
from dataclasses import dataclass

import numpy as np
import torch
from torch import nn
from torch.nn.functional import softplus

import rooms

torch.set_num_threads(1)


@dataclass(frozen=True)
class Settings:
    gamma: float = 0.9
    step: float = 1e-3               # Adam, for critics, actor and temperature
    kappa: float = 0.005             # how far a slow copy moves per update
    batch: int = 64
    hidden: int = 64
    tau_ent: float = 1.0             # the temperature, or its start if it is learned
    learn_temperature: bool = True
    target_entropy: float | None = None      # None: minus the number of action numbers


def network(n_in, n_out, hidden):
    return nn.Sequential(nn.Linear(n_in, hidden), nn.ReLU(), nn.Linear(hidden, hidden), nn.ReLU(),
                         nn.Linear(hidden, n_out))


def log_slope(u):
    """log(1 - tanh(u)^2), safe for every u."""
    return 2 * (math.log(2) - u - softplus(-2 * u))


class Actor(nn.Module):
    def __init__(self, n_obs, n_actions, hidden):
        super().__init__()
        self.net = network(n_obs, 2 * n_actions, hidden)

    def forward(self, obs, xi):
        """A drawn action (a share of a_max) and its log-probability. xi comes from outside."""
        m, log_sigma = self.net(obs).chunk(2, dim=-1)
        log_sigma = log_sigma.clamp(-20, 2)
        u = m + log_sigma.exp() * xi
        log_normal = -0.5 * xi**2 - log_sigma - 0.5 * math.log(2 * math.pi)
        return torch.tanh(u), (log_normal - log_slope(u)).sum(-1)     # sum over action numbers

    def centre(self, obs):
        return torch.tanh(self.net(obs).chunk(2, dim=-1)[0])


class Critic(nn.Module):
    def __init__(self, n_obs, n_actions, hidden):
        super().__init__()
        self.q = network(n_obs + n_actions, 1, hidden)

    def forward(self, obs, share):
        return self.q(torch.cat([obs, share], dim=-1)).squeeze(-1)


def smaller(critics, obs, share):
    return torch.stack([q(obs, share) for q in critics]).min(dim=0).values


class Agent:
    def __init__(self, n_obs, a_max, settings, seed=0):
        torch.manual_seed(seed)
        self.s, self.a_max = settings, np.asarray(a_max, "f")
        n = len(self.a_max)
        self.actor = Actor(n_obs, n, settings.hidden)
        self.critics = nn.ModuleList(Critic(n_obs, n, settings.hidden) for _ in range(2))
        self.slow_critics = copy.deepcopy(self.critics)               # no slow copy of the actor
        self.log_tau = torch.tensor(math.log(settings.tau_ent), requires_grad=True)
        self.target_entropy = -float(n) if settings.target_entropy is None else settings.target_entropy
        adam = lambda p: torch.optim.Adam(p, settings.step)
        self.critic_opt, self.actor_opt = adam(self.critics.parameters()), adam(self.actor.parameters())
        self.tau_opt = adam([self.log_tau])

    @torch.no_grad()
    def act(self, obs, rng=None):
        """With rng: a drawn action, for playing while learning. Without: the centre, for evaluation."""
        obs = torch.as_tensor(obs, dtype=torch.float32)
        if rng is None:
            return self.a_max * self.actor.centre(obs).numpy()
        shape = (*obs.shape[:-1], len(self.a_max))
        return self.a_max * self.actor(obs, torch.as_tensor(rng.normal(size=shape), dtype=torch.float32))[0].numpy()

    @torch.no_grad()
    def target(self, reward, next_obs, terminated, xi):
        """R + gamma (1 - terminated) * (smaller slow critic - tau_ent * log pi) at a FRESH next action."""
        share, log_pi = self.actor(next_obs, xi)
        value = smaller(self.slow_critics, next_obs, share) - self.log_tau.exp() * log_pi
        return reward + self.s.gamma * (1 - terminated) * value

    def critic_loss(self, obs, share, y):
        return sum(((q(obs, share) - y) ** 2).mean() for q in self.critics)

    def actor_loss(self, obs, xi):
        share, log_pi = self.actor(obs, xi)
        return (self.log_tau.exp().detach() * log_pi - smaller(self.critics, obs, share)).mean(), log_pi

    def temperature_loss(self, log_pi):
        """Its slope is (entropy - target_entropy): too random, the temperature falls."""
        return -(self.log_tau * (log_pi.detach() + self.target_entropy)).mean()

    def update(self, obs, action, reward, next_obs, terminated, xi_next, xi_new):
        y = self.target(reward, next_obs, terminated, xi_next)
        self.critic_opt.zero_grad()
        self.critic_loss(obs, action / torch.as_tensor(self.a_max), y).backward()
        self.critic_opt.step()

        loss, log_pi = self.actor_loss(obs, xi_new)
        self.actor_opt.zero_grad()
        loss.backward()                         # slopes reach the critics too, but only theta moves
        self.actor_opt.step()

        if self.s.learn_temperature:
            self.tau_opt.zero_grad()
            self.temperature_loss(log_pi).backward()
            self.tau_opt.step()

        with torch.no_grad():
            for old, new in zip(self.slow_critics.parameters(), self.critics.parameters()):
                old.lerp_(new, self.s.kappa)


class Buffer:
    def __init__(self, size, n_obs, n_actions):
        self.obs, self.next_obs = np.zeros((size, n_obs), "f"), np.zeros((size, n_obs), "f")
        self.action = np.zeros((size, n_actions), "f")
        self.reward, self.terminated = np.zeros(size, "f"), np.zeros(size, "f")
        self.n = 0

    def add(self, obs, action, reward, next_obs, terminated):
        i = self.n % len(self.reward)               # full: the oldest step is overwritten
        self.obs[i], self.action[i], self.reward[i] = obs, action, reward
        self.next_obs[i], self.terminated[i] = next_obs, terminated
        self.n += 1

    def draw(self, batch, rng):
        i = rng.integers(min(self.n, len(self.reward)), size=batch)
        return [torch.from_numpy(x[i]) for x in
                (self.obs, self.action, self.reward, self.next_obs, self.terminated)]


def train(env, a_max, settings, seed, steps=6000, random_steps=500, check=None, check_every=1000):
    rng, a_max = np.random.default_rng(seed), np.asarray(a_max, "f")
    agent, buffer = Agent(env.n_obs, a_max, settings, seed), Buffer(steps, env.n_obs, len(a_max))
    noise = lambda: torch.as_tensor(rng.normal(size=(settings.batch, len(a_max))), dtype=torch.float32)
    obs, _ = env.reset(seed=seed)
    for t in range(1, steps + 1):
        action = rng.uniform(-a_max, a_max) if t <= random_steps else agent.act(obs, rng)
        next_obs, reward, terminated, truncated, _ = env.step(action)
        buffer.add(obs, action, reward, next_obs, terminated)       # not: terminated or truncated
        obs = env.reset()[0] if terminated or truncated else next_obs
        if t > random_steps:
            agent.update(*buffer.draw(settings.batch, rng), noise(), noise())
        if check and t % check_every == 0:
            check(t, agent)
    return agent


if __name__ == "__main__":
    seed = int(sys.argv[1]) if len(sys.argv) > 1 else 1000
    settings = Settings(tau_ent=float(sys.argv[2]), learn_temperature=False) if len(sys.argv) > 2 else Settings()
    play = lambda policy: rooms.play(policy, 200, seed=11).mean()

    def score(t, agent):
        obs = torch.as_tensor(np.random.default_rng(0).uniform(-2, 2, (2000, 4)), dtype=torch.float32)
        with torch.no_grad():
            entropy = -agent.actor(obs, torch.randn(2000, 4))[1].mean().item()
        print(f"step {t:5d}  evaluation return {play(lambda obs, rng: agent.act(obs)):7.2f}  "
              f"drawn actions {play(agent.act):7.2f}  entropy {entropy:6.2f}  "
              f"temperature {agent.log_tau.exp().item():.3f}", flush=True)
    print(f"SAC, run {seed}, rooms without blur. Best -k*s rule {play(rooms.k_rule()):.2f}, "
          f"doing nothing {play(lambda obs, rng: 0 * obs):.2f}")
    train(rooms.Rooms(), np.ones(4), settings, seed, check=score)
