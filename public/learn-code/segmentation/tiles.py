"""Answer a large picture in tiles: where the seams come from, and what a margin removes."""
import os

import numpy as np
import torch
import torch.nn.functional as F


def averages(row, times=4):
    """Four 3-wide averages; missing neighbours count as 0. Each output has seen 9 input cells."""
    x, k = torch.tensor(row, dtype=torch.float64)[None, None], torch.ones(1, 1, 3, dtype=torch.float64) / 3
    for _ in range(times):
        x = F.conv1d(x, k, padding=1)
    return x[0, 0].numpy()


def in_tiles(net, x, size, margin):
    """Run net on tiles of size + 2 margin, keep the middle `size`. x: [1, C, H, W]."""
    H, W = x.shape[-2:]
    out = None
    for r in range(0, H, size):
        for c in range(0, W, size):
            r0, c0 = max(0, r - margin), max(0, c - margin)
            z = net(x[..., r0:min(H, r + size + margin), c0:min(W, c + size + margin)])
            z = z[..., r - r0:r - r0 + size, c - c0:c - c0 + size]
            if out is None:
                out = z.new_zeros(1, z.shape[1], H, W)
            out[..., r:r + size, c:c + size] = z
    return out


if __name__ == "__main__":
    row = np.random.default_rng(0).uniform(0, 1, 32)
    whole = averages(row)
    for margin in (0, 3, 4):
        halves = np.r_[averages(row[:16 + margin])[:16], averages(row[16 - margin:])[margin:]]
        wrong = np.flatnonzero(abs(whole - halves) > 1e-12)
        print(f"margin {margin}: cells that change:", " ".join(map(str, wrong)) if len(wrong) else "none")

    weights = "runs/skips-1.pt"
    if os.path.exists(weights):
        from label_pixels import EncoderDecoder, K, tensor
        from scenes import IGNORE, make
        from scores import confusion, overlap
        torch.set_num_threads(4)
        device = "cuda" if torch.cuda.is_available() else "cpu"
        net = EncoderDecoder()
        net.load_state_dict(torch.load(weights, map_location="cpu", weights_only=True))
        net = net.to(device).eval()
        X, Y, _ = make(40, seed=9, side=384, count=(18, 30))
        steps = np.arange(384)
        close = np.minimum(steps % 128, 127 - steps % 128) < 8
        close &= (steps >= 8) & (steps < 376)                  # the picture's own border is not a seam
        near = close[:, None] | close[None]
        print("\n40 pictures of 384 x 384, cut into nine tiles of 128 x 128")
        with torch.no_grad():
            full = [net(tensor(x[None]).to(device)).argmax(1)[0].cpu().numpy() for x in X]
            rows = [("whole picture", full)] + [(f"margin {g}", [in_tiles(net, tensor(x[None]).to(device), 128, g).argmax(1)[0].cpu().numpy() for x in X]) for g in (0, 16, 32, 64)]
        for name, P in rows:
            changed = np.mean([(p != f)[y != IGNORE].mean() for p, f, y in zip(P, full, Y)])
            at = [overlap(sum(confusion(y[w], p[w], K) for y, p in zip(Y, P)))[0].mean() for w in (near, ~near)]
            print(f"{name:14s} pixels that differ from the whole picture's answer {changed:.4f}   "
                  f"mean IoU within 8 pixels of a seam {at[0]:.3f}, elsewhere {at[1]:.3f}")
