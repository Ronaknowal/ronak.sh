"""Where does score distillation stop? A one-number scene against a critic with two kinds of photo.

Unprompted photos: 70% dim lamps (mean -1) and 30% bright ones (mean 1.5), both of width 0.3.
Photos captioned "bright lamp": 30% dim, because captions are careless, and 70% bright.
Averages over the noise use Gauss-Hermite nodes, so nothing here is random."""
import numpy as np

MEANS, WIDTH = np.array([-1.0, 1.5]), 0.3
ANY, BRIGHT = np.array([0.7, 0.3]), np.array([0.3, 0.7])
alpha_bar = np.concatenate([[1.0], np.cumprod(1 - np.linspace(1e-4, 0.02, 1000))])   # the DDPM schedule
nodes, node_weights = np.polynomial.hermite_e.hermegauss(40)
node_weights = node_weights / node_weights.sum()


def guess(z, ab, shares):
    v = ab * WIDTH**2 + 1 - ab
    logit = np.log(shares) - (z[..., None] - np.sqrt(ab) * MEANS) ** 2 / (2 * v)
    p = np.exp(logit - logit.max(-1, keepdims=True))
    p /= p.sum(-1, keepdims=True)
    return np.sqrt(1 - ab) * (z - np.sqrt(ab) * (p @ MEANS)) / v


def update(x, scale, lo=20, hi=980, weight=lambda ab: 1 - ab, jacobian=False):
    """The average of w(t) (guess - noise), or with the critic's derivative included."""
    total = np.zeros_like(x)
    steps = range(lo, hi + 1, 10)
    for t in steps:
        ab = alpha_bar[t]
        z = np.sqrt(ab) * x[:, None] + np.sqrt(1 - ab) * nodes
        critic = lambda z: guess(z, ab, ANY) + scale * (guess(z, ab, BRIGHT) - guess(z, ab, ANY))
        residual = critic(z) - nodes
        if jacobian:
            residual = 2 * np.sqrt(ab) * residual * (critic(z + 1e-5) - critic(z - 1e-5)) / 2e-5
        total += weight(ab) * (residual @ node_weights)
    return total / len(steps)


def stops(**kw):
    """Points where the update changes from pushing up to pushing down."""
    x = np.linspace(-3, 8, 1101)
    g = update(x, **kw)
    i = np.where((g[:-1] < 0) & (g[1:] >= 0))[0]
    found = x[i] - g[i] * (x[i + 1] - x[i]) / (g[i + 1] - g[i])
    return ", ".join(f"{v:.2f}" for v in found) or "none"


if __name__ == "__main__":
    print("average of all photos -0.25, average of the 'bright' photos 0.75\n")
    print("no prompt (scale 0)            stops at")
    for lo, hi in ((20, 980), (500, 980), (20, 500), (20, 200), (20, 100)):
        print(f"  noise steps {lo:3d} to {hi:3d}       {stops(scale=0, lo=lo, hi=hi)}")
    print("  all steps, equal weights     " + stops(scale=0, weight=lambda ab: 1.0))
    print("  all steps, full gradient     " + stops(scale=0, jacobian=True))
    print("\nprompt 'bright', all steps     stops at")
    for scale in (1, 1.5, 2, 3, 5, 7.5):
        print(f"  guidance scale {scale:<4}          {stops(scale=scale)}")
