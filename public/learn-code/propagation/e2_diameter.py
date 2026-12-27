"""Speed against diameter: a wrapped fibre scaled in every length (spacing 127 x axon, sheath
ratio 0.62, node 1 um) against a bare axon with the same channels per area (squid x25), 20 C.
Writes e2_diameter.json."""
import json, sys, time
import numpy as np
from axonsim import fibre_speed, bare, speed

sys.stdout.reconfigure(encoding="utf-8")
t0 = time.process_time()
DIAMS = [0.25, 0.5, 1.0, 2.0, 5.0, 10.0, 20.0]
C, DENS, LOAD = 20.0, 25.0, 3.0


def bare_speed(D):
    s = np.sqrt(D)
    f = bare(D, 2700.0 * s, 22.4 * s, dens=DENS)
    N = f.n
    I = 200.0 * DENS * np.pi * D * 22.4 * s * 1e-8 * 1e3
    r = f.run(T=8.0, dt=0.002, celsius=C, stim_comp=np.arange(max(1, int(0.04 * N))), stim_nA=I, stim_ms=0.1)
    i0, i1 = int(0.3 * N), int(0.7 * N)
    return None if np.isnan(r["cross"][i1]) else float(speed(f, r["cross"], i0, i1))


rows = []
for D in DIAMS:
    vw = fibre_speed(celsius=C, D_a=D, L=127.0 * D, dens=DENS, load=LOAD, fibre_um=max(12000.0, 40 * 127.0 * D))
    vb = bare_speed(D)
    rows.append(dict(D_um=D, wrapped=vw, bare=vb))
    print(f"axon {D:5.2f} um: wrapped {vw if vw is None else round(vw, 3)} m/s, bare {vb if vb is None else round(vb, 3)} m/s", flush=True)

ok = [r for r in rows if r["wrapped"] and r["bare"]]
lw = np.polyfit(np.log([r["D_um"] for r in ok]), np.log([r["wrapped"] for r in ok]), 1)[0]
lb = np.polyfit(np.log([r["D_um"] for r in ok]), np.log([r["bare"] for r in ok]), 1)[0]
# crossing: where log(wrapped/bare) changes sign, linear in log D
cross = None
for a, b in zip(ok, ok[1:]):
    ra, rb = np.log(a["wrapped"] / a["bare"]), np.log(b["wrapped"] / b["bare"])
    if ra < 0 <= rb:
        w = ra / (ra - rb)
        cross = float(np.exp(np.log(a["D_um"]) + w * (np.log(b["D_um"]) - np.log(a["D_um"]))))
print(f"exponent of speed on diameter: wrapped {lw:.3f}, bare {lb:.3f}")
print(f"wrapping is faster above an axon of {cross if cross is None else round(cross, 3)} um (in this model, 20 C, channels x25, node load x3)")
json.dump(dict(rows=rows, exp_wrapped=lw, exp_bare=lb, crossing_um=cross, cpu_s=time.process_time() - t0),
          open("e2_diameter.json", "w"), indent=1)
print(f"processor time {time.process_time()-t0:.1f} s")
