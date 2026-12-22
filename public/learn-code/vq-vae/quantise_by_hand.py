"""Vector quantisation by hand: one point, a four-row codebook, then many points at once."""
import numpy as np
import torch

from vq_common import nearest_rows

codebook = np.array([[-1.0, 0.5], [0.5, 1.0], [1.0, -0.5], [-0.5, -1.0]])
z_e = np.array([0.4, -0.1])

print("one point z_e =", z_e)
for k, row in enumerate(codebook):
    diff = z_e - row
    print(f"  row {k} {row}: difference {diff}, squared distance {diff @ diff:.2f}")
k = int(np.argmin(((z_e - codebook) ** 2).sum(1)))
print(f"nearest row: {k}, so z_q = {codebook[k]} and the code is the index {k}")

# The same rule for many points, with one matrix product.
rng = np.random.default_rng(0)
points = rng.normal(0.0, 0.8, size=(10_000, 2))
index, d2 = nearest_rows(points, codebook)
brute = ((points[:, None, :] - codebook[None]) ** 2).sum(-1).argmin(1)
print("\n10,000 random points")
print("  matrix-product rule agrees with the brute-force differences:", bool((index == brute).all()))
print("  points per row:", np.bincount(index, minlength=4).tolist())
print(f"  mean squared quantisation error: {d2.mean():.4f}")

# PyTorch: torch.cdist gives distances, argmin picks the row, indexing gathers it.
t_points, t_book = torch.tensor(points), torch.tensor(codebook)
t_index = torch.cdist(t_points, t_book).argmin(1)
print("  torch.cdist + argmin agrees:", bool((t_index.numpy() == index).all()))
print("  first three codes and their rows:", t_index[:3].tolist(), t_book[t_index[:3]].tolist())
