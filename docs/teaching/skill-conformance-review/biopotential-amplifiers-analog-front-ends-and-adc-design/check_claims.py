"""Ties the numbers the page prints in its prose and tables to the programs' saved output.

    python -B check_claims.py [page-text.txt]

The page text is the rendered text of the built page (check_page.mjs writes it in "text" mode;
rendered-page.txt in this folder is the copy kept with the record).  Each claim names a few words
of its sentence and the value that must follow within a short distance; the value is recomputed
here from public/learn-code/neuro-frontend/*.json and practice.stdout.txt, not read from the
page's own code.  Exits 1 on any mismatch.  Writes nothing."""
import json
import math
import os
import sys

sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", "..", ".."))
P = os.path.join(ROOT, "public", "learn-code", "neuro-frontend")
text_path = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "rendered-page.txt")
page = " ".join(open(text_path, encoding="utf-8").read().split())
FI = json.load(open(os.path.join(P, "finals.json"), encoding="utf-8"))
BU = json.load(open(os.path.join(P, "budget.json"), encoding="utf-8"))
S = FI["summary"]
PRACTICE = open(os.path.join(P, "practice.stdout.txt"), encoding="utf-8").read()
BENCH = json.load(open(os.path.join(P, "bench_check.json"), encoding="utf-8"))


def sg(v, d=3):
    return f"{0:.{d}f}" if abs(v) < 0.5 * 10 ** -d else ("−" if v < 0 else "+") + f"{abs(v):.{d}f}"


def m(arm, k="mean"):
    return S[arm]["module_shared"]["diff"][k]


def iv(arm):
    return f"{sg(m(arm))} [{sg(m(arm, 'low'))}, {sg(m(arm, 'high'))}]"


fails, count = [], 0


def table(caption, values, reach=4000):
    """Every value must appear after the table's caption, before the next table or heading."""
    global count
    i = page.find(caption)
    if i < 0:
        fails.append(f"caption not found: {caption!r}")
        return
    window = page[i:i + reach]
    for v in values:
        count += 1
        if v not in window:
            fails.append(f"table {caption[:40]!r}: {v!r} missing")


def claim(context, value, reach=320):
    """`value` must appear within `reach` characters after `context`."""
    global count
    count += 1
    i = page.find(context)
    if i < 0:
        fails.append(f"context not found: {context!r}")
        return
    if value not in page[i:i + len(context) + reach]:
        fails.append(f"{context!r}: expected {value!r} near: {page[i:i + len(context) + reach]!r}")


# opening and answer
claim("cost a chain coupled at 0.1 Hz", f"{-m('AC 0.1 Hz'):.3f}")
claim("the best case of a reset, brought that back to", sg(m("AC 0.1 Hz reset")))
claim("a span of ±50 mV,", sg(m("AC 0.1 Hz span 50 mV")))
claim("16 bits over ±200 mV (", sg(m("DC 200 mV 16 bits")))
claim("with 12 bits the detector fired", f"{S['DC 200 mV 12 bits']['other_own']['mean']:.1f}")
wire = BU["noise"]["table"]["300-5000|1.2 Mohm wire|none|INA128"]
claim("an amplifier quoted at 8 nV/√Hz makes", f"{wire['current']:.1f} µV")
claim("on a 1.2 MΩ wire,", f"{wire['current'] / wire['voltage']:.0f} times")
lines = {l["line"]: l for l in FI["lines"]}
failed = [k for k, l in lines.items() if not l["passed"]]
assert failed == ["L2", "L3", "L10"], failed
ev = [e for e in FI["events"] if e["f_l"] != 0.1 and not e["censored"] and e["rule"] > 0]
gaps = sorted(abs(e["sim"] - e["rule"]) / e["rule"] for e in ev)
claim("the recovery rule missed by more than 3 % on", f"{sum(g > 0.03 for g in gaps)} of {len(ev)}")
# section 3
for r in BU["cmrr"]["rows"]:
    claim(f"{r['dz'] / 1e6:.0f} MΩ" if r["dz"] >= 1e6 else f"{r['dz'] / 1e3:.0f} kΩ", f"{r['uv_per_v']:.1f} µV", reach=80)
claim("its input of 12 pF, which is", f"{BU['cmrr']['z_in_50'] / 1e6:.0f} MΩ")
# section 4
table("Noise referred to the electrode for a total gain of 192", [f"{r['sigma']:.2f}" for r in BU["stages"]["rows"]] + [f"{'+' if r['over'] >= 0 else '−'}{abs(100 * r['over']):.1f} %" for r in BU["stages"]["rows"]], reach=1500)
claim("whose own step error is", f"{BU['stages']['sigma_q_conv']:.2f} µV")
claim("to be within 1 % the first stage needs a gain of", f"{BU['stages']['within1']['5']:.1f}, {BU['stages']['within1']['20']:.1f} or {BU['stages']['within1']['100']:.1f}")
# section 5
fit = BU["noise"]["ina128_fit"]
claim("fit this model with", f"{fit['e_w']:.2f} nV/√Hz and a corner of {fit['f_fl']:.1f} Hz")
claim("its current noise with", f"{fit['i_w']:.3f} pA/√Hz and a corner of {fit['f_fl_i']:.0f} Hz")
claim("would be at most", f"{BU['noise']['shot'] * 1e15:.2f} fA/√Hz")
table("Noise over two bands for a white level", [f"{BU['flicker'][f + k]:.3f}" for f in ["0", "10", "100", "1000"] for k in ["|1-300", "|300-5000"]], reach=1200)
o = BU["noise"]["offsets"]["1.2 Mohm wire|INA128"]
claim("On the wire the INA128 puts at least", f"{o['lo_typ'] * 1e3:.3g} mV")
# section 6
claim("the thermal voltage", f"{BU['nef']['v_t'] * 1000:.1f} mV")
claim("each mark is a current our program computed:", f"{BU['nef']['rows'][0]['current_ua']:.2f} µA")
claim("for 2.4 µV at 2.02 over 7.5 kHz,", f"{BU['nef']['rows'][1]['current_ua']:.2f} µA")
claim("of its upper corner [source: Intan RHD2000 datasheet, page 22, page image],", f"{BU['nef']['intan_ua_at_7k5']:.1f} µA")
# section 7
table("Bits needed by the bits rule", [f"{BU['bits']['rows'][f'{f}|{mv}']:.2f}" for mv in [5, 100, 175, 400] for f in ["12.9", "10", "2.4"]], reach=1500)
# section 8
claim("so a corner at 10 Hz keeps only", f"{BU['highpass']['gain']['10']['1']:.3f}")
claim("holds the output at zero for 2.5/f", f"{BU['highpass']['reset_hold_s'] * 1000:.2f} ms")
# section 9
claim("Removing the offset at 0.1 Hz with nothing else lost", f"{-m('AC 0.1 Hz'):.3f}")
claim("that chain was clipped", f"{100 * S['AC 0.1 Hz']['clipped']['mean']:.1f} %")
claim("own threshold fell to", f"{S['AC 0.1 Hz']['threshold']['mean']:.1f} µV")
claim("on average, against", f"{S['reference']['threshold']['mean']:.1f} µV")
claim("At 1 Hz the loss was", f"{-m('AC 1 Hz'):.3f}, at 10 Hz {-m('AC 10 Hz'):.3f}")
claim("brought 0.1, 1 and 10 Hz to", f"{sg(m('AC 0.1 Hz reset'))}, {sg(m('AC 1 Hz reset'))} and {sg(m('AC 10 Hz reset'))}")
claim("triggered 10 ms late it still came to", sg(m("AC 0.1 Hz reset 10 ms late")))
claim("with a span of ±50 mV the chain clipped", f"{100 * S['AC 0.1 Hz span 50 mV']['clipped']['mean']:.2f} %")
claim("at ±20 mV, too little room, it lost", f"{-m('AC 0.1 Hz span 20 mV'):.3f}")
claim("At 14 bits (step", f"{100 * S['DC 200 mV 14 bits']['threshold_rel']['mean']:.1f} %")
claim("±100 mV, clipped", f"{100 * S['DC 100 mV 16 bits']['clipped']['mean']:.1f} %")
claim("It lost", f"{-m('AC 300 Hz'):.3f}")
claim("with almost no clipping, and", f"{-m('AC 300 Hz no jumps'):.3f}")
table("Ten worlds, four jumps per 10 s", [iv(a) for a in ["AC 0.1 Hz", "AC 1 Hz", "AC 10 Hz", "AC 300 Hz", "AC 0.1 Hz reset", "AC 0.1 Hz reset 10 ms late", "AC 0.1 Hz span 20 mV", "AC 0.1 Hz span 50 mV", "DC 200 mV 16 bits", "DC 200 mV 12 bits", "DC 400 mV 16 bits", "DC at the AC gain"]], reach=6000)
table("Depth of one spike’s trough", [f"{FI['template'][w][k]:.{d}f}" for w in ["0.35", "0.6", "0.9"] for k, d in [("ttp", 3), ("depth_ref", 1), ("depth_300", 1), ("ratio", 3)]], reach=1000)
table("The 300 Hz chain without jumps", [x for k, v in FI["width_loss"].items() for x in (k, str(v["cells"]), sg(v["mean"]))], reach=800)
claim("the median jump that recovered before the next one was within", f"{100 * gaps[len(gaps) // 2]:.2f} %")
claim("the largest by", f"{100 * gaps[-1]:.1f} %")
claim("At 0.1 Hz", f"{sum(e['censored'] for e in FI['events'])} of the jumps")
claim("In the final run it fell instead, by", f"{-100 * FI['floor_rise']['saline']['mean']:.1f} %, and at 14 bits to {FI['floors']['saline']['DC 200 mV 14 bits']['mean']:.1f} µV")
claim("moved the offset by a quarter and by half a step on worlds 3801 and 3802: at 16 bits the floor was",
      ", ".join(f"{BENCH[f'3801|16|{q}']['floor']:.3f}" for q in ["0.0", "0.25"]) + f" and {BENCH['3801|16|0.5']['floor']:.3f} µV in world 3801 ("
      + ", ".join(f"{BENCH[f'3802|16|{q}']['floor']:.3f}" for q in ["0.0", "0.25"]) + f" and {BENCH['3802|16|0.5']['floor']:.3f} in 3802), against {BENCH['3801|20|0.0']['floor']:.3f} µV at 20 bits")
assert all(abs(BENCH[f"{w}|20|{q}"]["floor"] - BENCH["3801|20|0.0"]["floor"]) < 0.0015 for w in [3801, 3802] for q in ["0.0", "0.25", "0.5"])
claim("raises the bench floor, by", f"{100 * (BENCH['3801|16|0.25']['floor'] / BENCH['3801|20|0.25']['floor'] - 1):.0f} % a quarter step off and {100 * (BENCH['3801|16|0.5']['floor'] / BENCH['3801|20|0.5']['floor'] - 1):.0f} % half a step off")
o3 = S["AC 300 Hz"]["module_own"]["diff"]
claim("at the 300 Hz chain’s own threshold", f"{sg(o3['mean'])} [{sg(o3['low'])}, {sg(o3['high'])}], and {sg(S['AC 300 Hz no jumps']['module_own']['diff']['mean'])} with no jumps")
claim("In tissue the same step changed the floor by", f"+{100 * FI['floor_rise']['tissue']['mean']:.2f} %")
# section 11
st = BU["settle"]
claim("so one channel has", f"{st['slot_us']:.3f} µs")
claim("So −68 dB needs", f"{st['rows']['68']:.2f} time constants")
claim("a neighbour at full scale,", f"{st['full_scale_mv']:.2f} mV, leaves {st['left_68']:.2f} µV")
claim("keeping a full-scale neighbour below a 12.9 µV floor needs", f"{st['isolation_db']:.1f} dB, {st['isolation_tau']:.2f} time constants")
claim("The run took", f"{round(FI['process_seconds'])} seconds")

# practice answers: each solution must hold the practice program's number
for ctx, shown, key in [("Two halvings: 200, 100, 50.", "Six seconds", "6.0 s"), ("so G₁ ≥ 45 ÷ (3 × 0.201) =", "74.6", "74.63"),
                        ("It needs", "14.07 bits", "bits needed 14.065"), ("The largest gain is 3 V ÷ 0.12 V =", "7.32 µV", "step there 7.32 uV"),
                        ("The current term is 120 nV/√Hz,", "9.52", "current 9.52"), ("τ = 0.318 s and ln(120/5) = 3.18, so", "1.01", "blind 1.0116"),
                        ("half of it 0.391 µs =", "28.3 dB", "crosstalk 28.3 dB"), ("The rule gives", "24.2 %", "rule 24.2 %"), ("NEF =", "2.83", "NEF 2.832")]:
    claim(ctx, shown, reach=200)
    count += 1
    if key not in PRACTICE:
        fails.append(f"practice output lacks {key!r} ({ctx})")

# no practice answer in the body (before the Practice heading)
body = page[:page.find("Practice The first seven")]
for answer in ["74.6", "14.07", "7.32 µV", "9.52 µV", "1.01 s", "28.3 dB", "154 µV", "24.2 %", "2.83", "25.6 µA", "51.4 µV", "5.83 µV"]:
    count += 1
    if answer in body:
        fails.append(f"practice answer {answer!r} appears in the body")

# full pass (Dec 2026): the AD620's page-1 figures and the arithmetic on them
ad_left = 10 ** (-100 / 20) * 1e6          # µV per volt left at 100 dB
chip_left = 10 ** (-82 / 20) * 1e6         # at the chip's 82 dB
for ctx, ok in [("100 dB leaves 10 µV per volt", abs(ad_left - 10) < 1e-9 and "10 µV left per volt [ours]" in page),
                ("eight times less than 82 dB", round(chip_left / ad_left) == 8 and "eight times less than the chip’s 82 dB" in page),
                ("AD620 page-1 values quoted", "at least 100 dB at a gain of 10" in page and "9 nV/√Hz at 1 kHz and 0.28 µV peak to peak over 0.1–10 Hz" in page)]:
    count += 1
    if not ok:
        fails.append(f"AD620: {ctx}")

# every reference entry links to its source (checked on the page source, not the rendered text)
import re
_src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "..", "src", "learn", "data", "topics", "neuro-frontend.jsx"), encoding="utf-8").read()
_refs = re.findall(r'<li id="ref-([a-z0-9]+)">(.*?)</li>', _src, re.S)
count += 1
if not (_refs and all('href="https://' in b for _, b in _refs) and set(re.findall(r'<Src id="([a-z0-9]+)"', _src)) <= {r for r, _ in _refs}):
    fails.append("reference entries: a source tag without an anchored entry, or an entry without a link")

print(f"{count} claims checked, {len(fails)} failed")
for f in fails:
    print("FAIL", f)
sys.exit(1 if fails else 0)
