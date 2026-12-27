"""The spike on a wrapped fibre seen whole (20 C, channels x25, node load x3, mouse-sized fibre):
speed, time per hop and the number of nodes above -20 mV at one instant (the active stretch) at six
spacings; node voltages along the fibre over time at 329 and 1,316 um for the space-time map.
Writes maps.json."""
import json, sys, time
import numpy as np
from axonsim import myelinated, speed, default_dt

sys.stdout.reconfigure(encoding="utf-8")
t0 = time.process_time()
C = 20.0
out = dict(rows=[], maps={})
for L in (50, 100, 200, 329, 658, 1316):
    f = myelinated(L=float(L), dens=25.0, load=3.0)
    n = f.node_idx; nn = len(n)
    r = f.run(T=60.0, dt=default_dt(C), celsius=C, stim_comp=n[:3], stim_nA=3.0, stim_ms=0.05,
              record_every=5, stop_comp=n[nn - 3])
    v = float(speed(f, r["cross"], n[nn // 4], n[3 * nn // 4]))
    Vn = r["V"][:, n]
    # count only while the spike is wholly inside the measured half of the fibre
    t_in = r["t"]
    lead = np.array([np.nanmax(np.where(row > -20.0, np.arange(nn), np.nan)) if (row > -20.0).any() else -1 for row in Vn])
    tail = np.array([np.nanmin(np.where(row > -20.0, np.arange(nn), np.nan)) if (row > -20.0).any() else -1 for row in Vn])
    keep = (tail > nn // 4) & (lead < 3 * nn // 4)
    k = (Vn[keep] > -20.0).sum(axis=1)
    row = dict(L=L, v=v, hop_us=L / v, active_median=float(np.median(k)), active_min=int(k.min()), active_max=int(k.max()))
    out["rows"].append(row)
    print(f"{L:5d} um: {v:6.3f} m/s, {L/v:6.1f} us per hop, nodes above -20 mV at once: median {row['active_median']:.0f} (from {row['active_min']} to {row['active_max']})", flush=True)
    if L in (329, 1316):
        sel = slice(nn // 4, nn // 4 + 40)
        out["maps"][str(L)] = dict(t=np.round(t_in, 4).tolist(), x_mm=(f.x[n][sel] / 1000).tolist(),
                                   V=np.round(Vn[:, sel], 1).tolist())
out["cpu_s"] = time.process_time() - t0
json.dump(out, open("maps.json", "w"))
print(f"processor time {out['cpu_s']:.1f} s")
