"""A variational autoencoder for points near a ring, written with NumPy alone.

Data x: two numbers.  Code z: one number with prior N(0, 1).
Encoder: x -> 16 tanh units -> (mu, log sigma^2)          q(z | x) = N(mu, sigma^2)
Decoder: z -> 16 tanh units -> r                          p(x | z) = N(r, s_x^2 I), one learned log s_x
         (s_x starts at 0.1; the collapse section shows what a start at 1 does)
Loss of one point (the negative ELBO with one draw):
    -log N(x; r, s_x^2 I) + KL( N(mu, sigma^2) || N(0, 1) ),   z = mu + sigma * eps
"""
import math

import numpy as np

from vae_common import make_ring

LOG_2PI = math.log(2.0 * math.pi)


def init_params(seed=0, hidden=16):
    rng = np.random.default_rng(seed)
    w = lambda n_in, n_out: rng.normal(0.0, 1.0 / math.sqrt(n_in), (n_in, n_out))
    return {"W1": w(2, hidden), "b1": np.zeros(hidden), "W2": w(hidden, 2), "b2": np.zeros(2),
            "W3": w(1, hidden), "b3": np.zeros(hidden), "W4": w(hidden, 2), "b4": np.zeros(2),
            "log_sx": np.array(math.log(0.1))}


def loss_and_grads(p, x, eps, beta=1.0):
    """Mean negative ELBO over the rows of x (eps: one noise draw per row) and its gradients."""
    n = len(x)
    # forward: encoder, reparameterised draw, decoder
    he = np.tanh(x @ p["W1"] + p["b1"])
    out = he @ p["W2"] + p["b2"]
    mu, lv = out[:, 0], out[:, 1]
    sigma = np.exp(0.5 * lv)
    z = mu + sigma * eps
    hd = np.tanh(z[:, None] @ p["W3"] + p["b3"])
    r = hd @ p["W4"] + p["b4"]
    sx2 = np.exp(2.0 * p["log_sx"])
    sq = ((x - r) ** 2).sum(axis=1)
    nll = LOG_2PI + 2.0 * p["log_sx"] + sq / (2.0 * sx2)              # -log N(x; r, s_x^2 I), D = 2
    kl = 0.5 * (mu ** 2 + sigma ** 2 - 1.0 - lv)
    loss = np.mean(nll + beta * kl)

    # backward, every term divided by n because the loss is a mean
    g = {}
    dr = (r - x) / sx2 / n
    g["log_sx"] = np.sum(2.0 - sq / sx2) / n
    g["W4"], g["b4"] = hd.T @ dr, dr.sum(axis=0)
    da = (dr @ p["W4"].T) * (1.0 - hd ** 2)
    g["W3"], g["b3"] = z[None, :] @ da, da.sum(axis=0)
    dz = da @ p["W3"][0]
    dmu = dz + beta * mu / n                                          # z = mu + sigma * eps
    dlv = dz * eps * 0.5 * sigma + beta * 0.5 * (sigma ** 2 - 1.0) / n
    dout = np.stack([dmu, dlv], axis=1)
    g["W2"], g["b2"] = he.T @ dout, dout.sum(axis=0)
    dhe = (dout @ p["W2"].T) * (1.0 - he ** 2)
    g["W1"], g["b1"] = x.T @ dhe, dhe.sum(axis=0)
    return loss, g, {"nll": nll.mean(), "kl": kl.mean()}


def encode(p, x):
    out = np.tanh(x @ p["W1"] + p["b1"]) @ p["W2"] + p["b2"]
    return out[:, 0], np.exp(0.5 * out[:, 1])


def decode(p, z):
    return np.tanh(np.asarray(z)[:, None] @ p["W3"] + p["b3"]) @ p["W4"] + p["b4"]


def log_px_given_z(p, x, z):
    """log N(x; r(z), s_x^2 I) for every row of x against every value of z: shape (len(x), len(z))."""
    r = decode(p, z)
    sq = ((x[:, None, :] - r[None, :, :]) ** 2).sum(axis=2)
    return -LOG_2PI - 2.0 * p["log_sx"] - sq / (2.0 * np.exp(2.0 * p["log_sx"]))


def train(p, x_train, steps=20000, batch=100, lr=0.002, beta=1.0, seed=1):
    rng = np.random.default_rng(seed)
    m = {k: np.zeros_like(v) for k, v in p.items()}
    v = {k: np.zeros_like(val) for k, val in p.items()}
    for t in range(1, steps + 1):
        rows = rng.choice(len(x_train), batch, replace=False)
        loss, g, _ = loss_and_grads(p, x_train[rows], rng.standard_normal(batch), beta)
        for k in p:                                                   # Adam
            m[k] = 0.9 * m[k] + 0.1 * g[k]
            v[k] = 0.999 * v[k] + 0.001 * g[k] ** 2
            p[k] = p[k] - lr * (m[k] / (1 - 0.9 ** t)) / (np.sqrt(v[k] / (1 - 0.999 ** t)) + 1e-8)
    return p


def exact_log_px(p, x):
    """log p(x) = log of the integral of N(z; 0, 1) p(x | z) over z, on a grid: z has one dimension."""
    zg = np.linspace(-7.0, 7.0, 4001)
    lj = log_px_given_z(p, x, zg) - 0.5 * zg ** 2 - 0.5 * LOG_2PI
    top = lj.max(axis=1, keepdims=True)
    return top[:, 0] + np.log(np.exp(lj - top).sum(axis=1) * (zg[1] - zg[0]))


def iwae_bound(p, x, k, rng):
    """log of the average of K importance weights p(x, z) / q(z | x), z drawn from the encoder."""
    mu, sigma = encode(p, x)
    eps = rng.standard_normal((len(x), k))
    z = mu[:, None] + sigma[:, None] * eps
    log_q = -0.5 * LOG_2PI - np.log(sigma)[:, None] - 0.5 * eps ** 2
    log_pz = -0.5 * LOG_2PI - 0.5 * z ** 2
    log_lik = np.stack([log_px_given_z(p, x[i:i + 1], z[i])[0] for i in range(len(x))])
    logw = log_pz + log_lik - log_q
    top = logw.max(axis=1, keepdims=True)
    return top[:, 0] + np.log(np.mean(np.exp(logw - top), axis=1))


if __name__ == "__main__":
    x_train, x_test = make_ring(600, seed=10), make_ring(200, seed=20)
    p = init_params(seed=0)

    # Gradient check on one decoder weight, with the noise held fixed.
    eps = np.random.default_rng(2).standard_normal(len(x_train))
    _, g, _ = loss_and_grads(p, x_train, eps)
    h = 1e-6
    p["W3"][0, 3] += h; up = loss_and_grads(p, x_train, eps)[0]
    p["W3"][0, 3] -= 2 * h; down = loss_and_grads(p, x_train, eps)[0]
    p["W3"][0, 3] += h
    print(f"gradient check on one decoder weight: analytic {g['W3'][0, 3]:.6e}, finite difference {(up - down) / (2 * h):.6e}")

    p = train(p, x_train)
    rng = np.random.default_rng(3)
    _, _, parts = loss_and_grads(p, x_test, rng.standard_normal(len(x_test)))
    print(f"after training: test reconstruction term {-parts['nll']:.3f}, KL {parts['kl']:.3f}, s_x = {math.exp(p['log_sx']):.3f}")
    exact = exact_log_px(p, x_test)
    elbo = np.mean([iwae_bound(p, x_test, 1, rng) for _ in range(200)], axis=0)
    print(f"test points, mean over 200:  ELBO {elbo.mean():.3f}   IWAE K=10 {iwae_bound(p, x_test, 10, rng).mean():.3f}"
          f"   K=1000 {iwae_bound(p, x_test, 1000, rng).mean():.3f}   exact log p(x) {exact.mean():.3f}")
    mu, sigma = encode(p, x_test)
    print(f"encoder: means from {mu.min():.2f} to {mu.max():.2f}, spreads from {sigma.min():.3f} to {sigma.max():.3f}")
