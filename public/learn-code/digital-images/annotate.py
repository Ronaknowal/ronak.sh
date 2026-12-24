"""Move a photograph, its mask, its boxes and its keypoints with one matrix.

coffee-labels.json holds outlines and keypoints in edge coordinates.
"""
import json

import cv2
import numpy as np
import torch
from PIL import Image
from torchvision import tv_tensors
from torchvision.ops import masks_to_boxes
from torchvision.transforms import v2

from warp import R, S, T, move, warp

NAMES = ("table", "saucer", "cup", "spoon")
IGNORE = 255                                       # mask value for "no source pixel here"


def draw_mask(outlines, H, W):
    """A pixel belongs to a shape when its centre lies inside the outline."""
    r, c = np.mgrid[:H, :W] + 0.5
    mask = np.zeros((H, W), dtype=np.uint8)
    for name, outline in outlines.items():
        inside = np.zeros((H, W), dtype=bool)
        for (x1, y1), (x2, y2) in zip(outline, outline[1:] + outline[:1]):
            if y1 != y2:                           # does a ray to the right cross this side?
                inside ^= ((y1 > r) != (y2 > r)) & (c < x1 + (r - y1) * (x2 - x1) / (y2 - y1))
        mask[inside] = NAMES.index(name)
    return mask


def around(points):
    """The box [x1, y1, x2, y2] around some points."""
    return np.r_[np.min(points, axis=0), np.max(points, axis=0)]


def corners(box):
    x1, y1, x2, y2 = box
    return np.array([[x1, y1], [x2, y1], [x2, y2], [x1, y2]])


def box_of(region):
    """The edge box around the true pixels of a mask: the last index plus one."""
    r, c = np.nonzero(region)
    return np.array([c.min(), r.min(), c.max() + 1, r.max() + 1])


def clip(box, H, W):
    return np.clip(box, 0, [W, H, W, H])


def area(box):
    return (box[2] - box[0]) * (box[3] - box[1])


if __name__ == "__main__":
    np.set_printoptions(precision=1, suppress=True, linewidth=110)
    photo = np.asarray(Image.open("coffee.png").convert("RGB"))
    labels = json.load(open("coffee-labels.json"))
    outlines = labels["outlines"]
    H, W = photo.shape[:2]
    mask = draw_mask(outlines, H, W)
    print("share of pixels:", {n: round(float((mask == i).mean()), 3) for i, n in enumerate(NAMES)})
    print("cup box from the mask", box_of(mask == 2), " torchvision masks_to_boxes", masks_to_boxes(torch.tensor(mask == 2)[None])[0].numpy())

    # Mirror, turn by 20 degrees clockwise, enlarge 1.2 times, cut out 480 x 360 around the middle.
    M = T(240, 180) @ S(1.2, 1.2) @ R(20) @ S(-1, 1) @ T(-300, -200)
    h, w = 360, 480
    new_photo = warp(photo.astype(float), M, h, w)
    new_mask = warp(mask, M, h, w, order="nearest", fill=IGNORE)
    print("\nafter one matrix for everything")
    print("mask IDs", np.unique(new_mask), " share with no source pixel", round(float((new_mask == IGNORE).mean()), 3))
    for i, name in enumerate(NAMES[1:], 1):
        old = around(outlines[name])
        print(f"{name:7} four corners {clip(around(move(M, corners(old))), h, w)}   outline {clip(around(move(M, outlines[name])), h, w)}"
              f"   mask {box_of(new_mask == i)}")
    for name, point in labels["keypoints"].items():
        x, y = move(M, [point])[0]
        print(f"{name:10} {point} -> ({x:6.1f}, {y:6.1f})  {'inside' if 0 <= x < w and 0 <= y < h else 'outside the picture'}")

    print("\narea of the box around the turned corners, divided by the area of the outline's own box")
    for angle in (0, 10, 30, 45, 90):
        turn = T(300, 200) @ R(angle) @ T(-300, -200)
        ratio = [area(around(move(turn, corners(around(outlines[n]))))) / area(around(move(turn, outlines[n]))) for n in ("cup", "spoon")]
        print(f"  {angle:2} degrees: cup {ratio[0]:.2f}   spoon {ratio[1]:.2f}")

    print("\nmixing class IDs: the row [0, 0, 3, 3] enlarged to 8")
    row = np.array([[0, 0, 3, 3]], dtype=np.uint8)
    print("  linear, as numbers", cv2.resize(row.astype(np.float32), (8, 1))[0].tolist(), " stored as IDs", cv2.resize(row, (8, 1))[0])
    print("  nearest           ", cv2.resize(row, (8, 1), interpolation=cv2.INTER_NEAREST_EXACT)[0])

    print("\nthe same sizes through torchvision's typed tensors")
    sample = {"image": tv_tensors.Image(torch.from_numpy(photo.copy()).permute(2, 0, 1)),
              "mask": tv_tensors.Mask(torch.from_numpy(mask)),
              "boxes": tv_tensors.BoundingBoxes([around(outlines["cup"]).tolist()], format="XYXY", canvas_size=(H, W))}
    out = v2.Compose([v2.Resize((200, 300)), v2.RandomHorizontalFlip(p=1.0)])(sample)
    ours = around(move(S(-0.5, 0.5) @ T(-600, 0), corners(around(outlines["cup"]))))
    print("  box", out["boxes"][0].numpy(), " this file", ours, "  mask IDs", out["mask"].unique().numpy())
