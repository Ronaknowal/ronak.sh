"""A spike on a bare axon: passive pulse against squid channels, speed against diameter,
the grid and the time step, and temperature. Writes e1_bare.json."""
import json, sys, time
import numpy as np
from axonsim import bare, speed, rate_factor, patch_rest
from hhlib import Squid, rest

sys.stdout.reconfigure(encoding="utf-8")
t0 = time.process_time()
out = {}

# the node's rest against the Hodgkin-Huxley lesson's patch (same rates, C_m 1.0 uF/cm2)
out["rest_ours_mV"] = patch_rest()
out["rest_hhlib_mV"] = float(rest(Squid()))
print(f"rest: ours {out['rest_ours_mV']:.3f} mV, hhlib {out['rest_hhlib_mV']:.3f} mV")


def run_bare(D, celsius, dx_per_root=22.4, dt=0.01, active=True, record=0, length_per_root=2700.0):
    s = np.sqrt(D)
    f = bare(D, length_per_root * s, dx_per_root * s, active=active)
    N = f.n
    I = 200.0 * np.pi * D * dx_per_root * s * 1e-8 * 1e3          # 200 uA/cm2 on each stimulated compartment
    nst = max(1, int(round(0.04 * N)))
    r = f.run(T=8.0, dt=dt, celsius=celsius, stim_comp=np.arange(nst), stim_nA=I, stim_ms=0.3,
              record_every=record)
    i0, i1 = int(0.3 * N), int(0.7 * N)
    v = None if np.isnan(r["cross"][i1]) else float(speed(f, r["cross"], i0, i1))
    return v, f, r

# 1. passive control: channels off, the same pulse (peak along the axon, in units of the start)
v, f, r = run_bare(2.0, 6.3, active=False)
lam_um = np.sqrt((2.0e-4) / (4 * 35.4 * 0.3e-3)) * 1e4          # lambda_m = sqrt(D/(4 R_cyt g_L))
dV = r["peak"] - f.v_rest
xs = f.x
start = dV[int(0.04 * f.n)]
out["passive"] = dict(lambda_um=float(lam_um), x_um=xs[::10].tolist(), peak_rel=(dV[::10] / dV[0]).tolist(),
                      at_5_lambda=float(np.interp(5 * lam_um, xs, dV) / dV[0]), conducts=v is not None)
print(f"passive, D 2 um: lambda_m {lam_um:.1f} um; peak at 5 lambda_m = {out['passive']['at_5_lambda']:.5f} of the start; spike reaches 70 %: {v is not None}")

# 2. speed against diameter, two temperatures
out["diam"] = {}
for c in (6.3, 18.5):
    rows = []
    for D in (0.5, 1.0, 2.0, 10.0, 500.0):
        v, f, r = run_bare(D, c)
        rows.append(dict(D_um=D, v=v, v_per_root=v / np.sqrt(D)))
        print(f"{c:4.1f} C  D {D:6.1f} um  v {v:8.4f} m/s  v/sqrt(D) {v/np.sqrt(D):.5f}")
    out["diam"][str(c)] = rows

# 3. grid and time step at D = 500 um, 18.5 C
out["steps"] = []
for dxr, dt in ((22.4, 0.01), (11.2, 0.01), (5.6, 0.01), (11.2, 0.005), (11.2, 0.0025), (11.2, 0.00125)):
    v, f, r = run_bare(500.0, 18.5, dx_per_root=dxr, dt=dt)
    out["steps"].append(dict(dx_um=dxr * np.sqrt(500.0), dt_ms=dt, v=v))
    print(f"D 500 um, 18.5 C: grid {dxr*np.sqrt(500):6.1f} um, dt {dt} ms: v {v:.4f} m/s")

# 4. temperature, D = 500 um, grid 250 um, dt 0.0025 ms
out["temp"] = []
for c in list(np.arange(6.3, 30.0, 2.0)) + [30, 31, 32, 32.5, 33, 33.5, 34, 35, 36]:
    v, f, r = run_bare(500.0, float(c), dx_per_root=11.2, dt=0.0025)
    mid = int(0.5 * f.n)
    out["temp"].append(dict(celsius=float(c), v=v, peak_mid=float(r["peak"][mid]), factor=rate_factor(float(c))))
    print(f"{float(c):5.1f} C  factor {rate_factor(float(c)):6.2f}  v {'none' if v is None else f'{v:.3f} m/s'}  peak at the middle {r['peak'][mid]:.1f} mV")

# 5. a space-time map (D 2 um, 18.5 C) and spike duration at the middle, for the drawings
v, f, r = run_bare(2.0, 18.5, record=2)
mid = int(0.5 * f.n)
Vm = r["V"][:, mid]
above = r["t"][Vm > -20.0]
out["map"] = dict(t=r["t"][::5].tolist(), x_mm=(f.x[::4] / 1000).tolist(), V=np.round(r["V"][::5, ::4], 1).tolist(),
                  v=v, duration_ms=float(above[-1] - above[0]))
out["map"]["length_mm"] = v * out["map"]["duration_ms"]
print(f"D 2 um, 18.5 C: v {v:.4f} m/s, time above -20 mV {out['map']['duration_ms']:.3f} ms, so the part above -20 mV spans {out['map']['length_mm']:.2f} mm")
out["cpu_s"] = time.process_time() - t0
json.dump(out, open("e1_bare.json", "w"), indent=1)
print(f"processor time {out['cpu_s']:.1f} s")
