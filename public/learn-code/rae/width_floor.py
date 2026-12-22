"""How low can the velocity loss go when the network is narrower than a token?

The last layer is a linear map from `width` numbers to n, so whatever the network computes, each
predicted token lies in one fixed plane of at most `width` dimensions (shifted by the bias). The
part of the target outside the best such plane is lost: the smallest n - width eigenvalues of the
target's covariance. This program computes that floor, then trains networks of several shapes on
the latent of a single digit, as in section 4.1 of the RAE paper. Needs latents.pt from
encoders.py; writes width-floor.json. The clean-target network has no such floor: it guesses x,
and the program turns the guess into a velocity by dividing by t, capped below at 0.05."""
import json

import torch
from torch.nn import functional as F

from rae_core import LatentDiT, train

torch.set_num_threads(1)
saved = torch.load("latents.pt")
spectra = {}
print("by hand: two numbers per token, one-image data, a last layer of width 1")
print("  target eps - x has variance 1 in both directions; one direction can be matched, one cannot")
print("  floor of the mean loss per number: (2 - 1) / 2 = 0.5\n")

print("floor of the mean loss per number, from the eigenvalues of the target's covariance")
print("latent (numbers per token)   target     width 4      8     16     32     48     64")
for name in ("narrow", "wide", "features"):
    z = saved[name]["train"].reshape(-1, saved[name]["train"].shape[-1])
    n = z.shape[1]
    clean = torch.linalg.eigvalsh(z.T.cov()).flip(0).clamp(min=0)
    spectra[name] = [round(float(v), 5) for v in clean]
    for target, values in (("velocity", clean + 1), ("clean", clean)):
        cells = "".join(f"{float(values[d:].sum()) / n:7.3f}" if d < n else "  0.000" for d in (4, 8, 16, 32, 48, 64))
        print(f"{name + f' ({n})':<29}{target:<11}{cells}")

x = saved["features"]["train"][:1]                            # the 4 tokens of one training digit
y = torch.zeros(1, dtype=torch.long)
steps, rows = 1500, []


@torch.no_grad()
def loss_of(net, draws=40):
    g, total = torch.Generator().manual_seed(9), 0.0
    for _ in range(draws):
        t, eps = torch.rand(256, generator=g), torch.randn((256, *x.shape[1:]), generator=g)
        noisy = (1 - t[:, None, None]) * x + t[:, None, None] * eps
        total += float(F.mse_loss(net(noisy, t, y.expand(256)), eps - x))
    return total / draws


print(f"\none digit's 4 tokens of 64 numbers, {steps} training steps, velocity loss per number")
print("network                              floor   seed 1   seed 2")
plan = [(f"width {w}, depth 2", dict(width=w, depth=2), max(0, 64 - w) / 64) for w in (16, 32, 48, 64, 96)]
plan += [("width 32, depth 6", dict(width=32, depth=6), 0.5),
         ("width 32, depth 2, head 96 x 1", dict(width=32, depth=2, head=(96, 1)), 0.0),
         ("width 32, depth 2, clean target", dict(width=32, depth=2, target="x"), None)]
for title, shape, floor in plan:
    losses = []
    for seed in (1, 2):
        torch.manual_seed(seed)
        net = LatentDiT(64, **shape)
        net.load_state_dict(train(net, x, y, steps, seed=seed, batch=64))
        losses.append(loss_of(net))
    rows.append({"name": title, "floor": floor, "loss": [round(v, 4) for v in losses]})
    print(f"{title:<36}" + ("     -" if floor is None else f"{floor:6.3f}") + f"   {losses[0]:6.4f}   {losses[1]:6.4f}", flush=True)
with open("width-floor.json", "w") as f:
    json.dump({"spectra": spectra, "runs": rows}, f, separators=(",", ":"))
print("saved width-floor.json")
