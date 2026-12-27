"""E-bal (demonstration, no success line): k x f inputs per cell, each jump / sqrt f, outside drive x
sqrt f, fast synapses (1 ms); one seed per size. The slow-synapse rows were cut to stay under the
budget; the page quotes the development runs for them. Writes finals-bal.json."""
import json
import numpy as np
import netlib as nl

def run(f, tsyn_E, tsyn_I, seed=2401):
    s = np.sqrt(f); p = nl.default_params()
    p.update(NE=4000, NI=1000, k_E=50 * f, k_I=int(12.5 * f), dV_EE=0.4 / s, dV_IE=1.0 / s, dV_EI=4.0 / s, dV_II=6.4 / s,
             mu_ext_E=8.0 * s, mu_ext_I=5.5 * s, sig_ext_E=2.0, sig_ext_I=2.0, T=1300.0, burn=300.0,
             tau_syn_E=tsyn_E, tau_syn_I=tsyn_I)
    o = nl.simulate(p, seed, record_cells=40, record_currents=True)
    rE, rI = nl.mean_rates(o, p)
    tE, tI = p['tau_m_E'] / 1000, p['tau_m_I'] / 1000
    W = np.array([[tE * p['dV_EE'] * p['k_E'], -tE * p['dV_EI'] * p['k_I']], [tI * p['dV_IE'] * p['k_E'], -tI * p['dV_II'] * p['k_I']]])
    wo = -np.linalg.solve(W, [p['mu_ext_E'], p['mu_ext_I']])
    cE, cI = float(o['curE'][30:].mean()), float(o['curI'][30:].mean())
    sp = {}
    for t, c in o['spikes']:
        if t > 300 and c < p['NE']: sp.setdefault(c, []).append(t)
    cvs = [float(np.std(np.diff(v)) / np.mean(np.diff(v))) for v in sp.values() if len(v) > 5]
    x = nl.pop_rate(o, p, 'E', 10.0)[30:]
    return dict(f=f, k_E=p['k_E'], tau_syn_I=tsyn_I, rates=[float(rE), float(rI)], weights_only=[float(v) for v in wo],
                ext_E=p['mu_ext_E'], exc_onto_E=cE, inh_onto_E=cI, net=p['mu_ext_E'] + cE - cI,
                cv_median=float(np.median(cvs)) if cvs else None, n_cv_cells=len(cvs),
                E_rate_10ms_sd=float(x.std()), E_rate_10ms_mean=float(x.mean()))

out = []
for f in (4, 16, 64):
    out.append(run(f, 1.0, 1.0)); print(out[-1], flush=True)
json.dump(out, open('finals-bal.json', 'w'), indent=1)
