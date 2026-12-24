"""A cup sliding over stones, drawn so that the motion of every pixel is known exactly.

Everything is drawn four times finer than the final picture, moved by whole fine pixels,
and averaged in blocks of 4 x 4. A move of 24 fine pixels is therefore exactly 6 pixels.
"""
import json
from functools import lru_cache
from pathlib import Path

import cv2
import numpy as np
from scipy.ndimage import map_coordinates
from skimage import data

HERE = Path(__file__).parent
FINE, HEIGHT, WIDTH = 4, 120, 160
CUP_MOVE, GROUND_MOVE = (24, 8), (-4, 0)              # fine pixels: (6, 2) and (-1, 0) pixels


def average_blocks(a, n=FINE):
    h, w = a.shape
    return a[:h // n * n, :w // n * n].reshape(h // n, n, w // n, n).mean((1, 3))


@lru_cache
def cup():
    """The cup's grey picture and its mask, at the fine scale."""
    grey = cv2.cvtColor(data.coffee(), cv2.COLOR_RGB2GRAY).astype(float)
    outline = np.array(json.loads((HERE / "cup-outline.json").read_text())["cup"])
    mask = np.zeros(grey.shape, np.uint8)
    cv2.fillPoly(mask, [np.round(outline - 0.5).astype(int)], 1)        # edge to index coordinates
    return grey[15:315, 165:420], mask[15:315, 165:420] > 0


@lru_cache
def ground(name):
    """A texture made larger by mirroring it at its borders."""
    a = getattr(data, name)().astype(float)
    a = np.block([[a, a[:, ::-1]], [a[::-1], a[::-1, ::-1]]])
    return a


def draw(cup_shift=(0, 0), ground_shift=(0, 0), name="gravel", noise=1.0, rng=None):
    """One frame, and how much of each pixel the cup covers."""
    texture, (grey, mask) = ground(name), cup()
    top, left = 100 - ground_shift[1], 100 - ground_shift[0]
    fine = texture[top:top + HEIGHT * FINE, left:left + WIDTH * FINE].copy()
    covered = np.zeros(fine.shape, bool)
    y, x = 60 + cup_shift[1], 120 + cup_shift[0]
    h, w = mask.shape
    fine[y:y + h, x:x + w][mask] = grey[mask]
    covered[y:y + h, x:x + w] = mask
    frame = average_blocks(fine)
    if rng is not None:
        frame = np.clip(frame + rng.normal(0, noise, frame.shape), 0, 255)
    return frame, average_blocks(covered.astype(float))


def read(image, u, v):
    """Grey value at index coordinates (u, v), read between samples."""
    return map_coordinates(image, [v, u], order=1, mode="nearest")


def grid(shape):
    v, u = np.mgrid[:shape[0], :shape[1]].astype(float)
    return u, v


def read_back(I2, D):
    """Warp I2 back onto I1's grid: pixel (u, v) of the result is I2 at (u + dx, v + dy)."""
    u, v = grid(I2.shape)
    return read(I2, u + D[..., 0], v + D[..., 1])


def scene(cup_move=CUP_MOVE, ground_move=GROUND_MOVE, name="gravel", noise=1.0, seed=0):
    """Two frames, the exact flow on I1's grid, and which pixels are hidden in I2 or leave it."""
    rng = np.random.default_rng(seed)
    I1, c1 = draw((0, 0), (0, 0), name, noise, rng)
    I2, c2 = draw(cup_move, ground_move, name, noise, rng)
    on_cup = c1 >= 0.5
    D = np.where(on_cup[..., None], np.array(cup_move) / FINE, np.array(ground_move) / FINE)
    u, v = grid(I1.shape)
    u2, v2 = u + D[..., 0], v + D[..., 1]
    leaves = (u2 < 0) | (u2 > WIDTH - 1) | (v2 < 0) | (v2 > HEIGHT - 1)
    hidden = ~on_cup & (read(c2, u2, v2) >= 0.5) & ~leaves
    return dict(I1=I1, I2=I2, D=D, on_cup=on_cup, hidden=hidden, leaves=leaves)


if __name__ == "__main__":
    s = scene()
    n = s["on_cup"].size
    print(f"picture {WIDTH} x {HEIGHT} = {n} pixels")
    print(f"cup:    {s['on_cup'].mean():.1%} of the picture, moves {np.array(CUP_MOVE) / FINE} px")
    print(f"stones: moves {np.array(GROUND_MOVE) / FINE} px")
    print(f"hidden in I2: {s['hidden'].sum()} pixels ({s['hidden'].mean():.1%});  leaving: {s['leaves'].mean():.1%}")
    changed = np.abs(s["I2"] - s["I1"]) > 5
    print(f"grey level changed by more than 5 at {changed.mean():.0%} of the pixels")
    seen = ~s["hidden"] & ~s["leaves"]
    for name, D in (("nothing moved", 0 * s["D"]), ("exact flow", s["D"])):
        gap = np.abs(read_back(s["I2"], D) - s["I1"])
        print(f"read I2 back with {name:13s}: mean difference {gap[seen].mean():5.1f} on visible pixels, "
              f"{gap[s['hidden']].mean():5.1f} on hidden ones")
