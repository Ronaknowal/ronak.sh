"""What arrives at the soma from an input at each place (experiment E1).

Every input is an alpha-shaped current carrying 1 pC.  The passive cell is linear and its matrices
are symmetric, so the soma's response to an input at compartment j equals compartment j's response
to the same input at the soma: one run per cell and input speed gives every place at once.  Two
places per cell are also run directly to check this.  Writes forward.json."""
import json, sys, time
import numpy as np
from cablesim import run_current, run_conductance, transfer, comp_at, trapezoid
from cells import cell, sections, SECTION_NAMES, G_L, lambda_m

t0 = time.process_time()
TAUS = [0.3, 0.6, 1.2, 2.4]
DT, TMAX, ONSET = 0.025, 400.0, 1.0
out = {'dt_ms': DT, 'window_ms': TMAX, 'taus_ms': TAUS, 'cells': {}}


def sites(name, c):
    res = []
    secs = sections(name)
    for k, s in enumerate(secs):
        base = 0.0 if s['parent'] < 0 else secs[s['parent']]['L']
        for x in np.arange(50.0, s['L'] + 1e-9, 50.0):
            j = comp_at(c, k, min(x, s['L'] - 1e-6))
            res.append(dict(section=SECTION_NAMES[name][k], x_um=float(x), path_um=float(base + x),
                            centre_um=float(c['where'][j][1]), comp=int(j)))
    return res


for name in ['S27', 'S10', 'T27']:
    c = cell(name)
    S = sites(name, c)
    R_in = transfer(c, 0, 0)
    lam_trunk = lambda_m(2.0, G_L[name])
    rec = {'lambda_trunk_um': lam_trunk, 'tau_m_ms': 0.9 / G_L[name], 'R_in_MOhm': R_in,
           'n_comp': c['n'], 'sites': [], 'by_tau': {}}
    for s in S:
        s['steady'] = transfer(c, s['comp'], 0) / R_in
        s['one_number'] = float(np.exp(-s['path_um'] / lam_trunk))
        rec['sites'].append(s)
    for tau in TAUS:
        t, V = run_current(c, 0, 1.0 / (tau * np.e), tau, ONSET, TMAX, DT)
        soma = V[:, 0]
        pk0 = soma.max()
        f = 1000.0 / (2 * np.pi * tau)
        Z00 = abs(transfer(c, 0, 0, f))
        row = {'soma_peak_mV_per_pC': pk0, 'soma_area_mVms_per_pC': trapezoid(soma, DT), 'sites': []}
        n200 = int(round(200.0 / DT)) + 1
        for s in S:
            v = V[:, s['comp']]
            pk = v.max(); ip = int(v.argmax())
            row['sites'].append(dict(
                peak_ratio=pk / pk0, area_ratio_400=trapezoid(v, DT) / R_in,
                area_ratio_200=trapezoid(v[:n200], DT) / R_in,
                t_peak_ms=t[ip] - ONSET, half_width_ms=DT * int(np.sum(v >= pk / 2)),
                speed_ratio=abs(transfer(c, s['comp'], 0, f)) / Z00))
        # soma's own time to peak and width for reference
        row['soma_t_peak_ms'] = t[int(soma.argmax())] - ONSET
        row['soma_half_width_ms'] = DT * int(np.sum(soma >= pk0 / 2))
        rec['by_tau'][str(tau)] = row
        print(f"{name} tau_e {tau}: cpu so far {time.process_time() - t0:.1f} s", flush=True)
    # direct check of the reciprocity used above, at two places, tau 0.6 ms, 100 ms
    chk = []
    for s in (S[len(S) // 3], S[-1]):
        t, V = run_current(c, s['comp'], 1.0 / (0.6 * np.e), 0.6, ONSET, 100.0, DT, record=[0])
        t2, V2 = run_current(c, 0, 1.0 / (0.6 * np.e), 0.6, ONSET, 100.0, DT, record=[s['comp']])
        chk.append(float(np.max(np.abs(V[:, 0] - V2[:, 0])) / V[:, 0].max()))
    rec['reciprocity_max_rel_diff'] = max(chk)
    out['cells'][name] = rec

# local voltage and driving force at the tree's tip end (and at the soma for comparison)
c = cell('T27')
tip_end = comp_at(c, 1, 400.0 - 1e-6)
loc = {}
for nm, j in (('soma', 0), ('tip end', tip_end)):
    t, V = run_current(c, j, 1.0 / (0.5 * np.e), 0.5, ONSET, 150.0, DT, record=[0, j])
    loc[nm] = {'soma_peak_per_pC': V[:, 0].max(), 'local_peak_per_pC': V[:, 1].max()}
    loc[nm]['conductance'] = {}
    for g_nS in (0.2, 1.0, 5.0, 20.0):
        t, V, q = run_conductance(c, j, g_nS * 1e-3, 0.5, ONSET, 65.0, 150.0, DT, [0, j])
        q_rest = g_nS * 1e-3 * 65.0 * 0.5 * np.e    # pC if the driving force stayed at rest's 65 mV
        loc[nm]['conductance'][str(g_nS)] = {'delivered_pC': q, 'share_of_rest_drive': q / q_rest,
                                             'local_peak_mV': V[:, 1].max(), 'soma_peak_mV': V[:, 0].max()}
out['local'] = loc
out['cpu_s'] = time.process_time() - t0
json.dump(out, open('forward.json', 'w'), indent=1)
print(f"done, cpu {out['cpu_s']:.1f} s")
