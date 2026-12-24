"""Do hidden layers add anything to the one-layer upscaler? Folds by photograph, q = 2.

Train one network per fold with ReLU and save the scores (needs a graphics card to be quick):
    python small_network.py --seed 0
The same, with a slope of 0.1 below zero; the weights are saved too:
    python small_network.py --seed 0 --slope 0.1
The same start and patches, but only the linear part is trained:
    python small_network.py --seed 0 --linear
Count the hidden maps that are still on, for 200 steps:
    python small_network.py --watch --seed 0 --folds 3
Compute the scores again from the saved weights:
    python small_network.py --rescore
Compare all saved scores:
    python small_network.py --table
"""
import argparse
import json
import os
import time

import numpy as np
import torch
import torch.nn as nn
import torch.nn.functional as F

from fair_baseline import FOLDS, interval, photographs, psnr, resize
from learned_layer import DAMAGES, damage, enlarge, sharper_cubic, solve, sums

Q, PATCH, BATCH = 2, 24, 16


class Upscaler(nn.Module):
    """One linear layer, as in learned_layer.py, plus three hidden layers that start by adding nothing."""

    def __init__(self, weights, slope=0):
        super().__init__()
        conv = lambda a, b, k: nn.Conv2d(a, b, k, padding=k // 2, padding_mode="replicate")
        bend = lambda: nn.LeakyReLU(slope) if slope else nn.ReLU()
        self.direct = conv(1, Q * Q, 5)
        self.hidden = nn.Sequential(conv(1, 32, 5), bend(), conv(32, 32, 3), bend(), conv(32, 32, 3), bend(), conv(32, Q * Q, 3))
        with torch.no_grad():
            self.direct.weight.copy_(torch.tensor(weights.T.reshape(Q * Q, 1, 5, 5)))
            self.direct.bias.zero_()
            self.hidden[-1].weight.zero_()
            self.hidden[-1].bias.zero_()

    def forward(self, j):
        return F.pixel_shuffle(self.direct(j) + self.hidden(j - 0.5), Q)


def health(net, pairs):
    """On a corner of each training picture: for each hidden layer, how many of its 32 maps are above zero
    somewhere, and how many take both signs (only those bend); and how much the hidden layers add, in codes."""
    z, above, both = torch.stack([small[:96, :96] for small, _ in pairs])[:, None] - 0.5, [], []
    with torch.no_grad():
        for layer in net.hidden:
            if isinstance(layer, (nn.ReLU, nn.LeakyReLU)):
                high, low = z.amax((0, 2, 3)) > 0, z.amin((0, 2, 3)) < 0
                above.append(int(high.sum()))
                both.append(int((high & low).sum()))
            z = layer(z)
        adds = float((z - z.mean((0, 2, 3), keepdim=True)).pow(2).mean().sqrt() * 255)
    return above, both, adds


def train(photos, names, kinds, seed, steps, device, linear=False, watch=False, slope=0):
    torch.manual_seed(seed)
    parts = [sums(photos[n], Q, *DAMAGES[d]) for d in kinds for n in names]
    net = Upscaler(solve(parts), slope).to(device)
    as_tensor = lambda a: torch.tensor(a / 255, dtype=torch.float32, device=device)
    pairs = [(as_tensor(damage(photos[n], Q, *DAMAGES[d], seed=3)), as_tensor(photos[n])) for d in kinds for n in names]
    adam = torch.optim.Adam((net.direct if linear else net).parameters(), 1e-3)
    guess = (lambda j: F.pixel_shuffle(net.direct(j), Q)) if linear else net
    schedule = torch.optim.lr_scheduler.CosineAnnealingLR(adam, steps)
    rng = np.random.default_rng(seed)
    for step in range(200 if watch else steps):
        small, large = [], []
        for _ in range(BATCH):
            j, i = pairs[rng.integers(len(pairs))]
            r, c = rng.integers(j.shape[0] - PATCH), rng.integers(j.shape[1] - PATCH)
            turn, flip = int(rng.integers(4)), rng.random() < 0.5
            for picture, k, out in ((j, 1, small), (i, Q, large)):
                piece = torch.rot90(picture[r * k:(r + PATCH) * k, c * k:(c + PATCH) * k], turn)
                out.append(piece.flip(1) if flip else piece)
        loss = F.mse_loss(guess(torch.stack(small)[:, None]), torch.stack(large)[:, None])
        adam.zero_grad()
        loss.backward()
        adam.step()
        schedule.step()
        if watch and step + 1 in (1, 10, 20, 50, 100, 200):
            print(f"  after {step + 1:3d} steps, maps on in hidden layers 1, 2, 3:", *health(net, pairs)[0], flush=True)
    return net, health(net, pairs)


def score(net, photo, device):
    result = {}
    for d in DAMAGES:
        j = torch.tensor(damage(photo, Q, *DAMAGES[d], seed=9) / 255, dtype=torch.float32, device=device)
        with torch.no_grad():
            result[d] = float(psnr(net(j[None, None])[0, 0].cpu().numpy() * 255.0, photo, Q))
    return result


def save(path, write):
    """Write under another name first, so that a stopped job never leaves half a file."""
    write("unfinished-" + path)
    os.replace("unfinished-" + path, path)


def run(args):
    device = args.device or ("cuda" if torch.cuda.is_available() else "cpu")
    if device == "cuda":
        torch.cuda.set_per_process_memory_fraction(0.6)
    torch.set_num_threads(4 if device == "cuda" else 1)
    photos, kinds, name = photographs(), ["shrink only"], "linear" if args.linear else "leaky" if args.slope else "clean"
    scores, state, weights, started = {}, {}, {}, time.time()
    for fold in args.folds:
        kept_out = " and ".join(FOLDS[fold])
        if args.watch:
            print(f"seed {args.seed}, slope below zero {args.slope:g}, kept out: {kept_out}")
        net, (above, both, adds) = train(photos, [n for n in photos if n not in FOLDS[fold]], kinds, args.seed, args.steps, device, args.linear, args.watch, args.slope)
        if args.watch:
            continue
        state[kept_out] = dict(above=above, both=both, adds=adds)
        weights[str(fold)] = torch.cat([p.detach().flatten() for p in net.parameters()]).cpu().numpy()
        print(f"seed {args.seed}, kept out {kept_out}: maps above zero somewhere {above}, with both signs {both}, hidden layers add {adds:.2f} codes, {time.time() - started:.0f} s", flush=True)
        for n in FOLDS[fold]:
            scores[n] = score(net, photos[n], device)
    if args.watch or args.steps != 4000 or sorted(args.folds) != list(range(5)):
        return
    record = dict(device=device, steps=args.steps, slope=args.slope, seconds=round(time.time() - started), health=state, scores=scores)
    if name == "leaky":
        save(f"network-leaky-{args.seed}.npz", lambda path: np.savez(path, **weights))
    save(f"network-{name}-{args.seed}.json", lambda path: open(path, "w").write(json.dumps(record, indent=1)))


def load(seed, fold):
    """A trained network with a slope of 0.1 below zero, from its saved weights."""
    net, numbers = Upscaler(np.zeros((25, Q * Q)), 0.1), torch.tensor(np.load(f"network-leaky-{seed}.npz")[str(fold)])
    with torch.no_grad():
        for p, part in zip(net.parameters(), numbers.split([p.numel() for p in net.parameters()])):
            p.copy_(part.reshape(p.shape))
    return net


def rescore():
    photos, largest = photographs(), 0
    for seed in range(3):
        saved = json.load(open(f"network-leaky-{seed}.json"))["scores"]
        for fold, test in enumerate(FOLDS):
            net = load(seed, fold)
            for n in test:
                again = score(net, photos[n], "cpu")
                largest = max(largest, *(abs(again[d] - saved[n][d]) for d in DAMAGES))
    print(f"scores computed again from the saved weights, on the processor: largest difference {largest:.4f} dB")


def table():
    photos = photographs()
    read = lambda name: [json.load(open(f"network-{name}-{seed}.json")) for seed in range(3)]
    linear, relu, leaky = read("linear"), read("clean"), read("leaky")
    print("q = 2, luma 0 to 255, clipped, 2 pixels cut from each border; PSNR in dB; 4000 steps, trained on shrinking only,")
    print("every photograph kept out of its own training. cubic: a = -0.75. one layer: fitted by least squares.")
    print("same, by steps: that layer trained alone on the patches of the networks, mean of 3 seeds.")
    S, rows = {n: sums(y, Q, 0, 0) for n, y in photos.items()}, {}
    for test in FOLDS:
        weights = solve([S[n] for n in photos if n not in test])
        for n in test:
            y = photos[n]
            for d in DAMAGES:
                j = damage(y, Q, *DAMAGES[d], seed=9)
                rows[d, n] = [psnr(sharper_cubic(j, *y.shape[::-1]), y, Q), psnr(enlarge(j, weights, Q), y, Q)]
                rows[d, n] += [np.mean([r["scores"][n][d] for r in linear])] + [r["scores"][n][d] for r in relu + leaky]
    for d in DAMAGES:
        values = np.array([rows[d, n] for n in photos])
        print(f"\ntested on {d}\n             cubic    one   same,      ReLU, seed         slope 0.1, seed")
        print("                   layer by steps    0      1      2       0      1      2")
        for n, v in zip([*photos, "mean"], [*values, values.mean(axis=0)]):
            print(f"  {n:9s}{v[0]:7.2f}{v[1]:7.2f}{v[2]:9.2f}  " + "".join(f"{x:7.2f}" for x in v[3:6]) + " " + "".join(f"{x:7.2f}" for x in v[6:]))
        for who, first in (("ReLU", 3), ("slope 0.1", 6)):
            for against, column in (("cubic", 0), ("one layer", 1), ("same by steps", 2)):
                gain = values[:, first:first + 3].mean(axis=1) - values[:, column]
                print("  {:10s}minus {:14s}{:+.2f} ({:+.2f} to {:+.2f}), by photograph {:+.2f} to {:+.2f}, ahead on {} of 9".format(who, against, *interval(gain), gain.min(), gain.max(), (gain > 0).sum()))
    print("\nshrink only, network minus its linear part trained alone on the same patches, mean of a group; in brackets the")
    print("largest difference over its photographs and the four kinds of damage: near zero means that the hidden layers do nothing")
    for who, runs in (("ReLU", relu), ("slope 0.1", leaky)):
        print(f"  {who:20s}" + "".join(f"           seed {s}" for s in range(3)))
        for test in FOLDS:
            cells = []
            for run_, alone in zip(runs, linear):
                gaps = [[run_["scores"][n][d] - alone["scores"][n][d] for d in DAMAGES] for n in test]
                cells.append(f"   {np.mean([g[0] for g in gaps]):+.3f} ({np.abs(gaps).max():.3f})")
            print(f"  {' and '.join(test):20s}" + "".join(cells))
    print("\nslope 0.1 at the end of training: maps of the last hidden layer that take both signs, of 32, and what the hidden layers add, in codes")
    for test in FOLDS:
        ends = [r["health"][" and ".join(test)] for r in leaky]
        print(f"  {' and '.join(test):20s}" + "".join(f"   {e['both'][2]:2d}, {e['adds']:.2f}" for e in ends))


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--seed", type=int, default=0)
    parser.add_argument("--steps", type=int, default=4000)
    parser.add_argument("--folds", type=int, nargs="+", default=list(range(5)))
    parser.add_argument("--slope", type=float, default=0, help="of the hidden layers below zero")
    parser.add_argument("--linear", action="store_true")
    parser.add_argument("--watch", action="store_true")
    parser.add_argument("--device")
    parser.add_argument("--rescore", action="store_true")
    parser.add_argument("--table", action="store_true")
    args = parser.parse_args()
    table() if args.table else rescore() if args.rescore else run(args)
