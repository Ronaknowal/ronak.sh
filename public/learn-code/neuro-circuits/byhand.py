"""Sizes by hand: every product, ratio and unit check of sections 2 and 3, and the checks
against the datasheet.  Nothing here needs more than a calculator; the program is the
calculator's record.
"""
import math
import sys


from circuits import K_B, T_BODY, T_ROOM, C_IN

E12 = [1.0, 1.2, 1.5, 1.8, 2.2, 2.7, 3.3, 3.9, 4.7, 5.6, 6.8, 8.2]     # standard resistor values
SHEET_KT = 4.12e-21                                                     # J, as the datasheet prints it
SHEET_TABLE = [(200, 180e3), (500, 68e3), (1000, 33e3), (2000, 18e3), (5000, 6.8e3), (10000, 3.3e3)]


def largest_standard_below(resistance):
    decade = 10 ** math.floor(math.log10(resistance))
    return max(value * decade for value in E12 if value * decade <= resistance * (1 + 1e-12))


def allowed_resistor(rise, bandwidth, baseline=2.4e-6, kt=SHEET_KT):
    """Largest series resistor (ohm) on BOTH inputs for a given rise of the baseline noise."""
    added_in_all = math.sqrt((baseline * (1 + rise)) ** 2 - baseline ** 2)
    added_each = added_in_all / math.sqrt(2)
    return added_each ** 2 / (4 * kt * bandwidth), added_in_all, added_each


def values():
    v = {}
    # Ohm's law, three products worth knowing by heart (volts)
    v["products"] = {"1pA_1GOhm_mV": 1e-12 * 1e9 * 1e3, "5nA_1MOhm_mV": 5e-9 * 1e6 * 1e3,
                     "20pA_100MOhm_mV": 20e-12 * 100e6 * 1e3}
    # two in a row, two side by side
    v["row"] = {"ohm": 1.2e6 + 13.3e6}
    v["side"] = {"ohm": 1 / (1 / 100e6 + 1 / 13.3e6)}
    # a capacitor: Q = C V and I = C dV/dt
    v["charge"] = {"12pF_100uV_fC": 12e-12 * 100e-6 * 1e15, "1pF_1V_pC": 1e-12 * 1.0 * 1e12,
                   "1nA_1ms_pC": 1e-9 * 1e-3 * 1e12,
                   "12pF_100uV_per_ms_pA": 12e-12 * (100e-6 / 1e-3) * 1e12}
    # the RC step
    tau = 1.2e6 * C_IN
    v["rc"] = {"tau_us": tau * 1e6, "corner_Hz": 1 / (2 * math.pi * tau),
               "after": {str(k): 1 - math.exp(-k) for k in (1, 2, 3, 5)},
               "step_uV_at_tau": 100 * (1 - math.exp(-1)), "three_tau_us": 3 * tau * 1e6}
    # the same thing frequency by frequency
    v["capacitor"] = {"10Hz_MOhm": 1 / (2 * math.pi * 10 * C_IN) / 1e6, "1kHz_MOhm": 1 / (2 * math.pi * 1000 * C_IN) / 1e6,
                      "sheet": [1300, 13]}
    # decibels
    v["decibel"] = {"90": 10 ** (90 / 20), "82": 10 ** (82 / 20), "6": 10 ** (6 / 20), "20": 10.0,
                    "ratio4000_dB": 20 * math.log10(4000), "ratio80_dB": 20 * math.log10(80)}
    # thermal constant and thermal energy
    v["thermal"] = {"kT_body_J": K_B * T_BODY, "kT_room_J": K_B * T_ROOM, "fourKT_body_J": 4 * K_B * T_BODY,
                    "johnsonForm_J": (2 * K_B * T_BODY / math.pi) * 2 * math.pi,
                    "constant_body": math.sqrt(4 * K_B * T_BODY * 1e6) * 1e6, "constant_room": math.sqrt(4 * K_B * T_ROOM * 1e6) * 1e6,
                    "1MOhm_10kHz_body": math.sqrt(4 * K_B * T_BODY * 1e6 * 1e4) * 1e6, "1MOhm_10kHz_room": math.sqrt(4 * K_B * T_ROOM * 1e6 * 1e4) * 1e6,
                    "halfMOhm_10kHz_body": math.sqrt(4 * K_B * T_BODY * 0.5e6 * 1e4) * 1e6, "halfMOhm_10kHz_room": math.sqrt(4 * K_B * T_ROOM * 0.5e6 * 1e4) * 1e6,
                    "1kOhm_1Hz_nV": math.sqrt(4 * K_B * T_BODY * 1e3) * 1e9,
                    "10kOhm_1to40Hz_uV": math.sqrt(4 * K_B * T_BODY * 10e3 * 39) * 1e6}
    # ratios the range chart draws
    v["ratios"] = {"offsetOverSpike": 0.4 / 100e-6, "offsetOverWindow": 0.4 / 5e-3}
    # one count of a converter
    v["count_uV"] = 20e-3 / 2 ** 16 * 1e6
    # the datasheet's table
    rows = []
    for bandwidth, printed in SHEET_TABLE:
        computed, in_all, each = allowed_resistor(0.10, bandwidth)
        rows.append({"bandwidth": bandwidth, "computed": computed, "standard": largest_standard_below(computed), "printed": printed})
    v["sheet"] = {"addedInAll_uV": in_all * 1e6, "addedEach_uV": each * 1e6, "rows": rows}
    return v


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    v = values()
    p = v["products"]
    print("Ohm's law, V = I x R")
    print(f"  1 pA through 1 GOhm   = {p['1pA_1GOhm_mV']:.1f} mV")
    print(f"  5 nA through 1 MOhm   = {p['5nA_1MOhm_mV']:.1f} mV")
    print(f"  20 pA through 100 MOhm = {p['20pA_100MOhm_mV']:.1f} mV")
    print("Two in a row add; two side by side add as reciprocals")
    print(f"  1.2 MOhm then 13.3 MOhm      = {v['row']['ohm'] / 1e6:.1f} MOhm")
    print(f"  100 MOhm beside 13.3 MOhm    = {v['side']['ohm'] / 1e6:.2f} MOhm")
    c = v["charge"]
    print("A capacitor, Q = C x V and I = C x (change of V per second)")
    print(f"  12 pF at 100 uV holds        {c['12pF_100uV_fC']:.1f} fC")
    print(f"  1 pF at 1 V holds            {c['1pF_1V_pC']:.0f} pC;  1 nA for 1 ms carries {c['1nA_1ms_pC']:.0f} pC")
    print(f"  12 pF changing 100 uV per ms takes {c['12pF_100uV_per_ms_pA']:.1f} pA")
    r = v["rc"]
    print("The step through R then C: time constant R x C")
    print(f"  1.2 MOhm x 12 pF = {r['tau_us']:.1f} us; corner 1/(2 pi R C) = {r['corner_Hz']:.0f} Hz")
    print("  share of the step reached after 1, 2, 3, 5 time constants: " + ", ".join(f"{100 * r['after'][k]:.1f} %" for k in ("1", "2", "3", "5")))
    print(f"  a 100 uV step stands at {r['step_uV_at_tau']:.1f} uV after {r['tau_us']:.1f} us and has 95 % after {r['three_tau_us']:.1f} us")
    k = v["capacitor"]
    print(f"12 pF frequency by frequency: {k['10Hz_MOhm']:.0f} MOhm at 10 Hz, {k['1kHz_MOhm']:.2f} MOhm at 1 kHz (datasheet prints 1300 and 13)")
    d = v["decibel"]
    print(f"Decibels: 20 dB = {d['20']:.0f}, 6 dB = {d['6']:.3f}, 82 dB = {d['82']:.0f}, 90 dB = {d['90']:.0f}; 4000 to 1 = {d['ratio4000_dB']:.1f} dB, 80 to 1 = {d['ratio80_dB']:.1f} dB")
    t = v["thermal"]
    print(f"k_B T_K at 37 C = {t['kT_body_J']:.4e} J, at 25 C = {t['kT_room_J']:.4e} J (datasheet prints 4.12e-21 J)")
    print(f"Johnson's form (2 k_B T_K / pi) x 2 pi = {t['johnsonForm_J']:.6e} J = 4 k_B T_K = {t['fourKT_body_J']:.6e} J")
    print(f"thermal constant: {t['constant_body']:.4f} uV per sqrt(MOhm Hz) at 37 C, {t['constant_room']:.4f} at 25 C")
    print(f"  1 MOhm over 10 kHz:   {t['1MOhm_10kHz_body']:.2f} uV rms at 37 C, {t['1MOhm_10kHz_room']:.2f} at 25 C")
    print(f"  0.5 MOhm over 10 kHz: {t['halfMOhm_10kHz_body']:.2f} uV rms at 37 C, {t['halfMOhm_10kHz_room']:.2f} at 25 C")
    print(f"  1 kOhm over 1 Hz: {t['1kOhm_1Hz_nV']:.2f} nV rms;  10 kOhm over 1 to 40 Hz: {t['10kOhm_1to40Hz_uV']:.4f} uV rms")
    print(f"0.4 V over 100 uV = {v['ratios']['offsetOverSpike']:.0f}; 0.4 V over 5 mV = {v['ratios']['offsetOverWindow']:.0f}")
    print(f"one count of 16 bits over +-10 mV = {v['count_uV']:.4f} uV")
    s = v["sheet"]
    print(f"The datasheet's table: 10 % over 2.4 uV rms allows {s['addedInAll_uV']:.4f} uV in all, {s['addedEach_uV']:.4f} uV per resistor")
    for row in s["rows"]:
        print(f"  {row['bandwidth']:>6} Hz  computed {row['computed'] / 1e3:7.2f} kOhm  standard value below {row['standard'] / 1e3:6.1f} kOhm  printed {row['printed'] / 1e3:6.1f} kOhm")
