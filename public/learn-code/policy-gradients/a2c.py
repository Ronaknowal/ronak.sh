"""REINFORCE and A2C with small networks on our CartPole.

One file, four ways to weigh the score of an action:

    none      G_t
    average   G_t - running average of earlier returns
    critic    G_t - V(S_t),    with V added when the time limit cuts an episode
    a2c       n-step target - V(S_t), from short pieces of 8 environments

    python a2c.py            trains two A2C runs (about 2 minutes)
"""
import os
os.environ.setdefault("OMP_NUM_THREADS", "1")      # one thread, set before torch loads

import numpy as np
import torch
from torch import nn
from torch.distributions import Categorical, Normal

from cartpole import CartPoleBatch

torch.set_num_threads(1)
ARMS = ("none", "average", "critic", "a2c")


def tensor(x):
    return torch.as_tensor(np.asarray(x), dtype=torch.float32)


def network(n_in, n_out):
    net = nn.Sequential(nn.Linear(n_in, 64), nn.Tanh(),
                        nn.Linear(64, 64), nn.Tanh(), nn.Linear(64, n_out))
    with torch.no_grad():                          # start close to a fair coin
        net[-1].weight *= 0.01
        net[-1].bias *= 0
    return net


class SoftmaxPolicy(nn.Module):
    """Observation -> one logit per action -> probabilities."""

    def __init__(self, n_obs, n_actions):
        super().__init__()
        self.logits = network(n_obs, n_actions)

    def forward(self, obs):
        return Categorical(logits=self.logits(obs))


class GaussianPolicy(nn.Module):
    """Observation -> mean of an amount; the spread is one learned number."""

    def __init__(self, n_obs):
        super().__init__()
        self.mean = network(n_obs, 1)
        self.log_sigma = nn.Parameter(torch.zeros(1))

    def forward(self, obs):
        return Normal(self.mean(obs).squeeze(-1), self.log_sigma.exp())


def n_step_targets(reward, terminated, truncated, value_next, gamma):
    """Targets for a piece with n steps (rows) of N environments (columns).

    value_next[t] is V(last observation reached by step t), read BEFORE any
    reset. terminated decides whether that value counts. Either flag cuts the sum.
    """
    target = np.zeros_like(reward, dtype=float)
    ahead = value_next[-1]                                  # the piece ran out
    for t in reversed(range(len(reward))):
        ahead = np.where(truncated[t], value_next[t], ahead)     # cut: value kept
        ahead = np.where(terminated[t], 0.0, ahead)              # ended: nothing left
        ahead = reward[t] + gamma * ahead
        target[t] = ahead
    return target


def collect_piece(env, obs, policy, critic, n_steps):
    """n_steps moves in every environment. Returns the piece and the next obs."""
    rows = {k: [] for k in ("obs", "action", "reward", "terminated", "truncated", "value_next")}
    for _ in range(n_steps):
        with torch.no_grad():
            action = policy(tensor(obs)).sample().numpy()
        next_obs, reward, terminated, truncated, _ = env.step(action)
        with torch.no_grad():
            value_next = critic(tensor(next_obs)).squeeze(-1).numpy()
        for key, item in zip(rows, (obs, action, reward, terminated, truncated, value_next)):
            rows[key].append(item)
        over = terminated | truncated
        obs = env.reset(mask=over)[0] if over.any() else next_obs
    return {k: np.array(v) for k, v in rows.items()}, obs


def collect_episodes(env, policy, critic=None, gamma=0.99):
    """One whole episode per environment, and its rewards to go."""
    obs, _ = env.reset()
    size, open_ = env.size, np.ones(env.size, bool)
    rows = {k: [] for k in ("obs", "action", "reward", "mask")}
    after, cut = np.zeros(size), np.zeros(size, bool)       # value after the last step
    while open_.any():
        with torch.no_grad():
            action = policy(tensor(obs)).sample().numpy()
        next_obs, reward, terminated, truncated, _ = env.step(action)
        for key, item in zip(rows, (obs, action, reward * open_, open_.copy())):
            rows[key].append(item)
        cut_now = open_ & truncated & ~terminated
        cut |= cut_now
        if critic is not None and cut_now.any():
            with torch.no_grad():
                after[cut_now] = critic(tensor(next_obs)).squeeze(-1).numpy()[cut_now]
        over = terminated | truncated
        open_ &= ~over
        obs = env.reset(mask=over)[0] if over.any() else next_obs   # refilled, not counted
    ep = {k: np.array(v) for k, v in rows.items()}
    G, ahead = np.zeros_like(ep["reward"]), after
    for t in reversed(range(len(G))):
        ahead = np.where(ep["mask"][t], ep["reward"][t] + gamma * ahead, ahead)
        G[t] = ahead
    return ep, G, cut


def update(policy, critic, optimizers, obs, action, target, base, mask=None,
           c_v=0.5, c_ent=0.0):
    """One step up J: weight every score by (target - base), base held constant."""
    mask = torch.ones(target.shape) if mask is None else tensor(mask)
    steps = mask.sum()
    dist = policy(tensor(obs))
    log_prob = dist.log_prob(tensor(action))
    if critic is None:
        advantage, critic_loss = tensor(target) - base, torch.zeros(())
    else:
        value = critic(tensor(obs)).squeeze(-1)
        advantage = tensor(target) - value.detach()        # no policy gradient into V
        critic_loss = ((tensor(target) - value) ** 2 * mask).sum() / steps
    policy_loss = -(log_prob * advantage * mask).sum() / steps
    entropy = (dist.entropy() * mask).sum() / steps
    loss = policy_loss + c_v * critic_loss - c_ent * entropy
    for opt in optimizers:
        opt.zero_grad()
    loss.backward()
    for opt in optimizers:
        nn.utils.clip_grad_norm_(opt.param_groups[0]["params"], 0.5)
        opt.step()
    return {"policy_loss": policy_loss.item(), "critic_loss": critic_loss.item(),
            "entropy": entropy.item()}


def evaluate(policy, seed, episodes=20):
    """Evaluation return: fresh episodes, exploration off (the likeliest push)."""
    env = CartPoleBatch(episodes)
    obs, _ = env.reset(seed=seed)
    total, open_ = np.zeros(episodes), np.ones(episodes, bool)
    while open_.any():
        with torch.no_grad():
            action = policy(tensor(obs)).probs.argmax(-1).numpy()
        obs, reward, terminated, truncated, _ = env.step(action)
        total += reward * open_
        over = terminated | truncated
        open_ &= ~over
        if over.any() and open_.any():
            obs, _ = env.reset(mask=over)
    return float(total.mean())


def train(arm, alpha, seed, steps=60_000, gamma=0.99, size=8, n_steps=5,
          c_ent=0.0, checks=10):
    """Train one run. Returns evaluation returns at `checks` evenly spaced points."""
    if arm not in ARMS:
        raise ValueError(f"arm must be one of {ARMS}")
    torch.manual_seed(seed)
    env = CartPoleBatch(size)
    obs, _ = env.reset(seed=seed)
    policy = SoftmaxPolicy(env.n_obs, env.n_actions)
    critic = network(env.n_obs, 1) if arm in ("critic", "a2c") else None
    optimizers = [torch.optim.Adam(net.parameters(), lr=alpha)
                  for net in (policy, critic) if net is not None]
    log = {"arm": arm, "alpha": alpha, "seed": seed, "steps": [], "evaluation": [],
           "entropy": [], "critic_loss": [], "episodes": 0, "cut": 0, "updates": 0}
    used, average, seen = 0, 0.0, 0.0
    while used < steps:
        if arm == "a2c":
            piece, obs = collect_piece(env, obs, policy, critic, n_steps)
            target = n_step_targets(piece["reward"], piece["terminated"],
                                    piece["truncated"], piece["value_next"], gamma)
            info = update(policy, critic, optimizers, piece["obs"], piece["action"],
                          target, None, c_ent=c_ent)
            used += target.size
            log["episodes"] += int((piece["terminated"] | piece["truncated"]).sum())
            log["cut"] += int((piece["truncated"] & ~piece["terminated"]).sum())
        else:
            ep, G, cut = collect_episodes(env, policy, critic, gamma)
            base = average / seen if arm == "average" and seen else 0.0
            info = update(policy, critic, optimizers, ep["obs"], ep["action"], G, base,
                          ep["mask"], c_ent=c_ent)
            used += int(ep["mask"].sum())
            batch_mean = G[ep["mask"]].mean()                # used from the NEXT update on
            average, seen = 0.9 * average + 0.1 * batch_mean, 0.9 * seen + 0.1
            log["episodes"] += size
            log["cut"] += int(cut.sum())
        log["updates"] += 1
        while len(log["steps"]) < checks and used >= steps * (len(log["steps"]) + 1) / checks:
            check = len(log["steps"])
            log["steps"].append(used)
            log["evaluation"].append(evaluate(policy, seed=[seed, 77, check]))
            log["entropy"].append(info["entropy"])
            log["critic_loss"].append(info["critic_loss"])
    log["score"] = float(np.mean(log["evaluation"]))
    return log, policy


if __name__ == "__main__":
    print("A2C, 8 environments, 5 steps per piece, the same seed with two step sizes")
    for alpha in (0.003, 0.01):
        log, _ = train("a2c", alpha, seed=0)
        print(f"\nstep size {alpha}\n  steps  return  entropy  critic loss")
        for row in list(zip(log["steps"], log["evaluation"], log["entropy"], log["critic_loss"]))[1::2]:
            print("{:7d}  {:6.1f}  {:7.3f}  {:11.2f}".format(*row))
