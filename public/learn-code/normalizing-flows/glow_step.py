"""Glow's three layers and its multi-scale plumbing on a tiny 4 x 4 image, each checked by a full Jacobian."""
import math

import numpy as np

rng = np.random.default_rng(0)
np.set_printoptions(precision=3, suppress=True, floatmode="fixed")


def squeeze(x):
    """height x width x c -> height/2 x width/2 x 4c: every 2 x 2 block becomes 4 channels."""
    h, w, c = x.shape
    return x.reshape(h // 2, 2, w // 2, 2, c).transpose(0, 2, 1, 3, 4).reshape(h // 2, w // 2, 4 * c)


def numerical_logdet(f, x, eps=1e-6):
    e = np.eye(x.size).reshape(-1, *x.shape)
    J = np.stack([(f(x + eps * d) - f(x - eps * d)).ravel() / (2 * eps) for d in e], axis=1)
    return np.linalg.slogdet(J)[1]


image = np.arange(16.0).reshape(4, 4, 1)
print("squeeze: a 4 x 4 image with 1 channel becomes 2 x 2 with 4 channels")
print(f"  the top-left place now holds pixels {squeeze(image)[0, 0].astype(int)}")

batch = np.stack([squeeze(b) for b in 3.0 + 2.0 * rng.normal(size=(64, 4, 4, 1)) * np.linspace(0.5, 2, 16).reshape(4, 4, 1)])
x, (h, w, c) = batch[0], batch[0].shape

mean, sd = batch.mean((0, 1, 2)), batch.std((0, 1, 2))              # actnorm: set once from the first batch, then learned
scale, shift = 1 / sd, -mean / sd
actnorm = lambda v: v * scale + shift
after = actnorm(batch)
print(f"\nactnorm: channel means {mean} and deviations {sd}")
print(f"  after it: means {np.abs(after.mean((0, 1, 2)))}, deviations {after.std((0, 1, 2))}")
print(f"  log|det| = h w sum log|scale| = {h * w * np.log(np.abs(scale)).sum():.4f}, full Jacobian {numerical_logdet(actnorm, x):.4f}")

Q = np.linalg.qr(rng.normal(size=(c, c)))[0]                        # a random rotation: log|det| = 0 at the start
W = Q + 0.2 * rng.normal(size=(c, c))                               # as if training had moved it
mix = lambda v: v @ W.T                                             # the same c x c matrix at every place
print(f"\ninvertible 1 x 1 convolution: a {c} x {c} matrix at each of {h * w} places")
print(f"  log|det| of the rotation it starts from: {abs(np.linalg.slogdet(Q)[1]):.4f}")
print(f"  after a change: h w log|det W| = {h * w * np.linalg.slogdet(W)[1]:.4f}, full Jacobian {numerical_logdet(mix, x):.4f}")
L = np.tril(rng.normal(size=(c, c)), -1) + np.eye(c)                # W = P L (U + diag(s)): the determinant can be read off
U, s = np.triu(rng.normal(size=(c, c)), 1), np.array([0.8, -1.5, 2.0, 0.6])
P = np.eye(c)[rng.permutation(c)]
print(f"  W = P L (U + diag s): sum log|s| = {np.log(np.abs(s)).sum():.4f}, log|det W| = {np.linalg.slogdet(P @ L @ (U + np.diag(s)))[1]:.4f}")

A, B = rng.normal(size=(c // 2, c // 2)), rng.normal(size=(c // 2, c // 2))


def couple(v):
    keep, change = v[..., : c // 2], v[..., c // 2:]
    return np.concatenate([keep, change * np.exp(np.tanh(keep @ A.T)) + keep @ B.T], axis=-1)


step = lambda v: couple(mix(actnorm(v)))
inner = np.tanh(mix(actnorm(x))[..., : c // 2] @ A.T).sum()
total = h * w * np.log(np.abs(scale)).sum() + h * w * np.linalg.slogdet(W)[1] + inner
print(f"\none step of flow (actnorm, mixing, coupling): the three log-determinants add to {total:.4f}, full Jacobian {numerical_logdet(step, x):.4f}")

print("\nmulti-scale split for a 32 x 32 image with 3 channels and L = 3 levels")
side, channels, seen = 32, 3, 0
for level in range(1, 4):
    side, channels = side // 2, channels * 4
    if level < 3:
        channels //= 2
        print(f"  level {level}: squeeze to {side} x {side} x {2 * channels}, flow steps, {side * side * channels} numbers leave as noise, {side * side * channels} go on")
        seen += side * side * channels
    else:
        print(f"  level {level}: squeeze to {side} x {side} x {channels}, flow steps, the last {side * side * channels} numbers leave")
        seen += side * side * channels
print(f"  numbers in {32 * 32 * 3}, numbers out {seen}")
