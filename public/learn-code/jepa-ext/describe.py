"""Descriptions of the readings: whitening, the self-forecasting loss, and two ways to look for its best.

A description is code = (whitened readings) @ Q with Q's columns orthonormal, so its numbers
have spread 1 and are uncorrelated (the guard, enforced exactly). The forecaster is a
straight line from (code_t, code_{t-1}, push_t) to code_{t+1}; the loss is the share of the
next description that it leaves unexplained, averaged over the description's numbers.
Ours, small and linear: not V-JEPA 2-AC and not DINO-WM.
"""
import claw                                   # sets the thread count before NumPy is imported
import numpy as np
from scipy.linalg import eigh
from scipy.optimize import minimize


class Whitener:
    """Centre the readings and turn them so that every kept direction has spread 1. Directions that hold
    only grain (variance under 3 x grain squared) are dropped."""

    def __init__(self, F, grain=claw.GRAIN):
        X = F.reshape(-1, F.shape[-1]); self.mean = X.mean(0)
        w, V = np.linalg.eigh(np.cov((X - self.mean).T)); keep = w > 3 * grain ** 2
        self.M = V[:, keep] / np.sqrt(w[keep])            # readings -> whitened
        self.back = (V[:, keep] * np.sqrt(w[keep])).T     # whitened -> readings (cells' own units)

    def __call__(self, F):
        return (F - self.mean) @ self.M


def fit_forecaster(Z, U, ridge=0.0, with_push=True):
    """Least squares: z_{t+1} = A1 z_t + A2 z_{t-1} + b push_t + c. Z: (plays, steps+1, k)."""
    k = Z.shape[-1]; fl = lambda a: a.reshape(-1, k)
    u = U[:, 1:].reshape(-1, 1)
    X = np.concatenate([fl(Z[:, 1:-1]), fl(Z[:, :-2]), u if with_push else 0 * u, np.ones_like(u)], 1)
    G = X.T @ X + ridge * len(X) * np.eye(X.shape[1])
    W = np.linalg.lstsq(G, X.T @ fl(Z[:, 2:]), rcond=None)[0]
    return W[:k].T, W[k:2 * k].T, W[2 * k], W[2 * k + 1]


def fit_cut(Z, U, lamp_col):
    """The same for a two-number description, with the lamp's row cut free: the lamp's forecast may use
    only the lamp, and the other number's forecast may not use the lamp."""
    o = 1 - lamp_col
    A1, A2, b, c = (np.zeros((2, 2)), np.zeros((2, 2)), np.zeros(2), np.zeros(2))
    a1, a2, bb, cc = fit_forecaster(Z[..., [o]], U)
    A1[o, o], A2[o, o], b[o], c[o] = a1[0, 0], a2[0, 0], bb[0], cc[0]
    a1, a2, bb, cc = fit_forecaster(Z[..., [lamp_col]], U, with_push=False)
    A1[lamp_col, lamp_col], A2[lamp_col, lamp_col], c[lamp_col] = a1[0, 0], a2[0, 0], cc[0]
    return A1, A2, b, c


def ahead(model, Z, U, h):
    """Unexplained share h steps ahead with forecasts fed back in (h = 1: one step). The average alone leaves 1."""
    A1, A2, b, c = model
    zm, z0 = Z[:, 0], Z[:, 1]
    for t in range(1, 1 + h):
        zm, z0 = z0, z0 @ A1.T + zm @ A2.T + U[:, t, None] * b + c
    return ((Z[:, 1 + h] - z0) ** 2).mean(0) / Z.reshape(-1, Z.shape[-1]).var(0)


def readout(Z, y, Zv, yv):
    """Share of y that a straight-line reader gets from the description, fitted on Z, scored on other plays."""
    X = np.c_[Z.reshape(-1, Z.shape[-1]), np.ones(y.size)]; Xv = np.c_[Zv.reshape(-1, Zv.shape[-1]), np.ones(yv.size)]
    w = np.linalg.lstsq(X, y.ravel(), rcond=None)[0]
    return float(1 - ((yv.ravel() - Xv @ w) ** 2).mean() / yv.var())


def complement(n):
    """Two orthonormal directions at right angles to n (3 numbers)."""
    n = n / np.linalg.norm(n)
    a = np.cross(n, [1.0, 0, 0] if abs(n[0]) < 0.9 else [0, 1.0, 0]); a /= np.linalg.norm(a)
    return np.stack([a, np.cross(n, a)], 1)


def angle(n1, n2):
    """Angle in degrees between two directions, whatever their signs."""
    c = abs(n1 @ n2) / (np.linalg.norm(n1) * np.linalg.norm(n2))
    return float(np.degrees(np.arccos(min(1.0, c))))


class Moments:
    """Second moments of the whitened readings Y (plays, steps+1, m). Every loss comes from them."""

    def __init__(self, Y, U, with_push=True):
        m = Y.shape[-1]; fl = lambda a: a.reshape(-1, m)
        y1 = fl(Y[:, 2:]); n = len(y1)
        ex = np.concatenate(([U[:, 1:].reshape(-1, 1)] if with_push else []) + [np.ones((n, 1))], 1)
        R = np.concatenate([fl(Y[:, 1:-1]), fl(Y[:, :-2]), ex], 1)
        self.m, self.e = m, ex.shape[1]
        self.Crr, self.Cr1, self.M11 = R.T @ R / n, R.T @ y1 / n, y1.T @ y1 / n
        y1c = y1 - y1.mean(0); self.C11 = y1c.T @ y1c / n                    # spread of the scored rows
        self.Res = self.M11 - self.Cr1.T @ np.linalg.solve(self.Crr, self.Cr1)   # left over when everything is given

    def loss(self, Q):
        """Unexplained share per number of the description Y @ Q. Q: (..., m, k); returns (...)."""
        Q = np.asarray(Q, float); m, e, k = self.m, self.e, Q.shape[-1]
        Qt = np.swapaxes(Q, -1, -2); lead = Q.shape[:-2]
        C, c1 = self.Crr, self.Cr1
        S = np.zeros(lead + (2 * k + e, 2 * k + e)); X = np.zeros(lead + (2 * k + e, k))
        sl = [slice(0, m), slice(m, 2 * m)]; ks = [slice(0, k), slice(k, 2 * k)]
        for i in range(2):
            for j in range(2):
                S[..., ks[i], ks[j]] = Qt @ C[sl[i], sl[j]] @ Q
            S[..., ks[i], 2 * k:] = Qt @ C[sl[i], 2 * m:]
            S[..., 2 * k:, ks[i]] = np.swapaxes(S[..., ks[i], 2 * k:], -1, -2)
            X[..., ks[i], :] = Qt @ c1[sl[i]] @ Q
        S[..., 2 * k:, 2 * k:] = C[2 * m:, 2 * m:]
        X[..., 2 * k:, :] = c1[2 * m:] @ Q
        res = Qt @ self.M11 @ Q - np.swapaxes(X, -1, -2) @ np.linalg.solve(S + 1e-13 * np.eye(2 * k + e), X)
        d = np.einsum("...ii->...i", res) / np.einsum("...ii->...i", Qt @ self.C11 @ Q)
        return d.mean(-1)

    def shares(self):
        """Unforeseeable share of each real direction, taken against the same spread as the loss:
        generalised eigenvalues of the left-over against the covariance of the scored rows. Lowest first."""
        ev, V = eigh(self.Res, self.C11)
        return ev, V

    # ---- three real directions: a description of two numbers is fixed by the one direction it drops,
    # ---- a description of one number by the one direction it keeps
    def _Q(self, n, k):
        n = n / np.linalg.norm(n)
        return n[:, None] if k == 1 else complement(n)

    def polish(self, n, k):
        """The one local routine, used for the exhaustive answer and for every random start."""
        r = minimize(lambda p: float(self.loss(self._Q(p, k))), n / np.linalg.norm(n), method="BFGS",
                     options=dict(gtol=1e-10, maxiter=300))
        n = r.x / np.linalg.norm(r.x)
        return float(self.loss(self._Q(n, k))), n

    def exhaustive(self, k, step=1.0, keep=20, apart=10.0):
        """Every direction on a grid of the half sphere (step degrees), then the polish from the `keep`
        best grid points that lie at least `apart` degrees from one another."""
        assert self.m == 3 and k in (1, 2)
        th = np.radians(np.arange(0, 90 + step / 2, step)); ph = np.radians(np.arange(0, 360, step))
        T, P = np.meshgrid(th, ph, indexing="ij")
        N = np.stack([np.sin(T) * np.cos(P), np.sin(T) * np.sin(P), np.cos(T)], -1).reshape(-1, 3)
        if k == 1:
            Qs = N[:, :, None]
        else:
            a = np.cross(N, np.where(np.abs(N[:, :1]) < 0.9, [[1.0, 0, 0]], [[0, 1.0, 0]]))
            a /= np.linalg.norm(a, axis=1, keepdims=True)
            Qs = np.stack([a, np.cross(N, a)], 2)
        L = self.loss(Qs); order = np.argsort(L); chosen = []
        for i in order:
            if all(angle(N[i], N[j]) >= apart for j in chosen):
                chosen.append(i)
                if len(chosen) == keep:
                    break
        ends = sorted(self.polish(N[i], k) for i in chosen)
        loss, n = ends[0][0], ends[0][1]
        return self._Q(n, k), loss, n, float(L[order[0]])

    def local(self, k, rng, starts=20):
        """Random directions, each followed by the same polish. Returns [(loss, direction)] in start order."""
        return [self.polish(rng.standard_normal(3), k) for _ in range(starts)]

    # ---- any number of real directions (the sharp-picture control): gradient steps along the constraint
    def descend(self, k, rng, steps=400):
        """A local search for any number of directions: steps downhill along the constraint, from a random start."""
        m, e = self.m, self.e; Q = np.linalg.qr(rng.standard_normal((m, k)))[0]; lr = 0.5; cur = float(self.loss(Q))
        for _ in range(steps):
            G = np.zeros((2 * m + e, 2 * k + e)); G[:m, :k] = Q; G[m:2 * m, k:2 * k] = Q; G[2 * m:, 2 * k:] = np.eye(e)
            Xz = G.T @ self.Cr1 @ Q
            W = np.linalg.solve(G.T @ self.Crr @ G + 1e-13 * np.eye(2 * k + e), Xz)
            r1 = self.M11 @ Q - self.Cr1.T @ G @ W; ra = self.Cr1 @ Q - self.Crr @ G @ W
            g = 2 * (r1 - ra[:m] @ W[:k].T - ra[m:2 * m] @ W[k:2 * k].T) / k     # slope of the loss (spread taken as 1)
            g -= Q @ (Q.T @ g + g.T @ Q) / 2
            nrm = np.linalg.norm(g)
            if nrm < 1e-10:
                break
            while lr > 1e-7:
                Qn = np.linalg.qr(Q - lr * g / nrm)[0]; new = float(self.loss(Qn))
                if new < cur:
                    Q, cur = Qn, new; lr *= 1.3
                    break
                lr /= 2
            else:
                break
        return cur, Q


def names(Q, Y, Yv, targets):
    """Which of the machine's quantities a straight-line reader gets from Y @ Q (share above 0.5), and the shares."""
    rd = {n: round(readout(Y @ Q, a, Yv @ Q, b), 4) for n, (a, b) in targets.items()}
    kept = [n for n in targets if rd[n] > 0.5]
    return ("+".join(kept) if kept else "none"), rd
