"""One thinned internode (between nodes 15 and 16 of 31), mouse-sized fibre, channels x25:
the delay of the hop across it against the share of normal sheath kept, the share at which the
spike no longer reaches node 28, the same with the two internodes before it shortened to a third,
and (load x3, 329 um) the warmest temperature that still conducts against the share.
Usage: python e5_demyelin.py PART (0: delay curves and block share at 20 C; 1: shortened neighbours;
2: temperature). Writes e5_demyelin_PART.json."""
import json, sys, time
import numpy as np
from axonsim import Fibre, myelinated, default_dt, rate_factor, CM_NODE, CM_SHEATH, G_SHEATH, sheath_membranes

sys.stdout.reconfigure(encoding="utf-8")
t0 = time.process_time()
SHARES = [1.0, 0.5, 0.2, 0.1, 0.05, 0.03, 0.02, 0.01, 0.005]


def fibre_with(L, load, share, short_before=False):
    """31 nodes; internode 15 thinned to `share`; optionally internodes 13 and 14 at L/3."""
    layers = sheath_membranes(2.6, 0.62)
    lengths, diams, active, cm, gp = [], [], [], [], []
    for i in range(31):
        lengths.append(1.0); diams.append(2.6); active.append(True); cm.append(CM_NODE * load); gp.append(0.0)
        if i < 30:
            Li = L / 3.0 if (short_before and i in (13, 14)) else L
            sh = share if i == 15 else 1.0
            for _ in range(10):
                lengths.append(Li / 10); diams.append(2.6); active.append(False)
                cm.append(CM_SHEATH / (layers * sh)); gp.append(G_SHEATH / (layers * sh))
    f = Fibre(lengths, diams, active, cm, gp, 70.0, 25.0)
    f.node_idx = np.where(f.active)[0]
    return f


def trial(L, load, share, celsius=20.0, short_before=False):
    f = fibre_with(L, load, share, short_before)
    n = f.node_idx; phi = rate_factor(celsius)
    r = f.run(T=60.0, dt=default_dt(celsius), celsius=celsius, stim_comp=n[:3], stim_nA=3.0,
              stim_ms=0.1 / max(1.0, phi ** 0.5), stop_comp=n[28])
    c = r["cross"]
    ok = not np.isnan(c[n[28]])
    hop = float(1000 * (c[n[16]] - c[n[15]])) if not np.isnan(c[n[16]]) else None
    return ok, hop


def block_share(L, load, celsius=20.0, short_before=False):
    """Largest share at which conduction fails (bisection on log share between 1e-4 and 1)."""
    lo, hi = 1e-4, 1.0
    if trial(L, load, lo, celsius, short_before)[0]:
        return 0.0
    for _ in range(12):
        mid = np.sqrt(lo * hi)
        if trial(L, load, mid, celsius, short_before)[0]: hi = mid
        else: lo = mid
    return float(hi)


if __name__ == "__main__":
    part = int(sys.argv[1]); out = dict(part=part, rows=[])
    if part == 0:
        for L in (329.0, 658.0):
            for load in (1.0, 3.0, 10.0):
                hops = [trial(L, load, s)[1] for s in SHARES]
                b = block_share(L, load)
                out["rows"].append(dict(L=L, load=load, shares=SHARES, hop_us=hops, block_share=b))
                print(f"{L:g} um, load x{load:g}: hop across the thinned internode (us) at shares {SHARES}: "
                      + "  ".join("block" if h is None else f"{h:.1f}" for h in hops) + f" | conducts down to a share of {b:.4f}", flush=True)
                json.dump(out, open(f"e5_demyelin_{part}.json", "w"), indent=1)
    elif part == 1:
        for L in (329.0, 658.0):
            for load in (1.0, 3.0, 10.0):
                b0 = block_share(L, load); b1 = block_share(L, load, short_before=True)
                out["rows"].append(dict(L=L, load=load, block_share=b0, block_share_short_before=b1))
                print(f"{L:g} um, load x{load:g}: conducts down to a share of {b0:.4f}; with the two internodes before it at a third: {b1:.4f}", flush=True)
                json.dump(out, open(f"e5_demyelin_{part}.json", "w"), indent=1)
    else:
        for share in (1.0, 0.2, 0.1, 0.05, 0.03, 0.02):
            lo, hi = 20.0, 45.0
            if not trial(329.0, 3.0, share, lo)[0]:
                warm = None
            elif trial(329.0, 3.0, share, hi)[0]:
                warm = hi
            else:
                for _ in range(8):
                    mid = 0.5 * (lo + hi)
                    if trial(329.0, 3.0, share, mid)[0]: lo = mid
                    else: hi = mid
                warm = lo
            out["rows"].append(dict(share=share, warmest_conducting_C=warm))
            print(f"share {share:g}: warmest temperature that still conducts {'none at 20 C' if warm is None else f'{warm:.1f} C'} (searched 20 to 45 C)", flush=True)
            json.dump(out, open(f"e5_demyelin_{part}.json", "w"), indent=1)
    print(f"processor time {time.process_time()-t0:.1f} s")
