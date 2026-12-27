"""Pilot of the exact (no seed) budgets for the amplifier-and-converter row.  Prints only."""
import time
import numpy as np
import circuits as C

t0 = time.process_time()
Q_E = 1.602176634e-19
KT = C.K_B * C.T_BODY
V_T = KT / Q_E


def two_stage(s1, s2, sq_conv, g1, g_tot):
    g2 = g_tot / g1
    return np.sqrt(s1 ** 2 + (s2 / g1) ** 2 + (sq_conv / (g1 * g2)) ** 2)


print("== 1. two stages, total gain 192, first stage 2.4 uV, second 20 uV, ADC 16 bit over 2.4 V")
sq = 2.4 / 2 ** 16 / np.sqrt(12) * 1e6
print(f"converter's own sigma_q at its input: {sq:.3f} uV; referred to electrode at gain 192: {sq/192:.4f} uV")
for g1 in [1, 2, 5, 10, 20, 50, 100, 192]:
    s = two_stage(2.4, 20.0, sq, g1, 192.0)
    print(f"  G1={g1:4d}  input-referred {s:.3f} uV  (+{(s/2.4-1)*100:.1f} % over first stage alone)")
for s2 in [5.0, 20.0, 100.0]:
    g = s2 / (2.4 * np.sqrt(1.01 ** 2 - 1))
    print(f"  first-stage-alone within 1 % needs G1 >= {g:.1f} when the second stage is {s2} uV")

print("\n== 2. the gain window and the bits rule")
for floor in [12.9, 10.0, 2.4]:
    for largest_mV, label in [(5.0, "AC-coupled: +-5 mV of signal and artifact"), (50.0, "DC: offset to +-50 mV"),
                              (100.0, "DC: +-100 mV"), (400.0, "DC: +-0.4 V")]:
        need = np.log2(2 * largest_mV * 1e3 / floor)
        print(f"  floor {floor:5.1f} uV, {label:42s}: span/floor = {2*largest_mV*1e3/floor:9.0f}, bits needed {need:5.2f}")
VADC = 2.4
for largest_mV in [5.0, 6.39, 100.0, 200.0, 400.0]:
    g_max = VADC / (2 * largest_mV * 1e-3)
    step = 2 * largest_mV * 1e3 / 2 ** 16
    print(f"  span +-{largest_mV} mV at the electrode: gain {g_max:7.1f}, 16-bit step {step:.3f} uV, 12-bit {2*largest_mV*1e3/2**12:.2f} uV")


print("\n== 3. current noise through the electrode")
def amp_models():
    # INA128 (SHE): e_n 10 @10 Hz, 8 @1 kHz nV/rtHz; i_n 0.9 @10 Hz, 0.3 @1 kHz pA/rtHz  [datasheet p. 6]
    def fit(a10, a1k):
        r = (a10 / a1k) ** 2
        fk = (r - 1) / (0.1 - r / 1000)
        w = a1k / np.sqrt(1 + fk / 1000)
        return w, fk
    ew, fke = fit(10.0, 8.0)
    iw, fki = fit(0.9, 0.3)
    print(f"  INA128 fitted: e_w {ew:.3f} nV, f_k {fke:.2f} Hz; i_w {iw:.4f} pA, f_k {fki:.1f} Hz")
    shot = np.sqrt(2 * Q_E * 20e-12)
    print(f"  shot noise of 20 pA: {shot*1e15:.3f} fA/rtHz")
    return {
        "INA128 (bipolar)": (lambda f: (ew * 1e-9) ** 2 * (1 + fke / f), lambda f: (iw * 1e-12) ** 2 * (1 + fki / f)),
        "INA333 (CMOS, zero-drift)": (lambda f: (50e-9) ** 2 + 0 * f, lambda f: (100e-15) ** 2 + 0 * f),
        "CMOS input, shot of 20 pA": (lambda f: (24e-9) ** 2 + 0 * f, lambda f: shot ** 2 + 0 * f),
    }


models = amp_models()
electrodes = {"10 kohm scalp (resistance)": None, "67 kohm site": (67e3, 10e3, 0.9, None),
              "1.2 Mohm wire": (1.2e6, 50e3, 0.9, None), "5 Mohm tip": (5e6, 50e3, 0.9, None)}
for (f1, f2) in [(300.0, 5000.0), (1.0, 300.0)]:
    f = C.band(f1, f2)
    zin = C.amplifier_input(f)
    print(f"  band {f1:.0f}-{f2:.0f} Hz")
    for ename, p in electrodes.items():
        if p is None:
            ze = 1e4 + 0j * f
        else:
            zc = C.element_for(p[0], p[1], p[2], p[3])
            ze = C.electrode(f, p[1], zc, p[2], p[3])
        zpar = ze * zin / (ze + zin)
        beta = C.share(ze, zin)
        for mname, (ev, iv) in models.items():
            sv = np.sqrt(C.area(ev(f), f)) * 1e6
            si = np.sqrt(C.area(iv(f) * np.abs(zpar) ** 2, f)) * 1e6
            tot = np.hypot(sv, si)
            # referred to the tissue (divide by share), as N6's budget does for the amplifier term
            print(f"    {ename:28s} {mname:28s} voltage {sv:7.3f}  current {si:8.3f}  both {tot:8.3f} uV rms")

print("\n== 4. 1/f: sigma^2 = e_w^2 [(f2-f1) + f_k ln(f2/f1)]")
for fk in [0.0, 5.71, 100.0, 1000.0]:
    for (f1, f2) in [(1.0, 300.0), (300.0, 5000.0), (0.1, 7500.0)]:
        s = 24e-9 * np.sqrt((f2 - f1) + fk * np.log(f2 / f1)) * 1e6
        print(f"  e_w 24 nV, f_k {fk:7.2f} Hz, {f1}-{f2} Hz: {s:.3f} uV rms")

print("\n== 5. multiplexer settling: crosstalk = exp(-t/tau)")
for db in [40, 54, 68, 80, 96.3]:
    print(f"  {db} dB needs t/tau = {np.log(10 ** (db / 20)):.2f}")
print(f"  full scale 6.39 mV at -68 dB leaves {6390*10**(-68/20):.2f} uV; 200 uV spike leaves {200*10**(-68/20):.3f} uV")
print(f"  isolation for full scale below a 12.9 uV floor: {20*np.log10(6390/12.9):.1f} dB")
print(f"  one conversion slot at 1.05 MHz: {1/1.05e6*1e6:.3f} us")

print("\n== 6. noise and current (NEF)")
for fbw in [7500.0, 10000.0]:
    for sig in [2.4e-6, 1.2e-6]:
        for nef in [2.02, 4.0]:
            i = nef ** 2 * np.pi * V_T * 4 * KT * fbw / (2 * sig ** 2)
            print(f"  f_BW {fbw:.0f} Hz, {sig*1e6} uV, NEF {nef}: I = {i*1e6:.2f} uA")
i_intan = 7.6e-6 * 7.5
nef_intan = 2.4e-6 * np.sqrt(2 * i_intan / (np.pi * V_T * 4 * KT * 7500))
print(f"  Intan at fH 7.5 kHz: {i_intan*1e6:.1f} uA; NEF if 2.4 uV were over a one-pole 7.5 kHz band: {nef_intan:.2f}")
print(f"\nprocessor time {time.process_time()-t0:.2f} s")
