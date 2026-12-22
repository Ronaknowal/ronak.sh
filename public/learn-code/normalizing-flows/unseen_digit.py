"""Does a flow notice a digit it was never shown? Train with and without that digit, then compare costs.

For each digit d and three seeds: fit on training images of the other nine, then ask how often a held-out d
costs more than a held-out image of the other nine. 1 is perfect detection, 0.5 is guessing. Three more flows
see all ten digits and show what each digit costs a flow that knows it.
"""
from concurrent.futures import ProcessPoolExecutor

import numpy as np
import torch

from flow_common import PixelLayer, RealNVP, add_noise, bits_per_pixel, digit_masks, load_digit_splits

SEEDS, NONE = 3, 10
(train, train_y), (valid, valid_y), (test, test_y) = load_digit_splits()
held, held_y = np.concatenate([valid, test]), np.concatenate([valid_y, test_y])


def costs(job):
    """Train one flow without digit `left_out` (NONE: on all ten); bits per pixel of every held-out image."""
    left_out, repeat = job
    torch.set_num_threads(1)
    seed = left_out + 100 * repeat
    keep = train[train_y != left_out]
    pixel, rng = PixelLayer(keep), np.random.default_rng(seed)
    torch.manual_seed(seed)
    flow = RealNVP(digit_masks(8, seed), 128, 0.2)
    opt = torch.optim.AdamW(flow.parameters(), lr=1e-3, weight_decay=0.01)
    for _ in range(3000):
        h, _ = pixel.forward(add_noise(keep[rng.integers(0, len(keep), 128)], rng))
        loss = -flow.log_prob(h.float()).mean()
        opt.zero_grad()
        loss.backward()
        torch.nn.utils.clip_grad_norm_(flow.parameters(), 20.0)
        opt.step()
    flow, cost = flow.double().eval(), 0.0
    with torch.no_grad():
        for i in range(4):
            h, logdet = pixel.forward(add_noise(held, np.random.default_rng(700 + i)))
            cost = cost + bits_per_pixel(logdet + flow.log_prob(h)).numpy() / 4
    return cost


def share(cost, d):
    """How often an image of digit d costs more than an image of another digit, over all pairs."""
    return (cost[held_y == d][:, None] > cost[held_y != d][None]).mean()


if __name__ == "__main__":
    jobs = [(d, r) for d in range(11) for r in range(SEEDS)]
    with ProcessPoolExecutor(3) as pool:
        cost = np.array(list(pool.map(costs, jobs))).reshape(11, SEEDS, -1)
    print(f"bits per pixel on {len(held)} held-out digits, means of {SEEDS} seeds; 'costs more' is the share of pairs")
    print("          trained without the digit                               trained on all ten")
    print("digit     the nine   the digit   costs more (each seed)           the others   the digit   costs more   rise when left out")
    shares, rises = [], []
    for d in range(10):
        own, out, known = held_y == d, cost[d], cost[NONE]
        each = [share(c, d) for c in out]
        shares.append(np.mean(each))
        rises.append(out[:, own].mean() - known[:, own].mean())
        print(f"{d:3d} {out[:, ~own].mean():14.2f} {out[:, own].mean():11.2f} {np.mean(each):12.2f} ({', '.join(f'{v:.2f}' for v in each)})"
              f" {known[:, ~own].mean():19.2f} {known[:, own].mean():11.2f} {np.mean([share(c, d) for c in known]):12.2f} {rises[-1]:+20.2f}")
    print(f"mean over the ten digits: costs more in {np.mean(shares):.2f} of pairs, rise {np.mean(rises):+.2f}")
    ones = [c[held_y == 1].mean() for c in cost[1]]
    print(f"the 1 left out, each seed: {', '.join(f'{v:.2f}' for v in ones)}, with {(held_y == 1).sum()} held-out ones")
