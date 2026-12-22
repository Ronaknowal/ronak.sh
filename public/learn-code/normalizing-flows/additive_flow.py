"""Practice solution: the crescents with coupling layers that only shift (s = 0), then with one scaling layer added."""
import math

import numpy as np
import torch

import flow_common
import train_plane
from train_plane import crescents, fit, true_log_density


class ShiftOnly(flow_common.Coupling):
    def s_and_t(self, passed):
        s, t = super().s_and_t(passed)
        return torch.zeros_like(s), t


class ShiftThenScale(flow_common.RealNVP):
    """Shift-only layers, then one learned scale per coordinate."""

    def __init__(self, masks, hidden):
        super().__init__(masks, hidden)
        self.log_scale = torch.nn.Parameter(torch.zeros(len(masks[0])))

    def forward(self, x):
        x, total = super().forward(x)
        return x * torch.exp(self.log_scale), total + self.log_scale.sum()


flow_common.Coupling = ShiftOnly
test = crescents(5000, np.random.default_rng(100))
truth = true_log_density(test)
X = torch.tensor(test)
print(f"true density: mean log {truth.mean():.3f}, highest value among the test points {np.exp(truth).max():.3f}")
print(f"highest value of the standard normal in the plane: {1 / (2 * math.pi):.3f}")
for name, make in (("8 shift-only layers", flow_common.RealNVP), ("the same with one scaling layer", ShiftThenScale)):
    train_plane.RealNVP = make
    flow = fit(crescents, 8, 4000)
    with torch.no_grad():
        lp, (_, logdet) = flow.log_prob(X), flow(X)
    print(f"{name:32s} mean log {lp.mean():.3f}, highest density {lp.exp().max():.3f}, log|det| from {logdet.min():.3f} to {logdet.max():.3f}", flush=True)
