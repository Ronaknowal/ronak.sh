import time, numpy as np, sys
sys.path.insert(0, '.')
from cablesim import build, run, dc_transfer, ac_transfer, comp_at
t0 = time.process_time()
Rm, Ri, Cm = 30000.0, 100.0, 0.9
d, Ldend = 2.0, 1200.0
lam = np.sqrt(Rm * d * 1e-4 / (4 * Ri)) * 1e4
print(f"lambda {lam:.1f} um, tau_m {Rm*Cm*1e-3:.1f} ms, L/lam {Ldend/lam:.3f}")
# check 1: steady state along a sealed cable, current at x=0, tiny soma (diam 0.01) -> cosh law
cell = build([dict(parent=-1, diam=d, L=Ldend, nseg=600)], Rm, Ri, Cm, soma_diam=0.01)
from scipy.sparse.linalg import spsolve
b = np.zeros(cell['n']); b[1] = 1.0
v = spsolve(cell['G'], b)
xs = np.array([x for _, x in cell['xs'][1:]])
pred = np.cosh((Ldend - xs) / lam) / np.cosh((Ldend - xs[0]) / lam)
print("cosh check max rel err", np.max(np.abs(v[1:] / v[1] - pred)))
# main: soma 20um + dendrite
cell = build([dict(parent=-1, diam=d, L=Ldend, nseg=300)], Rm, Ri, Cm)
dt, tmax = 0.01, 150.0
for tau in [0.5, 2.0]:
    t, ref = run(cell, [(0, 'I', 0.05, tau, 1.0)], tmax, dt, [0])
    pk0 = ref[:, 0].max(); ar0 = ref[:, 0].sum() * dt
    print(f"\ntau_e {tau} ms: soma input peak {pk0:.4f} mV area {ar0:.3f}")
    print(" x  | peak ratio | area ratio | DC ratio | AC ratio(f=1/2pi tau) | t_peak soma | halfwidth")
    for x in [100, 200, 400, 600, 800, 1000, 1200]:
        c = comp_at(cell, 0, min(x, Ldend - 1))
        t, o = run(cell, [(c, 'I', 0.05, tau, 1.0)], tmax, dt, [0, c])
        s = o[:, 0]; pk = s.max(); tp = t[s.argmax()] - 1.0
        hw = dt * np.sum(s >= pk / 2)
        dcs, _ = dc_transfer(cell, c, 0); dc0, _ = dc_transfer(cell, 0, 0)
        f = 1000 / (2 * np.pi * tau)
        acs, _ = ac_transfer(cell, c, 0, f); ac0, _ = ac_transfer(cell, 0, 0, f)
        print(f"{x:5d} | {pk/pk0:.4f} | {s.sum()*dt/ar0:.4f} | {dcs/dc0:.4f} | {abs(acs)/abs(ac0):.4f} | {tp:.2f} | {hw:.2f}  local pk {o[:,1].max():.3f}")
print("cpu", time.process_time() - t0)
