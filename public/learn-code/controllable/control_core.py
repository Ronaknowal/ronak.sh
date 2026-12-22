"""Adding a picture as a condition to a trained text-to-digit diffusion model.

* UNet: a small noise predictor on 8 x 8 pixels with two encoder blocks, a middle block and two
  decoder blocks joined by skip connections; the 4 x 4 blocks read the prompt by cross-attention.
* ControlNet: a trainable copy of the encoder and middle block, joined to the locked UNet by
  zero convolutions.
* Adapter: a T2I-Adapter-style side network that sees only the condition, once per image.
* Training, guided sampling and the stroke-map measure shared by the lesson's programmes.

The digits split, cross-attention layer, digit readers and Frechet distance come from
ldm_core.py, the latent diffusion lesson's file; the schedule from ddpm_core.py, the DDPM
lesson's. Images are 1 x 8 x 8 in [-1, 1]. Steps run t = 1, ..., T.
"""
import copy
import math

import torch
from torch import nn

from ldm_core import CrossAttention, time_features

NAMES = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"]
WORDS = ["<empty>", "a", "the", "digit"] + NAMES
TEMPLATES = ["{}", "a {}", "the digit {}"]


def tokenize(prompts, length=3):
    """Prompts -> word ids and a mask of real words; the empty prompt is the word <empty>."""
    ids = torch.zeros(len(prompts), length, dtype=torch.long)
    mask = torch.zeros(len(prompts), length, dtype=torch.bool)
    for i, prompt in enumerate(prompts):
        words = prompt.split() or ["<empty>"]
        ids[i, :len(words)] = torch.tensor([WORDS.index(w) for w in words])
        mask[i, :len(words)] = True
    return ids, mask


# ---------------------------------------------------------------- the condition
def stroke_map(images):
    """1 where a pixel is at least half ink, else 0; same shape as the images."""
    return (images >= 0).float()


def iou(a, b):
    """Overlap of two stroke maps per image: ink in both / ink in either."""
    a, b = a.flatten(1) > 0.5, b.flatten(1) > 0.5
    return (a & b).sum(1) / (a | b).sum(1).clamp(min=1)


# ---------------------------------------------------------------- the base model
class Block(nn.Module):
    """norm, conv, add the step's features, norm, conv, plus the input; then cross-attention."""

    def __init__(self, width, words=False):
        super().__init__()
        self.n1, self.n2 = nn.GroupNorm(8, width), nn.GroupNorm(8, width)
        self.c1, self.c2 = nn.Conv2d(width, width, 3, padding=1), nn.Conv2d(width, width, 3, padding=1)
        self.time = nn.Linear(32, width)
        self.attn = CrossAttention(width, 32) if words else None

    def forward(self, h, temb, words, mask):
        a = self.c1(nn.functional.silu(self.n1(h))) + self.time(temb)[:, :, None, None]
        h = h + self.c2(nn.functional.silu(self.n2(a)))
        return h if self.attn is None else self.attn(h, words, mask)


class Encoder(nn.Module):
    """Input convolution, a block at 8 x 8, a stride-2 convolution, a block at 4 x 4, the middle block."""

    def __init__(self, channels=1):
        super().__init__()
        self.inp = nn.Conv2d(channels, 24, 3, padding=1)
        self.block1 = Block(24)
        self.down = nn.Conv2d(24, 48, 3, stride=2, padding=1)
        self.block2 = Block(48, words=True)
        self.middle = Block(48, words=True)

    def forward(self, x, temb, words, mask, extra=None, add=(0, 0)):
        """extra: features added after the input convolution (ControlNet's condition).
        add: features added to the outputs of the two encoder blocks (the adapter's)."""
        h = self.inp(x) if extra is None else self.inp(x) + extra
        s1 = self.block1(h, temb, words, mask) + add[0]
        s2 = self.block2(self.down(s1), temb, words, mask) + add[1]
        return s1, s2, self.middle(s2, temb, words, mask)


class UNet(nn.Module):
    """eps(x_t, t, prompt). `channels` = 2 lets the stroke map enter as a second input channel."""

    def __init__(self, T=1000, channels=1):
        super().__init__()
        self.T = T
        self.words, self.places = nn.Embedding(len(WORDS), 32), nn.Embedding(3, 32)
        self.time = nn.Sequential(nn.Linear(16, 32), nn.SiLU(), nn.Linear(32, 32))
        self.encoder = Encoder(channels)
        self.join2, self.up2 = nn.Conv2d(96, 48, 1), Block(48, words=True)
        self.grow = nn.Conv2d(48, 24, 3, padding=1)
        self.join1, self.up1 = nn.Conv2d(48, 24, 1), Block(24)
        self.norm, self.out = nn.GroupNorm(8, 24), nn.Conv2d(24, 1, 3, padding=1)

    def embed(self, t, ids):
        temb = self.time(time_features(t, self.T, 8))
        return temb, self.words(ids) + self.places(torch.arange(ids.shape[1]))[None]

    def decode(self, s1, s2, m, temb, words, mask):
        h = self.up2(self.join2(torch.cat([m, s2], 1)), temb, words, mask)
        h = self.grow(nn.functional.interpolate(h, scale_factor=2, mode="nearest"))
        h = self.up1(self.join1(torch.cat([h, s1], 1)), temb, words, mask)
        return self.out(nn.functional.silu(self.norm(h)))

    def forward(self, x, t, ids, mask, residuals=None, add=(0, 0)):
        """residuals: three tensors added to the two skips and the middle output (ControlNet)."""
        temb, words = self.embed(t, ids)
        s1, s2, m = self.encoder(x, temb, words, mask, add=add)
        if residuals is not None:
            s1, s2, m = s1 + residuals[0], s2 + residuals[1], m + residuals[2]
        return self.decode(s1, s2, m, temb, words, mask)


# ---------------------------------------------------------------- the two kinds of side network
def zero_conv(width, std=0.0):
    """A 1 x 1 convolution that starts at zero (std > 0 gives the ordinary random start instead)."""
    conv = nn.Conv2d(width, width, 1)
    nn.init.normal_(conv.weight, std=std) if std else nn.init.zeros_(conv.weight)
    nn.init.zeros_(conv.bias)
    return conv


class ControlNet(nn.Module):
    """y_c = F(x; locked) + Z2(F(x + Z1(c); copy)), at two skips and the middle block."""

    def __init__(self, base, std=0.0):
        super().__init__()
        self.copy = copy.deepcopy(base.encoder)                    # starts as the trained encoder
        self.hint = nn.Sequential(nn.Conv2d(1, 24, 3, padding=1), nn.SiLU())
        self.z_in = zero_conv(24, std)
        self.z_out = nn.ModuleList([zero_conv(24, std), zero_conv(48, std), zero_conv(48, std)])

    def forward(self, base, x, t, ids, mask, c):
        temb, words = base.embed(t, ids)
        outs = self.copy(x, temb, words, mask, extra=self.z_in(self.hint(c)))
        return [z(h) for z, h in zip(self.z_out, outs)]


class Adapter(nn.Module):
    """Condition -> one feature map per encoder block. It never sees x_t, the step or the prompt."""

    def __init__(self):
        super().__init__()
        self.a = nn.Sequential(nn.Conv2d(1, 24, 3, padding=1), nn.SiLU(), nn.Conv2d(24, 24, 3, padding=1))
        self.b = nn.Sequential(nn.SiLU(), nn.Conv2d(24, 48, 3, stride=2, padding=1), nn.SiLU(), nn.Conv2d(48, 48, 1))

    def forward(self, c):
        first = self.a(c)
        return first, self.b(first)


def parameters(module):
    return sum(p.numel() for p in module.parameters())


# ---------------------------------------------------------------- one interface for all variants
def predictor(base, side=None):
    """eps(x, t, ids, mask, c, w): the base model, steered by `side` with strength w.

    side = None and a one-channel base ignores c; a two-channel base reads c as its second channel."""
    def eps(x, t, ids, mask, c=None, w=1.0):
        if side is None:
            if base.encoder.inp.in_channels == 2:
                x = torch.cat([x, w * c], 1)
            return base(x, t, ids, mask)
        if isinstance(side, Adapter):
            return base(x, t, ids, mask, add=[w * f for f in side(c)])
        return base(x, t, ids, mask, residuals=[w * r for r in side(base, x, t, ids, mask, c)])
    return eps


def train(eps, params, sched, images, digits, steps, batch=64, lr=1e-3, seed=0, drop=0.1, maps=None, ema=0.999,
          checkpoints=(), on_checkpoint=None):
    """The DDPM simple loss on `params` only. Prompts are made from the digits; a share `drop` is
    left empty. The parameters end as (and checkpoints see) a moving average of the weights,
    started at zero and divided by 1 - ema**k, as in the latent diffusion lesson."""
    params = list(params)
    g = torch.Generator().manual_seed(seed)
    opt = torch.optim.Adam(params, lr=lr)
    shadow = [torch.zeros_like(p) for p in params]

    def with_average(k, action):
        live = [p.detach().clone() for p in params]
        with torch.no_grad():
            for p, s in zip(params, shadow):
                p.copy_(s / (1 - ema ** k))
        action()
        return live

    for k in range(1, steps + 1):
        i = torch.randint(0, len(images), (batch,), generator=g)
        pick = torch.randint(0, len(TEMPLATES), (batch,), generator=g).tolist()
        empty = (torch.rand(batch, generator=g) < drop).tolist()
        texts = ["" if e else TEMPLATES[p].format(NAMES[d]) for e, p, d in zip(empty, pick, digits[i].tolist())]
        t = torch.randint(1, sched.T + 1, (batch,), generator=g)
        noise = torch.randn((batch, 1, 8, 8), generator=g)
        c = None if maps is None else maps[i]
        loss = ((noise - eps(sched.q_sample(images[i], t, noise), t, *tokenize(texts), c)) ** 2).mean()
        opt.zero_grad()
        loss.backward()
        opt.step()
        with torch.no_grad():
            for p, s in zip(params, shadow):
                s.mul_(ema).add_(p, alpha=1 - ema)
        if k in checkpoints:
            live = with_average(k, lambda: on_checkpoint(k))
            with torch.no_grad():
                for p, v in zip(params, live):
                    p.copy_(v)
    with_average(steps, lambda: None)


@torch.no_grad()
def sample(eps, sched, prompts, c=None, w=1.0, s=1.0, control_null=True, S=25, seed=0, until=0.0):
    """Deterministic DDIM with S steps and guidance scale s.

    w: conditioning strength.
    control_null: whether the empty-prompt prediction also gets the control.
    until: the control is switched off below step `until`."""
    n = len(prompts)
    x = torch.randn((n, 1, 8, 8), generator=torch.Generator().manual_seed(seed))
    ids, mask = tokenize(prompts)
    ids0, mask0 = tokenize([""] * n)
    times = [round(sched.T * (S - i) / S) for i in range(S)] + [0]
    for t, prev in zip(times[:-1], times[1:]):
        tt, strength = torch.full((n,), t), w if t > until else 0.0
        e = eps(x, tt, ids, mask, c, strength)
        if s != 1:
            e0 = eps(x, tt, ids0, mask0, c, strength if control_null else 0.0)
            e = e0 + s * (e - e0)
        a, b = float(sched.alpha_bar[t]), float(sched.alpha_bar[prev])
        x0 = (x - math.sqrt(1 - a) * e) / math.sqrt(a)
        x = math.sqrt(b) * x0 + math.sqrt(1 - b) * e
    return x
