"""Sizes by hand for an electrode in salt water, and the lab models' reference values.

Everything here is arithmetic on exact constants, on inputs we chose (marked [choice]) or on
numbers printed in two documents (marked [source]).  Nothing was measured by us.
Writes interface.json.
"""
import json

import numpy as np

K_B = 1.380649e-23          # J/K, exact
Q_E = 1.602176634e-19       # C, elementary charge, exact
EPS0 = 8.8541878128e-12     # F/m, vacuum permittivity (CODATA 2018)
N_A = 6.02214076e23         # 1/mol, exact
T_K = 310.15                # K, 37 degrees C

out = {}
out['thermal_mV'] = K_B * T_K / Q_E * 1e3

# The diffuse layer: Debye length and its capacitance, 150 mM of a 1:1 salt [choice], eps_r 74 [choice]
C_SALT = 150.0              # mol/m^3 (150 mM)
EPS_R_BULK = 74.0
lam = np.sqrt(EPS0 * EPS_R_BULK * K_B * T_K / (2 * C_SALT * N_A * Q_E ** 2))
out['debye_nm'] = lam * 1e9
out['diffuse_uF_cm2'] = EPS0 * EPS_R_BULK / lam * 100          # F/m^2 -> uF/cm^2 is x100

# The compact (Helmholtz) layer: eps_r 6 to 10 and gap d_H 0.3 to 0.5 nm [choice]
helm = {f'{er}|{d}': EPS0 * er / (d * 1e-9) * 100 for er in (6, 10) for d in (0.3, 0.5)}
out['helmholtz_uF_cm2'] = helm
out['helmholtz_low'], out['helmholtz_high'] = min(helm.values()), max(helm.values())
series = lambda a, b: 1 / (1 / a + 1 / b)
out['stern_low'] = series(out['helmholtz_low'], out['diffuse_uF_cm2'])
out['stern_high'] = series(out['helmholtz_high'], out['diffuse_uF_cm2'])

# A published platinum disc, 5 mm across, in PBS [source: measured, one thesis]
DISC_D = 5e-3
area_cm2 = np.pi * (DISC_D / 2) ** 2 * 1e4
out['disc_area_cm2'] = area_cm2
out['disc_cdl_uF_cm2'] = 25.0 / area_cm2                           # 25 uF fitted
out['disc_over_helmholtz'] = [out['disc_cdl_uF_cm2'] / out['helmholtz_high'], out['disc_cdl_uF_cm2'] / out['helmholtz_low']]
out['rho_el_ohm_m'] = 60.0 * 4 * (DISC_D / 2)                       # Newman: R = rho / (4 a)
out['rho_el_saline_ohm_m'] = 55.0 * 4 * (DISC_D / 2)                # the same disc in 0.9 % saline, 55 ohm

# Spreading resistance of a small disc and a hemisphere of the same radius in that liquid
A_DISC = 25e-6              # m [choice]
out['r_s_disc_25um'] = out['rho_el_ohm_m'] / (4 * A_DISC)
out['r_s_hemi_25um'] = out['rho_el_ohm_m'] / (2 * np.pi * A_DISC)
# Hemisphere by numerical integration of rho dr / (2 pi r^2) from a to far away (check of the formula)
r = np.logspace(np.log10(A_DISC), np.log10(A_DISC) + 8, 400001)
dr = np.diff(r); mid = 0.5 * (r[1:] + r[:-1])
out['r_s_hemi_integral'] = float(np.sum(out['rho_el_ohm_m'] * dr / (2 * np.pi * mid ** 2)))

# Butler-Volmer, symmetric, one electron: peak current of a sinusoid against the linear one
amps = [5, 10, 25, 50, 100]
out['nonlinearity'] = {str(a): float(np.sinh(x) / x - 1) for a in amps for x in [Q_E * a * 1e-3 / (2 * K_B * T_K)]}

# Shannon's criterion: the 2024 paper's Table 1 (read on the page image) recomputed.
# k_Sh = log10(D) + log10(Q), D in uC/cm^2 per phase (geometric), Q in uC per phase; pulse 100 us.
TABLE1 = [  # k as printed, cathodic current (mA), charge density (uC/cm^2), real charge density, real k
    (0.566, 8.5, 4.33, 3.36, 0.46), (1.25, 18.5, 9.41, 7.3, 1.13), (1.55, 26.4, 13.44, 10.42, 1.44),
    (1.66, 30, 15.26, 11.84, 1.55), (1.75, 33.2, 16.92, 13.11, 1.64), (1.85, 37.3, 18.99, 14.73, 1.74),
    (2, 44.3, 22.57, 17.49, 1.89)]
rows = []
for k, ma, d, d_real, k_real in TABLE1:
    q = ma * 1e-3 * 100e-6 * 1e6        # uC per phase
    rows.append(dict(k_printed=k, current_mA=ma, d=d, q_uC=q, k_recomputed=np.log10(d) + np.log10(q),
                     area_cm2=q / d, k_real_recomputed=np.log10(d_real) + np.log10(q)))
out['shannon_table1'] = rows

# Reference values for the labs (check_labs.mjs compares the page's JavaScript with these)
F0 = 1000.0


def randles(f, r_s, z_c, n, r_ct, r_d, tau_d):
    cpe = z_c * (1j * f / F0) ** (-n)
    s = np.sqrt(1j * 2 * np.pi * f * tau_d)
    t = 1.0 if abs(s) > 30 else np.tanh(s)          # tanh(s) -> 1 for large |s|, without overflow
    branch = r_ct + (r_d * t / s if r_d > 0 else 0)
    return r_s + 1 / (1 / cpe + 1 / branch)


checks = []
for (r_s, z_c, n, r_ct, r_d, tau_d) in [(50e3, 1.1e6, 0.9, 100e6, 0, 1.0), (6e3, 2e5, 0.85, 1e9, 3e8, 10.0), (10e3, 6e4, 0.95, 0.7e6, 0.7e6, 1.0)]:
    for f in (0.01, 1.0, 1000.0, 1e5):
        z = randles(f, r_s, z_c, n, r_ct, r_d, tau_d)
        checks.append(dict(r_s=r_s, z_c=z_c, n=n, r_ct=r_ct, r_d=r_d, tau_d=tau_d, f=f, re=float(z.real), im=float(z.imag)))
out['lab_checks'] = checks

if __name__ == '__main__':
    json.dump(out, open('interface.json', 'w'), indent=1, default=float)
    print(f"thermal voltage {out['thermal_mV']:.2f} mV; Debye length {out['debye_nm']:.3f} nm; diffuse layer {out['diffuse_uF_cm2']:.1f} uF/cm2")
    print(f"Helmholtz {out['helmholtz_low']:.1f} to {out['helmholtz_high']:.1f} uF/cm2; with the diffuse layer in series {out['stern_low']:.1f} to {out['stern_high']:.1f}")
    print(f"5 mm disc: {out['disc_cdl_uF_cm2']:.0f} uF/cm2 ({out['disc_over_helmholtz'][0]:.1f} to {out['disc_over_helmholtz'][1]:.1f} times the Helmholtz range); rho_el {out['rho_el_ohm_m']:.2f} ohm m (PBS), {out['rho_el_saline_ohm_m']:.2f} (saline)")
    print(f"25 um disc {out['r_s_disc_25um']:.0f} ohm; hemisphere {out['r_s_hemi_25um']:.0f} ohm (integral {out['r_s_hemi_integral']:.0f})")
    print('nonlinearity: ' + ', '.join(f"{a} mV {100 * v:.3f} %" for a, v in out['nonlinearity'].items()))
    for row in rows:
        print(f"k {row['k_printed']}: recomputed {row['k_recomputed']:.4f}, area {row['area_cm2']:.4f} cm2, real k recomputed {row['k_real_recomputed']:.3f}")
