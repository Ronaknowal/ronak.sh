"""The short-internode mouse as a condition: speed at 329 um divided by speed at a longer spacing
L_c, for the default mouse-sized fibre (axon 2.6 um, sheath ratio 0.62, channels x25), four node
loads, 20 and 37 C; beside it the square-root ceiling (329 / L_c) ** 0.5. Writes wu.json."""
import json, sys, time
import numpy as np
from axonsim import fibre_speed

sys.stdout.reconfigure(encoding="utf-8")
t0 = time.process_time()
LC = [479, 658, 1000, 1316, 2000]
out = dict(L_c=LC, ceiling=[(329.0 / L) ** 0.5 for L in LC], rows=[])
for c in (20.0, 37.0):
    for load in (1.0, 3.0, 10.0, 30.0):
        v329 = fibre_speed(celsius=c, L=329.0, load=load)
        vs = [fibre_speed(celsius=c, L=float(L), load=load) for L in LC]
        ratios = [None if (v329 is None or v is None) else v329 / v for v in vs]
        out["rows"].append(dict(celsius=c, load=load, v329=v329, v=vs, ratio=ratios))
        txt = "  ".join("-" if r is None else f"{r:.3f}" for r in ratios)
        print(f"{c:4.1f} C, load x{load:g}: v(329 um) {'none' if v329 is None else f'{v329:.2f} m/s'}; ratio to L_c = {LC}: {txt}", flush=True)
print("square-root ceiling (329/L_c)^0.5: " + "  ".join(f"{r:.3f}" for r in out["ceiling"]))
allr = [(r, row["celsius"], row["load"], L) for row in out["rows"] for r, L in zip(row["ratio"], LC) if r is not None]
lo = min(allr)
out["smallest"] = dict(ratio=lo[0], celsius=lo[1], load=lo[2], L_c=lo[3])
out["L_c_for_half_under_ceiling"] = 329.0 * 4
print(f"smallest ratio {lo[0]:.3f} at {lo[1]:g} C, load x{lo[2]:g}, L_c {lo[3]} um; the ceiling allows one half only from L_c = {329*4} um")
out["cpu_s"] = time.process_time() - t0
json.dump(out, open("wu.json", "w"), indent=1)
print(f"processor time {out['cpu_s']:.1f} s")
