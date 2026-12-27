"""L7: half step. E-par's four settings with dV_IE 0.6 and mu_ext_E 19 at dt 0.05 ms (seed 2401),
with and without +1 mV to I; and unconnected cells against R_inf at dt 0.1 and 0.05 ms.
Writes finals-half.json."""
import json
import numpy as np
import netlib as nl, lifcurve as lc

out = dict(net=[], cells=[])
for dV_EE in (0.15, 0.25, 0.35, 0.45):
    p = nl.default_params(); p.update(dV_EE=dV_EE, dV_IE=0.6, mu_ext_E=19.0, T=2300.0, dt=0.05)
    a = nl.mean_rates(nl.simulate(p, 2401), p); b = nl.mean_rates(nl.simulate(dict(p, mu_ext_I=p['mu_ext_I'] + 1.0), 2401), p)
    out['net'].append(dict(dV_EE=dV_EE, base=[float(x) for x in a], drive=[float(x) for x in b]))
    print(out['net'][-1], flush=True)
for dt in (0.1, 0.05):
    for mu in (12.0, 16.0, 20.0, 24.0):
        p = nl.default_params(); p.update(dV_EE=0, dV_IE=0, dV_EI=0, dV_II=0, mu_ext_E=mu, mu_ext_I=mu, T=2300.0, dt=dt)
        rE, rI = nl.mean_rates(nl.simulate(p, 2401), p)
        out['cells'].append(dict(dt=dt, mu=mu, sim_E=float(rE), formula_E=lc.R_inf(mu, 4.0, 20.0), sim_I=float(rI), formula_I=lc.R_inf(mu, 4.0, 10.0)))
        print(out['cells'][-1], flush=True)
json.dump(out, open('finals-half.json', 'w'), indent=1)
