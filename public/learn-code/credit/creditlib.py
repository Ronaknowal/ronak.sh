"""Shared code for the lesson Biologically Plausible Learning Rules (feedback alignment,
equilibrium propagation). NumPy and scikit-learn only; every program in this folder imports it.

The task: 20 inputs drawn from a standard normal distribution; two hidden unit directions u1, u2;
class 1 when exactly one of u1.x and u2.x is positive (an XOR of two signs).

Two networks:
  * feed-forward  x -> y_hid = tanh(W_in x + b_hid) -> y_out = W_out y_hid + b_out, squared error,
    trained by backprop (bp), feedback alignment (fa), sign symmetry (ss) or Kolen-Pollack (kp);
  * settling      x clamped, (y_hid, y_out) in [0, 1] relax down the energy E_net (Scellier & Bengio
    2017, eq. 1 and 43), trained by equilibrium propagation (one-sided or symmetric nudge) or by the
    exact gradient of the loss at the free state (recurrent backprop at the free state).
"""
import numpy as np

D_IN, HID, OUT = 20, 32, 2


# ------------------------------------------------------------------ the task

def make_world(w, n_train=2000, n_test=2000, d=D_IN):
    """World w: directions from seed w, training set from w + 1, test set from w + 2."""
    q, _ = np.linalg.qr(np.random.default_rng(w).normal(size=(d, 2)))
    u = q.T

    def draw(n, seed):
        x = np.random.default_rng(seed).normal(size=(n, d))
        z = x @ u.T
        return x, ((z[:, 0] > 0) ^ (z[:, 1] > 0)).astype(int)

    xtr, ytr = draw(n_train, w + 1)
    xte, yte = draw(n_test, w + 2)
    return dict(w=w, u=u, xtr=xtr, ytr=ytr, xte=xte, yte=yte)


def validation_split(world):
    """Settings worlds only: 1500 examples to train, 500 to score (permutation seed w + 3)."""
    idx = np.random.default_rng(world["w"] + 3).permutation(len(world["xtr"]))
    tr, va = idx[:1500], idx[1500:]
    return dict(w=world["w"], u=world["u"], xtr=world["xtr"][tr], ytr=world["ytr"][tr],
                xte=world["xtr"][va], yte=world["ytr"][va])


def best_single_threshold(n=2_000_000, seed=31):
    """A linear boundary chosen for accuracy: one threshold on a = (u1 + u2)/sqrt 2.
    Only u1.x and u2.x matter, so they are drawn directly. Both directions of the rule are tried."""
    z = np.random.default_rng(seed).normal(size=(n, 2))
    c = (z[:, 0] > 0) ^ (z[:, 1] > 0)
    s = (z[:, 0] + z[:, 1]) / np.sqrt(2)
    best = (0.0, 0.0, "")
    for t in np.round(np.arange(-3.0, 3.0001, 0.01), 2):
        a1 = np.mean(np.where(s > t, ~c, c))     # class 0 above t, class 1 below
        a2 = 1 - a1                              # the opposite rule
        for acc, rule in ((a1, "class 0 above t"), (a2, "class 1 above t")):
            if acc > best[0]:
                best = (float(acc), float(t), rule)
    return dict(accuracy=best[0], threshold=best[1], rule=best[2], draws=n, class_share=float(c.mean()))


def onehot(y):
    t = np.zeros((len(y), OUT))
    t[np.arange(len(y)), y] = 1.0
    return t


def plane_share(W_in, u):
    """Share of each hidden unit's squared input weight lying in the plane of u1, u2."""
    return (np.sum((W_in @ u.T) ** 2, 1) / np.sum(W_in ** 2, 1))


def start(seed, d=D_IN):
    """One common start for every network of a run: W_in, b_hid, W_out, B_fb in this order."""
    r = np.random.default_rng(seed)
    W_in = r.normal(size=(HID, d)) / np.sqrt(d)
    b_hid = r.normal(size=HID) * 0.5
    W_out = r.normal(size=(OUT, HID)) / np.sqrt(HID)
    B_fb = r.normal(size=(HID, OUT)) / np.sqrt(OUT)
    return r, W_in, b_hid, W_out, B_fb


def angle(a, b):
    c = np.sum(a * b) / (np.linalg.norm(a) * np.linalg.norm(b) + 1e-300)
    return float(np.degrees(np.arccos(np.clip(c, -1.0, 1.0))))


# ------------------------------------------------------------------ simple rivals

def logistic(xtr, ytr, xte, yte, C):
    from sklearn.linear_model import LogisticRegression
    m = LogisticRegression(C=C, max_iter=5000).fit(xtr, ytr)
    return float(m.score(xte, yte)), float(np.linalg.norm(m.coef_))


def pair_features(x):
    i, j = np.triu_indices(x.shape[1])
    return np.hstack([x, x[:, i] * x[:, j]])


def random_features(world, width, s_b, ridge, seed):
    """Fixed tanh units with random biases; ridge readout on one-hot targets (closed form)."""
    r = np.random.default_rng([seed, 7, width])
    d = world["xtr"].shape[1]
    W = r.normal(size=(width, d)) / np.sqrt(d)
    b = r.normal(size=width) * s_b
    feat = lambda x: np.c_[np.tanh(x @ W.T + b), np.ones(len(x))]
    F = feat(world["xtr"])
    A = np.linalg.solve(F.T @ F + ridge * np.eye(width + 1), F.T @ onehot(world["ytr"]))
    return float(np.mean(np.argmax(feat(world["xte"]) @ A, 1) == world["yte"]))


def limit(world):
    z = lambda x: np.c_[x @ world["u"].T, (x @ world["u"][0]) * (x @ world["u"][1])]
    return logistic(z(world["xtr"]), world["ytr"], z(world["xte"]), world["yte"], 1.0)[0]


# ------------------------------------------------------------------ feed-forward network

def train_ff(world, rule, lr, epochs=200, batch=32, seed=0, freeze_out=False, lam_kp=0.0, trace=False):
    """rule: 'bp' | 'fa' | 'ss' | 'kp' | 'shallow'. Squared error L = 1/2 |y_out - y*|^2, delta_out = y_out - y*."""
    r, W_in, b_hid, W_out, B_fb = start(seed, world["xtr"].shape[1])
    b_out = np.zeros(OUT)
    W_in0 = W_in.copy()
    ss_mag = float(np.mean(np.abs(B_fb)))
    x, t = world["xtr"], onehot(world["ytr"])
    n = len(x)
    rec = dict(angle_batches=[], angle_epoch=[], wout_bfb=[], test=[])

    def acc(xx, yy):
        return float(np.mean(np.argmax(np.tanh(xx @ W_in.T + b_hid) @ W_out.T + b_out, 1) == yy))

    for ep in range(epochs):
        idx = r.permutation(n)
        angles = []
        for s in range(0, n, batch):
            j = idx[s:s + batch]
            xb, tb = x[j], t[j]
            y_hid = np.tanh(xb @ W_in.T + b_hid)
            delta_out = y_hid @ W_out.T + b_out - tb
            slope = 1.0 - y_hid ** 2
            fb = {"bp": W_out.T, "fa": B_fb, "kp": B_fb, "ss": np.sign(W_out.T) * ss_mag}.get(rule)
            if fb is not None:
                delta_hid = (delta_out @ fb.T) * slope
                if trace and rule != "bp":
                    angles.append(angle(delta_hid, (delta_out @ W_out) * slope))
                W_in -= lr * delta_hid.T @ xb / len(j)
                b_hid -= lr * delta_hid.mean(0)
            g_out = delta_out.T @ y_hid / len(j)
            if not freeze_out:
                W_out -= lr * (g_out + lam_kp * W_out)
                b_out -= lr * delta_out.mean(0)
            if rule == "kp":
                B_fb -= lr * (g_out.T + lam_kp * B_fb)
        if trace:
            if angles:
                rec["angle_batches"].extend(angles if ep == 0 else [])
                rec["angle_epoch"].append(float(np.mean(angles)))
            rec["wout_bfb"].append(angle(W_out.T, B_fb))
            rec["test"].append(acc(world["xte"], world["yte"]))
    out = dict(train=acc(x, world["ytr"]), test=acc(world["xte"], world["yte"]),
               plane_share=plane_share(W_in, world["u"]).tolist(),
               plane_share_start=plane_share(W_in0, world["u"]).tolist())
    if trace:
        out["trace"] = rec
    return out


# ------------------------------------------------------------------ settling network

def clip01(a):
    return np.clip(a, 0.0, 1.0)


def slope01(a):
    """Derivative of clip01 used inside the dynamics; 1 on the closed interval [0, 1] (as in
    Scellier & Bengio's code), so a unit sitting exactly on 0 can still be moved by its drive."""
    return ((a >= 0) & (a <= 1)).astype(float)


def settle(x, y_hid, y_out, net, beta, target, steps, eps):
    """Gradient flow of E_tot = E_net + beta L on the state, clipped to [0, 1] after each step.
    E_net = 1/2|y_hid|^2 + 1/2|y_out|^2 - clip(y_hid).(W_in x) - clip(y_out).(W_out clip(y_hid))
            - b_hid.clip(y_hid) - b_out.clip(y_out)        (inputs clamped, used as they are)
    L = 1/2 |y_out - y*|^2."""
    W_in, b_hid, W_out, b_out = net
    drive_in = x @ W_in.T + b_hid
    for _ in range(steps):
        rh, ro = clip01(y_hid), clip01(y_out)
        g_hid = slope01(y_hid) * (drive_in + ro @ W_out) - y_hid
        g_out = slope01(y_out) * (rh @ W_out.T + b_out) - y_out
        if beta != 0:
            g_out = g_out + beta * (target - y_out)
        y_hid = clip01(y_hid + eps * g_hid)
        y_out = clip01(y_out + eps * g_out)
    return y_hid, y_out


def ep_estimate(x, t, net, y_hid0, y_out0, beta, symmetric, steps, eps):
    """Equilibrium propagation's estimate of minus the gradient, from the free state (y_hid0, y_out0)."""
    if symmetric:
        ha, oa = settle(x, y_hid0, y_out0, net, beta, t, steps, eps)
        hb, ob = settle(x, y_hid0, y_out0, net, -beta, t, steps, eps)
        den = 2 * beta
    else:
        ha, oa = settle(x, y_hid0, y_out0, net, beta, t, steps, eps)
        hb, ob, den = y_hid0, y_out0, beta
    m = len(x)
    rha, roa, rhb, rob = clip01(ha), clip01(oa), clip01(hb), clip01(ob)
    return [(rha.T @ x - rhb.T @ x) / (den * m), (rha - rhb).mean(0) / den,
            (roa.T @ rha - rob.T @ rhb) / (den * m), (roa - rob).mean(0) / den]


def exact_gradient(x, t, net, y_hid, y_out, guard=1e-2, tol=1e-9):
    """Gradient of L at the free state by implicit differentiation, averaged over the batch.
    Units strictly inside (0, 1) are 'off the clip'; on them the state solves a linear system whose
    matrix is I minus the coupling block (W_out between hidden and output units). The adjoint solves
    the same system with dL/dstate on the right. An example whose matrix has its smallest eigenvalue
    below `guard` (an unstable or nearly unstable minimum) is skipped and counted; guard=None never skips.
    Returns (gradients, number of skipped examples)."""
    W_in, b_hid, W_out, b_out = net
    H = W_in.shape[0]
    g = [np.zeros_like(W_in), np.zeros_like(b_hid), np.zeros_like(W_out), np.zeros_like(b_out)]
    coupling = np.zeros((H + OUT, H + OUT))
    coupling[H:, :H] = W_out
    coupling[:H, H:] = W_out.T
    skipped = 0
    for n in range(len(x)):
        s = np.r_[y_hid[n], y_out[n]]
        off = (s > tol) & (s < 1 - tol)
        if not off.any():
            continue
        mat = np.eye(off.sum()) - coupling[np.ix_(off, off)]
        if guard is not None and np.linalg.eigvalsh(mat).min() < guard:
            skipped += 1
            continue
        rhs = np.r_[np.zeros(H), y_out[n] - t[n]][off]
        adj = np.zeros(H + OUT)
        adj[off] = np.linalg.solve(mat, rhs)
        ah, ao = adj[:H], adj[H:]
        rh, ro = clip01(y_hid[n]), clip01(y_out[n])
        g[0] += np.outer(ah, x[n]); g[1] += ah
        g[2] += np.outer(ao, rh) + np.outer(ro, ah); g[3] += ao
    m = len(x)
    return [v / m for v in g], skipped


def predict_settling(x, net, steps, eps):
    H = net[0].shape[0]
    _, y_out = settle(x, np.zeros((len(x), H)), np.zeros((len(x), OUT)), net, 0.0, None, steps, eps)
    return np.argmax(y_out, 1)


def train_settling(world, mode, lrs, beta=0.5, epochs=100, batch=32, seed=0, free=40, nudge=10, eps=0.5,
                   guard=1e-2, clip_norm=None, snapshot_epoch=None, trace=False):
    """mode: 'ep1' (one-sided nudge), 'ep2' (symmetric nudge), 'exact' (guarded exact gradient),
    'exact_clip' (exact gradient, never skipped, its norm clipped to clip_norm)."""
    r, W_in, b_hid, W_out, B_fb = start(seed, world["xtr"].shape[1])
    b_out = np.zeros(OUT)
    W_in0 = W_in.copy()
    x, t = world["xtr"], onehot(world["ytr"])
    n = len(x)
    skips, tests, snap = [], [], None
    for ep in range(epochs):
        if snapshot_epoch is not None and ep == snapshot_epoch:
            snap = [W_in.copy(), b_hid.copy(), W_out.copy(), b_out.copy()]
        idx = r.permutation(n)
        skipped = 0
        for s in range(0, n, batch):
            j = idx[s:s + batch]
            xb, tb = x[j], t[j]
            net = (W_in, b_hid, W_out, b_out)
            h0, o0 = settle(xb, np.zeros((len(j), W_in.shape[0])), np.zeros((len(j), OUT)), net, 0.0, tb, free, eps)
            if mode in ("exact", "exact_clip"):
                g, k = exact_gradient(xb, tb, net, h0, o0, guard=(guard if mode == "exact" else None))
                skipped += k
                if clip_norm is not None:
                    norm = np.sqrt(sum(np.sum(v ** 2) for v in g))
                    if norm > clip_norm:
                        g = [v * clip_norm / norm for v in g]
                step = [-v for v in g]
            else:
                step = ep_estimate(xb, tb, net, h0, o0, beta, mode == "ep2", nudge, eps)
            W_in += lrs[0] * step[0]; b_hid += lrs[0] * step[1]
            W_out += lrs[1] * step[2]; b_out += lrs[1] * step[3]
        skips.append(skipped)
        if trace:
            tests.append(float(np.mean(predict_settling(world["xte"], (W_in, b_hid, W_out, b_out), free, eps) == world["yte"])))
    net = (W_in, b_hid, W_out, b_out)
    out = dict(train=float(np.mean(predict_settling(x, net, free, eps) == world["ytr"])),
               test=float(np.mean(predict_settling(world["xte"], net, free, eps) == world["yte"])),
               skips_per_epoch=skips, skip_share=float(sum(skips) / (epochs * n)),
               plane_share=plane_share(W_in, world["u"]).tolist(),
               plane_share_start=plane_share(W_in0, world["u"]).tolist())
    if trace:
        out["test_per_epoch"] = tests
    if snap is not None:
        out["snapshot"] = snap
    return out
