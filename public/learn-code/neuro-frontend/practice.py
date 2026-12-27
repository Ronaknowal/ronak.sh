"""The practice answers of the lesson, worked out (linked only from the solutions).
    python practice.py > practice.stdout.txt   (from this folder)"""
import sys
import numpy as np
import frontend as F
import world as W

sys.stdout.reconfigure(encoding="utf-8")
K_B, T_K, Q_E = 1.380649e-23, 310.15, 1.602176634e-19
KT = K_B * T_K
V_T = KT / Q_E

print("1. auto-zero halves the error every 3 s; 200 g knock; OVERLOAD above 50 g:", 3 * np.log2(200 / 50), "s")
g1 = 45 / (3 * np.sqrt(1.02 ** 2 - 1))
print(f"2. smallest G1 within 2 %: {g1:.2f} -> {int(np.ceil(g1))}; at G1 = 4: {np.sqrt(9 + (45 / 4) ** 2):.2f} uV")
need = np.log2(2 * 60e3 / 7)
gmax = 3.0 / (2 * 0.060)
print(f"3. bits needed {need:.3f}; gain at most {gmax:.2f}; step there {3.0 / (gmax * 2 ** 14) * 1e6:.2f} uV")
bw = 7000 - 700
vi, vv = 40e-15 * 3e6 * np.sqrt(bw) * 1e6, 15e-9 * np.sqrt(bw) * 1e6
print(f"4. current {vi:.2f} uV, voltage {vv:.2f} uV, ratio {vi / vv:.2f}, both {np.hypot(vi, vv):.2f}")
tau = 1 / (2 * np.pi * 0.5)
print(f"5. blind {tau * np.log(120 / 5):.4f} s; reset hold {2.5 / 5000 * 1e3:.2f} ms")
slot = 1 / (64 * 20000)
k = slot / 2 / 120e-9
print(f"6. slot {slot * 1e6:.4f} us; half {slot / 2 * 1e6:.4f} us = {k:.3f} tau; crosstalk {F.crosstalk_db(k):.1f} dB; ghost of 4 mV {4000 * np.exp(-k):.1f} uV")
# 7: three invented sheets
band = 5000 - 300
A = dict(e=6e-9, i=0.5e-12, ib=3e-9)
B = dict(e=40e-9, i=50e-15, ib=100e-12)
for name, s in [("A", A), ("B", B)]:
    v, i = s["e"] * np.sqrt(band) * 1e6, s["i"] * 1.5e6 * np.sqrt(band) * 1e6
    print(f"7a. sheet {name} on 1.5 Mohm, 300-5000 Hz: voltage {v:.2f}, current {i:.2f}, both {np.hypot(v, i):.2f} uV; "
          f"offset {s['ib'] * 1.5e6 * 1e3:.3f} mV to {s['ib'] * 1e9 * 1e3:.0f} mV")
shotC = np.sqrt(2 * Q_E * 30e-12)
print(f"7a. sheet C: 3 uV as printed; shot bound {shotC * 1e15:.2f} fA/rtHz -> {shotC * 1.5e6 * np.sqrt(band) * 1e6:.3f} uV; offset at most {30e-12 * 1e9 * 1e3:.0f} mV")
for name, s in [("A", A), ("B", B)]:
    v, i = s["e"] * np.sqrt(39) * 1e6, s["i"] * 1e4 * np.sqrt(39) * 1e6
    print(f"7c. sheet {name} on 10 kohm, 1-40 Hz: voltage {v:.4f}, current {i:.4f} uV; offset {s['ib'] * 1e4 * 1e6:.2f} uV")
# 8: world 3801 with 20 jumps, AC 1 Hz, rule against simulation
x, art, cells = W.world(3801)
off, jumps = F.offsets(np.random.default_rng(99), k=20)
e = x.astype(np.float64) + art + off * 1000.0
y, _ = F.ac_chain(e, 1.0)
s, clipped = F.record_ac(y)
starts = [i for i, _ in jumps] + [W.N]
pred = sum(min(F.recovery_rule(abs(y[i + int(1e-3 * F.FS)]) / 1000, 1.0), (starts[j + 1] - i) / F.FS) for j, (i, _) in enumerate(jumps))
print(f"8. world 3801, 20 jumps (offset seed 99), AC 1 Hz: rule {pred / W.DUR * 100:.1f} % of the time, simulated {clipped * 100:.1f} %")
nef = 3.1e-6 * np.sqrt(2 * 6e-6 / (np.pi * V_T * 4 * KT * 1e4))
print(f"9. NEF {nef:.3f}; current for 1.5 uV at the same NEF {6 * (3.1 / 1.5) ** 2:.1f} uA")
