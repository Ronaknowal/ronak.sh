"""The hand arithmetic of the membrane lesson: Nernst, ion counts, the GHK voltage
equation, the permeability shortcut, chord conductances and the resting leak.
Pure arithmetic, no simulation.  Writes byhand.json and prints every number the page
takes from it.

Constants: NIST CODATA 2022 (exact in the SI).  Concentrations: K and Na from Gerstner
et al., Neuronal Dynamics, ch. 2.1; chloride 120 out / 7 in mM is a choice of ours.
Squid concentrations: our reading of the worked sum in Ermentrout's course notes.
"""
import json, os
import numpy as np

E_CHARGE = 1.602176634e-19      # C
K_B = 1.380649e-23              # J/K
N_A = 6.02214076e23             # 1/mol
FARADAY = E_CHARGE * N_A        # C/mol (96 485.332 12...)


def kt_e(celsius):
    """k_B T_K / e in millivolts."""
    return K_B * (celsius + 273.15) / E_CHARGE * 1e3


def nernst(out, inside, z, celsius):
    return kt_e(celsius) / z * np.log(out / inside)


def ghk_voltage(perm, conc, celsius):
    """perm: relative permeabilities of K, Na, Cl; conc: ion -> (outside, inside, z), mM."""
    num = perm['K'] * conc['K'][0] + perm['Na'] * conc['Na'][0] + perm['Cl'] * conc['Cl'][1]
    den = perm['K'] * conc['K'][1] + perm['Na'] * conc['Na'][1] + perm['Cl'] * conc['Cl'][0]
    return kt_e(celsius) * np.log(num / den)


def ghk_current(v, perm, out, inside, z, celsius):
    """GHK current of one ion, outward positive, arbitrary scale."""
    u = z * v / kt_e(celsius)
    return perm * z * u * (inside - out * np.exp(-u)) / (1 - np.exp(-u))


MAMMAL = {'K': (5.0, 140.0, 1), 'Na': (145.0, 10.0, 1), 'Cl': (120.0, 7.0, -1)}
SQUID = {'K': (10.0, 400.0, 1), 'Na': (460.0, 50.0, 1), 'Cl': (540.0, 40.0, -1)}

out = {}
out['kt_e'] = {str(c): kt_e(c) for c in (6.3, 20.0, 37.0)}
out['per_decade'] = {str(c): kt_e(c) * np.log(10) for c in (6.3, 20.0, 37.0)}
out['faraday'] = FARADAY
out['nernst_mammal'] = {str(c): {k: nernst(o, i, z, c) for k, (o, i, z) in MAMMAL.items()} for c in (20.0, 37.0)}

# a bare sphere 20 um across at 0.9 uF/cm2 (the sphere of the module's opening lesson)
d_cm = 20e-4
area_cm2 = np.pi * d_cm ** 2
cap = 0.9e-6 * area_cm2                      # F
vol_l = np.pi / 6 * (20e-6) ** 3 * 1e3       # litres
k_ions = 140e-3 * vol_l * N_A
charge = {}
for mv in (65.0, 89.1):
    q = cap * mv * 1e-3
    charge[str(mv)] = dict(pC=q * 1e12, ions=q / E_CHARGE, share_of_K=q / E_CHARGE / k_ions,
                           change_uM=q / FARADAY / vol_l * 1e6)
out['sphere'] = dict(capacitance_pF=cap * 1e12, volume_pL=vol_l * 1e12, K_ions_inside=k_ions, charge=charge)

ratios = {'1:0.03:0.1': dict(K=1, Na=0.03, Cl=0.1), '1:0.04:0.45': dict(K=1, Na=0.04, Cl=0.45),
          '1:15:0.1': dict(K=1, Na=15, Cl=0.1), '1:20:0.45': dict(K=1, Na=20, Cl=0.45)}
squid = {}
for c in (6.3, 20.0):
    es = {k: nernst(o, i, z, c) for k, (o, i, z) in SQUID.items()}
    squid[str(c)] = {'E': es, 'ghk': {}, 'shortcut': {}}
    for name, p in ratios.items():
        squid[str(c)]['ghk'][name] = ghk_voltage(p, SQUID, c)
        squid[str(c)]['shortcut'][name] = sum(p[k] * es[k] for k in p) / sum(p.values())
out['squid'] = squid
mam = {}
es37 = {k: nernst(o, i, z, 37.0) for k, (o, i, z) in MAMMAL.items()}
for name, p in {'1:0.05:0': dict(K=1, Na=0.05, Cl=0.0), '1:0.04:0.45': dict(K=1, Na=0.04, Cl=0.45)}.items():
    mam[name] = dict(ghk=ghk_voltage(p, MAMMAL, 37.0), shortcut=sum(p[k] * es37[k] for k in p) / sum(p.values()))
out['mammal_37'] = mam

# chord conductance of a GHK current, relative to its value at -65 mV (37 C, mammalian set)
vs = [-100.0, -80.0, -65.0, -40.0, -20.0, 20.0]
chord = {}
for k, (o, i, z) in MAMMAL.items():
    e = es37[k]
    g = [ghk_current(v, 1.0, o, i, z, 37.0) / (v - e) for v in vs]
    chord[k] = {str(v): gi / g[2] for v, gi in zip(vs, g)}
out['chord_relative'] = chord

# the resting leak of the sphere: only K and Na open, rest at -65 mV, tau_m 10 ms, pump current left out
v_rest, tau = -65.0, 10e-3
g_tot = cap / tau                                         # S
ratio = (es37['K'] - v_rest) / (v_rest - es37['Na'])      # g_Na / g_K that puts rest at -65 mV
g_k = g_tot / (1 + ratio); g_na = g_tot - g_k
i_k = g_k * (v_rest - es37['K']) * 1e-3                    # A, outward
i_na = g_na * (v_rest - es37['Na']) * 1e-3                 # A, inward (negative)
out['leak'] = dict(g_tot_nS=g_tot * 1e9, R_in_MOhm=1 / g_tot / 1e6, gNa_over_gK=ratio, gK_nS=g_k * 1e9,
                   gNa_nS=g_na * 1e9, I_K_pA=i_k * 1e12, I_Na_pA=i_na * 1e12,
                   ms_to_move_membrane_charge=charge['65.0']['pC'] * 1e-12 / i_k * 1e3)

# chloride's reversal potential at two inside concentrations reported over development, 120 mM outside (our choice)
out['cl_development'] = {str(c): nernst(120.0, float(c), -1, 37.0) for c in (37, 12)}

here = os.path.dirname(os.path.abspath(__file__))
with open(os.path.join(here, 'byhand.json'), 'w', encoding='utf-8') as f:
    json.dump(out, f, indent=1)

print(f"k_B T_K / e: {out['kt_e']['37.0']:.3f} mV at 37 C, {out['kt_e']['20.0']:.3f} mV at 20 C")
print(f"per factor of ten: {out['per_decade']['37.0']:.2f} mV at 37 C, {out['per_decade']['20.0']:.2f} at 20 C, {out['per_decade']['6.3']:.2f} at 6.3 C")
for c in ('20.0', '37.0'):
    print(f"Nernst at {c} C: " + ", ".join(f"E_{k} {v:+.1f} mV" for k, v in out['nernst_mammal'][c].items()) + "  (chloride on our chosen concentrations)")
s = out['sphere']
print(f"sphere: {s['capacitance_pF']:.2f} pF, {s['volume_pL']:.2f} pL, {s['K_ions_inside']:.3g} potassium ions inside")
for mv, ch in s['charge'].items():
    print(f"  charged to {mv} mV: {ch['pC']:.3f} pC = {ch['ions']:.3g} ions, {ch['share_of_K']:.3g} of the potassium, {ch['change_uM']:.2f} uM")
for c in ('20.0', '6.3'):
    q = out['squid'][c]
    print(f"squid at {c} C: E_K {q['E']['K']:+.1f}, E_Na {q['E']['Na']:+.1f}, E_Cl {q['E']['Cl']:+.1f} mV")
    for name in ratios:
        print(f"  {name:12s} GHK {q['ghk'][name]:+.1f} mV   permeability shortcut {q['shortcut'][name]:+.1f} mV")
for name, r in out['mammal_37'].items():
    print(f"mammalian at 37 C, {name}: GHK {r['ghk']:+.1f} mV, permeability shortcut {r['shortcut']:+.1f} mV")
for k, row in out['chord_relative'].items():
    print(f"chord conductance of {k}, relative to -65 mV: " + "  ".join(f"{v}: {g:.2f}" for v, g in row.items()))
L = out['leak']
print(f"resting sphere at tau_m 10 ms: g_tot {L['g_tot_nS']:.3f} nS, R_in {L['R_in_MOhm']:.0f} MOhm; g_Na/g_K {L['gNa_over_gK']:.4f}; "
      f"I_K {L['I_K_pA']:+.1f} pA, I_Na {L['I_Na_pA']:+.1f} pA; the potassium current carries the membrane's whole charge in {L['ms_to_move_membrane_charge']:.1f} ms")
print(f"chloride at 37 C with 120 mM outside: {out['cl_development']['37']:+.1f} mV at 37 mM inside, {out['cl_development']['12']:+.1f} mV at 12 mM")
