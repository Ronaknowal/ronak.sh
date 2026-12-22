"""One encoder for every commute.  For each time x we could search for its own best
q(z) = N(m, s^2) (a separate optimisation per x), or train one network x -> (m, log s) on many
commutes at once and read q off it in one pass.  The difference in ELBO is the amortisation gap.
"""
import json

import numpy as np
import torch
from scipy.optimize import minimize

from vae_common import A, B, HERE, NOISE, kl_to_posterior, log_marginal, rounded

torch.manual_seed(0)
rng = np.random.default_rng(4)

# 2,000 commutes drawn from the traffic model itself: z ~ N(0, 1), x | z ~ N(30 exp(0.3 z), 2^2).
z_true = rng.standard_normal(2000)
times = A * np.exp(B * z_true) + NOISE * rng.standard_normal(2000)
print(f"2,000 simulated commutes, from {times.min():.1f} to {times.max():.1f} minutes")


def best_gaussian(x):
    """Each x's own optimum: minimise KL(q || p(z | x)) over (m, log s) on the grid."""
    start = [np.log(max(x, 5.0) / A) / B, np.log(0.1)]
    res = minimize(lambda p: kl_to_posterior(x, p[0], np.exp(p[1])), start, method="Nelder-Mead",
                   options={"xatol": 1e-6, "fatol": 1e-9, "maxiter": 4000})
    return res.x[0], float(np.exp(res.x[1])), res.fun


def train_encoder(hidden):
    """hidden = 0 gives a straight-line encoder; otherwise one tanh layer of that many units."""
    if hidden:
        net = torch.nn.Sequential(torch.nn.Linear(1, hidden), torch.nn.Tanh(), torch.nn.Linear(hidden, 2))
    else:
        net = torch.nn.Linear(1, 2)
    net = net.double()
    opt = torch.optim.Adam(net.parameters(), lr=0.01)
    xs = torch.tensor(times, dtype=torch.float64)[:, None]
    for step in range(6000):
        out = net((xs - 30.0) / 10.0)
        m, log_s = out[:, 0], out[:, 1]
        eps = torch.randn(len(xs), dtype=torch.float64)
        z = m + torch.exp(log_s) * eps                                   # reparameterised draw
        log_joint = -0.5 * z ** 2 - 0.5 * ((xs[:, 0] - A * torch.exp(B * z)) / NOISE) ** 2
        entropy = log_s                                                  # up to a constant
        loss = -(log_joint + entropy).mean()
        opt.zero_grad()
        loss.backward()
        opt.step()
        if step == 3000:
            for group in opt.param_groups:
                group["lr"] = 0.002
    return net


encoders = {"straight line": train_encoder(0), "8 tanh units": train_encoder(8)}

print("\n   x    log p(x)   own best q: m, s, gap   |  straight line: m, s, gap  |  8 tanh units: m, s, gap")
table = []
for x in (20.0, 30.0, 45.0, 60.0, 75.0, 110.0):
    m0, s0, gap0 = best_gaussian(x)
    row = {"x": x, "logp": log_marginal(x), "best": [m0, s0, gap0]}
    line = f"{x:5.0f}   {row['logp']:8.3f}   {m0:6.3f} {s0:6.3f} {gap0:7.4f}   |"
    for name, net in encoders.items():
        with torch.no_grad():
            m, log_s = net(torch.tensor([[(x - 30.0) / 10.0]], dtype=torch.float64))[0]
        m, s = m.item(), float(np.exp(log_s.item()))
        gap = kl_to_posterior(x, m, s)
        row[name] = [m, s, gap]
        line += f"  {m:6.3f} {s:6.3f} {gap:8.4f}  |"
        table.append(None)
    print(line)
    table.append(row)
table = [row for row in table if row]

curve = []
for x in np.linspace(12.0, 110.0, 50):
    m0, s0, _ = best_gaussian(float(x))
    point = {"x": float(x), "best": [m0, s0]}
    for name, net in encoders.items():
        with torch.no_grad():
            m, log_s = net(torch.tensor([[(x - 30.0) / 10.0]], dtype=torch.float64))[0]
        point[name] = [m.item(), float(np.exp(log_s.item()))]
    curve.append(point)
print("gap = KL(q || exact posterior) = log p(x) - ELBO, in nats; the best q's gap is the price of a Gaussian")
with open(HERE / "amortised.json", "w", encoding="utf-8") as f:
    json.dump({"times": rounded(np.sort(times), 2), "curve": [{k: (rounded(v, 4) if k != "x" else round(v, 3)) for k, v in p.items()} for p in curve]}, f)
print("saved amortised.json")
