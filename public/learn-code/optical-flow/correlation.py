"""Compare every cell of picture 1 with every cell of picture 2, then look things up. Uses the small trained network."""
import argparse
import json

import numpy as np
import torch
from torchvision.models.optical_flow import raft_large, raft_small
from torchvision.models.optical_flow.raft import CorrBlock

from moving_scene import scene
from small_raft import CELL, load

POINTS = {"rim": (56, 24), "plain": (56, 48), "handle": (44, 80), "stones": (128, 60), "covered": (92, 48)}

if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--save", action="store_true")
    save = ap.parse_args().save
    torch.set_num_threads(4)
    s, net = scene(), load(0)
    I1, I2 = (torch.tensor(s[k] / 127.5 - 1).float()[None, None] for k in ("I1", "I2"))
    with torch.no_grad():
        sizes = net.volume(I1, I2)
        answers = net(I1, I2, 12)
    H, W = sizes[0].shape[-2:]
    print(f"picture 160 x 120 -> {W} x {H} cells of {CELL} pixels")
    print("one similarity map per cell of picture 1, at three sizes:", [tuple(c.shape) for c in sizes])

    print("--- error on the cup scene after each update (visible pixels)")
    truth, seen = s["D"], ~s["hidden"] & ~s["leaves"]
    fields = [np.zeros(truth.shape)] + [a[0].permute(1, 2, 0).numpy() for a in answers]
    print("  ".join(f"{k}: {np.linalg.norm(D - truth, axis=-1)[seen].mean():.2f}" for k, D in enumerate(fields)))

    print("--- our lookup against torchvision's")
    torch.manual_seed(0)
    F1, F2 = torch.randn(2, 1, 64, 32, 32)
    C = torch.einsum("ncij,nckl->nijkl", F1, F2) / 8
    ours = [C.reshape(1024, 1, 32, 32)]
    for _ in range(2):
        ours.append(torch.nn.functional.avg_pool2d(ours[-1], 2))
    v, u = torch.meshgrid(torch.arange(32.0), torch.arange(32.0), indexing="ij")
    at = torch.stack([u, v])[None] + 3 * torch.randn(1, 2, 32, 32)
    block = CorrBlock(num_levels=3, radius=3)
    block.build_pyramid(F1, F2)
    theirs = block.index_pyramid(at).reshape(3, 7, 7, 32, 32).transpose(1, 2)[..., 8:24, 8:24]
    mine = net.lookup(ours, at[:, 0], at[:, 1]).reshape(3, 7, 7, 32, 32)[..., 8:24, 8:24]
    for level, q in enumerate((1, 2, 4)):
        # we read at (u + 0.5) / q - 0.5; moving u by (q - 1) / 2 gives torchvision's u / q
        moved = net.lookup(ours, at[:, 0] + (q - 1) / 2, at[:, 1] + (q - 1) / 2).reshape(3, 7, 7, 32, 32)[..., 8:24, 8:24]
        print(f"copy averaged over {q}: largest difference {(mine[level] - theirs[level]).abs().max():.1e}, "
              f"when read at u / {q} like torchvision {(moved[level] - theirs[level]).abs().max():.1e}")

    print("--- how large is the volume at 1/8 size?")
    for w, h in ((1024, 436), (1920, 1080)):
        cells = (w // 8) * (h // 8)
        print(f"{w} x {h}: {cells} cells, {cells ** 2 / 1e6:.0f} million pairs, {4 * cells ** 2 / 1e9:.2f} GB in 32-bit numbers")

    print("--- the library's RAFT, random weights: shapes only")
    for build in (raft_large, raft_small):
        model = build(weights=None).eval()
        with torch.no_grad():
            out = model(torch.zeros(1, 3, 128, 160), torch.zeros(1, 3, 128, 160), num_flow_updates=3)
        print(f"{build.__name__}: {sum(p.numel() for p in model.parameters()):,} weights, returns {len(out)} fields of shape {tuple(out[-1].shape)}")

    if save:
        cells = {}
        for name, (pu, pv) in POINTS.items():
            cu, cv = round(pu / CELL), round(pv / CELL)
            m = sizes[0].reshape(H, W, H, W)[cv, cu].numpy()
            cells[name] = dict(cell=[cu, cv], map=np.round(m, 2).ravel().tolist(), true=(truth[cv * CELL, cu * CELL] / CELL).round(3).tolist(),
                               hidden=bool(s["hidden"][cv * CELL, cu * CELL]),
                               steps=[(f[cv * CELL, cu * CELL] / CELL).round(3).tolist() for f in fields])
        json.dump(dict(width=W, height=H, points=cells), open("lookup.json", "w"), separators=(",", ":"))
