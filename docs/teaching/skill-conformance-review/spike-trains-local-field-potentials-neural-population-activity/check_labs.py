"""Compares the lab's estimators (spike-trains-model.js, run by check_labs.mjs) with world.py on the same
saved spike times. Run from the repository root:
python -B docs/teaching/skill-conformance-review/spike-trains-local-field-potentials-neural-population-activity/check_labs.py
Writes nothing; exits 1 on a mismatch."""
import json, os, subprocess, sys
import numpy as np
sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "..", "..", "..", "public", "learn-code", "spike-trains"))
import world  # noqa: E402
js = json.loads(subprocess.run(["node", os.path.join(HERE, "check_labs.mjs")], capture_output=True, text=True, check=True).stdout)
lab = json.load(open(os.path.join(HERE, "..", "..", "..", "..", "public", "learn-code", "spike-trains", "finals.json")))["lab"]
bad = 0
for key, s in lab["sets"].items():
    trials = [np.array(t) / 1000 for t in s["spikes_ms"]]
    C = world.counts_1ms(trials)
    for sig, name in [(0.020, "k20"), (0.005, "k5")]:
        est = world.kernel_estimate(C, sig)
        py = np.interp(np.arange(241) * 0.005, world.GRID, est)
        gap = np.max(np.abs(py - np.array(js[key][name]))) / max(1.0, np.max(py))
        tol = 0.02 if name == "k20" else 0.08          # world.py puts spikes on a 1 ms grid; the lab uses exact times
        bad += gap > tol
        print(f"{key:12s} {name}: largest difference {gap:.4f} of the peak (tolerance {tol})")
    _, bars = world.bin_estimate(C, 0.050)
    g = np.max(np.abs(bars - np.array(js[key]["b50"])))
    edge = 2 * 1000 / (len(trials) * 50)              # two spikes that sit exactly on a bin edge (times saved to 0.1 ms)
    bad += g > edge + 1e-9
    print(f"{key:12s} b50: largest difference {g:.2f} Hz (two spikes on an edge: {edge:.2f} Hz)")
print("mismatches:", bad)
sys.exit(1 if bad else 0)
