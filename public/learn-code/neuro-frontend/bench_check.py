"""Bench check, written after the final runs: does the salt-water floor of the wide-span conversion depend on where
the standing offset sits on the converter's code grid?

    python bench_check.py   ->  bench_check.stdout.txt, bench_check.json

Worlds 3801 and 3802 in salt water (no cells), the 100 mV standing offset moved by 0, 1/4 and 1/2 of one step,
converted over +-200 mV at 16 and 20 bits by frontend.record_dc, and measured exactly as finals.py measures the floors
(r.m.s. in 300-6000 Hz after removing the mean).  100 mV is exactly 16 384 steps of 6.1035 uV at 16 bits, so in
finals.py the bench signal sat on a code centre.  The "modal-code share" is the fraction of samples on the commonest code.
"""
import json
import numpy as np
import world as W
import frontend as F

HI = 6000.0
out = {}
for world in [3801, 3802]:
    xn, _, _ = W.world(world, near=False, saline=True)
    raw = xn.astype(np.float64)
    for bits in [16, 20]:
        step = 400000.0 / 2 ** bits          # uV per code over +-200 mV
        for frac in [0.0, 0.25, 0.5]:
            s, _ = F.record_dc(raw + F.V0 * 1000.0 + frac * step, 200.0, bits)
            floor = float(np.std(W.band(s - s.mean(), 30000, 300.0, HI)))
            _, counts = np.unique(np.round(s / step), return_counts=True)
            out[f"{world}|{bits}|{frac}"] = {"floor": floor, "modal": float(counts.max() / len(s))}
            print(f"world {world}, {bits} bits, offset +{frac:.2f} step: floor {floor:.3f} uV r.m.s., "
                  f"modal-code share {counts.max() / len(s):.3f}")
json.dump(out, open("bench_check.json", "w", encoding="utf-8"), indent=1)
