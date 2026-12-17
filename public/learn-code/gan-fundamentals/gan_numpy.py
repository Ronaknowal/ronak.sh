"""Train a GAN on the museum visits with NumPy only: Algorithm 1 of Goodfellow et al. (2014).

Both players are tiny networks with one hidden layer of 16 tanh units.
  generator      G: noise z ~ N(0, 1)  ->  a visit duration x (hours)
  discriminator  D: a duration x       ->  a logit a; D(x) = sigmoid(a) = P(real)
Each iteration takes k discriminator steps, then one generator step, each on a
mini-batch of 64 real visits and 64 fresh noise values. Gradients are written by
hand; museum_common.TinyNet holds the backward pass of one network.

Run:  python gan_numpy.py                       Adam, non-saturating loss, k = 1
      python gan_numpy.py --optimizer momentum  plain SGD with momentum 0.9 instead of Adam
      python gan_numpy.py --k 3                 three discriminator steps per generator step
      python gan_numpy.py --saturating          the minimax generator loss
The first two runs also write training.json and training_momentum.json for the lesson's figures.
"""
import argparse
import json
import math

import numpy as np

from museum_common import (HERE, Adam, TinyNet, fidelity_coverage, load_visits,
                           sigmoid, softplus)

parser = argparse.ArgumentParser()
parser.add_argument("--optimizer", choices=["adam", "momentum"], default="adam")
parser.add_argument("--k", type=int, default=1, help="discriminator steps per generator step")
parser.add_argument("--saturating", action="store_true", help="use the minimax generator loss")
args = parser.parse_args()

data = load_visits()
train, held_out = np.array(data["train"]), np.array(data["held_out"])
STEPS, m = 3000, 64


class Momentum:
    """Plain stochastic gradient descent with momentum, as in the 2014 paper."""

    def __init__(self, params, lr=0.02, mu=0.9):
        self.params, self.lr, self.mu = params, lr, mu
        self.v = [np.zeros_like(p) for p in params]

    def step(self, grads):
        for p, g, v in zip(self.params, grads, self.v):
            v *= self.mu
            v -= self.lr * g
            p += v


rng = np.random.default_rng(0)
G = TinyNet(rng, in_scale=1.0, out_scale=0.5)
G.b2 += 2.6                      # every sample starts near 2.6 h, longer than any visit
D = TinyNet(rng, in_scale=1.0, out_scale=0.5)
if args.optimizer == "adam":
    opt_g, opt_d = Adam(G.params(), lr=2e-3), Adam(D.params(), lr=2e-3)
else:
    opt_g, opt_d = Momentum(G.params()), Momentum(D.params())
z_show = rng.standard_normal((400, 1))           # fixed noise for pictures and measures


def discriminator_step():
    real = train[rng.integers(0, len(train), m)][:, None]
    fake = G.forward(rng.standard_normal((m, 1)))  # G is only read here, never updated
    # L_D = -mean log D(real) - mean log(1 - D(fake)) = mean softplus(-a_real) + mean softplus(a_fake)
    a_real = D.forward(real)
    grads_real, _ = D.backward((sigmoid(a_real) - 1.0) / m)
    a_fake = D.forward(fake)
    grads_fake, _ = D.backward(sigmoid(a_fake) / m)
    opt_d.step([gr + gf for gr, gf in zip(grads_real, grads_fake)])
    return float(np.mean(softplus(-a_real)) + np.mean(softplus(a_fake)))


def generator_step():
    a_fake = D.forward(G.forward(rng.standard_normal((m, 1))))
    if args.saturating:          # minimax: minimise mean log(1 - D(G(z))) = -mean softplus(a)
        loss, da = -np.mean(softplus(a_fake)), -sigmoid(a_fake) / m
    else:                        # non-saturating: minimise -mean log D(G(z)) = mean softplus(-a)
        loss, da = np.mean(softplus(-a_fake)), (sigmoid(a_fake) - 1.0) / m
    _, dx = D.backward(da)       # the gradient reaches the samples through D; D is not updated
    grads_g, _ = G.backward(dx)
    opt_g.step(grads_g)
    return float(loss)


def snapshot(step, loss_d, loss_g):
    x = G.forward(z_show)[:, 0]
    xs = np.linspace(-0.5, 3.5, 161)[:, None]
    fid, cov = fidelity_coverage(held_out, x[:128])
    before_training = step == 0           # no loss has been computed yet
    return {"step": step, "loss_d": None if before_training else round(loss_d, 4),
            "loss_g": None if before_training else round(loss_g, 4),
            "samples": np.round(x, 4).tolist(),
            "d_curve": np.round(sigmoid(D.forward(xs))[:, 0], 4).tolist(),
            "fidelity": round(float(fid), 4), "coverage": round(float(cov), 4)}


def trace(z=0.4, x_real=train[0]):
    """Follow one noise value and one real visit through both networks."""
    x_fake = G.forward(np.array([[z]]))[0, 0]
    d_fake = sigmoid(D.forward(np.array([[x_fake]])))[0, 0]
    d_real = sigmoid(D.forward(np.array([[x_real]])))[0, 0]
    print(f"  traced at step {step}: z = {z} -> G(z) = {x_fake:.3f} h -> D(G(z)) = {d_fake:.3f}; "
          f"real visit {x_real:.3f} h -> D = {d_real:.3f}")
    print(f"  D's loss terms: -log D(real) = {-np.log(d_real):.3f}, -log(1 - D(G(z))) = {-np.log(1 - d_fake):.3f}; "
          f"G's: -log D(G(z)) = {-np.log(d_fake):.3f} (minimax log(1 - D(G(z))) = {np.log(1 - d_fake):.3f})")


snaps, loss_d, loss_g = [], float("nan"), float("nan")
for step in range(STEPS + 1):
    if step == 300 and args.k == 1 and not args.saturating:
        trace()
    if step % 50 == 0:
        snaps.append(snapshot(step, loss_d, loss_g))
    if step % 500 == 0:
        s, x = snaps[-1], np.array(snaps[-1]["samples"])
        losses = "  (no step yet)       " if step == 0 else f"D loss {loss_d:6.3f}  G loss {loss_g:6.3f}"
        print(f"step {step:4d}  {losses}  "
              f"samples {x.min():.2f} to {x.max():.2f} h  tours {np.mean(x > 1.3):.2f}  "
              f"fidelity {s['fidelity']:.2f}  coverage {s['coverage']:.2f}")
    if step == STEPS:
        break
    for _ in range(args.k):
        loss_d = discriminator_step()
    loss_g = generator_step()

x = np.array(snaps[-1]["samples"])
print(f"share of tours (> 1.3 h): samples {np.mean(x > 1.3):.2f}, training visits {np.mean(train > 1.3):.2f}")
if (x > 1.3).any():
    z_tour = z_show[x > 1.3, 0].max()      # the largest noise value that still becomes a tour
    print(f"noise values up to z = {z_tour:.2f} become tours; a standard normal puts "
          f"{0.5 * (1 + math.erf(z_tour / math.sqrt(2))):.2f} of its mass there")
print(f"D(0.75 h) = {sigmoid(D.forward(np.array([[0.75]])))[0, 0]:.3f}, "
      f"D(2.0 h) = {sigmoid(D.forward(np.array([[2.0]])))[0, 0]:.3f}")

if args.k == 1 and not args.saturating:
    name = "training.json" if args.optimizer == "adam" else "training_momentum.json"
    (HERE / name).write_text(json.dumps({"x_grid": [-0.5, 3.5, 161], "z": np.round(z_show[:, 0], 4).tolist(),
                                         "snapshots": snaps}) + "\n")
