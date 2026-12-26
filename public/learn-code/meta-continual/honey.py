"""The honey cellar: a made-up world for learning one kind after another.

A reading is the light that a jar lets through in 24 colour bands. Nothing here is measured honey:
eight invented pigments with smooth absorption curves, mixed in other amounts for every honey.
Every jar has its own age, thickness and cloudiness.

    World(seed)                 honeys of one region ("home") and of another one ("abroad")
    seasons(X, B, case, rng)    B seasons of ten deliveries and a December exam
    Nets, adam                  small networks 24-64-64 with ReLU, one for each world, and their optimiser
    oml_slope, mean_slope, name_slope   three ways to train it on past honeys
"""
import os
for _k in ("OMP_NUM_THREADS", "OPENBLAS_NUM_THREADS", "MKL_NUM_THREADS"):
    os.environ.setdefault(_k, "1")
import atexit, sys, time
import numpy as np

D, N = 24, 10            # colour bands; honeys (names) in a season
COUNTS = [2, 2, 3, 4, 5, 5, 6, 7, 8, 8]   # jars per delivery when deliveries are unequal: 50 in all


def _peak_mb():
    try:                                                             # Windows: peak working set of this process
        import ctypes
        from ctypes import wintypes
        class C(ctypes.Structure):
            _fields_ = [("cb", wintypes.DWORD), ("faults", wintypes.DWORD)] + [(n, ctypes.c_size_t) for n in "abcdefgh"]
        c = C(); c.cb = ctypes.sizeof(C); k = ctypes.windll.kernel32; k.GetCurrentProcess.restype = wintypes.HANDLE
        ctypes.windll.psapi.GetProcessMemoryInfo(wintypes.HANDLE(k.GetCurrentProcess()), ctypes.byref(c), c.cb); return c.a / 2 ** 20
    except Exception:
        return float("nan")


def _log():
    path = os.environ.get("MCL_MINUTES")
    if path:
        with open(path, "a") as f:
            f.write(f"{time.process_time() / 60:.3f} {' '.join(sys.argv)} peak {_peak_mb():.0f} MB\n")


atexit.register(_log)


class World:
    """past: 100 honeys to learn from beforehand. val: 40 to choose settings. test: 80 for the exam.
    valfar, testfar: honeys of another region, with other pigments and another way of ageing."""

    def __init__(s, seed, past=100, val=40, test=80, jars=40):
        r = np.random.default_rng(seed); lam = np.arange(D)

        def bumps(n, w):
            c = r.uniform(0, D - 1, n); return np.exp(-.5 * ((lam - c[:, None]) / w) ** 2)
        pig = bumps(8, 3.0); K = past + val + test
        amt = r.gamma(2.0, .25, (K, 8)); c = amt @ pig                 # the honey's own colour
        age = np.exp(-lam / 8.0)                                       # ageing darkens the blue end

        def draw(k, n):
            u = r.uniform(0, 1.6, (n, 1)); v = r.normal(0, .22, (n, 1)); cl = r.uniform(0, .35, (n, 1))
            T = np.exp(-(1 + v) * c[k] - u * age); return (1 - cl) * T + cl * .5 + r.normal(0, .015, (n, D))
        X = np.stack([draw(k, jars) for k in range(K)])
        s.past, s.val, s.test = X[:past], X[past:past + val], X[past + val:]
        s.mu = s.past.reshape(-1, D).mean(0); s.sd = s.past.reshape(-1, D).std(0)
        # abroad: other pigments, and ageing that darkens the red end instead
        r2 = np.random.default_rng(seed + 10 ** 6); ce = r2.uniform(0, D - 1, 8)
        pig2 = np.exp(-.5 * ((lam - ce[:, None]) / 3.0) ** 2)
        c2 = r2.gamma(2.0, .25, (val + test, 8)) @ pig2; age2 = np.exp(-(D - 1 - lam) / 8.0); F = []
        for k in range(val + test):
            u = r2.uniform(0, 1.6, (jars, 1)); v = r2.normal(0, .22, (jars, 1)); cl = r2.uniform(0, .35, (jars, 1))
            F.append((1 - cl) * np.exp(-(1 + v) * c2[k] - u * age2) + cl * .5 + r2.normal(0, .015, (jars, D)))
        F = np.stack(F); s.valfar, s.testfar = F[:val], F[val:]
        for n in ("past", "val", "test", "valfar", "testfar"):       # standardised with past jars only
            setattr(s, n, ((getattr(s, n) - s.mu) / s.sd).astype(np.float32))


def seasons(X, B, case, r, Q=10):
    """B seasons from the honeys X (honeys, jars, D).

    case "equal":   ten honeys, five jars each
         "unequal": ten honeys, 2 to 8 jars each (COUNTS in a random order), 50 in all
         "two":     ten names, each covering TWO honeys: three jars of one and two of the other
    Returns x (B, N, K, D), mask (B, N, K) with 1 for a jar that exists, xq (B, N*Q, D), yq (B, N*Q).
    Delivery t holds the jars x[:, t] and its name is t. The Q exam jars of a name are other jars.
    """
    C, J, _ = X.shape; b = np.arange(B)[:, None, None]
    if case == "two":
        hon = np.stack([r.permutation(C)[:2 * N] for _ in range(B)]).reshape(B, N, 2)
        jar = np.argsort(r.random((B, N, 2, J)), axis=3)
        q1 = Q - Q * 2 // 5                                          # exam jars in the same share, 3 to 2
        one = X[hon[:, :, :1], jar[:, :, 0, :3 + q1]]; two = X[hon[:, :, 1:], jar[:, :, 1, :2 + Q - q1]]
        x = np.concatenate([one[:, :, :3], two[:, :, :2]], 2); xq = np.concatenate([one[:, :, 3:], two[:, :, 2:]], 2)
        o = np.argsort(r.random((B, N, 5)), axis=2); x = x[b, np.arange(N)[None, :, None], o]   # mixed in the crate
        mask = np.ones((B, N, 5), np.float32)
    else:
        K = 5 if case == "equal" else 8
        hon = np.stack([r.permutation(C)[:N] for _ in range(B)])
        jar = np.argsort(r.random((B, N, J)), axis=2)[:, :, :K + Q]
        Z = X[hon[:, :, None], jar]; x, xq = Z[:, :, :K], Z[:, :, K:]
        cnt = np.full((B, N), 5) if case == "equal" else np.stack([r.permutation(COUNTS) for _ in range(B)])
        mask = (np.arange(K) < cnt[:, :, None]).astype(np.float32)
    return x, mask, xq.reshape(B, N * Q, D), np.tile(np.repeat(np.arange(N), Q), (B, 1))


def softmax(z):
    z = z - z.max(-1, keepdims=True); e = np.exp(z); return e / e.sum(-1, keepdims=True)


class Nets:
    """S networks side by side, one for each world: x (S, n, 24) -> ReLU(64) -> ReLU(64).
    f(x) is a network's way of seeing a jar. Worlds never mix: world s uses p[i][s] only."""

    def __init__(s, seeds, h=64, d=64):
        each = []
        for seed in seeds:
            r = np.random.default_rng(seed)
            each.append([r.normal(0, np.sqrt(2 / D), (D, h)), np.zeros(h), r.normal(0, np.sqrt(2 / h), (h, d)), np.zeros(d)])
        s.p = [np.stack(a).astype(np.float32) for a in zip(*each)]; s.m = [0 * a for a in s.p]; s.v = [0 * a for a in s.p]; s.t = 0

    def f(s, x):
        s.x = x; s.h = np.maximum(x @ s.p[0] + s.p[1][:, None], 0); s.o = np.maximum(s.h @ s.p[2] + s.p[3][:, None], 0); return s.o

    def back(s, g):
        """slopes for the four blocks, given the slope g (S, n, d) for the output of the last f(x)"""
        g = g * (s.o > 0); q = (g @ s.p[2].transpose(0, 2, 1)) * (s.h > 0)
        return [s.x.transpose(0, 2, 1) @ q, q.sum(1), s.h.transpose(0, 2, 1) @ g, g.sum(1)]

    def one(s, i):
        """the way of seeing of world i as a plain function of jars (.., 24)"""
        p = [a[i] for a in s.p]; return lambda x: np.maximum(np.maximum(x @ p[0] + p[1], 0) @ p[2] + p[3], 0)


def seeing(p):
    """the same for four saved blocks p"""
    return lambda x: np.maximum(np.maximum(x @ p[0] + p[1], 0) @ p[2] + p[3], 0)


def adam(net, g, lr):
    """Adam; every world's slope is first clipped at length 5"""
    net.t += 1; n = np.sqrt(sum((a * a).reshape(len(a), -1).sum(1) for a in g)); c = np.minimum(1, 5 / (n + 1e-9))
    for i, a in enumerate(g):
        a = a * c.reshape((-1,) + (1,) * (a.ndim - 1)); net.m[i] = .9 * net.m[i] + .1 * a; net.v[i] = .999 * net.v[i] + .001 * a * a
        net.p[i] = net.p[i] - lr * (net.m[i] / (1 - .9 ** net.t)) / (np.sqrt(net.v[i] / (1 - .999 ** net.t)) + 1e-8)


I = np.eye(N, dtype=np.float32)


def head_steps(F, K, step, keep=False):
    """Plain steps on a softmax layer W (B, N, d) that starts at 0: one jar, one step, in the order of arrival.
    F (B, N*K, d) are the jars as the network sees them, K jars for each name in turn; step (B, N*K) the step sizes
    (0 for a jar that does not exist)."""
    B, T, d = F.shape; W = np.zeros((B, N, d), np.float32); trace = []
    for t in range(T):
        f = F[:, t]; p = softmax((W @ f[:, :, None])[:, :, 0]); e = p - I[t // K]
        if keep: trace.append((W, p, e))
        W = W - step[:, t, None, None] * e[:, :, None] * f[:, None, :]
    return (W, trace) if keep else W


def oml_slope(net, x, step, xq, yq):
    """Loss of the December exam after a whole season of plain steps, and its slope for the network.

    x (S, B, N, K, D): B seasons for each of S worlds; step (S, B, N, K); xq (S, B, Tq, D); yq (S, B, Tq).
    The season is the inner loop: only the last layer W learns in it, the network stays still.
    The slope is carried backwards through every one of the steps (section 3 of the lesson)."""
    S, B, _, K, _ = x.shape; T = N * K; Tq = xq.shape[2]
    O = net.f(np.concatenate([x.reshape(S, B, T, D), xq], 2).reshape(S, B * (T + Tq), D)).reshape(S * B, T + Tq, -1)
    F, Fq = O[:, :T], O[:, T:]; step = step.reshape(S * B, T); yq = yq.reshape(S * B, Tq)
    W, trace = head_steps(F, K, step, keep=True)
    p = softmax(Fq @ W.transpose(0, 2, 1)); e = (p - I[yq]) / (B * Tq)
    loss = -np.log(np.take_along_axis(p, yq[:, :, None], 2) + 1e-9).reshape(S, -1).mean(1)
    G = np.zeros_like(O); G[:, T:] = e @ W                           # the exam jars pass through f too
    L = e.transpose(0, 2, 1) @ Fq                                    # slope for W at the end of the season
    for t in range(T - 1, -1, -1):                                   # back through the steps, last one first
        Wt, pt, et = trace[t]; f = F[:, t]; a = step[:, t, None]
        u = (L @ f[:, :, None])[:, :, 0]; s = pt * u - pt * (pt * u).sum(1, keepdims=True)
        G[:, t] = -a * ((et[:, None, :] @ L)[:, 0] + (s[:, None, :] @ Wt)[:, 0])     # what jar t's step did
        L = L - a[:, :, None] * s[:, :, None] * f[:, None, :]                        # slope for W one step earlier
    return loss, net.back(G.reshape(S, B * (T + Tq), -1))


def mean_slope(net, x, xq, yq):
    """Loss when every exam jar gets the name of the nearest average (as in Prototypical Networks).
    Equal deliveries only: x (S, B, N, K, D)."""
    S, B, _, K, _ = x.shape; T = N * K; Tq = xq.shape[2]
    O = net.f(np.concatenate([x.reshape(S, B, T, D), xq], 2).reshape(S, B * (T + Tq), D)).reshape(S * B, T + Tq, -1)
    d = O.shape[2]; F, Fq = O[:, :T], O[:, T:]; yq = yq.reshape(S * B, Tq)
    c = F.reshape(S * B, N, K, d).mean(2); s = 1 / d ** .5
    p = softmax(s * (2 * Fq @ c.transpose(0, 2, 1) - (c * c).sum(2)[:, None, :]))
    e = (p - I[yq]) / (B * Tq); loss = -np.log(np.take_along_axis(p, yq[:, :, None], 2) + 1e-9).reshape(S, -1).mean(1)
    G = np.zeros_like(O); G[:, T:] = 2 * s * e @ c; gc = 2 * s * (e.transpose(0, 2, 1) @ Fq - e.sum(1)[:, :, None] * c)
    G[:, :T] = np.repeat(gc / K, K, axis=1); return loss, net.back(G.reshape(S, B * (T + Tq), -1))


def name_slope(net, V, x, y):
    """Ordinary training: name the 100 past honeys with a last layer V (S, 100, d). x (S, n, D), y (S, n).
    Returns the slopes for V and for the network."""
    O = net.f(x); p = softmax(O @ V.transpose(0, 2, 1)); n = x.shape[1]
    e = p - np.eye(V.shape[1], dtype=np.float32)[y]; e /= n
    return e.transpose(0, 2, 1) @ O, net.back(e @ V)
