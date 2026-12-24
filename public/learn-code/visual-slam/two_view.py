"""Two pictures: from an essential matrix to a movement, and from two rays to a point."""
import cv2
import numpy as np
from scipy.optimize import least_squares


def turn_matrix(degrees_xyz):
    return cv2.Rodrigues(np.radians(np.array(degrees_xyz, float)))[0]


def cross(t):
    return np.array([[0, -t[2], t[1]], [t[2], 0, -t[0]], [-t[1], t[0], 0]])


def project(K, R, t, X):
    Xc = X @ R.T + t
    return (Xc[:, :2] / Xc[:, 2:]) @ K[:2, :2].T + K[:2, 2]


def rays(K, uv):
    return np.c_[uv, np.ones(len(uv))] @ np.linalg.inv(K).T


def legal(E):
    """Nearest matrix whose singular values are 1, 1, 0."""
    U, _, Vt = np.linalg.svd(E)
    return U @ np.diag([1, 1, 0]) @ Vt


def four_choices(E):
    U, _, Vt = np.linalg.svd(E)
    U, Vt = U * np.sign(np.linalg.det(U)), Vt * np.sign(np.linalg.det(Vt))
    W = np.array([[0, -1, 0], [1, 0, 0], [0, 0, 1.0]])
    return [(R, sign * U[:, 2]) for R in (U @ W @ Vt, U @ W.T @ Vt) for sign in (1, -1)]


def triangulate(P1, P2, q1, q2):
    """Points from two rays. P = [R | t]; q = rays (x_n, y_n, 1). Two rows per view, then the SVD."""
    X = []
    for a, b in zip(q1, q2):
        A = np.stack([a[0] * P1[2] - P1[0], a[1] * P1[2] - P1[1],
                      b[0] * P2[2] - P2[0], b[1] * P2[2] - P2[1]])
        h = np.linalg.svd(A)[2][-1]
        X.append(h[:3] / h[3])
    return np.array(X)


def in_front(R, t, q1, q2):
    X = triangulate(np.eye(3, 4), np.c_[R, t], q1, q2)
    return (X[:, 2] > 0) & ((X @ R.T + t)[:, 2] > 0)


def line_miss(R, t, q1, q2, f):
    """How far each match lies from its epipolar lines, in pixels (Sampson's approximation)."""
    E = cross(t) @ R
    l2, l1 = q1 @ E.T, q2 @ E
    return f * (q2 * l2).sum(1) / np.sqrt((l2[:, :2]**2).sum(1) + (l1[:, :2]**2).sum(1))


def refine(R, t, q1, q2, f, limit=1.0, rounds=3):
    """Adjust turn and direction until the agreeing matches lie on their lines; choose them again; repeat."""
    for _ in range(rounds):
        use = np.abs(line_miss(R, t, q1, q2, f)) < limit
        def moved(w):
            s = t + w[3:]
            return cv2.Rodrigues(w[:3])[0] @ R, s / np.linalg.norm(s)
        w = least_squares(lambda w: line_miss(*moved(w), q1[use], q2[use], f), np.zeros(6),
                          loss='soft_l1', f_scale=.5).x
        R, t = moved(w)
    return R, t


def turn_error(A, B):
    return np.degrees(np.arccos(np.clip((np.trace(A.T @ B) - 1) / 2, -1, 1)))


def direction_error(a, b):
    return np.degrees(np.arccos(np.clip(np.ravel(a) @ np.ravel(b) / np.linalg.norm(a) / np.linalg.norm(b), -1, 1)))
