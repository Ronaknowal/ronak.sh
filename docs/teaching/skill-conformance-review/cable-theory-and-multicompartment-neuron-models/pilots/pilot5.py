"""Far-end peak ratio against the steady-state rule, three geometries, two input speeds."""
import time, numpy as np, sys
sys.path.insert(0, '.')
from cablesim import build, run, comp_at, dc_transfer, ac_transfer
t0 = time.process_time()
Ri, Cm = 100.0, 0.9
geoms = {
  'stick tau27': (30000.0, [dict(parent=-1, diam=2.0, L=1200.0, nseg=120)], (0, 1199)),
  'stick tau10': (11111.1, [dict(parent=-1, diam=2.0, L=1200.0, nseg=120)], (0, 1199)),
  'tree tau27': (30000.0, [dict(parent=-1, diam=2.0, L=600.0, nseg=60), dict(parent=0, diam=0.7, L=400.0, nseg=80),
                 dict(parent=0, diam=0.7, L=400.0, nseg=80), dict(parent=-1, diam=1.0, L=200.0, nseg=20)], (1, 399)),
}
for name, (Rm, secs, (sec, x)) in geoms.items():
    cell = build(secs, Rm, Ri, Cm); c = comp_at(cell, sec, x)
    dcr = dc_transfer(cell, c, 0)[0] / dc_transfer(cell, 0, 0)[0]
    for tau in [0.3, 0.6, 2.4]:
        _, o0 = run(cell, [(0, 'I', 0.01, tau, 1.0)], 80.0, 0.025, [0])
        _, o1 = run(cell, [(c, 'I', 0.01, tau, 1.0)], 80.0, 0.025, [0])
        pr = o1[:, 0].max() / o0[:, 0].max()
        f = 1000 / (2 * np.pi * tau)
        acr = abs(ac_transfer(cell, c, 0, f)[0]) / abs(ac_transfer(cell, 0, 0, f)[0])
        print(f"{name:12s} tau_e {tau}: peak ratio {pr:.4f}  steady {dcr:.4f}  steady/peak {dcr/pr:.3f}  AC {acr:.4f}")
print("cpu", time.process_time() - t0)
