"""Ties every number the page prints in its prose to the programs' saved results.

    python -B docs/teaching/skill-conformance-review/sampling-aliasing-and-quantization-in-neural-recordings/check_claims.py [page-text.txt]

The page text is the rendered text of the built page (check_page.mjs writes it in "text" mode).
Each claim names a few words of its sentence and the value that must follow within a short
distance; the value is recomputed here from public/learn-code/neuro-sampling/*.json, not read from
the page's own code. Bounds ("at most") are checked unrounded. Exits 1 on any mismatch.
Writes nothing."""
import json
import math
import os
import sys

sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", "..", ".."))
P = os.path.join(ROOT, "public", "learn-code", "neuro-sampling")
text_path = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "rendered-page.txt")
page = " ".join(open(text_path, encoding="utf-8").read().split())

R = json.load(open(os.path.join(P, "results.json"), encoding="utf-8"))["summary"]
FD = json.load(open(os.path.join(P, "fold.json"), encoding="utf-8"))
SP = json.load(open(os.path.join(P, "spike_sampling.json"), encoding="utf-8"))
Q = json.load(open(os.path.join(P, "quantize.json"), encoding="utf-8"))
G = R["groups"]
sys.path.insert(0, P)
import quantize  # noqa: E402  (its main is guarded; importing writes nothing)
PRACTICE = open(os.path.join(HERE, "check_practice.stdout.txt"), encoding="utf-8").read()
MOD, MID, NAR = "module's range, 0.33 ms or more", "0.25 to 0.33 ms", "narrower than 0.25 ms"


def fx(v, d):
    s = f"{v:.{d}f}"
    return s.replace("-", "−")


def sg(v, d=3):
    if abs(v) < 0.5 * 10 ** -d:
        return f"{0:.{d}f}"
    return ("−" if v < 0 else "+") + f"{abs(v):.{d}f}"


def end(v, d=3):
    # an interval end that would round to zero keeps one more decimal, so its sign stays readable
    return sg(v, d + 1) if v != 0 and abs(v) < 0.5 * 10 ** -d else sg(v, d)


def iv(x, d=3):
    return f"{end(x['mean'], d)} [{end(x['low'], d)}, {end(x['high'], d)}]"


def d(g, arm):
    return G[g][arm]["common_shared"]["diff"]


fails, count = [], 0


def claim(context, value, reach=260):
    global count
    count += 1
    i = page.find(context)
    if i < 0:
        fails.append(f"context not found: {context!r}")
        return
    window = page[i:i + len(context) + reach]
    if value not in window:
        fails.append(f"{context!r}: expected {value!r} in {window[len(context):len(context) + 160]!r}")


ttp35 = SP["rule"]["0.35|0.25"]["ttp"]
# opening
claim("whose narrowest trough-to-peak is", f"{ttp35:.2f} ms")
claim("the rule asks for", f"{4.3 / ttp35:.1f} thousand per second")
claim("10,000 per second cost those cells only", fx(-d(MOD, "10k")["mean"], 3))
claim("Narrower spikes, which we add as an extension, lost", fx(-d(NAR, "10k")["mean"], 3))
claim("the 2× rule, still lost", fx(-d(NAR, "12k")["mean"], 3))
# sections 1, 3, 4
way, per = FD["clock"]["55"]
assert way == "backward"
claim("the hand creeps backwards, one turn in", f"{round(per / 60)} minutes")
claim("A 31 kHz tone sampled 30,000 times a second is seen at", f"{FD['tones'][1][2] / 1000:g} kHz")
claim("A third-order Butterworth filter has gain", f"{FD['gains']['2.0']:.3f} at twice the corner and {FD['gains']['3.0']:.3f} at three times", reach=200)
claim("is three times the corner and passes", f"{FD['gains']['f_s/4']['fold']:.3f} of its size")
claim("With the corner at 0.4 of the rate it passes", f"{FD['gains']['0.4 f_s']['fold']:.3f}")
F = R["floors"]
claim("removing the filter raised the floor by", f"{100 * F['saline']['rise']['mean']:.0f} %")
claim("In tissue it raised it by", f"{100 * F['tissue']['rise']['mean']:.1f} %")
claim("and by", f"{100 * F['narrow hash']['rise']['mean']:.1f} % when we built the hash from narrower cells", reach=80)
# section 5
iso = SP["table"]["0.35|10000"]
claim("the module’s narrowest spike keeps", f"{iso['kept']:.3f} of its depth")
claim("the deepest sample shows only", f"{iso['raw']:.3f} of the filtered trough, up to {iso['raw_us']:.1f} µs")
claim("interpolating band-limited samples recovers the filtered trough to", f"{iso['interp']:.3f}")
claim("For finding spikes in a noisy trace it helps much less, as section 6 shows: the narrowest spikes lost", f"{-d(NAR, '10k interpolated')['mean']:.3f} at 10,000 per second interpolated three times, against {-d(NAR, '15k')['mean']:.3f} at 15,000 and {-d(NAR, '20k')['mean']:.3f} at 20,000")
claim("interpolation of the narrowest extension spike reaches only", f"{SP['table']['0.2|10000|none']['interp']:.3f}")
prods = [SP["rule"][k]["r95"] / 1000 * SP["rule"][k]["ttp"] for k in SP["rule"] if k.endswith("|0.25")]
claim("Rate times trough-to-peak came out almost constant, between", f"{math.floor(min(prods) * 100) / 100:.2f} and {math.ceil(max(prods) * 100) / 100:.2f}")
assert max(prods) <= 4.3 and max(SP["rule"][k]["r95"] / 1000 * SP["rule"][k]["ttp"] for k in SP["rule"] if k.endswith("|0.4")) <= 2.8
# section 6
claim("cells in its range lost", f"{-d(MOD, '10k')['mean']:.3f} of the spikes found, interval {iv(d(MOD, '10k'))}")
assert d(MOD, "10k")["high"] < 0
r75 = G[MOD]["7.5k"]["own_own"]["diff"]
claim("At 7,500 per second, which cannot hold the common band, the module’s cells lost", f"{-r75['mean']:.3f}, interval {iv(r75)}, in a band of 300–3375 Hz")
assert -d(MOD, "10k")["mean"] <= 0.02
claim("Spikes narrower than 0.25 ms lost", f"{-d(NAR, '10k')['mean']:.3f} at 10,000 and {-d(NAR, '15k')['mean']:.3f} at 15,000")
claim("The 2× rule’s 12,000 per second, twice a 6 kHz band, lost", f"{-d(NAR, '12k')['mean']:.3f}")
claim("cells whose rate met the rule lost", f"{R['rule']['met']['mean']:.3f} on average ({R['rule']['met']['n']} cells and rates)")
claim("fell short of it by more than a quarter lost", f"{R['rule']['unmet']['mean']:.3f} ({R['rule']['unmet']['n']})")
claim("gave back", f"{G[NAR]['corner trade at 10k']['mean']:.3f} of the narrowest cells’ spikes at 10,000 per second, interval {iv(G[NAR]['corner trade at 10k'])}")
claim("It invented no false detections that we could count (about", f"{R['other']['10k no filter']['mean']:.2f} per second")
claim("Interpolating the 10,000-per-second samples three times before the detector gained little", f"({iv(d(NAR, '10k interpolated'))} against {iv(d(NAR, '10k'))})")
# section 7
claim("so its span at the electrode is 0.195 µV × 2¹⁶ =", f"{FD['intan']['span_mV']:.2f} mV")
claim("With no noise, the error of a slow sine of three steps is", f"{Q['sine']['0.0'][0]:.3f} times")
claim("and correlated with the sine (", f"{sg(Q['sine']['0.0'][1])}")
claim("With noise of half a step in front of the converter the error is", f"{Q['sine']['0.5'][0]:.3f} times the formula and its correlation {sg(Q['sine']['0.5'][1], 4)}")
claim("one average of 10,000 trials is typically off by", f"{Q['avg']['0.5'][3]:.3f} of the response’s size (r.m.s.")
claim("and the expected average itself by only", f"{quantize.averaged(0.5, math.inf)[1]:.3f}")
# section 8
claim("A step equal to the floor raises it by", f"{100 * (Q['floor']['1.0|1.0'] - 1):.2f} %")
claim("against a floor of 10 µV by", f"{100 * (Q['floor']['10.0|0.195'] / 10 - 1):.3f} %")
T = R["thresholds"]
claim("At 10 bits the threshold rose by", f"{100 * T['10 bits']['relative']['mean']:.1f} %")
claim("At 9 bits it fell by", f"{-100 * T['9 bits']['relative']['mean']:.1f} %")
claim("and the module’s cells were found more often (", f"{G[MOD]['bits']['9 bits']['own_hits']['mean']:.3f} against {G[MOD]['30k']['own_own']['hits']['mean']:.3f}")
claim("together with more detections of nothing (", f"{T['9 bits']['other']['mean']:.2f} against {R['reference_other_own']['mean']:.2f} per second")
claim("At 8 bits it fell by", f"{-100 * T['8 bits']['relative']['mean']:.1f} % and the detector made {T['8 bits']['other']['mean']:.1f} false detections per second")
claim("Line 8 had asked for a fall of at least 15 % at 9 bits; it was", f"{-100 * T['9 bits']['relative']['mean']:.1f} %, so line 8 failed")
assert not [l for l in R["lines"] if l["line"] == "L8"][0]["passed"]
claim("At a step of exactly twice the floor the sweep below gives", f"−{-100 * R['sweep']['2.0']['mean']:.1f} %, a little more than the {-100 * T['9 bits']['relative']['mean']:.1f} %")
claim("this world’s floor in the detector’s band is", f"{R['sweep_floor']['mean']:.1f} µV")
low = max(abs(R["sweep"][r]["mean"]) for r in ("0.25", "0.5", "1.0"))
i = page.find("Up to a step equal to the floor the threshold moved by at most ")
printed = float(page[i + len("Up to a step equal to the floor the threshold moved by at most "):].split(" ")[0])
count += 1
if not (100 * low <= printed):
    fails.append(f"bound: at most {printed} % but the value is {100 * low}")
assert all(R["sweep"][r]["mean"] < -0.10 for r in ("2.0", "3.0"))
# sections 9, 10
claim("a span of ±1.6 mV with 10 bits clipped", f"{100 * T['10 bits +-1.6 mV']['clipped']['mean']:.2f} % of the samples and lost {-R['span_diff']['mean']:.3f} of the module’s spikes")
claim("against ±6.4 mV with the same bits, interval", iv(R["span_diff"]))
Fi = R["field"]
claim("Dropping samples carried", f"{Fi['1-30']['ratio']['mean']:.2f} and {Fi['30-100']['ratio']['mean']:.2f} times as much")
claim("into 1–30 and 30–100 Hz, but only", f"{Fi['100-300']['ratio']['mean']:.2f} times as much into 100–300 Hz", reach=60)
claim("filtering first still leaves", f"{Fi['100-300']['filtered']['mean']:.2f} µV r.m.s. of it against {Fi['100-300']['dropped']['mean']:.2f} without")
assert not [l for l in R["lines"] if l["line"] == "L13"][0]["passed"]
# section 11, closing table
claim("finding narrow spikes: 15,000 lost", f"{-d(NAR, '15k')['mean']:.3f} and 20,000 lost {-d(NAR, '20k')['mean']:.3f} of the narrowest, against {-d(NAR, '10k interpolated')['mean']:.3f} at 10,000 interpolated")
claim("interpolating the 10,000-per-second samples already recovers the filtered trough to", f"{SP['table']['0.35|10000']['interp']:.3f}")
claim("no filter at 10,000 lost", f"{-d(NAR, '10k no filter')['mean']:.3f} of the narrowest spikes against {-d(NAR, '10k')['mean']:.3f} with it ({-d(MOD, '10k no filter')['mean']:.3f} against {-d(MOD, '10k')['mean']:.3f} in the module’s range), and the floor rose {100 * F['tissue']['rise']['mean']:.1f} %")
claim("flat noise, as in salt water (", f"+{100 * F['saline']['rise']['mean']:.0f} %)")
claim("raised the floor only", f"{100 * F['tissue']['rise']['mean']:.1f} % (seen after the run, cause untested)")
# section 12 and the run
claim("So two neighbouring channels are read", f"{FD['intan']['per_channel_s'] * 1e6:.3f} µs apart")
claim("The run took", f"{round(R['process_seconds'])} seconds of processor time")
failed = [l["line"] for l in R["lines"] if not l["passed"]]
claim("Eleven lines passed;", " and ".join(failed) + " failed")
assert len(failed) == 2
# readiness repeats
claim("for finding spikes, 10,000 interpolated lost", f"{-d(NAR, '10k interpolated')['mean']:.3f} of the narrowest, 15,000 lost {-d(NAR, '15k')['mean']:.3f} and 20,000 lost {-d(NAR, '20k')['mean']:.3f}")
# practice 7's solution, against check_practice.py's own run of the edit it asks for
p7 = [l for l in PRACTICE.splitlines() if l.startswith("7.")]
assert len(p7) == 2 and "10.888, without 11.365 uV (+4.4 %)" in p7[1] and "(+1.1 %)" in p7[0]
claim("With 6 µV of amplifier noise world 801’s floor rose from", "10.89 to 11.37 µV, by 4.4 %, against 1.1 % in the same world at 2.4 µV")
claim("predicted which cells lose spikes when the rate drops (", f"{R['rule']['met']['mean']:.3f} lost where met, {R['rule']['unmet']['mean']:.3f} where missed")

# full pass (29 Dec 2026): Sukman & Stark 2022 Table 1 widths, restored, and the width rule applied to them
claim("had a median trough-to-peak of 0.29 ms (middle half 0.25 to 0.35 ms) and pyramidal cells", "0.77 ms [source: Sukman & Stark 2022, Table 1]")
claim("By the width rule that asks for", f"{4.3 / 0.29:.1f} thousand samples per second to keep the median PV cell, {4.3 / 0.25:.1f} thousand to keep PV cells down to 0.25 ms, and {4.3 / 0.77:.1f} thousand for the median pyramidal cell")
claim("for mouse PV interneurons, median 0.29 ms (Sukman & Stark 2022), it asks", f"{4.3 / 0.29:.1f} thousand per second")
# Jun et al. 2017: the field band is the paper's, the datasheet keeps its own
claim("each channel is split into a spike band and a field band (", "0.5–1000 Hz in that first paper)")
claim("a field band of 0.5–500 Hz at 2,500 [source: imec Neuropixels 1.0 datasheet", "")
count += 1
if "a paper we could not read" in page or "which we could not source" in page:
    fails.append("a withdrawn 'could not read / could not source' note is still on the page")

count += 1
if page.count("[source]") != 1:
    fails.append(f"bare [source] tags outside the legend: {page.count('[source]') - 1}")
# tables: every row of the rate table, the bits table, the field table
for arm in ("20k", "15k", "12k", "10k", "10k no filter", "10k interpolated"):
    count += 1
    row = " ".join(iv(d(g, arm)) for g in (MOD, MID, NAR))
    if not all(iv(d(g, arm)) in page for g in (MOD, MID, NAR)):
        fails.append(f"rate table row {arm}: {row}")
for b in ("1-30", "30-100", "100-300"):
    count += 1
    if f"{Fi[b]['ratio']['mean']:.2f} [{Fi[b]['ratio']['low']:.2f}, {Fi[b]['ratio']['high']:.2f}]" not in page:
        fails.append(f"field table {b}")

print(f"{count} claims checked against the page; {len(fails)} failed")
for f in fails:
    print("  FAIL", f)
sys.exit(1 if fails else 0)
