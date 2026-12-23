"""Short clips of sliding digits, and a flow-matching transformer that can look along time.

A clip has 8 frames of 8 x 12 pixels. One handwritten digit (8 x 8) starts at a random place and slides
left or right by one pixel per frame. It turns round at the edges.

The networks share everything except which tokens a block may compare:
  "frame"       every block compares the tokens of one frame
  "factorised"  blocks take turns: one compares the tokens of a frame, the next one the
                tokens at the same place in all frames
  "full"        every block compares all tokens of the clip

Time in the flow runs from t = 0 (noise) to t = 1 (data), as in the flow matching lesson. Every
frame has its own t, so that a clip can hold clean and noisy frames side by side.
"""
import math

import numpy as np
import torch
from sklearn.datasets import load_digits
from torch import nn
from torch.nn import functional as F

FRAMES, HIGH, WIDE, ROOM = 8, 8, 12, 4                 # ROOM: how far a digit can slide, 12 - 8


# ---------------------------------------------------------------- the clips
def load_split(seed=0, n_train=1257):
    """The digits as (n, 8, 8) grey levels in [0, 1]; the split of the VAE lesson."""
    data = load_digits()
    order = np.random.default_rng(seed).permutation(len(data.images))
    pixels, labels = torch.tensor(data.images / 16, dtype=torch.float32), torch.tensor(data.target)
    train, held = order[:n_train], order[n_train:]
    return (pixels[train], labels[train]), (pixels[held], labels[held])


def bounce(start, step, frames):
    """Places 0..ROOM visited by a point that turns round at the walls."""
    period = 2 * ROOM
    where = (start[:, None] + step[:, None] * torch.arange(frames)) % period
    return torch.where(where > ROOM, period - where, where)


def make_clips(digits, frames=FRAMES, generator=None, start=None, way=None):
    """(n, frames, 8, 12) in [-1, 1], with the first column (n, frames) of each digit. way is -1 or 1."""
    n = len(digits)
    if start is None:
        start = torch.randint(ROOM + 1, (n,), generator=generator)
    if way is None:
        way = 2 * torch.randint(2, (n,), generator=generator) - 1
    places = bounce(start, way, frames)
    clips = -torch.ones(n, frames, HIGH, WIDE)
    cols = places[:, :, None, None] + torch.arange(8)
    clips.scatter_(3, cols.expand(n, frames, HIGH, 8), (2 * digits - 1)[:, None].expand(n, frames, HIGH, 8))
    return clips, places


# ---------------------------------------------------------------- the network
def sines(position, width):
    rate = 1 / 10000 ** (torch.arange(width // 2) / (width // 2))
    angle = position.reshape(-1, 1).float() * rate
    return torch.cat([angle.sin(), angle.cos()], 1)


class Block(nn.Module):
    """An adaLN-Zero transformer block. h is (n, frames, places, d); the condition c is (n, frames, d)."""

    def __init__(self, d, heads, sees):
        super().__init__()
        self.heads, self.sees = heads, sees
        self.norm1, self.norm2 = (nn.LayerNorm(d, eps=1e-6, elementwise_affine=False) for _ in range(2))
        self.qkv, self.join = nn.Linear(d, 3 * d), nn.Linear(d, d)
        self.mlp = nn.Sequential(nn.Linear(d, 4 * d), nn.GELU(approximate="tanh"), nn.Linear(4 * d, d))
        self.ada = nn.Linear(d, 6 * d)

    def attend(self, h):
        n, f, p, d = h.shape
        if self.sees == "time":
            h = h.transpose(1, 2).reshape(n * p, f, d)          # one list per place
        elif self.sees == "space":
            h = h.reshape(n * f, p, d)                          # one list per frame
        else:
            h = h.reshape(n, f * p, d)                          # one list for the clip
        q, k, v = (a.reshape(len(h), -1, self.heads, d // self.heads).transpose(1, 2)
                   for a in self.qkv(h).chunk(3, -1))
        out = F.scaled_dot_product_attention(q, k, v).transpose(1, 2).reshape(h.shape)
        out = self.join(out)
        return out.reshape(n, p, f, d).transpose(1, 2) if self.sees == "time" else out.reshape(n, f, p, d)

    def forward(self, h, c):
        s1, r1, g1, s2, r2, g2 = self.ada(F.silu(c))[:, :, None].chunk(6, -1)
        h = h + g1 * self.attend(self.norm1(h) * (1 + r1) + s1)
        return h + g2 * self.mlp(self.norm2(h) * (1 + r2) + s2)


PLANS = {"frame": ["space"] * 4, "factorised": ["space", "time"] * 2, "full": ["clip"] * 4}


class ClipNet(nn.Module):
    """v(x_t, t, class) for clips (n, frames, 8, 12); t has one value per frame."""

    def __init__(self, kind, d=64, heads=4, patch=4, classes=10):
        super().__init__()
        self.kind, self.patch, self.d = kind, patch, d
        rows, cols = torch.meshgrid(torch.arange(HIGH // patch), torch.arange(WIDE // patch), indexing="ij")
        self.register_buffer("place", torch.cat([sines(rows, d // 2), sines(cols, d // 2)], 1))
        self.register_buffer("moment", sines(torch.arange(FRAMES), d))
        self.embed, self.out = nn.Linear(patch * patch, d), nn.Linear(d, patch * patch)
        self.time = nn.Sequential(nn.Linear(16, d), nn.SiLU(), nn.Linear(d, d))
        self.label = nn.Embedding(classes, d)
        self.blocks = nn.ModuleList([Block(d, heads, sees) for sees in PLANS[kind]])
        self.norm, self.last = nn.LayerNorm(d, eps=1e-6, elementwise_affine=False), nn.Linear(d, 2 * d)
        self.skip_time = False                                  # True: leave the time blocks out
        for m in self.modules():
            if isinstance(m, nn.Linear):
                nn.init.xavier_uniform_(m.weight)
                nn.init.zeros_(m.bias)
        nn.init.normal_(self.label.weight, std=0.02)
        for m in [self.out, self.last] + [b.ada for b in self.blocks]:
            nn.init.zeros_(m.weight)                            # every block starts as the identity
            nn.init.zeros_(m.bias)

    def forward(self, x, t, y):
        n, f, p = len(x), x.shape[1], self.patch
        a, b = HIGH // p, WIDE // p
        h = x.reshape(n, f, a, p, b, p).permute(0, 1, 2, 4, 3, 5).reshape(n, f, a * b, p * p)
        h = self.embed(h) + self.place
        if self.kind != "frame":
            h = h + self.moment[:f, None]                       # which frame is this? ("frame" is not told)
        angle = t[..., None] * torch.pi * 2.0 ** (torch.arange(8) - 1)
        c = self.time(torch.cat([angle.sin(), angle.cos()], -1)) + self.label(y)[:, None]
        for block in self.blocks:
            if not (self.skip_time and block.sees == "time"):
                h = block(h, c)
        shift, scale = self.last(F.silu(c))[:, :, None].chunk(2, -1)
        h = self.out(self.norm(h) * (1 + scale) + shift)
        return h.reshape(n, f, a, b, p, p).permute(0, 1, 2, 4, 3, 5).reshape(n, f, HIGH, WIDE)


def multiply_adds(net, frames=FRAMES):
    """One call on one clip: 12 d^2 per token and block, plus 2 d for every pair of tokens compared."""
    p, d = HIGH * WIDE // net.patch ** 2, net.d
    seen = {"space": p, "time": frames, "clip": p * frames}
    blocks = [b for b in net.blocks if not (net.skip_time and b.sees == "time")]
    return sum(p * frames * (12 * d * d + 2 * d * seen[b.sees]) + frames * 6 * d * d for b in blocks)


# ---------------------------------------------------------------- training and sampling
def common_level(n, frames, g):
    """One t for the whole clip: how clips are trained by default."""
    return torch.rand(n, 1, generator=g).expand(n, frames)


def train(net, digits, labels, budget, seed, levels=common_level, batch=32, lr=2e-3, ema=0.998, report=None):
    """Flow matching until `budget` multiply-adds are spent (3 per forward multiply-add, as in the DiT paper).
    Returns the averaged weights, corrected for the start at zero."""
    g = torch.Generator().manual_seed(seed)
    steps = max(1, round(budget / (3 * batch * multiply_adds(net))))
    weights = [p for p in net.parameters() if p.requires_grad]
    opt = torch.optim.Adam(weights, lr=lr)
    mean = {k: torch.zeros_like(v) for k, v in net.state_dict().items()}
    total = 0.0
    for step in range(steps):
        for group in opt.param_groups:                          # short warm-up, then a cosine down to 5%
            group["lr"] = lr * min(1, (step + 1) / 100) * (0.05 + 0.95 * 0.5 * (1 + math.cos(math.pi * step / steps)))
        i = torch.randint(len(digits), (batch,), generator=g)
        x, _ = make_clips(digits[i], generator=g)
        z, t = torch.randn(x.shape, generator=g), levels(batch, FRAMES, g)
        xt = (1 - t[..., None, None]) * z + t[..., None, None] * x
        gap = (net(xt, t, labels[i]) - (x - z)) ** 2
        noisy = (t < 1).float()                                 # clean frames are given, not learned
        loss = (gap.mean((2, 3)) * noisy).sum() / noisy.sum()
        opt.zero_grad()
        loss.backward()
        opt.step()
        total += float(loss.detach())
        for k, v in net.state_dict().items():
            mean[k].mul_(ema).add_(v, alpha=1 - ema)
        if report and (step + 1) % 500 == 0:
            report(step + 1, steps, total / 500)
            total = 0.0
    net.load_state_dict({k: v / (1 - ema ** steps) for k, v in mean.items()})
    return steps


@torch.no_grad()
def sample(net, z, labels, steps=40, given=None, level=1.0):
    """Euler steps from noise to a clip. `given` holds known first frames: they stay fixed, shown to
    the network at noise level t = `level` (1 is clean)."""
    x, k = z.clone(), 0 if given is None else given.shape[1]
    known = None if k == 0 else (1 - level) * z[:, :k] + level * given
    for s in range(steps):
        t = torch.full(x.shape[:2], s / steps)
        if k:
            x[:, :k], t[:, :k] = known, level
        x = x + net(x, t, labels) / steps
    if k:
        x[:, :k] = given
    return x.clamp(-1, 1)


# ---------------------------------------------------------------- the measures
def moved(a, dx):
    """Frames (n, 8, 12) in [0, 1] moved by dx columns; black comes in at the edge."""
    out = torch.zeros_like(a)
    out[:, :, max(dx, 0):WIDE + min(dx, 0)] = a[:, :, max(-dx, 0):WIDE + min(-dx, 0)]
    return out


def follow(clips):
    """For every pair of neighbouring frames, the move that lines them up best, and what is left over.
    Returns moves (n, f - 1) and the RMS difference after the move (n, f - 1), pixels from 0 to 1."""
    x = (clips + 1) / 2
    n, f = x.shape[:2]
    a, b = x[:, :-1].reshape(-1, HIGH, WIDE), x[:, 1:].reshape(-1, HIGH, WIDE)
    options = sorted(range(-ROOM, ROOM + 1), key=abs)           # a tie goes to the smaller move
    left = torch.stack([((moved(a, dx) - b) ** 2).mean((1, 2)) for dx in options])
    best = left.min(0)
    return torch.tensor(options)[best.indices].reshape(n, f - 1), best.values.sqrt().reshape(n, f - 1)


def motion_scores(clips):
    """flicker: the leftover difference; distance: pixels moved per frame; one_pixel: share of frame pairs
    that move by exactly one pixel, as every real pair does; keeps: share of moves that repeat the last one."""
    moves, left = follow(clips)
    return {"flicker": float(left.mean()), "distance": float(moves.abs().float().mean()),
            "one_pixel": float((moves.abs() == 1).float().mean()), "keeps": float((moves[:, 1:] == moves[:, :-1]).float().mean())}
