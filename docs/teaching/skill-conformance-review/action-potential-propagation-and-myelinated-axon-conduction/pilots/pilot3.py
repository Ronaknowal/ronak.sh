"""Pilot 3: does halving the node spacing ever cost more than a factor sqrt(2) in speed?
Grid over node channel density, node load and temperature, mouse-sized fibre.
Usage: python pilot3.py T  (one temperature per call; saves pilot3_T<T>.json)"""
import time, sys, json
import numpy as np
sys.stdout.reconfigure(encoding="utf-8")
from axonsim import myelinated, speed_between

T = float(sys.argv[1])
t0 = time.process_time()


def run(L, T, load, dens, D_a=2.6, ratio=0.62, Lfib_um=12000.0, seg=10, dt=None):
    n_nodes = max(31, int(np.ceil(Lfib_um / L)) + 1)
    f = myelinated(D_a, L, n_nodes, ratio=ratio, seg_per_internode=seg, Rcyt=70.0, cm=0.9,
                   gna_scale=dens, node_cap_load=load, period_um=0.0156, gL_my=1.0)
    phi = 3.0 ** ((T - 6.3) / 10.0)
    if dt is None:
        dt = min(0.002, 0.02 / phi)
    nodes = f.node_idx
    Tsim = 1.5 + (n_nodes * L) / 1000.0 / 0.5       # assumes at least 0.5 m/s
    Tsim = min(Tsim, 40.0)
    out = f.run(T=Tsim, dt=dt, phi=phi, stim_comp=nodes[:3], stim_nA=3.0, stim_ms=0.1 / max(1.0, phi ** 0.5), stop_comp=nodes[(3 * n_nodes) // 4])
    c = out["cross"][nodes]
    i0, i1 = n_nodes // 4, (3 * n_nodes) // 4
    if np.isnan(c[i1]) or np.isnan(c[i0]):
        return None
    return speed_between(f, out["cross"], nodes[i0], nodes[i1])


Ls = [25, 50, 100, 141, 200, 283, 400, 566, 800, 1131, 1600, 2263, 3200]
res = {}
for dens in (3.0, 10.0, 25.0, 100.0):
    for load in (1.0, 3.0, 10.0, 30.0):
        vs = [run(L, T, load, dens) for L in Ls]
        res[f"{dens}|{load}"] = vs
        txt = " ".join(f"{L}:{'-' if v is None else f'{v:.2f}'}" for L, v in zip(Ls, vs))
        sl = []
        for i in range(len(Ls) - 1):
            a, b = vs[i], vs[i + 1]
            if a and b:
                sl.append(np.log(b / a) / np.log(Ls[i + 1] / Ls[i]))
        mx = max(sl) if sl else float('nan')
        print(f"T {T} dens x{dens:g} load x{load:g} | {txt} | max local slope {mx:.3f}  cpu {time.process_time()-t0:.0f}", flush=True)
        json.dump(dict(T=T, Ls=Ls, res=res), open(f"pilot3_T{T:g}.json", "w"))
print(f"cpu s {time.process_time()-t0:.1f}")
