"""One network, two losses. Usage: train_pose.py LOSS RATE SEED [STEPS]   with LOSS = map or point.
Prints validation numbers only; `score_pose.py` reads the test pictures, once."""
import sys
import time
from pathlib import Path

import numpy as np
import torch
import torch.nn as nn

import figures

CELL, GRID, WIDTH = 4, 24, 6.0  # a 24 x 24 map, one cell per 4 pixels; bump 6 pixels wide (one standard deviation)
OUT = Path(__file__).parent / "runs"
centres = (torch.arange(GRID) + .5) * CELL


class PoseNet(nn.Module):
    """96 x 96 picture -> 13 maps of 24 x 24 numbers. Both losses use exactly this network."""
    def __init__(self):
        super().__init__()
        down = lambda i, o, s: [nn.Conv2d(i, o, 3, s, 1, bias=False), nn.BatchNorm2d(o), nn.ReLU()]
        self.net = nn.Sequential(*down(1, 16, 2), *down(16, 32, 2), *down(32, 64, 2), *down(64, 96, 2), *down(96, 96, 1),
                                 nn.ConvTranspose2d(96, 64, 4, 2, 1), nn.ReLU(), nn.ConvTranspose2d(64, 48, 4, 2, 1), nn.ReLU(),
                                 nn.Conv2d(48, 13, 1))

    def forward(self, pictures):
        return self.net(pictures[:, None].float() / 255 - .5)


def bumps(joints):
    c = centres.to(joints.device)
    d2 = (c[None, None, None, :] - joints[:, :, None, None, 0]) ** 2 + (c[None, None, :, None] - joints[:, :, None, None, 1]) ** 2
    return torch.exp(-d2 / (2 * WIDTH ** 2))


def weights(maps):
    """softmax over the cells: 576 shares that add up to 1"""
    return maps.flatten(2).softmax(-1).view_as(maps)


def average(share):
    c = centres.to(share.device)
    return torch.stack([(share.sum(2) * c).sum(-1), (share.sum(3) * c).sum(-1)], -1)


def loss(kind, maps, joints):
    if kind == "map":
        return 100 * ((maps - bumps(joints)) ** 2).mean()
    return ((average(weights(maps)) - joints) ** 2).mean() / 100


def highest(maps):
    k = maps.flatten(2).argmax(-1)
    return k // GRID, k % GRID


def fitted_peak(maps):
    """Fit a bump through the highest cell and its two neighbours, on each axis."""
    row, col = highest(maps)
    n, j = torch.meshgrid(torch.arange(len(maps)), torch.arange(maps.shape[1]), indexing="ij")
    r, c, log = row.clamp(1, GRID - 2), col.clamp(1, GRID - 2), maps.clamp_min(1e-3).log()
    at = lambda dr, dc: log[n, j, r + dr, c + dc]
    shift = lambda a, b: (.5 * (a - b) / (2 * at(0, 0) - a - b).clamp_min(1e-3)).clamp(-.5, .5)
    return torch.stack([(c + .5 + shift(at(0, 1), at(0, -1))) * CELL, (r + .5 + shift(at(1, 0), at(-1, 0))) * CELL], -1)


def predict(model, pictures, device="cpu"):
    model.eval()
    with torch.no_grad():
        return torch.cat([model(torch.as_tensor(pictures[i:i + 200]).to(device)).cpu() for i in range(0, len(pictures), 200)])


def answer(kind, maps):
    return (fitted_peak(maps) if kind == "map" else average(weights(maps))).numpy()


def main(kind, rate, seed, steps):
    device = "cuda" if torch.cuda.is_available() else "cpu"
    if device == "cuda":
        torch.cuda.set_per_process_memory_fraction(.6)
    else:
        torch.set_num_threads(4)
    n = 20000 if steps >= 1000 else 2000
    img, joints = (torch.as_tensor(v).to(device) for v in figures.pictures(101, n)[:2])
    joints = joints.float()
    torch.manual_seed(seed)
    model = PoseNet().to(device)
    optimiser = torch.optim.Adam(model.parameters(), rate)
    schedule = torch.optim.lr_scheduler.OneCycleLR(optimiser, rate, total_steps=steps)
    order, start = np.random.default_rng(seed), time.time()
    for step in range(steps):
        rows = torch.as_tensor(order.integers(0, n, 64)).to(device)
        value = loss(kind, model(img[rows]), joints[rows])
        optimiser.zero_grad(); value.backward(); optimiser.step(); schedule.step()
    took = time.time() - start
    v_img, v_joints, flags, _, covered = figures.pictures(102, 2000)
    error = np.linalg.norm(answer(kind, predict(model, v_img, device)) - v_joints, axis=-1)
    clear = ~covered[:, None] & (flags == 2)
    wrists = np.r_[error[:, 5][clear[:, 5]], error[:, 6][clear[:, 6]]]
    print(f"{kind:5s} rate {rate:g} seed {seed} steps {steps}: {sum(p.numel() for p in model.parameters())} weights, {device}, {took:.0f} s"
          f" | validation, head and joint visible: mean {error[clear].mean():.2f}, wrists median {np.median(wrists):.2f} pixels", flush=True)
    OUT.mkdir(exist_ok=True)
    name = OUT / f"{kind}-{rate:g}-{seed}-{steps}.pt"
    torch.save(model.cpu().state_dict(), name.with_suffix(".tmp"))
    name.with_suffix(".tmp").replace(name)


if __name__ == "__main__":
    if len(sys.argv) < 4:
        sys.exit(__doc__)
    main(sys.argv[1], float(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4]) if len(sys.argv) > 4 else 3000)
