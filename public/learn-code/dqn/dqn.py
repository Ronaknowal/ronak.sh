"""A complete DQN learner for Catch, one run at a time, with the names used on the page."""
import os
os.environ["OMP_NUM_THREADS"] = "1"
import numpy as np
import torch
from torch import nn

from catch_env import Catch, evaluation_return
from parts import bootstrap_value, huber

torch.set_num_threads(1)


class ReplayBuffer:
    """A ring: when it is full, the newest step replaces the oldest."""

    def __init__(self, size):
        self.obs = np.zeros((size, 10, 5), np.float32)
        self.next_obs = np.zeros((size, 10, 5), np.float32)
        self.action = np.zeros(size, np.int64)
        self.reward = np.zeros(size, np.float32)
        self.terminated = np.zeros(size, np.float32)      # not "terminated or truncated"
        self.size, self.count = size, 0

    def add(self, obs, action, reward, next_obs, terminated):
        i = self.count % self.size
        self.obs[i], self.action[i], self.reward[i] = obs, action, reward
        self.next_obs[i], self.terminated[i] = next_obs, terminated
        self.count += 1

    def sample(self, batch_size, rng):
        i = rng.integers(min(self.count, self.size), size=batch_size)
        return [torch.from_numpy(x[i]) for x in (self.obs, self.action, self.reward, self.next_obs, self.terminated)]


def q_network(buttons=3):
    return nn.Sequential(nn.Flatten(), nn.Linear(50, 64), nn.ReLU(), nn.Linear(64, 64), nn.ReLU(),
                         nn.Linear(64, buttons))


def train(seed, steps=4000, learning_starts=200, batch_size=32, gamma=0.99, alpha=0.003,
          copy_every=100, double=False):
    torch.manual_seed(seed)
    rng = np.random.default_rng(seed)
    env, buffer = Catch(), ReplayBuffer(steps)
    online, target_net = q_network(), q_network()
    target_net.load_state_dict(online.state_dict())       # w^- starts as a copy of w
    optimiser = torch.optim.Adam(online.parameters(), lr=alpha)
    updates, scores = 0, []

    def greedy(obs):
        with torch.no_grad():
            return online(torch.from_numpy(obs)).argmax(1).numpy()

    obs, _ = env.reset(seed=seed)
    for t in range(steps):
        epsilon = max(0.05, 1 - 0.95 * t / 2000)
        action = int(rng.integers(3)) if rng.random() < epsilon else int(greedy(obs[None])[0])
        next_obs, reward, terminated, truncated, _ = env.step(action)
        buffer.add(obs, action, reward, next_obs, terminated)
        obs = env.reset()[0] if terminated or truncated else next_obs

        if t + 1 > learning_starts:
            b_obs, b_action, b_reward, b_next_obs, b_terminated = buffer.sample(batch_size, rng)
            with torch.no_grad():                         # the target is a fixed number
                q_target = target_net(b_next_obs)
                next_value = bootstrap_value(q_target, online(b_next_obs) if double else None)
                target = b_reward + gamma * (1 - b_terminated) * next_value
            value = online(b_obs).gather(1, b_action[:, None])[:, 0]
            loss = huber(target - value).mean()
            optimiser.zero_grad()
            loss.backward()
            optimiser.step()
            updates += 1
            if updates % copy_every == 0:
                target_net.load_state_dict(online.state_dict())
        if (t + 1) % 500 == 0:
            scores.append(evaluation_return(greedy))
    return scores


if __name__ == "__main__":
    print("evaluation return (random buttons -0.6, perfect play +1)")
    print("step     " + "".join(f"{t:7d}" for t in range(500, 4001, 500)))
    for seed in range(3):
        print(f"run {seed}    " + "".join(f"{score:+7.1f}" for score in train(seed)))
