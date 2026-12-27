"""Pilot library for row 31 (biologically plausible learning rules). NumPy only."""
import numpy as np

D_IN = 20


def make_world(seed, n_train, n_test, d=D_IN, noise_flip=0.0):
    """XOR of the signs of two hidden directions in d dimensions. Labels 0/1."""
    r = np.random.default_rng(seed)
    q, _ = np.linalg.qr(r.normal(size=(d, 2)))
    u = q.T  # 2 x d, orthonormal
    def draw(n, rr):
        x = rr.normal(size=(n, d))
        z = x @ u.T
        y = ((z[:, 0] > 0) ^ (z[:, 1] > 0)).astype(int)
        if noise_flip > 0:
            f = rr.random(n) < noise_flip
            y = np.where(f, 1 - y, y)
        return x, y
    xtr, ytr = draw(n_train, np.random.default_rng(seed + 1))
    xte, yte = draw(n_test, np.random.default_rng(seed + 2))
    return dict(u=u, xtr=xtr, ytr=ytr, xte=xte, yte=yte)


def onehot(y):
    t = np.zeros((len(y), 2)); t[np.arange(len(y)), y] = 1.0
    return t


def relu(a):
    return np.maximum(a, 0.0)


def hsig(a):
    return np.clip(a, 0.0, 1.0)


def dhsig(a):
    return ((a >= 0) & (a <= 1)).astype(float)


def train_ff(world, rule, H=32, lr=0.05, epochs=200, batch=32, seed=0, act="tanh",
             freeze_out=False, b_scale=None, wd=0.0, record=False, bias_scale=0.0):
    """Feedforward x -> h = f(W1 x + b1) -> y = W2 h + b2, squared error on one-hot.
    rule: 'bp', 'fa', 'shallow' (W1 frozen), 'ss' (sign symmetry), 'kp' (Kolen-Pollack)."""
    r = np.random.default_rng(seed)
    d = world["xtr"].shape[1]
    W1 = r.normal(size=(H, d)) / np.sqrt(d)
    b1 = r.normal(size=H) * bias_scale
    W2 = r.normal(size=(2, H)) / np.sqrt(H)
    b2 = np.zeros(2)
    B = r.normal(size=(H, 2)) / np.sqrt(2) * (1.0 if b_scale is None else b_scale)  # feedback, fixed
    f, df = (np.tanh, lambda a: 1 - np.tanh(a) ** 2) if act == "tanh" else (relu, lambda a: (a > 0) * 1.0)
    x, t = world["xtr"], onehot(world["ytr"])
    n = len(x)
    angles = []
    for ep in range(epochs):
        idx = r.permutation(n)
        for s in range(0, n, batch):
            j = idx[s:s + batch]
            xb, tb = x[j], t[j]
            a = xb @ W1.T + b1; h = f(a)
            y = h @ W2.T + b2
            e = y - tb  # dL/dy
            if rule == "bp":
                fb = W2.T
            elif rule in ("fa", "kp"):
                fb = B
            elif rule == "ss":
                fb = np.sign(W2.T) * np.mean(np.abs(B))
            else:
                fb = None
            if fb is not None:
                dh = (e @ fb.T) * df(a)
                gW1 = dh.T @ xb / len(j); gb1 = dh.mean(0)
                if record and s == 0:
                    dbp = (e @ W2) * df(a)
                    c = np.sum(dh * dbp) / (np.linalg.norm(dh) * np.linalg.norm(dbp) + 1e-12)
                    angles.append(np.degrees(np.arccos(np.clip(c, -1, 1))))
                W1 -= lr * (gW1 + wd * W1); b1 -= lr * gb1
            gW2 = e.T @ h / len(j)
            if not freeze_out:
                W2 -= lr * (gW2 + wd * W2); b2 -= lr * e.mean(0)
            if rule == "kp":
                B -= lr * (gW2.T + wd * B)
    def acc(xx, yy):
        h = f(xx @ W1.T + b1); y = h @ W2.T + b2
        return float(np.mean(np.argmax(y, 1) == yy))
    out = dict(train=acc(x, world["ytr"]), test=acc(world["xte"], world["yte"]), W1=W1, W2=W2, B=B)
    if record:
        out["angles"] = angles
    return out


# ---------- equilibrium propagation on a layered Hopfield network x -> h -> o ----------

def settle(x, h, o, W1, b1, W2, b2, beta, t, steps, eps):
    """Gradient flow on F = E + beta*C, with state clipped to [0,1] (Scellier & Bengio eq. 43).
    E = 1/2|h|^2 + 1/2|o|^2 - rho(h).W1 x - rho(o).W2 rho(h) - b1.rho(h) - b2.rho(o)
    (inputs clamped, used linearly as in their code), C = 1/2|o - t|^2."""
    for _ in range(steps):
        rh, ro = hsig(h), hsig(o)
        gh = dhsig(h) * (x @ W1.T + ro @ W2 + b1) - h
        go = dhsig(o) * (rh @ W2.T + b2) - o
        if beta != 0:
            go = go + beta * (t - o)
        h = np.clip(h + eps * gh, 0, 1)
        o = np.clip(o + eps * go, 0, 1)
    return h, o


def train_ep(world, H=32, lrs=(0.1, 0.05), epochs=100, batch=32, seed=0, beta=0.5,
             sym=False, free_steps=40, nudge_steps=10, eps=0.5, init_scale=1.0, exact=False):
    r = np.random.default_rng(seed)
    d = world["xtr"].shape[1]
    W1 = r.normal(size=(H, d)) / np.sqrt(d) * init_scale
    b1 = np.zeros(H)
    W2 = r.normal(size=(2, H)) / np.sqrt(H) * init_scale
    b2 = np.zeros(2)
    x, t = world["xtr"], onehot(world["ytr"])
    n = len(x)
    for ep in range(epochs):
        idx = r.permutation(n)
        for s in range(0, n, batch):
            j = idx[s:s + batch]; xb, tb = x[j], t[j]
            h0 = np.zeros((len(j), H)); o0 = np.zeros((len(j), 2))
            h0, o0 = settle(xb, h0, o0, W1, b1, W2, b2, 0.0, tb, free_steps, eps)
            if exact:
                from exactgrad import exact_grad
                g = exact_grad(xb, tb, W1, b1, W2, b2, h0, o0)
                W1 -= lrs[0] * g[0]; b1 -= lrs[0] * g[1]; W2 -= lrs[1] * g[2]; b2 -= lrs[1] * g[3]
                continue
            if sym:
                hp, op = settle(xb, h0, o0, W1, b1, W2, b2, beta, tb, nudge_steps, eps)
                hm, om = settle(xb, h0, o0, W1, b1, W2, b2, -beta, tb, nudge_steps, eps)
                ha, oa, hb, ob, den = hp, op, hm, om, 2 * beta
            else:
                hb_, ob_ = settle(xb, h0, o0, W1, b1, W2, b2, beta, tb, nudge_steps, eps)
                ha, oa, hb, ob, den = hb_, ob_, h0, o0, beta
            rha, roa, rhb, rob = hsig(ha), hsig(oa), hsig(hb), hsig(ob)
            m = len(j)
            dW1 = (rha.T @ xb - rhb.T @ xb) / (den * m)
            db1 = (rha - rhb).mean(0) / den
            dW2 = (roa.T @ rha - rob.T @ rhb) / (den * m)
            db2 = (roa - rob).mean(0) / den
            W1 += lrs[0] * dW1; b1 += lrs[0] * db1
            W2 += lrs[1] * dW2; b2 += lrs[1] * db2
    def acc(xx, yy):
        h, o = settle(xx, np.zeros((len(xx), H)), np.zeros((len(xx), 2)), W1, b1, W2, b2, 0.0, None,
                      free_steps, eps)
        return float(np.mean(np.argmax(o, 1) == yy))
    return dict(train=acc(x, world["ytr"]), test=acc(world["xte"], world["yte"]), W1=W1, W2=W2, b1=b1, b2=b2)


def random_features_ridge(world, H, lam, seed=0, bias_scale=1.0):
    r = np.random.default_rng(seed)
    d = world["xtr"].shape[1]
    W1 = r.normal(size=(H, d)) / np.sqrt(d); b1 = r.normal(size=H) * bias_scale
    f = lambda x: np.c_[np.tanh(x @ W1.T + b1), np.ones(len(x))]
    F = f(world["xtr"]); T = onehot(world["ytr"])
    A = np.linalg.solve(F.T @ F + lam * np.eye(H + 1), F.T @ T)
    return float(np.mean(np.argmax(f(world["xte"]) @ A, 1) == world["yte"]))


def logreg(xtr, ytr, xte, yte, C=1.0):
    from sklearn.linear_model import LogisticRegression
    m = LogisticRegression(C=C, max_iter=2000).fit(xtr, ytr)
    return float(m.score(xte, yte))


def quad_feats(x):
    i, j = np.triu_indices(x.shape[1])
    return np.hstack([x, x[:, i] * x[:, j]])
