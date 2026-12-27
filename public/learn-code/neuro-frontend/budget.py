"""The exact arithmetic of the lesson "Biopotential Amplifiers, Analog Front Ends and ADC Design":
no random numbers.  Sections 3-8 and 11 of the page, in order.

    python budget.py      -> budget.stdout.txt (this output) and budget.json (every digit)

Datasheet values carry the page and condition they were read with; [choice] marks our picks.
"""
import json
import sys
import numpy as np
import circuits as C
import frontend as F
import world as W

Q_E = 1.602176634e-19                  # C, exact
KT = C.K_B * C.T_BODY                  # J at 37 degrees C
V_T = KT / Q_E                         # thermal voltage, V
out = {}
sys.stdout.reconfigure(encoding="utf-8")

# ------------------------------------------------ section 3: what is left of a common voltage
print("== 3. common voltage left per volt: 1/CMRR + |dZ| / |Z_in| (worst case, signs unknown)")
cmrr = 10 ** (82 / 20)                  # Intan, 82 dB typical at 50/60 Hz and 1 kHz (p. 7)
z_in_50 = 1 / (2 * np.pi * 50 * 12e-12)  # 12 pF at 50 Hz (p. 7)
rows = []
for dz in [1e3, 1e5, 1e6]:
    left = 1 / cmrr + dz / z_in_50
    rows.append({"dz": dz, "left": left, "db": -20 * np.log10(left), "uv_per_v": left * 1e6})
    print(f"  dZ {dz/1e3:7.0f} kohm at 50 Hz against {z_in_50/1e6:.0f} Mohm: {left*1e6:8.1f} uV per V, {-20*np.log10(left):.1f} dB")
out["cmrr"] = {"amp_db": 82.0, "amp_left": 1 / cmrr, "z_in_50": z_in_50, "rows": rows}

# ------------------------------------------------ section 4: where the noise is decided
print("\n== 4. two stages: first 2.4 uV, second 20 uV [choice], converter 16 bits over 2.4 V [choice], total gain 192")
sq = F.V_CONV / 2 ** 16 / np.sqrt(12) * 1e6
rows = []
for g1 in [1, 2, 5, 10, 20, 50, 100, 192]:
    s = F.input_referred([2.4, 20.0, sq], [g1, 192.0 / g1])
    rows.append({"g1": g1, "sigma": s, "over": s / 2.4 - 1})
    print(f"  G1 = {g1:4d}: {s:7.3f} uV r.m.s. at the input, {100*(s/2.4-1):+7.1f} % over the first stage alone")
need = {f"{s2:g}": s2 / (2.4 * np.sqrt(1.01 ** 2 - 1)) for s2 in [5.0, 20.0, 100.0]}
print("  first stage alone within 1 %: G1 >=", {k: round(v, 1) for k, v in need.items()})
out["stages"] = {"sigma_q_conv": sq, "rows": rows, "within1": need}

# ------------------------------------------------ section 5: noise per band, current noise, offset
print("\n== 5. amplifier noise on four electrodes (uV r.m.s.), each amplifier with its own input capacitance")


def fit(a10, a1k):
    """Two datasheet points (10 Hz, 1 kHz) -> white level and 1/f corner of a^2 = w^2 (1 + f_fl / f)."""
    r = (a10 / a1k) ** 2
    f_fl = (r - 1) / (0.1 - r / 1000)
    return a1k / np.sqrt(1 + f_fl / 1000), f_fl


ew, fe = fit(10.0, 8.0)                 # INA128, chip site SHE, nV/rtHz (p. 6)
iw, fi = fit(0.9, 0.3)                  # INA128, pA/rtHz (p. 6; the 10 Hz value has no site split)
shot = np.sqrt(2 * Q_E * 20e-12)        # assumption: shot-like leakage of the 20 pA bound (inputs within +-0.2 V)
print(f"  INA128 fit: e_w {ew:.3f} nV/rtHz, f_fl {fe:.2f} Hz; i_w {iw:.4f} pA/rtHz, corner {fi:.1f} Hz; shot bound {shot*1e15:.3f} fA/rtHz")
AMPS = {
    "INA128": {"e": lambda f: (ew * 1e-9) ** 2 * (1 + fe / f), "i": lambda f: (iw * 1e-12) ** 2 * (1 + fi / f),
               "c_in": 9e-12, "bias": 2e-9, "bias_max": 5e-9},
    "INA333": {"e": lambda f: (50e-9) ** 2 + 0 * f, "i": lambda f: (100e-15) ** 2 + 0 * f,
               "c_in": 3e-12, "bias": 70e-12, "bias_max": 200e-12},
    "Intan": {"e": None, "i": lambda f: shot ** 2 + 0 * f, "c_in": 12e-12, "bias": None, "bias_max": 20e-12},
}
ELECTRODES = {"10 kohm scalp": None, "67 kohm site": (67e3, 10e3, 0.9), "1.2 Mohm wire": (1.2e6, 50e3, 0.9), "5 Mohm tip": (5e6, 50e3, 0.9)}
R_DC = {"10 kohm scalp": (1e4, 1e4), "67 kohm site": (67e3, 1e9), "1.2 Mohm wire": (1.2e6, 1e9), "5 Mohm tip": (5e6, 1e9)}
table = {}
for band in [(300.0, 5000.0), (1.0, 300.0)]:
    f = C.band(*band)
    key_b = f"{band[0]:g}-{band[1]:g}"
    for ename, p in ELECTRODES.items():
        for leak in ([None] if p is None else [None, 1e8]):
            if p is None:
                ze = 1e4 + 0j * f
            else:
                zc = C.element_for(p[0], p[1], p[2], leak)
                ze = C.electrode(f, p[1], zc, p[2], leak)
            for aname, a in AMPS.items():
                zin = C.amplifier_input(f, a["c_in"])
                zpar = ze * zin / (ze + zin)
                beta = C.share(ze, zin)
                v = 2.4 if a["e"] is None else float(np.sqrt(C.area(a["e"](f), f)) * 1e6)
                i = float(np.sqrt(C.area(a["i"](f) * np.abs(zpar) ** 2, f)) * 1e6)
                th = float(C.thermal_rms(beta ** 2 * ze.real, f) * 1e6)
                beta_flat = float(np.sqrt(C.area(np.abs(beta) ** 2, f) / (band[1] - band[0])))
                k = f"{key_b}|{ename}|{'none' if leak is None else '100M'}|{aname}"
                table[k] = {"voltage": v, "current": i, "thermal": th, "share": beta_flat, "both": float(np.hypot(v, i))}
                print(f"  {key_b:9s} {ename:14s} leak {'none' if leak is None else '100 Mohm':8s} {aname:6s}  voltage {v:6.3f}  current {i:9.3f}  electrode {th:6.3f}  share {beta_flat:.4f}")
offsets = {}
print("  offset I_b x R_dc (R_dc from its lowest reading to 1 Gohm):")
for ename, (lo, hi) in R_DC.items():
    for aname, a in AMPS.items():
        typ = a["bias"]
        offsets[f"{ename}|{aname}"] = {"lo_typ": None if typ is None else typ * lo, "hi_typ": None if typ is None else typ * hi,
                                        "lo_max": a["bias_max"] * lo, "hi_max": a["bias_max"] * hi}
        o = offsets[f"{ename}|{aname}"]
        typ_s = "typical not stated" if typ is None else f"typical {o['lo_typ']*1e3:.4g} to {o['hi_typ']*1e3:.4g} mV"
        print(f"    {ename:14s} {aname:6s} {typ_s:34s} at the bound {o['lo_max']*1e3:.4g} to {o['hi_max']*1e3:.4g} mV")
out["noise"] = {"ina128_fit": {"e_w": ew, "f_fl": fe, "i_w": iw, "f_fl_i": fi}, "shot": shot, "table": table, "offsets": offsets}

print("\n== 5b. 1/f over a band: sigma^2 = e_w^2 [(f2 - f1) + f_fl ln(f2/f1)], e_w 20 nV/rtHz [choice]")
rows = {}
for f_fl in [0.0, 10.0, 100.0, 1000.0]:
    for f1, f2 in [(1.0, 300.0), (300.0, 5000.0)]:
        s = 20e-9 * np.sqrt((f2 - f1) + f_fl * np.log(f2 / f1)) * 1e6
        rows[f"{f_fl:g}|{f1:g}-{f2:g}"] = s
        print(f"  f_fl {f_fl:6g} Hz, {f1:g}-{f2:g} Hz: {s:.3f} uV r.m.s.")
out["flicker"] = rows

# ------------------------------------------------ section 6: noise costs current
print("\n== 6. current for a noise at a given NEF (Hall et al. eq. 1), one-pole band f_BW")
rows = []
for nef in [2.02, 4.0]:
    for sig in [2.4e-6, 1.2e-6]:
        i = nef ** 2 * np.pi * V_T * 4 * KT * 7500 / (2 * sig ** 2)
        rows.append({"nef": nef, "sigma": sig * 1e6, "current_ua": i * 1e6})
        print(f"  NEF {nef}, {sig*1e6} uV over 7.5 kHz: {i*1e6:.2f} uA")
out["nef"] = {"v_t": V_T, "rows": rows, "intan_ua_at_7k5": 7.6 * 7.5}
print(f"  Intan at f_H 7.5 kHz: {7.6*7.5:.1f} uA (7.6 uA per kHz, p. 22); its NEF needs the band of its 2.4 uV, which the sheet does not give")

# ------------------------------------------------ section 7: the gain window and the bits rule
print("\n== 7. bits needed: B >= log2(2 V_largest / floor); gain and step at V_conv 2.4 V")
rows = {}
for floor in [12.9, 10.0, 2.4]:
    for largest in [5.0, 50.0, 100.0, 175.0, 400.0]:
        rows[f"{floor:g}|{largest:g}"] = F.bits_needed(largest, floor)
        print(f"  floor {floor:5.1f} uV, +-{largest:5.0f} mV: {F.bits_needed(largest, floor):6.2f} bits")
spans = {}
for span in [6.4, 50.0, 100.0, 200.0, 400.0]:
    spans[f"{span:g}"] = {"gain": F.V_CONV / (2 * span * 1e-3), **{f"step{b}": 2 * span * 1e3 / 2 ** b for b in [12, 14, 16, 20]}}
    print(f"  span +-{span:g} mV: gain {spans[f'{span:g}']['gain']:.1f}, steps (uV) 12/14/16/20 bits: " +
          " / ".join(f"{spans[f'{span:g}'][f'step{b}']:.4g}" for b in [12, 14, 16, 20]))
out["bits"] = {"rows": rows, "spans": spans}

# ------------------------------------------------ section 8: the price of removing it first
print("\n== 8. high-pass gain on slow signals |H| = f / sqrt(f^2 + f_L^2), and the recovery rule")
gains, blind = {}, {}
for f_l in [0.1, 1.0, 10.0, 300.0]:
    gains[f"{f_l:g}"] = {f"{f:g}": f / np.hypot(f, f_l) for f in [1.0, 10.0, 100.0]}
    for dv in [10.0, 30.0, 50.0, 100.0]:
        blind[f"{f_l:g}|{dv:g}"] = F.recovery_rule(dv, f_l)
    print(f"  f_L {f_l:5g} Hz: gain at 1 / 10 / 100 Hz {gains[f'{f_l:g}']['1']:.4f} / {gains[f'{f_l:g}']['10']:.4f} / {gains[f'{f_l:g}']['100']:.4f};"
          f" blind after 10 / 30 / 50 / 100 mV: " + " / ".join(f"{blind[f'{f_l:g}|{dv:g}']*1e3:.4g}" for dv in [10.0, 30.0, 50.0, 100.0]) + " ms")
out["highpass"] = {"gain": gains, "blind": blind, "reset_hold_s": 2.5 / F.F_H, "v_lim_mv": F.SPAN_AC}

# ------------------------------------------------ section 11: sharing one converter
print("\n== 11. settling: crosstalk e^(-t/tau)")
rows = {f"{db:g}": F.settle_for(db) for db in [40, 54, 68, 80, 96.3]}
for k, v in rows.items():
    print(f"  {k} dB needs {v:.2f} tau")
fs_mv = 2 ** 16 * 0.195e-3 / 2
iso = 20 * np.log10(fs_mv * 1e3 / 12.9)
print(f"  full scale {fs_mv:.3f} mV at -68 dB leaves {fs_mv*1e3*10**(-68/20):.3f} uV; isolation below a 12.9 uV floor {iso:.1f} dB = {F.settle_for(iso):.2f} tau")
print(f"  one slot at 1.05 MHz: {1/1.05e6*1e6:.4f} us; kT/C of 1 pF: {np.sqrt(KT/1e-12)*1e6:.1f} uV")
out["settle"] = {"rows": rows, "full_scale_mv": fs_mv, "left_68": fs_mv * 1e3 * 10 ** (-68 / 20), "isolation_db": iso,
                 "isolation_tau": F.settle_for(iso), "slot_us": 1 / 1.05e6 * 1e6, "ktc_1pf_uv": np.sqrt(KT / 1e-12) * 1e6}

# ------------------------------------------------ lab A: the spikes of world 3801 between 2 and 5 s
x, art, cells = W.world(3801)
spikes = []
for w, ttp, amp, idx in cells:
    for i in idx:
        t = i / W.FS
        if 2.0 <= t < 5.0 and ttp >= 0.33:
            spikes.append([round(t - 2.0, 5), round(amp, 1)])
spikes.sort()
out["lab_spikes"] = spikes
print(f"\nlab A: {len(spikes)} module-range spikes of world 3801 between 2 and 5 s")

with open("budget.json", "w", encoding="utf-8") as fh:
    json.dump(out, fh, indent=1)
