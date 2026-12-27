"""Pilot 4 (one setting: 20 C, node channels x25, node load x3, mouse-sized fibre):
(a) how many nodes are above -20 mV at once, and time per hop against spacing;
(b) the channel margin (largest divisor of node channels that still conducts) against spacing;
(c) thinning the sheath of ONE internode: the share of normal thickness at which conduction fails."""
import time, sys, json
import numpy as np
sys.stdout.reconfigure(encoding="utf-8")
from axonsim import myelinated, speed_between, Fibre, V_REST, sheath_layers

t0 = time.process_time()
T, LOAD, DENS = 20.0, 3.0, 25.0
phi = 3.0 ** ((T - 6.3) / 10.0)
dt = 0.002


def build(L, dens=DENS, n_nodes=None, thin_share=None, thin_at=None):
    if n_nodes is None:
        n_nodes = max(31, int(np.ceil(12000.0 / L)) + 1)
    f = myelinated(2.6, L, n_nodes, ratio=0.62, seg_per_internode=10, Rcyt=70.0, cm=0.9,
                   gna_scale=dens, node_cap_load=LOAD, period_um=0.0156, gL_my=1.0)
    if thin_share is not None:
        # internode after node thin_at: sheath membranes x share (capacitance and leak / share)
        a, b = f.node_idx[thin_at] + 1, f.node_idx[thin_at + 1]
        f.C[a:b] /= thin_share
        f.gpas[a:b] /= thin_share
    return f


def go(f, record_every=0):
    n = len(f.node_idx)
    return f.run(T=40.0, dt=dt, phi=phi, stim_comp=f.node_idx[:3], stim_nA=3.0, stim_ms=0.05,
                 record_every=record_every, stop_comp=f.node_idx[n - 3])


out = {}
print("(a) spacing, speed, time per hop, nodes above -20 mV at once (median over frames)")
for L in (50, 100, 200, 329, 658, 1316):
    f = build(L)
    r = go(f, record_every=10)
    nodes = f.node_idx; n = len(nodes)
    v = speed_between(f, r["cross"], nodes[n // 4], nodes[3 * n // 4])
    Vn = r["V"][:, nodes]
    k = (Vn > -20.0).sum(axis=1)
    mid = k[(k > 0)]
    print(f"  L {L:5d} um  v {v:6.2f} m/s  hop {L/v:6.1f} us  nodes above -20 mV: median {np.median(mid):.0f}, max {mid.max()}", flush=True)
    out[f"a{L}"] = dict(v=v, hop_us=L / v, nodes_med=float(np.median(mid)), nodes_max=int(mid.max()))

print("(b) channel margin: largest divisor of all node channels that still conducts")
for L in (100, 329, 658, 1316):
    lo, hi = 1.0, 64.0
    for _ in range(9):
        mid = np.sqrt(lo * hi)
        f = build(L, dens=DENS / mid)
        r = go(f); n = len(f.node_idx)
        ok = not np.isnan(r["cross"][f.node_idx[n - 3]])
        lo, hi = (mid, hi) if ok else (lo, mid)
    print(f"  L {L:5d} um  margin {lo:.2f}", flush=True)
    out[f"b{L}"] = lo

print("(c) one internode thinned (node 15 to 16 of 31): share of normal sheath at failure")
for L in (329, 658):
    lo, hi = 0.0005, 1.0      # lo fails? search share
    f = build(L, n_nodes=31, thin_share=lo, thin_at=15); r = go(f)
    print(f"  L {L}: at share {lo} conducts? {not np.isnan(r['cross'][f.node_idx[28]])}")
    for _ in range(12):
        mid = np.sqrt(lo * hi)
        f = build(L, n_nodes=31, thin_share=mid, thin_at=15)
        r = go(f)
        ok = not np.isnan(r["cross"][f.node_idx[28]])
        lo, hi = (lo, mid) if ok else (mid, hi)
    f = build(L, n_nodes=31, thin_share=hi * 1.05, thin_at=15); r = go(f)
    delay = r["cross"][f.node_idx[16]] - r["cross"][f.node_idx[15]]
    f0 = build(L, n_nodes=31); r0 = go(f0)
    d0 = r0["cross"][f0.node_idx[16]] - r0["cross"][f0.node_idx[15]]
    print(f"  L {L:5d} um  fails below share {hi:.4f} of normal sheath; hop across it just above: {1000*delay:.1f} us (normal {1000*d0:.1f} us)", flush=True)
    out[f"c{L}"] = dict(share=hi, hop_thin_us=1000 * delay, hop_normal_us=1000 * d0)
json.dump(out, open("pilot4.json", "w"), indent=1)
print(f"cpu s {time.process_time()-t0:.1f}")
