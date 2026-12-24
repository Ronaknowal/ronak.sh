"""Stored codes against light: the sRGB curve, and what an average of codes does."""
import numpy as np
from PIL import Image


def decode(V):
    """Stored sRGB value, 0 to 1, to linear light, 0 to 1."""
    V = np.asarray(V, dtype=float)
    return np.where(V <= 0.04045, V / 12.92, ((V + 0.055) / 1.055) ** 2.4)


def encode(L):
    """Linear light, 0 to 1, to stored sRGB value, 0 to 1."""
    L = np.asarray(L, dtype=float)
    return np.where(L <= 0.0031308, 12.92 * L, 1.055 * np.maximum(L, 0) ** (1 / 2.4) - 0.055)


def shrink(image, q):
    """Average every q x q block."""
    H, W, C = image.shape
    return image[:H // q * q, :W // q * q].reshape(H // q, q, W // q, q, C).mean(axis=(1, 3))


if __name__ == "__main__":
    for code in (64, 128, 192, 255):
        print(f"code {code:3} holds {decode(code / 255):.3f} of full light")
    print(f"half of full light is code {255 * encode(0.5):.1f}")
    codes = np.arange(256) / 255
    print("codes below 18% light: sRGB", (decode(codes) < 0.18).sum(), "of 256, evenly spaced light", (codes < 0.18).sum())

    check = np.indices((8, 8)).sum(axis=0) % 2                     # 0 and 1, side by side
    print("\nfine black and white check, averaged")
    print(f"average of the codes: {255 * check.mean():.1f}    average of the light: code {255 * encode(decode(check).mean()):.1f}")

    V = np.asarray(Image.open("coffee.png").convert("RGB")) / 255
    print("\ncoffee photograph shrunk by q: codes averaged against light averaged, difference in codes")
    for q in (4, 8, 20):
        gap = 255 * np.abs(shrink(V, q) - encode(shrink(decode(V), q)))
        print(f"q = {q:2}: mean {gap.mean():.1f}   largest {gap.max():.0f}")

    print("\n                     luma Y' (from codes)   luminance Y (from light)   Y as a code")
    for name, rgb in (("full red", (255, 0, 0)), ("full green", (0, 255, 0)), ("full blue", (0, 0, 255)), ("saucer pixel", (171, 44, 15))):
        value = np.array(rgb) / 255
        luma, Y = value @ [0.299, 0.587, 0.114], decode(value) @ [0.2126, 0.7152, 0.0722]
        print(f"{name:20} {255 * luma:10.1f} {Y:25.3f} {255 * encode(Y):17.1f}")
