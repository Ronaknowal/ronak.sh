"""Exact arithmetic for the lesson: nothing here is random.

[source] a number from a paper, with its conditions      [choice] a number this lesson picks
[source, assumed there] a number the paper itself assumed [ours]   arithmetic of ours

usage:  python exact.py          (prints, and writes exact.json beside this file)
"""
import json
import os
import sys

import numpy as np

import stairwell as s

sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = {}

INSIDE_MV = 100.0     # [source: Gerstner et al., Neuronal Dynamics 1.1: "about 100 mV", a textbook value]
P_REL = 0.14          # [source: Holderith et al. 2012: mean over 43 spines, rat hippocampus, slices, 24 C]
P_REL_TOP = 0.53      # [source: the same, the top of the measured range]


def law(r, alpha):
    """uV before the band at distance r (um), stopped at R_STOP."""
    return s.A_REF * (s.R_REF / max(r, s.R_STOP)) ** alpha


def cells_within(r):
    return 4.0 / 3.0 * np.pi * r ** 3 * s.DENSITY


print("1. INSIDE AGAINST OUTSIDE, by where the electrode stands  [ours, on a textbook value and an assumed law]")
print(f"   inside the cell: about {INSIDE_MV:.0f} mV [source, textbook]")
OUT["ratio"] = []
for r in (15.0, 20.0, 30.0, 50.0, 60.0, 100.0):
    row = dict(r=r, uv={str(a): law(r, a) for a in (1, 2, 3)})
    row["ratio"] = {a: INSIDE_MV * 1000 / v for a, v in row["uv"].items()}
    OUT["ratio"].append(row)
    print(f"   {r:5.0f} um outside: " + "   ".join(
        f"alpha {a}: {row['uv'][a]:7.1f} uV, {row['ratio'][a]:6.0f} to 1" for a in ("1", "2", "3")))
print("   The lesson's law (alpha = 2) is stopped at 15 um: no simulated cell is louder than "
      f"{law(0, 2):.0f} uV before the band.")

print("\n2. LISTENING RADIUS and the cells inside it  [ours]")
print(f"   {'threshold':>10} {'alpha 1':>9} {'alpha 2':>9} {'alpha 3':>9} {'cells, alpha 2':>15} {'cells, alpha 3':>15}")
OUT["radius"] = []
for thr in (90.0, 150.0, 200.0, 250.0, 300.0):
    rad = {a: s.R_REF * (s.A_REF / thr) ** (1.0 / a) for a in (1, 2, 3)}
    OUT["radius"].append(dict(threshold=thr, radius={str(a): v for a, v in rad.items()},
                              cells={str(a): cells_within(v) for a, v in rad.items()}))
    print(f"   {thr:7.0f} uV {rad[1]:9.1f} {rad[2]:9.1f} {rad[3]:9.1f} {cells_within(rad[2]):15.1f} {cells_within(rad[3]):15.1f}")
print(f"   cells within 60 um: {cells_within(60):.1f}; within 100 um: {cells_within(100):.0f}")
OUT["cells60"], OUT["cells100"] = cells_within(60), cells_within(100)

print("\n3. THE HASH: what one exponent all the way out would imply  [ours]")
print("   Level in uV r.m.s. before the band of every cell from 60 um to the outer radius, each firing")
print(f"   independently at {s.MEAN_RATE:.2f} Hz; integral of the squared waveform "
      f"{s.waveform_integral(s.HASH_WIDTH) * 1e4:.3f}e-4 s (the 0.6 ms waveform).")
print(f"   {'outer radius':>14}" + "".join(f"{'alpha ' + str(a):>10}" for a in (1, 2, 3)))
OUT["floor"] = []
for r_out in (140.0, 200.0, 400.0, 800.0, 1600.0):
    row = dict(r_out=r_out, level={str(a): s.hash_level(alpha=a, r_out=r_out) for a in (1, 2, 3)})
    OUT["floor"].append(row)
    print(f"   {r_out:11.0f} um" + "".join(f"{row['level'][str(a)]:10.1f}" for a in (1, 2, 3)))
OUT["floor_tenth"] = s.hash_level(alpha=1, active=0.1)
OUT["sigma_bg"] = s.SIGMA_BG
OUT["integral"] = {str(w): s.waveform_integral(w) for w in (0.35, 0.6, 0.9)}
OUT["level_narrow_integral"] = float(s.SIGMA_BG * np.sqrt(2.4e-4 / s.waveform_integral(0.6)))
print(f"   alpha 1, outer radius 400 um, a tenth of the cells active: {OUT['floor_tenth']:.1f} uV")
print(f"   The lesson's hash: alpha 2, outer radius 400 um: {s.SIGMA_BG:.2f} uV before the band.")
print(f"   (With the integral of the 0.35 ms waveform, 2.4e-4 s, it would be {OUT['level_narrow_integral']:.1f} uV.)")

print("\n4. THE WAVEFORMS  [choice: the shape; ours: its measures]")
OUT["waveforms"] = []
for w in (0.35, 0.6, 0.9):
    t = s.template(w)
    up = np.interp(np.arange(0, t.size - 1, 0.01), np.arange(t.size), t)
    i0 = int(up.argmin())
    row = dict(width=w, trough_to_peak_ms=float(up[i0:].argmax() * 0.01 / s.FS * 1e3),
               half_width_ms=float(np.sum(up < -0.5) * 0.01 / s.FS * 1e3), gain=s.peak_gain(w))
    OUT["waveforms"].append(row)
    print(f"   width setting {w:.2f}: trough to peak {row['trough_to_peak_ms']:.3f} ms, width at half depth "
          f"{row['half_width_ms']:.3f} ms, depth kept by the 300-6000 Hz band {row['gain']:.4f}")


def loss(g_narrow, g_broad, alpha):
    """Share of tissue in which the broad spike is no longer audible, against the narrow one."""
    return 1.0 - (g_broad / g_narrow) ** (3.0 / alpha)


print("\n5. THE BAND'S PRICE: tissue lost for the broadest waveform, against the narrowest  [ours]")
print(f"   {'lower corner':>14} {'kept, narrow':>13} {'kept, broad':>12} {'lost, alpha 2':>14} {'lost, alpha 3':>14}")
OUT["band"] = []
for lo in list(range(100, 625, 25)):
    g = [s.peak_gain(w, lo=float(lo)) for w in (0.35, 0.9)]
    OUT["band"].append(dict(lo=lo, narrow=g[0], broad=g[1], loss2=loss(*g, 2), loss3=loss(*g, 3)))
    if lo in (100, 150, 200, 300, 400, 500, 600):
        print(f"   {lo:11d} Hz {g[0]:13.4f} {g[1]:12.4f} {100 * loss(*g, 2):13.1f}% {100 * loss(*g, 3):13.1f}%")
g = [s.peak_gain(w, hi=3000.0) for w in (0.35, 0.9)]
OUT["band_upper3000"] = loss(*g, 2)
print(f"   upper corner at 3000 Hz instead of 6000 (lower at 300): lost {100 * loss(*g, 2):.1f}% at alpha 2")


def gentle(width_ms, lo=300.0, hi=6000.0, n=2000):
    """The same band with first-order slopes."""
    f = np.fft.rfftfreq(n, 1.0 / s.FS)
    m = 1 / np.sqrt(1 + (lo / np.maximum(f, 1e-9)) ** 2) / np.sqrt(1 + (f / hi) ** 2)
    x = np.zeros(n)
    x[n // 2:n // 2 + s.LT] = s.template(width_ms)
    return float(np.abs(np.fft.irfft(np.fft.rfft(x) * m, n=n)).max())


g = [gentle(w) for w in (0.35, 0.9)]
OUT["band_gentle"] = loss(*g, 2)
print(f"   gentler slopes (first order) at 300 to 6000 Hz: lost {100 * loss(*g, 2):.1f}% at alpha 2")
# what the gains of the two groups of cells counted in the finals predict
wn, wb = np.linspace(0.35, 0.5, 301), np.linspace(0.75, 0.9, 301)
OUT["band_groups"] = float(np.mean(s.peak_gain(wb) ** 1.5) / np.mean(s.peak_gain(wn) ** 1.5))
print("   cells with a width setting over 0.75 against cells under 0.5: predicted to be audible "
      f"{OUT['band_groups']:.3f} times as often (alpha 2)")

print("\n6. THE RELAY  [ours, on Holderith's mean and range]")
OUT["relay"] = dict(p=P_REL, top=P_REL_TOP, at_least_one={str(n): 1 - (1 - P_REL) ** n for n in (1, 2, 5, 10)},
                    even=float(np.log(0.5) / np.log(1 - P_REL)), even_top=float(np.log(0.5) / np.log(1 - P_REL_TOP)))
for n in (1, 2, 5, 10):
    print(f"   P_rel = {P_REL}: at least one release in {n:2d} presses: {1 - (1 - P_REL) ** n:.3f}")
print(f"   presses for an even chance: {OUT['relay']['even']:.2f} at P_rel = {P_REL}")

print("\n7. A MERGED UNIT AND THE REFRACTORY CHECK  [ours]")
print("   A unit takes shares p_1, p_2, ... of its detections from different cells, each firing")
print("   independently, none within 2 ms of itself.  The detector drops everything under 1 ms.")
print("   Short intervals (1 to 2 ms) expected if the unit were one random train at its rate R:")
print("       n x R x 1 ms.      Observed, on average:  that number x (1 - sum of p_i squared).")
OUT["merge"] = []
for label, p in (("one cell", [1.0]), ("two cells, equal shares", [0.5, 0.5]), ("ten cells, equal shares", [0.1] * 10),
                 ("purity .9, the rest spread thin", [0.9] + [0.01] * 10),
                 ("purity .8, the rest spread thin", [0.8] + [0.01] * 20),
                 ("purity .5, the rest spread thin", [0.5] + [0.01] * 50)):
    ratio = 1 - float(np.sum(np.square(p)))
    OUT["merge"].append(dict(label=label, ratio=ratio))
    print(f"   {label:34} observed / expected = {ratio:.2f}")
R = 10 * s.MEAN_RATE
OUT["merge_share"] = dict(rate=R, share=R * 0.001 * 0.9)
print(f"   ten cells at {s.MEAN_RATE:.2f} Hz each: unit rate {R:.1f} Hz; share of its intervals that are short: "
      f"{100 * R * 0.001 * 0.9:.2f} %")

json.dump(OUT, open(os.path.join(HERE, "exact.json"), "w", encoding="utf-8"), indent=1)
