"""Branched cell: thin tips, conductance synapses (driving force), Rall's equivalent cylinder."""
import time, numpy as np, sys
sys.path.insert(0, '.')
from cablesim import build, run, comp_at, dc_transfer
t0 = time.process_time()
Rm, Ri, Cm = 30000.0, 100.0, 0.9
dt, tmax, on = 0.025, 150.0, 2.0
tree = [dict(parent=-1, diam=2.0, L=600.0, nseg=60),   # 0 trunk
        dict(parent=0, diam=0.7, L=400.0, nseg=80),    # 1 tip a
        dict(parent=0, diam=0.7, L=400.0, nseg=80),    # 2 tip b
        dict(parent=-1, diam=1.0, L=200.0, nseg=20)]   # 3 basal
cell = build(tree, Rm, Ri, Cm)
print("n comps", cell['n'])
def lam(d): return np.sqrt(Rm * d * 1e-4 / (4 * Ri)) * 1e4
print("lambda trunk/tip/basal um", lam(2), lam(.7), lam(1))
Rin = dc_transfer(cell, 0, 0)[0]; print("soma Rin MOhm", Rin)
# current inputs: soma peak and area ratios for tip end vs soma
tau = 0.5
for name, c in [('soma', 0), ('trunk 300', comp_at(cell, 0, 300)), ('trunk end', comp_at(cell, 0, 599)), ('tip mid', comp_at(cell, 1, 200)), ('tip end', comp_at(cell, 1, 399))]:
    t, o = run(cell, [(c, 'I', 0.005, tau, on)], tmax, dt, [0, c])
    q = 0.005 * tau * np.e
    print(f"{name:10s} soma pk/pC {o[:,0].max()/q:8.3f}  area/pC {o[:,0].sum()*dt/q:8.3f} (DC transfer {dc_transfer(cell,c,0)[0]:.2f})  local pk/pC {o[:,1].max()/q:8.2f}")
# conductance synapse at tip end and at soma: charge delivered falls with size (driving force)
print("\nconductance synapse, Ee = +65 mV above rest, tau .5 ms")
for name, c in [('soma', 0), ('tip end', comp_at(cell, 1, 399))]:
    for gpk in [0.0002, 0.001, 0.005, 0.02]:
        t, o = run(cell, [(c, 'g', gpk, tau, on)], tmax, dt, [0, c], Ee=65.0)
        q_lin = gpk * 65.0 * tau * np.e  # pC if driving force stayed at rest's
        print(f"  {name:8s} g {gpk*1000:5.1f} nS: soma area/q_lin {o[:,0].sum()*dt/q_lin:7.3f} soma pk {o[:,0].max():6.3f} mV local pk {o[:,1].max():6.2f} mV")
# Rall equivalent cylinder for the two tips: d_eq = (2 d^1.5)^(2/3)
deq = (2 * 0.7 ** 1.5) ** (2 / 3)
print("\n3/2 sum tips", 2 * 0.7 ** 1.5, "trunk", 2.0 ** 1.5, "d_eq", deq)
eq = [dict(parent=-1, diam=2.0, L=600.0, nseg=60), dict(parent=0, diam=deq, L=400.0, nseg=80), dict(parent=-1, diam=1.0, L=200.0, nseg=20)]
ce = build(eq, Rm, Ri, Cm)
for name, c, ce_c in [('soma', 0, 0), ('tip end', comp_at(cell, 1, 399), comp_at(ce, 1, 399))]:
    t, o = run(cell, [(c, 'I', 0.005, tau, on)], tmax, dt, [0]); t, oe = run(ce, [(ce_c, 'I', 0.005, tau, on)], tmax, dt, [0])
    print(f"  {name}: tree soma pk {o[:,0].max():.4f} equiv-cyl (all input on one) {oe[:,0].max():.4f}")
print("cpu", time.process_time() - t0)
