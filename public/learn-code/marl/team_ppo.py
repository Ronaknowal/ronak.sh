"""PPO for the two hands, with two switches:

  shared      one network for both hands (True) or one for each hand (False)
  all_seeing  the critic reads the whole stage (True) or only the hand's own view (False)

The actor always reads its own view and a label that says which hand it is.
Several runs train side by side: every weight has a first axis "network", and no
number passes from one run to another.

  python team_ppo.py <shared 0/1> <all_seeing 0/1> <step size> <first seed> <runs> [updates]
"""
import json
import os
import sys
import time

os.environ.setdefault("OMP_NUM_THREADS", "1")
import numpy as np
import torch
from strike_the_set import LIMIT, Strike, draw_layouts

torch.set_num_threads(1)
NIGHTS, PASSES, GAMMA, LAM, CLIP = 128, 4, 0.99, 0.95, 0.2
C_ENT, MAX_SLOPE, CHECK_EVERY, CHECK_NIGHTS = 0.01, 0.5, 25, 2000
CHECK_LAYOUTS = draw_layouts(np.random.default_rng(777), CHECK_NIGHTS)


class Networks:
    """`copies` small networks (two hidden layers of 64, tanh) held in one stack."""

    def __init__(self, sizes, seeds, per_run):
        layers = []
        for seed in seeds:
            torch.manual_seed(seed)
            for _ in range(per_run):
                layers.append([torch.nn.Linear(a, b) for a, b in zip(sizes, sizes[1:])])
        self.weights = []
        for depth in range(len(sizes) - 1):
            self.weights.append(torch.stack([net[depth].weight.detach().T for net in layers]).requires_grad_())
            self.weights.append(torch.stack([net[depth].bias.detach()[None] for net in layers]).requires_grad_())

    def __call__(self, x):                                   # x: network, rows, inputs
        last = len(self.weights) - 2
        for k in range(0, len(self.weights), 2):
            x = torch.baddbmm(self.weights[k + 1], x, self.weights[k])
            if k < last:
                x = torch.tanh(x)
        return x

    def limit_slopes(self):
        """Each network's gradient is cut to length MAX_SLOPE by itself."""
        length = torch.sqrt(sum((w.grad ** 2).sum((1, 2)) for w in self.weights))
        for w in self.weights:
            w.grad *= (MAX_SLOPE / (length + 1e-6)).clamp(max=1)[:, None, None]


def to_networks(x, shared):
    """run, rows, hand, ... -> network, rows, ...   (shared: both hands' rows go to one network)"""
    runs, rows = x.shape[:2]
    if shared:
        return x.reshape(runs, rows * 2, *x.shape[3:])
    return x.transpose(1, 2).reshape(runs * 2, rows, *x.shape[3:])


def from_networks(y, shared, runs):
    if shared:
        return y.reshape(runs, -1, 2, *y.shape[2:])
    return y.reshape(runs, 2, *y.shape[1:]).transpose(1, 2)


def with_label(x):
    """run, rows, hand, inputs -> the same with a one-hot label of the hand"""
    return torch.cat([x, torch.eye(2).expand(*x.shape[:2], 2, 2)], -1)


def team_advantages(reward, value, terminated, last_value):
    """GAE for the team. All arrays: step, run, night(, hand). The value is kept unless the TEAM has ended."""
    advantage, later, next_value = torch.zeros_like(value), torch.zeros_like(value[0]), last_value
    for t in reversed(range(len(value))):
        goes_on = (~terminated[t]).float()[..., None]
        delta = reward[t][..., None] + GAMMA * goes_on * next_value - value[t]
        later = delta + GAMMA * LAM * goes_on * later
        advantage[t], next_value = later, value[t]
    return advantage


class Team:
    def __init__(self, shared, all_seeing, step_size, seeds):
        self.shared, self.all_seeing, self.seeds, self.runs = shared, all_seeing, seeds, len(seeds)
        per_run = 1 if shared else 2
        self.actor = Networks([65, 64, 64, 5], seeds, per_run)
        self.critic = Networks([69 if all_seeing else 65, 64, 64, 1], [s + 10 ** 6 for s in seeds], per_run)
        self.optimizer = torch.optim.Adam(self.actor.weights + self.critic.weights, lr=step_size, eps=1e-5)
        self.draws = [np.random.default_rng([s, 5]) for s in seeds]
        self.env = Strike(NIGHTS * self.runs)

    def split(self, x):                                      # all nights -> run, night, ...
        return torch.as_tensor(x).reshape(self.runs, -1, *x.shape[1:])

    def logits(self, view):
        return from_networks(self.actor(to_networks(view, self.shared)), self.shared, self.runs)

    def value(self, critic_input):
        return from_networks(self.critic(to_networks(critic_input, self.shared)), self.shared, self.runs)[..., 0]

    def collect(self):
        """One curtain-to-curtain batch: NIGHTS nights per run, own views for the actor."""
        env, keep = self.env, {k: [] for k in ("view", "seen", "action", "log_old", "value", "reward", "terminated", "acts", "running")}
        obs, info = env.reset(layouts=np.concatenate([draw_layouts(rng, NIGHTS) for rng in self.draws]))
        running = torch.ones(self.runs, NIGHTS, dtype=torch.bool)
        for _ in range(LIMIT):
            view = with_label(self.split(obs))
            seen = with_label(self.split(env.state())[:, :, None].expand(-1, -1, 2, -1)) if self.all_seeing else view
            log_chance = torch.log_softmax(self.logits(view), -1)
            u = torch.as_tensor(np.stack([rng.random((NIGHTS, 2, 1), np.float32) for rng in self.draws]))
            action = (log_chance.exp().cumsum(-1) < u).sum(-1).clamp(max=4)
            row = dict(view=view, seen=seen, action=action, value=self.value(seen), running=running,
                       log_old=log_chance.gather(-1, action[..., None])[..., 0], acts=self.split(info["acts"]))
            obs, reward, terminated, truncated, info = env.step(action.reshape(-1, 2).numpy())
            row.update(reward=self.split(reward).float(), terminated=self.split(terminated))
            running = ~self.split(terminated)
            for k, v in row.items():
                keep[k].append(v)
        return {k: torch.stack(v) for k, v in keep.items()}

    def update(self):
        with torch.no_grad():
            batch = self.collect()
            # every night has ended by the last step (the curtain), so no value is needed after it
            batch["advantage"] = team_advantages(batch["reward"], batch["value"], batch["terminated"], torch.zeros_like(batch["value"][0]))
            batch["target"] = batch["advantage"] + batch["value"]
            batch["running"] = batch["running"][..., None].expand(-1, -1, -1, 2)
            training_return = batch["reward"].sum(0).mean(1)
            flat = {k: v.transpose(0, 1).flatten(1, 2) for k, v in batch.items() if k not in ("reward", "terminated")}
            acts = flat["acts"].float()                       # policy: only steps in which the hand has an act
            count = acts.sum((1, 2), keepdim=True)
            mean = (flat["advantage"] * acts).sum((1, 2), keepdim=True) / count
            spread = (((flat["advantage"] - mean) ** 2 * acts).sum((1, 2), keepdim=True) / count).sqrt()
            rows = {k: to_networks(v, self.shared) for k, v in flat.items()}
            advantage = to_networks((flat["advantage"] - mean) / (spread + 1e-8), self.shared)
            acts, running = rows["acts"].float(), rows["running"].float()   # critic: every step of the team's night
        for _ in range(PASSES):
            log_chance = torch.log_softmax(self.actor(rows["view"]), -1)
            ratio = (log_chance.gather(-1, rows["action"][..., None])[..., 0] - rows["log_old"]).exp()
            gain = torch.min(ratio * advantage, ratio.clamp(1 - CLIP, 1 + CLIP) * advantage)
            entropy = -(log_chance.exp() * log_chance).sum(-1)
            policy_loss = -((gain + C_ENT * entropy) * acts).sum(1) / acts.sum(1)
            miss = (self.critic(rows["seen"])[..., 0] - rows["target"]) ** 2
            value_loss = (miss * running).sum(1) / running.sum(1)
            self.optimizer.zero_grad()
            (policy_loss.sum() + value_loss.sum()).backward()   # networks share no weights: a sum trains each by itself
            self.actor.limit_slopes()
            self.critic.limit_slopes()
            self.optimizer.step()
        return training_return

    @torch.no_grad()
    def check(self):
        """Evaluation: likeliest move, the same 2,000 nights for every run."""
        env = Strike(CHECK_NIGHTS * self.runs)
        obs, _ = env.reset(layouts=np.tile(CHECK_LAYOUTS, (self.runs, 1)))
        total = np.zeros(env.n)
        for _ in range(LIMIT):
            obs, reward, *_ = env.step(self.logits(with_label(self.split(obs))).argmax(-1).reshape(-1, 2).numpy())
            total += reward
        return total.reshape(self.runs, -1).mean(1), (~env.left.any(1)).reshape(self.runs, -1).sum(1)


def train(shared, all_seeing, step_size, seeds, updates=150):
    team = Team(shared, all_seeing, step_size, seeds)
    history = [team.check()]
    for k in range(1, updates + 1):
        training_return = team.update()
        if k % CHECK_EVERY == 0:
            history.append(team.check())
    return team, history, training_return


if __name__ == "__main__":
    shared, all_seeing, step_size = int(sys.argv[1]), int(sys.argv[2]), float(sys.argv[3])
    first, runs, updates = int(sys.argv[4]), int(sys.argv[5]), int(sys.argv[6]) if len(sys.argv) > 6 else 150
    clock, seeds = time.process_time(), list(range(first, first + runs))
    team, history, training_return = train(bool(shared), bool(all_seeing), step_size, seeds, updates)
    os.makedirs("runs", exist_ok=True)
    name = f"runs/{shared}{all_seeing}_{step_size:g}_{first}"
    np.savez(name + ".npz", *[w.detach().numpy() for w in team.actor.weights])
    records = [dict(shared=shared, all_seeing=all_seeing, step_size=step_size, seed=seed, updates=updates,
                    evaluation_return=[round(float(h[0][i]), 5) for h in history],
                    nights_cleared=[int(h[1][i]) for h in history], last_training_return=round(float(training_return[i]), 4))
               for i, seed in enumerate(seeds)]
    json.dump(records, open(name + ".json", "w"))
    for r in records:
        print(r["seed"], "return", r["evaluation_return"][0], "->", r["evaluation_return"][-1], " both gone", r["nights_cleared"][-1], "of", CHECK_NIGHTS)
    print(f"processor time {time.process_time() - clock:.0f} s")
