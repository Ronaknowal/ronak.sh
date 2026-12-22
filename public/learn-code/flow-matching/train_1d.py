"""Train a velocity network on 4,000 points of the two-bump data by conditional flow
matching, and compare it with the exact velocity field.

Part 1 checks that the loss we can compute (against pair velocities x - z) and the loss
we would like (against the exact field u) differ by a constant that does not depend on
the network. Part 2 compares the trained network with the exact field. Part 3 samples.
Time runs from t = 0 (noise) to t = 1 (data).
"""
import numpy as np
import torch

from fm_1d import density, draw, euler as euler_np, share_below_zero, velocity, w1_to_data
from fm_core import VelocityNet, cfm_loss, euler, train

torch.manual_seed(0)
data = torch.tensor(draw(4000, np.random.default_rng(0)), dtype=torch.float32)[:, None]

# a large fixed evaluation set of pairs (fresh data points, noise, times)
g = torch.Generator().manual_seed(1)
x_ev = torch.tensor(draw(200000, np.random.default_rng(1)), dtype=torch.float32)[:, None]
z_ev = torch.randn(x_ev.shape, generator=g)
t_ev = torch.rand(len(x_ev), generator=g)
xt_ev = (1 - t_ev[:, None]) * z_ev + t_ev[:, None] * x_ev
# the exact field at every evaluation point (t varies from point to point)
u_ev = torch.tensor(velocity(xt_ev[:, 0].double().numpy(), t_ev.double().numpy()[:, None]), dtype=torch.float32)[:, None]


def losses(model):
    with torch.no_grad():
        l_cfm = cfm_loss(model, z_ev, x_ev, t_ev).item()
        l_fm = ((model(xt_ev, t_ev) - u_ev) ** 2).mean().item()
    return l_cfm, l_fm


print('Part 1: the pair loss and the field loss during training (the same 200,000 evaluation pairs)')
print('  Adam steps   pair loss L_CFM   field loss L_FM   difference')
model = VelocityNet(1, hidden=64)
done = 0
for target in [0, 100, 500, 2000, 6000]:
    if target > done:
        train(model, data, target - done, seed=target)   # resumed in chunks, a fresh optimiser each time
        done = target
    l_cfm, l_fm = losses(model)
    print(f'{done:12d} {l_cfm:17.4f} {l_fm:17.4f} {l_cfm - l_fm:12.4f}')

print('\nPart 2: trained network against the exact field, root-mean-square gap at 20,000 points x_t')
print('     t   all points   the 5% of points where p_t is lowest')
rng = np.random.default_rng(2)
for t in [0.1, 0.5, 0.9]:
    pts = (1 - t) * rng.standard_normal(20000) + t * draw(20000, rng)
    with torch.no_grad():
        learned = model(torch.tensor(pts, dtype=torch.float32)[:, None], torch.full((1,), t)).numpy()[:, 0]
    gap = (learned - velocity(pts, t)) ** 2
    sparse = density(pts, t) <= np.quantile(density(pts, t), 0.05)
    print(f'{t:6.1f} {np.sqrt(gap.mean()):12.3f} {np.sqrt(gap[sparse].mean()):24.3f}')

print('\nPart 3: 20,000 samples, the same noise for both fields')
print('  Euler steps N     exact field: below 0, W1       trained network: below 0, W1')
z = torch.randn(20000, 1, generator=torch.Generator().manual_seed(3))
for n in [2, 5, 20, 100]:
    a = euler_np(velocity, z[:, 0].numpy().astype(float), n)
    b = euler(model, z, n)[:, 0].numpy()
    print(f'{n:15d} {share_below_zero(a):17.3f} {w1_to_data(a):8.4f} {share_below_zero(b):22.3f} {w1_to_data(b):8.4f}')
