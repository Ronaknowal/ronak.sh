"""RealNVP on the 8 x 8 digits against five other scores, in bits per pixel.

The histograms, the linear layer and RealNVP give exact densities of the noisy pixels. The VAEs give only bounds.
Every model scores the same dequantised test images: eight noise draws, shared by all models.
    python train_digits.py WEIGHTS_FOLDER
"""
import math
import sys

import numpy as np
import torch
from torch import nn

from flow_common import PixelLayer, RealNVP, add_noise, bits_per_pixel, digit_masks, load_digit_splits

torch.set_num_threads(1)
LOG2PI = math.log(2 * math.pi)
folder = sys.argv[1]
(train, _), (valid, _), (test, _) = load_digit_splits()
pixel = PixelLayer(train)
draws = lambda values, seed, n: [add_noise(values, np.random.default_rng(seed + i)) for i in range(n)]
VALID, TEST = draws(valid, 100, 4), draws(test, 200, 8)


def score(log_prob, sets):
    """Bits per pixel of every image, averaged over the noise draws."""
    with torch.no_grad():
        return np.mean([bits_per_pixel(log_prob(y)).numpy() for y in sets], axis=0)


def through_pixels(log_prob):
    """A density on the warped pixels h, turned into a density on y: add the pixel layer's log|det|."""
    def on_y(y):
        h, logdet = pixel.forward(y)
        return logdet + log_prob(h)
    return on_y


def train_model(make, log_prob, warp, seed, lr, decay, steps, batch, patience):
    """Adam on random training batches with fresh noise; the step with the best validation score is kept."""
    torch.manual_seed(seed)
    model, rng = make(seed), np.random.default_rng(seed)
    opt = torch.optim.AdamW(model.parameters(), lr=lr, weight_decay=decay)
    best = (math.inf, 0, None)
    for step in range(1, steps + 1):
        y = add_noise(train[rng.integers(0, len(train), batch)], rng)
        loss = -log_prob(model, (pixel.forward(y)[0] if warp else y).float()).mean()
        opt.zero_grad()
        loss.backward()
        torch.nn.utils.clip_grad_norm_(model.parameters(), 20.0)
        opt.step()
        if step % 250 == 0:
            model.eval()
            f = lambda h: log_prob(model, h.float()).double()
            torch.manual_seed(1)                                    # the VAE's bound is itself a random estimate
            now = score(through_pixels(f) if warp else f, VALID).mean()
            model.train()
            torch.manual_seed(seed * 100_003 + step)
            if now < best[0]:
                best = (now, step, {k: v.clone() for k, v in model.state_dict().items()})
            if step - best[1] >= patience:
                break
    model.load_state_dict(best[2])
    return model.eval(), best[0], best[1]


class VAE(nn.Module):
    """The VAE lesson's shape: 64 -> 32 -> code, code -> 32 -> 64, one learned pixel spread."""

    def __init__(self, code, hidden, bounded):
        super().__init__()
        self.enc = nn.Sequential(nn.Linear(64, hidden), nn.Tanh(), nn.Linear(hidden, 2 * code))
        self.dec = nn.Sequential(nn.Linear(code, hidden), nn.Tanh(), nn.Linear(hidden, 64), nn.Sigmoid() if bounded else nn.Identity())
        self.log_s = nn.Parameter(torch.tensor(math.log(0.3) if bounded else 0.0))

    def log_weight(self, x):
        """log p(x, code) - log q(code | x) at one drawn code; its average is the ELBO."""
        mean, log_var = self.enc(x).chunk(2, dim=1)
        e = torch.randn_like(mean)
        c = mean + torch.exp(0.5 * log_var) * e
        fit = -0.5 * (((x - self.dec(c)) / self.log_s.exp()) ** 2).sum(1) - 64 * (self.log_s + 0.5 * LOG2PI)
        return fit - 0.5 * (c ** 2).sum(1) + 0.5 * (e ** 2 + log_var).sum(1)

    def many(self, x, n):
        """The importance-weighted bound with n codes per image."""
        return torch.logsumexp(torch.stack([self.log_weight(x) for _ in range(n)]), dim=0) - math.log(n)


results, rows = {}, []


def record(name, per_image, note):
    results[name] = per_image
    rows.append((name, per_image.mean(), note))
    print(f"{name:44s} {per_image.mean():.3f}   {note}", flush=True)


if __name__ == "__main__":
    print(f"bits per pixel on {len(test)} test digits (uniform noise would cost {math.log2(17):.3f})")
    normal = lambda h: -0.5 * (h ** 2).sum(1) - 32 * LOG2PI
    record("each pixel alone (pixel layer only)", score(through_pixels(normal), TEST), "")

    H = torch.cat([pixel.forward(add_noise(train, np.random.default_rng(300 + i)))[0] for i in range(20)])
    chol = torch.linalg.cholesky(torch.cov(H.T))                    # one linear layer: L^-1 (h - mean)
    mean = H.mean(0)
    def linear(h):
        z = torch.linalg.solve_triangular(chol, (h - mean).T, upper=False).T
        return normal(z) - torch.log(torch.diagonal(chol)).sum()
    record("pixel layer + one linear layer", score(through_pixels(linear), TEST), "")

    seeds = (0, 1, 2)
    for name, code, hidden, warp in (("VAE lesson's network, 2-number code", 2, 32, False), ("wider VAE on warped pixels, 16-number code", 16, 128, True)):
        elbo, many = [], []
        for seed in seeds:
            m, v, step = train_model(lambda s: VAE(code, hidden, not warp), lambda m, x: m.log_weight(x), warp, seed, 1e-3, 0.0, 30_000, 100, 6000)
            torch.save(m.state_dict(), f"{folder}/vae{code}_{seed}.pt")
            torch.manual_seed(7)
            wrap = through_pixels if warp else (lambda f: f)
            elbo.append(score(wrap(lambda x: torch.stack([m.log_weight(x.float()) for _ in range(50)]).mean(0).double()), TEST))
            many.append(score(wrap(lambda x: m.many(x.float(), 1000).double()), TEST[:4]))
            print(f"   seed {seed}: kept step {step}, validation {v:.3f}, test {elbo[-1].mean():.3f}, 1,000 codes {many[-1].mean():.3f}", flush=True)
        record(name + ", ELBO", np.mean(elbo, 0), "upper bound on its cost")
        record(name + ", 1,000 codes", np.mean(many, 0), "tighter upper bound")

    flows = []
    for seed in seeds:
        m, v, step = train_model(lambda s: RealNVP(digit_masks(8, s), 128, 0.2), lambda m, h: m.log_prob(h), True, seed, 1e-3, 0.01, 16_000, 128, 3000)
        torch.save(m.state_dict(), f"{folder}/flow_{seed}.pt")
        flows.append(score(through_pixels(lambda h: m.log_prob(h.float()).double()), TEST))
        fit = score(through_pixels(lambda h: m.log_prob(h.float()).double()), draws(train, 400, 2)).mean()
        print(f"   seed {seed}: kept step {step}, validation {v:.3f}, test {flows[-1].mean():.3f}, training images {fit:.3f}", flush=True)
    record("RealNVP, 8 coupling layers", np.mean(flows, 0), "exact density")

    print("\nRealNVP against each, same images: difference in bits per pixel, +/- standard error over images")
    mine = results["RealNVP, 8 coupling layers"]
    for name, other in results.items():
        if other is not mine:
            d = other - mine
            print(f"  {name:44s} {d.mean():+.3f} +/- {d.std(ddof=1) / math.sqrt(len(d)):.3f}, flow cheaper on {(d > 0).sum()} of {len(d)}")
