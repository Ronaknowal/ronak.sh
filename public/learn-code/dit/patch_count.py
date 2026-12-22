"""Patchify by hand on a 4 x 4 grid, then what the patch size does to token count and compute, for
the lesson's network and for the twelve models of the DiT paper (its Table 4)."""
import torch

from dit_core import dit_multiply_adds, patchify, unpatchify

grid = torch.arange(1, 17).reshape(1, 1, 4, 4)
print("a 4 x 4 grid with one channel:")
for row in grid[0, 0].tolist():
    print("   " + " ".join(f"{v:3d}" for v in row))
tokens = patchify(grid, 2)
print("patchified with p = 2:")
for k, row in enumerate(tokens[0].tolist(), 1):
    print(f"   token {k}: {row}")
print("unpatchify gives the grid back:", bool((unpatchify(tokens, 2, 1) == grid).all()))

print("\nthe lesson's network on an 8 x 8 digit (width 64, 4 blocks, adaLN-Zero)")
print("  p   tokens   numbers per token   million multiply-adds per call")
for p in (4, 2, 1):
    T = (8 // p) ** 2
    print(f"  {p}   {T:6d}   {p * p:17d}   {dit_multiply_adds(8, p, 64, 4) / 1e6:30.2f}")

paper = {"S": (384, 12, (0.36, 1.41, 6.06)), "B": (768, 12, (1.42, 5.56, 23.01)),
         "L": (1024, 24, (5.01, 19.70, 80.71)), "XL": (1152, 28, (7.39, 29.05, 118.64))}
print("\nthe same count for the paper's models: a 32 x 32 x 4 latent, 8 output channels (noise and variance)")
print("  model    width  blocks  tokens   counted, billion   paper's Gflops")
for name, (d, depth, table) in paper.items():
    for p, published in zip((8, 4, 2), table):
        count = dit_multiply_adds(32, p, d, depth, channels=4, out_channels=8, n_freq=128) / 1e9
        print(f"  DiT-{name + '/' + str(p):<5}{d:5d}{depth:8d}{(32 // p) ** 2:8d}{count:19.2f}{published:17.2f}")
