"""Undo a blur with one formula, with the right and with a wrong idea of the blur; then try a real one."""
import numpy as np
from PIL import Image
from skimage import data

from fair_baseline import photographs, psnr


def frequencies(shape):
    return np.meshgrid(np.fft.fftfreq(shape[0]), np.fft.fftfreq(shape[1]), indexing="ij")


def gaussian(shape, width):
    """How much of each frequency a Gaussian blur keeps."""
    fy, fx = frequencies(shape)
    return np.exp(-2 * np.pi**2 * width**2 * (fx**2 + fy**2))


def deblur(j, kept, penalty):
    """The least value of |blur(I) - J|^2 + penalty |change between neighbours|^2, frequency by frequency."""
    fy, fx = frequencies(j.shape)
    change = 4 * np.sin(np.pi * fx) ** 2 + 4 * np.sin(np.pi * fy) ** 2
    return np.fft.ifft2(np.fft.fft2(j) * kept / (kept**2 + penalty * change + 1e-12)).real


if __name__ == "__main__":
    crop = photographs()["coffee"][60:316, 200:456]
    blurred = np.fft.ifft2(np.fft.fft2(crop) * gaussian(crop.shape, 2)).real
    seen = blurred + 2 * np.random.default_rng(0).normal(size=crop.shape)
    print(f"blur of width 2.0 and noise of 2 codes: {psnr(seen, crop):.2f} dB")
    print(f"plain division would multiply the noise at the finest detail by up to {1 / gaussian(crop.shape, 2).min():.0e}")
    print("assumed width    " + "".join(f"{w:8.1f}" for w in (1, 1.5, 2, 2.5, 3)))
    for penalty in (0.001, 0.01, 0.1):
        print(f"penalty {penalty:<7}  " + "".join(f"{psnr(deblur(seen, gaussian(crop.shape, w), penalty), crop):8.2f}" for w in (1, 1.5, 2, 2.5, 3)))

    as_file = lambda z: Image.fromarray(np.clip(np.round(z), 0, 255).astype(np.uint8))
    strip = [seen] + [deblur(seen, gaussian(crop.shape, w), 0.01) for w in (1, 2, 3)]
    as_file(np.hstack([z[40:200, 48:208] for z in strip])).save("wrong-blur.png")

    clock = data.clock().astype(float)
    wide = np.pad(clock, 40, mode="reflect")
    _, fx = frequencies(wide.shape)
    kept = np.sinc(24 * fx) / np.sinc(fx)                          # an even movement over 24 pixels to the side
    undone = deblur(wide, kept, 0.02)[40:-40, 40:-40]
    print("clock", clock.shape, "saved with the attempt to undo an even movement over 24 pixels")
    as_file(np.hstack([clock, undone])).save("clock.png")
