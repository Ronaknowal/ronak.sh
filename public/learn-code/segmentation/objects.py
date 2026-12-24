"""One mask per object: connected pieces of a class map, and a mask cut from inside a box."""
import cv2
import numpy as np
import torch
from torchvision.ops import roi_align

from scenes import CLASSES, THINGS, make
from scores import panoptic_counts, quality


def pieces(y):
    """Number every connected piece of every countable class. Pixels touch along a side."""
    ids, n = np.zeros(y.shape, int), 0
    for c in THINGS:
        found, numbered = cv2.connectedComponents((y == c).astype(np.uint8), connectivity=4)
        ids[numbered > 0] = numbered[numbered > 0] + n
        n += found - 1
    return ids


def read(values, u):
    """A row of values read between its samples; u counts from the centre of the first one."""
    u = np.clip(u, 0, len(values) - 1)
    i = min(int(u), len(values) - 2)
    return (1 - (u - i)) * values[i] + (u - i) * values[i + 1]


def exact(values, x1, x2, stride, bins, reads=2):
    """RoIAlign on one row: read at exact places inside each bin, average the reads."""
    places = x1 + (np.arange(bins * reads) + 0.5) * (x2 - x1) / (bins * reads)
    return np.array([read(values, x / stride - 0.5) for x in places]).reshape(bins, reads).mean(1)


def rounded(values, x1, x2, stride, bins):
    """The older way: round the box to whole cells, both ends included, and average whole cells."""
    first, last = round(x1 / stride), round(x2 / stride)
    return np.array([part.mean() for part in np.array_split(values[first:last + 1], bins)]), (first, last)


def paste(small, box, H, W):
    """Grow a small mask of probabilities to its box and cut it at one half."""
    x1, y1, x2, y2 = (int(round(v)) for v in box)
    out = np.zeros((H, W), bool)
    out[y1:y2, x1:x2] = cv2.resize(small.astype(np.float32), (x2 - x1, y2 - y1), interpolation=cv2.INTER_LINEAR) > 0.5
    return out


if __name__ == "__main__":
    print("Objects read off the TRUE class maps as connected pieces, 60 scenes each")
    print("placed beside another   objects  pairs  unmatched  missed   PQ, mean of cup, plate and spoon")
    for beside in (0.0, 0.5, 1.0):
        _, Y, ids = make(60, seed=21, beside=beside)
        n = sum(panoptic_counts(y, i, y, pieces(y), 5) for y, i in zip(Y, ids))[list(THINGS)]
        total = n[:, 1:].sum(0).astype(int)
        print(f"{beside:8.0%}                {total[0] + total[2]:5d}  {total[0]:5d}  {total[1]:7d}  {total[2]:7d}   {quality(n)[2].mean():.3f}")

    print("\nA feature row with stride 16 whose value is its own place x in the picture")
    row = (np.arange(12) + 0.5) * 16
    grid = torch.tensor(row, dtype=torch.float32).repeat(12, 1)[None, None]
    show = lambda pair: f"{pair[0]:5.1f} {pair[1]:5.1f}"
    print("box from x   centres of its halves   read exactly   read rounded   cells")
    for x1, x2 in ((37, 149), (39, 149), (47, 159)):
        e, (r, cells) = exact(row, x1, x2, 16, 2), rounded(row, x1, x2, 16, 2)
        library = roi_align(grid, torch.tensor([[0, x1, 32, x2, 144.0]]), (2, 2), 1 / 16, 2, aligned=True)[0, 0, 0].numpy()
        assert np.allclose(e, library)
        shifted = roi_align(grid, torch.tensor([[0, x1, 32, x2, 144.0]]), (2, 2), 1 / 16, 2)[0, 0, 0].numpy()
        true = x1 + (x2 - x1) * np.array([0.25, 0.75])
        print(f"{x1} to {x2}    {show(true)}             {show(e)}    {show(r)}    {cells[0]} to {cells[1]}")
    print("roi_align agrees with aligned=True; with its default it reads", show(shifted), "for the last box")

    r, c = np.mgrid[:28, :28] + 0.5
    small = 1 / (1 + np.exp(np.hypot(r - 14, c - 14) - 12))
    print("\na 28 x 28 mask pasted into a box of 90 x 60 pixels covers", paste(small, (20, 10, 110, 70), 100, 140).sum(), "pixels")
