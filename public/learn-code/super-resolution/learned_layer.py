"""One learned layer that enlarges: 5 x 5 small pixels in, a q x q block out, fitted by least squares."""
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter

from fair_baseline import FOLDS, codes, interval, photographs, psnr, resize

K = 5
DAMAGES = {"shrink only": (0, 0), "blur 1.6": (1.6, 0), "noise 8": (0, 8), "blur 1.6 and noise 8": (1.6, 8)}


def rearrange(maps, q):
    """[q*q, H, W] to [H*q, W*q]: map number q*i + j fills row i, column j of every block."""
    _, H, W = maps.shape
    return maps.reshape(q, q, H, W).transpose(2, 0, 3, 1).reshape(H * q, W * q)


def take_apart(image, q):
    """The way back: a picture as q*q maps on the small grid."""
    H, W = image.shape
    return image.reshape(H // q, q, W // q, q).transpose(1, 3, 0, 2).reshape(q * q, H // q, W // q)


def damage(image, q, blur=0, noise=0, seed=0):
    H, W = image.shape
    j = gaussian_filter(image, blur, mode="mirror") if blur else image
    j = resize(j, W // q, H // q)
    return codes(j + noise * np.random.default_rng(seed).normal(size=j.shape))


def windows(j):
    """Every pixel's 5 x 5 neighbourhood as a row of 25; the edge pixel repeats outside."""
    return np.lib.stride_tricks.sliding_window_view(np.pad(j, K // 2, mode="edge"), (K, K)).reshape(-1, K * K)


def sums(image, q, blur, noise):
    """What least squares needs from one photograph; every fifth pixel is enough."""
    X = windows(damage(image, q, blur, noise, seed=3))[::5]
    Y = take_apart(image, q).reshape(q * q, -1).T[::5]
    return X.T @ X / len(X), X.T @ Y / len(X)


def solve(parts):
    """The 25 x q*q weights with the least squared error over the given parts."""
    XX, XY = (sum(p[i] for p in parts) / len(parts) for i in (0, 1))
    return np.linalg.solve(XX + 1e-3 * np.eye(K * K), XY)


def enlarge(j, weights, q):
    return rearrange((windows(j) @ weights).T.reshape(q * q, *j.shape), q)


def sharper_cubic(j, W, H):
    """The other usual cubic kernel, a = -0.75, as in OpenCV. `resize` is Pillow's, a = -0.5."""
    import cv2
    return cv2.resize(j.astype(np.float32), (W, H), interpolation=cv2.INTER_CUBIC)


def main():
    import torch

    maps = np.arange(24).reshape(4, 2, 3)
    print("four maps of 2 x 3, rearranged into 4 x 6:")
    print(rearrange(maps, 2))
    same = np.array_equal(rearrange(maps, 2), torch.nn.functional.pixel_shuffle(torch.tensor(maps)[None], 2)[0, 0].numpy())
    print("equal to PyTorch's pixel_shuffle:", same, "  taken apart again:", np.array_equal(take_apart(rearrange(maps, 2), 2), maps))

    photos = photographs()
    print("\nluma 0 to 255, clipped, q pixels cut from each border; dB averaged over 9 photographs,")
    print("each tested once by weights fitted on the photographs of the other folds")
    for q in (2, 4):
        S = {(d, n): sums(y, q, *DAMAGES[d]) for d in DAMAGES for n, y in photos.items()}
        fitted_on = {"shrink only": ["shrink only"], "blur 1.6": ["blur 1.6"], "all four": list(DAMAGES)}
        score, sharper = {}, {}
        for test in FOLDS:
            train = [n for n in photos if n not in test]
            W = {name: solve([S[d, n] for d in kinds for n in train]) for name, kinds in fitted_on.items()}
            if q == 4 and "coffee" in test:
                y = photos["coffee"]
                j = damage(y, q)
                three = [y, resize(j, y.shape[1], y.shape[0]), enlarge(j, W["shrink only"], q)]
                strip = np.hstack([codes(z[200:360, 280:440]) for z in three])
                Image.fromarray(strip.astype(np.uint8)).save("enlarged.png")
            for n in test:
                y = photos[n]
                sharper[n] = psnr(sharper_cubic(damage(y, q), y.shape[1], y.shape[0]), y, q)
                for d in DAMAGES:
                    j = damage(y, q, *DAMAGES[d], seed=9)
                    score[d, n] = [psnr(resize(j, y.shape[1], y.shape[0]), y, q)] + [psnr(enlarge(j, w, q), y, q) for w in W.values()]
        print(f"\nq = {q}, shrink only   cubic a = -0.5   a = -0.75   fitted   gain over a = -0.5   over a = -0.75")
        for n in photos:
            cubic, fitted = score["shrink only", n][:2]
            print(f"  {n:22s}{cubic:10.2f}{sharper[n]:12.2f}{fitted:9.2f}{fitted - cubic:+16.2f}{fitted - sharper[n]:+17.2f}")
        gain = np.array([score["shrink only", n][1] - sharper[n] for n in photos])
        print("q = {}: gain over cubic a = -0.75, shrink only {:+.2f}  ({:+.2f} to {:+.2f})  {:d} of 9".format(q, *interval(gain), (gain > 0).sum()))
        print(f"q = {q}: gain over cubic a = -0.5 (95% interval) and photographs won, by the damage the layer was fitted on")
        for d in DAMAGES:
            table = np.array([score[d, n] for n in photos])
            print(f"  tested on {d}, cubic {table[:, 0].mean():.2f}")
            for k, name in enumerate(fitted_on, 1):
                gain = table[:, k] - table[:, 0]
                print("    fitted on {:12s}{:+7.2f}  ({:+.2f} to {:+.2f})  {:d} of 9".format(name, *interval(gain), (gain > 0).sum()))

        if q == 4:
            y = photos["coffee"]
            j, w = damage(y, q), W["shrink only"]
            whole = enlarge(j, w, q)
            half = j.shape[1] // 2
            print("\ncoffee enlarged in two tiles that share a margin of small pixels")
            for margin in (0, 1, 2, 3):
                left = enlarge(j[:, :half + margin], w, q)[:, :half * q]
                right = enlarge(j[:, half - margin:], w, q)[:, margin * q:]
                print(f"  margin {margin}: largest difference from the whole picture {np.abs(np.hstack([left, right]) - whole).max():.2f} codes")


if __name__ == "__main__":
    main()
