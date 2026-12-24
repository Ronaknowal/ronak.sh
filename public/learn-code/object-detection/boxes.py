"""Box formats, IoU and GIoU by hand, their gradients, and a check against torchvision.

    python boxes.py
"""
import torch
from torchvision import ops


def from_corner_size(b):
    """COCO's [x, y, width, height] to [x1, y1, x2, y2]."""
    x, y, w, h = b.unbind(-1)
    return torch.stack([x, y, x + w, y + h], -1)


def from_centre_size(b):
    x, y, w, h = b.unbind(-1)
    return torch.stack([x - w / 2, y - h / 2, x + w / 2, y + h / 2], -1)


def area(b):
    return (b[..., 2] - b[..., 0]) * (b[..., 3] - b[..., 1])


def iou_giou(a, b):
    """IoU and GIoU of boxes that are already paired (or broadcast against each other)."""
    low, high = torch.maximum(a[..., :2], b[..., :2]), torch.minimum(a[..., 2:], b[..., 2:])
    shared = (high - low).clamp(min=0).prod(-1)
    joined = area(a) + area(b) - shared
    outer_low, outer_high = torch.minimum(a[..., :2], b[..., :2]), torch.maximum(a[..., 2:], b[..., 2:])
    outer = (outer_high - outer_low).prod(-1)
    iou = shared / joined
    return iou, iou - (outer - joined) / outer


if __name__ == "__main__":
    print("one cup in three formats, all turned into corners [x1, y1, x2, y2]")
    print("  corner and size [40, 24, 24, 24] ->", from_corner_size(torch.tensor([40., 24, 24, 24])).tolist())
    print("  centre and size [52, 36, 24, 24] ->", from_centre_size(torch.tensor([52., 36, 24, 24])).tolist())

    print("\n                         IoU     GIoU    sum of side errors")
    pairs = {"half shared": ([48, 24, 72, 48], [40, 24, 64, 48]),
             "cup, 4 px to the right": ([44, 24, 68, 48], [40, 24, 64, 48]),
             "spoon, 4 px to the right": ([44, 24, 52, 64], [40, 24, 48, 64]),
             "apart by 8": ([72, 24, 96, 48], [40, 24, 64, 48]),
             "apart by 40": ([104, 24, 128, 48], [40, 24, 64, 48]),
             "small box inside": ([44, 28, 56, 40], [40, 24, 64, 48]),
             "same, moved": ([50, 34, 62, 46], [40, 24, 64, 48])}
    for name, (p, t) in pairs.items():
        p, t = torch.tensor(p, dtype=torch.float64), torch.tensor(t, dtype=torch.float64)
        i, g = iou_giou(p, t)
        print(f"  {name:25s}{i:6.3f}  {g:6.3f}  {(p - t).abs().sum():5.0f}")

    print("\nwhich way one step of gradient descent moves the sides x1, y1, x2, y2 (times 1000)")
    for name in ("cup, 4 px to the right", "apart by 8", "small box inside"):
        for label, which in (("1 - IoU ", 0), ("1 - GIoU", 1), ("L1 / 128", 2)):
            p = torch.tensor(pairs[name][0], dtype=torch.float64, requires_grad=True)
            t = torch.tensor(pairs[name][1], dtype=torch.float64)
            loss = (p - t).abs().sum() / 128 if which == 2 else 1 - iou_giou(p, t)[which]
            loss.backward()
            print(f"  {name:25s}{label}", [round(-1000 * v, 1) + 0.0 for v in p.grad.tolist()])

    g = torch.Generator().manual_seed(0)
    corner, size = torch.rand(2, 200, 2, generator=g) * 90, torch.rand(2, 200, 2, generator=g) * 40 + 4
    a, b = torch.cat([corner, corner + size], -1)
    i, gi = iou_giou(a[:, None], b[None])
    print("\nlargest difference from torchvision over 200 x 200 random boxes:",
          f"IoU {(i - ops.box_iou(a, b)).abs().max():.1e}, GIoU {(gi - ops.generalized_box_iou(a, b)).abs().max():.1e}")
