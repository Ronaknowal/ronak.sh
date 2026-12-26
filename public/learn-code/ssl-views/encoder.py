"""The small encoder, the changes, and the trainings. Many networks can be trained side by side:
every tensor starts with a dimension for the network, and no network ever sees another one's numbers.
"""
import numpy as np
import torch
import torch.nn.functional as F

D, PAIRS, TAU = 32, 128, .2


def start(seeds, head=D, size=(16, 16)):
    """Fresh weights, one set per seed (PyTorch's own starting rule), and a head on top of the features.
    size: height and width of the pictures; two poolings make both four times smaller."""
    sets = []
    for seed in seeds:
        torch.manual_seed(int(seed))
        layers = [torch.nn.Conv2d(3, 16, 3), torch.nn.Conv2d(16, 32, 3), torch.nn.Linear(32 * (size[0] // 4) * (size[1] // 4), D),
                  torch.nn.Linear(D, head)]
        sets.append([p.detach() for layer in layers for p in (layer.weight, layer.bias)])
    return [torch.stack(p) for p in zip(*sets)]


def encode(w, x):
    """x: networks x pictures x 3 x height x width, the size given to start.  Returns h: networks x pictures x 32."""
    n, b = x.shape[:2]
    x = (x.transpose(0, 1).flatten(1, 2) - .6) * 4
    for weight, bias in ((w[0], w[1]), (w[2], w[3])):
        x = F.conv2d(x, weight.flatten(0, 1), bias.flatten(), padding=1, groups=n)
        x = F.max_pool2d(F.relu(x), 2)
    x = x.reshape(b, n, -1).transpose(0, 1)
    return torch.baddbmm(w[5][:, None], x, w[4].transpose(1, 2))


def head(w, h, leak=0.):
    """The layer the loss looks at: z. leak=0 is the usual ReLU, which passes nothing of a negative h."""
    return torch.baddbmm(w[7][:, None], F.leaky_relu(h, leak), w[6].transpose(1, 2))


def change(x, reach, rng):
    """One view of every 16 x 16 picture: turned by any angle, moved a little, colours turned by up to
    reach degrees either way (one number per network), lighter or darker, a little noise."""
    n, b = x.shape[:2]
    draw = lambda low, high: torch.rand(n, b, device=x.device, generator=rng) * (high - low) + low
    turn, dx, dy = draw(-np.pi, np.pi), draw(-.12, .12), draw(-.12, .12)
    place = torch.stack([turn.cos(), -turn.sin(), dx, turn.sin(), turn.cos(), dy], -1).view(n * b, 2, 3)
    y = F.grid_sample(x.flatten(0, 1), F.affine_grid(place, (n * b, 3, 16, 16), align_corners=False),
                      padding_mode="border", align_corners=False)
    a = (draw(-1, 1) * reach[:, None] * np.pi / 180).flatten()[:, None, None]
    k = 3 ** -.5
    cross = torch.tensor([[0, -k, k], [k, 0, -k], [-k, k, 0]], device=x.device)
    colour = a.cos() * torch.eye(3, device=x.device) + a.sin() * cross + (1 - a.cos()) / 3
    y = torch.bmm(colour, y.flatten(2)) * draw(.85, 1.15).flatten()[:, None, None]
    y = y + .03 * torch.randn(y.shape, device=x.device, generator=rng)
    return y.view(n, b, 3, 16, 16)


class AdamW:
    """The usual rule, written out because every network has its own learning rate."""
    def __init__(self, w, rate, decay):
        self.w, self.decay, self.t = w, decay, 0
        self.rate = [rate.view(-1, *[1] * (p.dim() - 1)) for p in w]
        self.m, self.v = [torch.zeros_like(p) for p in w], [torch.zeros_like(p) for p in w]

    @torch.no_grad()
    def step(self, grads, scale=1.):
        self.t += 1
        for p, g, m, v, rate in zip(self.w, grads, self.m, self.v, self.rate):
            m.mul_(.9).add_(g, alpha=.1)
            v.mul_(.999).addcmul_(g, g, value=.001)
            p.mul_(1 - scale * rate * self.decay)
            p.sub_(scale * rate * (m / (1 - .9 ** self.t)) / ((v / (1 - .999 ** self.t)).sqrt() + 1e-8))


def pick(x, rows):
    return x[torch.arange(len(x), device=x.device)[:, None], rows]


def pretrain(pool, w, reach, steps=800, seed=0, find_partner=True, leak=0., rate=2e-3, views=change):
    """No labels. pool: networks x pictures x 3 x height x width. Every step shows 128 pictures, two views of each.
    find_partner=False asks only that the two views agree. Returns weights and the loss of every step.
    views: the change list, a function like change above; write your own for other pictures."""
    x, n = pool, len(pool)
    w = [p.clone().to(x.device).requires_grad_() for p in w]
    reach = torch.as_tensor(reach, dtype=torch.float32, device=x.device)
    rng = torch.Generator(x.device).manual_seed(seed)
    rule = AdamW(w, torch.full((n,), rate, device=x.device), 1e-4)
    partner = (torch.arange(2 * PAIRS, device=x.device) + PAIRS) % (2 * PAIRS)
    losses = []
    for t in range(steps):
        rows = torch.rand(n, x.shape[1], device=x.device, generator=rng).argsort(1)[:, :PAIRS]
        batch = pick(x, rows)
        both = torch.cat([views(batch, reach, rng), views(batch, reach, rng)], 1)
        z = head(w, encode(w, both), leak)
        if find_partner:
            z = F.normalize(z, dim=2)
            sim = z @ z.transpose(1, 2) / TAU
            sim = sim.masked_fill(torch.eye(2 * PAIRS, dtype=torch.bool, device=x.device), -1e9)
            loss = F.cross_entropy(sim.flatten(0, 1), partner.repeat(n), reduction="none").view(n, -1).mean(1)
        else:
            loss = ((z[:, :PAIRS] - z[:, PAIRS:]) ** 2).mean((1, 2))
        rule.step(torch.autograd.grad(loss.sum(), w), .5 * (1 + np.cos(np.pi * t / steps)))
        losses.append(loss.detach())
    return [p.detach() for p in w], torch.stack(losses, 1).cpu().numpy()


def supervised(x, y, w, reach, rate, checkpoints, seed=0):
    """Labels from the first step, with the same changes. x: networks x labelled pictures x 3 x 16 x 16,
    y: networks x pictures (0 or 1), rate: one per network. Yields the weights at every checkpoint."""
    n, m = x.shape[:2]
    w = [p.clone().to(x.device).requires_grad_() for p in w]
    reach = torch.as_tensor(reach, dtype=torch.float32, device=x.device)
    rng = torch.Generator(x.device).manual_seed(seed)
    rule = AdamW(w, torch.as_tensor(rate, dtype=torch.float32, device=x.device), 1e-3)
    for t in range(1, max(checkpoints) + 1):
        rows = torch.randint(m, (n, min(64, m)), device=x.device, generator=rng)
        out = head(w, encode(w, change(pick(x, rows), reach, rng)))[..., 0]
        loss = F.binary_cross_entropy_with_logits(out, pick(y, rows), reduction="none").mean(1)
        rule.step(torch.autograd.grad(loss.sum(), w))
        if t in checkpoints:
            yield t, [p.detach().clone() for p in w]


@torch.no_grad()
def features(w, x, double=False, part=500, leak=None):
    """h for every picture, as a NumPy table per network; z instead, if the leak of the head is given.
    double=True computes with twice the digits."""
    kind = torch.float64 if double else torch.float32
    w = [p.to(kind) for p in w]
    out = torch.cat([encode(w, x[:, i:i + part].to(kind)) for i in range(0, x.shape[1], part)], 1)
    return (out if leak is None else head(w, out, leak)).cpu().numpy()


@torch.no_grad()
def answers(w, x, part=500):
    """The supervised network's own yes or no."""
    return torch.cat([head(w, encode(w, x[:, i:i + part]))[..., 0] > 0
                      for i in range(0, x.shape[1], part)], 1).cpu().numpy()
