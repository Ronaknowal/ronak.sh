"""Shrinking: which stripes survive, and how far each route is from a block average."""
import cv2
import numpy as np
from PIL import Image

from resize import weights


def wave(period, n):
    """A smooth stripe pattern, brightness 0 to 1, one value per pixel centre."""
    return 0.5 + 0.5 * np.cos(2 * np.pi * (np.arange(n) + 0.5) / period)


def measured_period(values):
    """Period of the strongest wave in a row, in samples."""
    size = np.abs(np.fft.rfft(values - values.mean()))
    return len(values) / size.argmax()


if __name__ == "__main__":
    q, n = 4, 960
    print("one sample every 4 pixels: a wave survives only if its period is above 8 pixels")
    print("period   read every 4th: period found, height of the wave     widened filter: height")
    for period in (32, 12, 10, 6, 5):
        row = wave(period, n)
        read, wide = row[2::q], weights(n, n // q) @ row
        found = measured_period(read) * q
        print(f"{period:4} px {found:18.1f} px {np.ptp(read):19.2f} {np.ptp(wide[3:-3]):33.2f}")

    wall = np.asarray(Image.open("brick.png").convert("L")).astype(np.float32)
    print("\nbrick wall, 512 x 512: root-mean-square distance from the block average, in codes")
    print("      every q-th pixel          OpenCV   Pillow     Pillow    spread of the")
    print("  q   from 0   from the middle  linear   bilinear   bicubic   block average")
    for q in (4, 8, 16):
        n = 512 // q
        block = wall.reshape(n, q, n, q).mean(axis=(1, 3))
        image = Image.fromarray(wall)
        results = [wall[::q, ::q], wall[q // 2::q, q // 2::q], cv2.resize(wall, (n, n)),
                   np.asarray(image.resize((n, n), Image.BILINEAR)), np.asarray(image.resize((n, n), Image.BICUBIC))]
        errors = [np.sqrt(((r - block) ** 2).mean()) for r in results]
        print(f" {q:2} {errors[0]:8.1f} {errors[1]:17.1f} {errors[2]:7.1f} {errors[3]:10.1f} {errors[4]:9.1f} {block.std():15.1f}")
        if q == 8:
            strip = np.hstack([results[1], results[2], results[3], block])
            Image.fromarray(strip.round().clip(0, 255).astype(np.uint8)).save("brick-by-8.png")

    n = 64
    middle = np.mean([wall[a::8, b::8] for a in (3, 4) for b in (3, 4)], axis=0)
    print("\nq = 8, OpenCV linear equals the mean of the 4 pixels in the middle of each 64:",
          np.allclose(middle, cv2.resize(wall, (n, n)), atol=1e-3))
