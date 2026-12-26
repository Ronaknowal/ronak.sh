"""N2 pilot 1: the touch-to-finger latency ladder, and who carries the uncertainty.

Every number below is a published value, named with its source in SOURCES.
Nothing here is a clinical claim: this is arithmetic on published group statistics.

Run:  python -I pilot_ladder.py
"""
import sys
import numpy as np

sys.stdout.reconfigure(encoding="utf-8")

SOURCES = {
    "sep": "Dziadkowiak et al. 2021, Brain Sci 11(8):1057, Table 3, control group n=50, "
           "mean height 170 +/- 15 cm. Median nerve stimulation at the wrist.",
    "mep": "Cantone et al. 2023, Front Hum Neurosci 17:1152204, Table 1 (checked on the "
           "page image). Regression coefficients, 587 people, height 145-197 cm, age 18-87.",
    "emd": "Begovic et al. 2014, Front Physiol 5:494, n=14 men, rectus femoris, maximal "
           "voluntary isometric contraction. EMG-to-force delay.",
}

# ---------------------------------------------------------------- the ladder
# Somatosensory evoked potentials, wrist -> cortex (ms, mean +/- SD, n=50 controls)
SEP = {
    "N9  brachial plexus": (9.77, 0.90),
    "N13 cervical cord": (13.14, 1.12),
    "N20 sensory cortex": (19.27, 1.08),
}
SEP_INTER = {"TT (N20-N13)": (6.13, 0.84), "N13-N9": (3.41, 0.79)}

# Motor evoked potentials: coefficients (intercept, male, height_cm, age_y), residual SD
MEP = {
    "FDI PMCT":            (2.145, 0.794, 0.059, 0.028, 0.954),
    "FDI cortical latency":(6.217, 0.682, 0.072, 0.024, 1.115),
    "FDI CMCT":            (4.707, 0.000, 0.009, -0.005, 0.873),
    "TA PMCT":             (0.206, 0.000, 0.067, 0.027, 1.278),
    "TA cortical latency": (7.748, 0.390, 0.102, 0.037, 1.905),
    "TA CMCT":             (7.363, 0.358, 0.036, 0.011, 1.598),
}
EMD = (49.73, 6.99)  # EMG -> force, ms


def mep(name, height_cm, age_y, male=0):
    b0, bm, bh, ba, _sd = MEP[name]
    return b0 + bm * male + bh * height_cm + ba * age_y


def mep_sd(name):
    return MEP[name][4]


def consistency_check(height_cm, age_y, male=0):
    """cortical latency should equal PMCT + CMCT; the three models were fitted apart."""
    out = []
    for limb, p, c, t in [("FDI", "FDI PMCT", "FDI CMCT", "FDI cortical latency"),
                          ("TA", "TA PMCT", "TA CMCT", "TA cortical latency")]:
        s = mep(p, height_cm, age_y, male) + mep(c, height_cm, age_y, male)
        d = mep(t, height_cm, age_y, male)
        out.append((limb, s, d, s - d))
    return out


# ------------------------------------------------------- the reference person
H, A, M = 170.0, 30.0, 0        # 170 cm, 30 years; matches the SEP control group's mean height
print("=" * 72)
print("REFERENCE PERSON: 170 cm, 30 years, female coding (male=0)")
print("=" * 72)

print("\n-- Cantone Table 1 internal check: cortical latency vs PMCT + CMCT (ms) --")
for limb, s, d, diff in consistency_check(H, A, M):
    print(f"   {limb:4s}  PMCT+CMCT = {s:6.3f}   cortical latency = {d:6.3f}   diff = {diff:+.3f}")

print("\n-- The ladder: touch at the wrist to force at the finger (ms) --")
seg = [
    ("wrist -> brachial plexus (N9)",        SEP["N9  brachial plexus"][0], SEP["N9  brachial plexus"][1], "sep"),
    ("plexus -> cervical cord (N13-N9)",     SEP_INTER["N13-N9"][0],        SEP_INTER["N13-N9"][1],        "sep"),
    ("cord -> sensory cortex (N20-N13)",     SEP_INTER["TT (N20-N13)"][0],  SEP_INTER["TT (N20-N13)"][1],  "sep"),
    ("motor cortex -> C7 roots (CMCT)",      mep("FDI CMCT", H, A, M),      mep_sd("FDI CMCT"),            "mep"),
    ("C7 roots -> FDI muscle (PMCT)",        mep("FDI PMCT", H, A, M),      mep_sd("FDI PMCT"),            "mep"),
    ("EMG -> force (EMD, quadriceps)",       EMD[0],                        EMD[1],                        "emd"),
]
tot = sum(s[1] for s in seg)
var = sum(s[2] ** 2 for s in seg)
for name, m, s, src in seg:
    print(f"   {name:36s} {m:7.2f}  SD {s:5.2f}   share of variance {100*s*s/var:5.1f}%   [{src}]")
print(f"   {'KNOWABLE TOTAL':36s} {tot:7.2f}  SD {np.sqrt(var):5.2f}")

print("\n-- Millimetres into milliseconds (Cantone height coefficients) --")
for nm in ["FDI PMCT", "FDI CMCT", "TA PMCT", "TA CMCT"]:
    bh = MEP[nm][2]
    # bh is ms per cm of BODY HEIGHT. Per mm of height: bh/10 ms = bh*100 microseconds.
    print(f"   {nm:10s}  {bh:+.3f} ms per cm of body height  =  {bh*100:+.1f} us per mm of height"
          f"   (model residual SD {MEP[nm][4]:.3f} ms)")
hand_total = MEP["FDI PMCT"][2] + MEP["FDI CMCT"][2]
foot_total = MEP["TA PMCT"][2] + MEP["TA CMCT"][2]
print(f"   hand loop (PMCT+CMCT): {hand_total:+.3f} ms/cm; peripheral share "
      f"{100*MEP['FDI PMCT'][2]/hand_total:.0f}%")
print(f"   foot loop (PMCT+CMCT): {foot_total:+.3f} ms/cm; peripheral share "
      f"{100*MEP['TA PMCT'][2]/foot_total:.0f}%")
res = min(MEP[n][4] for n in ["FDI PMCT", "FDI CMCT"])
print(f"   path-length error that moves the hand loop by one residual SD ({res:.3f} ms): "
      f"{res/hand_total*10:.0f} mm")

print("\n-- Hand vs foot at the same person --")
for limb, p, c in [("hand (FDI)", "FDI PMCT", "FDI CMCT"), ("foot (TA)", "TA PMCT", "TA CMCT")]:
    print(f"   {limb:11s} cortex->muscle = {mep(p,H,A,M)+mep(c,H,A,M):6.2f} ms")
for h in (150.0, 190.0):
    f = mep("TA PMCT", h, A, M) + mep("TA CMCT", h, A, M)
    d = mep("FDI PMCT", h, A, M) + mep("FDI CMCT", h, A, M)
    print(f"   at {h:.0f} cm: foot {f:5.2f} ms, hand {d:5.2f} ms, foot-hand {f-d:5.2f} ms")
