"""IQL with networks: V leans, Q averages, and the policy clones what turned out well.

python iql.py            one notebook of 1,000 barrels, tau_V = 0.99
"""
import copy

import numpy as np
import torch
from torch import nn
from barrel import ACTIONS, GAMMA, MONTHS, make_notebook
from arms import counts, likeliest
from table_iql import two_fits

torch.set_num_threads(1)
PAY = 10.0                                       # rewards are divided by this


def features(obs):
    return (torch.as_tensor(obs, dtype=torch.float32)[:, None] - 3.5) / 3.5


def network(outputs):
    return nn.Sequential(nn.Linear(1, 32), nn.ReLU(), nn.Linear(32, 32), nn.ReLU(), nn.Linear(32, outputs))


class IQL:
    def __init__(self, seed, tau_V=0.99, sharpness=3.0, u_max=100.0, kappa=0.01, lr=1e-3):
        torch.manual_seed(seed)
        self.v, self.q, self.policy = network(1), network(ACTIONS), network(ACTIONS)
        self.q_slow = copy.deepcopy(self.q)
        self.tau_V, self.sharpness, self.u_max, self.kappa = tau_V, sharpness * PAY, u_max, kappa
        self.adam = [torch.optim.Adam(net.parameters(), lr) for net in (self.v, self.q, self.policy)]

    def update(self, obs, action, reward, next_obs, terminated):
        with torch.no_grad():
            q_logged = self.q_slow(obs).gather(1, action)            # only the action in the line
        gap = q_logged - self.v(obs)
        weight = torch.where(gap > 0, self.tau_V, 1 - self.tau_V)
        self._step(0, (weight * gap ** 2).mean())                    # 1. V: the lopsided square

        with torch.no_grad():
            advantage = q_logged - self.v(obs)
            u = torch.exp(self.sharpness * advantage).clamp(max=self.u_max)
            target = reward + GAMMA * (1 - terminated) * self.v(next_obs)
        log_pi = torch.log_softmax(self.policy(obs), 1).gather(1, action)
        self._step(2, -(u * log_pi).mean())                          # 2. policy: weighted cloning
        self._step(1, ((self.q(obs).gather(1, action) - target) ** 2).mean())   # 3. Q: the plain square
        with torch.no_grad():                                        # 4. the slow copy follows
            for slow, fast in zip(self.q_slow.parameters(), self.q.parameters()):
                slow += self.kappa * (fast - slow)

    def _step(self, i, loss):
        self.adam[i].zero_grad()
        loss.backward()
        self.adam[i].step()


def read_out(agent, N):
    """V in month 0 in units of pay, and the likeliest logged action of every month."""
    with torch.no_grad():
        months = features(np.arange(MONTHS))
        return PAY * agent.v(months)[0].item(), likeliest(agent.policy(months).numpy().astype(float), N)


def train(book, seed, tau_V, updates=3000, batch=256, watch=None):
    agent = IQL(seed, tau_V)
    lines = [features(book["obs"]), torch.as_tensor(book["action"])[:, None],
             torch.as_tensor(book["reward"], dtype=torch.float32)[:, None] / PAY,
             features(book["next_obs"]), torch.as_tensor(book["terminated"], dtype=torch.float32)[:, None]]
    rng = np.random.default_rng(seed)
    for update in range(updates):
        if watch and update % watch[0] == 0:
            watch[1](update, agent)
        pick = torch.as_tensor(rng.integers(len(lines[0]), size=batch))
        agent.update(*(column[pick] for column in lines))
    if watch:
        watch[1](updates, agent)
    return agent


def states_nobody_left(book):
    """Months in which a trip was cut and from which no line starts: V there would be a guess."""
    cut = set(book["next_obs"][book["truncated"]].tolist())
    return sorted(cut - set(book["obs"].tolist()))


if __name__ == "__main__":
    book = make_notebook(1000, seed=1000)
    N, r, T = counts(book)
    print(f"{len(book['obs'])} lines; cut into a month that no line leaves: {states_nobody_left(book) or 'none'}")
    beta = N / N.sum(1, keepdims=True)
    table = two_fits(beta, r, T, 0.99)[1][0]
    print("updates   V(0)   likeliest logged action, months 0 to 7 (S sells, > stores, F goes to a fair)")

    def show(update, agent):
        v, choice = read_out(agent, N)
        print(f"{update:7} {v:6.2f}   {''.join('S>FFF'[a] for a in choice)}")

    train(book, seed=1000, tau_V=0.99, watch=(500, show))
    print(f"V(0) of the table on the same notebook: {table:.2f}")
