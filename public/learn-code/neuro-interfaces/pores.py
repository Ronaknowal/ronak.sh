"""How much charge can one pulse put into a porous coating?  A model calculation.

The coating is a uniform layer of pores (a transmission line): total double-layer capacitance
C_tot, pore resistance R_p, pore time constant tau_p = R_p * C_tot, sealed at the bottom.
Inside the water window everything is capacitive.  The mouth of the pores is the most
polarised point, and the window edge lies DV volts from rest there.

Under a current step I the mouth's double-layer voltage is
    V_mouth(t) = (I / C_tot) * [ t + tau_p/3 - (2 tau_p/pi^2) * sum_m exp(-m^2 pi^2 t / tau_p) / m^2 ]
so the largest charge a square pulse of width t_w can deliver is
    Q_lim = DV * C_tot * t_w / [ t_w + tau_p/3 - (2 tau_p/pi^2) * sum_m ... ].
Each reading below predicts Q_lim; we print its ratio to Q_lim.  Every ratio but those read
at 1 kHz depends only on tau_p / t_w (and, for the measured rule, on the delay as well).

    storage     C_tot * DV                                  (what a slow sweep counts)
    c_e_1k      DV / (2 pi f0 |Z(1 kHz)|)                   (the 1 kHz number read as a capacitance)
    imag_1k     DV * C(1 kHz),  C(f) = -1 / (2 pi f Im Z)
    naive       DV * C(1 / (2 pi t_w))
    matched     DV * C(4 / (pi^2 t_w))                      (from the short-pulse limit)
    measured    the potential DELAY after the current stops reaches DV (access voltage removed)
Ratios only: the absolute charge of this model is not a property of any material.
"""
import json
import time

import numpy as np

F0 = 1000.0
DV = 0.6                     # V from rest to the window edge at the mouth [choice]; ratios do not depend on it
DELAY = 10e-6                # s, when the measured rule reads the potential
A_DISC = 25e-6               # m, disc radius [choice]
RHO_EL = 0.60                # ohm m [ours, from a published 5 mm disc reading 60 ohm and Newman's formula]
R_S = RHO_EL / (4 * A_DISC)  # ohm, spreading resistance of the disc


def mouth(t, tau, terms=4000):
    """V_mouth * C_tot / I (seconds) for a current step, at times t >= 0."""
    t = np.atleast_1d(np.asarray(t, float))
    if tau == 0:
        return t.copy()
    m = np.arange(1, terms + 1)
    tail = (2 * tau / np.pi ** 2) * np.sum(np.exp(-np.outer(t, m ** 2) * np.pi ** 2 / tau) / m ** 2, axis=1)
    return t + tau / 3 - tail


def impedance(f, c_tot, tau):
    q = np.sqrt(1j * 2 * np.pi * np.asarray(f, float) * tau)
    line = (tau / c_tot) / (np.tanh(q) * q) if tau > 0 else 1 / (1j * 2 * np.pi * np.asarray(f, float) * c_tot)
    return R_S + line


def capacitance(f, c_tot, tau):
    return -1 / (2 * np.pi * f * np.imag(impedance(f, c_tot, tau)))


def ratios(tau, t_w, c_area=1e-3, terms=4000):
    c_tot = c_area * np.pi * A_DISC ** 2 * 1e4          # F, from F per cm^2 of geometric area
    q_lim = DV * c_tot * t_w / mouth(t_w, tau, terms)[0]
    after = (mouth(t_w + DELAY, tau, terms) - mouth(DELAY, tau, terms))[0]
    return dict(storage=DV * c_tot / q_lim,
                c_e_1k=DV / (2 * np.pi * F0 * abs(impedance(F0, c_tot, tau))) / q_lim,
                imag_1k=DV * capacitance(F0, c_tot, tau) / q_lim,
                naive=DV * capacitance(1 / (2 * np.pi * t_w), c_tot, tau) / q_lim,
                matched=DV * capacitance(4 / (np.pi ** 2 * t_w), c_tot, tau) / q_lim,
                measured=DV * c_tot * t_w / after / q_lim)


if __name__ == '__main__':
    started = time.process_time()
    out = dict(dv=DV, delay=DELAY, a_disc=A_DISC, rho_el=RHO_EL, r_s=R_S)
    # 1. curves against tau_p / t_w (t_w = 200 us; the universal arms do not depend on that choice)
    x = np.logspace(-3, 3, 121)
    curve = {k: [] for k in ('storage', 'naive', 'matched')}
    for v in x:
        r = ratios(v * 200e-6, 200e-6)
        for k in curve:
            curve[k].append(float(r[k]))
    out['curve'] = dict(x=[float(v) for v in x], **curve)
    check = ratios(3 * 50e-6, 50e-6)['storage'], ratios(3 * 2e-3, 2e-3)['storage']
    out['storage_at_3'] = float(check[0])
    out['storage_at_3_other_width'] = float(check[1])
    # where the storage rule crosses 2 and 1.05
    fine = np.logspace(-3, 3, 6001)
    st = np.array([ratios(v * 200e-6, 200e-6)['storage'] for v in fine])
    out['storage_crosses_2'] = float(fine[np.argmax(st > 2)])
    out['storage_crosses_1_05'] = float(fine[np.argmax(st > 1.05)])
    # 2. the widened grid: every arm at every (tau_p, t_w), two capacitances for the 1 kHz arms
    taus = [0.0] + list(10 ** np.arange(-6, -0.99, 0.5))
    widths = list(10 ** np.arange(np.log10(20e-6), np.log10(5e-3) + 1e-9, 0.5))
    grid = []
    for c_area in (1e-3, 10e-3):
        for tau in taus:
            for t_w in widths:
                r = ratios(tau, t_w, c_area)
                r2 = ratios(tau, t_w, c_area, terms=8000)
                assert all(abs(r[k] - r2[k]) < 1e-9 * max(1, abs(r[k])) for k in r)
                grid.append(dict(c_area=c_area, tau=tau, t_w=t_w, **{k: float(v) for k, v in r.items()}))
    out['grid'] = grid
    porous = [g for g in grid if g['tau'] > 0]
    flat = [g for g in grid if g['tau'] == 0]
    out['extremes'] = {k: dict(low=min(g[k] for g in porous), high=max(g[k] for g in porous))
                       for k in ('storage', 'c_e_1k', 'imag_1k', 'naive', 'matched', 'measured')}
    worst = max(porous, key=lambda g: g['measured'])
    out['measured_max'] = dict(value=worst['measured'], tau=worst['tau'], t_w=worst['t_w'])
    worst_m = max(porous, key=lambda g: abs(g['matched'] - 1))
    out['matched_worst'] = dict(value=worst_m['matched'], ratio=worst_m['tau'] / worst_m['t_w'])
    out['flat'] = {k: dict(low=min(g[k] for g in flat), high=max(g[k] for g in flat))
                   for k in ('storage', 'c_e_1k', 'imag_1k', 'naive', 'matched', 'measured')}
    # 3. the measured rule against delay / tau_p, at three pulse widths
    out['measured_curves'] = {}
    for t_w in (20e-6, 200e-6, 2e-3):
        rows = []
        for tau in 10 ** np.linspace(-6, -1, 41):
            rows.append(dict(tau=float(tau), delay_over_tau=DELAY / tau, ratio=float(ratios(tau, t_w)['measured'])))
        out['measured_curves'][f'{t_w * 1e6:g}'] = rows
    out['cpu_seconds'] = time.process_time() - started
    json.dump(out, open('pores.json', 'w'), indent=1)
    e = out['extremes']
    print(f"storage rule at tau_p = 3 t_w: {out['storage_at_3']:.4f}; crosses 2 at tau_p/t_w = {out['storage_crosses_2']:.3f}")
    for k in e:
        print(f"{k:9s} porous {e[k]['low']:.3f} to {e[k]['high']:.3f}; flat {out['flat'][k]['low']:.6f} to {out['flat'][k]['high']:.6f}")
    m = out['measured_max']
    print(f"measured rule largest {m['value']:.3f} at t_w = {m['t_w'] * 1e6:.0f} us, tau_p = {m['tau'] * 1e3:g} ms")
    print(f"matched reading worst {out['matched_worst']['value']:.3f} at tau_p/t_w = {out['matched_worst']['ratio']:.3g}")
