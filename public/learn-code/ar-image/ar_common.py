"""Autoregressive models of the 8 x 8 digits: one transformer for any reading order, and two PixelCNNs.

A pixel is a whole number from 0 to 16. Every model returns, for every pixel, 17 scores (logits)
that depend only on the pixels it is allowed to see, so one forward pass scores a whole image.
"""
import math

import numpy as np
import torch
import torch.nn.functional as F
from sklearn.datasets import load_digits
from torch import nn

LEVELS, SIDE, PIXELS = 17, 8, 64


# ---------------------------------------------------------------- data

def load_digit_splits():
    """1,257 training, 269 validation and 271 test digits: the split of the VAE and flow lessons."""
    digits = load_digits()
    order = np.random.default_rng(0).permutation(len(digits.data))
    a = int(0.70 * len(order))
    b = a + int(0.15 * len(order))
    parts = [np.sort(p) for p in (order[:a], order[a:b], order[b:])]
    return [(torch.tensor(np.rint(digits.data[p])).long(), torch.tensor(digits.target[p]).long()) for p in parts]


def pixel_histograms(values, levels=LEVELS):
    """log P(level) for every pixel on its own: training counts plus one."""
    counts = F.one_hot(values, levels).sum(0).float() + 1.0
    return torch.log(counts / counts.sum(1, keepdim=True))


# ---------------------------------------------------------------- who may see whom

def raster():
    """rank[i] = when pixel i is written: row by row, left to right."""
    return torch.arange(PIXELS)


def spread():
    """Pixels far apart first: every prefix covers the whole image (the 8 x 8 Bayer pattern)."""
    m = torch.zeros(1, 1, dtype=torch.long)
    for _ in range(3):
        m = torch.cat([torch.cat([4 * m, 4 * m + 2], 1), torch.cat([4 * m + 3, 4 * m + 1], 1)], 0)
    return m.flatten()


def in_groups(rank, passes):
    """Cut an order into equal groups; the pixels of one group are written in the same pass."""
    return rank * passes // PIXELS


def earlier(rank):
    """sees[i, j] is True when pixel i may read pixel j."""
    return rank[None, :] < rank[:, None]


def pyramid_rank():
    """The 1 + 4 + 16 + 64 tokens of a picture written at sizes 1, 2, 4 and 8."""
    return torch.repeat_interleave(torch.arange(4), torch.tensor([1, 4, 16, 64]))


def with_blind_spot():
    """What stacked 3 x 3 masked convolutions can reach: k rows up, at most k columns to the right."""
    r, c = torch.arange(PIXELS) // SIDE, torch.arange(PIXELS) % SIDE
    up, right = r[:, None] - r[None, :], c[None, :] - c[:, None]
    return ((up == 0) & (right < 0)) | ((up > 0) & (right <= up))


# ---------------------------------------------------------------- the transformer

class Block(nn.Module):
    def __init__(self, width, heads, dropout):
        super().__init__()
        self.heads = heads
        self.norm1, self.norm2 = nn.LayerNorm(width), nn.LayerNorm(width)
        self.q, self.kv, self.out = nn.Linear(width, width), nn.Linear(width, 2 * width), nn.Linear(width, width)
        self.mlp = nn.Sequential(nn.Linear(width, 4 * width), nn.GELU(), nn.Linear(4 * width, width))
        self.drop = nn.Dropout(dropout)

    def forward(self, x, source, sees):
        """Every row of x reads the rows of source it may see (source = x: self-attention)."""
        split = lambda t: t.unflatten(-1, (self.heads, -1)).transpose(1, 2)
        k, v = self.kv(self.norm1(source)).chunk(2, dim=-1)
        read = F.scaled_dot_product_attention(split(self.q(self.norm1(x))), split(k), split(v), attn_mask=sees)
        x = x + self.drop(self.out(read.transpose(1, 2).flatten(2)))
        return x + self.drop(self.mlp(self.norm2(x)))


class PixelTransformer(nn.Module):
    """Slot 0 is a start slot (it holds the class, if there is one); slot 1 + j holds pixel j.

    The table of histograms fixes the size: one row per pixel (or other token), one column per level.
    In the first blocks pixel j reads the pixels it may see and itself. In the last block a question
    about pixel i, which knows only the place i, reads the pixels that i may see, without i.
    """

    def __init__(self, sees, histograms, width=48, heads=4, blocks=2, dropout=0.2, classes=0):
        super().__init__()
        n, levels = histograms.shape
        self.level = nn.Embedding(levels, width)
        self.place = nn.Parameter(0.02 * torch.randn(n, width))
        self.start = nn.Embedding(classes + 1, width)               # the last row means "no class given"
        self.ask = nn.Parameter(0.02 * torch.randn(n, width))
        self.blocks = nn.ModuleList(Block(width, heads, dropout) for _ in range(blocks))
        self.reader = Block(width, heads, dropout)
        self.norm, self.scores, self.drop = nn.LayerNorm(width), nn.Linear(width, levels), nn.Dropout(dropout)
        nn.init.zeros_(self.scores.weight)                          # the untrained model is the pixel histograms
        nn.init.zeros_(self.scores.bias)
        self.register_buffer("histograms", histograms)
        slots = torch.ones(n + 1, n + 1, dtype=torch.bool)
        slots[0, 1:] = False
        slots[1:, 1:] = sees | torch.eye(n, dtype=torch.bool)
        self.register_buffer("within", slots)
        self.register_buffer("ahead", torch.cat([torch.ones(n, 1, dtype=torch.bool), sees], 1))

    def forward(self, values, label=None):
        n = len(values)
        label = torch.full((n,), self.start.num_embeddings - 1) if label is None else label
        x = self.drop(torch.cat([self.start(label)[:, None], self.level(values) + self.place], 1))
        for block in self.blocks:
            x = block(x, x, self.within)
        x = self.reader(self.ask.expand(n, -1, -1), x, self.ahead)
        return self.histograms + self.scores(self.norm(x))


# ---------------------------------------------------------------- two PixelCNNs

class MaskedConv(nn.Conv2d):
    """A convolution whose kernel is zero at and after the centre (A) or only after it (B)."""

    def __init__(self, kind, inputs, outputs, size):
        super().__init__(inputs, outputs, size, padding=size // 2)
        mask = torch.zeros(size, size)
        mask[:size // 2] = 1
        mask[size // 2, :size // 2 + (kind == "B")] = 1
        self.register_buffer("mask", mask)

    def forward(self, x):
        return F.conv2d(x, self.weight * self.mask, self.bias, padding=self.padding)


def gate(x):
    a, b = x.chunk(2, dim=1)
    return torch.tanh(a) * torch.sigmoid(b)


def as_picture(values):
    """Grey level on [-1, 1], and a plane of ones that lets the network notice the border."""
    x = values.float().view(-1, 1, SIDE, SIDE) / 8 - 1
    return torch.cat([x, torch.ones_like(x)], 1)


class StackedPixelCNN(nn.Module):
    """One stack of masked convolutions: an A layer, then B layers. It has a blind spot."""

    def __init__(self, histograms, channels=32, layers=6, dropout=0.2):
        super().__init__()
        self.first = MaskedConv("A", 2, 2 * channels, 3)
        self.rest = nn.ModuleList(MaskedConv("B", channels, 2 * channels, 3) for _ in range(layers))
        self.mix = nn.ModuleList(nn.Conv2d(channels, channels, 1) for _ in range(layers))
        self.scores, self.drop = nn.Conv2d(channels, LEVELS, 1), nn.Dropout(dropout)
        nn.init.zeros_(self.scores.weight)
        nn.init.zeros_(self.scores.bias)
        self.register_buffer("histograms", histograms)

    def forward(self, values):
        x = gate(self.first(as_picture(values).to(self.scores.weight)))
        for conv, mix in zip(self.rest, self.mix):
            x = x + mix(gate(conv(self.drop(x))))
        return self.histograms + self.scores(self.drop(x)).flatten(2).transpose(1, 2)


class TwoStackPixelCNN(nn.Module):
    """A vertical stack for the rows above and a horizontal stack for the row so far: no blind spot.

    A first version dropped out parts of the input picture and had no `carry`. It was changed after it
    had cost 1.926 bits per pixel on the test digits, so later test costs are not clean held-out results.
    """

    def __init__(self, histograms, channels=32, layers=7, dropout=0.2):
        super().__init__()
        sizes = [2] + [channels] * (layers - 1)
        self.above = nn.ModuleList(nn.Conv2d(n, 2 * channels, (2, 3)) for n in sizes)
        self.along = nn.ModuleList(nn.Conv2d(n, 2 * channels, (1, 2)) for n in sizes)
        self.down = nn.ModuleList(nn.Conv2d(2 * channels, 2 * channels, 1) for _ in sizes)
        self.mix = nn.ModuleList(nn.Conv2d(channels, channels, 1) for _ in sizes)
        self.carry = nn.ModuleList(nn.Conv2d(channels, channels, 1) for _ in sizes)
        self.scores, self.drop = nn.Conv2d(channels, LEVELS, 1), nn.Dropout(dropout)
        nn.init.zeros_(self.scores.weight)
        nn.init.zeros_(self.scores.bias)
        self.register_buffer("histograms", histograms)

    def forward(self, values):
        v = h = as_picture(values).to(self.scores.weight)
        for k, (above, along, down, mix, carry) in enumerate(zip(self.above, self.along, self.down, self.mix, self.carry)):
            new_v = above(F.pad(self.drop(v) if k else v, (1, 1, 1, 0)))        # this row and the one above
            seen = F.pad(new_v, (0, 0, 1, 0))[:, :, :-1]                        # moved down: only rows above
            left = F.pad(h, (2, 0, 0, 0))[..., :-1] if k == 0 else F.pad(self.drop(h), (1, 0, 0, 0))
            new_h = mix(gate(along(left) + down(seen)))
            v, h = (gate(new_v), new_h) if k == 0 else (v + carry(gate(new_v)), h + new_h)
        return self.histograms + self.scores(self.drop(h)).flatten(2).transpose(1, 2)


# ---------------------------------------------------------------- likelihood and training

def nats_per_pixel(model, values, label=None):
    """-log P(pixel | the pixels it may see), one number per image and pixel."""
    logits = model(values) if label is None else model(values, label)
    return F.cross_entropy(logits.transpose(1, 2), values, reduction="none")


def bits_per_pixel(model, values, label=None):
    """Cost of every image: -log2 P(image) / 64."""
    model.eval()
    with torch.no_grad():
        return nats_per_pixel(model, values, label).double().sum(1).numpy() / (PIXELS * math.log(2))


def train_model(model, train, valid, steps=4000, batch=32, lr=2e-3, decay=0.05, unlabel=0.0):
    """AdamW on random batches; the weights with the best validation cost are kept.

    train and valid are (images, labels) for a class-conditional model, (images, None) otherwise.
    """
    opt = torch.optim.AdamW(model.parameters(), lr=lr, weight_decay=decay)
    schedule = torch.optim.lr_scheduler.CosineAnnealingLR(opt, steps)
    best = (math.inf, 0, None)
    for step in range(1, steps + 1):
        model.train()
        pick = torch.randint(len(train[0]), (batch,))
        label = None
        if train[1] is not None:                                    # now and then hide the class
            label = torch.where(torch.rand(batch) < unlabel, model.start.num_embeddings - 1, train[1][pick])
        loss = nats_per_pixel(model, train[0][pick], label).mean()
        opt.zero_grad()
        loss.backward()
        torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)
        opt.step()
        schedule.step()
        if step % 100 == 0:
            now = bits_per_pixel(model, *valid).mean()
            if now < best[0]:
                best = (now, step, {k: v.clone() for k, v in model.state_dict().items()})
    model.load_state_dict(best[2])
    return model.eval(), best[0], best[1]


# ---------------------------------------------------------------- sampling

def choose(logits, temperature=1.0, top_k=None, noise=None):
    """Draw a level from the last axis of logits (Gumbel noise plus argmax is an exact draw)."""
    if top_k:
        floor = logits.topk(top_k, -1).values[..., -1:]
        logits = logits.masked_fill(logits < floor, -math.inf)
    noise = torch.rand(logits.shape) if noise is None else noise
    return (logits / temperature - torch.log(-torch.log(noise.clamp(1e-30, 1 - 1e-7)))).argmax(-1)


@torch.no_grad()
def generate(model, rank, count, known=None, label=None, guidance=None, seed=0, **how):
    """One pass per group of equal rank: the pixels of a group are drawn together.

    known is a (count, n) table with -1 where a pixel still has to be written.
    """
    n, levels = model.histograms.shape if hasattr(model, "histograms") else (PIXELS, LEVELS)
    rng = torch.Generator().manual_seed(seed)
    noise = torch.rand(count, n, levels, generator=rng)             # fixed first, so settings share their luck
    known = torch.full((count, n), -1) if known is None else known
    values, passes = known.clamp(min=0), 0
    for group in range(int(rank.max()) + 1):
        now = (rank == group) & (known < 0).any(0)
        if not now.any():
            continue
        logits = model(values) if label is None else model(values, label)
        if guidance is not None:                                    # step away from the scores without a class
            free = model(values)
            logits = free + guidance * (logits - free)
        drawn = choose(logits[:, now], noise=noise[:, now], **how)
        values[:, now] = torch.where(known[:, now] < 0, drawn, known[:, now])
        passes += 1
    return values, passes


@torch.no_grad()
def generate_cached(model, count, seed=0):
    """Raster order with a cache: every step sends one new slot through the network, not all 65."""
    noise = torch.rand(count, PIXELS, LEVELS, generator=torch.Generator().manual_seed(seed))
    layers = [*model.blocks, model.reader]
    kept = [None] * len(layers)
    split = lambda block, t: t.unflatten(-1, (block.heads, -1)).transpose(1, 2)

    def step(block, i, x, source):
        """x reads everything kept so far; the keys and values of source are added first."""
        if source is not None:
            new = [split(block, t) for t in block.kv(block.norm1(source)).chunk(2, dim=-1)]
            kept[i] = new if kept[i] is None else [torch.cat([a, b], 2) for a, b in zip(kept[i], new)]
        read = F.scaled_dot_product_attention(split(block, block.q(block.norm1(x))), *kept[i])
        x = x + block.out(read.transpose(1, 2).flatten(2))
        return x + block.mlp(block.norm2(x))

    x, out = model.start(torch.full((count,), model.start.num_embeddings - 1))[:, None], []
    for i in range(PIXELS):
        for j, block in enumerate(model.blocks):
            x = step(block, j, x, x)
        ask = step(model.reader, len(layers) - 1, model.ask[i].expand(count, 1, -1), x)
        out.append(choose(model.histograms[i] + model.scores(model.norm(ask))[:, 0], noise=noise[:, i]))
        x = (model.level(out[-1]) + model.place[i])[:, None]
    return torch.stack(out, 1)
