"""The finer check of e3_spacing (cells run in the order below; argument: processor seconds left,
after which the remaining cells are not run): 20 segments per internode and half the time step, on the cell with
the steepest slope in e3_spacing_*.json and on three cells named beforehand. Writes e3_fine.json."""
import json, sys, time, glob
import numpy as np
from axonsim import fibre_speed, default_dt
from e3_spacing import SPACINGS, CELLS, slopes

sys.stdout.reconfigure(encoding="utf-8")
t0 = time.process_time()
rows = [r for f in sorted(glob.glob("e3_spacing_[0-3].json")) for r in json.load(open(f))["rows"]]
steep = max((r for r in rows if r["max_slope"] is not None), key=lambda r: r["max_slope"])
named = ["12 C, channels x15, load x5", "28 C, channels x50, load x20", "node without potassium (20 C, x25, load x3)"]
chosen = [steep["cell"]["name"]] + [n for n in named if n != steep["cell"]["name"]]
LIMIT_S = float(sys.argv[1]) if len(sys.argv) > 1 else 1e9   # processor seconds left in the finals' budget
out, skipped = [], []
for name in chosen:
    if time.process_time() - t0 > LIMIT_S:
        skipped.append(name); print(f"{name:<46} not run: the finals' processor budget is used", flush=True); continue
    cell = next(c for c in CELLS if c["name"] == name)
    coarse = next(r for r in rows if r["cell"]["name"] == name)
    kw = {k: v for k, v in cell.items() if k not in ("name", "celsius")}
    D_a = cell.get("D_a", 2.6)
    vs = [fibre_speed(celsius=cell["celsius"], L=L * D_a / 2.6 if "D_a" in cell else L, seg=20,
                      dt=0.5 * default_dt(cell["celsius"]), **kw) for L in SPACINGS]
    sl = slopes(vs)
    pairs = [(a, b) for a, b in zip(sl, coarse["slopes"]) if a is not None and b is not None]
    biggest = max(abs(a - b) for a, b in pairs) if pairs else None
    good = [s for s in sl if s is not None]
    out.append(dict(cell=cell, v=vs, slopes=sl, max_slope=max(good) if good else None,
                    coarse_max_slope=coarse["max_slope"], largest_slope_change=biggest))
    print(f"{name:<46} steepest slope {max(good):.3f} (coarse {coarse['max_slope']:.3f}); largest change of any slope {biggest:.4f}", flush=True)
json.dump(dict(rows=out, not_run=skipped, cpu_s=time.process_time() - t0), open("e3_fine.json", "w"), indent=1)
print(f"processor time {time.process_time()-t0:.1f} s")
