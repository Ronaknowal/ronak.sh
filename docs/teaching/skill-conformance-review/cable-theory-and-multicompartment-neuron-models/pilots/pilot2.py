"""Convergence pilot: somatic and local peak vs number of compartments and time step."""
import time, numpy as np, sys
sys.path.insert(0, '.')
from cablesim import build, run, comp_at
t0 = time.process_time()
Rm, Ri, Cm, d, L = 30000.0, 100.0, 0.9, 2.0, 1200.0
lam_f = 1e5 * np.sqrt(d / (4 * np.pi * 100 * Ri * Cm))
nseg_dl = int((L / (0.1 * lam_f) + 0.9) / 2) * 2 + 1
print(f"lambda_100Hz {lam_f:.1f} um; d_lambda nseg {nseg_dl}")
def meas(nseg, dt, x=1000.0, tau=0.5, theta=0.5, kind='I'):
    cell = build([dict(parent=-1, diam=d, L=L, nseg=nseg)], Rm, Ri, Cm)
    # synapse at the compartment containing x; record also the exact location's compartment
    c = comp_at(cell, 0, x)
    inp = [(c, 'I', 0.05, tau, 1.0)] if kind == 'I' else [(c, 'g', 0.002, tau, 1.0)]
    t, o = run(cell, inp, 60.0, dt, [0, c], theta=theta, Ee=65.0)
    xc = cell['xs'][c][1]
    return o[:, 0].max(), o[:, 1].max(), t[o[:, 0].argmax()], xc
for tau in [0.5, 2.0]:
    print(f"\n tau_e {tau}: nseg | x_centre | soma peak | local peak | t_peak  (dt .01, CN)")
    for nseg in [1, 3, 5, 9, 15, 29, 45, 89, 181, 361]:
        sp, lp, tp, xc = meas(nseg, 0.01, tau=tau)
        print(f"{nseg:5d} {xc:8.1f} {sp:.5f} {lp:.5f} {tp:.3f}")
print("\n dt sweep nseg 181 tau .5: theta .5 and 1")
for dt in [0.2, 0.1, 0.05, 0.025, 0.0125]:
    a = meas(181, dt, theta=0.5); b = meas(181, dt, theta=1.0)
    print(f"dt {dt}: CN soma {a[0]:.5f} local {a[1]:.5f} | BE soma {b[0]:.5f} local {b[1]:.5f}")
print("cpu", time.process_time() - t0)
