"""E1: one cell at 150 constant currents, five programs, eight step sizes; the formula is the truth.
Also the opening's four programs at one current, and the unit slip. Writes e1.json."""
import json, sys, time
import numpy as np
sys.path.insert(0, __file__.rsplit("/", 1)[0] if "/" in __file__ else ".")
from simlib import ARMS, simulate, exact_rate, current_for_rate

t0 = time.process_time()
I = 0.5 + np.geomspace(0.0063, 2.7, 150)          # uA/cm^2
r_true = exact_rate(I)
dts = [0.01, 0.025, 0.05, 0.1, 0.2, 0.3, 0.5, 1.0]
print(f"150 currents, formula rates {r_true.min():.2f} to {r_true.max():.2f} Hz")
rates = {}
for arm in ARMS:
    for dt in dts:
        r, n = simulate(arm, I, dt, 6000.0)
        rates[f"{arm}|{dt}"] = r.tolist()
        rel = (r - r_true) / r_true
        print(f"{arm:12s} dt {dt:5.3f} ms: median |error| {100*np.median(np.abs(rel)):.3f} %, "
              f"worst {100*np.abs(rel).max():.3f} %, mean {100*rel.mean():+.3f} %, fewest spikes {n.min()}")
    sys.stdout.flush()

# the opening: four programs at the current where the formula gives 100 Hz (rounded to 2.26)
I0 = np.array([2.26])
opening = {"I": 2.26, "formula": float(exact_rate(I0)[0])}
for arm in ["exact-tick", "euler-tick", "exact-inside", "euler-interp", "rk4-tick"]:
    for dt in [0.1, 1.0]:
        opening[f"{arm}|{dt}"] = float(simulate(arm, I0, dt, 3000.0)[0][0])
# the unit slip: tau typed 0.02 (meant as seconds) in a program that counts milliseconds
opening["slip|exact-inside|0.1"] = float(simulate("exact-inside", I0, 0.1, 3000.0, tau=0.02)[0][0])
opening["slip|exact-tick|0.1"] = float(simulate("exact-tick", I0, 0.1, 3000.0, tau=0.02)[0][0])
opening["slip|formula"] = float(exact_rate(I0, tau=0.02)[0])
print("opening:", {k: round(v, 3) for k, v in opening.items()})

# the lab's four rates: currents for 25, 50, 100, 150 Hz, every lab step, every program
lab = {"rates_Hz": [25, 50, 100, 150], "dts": [0.01, 0.025, 0.05, 0.1, 0.2, 0.5, 1.0]}
Il = current_for_rate(np.array(lab["rates_Hz"], float))
lab["I"] = Il.tolist()
for arm in ["exact-tick", "euler-tick", "exact-inside"]:
    for dt in lab["dts"]:
        lab[f"{arm}|{dt}"] = simulate(arm, Il, dt, 4000.0)[0].tolist()
json.dump({"I": I.tolist(), "r_true": r_true.tolist(), "dts": dts, "rates": rates,
           "opening": opening, "lab": lab}, open("e1.json", "w"), indent=0)
print("processor s", round(time.process_time() - t0, 1))
