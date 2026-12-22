"""The two-layer bound of a top-down (ladder) VAE written with NumPy alone, checked against PyTorch.

Reads the seed-0 top-down model saved by hvae_digits.py and evaluates, for five test images and
one fixed set of noise values,

    bound = log p(x | z2) - KL( q(z1 | x) || N(0, I) ) - KL( q(z2 | z1, x) || p(z2 | z1) )

step by step: the deterministic upward pass, q(z1 | x), a reparameterised z1, the top-down prior
p(z2 | z1), the precision-weighted merge, a reparameterised z2, the decoder and the two KL terms.
The same computation in PyTorch, with torch.distributions and autograd, must agree; then one
gradient, through the merge, is checked by a finite difference.
Numbering: z1 is the top code, z2 the bottom code the decoder reads.
"""
import json
import math

import numpy as np
import torch
from torch.distributions import Normal, kl_divergence

from hvae_common import HERE, LOG_2PI, gaussian_kl, load_digit_splits

with open(HERE / "hvae-models.json", encoding="utf-8") as f:
    m = json.load(f)["models"]["top-down"]
W = {name: [np.array(w, dtype=np.float64) for w in m[name]] for name in ("up", "hat2", "q1", "prior2", "decoder")}
log_sx = m["log_sx"]

pixels, labels, train, val, test = load_digit_splits()
x = pixels[test[:5]]
rng = np.random.default_rng(3)
eps1, eps2 = rng.standard_normal((5, 2)), rng.standard_normal((5, 2))


def bound_numpy(W, x, eps1, eps2):
    d = np.tanh(x @ W["up"][0] + W["up"][1])                          # upward pass, 32 numbers
    q1 = np.tanh(d @ W["q1"][0] + W["q1"][1]) @ W["q1"][2] + W["q1"][3]
    m1, s1 = q1[:, :2], np.exp(0.5 * q1[:, 2:])                         # q(z1 | x)
    z1 = m1 + s1 * eps1
    p2 = np.tanh(z1 @ W["prior2"][0] + W["prior2"][1]) @ W["prior2"][2] + W["prior2"][3]
    mp, sp = p2[:, :2], np.exp(0.5 * p2[:, 2:])                         # p(z2 | z1)
    h = d @ W["hat2"][0] + W["hat2"][1]
    mh, sh = h[:, :2], np.exp(0.5 * h[:, 2:])                           # bottom-up estimate
    prec = sh ** -2 + sp ** -2
    m2, s2 = (mh * sh ** -2 + mp * sp ** -2) / prec, prec ** -0.5      # merged q(z2 | z1, x)
    z2 = m2 + s2 * eps2
    r = 1 / (1 + np.exp(-(np.tanh(z2 @ W["decoder"][0] + W["decoder"][1]) @ W["decoder"][2] + W["decoder"][3])))
    rec = -32 * LOG_2PI - 64 * log_sx - ((x - r) ** 2).sum(1) / (2 * math.exp(2 * log_sx))
    kl1 = gaussian_kl(m1, s1, 0.0, 1.0).sum(1)
    kl2 = gaussian_kl(m2, s2, mp, sp).sum(1)
    return rec, kl1, kl2, (mh, sh, mp, sp, m2, s2)


def bound_torch(T, x, eps1, eps2):
    lin = lambda v, w: v @ w[0] + w[1]
    d = torch.tanh(lin(x, T["up"]))
    m1, lv1 = lin(torch.tanh(lin(d, T["q1"][:2])), T["q1"][2:]).chunk(2, dim=1)
    q1 = Normal(m1, torch.exp(0.5 * lv1))
    z1 = q1.mean + q1.stddev * eps1
    mp, lvp = lin(torch.tanh(lin(z1, T["prior2"][:2])), T["prior2"][2:]).chunk(2, dim=1)
    p2 = Normal(mp, torch.exp(0.5 * lvp))
    mh, lvh = lin(d, T["hat2"]).chunk(2, dim=1)
    prec = torch.exp(-lvh) + torch.exp(-lvp)
    q2 = Normal((mh * torch.exp(-lvh) + mp * torch.exp(-lvp)) / prec, prec ** -0.5)
    z2 = q2.mean + q2.stddev * eps2
    r = torch.sigmoid(lin(torch.tanh(lin(z2, T["decoder"][:2])), T["decoder"][2:]))
    rec = Normal(r, math.exp(log_sx)).log_prob(x).sum(1)
    return rec, kl_divergence(q1, Normal(0.0, 1.0)).sum(1), kl_divergence(q2, p2).sum(1)


rec, kl1, kl2, (mh, sh, mp, sp, m2, s2) = bound_numpy(W, x, eps1, eps2)
print("first test image, bottom code:")
print(f"  bottom-up estimate  m_hat = {np.round(mh[0], 3)}, s_hat = {np.round(sh[0], 3)}")
print(f"  top-down prior      mu_p  = {np.round(mp[0], 3)}, s_p   = {np.round(sp[0], 3)}")
print(f"  merged q(z2|z1,x)   mean  = {np.round(m2[0], 3)}, sd    = {np.round(s2[0], 3)}")
print("\nper image      reconstruction   KL top   KL bottom    bound")
for i in range(5):
    print(f"  {i}  (a {labels[test[i]]})    {rec[i]:9.3f}    {kl1[i]:6.3f}    {kl2[i]:6.3f}    {rec[i] - kl1[i] - kl2[i]:8.3f}")

T = {k: [torch.tensor(w, dtype=torch.float64, requires_grad=True) for w in v] for k, v in W.items()}
tx, te1, te2 = (torch.tensor(a, dtype=torch.float64) for a in (x, eps1, eps2))
trec, tkl1, tkl2 = bound_torch(T, tx, te1, te2)
diff = max(np.abs(trec.detach().numpy() - rec).max(), np.abs(tkl1.detach().numpy() - kl1).max(), np.abs(tkl2.detach().numpy() - kl2).max())
print(f"\nNumPy against PyTorch, largest difference in any term: {diff:.1e}")

# gradient of the summed bound with respect to the bias of the bottom-up estimate's mean, first number
total = (trec - tkl1 - tkl2).sum()
total.backward()
auto = T["hat2"][1].grad[0].item()
h = 1e-6
Wp = {k: [w.copy() for w in v] for k, v in W.items()}; Wp["hat2"][1][0] += h
Wm = {k: [w.copy() for w in v] for k, v in W.items()}; Wm["hat2"][1][0] -= h
f = lambda Wx: sum(a.sum() * s for a, s in zip(bound_numpy(Wx, x, eps1, eps2)[:3], (1, -1, -1)))
numeric = (f(Wp) - f(Wm)) / (2 * h)
print(f"d bound / d (estimate bias, first number): autograd {auto:.6f}, finite difference {numeric:.6f}")
