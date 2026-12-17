"""The same GAN in PyTorch, and a check that it takes the same steps as gan_numpy.py.

The PyTorch route uses nn.Sequential networks, BCEWithLogitsLoss and torch.optim.Adam.
Three settings carry the meaning of Algorithm 1:
  - fake.detach() in the discriminator step, so that step does not reach the generator;
  - target 1 for generated samples in the generator step: the non-saturating loss;
  - zero_grad() on the optimizer whose step comes next, because the generator's
    backward pass also leaves gradients in the discriminator's parameters.
The networks start from the NumPy programme's initial weights and see the same mini-batches.
"""
import numpy as np
import torch
from torch import nn

from museum_common import Adam, TinyNet, load_visits, sigmoid

torch.set_default_dtype(torch.float64)
data = load_visits()
train = np.array(data["train"])
m = 64


def numpy_start():
    """Rebuild the NumPy programme's starting state and its random number stream."""
    rng = np.random.default_rng(0)
    G = TinyNet(rng, in_scale=1.0, out_scale=0.5)
    G.b2 += 2.6
    D = TinyNet(rng, in_scale=1.0, out_scale=0.5)
    z_show = rng.standard_normal((400, 1))        # the fixed picture noise drawn next in gan_numpy.py
    return rng, G, D, z_show


def as_torch(net):
    layer = nn.Sequential(nn.Linear(1, 16), nn.Tanh(), nn.Linear(16, 1))
    with torch.no_grad():
        layer[0].weight.copy_(torch.from_numpy(net.W1.T))   # NumPy keeps W1 as (1, 16); Linear stores (16, 1)
        layer[0].bias.copy_(torch.from_numpy(net.b1))
        layer[2].weight.copy_(torch.from_numpy(net.W2.T))
        layer[2].bias.copy_(torch.from_numpy(net.b2))
    return layer


rng, G_np, D_np, z_np = numpy_start()
G, D = as_torch(G_np), as_torch(D_np)
opt_g = torch.optim.Adam(G.parameters(), lr=2e-3, betas=(0.5, 0.999))
opt_d = torch.optim.Adam(D.parameters(), lr=2e-3, betas=(0.5, 0.999))
bce = nn.BCEWithLogitsLoss()                      # mean over the batch of -[y log s(a) + (1 - y) log(1 - s(a))]
ones, zeros = torch.ones(m, 1), torch.zeros(m, 1)


def batches():
    """Draw real visits and noise in the same order as gan_numpy.py."""
    real = train[rng.integers(0, len(train), m)][:, None]
    z_d = rng.standard_normal((m, 1))
    z_g = rng.standard_normal((m, 1))
    return torch.from_numpy(real), torch.from_numpy(z_d), torch.from_numpy(z_g)


def train_step(real, z_d, z_g):
    opt_d.zero_grad()
    fake = G(z_d).detach()
    loss_d = bce(D(real), ones) + bce(D(fake), zeros)
    loss_d.backward()
    opt_d.step()

    opt_g.zero_grad()
    loss_g = bce(D(G(z_g)), ones)                 # non-saturating: -mean log D(G(z))
    loss_g.backward()                             # also fills D's .grad; the next opt_d.zero_grad() clears it
    opt_g.step()
    return loss_d.item(), loss_g.item()


# The NumPy route for one step, written out again so both routes see identical inputs.
opt_g_np, opt_d_np = Adam(G_np.params(), lr=2e-3), Adam(D_np.params(), lr=2e-3)


def numpy_step(real, z_d, z_g):
    real, z_d, z_g = real.numpy(), z_d.numpy(), z_g.numpy()
    fake = G_np.forward(z_d)
    a_real = D_np.forward(real)
    g_real, _ = D_np.backward((sigmoid(a_real) - 1) / m)
    a_fake = D_np.forward(fake)
    g_fake, _ = D_np.backward(sigmoid(a_fake) / m)
    opt_d_np.step([a + b for a, b in zip(g_real, g_fake)])
    a = D_np.forward(G_np.forward(z_g))
    _, dx = D_np.backward((sigmoid(a) - 1) / m)
    g_g, _ = G_np.backward(dx)
    opt_g_np.step(g_g)


def largest_gap():
    pairs = [(G_np.W1, G[0].weight.T), (G_np.W2, G[2].weight.T), (D_np.W1, D[0].weight.T), (D_np.W2, D[2].weight.T),
             (G_np.b1, G[0].bias), (G_np.b2, G[2].bias), (D_np.b1, D[0].bias), (D_np.b2, D[2].bias)]
    return max(float(np.max(np.abs(a - b.detach().numpy()))) for a, b in pairs)


z_show = torch.from_numpy(z_np)
for step in range(1, 3001):
    real, z_d, z_g = batches()
    loss_d, loss_g = train_step(real, z_d, z_g)
    numpy_step(real, z_d, z_g)
    if step in (1, 10, 100, 1000, 3000):
        with torch.no_grad():
            x_t = G(z_show).numpy()[:, 0]
        x_n = G_np.forward(z_show.numpy())[:, 0]
        print(f"after {step:4d} steps: largest parameter gap {largest_gap():.1e}, "
              f"largest sample gap {np.max(np.abs(x_t - x_n)):.1e} h, D loss {loss_d:.4f}")

with torch.no_grad():
    x = G(z_show).numpy()[:, 0]
print(f"PyTorch generator after 3000 steps: share of tours {np.mean(x > 1.3):.2f}, mean {x.mean():.3f} h")
print("torch", torch.__version__)
