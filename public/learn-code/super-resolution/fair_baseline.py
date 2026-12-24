"""PSNR and SSIM from scratch, faults that share one PSNR, and what unequal conditions do to a baseline."""
import numpy as np
from PIL import Image
from scipy.ndimage import correlate1d, gaussian_filter, shift

FOLDS = [("coffee", "grass"), ("cat", "brick"), ("temple", "gravel"), ("coins", "tissue"), ("hubble",)]


def photographs():
    """Nine photographs as luma, codes 0 to 255, cut to sides that 12 divides."""
    from skimage import data
    from sklearn.datasets import load_sample_image
    found = dict(coffee=data.coffee(), cat=data.cat(), hubble=data.hubble_deep_field(),
                 tissue=data.immunohistochemistry(), brick=data.brick(), grass=data.grass(), gravel=data.gravel(),
                 coins=data.coins(), temple=load_sample_image("china.jpg"))
    luma = {}
    for name, photo in found.items():
        photo = np.asarray(photo, dtype=float)
        if photo.ndim == 3:
            photo = photo @ [0.299, 0.587, 0.114]
        H, W = (side // 12 * 12 for side in photo.shape)
        luma[name] = photo[:H, :W]
    return luma


def resize(image, W, H, kernel=Image.BICUBIC):
    return np.asarray(Image.fromarray(image.astype(np.float32)).resize((W, H), kernel), dtype=float)


def codes(image):
    """What a file can hold: whole codes from 0 to 255."""
    return np.clip(np.round(image), 0, 255)


def shrink(image, q):
    return codes(resize(image, image.shape[1] // q, image.shape[0] // q))


def psnr(guess, true, cut=0):
    """In dB, for a peak of 255. `cut` pixels are left out along each border."""
    guess = np.clip(guess, 0, 255)
    if cut:
        guess, true = guess[cut:-cut, cut:-cut], true[cut:-cut, cut:-cut]
    return 10 * np.log10(255**2 / np.mean((guess - true) ** 2))


def similarity(ma, mb, va, vb, cab):
    C1, C2 = (0.01 * 255) ** 2, (0.03 * 255) ** 2
    return (2 * ma * mb + C1) * (2 * cab + C2) / ((ma**2 + mb**2 + C1) * (va + vb + C2))


def ssim_map(a, b):
    """The similarity of every 11 x 11 window, its pixels weighted by a Gaussian of width 1.5."""
    g = np.exp(-np.arange(-5, 6) ** 2 / (2 * 1.5**2))
    mean = lambda z: correlate1d(correlate1d(z, g / g.sum(), axis=0), g / g.sum(), axis=1)[5:-5, 5:-5]
    ma, mb = mean(a), mean(b)
    return similarity(ma, mb, mean(a * a) - ma**2, mean(b * b) - mb**2, mean(a * b) - ma * mb)


def interval(differences):
    """The mean, and a 95% interval from drawing whole photographs again and again."""
    d = np.asarray(differences)
    means = np.random.default_rng(0).choice(d, (10000, len(d))).mean(axis=1)
    return d.mean(), *np.percentile(means, [2.5, 97.5])


def until_mse_100(fault, true, high):
    """The strength at which a fault reaches a mean squared error of 100."""
    low = 0
    for _ in range(40):
        middle = (low + high) / 2
        low, high = (middle, high) if np.mean((fault(middle) - true) ** 2) < 100 else (low, middle)
    return fault(low)


def inverted_square(true, row, column):
    def fault(side):
        out, side = true.copy(), int(side)
        out[row:row + side, column:column + side] = 255 - out[row:row + side, column:column + side]
        return out
    return fault


def main():
    import cv2
    import torch
    import torch.nn.functional as F
    from skimage.metrics import structural_similarity

    print("SSIM of four pixels in one plain window; the true ones are 50 110 50 110")
    true = np.array([50, 110, 50, 110.0])
    for guess in ([60, 120, 60, 120], [70, 90, 70, 90], [80, 80, 80, 80]):
        g = np.array(guess, dtype=float)
        cov = np.mean((g - g.mean()) * (true - true.mean()))
        print(f"  {guess}  MSE {np.mean((g - true) ** 2):5.0f}   SSIM {similarity(true.mean(), g.mean(), true.var(), g.var(), cov):.3f}")

    photos = photographs()
    coffee, noise = photos["coffee"], np.random.default_rng(0)
    faults = {
        "every code + 10": coffee + 10,
        "more contrast": until_mse_100(lambda c: coffee.mean() + (1 + c) * (coffee - coffee.mean()), coffee, 2),
        "blur": until_mse_100(lambda s: gaussian_filter(coffee, s, mode="mirror"), coffee, 9),
        "noise": coffee + 10 * noise.normal(size=coffee.shape),
        "one square inverted": until_mse_100(inverted_square(coffee, 150, 300), coffee, 200),
        "moved by one pixel": np.roll(coffee, 1, axis=1),
        "moved by half a pixel": shift(coffee, (0, 0.5), order=1, mode="mirror"),
    }
    print("\ncoffee, luma, all pixels, not clipped     RMS error   PSNR   mean SSIM   lowest window")
    for name, seen in faults.items():
        m, error = ssim_map(coffee, seen), np.sqrt(np.mean((seen - coffee) ** 2))
        print(f"  {name:22s}                {error:6.2f}   {20 * np.log10(255 / error):6.2f}   {m.mean():.3f}       {m.min():.2f}")
        library = structural_similarity(coffee, seen, data_range=255, gaussian_weights=True, sigma=1.5, use_sample_covariance=False)
        assert abs(library - m.mean()) < 1e-6
    print("  the same mean SSIM as scikit-image in every row")
    part = lambda z: np.clip(np.round(z[90:250, 250:410]), 0, 255)
    five = [coffee] + [faults[name] for name in list(faults)[:5]]
    maps = [255 * np.pad(ssim_map(coffee, z), 5, constant_values=1) for z in five]
    strip = np.vstack([np.hstack([part(z) for z in five]), np.hstack([part(z) for z in maps])])
    Image.fromarray(strip.astype(np.uint8)).save("faults.png")

    print("\nmean SSIM of two faults with a mean squared error of 100, square at the centre")
    for name, y in photos.items():
        square = until_mse_100(inverted_square(y, y.shape[0] // 2, y.shape[1] // 2), y, min(y.shape) // 2)
        print(f"  {name:8s} every code + 10: {ssim_map(y, y + 10).mean():.3f}   inverted square: {ssim_map(y, square).mean():.3f}")

    print("\nenlarged again: luma 0 to 255, clipped, q pixels cut from each border, dB averaged over 9 photographs")
    for q in (2, 4):
        table = {}
        for y in photos.values():
            H, W = y.shape
            j = shrink(y, q)
            t = torch.tensor(j, dtype=torch.float32)[None, None]
            studio = lambda z: 16 + z * 219 / 255
            torch_cubic = lambda lined_up: F.interpolate(t, size=(H, W), mode="bicubic", align_corners=lined_up)[0, 0].numpy()
            rows = {
                "cubic, a = -0.5 (Pillow)": psnr(resize(j, W, H), y, q),
                "linear": psnr(resize(j, W, H, Image.BILINEAR), y, q),
                "nearest": psnr(resize(j, W, H, Image.NEAREST), y, q),
                "cubic, a = -0.75 (OpenCV)": psnr(cv2.resize(j.astype(np.float32), (W, H), interpolation=cv2.INTER_CUBIC), y, q),
                "cubic, a = -0.75 (PyTorch), edges lined up": psnr(torch_cubic(False), y, q),
                "cubic, a = -0.75 (PyTorch), outer centres lined up": psnr(torch_cubic(True), y, q),
                "made small by keeping every q-th pixel": psnr(resize(y[::q, ::q], W, H), y, q),
                "border kept in the score": psnr(resize(j, W, H), y),
                "codes squeezed to 16-235, peak still 255": psnr(studio(np.clip(resize(j, W, H), 0, 255)), studio(y), q),
            }
            for name, value in rows.items():
                table.setdefault(name, []).append(value)
        print(f"q = {q}")
        for name, values in table.items():
            print(f"  {name:52s}{np.mean(values):6.2f}")
        cost = np.subtract(table["cubic, a = -0.75 (PyTorch), edges lined up"], table["cubic, a = -0.75 (PyTorch), outer centres lined up"])
        print("  cost of the wrong grid alone: mean {:.2f}, 95% interval {:.2f} to {:.2f}; by photograph {:.2f} to {:.2f}".format(*interval(cost), cost.min(), cost.max()))


if __name__ == "__main__":
    main()
