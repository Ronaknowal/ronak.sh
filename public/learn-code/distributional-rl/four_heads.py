"""One small network body, four output heads, each trained on the same logged steps of the kiln.

Ten seeds are trained side by side: every weight array has a leading axis of 10. PyTorch, processor, 1 thread.
"""
import json
import math
import sys
import time

import numpy as np
import torch
from backup_and_project import middle_levels, project_c51, project_huber, project_quantiles, settle
from kiln import BOLD, FIRED, GAMMA, RAW, Kiln, exact_law, law, mean, w1

torch.set_num_threads(1)
SEEDS, M, HIDDEN, COSINES = 10, 51, 32, 64
STEPS, LOGGED, BATCH, RATE, COPY_EVERY = 4000, 20_000, 32, 3e-3, 100     # the same for all heads, not tuned
WIDTH = 0.2                                             # Huber width; prices here go up to 10
PLACES = torch.linspace(-10, 10, M)
LEVELS = torch.tensor(middle_levels(M), dtype=torch.float32)


def log_steps(seed, n=LOGGED):
    """n steps of a potter who picks the glaze by a coin."""
    env, rng, rows = Kiln(), np.random.default_rng(100 + seed), []
    s, _ = env.reset(seed=seed)
    for _ in range(n):
        a = int(rng.integers(2)) if s == FIRED else 0
        s_next, reward, terminated, _, _ = env.step(a)
        rows.append((s, a, reward, s_next, terminated))
        s = env.reset()[0] if terminated else s_next
    return np.array(rows, float).T


def linear(inputs, outputs, generator):
    bound = 1 / math.sqrt(inputs)
    return [(torch.rand(SEEDS, *shape, generator=generator) * 2 - 1).mul(bound).requires_grad_()
            for shape in ((inputs, outputs), (1, outputs))]


def apply(layer, x):
    return x @ layer[0] + layer[1]


class Net:
    """state -> body -> head. The head gives M numbers per action, or one (mean, IQN)."""

    def __init__(self, head, generator):
        self.head, self.out = head, M if head in ("C51", "QR-DQN") else 1
        self.layers = [linear(2, HIDDEN, generator), linear(HIDDEN, HIDDEN, generator),
                       linear(HIDDEN, 2 * self.out, generator)]
        if head == "IQN":
            self.layers.append(linear(COSINES, HIDDEN, generator))
        self.weights = [w for layer in self.layers for w in layer]

    def __call__(self, s, tau=None):
        """s: (seeds, batch). Returns (seeds, batch, action, numbers)."""
        x = torch.relu(apply(self.layers[0], torch.nn.functional.one_hot(s, 2).float()))
        shape = (*s.shape, 2, self.out)
        if self.head == "IQN":                          # one pass per level: body times embedded level
            waves = torch.cos(math.pi * torch.arange(COSINES) * tau[..., None])
            x = x[:, :, None] * torch.relu(apply(self.layers[3], waves.flatten(1, 2))).unflatten(1, tau.shape[1:])
            shape, x = (*tau.shape, 2), x.flatten(1, 2)
        y = apply(self.layers[2], torch.relu(apply(self.layers[1], x))).reshape(shape)
        return y.transpose(2, 3) if self.head == "IQN" else y


def means(head, y):
    return y.softmax(-1) @ PLACES if head == "C51" else y.mean(-1)


def pick(y, a):
    return y.gather(2, a[..., None, None].expand(*a.shape, 1, y.shape[-1])).squeeze(2)


def quantile_huber(x, tau, targets):
    """All pairs of predicted atoms x_i and target atoms y_j: sum over i, average over j."""
    u = targets[..., None, :] - x[..., :, None]
    huber = torch.where(u.abs() <= WIDTH, 0.5 * u ** 2 / WIDTH, u.abs() - 0.5 * WIDTH)
    return ((tau[..., None] - (u.detach() < 0).float()).abs() * huber).mean(-1).sum(-1)


def loss(net, old, batch, samples, generator):
    s, a, reward, s_next, terminated = batch
    draw = lambda: torch.rand(*s.shape, samples, generator=generator) if net.head == "IQN" else None
    keep = GAMMA * (1 - terminated)[..., None]          # 0 after a sale
    with torch.no_grad():
        y = old(s_next, draw())
        values = means(net.head, old(s_next, draw()) if net.head == "IQN" else y)
        best = torch.where(s_next == RAW, 0, values.argmax(-1))
        y = pick(y, best)
        if net.head == "C51":
            moved = (reward[..., None] + keep * PLACES).clamp(-10, 10)
            share = (1 - (moved[..., None] - PLACES).abs() / (PLACES[1] - PLACES[0])).clamp(0, 1)
            y = (y.softmax(-1)[..., None] * share).sum(-2)
        else:
            y = reward[..., None] + keep * y
    tau = draw()
    x = pick(net(s, tau), a)
    if net.head == "C51":
        return -(y * x.log_softmax(-1)).sum(-1)
    if net.head == "mean":
        return (0.5 * (y - x) ** 2).squeeze(-1)
    return quantile_huber(x, LEVELS if tau is None else tau, y)


def train(head, logs, steps=STEPS, samples=16):
    generator = torch.Generator().manual_seed(0)
    net, old = Net(head, generator), Net(head, generator)
    optimiser = torch.optim.Adam(net.weights, lr=RATE)
    s, a, reward, s_next, terminated = logs
    data = s.long(), a.long(), reward, s_next.long(), terminated
    for t in range(steps):
        if t % COPY_EVERY == 0:
            with torch.no_grad():
                for w, w_old in zip(net.weights, old.weights):
                    w_old.copy_(w)
        optimiser.param_groups[0]["lr"] = RATE * (1 - t / steps)       # falls to 0
        rows = torch.randint(LOGGED, (SEEDS, BATCH), generator=generator)
        batch = [x.gather(1, rows) for x in data]
        optimiser.zero_grad()
        loss(net, old, batch, samples, generator).mean(1).sum().backward()   # the seeds do not mix
        optimiser.step()
    return net


@torch.no_grad()
def read(net):
    """Learned laws: one list per seed for (raw, fire), (fired, plain), (fired, bold)."""
    m = 200 if net.head == "IQN" else M
    tau = torch.tensor(middle_levels(m), dtype=torch.float32).expand(SEEDS, 2, m) if net.head == "IQN" else None
    y = net(torch.tensor([RAW, FIRED]).expand(SEEDS, 2), tau).double()
    weights = y.softmax(-1) if net.head == "C51" else torch.full_like(y, 1 / y.shape[-1])
    atoms = PLACES.double().expand_as(y) if net.head == "C51" else y
    return [[law(atoms[i, s, a], weights[i, s, a] / weights[i, s, a].sum()) for s, a in ((0, 0), (1, 0), (1, 1))]
            for i in range(SEEDS)]


def limits():
    """The same output shapes iterated with exact backups: what is lost before any learning."""
    truth, one = exact_law(lambda cracks: BOLD), lambda z: law([mean(z)], [1.0])
    shapes = {"mean": one, "C51": lambda z: project_c51(z, PLACES.double().numpy()),
              "QR-DQN": lambda z: project_huber(z, M, WIDTH), "IQN": lambda z: project_huber(z, 200, WIDTH)}
    return {head: settle(shape, 25)[1] for head, shape in shapes.items()}, truth


def main(steps=STEPS):
    exact, truth = limits()
    logs = torch.tensor(np.stack([log_steps(seed) for seed in range(SEEDS)], 1), dtype=torch.float32)
    print(f"{SEEDS} seeds, {steps} updates of {BATCH} logged steps, Huber width {WIDTH}")
    print("          W1 to the exact law at raw                mean at raw          bold chosen")
    print("  head    exact limit   median (smallest, largest)  limit   median       (exact: yes)")
    out = {}
    for head in ("mean", "C51", "QR-DQN", "IQN"):
        start = time.perf_counter()
        laws = read(train(head, logs, steps))
        gaps, centres = [w1(z[0], truth) for z in laws], [mean(z[0]) for z in laws]
        bold = sum(mean(z[2]) > mean(z[1]) for z in laws)
        print(f"  {head:7s} {w1(exact[head], truth):8.3f}      {np.median(gaps):.3f} ({min(gaps):.3f}, {max(gaps):.3f})"
              f"       {mean(exact[head]):.3f}   {np.median(centres):.3f}        {bold} of {SEEDS}", flush=True)
        print(f"  {head}: {time.perf_counter() - start:.0f} s", file=sys.stderr)
        out[head] = {"limit": w1(exact[head], truth), "W1": gaps, "mean": centres, "bold": bold,
                     "raw": [[np.round(z[0][0], 4).tolist(), np.round(z[0][1], 5).tolist()] for z in laws]}
    if steps == STEPS:
        json.dump(out, open("four-heads.json", "w"))


if __name__ == "__main__":
    main(*(int(x) for x in sys.argv[1:]))
