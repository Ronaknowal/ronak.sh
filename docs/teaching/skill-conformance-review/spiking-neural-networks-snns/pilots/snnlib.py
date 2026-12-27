"""Pilot library for the spiking-network lesson (NumPy only).

World: C input channels, a trial of T_MS ms. Every channel fires exactly K_SPK spikes in every
trial, in both classes, so spike counts carry nothing. In class k a "volley" is hidden in group k:
V_SIZE channels of that group (chosen at random) fire one of their spikes together, at a common
time drawn uniformly, each jittered by a Gaussian of SD JIT_MS. All other spikes are uniform.

Network: SpyTorch's ordering (Zenke), voltages in mV measured from rest, threshold THETA mV.
  S_t        = step(V_t - THETA)
  I_{t+1}    = a I_t + x_t W1                 (I in mV per step; a = exp(-dt/tau_syn))
  V_{t+1}    = (b V_t + I_t) (1 - S_t)        (reset to rest; S_t treated as a constant here)
  readout: F_{t+1} = a F_t + S_t W2 ; O_{t+1} = bo O_t + F_t ; logit = max_t O_t
Backward: BPTT by hand, step derivative replaced by SuperSpike's 1/(beta_s |V - THETA| + 1)^2.
"""
import numpy as np

T_MS, DT = 100.0, 1.0
THETA = 20.0
TAU_MEM, TAU_SYN, TAU_OUT = 10.0, 5.0, 20.0
SMOOTH = None  # None: spiking cells. A number (mV): the non-spiking twin, S = sigmoid((V - THETA)/SMOOTH), no reset


def make_world(seed, n, C=16, groups=((0, 1, 2, 3), (4, 5, 6, 7)), K_SPK=2, V_SIZE=3, JIT_MS=1.0,
               T=T_MS, edge="reflect"):
    """Returns spike times array (n, C, K_SPK) in ms and labels (n,).
    edge="reflect": volley time uniform on [0, T], jittered times reflected at 0 and T, so every
    spike of every channel is uniform on [0, T] in both classes (first pilot: edge="clip", volley
    time on [10, T-10] and clipped jitter, which let a linear read-out of bins see the volley's
    middle-heavy timing)."""
    rng = np.random.default_rng(seed)
    y = rng.integers(0, len(groups), n)
    times = rng.uniform(0, T, (n, C, K_SPK))
    if edge == "clip":
        tstar = rng.uniform(10, T - 10, n)
    else:
        tstar = rng.uniform(0, T, n)
    for i in range(n):
        g = np.array(groups[y[i]])
        ch = rng.choice(g, V_SIZE, replace=False)
        tv = tstar[i] + rng.normal(0, JIT_MS, V_SIZE)
        if edge == "clip":
            tv = np.clip(tv, 0, T - 1e-6)
        else:
            tv = np.abs(tv)
            tv = np.where(tv >= T, 2 * T - tv, tv)
            tv = np.clip(tv, 0, T - 1e-6)
        times[i, ch, 0] = tv
    return times, y, tstar


def raster(times, dt=DT, T=T_MS):
    """Binary array (n, steps, C): 1 where a channel fired in that step (two spikes in one step
    count once; reported by caller)."""
    n, C, K = times.shape
    steps = int(round(T / dt))
    x = np.zeros((n, steps, C), np.float32)
    idx = np.minimum((times / dt).astype(int), steps - 1)
    ii = np.repeat(np.arange(n), C * K)
    cc = np.tile(np.repeat(np.arange(C), K), n)
    x[ii, idx.reshape(-1), cc] = 1.0
    return x


def surrogate(u, beta_s):
    return 1.0 / (beta_s * np.abs(u) + 1.0) ** 2


def forward(x, W1, W2, dt=DT, keep=False):
    n, steps, C = x.shape
    H, K = W2.shape
    a, b, bo = np.exp(-dt / TAU_SYN), np.exp(-dt / TAU_MEM), np.exp(-dt / TAU_OUT)
    I = np.zeros((n, H)); V = np.zeros((n, H)); F = np.zeros((n, K)); O = np.zeros((n, K))
    hx = x @ W1  # (n, steps, H)
    Vs = np.zeros((steps, n, H)); Ss = np.zeros((steps, n, H)); Os = np.zeros((steps, n, K))
    for t in range(steps):
        S = (V > THETA).astype(float) if SMOOTH is None else 1.0 / (1.0 + np.exp(-(V - THETA) / SMOOTH))
        Vs[t], Ss[t], Os[t] = V, S, O
        Fn = a * F + S @ W2
        On = bo * O + F
        In = a * I + hx[:, t]
        Vn = (b * V + I) * ((1.0 - S) if SMOOTH is None else 1.0)
        I, V, F, O = In, Vn, Fn, On
    logit = Os.max(0)
    return logit, (Vs, Ss, Os) if keep else None


def loss_grad(x, y, W1, W2, beta_s, dt=DT):
    n, steps, C = x.shape
    H, K = W2.shape
    a, b, bo = np.exp(-dt / TAU_SYN), np.exp(-dt / TAU_MEM), np.exp(-dt / TAU_OUT)
    logit, (Vs, Ss, Os) = forward(x, W1, W2, dt, keep=True)
    z = logit - logit.max(1, keepdims=True)
    p = np.exp(z); p /= p.sum(1, keepdims=True)
    loss = -np.log(p[np.arange(n), y] + 1e-12).mean()
    g = p.copy(); g[np.arange(n), y] -= 1; g /= n
    arg = Os.argmax(0)  # (n, K)
    dW1 = np.zeros_like(W1); dW2 = np.zeros_like(W2)
    dO_next = np.zeros((n, K)); dF_next = np.zeros((n, K))
    dV_next = np.zeros((n, H)); dI_next = np.zeros((n, H))
    for t in range(steps - 1, -1, -1):
        # O_{t+1} = bo O_t + F_t ; F_{t+1} = a F_t + S_t W2
        dO = bo * dO_next + np.where(arg == t, g, 0.0)
        dF = dO_next + a * dF_next
        dh2 = dF_next                       # dL/d(S_t W2)
        S, V = Ss[t], Vs[t]
        dW2 += S.T @ dh2
        dS = dh2 @ W2.T
        # V_{t+1} = (b V_t + I_t)(1 - S_t) ; I_{t+1} = a I_t + hx_t
        if SMOOTH is None:
            dV = dV_next * b * (1.0 - S) + dS * surrogate(V - THETA, beta_s)
            dI = dV_next * (1.0 - S) + a * dI_next
        else:
            dV = dV_next * b + dS * S * (1.0 - S) / SMOOTH
            dI = dV_next + a * dI_next
        dW1 += x[:, t].T @ dI_next          # dL/d hx_t = dL/dI_{t+1}
        dO_next, dF_next, dV_next, dI_next = dO, dF, dV, dI
    return loss, dW1, dW2, logit


class Adam:
    def __init__(self, params, lr=2e-3, b1=0.9, b2=0.999, eps=1e-8):
        self.p = params; self.lr, self.b1, self.b2, self.eps = lr, b1, b2, eps
        self.m = [np.zeros_like(q) for q in params]; self.v = [np.zeros_like(q) for q in params]; self.k = 0

    def step(self, grads):
        self.k += 1
        for q, g, m, v in zip(self.p, grads, self.m, self.v):
            m *= self.b1; m += (1 - self.b1) * g
            v *= self.b2; v += (1 - self.b2) * g * g
            mh = m / (1 - self.b1 ** self.k); vh = v / (1 - self.b2 ** self.k)
            q -= self.lr * mh / (np.sqrt(vh) + self.eps)


def init(seed, C, H, K, w1_scale=1.0, w2_scale=1.0):
    rng = np.random.default_rng(seed)
    b = np.exp(-DT / TAU_MEM)
    W1 = rng.normal(0, w1_scale * 7 * (1 - b) * THETA / np.sqrt(C), (C, H))
    W2 = rng.normal(0, w2_scale * 7 * (1 - b) / np.sqrt(H), (H, K))
    return W1, W2


def train(x, y, xv, yv, H=16, steps=600, batch=128, lr=2e-3, beta_s=5.0, seed=0, train_hidden=True,
          log=None):
    n, T, C = x.shape
    K = int(y.max()) + 1
    W1, W2 = init(seed, C, H, K)
    opt = Adam([W1, W2], lr=lr)
    rng = np.random.default_rng(seed + 7)
    for k in range(steps):
        idx = rng.choice(n, batch, replace=False)
        loss, dW1, dW2, _ = loss_grad(x[idx], y[idx], W1, W2, beta_s)
        if not train_hidden:
            dW1 = np.zeros_like(dW1)
        opt.step([dW1, dW2])
        if log is not None and (k + 1) % 100 == 0:
            acc = accuracy(xv, yv, W1, W2)
            log.append((k + 1, float(loss), acc))
    return W1, W2


def accuracy(x, y, W1, W2, dt=DT):
    out = []
    for s in range(0, len(x), 500):
        lg, _ = forward(x[s:s + 500], W1, W2, dt)
        out.append(lg.argmax(1))
    return float((np.concatenate(out) == y).mean())


def hand_limit(times, groups, win_ms=3.0, need=3):
    """Knows the groups (a limit): for each group, does any window of win_ms hold spikes of at least
    `need` different channels of that group? Picks the group that does; ties -> group with more
    distinct channels in its best window; still tied -> group 0."""
    n = times.shape[0]
    score = np.zeros((n, len(groups)))
    for gi, g in enumerate(groups):
        tg = times[:, list(g), :]                      # (n, |g|, K)
        flat = tg.reshape(n, -1)
        chan = np.repeat(np.arange(len(g)), tg.shape[2])
        best = np.zeros(n)
        for j in range(flat.shape[1]):
            inwin = (flat >= flat[:, [j]]) & (flat < flat[:, [j]] + win_ms)
            cnt = np.zeros(n)
            for c in range(len(g)):
                cnt += inwin[:, chan == c].any(1)
            best = np.maximum(best, cnt)
        score[:, gi] = best
    return score.argmax(1)
