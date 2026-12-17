"""Shared pieces for the GAN fundamentals programmes.

The data are museum visit durations in hours. They were drawn from a known
two-group process (quick visits and full tours), so every learned model can be
compared with the distribution that really made the data.

Contents
- the visit process: its density on a grid and a sampler
- a tiny network with one hidden layer of tanh units, with its backward pass
- the discriminator and generator losses written on logits
- Adam, the optimizer both networks use
- the measures used to evaluate a generator: fidelity, coverage,
  a Parzen-window held-out score and a Frechet distance
"""
import json
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent

# The process that made the data: 60% quick visits, 40% full tours (hours).
WEIGHTS = np.array([0.6, 0.4])
MEANS = np.array([0.75, 2.0])
SDS = np.array([0.15, 0.3])
LOG_SQRT_2PI = 0.5 * np.log(2 * np.pi)

# A grid on which densities and divergences are computed by the midpoint rule.
GRID = np.linspace(-1.0, 4.0, 5001)
DX = GRID[1] - GRID[0]


def normal_pdf(x, mean, sd):
    return np.exp(-0.5 * ((x - mean) / sd) ** 2 - LOG_SQRT_2PI) / sd


def visit_pdf(x):
    """Density of the visit process, in probability per hour."""
    x = np.asarray(x, dtype=float)
    return sum(w * normal_pdf(x, m, s) for w, m, s in zip(WEIGHTS, MEANS, SDS))


def sample_visits(rng, n):
    group = rng.random(n) < WEIGHTS[1]          # True means a full tour
    return np.where(group, MEANS[1] + SDS[1] * rng.standard_normal(n),
                    MEANS[0] + SDS[0] * rng.standard_normal(n))


def load_visits():
    return json.loads((HERE / "visits.json").read_text())


# ----- logistic helpers, written to stay finite for large logits -----

def sigmoid(a):
    return 0.5 * (1.0 + np.tanh(0.5 * a))


def softplus(a):
    """log(1 + e^a) without overflow."""
    return np.logaddexp(0.0, a)


# ----- a network with one hidden layer of tanh units -----

class TinyNet:
    """x (n, 1) -> tanh(x W1 + b1) (n, H) -> h W2 + b2 (n, 1)."""

    def __init__(self, rng, hidden=16, in_scale=1.0, out_scale=1.0):
        self.W1 = rng.normal(0.0, in_scale, (1, hidden))
        self.b1 = rng.normal(0.0, in_scale, hidden)
        self.W2 = rng.normal(0.0, out_scale / np.sqrt(hidden), (hidden, 1))
        self.b2 = np.zeros(1)

    def params(self):
        return [self.W1, self.b1, self.W2, self.b2]

    def forward(self, x):
        self.x = x
        self.h = np.tanh(x @ self.W1 + self.b1)
        return self.h @ self.W2 + self.b2

    def backward(self, dout):
        """Given dLoss/doutput, return parameter gradients and dLoss/dinput."""
        dW2 = self.h.T @ dout
        db2 = dout.sum(axis=0)
        da = (dout @ self.W2.T) * (1.0 - self.h ** 2)
        dW1 = self.x.T @ da
        db1 = da.sum(axis=0)
        dx = da @ self.W1.T
        return [dW1, db1, dW2, db2], dx


class Adam:
    """Adam with bias correction; updates the arrays it was given in place."""

    def __init__(self, params, lr, beta1=0.5, beta2=0.999, eps=1e-8):
        self.params, self.lr, self.b1, self.b2, self.eps = params, lr, beta1, beta2, eps
        self.m = [np.zeros_like(p) for p in params]
        self.v = [np.zeros_like(p) for p in params]
        self.t = 0

    def step(self, grads):
        self.t += 1
        for p, g, m, v in zip(self.params, grads, self.m, self.v):
            m *= self.b1
            m += (1 - self.b1) * g
            v *= self.b2
            v += (1 - self.b2) * g * g
            mhat = m / (1 - self.b1 ** self.t)
            vhat = v / (1 - self.b2 ** self.t)
            p -= self.lr * mhat / (np.sqrt(vhat) + self.eps)


# ----- evaluation measures -----

def kth_radius(points, k=3):
    d = np.abs(points[:, None] - points[None, :])
    return np.sort(d, axis=1)[:, k]           # column 0 is the point itself


def fidelity_coverage(real, fake, k=3):
    """Improved precision (fidelity) and recall (coverage) of Kynkaanniemi et al."""
    r_real, r_fake = kth_radius(real, k), kth_radius(fake, k)
    fid = np.mean([(np.abs(f - real) <= r_real).any() for f in fake])
    cov = np.mean([(np.abs(r - fake) <= r_fake).any() for r in real])
    return fid, cov


def parzen_score(samples, held_out, width):
    """Average log density of held-out points under a normal bump on every sample."""
    z = (held_out[:, None] - samples[None, :]) / width
    logk = -0.5 * z ** 2 - LOG_SQRT_2PI - np.log(width)
    m = logk.max(axis=1, keepdims=True)
    return float(np.mean(m[:, 0] + np.log(np.mean(np.exp(logk - m), axis=1))))


def frechet_1d(a, b):
    """Frechet distance between normals fitted to two samples (FID with x as the feature)."""
    return float((a.mean() - b.mean()) ** 2 + (a.std() - b.std()) ** 2)
