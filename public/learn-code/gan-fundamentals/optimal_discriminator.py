"""The best possible discriminator for a fixed generator, and the Jensen-Shannon divergence.

The generator here is not a network: it is a normal distribution q with a chosen
mean and spread, so its density is known exactly. Everything is computed on a
fine grid of durations (museum_common.GRID).
  1. At one duration, D*(x) = p(x) / (p(x) + q(x)) maximises p log D + q log(1 - D).
  2. Over all durations, max_D V(D, G) = -log 4 + 2 JS(p, q), computed two ways.
  3. A discriminator network trained on samples learns D*, and its logit the log ratio.
  4. When p and q barely overlap, JS sits near log 2 and hardly changes with the generator.
"""
import numpy as np

from museum_common import DX, GRID, TinyNet, Adam, normal_pdf, sigmoid, visit_pdf, load_visits

p = visit_pdf(GRID)


def xlogy(a, b):
    """a * log(b), taken as 0 where a is 0."""
    return np.where(a > 0, a * np.log(np.where(a > 0, b, 1.0)), 0.0)


def js(p, q):
    mid = 0.5 * (p + q)
    return 0.5 * np.sum(xlogy(p, p / mid)) * DX + 0.5 * np.sum(xlogy(q, q / mid)) * DX


def best_value(p, q):
    """max over D of the value V: the integral of p log D* + q log(1 - D*)."""
    total = np.where(p + q > 0, p + q, 1.0)
    return np.sum(xlogy(p, p / total) + xlogy(q, q / total)) * DX   # q / (p + q) is 1 - D*


print("1. One duration, x = 1.0 h, generator q = normal(1.5 h, 0.5 h)")
a, b = visit_pdf(1.0), normal_pdf(1.0, 1.5, 0.5)
print(f"   p(1.0) = {a:.4f} per hour, q(1.0) = {b:.4f} per hour")
for y in [0.1, 0.3, a / (a + b), 0.7, 0.9]:
    print(f"   D = {y:.4f}:  p log D + q log(1 - D) = {a * np.log(y) + b * np.log(1 - y):.4f}")
print(f"   best D = p / (p + q) = {a / (a + b):.4f}")

print("\n2. All durations at once")
q = normal_pdf(GRID, 1.5, 0.5)
for x in [0.5, 0.75, 1.3, 2.0, 3.0]:
    px, qx = visit_pdf(x), normal_pdf(x, 1.5, 0.5)
    print(f"   D*({x:.2f} h) = {px / (px + qx):.4f}")
print(f"   max_D V = {best_value(p, q):.6f}")
print(f"   -log 4 + 2 JS(p, q) = {-np.log(4) + 2 * js(p, q):.6f}   (JS = {js(p, q):.6f} nats)")
print(f"   if q were p: max_D V = {best_value(p, p):.6f} = -log 4 = {-np.log(4):.6f}")

print("\n3. A discriminator network trained on samples from p and from q")
rng = np.random.default_rng(3)
D = TinyNet(rng, hidden=16, in_scale=1.0, out_scale=0.5)
opt = Adam(D.params(), lr=3e-3, beta1=0.9)
real = np.array(load_visits()["train"])
for step in range(4000):
    xr = real[rng.integers(0, len(real), 64)][:, None]
    xf = rng.normal(1.5, 0.5, (64, 1))
    ar = D.forward(xr)
    gr, _ = D.backward((sigmoid(ar) - 1) / 64)
    af = D.forward(xf)
    gf, _ = D.backward(sigmoid(af) / 64)
    opt.step([u + v for u, v in zip(gr, gf)])
print("   duration   D network   D*       logit   log p/q")
for x in [0.5, 0.75, 1.3, 2.0, 2.5]:
    px, qx = visit_pdf(x), normal_pdf(x, 1.5, 0.5)
    logit = D.forward(np.array([[x]]))[0, 0]
    print(f"   {x:5.2f} h    {sigmoid(logit):.3f}      {px / (px + qx):.3f}   {logit:6.2f}   {np.log(px / qx):6.2f}")
print("   (the network saw the 128 training visits, not p itself, so it estimates D* from samples)")

print("\n4. JS when the two distributions barely overlap")
print("   data: quick visits only, normal(0.75 h, 0.15 h); generator: normal(mu, 0.15 h)")
pq = normal_pdf(GRID, 0.75, 0.15)
prev = None
for mu in [0.75, 1.0, 1.25, 1.5, 2.0, 2.5]:
    v = js(pq, normal_pdf(GRID, mu, 0.15))
    slope = (js(pq, normal_pdf(GRID, mu + 0.01, 0.15)) - js(pq, normal_pdf(GRID, mu - 0.01, 0.15))) / 0.02
    print(f"   mu = {mu:4.2f} h: JS = {v:.4f} nats, slope dJS/dmu = {slope:7.4f} per hour")
print(f"   log 2 = {np.log(2):.4f}, the largest value JS can take")

print("\n5. The normal generator that minimises JS against the visits")
best = min((js(p, normal_pdf(GRID, mu, sd)), mu, sd)
           for mu in np.arange(0.5, 2.01, 0.01) for sd in np.arange(0.1, 1.01, 0.01))
print(f"   mean {best[1]:.2f} h, spread {best[2]:.2f} h, JS {best[0]:.4f} nats")
