"""Resize as a table of weights: one row by hand, then a photograph, then three libraries."""
import cv2
import numpy as np
import torch
import torch.nn.functional as F
from PIL import Image


def triangle(t):
    return np.maximum(1 - np.abs(t), 0)


def cubic(a):
    def kernel(t):
        t = np.abs(t)
        near = (a + 2) * t**3 - (a + 3) * t**2 + 1
        far = a * t**3 - 5 * a * t**2 + 8 * a * t - 4 * a
        return np.where(t < 1, near, np.where(t < 2, far, 0))
    return kernel


def weights(n_in, n_out, widen=True, kernel=triangle):
    """Row k: how much every input pixel contributes to output pixel k."""
    q = n_in / n_out                               # input pixels per output pixel
    centre = (np.arange(n_out) + 0.5) * q          # output centres, in input edge coordinates
    if widen and q > 1:                            # shrinking: stretch the kernel by q
        W = kernel((np.arange(n_in) + 0.5 - centre[:, None]) / q)
        return W / W.sum(axis=1, keepdims=True)
    pad = 2                                        # pixels beyond the edge repeat the edge pixel
    W = kernel(np.arange(-pad, n_in + pad) + 0.5 - centre[:, None])
    W[:, pad] += W[:, :pad].sum(axis=1)
    W[:, -pad - 1] += W[:, -pad:].sum(axis=1)
    return W[:, pad:-pad]


def resize(image, H_out, W_out, **how):
    """Rows and columns separately: a table on each side of the picture."""
    H, W = image.shape
    return weights(H, H_out, **how) @ image @ weights(W, W_out, **how).T


if __name__ == "__main__":
    np.set_printoptions(precision=3, suppress=True, linewidth=110)
    row = np.array([[10, 20, 60, 200.0]])
    print("row", row[0], "read at x = 1.75:", (weights(4, 8)[3] @ row[0]).round(2), " weights", weights(4, 8)[3])
    print("4 to 8 values:", (row @ weights(4, 8).T)[0])
    print("weights for 12 to 4 values, output pixel 1")
    print("  plain  ", weights(12, 4, widen=False)[1])
    print("  widened", weights(12, 4)[1])

    print("\n[0, 100] enlarged to 4 values")
    two = np.array([[0, 100]], dtype=np.float32)
    t = torch.tensor(two)[None]
    print("  this file, OpenCV, Pillow   ", (two @ weights(2, 4).T)[0], cv2.resize(two, (4, 1))[0],
          np.asarray(Image.fromarray(two).resize((4, 1), Image.BILINEAR))[0])
    print("  PyTorch, align_corners False", F.interpolate(t, size=4, mode="linear")[0, 0].numpy())
    print("  PyTorch, align_corners True ", F.interpolate(t, size=4, mode="linear", align_corners=True)[0, 0].numpy())

    print("\none bright pixel, number 7 of 16, shrunk to 4 values")
    spike = np.zeros((1, 16), dtype=np.float32)
    spike[0, 7] = 1
    s = torch.tensor(spike)[None, None]
    print("  OpenCV INTER_LINEAR       ", cv2.resize(spike, (4, 1))[0])
    print("  PyTorch default           ", F.interpolate(s, size=(1, 4), mode="bilinear")[0, 0, 0].numpy())
    print("  PyTorch, antialias=True   ", F.interpolate(s, size=(1, 4), mode="bilinear", antialias=True)[0, 0, 0].numpy())
    print("  Pillow BILINEAR           ", np.asarray(Image.fromarray(spike).resize((4, 1), Image.BILINEAR))[0])
    print("  OpenCV INTER_AREA         ", cv2.resize(spike, (4, 1), interpolation=cv2.INTER_AREA)[0])

    photo = np.asarray(Image.open("coffee.png").convert("RGB"))[..., 0].astype(np.float32)
    t = torch.tensor(photo)[None, None]
    print("\nred channel of the photograph, largest difference from this file (0 to 255 scale)")
    for H, W in ((100, 150), (224, 224), (700, 900)):
        plain, wide = resize(photo, H, W, widen=False), resize(photo, H, W)
        cv = np.abs(cv2.resize(photo, (W, H)) - plain).max()
        tp = np.abs(F.interpolate(t, size=(H, W), mode="bilinear")[0, 0].numpy() - plain).max()
        ta = np.abs(F.interpolate(t, size=(H, W), mode="bilinear", antialias=True)[0, 0].numpy() - wide).max()
        pil = np.abs(np.asarray(Image.fromarray(photo).resize((W, H), Image.BILINEAR)) - wide).max()
        print(f"  {H} x {W}: plain against OpenCV {cv:.3f}, PyTorch {tp:.3f}; widened against PyTorch {ta:.3f}, Pillow {pil:.3f}")

    step = np.array([[0, 0, 0, 100, 100, 100]], dtype=np.float32)
    print("\na step from 0 to 100, enlarged to 12 values with cubic weights")
    for name, a, theirs in (("a = -0.5 ", -0.5, np.asarray(Image.fromarray(step).resize((12, 1), Image.BICUBIC))[0]),
                            ("a = -0.75", -0.75, cv2.resize(step, (12, 1), interpolation=cv2.INTER_CUBIC)[0])):
        mine = (step @ weights(6, 12, kernel=cubic(a)).T)[0]
        print(f"  {name}: smallest {mine.min():.2f}, largest {mine.max():.2f}, largest difference from the library {np.abs(mine - theirs).max():.4f}")
