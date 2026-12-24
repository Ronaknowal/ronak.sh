"""Visual odometry: start from two pictures, place each next picture on the map, add points."""
import cv2
import numpy as np
from adjust import adjust, residuals
from room import K


def find_features(pictures, count=900):
    """SIFT points and descriptors (square-rooted, so that a dot product compares them)."""
    sift, out = cv2.SIFT_create(count), []
    for picture in pictures:
        points, d = sift.detectAndCompute(picture, None)
        out.append((np.array([p.pt for p in points]), np.sqrt(d / d.sum(1, keepdims=True)).astype(np.float32)))
    return out


def match(d1, d2, ratio=.8):
    """Ratio test, and each must be the other's nearest."""
    close = d1 @ d2.T
    i, best = np.arange(len(d1)), np.argsort(-close, 1)[:, :2]
    first, second = (np.sqrt(np.maximum(2 - 2 * close[i, best[:, k]], 0)) for k in (0, 1))
    ok = (first < ratio * second) & (close.argmax(0)[best[:, 0]] == i)
    return i[ok], best[ok, 0]


class Lost(Exception):
    pass


class Tracker:
    def __init__(self, features, window=0):
        self.features, self.window = features, window
        self.R, self.t, self.X = {}, {}, np.zeros((0, 3))
        self.point_of = [np.full(len(f[0]), -1) for f in features]        # which map point each feature shows
        self.fewest = 10**9

    def pixels(self, k, i): return self.features[k][0][i]

    def add_points(self, a, b, least_angle=1.0):
        i, j = match(self.features[a][1], self.features[b][1])
        unused = (self.point_of[a][i] < 0) & (self.point_of[b][j] < 0)
        i, j = i[unused], j[unused]
        if not len(i): return
        Pa, Pb = np.c_[self.R[a], self.t[a]], np.c_[self.R[b], self.t[b]]
        X = cv2.triangulatePoints(K @ Pa, K @ Pb, self.pixels(a, i).T, self.pixels(b, j).T)
        X = (X[:3] / X[3]).T
        good, rays = np.ones(len(X), bool), []
        for P, uv in ((Pa, self.pixels(a, i)), (Pb, self.pixels(b, j))):
            Xc = X @ P[:, :3].T + P[:, 3]
            good &= (Xc[:, 2] > 0) & (np.linalg.norm(Xc[:, :2] / Xc[:, 2:] * 800 + K[:2, 2] - uv, axis=1) < 2)
            ray = Xc @ P[:, :3]; rays.append(ray / np.linalg.norm(ray, axis=1, keepdims=True))
        good &= np.degrees(np.arccos(np.clip((rays[0] * rays[1]).sum(1), -1, 1))) > least_angle
        numbers = len(self.X) + np.arange(good.sum())
        self.X = np.r_[self.X, X[good]]
        self.point_of[a][i[good]] = self.point_of[b][j[good]] = numbers

    def start(self, k):
        i, j = match(self.features[0][1], self.features[k][1])
        a, b = self.pixels(0, i), self.pixels(k, j)
        E, inlier = cv2.findEssentialMat(a, b, K, cv2.RANSAC, .999, 1.0)
        in_front, R, t, _ = cv2.recoverPose(E[:3], a, b, K, mask=inlier)
        self.R, self.t = {0: np.eye(3), k: R}, {0: np.zeros(3), k: t.ravel()}
        self.add_points(0, k)
        self.adjust([0, k], [0])
        size = np.linalg.norm(self.t[k]); self.t[k] /= size; self.X /= size          # first step := 1
        return len(i), in_front

    def place(self, k, recent):
        pts, feats = [], []
        for r in recent:
            i, j = match(self.features[r][1], self.features[k][1])
            known = self.point_of[r][i] >= 0
            pts.append(self.point_of[r][i[known]]); feats.append(j[known])
        pts, feats = np.concatenate(pts), np.concatenate(feats)
        feats, first = np.unique(feats, return_index=True); pts = pts[first]
        if len(pts) < 10: raise Lost(k)
        _, turn, t, inlier = cv2.solvePnPRansac(self.X[pts], self.pixels(k, feats), K, None,
                                                reprojectionError=2.0, iterationsCount=300, confidence=.999)
        if inlier is None or len(inlier) < 10: raise Lost(k)                # nothing to stand on any more
        inlier = inlier.ravel(); self.fewest = min(self.fewest, len(inlier))
        turn, t = cv2.solvePnPRefineLM(self.X[pts[inlier]], self.pixels(k, feats[inlier]), K, None, turn, t)
        self.R[k], self.t[k] = cv2.Rodrigues(turn)[0], t.ravel()
        _, once = np.unique(pts[inlier], return_index=True)
        self.point_of[k][feats[inlier[once]]] = pts[inlier[once]]

    def observations(self, frames):
        cam, pt, uv = [], [], []
        for a, k in enumerate(frames):
            i = np.flatnonzero(self.point_of[k] >= 0)
            cam.append(np.full(len(i), a)); pt.append(self.point_of[k][i]); uv.append(self.pixels(k, i))
        cam, pt, uv = map(np.concatenate, (cam, pt, uv))
        twice = np.bincount(pt, minlength=len(self.X))[pt] > 1
        return cam[twice], pt[twice], uv[twice]

    def adjust(self, frames, fixed, max_steps=8, watch=None):
        cam, pt, uv = self.observations(frames)
        used, pt = np.unique(pt, return_inverse=True)
        R, t = np.array([self.R[k] for k in frames]), np.array([self.t[k] for k in frames])
        R, t, X, steps, settled = adjust(R, t, self.X[used], cam, pt, uv,
                                         [frames.index(f) for f in fixed], max_steps, watch=watch)
        self.X[used] = X
        for a, k in enumerate(frames): self.R[k], self.t[k] = R[a], t[a]
        return dict(points=len(used), observations=len(uv), steps=steps, settled=settled)

    def drop_misfits(self, frames, limit=3.0):
        for k in frames:
            i = np.flatnonzero(self.point_of[k] >= 0)
            e, _ = residuals(self.R[k][None], self.t[k][None], self.X[self.point_of[k][i]],
                             np.zeros(len(i), int), np.arange(len(i)), self.pixels(k, i))
            self.point_of[k][i[np.linalg.norm(e, axis=1) > limit]] = -1

    def run(self, second=2):
        cv2.setRNGSeed(1)
        found = self.start(second)
        for k in range(1, second): self.place(k, [0, second])
        for k in range(second + 1, len(self.features)):
            recent = list(range(k - 1, max(-1, k - 4), -1))
            self.place(k, recent)
            for r in recent: self.add_points(r, k)
            if self.window:
                frames = list(range(max(0, k - self.window + 1), k + 1))
                self.adjust(frames, frames[:2])
                self.drop_misfits(frames)
        return found

    def path(self, pictures=None):
        ks = range(pictures or len(self.features))
        R, t = np.array([self.R[k] for k in ks]), np.array([self.t[k] for k in ks])
        return R, -np.einsum('nji,nj->ni', R, t)                          # C_w = -R^T t
