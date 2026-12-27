"""The hand arithmetic of the cable lesson: the ladder's numbers per micrometre, the length and
time constants, the steady profiles, the 3/2 sums and NEURON's d_lambda count.  Writes byhand.json."""
import json
import numpy as np
from cells import R_CYT, C_M, G_L, lambda_m, lambda_f

out = {}
D, gL = 2.0, G_L['S27']                       # um, mS/cm^2
R_a = 4 * R_CYT / (np.pi * (D * 1e-4) ** 2)   # ohm per cm
out['R_a_MOhm_per_um'] = R_a * 1e-4 / 1e6
out['leak_pS_per_um'] = gL * 1e-3 * np.pi * D * 1e-4 * 1e-4 * 1e12
out['cap_fF_per_um'] = C_M * 1e-6 * np.pi * D * 1e-4 * 1e-4 * 1e15
out['R_m_kOhm_cm2'] = 1 / gL                   # 1/g_L, the unit sources print
out['tau_m_ms'] = {k: C_M / g for k, g in G_L.items()}
out['lambda_m_um'] = {f"{d} um, {k}": lambda_m(d, G_L[k]) for d, k in ((2.0, 'S27'), (0.7, 'S27'), (1.0, 'S27'), (2.0, 'S10'))}
lam = lambda_m(D, gL)
L = 1200.0
out['L_over_lambda'] = L / lam
out['far_end_infinite'] = float(np.exp(-L / lam))
out['far_end_sealed'] = float(1 / np.cosh(L / lam))
out['halving_distance_um'] = lam * np.log(2)
out['spread_coefficient_um2_per_ms'] = lam ** 2 / out['tau_m_ms']['S27']
# the 3/2 sums at the tree's branch point
out['three_halves'] = {'trunk': 2.0 ** 1.5, 'two tips': 2 * 0.7 ** 1.5, 'd_eq_um': (2 * 0.7 ** 1.5) ** (2 / 3)}
# NEURON's d_lambda count for the 1200 um dendrite
lf = lambda_f(D)
out['lambda_f_100Hz_um'] = lf
out['d_lambda_nseg'] = int((L / (0.1 * lf) + 0.9) / 2) * 2 + 1
json.dump(out, open('byhand.json', 'w'), indent=1)
print(f"axial resistance per um      {out['R_a_MOhm_per_um']:.4f} MOhm")
print(f"leak conductance per um      {out['leak_pS_per_um']:.3f} pS")
print(f"capacitance per um           {out['cap_fF_per_um']:.3f} fF")
print(f"R_m = 1/g_L                  {out['R_m_kOhm_cm2']:.1f} kOhm cm^2")
for k, v in out['tau_m_ms'].items():
    print(f"tau_m {k:4s}                   {v:.2f} ms")
for k, v in out['lambda_m_um'].items():
    print(f"lambda_m, {k:13s}     {v:.1f} um")
print(f"1200 um / lambda_m           {out['L_over_lambda']:.3f}")
print(f"far end, infinite cable      {out['far_end_infinite']:.3f}")
print(f"far end, sealed cable        {out['far_end_sealed']:.3f}")
print(f"halving distance (infinite)  {out['halving_distance_um']:.1f} um")
print(f"lambda_m^2 / tau_m           {out['spread_coefficient_um2_per_ms']:.0f} um^2/ms")
print(f"3/2 sums: trunk {out['three_halves']['trunk']:.3f}, two tips {out['three_halves']['two tips']:.3f}; "
      f"equivalent diameter {out['three_halves']['d_eq_um']:.3f} um")
print(f"lambda_f at 100 Hz           {lf:.1f} um; d_lambda gives {out['d_lambda_nseg']} compartments")
