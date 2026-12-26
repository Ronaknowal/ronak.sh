"""A small encoder and head, and a trainer for many networks side by side.

Encoder: 768 -> 192 -> 64, a bend after each layer; the 64 numbers are h. Head: 64 -> 128 -> d; its output is z.
There is no batch normalisation in the network, so standardising happens only where a loss does it.
leak = 0 is the usual ReLU. leak = .1 lets a tenth of a negative input through, so no unit can stop for good.
"""
import math

import torch

from losses import barlow_terms, infonce, vicreg_terms

BATCH, STEPS, DECAY = 128, 800, 1e-4


def start(seed, networks, width):
    """The same first weights for every network of one office."""
    g, w = torch.Generator().manual_seed(seed), []
    for i, o in ((768, 192), (192, 64), (64, 128), (128, width)):
        for shape in ((i, o), (1, o)):
            w.append(((torch.rand(1, *shape, generator=g) * 2 - 1) / math.sqrt(i)).repeat(networks, 1, 1))
    return w


def bend(x, leak):
    return torch.where(x > 0, x, leak * x) if leak else torch.relu(x)


def encode(x, w, leak):
    for k in (0, 2):
        x = bend(x @ w[k] + w[k + 1], leak)
    return x


def head(h, w, leak):
    return bend(h @ w[4] + w[5], leak) @ w[6] + w[7]


def loss_of(z1, z2, kind, weights):
    """kind: name of the loss for each network. weights: three numbers for each network."""
    total = torch.zeros(len(kind), device=z1.device)
    for name in set(kind):
        at = [i for i, k in enumerate(kind) if k == name]
        a, b, w = z1[at], z2[at], weights[at]
        if name == "vicreg":
            value = sum(w[:, i] * t for i, t in enumerate(vicreg_terms(a, b)))
        elif name == "barlow":
            value = sum(w[:, i] * t for i, t in enumerate(barlow_terms(a, b)))
        else:
            value = infonce(a, b, w[:, 0][:, None, None])
        total = total.index_add(0, torch.tensor(at, device=z1.device), value)
    return total


def train(pool, runs, width, seed, steps=STEPS, batch=BATCH, leak=0., device="cpu"):
    """runs: a list of (kind, three weights, learning rate, weight decay).
    Every network sees the same cases and photographs in the same order. Adam, cosine rate, decoupled decay."""
    pool = torch.as_tensor(pool, device=device)
    cases, views = pool.shape[:2]
    column = lambda k: torch.tensor([float(r[k]) for r in runs], device=device)[:, None, None]
    kind, weights, rate, decay = [r[0] for r in runs], torch.tensor([r[1] for r in runs], device=device).float(), column(2), column(3)
    w = [p.to(device).requires_grad_() for p in start(seed, len(runs), width)]
    first, second = [torch.zeros_like(p) for p in w], [torch.zeros_like(p) for p in w]
    g, history = torch.Generator().manual_seed(seed + 10 ** 6), []
    for s in range(steps):
        i = torch.randperm(cases, generator=g)[:batch]
        v = torch.randint(0, views, (batch,), generator=g)
        u = (v + torch.randint(1, views, (batch,), generator=g)) % views             # another photograph of the same case
        x = torch.cat([pool[i.to(device), v.to(device)], pool[i.to(device), u.to(device)]])
        z = head(encode(x.expand(len(runs), -1, -1), w, leak), w, leak)
        loss = loss_of(z[:, :batch], z[:, batch:], kind, weights)
        slopes = torch.autograd.grad(loss.sum(), w)
        now = rate * .5 * (1 + math.cos(math.pi * s / steps))
        with torch.no_grad():
            for p, q, m, a in zip(w, slopes, first, second):
                m.mul_(.9).add_(q, alpha=.1)
                a.mul_(.999).addcmul_(q, q, value=.001)
                p.sub_(now * (m / (1 - .9 ** (s + 1)) / ((a / (1 - .999 ** (s + 1))).sqrt() + 1e-8) + decay * p))
        history.append(loss.detach())
    return [p.detach() for p in w], torch.stack(history, 1).cpu().numpy()


def features(x, w, leak, device="cpu"):
    """h and z of every network for the rows of x."""
    with torch.no_grad():
        h = encode(torch.as_tensor(x, device=device).expand(len(w[0]), -1, -1), w, leak)
        return h.cpu().numpy(), head(h, w, leak).cpu().numpy()
