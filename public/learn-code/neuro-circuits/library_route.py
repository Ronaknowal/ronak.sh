"""The same two sums with an ordinary library: SciPy's adaptive integrator and root finder
in place of the fixed logarithmic grid and the bisection of circuits.py."""
import sys

import numpy as np
from scipy.integrate import quad
from scipy.optimize import brentq

from circuits import F0, K_B, T_BODY, amplifier_input, band, electrode, element_for, share, thermal_rms

R_S, Z_1K, N, F1, F2 = 50e3, 1.2e6, 0.90, 300.0, 5000.0
calls = 0

# the Z_c that makes the electrode read 1.2 MOhm at 1 kHz: a root in log10(Z_c)
log_z_c = brentq(lambda x: abs(electrode(F0, R_S, 10 ** x, N)) - Z_1K, 0, 13, xtol=1e-12)
z_c = 10 ** log_z_c


def real_part(f):
    global calls
    calls += 1
    return float(electrode(f, R_S, z_c, N).real)


def real_part_at_input(f):
    z_e = electrode(f, R_S, z_c, N)
    return float(share(z_e, amplifier_input(f)) ** 2 * z_e.real)


integral, error = quad(real_part, F1, F2, epsrel=1e-10)
library = np.sqrt(4 * K_B * T_BODY * integral) * 1e6
library_input = np.sqrt(4 * K_B * T_BODY * quad(real_part_at_input, F1, F2, epsrel=1e-10)[0]) * 1e6

f = band(F1, F2)
ours_z_c = element_for(Z_1K, R_S, N)
z_e = electrode(f, R_S, ours_z_c, N)
ours = thermal_rms(z_e.real, f) * 1e6
ours_input = thermal_rms(share(z_e, amplifier_input(f)) ** 2 * z_e.real, f) * 1e6

if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    print(f"Z_c: brentq {z_c:.6e} ohm, bisection {ours_z_c:.6e} ohm")
    print(f"thermal noise before the divider, 300-5000 Hz: quad {library:.6f} uV rms, grid of 3001 points {ours:.6f} uV rms")
    print(f"thermal noise at the input:                    quad {library_input:.6f} uV rms, grid of 3001 points {ours_input:.6f} uV rms")
    print(f"quad's own error estimate for the first integral: {error / integral:.1e} of its value")
    print(f"quad called the electrode function {calls} times; the grid called it once, for 3001 frequencies")
