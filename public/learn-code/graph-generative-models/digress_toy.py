"""Discrete graph diffusion in the style of DiGress, for the toy molecules.

Forward: every atom type and every bond type (none, single, double) is resampled
independently, so that after T steps they follow the training marginals.
Reverse: a permutation-equivariant network predicts the clean atoms and bonds from a
noisy molecule; a sampler turns that prediction into one step back.
Run:  python toy_molecules.py  then  python digress_toy.py     (NumPy, PyTorch; about ten minutes on a laptop CPU)
"""
import json
import math
import numpy as np
import torch
import torch.nn as nn
import torch.nn.functional as F
from graphgen_common import from_key, is_valid

torch.manual_seed(0)
rng = np.random.default_rng(0)
T, A, B = 50, 3, 3                       # diffusion steps, atom categories, bond categories
data = json.load(open("toy-molecules.json"))
train = [from_key((tuple(a), tuple(b))) for a, b in data["train"]]
ELEMENTS = data["elements"]


def tensors(atoms, bonds):
    """One-hot atom types (n, A) and bond types (n, n, B); the diagonal is 'none'."""
    n = len(atoms)
    x = F.one_hot(torch.tensor([ELEMENTS.index(a) for a in atoms]), A).float()
    e = torch.zeros(n, n, dtype=torch.long)
    for (i, j), order in bonds.items():
        e[i, j] = e[j, i] = order
    return x, F.one_hot(e, B).float()


# ---------------------------------------------------------------- the forward process
atom_marginal = torch.zeros(A)
bond_marginal = torch.zeros(B)
for atoms, bonds in train:
    x, e = tensors(atoms, bonds)
    n = len(atoms)
    atom_marginal += x.sum(0)
    upper = torch.triu_indices(n, n, 1)
    bond_marginal += e[upper[0], upper[1]].sum(0)
atom_marginal /= atom_marginal.sum()
bond_marginal /= bond_marginal.sum()

s = 0.008
alpha_bar = torch.tensor([math.cos(0.5 * math.pi * (t / T + s) / (1 + s)) ** 2 for t in range(T + 1)])
alpha_bar = alpha_bar / alpha_bar[0]                     # alpha_bar[0] = 1: no noise yet
alpha = alpha_bar[1:] / alpha_bar[:-1]                   # alpha[t-1] belongs to step t


def Q(a, marginal):
    """Keep the category with weight a, otherwise draw it from the marginal."""
    return a * torch.eye(len(marginal)) + (1 - a) * marginal.expand(len(marginal), -1)


def Q_step(t, marginal):
    return Q(alpha[t - 1], marginal)


def Q_bar(t, marginal):
    return Q(alpha_bar[t], marginal)


# The product of the steps has the same form, with alpha_bar in place of alpha.
product = torch.eye(B)
for t in range(1, T + 1):
    product = product @ Q_step(t, bond_marginal)
    if t in (10, T):
        print(f"step {t}: largest gap between Q1...Qt and Q_bar_t = {(product - Q_bar(t, bond_marginal)).abs().max():.1e}")
print("atom marginal (C, N, O):", [round(v, 3) for v in atom_marginal.tolist()])
print("bond marginal (none, single, double):", [round(v, 3) for v in bond_marginal.tolist()])


def noisy(x, e, t):
    """Sample a noisy molecule at step t: each atom and each bond on its own."""
    px = x @ Q_bar(t, atom_marginal)
    pe = e @ Q_bar(t, bond_marginal)
    xt = F.one_hot(torch.multinomial(px, 1).squeeze(-1), A).float()
    n = e.shape[0]
    flat = torch.multinomial(pe.reshape(n * n, B), 1).view(n, n)
    flat = torch.triu(flat, 1)
    flat = flat + flat.T                                   # bonds stay symmetric, diagonal 'none'
    return xt, F.one_hot(flat, B).float()


# ---------------------------------------------------------------- the denoising network
class Layer(nn.Module):
    """Update every bond from its two atoms, then every atom from its bonds.

    Every operation is the same for all atoms or all pairs, and the sums run over all
    atoms, so renumbering the atoms renumbers the output in the same way."""
    def __init__(self, d):
        super().__init__()
        self.edge = nn.Sequential(nn.Linear(3 * d, d), nn.SiLU(), nn.Linear(d, d))
        self.node = nn.Sequential(nn.Linear(3 * d, d), nn.SiLU(), nn.Linear(d, d))

    def forward(self, h, z):
        n = h.shape[0]
        hi, hj = h.unsqueeze(1).expand(n, n, -1), h.unsqueeze(0).expand(n, n, -1)
        z = z + self.edge(torch.cat([z, hi + hj, hi * hj], -1))        # symmetric in i and j
        off = 1 - torch.eye(n).unsqueeze(-1)
        incoming = (z * off).sum(1) / max(1, n - 1)
        h = h + self.node(torch.cat([h, incoming, h.mean(0, keepdim=True).expand(n, -1)], -1))
        return h, z


class Denoiser(nn.Module):
    def __init__(self, d=64, layers=4):
        super().__init__()
        self.atom_in, self.bond_in = nn.Linear(A + 2, d), nn.Linear(B + 1, d)
        self.layers = nn.ModuleList(Layer(d) for _ in range(layers))
        self.atom_out, self.bond_out = nn.Linear(d, A), nn.Linear(d, B)

    def forward(self, xt, et, t):
        n = xt.shape[0]
        time = torch.full((n, 1), t / T)
        degree = et[..., 1:].sum((1, 2)).unsqueeze(-1) / 4        # an extra feature: bonds seen per atom
        h = self.atom_in(torch.cat([xt, time, degree], -1))
        z = self.bond_in(torch.cat([et, torch.full((n, n, 1), t / T)], -1))
        for layer in self.layers:
            h, z = layer(h, z)
        bond_logits = self.bond_out(z)
        return self.atom_out(h), (bond_logits + bond_logits.transpose(0, 1)) / 2


def loss_fn(model, atoms, bonds, lam=5.0):
    """Cross-entropy for atoms plus lam times cross-entropy for bonds (upper triangle)."""
    x, e = tensors(atoms, bonds)
    t = int(rng.integers(1, T + 1))
    xt, et = noisy(x, e, t)
    atom_logits, bond_logits = model(xt, et, t)
    n = len(atoms)
    upper = torch.triu_indices(n, n, 1)
    atom_loss = F.cross_entropy(atom_logits, x.argmax(-1))
    bond_loss = F.cross_entropy(bond_logits[upper[0], upper[1]], e[upper[0], upper[1]].argmax(-1))
    return atom_loss + lam * bond_loss


model = Denoiser()

# Equivariance check: renumber the atoms of a noisy molecule, and the prediction is renumbered.
x, e = tensors(*train[0])
xt, et = noisy(x, e, 25)
perm = torch.randperm(len(x))
a1, b1 = model(xt, et, 25)
a2, b2 = model(xt[perm], et[perm][:, perm], 25)
print(f"renumbered atoms, largest change after undoing the renumbering: "
      f"{max((a1[perm] - a2).abs().max().item(), (b1[perm][:, perm] - b2).abs().max().item()):.1e}")

optimiser = torch.optim.Adam(model.parameters(), lr=1e-3)
for step in range(1, 1201):
    batch = [train[i] for i in rng.integers(0, len(train), 16)]
    loss = sum(loss_fn(model, *m) for m in batch) / len(batch)
    optimiser.zero_grad()
    loss.backward()
    optimiser.step()
    if step % 300 == 0:
        print(f"step {step}: loss {loss.item():.3f}")


# ---------------------------------------------------------------- one step back
def step_back(p_clean, current, t, marginal):
    """p(z_{t-1} | z_t) = sum over clean c of q(z_{t-1} | z_t, c) * p_clean(c).

    q(z_{t-1} | z_t, c) is proportional to q(z_t | z_{t-1}) * q(z_{t-1} | c)."""
    likelihood = current @ Q_step(t, marginal).T          # q(z_t | z_{t-1} = k) for every k
    prior = Q_bar(t - 1, marginal)                         # row c: q(z_{t-1} | c)
    joint = likelihood.unsqueeze(-2) * prior               # (..., c, k)
    posterior = joint / joint.sum(-1, keepdim=True).clamp_min(1e-12)
    return (p_clean.unsqueeze(-1) * posterior).sum(-2)     # (..., k)


@torch.no_grad()
def sample(n):
    x = F.one_hot(torch.multinomial(atom_marginal.expand(n, -1), 1).squeeze(-1), A).float()
    upper = torch.triu(torch.multinomial(bond_marginal.expand(n * n, -1), 1).view(n, n), 1)
    e = F.one_hot(upper + upper.T, B).float()
    for t in range(T, 0, -1):
        atom_logits, bond_logits = model(x, e, t)
        px = step_back(atom_logits.softmax(-1), x, t, atom_marginal)
        pe = step_back(bond_logits.softmax(-1), e, t, bond_marginal)
        x = F.one_hot(torch.multinomial(px, 1).squeeze(-1), A).float()
        upper = torch.triu(torch.multinomial(pe.reshape(n * n, B), 1).view(n, n), 1)
        e = F.one_hot(upper + upper.T, B).float()
    atoms = [ELEMENTS[k] for k in x.argmax(-1).tolist()]
    codes = e.argmax(-1)
    bonds = {(i, j): int(codes[i, j]) for i in range(n) for j in range(i + 1, n) if codes[i, j] > 0}
    return atoms, bonds


model.eval()
sizes = [len(a) for a, _ in train]
generated = [sample(int(rng.choice(sizes))) for _ in range(500)]
valid = sum(is_valid(*m) for m in generated)
print(f"generated {len(generated)} molecules, valid {valid / len(generated):.3f}")
with open("digress-samples.json", "w") as f:
    json.dump({"samples": [[atoms, [[i, j, o] for (i, j), o in bonds.items()]] for atoms, bonds in generated],
               "atom_marginal": atom_marginal.tolist(), "bond_marginal": bond_marginal.tolist(),
               "alpha_bar": alpha_bar.tolist()}, f, separators=(",", ":"))
print("saved digress-samples.json")
