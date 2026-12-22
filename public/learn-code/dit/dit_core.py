"""A diffusion transformer (DiT) small enough for the 8 x 8 digits, written out in full.

The network predicts the noise in a grid of numbers of shape (C, side, side):

  patchify  cut the grid into p x p patches; each patch, C p^2 numbers, becomes one token of width d
  position  add a fixed sine-cosine code of the patch's row and column to its token
  blocks    self-attention between tokens, then an MLP on each token; the step t and the class y
            enter in one of four ways: 'incontext', 'cross', 'adaln' or 'adaln_zero'
  final     layer norm, a linear map back to C p^2 numbers per token, unpatchify to the grid

Training, sampling and the measures come from ldm_core.py, the latent diffusion lesson's file.
"""
import math

import torch
from torch import nn

from ldm_core import Denoiser, time_features

VARIANTS = ("incontext", "cross", "adaln", "adaln_zero")


# ---------------------------------------------------------------- the grid and its tokens
def patchify(x, p):
    """(n, C, H, W) -> (n, T, C p p): one row per patch, patches in reading order, T = H W / p^2."""
    n, c, h, w = x.shape
    x = x.reshape(n, c, h // p, p, w // p, p)
    return x.permute(0, 2, 4, 1, 3, 5).reshape(n, (h // p) * (w // p), c * p * p)


def unpatchify(tokens, p, c):
    """The exact inverse, for a square grid."""
    n, t, _ = tokens.shape
    g = round(math.sqrt(t))
    x = tokens.reshape(n, g, g, c, p, p)
    return x.permute(0, 3, 1, 4, 2, 5).reshape(n, c, g * p, g * p)


def position_codes(g, d):
    """(g * g, d): the first half of each code is sines and cosines of the row, the second of the column."""
    def one_axis(position, width):
        rate = 1 / 10000 ** (torch.arange(width // 2, dtype=torch.float64) / (width // 2))
        angle = position.reshape(-1, 1).double() * rate
        return torch.cat([angle.sin(), angle.cos()], dim=1)

    row, col = torch.meshgrid(torch.arange(g), torch.arange(g), indexing="ij")
    return torch.cat([one_axis(row, d // 2), one_axis(col, d // 2)], dim=1).float()


# ---------------------------------------------------------------- the block
class Attention(nn.Module):
    """Multi-head attention: queries from x, keys and values from `memory` (x itself by default)."""

    def __init__(self, d, heads):
        super().__init__()
        self.heads = heads
        self.q, self.kv, self.out = nn.Linear(d, d), nn.Linear(d, 2 * d), nn.Linear(d, d)

    def forward(self, x, memory=None):
        memory = x if memory is None else memory
        n, t, d = x.shape
        split = lambda a: a.reshape(n, -1, self.heads, d // self.heads).transpose(1, 2)
        q, (k, v) = split(self.q(x)), map(split, self.kv(memory).chunk(2, dim=-1))
        weights = (q @ k.transpose(-1, -2) / math.sqrt(d // self.heads)).softmax(dim=-1)
        return self.out((weights @ v).transpose(1, 2).reshape(n, t, d))


def modulate(h, shift, scale):
    """The same scale and shift, one number per feature, for every token of an example."""
    return h * (1 + scale[:, None, :]) + shift[:, None, :]


class DiTBlock(nn.Module):
    def __init__(self, d, heads, variant):
        super().__init__()
        self.variant, ada = variant, variant.startswith("adaln")
        # adaptive variants take their scale and shift from the condition, so the norm keeps none
        self.norm1 = nn.LayerNorm(d, eps=1e-6, elementwise_affine=not ada)
        self.norm2 = nn.LayerNorm(d, eps=1e-6, elementwise_affine=not ada)
        self.attn = Attention(d, heads)
        self.mlp = nn.Sequential(nn.Linear(d, 4 * d), nn.GELU(approximate="tanh"), nn.Linear(4 * d, d))
        if variant == "cross":
            self.norm_c, self.cross = nn.LayerNorm(d, eps=1e-6), Attention(d, heads)
        if ada:
            self.ada = nn.Sequential(nn.SiLU(), nn.Linear(d, (6 if variant == "adaln_zero" else 4) * d))

    def forward(self, h, c, memory=None):
        if self.variant == "adaln_zero":
            shift1, scale1, gate1, shift2, scale2, gate2 = self.ada(c).chunk(6, dim=1)
            h = h + gate1[:, None, :] * self.attn(modulate(self.norm1(h), shift1, scale1))
            return h + gate2[:, None, :] * self.mlp(modulate(self.norm2(h), shift2, scale2))
        if self.variant == "adaln":
            shift1, scale1, shift2, scale2 = self.ada(c).chunk(4, dim=1)
            h = h + self.attn(modulate(self.norm1(h), shift1, scale1))
            return h + self.mlp(modulate(self.norm2(h), shift2, scale2))
        h = h + self.attn(self.norm1(h))
        if self.variant == "cross":
            h = h + self.cross(self.norm_c(h), memory)
        return h + self.mlp(self.norm2(h))


# ---------------------------------------------------------------- the network
class DiT(nn.Module):
    """eps_theta(x_t, t, y) for grids of shape (channels, side, side) and integer classes y."""

    def __init__(self, T, side=8, channels=1, patch=2, d=64, depth=4, heads=4, classes=10,
                 variant="adaln_zero", positions=True, n_freq=8):
        super().__init__()
        self.T, self.patch, self.channels, self.variant, self.n_freq = T, patch, channels, variant, n_freq
        self.embed = nn.Linear(channels * patch * patch, d)
        codes = position_codes(side // patch, d)
        self.register_buffer("codes", codes if positions else torch.zeros_like(codes))
        self.time = nn.Sequential(nn.Linear(2 * n_freq, d), nn.SiLU(), nn.Linear(d, d))
        self.label = nn.Embedding(classes, d)
        self.blocks = nn.ModuleList([DiTBlock(d, heads, variant) for _ in range(depth)])
        ada = variant.startswith("adaln")
        self.norm = nn.LayerNorm(d, eps=1e-6, elementwise_affine=not ada)
        self.final_ada = nn.Sequential(nn.SiLU(), nn.Linear(d, 2 * d)) if ada else None
        self.out = nn.Linear(d, channels * patch * patch)
        self.initialise()

    def initialise(self):
        """As in the DiT code: Xavier weights and zero biases, then zeros where they matter."""
        for m in self.modules():
            if isinstance(m, nn.Linear):
                nn.init.xavier_uniform_(m.weight)
                nn.init.zeros_(m.bias)
        nn.init.normal_(self.label.weight, std=0.02)
        for m in (self.time[0], self.time[2]):
            nn.init.normal_(m.weight, std=0.02)
        zero = [self.out] + ([self.final_ada[1]] if self.final_ada is not None else [])
        if self.variant == "adaln_zero":
            zero += [b.ada[1] for b in self.blocks]       # every shift, scale and gate starts at 0
        for m in zero:
            nn.init.zeros_(m.weight)
            nn.init.zeros_(m.bias)

    def forward(self, x, t, y, mask=None):
        """`mask` is unused; ldm_core's sampler passes one."""
        h = self.embed(patchify(x, self.patch)) + self.codes
        step, label = self.time(time_features(t, self.T, self.n_freq)), self.label(y)
        c, memory = step + label, None
        if self.variant == "incontext":
            h = torch.cat([h, step[:, None], label[:, None]], dim=1)     # two more tokens
        if self.variant == "cross":
            memory = torch.stack([step, label], dim=1)                   # a memory of two tokens
        for block in self.blocks:
            h = block(h, c, memory)
        if self.variant == "incontext":
            h = h[:, :-2]
        h = self.norm(h)
        if self.final_ada is not None:
            h = modulate(h, *self.final_ada(c).chunk(2, dim=1))
        return unpatchify(self.out(h), self.patch, self.channels)


class ClassDenoiser(Denoiser):
    """The latent diffusion lesson's convolutional noise predictor, told the class as well: a
    learned vector per class is added to the step's features, which every block reads."""

    def __init__(self, channels, T, classes=10, **sizes):
        super().__init__(channels, T, **sizes)
        self.label = nn.Embedding(classes, self.time[2].out_features)
        nn.init.normal_(self.label.weight, std=0.02)

    def forward(self, z, t, y, mask=None):
        temb = self.time(time_features(t, self.T, self.n_freq)) + self.label(y)
        h = self.inp(z)
        for block in self.blocks:
            h = block(h, temb)
        return self.out(nn.functional.silu(self.norm(h)))


# ---------------------------------------------------------------- the cost
def dit_multiply_adds(side, patch, d, depth, channels=1, variant="adaln_zero", n_freq=8, out_channels=None):
    """Multiply-adds of one call on one example (linear maps and attention products)."""
    T = (side // patch) ** 2
    per_patch, per_out = channels * patch * patch, (out_channels or channels) * patch * patch
    n = T + 2 if variant == "incontext" else T
    block = 12 * n * d * d + 2 * n * n * d                      # q, k, v, out and MLP; scores and mixing
    if variant == "cross":
        block += 2 * T * d * d + 2 * 2 * d * d + 2 * T * 2 * d  # q, out; k, v of 2 tokens; products
    if variant.startswith("adaln"):
        block += (6 if variant == "adaln_zero" else 4) * d * d
    final = 2 * d * d if variant.startswith("adaln") else 0
    return T * per_patch * d + 2 * n_freq * d + d * d + depth * block + final + T * d * per_out


# ---------------------------------------------------------------- the lesson's runs
def build(name):
    """The networks the experiments compare, on 8 x 8 pixels with T = 1000."""
    if name == "conv":
        return ClassDenoiser(1, 1000)
    if name == "no_position":
        return DiT(1000, positions=False)
    if name in VARIANTS:
        return DiT(1000, variant=name)
    return DiT(1000, patch={"patch4": 4, "patch2": 2, "patch1": 1}[name])


def cost_per_step(name, batch=128):
    """Multiply-adds of one training step: three forward passes per example, as in the DiT paper."""
    from ldm_core import multiply_adds

    if name == "conv":
        call = multiply_adds(1, 8)
    elif name in VARIANTS:
        call = dit_multiply_adds(8, 2, 64, 4, variant=name)
    else:
        call = dit_multiply_adds(8, {"patch4": 4, "patch1": 1}.get(name, 2), 64, 4)
    return 3 * batch * call


@torch.no_grad()
def noise_error(net, sched, images, labels, seed=0, levels=20):
    """Mean squared error of the noise prediction on given images: every image at `levels` evenly
    spaced steps, with the same noise for every network. Lower means a better denoiser."""
    g, total = torch.Generator().manual_seed(seed), 0.0
    for k in range(levels):
        t = torch.full((len(images),), round((k + 0.5) * sched.T / levels))
        eps = torch.randn(images.shape, generator=g)
        total += float(((net(sched.q_sample(images, t, eps), t, labels) - eps) ** 2).mean())
    return total / levels
