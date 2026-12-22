"""Reference run for the deeper practice task: predict the bottom half of a digit from its top half.

Kept out of the lesson's public folder because it computes the practice answer.
Run from public/learn-code/hierarchical-vae/ (it imports hvae_common):
    python -B <path>/practice_half_digit.py

x = top 32 pixels (the condition), y = bottom 32 pixels (the output), Sohn et al.'s naming.
(a) a deterministic network: y ~ N(f(x), s^2 I), one learned s;
(b) a conditional VAE: prior p(z | x), encoder q(z | x, y), decoder p(y | x, z) = N(g(x, z), s^2 I), code of 2.
Both trained like the lesson's models (Adam, batches of 100, 30,000 steps, best validation score kept).
Score: average log p(y | x) on the test images; for the CVAE by importance sampling with 1,000 draws.
"""
import math
import sys
from pathlib import Path

sys.path.insert(0, str(Path.cwd()))
import numpy as np
import torch
from torch import nn
from torch.distributions import Normal, kl_divergence

from hvae_common import load_digit_splits, logmeanexp

torch.set_num_threads(1)
pixels, labels, tr, va, te = load_digit_splits()
P = torch.tensor(pixels, dtype=torch.float32)
X, Y = P[:, :32], P[:, 32:]


def mlp(i, o):
    return nn.Sequential(nn.Linear(i, 32), nn.Tanh(), nn.Linear(32, o))


class Det(nn.Module):
    def __init__(self):
        super().__init__(); self.f = mlp(32, 32); self.log_s = nn.Parameter(torch.tensor(math.log(0.1)))

    def score(self, x, y):
        return Normal(torch.sigmoid(self.f(x)), torch.exp(self.log_s)).log_prob(y).sum(1)


class CVAE(nn.Module):
    def __init__(self):
        super().__init__()
        self.prior, self.enc, self.dec = mlp(32, 4), mlp(64, 4), mlp(34, 32)
        self.log_s = nn.Parameter(torch.tensor(math.log(0.1)))

    def dists(self, x, y):
        pm, plv = self.prior(x).chunk(2, 1); qm, qlv = self.enc(torch.cat([x, y], 1)).chunk(2, 1)
        return Normal(pm, torch.exp(0.5 * plv)), Normal(qm, torch.exp(0.5 * qlv))

    def lik(self, x, z, y):
        return Normal(torch.sigmoid(self.dec(torch.cat([x, z], 1))), torch.exp(self.log_s)).log_prob(y).sum(1)

    def score(self, x, y):                                            # the conditional bound, one draw
        p, q = self.dists(x, y)
        return self.lik(x, q.rsample(), y) - kl_divergence(q, p).sum(1)

    def log_py(self, x, y, k=1000):
        p, q = self.dists(x, y)
        rows = []
        for _ in range(k):
            z = q.sample()
            rows.append(self.lik(x, z, y) + p.log_prob(z).sum(1) - q.log_prob(z).sum(1))
        return logmeanexp(torch.stack(rows, 1).numpy(), axis=1)


def train(model, seed=0, steps=30000):
    torch.manual_seed(seed); opt = torch.optim.Adam(model.parameters(), lr=1e-3)
    best, state = -math.inf, None
    for step in range(1, steps + 1):
        rows = torch.tensor(tr)[torch.randint(0, len(tr), (100,))]
        loss = -model.score(X[rows], Y[rows]).mean()
        opt.zero_grad(); loss.backward(); opt.step()
        if step % 500 == 0:
            with torch.no_grad():
                torch.manual_seed(1000 + step); s = model.score(X[va], Y[va]).mean().item()
            torch.manual_seed(seed * 100000 + step)
            if s > best:
                best, state = s, {k: v.clone() for k, v in model.state_dict().items()}
    model.load_state_dict(state)
    return model


torch.manual_seed(0)
det = train(Det())
cvae = train(CVAE())
with torch.no_grad():
    d = det.score(X[te], Y[te]).mean().item()
    torch.manual_seed(7)
    c = float(cvae.log_py(X[te], Y[te]).mean())
    b = cvae.score(X[te], Y[te]).mean().item()
print(f"test images: {len(te)}; nats per image for the 32 bottom pixels")
print(f"deterministic network, log p(y | x):           {d:7.2f}   (s = {math.exp(det.log_s.item()):.3f})")
print(f"conditional VAE, bound (one draw):            {b:7.2f}")
print(f"conditional VAE, log p(y | x), K = 1000:       {c:7.2f}   (s = {math.exp(cvae.log_s.item()):.3f})")
print(f"difference, CVAE minus deterministic:          {c - d:7.2f}")
