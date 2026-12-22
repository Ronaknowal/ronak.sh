"""Four ways to move one small diffusion model towards a reward, on data where the best answer is known.

The reference is the one-dimensional model of the DDPM lesson: 35% of its samples near -1, 65%
near 0.8. The reward is r(x) = -x, so smaller numbers are better. For a price lam per nat of
change, the best model has density p_ref(x) exp(r(x) / lam) / Z, again two bumps with known
weights and means. Writes two-bumps.json.
"""
import json

import numpy as np
import torch
from torch import nn

import mixture_1d as data
from align_core import Steps, backprop_reward, clone, ddpo_epoch, dpo_loss, path_kl, rollout, rwr_loss
from ddpm_core import EpsNet, Schedule, linear_betas

sched = Schedule(linear_betas(1000))
steps = Steps(sched, 25)
EDGES = np.linspace(-2.5, 2, 91)


def load_reference():
    saved = json.load(open("ddpm-1d-model.json"))
    model = EpsNet(1, 1000, hidden=64, depth=3)
    for layer, kept in zip([m for m in model.net if isinstance(m, nn.Linear)], saved["layers"]):
        layer.weight.data = torch.tensor(kept["w"], dtype=torch.float32)
        layer.bias.data = torch.tensor(kept["b"], dtype=torch.float32)
    return model


def target(lam):
    """Weights and means of p_ref exp(-x / lam): each bump slides by sd^2 / lam and is reweighted."""
    tilt = data.WEIGHTS * np.exp(-data.MEANS / lam + data.SDS ** 2 / (2 * lam ** 2))
    return tilt / tilt.sum(), data.MEANS - data.SDS ** 2 / lam


def quantiles(lam, n):
    weights, means = target(lam)
    grid = np.linspace(-6, 6, 60001)
    cdf = np.cumsum((weights * data.normal(grid[:, None], means, data.SDS ** 2)).sum(1))
    return np.interp((np.arange(n) + 0.5) / n, cdf / cdf[-1], grid)


saved = []


def report(name, model, lam=1.0):
    xs = rollout(model, reference, steps, 20000, 1, torch.Generator().manual_seed(9))
    x = xs[-1].numpy().ravel()
    distance = np.abs(np.sort(x) - quantiles(lam, x.size)).mean()
    cost = path_kl(model, reference, steps, xs[:, :5000])
    print(f"{name:<35} {-x.mean():7.3f} {np.mean(x < 0):10.3f} {distance:13.3f} {cost:10.3f}", flush=True)
    saved.append({"name": name, "price": lam, "reward": round(float(-x.mean()), 3), "left": round(float(np.mean(x < 0)), 3),
                  "kl": round(cost, 3), "outside": int(np.sum((x < EDGES[0]) | (x > EDGES[-1]))),
                  "counts": np.histogram(x, EDGES)[0].tolist()})


def tuned(seed, updates, lr, loss):
    """Adam on loss(model, generator) from the reference, with the step size falling to zero."""
    model, g = clone(reference), torch.Generator().manual_seed(seed)
    opt = torch.optim.Adam(model.parameters(), lr=lr)
    for k in range(updates):
        opt.param_groups[0]["lr"] = lr * (1 - k / updates)
        value = loss(model, g)
        opt.zero_grad()
        value.backward()
        nn.utils.clip_grad_norm_(model.parameters(), 1.0)
        opt.step()
    return model


def reward_weighted(lam, seed=0, n=20000):
    x = rollout(reference, reference, steps, n, 1, torch.Generator().manual_seed(100 + seed))[-1]
    weight = torch.softmax(-x[:, 0] / lam, 0) * n                    # exp(r / lam), scaled to average 1
    print(f"   {n} samples weigh as much as {float(weight.sum() ** 2 / (weight ** 2).sum()):.0f} equal ones")

    def loss(model, g):
        i = torch.randint(0, n, (512,), generator=g)
        return rwr_loss(model, sched, x[i], weight[i], g)
    return tuned(seed, 4000, 1e-3, loss)


def ddpo(lam, seed=0, iterations=200, n=1024):
    model, g = clone(reference), torch.Generator().manual_seed(seed)
    opt = torch.optim.Adam(model.parameters(), lr=1e-3)
    for k in range(iterations):
        opt.param_groups[0]["lr"] = 1e-3 * (1 - k / iterations)
        xs = rollout(model, reference, steps, n, 1, g)
        ddpo_epoch(model, clone(model), reference, steps, xs, -xs[-1][:, 0], opt, price=lam, generator=g)
    return model


def preference(strength, seed=0, n=20000):
    g = torch.Generator().manual_seed(200 + seed)
    a, b = (rollout(reference, reference, steps, n, 1, g)[-1] for _ in range(2))
    a_wins = torch.rand(n, 1, generator=g) < torch.sigmoid(b - a)    # P(a preferred) = sigmoid(r(a) - r(b))
    winner, loser = torch.where(a_wins, a, b), torch.where(a_wins, b, a)

    def loss(model, g):
        i = torch.randint(0, n, (512,), generator=g)
        return dpo_loss(model, reference, sched, winner[i], loser[i], strength, g)
    return tuned(seed, 4000, 1e-3, loss)


if __name__ == "__main__":
    torch.set_num_threads(1)
    reference = load_reference()
    for lam in (1.0, 0.5, 0.25):
        weights, means = target(lam)
        print(f"best answer for price {lam:4}: mean reward {-(weights * means).sum():.3f}, share left of zero {weights[0]:.3f}")
    print("\n20,000 samples per model; W1 is the mean distance to the best answer at the price in the name")
    print("model                               reward  left share   W1 to target    path KL")
    report("reference, against price 1", reference)
    for lam in (1.0, 0.5, 0.25):
        report(f"reward-weighted, price {lam:g}", reward_weighted(lam), lam)
    for lam in (1.0, 0.5):
        for seed in (0, 1):
            report(f"DDPO, price {lam:g}, seed {seed}", ddpo(lam, seed), lam)
    slope = lambda K, lam: lambda m, g: backprop_reward(m, reference, steps, 512, 1, lambda x: -x[:, 0], K, g, price=lam)
    report("backprop, K = 24, price 1", tuned(0, 300, 1e-3, slope(24, 1.0)))
    report("backprop, K = 1, price 1", tuned(0, 300, 1e-3, slope(1, 1.0)))
    report("backprop, K = 24, free, 10 updates", tuned(0, 10, 1e-3, slope(24, 0.0)))
    report("backprop, K = 24, free, 25 updates", tuned(0, 25, 1e-3, slope(24, 0.0)))
    for strength in (100, 30, 20, 10):
        report(f"Diffusion-DPO, strength {strength}", preference(strength))
    json.dump({"edges": [round(float(e), 3) for e in EDGES], "models": saved}, open("two-bumps.json", "w"))
