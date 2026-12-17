"""The power iteration in ring_common.py against an exact SVD and PyTorch's own spectral_norm.

A weight matrix W stretches some input directions more than others; its spectral norm sigma(W)
is the largest stretch. Dividing W by sigma(W) caps how fast that layer's output can change.
"""
import torch
import torch.nn.functional as F

torch.manual_seed(0)
layer = torch.nn.Linear(2, 128)                  # the discriminator's first layer: 128 x 2 weights
W = layer.weight.detach().clone()
exact = torch.linalg.matrix_norm(W, ord=2).item()
print(f"exact largest singular value (SVD): {exact:.6f}")

# our route: one power-iteration step per call, reusing u from the call before
u = F.normalize(torch.randn(128), dim=0)
print("call   our estimate   PyTorch's estimate")
plain = torch.nn.Linear(2, 128)
with torch.no_grad():
    plain.weight.copy_(W)                         # the same weights, then PyTorch's parametrization
sn_layer = torch.nn.utils.parametrizations.spectral_norm(plain)
for call in range(1, 6):
    v = F.normalize(W.t() @ u, dim=0)
    u = F.normalize(W @ v, dim=0)
    ours = (u @ W @ v).item()
    normalized = sn_layer.weight                  # each access in training mode runs one power step
    theirs = (W.norm() / normalized.norm()).item()   # W / sigma has the same direction, so the ratio is sigma
    print(f"{call:4d}   {ours:12.6f}   {theirs:12.6f}")

with torch.no_grad():
    W_sn = W / ours
print(f"\nafter normalising, the largest singular value is {torch.linalg.matrix_norm(W_sn, ord=2).item():.6f}")
print(f"largest difference between our normalised W and PyTorch's: "
      f"{(W_sn - sn_layer.weight.detach()).abs().max().item():.2e}")
