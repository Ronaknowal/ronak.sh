"""Pilot 3 (design only): how much charge can one pulse put into a porous coating?

World: a disc (radius a) in saline, R_s = rho/(4a) (Newman), coated with pores modelled as a
uniform transmission line (de Levie): total capacitance C_tot, pore resistance R_p, tau_p = R_p*C_tot.
Purely capacitive inside the window; the window edge is DV volts from rest at the mouth,
which is the most polarised point.  Truth: the largest cathodic charge per phase for which
the mouth stays inside the window during a square pulse of width t_w.
Arms (each predicts that charge):
  csc     : C_tot * DV            (slow-sweep storage, what a slow voltammogram counts)
  mag1k   : C_e * DV, C_e = 1/(2 pi f0 |Z(1 kHz)|)      (N6's reading of the 1 kHz number)
  imag1k  : C(1 kHz) * DV, C(f) = -1/(2 pi f Im Z)
  naive_f : C(f) at f = 1/(2 pi t_w)
  derived : C(f) at f = 4/(pi^2 t_w)  (from the short-pulse limit, derived before running)
  emc     : the measured rule: the potential 10 us after the current stops reaches DV
"""
import json, time
import numpy as np

t0 = time.process_time()
F0 = 1000.0
DV = 0.6          # V, distance from rest to the cathodic edge [choice]
K = np.arange(1, 4001)


def step_mouth(t, tau):
    """Mouth voltage per (I/C_tot) seconds, for a current step at t=0 (t>=0)."""
    t = np.atleast_1d(np.asarray(t, float))
    if tau == 0:
        return t.copy()
    s = (2 * tau / np.pi ** 2) * np.sum(np.exp(-np.outer(t, K ** 2) * np.pi ** 2 / tau) / K ** 2, axis=1)
    return t + tau / 3 - s


def z_tl(f, c_tot, tau, r_s):
    w = 2 * np.pi * np.asarray(f, float)
    if tau == 0:
        return r_s + 1 / (1j * w * c_tot)
    r_p = tau / c_tot
    q = np.sqrt(1j * w * tau)
    return r_s + r_p * (1 / np.tanh(q)) / q


def c_of(f, c_tot, tau, r_s):
    return -1 / (2 * np.pi * f * np.imag(z_tl(f, c_tot, tau, r_s)))


RHO = 0.60        # ohm m, saline-like [ours, from a published 5 mm disc: 60 ohm, Newman's formula]
A = 25e-6         # m disc radius [choice]
S = np.pi * A ** 2
R_S = RHO / (4 * A)
rows = []
for c_area in (1e-3, 10e-3):                       # F/cm^2 of geometric area [choice]
    c_tot = c_area * S * 1e4
    for tau in (0.0, 10e-6, 100e-6, 1e-3, 10e-3):
        for tw in (50e-6, 100e-6, 200e-6, 500e-6, 1e-3, 2e-3):
            v_end = step_mouth(tw, tau)[0]           # x I/C_tot
            q_true = DV * c_tot * tw / v_end
            v_emc = (step_mouth(tw + 10e-6, tau) - step_mouth(10e-6, tau))[0]
            q_emc = DV * c_tot * tw / v_emc
            arms = dict(csc=DV * c_tot,
                        mag1k=DV / (2 * np.pi * F0 * abs(z_tl(F0, c_tot, tau, R_S))),
                        imag1k=DV * c_of(F0, c_tot, tau, R_S),
                        naive_f=DV * c_of(1 / (2 * np.pi * tw), c_tot, tau, R_S),
                        derived=DV * c_of(4 / (np.pi ** 2 * tw), c_tot, tau, R_S),
                        emc=q_emc)
            rows.append(dict(c_area=c_area, tau=tau, tw=tw, q_true_uC_cm2=q_true / (S * 1e4) * 1e6,
                             **{k: v / q_true for k, v in arms.items()}))
for r in rows:
    print(f"C={r['c_area']*1e3:4.0f}mF/cm2 tau={r['tau']*1e6:6.0f}us tw={r['tw']*1e6:5.0f}us CIC={r['q_true_uC_cm2']:8.1f}uC/cm2  "
          + "  ".join(f"{k}={r[k]:6.2f}" for k in ('csc', 'mag1k', 'imag1k', 'naive_f', 'derived', 'emc')))
print("R_s ohm", round(R_S), "cpu s", round(time.process_time() - t0, 2))
json.dump(rows, open(__file__.replace('.py', '.json'), 'w'), indent=1)
