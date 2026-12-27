"""Spiking networks trained with surrogate gradients, and the task they are tested on (NumPy only).

THE TASK. 16 input channels, trials of 100 ms. Every channel fires exactly 2 spikes in every
trial, in both classes, so spike counts carry nothing. In class A, 3 of channels 0-3 (chosen at
random) fire one of their spikes together once: a "volley" at a time drawn uniformly on [0, 100]
ms, each spike jittered by a Gaussian of SD 1 ms. In class B the volley is in channels 4-7. All
other spikes are uniform on [0, 100] ms. Jittered times that leave [0, 100] are reflected back
(edge="reflect"), so every spike of every channel is uniform in both classes. The first trial
world clipped them instead (edge="clip"), with the volley drawn on [10, 90] ms; it is kept as a
control.

THE NETWORK. Voltages in mV measured from rest, times in ms, dt the step. Hidden cells i:
    S_i[t]      = 1 if V_i[t] > THETA else 0                      (the spike, "on the tick")
    I_syn[t+1]  = exp(-dt/tau_syn) I_syn[t] + x[t] W_in            (I_syn in mV/ms: a current
                                                                   divided by the capacitance)
    V[t+1]      = (exp(-dt/tau_m) V[t] + tau_m (1 - exp(-dt/tau_m)) I_syn[t]) (1 - S[t])
                  (the exact step for an I_syn held over the step; reset to rest after a spike)
Readout cells c (leaky, never spike):
    I_out[t+1]  = exp(-dt/tau_syn) I_out[t] + S[t] W_out
    V_out[t+1]  = exp(-dt/TAU_OUT) V_out[t] + TAU_OUT (1 - exp(-dt/TAU_OUT)) I_out[t]
The class score is the largest V_out over the trial; the loss is cross-entropy on those scores.

TRAINING. Backpropagation through time, written out by hand in loss_and_grads. The derivative of
the step is zero wherever it exists, so it is replaced, in the backward pass only, by the surrogate
    psi(V - THETA) = 1 / (k_psi |V - THETA| + 1)^2          (SuperSpike's fast sigmoid)
and the reset factor (1 - S) is treated as a constant there ("detached reset").
Two relatives share the code:
  mode "fixed": the same network, but W_in never changes (what the true, zero gradient gives);
  mode "twin":  S = sigmoid((V - THETA)/s_tw) and no reset; its true gradient is used.

Several networks are trained in one loop ("stacked"): weights have a leading axis M. They see the
same minibatches; each has its own time constants, learning rate, steepness and start.
"""
import numpy as np

THETA = 20.0          # mV above rest
TAU_OUT = 20.0        # ms, readout cells
T_MS = 100.0          # ms per trial
C_IN, K_SPK, N_CLASS = 16, 2, 2
GROUPS = ((0, 1, 2, 3), (4, 5, 6, 7))
DTYPE = np.float32    # training precision; the gradient check sets float64


# ---------------------------------------------------------------- the task

def make_world(seed, n, v_size=3, jitter=1.0, edge="reflect"):
    """Spike times (n, 16, 2) in ms, labels (n,) in {0, 1}, volley times (n,)."""
    rng = np.random.default_rng(seed)
    y = rng.integers(0, N_CLASS, n)
    times = rng.uniform(0, T_MS, (n, C_IN, K_SPK))
    tstar = rng.uniform(10, T_MS - 10, n) if edge == "clip" else rng.uniform(0, T_MS, n)
    for i in range(n):
        ch = rng.choice(np.array(GROUPS[y[i]]), v_size, replace=False)
        tv = tstar[i] + rng.normal(0, jitter, v_size)
        if edge == "reflect":
            tv = np.abs(tv)
            tv = np.where(tv >= T_MS, 2 * T_MS - tv, tv)
        times[i, ch, 0] = np.clip(tv, 0, T_MS - 1e-9)
    return times, y, tstar


def raster(times, dt=1.0):
    """(n, steps, 16) array: the number of spikes of each channel in each step."""
    n, C, K = times.shape
    steps = int(round(T_MS / dt))
    x = np.zeros((n, steps, C), np.float32)
    idx = np.minimum((times / dt).astype(int), steps - 1)
    np.add.at(x, (np.repeat(np.arange(n), C * K), idx.reshape(-1), np.tile(np.repeat(np.arange(C), K), n)), 1.0)
    return x


def raster_times(times, dt=1.0):
    """The times a 1 ms raster keeps: the centre of each spike's step."""
    return (np.floor(times / dt) + 0.5) * dt


# ---------------------------------------------------------------- stacked networks

class Stack:
    """M networks of `hidden` cells. cfg: list of dicts with tau_syn, tau_m, lr, k_psi, s_tw, mode."""

    def __init__(self, cfg, hidden=32, seed=0, dt=1.0):
        self.cfg, self.H, self.dt = cfg, hidden, dt
        M = len(cfg)
        self.mode = [c["mode"] for c in cfg]
        assert len(set(m == "twin" for m in self.mode)) == 1, "twins and spiking cells are stacked apart"
        self.twin = self.mode[0] == "twin"
        col = lambda key, default=1.0: np.array([c.get(key, default) for c in cfg], float)[:, None, None]
        self.tau_syn, self.tau_m = col("tau_syn"), col("tau_m")
        self.lr, self.k_psi, self.s_tw = col("lr"), col("k_psi"), col("s_tw")
        self.train_in = np.array([c["mode"] != "fixed" for c in cfg], float)[:, None, None]
        # The same start for every network of one seed (scaled by its own membrane decay).
        rng = np.random.default_rng(seed)
        z_in, z_out = rng.normal(0, 1, (C_IN, hidden)), rng.normal(0, 1, (hidden, N_CLASS))
        b1 = np.exp(-1.0 / self.tau_m)   # per ms
        self.W_in = ((7 * (1 - b1) * THETA / np.sqrt(C_IN)) * np.broadcast_to(z_in, (M, C_IN, hidden))).astype(DTYPE)
        self.W_out = ((7 * (1 - b1) / np.sqrt(hidden)) * np.broadcast_to(z_out, (M, hidden, N_CLASS))).astype(DTYPE)
        self.tau_syn, self.tau_m, self.lr, self.k_psi, self.s_tw, self.train_in = (
            q.astype(DTYPE) for q in (self.tau_syn, self.tau_m, self.lr, self.k_psi, self.s_tw, self.train_in))
        self.m = [np.zeros_like(self.W_in), np.zeros_like(self.W_out)]
        self.v = [np.zeros_like(self.W_in), np.zeros_like(self.W_out)]
        self.k = 0

    def decays(self, dt):
        """Decay per step of I_syn and I_out, of V, of V_out; and the gains of the input terms."""
        a, b, bo = np.exp(-dt / self.tau_syn), np.exp(-dt / self.tau_m), DTYPE(np.exp(-dt / TAU_OUT))
        return a, b, bo, self.tau_m * (1 - b), DTYPE(TAU_OUT * (1 - bo))

    def spike(self, V):
        if self.twin:
            return 0.5 * (1.0 + np.tanh(0.5 * (V - THETA) / self.s_tw))
        return (V > THETA).astype(V.dtype)

    def forward(self, x, dt=None, keep=False):
        """x (B, steps, 16), shared by all networks, or (M, B, steps, 16), one set per network.
        Returns scores (M, B, 2) and, if keep, the stored states."""
        dt = self.dt if dt is None else dt
        a, b, bo, c, co = self.decays(dt)
        x4 = x if x.ndim == 4 else x[None]
        M, B, steps, H = len(self.cfg), x4.shape[1], x4.shape[2], self.H
        hx = np.matmul(x4.astype(DTYPE).transpose(2, 0, 1, 3), self.W_in[None])  # (steps, M, B, H)
        I = np.zeros((M, B, H), DTYPE); V = np.zeros((M, B, H), DTYPE); Io = np.zeros((M, B, N_CLASS), DTYPE); Vo = np.zeros((M, B, N_CLASS), DTYPE)
        Vs = np.zeros((steps, M, B, H), DTYPE) if keep else None
        Ss = np.zeros((steps, M, B, H), DTYPE) if keep else None
        Vos = np.zeros((steps, M, B, N_CLASS), DTYPE)
        nspk = np.zeros((M, B))
        for t in range(steps):
            S = self.spike(V)
            if keep:
                Vs[t], Ss[t] = V, S
            Vos[t] = Vo
            if not self.twin:
                nspk += S.sum(2)
            Io_n = a * Io + S @ self.W_out
            Vo_n = bo * Vo + co * Io
            I_n = a * I + hx[t]
            V_n = (b * V + c * I) * (1.0 if self.twin else (1.0 - S))
            I, V, Io, Vo = I_n, V_n, Io_n, Vo_n
        scores = Vos.max(0)
        return scores, (Vs, Ss, Vos, nspk)

    def loss_and_grads(self, x, y, dt=None):
        dt = self.dt if dt is None else dt
        a, b, bo, c, co = self.decays(dt)
        scores, (Vs, Ss, Vos, _) = self.forward(x, dt, keep=True)
        M, B = scores.shape[:2]
        y2 = np.broadcast_to(y, (M, B))
        onehot = (y2[:, :, None] == np.arange(N_CLASS)).astype(DTYPE)
        z = scores - scores.max(2, keepdims=True)
        p = np.exp(z); p /= p.sum(2, keepdims=True)
        loss = -np.log((p * onehot).sum(2) + 1e-12).mean(1)               # (M,)
        d_out = ((p - onehot) / B).astype(DTYPE)                          # dL/dscore
        arg = Vos.argmax(0)                                              # (M, B, 2)
        gW_in = np.zeros_like(self.W_in); gW_out = np.zeros_like(self.W_out)
        dVo_n = np.zeros((M, B, N_CLASS), DTYPE); dIo_n = np.zeros((M, B, N_CLASS), DTYPE)
        dV_n = np.zeros((M, B, self.H), DTYPE); dI_n = np.zeros((M, B, self.H), DTYPE)
        xd = (x if x.ndim == 4 else x[None]).astype(DTYPE)
        for t in range(xd.shape[2] - 1, -1, -1):
            dVo = bo * dVo_n + np.where(arg == t, d_out, DTYPE(0))
            dIo = co * dVo_n + a * dIo_n
            S, V = Ss[t], Vs[t]
            gW_out += np.matmul(S.transpose(0, 2, 1), dIo_n)                 # dL/d(S W_out) at t = dL/dI_out[t+1]
            dS = np.matmul(dIo_n, self.W_out.transpose(0, 2, 1))
            if self.twin:
                dV = b * dV_n + dS * S * (1.0 - S) / self.s_tw
                dI = c * dV_n + a * dI_n
            else:
                psi = 1.0 / (self.k_psi * np.abs(V - THETA) + 1.0) ** 2
                dV = b * (1.0 - S) * dV_n + psi * dS
                dI = c * (1.0 - S) * dV_n + a * dI_n
            gW_in += np.matmul(xd[:, :, t].transpose(0, 2, 1), dI_n)                              # dL/d(x W_in) at t = dL/dI_syn[t+1]
            dVo_n, dIo_n, dV_n, dI_n = dVo, dIo, dV, dI
        return loss, gW_in * self.train_in, gW_out, scores

    def adam(self, grads, b1=0.9, b2=0.999, eps=1e-8):
        self.k += 1
        for w, g, m, v in zip((self.W_in, self.W_out), grads, self.m, self.v):
            m *= b1; m += (1 - b1) * g
            v *= b2; v += (1 - b2) * g * g
            w -= self.lr * (m / (1 - b1 ** self.k)) / (np.sqrt(v / (1 - b2 ** self.k)) + eps)

    def accuracy(self, x, y, dt=None, chunk=250):
        """Share right per network, and hidden spikes per cell per trial. x as in forward; y (B,) or (M, B)."""
        n = x.shape[-3]
        right = np.zeros(len(self.cfg)); spikes = np.zeros(len(self.cfg))
        for s in range(0, n, chunk):
            xs = x[..., s:s + chunk, :, :]
            sc, (_, _, _, ns) = self.forward(xs, dt)
            right += (sc.argmax(2) == np.broadcast_to(y[..., s:s + chunk], sc.shape[:2])).sum(1)
            spikes += ns.sum(1)
        return right / n, spikes / n / self.H

    def predict(self, x, dt=None, chunk=250):
        return np.concatenate([self.forward(x[..., s:s + chunk, :, :], dt)[0].argmax(2) for s in range(0, x.shape[-3], chunk)], 1)


def train(stack, x, y, steps=3000, batch=128, seed=0):
    """Adam on minibatches of `batch` trials. x (n, steps, 16) shared, or (M, n, steps, 16) with y
    (M, n): one training set per network, the same trial numbers drawn for all."""
    rng = np.random.default_rng(seed + 7)
    n = x.shape[-3]
    for k in range(steps):
        idx = rng.choice(n, batch, replace=False)
        loss, gi, go, _ = stack.loss_and_grads(x[..., idx, :, :], y[..., idx])
        stack.adam((gi, go))
    return float(loss.mean())


# ---------------------------------------------------------------- the hand-wired limit

def hand_limit(times, window):
    """Told the groups (a limit, never ranked): for each group, the largest number of its channels
    that fire inside one window of `window` ms opened at one of its spikes. The answer is the group
    with the larger number; a tie goes to group A (index 0)."""
    n = times.shape[0]
    best = np.zeros((n, len(GROUPS)))
    for gi, g in enumerate(GROUPS):
        tg = times[:, list(g), :]
        flat = tg.reshape(n, -1)
        chan = np.repeat(np.arange(len(g)), tg.shape[2])
        for j in range(flat.shape[1]):
            inwin = (flat >= flat[:, [j]]) & (flat < flat[:, [j]] + window)
            cnt = sum(inwin[:, chan == c].any(1) for c in range(len(g)))
            best[:, gi] = np.maximum(best[:, gi], cnt)
    return best.argmax(1)
