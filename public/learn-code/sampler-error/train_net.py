"""Train the small denoiser the lesson freezes, and save its weights as sampler-net.json.

The network sees only draws from the two bumps, never the exact denoiser. It uses the
preconditioning of Karras et al. (2022): D = c_skip x + c_out F(c_in x, log(sigma) / 4).
Three seeds are trained; seed 0 is the one the lesson uses throughout. A second network with
ReLU units, whose output has kinks, is trained the same way for the section on measured order.
"""
import json
import numpy as np
import torch
from two_bumps import SIGMA_MAX, SIGMA_MIN, cdf, denoiser, quantile, sample_data

torch.set_num_threads(4)
SIGMA_DATA = 0.87  # standard deviation of the data
WIDTH, STEPS, BATCH = 48, 6000, 1024


def scalings(s):
    root = np.sqrt(s**2 + SIGMA_DATA**2) if isinstance(s, (float, np.ndarray)) else torch.sqrt(s**2 + SIGMA_DATA**2)
    return SIGMA_DATA**2 / root**2, s * SIGMA_DATA / root, 1 / root


def train(seed, act):
    torch.manual_seed(seed)
    rng = np.random.default_rng(seed)
    net = torch.nn.Sequential(torch.nn.Linear(2, WIDTH), act(), torch.nn.Linear(WIDTH, WIDTH), act(),
                              torch.nn.Linear(WIDTH, 1)).double()
    opt = torch.optim.Adam(net.parameters(), lr=3e-3)
    sched = torch.optim.lr_scheduler.CosineAnnealingLR(opt, STEPS)
    for _ in range(STEPS):
        x0 = torch.tensor(sample_data(BATCH, rng))
        s = torch.exp(torch.tensor(-0.6 + 1.6 * rng.standard_normal(BATCH)))
        x = x0 + s * torch.tensor(rng.standard_normal(BATCH))
        skip, out, cin = scalings(s)
        F = net(torch.stack([cin * x, torch.log(s) / 4], 1))[:, 0]
        loss = (((skip * x + out * F - x0) / out) ** 2).mean()
        opt.zero_grad()
        loss.backward()
        opt.step()
        sched.step()
    return [[m.weight.detach().numpy().tolist(), m.bias.detach().numpy().tolist()] for m in net if hasattr(m, "weight")]


if __name__ == "__main__":
    from net import make_denoiser
    u = (np.arange(4000) + 0.5) / 4000
    print("root-mean-square gap between the network and the exact denoiser, over data blurred to each level")
    print("network    " + "".join(f"  sigma {s:<6g}" for s in (0.02, 0.1, 0.3, 1, 5, 40)))
    saved = {}
    for name, seed, act in [("silu-0", 0, torch.nn.SiLU), ("silu-1", 1, torch.nn.SiLU), ("silu-2", 2, torch.nn.SiLU),
                            ("relu-0", 0, torch.nn.ReLU)]:
        saved[name] = train(seed, act)
        D = make_denoiser(saved[name], name[:4])
        gaps = [np.sqrt(np.mean((D(q, s) - denoiser(q, s)) ** 2)) for s in (0.02, 0.1, 0.3, 1.0, 5.0, 40.0) for q in [quantile(u, s)]]
        print(f"{name:11s}" + "".join(f"  {g:<12.4f}" for g in gaps))
    with open("sampler-net.json", "w") as f:
        json.dump({"sigmaData": SIGMA_DATA, "networks": saved}, f, separators=(",", ":"))
