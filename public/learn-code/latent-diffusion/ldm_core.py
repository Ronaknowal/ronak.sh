"""Latent diffusion on the 8 x 8 digits: the pieces every programme of the lesson uses.

* the digits split of the VAE lesson (seed 0: 1,257 training, 269 validation, 271 test images);
* stage one, a small convolutional autoencoder with a slight KL penalty, which turns an 8 x 8
  image into a grid of h x w positions with c numbers each (f = 8 / h is the downsampling factor);
* stage two, a small convolutional noise predictor that works on a grid of any size, with
  optional cross-attention to a list of prompt tokens;
* deterministic DDIM sampling, a count of multiply-adds, and the measures used to compare runs.

Images are scaled to [-1, 1] for the networks. Steps are numbered t = 1, ..., T as in
ddpm_core.py, which this file imports unchanged from the DDPM lesson.
"""
import math

import numpy as np
import torch
from torch import nn

from ddpm_core import Schedule, linear_betas, time_features  # noqa: F401  (re-exported)


# ---------------------------------------------------------------- the digits
def load_digit_splits(seed=0):
    """Pixels in [0, 1], labels and the train / validation / test indices of the VAE lesson."""
    from sklearn.datasets import load_digits

    digits = load_digits()
    pixels = digits.data.astype(np.float64) / 16.0
    labels = digits.target.astype(int)
    order = np.random.default_rng(seed).permutation(len(pixels))
    n_train, n_val = int(0.70 * len(pixels)), int(0.15 * len(pixels))
    train = np.sort(order[:n_train])
    val = np.sort(order[n_train:n_train + n_val])
    test = np.sort(order[n_train + n_val:])
    return pixels, labels, train, val, test


def as_images(pixels01):
    """(n, 64) values in [0, 1] -> (n, 1, 8, 8) tensor in [-1, 1]."""
    return torch.tensor(pixels01 * 2 - 1, dtype=torch.float32).view(-1, 1, 8, 8)


def as_pixels(images):
    """(n, 1, 8, 8) tensor in [-1, 1] -> (n, 64) array in [0, 1], clipped."""
    return ((images.detach().reshape(len(images), 64).numpy() + 1) / 2).clip(0, 1)


# ---------------------------------------------------------------- stage one: the autoencoder
class Autoencoder(nn.Module):
    """E: image -> mean and log-variance of a c x (8/f) x (8/f) latent; D: latent -> image.

    Each halving of the grid is one stride-2 convolution in E and one upsampling in D."""

    def __init__(self, f, c, width=32):
        super().__init__()
        self.f, self.c, m = f, c, int(round(math.log2(f)))
        enc = [nn.Conv2d(1, width, 3, padding=1), nn.SiLU()]
        for _ in range(m):
            enc += [nn.Conv2d(width, width, 3, stride=2, padding=1), nn.SiLU()]
        enc += [nn.Conv2d(width, width, 1), nn.SiLU(), nn.Conv2d(width, 2 * c, 1)]
        dec = [nn.Conv2d(c, width, 1), nn.SiLU(), nn.Conv2d(width, width, 1), nn.SiLU()]
        for _ in range(m):
            dec += [nn.Upsample(scale_factor=2, mode="nearest"), nn.Conv2d(width, width, 3, padding=1), nn.SiLU()]
        dec += [nn.Conv2d(width, 1, 3, padding=1)]
        self.encoder, self.decoder = nn.Sequential(*enc), nn.Sequential(*dec)

    def encode(self, x):
        mean, log_var = self.encoder(x).chunk(2, dim=1)
        return mean, log_var.clamp(-30, 20)

    def forward(self, x, generator=None):
        mean, log_var = self.encode(x)
        z = mean + torch.exp(0.5 * log_var) * torch.randn(mean.shape, generator=generator)
        return self.decoder(z), mean, log_var


def autoencoder_loss(model, x, kl_weight, generator=None):
    """Squared reconstruction error summed over the 64 pixels, plus a slight KL penalty
    towards N(0, I) summed over the latent numbers; both averaged over the batch."""
    recon, mean, log_var = model(x, generator)
    rec = ((recon - x) ** 2).sum(dim=(1, 2, 3)).mean()
    kl = (0.5 * (mean ** 2 + log_var.exp() - 1 - log_var)).sum(dim=(1, 2, 3)).mean()
    return rec + kl_weight * kl, rec, kl


def train_autoencoder(model, images, steps, kl_weight, batch=128, lr=2e-3, seed=0):
    g = torch.Generator().manual_seed(seed)
    opt = torch.optim.Adam(model.parameters(), lr=lr)
    for k in range(1, steps + 1):
        for group in opt.param_groups:
            group["lr"] = lr * 0.5 * (1 + math.cos(math.pi * k / steps))
        idx = torch.randint(0, len(images), (batch,), generator=g)
        loss, _, _ = autoencoder_loss(model, images[idx], kl_weight, g)
        opt.zero_grad()
        loss.backward()
        opt.step()
    return model.eval()


# ---------------------------------------------------------------- stage two: the noise predictor
class CrossAttention(nn.Module):
    """Every grid position asks the prompt tokens for information:
    softmax(Q K^T / sqrt(d)) V with Q from the position's features, K and V from the tokens."""

    def __init__(self, width, context_dim, d=32):
        super().__init__()
        self.d = d
        self.q, self.k, self.v = nn.Linear(width, d, bias=False), nn.Linear(context_dim, d, bias=False), nn.Linear(context_dim, d, bias=False)
        self.out = nn.Linear(d, width)
        self.last = None   # attention weights of the last call, (batch, positions, tokens)

    def forward(self, h, context, mask):
        b, w, hh, ww = h.shape
        rows = h.flatten(2).transpose(1, 2)                                   # (b, positions, width)
        q, k, v = self.q(rows), self.k(context), self.v(context)
        scores = q @ k.transpose(1, 2) / math.sqrt(self.d)                    # (b, positions, tokens)
        scores = scores.masked_fill(~mask[:, None, :], float("-inf"))
        weights = scores.softmax(dim=-1)
        self.last = weights.detach()
        return h + self.out(weights @ v).transpose(1, 2).reshape(b, w, hh, ww)


class Block(nn.Module):
    """norm -> conv -> add the step's features -> SiLU -> norm -> conv, plus the input;
    then, if there is a prompt, cross-attention."""

    def __init__(self, width, context_dim=None):
        super().__init__()
        self.n1, self.n2 = nn.GroupNorm(8, width), nn.GroupNorm(8, width)
        self.c1, self.c2 = nn.Conv2d(width, width, 3, padding=1), nn.Conv2d(width, width, 3, padding=1)
        self.t = nn.Linear(width, width)
        self.attn = CrossAttention(width, context_dim) if context_dim else None

    def forward(self, h, temb, context=None, mask=None):
        a = self.c1(nn.functional.silu(self.n1(h))) + self.t(temb)[:, :, None, None]
        h = h + self.c2(nn.functional.silu(self.n2(a)))
        return self.attn(h, context, mask) if self.attn is not None else h


class Denoiser(nn.Module):
    """eps_theta(z_t, t[, prompt]) for a grid with `channels` numbers per position.

    The same widths serve a pixel grid (1 x 8 x 8) and a latent grid (c x h x w); the work per
    call grows with the number of grid positions."""

    def __init__(self, channels, T, width=32, blocks=3, n_freq=8, context_dim=None):
        super().__init__()
        self.T, self.n_freq = T, n_freq
        self.inp = nn.Conv2d(channels, width, 3, padding=1)
        self.time = nn.Sequential(nn.Linear(2 * n_freq, width), nn.SiLU(), nn.Linear(width, width))
        self.blocks = nn.ModuleList([Block(width, context_dim) for _ in range(blocks)])
        self.norm = nn.GroupNorm(8, width)
        self.out = nn.Conv2d(width, channels, 3, padding=1)

    def forward(self, z, t, context=None, mask=None):
        temb = self.time(time_features(t, self.T, self.n_freq))
        h = self.inp(z)
        for block in self.blocks:
            h = block(h, temb, context, mask)
        return self.out(nn.functional.silu(self.norm(h)))


def multiply_adds(channels, side, width=32, blocks=3, n_freq=8, tokens=0, context_dim=0, d=32):
    """Multiply-adds of one Denoiser call on one example (convolutions, linear layers, attention)."""
    pos = side * side
    conv = pos * 9 * (channels * width + 2 * blocks * width * width + width * channels)
    time = 2 * n_freq * width + width * width + blocks * width * width
    attn = 0
    if tokens:
        attn = blocks * (pos * width * d + 2 * tokens * context_dim * d + 2 * pos * tokens * d + pos * d * width)
    return conv + time + attn


def train_denoiser(model, sched, data, steps, batch=128, lr=5e-4, seed=0, ema=0.999, checkpoints=(),
                   on_checkpoint=None, prompts=None):
    """Adam on the simple loss, as in the DDPM lesson, with a constant learning rate and an
    exponential moving average (EMA) of the weights, which is what gets sampled.

    The average starts from zero and is divided by 1 - ema**k after k steps, as Adam corrects its
    moment estimates. Without that correction an average started at the random initial weights
    would still be 61% initial weights after 500 steps (0.999**500), and an early checkpoint
    would measure that start rather than the training. The model's initial weights are set by
    whoever builds it (the programmes call torch.manual_seed first); `seed` drives the batches,
    steps and noise.

    prompts: optional (tokens, mask) tensors, one row per example of `data`.
    Returns the corrected average after the last step; on_checkpoint(k, weights) gets it at each
    step listed in `checkpoints`."""
    g = torch.Generator().manual_seed(seed)
    opt = torch.optim.Adam(model.parameters(), lr=lr)
    shadow = {k: torch.zeros_like(v) for k, v in model.state_dict().items()}

    def averaged(k):
        return {name: (value / (1 - ema ** k) if value.dtype.is_floating_point else value.clone())
                for name, value in shadow.items()}

    for k in range(1, steps + 1):
        idx = torch.randint(0, len(data), (batch,), generator=g)
        z0 = data[idx]
        t = torch.randint(1, sched.T + 1, (batch,), generator=g)
        eps = torch.randn(z0.shape, generator=g)
        z_t = sched.q_sample(z0, t, eps)
        if prompts is None:
            pred = model(z_t, t)
        else:
            pred = model(z_t, t, *prompts(idx, g))
        loss = ((eps - pred) ** 2).mean()
        opt.zero_grad()
        loss.backward()
        opt.step()
        with torch.no_grad():
            for name, value in model.state_dict().items():
                if value.dtype.is_floating_point:
                    shadow[name].mul_(ema).add_(value.detach(), alpha=1 - ema)
                else:
                    shadow[name].copy_(value)
        if k in checkpoints and on_checkpoint is not None:
            on_checkpoint(k, averaged(k))
    return averaged(steps)


@torch.no_grad()
def ddim_sample(model, sched, n, shape, S=100, generator=None, context=None, mask=None, keep=()):
    """Deterministic DDIM (eta = 0) with S evenly spaced steps from T, as in the DDIM lesson.
    keep: steps whose state is also returned."""
    z = torch.randn((n, *shape), generator=generator)
    times = [round(sched.T * (S - i) / S) for i in range(S)] + [0]
    saved = {}
    for t, prev in zip(times[:-1], times[1:]):
        if t in keep:
            saved[t] = z.clone()
        ab, ab_prev = float(sched.alpha_bar[t]), float(sched.alpha_bar[prev])
        eps = model(z, torch.full((n,), t), context, mask)
        z0 = (z - math.sqrt(1 - ab) * eps) / math.sqrt(ab)
        z = math.sqrt(ab_prev) * z0 + math.sqrt(1 - ab_prev) * eps
    return z, saved


# ---------------------------------------------------------------- measures
class Judge:
    """Two fixed readers of 8 x 8 digits, both trained on the training images only:
    a logistic-regression classifier (which digit, how sure) and a small neural classifier
    whose 64 hidden activations are the features of a Frechet distance."""

    def __init__(self, pixels, labels, train):
        from sklearn.linear_model import LogisticRegression
        from sklearn.neural_network import MLPClassifier

        self.classifier = LogisticRegression(max_iter=5000).fit(pixels[train], labels[train])
        self.reader = MLPClassifier(hidden_layer_sizes=(64,), max_iter=2000, random_state=0).fit(pixels[train], labels[train])

    def features(self, pixels01):
        return np.maximum(0, pixels01 @ self.reader.coefs_[0] + self.reader.intercepts_[0])

    def frechet(self, a, b):
        """Frechet distance between Gaussians fitted to the features of two image sets.
        A hidden unit that is zero for every image makes a covariance singular, so 1e-6 is
        added to each diagonal before the matrix square root."""
        from scipy.linalg import sqrtm

        fa, fb = self.features(a), self.features(b)
        ma, mb = fa.mean(0), fb.mean(0)
        eye = 1e-6 * np.eye(fa.shape[1])
        ca, cb = np.cov(fa, rowvar=False) + eye, np.cov(fb, rowvar=False) + eye
        root = sqrtm(ca @ cb).real
        return float(((ma - mb) ** 2).sum() + np.trace(ca + cb - 2 * root))

    def sure(self, pixels01):
        """Share of images the classifier gives one digit a probability above 0.9."""
        return float((self.classifier.predict_proba(pixels01).max(1) > 0.9).mean())

    def digits(self, pixels01):
        return self.classifier.predict(pixels01)


def rounded(values, digits=4):
    if isinstance(values, torch.Tensor):
        values = values.detach()
    return np.round(np.asarray(values, dtype=np.float64), digits).tolist()
