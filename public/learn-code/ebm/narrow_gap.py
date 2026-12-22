"""Does the gap between the crescents matter to score matching? The training of train_plane.py, crescents closer together."""
import numpy as np
import torch

import ebm_common
import train_plane

SEEDS = 5
print("upper crescent's share of the learned density, five seeds each")
print(f"{'':46s}training points   mean (each seed)")
for lift in (0.25, 0.0, -0.25):
    ebm_common.LIFT = lift                                          # 0.25 is the layout of train_plane.py
    points = ebm_common.crescents(20_000, np.random.default_rng(99))
    train_plane.DATA = torch.tensor(points, dtype=torch.float32)
    for rule in ("score", "denoise"):
        shares = [ebm_common.score_on_grid(train_plane.train(rule, seed)[0])[2] for seed in range(SEEDS)]
        print(f"lift {lift:5.2f}   {train_plane.RULES[rule]:30s}   {ebm_common.upper_share(points):.3f}             "
              f"{np.mean(shares):.3f} ({', '.join(f'{s:.3f}' for s in shares)})", flush=True)
