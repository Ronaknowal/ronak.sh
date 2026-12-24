"""Lucas-Kanade: one window, one vector. Then repeated steps, then a pyramid."""
import cv2
import numpy as np
from skimage import data

from moving_scene import FINE, average_blocks, grid, read, read_back, scene


def slopes(I):
    """Grey levels per pixel to the right and downwards, from the two neighbours."""
    p = np.pad(I, 1, mode="edge")
    return (p[1:-1, 2:] - p[1:-1, :-2]) / 2, (p[2:, 1:-1] - p[:-2, 1:-1]) / 2


def window_matrix(I, size):
    """The entries of G at every pixel, averaged over a size x size window, and both eigenvalues."""
    Iu, Iv = slopes(I)
    mean = lambda a: cv2.blur(a, (size, size))
    a, b, c = mean(Iu * Iu), mean(Iu * Iv), mean(Iv * Iv)
    half, spread = (a + c) / 2, np.sqrt(((a - c) / 2) ** 2 + b * b)
    return a, b, c, half + spread, half - spread


def lucas_kanade(I1, I2, size=11, steps=10, levels=1, watch=None):
    """`watch(D, scale)`, if given, is called after every step."""
    pyramid = [(I1, I2)]
    for _ in range(levels - 1):
        pyramid.append(tuple(cv2.pyrDown(a) for a in pyramid[-1]))      # blur, keep every second pixel
    D = None
    for level, (A, B) in reversed(list(enumerate(pyramid))):
        if D is None:
            D = np.zeros(A.shape + (2,))
        else:                                                           # coarse pixel c sits at 2c
            u, v = grid(A.shape)
            D = 2 * np.stack([read(D[..., i], u / 2, v / 2) for i in (0, 1)], -1)
        Iu, Iv = slopes(A)
        mean = lambda a: cv2.blur(a, (size, size))
        a, b, c, _, smaller = window_matrix(A, size)
        enough = smaller > 1e-3
        det = np.where(enough, a * c - b * b, 1)
        for _ in range(steps):
            # the brightness left over at flow D, written as a function of the whole flow
            left = read_back(B, D) - A - Iu * D[..., 0] - Iv * D[..., 1]
            h1, h2 = -mean(Iu * left), -mean(Iv * left)
            new = np.stack([(c * h1 - b * h2) / det, (a * h2 - b * h1) / det], -1)
            change = np.where(enough[..., None], new - D, 0)
            length = np.linalg.norm(change, axis=-1, keepdims=True)
            D = D + change / np.maximum(1, length / (size // 2))        # no step longer than half a window
            if watch:
                watch(D, 2 ** level)
    return D


def end_point_error(D, truth):
    return np.linalg.norm(D - truth, axis=-1)


def by_hand():
    slope = np.array([[4, 0], [0, 2], [4, 2]], float)
    I_t = np.array([-2, 2, 0], float)
    G, h = slope.T @ slope, -slope.T @ I_t
    print("G =", G.tolist(), " h =", h.tolist(), " flow =", np.linalg.solve(G, h).tolist())
    print("eigenvalues of G:", np.linalg.eigvalsh(G).round(2).tolist())


def aperture():
    """A soft straight edge seen through a round hole. Its slope points 30 degrees below 'right'."""
    n = np.array([np.cos(np.pi / 6), np.sin(np.pi / 6)])
    v, u = np.mgrid[:41, :41] - 20.0
    edge = lambda s: 128 + 80 * np.tanh(((u - s[0]) * n[0] + (v - s[1]) * n[1]) / 2.5)
    hole, A = np.hypot(u, v) <= 10, edge((0, 0))
    Iu, Iv = (a[hole] for a in slopes(A))
    S = np.stack([Iu, Iv], 1)
    G = S.T @ S / hole.sum()
    print("eigenvalues of G per pixel:", np.linalg.eigvalsh(G).round(1).tolist())
    for move in ((1, 0), (0.75, 0.4330127), (0, 1.7320508), (1.5, -0.8660254)):
        B = edge(move)
        h = -S.T @ (B - A)[hole] / hole.sum()
        D = np.linalg.pinv(G, rcond=1e-3) @ h                           # use only the direction with evidence
        same = np.abs(B - edge((1, 0)))[hole].max()
        print(f"true move ({move[0]:5.2f}, {move[1]:5.2f})  second picture differs from the first row's by at most {same:.4f}"
              f"  found ({D[0]:.2f}, {D[1]:.2f})")


def reach():
    """Stones only. In which share of windows is the answer within half a pixel?"""
    stones = data.gravel().astype(float)
    cut = lambda dx, dy: average_blocks(stones[60 - dy:460 - dy, 60 - dx:460 - dx])
    print("shift in px   1 step  10 steps  2 levels  3 levels  4 levels")
    table = {}
    for dx, dy in ((4, 2), (8, 4), (12, 0), (16, 0), (24, 0), (32, 0), (48, 0)):
        I1, I2, truth, row = cut(0, 0), cut(dx, dy), np.array([dx, dy]) / FINE, []
        for steps, levels in ((1, 1), (10, 1), (10, 2), (10, 3), (10, 4)):
            e = end_point_error(lucas_kanade(I1, I2, 11, steps, levels), truth)[20:-20, 20:-20]
            row.append((e < 0.5).mean())
        table[f"{dx / FINE:g}, {dy / FINE:g}"] = row
        print(f"{dx / FINE:4g}, {dy / FINE:<4g}" + "".join(f"{r:10.2f}" for r in row))
    return table


def texture_and_error():
    """Move the coffee photograph by (1.5, -1) and add noise. Does the smaller eigenvalue warn us?"""
    grey = cv2.cvtColor(data.coffee(), cv2.COLOR_RGB2GRAY).astype(float)
    cut = lambda dx, dy: average_blocks(grey[40 - dy:360 - dy, 40 - dx:560 - dx])
    rng = np.random.default_rng(1)
    I1, I2 = cut(0, 0), cut(6, -4)
    I1, I2 = I1 + rng.normal(0, 5, I1.shape), I2 + rng.normal(0, 5, I2.shape)
    inner = np.s_[10:-10, 10:-10]
    e = end_point_error(lucas_kanade(I1, I2), (1.5, -1))[inner]
    smaller = window_matrix(I1, 11)[4][inner]
    cuts = np.quantile(smaller, [0, .1, .25, .5, .75, .9, 1])
    print("smaller eigenvalue    median error   wrong by over 0.5 px")
    for lo, hi in zip(cuts, cuts[1:]):
        pick = (smaller >= lo) & (smaller <= hi)
        print(f"{lo:7.0f} to {hi:5.0f} {np.median(e[pick]):12.2f} px {(e[pick] > 0.5).mean():14.0%}")


def against_opencv():
    s = scene()
    whole = lambda a: np.round(a).astype(np.uint8)
    points = cv2.goodFeaturesToTrack(whole(s["I1"]), 200, 0.05, 5)[:, 0]
    moved, _, _ = cv2.calcOpticalFlowPyrLK(whole(s["I1"]), whole(s["I2"]), points, None, winSize=(11, 11), maxLevel=2)
    u, v = points.astype(int).T
    ours, theirs, truth = lucas_kanade(s["I1"], s["I2"], levels=3)[v, u], moved - points, s["D"][v, u]
    for name, D in (("ours", ours), ("OpenCV", theirs)):
        e = end_point_error(D, truth)
        print(f"{name:7s} median error {np.median(e):.3f} px, wrong by over 1 px: {(e > 1).mean():.0%}")
    gap = end_point_error(ours, theirs)
    print(f"the two answers differ by a median of {np.median(gap):.3f} px")


def save_for_page():
    """Data of the first two labs: pieces of the pictures at the fine scale, and the path of each estimate."""
    import base64, json
    from moving_scene import cup
    grey = cv2.cvtColor(data.coffee(), cv2.COLOR_RGB2GRAY)
    stones, side = data.gravel(), 148                                   # 37 pixels at the fine scale
    piece = lambda a, u, v: base64.b64encode(a[v - side // 2:v + side // 2, u - side // 2:u + side // 2].tobytes()).decode()
    places = dict(plain=piece(grey, 450, 230), edge=piece(grey, 138, 314), corner=piece(grey, 350, 266), stones=piece(stones, 256, 200))
    texture, reach_of = stones.astype(float), {}
    cut = lambda dx: average_blocks(texture[60:460, 60 - dx:460 - dx])
    for shift in range(1, 13):
        for levels in range(1, 5):
            path = []
            D = lucas_kanade(cut(0), cut(4 * shift), 11, 10, levels,
                             watch=lambda D, scale: path.append(round(float(np.median(D[len(D) // 4:-len(D) // 4, len(D) // 4:-len(D) // 4, 0]) * scale), 2)))
            good = end_point_error(D, (shift, 0))[20:-20, 20:-20] < 0.5
            reach_of[f"{shift}-{levels}"] = dict(path=path, good=round(float(good.mean()), 3))
    json.dump(dict(side=side, places=places, reach=reach_of), open("windows.json", "w"), separators=(",", ":"))


if __name__ == "__main__":
    import sys
    for title, run in (("three pixels, by hand", by_hand), ("an edge through a hole", aperture), ("how far does it reach?", reach),
                       ("texture against error", texture_and_error), ("200 corners of the cup scene", against_opencv)):
        print(f"--- {title}")
        run()
    if "--save" in sys.argv:
        save_for_page()
