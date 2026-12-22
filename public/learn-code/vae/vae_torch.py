"""The ring VAE in PyTorch.  First the same weights, points and noise as vae_numpy.py, to check
that both compute the same loss and gradients; then four training runs that differ in one
setting each, saved for the lesson's drawings."""
import json
import math

import numpy as np
import torch
from torch import nn
from torch.distributions import Normal, kl_divergence

import vae_numpy as scratch
from vae_common import HERE, make_ring, rounded

torch.set_default_dtype(torch.float64)


class RingVAE(nn.Module):
    def __init__(self, hidden=16, start_sx=0.1):
        super().__init__()
        self.encoder = nn.Sequential(nn.Linear(2, hidden), nn.Tanh(), nn.Linear(hidden, 2))
        self.decoder = nn.Sequential(nn.Linear(1, hidden), nn.Tanh(), nn.Linear(hidden, 2))
        self.log_sx = nn.Parameter(torch.tensor(math.log(start_sx)))

    def forward(self, x, eps, beta=1.0):
        mu, log_var = self.encoder(x).unbind(dim=1)
        q = Normal(mu, torch.exp(0.5 * log_var))
        z = mu + q.scale * eps                                  # what q.rsample() does inside
        r = self.decoder(z[:, None])
        log_lik = Normal(r, torch.exp(self.log_sx)).log_prob(x).sum(dim=1)
        kl = kl_divergence(q, Normal(0.0, 1.0))
        return (-log_lik + beta * kl).mean(), log_lik.mean(), kl.mean()


def copy_weights(model, p):
    """nn.Linear stores (outputs, inputs): the transpose of the NumPy matrices."""
    with torch.no_grad():
        model.encoder[0].weight.copy_(torch.tensor(p["W1"].T)); model.encoder[0].bias.copy_(torch.tensor(p["b1"]))
        model.encoder[2].weight.copy_(torch.tensor(p["W2"].T)); model.encoder[2].bias.copy_(torch.tensor(p["b2"]))
        model.decoder[0].weight.copy_(torch.tensor(p["W3"].T)); model.decoder[0].bias.copy_(torch.tensor(p["b3"]))
        model.decoder[2].weight.copy_(torch.tensor(p["W4"].T)); model.decoder[2].bias.copy_(torch.tensor(p["b4"]))
        model.log_sx.copy_(torch.tensor(float(p["log_sx"])))


x_train, x_test = make_ring(600, seed=10), make_ring(200, seed=20)

# 1. Same state, same noise: compare loss and gradients.
p = scratch.init_params(seed=0)
eps = np.random.default_rng(2).standard_normal(100)
loss_np, grads_np, _ = scratch.loss_and_grads(p, x_train[:100], eps)
model = RingVAE()
copy_weights(model, p)
loss_t, _, _ = model(torch.tensor(x_train[:100]), torch.tensor(eps))
loss_t.backward()
pairs = [(model.encoder[0].weight.grad.T, "W1"), (model.encoder[2].weight.grad.T, "W2"),
         (model.decoder[0].weight.grad.T, "W3"), (model.decoder[2].weight.grad.T, "W4"), (model.log_sx.grad, "log_sx")]
worst = max(float(np.abs(t.numpy() - grads_np[k]).max()) for t, k in pairs)
print(f"loss: PyTorch {loss_t.item():.10f}  NumPy {loss_np:.10f}")
print(f"largest gradient difference over all weights: {worst:.1e}")


# 2. Four training runs.
def fit(beta, start_sx, seed, steps=20000):
    """Every run starts from the NumPy starting weights, with s_x set to start_sx."""
    torch.manual_seed(seed)
    net = RingVAE()
    start = scratch.init_params(seed=0)
    start["log_sx"] = np.array(math.log(start_sx))
    copy_weights(net, start)
    opt = torch.optim.Adam(net.parameters(), lr=0.002)
    data = torch.tensor(x_train)
    for _ in range(steps):
        rows = torch.randperm(len(data))[:100]
        loss, _, _ = net(data[rows], torch.randn(100), beta)
        opt.zero_grad()
        loss.backward()
        opt.step()
    return net


def as_numpy(net):
    return {"W1": net.encoder[0].weight.detach().numpy().T, "b1": net.encoder[0].bias.detach().numpy(),
            "W2": net.encoder[2].weight.detach().numpy().T, "b2": net.encoder[2].bias.detach().numpy(),
            "W3": net.decoder[0].weight.detach().numpy().T, "b3": net.decoder[0].bias.detach().numpy(),
            "W4": net.decoder[2].weight.detach().numpy().T, "b4": net.decoder[2].bias.detach().numpy(),
            "log_sx": net.log_sx.detach().numpy()}


runs = {"beta 1": (1.0, 0.1), "beta 0.2": (0.2, 0.1), "beta 4": (4.0, 0.1), "beta 1, s_x starts at 1": (1.0, 1.0)}
saved, rng = {}, np.random.default_rng(3)
print("\nrun                        test ELBO   exact log p(x)   reconstruction term   KL     s_x")
for name, (beta, start) in runs.items():
    net = fit(beta, start, seed=5)
    q = as_numpy(net)
    with torch.no_grad():
        _, rec, kl = net(torch.tensor(x_test), torch.tensor(rng.standard_normal(len(x_test))))
    elbo = np.mean([scratch.iwae_bound(q, x_test, 1, rng) for _ in range(100)])
    exact = scratch.exact_log_px(q, x_test).mean()
    print(f"{name:26s} {elbo:9.3f}   {exact:12.3f}   {rec.item():16.3f}   {kl.item():6.3f}   {math.exp(q['log_sx']):.3f}")
    mu, sigma = scratch.encode(q, x_test)
    saved[name] = {"beta": beta, "start_sx": start, "weights": {k: rounded(v, 6) for k, v in q.items()},
                   "test_mu": rounded(mu, 4), "test_sigma": rounded(sigma, 4)}

with open(HERE / "ring-models.json", "w", encoding="utf-8") as f:
    json.dump({"train": rounded(x_train, 4), "test": rounded(x_test, 4), "models": saved}, f)
print("saved ring-models.json")
