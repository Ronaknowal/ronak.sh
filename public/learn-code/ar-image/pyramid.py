"""A picture written coarse to fine: whole-number maps of size 1, 2, 4 and 8 that add up to it.

This is the residual idea of VAR's tokenizer without its networks. Each map holds the rounded
averages of what the coarser maps left over; the last map holds the rest exactly, so nothing is lost.
"""
import torch
import torch.nn.functional as F

from ar_common import load_digit_splits

SIZES = (1, 2, 4, 8)
OFFSET = 16                                                     # a token is a whole number -16..16, stored as 0..32


def enlarge(small, side):
    return small.repeat_interleave(side // small.shape[-1], -1).repeat_interleave(side // small.shape[-1], -2)


def encode(pictures, sizes=SIZES):
    """(n, side, side) whole numbers -> one map per size."""
    left_over, maps = pictures.clone(), []
    for size in sizes:
        average = F.adaptive_avg_pool2d(left_over[:, None].double(), size)[:, 0]
        r = torch.floor(average + 0.5).long()                   # halves are rounded up
        maps.append(r)
        left_over = left_over - enlarge(r, pictures.shape[-1])
    return maps


def decode(maps):
    """Add the enlarged maps, coarse to fine; returns every partial sum."""
    total, stages = 0, []
    for r in maps:
        total = total + enlarge(r, maps[-1].shape[-1])
        stages.append(total)
    return stages


def to_tokens(pictures):
    return torch.cat([m.flatten(1) for m in encode(pictures.view(-1, 8, 8))], 1) + OFFSET


def to_maps(tokens):
    parts = torch.split(tokens - OFFSET, [s * s for s in SIZES], dim=1)
    return [p.view(-1, s, s) for p, s in zip(parts, SIZES)]


if __name__ == "__main__":
    small = torch.tensor([[[8, 6, 0, 0], [6, 4, 0, 2], [8, 8, 0, 0], [8, 8, 0, 0]]])
    print("a 4 x 4 picture in three maps")
    for r, total in zip(encode(small, (1, 2, 4)), decode(encode(small, (1, 2, 4)))):
        print("  map", r[0].tolist(), "\n     sum so far", total[0].tolist())

    (train, _), _, (test, _) = load_digit_splits()
    pictures = test.view(-1, 8, 8)
    maps = encode(pictures)
    print("\n271 test digits: error left after each map (root mean square, in grey levels), and tokens used so far")
    used = 0
    for size, r, total in zip(SIZES, maps, decode(maps)):
        used += size * size
        error = (pictures - total).double().pow(2).mean().sqrt()
        print(f"  up to {size} x {size}: error {error:5.2f}, {used:2d} tokens, {(r == 0).double().mean():.0%} of this map's tokens are 0")
    tokens = to_tokens(train)
    print(f"\nexact on all training and test digits: {torch.equal(decode(encode(train.view(-1, 8, 8)))[-1].flatten(1), train) and torch.equal(decode(maps)[-1], pictures)}")
    print(f"token values used in training: {int(tokens.min()) - OFFSET} to {int(tokens.max()) - OFFSET}")
