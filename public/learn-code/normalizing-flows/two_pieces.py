"""One connected bell curve cannot become two separate pieces: the exact map in one dimension,
then a trained flow in the plane, then the same flow with a base that has two pieces of its own."""
import json
import math

import numpy as np
import torch
from scipy.special import log_ndtr, ndtr, ndtri

from flow_common import RealNVP
from train_plane import MASKS, fit, grid_mass

torch.set_num_threads(1)
SD = 0.3


def exact_map(z, m, sd=SD):
    """The increasing map g with g(z) ~ half N(-m, sd^2) + half N(m, sd^2) when z ~ N(0, 1), by bisection."""
    lo, hi = np.full_like(z, -m - 12 * sd), np.full_like(z, m + 12 * sd)
    for _ in range(80):
        mid = (lo + hi) / 2
        low = 0.5 * ndtr((mid + m) / sd) + 0.5 * ndtr((mid - m) / sd) < ndtr(z)
        lo, hi = np.where(low, mid, lo), np.where(low, hi, mid)
    return (lo + hi) / 2


print("1. one dimension, exactly: peaks at -m and m, each with standard deviation 0.3")
print("      m   density at 0   slope of the map at z = 0   share of z's landing in [-m/2, m/2]")
for m in (0.0, 0.5, 1.0, 1.5, 2.0):
    p0 = math.exp(-0.5 * (m / SD) ** 2) / (SD * math.sqrt(2 * math.pi))
    middle = "" if m == 0 else f"{math.exp(log_ndtr(-0.5 * m / SD)) - math.exp(log_ndtr(-1.5 * m / SD)):.2g}"
    print(f"   {m:4.1f}   {p0:12.3g}   {0.39894228 / p0:25.4g}   {middle:>10s}")
z = np.array([-1e-3, 1e-3])
print(f"   m = 1.0, slope measured on the exact map between z = -0.001 and 0.001: {np.diff(exact_map(z, 1.0))[0] / 2e-3:.1f}")


def blobs(n, rng, m=1.5):
    s = np.where(rng.random(n) < 0.5, -m, m)
    return np.stack([s, np.zeros(n)], 1) + SD * rng.standard_normal((n, 2))


def true_log_density(X, m=1.5):
    f = lambda c: -0.5 * (((X - np.array([c, 0.0])) / SD) ** 2).sum(1)
    return np.logaddexp(f(-m), f(m)) - math.log(2) - math.log(2 * math.pi * SD ** 2)


print("\n2. the plane: peaks at (-1.5, 0) and (1.5, 0); 'between' means a first coordinate within 0.5 of zero")
rng = np.random.default_rng(50)
test = blobs(20_000, rng)
true_between = ndtr(-1.0 / SD) - ndtr(-2.0 / SD)
print(f"   the data themselves: mean log density {true_log_density(test).mean():.3f}, share between {true_between:.5f}")
noise = torch.tensor(np.random.default_rng(51).standard_normal((200_000, 2)))


def report(name, flow, base, log_prob):
    with torch.no_grad():
        x = flow.inverse(base)
        lp = log_prob(torch.tensor(test)).mean().item()
        between = (x[:, 0].abs() < 0.5).double().mean().item()
        cross = base[(x[:, 0].abs() < 0.5)][:200]
    stretch = [torch.linalg.matrix_norm(torch.autograd.functional.jacobian(lambda v: flow.inverse(v[None])[0], b), 2).item() for b in cross]
    print(f"   {name}: mean log density {lp:.3f}, share between {between:.5f}, median stretch there {np.median(stretch):.2g}", flush=True)
    return x, between


EDGES = np.round(np.linspace(-3, 3, 61), 1)
heights = lambda x: np.round(np.histogram(x, EDGES)[0] / len(x) / 0.1, 5).tolist()     # density of the first coordinate
out = {"edges": EDGES.tolist(), "data": np.round(np.diff(0.5 * ndtr((EDGES + 1.5) / SD) + 0.5 * ndtr((EDGES - 1.5) / SD)) / 0.1, 6).tolist()}
for layers in (4, 8):
    flow = fit(blobs, layers, 4000)
    x, share = report(f"{layers} layers, one-piece base", flow, noise, flow.log_prob)
    if layers == 8:
        print(f"      its density sums to {grid_mass(flow, 4, 800):.5f} over [-4, 4]^2")
        out["one"] = heights(x[:, 0].numpy())


def two_piece_log_prob(flow, c, x):
    """The base is now half N((-c, 0), I) + half N((c, 0), I), with c learned along with the layers."""
    z, logdet = flow(x)
    side = lambda m: -0.5 * ((z[:, 0] - m) ** 2 + z[:, 1] ** 2)
    return torch.logaddexp(side(-c), side(c)) - math.log(2) - math.log(2 * math.pi) + logdet


torch.manual_seed(0)
flow, rng = RealNVP(MASKS(4), 24), np.random.default_rng(1)
c = torch.nn.Parameter(torch.tensor(3.0))
opt = torch.optim.Adam([*flow.parameters(), c], lr=5e-3)
schedule = torch.optim.lr_scheduler.CosineAnnealingLR(opt, 4000)
for _ in range(4000):
    loss = -two_piece_log_prob(flow, c, torch.tensor(blobs(256, rng), dtype=torch.float32)).mean()
    opt.zero_grad()
    loss.backward()
    torch.nn.utils.clip_grad_norm_(flow.parameters(), 10.0)
    opt.step()
    schedule.step()
flow, c = flow.double(), c.detach().double()
base = noise.clone()
base[:, 0] += c * torch.tensor(np.where(np.random.default_rng(52).random(len(base)) < 0.5, -1.0, 1.0))
x, share = report("4 layers, two-piece base", flow, base, lambda v: two_piece_log_prob(flow, c, v))
print(f"      learned base centres at -{c:.2f} and {c:.2f}")
out["two"] = heights(x[:, 0].numpy())
json.dump(out, open("two_pieces.json", "w"), separators=(",", ":"))
