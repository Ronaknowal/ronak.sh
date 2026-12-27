"""Pilot 2: myelinated fibre with squid-kinetics nodes. Speed against node spacing, node load,
node channel density and temperature, mouse-sized fibre (axon 2.6 um, sheath ratio 0.62)."""
import time, sys
import numpy as np
sys.stdout.reconfigure(encoding="utf-8")
from axonsim import myelinated, speed_between

t0 = time.process_time()


def run(L, T=18.5, load=1.0, gscale=1.0, D_a=2.6, ratio=0.62, n_nodes=21, seg=10, dt=0.002,
        node_len=1.0, Rcyt=70.0):
    f = myelinated(D_a, L, n_nodes, ratio=ratio, node_len=node_len, seg_per_internode=seg,
                   Rcyt=Rcyt, gna_scale=gscale, node_cap_load=load)
    phi = 3.0 ** ((T - 6.3) / 10.0)
    nodes = f.node_idx
    Tsim = 3.0 + n_nodes * L / 1000.0 / 2.0     # generous (assumes >= 2 m/s)
    out = f.run(T=Tsim, dt=dt, phi=phi, stim_comp=np.array([nodes[0]]), stim_nA=2.0, stim_ms=0.1)
    c = out["cross"][nodes]
    i0, i1 = 5, n_nodes - 5
    if np.isnan(c[i1]):
        k = int(np.sum(~np.isnan(c)))
        return float("nan"), k, f.layers
    v = speed_between(f, out["cross"], nodes[i0], nodes[i1])
    return v, n_nodes, f.layers


Ls = (100, 200, 329, 479, 700, 1000, 1500, 2000, 3000)
for T in (18.5, 30.0):
    for gscale in (1.0, 10.0):
        for load in (1.0, 10.0, 40.0):
            vs = []
            for L in Ls:
                v, k, layers = run(L, T=T, load=load, gscale=gscale)
                vs.append(v)
            r = [vs[2] / vs[i] for i in (3, 4, 5)]
            print(f"T {T:4.1f} gNa x{gscale:4.0f} load x{load:3.0f} | " +
                  " ".join(f"{L}:{v:6.2f}" for L, v in zip(Ls, vs)) +
                  f" | 329/479 {r[0]:.3f} 329/700 {r[1]:.3f} 329/1000 {r[2]:.3f}", flush=True)
print(f"membranes in sheath {layers:.1f}")
print(f"cpu s {time.process_time()-t0:.1f}")
