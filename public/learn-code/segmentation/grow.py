"""What shrinking loses, what a copied map gives back, and how to grow a map without inventing classes."""
import json

import numpy as np
import torch
import torch.nn.functional as F

from scores import confusion, overlap

line = lambda values: " ".join(f"{v:4g}" for v in values)


def halve(row):
    return row.reshape(-1, 2).max(1)


def shrink_and_copy_back(y, s, k):
    """The commonest true class of every s x s block, copied back to all its pixels."""
    h, w = y.shape[0] // s * s, y.shape[1] // s * s
    blocks = np.eye(k)[y[:h, :w]].reshape(h // s, s, w // s, s, k).sum((1, 3)).argmax(-1)
    return y[:h, :w], blocks.repeat(s, 0).repeat(s, 1)


def draw_labels(file):
    """The coffee photograph's outlines as a class map: a pixel belongs to a shape when its centre is inside."""
    names = ("table", "saucer", "cup", "spoon")
    r, c = np.mgrid[:400, :600] + 0.5
    y = np.zeros((400, 600), int)
    for name, outline in json.load(open(file))["outlines"].items():
        inside = np.zeros(y.shape, bool)
        for (x1, y1), (x2, y2) in zip(outline, outline[1:] + outline[:1]):
            if y1 != y2:
                inside ^= ((y1 > r) != (y2 > r)) & (c < x1 + (r - y1) * (x2 - x1) / (y2 - y1))
        y[inside] = names.index(name)
    return y


if __name__ == "__main__":
    print("One row of brightness, halved twice by keeping the larger of two")
    for row in ([2, 2, 2, 2, 2, 8, 2, 2], [2, 2, 2, 2, 8, 2, 2, 2]):
        a = np.array(row)
        print(line(a), " ->", line(halve(a)), " ->", line(halve(halve(a))))

    print("\nA coarse row that scores 'spoon hereabouts', and a fine row of brightness")
    score, fine = np.array([0, 1]), np.array([2, 2, 8, 2, 2, 8, 2, 2])
    print("score, copied up   ", line(score.repeat(4)))
    print("brightness         ", line(fine))
    print("6 score + b - 12   ", line(6 * score.repeat(4) + fine - 12))

    print("\nHow many input cells add to each output cell, stride 2")
    for k, pad in ((3, 1), (4, 1), (2, 0)):
        grown = F.conv_transpose1d(torch.ones(1, 1, 6), torch.ones(1, 1, k), stride=2, padding=pad)
        print(f"kernel {k}:", line(grown.flatten().tolist()))

    print("\nA row of classes, 0 table and 4 spoon, grown to twice its length")
    y = torch.tensor([0, 0, 0, 4, 4, 4])
    blend = F.interpolate(y.float()[None, None, None], scale_factor=(1, 2), mode="bilinear")[0, 0, 0]
    z = F.interpolate(F.one_hot(y, 5).T.float()[None, :, None], scale_factor=(1, 2), mode="bilinear")[0, :, 0]
    print("numbers blended    ", line(blend.tolist()))
    print("numbers, rounded   ", line(blend.round().tolist()))
    print("best blended score ", line(z.argmax(0).tolist()))

    print("\nA perfect answer, shrunk by s and copied back")
    try:
        cup = draw_labels("../digital-images/coffee-labels.json")
    except FileNotFoundError:
        cup = draw_labels("coffee-labels.json")
    from scenes import CLASSES, make
    _, Y, _ = make(60, seed=2)
    Y = np.where(Y == 255, 0, Y).astype(int)            # the few ignored pixels count as table here
    print("       coffee photograph                  60 drawn scenes")
    print("  s    accuracy  mean IoU  spoon IoU      accuracy  mean IoU  spoon IoU")
    for s in (4, 8, 16, 32):
        out = f"{s:3d} "
        for maps, k, spoon in (([cup], 4, 3), (Y, 5, 4)):
            m = sum(confusion(*shrink_and_copy_back(y, s, k), k) for y in maps)
            iou = overlap(m)[0]
            out += f"      {np.trace(m) / m.sum():.3f}     {iou.mean():.3f}     {iou[spoon]:.3f}   "
        print(out)
