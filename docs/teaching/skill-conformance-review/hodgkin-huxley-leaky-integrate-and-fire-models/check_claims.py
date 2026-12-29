"""Ties the computed numbers of the lesson Hodgkin-Huxley & Leaky Integrate-and-Fire Models to their
sentences. Reads the saved runs in public/learn-code/firing/ (never a scratch folder) and the
rendered text of the built page (rendered-page.txt in this folder, saved from the browser),
recomputes each number from the raw values, rounds once as the page does, and looks for the
sentence fragment. Also checks the statements the page makes about the results. Exit status 1 on
any failure. Writes nothing. Run: python check_claims.py"""
import json
import math
import os
import re
import sys

sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.abspath(__file__))
PUB = os.path.join(HERE, "..", "..", "..", "..", "public", "learn-code", "firing")
load = lambda n: json.load(open(os.path.join(PUB, n), encoding="utf-8"))
J, D = load("judge.json"), load("demos.json")
FS, FW = load("finals-S-steady.json"), load("finals-W-steady.json")
FIVE = "none of the five simple rules (ignore the shunt, the two divisions, subtract at the mark, subtract at the mean voltage)"
page = re.sub(r"\s+", " ", open(os.path.join(HERE, "rendered-page.txt"), encoding="utf-8").read())
fails = []


def f(v, d=1):
    return f"{v:.{d}f}".replace("-", "−")


def need(fragment, why):
    if fragment not in page:
        fails.append(f"missing: {why}: “{fragment}”")


def true(ok, why):
    if not ok:
        fails.append(f"false: {why}")


K = ["0.7", "1.4", "2.8"]
sh = lambda m, c, k: J[f"{m}-{c}"]["shunts"][k]
rule = lambda m, c, k, n: sh(m, c, k)["rules"][n][0]
form = lambda m, c, k, n: sh(m, c, k)["forms"][n][0]
best = lambda m, c, k: min(form(m, c, k, "divide_current"), form(m, c, k, "divide_rate"))
span = lambda vals: f"{f(min(vals))} to {f(max(vals))}"
three = lambda fn, d=1: ", ".join(f(fn(k), d) for k in K)
both = lambda fn: [fn(m, k) for m in "SW" for k in K]

# ---- the answer's numbers (opening, section 10, readiness)
shift_span = span(both(lambda m, k: form(m, "steady", k, "shift")))
div_span = span(both(lambda m, k: best(m, "steady", k)))
need(f"misses the shunted one by {shift_span} Hz (root mean square), the best division by {div_span} Hz", "in brief: forms")
need(f"the best shift missed by {shift_span} Hz, the best division by {div_span} Hz", "answer: forms")
ign = span(both(lambda m, k: rule(m, "steady", k, "ignore the shunt")))
dv = span(both(lambda m, k: min(rule(m, "steady", k, "divide the current"), rule(m, "steady", k, "divide the rate"))))
need(f"Ignore the shunt: wrong by {ign} Hz", "opening: ignore")
need(f"wrong by {dv} Hz at its better form", "opening: divide")
need(f"ignoring the shunt by {ign} Hz", "answer: ignore")
iv = three(lambda k: rule("W", "steady", k, "the I-V rule"))
need(f"within {iv} Hz at shunts of 0.7, 1.4 and 2.8 times the leak", "in brief: I-V rule")
need(f"was best ({iv} Hz)", "answer: I-V rule")
need(f"the I–V rule best in the one class I model ({iv} Hz)", "readiness: I-V rule")
told = ["ignore the shunt", "divide the current", "divide the rate", "subtract at the mark", "subtract at the mean voltage"]
best_told = lambda k: min(rule("S", "steady", k, n) for n in told)
need(f"{FIVE} came within {three(best_told)} Hz of it at the three shunts", "in brief: squid five rules")
need(f"{FIVE} came within {three(best_told)} Hz, and a fitted integrator", "answer: squid five rules")
true("came within 17.7 Hz" not in page and "no rule told only" not in page, "the withdrawn sentence is gone")
need(f"the best of them missed by {three(best_told)} Hz", "section 5 squid best told")
need(f"best on the squid set at the two smaller shunts ({f(rule('S', 'steady', '0.7', 'LIF fitted'))} and {f(rule('S', 'steady', '1.4', 'LIF fitted'))} Hz, with its fitted reset on the edge of its search", "LIF squid")
need(f"worse than dividing at the largest ({f(rule('S', 'steady', '2.8', 'LIF fitted'))} against {f(rule('S', 'steady', '2.8', 'divide the rate'))})", "LIF squid 2.8")
need(f"worse than the I–V rule at every shunt ({three(lambda k: rule('W', 'steady', k, 'LIF fitted'))} Hz)", "LIF interneuron")
# claims about orderings
true(all(form(m, "steady", k, "shift") < best(m, "steady", k) for m in "SW" for k in K), "a shift fits better than either division everywhere (steady)")
true(all(rule("W", "steady", k, "the I-V rule") < min(rule("W", "steady", k, n) for n in told + ["LIF fitted"]) for k in K), "I-V rule best rule on the interneuron at every shunt")
true(all(rule("S", "steady", k, "LIF fitted") < best_told(k) for k in ("0.7", "1.4")) and rule("S", "steady", "2.8", "LIF fitted") > rule("S", "steady", "2.8", "divide the rate"), "LIF best on squid at two smaller shunts, worse than dividing at 2.8")
true(all(form("S", "noise4", k, "divide_rate") < form("S", "noise4", k, "shift") for k in K), "squid with 4 mV noise: division of the rate beats any shift")
true(all(form("W", "noise4", k, "shift") < best("W", "noise4", k) for k in K), "interneuron with noise stays a shift")
true(all(rule("W", "noise4", k, "the I-V rule") < min(rule("W", "noise4", k, n) for n in told + ["LIF fitted"]) for k in K), "I-V rule stays best with noise")
true(rule("W", "steady", "0.7", "subtract at the mean voltage") > rule("W", "steady", "0.7", "ignore the shunt") and rule("W", "steady", "1.4", "subtract at the mean voltage") > rule("W", "steady", "1.4", "ignore the shunt"), "mean-voltage rule worse than ignoring at the two smaller shunts")
true(all(sh("W", "steady", k)["lif_own_forms"]["shift"][0] < min(sh("W", "steady", k)["lif_own_forms"]["divide_current"][0], sh("W", "steady", k)["lif_own_forms"]["divide_rate"][0]) for k in K), "integrator's own curves closer to a shift")
# lines as printed
for k, v in J["lines"].items():
    true(isinstance(v, bool), f"line {k} judged")
need(f"L1 (a shift beats division by half, steady) {'passed' if J['lines']['L1'] else 'failed'}", "L1 printed")
need(f"L6 (half step) {'passed' if J['lines']['L6'] else 'failed'}", "L6 printed")
ratio = form("W", "steady", "2.8", "shift") / best("W", "steady", "2.8")
need(f"where the ratio is {f(ratio, 3)}", "L1 failing ratio")
need(f"ahead of dividing the current by only {f(rule('W', 'steady', '2.8', 'divide the current') - rule('W', 'steady', '2.8', 'the I-V rule'))} Hz", "L3 margin")
# ---- demonstrations
S, S18, W = D["squid"], D["squid18"], D["interneuron"]
need(f"{f(S['Q_Na'], 0)} nC/cm² of sodium enter", "Q_Na")
need(f"= {f(S['capacitive_minimum'], 0)} nC/cm², the capacitive minimum", "capacitive minimum")
need(f"{f(S['ratio'], 1)} against 11.2 times at 6.3 °C ({round(100 * (S['ratio'] / 11.2 - 1))} % higher)", "Sengupta 6.3")
need(f"{f(S18['Q_Na'], 0)} against 331 nC/cm² at 18 °C ({round(100 * (S18['Q_Na'] / 331 - 1))} % higher)", "Sengupta 18")
need(f"only {f(W['ratio'], 2)} times [ours]", "interneuron ratio")
need(f"{f(100 * S['overlap_share'], 0)} % of the sodium enters", "overlap share")
need(f"Peak: {f(S['peak'], 1)} mV at {f(S['t_peak'], 2)} ms", "peak")
need(f"V reaches {f(S['undershoot'], 1)} mV at {f(S['t_undershoot'], 1)} ms", "undershoot")
need(f"The spike is {f(S['width_minus20'], 2)} ms wide", "width")
th = D["threshold"]
need(f"{f(th[0]['charge'], 2)} nC/cm² at {th[0]['duration']:g} ms and {f(th[2]['charge'], 2)} at {th[2]['duration']:g} ms", "threshold charges")
need(f"{f(th[-1]['current'], 2)} µA/cm² for {th[-1]['duration']:g} ms makes one spike", "long threshold")
OP = D["onset_protocols"]
need(f"it first fires at {f(OP['step_from_rest_first_firing'], 2)} µA/cm²", "fine onset")
need(f"it kept firing from {f(OP['from_firing_lowest_firing'], 2)} µA/cm²", "other protocol")
true(abs(OP["step_from_rest_first_firing"] - OP["from_firing_lowest_firing"]) < 0.051, "the two protocols agree within 0.05")
need(f"a local peak of {f(W['knee']['current'], 3)} µA/cm² at {f(W['knee']['voltage'], 2)} mV", "knee")
true(S["knee"] is None, "squid set has no knee")
I = FS["I"]; r0 = FS["rate"][0]; i = next(j for j, r in enumerate(r0) if r > 0)
need(f"is silent at {f(I[i - 1], 2)} µA/cm² and fires at {f(r0[i], 1)} Hz at {f(I[i], 2)} µA/cm²", "squid onset on grid")
IW = FW["I"]; w0 = FW["rate"][0]; j = next(k for k, r in enumerate(w0) if r > 0)
need(f"is silent at {f(IW[j - 1], 3)} and fires at {f(w0[j], 1)} Hz at {f(IW[j], 3)} µA/cm²", "interneuron onset on grid")
sp = D["second_pulse"]["squid"]["rows"]
need(f"after {sp[3]['gap']:g} ms it needs {f(sp[3]['relative'], 2)} times", "second pulse 6")
true(all(r["relative"] is None for r in sp[:3]) and sp[3]["relative"] is not None, "no second spike within 5 ms at 6.3 C")
need(f"settles at {f(D['adapt_adapting']['rate'][20], 1)} Hz instead of {f(D['adapt_plain']['rate'][20], 1)} Hz", "adaptation")
need(f"returns “{D['zero_over_zero']['naive']}”", "0/0")
# ---- checks of the simulation
H = J["half_step"]
need(f"({f(H['W']['max_rate_change'], 2)} Hz), which moved a rule’s error by up to {f(H['W']['max_error_change'], 3)} Hz", "half step")
true(H["S"]["max_rate_change"] == 0 and all(H["S"]["order_unchanged"] + H["W"]["order_unchanged"]), "half step: squid unchanged, no ranking changed")
gap = max(J["lif_exact_gap"].values())
need(f"stay within {f(gap, 2)} Hz of the formula", "L7 gap")
lib = open(os.path.join(PUB, "library_route.stdout.txt"), encoding="utf-8").read()
nums = re.findall(r"peak (\S+) mV at \S+ ms, sodium in (\S+) nC", lib)
need(f"a peak of {nums[0][0]} mV and {nums[0][1]} nC/cm² of sodium, against our {nums[1][0]} mV and {nums[1][1]}", "library route")
cpu = J["cpu_s_finals"] / 60, D["cpu_s"] / 60
need(f"used {f(cpu[0], 1)} processor minutes and the figures program {f(cpu[1], 1)}: {f(cpu[0] + cpu[1], 1)} in all", "budget")
true(cpu[0] + cpu[1] > 20, "the page says the total passed 20")
# ---- closure round 1
tr = D["squid"]["trace"]; V = tr["V"]; ip = V.index(max(V))
kf = next(i for i in range(ip + 1, len(V)) if V[i - 1] > 0 and V[i] <= 0)
need(f"h = {f(tr['h'][kf], 2)} when V passes 0 mV on the way down", "fall h")
need(f"({f(tr['IK'][kf], 0)} against {f(-tr['INa'][kf], 0)} µA/cm² inward)", "fall currents")
true(tr["IK"][kf] > -tr["INa"][kf] > 0, "at the falling moment sodium still enters and potassium leaves faster")
lif = FS["lif"]
need(f"reset at {f(lif['Vreset'], 2)} mV, within {f(lif['Vreset'] - lif['bounds'][0][2], 2)} mV of the lower end of its search ({f(lif['bounds'][0][2], 1)} mV)", "fit at bound")
true(lif["Vreset"] - lif["bounds"][0][2] < 0.2, "the squid fit sits within 0.2 mV of the bound")
g = FW["gc"][2]; idx = [i for i, r in enumerate(FW["rate"][2]) if r > 0]
A = [g * (FW["mean_V"][2][i] - FW["rest"]) for i in idx]; Rr = [FW["rate"][2][i] for i in idx]
need(f"({f(FW['I'][idx[0]], 3)} to {f(FW['I'][idx[-1]], 3)} µA/cm², rates from {f(min(Rr), 1)} to {f(max(Rr), 1)} Hz), the average shunt current", "shunt average range")
need(f"stayed between {f(min(A), 2)} and {f(max(A), 2)} µA/cm² [ours]", "shunt average values")
# Sengupta et al. 2010 at 18 °C, as read on 29 Dec 2026: 331 nC/cm2 is 3.85 times a capacitive load of 86 nC/cm2
need(f"“3.85 times the capacitive load of 86 nC cm−2” (about {round(100 * 86 / 331)} %)", "Sengupta 18 °C efficiency")
true(abs(331 / 86 - 3.85) < 0.005, "331 / 86 is the paper's 3.85")
need("“must be scaled with a Q10 of 3” for other temperatures [source: Hodgkin and Huxley 1952, p. 519]", "Q10 from the 1952 paper")
need("[source: Wang and Buzsáki 1996, Materials and Methods; the same values as Brian 2’s example]", "interneuron parameters cited to the paper")
true("not used here; their numbers reach this page only" not in page, 'the withdrawn "1952 papers not used" note is gone')
true(page.count("[source]") == 1, "no bare [source] tag outside the legend")
true("about 24 %" not in page, 'the withdrawn "about 24 %" is gone')
need("The amplitude behind these loads is not stated in the text; the 20 µA/cm² they name is the current of their later optimisation runs.", "Sengupta amplitude attributed")
true("20 µA/cm2 constant current injection” [source]" not in page, "20 µA/cm² no longer given as the loads' protocol")
true("_" not in re.sub(r"solve_ivp|hodgkin_huxley|[A-Za-z0-9_.]+\.(py|txt|json|mjs|js)", "", page), "no raw underscore in the rendered text (file and code names aside)")
true(re.search(r"\b[gEtV]_(L|c|ref|reset|Na|K|m)\b", page) is None, "no symbol with a raw subscript underscore")
# ---- process words and local paths must not reach the page
for word in ("Users", "AppData", "coordinator", "reviewer", "manuscript", "undefined", "NaN"):
    true(word not in page, f"page holds “{word}”")

for x in fails:
    print(x)
print(f"{'FAILED' if fails else 'all passed'}: {len(fails)} problems")
sys.exit(1 if fails else 0)
