"""Train one GAN on the ring and watch its coverage, not just its losses.

Usage:  python train_ring.py --method plain --seed 0 [--steps 6000] [--save run.json]
Every 250 steps it measures 2,000 samples made from the same fixed noise, so changes between
checkpoints come from the generator, not from fresh random numbers.
"""
import argparse
import json
import time

import numpy as np
import torch

from ring_common import GAN, coverage

torch.set_num_threads(2)
parser = argparse.ArgumentParser()
parser.add_argument("--method", default="plain",
                    choices=["plain", "unrolled", "minibatch", "r1", "spectral", "two-rates"])
parser.add_argument("--seed", type=int, default=0)
parser.add_argument("--steps", type=int, default=6000)
parser.add_argument("--gamma", type=float, default=1.0)      # R1 strength
parser.add_argument("--unroll", type=int, default=5)         # look-ahead steps
parser.add_argument("--d-lr", type=float, default=None)      # discriminator learning rate (two-rates)
parser.add_argument("--lr", type=float, default=1e-3)
parser.add_argument("--save", default=None)
parser.add_argument("--grid", action="store_true", help="also save D(x) on a 25 x 25 grid at each checkpoint")
args = parser.parse_args()

gan = GAN(args.method, args.seed, lr=args.lr, d_lr=args.d_lr, gamma=args.gamma, unroll=args.unroll)
z_fixed = torch.tensor(np.random.default_rng(7).standard_normal((2000, 16)), dtype=torch.float32)
axis = np.linspace(-3, 3, 25)
grid = np.array([(x, y) for y in axis for x in axis])

history, losses, start = [], [], time.time()
for step in range(args.steps + 1):
    if step % 250 == 0:
        x = gan.samples(z_fixed)
        c = coverage(x)
        mean = np.mean(losses, 0) if losses else [None, None]
        entry = {"step": step, "covered": c["covered"], "good_share": round(c["good_share"], 4),
                 "per_mode": c["per_mode"], "loss_d": None if mean[0] is None else round(float(mean[0]), 4),
                 "loss_g": None if mean[1] is None else round(float(mean[1]), 4),
                 "samples": np.round(x[:300], 3).tolist()}
        if args.grid:
            entry["d"] = np.round(gan.d_grid(grid), 3).tolist()
        history.append(entry)
        losses = []
        print(f"step {step:5d}  modes covered {c['covered']}  good share {c['good_share']:.3f}  "
              f"good samples per mode {c['per_mode']}"
              + ("" if mean[0] is None else f"  D loss {mean[0]:.3f}  G loss {mean[1]:.3f}"))
    if step < args.steps:
        losses.append(gan.step())

seconds = time.time() - start
print(f"{args.method}, seed {args.seed}: {seconds:.0f} s on this CPU (timings vary from run to run)")
if args.save:
    with open(args.save, "w") as f:
        json.dump({"method": args.method, "seed": args.seed, "steps": args.steps, "gamma": args.gamma,
                   "unroll": args.unroll, "lr": args.lr, "d_lr": args.d_lr, "seconds": round(seconds, 1),
                   "history": history}, f)
