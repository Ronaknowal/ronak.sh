"""Works every practice task of the lesson with the lesson's own programs and prints the answers
that the solutions state.  Run from anywhere: python check_practice.py"""
import math
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.abspath(os.path.join(HERE, "..", "..", "..", "..", "public", "learn-code", "neuro-circuits")))
sys.dont_write_bytecode = True
import numpy as np  # noqa: E402

import byhand  # noqa: E402
import jar  # noqa: E402
from circuits import (AMP, K_B, T_BODY, band, capacitor_cap, electrode, element_for, rule_rms, thermal_rms)  # noqa: E402

sys.stdout.reconfigure(encoding="utf-8")
UV = 1e6

r, in_all, each = byhand.allowed_resistor(0.20, 5000)
print(f"1. 20 % at 5 kHz: {in_all * UV:.4f} uV in all, {each * UV:.4f} per resistor, R = {r / 1e3:.2f} kOhm, standard value below {byhand.largest_standard_below(r) / 1e3:.0f} kOhm")

n, r_s, z = 67.5 / 90, 20e3, 300e3
z_c = element_for(z, r_s, n)
f = band(500, 8000)
full = thermal_rms(electrode(f, r_s, z_c, n).real, f) * UV
rule, cap = rule_rms(z, 500, 8000) * UV, capacitor_cap(z) * UV
print(f"2. n = {n:.2f}, R_s = 20 kOhm; full {full:.2f} uV rms; rule {rule:.2f} ({rule / full:.2f} times); cap {cap:.2f} ({cap / full:.3f} times)")

d = 9e3 - 3e3
print(f"3. 50 MOhm / 6 kOhm = {50e6 / d:.0f} = {20 * math.log10(50e6 / d):.1f} dB; {d / 50e6 * 1e6:.0f} uV per volt")

s = jar.share(4.0, 3.0)
w, fine = jar.scatter_of_difference(0.3, 0.1, 30), jar.scatter_of_difference(0.3, 0.01, 30)
print(f"4. share {s:.4f}; arrives {1.4 * s:.2f} C; scatter of the difference {w:.4f} C; {1.4 * s / w:.2f} times above; finer display {fine:.4f} C, better by {100 * (w / fine - 1):.2f} %")

print(f"5. 30 / 15 = {30 / 15:.1f} with no instrument at all; with the datasheet figure {30 / math.hypot(15, 2.4):.2f}")

floor = math.hypot(7, AMP * UV)
print(f"6. floor at least {floor:.2f} uV rms; peak over rms {45 / floor:.2f}; if 45 is peak-to-peak (peak 22.5) {22.5 / floor:.2f}; peak-to-peak over peak-to-peak of noise {45 / (6 * floor):.2f}")

print(f"7. 1 pF at 37 C: sqrt(k_B T_K / C) = {math.sqrt(K_B * T_BODY / 1e-12) * UV:.1f} uV; 100 pF: {math.sqrt(K_B * T_BODY / 100e-12) * UV:.2f} uV")

z = 800e3
rule, cap = rule_rms(z, 1, 300) * UV, capacitor_cap(z) * UV
f = band(1, 300)
vals = {}
for n in (0.80, 0.85, 0.88, 0.90, 0.95, 1.00):
    for leak in (None, 1000e6, 100e6, 12e6):
        vals[n, leak] = math.hypot(thermal_rms(electrode(f, 50e3, element_for(z, 50e3, n, leak), n, leak).real, f) * UV, AMP * UV)
leaking = [v for (n, leak), v in vals.items() if leak is not None]
tight = [v for (n, leak), v in vals.items() if leak is None]
print(f"8. rule + amplifier {math.hypot(rule, 2.4):.2f}; datasheet alone 2.40; cap + amplifier {math.hypot(cap, 2.4):.2f}; full sum + amplifier with a leak {min(leaking):.2f} to {max(leaking):.2f}, without {min(tight):.2f} to {max(tight):.2f}; rows at or below 3: {sum(v <= 3 for v in vals.values())} of {len(vals)}")

tau = 5e6 * 12e-12
print(f"9. tau = {tau * 1e6:.0f} us; corner {1 / (2 * math.pi * tau):.0f} Hz; after 60 us {80 * (1 - math.exp(-60e-6 / tau)):.1f} uV of 80; after 180 us {80 * (1 - math.exp(-180e-6 / tau)):.1f} uV")
