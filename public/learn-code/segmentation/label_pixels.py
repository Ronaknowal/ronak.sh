"""Train a small encoder-decoder to give every pixel of a drawn table a class.

python label_pixels.py                      a short run: 200 scenes, 300 steps
python label_pixels.py --scenes 1000 --steps 1500 --set 11 --seed 1      one of the runs in the lesson
"""
import argparse
import json
import os
import time

import numpy as np
import torch
import torch.nn.functional as F
from torch import nn

from scenes import CLASSES, IGNORE, make
from scores import boundary_counts, confusion, overlap

K = len(CLASSES)


def pair(a, b):
    return nn.Sequential(nn.Conv2d(a, b, 3, padding=1, bias=False), nn.BatchNorm2d(b), nn.ReLU(),
                         nn.Conv2d(b, b, 3, padding=1, bias=False), nn.BatchNorm2d(b), nn.ReLU())


class EncoderDecoder(nn.Module):
    """Halve four times, grow back four times. With skips=False the copied maps are replaced by zeros."""

    def __init__(self, widths=(16, 32, 48, 64, 96), skips=True):
        super().__init__()
        self.skips = skips
        self.down = nn.ModuleList(pair(a, b) for a, b in zip((3,) + widths, widths))
        self.up = nn.ModuleList(pair(deep + fine, fine) for deep, fine in zip(widths[:0:-1], widths[-2::-1]))
        self.last = nn.Conv2d(widths[0], K, 1)

    def forward(self, x):                                      # x: [N, 3, H, W], H and W multiples of 16
        copies = []
        for i, block in enumerate(self.down):
            x = block(x if i == 0 else F.max_pool2d(x, 2))
            copies.append(x)
        for block, fine in zip(self.up, copies[-2::-1]):
            coarse = F.interpolate(x, scale_factor=2, mode="bilinear", align_corners=False)
            x = block(torch.cat([coarse, fine if self.skips else torch.zeros_like(fine)], 1))
        return self.last(x)                                    # one score per class and pixel: [N, K, H, W]


def dice_loss(z, y, smooth=1.0):
    """1 - soft Dice, with the plain sum of p below the line; sums run over the batch, then classes are averaged."""
    seen = y != IGNORE
    p = z.softmax(1).movedim(1, -1)[seen]                      # [pixels, K]
    t = F.one_hot(y[seen], K).float()
    return 1 - ((2 * (p * t).sum(0) + smooth) / (p.sum(0) + t.sum(0) + smooth)).mean()


def tensor(X):
    return torch.from_numpy(X).movedim(-1, 1).float() / 255 - 0.5


def train(X, Y, args, device):
    torch.manual_seed(args.seed)
    net = EncoderDecoder(skips=not args.no_skips).to(device)
    opt = torch.optim.AdamW(net.parameters(), lr=args.lr, weight_decay=1e-4)
    plan = torch.optim.lr_scheduler.OneCycleLR(opt, args.lr, total_steps=args.steps, pct_start=0.1)
    order, X, Y = torch.Generator().manual_seed(args.seed), tensor(X), torch.from_numpy(Y).long()
    for step in range(args.steps):
        i = torch.randint(len(X), (16,), generator=order)
        turn, mirror = torch.randint(4, (1,), generator=order).item(), torch.randint(2, (1,), generator=order).item()
        x, y = torch.rot90(X[i], turn, (2, 3)), torch.rot90(Y[i], turn, (1, 2))    # picture and map move together
        if mirror:
            x, y = x.flip(3), y.flip(2)
        z = net(x.to(device))
        y = y.to(device)
        loss = F.cross_entropy(z, y, ignore_index=IGNORE)
        if args.dice:
            loss = loss + dice_loss(z, y)
        opt.zero_grad()
        loss.backward()
        opt.step()
        plan.step()
    return net.eval()


@torch.no_grad()
def predict(net, X, device):
    return np.concatenate([net(tensor(X[i:i + 25]).to(device)).argmax(1).cpu().numpy().astype(np.uint8)
                           for i in range(0, len(X), 25)])


def per_scene(Y, P, d=2):
    """The counts every score is made of, one row per scene, so that scenes can be resampled later."""
    return (np.stack([confusion(y, p, K) for y, p in zip(Y, P)]),
            np.stack([boundary_counts(y, p, K, d) for y, p in zip(Y, P)]))


def report(Y, P):
    m, b = per_scene(Y, P)
    m, b = m.sum(0), b.sum(0)
    iou, edge = overlap(m)[0], b[:, 0] / b[:, 1]
    return {"accuracy": np.trace(m) / m.sum(), "mask IoU": dict(zip(CLASSES, iou)), "mean mask IoU": iou.mean(),
            "boundary IoU, 2 pixels": dict(zip(CLASSES, edge)), "mean boundary IoU": edge.mean()}


def scenes(n, seed, folder):
    """Draw once, keep the arrays."""
    file = os.path.join(folder, f"scenes-{seed}-{n}.npz")
    if not os.path.exists(file):
        os.makedirs(folder, exist_ok=True)
        X, Y, ids = make(n, seed)
        np.savez_compressed(file, X=X, Y=Y, ids=ids)
    d = np.load(file)
    return d["X"], d["Y"], d["ids"]


if __name__ == "__main__":
    a = argparse.ArgumentParser()
    a.add_argument("--scenes", type=int, default=200)
    a.add_argument("--steps", type=int, default=300)
    a.add_argument("--set", type=int, default=1, help="seed of the training scenes")
    a.add_argument("--seed", type=int, default=1, help="seed of the network and of the batches")
    a.add_argument("--lr", type=float, default=0.003)
    a.add_argument("--no-skips", action="store_true")
    a.add_argument("--dice", action="store_true", help="add the Dice loss to cross-entropy")
    a.add_argument("--check", type=int, default=100, help="how many validation scenes (seed 2)")
    a.add_argument("--folder", default="scene-cache")
    a.add_argument("--save", help="write weights and scores under this name")
    args = a.parse_args()
    torch.set_num_threads(4)
    device = "cuda" if torch.cuda.is_available() else "cpu"
    if device == "cuda":
        torch.cuda.set_per_process_memory_fraction(0.6)
    X, Y, _ = scenes(args.scenes, args.set, args.folder)
    Xv, Yv, _ = scenes(args.check, 2, args.folder)
    start = time.time()
    net = train(X, Y, args, device)
    seconds = time.time() - start
    r = report(Yv, predict(net, Xv, device))
    print(f"skips {not args.no_skips}, loss cross-entropy{' + Dice' if args.dice else ''}, learning rate {args.lr}, "
          f"{args.scenes} scenes, {args.steps} steps, {sum(p.numel() for p in net.parameters()):,} parameters")
    print(f"trained on {device} in {seconds:.0f} s; checked on {args.check} validation scenes")
    for name, value in r.items():
        print(f"{name:24s}", "  ".join(f"{k} {v:.3f}" for k, v in value.items()) if isinstance(value, dict) else f"{value:.3f}")
    if args.save:
        torch.save(net.state_dict(), args.save + ".pt")
        with open(args.save + ".json", "w") as f:
            json.dump({"args": vars(args), "device": device, "seconds": seconds, "validation": r}, f, indent=1)
