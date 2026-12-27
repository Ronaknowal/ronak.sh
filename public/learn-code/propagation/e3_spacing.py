"""Speed against node spacing in many fibres: is halving the spacing ever more costly than a
factor sqrt(2) (a local slope of log speed on log spacing above 0.5)?
Usage: python e3_spacing.py GROUP   (GROUP = 0..3; writes e3_spacing_GROUP.json)"""
import json, sys, time
import numpy as np
from axonsim import fibre_speed

sys.stdout.reconfigure(encoding="utf-8")
t0 = time.process_time()
SPACINGS = [25, 50, 100, 141, 200, 283, 400, 566, 800, 1131, 1600, 2263, 3200]

CELLS = []
for c in (12.0, 28.0):
    for dens in (5.0, 15.0, 50.0):
        for load in (2.0, 5.0, 20.0):
            CELLS.append(dict(name=f"{c:g} C, channels x{dens:g}, load x{load:g}", celsius=c, dens=dens, load=load))
for D_a in (1.0, 10.0):
    CELLS.append(dict(name=f"axon {D_a:g} um (20 C, x25, load x3)", celsius=20.0, dens=25.0, load=3.0, D_a=D_a))
for ratio in (0.5, 0.75):
    CELLS.append(dict(name=f"sheath ratio {ratio:g} (20 C, x25, load x3)", celsius=20.0, dens=25.0, load=3.0, ratio=ratio))
for load in (3.0, 10.0):
    CELLS.append(dict(name=f"node without potassium (20 C, x25, load x{load:g})", celsius=20.0, dens=25.0, load=load, k_scale=0.0,
                      leak_scale=10.0, rest=-65.0))
    CELLS.append(dict(name=f"fast-sodium node (20 C, x25, load x{load:g})", celsius=20.0, dens=25.0, load=load, kind="fast_na"))

GROUPS = [CELLS[0:9], CELLS[9:18], CELLS[18:22], CELLS[22:26]]


def slopes(vs):
    out = []
    for i in range(len(SPACINGS) - 1):
        a, b = vs[i], vs[i + 1]
        out.append(None if (a is None or b is None) else float(np.log(b / a) / np.log(SPACINGS[i + 1] / SPACINGS[i])))
    return out


if __name__ == "__main__":
    g = int(sys.argv[1])
    res = []
    for cell in GROUPS[g]:
        kw = {k: v for k, v in cell.items() if k not in ("name", "celsius")}
        D_a = cell.get("D_a", 2.6)
        vs = []
        for L in SPACINGS:
            Lx = L * D_a / 2.6 if "D_a" in cell else L       # spacing scaled with the axon in the two size cells
            vs.append(fibre_speed(celsius=cell["celsius"], L=Lx, **kw))
        sl = slopes(vs)
        good = [s for s in sl if s is not None]
        best = int(np.nanargmax([np.nan if v is None else v for v in vs])) if any(v is not None for v in vs) else None
        row = dict(cell=cell, spacings_um=SPACINGS, scale=D_a / 2.6 if "D_a" in cell else 1.0, v=vs, slopes=sl,
                   max_slope=max(good) if good else None, best_spacing_um=None if best is None else SPACINGS[best])
        res.append(row)
        txt = " ".join("-" if v is None else f"{v:.2f}" for v in vs)
        ms = "none (fewer than two spacings conduct)" if row["max_slope"] is None else f"{row['max_slope']:.3f}"
        print(f"{cell['name']:<46} v (m/s): {txt} | steepest slope {ms} | best spacing {row['best_spacing_um']} um (x{row['scale']:.3g})", flush=True)
        json.dump(dict(group=g, rows=res), open(f"e3_spacing_{g}.json", "w"), indent=1)
    print(f"processor time {time.process_time()-t0:.1f} s")
