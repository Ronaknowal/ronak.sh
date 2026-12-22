"""The same ideas with torch.distributions: a base distribution and a list of transforms.

In this library a transform runs from noise to data, y = T(z), and log_abs_det_jacobian(z, y) is
log|dy/dz|. TransformedDistribution.log_prob inverts the transforms and subtracts those terms."""
import json
import math

import torch
from torch.distributions import Independent, Normal, TransformedDistribution, constraints
from torch.distributions.transforms import AffineTransform, ExpTransform, Transform

lognormal = TransformedDistribution(Normal(0.0, 1.0), [ExpTransform()])
print(f"x = exp(z): density at x = 2 is {lognormal.log_prob(torch.tensor(2.0)).exp():.4f}")
mark = TransformedDistribution(Normal(0.0, 1.0), [AffineTransform(loc=1.0, scale=2.0), ExpTransform()])
print(f"x = exp(1 + 2z): density at x = 2 is {mark.log_prob(torch.tensor(2.0)).exp():.4f}")


class CouplingTransform(Transform):
    """One trained coupling layer, written noise -> data as the library expects."""
    domain = codomain = constraints.real_vector                     # one event is a whole vector, not one number
    bijective = True

    def __init__(self, layer):
        super().__init__()
        self.keep, self.change = layer["keep"], 1 - layer["keep"]
        self.W = [torch.tensor(w, dtype=torch.float64) for w in layer["W"]]
        self.b = [torch.tensor(b, dtype=torch.float64) for b in layer["b"]]
        self.scale = layer["scale"][self.change]

    def s_and_t(self, v):
        h = torch.zeros_like(v)
        h[..., self.keep] = v[..., self.keep]
        for k in range(3):
            h = h @ self.W[k].T + self.b[k]
            h = torch.tanh(h) if k < 2 else h
        return self.scale * torch.tanh(h[..., self.change]), h[..., 2 + self.change]

    def _call(self, z):
        s, t = self.s_and_t(z)
        y = z.clone()
        y[..., self.change] = (z[..., self.change] - t) * torch.exp(-s)
        return y

    def _inverse(self, y):
        s, t = self.s_and_t(y)
        z = y.clone()
        z[..., self.change] = y[..., self.change] * torch.exp(s) + t
        return z

    def log_abs_det_jacobian(self, z, y):
        return -self.s_and_t(z)[0]                                  # noise -> data divides by e^s


saved = json.load(open("plane_flow.json"))
base = Independent(Normal(torch.zeros(2, dtype=torch.float64), 1.0), 1)
flow = TransformedDistribution(base, [CouplingTransform(l) for l in reversed(saved["layers"])], validate_args=False)
x = torch.tensor(saved["check"]["x"], dtype=torch.float64)
z = torch.tensor(saved["check"]["z"], dtype=torch.float64)
direct = -0.5 * (z @ z).item() - math.log(2 * math.pi) + saved["check"]["logdet"]
print(f"trained crescent flow at one test point: library {flow.log_prob(x).item():.3f}, our own class within {abs(flow.log_prob(x).item() - direct):.0e}")
torch.manual_seed(0)
draws = flow.sample((20_000,))
print(f"20,000 library samples: mean {[round(v, 2) for v in draws.mean(0).tolist()]}, standard deviation {[round(v, 2) for v in draws.std(0).tolist()]}")
print(f"400 crescent test points: standard deviation {[round(v, 2) for v in torch.tensor(saved['test']).std(0).tolist()]}")
