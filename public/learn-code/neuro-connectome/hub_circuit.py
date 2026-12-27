"""One fixed wiring diagram, two behaviours. Five threshold-linear rate cells that tire:
cells 0 and 1 (the fast pair) inhibit each other, cells 2 and 3 (the slow pair) inhibit each other, and the hub
(cell 4) is inhibited by cell 0 (strength g_fast) and by cell 2 (strength g_slow). Only strengths and the slow pair's
tiring time change; the wiring never does.

    tau_R dR_i/dt     = -R_i + [ sum_j w_ij R_j + mu_ext - a_i ]_+
    tau_adapt da_i/dt = -a_i + b_adapt R_i

Rates and drive have no unit here (drive mu_ext = 1). Every number is a [choice].
Usage: python hub_circuit.py --out hub.json        (grid, dt 1 ms, and the dt 0.5 ms corner check)
"""
import argparse, json
import numpy as np

TAU_R = 0.02          # s, every cell
TAU_FAST = 0.25       # s, the fast pair's tiring time
TAU_HUB = 0.5         # s, the hub's tiring time (its b_adapt is 0, so it does not tire)
B_PAIR = 1.5          # b_adapt of the four pair cells
W_PAIR = 2.0          # mutual inhibition inside each pair
MU_EXT = 1.0
T_TOTAL, T_SKIP = 40.0, 10.0


def simulate(g_fast, g_slow, tau_slow=1.2, dt=0.001, T=T_TOTAL):
    tau_a = np.array([TAU_FAST, TAU_FAST, tau_slow, tau_slow, TAU_HUB])
    b = np.array([B_PAIR, B_PAIR, B_PAIR, B_PAIR, 0.0])
    W = np.zeros((5, 5))
    W[0, 1] = W[1, 0] = W[2, 3] = W[3, 2] = -W_PAIR
    W[4, 0], W[4, 2] = -g_fast, -g_slow
    R = np.array([0.6, 0.0, 0.6, 0.0, 0.0]); a = np.zeros(5)
    n = int(round(T / dt)); out = np.empty((n, 5))
    for i in range(n):
        x = W @ R + MU_EXT - a
        R = R + dt / TAU_R * (np.maximum(x, 0.0) - R)
        a = a + dt / tau_a * (b * R - a)
        out[i] = R
    return out


def peak_freq(x, dt):
    x = x - x.mean()
    if x.std() < 1e-6:
        return None
    f = np.fft.rfftfreq(len(x), dt); p = np.abs(np.fft.rfft(x)) ** 2
    return float(f[1:][np.argmax(p[1:])])


def shares(trace, f_fast, f_slow, dt):
    """Share of the hub's power (above 0.05 Hz) within ±15 % of each pair's frequency or its 2nd and 3rd harmonics."""
    x = trace[int(round(T_SKIP / dt)):]
    x = x - x.mean()
    sd = float(x.std())
    if sd < 1e-3:
        return 0.0, 0.0, sd
    f = np.fft.rfftfreq(len(x), dt); p = np.abs(np.fft.rfft(x)) ** 2
    keep = f > 0.05
    tot = p[keep].sum()
    def band(f0):
        m = np.zeros_like(f, bool)
        for h in (1, 2, 3):
            m |= np.abs(f - h * f0) <= 0.15 * f0
        return float(p[keep & m].sum() / tot)
    return band(f_fast), band(f_slow), sd


def rhythm(trace, f_fast, f_slow, dt):
    sf, ss, sd = shares(trace, f_fast, f_slow, dt)
    call = 'steady' if sd < 1e-3 else ('fast' if sf > 0.8 else ('slow' if ss > 0.8 else 'mixed'))
    return dict(fast_share=round(sf, 4), slow_share=round(ss, 4), sd=round(sd, 4), call=call)


def run_grid(dt=0.001, gs=None, taus=(0.6, 1.2, 2.4)):
    gs = gs if gs is not None else [round(0.25 * i, 2) for i in range(13)]
    rows = []
    for tau_slow in taus:
        ref = simulate(0.0, 0.0, tau_slow, dt)
        skip = int(round(T_SKIP / dt))
        f_fast, f_slow = peak_freq(ref[skip:, 0], dt), peak_freq(ref[skip:, 2], dt)
        for gf in gs:
            for gsl in gs:
                o = simulate(gf, gsl, tau_slow, dt)
                rows.append(dict(tau_slow=tau_slow, g_fast=gf, g_slow=gsl, f_fast=f_fast, f_slow=f_slow,
                                 **rhythm(o[:, 4], f_fast, f_slow, dt)))
    return rows


if __name__ == '__main__':
    ap = argparse.ArgumentParser(); ap.add_argument('--out', required=True); a = ap.parse_args()
    grid = run_grid(0.001)
    corners = [0.0, 3.0]
    check = run_grid(0.0005, gs=[0.0, 0.5, 1.5, 3.0], taus=(0.6, 1.2, 2.4))
    base = {(r['tau_slow'], r['g_fast'], r['g_slow']): r for r in grid}
    changed = [dict(key=k, dt1=base[k]['call'], dt05=r['call'])
               for r in check for k in [(r['tau_slow'], r['g_fast'], r['g_slow'])] if base[k]['call'] != r['call']]
    json.dump(dict(grid=grid, dt_check=check, dt_changed=changed), open(a.out, 'w'), indent=0)
    print('grid points', len(grid), 'calls', {c: sum(r['call'] == c for r in grid) for c in ['fast', 'slow', 'mixed', 'steady']})
    print('periods (s) at tau_slow 1.2: fast %.3f slow %.3f' % tuple(1 / next(r for r in grid if r['tau_slow'] == 1.2)[k] for k in ['f_fast', 'f_slow']))
    print('dt 0.5 ms check:', len(check), 'points,', len(changed), 'calls changed', changed)
