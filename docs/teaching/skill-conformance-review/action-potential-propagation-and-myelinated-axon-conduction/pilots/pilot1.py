"""Pilot 1: unmyelinated squid-kinetics cable. Speed against diameter, grid, step and temperature."""
import time, sys
import numpy as np
sys.stdout.reconfigure(encoding="utf-8")
from axonsim import unmyelinated, speed_between, V_REST

t0 = time.process_time()
print(f"rest {V_REST:.3f} mV")


def speed(D, T, dx_per_sqrtD=22.4, dt=0.01, Rcyt=35.4, length_sqrtD=2700.0):
    # grid and length scale with sqrt(D): dx = 22.4 um * sqrt(D/1um) -> 500 um at D = 500 um
    s = np.sqrt(D)
    dx = dx_per_sqrtD * s
    f = unmyelinated(D, length_sqrtD * s, dx, Rcyt=Rcyt)
    phi = 3.0 ** ((T - 6.3) / 10.0)
    N = f.n_comp
    # stimulus: 0.3 ms at the first compartment, sized to the compartment's area
    area = np.pi * D * dx * 1e-8
    I = 200.0 * area * 1e3          # 200 uA/cm2 -> nA
    nst = max(1, int(round(0.04 * N)))
    out = f.run(T=8.0, dt=dt, phi=phi, stim_comp=np.arange(nst), stim_nA=I, stim_ms=0.3)
    i0, i1 = int(0.3 * N), int(0.7 * N)
    if np.isnan(out["cross"][i1]):
        return float("nan"), out["peakV"][i1]
    return speed_between(f, out["cross"], i0, i1), out["peakV"][int(0.5 * N)]


for T in (6.3, 18.5):
    print(f"\nT = {T} C")
    for D in (0.5, 1.0, 2.0, 10.0, 500.0):
        v, pk = speed(D, T)
        print(f"  D {D:6.1f} um  v {v:8.4f} m/s  v/sqrt(D) {v/np.sqrt(D):.5f}  peak {pk:.1f} mV")

print("\ngrid and step at D = 500 um, 18.5 C")
for dxs, dt in ((22.4, 0.01), (11.2, 0.01), (5.6, 0.01), (11.2, 0.005), (11.2, 0.0025)):
    v, _ = speed(500.0, 18.5, dx_per_sqrtD=dxs, dt=dt)
    print(f"  dx {dxs*np.sqrt(500):6.1f} um dt {dt} ms  v {v:.4f} m/s")

print("\ntemperature at D = 500 um (dt 0.0025, dx 250 um)")
for T in (6.3, 10, 15, 18.5, 22, 26, 30, 32, 34, 36):
    v, pk = speed(500.0, T, dx_per_sqrtD=11.2, dt=0.0025)
    print(f"  T {T:5.1f}  v {v:8.3f} m/s  peak mid {pk:.1f} mV")
print(f"cpu s {time.process_time()-t0:.1f}")
