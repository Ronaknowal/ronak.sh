"""Flow matching and rectified flow on tensors, in any dimension.

Time runs from t = 0 (noise z) to t = 1 (data x). A pair (z, x) defines the straight
path x_t = (1 - t) z + t x with velocity x - z, and a network v(x_t, t) is trained by
plain regression on that velocity (conditional flow matching). Sampling solves
dx_t/dt = v(x_t, t) from a noise draw at t = 0 to t = 1; in the code the moving
points are the tensor `x`.

What changes between the methods of the lesson is only which z is paired with which x:
  independent   z and x drawn separately (flow matching, 1-rectified flow)
  minibatch OT  within each batch, z and x paired to make the total squared length least
  reflow        z paired with the point the previous flow carries it to (2-rectified flow)
"""
import numpy as np
import torch
from scipy.optimize import linear_sum_assignment
from torch import nn


class VelocityNet(nn.Module):
    """v(x_t, t): a small MLP that sees the position x_t and sine/cosine features of t."""

    def __init__(self, dim, hidden=128, depth=3, n_freq=8):
        super().__init__()
        self.register_buffer('freq', torch.pi * 2.0 ** torch.arange(n_freq) / 2)
        layers, width = [], dim + 2 * n_freq
        for _ in range(depth):
            layers += [nn.Linear(width, hidden), nn.SiLU()]
            width = hidden
        self.net = nn.Sequential(*layers, nn.Linear(width, dim))

    def forward(self, x, t):
        t = t.reshape(-1, 1).expand(x.shape[0], 1)
        angles = t * self.freq
        return self.net(torch.cat([x, angles.sin(), angles.cos()], dim=1))


def cfm_loss(model, z, x, t):
    """Mean squared gap between v(x_t, t) and the pair velocity x - z."""
    xt = (1 - t[:, None]) * z + t[:, None] * x
    return ((model(xt, t) - (x - z)) ** 2).sum(1).mean()


def ot_pairing(z, x):
    """Reorder x so that sum ||x_i - z_i||^2 over the batch is least (exact assignment)."""
    cost = torch.cdist(z, x).pow(2).cpu().numpy()
    _, cols = linear_sum_assignment(cost)
    return x[torch.as_tensor(cols)]


def train(model, data, steps, batch=256, lr=1e-3, seed=0, coupling='independent', noise=None, report=()):
    """Regress v on pair velocities.

    data:  tensor of data points x (n, d).
    noise: for reflow, a tensor of starting points paired row by row with `data`;
           otherwise fresh N(0, I) draws are made for every batch.
    coupling: 'independent' or 'ot' (minibatch optimal transport); ignored for reflow.
    """
    g = torch.Generator().manual_seed(seed)
    opt = torch.optim.Adam(model.parameters(), lr=lr)
    losses, out = [], []
    for step in range(1, steps + 1):
        idx = torch.randint(len(data), (batch,), generator=g)
        x = data[idx]
        if noise is not None:
            z = noise[idx]
        else:
            z = torch.randn(x.shape, generator=g)
            if coupling == 'ot':
                x = ot_pairing(z, x)
        t = torch.rand(batch, generator=g)
        loss = cfm_loss(model, z, x, t)
        opt.zero_grad()
        loss.backward()
        opt.step()
        losses.append(loss.item())
        if step in report:
            out.append((step, float(np.mean(losses[-1000:]))))
    return out


@torch.no_grad()
def euler(model, z, n, keep=False):
    """n equal Euler steps from t = 0 to 1. With keep, also return every intermediate state."""
    x, path, h = z.clone(), [z.clone()], 1.0 / n
    for i in range(n):
        x = x + h * model(x, torch.full((1,), i * h))
        if keep:
            path.append(x.clone())
    return (x, torch.stack(path)) if keep else x


def rk45(model, z, rtol=1e-5, atol=1e-5):
    """Solve the ODE with SciPy's adaptive RK45, all samples as one system.
    Returns the end points and the number of network evaluations."""
    from scipy.integrate import solve_ivp
    shape = z.shape

    def f(t, y):
        with torch.no_grad():
            x = torch.as_tensor(y, dtype=torch.float32).reshape(shape)
            return model(x, torch.full((1,), t, dtype=torch.float32)).reshape(-1).double().numpy()

    sol = solve_ivp(f, (0.0, 1.0), z.reshape(-1).double().numpy(), method='RK45', rtol=rtol, atol=atol)
    return torch.as_tensor(sol.y[:, -1], dtype=torch.float32).reshape(shape), sol.nfev


@torch.no_grad()
def straightness(model, z, n=100):
    """Liu et al.'s S: the mean over time of ||(end - start) - v(x_t, t)||^2 along the flow's
    own path, with the path computed by n Euler steps. Zero for a perfectly straight flow."""
    x, path = euler(model, z, n, keep=True)
    total = path[-1] - path[0]
    gaps = [((total - model(path[i], torch.full((1,), i / n))) ** 2).sum(1).mean() for i in range(n)]
    return float(torch.stack(gaps).mean())


def w2(a, b):
    """Wasserstein-2 distance between two equal-size point sets (exact assignment)."""
    cost = torch.cdist(a, b).pow(2).numpy()
    rows, cols = linear_sum_assignment(cost)
    return float(np.sqrt(cost[rows, cols].mean()))
