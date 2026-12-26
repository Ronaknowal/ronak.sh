"""How much of a hole can be filled without understanding? Blend the surroundings into it, and measure.

Blending: every hidden pixel becomes the mean of its (up to four) neighbours. That is one linear system with
one solution, solved exactly here. Eleven photographs from scikit-image and scikit-learn, the same 30 masks for all.

    python blending.py photos      python blending.py mats
"""
import json, sys

import numpy as np
from scipy import sparse
from scipy.sparse.linalg import splu

GRID, PATCH = 14, 16                    # 14 x 14 patches of 16 x 16 pixels
SHARES, MASKS = (0.10, 0.25, 0.50, 0.75, 0.90), 30


def random_holes(grid, share, rng):
    hidden = np.zeros(grid * grid, bool)
    hidden[rng.permutation(grid * grid)[:round(grid * grid * share)]] = True
    return hidden.reshape(grid, grid)


def block_holes(grid, share, rng):
    """Rectangles of 16 patches or more, one over another, until the share is reached exactly."""
    want, hidden = round(grid * grid * share), np.zeros((grid, grid), bool)
    while hidden.sum() < want:
        area, shape = rng.uniform(16, max(17, want / 2)), np.exp(rng.uniform(np.log(0.3), -np.log(0.3)))
        h, w = (int(np.clip(round(q), 1, grid)) for q in (np.sqrt(area * shape), np.sqrt(area / shape)))
        a, b = rng.integers(0, grid - h + 1), rng.integers(0, grid - w + 1)
        new = [(i, j) for i in range(a, a + h) for j in range(b, b + w) if not hidden[i, j]]
        for i, j in new[:want - hidden.sum()]:
            hidden[i, j] = True
    return hidden


def grid_holes(grid, start):
    """Three of four, regularly: one visible patch in every square of 2 x 2."""
    hidden = np.ones((grid, grid), bool)
    hidden[start // 2::2, start % 2::2] = False
    return hidden


def blend(pictures, hidden, patch):
    """pictures (count, side, side); hidden (grid, grid) True for a hole. Returns filled pictures and the pixel mask."""
    mask = np.kron(hidden, np.ones((patch, patch), bool))
    side, holes = mask.shape[0], np.flatnonzero(mask)
    number = np.full(side * side, -1); number[holes] = np.arange(len(holes))
    row, col = np.divmod(holes, side)
    flat = pictures.reshape(len(pictures), -1).astype(float)
    known, count, a, b = np.zeros((len(holes), len(pictures))), np.zeros(len(holes)), [], []
    for down, right in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        inside = (row + down >= 0) & (row + down < side) & (col + right >= 0) & (col + right < side)
        count += inside
        k = np.flatnonzero(inside); next_to = (row[k] + down) * side + col[k] + right
        hole = number[next_to] >= 0
        a.append(k[hole]); b.append(number[next_to[hole]])
        known[k[~hole]] += flat[:, next_to[~hole]].T
    a, b, every = np.concatenate(a), np.concatenate(b), np.arange(len(holes))
    system = sparse.csc_matrix((np.r_[-np.ones(len(a)), count], (np.r_[a, every], np.r_[b, every])))
    flat[:, holes] = splu(system).solve(known).T
    return flat.reshape(pictures.shape), mask


def misses(pictures, hidden, patch):
    """Average squared miss in the holes: of blending, and of one grey tone (the mean of what is visible)."""
    filled, mask = blend(pictures, hidden, patch)
    grey = pictures[:, ~mask].mean(1)[:, None]
    return ((filled - pictures)[:, mask] ** 2).mean(1), ((grey - pictures[:, mask]) ** 2).mean(1)


def photographs(side=GRID * PATCH):
    from skimage import color, data, transform
    from sklearn.datasets import load_sample_images
    found = {n: getattr(data, n)() for n in ("astronaut", "coffee", "chelsea", "camera", "rocket", "coins", "brick", "grass", "gravel")}
    found.update(zip(("china", "flower"), load_sample_images().images))
    out = {}
    for name, x in found.items():
        x = color.rgb2gray(x / 255.0) if x.ndim == 3 else x / 255.0
        h, w = x.shape; s = min(h, w)
        out[name] = transform.resize(x[(h - s) // 2:(h + s) // 2, (w - s) // 2:(w + s) // 2], (side, side), anti_aliasing=True)
    return out


def photo_study():
    photos = photographs(); names, x = list(photos), np.stack(list(photos.values()))
    p = x.reshape(len(x), GRID, PATCH, GRID, PATCH).swapaxes(2, 3).reshape(len(x), GRID * GRID, -1)
    between = p.mean(2).var(1) / x.var((1, 2))
    rng, out = np.random.default_rng(0), dict(between=dict(zip(names, between.round(4).tolist())))
    for shape in ("random", "block", "grid"):
        for share in SHARES if shape != "grid" else (0.75,):
            holes = ([grid_holes(GRID, k) for k in range(4)] if shape == "grid" else
                     [(random_holes if shape == "random" else block_holes)(GRID, share, rng) for _ in range(MASKS)])
            got = np.array([misses(x, h, PATCH) for h in holes])                      # masks x (blend, grey) x photos
            mean, each = 1 - got[:, 0].mean(0) / got[:, 1].mean(0), 1 - got[:, 0] / got[:, 1]
            out[f"{shape} {share}"] = {n: [round(float(v), 4) for v in (mean[i], each[:, i].min(), each[:, i].max())] for i, n in enumerate(names)}
    json.dump(out, open("blending-photos.json", "w"))
    report(out)


def report(out):
    names = sorted(out["between"], key=out["between"].get, reverse=True)
    print("Share of the spread that lies BETWEEN patches")
    print("  " + ", ".join(f"{n} {out['between'][n]:.2f}" for n in names))
    print("Share of the grey tone's miss that blending takes away: all masks together (single masks from, to)")
    for shape, shares in (("random", SHARES), ("block", SHARES), ("grid", (0.75,))):
        print(f"{shape:10s}" + "".join(f"{q:>11.0%} hidden   " for q in shares) + ("(4 masks)" if shape == "grid" else "(30 masks)"))
        for n in names:
            print(f"  {n:10s}" + " ".join("{:5.2f} ({:5.2f},{:5.2f})".format(*out[f"{shape} {q}"][n]) for q in shares))


def mat_study():
    import mats
    m = mats.make_mats(300, 12); rng = np.random.default_rng(4)
    print("Mats: share of the grey answer's miss that blending takes away")
    for share in (0.25, 0.50, 0.75, 0.90):
        a = b = 0; asked, given = [], []
        for x in m["x"]:
            hidden = random_holes(mats.GRID, share, rng); one, two = misses(x[None], hidden, mats.PATCH)
            a += one[0] * hidden.sum(); b += two[0] * hidden.sum()
            z = blend(x[None], hidden, mats.PATCH)[0]
            asked.append(mats.even_out(mats.patches(x[None]))[0, hidden.ravel()]); given.append(mats.even_out(mats.patches(z))[0, hidden.ravel()])
        t, g = np.concatenate(asked), np.concatenate(given)
        full, k = 1 - ((t - g) ** 2).sum() / (t**2).sum(), (t * g).sum() / (g * g).sum()
        print(f"  hidden {share:.0%}: brightness {1 - a / b:.2f} | evened-out patches: at full strength {full:.2f}, "
              f"weakened to its best strength ({k:.2f} of it) {1 - ((t - k * g) ** 2).sum() / (t**2).sum():.3f}")


if __name__ == "__main__":
    {"photos": photo_study, "mats": mat_study}[sys.argv[1]]()
