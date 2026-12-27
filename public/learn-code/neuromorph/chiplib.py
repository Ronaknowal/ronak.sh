"""The trained spiking network run the way a digital neuromorphic chip runs it: whole numbers only.

WEIGHTS. A layer's weights become integers k in [-(2^(B_w-1) - 1), 2^(B_w-1) - 1] times one step
W_LSB per layer (by default W_LSB = max |weight| / (2^(B_w-1) - 1)). Three ways to round:
"nearest" (halves away from zero), "zero" (toward zero) and "stochastic" (up with probability equal
to the remainder).

STATE. The current register I_reg holds tau_m (1 - e^(-dt/tau_m)) I_syn, the voltage register holds V;
both are integers in units of W_LSB / 2^B_V, where B_V counts the state bits below the weight step.
Each decay is a 12-bit fraction (e^(-dt/tau) * 4096, rounded); after each multiplication the product
is rounded to the nearest integer (or, in one control arm, toward zero). The order of the updates is
exactly that of snnlib.Stack.forward, so with bits=None the scores are the same as snnlib's.
"""
import numpy as np
import snnlib as L

FRAC = 12            # bits of the decay fractions


def rnd(x):
    """Round to the nearest integer, halves away from zero."""
    return np.sign(x) * np.floor(np.abs(x) + 0.5)


def quantize(W, bits, mode="nearest", step=None, rng=None):
    """Integers and the step: W is close to k * step."""
    q = 2 ** (bits - 1) - 1
    s = np.abs(W).max() / q if step is None else step
    r = W / s
    if mode == "nearest":
        k = rnd(r)
    elif mode == "zero":
        k = np.trunc(r)
    elif mode == "stochastic":
        f = np.floor(r)
        k = f + (rng.random(r.shape) < (r - f))
    else:
        raise ValueError(mode)
    return np.clip(k, -q, q), s


def gains(tau_syn, tau_m, dt=1.0):
    """Per-step decays of I_syn, V and V_out, and the factors that turn I_syn into a voltage step."""
    a, b, bo = np.exp(-dt / tau_syn), np.exp(-dt / tau_m), np.exp(-dt / L.TAU_OUT)
    return a, b, bo, tau_m * (1 - b), L.TAU_OUT * (1 - bo)


def chip_forward(x, W_in, W_out, tau_syn=1.0, tau_m=5.0, bits=None, mode="nearest", int_state=True,
                 state_bits=6, decay_round="nearest", step_in=None, step_out=None, chunk=1000):
    """x: (trials, steps, 16) spike raster. Returns (scores (trials, 2), hidden spike counts (trials, 32)).
    bits=None: floating point throughout. int_state=False: rounded weights, floating-point state."""
    a, b, bo, c, co = gains(tau_syn, tau_m)
    Win, Wout = c * np.asarray(W_in, float), co * np.asarray(W_out, float)
    integer = bits is not None and int_state
    if bits is None:
        qi, qo, unit_in, unit_out = Win, Wout, 1.0, 1.0
    else:
        qi, si = quantize(Win, bits, mode, step_in)
        qo, so = quantize(Wout, bits, mode, step_out)
        if integer:
            qi, qo = qi * 2 ** state_bits, qo * 2 ** state_bits       # register units: step / 2^B_V
            unit_in, unit_out = si / 2 ** state_bits, so / 2 ** state_bits
        else:
            qi, qo, unit_in, unit_out = qi * si, qo * so, 1.0, 1.0
    if integer:
        A, B, Bo = (rnd(v * 2 ** FRAC) for v in (a, b, bo))
        if decay_round == "nearest":
            dec = lambda v, k: rnd(v * k / 2 ** FRAC)
        else:
            dec = lambda v, k: np.trunc(v * k / 2 ** FRAC)
        theta = L.THETA / unit_in
    else:
        dec, theta = None, L.THETA
    scores, counts = [], []
    for s0 in range(0, x.shape[0], chunk):
        xs = x[s0:s0 + chunk]
        n, steps, _ = xs.shape
        H = Win.shape[1]
        I = np.zeros((n, H)); V = np.zeros((n, H)); Io = np.zeros((n, 2)); Vo = np.zeros((n, 2))
        best = np.full((n, 2), -np.inf); cnt = np.zeros((n, H))
        hx = xs.astype(float) @ qi
        for t in range(steps):
            S = (V > theta).astype(float)
            cnt += S
            best = np.maximum(best, Vo)
            if dec is None:
                Io_n, Vo_n, I_n, V_n = a * Io + S @ qo, bo * Vo + Io, a * I + hx[:, t], (b * V + I) * (1 - S)
            else:
                Io_n, Vo_n, I_n, V_n = dec(Io, A) + S @ qo, dec(Vo, Bo) + Io, dec(I, A) + hx[:, t], (dec(V, B) + I) * (1 - S)
            I, V, Io, Vo = I_n, V_n, Io_n, Vo_n
        scores.append(best * unit_out)
        counts.append(cnt)
    return np.concatenate(scores), np.concatenate(counts)


def accuracy(scores, y):
    return float((scores.argmax(1) == y).mean())


def clipped_steps(W_in, W_out, bits, fraction, tau_syn=1.0, tau_m=5.0):
    """Steps for a scale clipped at `fraction` of each layer's largest weight."""
    _, _, _, c, co = gains(tau_syn, tau_m)
    q = 2 ** (bits - 1) - 1
    return fraction * np.abs(c * W_in).max() / q, fraction * np.abs(co * W_out).max() / q


def online_readout(counts, y, bits, mode, eta, wmax, seed, test_counts, test_y):
    """Learn the readout on the chip, one trial at a time: score z = w . n + w0 on the hidden spike
    counts n; after each trial w <- R(w + eta (y - sigmoid(z)) n) and w0 likewise with n = 1, where R
    rounds to a grid of 2^bits - 1 levels over [-wmax, wmax] (bits=None: no rounding, only the clip).
    Returns the test accuracy after one pass in the order of seed + 7."""
    rng = np.random.default_rng(seed + 7)
    q = 2 ** (bits - 1) - 1 if bits else None
    step = wmax / q if bits else None
    X = np.hstack([counts, np.ones((len(counts), 1))])
    w = np.zeros(X.shape[1])
    for i in rng.permutation(len(y)):
        z = X[i] @ w
        new = w + eta * (y[i] - 1.0 / (1.0 + np.exp(-z))) * X[i]
        if bits:
            r = new / step
            if mode == "nearest":
                k = rnd(r)
            else:
                f = np.floor(r)
                k = f + (rng.random(r.shape) < (r - f))
            new = np.clip(k, -q, q) * step
        else:
            new = np.clip(new, -wmax, wmax)
        w = new
    Xt = np.hstack([test_counts, np.ones((len(test_counts), 1))])
    return float((((Xt @ w) > 0).astype(int) == test_y).mean()), w


def fine_tune(starts, x, y, bits, lrs, checkpoints, seed, tau_syn=1.0, tau_m=5.0):
    """Rounding-aware fine-tuning (straight-through), several networks at once.
    starts: list of (W_in, W_out) trained in floating point; x: (M, trials, steps, 16) with y (M, trials),
    or one shared set; lrs: one Adam rate per network. In every step the forward and backward passes use
    the weights rounded to `bits` (nearest, each network's own step), and the update is applied to a
    full-precision copy. Returns {checkpoint: [(W_in, W_out) per network]} (the full-precision copies)."""
    M = len(starts)
    cfg = [dict(tau_syn=tau_syn, tau_m=tau_m, lr=lr, k_psi=1.0, mode="spike") for lr in lrs]
    S = L.Stack(cfg, hidden=starts[0][0].shape[1], seed=0)
    full_in = np.stack([s[0] for s in starts]).astype(L.DTYPE)
    full_out = np.stack([s[1] for s in starts]).astype(L.DTYPE)
    _, _, _, c, co = gains(tau_syn, tau_m)
    rng = np.random.default_rng(seed + 7)
    n = x.shape[-3]
    saved, last = {}, max(checkpoints)
    for k in range(1, last + 1):
        r_in = np.empty_like(full_in); r_out = np.empty_like(full_out)
        for m in range(M):
            qi, si = quantize(c * full_in[m], bits); qo, so = quantize(co * full_out[m], bits)
            r_in[m], r_out[m] = qi * si / c, qo * so / co
        idx = rng.choice(n, 128, replace=False)
        S.W_in, S.W_out = r_in, r_out
        _, gi, go, _ = S.loss_and_grads(x[..., idx, :, :], y[..., idx])
        S.W_in, S.W_out = full_in, full_out          # Adam updates the full-precision copies in place
        S.adam((gi, go))
        if k in checkpoints:
            saved[k] = [(full_in[m].copy(), full_out[m].copy()) for m in range(M)]
    return saved
