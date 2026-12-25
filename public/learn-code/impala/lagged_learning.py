"""Actor-critic on CartPole while the acting policy is a fixed number of updates old.

    python lagged_learning.py demo                              a short look, about a minute
    python lagged_learning.py train NAME POLES CHECKS STEPS SEEDS ARMS RATES    one group, saved in runs/

ARMS is a comma list of correction:lag, for example none:0,vtrace:32. The corrections are
    none     old pieces are used as if the current policy had made them
    policy   min(1, rho) on the policy step only; the critic's target is not corrected
    vtrace   the V-trace target with both limits at 1, and min(1, rho) on the policy step
Many runs are trained side by side to save time. Each has its own weights and random numbers.
Nothing here is distributed: the lag is produced by keeping old copies of the weights.
"""
import os
for name in ("OMP_NUM_THREADS", "OPENBLAS_NUM_THREADS", "MKL_NUM_THREADS"):
    os.environ.setdefault(name, "1")
import json
import math
import pathlib
import sys

import numpy as np
import torch

from cartpole import START, CartPoleBatch
from vtrace import policy_advantage, v_trace

torch.set_num_threads(1)
GAMMA, PIECE, HIDDEN, LONGEST_STEP = 0.99, 10, 64, 0.5


class Poles(CartPoleBatch):
    """`poles` copies for each run; each run draws its own starting positions."""

    def __init__(self, seeds, poles):
        super().__init__(len(seeds) * poles)
        self.poles, self.rngs = poles, [np.random.default_rng(seed) for seed in seeds]

    def restart(self, mask):
        for i in np.flatnonzero(mask):
            self.state[i] = self.rngs[i // self.poles].uniform(-START, START, 4)
        self.steps[mask], self.playing[mask] = 0, True
        return self.state.astype(np.float32)


def start_weights(seeds, outputs, small):
    """Three layers for every run. `small` makes the first policy almost even."""
    runs = []
    for seed in seeds:
        g, layers = torch.Generator().manual_seed(seed), []
        for a, b in ((4, HIDDEN), (HIDDEN, HIDDEN), (HIDDEN, outputs)):
            reach = 1 / math.sqrt(a)
            layers += [(2 * torch.rand(b, a, generator=g) - 1) * reach, (2 * torch.rand(b, 1, generator=g) - 1) * reach]
        if small:
            layers[4], layers[5] = 0.01 * layers[4], 0 * layers[5]
        runs.append(layers)
    return [torch.stack(part).requires_grad_() for part in zip(*runs)]


def forward(weights, x):                                          # x: [run, sample, 4]
    for i in (0, 2):
        x = torch.tanh(torch.baddbmm(weights[i + 1].transpose(1, 2), x, weights[i].transpose(1, 2)))
    return torch.baddbmm(weights[5].transpose(1, 2), x, weights[4].transpose(1, 2))


class Adam:
    """Adam with one step size, and one limit on the gradient's length, per run."""

    def __init__(self, weights, alpha):
        self.weights, self.alpha, self.t = weights, alpha[:, None, None], 0
        self.mean = [torch.zeros_like(w) for w in weights]
        self.square = [torch.zeros_like(w) for w in weights]

    @torch.no_grad()
    def step(self):
        self.t += 1
        length = torch.sqrt(sum((w.grad ** 2).sum((1, 2)) for w in self.weights))
        shrink = (LONGEST_STEP / (length + 1e-6)).clip(max=1)[:, None, None]
        for w, mean, square in zip(self.weights, self.mean, self.square):
            g = w.grad * shrink
            mean.mul_(0.9).add_(0.1 * g)
            square.mul_(0.999).add_(0.001 * g * g)
            w -= self.alpha * (mean / (1 - 0.9 ** self.t)) / (torch.sqrt(square / (1 - 0.999 ** self.t)) + 1e-8)
            w.grad = None


def examine(policy, seeds, check, episodes=10):
    """Evaluation return: mean over `episodes` whole episodes, always the likelier action."""
    runs = len(seeds)
    env = Poles([[seed, 1, check] for seed in seeds], episodes)
    obs, total, open_ = env.restart(np.ones(env.size, bool)), np.zeros(env.size), np.ones(env.size, bool)
    while open_.any():
        with torch.no_grad():
            action = forward(policy, torch.from_numpy(obs).view(runs, episodes, 4)).argmax(-1).view(-1).numpy()
        obs, reward, terminated, truncated, _ = env.step(action)
        total += reward * open_
        over = terminated | truncated
        open_ &= ~over
        if over.any():
            obs = env.restart(over)
    return total.reshape(runs, episodes).mean(1)


def collect(env, obs, policy, draws):
    """One piece from every pole, with the chances of the policy that really acted."""
    runs, poles, rows = draws.shape[1], draws.shape[2], []
    for t in range(PIECE):
        x = torch.from_numpy(obs).view(runs, poles, 4)
        with torch.no_grad():
            log_chance = torch.log_softmax(forward(policy, x), -1)
        action = (draws[t] < log_chance[..., 1].exp()).long()
        after, reward, terminated, truncated, _ = env.step(action.view(-1).numpy())
        shape = lambda array: torch.from_numpy(array).view(runs, poles)
        rows.append((x, action, log_chance.gather(-1, action[..., None])[..., 0], shape(reward).float(),
                     torch.from_numpy(after).view(runs, poles, 4), shape(terminated), shape(truncated)))
        over = terminated | truncated
        obs = env.restart(over) if over.any() else after          # rows keep the old episode's last observation
    return obs, [torch.stack(part) for part in zip(*rows)]


def learn(policy, critic, piece, correction):
    """Gradients for one update. `correction` names the arm of each run."""
    obs, action, log_beta, reward, next_obs, terminated, truncated = piece
    n, runs, poles = action.shape
    flat = lambda x: x.permute(1, 0, 2, 3).reshape(runs, n * poles, 4)
    back = lambda x: x.reshape(runs, n, poles).permute(1, 0, 2)
    log_pi = torch.log_softmax(forward(policy, flat(obs)), -1)
    log_pi = back(log_pi.gather(-1, action.permute(1, 0, 2).reshape(runs, -1, 1))[..., 0])
    value = back(forward(critic, flat(obs))[..., 0])
    with torch.no_grad():
        rho, next_value = (log_pi - log_beta).exp(), back(forward(critic, flat(next_obs))[..., 0])
        pick = lambda names: torch.tensor([name in names for name in correction])[None, :, None]
        for_target = torch.where(pick(("vtrace",)), rho, 1.0)
        for_policy = torch.where(pick(("vtrace", "policy")), rho, 1.0)
        rest = (reward, value, next_value, terminated, truncated, GAMMA)
        target = v_trace(for_target, *rest)
        advantage = policy_advantage(target, for_policy, *rest)
    loss = -(log_pi * advantage).mean((0, 2)) + 0.5 * ((target - value) ** 2).mean((0, 2))
    loss.sum().backward()                                         # runs share no weights, so a sum keeps them apart
    return (rho - 1).abs().mean((0, 2))


def train(settings, poles=8, steps=60_000, checks=10):
    """settings: a list of dict(correction, lag, alpha, seed). Returns them with their check scores."""
    seeds = [s["seed"] for s in settings]
    lag = np.array([s["lag"] for s in settings])
    alpha = torch.tensor([s["alpha"] for s in settings], dtype=torch.float32)
    correction, each = [s["correction"] for s in settings], torch.arange(len(settings))
    policy, critic = start_weights(seeds, 2, True), start_weights([10**6 + s for s in seeds], 1, False)
    optimisers = Adam(policy, alpha), Adam(critic, alpha)
    kept = int(lag.max()) + 1                                     # old policy weights, in a ring
    versions = [torch.stack([w.detach().clone()] * kept) for w in policy]
    env, luck = Poles([[seed, 0] for seed in seeds], poles), [torch.Generator().manual_seed(2 * 10**6 + s) for s in seeds]
    obs, updates = env.restart(np.ones(env.size, bool)), steps // (poles * PIECE)
    scores, away = [examine(policy, seeds, 0)], 0
    for update in range(updates):
        acting = torch.from_numpy(np.maximum(update - lag, 0) % kept)
        draws = torch.stack([torch.rand(PIECE, poles, generator=g) for g in luck], 1)
        obs, piece = collect(env, obs, [v[acting, each] for v in versions], draws)
        away = away + learn(policy, critic, piece, correction)
        for optimiser in optimisers:
            optimiser.step()
        for v, w in zip(versions, policy):
            v[(update + 1) % kept] = w.detach()
        if (update + 1) * checks // updates > update * checks // updates:
            scores.append(examine(policy, seeds, len(scores)))
    return [dict(s, poles=poles, untrained=float(scores[0][i]), checks=[float(c[i]) for c in scores[1:]],
                 ratio_from_1=round(float(away[i]) / updates, 4)) for i, s in enumerate(settings)]


def group(seeds, arms, rates):
    return [dict(correction=arm.split(":")[0], lag=int(arm.split(":")[1]), alpha=rate, seed=seed)
            for seed in seeds for arm in arms for rate in rates]


if __name__ == "__main__":
    if sys.argv[1:2] == ["train"]:
        name, poles, checks, steps, seeds, arms, rates = sys.argv[2:]
        first, last = map(int, seeds.split("-"))
        # RATES: one list for all arms, or arm=rate pairs
        chosen = (group(range(first, last + 1), arms.split(","), [float(r) for r in rates.split(",")]) if arms != "each" else
                  [s for seed in range(first, last + 1) for pair in rates.split(",")
                   for s in group([seed], [pair.split("=")[0]], [float(pair.split("=")[1])])])
        out = pathlib.Path(__file__).with_name("runs") / f"{name}-{first}.json"
        out.parent.mkdir(exist_ok=True)
        result = train(chosen, int(poles), int(steps), int(checks))
        temporary = out.with_suffix(".part")
        temporary.write_text("[\n" + ",\n".join(map(json.dumps, result)) + "\n]\n")
        temporary.replace(out)
    else:
        arms = ["none:0", "none:32", "vtrace:32"]
        print("CartPole, 4 runs per arm, step size 0.003. A look only: four runs settle nothing.")
        print("mean evaluation return of each run over 10 checks (untrained network first)")
        result = train(group(range(4), arms, [0.003]))
        for arm in arms:
            rows = [r for r in result if f"{r['correction']}:{r['lag']}" == arm]
            print(f"{arm:10s}", " ".join(f"{r['untrained']:4.0f} -> {np.mean(r['checks']):4.0f}" for r in rows))
