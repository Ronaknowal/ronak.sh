"""Choose the learning rate of the stage-two networks on the validation digits, with a seed that
no reported run uses. The loss is compared only within a row: rows predict different targets."""
import torch
from torch.nn import functional as F

from rae_core import LatentDiT, shift, train

torch.set_num_threads(1)
saved = torch.load("latents.pt")
N_VAL = 269                                       # the held-out set starts with the validation images
print("velocity loss on the 269 validation images after 1,000 steps (seed 100)")
print("network                      1e-3     2e-3     4e-3")
for name, width, alpha in (("narrow", 64, 1.0), ("wide", 64, 4.0), ("features", 64, 4.0), ("features", 32, 4.0)):
    x, y = saved[name]["held"][:N_VAL], saved["y_held"][:N_VAL]
    cells = ""
    for lr in (1e-3, 2e-3, 4e-3):
        torch.manual_seed(100)
        net = LatentDiT(x.shape[-1], width=width)
        net.load_state_dict(train(net, saved[name]["train"], saved["y_train"], 1000, alpha=alpha, lr=lr, seed=100))
        g, total = torch.Generator().manual_seed(9), 0.0
        with torch.no_grad():
            for _ in range(20):
                t, eps = shift(torch.rand(N_VAL, generator=g), alpha), torch.randn(x.shape, generator=g)
                total += float(F.mse_loss(net((1 - t[:, None, None]) * x + t[:, None, None] * eps, t, y), eps - x)) / 20
        cells += f"{total:9.4f}"
    print(f"{name}, width {width}, shift {alpha:g}".ljust(27) + cells, flush=True)
