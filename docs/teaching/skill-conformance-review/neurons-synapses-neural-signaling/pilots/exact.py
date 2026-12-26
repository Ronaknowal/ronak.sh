"""Exact arithmetic for the page (no randomness).

[source] a number from a paper, with its conditions
[choice] a number this page picks and says so
[ours]   arithmetic on the two above
"""
import sys
import numpy as np

sys.stdout.reconfigure(encoding="utf-8")

A_REF, R_REF = 60.0, 50.0          # [source] Pedreira 2012: ~60 uV at ~50 um
DENS = 300000.0 / 1e9              # [source] Pedreira 2012, per um^3
P_REL = 0.14                       # [source] Holderith 2012, mean over 43 spines
P_REL_SD = 0.14                    # [source] same, SD
GAIN_NARROW, GAIN_BROAD = 0.9395, 0.7364   # [ours] band-pass gain, check_gain()


def radius(thr, alpha):
    return R_REF * (A_REF / thr) ** (1.0 / alpha)


def cells_within(r):
    return 4.0 / 3.0 * np.pi * r ** 3 * DENS


print("LISTENING RADIUS and the audible set  [ours, on Pedreira's calibration]")
print(f"{'threshold uV':>12} {'alpha=1':>9} {'alpha=2':>9} {'alpha=3':>9}"
      f" {'cells a=2':>10}")
for thr in (60.0, 90.0, 120.0, 180.0, 240.0):
    r1, r2, r3 = radius(thr, 1), radius(thr, 2), radius(thr, 3)
    print(f"{thr:12.0f} {r1:9.1f} {r2:9.1f} {r3:9.1f} {cells_within(r2):10.0f}")

print()
print("CELLS IN A SPHERE  [ours]")
for r in (30.0, 40.0, 50.0, 60.0, 100.0, 150.0):
    print(f"  r = {r:5.0f} um -> {cells_within(r):8.0f} cells,"
          f" amplitude at r = {A_REF * (R_REF / r) ** 2:7.1f} uV (alpha = 2)")

print()
print("WHAT THE BAND PASS DOES TO WHO IS AUDIBLE  [ours, gains measured by check_gain]")
rat = GAIN_BROAD / GAIN_NARROW
for alpha in (2.0, 3.0):
    vol = rat ** (3.0 / alpha)
    print(f"  alpha = {alpha:.0f}: a broad spike (0.9 ms) is heard in"
          f" {100 * (1 - vol):4.1f} % less tissue than a narrow one (0.35 ms)")

print()
print("THE RELAY  [ours, on Holderith's mean]")
print(f"  P_rel = {P_REL}: chance of no release in one press = {1 - P_REL:.2f}")
for k in (1, 2, 5, 10):
    print(f"    {k:2d} presses: at least one buzz with probability"
          f" {1 - (1 - P_REL) ** k:.3f}")
need = np.log(0.5) / np.log(1 - P_REL)
print(f"  presses for an even chance of one buzz: {need:.2f} -> 5 presses [ours]")
print(f"  spread over terminals, SD = {P_REL_SD}: the mean is not the terminal."
      f"  Range reported 0 to 0.53 [source]")

print()
print("ENERGY  [source: Howarth, Gleeson & Attwell 2012, neocortex, 4 Hz assumed]")
print("  signalling energy: 21 % action potentials, 20 % resting potentials,")
print("  50 % postsynaptic glutamate receptors, 5 % presynaptic release,")
print("  4 % transmitter recycling; revised signalling total 20.4 umol ATP/g/min")
print("  [ours] at 4 Hz, the resting share is the price of being ready, not of firing;")
print(f"  per spike the budget's AP share divided by 4 Hz is a rate, not a cost per spike,")
print("  so the page does not print 'ATP per spike' from this source.")

print()
print("THE TWO PICTURES, in units  [source for both]")
print("  inside the cell: about 100 mV, 1-2 ms (Gerstner et al., Ch 1.1)")
print("  outside, 50 um away: about 60 uV (Pedreira et al. 2012)")
print(f"  [ours] ratio = {100e-3 / 60e-6:,.0f} : 1")
