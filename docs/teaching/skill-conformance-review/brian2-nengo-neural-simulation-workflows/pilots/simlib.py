"""Small stand-ins for what Brian2 and Nengo do, NumPy only (pilot version).

Single neuron: the benchmark integrate-and-fire cell of Brette et al. 2007 (appendix) and of
Brian2's CUBA example: tau_m 20 ms, E_L -60 mV, threshold -50 mV, reset -60 mV, refractory 5 ms.
Written per area like the membrane rows: C_m 1 uF/cm^2, g_L 0.05 mS/cm^2, I in uA/cm^2.
Times in ms, voltages in mV.

Arms (named after what each computes):
  euler-grid   forward Euler; threshold checked at the end of each step; spike time = that tick
  exact-grid   exact update for a constant current; threshold at the tick (Brian2's default
               'exact' with its grid, as in its CUBA example: "spike times aligned to the grid")
  rk4-grid     classical Runge-Kutta; threshold at the tick
  euler-interp forward Euler; crossing time by straight-line interpolation between the two ticks;
               refractory counted from that time (the remainder of a step is integrated)
  exact-sub    exact update; crossing time solved exactly inside the step (Nengo's LIF step,
               translated to these units); refractory counted from that time
"""
import numpy as np

C_M, G_L, E_L, THETA, V_RESET, T_REF = 1.0, 0.05, -60.0, -50.0, -60.0, 5.0
TAU = C_M / G_L  # 20 ms


def exact_rate(I, tau=TAU, EL=E_L, theta=THETA, vr=V_RESET, tref=T_REF, gL=G_L):
    """Exact firing rate (Hz) for constant I (uA/cm^2): 1000 / (tref + tau ln((Vinf-vr)/(Vinf-theta)))."""
    I = np.asarray(I, float)
    vinf = EL + I / gL
    ok = vinf > theta
    with np.errstate(divide="ignore", invalid="ignore"):
        T = tref + tau * np.log((vinf - vr) / (vinf - theta))
    return np.where(ok, 1000.0 / T, 0.0)


def simulate(arm, I, dt, T_ms, tau=TAU, EL=E_L, theta=THETA, vr=V_RESET, tref=T_REF, gL=G_L,
             record_first=None):
    """Constant current I (array). Returns (rate_Hz from mean ISI after the first spike, n_spikes).
    Rate = (n-1)/(t_last - t_first) so that the start-up interval is excluded."""
    I = np.asarray(I, float)
    vinf = EL + I / gL
    v = np.full(I.shape, vr)
    ref_left = np.zeros(I.shape)      # ms of refractoriness still to serve
    n = np.zeros(I.shape, int)
    t_first = np.full(I.shape, np.nan)
    t_last = np.full(I.shape, np.nan)
    steps = int(round(T_ms / dt))
    a = np.exp(-dt / tau)
    f = lambda vv: (vinf - vv) / tau
    for k in range(steps):
        t0 = k * dt
        if arm in ("euler-grid", "exact-grid", "rk4-grid"):
            # Brian-style: held at reset while refractory, counted in whole steps
            free = ref_left <= 1e-12
            if arm == "euler-grid":
                vn = v + dt * f(v)
            elif arm == "exact-grid":
                vn = vinf + (v - vinf) * a
            else:
                k1 = f(v); k2 = f(v + 0.5 * dt * k1); k3 = f(v + 0.5 * dt * k2); k4 = f(v + dt * k3)
                vn = v + dt / 6.0 * (k1 + 2 * k2 + 2 * k3 + k4)
            v = np.where(free, vn, vr)
            ref_left = np.maximum(ref_left - dt, 0.0)
            spk = v > theta
            ts = np.full(I.shape, t0 + dt)
            v = np.where(spk, vr, v)
            ref_left = np.where(spk, tref, ref_left)
        else:
            # sub-step arms: integrate only the part of the step after refractoriness ends
            dt_free = np.clip(dt - ref_left, 0.0, dt)
            ref_left = np.maximum(ref_left - dt, 0.0)
            if arm == "exact-sub":
                vn = vinf + (v - vinf) * np.exp(-dt_free / tau)
                spk = vn > theta
                # time after the crossing, solved exactly: vinf + (theta - vinf) e^{-s/tau} = vn
                with np.errstate(divide="ignore", invalid="ignore"):
                    s_after = tau * np.log((vinf - theta) / (vinf - vn))
                s_after = np.where(spk, s_after, 0.0)
            else:  # euler-interp
                vn = v + dt_free * f(v)
                spk = vn > theta
                with np.errstate(divide="ignore", invalid="ignore"):
                    frac = (vn - theta) / (vn - v)      # share of the free part after the crossing
                s_after = np.where(spk, frac * dt_free, 0.0)
            ts = t0 + dt - s_after
            v = np.where(spk, vr, vn)
            # refractoriness counts from the crossing; the part already elapsed is subtracted
            ref_left = np.where(spk, np.maximum(tref - s_after, 0.0), ref_left)
        if spk.any():
            n += spk
            t_first = np.where(spk & np.isnan(t_first), ts, t_first)
            t_last = np.where(spk, ts, t_last)
    with np.errstate(divide="ignore", invalid="ignore"):
        rate = np.where(n >= 2, 1000.0 * (n - 1) / (t_last - t_first), 0.0)
    return rate, n
