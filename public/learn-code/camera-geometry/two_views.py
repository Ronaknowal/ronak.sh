"""One pixel in camera 1 becomes a line in camera 2; then find that rule from matches alone."""
import cv2
import numpy as np
from camera_core import K, project, rotation

def cross_matrix(a):
    """cross_matrix(a) @ b equals the cross product of a and b."""
    return np.array([[0, -a[2], a[1]], [a[2], 0, -a[0]], [-a[1], a[0], 0.0]])

R = rotation([2, -6, 1])                         # camera 2 is turned a little...
C_2 = np.array([0.12, 0.01, 0.02])               # ...and stands 12 cm to the right of camera 1
t = -R @ C_2                                     # X_2 = R X_1 + t
E = cross_matrix(t) @ R
F = np.linalg.inv(K).T @ E @ np.linalg.inv(K)

one = lambda uv: np.c_[uv, np.ones(len(uv))]     # append the 1

def distance_to_line(F, uv1, uv2):
    """Pixels from each match to its epipolar line, averaged over the two pictures."""
    line2, line1 = one(uv1) @ F.T, one(uv2) @ F
    miss = np.abs((one(uv2) * line2).sum(1))
    return (miss / np.hypot(*line2[:, :2].T) + miss / np.hypot(*line1[:, :2].T)) / 2

def eight_point(uv1, uv2, normalise=True):
    """F from eight or more matches: the direction the system shrinks most, then rank 2."""
    def scaling(p):
        if not normalise:
            return np.eye(3)
        c, s = p.mean(0), np.sqrt(2) / np.linalg.norm(p - p.mean(0), axis=1).mean()
        return np.array([[s, 0, -s * c[0]], [0, s, -s * c[1]], [0, 0, 1]])
    A, B = scaling(uv1), scaling(uv2)
    a, b = one(uv1) @ A.T, one(uv2) @ B.T
    system = (b[:, :, None] * a[:, None, :]).reshape(-1, 9)
    G = np.linalg.svd(system)[2][-1].reshape(3, 3)
    U, s, Vt = np.linalg.svd(G)
    return B.T @ (U @ np.diag([s[0], s[1], 0]) @ Vt) @ A

def scene(rng, count, flat=False):
    """Points 1.5 to 6 m away that both cameras see (or points on one slanted wall)."""
    uv = rng.uniform([20, 20], [620, 460], (count * 4, 2))
    ray = one(uv) @ np.linalg.inv(K).T
    Z = 3 / (ray @ [0.3, 0.1, 1]) if flat else rng.uniform(1.5, 6, count * 4)
    X = ray * Z[:, None]
    uv2 = project(X, R, t)
    seen = ((uv2 > 0) & (uv2 < [639, 479])).all(1)
    return uv[seen][:count], uv2[seen][:count]

if __name__ == "__main__":
    line = F @ [519.5, 139.5, 1]
    line /= np.hypot(*line[:2])
    print("line for pixel (519.5, 139.5): {:.4f} u + {:.4f} v + {:.2f} = 0".format(*line))
    for Z in (1, 2, 4, 8, 1e9):
        uv = project(np.array([[0.25, -0.125, 1]]) * Z, R, t)
        print(f"  Z = {Z:4.0f} m -> {uv[0].round(2)}, {abs(one(uv)[0] @ line):.1e} px from the line")
    print("epipole in picture 2:", project(np.zeros((1, 3)), R, t)[0].round(1))
    print("singular values of E:", np.linalg.svd(E)[1].round(4), "  of F, largest = 1:", (lambda s: s / s[0])(np.linalg.svd(F)[1]))

    print("\nF from noisy matches (0.5 px per direction), scored on 200 other exact matches")
    print("median distance to the line over 200 repetitions, px")
    print(f"{'scene':>9s} {'matches':>8s} | {'plain':>6s} {'normalised':>11s} | {'normalised, on its own matches':>30s}")
    test = scene(np.random.default_rng(9999), 200)
    for flat in (False, True):
        for count in (8, 20, 100):
            scores = []
            for seed in range(200):
                rng = np.random.default_rng(seed)
                a, b = scene(rng, count, flat)
                a, b = a + rng.normal(0, 0.5, a.shape), b + rng.normal(0, 0.5, b.shape)
                G = eight_point(a, b)
                scores.append([np.median(distance_to_line(eight_point(a, b, False), *test)),
                               np.median(distance_to_line(G, *test)), np.mean(distance_to_line(G, a, b))])
            m = np.median(scores, 0)
            print(f"{'one wall' if flat else 'deep':>9s} {count:8d} | {m[0]:6.2f} {m[1]:11.2f} | {m[2]:30.2f}")
    a, b = scene(np.random.default_rng(0), 100)
    ours, library = eight_point(a, b), cv2.findFundamentalMat(a, b, cv2.FM_8POINT)[0]
    scaled = lambda G: G / G[2, 2]
    print("\nlargest entry difference from cv2.findFundamentalMat, exact matches: "
          f"{np.abs(scaled(ours) / scaled(library) - 1).max():.1e} (relative)")
