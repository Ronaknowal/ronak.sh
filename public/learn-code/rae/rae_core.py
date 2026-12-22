"""Diffusion in a representation latent, on the 8 x 8 digits: the pieces every programme uses.

  Encoder     a small transformer: an image becomes 2 x 2 = 4 tokens of n numbers
  Decoder     a small transformer that turns the 4 tokens back into an image
  LatentDiT   the velocity network for stage two, with an optional wide head
  shift       the noise-level shift for a latent with more numbers
  sample      Euler steps from noise to data

Noise levels run as in the RAE paper: t = 0 is clean data, t = 1 is pure noise,
x_t = (1 - t) x + t eps, and the network predicts the velocity eps - x.
Digits, splits and the digit readers come from ldm_core.py, the latent diffusion lesson's file.
"""
import math

import torch
from torch import nn
from torch.nn import functional as F

TOKENS = 4                                   # a 2 x 2 grid of 4 x 4 patches


def patches(images):
    """(b, 1, 8, 8) -> (b, 4, 16): the four 4 x 4 patches in reading order."""
    return F.unfold(images, 4, stride=4).transpose(1, 2)


def unpatches(tokens):
    return F.fold(tokens.transpose(1, 2), (8, 8), 4, stride=4)


class Block(nn.Module):
    """A transformer block with adaLN-Zero. The condition c holds one row per token (b, 4, width)
    or one row for all of them (b, 1, width); without a condition it is a plain block."""

    def __init__(self, width, heads=4, condition=0):
        super().__init__()
        self.heads = heads
        self.n1, self.n2 = (nn.LayerNorm(width, elementwise_affine=not condition) for _ in range(2))
        self.qkv, self.mix = nn.Linear(width, 3 * width), nn.Linear(width, width)
        self.mlp = nn.Sequential(nn.Linear(width, 4 * width), nn.GELU(), nn.Linear(4 * width, width))
        self.ada = nn.Sequential(nn.SiLU(), nn.Linear(condition, 6 * width)) if condition else None
        if condition:
            nn.init.zeros_(self.ada[1].weight)
            nn.init.zeros_(self.ada[1].bias)

    def attend(self, h):
        b, n, w = h.shape
        q, k, v = self.qkv(h).reshape(b, n, 3, self.heads, w // self.heads).permute(2, 0, 3, 1, 4)
        weights = (q @ k.transpose(-1, -2) / math.sqrt(w // self.heads)).softmax(-1)
        return self.mix((weights @ v).transpose(1, 2).reshape(b, n, w))

    def forward(self, h, c=None):
        if self.ada is None:
            h = h + self.attend(self.n1(h))
            return h + self.mlp(self.n2(h))
        s1, m1, g1, s2, m2, g2 = self.ada(c).chunk(6, dim=-1)
        h = h + g1 * self.attend(self.n1(h) * (1 + m1) + s1)
        return h + g2 * self.mlp(self.n2(h) * (1 + m2) + s2)


# ---------------------------------------------------------------- stage one
class Encoder(nn.Module):
    """Image -> 4 tokens of n numbers. The body is 64 wide; n = 64 keeps its output as it is,
    a smaller n adds one linear map, the bottleneck."""

    def __init__(self, n=64, width=64, depth=2):
        super().__init__()
        self.embed, self.place = nn.Linear(16, width), nn.Parameter(0.02 * torch.randn(TOKENS, width))
        self.hidden = nn.Parameter(torch.zeros(width))          # stands in for a masked patch
        self.blocks = nn.ModuleList(Block(width) for _ in range(depth))
        self.norm = nn.LayerNorm(width, elementwise_affine=False)
        self.narrow = nn.Linear(width, n) if n != width else nn.Identity()

    def forward(self, images, masked=None):
        h = self.embed(patches(images))
        if masked is not None:
            h = torch.where(masked[..., None], self.hidden, h)
        h = h + self.place
        for block in self.blocks:
            h = block(h)
        return self.narrow(self.norm(h))


class Decoder(nn.Module):
    """4 tokens of n numbers -> image."""

    def __init__(self, n=64, width=96, depth=3):
        super().__init__()
        self.embed, self.place = nn.Linear(n, width), nn.Parameter(0.02 * torch.randn(TOKENS, width))
        self.blocks = nn.ModuleList(Block(width) for _ in range(depth))
        self.out = nn.Sequential(nn.LayerNorm(width), nn.Linear(width, 16))

    def forward(self, z):
        h = self.embed(z) + self.place
        for block in self.blocks:
            h = block(h)
        return unpatches(self.out(h))


# ---------------------------------------------------------------- stage two
class LatentDiT(nn.Module):
    """v(x_t, t, y) for 4 tokens of n numbers. head=(width, depth) adds a second, wide and shallow
    transformer: it reads x_t itself and takes the body's output as its per-token condition.
    target="x" makes the last layer guess the clean latent, which is then turned into a velocity."""

    def __init__(self, n, width=64, depth=3, head=None, target="v", classes=10, n_freq=16):
        super().__init__()
        self.n_freq, self.target = n_freq, target
        self.embed, self.place = nn.Linear(n, width), nn.Parameter(0.02 * torch.randn(TOKENS, width))
        self.time = nn.Sequential(nn.Linear(2 * n_freq, width), nn.SiLU(), nn.Linear(width, width))
        self.label = nn.Embedding(classes, width)
        self.blocks = nn.ModuleList(Block(width, condition=width) for _ in range(depth))
        self.head_in, last = None, width
        if head:
            last = head[0]
            self.head_in, self.head_place = nn.Linear(n, last), nn.Parameter(0.02 * torch.randn(TOKENS, last))
            self.head = nn.ModuleList(Block(last, condition=width) for _ in range(head[1]))
        self.norm = nn.LayerNorm(last, elementwise_affine=False)
        self.ada = nn.Sequential(nn.SiLU(), nn.Linear(width, 2 * last))
        self.out = nn.Linear(last, n)
        for layer in (self.ada[1], self.out):
            nn.init.zeros_(layer.weight)
            nn.init.zeros_(layer.bias)

    def forward(self, x, t, y, features=None):
        rate = 1000 * t[:, None] * torch.exp(-math.log(1000) * torch.arange(self.n_freq) / self.n_freq)
        c = (self.time(torch.cat([rate.sin(), rate.cos()], 1)) + self.label(y))[:, None]
        h = self.embed(x) + self.place
        for i, block in enumerate(self.blocks):
            h = block(h, c)
            if features == i:
                kept = h
        if self.head_in is not None:                         # the body's output conditions the head
            c, h = h + c, self.head_in(x) + self.head_place
            for block in self.head:
                h = block(h, c)
        shift, scale = self.ada(c).chunk(2, dim=-1)
        v = self.out(self.norm(h) * (1 + scale) + shift)
        if self.target == "x":
            v = (x - v) / t.clamp(min=0.05)[:, None, None]
        return v if features is None else (v, kept)


def multiply_adds(n, width=64, depth=3, head=None, n_freq=16):
    """Multiply-adds of one LatentDiT call on one example (linear maps and attention products)."""
    T, d = TOKENS, width
    total = T * n * d + 2 * n_freq * d + d * d + depth * (12 * T * d * d + 2 * T * T * d + 6 * d * d)
    last = d
    if head:
        w, k = head
        total += T * n * w + k * (12 * T * w * w + 2 * T * T * w + T * 6 * d * w)
        last = w
    return total + (T if head else 1) * 2 * d * last + T * last * n


class Align(nn.Module):
    """REPA's extra loss: 0.5 times the negative cosine similarity between a frozen encoder's
    tokens of the clean image and a small network's reading of one block's output."""

    def __init__(self, tokens, width, layer=1):
        super().__init__()
        self.tokens, self.layer = tokens, layer
        self.read = nn.Sequential(nn.Linear(width, 128), nn.SiLU(), nn.Linear(128, tokens.shape[-1]))

    def forward(self, h, i):
        return -0.5 * F.cosine_similarity(self.read(h), self.tokens[i], dim=-1).mean()


def shift(t, alpha):
    """Move noise levels towards noise: alpha = sqrt(m / m_base) for a latent of m numbers."""
    return alpha * t / (1 + (alpha - 1) * t)


def train(net, latents, labels, steps, alpha=1.0, lr=2e-3, batch=128, seed=0, ema=0.999, extra=None):
    """Flow matching with Adam. Returns the averaged weights, corrected for their zero start."""
    g = torch.Generator().manual_seed(seed)
    params = list(net.parameters()) + (list(extra.parameters()) if extra else [])
    opt = torch.optim.Adam(params, lr=lr)
    average = {k: torch.zeros_like(v) for k, v in net.state_dict().items()}
    for k in range(1, steps + 1):
        for group in opt.param_groups:
            group["lr"] = lr * min(1, k / 100)
        i = torch.randint(0, len(latents), (batch,), generator=g)
        x, t = latents[i], shift(torch.rand(batch, generator=g), alpha)
        eps = torch.randn(x.shape, generator=g)
        x_t = (1 - t[:, None, None]) * x + t[:, None, None] * eps
        if extra is None:
            loss = F.mse_loss(net(x_t, t, labels[i]), eps - x)
        else:
            v, h = net(x_t, t, labels[i], features=extra.layer)
            loss = F.mse_loss(v, eps - x) + extra(h, i)
        opt.zero_grad()
        loss.backward()
        opt.step()
        with torch.no_grad():
            for name, value in net.state_dict().items():
                average[name].lerp_(value, 1 - ema)
    return {k: v / (1 - ema ** steps) for k, v in average.items()}


@torch.no_grad()
def sample(net, y, n, alpha=1.0, steps=50, seed=0):
    """Euler steps from t = 1 to t = 0 on the shifted grid of noise levels."""
    x = torch.randn((len(y), TOKENS, n), generator=torch.Generator().manual_seed(seed))
    levels = shift(torch.linspace(1, 0, steps + 1), alpha)
    for a, b in zip(levels[:-1], levels[1:]):
        x = x + (b - a) * net(x, torch.full((len(y),), float(a)), y)
    return x


def standardise(latents):
    """Mean and standard deviation of each of the n channels over images and tokens."""
    return latents.mean((0, 1)), latents.std((0, 1))
