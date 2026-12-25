"""One DDPG or TD3 run, written to be read. The names are those of the lesson.

    python td3.py ddpg 1000        # method and run number, four rooms with blurred rewards
    python td3.py td3 1000

Every change of TD3 is one setting:
    two_critics    target takes the smaller of two slow critics
    actor_every    critic updates per actor update
    copies_every   critic updates per move of the slow copies
    sigma_smooth   spread of the noise on the target action (its cut is c_smooth)
"""
import os
os.environ.setdefault("OMP_NUM_THREADS", "1")
import copy
import sys
from dataclasses import dataclass, replace

import numpy as np
import torch
from torch import nn

import rooms

torch.set_num_threads(1)


@dataclass(frozen=True)
class Settings:
    gamma: float = 0.9
    critic_step: float = 1e-3
    actor_step: float = 1e-3
    kappa: float = 0.005            # how far a slow copy moves per copy step
    batch: int = 64
    hidden: int = 64
    sigma_exp: float = 0.1          # these three are shares of a_max
    sigma_smooth: float = 0.0
    c_smooth: float = 0.5
    two_critics: bool = False
    actor_every: int = 1
    copies_every: int = 1


DDPG = Settings()
TD3 = replace(DDPG, two_critics=True, actor_every=2, copies_every=2, sigma_smooth=0.2)


def network(n_in, n_out, hidden):
    return nn.Sequential(nn.Linear(n_in, hidden), nn.ReLU(), nn.Linear(hidden, hidden), nn.ReLU(),
                         nn.Linear(hidden, n_out))


class Actor(nn.Module):
    """mu_theta(s) = a_max * tanh(u)"""

    def __init__(self, n_obs, a_max, hidden):
        super().__init__()
        self.register_buffer("a_max", torch.as_tensor(a_max, dtype=torch.float32))
        self.u = network(n_obs, len(self.a_max), hidden)

    def forward(self, obs):
        return self.a_max * torch.tanh(self.u(obs))


class Critic(nn.Module):
    """Q_w(s, a): the action goes in, as a share of a_max. One number comes out."""

    def __init__(self, n_obs, a_max, hidden):
        super().__init__()
        self.register_buffer("a_max", torch.as_tensor(a_max, dtype=torch.float32))
        self.q = network(n_obs + len(self.a_max), 1, hidden)

    def forward(self, obs, action):
        return self.q(torch.cat([obs, action / self.a_max], dim=-1)).squeeze(-1)


class Agent:
    def __init__(self, n_obs, a_max, settings, seed=0):
        torch.manual_seed(seed)
        self.s, self.updates = settings, 0
        self.a_max = torch.as_tensor(a_max, dtype=torch.float32)
        self.actor = Actor(n_obs, a_max, settings.hidden)
        self.critics = nn.ModuleList(Critic(n_obs, a_max, settings.hidden)
                                     for _ in range(1 + settings.two_critics))
        self.slow_actor, self.slow_critics = copy.deepcopy(self.actor), copy.deepcopy(self.critics)
        self.actor_opt = torch.optim.Adam(self.actor.parameters(), settings.actor_step)
        self.critic_opt = torch.optim.Adam(self.critics.parameters(), settings.critic_step)

    @torch.no_grad()
    def act(self, obs, rng=None):
        """With rng: the action to play while learning. Without: mu(s), for evaluation."""
        action = self.actor(torch.as_tensor(obs, dtype=torch.float32))
        if rng is not None:
            xi = torch.as_tensor(rng.normal(size=action.shape), dtype=torch.float32)
            action = action + self.s.sigma_exp * self.a_max * xi
        return torch.clamp(action, -self.a_max, self.a_max).numpy()

    @torch.no_grad()
    def target(self, reward, next_obs, terminated, xi=None):
        """R + gamma (1 - terminated) * slow critic(s) at the slow actor's next action."""
        action = self.slow_actor(next_obs)
        if self.s.sigma_smooth:
            xi = torch.randn_like(action) if xi is None else xi
            noise = torch.clamp(self.s.sigma_smooth * xi, -self.s.c_smooth, self.s.c_smooth)
            action = torch.clamp(action + self.a_max * noise, -self.a_max, self.a_max)
        value = torch.stack([q(next_obs, action) for q in self.slow_critics]).min(dim=0).values
        return reward + self.s.gamma * (1 - terminated) * value

    def update(self, obs, action, reward, next_obs, terminated, xi=None):
        y = self.target(reward, next_obs, terminated, xi)
        critic_loss = sum(((q(obs, action) - y) ** 2).mean() for q in self.critics)
        self.critic_opt.zero_grad()
        critic_loss.backward()
        self.critic_opt.step()
        self.updates += 1

        if self.updates % self.s.actor_every == 0:
            # Climb the FIRST critic. actor_opt holds only theta, so w stays as it is.
            actor_loss = -self.critics[0](obs, self.actor(obs)).mean()
            self.actor_opt.zero_grad()
            actor_loss.backward()
            self.actor_opt.step()

        if self.updates % self.s.copies_every == 0:
            with torch.no_grad():
                for slow, now in ((self.slow_actor, self.actor), (self.slow_critics, self.critics)):
                    for old, new in zip(slow.parameters(), now.parameters()):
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
    rng = np.random.default_rng(seed)
    a_max = np.asarray(a_max, "f")
    agent = Agent(env.n_obs, a_max, settings, seed)
    buffer = Buffer(steps, env.n_obs, len(a_max))
    obs, _ = env.reset(seed=seed)
    for t in range(1, steps + 1):
        action = rng.uniform(-a_max, a_max) if t <= random_steps else agent.act(obs, rng)
        next_obs, reward, terminated, truncated, _ = env.step(action)
        buffer.add(obs, action, reward, next_obs, terminated)       # not: terminated or truncated
        obs = env.reset()[0] if terminated or truncated else next_obs
        if t > random_steps:
            agent.update(*buffer.draw(settings.batch, rng))
        if check and t % check_every == 0:
            check(t, agent)
    return agent


if __name__ == "__main__":
    method, seed = (sys.argv[1:] + ["ddpg", "1000"][len(sys.argv) - 1:])[:2]
    score = lambda t, agent: print(f"step {t:5d}  evaluation return "
                                   f"{rooms.play(lambda obs, rng: agent.act(obs), 200, seed=11).mean():7.2f}", flush=True)
    print(f"{method}, run {seed}. Best -k*s rule {rooms.play(rooms.k_rule(), 200, seed=11).mean():.2f}, "
          f"doing nothing {rooms.play(lambda obs, rng: 0 * obs, 200, seed=11).mean():.2f}")
    train(rooms.Rooms(blur=2.0), np.ones(4), {"ddpg": DDPG, "td3": TD3}[method], int(seed), check=score)
