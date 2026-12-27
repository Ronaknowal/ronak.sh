"""Reliability against spacing, mouse-sized fibre of 31 nodes (axon 2.6 um, sheath ratio 0.62,
channels x25):
- the channel margin: the largest number by which every node's channels can be divided and the
  spike still reaches node 28 (bisection, 9 halvings of a range 1 to 64);
- one common form of the safety factor: charge that reaches node 15 during the spike while that
  node's channels are shut, divided by the smallest charge of a 0.01 ms pulse that fires node 15
  in a resting fibre.
Usage: python e4_margins.py PART  (PART 0: margins at 20 C; 1: margins at 37 C; 2: the ratio at 20 C)"""
import json, sys, time
import numpy as np
from axonsim import myelinated, default_dt, rate_factor

sys.stdout.reconfigure(encoding="utf-8")
t0 = time.process_time()
SPACINGS = [100, 200, 329, 658, 1316, 2000]
LOADS = [1.0, 3.0, 10.0]
DENS = 25.0


def conducts(L, load, dens, celsius):
    f = myelinated(L=float(L), n_nodes=31, dens=dens, load=load)
    nodes = f.node_idx
    phi = rate_factor(celsius)
    r = f.run(T=60.0, dt=default_dt(celsius), celsius=celsius, stim_comp=nodes[:3], stim_nA=3.0 * DENS / dens,
              stim_ms=0.1 / max(1.0, phi ** 0.5), stop_comp=nodes[28])
    return not np.isnan(r["cross"][nodes[28]])


def margin(L, load, celsius):
    if not conducts(L, load, DENS, celsius):
        return 0.0
    lo, hi = 1.0, 64.0
    for _ in range(9):
        mid = np.sqrt(lo * hi)
        if conducts(L, load, DENS / mid, celsius): lo = mid
        else: hi = mid
    return float(lo)


def ratio(L, load, celsius=20.0):
    f = myelinated(L=float(L), n_nodes=31, dens=DENS, load=load)
    nodes = f.node_idx; k = nodes[15]
    dt = default_dt(celsius); phi = rate_factor(celsius)
    st = 0.1 / max(1.0, phi ** 0.5)
    r = f.run(T=12.0, dt=dt, celsius=celsius, stim_comp=nodes[:3], stim_nA=3.0, stim_ms=st,
              record_every=1, closed=[k])
    V = r["V"]
    Iin = f.gax[k - 1] * (V[:, k - 1] - V[:, k]) + f.gax[k] * (V[:, k + 1] - V[:, k])     # nA, into node k
    q_avail = float(np.sum(np.clip(Iin, 0, None)) * dt)                                    # pC
    lo, hi = 0.0, 50.0
    for _ in range(30):
        mid = 0.5 * (lo + hi)
        g = myelinated(L=float(L), n_nodes=31, dens=DENS, load=load)
        rr = g.run(T=1.5, dt=dt, celsius=celsius, stim_comp=[k], stim_nA=0.0, stim_ms=0.0,
                   extra_I=(k, mid, 0.0, 0.01))
        if np.isnan(rr["cross"][k]): lo = mid
        else: hi = mid
    q_need = hi * 0.01
    return dict(q_avail_pC=q_avail, q_need_pC=q_need, ratio=q_avail / q_need)


if __name__ == "__main__":
    part = int(sys.argv[1])
    out = dict(part=part, spacings_um=SPACINGS, loads=LOADS, rows=[])
    for load in LOADS:
        if part in (0, 1):
            c = 20.0 if part == 0 else 37.0
            ms = [margin(L, load, c) for L in SPACINGS]
            out["rows"].append(dict(celsius=c, load=load, margin=ms))
            print(f"{c:g} C, load x{load:g}: channel margin at {SPACINGS} um: " + "  ".join(f"{m:.2f}" for m in ms), flush=True)
        else:
            rs = [ratio(L, load) for L in SPACINGS]
            out["rows"].append(dict(celsius=20.0, load=load, ratio=rs))
            print(f"20 C, load x{load:g}: charge reaching node 15 / charge that fires it at {SPACINGS} um: "
                  + "  ".join(f"{x['q_avail_pC']:.3f}/{x['q_need_pC']:.3f}={x['ratio']:.2f}" for x in rs), flush=True)
        json.dump(out, open(f"e4_margins_{part}.json", "w"), indent=1)
    print(f"processor time {time.process_time()-t0:.1f} s")
