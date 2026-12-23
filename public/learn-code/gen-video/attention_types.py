"""Which tokens may a token read? Four rules for a clip of 4 latent frames with 4 x 4 tokens each.

  full      every token of the clip
  causal    every token of its own frame and of earlier frames
  window    every token of frames at most 1 away
  turns     odd blocks: its own frame; even blocks: its own place in every frame
"""
import torch
from torch.nn import functional as F

FRAMES, GRID = 4, 4
N = FRAMES * GRID * GRID
f, r, c = (a.reshape(-1) for a in torch.meshgrid(torch.arange(FRAMES), torch.arange(GRID), torch.arange(GRID), indexing="ij"))
near = lambda a: (a[:, None] - a[None, :]).abs() <= 1
same = lambda a: a[:, None] == a[None, :]

# rules[name] lists the masks of the blocks, repeated in turn; mask[i, j] says that token i reads token j
rules = {"full": [torch.ones(N, N, dtype=torch.bool)],
         "causal": [f[None, :] <= f[:, None]],
         "window": [near(f)],
         "turns": [same(f), same(r) & same(c)]}


def reach(masks, blocks):
    """After several blocks: reached[i, j] says that token i can depend on token j."""
    now = torch.eye(N, dtype=torch.bool)
    for k in range(blocks):
        now = (masks[k % len(masks)].float() @ now.float()) > 0
    return now


if __name__ == "__main__":
    me = 1 * GRID * GRID + 1 * GRID + 1                         # frame 2, row 2, column 2
    print("tokens that the token in frame 2, row 2, column 2 can depend on, of", N)
    print("rule      after 1 block   2 blocks   3 blocks   pairs compared per block")
    for name, masks in rules.items():
        counts = [int(reach(masks, b)[me].sum()) for b in (1, 2, 3)]
        pairs = " and ".join(f"{int(m.sum()):,}" for m in masks)
        print(f"{name:<9} {counts[0]:>13} {counts[1]:>10} {counts[2]:>10}   {pairs}")

    # taking turns is attention with a mask, but reshaping never computes the masked pairs
    torch.manual_seed(0)
    h = torch.randn(1, N, 8)
    masked = F.scaled_dot_product_attention(h, h, h, attn_mask=rules["turns"][1])
    lists = h.reshape(FRAMES, GRID * GRID, 8).transpose(0, 1)   # 16 places, each a list of 4 frames
    direct = F.scaled_dot_product_attention(lists, lists, lists).transpose(0, 1).reshape(1, N, 8)
    print("\nattention along time: masked and reshaped give the same tokens:", bool(torch.allclose(masked, direct, atol=1e-6)))
