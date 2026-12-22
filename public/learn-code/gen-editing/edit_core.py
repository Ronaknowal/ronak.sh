"""Pieces shared by the programmes of the image-editing lesson.

* Scenes: two handwritten digits side by side on an 8 x 20 strip. Each digit sits in its own
  10-column half, shifted right by 0, 1 or 2 columns. Changing one digit is the edit; the other
  half is what the edit must keep, so both can be scored exactly.
* EditNet: a small U-Net noise predictor that reads a three-word prompt ("three and nine") by
  cross-attention, and whose attention maps can be read out or replaced. Extra input channels
  carry a mask and a masked image (inpainting) or a source image (instruction editing).
* Reader: a classifier for one half, and the scores used in every table of the lesson.

The digits split is the VAE lesson's; the schedule and step features come from ddpm_core.py, the
DDPM lesson's file. Images are 1 x 8 x 20 in [-1, 1]. Steps run t = 1, ..., T.
"""
import math

import numpy as np
import torch
from torch import nn

from ddpm_core import Schedule, linear_betas, time_features

torch.set_num_threads(1)

NAMES = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"]
WORDS = ["<empty>", *NAMES, "and", "make", "left", "right"]
H, W, HALF = 8, 20, 10


# ---------------------------------------------------------------- scenes
def digit_splits(seed=0):
    """8 x 8 digits in [-1, 1], labels, and the VAE lesson's training and held-out indices."""
    from sklearn.datasets import load_digits

    digits = load_digits()
    images = torch.tensor(digits.data / 8.0 - 1.0, dtype=torch.float32).view(-1, 8, 8)
    order = np.random.default_rng(seed).permutation(len(images))
    n_train = int(0.70 * len(images))
    return images, torch.tensor(digits.target), torch.tensor(np.sort(order[:n_train])), torch.tensor(np.sort(order[n_train:]))


def half(digit_images, shift):
    """(n, 8, 8) digits -> (n, 1, 8, 10) halves with each digit moved right by its shift (0, 1, 2)."""
    out = -torch.ones(len(digit_images), 1, H, HALF)
    for s in range(3):
        rows = shift == s
        out[rows, 0, :, s:s + 8] = digit_images[rows]
    return out


def make_scenes(images, labels, index, n, g):
    """n random scenes built from the digits listed in `index`: pixels, the two labels, the shifts."""
    pick = index[torch.randint(0, len(index), (n, 2), generator=g)]
    shift = torch.randint(0, 3, (n, 2), generator=g)
    x = torch.cat([half(images[pick[:, k]], shift[:, k]) for k in (0, 1)], dim=3)
    return x, labels[pick], shift


def prompts_for(pairs):
    return [f"{NAMES[a]} and {NAMES[b]}" for a, b in pairs.tolist()]


def tokenize(prompts, length=3):
    """Prompts -> word ids and a mask of real words; the empty prompt is the word <empty>."""
    ids = torch.zeros(len(prompts), length, dtype=torch.long)
    mask = torch.zeros(len(prompts), length, dtype=torch.bool)
    for i, prompt in enumerate(prompts):
        words = prompt.split() or ["<empty>"]
        ids[i, :len(words)] = torch.tensor([WORDS.index(w) for w in words])
        mask[i, :len(words)] = True
    return ids, mask


# ---------------------------------------------------------------- the network
class CrossAttention(nn.Module):
    """Every position reads the words: softmax(Q K^T / sqrt(d)) V.

    `last` holds the weights of the latest call, (batch, positions, words). If `replace` is set,
    those weights are used instead of the computed ones."""

    def __init__(self, width, d=32):
        super().__init__()
        self.d, self.last, self.replace = d, None, None
        self.q, self.k, self.v = (nn.Linear(n, d, bias=False) for n in (width, 32, 32))
        self.out = nn.Linear(d, width)

    def forward(self, h, words, mask):
        b, w, hh, ww = h.shape
        q = self.q(h.flatten(2).transpose(1, 2))
        scores = q @ self.k(words).transpose(1, 2) / math.sqrt(self.d)
        weights = scores.masked_fill(~mask[:, None, :], float("-inf")).softmax(dim=-1)
        self.last = weights
        if self.replace is not None:
            weights = self.replace
        return h + self.out(weights @ self.v(words)).transpose(1, 2).reshape(b, w, hh, ww)


class Block(nn.Module):
    """norm, conv, add the step's features, norm, conv, plus the input; then cross-attention."""

    def __init__(self, width, words=False):
        super().__init__()
        self.n1, self.n2 = nn.GroupNorm(8, width), nn.GroupNorm(8, width)
        self.c1, self.c2 = nn.Conv2d(width, width, 3, padding=1), nn.Conv2d(width, width, 3, padding=1)
        self.time = nn.Linear(32, width)
        self.attn = CrossAttention(width) if words else None

    def forward(self, h, temb, words, mask):
        a = self.c1(nn.functional.silu(self.n1(h))) + self.time(temb)[:, :, None, None]
        h = h + self.c2(nn.functional.silu(self.n2(a)))
        return h if self.attn is None else self.attn(h, words, mask)


class EditNet(nn.Module):
    """eps(x_t, t, prompt[, extra]): 8 x 20 blocks around 4 x 10 blocks that read the prompt.

    `extra` image channels are appended to x_t. Two fixed channels hold each pixel's row and
    column, so that a position can tell which half it is in."""

    def __init__(self, extra=0, T=1000, a=24, b=48):
        super().__init__()
        self.T, self.extra = T, extra
        self.words, self.places = nn.Embedding(len(WORDS), 32), nn.Embedding(3, 32)
        self.time = nn.Sequential(nn.Linear(16, 32), nn.SiLU(), nn.Linear(32, 32))
        self.inp = nn.Conv2d(3 + extra, a, 3, padding=1)
        self.block1, self.down = Block(a), nn.Conv2d(a, b, 3, stride=2, padding=1)
        self.block2, self.middle = Block(b, True), Block(b, True)
        self.join2, self.up2, self.grow = nn.Conv2d(2 * b, b, 1), Block(b, True), nn.Conv2d(b, a, 3, padding=1)
        self.join1, self.up1 = nn.Conv2d(2 * a, a, 1), Block(a)
        self.norm, self.out = nn.GroupNorm(8, a), nn.Conv2d(a, 1, 3, padding=1)
        rows, cols = torch.meshgrid(torch.linspace(-1, 1, H), torch.linspace(-1, 1, W), indexing="ij")
        self.register_buffer("grid", torch.stack([rows, cols])[None], persistent=False)

    def attentions(self):
        return [self.block2.attn, self.middle.attn, self.up2.attn]

    def embed(self, ids):
        return self.words(ids) + self.places(torch.arange(ids.shape[1]))[None]

    def forward(self, x, t, ids, mask, extra=None, words=None):
        """words: word vectors to use instead of looking up `ids` (used by null-text inversion)."""
        parts = [x, self.grid.expand(len(x), -1, -1, -1)] + ([extra] if self.extra else [])
        temb = self.time(time_features(t, self.T, 8))
        words = self.embed(ids) if words is None else words
        s1 = self.block1(self.inp(torch.cat(parts, 1)), temb, words, mask)
        s2 = self.block2(self.down(s1), temb, words, mask)
        h = self.middle(s2, temb, words, mask)
        h = self.up2(self.join2(torch.cat([h, s2], 1)), temb, words, mask)
        h = self.grow(nn.functional.interpolate(h, scale_factor=2, mode="nearest"))
        h = self.up1(self.join1(torch.cat([h, s1], 1)), temb, words, mask)
        return self.out(nn.functional.silu(self.norm(h)))


def widen(saved, extra):
    """The base weights in a network with `extra` more input channels, whose weights start at zero."""
    net, weights = EditNet(extra), dict(saved)
    first = saved["inp.weight"]
    weights["inp.weight"] = torch.cat([first, torch.zeros(first.shape[0], extra, 3, 3)], 1)
    net.load_state_dict(weights)
    return net


def fit(net, sched, batch_fn, steps, lr=1e-3, seed=0, ema=0.999, report=()):
    """Adam on the DDPM simple loss. batch_fn(g) returns x0, prompts and extra channels (or None).
    The network ends with a moving average of its weights, started at zero and divided by 1 - ema^k."""
    g = torch.Generator().manual_seed(seed)
    params = list(net.parameters())
    opt, shadow, running, last = torch.optim.Adam(params, lr=lr), [torch.zeros_like(p) for p in params], 0.0, 0
    for k in range(1, steps + 1):
        x0, prompts, extra = batch_fn(g)
        t = torch.randint(1, sched.T + 1, (len(x0),), generator=g)
        noise = torch.randn(x0.shape, generator=g)
        loss = ((noise - net(sched.q_sample(x0, t, noise), t, *tokenize(prompts), extra)) ** 2).mean()
        opt.zero_grad()
        loss.backward()
        opt.step()
        running += loss.item()
        with torch.no_grad():
            for p, s in zip(params, shadow):
                s.mul_(ema).add_(p, alpha=1 - ema)
        if k in report:
            print(f"update {k}: mean loss since update {last} {running / (k - last):.4f}", flush=True)
            running, last = 0.0, k
    with torch.no_grad():
        for p, s in zip(params, shadow):
            p.copy_(s / (1 - ema ** steps))
    return net.eval()


# ---------------------------------------------------------------- sampling
def grid_steps(S, T=1000):
    """The S + 1 visited steps T, T - T/S, ..., 0."""
    return [round(T * (S - i) / S) for i in range(S)] + [0]


def predict(net, x, t, ids, mask, s=1.0, null=None, extra=None):
    """The guided noise prediction eps(null) + s (eps(prompt) - eps(null)).
    null: word vectors for the empty prompt, if they are not the learned ones."""
    tt = torch.full((len(x),), t)
    e = net(x, tt, ids, mask, extra)
    if s == 1:
        return e
    ids0, mask0 = tokenize([""] * len(x))
    e0 = net(x, tt, ids0, mask0, extra, words=null)
    return e0 + s * (e - e0)


def move(sched, x, eps, t, to):
    """The deterministic DDIM step from step t to step `to`, downwards or upwards."""
    a, b = float(sched.alpha_bar[t]), float(sched.alpha_bar[to])
    x0 = (x - math.sqrt(1 - a) * eps) / math.sqrt(a)
    return math.sqrt(b) * x0 + math.sqrt(1 - b) * eps


@torch.no_grad()
def ddim(net, sched, x, prompts, steps, s=1.0, extra=None):
    """Deterministic sampling from steps[0] down to steps[-1]."""
    ids, mask = tokenize(prompts)
    for t, to in zip(steps[:-1], steps[1:]):
        x = move(sched, x, predict(net, x, t, ids, mask, s, extra=extra), t, to)
    return x


# ---------------------------------------------------------------- scores
class Reader:
    """Which digit is in a half? A small neural network trained on halves of training digits at
    every shift. Its 64 hidden activations are the features of the Frechet distance."""

    def __init__(self, images, labels, train):
        from sklearn.neural_network import MLPClassifier

        x = torch.cat([half(images[train], torch.full((len(train),), s)) for s in range(3)])
        y = labels[train].repeat(3)
        self.net = MLPClassifier(hidden_layer_sizes=(64,), max_iter=600, random_state=0).fit(self.flat(x), y.numpy())

    @staticmethod
    def flat(x):
        return x.clamp(-1, 1).flatten(1).double().numpy()

    def halves(self, scenes):
        """(n, 2) digits read in the left and right halves."""
        return torch.stack([torch.tensor(self.net.predict(self.flat(scenes[..., k * HALF:(k + 1) * HALF]))) for k in (0, 1)], 1)

    def features(self, x):
        return np.maximum(0, self.flat(x) @ self.net.coefs_[0] + self.net.intercepts_[0])

    def frechet(self, a, b):
        """Frechet distance between Gaussians fitted to the features of two sets of halves."""
        from scipy.linalg import sqrtm

        fa, fb = self.features(a), self.features(b)
        eye = 1e-6 * np.eye(fa.shape[1])
        ca, cb = np.cov(fa, rowvar=False) + eye, np.cov(fb, rowvar=False) + eye
        return float(((fa.mean(0) - fb.mean(0)) ** 2).sum() + np.trace(ca + cb - 2 * sqrtm(ca @ cb).real))


def pick_half(x, side):
    """The half each row's `side` (0 left, 1 right) points to: (n, 1, 8, 10)."""
    return torch.stack([row[..., k * HALF:(k + 1) * HALF] for row, k in zip(x, side.tolist())])


def rms(a, b):
    """Root mean square pixel difference per image, with pixels clipped and scaled to [0, 1]."""
    a, b = (a.clamp(-1, 1) + 1) / 2, (b.clamp(-1, 1) + 1) / 2
    return ((a - b) ** 2).flatten(1).mean(1).sqrt()


class Tasks:
    """n editing tasks on held-out scenes: change the digit in one half into another digit."""

    def __init__(self, images, labels, held, n=200, seed=5):
        g = torch.Generator().manual_seed(seed)
        self.x, self.pair, self.shift = make_scenes(images, labels, held, n, g)
        self.side = torch.randint(0, 2, (n,), generator=g)
        rows = torch.arange(n)
        self.new = (self.pair[rows, self.side] + torch.randint(1, 10, (n,), generator=g)) % 10
        self.target = self.pair.clone()
        self.target[rows, self.side] = self.new
        self.before, self.after = prompts_for(self.pair), prompts_for(self.target)
        self.instructions = [f"make {'right' if k else 'left'} {NAMES[d]}" for k, d in zip(self.side.tolist(), self.new.tolist())]

    def score(self, reader, y, source=None):
        """edited: share of edited halves read as the new digit. kept: mean RMS change of the other
        half. moved: share of the other halves whose digit is no longer read as it was."""
        rows, other, source = torch.arange(len(y)), 1 - self.side, self.x if source is None else source
        read = reader.halves(y)
        return {"edited": float((read[rows, self.side] == self.new).float().mean()),
                "kept": float(rms(pick_half(y, other), pick_half(source, other)).mean()),
                "moved": float((read[rows, other] != self.pair[rows, other]).float().mean())}


def show(x, digits=2):
    """Scenes as lists of 160 values in [0, 1], for the drawings."""
    return np.round(((x.clamp(-1, 1) + 1) / 2).flatten(1).double().numpy(), digits).tolist()


def setup():
    """Data, schedule and tasks, the same in every programme."""
    images, labels, train, held = digit_splits()
    return images, labels, train, held, Schedule(linear_betas(1000)), Tasks(images, labels, held)


def load(path, extra=0):
    net = EditNet(extra)
    net.load_state_dict(torch.load(path))
    return net.eval().requires_grad_(False)
