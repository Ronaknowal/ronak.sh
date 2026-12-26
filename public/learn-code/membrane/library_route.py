"""The same membrane with SciPy: solve_ivp integrates it, brentq finds the input that just
reaches the mark.  One case of the grid, compared with finals-tau10.json.
Run:  python library_route.py"""
import json, os
import numpy as np
from scipy.integrate import solve_ivp
from scipy.optimize import brentq

CM, EL, THETA, EE, TAU_E, TAU_C, T_ON, T_END = 0.9, -65.0, -50.0, 0.0, 2.0, 10.0, 60.0, 150.0
TAU_M = 10.0
GL = CM / TAU_M


def alpha(x, tau):
    return (x / tau) * np.exp(1 - x / tau) if x > 0 else 0.0


def peak(ge_peak, gc_peak, ec, onset):
    def rhs(t, v):
        ge = ge_peak * alpha(t - T_ON, TAU_E)
        gc = gc_peak * alpha(t - (T_ON + onset), TAU_C)
        return [(GL * (EL - v[0]) + ge * (EE - v[0]) + gc * (ec - v[0])) / CM]
    sol = solve_ivp(rhs, (0, T_END), [EL], method='LSODA', max_step=0.05, rtol=1e-9, atol=1e-9, dense_output=True)
    t = np.linspace(0, T_END, 60001)
    return sol.sol(t)[0].max(), sol.nfev


def needed(gc_peak, ec, onset):
    return brentq(lambda g: peak(g, gc_peak, ec, onset)[0] - THETA, 1e-6, 80 * GL, xtol=1e-12)


here = os.path.dirname(os.path.abspath(__file__))
with open(os.path.join(here, 'finals-tau10.json'), encoding='utf-8') as f:
    saved = json.load(f)
g = saved['grid']
iE, iS, iO = 12, 1, 6                     # E_c -53.75 mV, strength 1.4 x g_L, onset -7.5 ms
ec, s, onset = g['E_mV'][iE], g['strength_gL'][iS], g['onset_ms'][iO]
base = needed(0.0, EL, 0.0)
effect = np.log(needed(s * GL, ec, onset) / base)
grid_effect = saved['tau']['10.0']['effect'][(iE * len(g['strength_gL']) + iS) * len(g['onset_ms']) + iO]
print(f"case: E_c {ec} mV, opening {s} x g_L, onset {onset} ms, tau_m {TAU_M} ms")
print(f"input that just reaches the mark without the opening: {base / GL:.5f} x g_L (grid program: {saved['tau']['10.0']['base_gL']:.5f})")
print(f"natural-log effect: SciPy {effect:+.5f}, grid program {grid_effect:+.5f}")
print(f"right-hand side evaluations for one run: {peak(base, 0.0, EL, 0.0)[1]}")
