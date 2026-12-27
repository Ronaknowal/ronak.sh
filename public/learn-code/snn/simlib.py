"""One integrate-and-fire cell held at a constant current, stepped five ways (NumPy only).

The cell is the benchmark cell of Brette et al. 2007 (appendix) and of Brian2's CUBA example:
tau_m 20 ms, E_L -60 mV, threshold -50 mV, reset -60 mV, refractory 5 ms. Written per area:
C_m 1 uF/cm^2, g_L 0.05 mS/cm^2, input I in uA/cm^2. Times in ms, voltages in mV.

The five programs, named after what each computes:
  euler-tick    forward Euler; threshold checked at each tick; the spike is given the tick's time
  exact-tick    exact update for a constant current; threshold at the tick (what Brian2's 'exact'
                method does with its time grid)
  rk4-tick      classical fourth-order Runge-Kutta; threshold at the tick
  euler-interp  forward Euler; crossing time by a straight line between the two ticks;
                refractoriness counted from that time
  exact-inside  exact update; crossing time solved exactly inside the step (the arithmetic of
                Nengo's LIF step, in these units); refractoriness counted from that time
"""
import numpy as np

C_M, G_L, E_L, THETA, V_RESET, T_REF = 1.0, 0.05, -60.0, -50.0, -60.0, 5.0
TAU = C_M / G_L  # 20 ms
ARMS = ["euler-tick", "exact-tick", "rk4-tick", "euler-interp", "exact-inside"]


def exact_rate(I, tau=TAU, EL=E_L, theta=THETA, vr=V_RESET, tref=T_REF, gL=G_L):
    """The formula: 1000 / (tref + tau ln((Vinf - vr) / (Vinf - theta))) Hz, for Vinf above theta."""
    I = np.asarray(I, float)
    vinf = EL + I / gL
    ok = vinf > theta
    with np.errstate(divide="ignore", invalid="ignore"):
        T = tref + tau * np.log((vinf - vr) / (vinf - theta))
    return np.where(ok, 1000.0 / T, 0.0)


def current_for_rate(R, tau=TAU, EL=E_L, theta=THETA, vr=V_RESET, tref=T_REF, gL=G_L):
    """The constant current at which the formula gives rate R (Hz)."""
    x = np.exp((1000.0 / np.asarray(R, float) - tref) / tau)   # (Vinf - vr) / (Vinf - theta)
    vinf = (x * theta - vr) / (x - 1.0)
    return gL * (vinf - EL)


def simulate(arm, I, dt, T_ms, tau=TAU, EL=E_L, theta=THETA, vr=V_RESET, tref=T_REF, gL=G_L):
    """Constant current I (array). Returns (rate in Hz from the mean interval after the first
    spike, number of spikes). Rate = (n - 1) / (t_last - t_first), so the start-up is left out."""
    I = np.asarray(I, float)
    vinf = EL + I / gL
    v = np.full(I.shape, vr)
    ref_left = np.zeros(I.shape)          # ms of refractoriness still to serve
    n = np.zeros(I.shape, int)
    t_first = np.full(I.shape, np.nan)
    t_last = np.full(I.shape, np.nan)
    steps = int(round(T_ms / dt))
    a = np.exp(-dt / tau)
    slope = lambda vv: (vinf - vv) / tau
    for k in range(steps):
        t0 = k * dt
        if arm.endswith("-tick"):
            free = ref_left <= 1e-12      # held at reset while refractory, in whole steps
            if arm == "euler-tick":
                vn = v + dt * slope(v)
            elif arm == "exact-tick":
                vn = vinf + (v - vinf) * a
            else:
                k1 = slope(v); k2 = slope(v + 0.5 * dt * k1); k3 = slope(v + 0.5 * dt * k2); k4 = slope(v + dt * k3)
                vn = v + dt / 6.0 * (k1 + 2 * k2 + 2 * k3 + k4)
            v = np.where(free, vn, vr)
            ref_left = np.maximum(ref_left - dt, 0.0)
            spk = v > theta
            ts = np.full(I.shape, t0 + dt)
            v = np.where(spk, vr, v)
            ref_left = np.where(spk, tref, ref_left)
        else:
            dt_free = np.clip(dt - ref_left, 0.0, dt)   # the part of the step after refractoriness ends
            ref_left = np.maximum(ref_left - dt, 0.0)
            with np.errstate(divide="ignore", invalid="ignore"):
                if arm == "exact-inside":
                    vn = vinf + (v - vinf) * np.exp(-dt_free / tau)
                    spk = vn > theta
                    after = np.where(spk, tau * np.log((vinf - theta) / (vinf - vn)), 0.0)
                else:  # euler-interp
                    vn = v + dt_free * slope(v)
                    spk = vn > theta
                    after = np.where(spk, (vn - theta) / np.where(spk, vn - v, 1.0) * dt_free, 0.0)
            ts = t0 + dt - after
            v = np.where(spk, vr, vn)
            ref_left = np.where(spk, np.maximum(tref - after, 0.0), ref_left)
        if spk.any():
            n += spk
            t_first = np.where(spk & np.isnan(t_first), ts, t_first)
            t_last = np.where(spk, ts, t_last)
    with np.errstate(divide="ignore", invalid="ignore"):
        rate = np.where(n >= 2, 1000.0 * (n - 1) / (t_last - t_first), 0.0)
    return rate, n
