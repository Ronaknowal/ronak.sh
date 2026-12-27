"""Pilot chip model: the network of snnlib run with fixed-point weights and integer state.

Weights of b bits, symmetric: integers in [-(2^(b-1)-1), 2^(b-1)-1] times one scale per layer.
State: J = c * I_syn and V are integers in units of the input layer's weight step (mV);
decays are 12-bit fractions (A/4096), products rounded to the nearest integer, halves away from 0.
The order of updates mirrors snnlib.Stack.forward exactly, so with bits=None it reproduces it.
"""
import numpy as np
import snnlib as L

FRAC = 12


def rnd(x):
    return np.sign(x) * np.floor(np.abs(x) + 0.5)


def quantize(W, bits, mode="nearest", scale=None, rng=None):
    """Returns (integer array, scale). mode: nearest | zero (toward zero) | stochastic."""
    q = 2 ** (bits - 1) - 1
    s = np.abs(W).max() / q if scale is None else scale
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


def chip_forward(x, W_in, W_out, tau_syn=1.0, tau_m=5.0, bits=None, mode="nearest", int_state=True,
                 scale_in=None, scale_out=None, dt=1.0, return_counts=False, state_frac=0, decay_round="nearest"):
    """x (B, steps, 16) spike raster. Returns scores (B, 2) [and hidden spike counts (B, H)]."""
    a, b = np.exp(-dt / tau_syn), np.exp(-dt / tau_m)
    bo = np.exp(-dt / L.TAU_OUT)
    c, co = tau_m * (1 - b), L.TAU_OUT * (1 - bo)
    Win, Wout = c * np.asarray(W_in, float), co * np.asarray(W_out, float)
    if bits is None:
        qi, si, qo, so = Win, 1.0, Wout, 1.0
        A = B = Bo = None
    else:
        qi, si = quantize(Win, bits, mode, scale_in)
        qo, so = quantize(Wout, bits, mode, scale_out)
    if bits is not None and int_state:
        A, B, Bo = rnd(a * 2 ** FRAC), rnd(b * 2 ** FRAC), rnd(bo * 2 ** FRAC)
        dec = (lambda v, k: rnd(v * k / 2 ** FRAC)) if decay_round == "nearest" else (lambda v, k: np.trunc(v * k / 2 ** FRAC))
        theta = L.THETA / si * 2 ** state_frac
        qi, qo = qi * 2 ** state_frac, qo * 2 ** state_frac
        so = so / 2 ** state_frac
    else:
        qi, qo = qi * si, qo * so
        si = so = 1.0
        dec = None
        theta = L.THETA
    Bn, steps, _ = x.shape
    H = W_in.shape[1]
    J = np.zeros((Bn, H)); V = np.zeros((Bn, H)); Jo = np.zeros((Bn, 2)); Vo = np.zeros((Bn, 2))
    best = np.full((Bn, 2), -np.inf); counts = np.zeros((Bn, H))
    hx = x.astype(float) @ qi
    for t in range(steps):
        S = (V > theta).astype(float)
        counts += S
        best = np.maximum(best, Vo)
        if dec is None:
            Jo_n = a * Jo + S @ qo
            Vo_n = bo * Vo + Jo
            J_n = a * J + hx[:, t]
            V_n = (b * V + J) * (1 - S)
        else:
            Jo_n = dec(Jo, A) + S @ qo
            Vo_n = dec(Vo, Bo) + Jo
            J_n = dec(J, A) + hx[:, t]
            V_n = (dec(V, B) + J) * (1 - S)
        J, V, Jo, Vo = J_n, V_n, Jo_n, Vo_n
    scores = best * so
    return (scores, counts) if return_counts else scores


def acc(scores, y):
    return float((scores.argmax(1) == y).mean())
