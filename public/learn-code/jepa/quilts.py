"""Quilts sewn from offcuts of one striped cloth. NumPy.

A picture is 32 x 32 threads. Its cloth is one of eight: four directions, two widths. A quilt has 16 pieces of
8 x 8 threads; every piece is sewn in at its own offset, so its stripes do not line up with the neighbours'.
The control is the uncut cloth: one line of `draw` is different. The networks see patches of 4 x 4 threads.
"""
import numpy as np

SIDE, PIECE, PATCH, GRID, N = 32, 8, 4, 8, 64
STRIPE, GRAIN = 0.1, 0.1
SCALE = 0.1868                         # the unit of brightness, kept from the mats of the masked-autoencoder lesson
ANGLES, WIDTHS = np.deg2rad([0, 45, 90, 135]), np.array([5.0, 8.0])
ROW, COLUMN = np.mgrid[0:SIDE, 0:SIDE]


def draw(count, seed, cut=True, sewings=None):
    """Pictures and their cloth (0 to 7). cut=False: the stripes run through.
    sewings: for `what_it_holds`; then 8 cloths x that many sewings x 4 grains, in this order."""
    rng = np.random.default_rng(seed)
    if sewings:
        count = 8 * sewings * 4
    cloth = np.arange(count) // (4 * sewings) if sewings else rng.integers(0, 8, count)
    angle, width = ANGLES[cloth % 4][:, None, None], WIDTHS[cloth // 4][:, None, None]
    offset = rng.uniform(0, 2 * np.pi, (count, SIDE // PIECE, SIDE // PIECE))
    if sewings:
        offset = offset[::4].repeat(4, 0)
    if not cut:
        offset = np.broadcast_to(offset[:, :1, :1], offset.shape)        # the only difference
    offset = offset.repeat(PIECE, 1).repeat(PIECE, 2)
    x = STRIPE * np.sin(2 * np.pi / width * (np.cos(angle) * COLUMN + np.sin(angle) * ROW) + offset)
    return (x + GRAIN * rng.standard_normal(x.shape)).astype("f4"), cloth


def patches(x):
    """(pictures, 32, 32) -> (pictures, 64 patches, 16 threads), in units of SCALE."""
    return (x / SCALE).reshape(-1, GRID, PATCH, GRID, PATCH).swapaxes(2, 3).reshape(-1, N, PATCH * PATCH).astype("f4")


def stripe_strengths(x):
    """The rule without training: how strong every wave is in the whole picture, not where it lies."""
    return np.abs(np.fft.rfft2(x)).reshape(len(x), -1)


def strengths_by_piece(x):
    """The same inside every piece, averaged over the 16 pieces."""
    p = x.reshape(-1, 4, PIECE, 4, PIECE).swapaxes(2, 3)
    return np.sqrt((np.abs(np.fft.rfft2(p)) ** 2).mean((1, 2))).reshape(len(x), -1)


if __name__ == "__main__":
    for name, cut in (("quilts", True), ("uncut cloth", False)):
        x, _ = draw(4000, 0, cut)
        print(f"{name}: variance {x.var():.4f} (stripes {STRIPE**2 / 2:.3f} + grain {GRAIN**2:.3f}); "
              f"the plain answer costs {(patches(x) ** 2).mean():.3f} (exact {(STRIPE**2 / 2 + GRAIN**2) / SCALE**2:.3f})")
