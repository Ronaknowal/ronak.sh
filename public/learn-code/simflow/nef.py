"""NumPy stand-in for the part of Nengo this lesson uses (1-D ensemble, LIF, L2 decoders).

Defaults as read in Nengo's source (main branch, read 27 Dec 2026): LIF tau_rc 0.02 s, tau_ref
0.002 s; max_rates Uniform(200, 400); intercepts Uniform(-1, 0.9); encoders on the surface of the
unit sphere (in 1-D: +1 or -1); solver LstsqL2(reg=0.1): sigma = reg * A.max(), G = A^T A + m sigma^2 I
(m = number of evaluation points); Simulator dt 0.001 s; Connection synapse Lowpass(0.005).
Evaluation points here: m evenly spaced in [-1, 1] ([choice]; Nengo draws them at random).
Units are Nengo's: time in s, voltage normalised (threshold 1, reset 0), input J dimensionless.
"""
import numpy as np

TAU_RC, TAU_REF = 0.02, 0.002


def ensemble(n, seed):
    rng = np.random.default_rng([seed, 7])
    max_rates = rng.uniform(200, 400, n)
    intercepts = rng.uniform(-1.0, 0.9, n)
    enc = rng.choice([-1.0, 1.0], n)
    x = 1.0 / (1 - np.exp((TAU_REF - 1.0 / max_rates) / TAU_RC))   # Nengo's gain_bias
    gain = (1 - x) / (intercepts - 1.0)
    bias = 1 - gain * intercepts
    return gain, bias, enc


def rates(J):
    j = J - 1
    out = np.zeros_like(J)
    m = j > 0
    out[m] = 1.0 / (TAU_REF + TAU_RC * np.log1p(1.0 / j[m]))
    return out


def decoders(gain, bias, enc, func, m=500, reg=0.1):
    xs = np.linspace(-1, 1, m)
    A = rates(gain[None, :] * enc[None, :] * xs[:, None] + bias[None, :])
    sigma = reg * A.max()
    G = A.T @ A
    G[np.diag_indices_from(G)] += m * sigma ** 2
    d = np.linalg.solve(G, A.T @ func(xs))
    return d, xs, A


def spike_counts(J, dt, T, arm):
    """Count spikes of LIF cells with constant input J (array) over T seconds after 0.2 s.
    arm 'inside': Nengo's LIF step (exact update, sub-step spike time, refractoriness from it).
    arm 'tick': exact update, threshold at the tick, refractoriness in whole steps (Brian-style)."""
    v = np.zeros_like(J); ref = np.zeros_like(J); cnt = np.zeros_like(J)
    nref = int(round(TAU_REF / dt))
    steps = int(round(T / dt)); skip = int(round(0.2 / dt))
    for k in range(steps):
        if arm == "inside":
            ref -= dt
            delta = np.clip(dt - ref, 0, dt)
            v -= (J - v) * np.expm1(-delta / TAU_RC)
            spk = v > 1
            with np.errstate(divide="ignore", invalid="ignore"):
                ts = dt + TAU_RC * np.log1p(-(v[spk] - 1) / (J[spk] - 1))
            v[v < 0] = 0
            v[spk] = 0
            ref[spk] = TAU_REF + ts
        else:
            free = ref <= 0
            vn = J + (v - J) * np.exp(-dt / TAU_RC)
            v = np.where(free, vn, 0.0)
            ref = np.maximum(ref - 1, 0)
            spk = v > 1
            v[spk] = 0
            ref[spk] = nref
        if k >= skip:
            cnt += spk
    return cnt / (T - 0.2)
