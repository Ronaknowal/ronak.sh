"""Why the generator is trained with -log D(G(z)) instead of log(1 - D(G(z))).

  1. Both losses and their slopes with respect to the discriminator's logit a.
  2. With D held at its optimum, the step each loss takes on a normal generator's
     mean is the slope of a divergence: 2 JS for the minimax loss, KL(q || p) - 2 JS
     for the non-saturating loss (Arjovsky and Bottou, 2017, Theorem 2.5).
  3. Real networks: a discriminator that confidently rejects a generator placed far
     from the data, and the first generator steps under each loss.
"""
import copy

import numpy as np

from museum_common import (DX, GRID, Adam, TinyNet, load_visits, normal_pdf, sigmoid,
                           softplus, visit_pdf)

print("1. Losses and their slopes for one generated sample with logit a, D = sigmoid(a)")
print("   D(G(z))   minimax log(1-D)  slope    non-saturating -log D  slope")
for d in [0.5, 0.1, 0.01, 0.001]:
    a = np.log(d / (1 - d))
    print(f"   {d:6.3f}    {np.log(1 - d):9.4f}      {-sigmoid(a):8.4f}   {softplus(-a):9.4f}          {sigmoid(a) - 1:8.4f}")
print("   (slope = d loss / d a; the generator moves a sample by following minus the slope back through D)")

print("\n2. D held at D* for a generator q = normal(mu0, 0.3 h); slopes with respect to the mean")
p = visit_pdf(GRID)


def xlogy(a, b):
    return np.where(a > 0, a * np.log(np.where(a > 0, b, 1.0)), 0.0)


def kl(a, b):
    return np.sum(xlogy(a, a / b)) * DX


def js(a, b):
    mid = 0.5 * (a + b)
    return 0.5 * kl(a, mid) + 0.5 * kl(b, mid)


sd, h = 0.3, 1e-4
for mu0 in [1.3, 2.6]:
    q0 = normal_pdf(GRID, mu0, sd)
    d_star = p / (p + q0)                                   # frozen at mu0
    expect = lambda f, mu: np.sum(normal_pdf(GRID, mu, sd) * f) * DX
    with np.errstate(divide="ignore"):
        log_d, log_1md = np.log(d_star), np.log(1 - d_star)
    slope = lambda f: (expect(f, mu0 + h) - expect(f, mu0 - h)) / (2 * h)
    div = lambda g: (g(normal_pdf(GRID, mu0 + h, sd)) - g(normal_pdf(GRID, mu0 - h, sd))) / (2 * h)
    print(f"   generator centred at mu0 = {mu0} h")
    print(f"     minimax        d/dmu E[log(1 - D*)] = {slope(log_1md):9.4f}   d/dmu 2 JS = {div(lambda q: 2 * js(p, q)):9.4f}")
    print(f"     non-saturating d/dmu E[-log D*]     = {slope(-log_d):9.4f}   "
          f"d/dmu [KL(q||p) - 2 JS] = {div(lambda q: kl(q, p) - 2 * js(p, q)):9.4f}")

print("\n3. Networks: the generator starts far from the data and D has learned to reject it")
train = np.array(load_visits()["train"])
rng = np.random.default_rng(0)
G = TinyNet(rng, in_scale=1.0, out_scale=0.5)
G.b2 += 3.6
D = TinyNet(rng, in_scale=1.0, out_scale=0.5)
opt_d = Adam(D.params(), lr=2e-3)
m = 64


def d_step(G, D, opt_d, rng):
    real = train[rng.integers(0, len(train), m)][:, None]
    fake = G.forward(rng.standard_normal((m, 1)))
    ar = D.forward(real)
    gr, _ = D.backward((sigmoid(ar) - 1) / m)
    af = D.forward(fake)
    gf, _ = D.backward(sigmoid(af) / m)
    opt_d.step([u + v for u, v in zip(gr, gf)])


for _ in range(2000):                 # D trains while G stays where it is
    d_step(G, D, opt_d, rng)
z_show = np.random.default_rng(1).standard_normal((400, 1))
print(f"   samples' mean {G.forward(z_show).mean():.2f} h; mean D(G(z)) = {sigmoid(D.forward(G.forward(z_show))).mean():.4f}")

for name, saturating in [("minimax", True), ("non-saturating", False)]:
    G2, D2, od, r = copy.deepcopy(G), copy.deepcopy(D), copy.deepcopy(opt_d), copy.deepcopy(rng)
    for step in range(10):
        d_step(G2, D2, od, r)
        a = D2.forward(G2.forward(r.standard_normal((m, 1))))
        da = -sigmoid(a) / m if saturating else (sigmoid(a) - 1) / m
        _, dx = D2.backward(da)
        grads, _ = G2.backward(dx)
        if step == 0:
            norm = np.sqrt(sum(float((g ** 2).sum()) for g in grads))
        for prm, g in zip(G2.params(), grads):
            prm -= 0.05 * g           # plain gradient descent, learning rate 0.05
    print(f"   {name:15s} first gradient size {norm:8.4f}; samples' mean after 10 steps {G2.forward(z_show).mean():.2f} h")
