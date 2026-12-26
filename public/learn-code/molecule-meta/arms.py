"""Every rule ("arm") that ranks the untried flies of a new water.

An arm gets: the places of the measured flies (s), of the exam flies (q), the K readings ys
(strengths) and the K labels ya (works or not). It returns one list of predictions per
setting of its list; run_world.py chooses the setting on the choosing waters.

What an arm may use besides that is in `Book`: the fingerprints of all flies in the box,
and, for arms that practised, the past outings with their readings. No arm sees the hidden
properties, the kind of fish, the cliff rules or which flies a cliff hits.
"""
import numpy as np
from flies import similarity, N_CORE, N_BEAD

L_SMOOTH = [.001, .003, .01, .03, .1, .3, 1, 3, 10]
L_LINE = [.01, .03, .1, .3, 1, 3, 10, 30, 100, 300, 1000]
L_PULL = [.01, .1, 1, 10, 100, 1e3, 1e4, 1e5, 1e6]
L_DIRS = [(r, l) for r in (2, 4, 8, 16, 32) for l in (.01, .1, 1, 10, 100)]
L_DIRS_FP = [(r, c, l) for r in (2, 4, 8, 16) for c in (1, 3, 10, 30) for l in (1, 3, 10, 30, 100)]
L_NEAR = [(k, pw) for k in (1, 3, 5, 9, 16, 32) for pw in (1, 2, 4, 8)]
L_NEAR_DIRS = [(r, k) for r in (4, 8, 16, 32) for k in (3, 9, 16)]
L_SIMILAR = [1, 3, 10, 30, 100]
L_SIMILAR_FP = [(m, c, l) for m in (3, 10, 30, 100) for c in (3, 10, 30) for l in (.3, 3, 30, 300)]
L_DIRS_PARTS = [(r, l) for r in (2, 4, 8, 16, 32) for l in (.01, .1, 1, 10, 100)]
L_NET = [1e-4, 1e-3, .01, .1, 1, 10, 100]
FOREST_GRID = [dict(n_estimators=30, min_samples_leaf=a, max_features=b) for a in (1, 2, 4) for b in (.05, .1, .33, 1.0)]
FOREST = dict(n_estimators=30, min_samples_leaf=1, max_features=0.1)   # fixed on the tuning worlds, see data-provenance.md


def ridge_multi(Fs, Fq, ys, lams, w0=None):
    """Ridge regression for a whole list of penalties at once (K by K eigenproblem). w0: pull towards these weights."""
    xm = Fs.mean(0); A = Fs - xm; Q = Fq - xm
    mu = ys.mean(); b = ys - mu; add = 0.0
    if w0 is not None:
        b = b - A @ w0; add = Q @ w0
    e, U = np.linalg.eigh(A @ A.T)
    e = np.maximum(e, 0); Ub = U.T @ b; QU = (Q @ A.T) @ U
    return [QU @ (Ub / (e + l)) + mu + add for l in lams]


def parts_list(world):
    """The bare list of parts: which core piece at each of 3 positions, which bead (or none) in each of 4 slots."""
    P = np.zeros((world.n_fly, 3 * N_CORE + 4 * (N_BEAD + 1)))
    rows = np.arange(world.n_fly)
    for pos in range(3):
        P[rows, pos * N_CORE + world.core[:, pos]] = 1
    for slot in range(4):
        P[rows, 3 * N_CORE + slot * (N_BEAD + 1) + world.beads[:, slot] + 1] = 1
    return P


def train_trunk(INP, past, steps, decay, start, lr=0.01, h1=64, h2=16, batch=16):
    """Two hidden layers (64, 16, tanh) and one linear output per past water.

    Squared error on the readings of each past outing (its own average taken off), Adam,
    `batch` past waters drawn for every step, single precision. Returns the 16 features of every fly.
    """
    rng = np.random.default_rng([46, 7, start])
    f32 = np.float32
    n, m_out, d = len(past), len(past[0]["idx"]), INP.shape[1]
    A_all = INP[np.concatenate([t["idx"] for t in past])].astype(f32).reshape(n, m_out, d)
    y_all = np.array([t["p"] - t["p"].mean() for t in past]).astype(f32)
    prm = [rng.normal(0, 1 / np.sqrt(d), (d, h1)), np.zeros(h1), rng.normal(0, 1 / np.sqrt(h1), (h1, h2)), np.zeros(h2),
           rng.normal(0, 1 / np.sqrt(h2), (n, h2))]
    prm = [p.astype(f32) for p in prm]
    m = [np.zeros_like(p) for p in prm]; v = [np.zeros_like(p) for p in prm]
    nb = min(batch, n)
    for it in range(1, steps + 1):
        sel = rng.choice(n, nb, replace=False)
        A = A_all[sel].reshape(-1, d); y = y_all[sel].ravel(); heads = prm[4][sel]
        H1 = np.tanh(A @ prm[0] + prm[1]); H2 = np.tanh(H1 @ prm[2] + prm[3])
        H2r = H2.reshape(nb, m_out, h2)
        e = ((H2r * heads[:, None, :]).sum(2).ravel() - y) / f32(len(y))
        er = e.reshape(nb, m_out, 1)
        d2 = (er * heads[:, None, :]).reshape(-1, h2) * (1 - H2 ** 2)
        d1 = (d2 @ prm[2].T) * (1 - H1 ** 2)
        g_heads = np.zeros_like(prm[4]); g_heads[sel] = (er * H2r).sum(1)
        g = [A.T @ d1, d1.sum(0), H1.T @ d2, d2.sum(0), g_heads]
        for i in range(5):
            gi = g[i] + f32(decay) * prm[i]
            m[i] = f32(0.9) * m[i] + f32(0.1) * gi; v[i] = f32(0.999) * v[i] + f32(0.001) * gi ** 2
            prm[i] -= f32(lr) * (m[i] / f32(1 - 0.9 ** it)) / (np.sqrt(v[i] / f32(1 - 0.999 ** it)) + f32(1e-8))
    p64 = [p.astype(np.float64) for p in prm]
    feat = lambda Xin: np.tanh(np.tanh(Xin @ p64[0] + p64[1]) @ p64[2] + p64[3])
    F = feat(INP)
    Fp = feat(A_all.reshape(-1, d).astype(np.float64)).reshape(n, m_out, h2)
    loss = float(np.mean(((Fp * p64[4][:, None, :]).sum(2) - y_all) ** 2))
    return F, loss


class Book:
    """Everything that may be computed before the new water is seen."""

    def __init__(self, world, n_past=None, net=None, forest=False, shuffle_seed=0):
        self.w = world
        X = self.X = world.fp
        self.SIM = similarity(X, X)
        self.P = parts_list(world)
        past = self.past = world.past if n_past is None else world.past[:n_past]
        n = len(past)
        # one line per past water on its whole outing (ridge 1), on fingerprints and on the bare parts
        self.W = np.array([self._fit(X, t) for t in past])
        self.w_bar = self.W.mean(0)
        self.Vt = np.linalg.svd(self.W, full_matrices=False)[2]
        self.Z = {r: X @ self.Vt[:r].T for r in (2, 4, 8, 16, 32) if r <= n}
        self.G = X @ self.W.T                       # what each past water's line says about every fly
        Wp = np.array([self._fit(self.P, t) for t in past])
        Vp = np.linalg.svd(Wp, full_matrices=False)[2]
        self.Zp = {r: self.P @ Vp[:r].T for r in (2, 4, 8, 16, 32) if r <= n}
        self.R = np.zeros((world.n_fly, n))         # a fly's own past outcomes, 0 where it was not cast
        for j, t in enumerate(past):
            self.R[t["idx"], j] = t["p"] - t["p"].mean()
        self.rng = np.random.default_rng([46, world.seed, 5, shuffle_seed])
        self.F = {}
        if net:                                     # net = dict(inputs=("parts","fp"), steps=..., decay=..., start=...)
            for name in net["inputs"]:
                self.F[name], _ = train_trunk(self.P if name == "parts" else X, past, net["steps"], net["decay"], net.get("start", 0))
        self.forest = bool(forest)
        self.forest_list = FOREST_GRID if forest == "grid" else [FOREST]   # the grid is used on tuning worlds only

    @staticmethod
    def _fit(F, t):
        A = F[t["idx"]] - F[t["idx"]].mean(0)
        return A.T @ np.linalg.solve(A @ A.T + np.eye(len(t["idx"])), t["p"] - t["p"].mean())

    # ---- rules of the own outing
    def nearest(self, s, q, ys, ya):
        sim = self.SIM[np.ix_(q, s)]; o = np.argsort(-sim, 1); out = []
        for k, pw in L_NEAR:
            kk = min(k, len(s))
            ww = np.take_along_axis(sim, o[:, :kk], 1) ** pw + 1e-9
            out.append((ww * ys[o[:, :kk]]).sum(1) / ww.sum(1))
        return out

    def smooth(self, s, q, ys, ya):
        mu = ys.mean(); e, U = np.linalg.eigh(self.SIM[np.ix_(s, s)])
        Ub = U.T @ (ys - mu); QU = self.SIM[np.ix_(q, s)] @ U
        return [mu + QU @ (Ub / (np.maximum(e, 0) + l)) for l in L_SMOOTH]

    def forest_arm(self, s, q, ys, ya):
        from sklearn.ensemble import RandomForestRegressor
        return [RandomForestRegressor(random_state=0, n_jobs=1, **f).fit(self.X[s], ys).predict(self.X[q]) for f in self.forest_list]

    # ---- rules that practised on the past outings
    def similar_order(self, s, ys):
        g = self.G[s]; gc = g - g.mean(0); yc = ys - ys.mean()
        c = (gc * yc[:, None]).sum(0) / (np.sqrt((gc ** 2).sum(0)) * np.sqrt((yc ** 2).sum()) + 1e-12)
        return np.argsort(-c)

    def similar(self, s, q, ys, ya):
        o = self.similar_order(s, ys)
        return [self.G[q][:, o[:min(m, len(o))]].mean(1) for m in L_SIMILAR]

    def similar_fp(self, s, q, ys, ya):
        o = self.similar_order(s, ys); out = []
        for m in (3, 10, 30, 100):
            g = self.G[:, o[:min(m, len(o))]].mean(1)
            for c in (3, 10, 30):
                out += ridge_multi(np.hstack([c * g[s][:, None], self.X[s]]), np.hstack([c * g[q][:, None], self.X[q]]), ys, [.3, 3, 30, 300])
        return out

    def dirs(self, s, q, ys, ya, Z=None, rs=(2, 4, 8, 16, 32), lams=(.01, .1, 1, 10, 100)):
        Z = self.Z if Z is None else Z; out = []
        for r in rs:
            rr = r if r in Z else max(Z)
            out += ridge_multi(Z[rr][s], Z[rr][q], ys, lams)
        return out

    def dirs_fp(self, s, q, ys, ya):
        out = []
        for r in (2, 4, 8, 16):
            rr = r if r in self.Z else max(self.Z)
            for c in (1, 3, 10, 30):
                out += ridge_multi(np.hstack([c * self.Z[rr][s], self.X[s]]), np.hstack([c * self.Z[rr][q], self.X[q]]), ys, [1, 3, 10, 30, 100])
        return out

    def near_dirs(self, s, q, ys, ya):
        out = []
        for r, k in L_NEAR_DIRS:
            Zr = self.Z[r if r in self.Z else max(self.Z)]
            D = ((Zr[q][:, None, :] - Zr[s][None, :, :]) ** 2).sum(2)
            kk = min(k, len(s)); o = np.argsort(D, 1)[:, :kk]
            ww = 1.0 / (1e-3 + np.take_along_axis(D, o, 1))
            out.append((ww * ys[o]).sum(1) / ww.sum(1))
        return out

    def arms(self, which="all"):
        X, P = self.X, self.P
        A = {
            "own average": (lambda s, q, ys, ya: [np.full(len(q), ys.mean())], [None]),
            "shuffled": (lambda s, q, ys, ya: [self.rng.normal(size=len(q))], [None]),
            "nearest": (self.nearest, L_NEAR),
            "smooth": (self.smooth, L_SMOOTH),
            "line": (lambda s, q, ys, ya: ridge_multi(X[s], X[q], ys, L_LINE), L_LINE),
            "line on labels": (lambda s, q, ys, ya: ridge_multi(X[s], X[q], ya.astype(float), L_LINE), L_LINE),
            "line on parts": (lambda s, q, ys, ya: ridge_multi(P[s], P[q], ys, L_LINE), L_LINE),
            "past average, readings unused": (lambda s, q, ys, ya: [X[q] @ self.w_bar], [None]),
            "pull to the average": (lambda s, q, ys, ya: ridge_multi(X[s], X[q], ys, L_PULL, self.w_bar), L_PULL),
            "learned directions": (self.dirs, L_DIRS),
            "nearest by learned directions": (self.near_dirs, L_NEAR_DIRS),
            "directions plus fingerprint": (self.dirs_fp, L_DIRS_FP),
            "directions plus fingerprint on labels": (lambda s, q, ys, ya: self.dirs_fp(s, q, ya.astype(float), ya), L_DIRS_FP),
            "similar past waters": (self.similar, L_SIMILAR),
            "similar past waters plus fingerprint": (self.similar_fp, L_SIMILAR_FP),
            "line on the fly's past outcomes": (lambda s, q, ys, ya: ridge_multi(self.R[s], self.R[q], ys, L_LINE), L_LINE),
            "directions on parts": (lambda s, q, ys, ya: self.dirs(s, q, ys, ya, self.Zp, (2, 4, 8, 16, 32)), L_DIRS_PARTS),
        }
        if which == "light":
            keep = ("own average", "shuffled", "nearest", "smooth", "line", "past average, readings unused", "pull to the average",
                    "learned directions", "directions plus fingerprint", "similar past waters", "similar past waters plus fingerprint")
            A = {k: A[k] for k in keep}
        if self.forest:
            A["forest"] = (self.forest_arm, [(f["min_samples_leaf"], f["max_features"]) for f in self.forest_list])
        for name in self.F:
            F = self.F[name]
            A["network on " + ("parts" if name == "parts" else "fingerprint")] = (
                (lambda F: lambda s, q, ys, ya: ridge_multi(F[s], F[q], ys, L_NET))(F), L_NET)
        return A
