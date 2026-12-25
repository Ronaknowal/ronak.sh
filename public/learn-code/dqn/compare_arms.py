"""Train many independent DQN runs side by side and save every score.

    python compare_arms.py train ARM [name=value ...] --seeds 1000 1006 --out tuning
    python compare_arms.py arms                       lists the arms

step_size may be a list, step_size=0.001,0.003: every seed is then trained once with each.

Each run has its own environment, buffer, networks and random numbers; only the matrix
multiplications are shared. Settings are at the top. One thread, processor only.
"""
import os
for name in ("OMP_NUM_THREADS", "OPENBLAS_NUM_THREADS", "MKL_NUM_THREADS"):
    os.environ[name] = "1"
import json
import sys
import time

import numpy as np
import torch

from catch_env import COLUMNS, LAST, all_pictures, evaluation_return, picture, shift
from parts import SumTree, bootstrap_value, huber, join_streams, n_step, replay_weights

torch.set_num_threads(1)

SETTINGS = dict(steps=4000, learning_starts=200, batch_size=32, gamma=0.99, hidden=64,
                step_size=1e-3, copy_every=100, buffer_size=4000, epsilon_end=0.05, epsilon_steps=2000,
                eta=0.6, zeta_start=0.4, sigma_0=0.5, buttons=3, replay=True, target_network=True,
                double=False, dueling=False, prioritised=False, n=1, noisy=False, check_every=500)
ARMS = {
    "replay+target": {}, "replay only": dict(target_network=False),
    "target only": dict(replay=False), "neither": dict(replay=False, target_network=False),
    "dqn-15": dict(buttons=15), "double-15": dict(buttons=15, double=True),
    "dueling-15": dict(buttons=15, dueling=True), "prioritised-15": dict(buttons=15, prioritised=True),
    "3-step-15": dict(buttons=15, n=3), "noisy-15": dict(buttons=15, noisy=True),
    "all five-15": dict(buttons=15, double=True, dueling=True, prioritised=True, n=3, noisy=True),
}


class Networks:
    """R small networks, one per run: 50 pixels, 64 ReLU, 64 ReLU, one value per button."""

    def __init__(self, rngs, s):
        self.s, self.runs, h = s, len(rngs), s["hidden"]
        k = s["buttons"]
        layers = [("first", 50, h, False)]
        if s["dueling"]:
            layers += [("value_hidden", h, h // 2, s["noisy"]), ("value", h // 2, 1, s["noisy"]),
                       ("advantage_hidden", h, h // 2, s["noisy"]), ("advantage", h // 2, k, s["noisy"])]
        else:
            layers += [("second", h, h, s["noisy"]), ("output", h, k, s["noisy"])]
        self.noisy_layers = [(name, i, o) for name, i, o, noisy in layers if noisy]
        pieces, self.place, start = [], {}, 0
        for name, i, o, noisy in layers:
            for part, rows in ((".W", i), (".b", 1)):
                draws = [rng.uniform(-1, 1, (rows, o)) / np.sqrt(i) for rng in rngs]
                pieces.append((name + part, np.stack(draws)))
                if noisy:
                    pieces.append((name + ".sigma" + part, np.full((self.runs, rows, o), s["sigma_0"] / np.sqrt(i))))
        flat = np.concatenate([values.reshape(self.runs, -1) for _, values in pieces], 1)
        self.flat = torch.tensor(flat, dtype=torch.float32)          # all weights, one row per run
        for name, values in pieces:
            size = values[0].size
            self.place[name] = (start, start + size, values.shape)
            start += size

    def view(self, flat):
        return {name: flat[:, a:b].reshape(shape) for name, (a, b, shape) in self.place.items()}

    def draw_noise(self, rngs):
        """Factorised noise, one sample per run, shared by the whole batch."""
        if not self.noisy_layers:
            return {}
        total = sum(i + o for _, i, o in self.noisy_layers)
        z = np.stack([rng.standard_normal(total) for rng in rngs])
        z = torch.from_numpy((np.sign(z) * np.sqrt(np.abs(z))).astype(np.float32))
        noise, start = {}, 0
        for name, i, o in self.noisy_layers:
            noise[name] = z[:, start:start + i, None], z[:, None, start + i:start + i + o]
            start += i + o
        return noise

    def layer(self, w, name, x, noise):
        W, b = w[name + ".W"], w[name + ".b"]
        if name in noise:
            into, out = noise[name]
            W, b = W + w[name + ".sigma.W"] * into * out, b + w[name + ".sigma.b"] * out
        return torch.baddbmm(b, x, W)

    def __call__(self, w, obs, noise={}):
        x = torch.relu(self.layer(w, "first", obs, noise))
        if self.s["dueling"]:
            value = self.layer(w, "value", torch.relu(self.layer(w, "value_hidden", x, noise)), noise)
            advantage = self.layer(w, "advantage", torch.relu(self.layer(w, "advantage_hidden", x, noise)), noise)
            return join_streams(value, advantage)
        return self.layer(w, "output", torch.relu(self.layer(w, "second", x, noise)), noise)


def train(seeds, **changes):
    unknown = set(changes) - set(SETTINGS)
    if unknown:
        raise ValueError(f"unknown settings: {sorted(unknown)}")
    s = SETTINGS | changes
    runs, size, gamma = len(seeds), s["buffer_size"], s["gamma"]
    streams = [np.random.SeedSequence(seed).spawn(4) for seed in seeds]
    alpha = torch.tensor(np.broadcast_to(s["step_size"], runs).copy(), dtype=torch.float32)[:, None]
    starts, weights, choices, noises = ([np.random.default_rng(x[j]) for x in streams] for j in range(4))
    net = Networks(weights, s)
    online = net.flat
    target = online.clone()
    mean, square = torch.zeros_like(online), torch.zeros_like(online)       # Adam's two averages
    obs_store, next_store = (np.zeros((runs, size, 50), np.float32) for _ in range(2))
    action_store = np.zeros((runs, size), int)
    reward_store = np.zeros((runs, size), np.float32)
    terminated_store = np.zeros((runs, size), bool)
    tree, largest = SumTree(size, runs), np.ones((runs, 1))
    run = np.arange(runs)[:, None]

    def new_ball():
        return np.array([rng.integers(COLUMNS) for rng in starts])

    ball, bat, row = new_ball(), np.full(runs, COLUMNS // 2), 0
    log = dict(evaluation=[], largest_q=np.zeros(runs))
    updates = 0
    for t in range(s["steps"]):
        obs = picture(np.full(runs, row), ball, bat).reshape(runs, 50)
        epsilon = max(s["epsilon_end"], 1 - (1 - s["epsilon_end"]) * t / s["epsilon_steps"])
        if s["noisy"]:
            epsilon = 1.0 if t < s["learning_starts"] else 0.0
        with torch.no_grad():
            q = net(net.view(online), torch.from_numpy(obs)[:, None], net.draw_noise(noises))[:, 0].numpy()
        u = np.stack([rng.random(2 + s["batch_size"]) for rng in choices])
        action = np.where(u[:, 0] < epsilon, (u[:, 1] * s["buttons"]).astype(int), q.argmax(1))
        bat = np.clip(bat + shift(action), 0, COLUMNS - 1)
        row += 1                                         # every game lasts nine steps, so runs stay in step
        terminated = row == LAST
        reward = np.where(bat == ball, 1.0, -1.0) if terminated else np.zeros(runs)
        slot = t % size
        obs_store[:, slot], action_store[:, slot], reward_store[:, slot] = obs, action, reward
        next_store[:, slot] = picture(np.full(runs, row), ball, bat).reshape(runs, 50)
        terminated_store[:, slot] = terminated
        if s["prioritised"]:
            tree.set(np.full((runs, 1), slot), largest)
        if terminated:
            ball, bat, row = new_ball(), np.full(runs, COLUMNS // 2), 0

        if t + 1 > s["learning_starts"]:
            stored = min(t + 1, size)
            if not s["replay"]:
                item = np.broadcast_to((t - np.arange(s["batch_size"])) % size, (runs, s["batch_size"]))
            elif s["prioritised"]:
                item, chance = tree.find((u[:, 2:] + np.arange(s["batch_size"])) / s["batch_size"])
            else:
                item = (u[:, 2:] * stored).astype(int)
            path = (item[..., None] + np.arange(s["n"])) % size          # n steps from each item
            newest = path == slot                                        # nothing is stored after it
            total, keep, last = n_step(reward_store[run[..., None], path], terminated_store[run[..., None], path],
                                       newest, gamma)
            last_item = np.take_along_axis(path, last[..., None], -1)[..., 0]
            obs_batch = torch.from_numpy(obs_store[run, item])
            next_batch = torch.from_numpy(next_store[run, last_item])
            action_batch = torch.from_numpy(action_store[run, item])[..., None]
            with torch.no_grad():
                w_target = net.view(target if s["target_network"] else online)
                q_target = net(w_target, next_batch, net.draw_noise(noises))
                q_online = net(net.view(online), next_batch, net.draw_noise(noises)) if s["double"] else None
                target_value = torch.from_numpy((total).astype(np.float32)) + \
                    torch.from_numpy(keep.astype(np.float32)) * bootstrap_value(q_target, q_online)
            online.requires_grad_(True)
            value = net(net.view(online), obs_batch, net.draw_noise(noises)).gather(-1, action_batch)[..., 0]
            delta = target_value - value
            loss = huber(delta)
            if s["prioritised"]:
                zeta = s["zeta_start"] + (1 - s["zeta_start"]) * t / s["steps"]
                loss = loss * torch.from_numpy(replay_weights(chance, stored, zeta).astype(np.float32))
            gradient, = torch.autograd.grad(loss.mean(-1).sum(), online)
            online = online.detach()
            updates += 1
            mean.lerp_(gradient, 0.1)
            square.mul_(0.999).addcmul_(gradient, gradient, value=0.001)
            online = online - alpha * (mean / (1 - 0.9 ** updates)) / \
                ((square / (1 - 0.999 ** updates)).sqrt() + 1e-8)
            if s["prioritised"]:
                priority = (delta.detach().abs().numpy() + 1e-3) ** s["eta"]
                tree.set(item, priority)
                largest = np.maximum(largest, priority.max(1, keepdims=True))
            log["largest_q"] = np.maximum(log["largest_q"], value.detach().abs().amax(1).numpy())
            if updates % s["copy_every"] == 0:
                target = online.clone()
        if (t + 1) % s["check_every"] == 0:
            w = net.view(online)
            log["evaluation"].append(evaluate(net, w, runs))
    w = net.view(online)
    pictures = torch.from_numpy(all_pictures().reshape(1, -1, 50)).expand(runs, -1, -1)
    dead = (torch.relu(net.layer(w, "first", pictures, {})).amax(1) == 0).sum(1)
    return dict(evaluation=np.array(log["evaluation"]).T, largest_q=log["largest_q"],
                dead_units=dead.numpy()), net, online


def evaluate(net, w, runs):
    """evaluation return of every run: exploration and noise off, exact over the five starts."""
    ball = np.tile(np.arange(COLUMNS), (runs, 1))
    bat = np.full((runs, COLUMNS), COLUMNS // 2)
    for row in range(LAST):
        obs = torch.from_numpy(picture(np.full_like(ball, row), ball, bat).reshape(runs, COLUMNS, 50))
        with torch.no_grad():
            bat = np.clip(bat + shift(net(w, obs).argmax(-1).numpy()), 0, COLUMNS - 1)
    return np.where(bat == ball, 1.0, -1.0).mean(1)


if __name__ == "__main__":
    if sys.argv[1:2] == ["train"]:
        words = sys.argv[2:]
        first, stop = (int(x) for x in words[words.index("--seeds") + 1:][:2])
        folder = words[words.index("--out") + 1]
        arm, extra, sizes = words[0], {}, [SETTINGS["step_size"]]
        for word in words[1:words.index("--seeds")]:
            key, _, number = word.partition("=")
            if key == "step_size":
                sizes = [float(x) for x in number.split(",")]
            else:
                extra[key] = type(SETTINGS[key])(float(number))
        began, count = time.time(), stop - first
        result, _, _ = train(list(range(first, stop)) * len(sizes),
                             **(ARMS[arm] | extra | dict(step_size=np.repeat(sizes, count))))
        os.makedirs(folder, exist_ok=True)
        print(f"{len(sizes) * count} runs in {time.time() - began:.0f} s")
        for j, step_size in enumerate(sizes):
            part = slice(j * count, (j + 1) * count)
            changes = extra | dict(step_size=step_size)
            label = "_".join([arm.replace(" ", "-")] + [f"{k}={v:g}" for k, v in changes.items()] + [f"{first}-{stop}"])
            record = dict(arm=arm, changes=changes, seeds=[first, stop],
                          evaluation=result["evaluation"][part].round(3).tolist(),
                          largest_q=result["largest_q"][part].round(3).tolist(),
                          dead_units=result["dead_units"][part].tolist())
            path = os.path.join(folder, label + ".json")
            with open(path + ".part", "w") as f:
                json.dump(record, f)
            os.replace(path + ".part", path)               # a stopped job never leaves half a file
            print(f"{label}: speed {result['evaluation'][part].mean():.3f}  "
                  f"curve {result['evaluation'][part].mean(0).round(2)}  "
                  f"largest |Q| {result['largest_q'][part].max():.2f}  dead {result['dead_units'][part].max()}")
    else:
        for name, changes in ARMS.items():
            print(f"{name:16s}", changes)
