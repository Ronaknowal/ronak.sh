"""Check every number the lesson prints against the raw runs that produced it.

Runs on a plain Windows console, writes nothing into the repository (the data module is
rebuilt into a temporary folder and compared), and needs no scratchpad: it reads
public/learn-code/plasticity/, the two data modules the page imports, and the page.

    python -B check_claims.py            exit code 0 if every claim holds
    python -B check_claims.py --break    the same checks on a data module with ONE digit
                                         changed: must end with exit code 1

Every "less than / within / about" sentence of the page is registered below with its
sentence and checked against the unrounded value.
"""
import io
import json
import math
import os
import re
import subprocess
import sys
import tempfile

import numpy as np

sys.stdout.reconfigure(encoding="utf-8")

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", "..", ".."))
CODE = os.path.join(ROOT, "public", "learn-code", "plasticity")
PAGE = os.path.join(ROOT, "src", "learn", "data", "topics", "plasticity.jsx")
RESULTS = os.path.join(ROOT, "src", "learn", "data", "plasticity-results.js")
SOURCES = os.path.join(ROOT, "src", "learn", "data", "plasticity-sources.js")
LABS = os.path.join(ROOT, "src", "learn", "components", "lesson-labs", "plasticity-reading-flow", "PlasticityLabs.jsx")
FIGS = os.path.join(ROOT, "src", "learn", "components", "lesson-labs", "plasticity-reading-flow", "PlasticityFigures.jsx")
BREAK = "--break" in sys.argv

failures = []
checks = 0


def check(name, ok, detail=""):
    global checks
    checks += 1
    if ok:
        print(f"  ok    {name}")
    else:
        print(f"  FAIL  {name}  {detail}")
        failures.append(name)


def read(path):
    return io.open(path, encoding="utf-8").read()


def module(text):
    return {m.group(1): json.loads(m.group(2)) for m in re.finditer(r"^export const (\w+) = (.*);$", text, re.M)}


def run(args):
    return subprocess.run([sys.executable, "-B", *args], capture_output=True, text=True, encoding="utf-8",
                          cwd=CODE, env={**os.environ, "OMP_NUM_THREADS": "1", "PYTHONIOENCODING": "utf-8"})


page, labs, figs, sources = read(PAGE), read(LABS), read(FIGS), read(SOURCES)
shipped = read(RESULTS)
if BREAK:
    # change one digit of the first mean of the offsets table: the checks below must notice
    m = re.search(r'(export const offsets = \[\{"allowance": 2\.0, "penalty": \{"d1": \{"mean": 0\.0)(\d)', shipped)
    shipped = shipped[:m.start(2)] + str((int(m.group(2)) + 1) % 10) + shipped[m.end(2):]
    print("--break: one digit of the data module was changed in memory; the run must fail\n")
R = module(shipped)

# ------------------------------------------------------------ programs and their saved output
print("The programs give what the page and the saved files say")
out = run(["loop.py"])
check("loop.py runs and its two programs agree", out.returncode == 0 and "identical" in out.stdout, out.stderr[-300:])
check("loop.stdout.txt is exactly what loop.py prints", out.stdout == read(os.path.join(CODE, "loop.stdout.txt")))
block = out.stdout.strip()
check("the page prints loop.py's output unchanged", block in page.replace("\r\n", "\n"))
out = run(["judge.py"])
check("judge.py runs", out.returncode == 0, out.stderr[-300:])
check("judge.stdout.txt is exactly what judge.py prints", out.stdout == read(os.path.join(CODE, "judge.stdout.txt")))
check("judge.py reports ten of ten lines", "10 of 10 lines hold" in out.stdout and "FAILED" not in out.stdout)

# ------------------------------------------------------------ the data module is the raw runs
print("\nThe data module is rebuilt from the raw runs and compared")
with tempfile.TemporaryDirectory() as tmp:
    target = os.path.join(tmp, "plasticity-results.js")
    made = subprocess.run([sys.executable, "-B", os.path.join(HERE, "make_results.py"), target], capture_output=True,
                          text=True, encoding="utf-8", env={**os.environ, "OMP_NUM_THREADS": "1"})
    rebuilt = read(target) if made.returncode == 0 else ""
check("make_results.py rebuilds the module", made.returncode == 0, made.stderr[-300:])
check("the shipped module equals the rebuilt one, byte for byte", rebuilt == shipped)

# ------------------------------------------------------------ an independent recomputation
print("\nHeadline numbers recomputed here from runs/*.npz, without judge.py")
T = 1.972


def cells(name):
    meta = json.load(open(os.path.join(CODE, "runs", name + ".json"), encoding="utf-8"))
    return meta, np.load(os.path.join(CODE, "runs", name + ".npz"))["counts"].astype(float)


def window(c, i, w):
    return {"d1": c[i, :, 0] / 200, "d2_10": c[i, :, 1] / 1800, "d11_20": (c[i, :, 2] + c[i, :, 3]) / 2000,
            "d2_20": c[i, :, 1:].sum(1) / 3800}[w]


def find(meta, **want):
    for i, cell in enumerate(meta["cells"]):
        if cell == want:
            return i
    raise KeyError(want)


def ms(x):
    return float(x.mean()), float(T * x.std(ddof=1) / math.sqrt(len(x))), float(np.median(x))


meta, c = cells("E4")
hi, lo = find(meta, arm="never", offset=0.8, change=1.5, allowance=2.0), find(meta, arm="never", offset=0.2, change=1.5, allowance=2.0)
pen = R["offsets"][0]["penalty"]
for w in ("d1", "d2_10", "d11_20"):
    mean, half, med = ms(window(c, hi, w) - window(c, lo, w))
    check(f"offset .80 minus .20, {w}: mean, half-width and median", abs(mean - pen[w]["mean"]) < 1e-12
          and abs(half - pen[w]["half"]) < 1e-12 and abs(med - pen[w]["median"]) < 1e-12, f"{mean} {pen[w]['mean']}")
meta, c = cells("E6")
worked = dict(offset=0.8, change=1.5)
fr, tu, nv, rf, sl = (find(meta, arm=a, **worked) for a in ("frozen", "topup", "never", "refit", "slow"))
for key, i in (("frozen", fr), ("topup20", tu), ("never", nv), ("refit20", rf), ("slow", sl)):
    for w in ("d2_10", "d11_20", "d2_20"):
        check(f"policy {key}, {w}", abs(ms(window(c, i, w))[0] - R["policies"][key][w]["mean"]) < 1e-12)
mean, half, _ = ms(window(c, fr, "d11_20") - window(c, tu, "d11_20"))
d = R["policyDiffs"]["frozenMinusTopup"]["d11_20"]
check("frozen minus top-up, days 11 to 20", abs(mean - d["mean"]) < 1e-12 and abs(half - d["half"]) < 1e-12)
check("the final runs used the planned seeds", meta["seed"] == 20600 and cells("E4")[0]["seed"] == 20400
      and cells("E1")[0]["seed"] == 20100 and cells("E2")[0]["seed"] == 20200 and cells("E8")[0]["seed"] == 20800)
check("200 runs in every cell of E1, E2, E4, E6, E8", all(cells(n)[1].shape[1] == 200 for n in ("E1", "E2", "E4", "E6", "E8")))

first = page[:page.index("1. A change is a measurement")]
answer = page[page.index('"7. The answer"'):page.index('"Run it yourself"')]
ready = page[page.index("Readiness and next study"):]

# ------------------------------------------------------------ registered bounds, unrounded
print("\nEvery bound the page states in words, against the unrounded value")
P, D = R["policies"], R["policyDiffs"]


def bound(sentence, ok, value):
    check(f"“{sentence}”", ok, f"value {value}")


rivals = min(P[k]["d2_20"]["mean"] for k in ("frozen", "refit20", "refitBest", "detectRefit20", "detectRefit2"))
plain = {k: P[k]["d2_20"]["mean"] for k in ("topup20", "slow", "detectTopup")}
forms = [P[k]["d2_20"]["mean"] for k in ("frozen", "refit20", "refitBest", "detectRefit20", "detectRefit2", "topupBest")]
bound("within a hundredth of the best of these, a few thousandths ahead of some and behind others",
      all(abs(v - min(forms)) < 0.01 and any(0 < f - v < 0.01 for f in forms) and any(0 < v - f < 0.01 for f in forms)
          for v in plain.values()), {k: (v - min(forms), [round(f - v, 4) for f in forms]) for k, v in plain.items()})
check("the old “level ... or ahead by less than a hundredth” is gone, the new sentence stands at all three places",
      "ahead by less than a hundredth" not in page and page.count("a few thousandths ahead of some and behind others") == 4)
bound("are within a hundredth of one another", max(plain.values()) - min(plain.values()) < 0.01, max(plain.values()) - min(plain.values()))
bound("is [frozen minus top-up] behind a daily top-up after that change (success line L4: inside (0, .03))",
      0 < d["mean"] - d["half"] and d["mean"] + d["half"] < 0.03, d)
b20 = [b for b in R["bill"] if b["offset"] == 0.8 and b["block"] == 20][0]
ratio = b20["learnMinusFrozen"]["mean"] / b20["refitMinusFrozen"]["mean"]
bound("The bill at a block of 20 falls to ..., about a fifth", 0.15 < ratio < 0.25, ratio)
b40 = [b for b in R["bill"] if b["offset"] == 0.8 and b["block"] == 40][0]
bound("at 40 ...: it no longer grows with the block", b40["learnMinusFrozen"]["mean"] < b20["learnMinusFrozen"]["mean"],
      (b20["learnMinusFrozen"]["mean"], b40["learnMinusFrozen"]["mean"]))
gaps = [abs(b["refitMinusTopup"]["mean"] - b["s6"]) for b in R["bill"] if b["block"] >= 2]
bound("Under choice 4 the loop follows the formula (success line L7: within .008)", max(gaps) <= 0.008, max(gaps))
orders = [tuple(r["order5"]) for r in R["retention"]]
common = max(set(orders), key=orders.count)
bound("The order of the policies is the same in eight of the nine rows", orders.count(common) == 8, orders.count(common))
odd = [r for r in R["retention"] if tuple(r["order5"]) != common]
bound("in the row where nothing is ever forgotten the frozen device moves ahead of the slow nudge",
      len(odd) == 1 and odd[0]["keepSession"] == 1.0 and odd[0]["keepNight"] == 1.0
      and odd[0]["order5"].index("frozen") < odd[0]["order5"].index("slow"), odd)
cl = {(r["allowance"], round(r["change"], 2)): r for r in R["cliff"]}
level = [cl[(2.0, 0.5)][a]["mean"] for a in ("frozen", "topup", "slow", "detect_topup", "detect_refit")]
bound("At a change of 0.5 every policy is level", max(level) - min(level) < 0.005, max(level) - min(level))
part = [cl[(2.0, ch)]["frozenMinusTopup"]["mean"] for ch in (2.2, 2.3, 2.4, 2.5, 2.6, 3.0, 3.5)]
sharp = [cl[(2.0, ch)]["frozenMinusTopup"]["mean"] for ch in (2.3, 2.4, 2.5, 2.6, 3.0, 3.5)]
at2 = cl[(2.0, 2.0)]["frozenMinusTopup"]
bound("At 2.0 the frozen device pays its carrying charge; from 2.3 upward it parts sharply from the others",
      "At 2.0 the frozen device pays its carrying charge; from 2.3 upward it parts sharply" in page and "From 2.2 upward" not in page
      and 0 < at2["mean"] - at2["half"] and at2["mean"] + at2["half"] < 0.05 and min(sharp) > 0.15, (at2, min(sharp)))
bound("an error is halved in about 14 trials", abs(math.log(0.5) / math.log(1 - R["world"]["eta_u"]) - 13.5) < 0.6,
      math.log(0.5) / math.log(1 - R["world"]["eta_u"]))
bound("about a quarter of the disturbance (7.4 of 30 degrees)", 0.2 < 7.4 / 30 < 0.3, 7.4 / 30)
bound("slightly ahead (refit at its best block, after the change)", D["refitBestMinusFrozen"]["d11_20"]["mean"]
      + D["refitBestMinusFrozen"]["d11_20"]["half"] < 0, D["refitBestMinusFrozen"]["d11_20"])
lst = {name: [row["days2to20"] for row in rows] for name, rows in R["lists"].items()}
bound("The slow nudge's best rate on its list ... was the page's .02", R["chosen"]["slow"]["eta_w"] == 0.02
      and 0 < int(np.argmin(lst["slow"])) < len(lst["slow"]) - 1, R["chosen"]["slow"])
bound("the best [top-up] was a block of 5 with the whole mean applied", R["chosen"]["topup"]["block"] == 5
      and R["chosen"]["topup"]["share"] == 1.0, R["chosen"]["topup"])
bound("fresh fit does best with a block of 1 trial", R["chosen"]["refit"]["block"] == 1, R["chosen"]["refit"])
st = R["stops"]
bound("a refit from 2 trials ... worse than never touching the device (second toy)",
      st["slope"][1]["mean"] > st["slopeNever"]["mean"], (st["slope"][1]["mean"], st["slopeNever"]["mean"]))
check("no success line is printed as holding when it failed", all(l["pass"] for l in R["lines"]) and "All ten hold" in page)
sine = R["sine"]
# the second world, from the raw runs: paired, run by run
m7, c7 = cells("E7")
def sine_arm(arm):
    return c7[find(m7, arm=arm, sine=1.0, sine_days=8.0, drift=0.0), :, 1:].sum(1) / 3800
s_never, s_slow, s_top, s_ref, s_fro = (sine_arm(a) for a in ("never", "slow", "topup", "refit", "frozen"))
best_k = min((k for k in sine if k not in ("limit", "none")), key=lambda k: sine[k]["mean"])
gap = ms(s_never - s_slow)
bound("never touching the device comes within a few thousandths of the best [the slow nudge, paired]",
      best_k in ("slow", "slowBest") and 0 < gap[0] < 0.005, gap)
for name, arm in (("daily top-up", s_top), ("daily refit", s_ref)):
    g = ms(arm - s_never)
    bound(f"a daily block only costs: {name} minus never touching, interval above 0", g[0] - g[1] > 0, g)
check("the second world's sentence is defined once and said in the opening, the answer, the closing table and Readiness",
      page.count("const secondWorld = 'In a second world of ours, where the offset swings as a slow wave and nothing jumps, never touching the device comes within a few thousandths of the best and a daily block only costs: no policy is best in both worlds.'") == 1
      and "{secondWorld}" in first and "{secondWorld}" in answer.split("<Table")[0] and "${secondWorld}" in answer and "{secondWorld}" in ready)
bound("No policy is best in both worlds", min(sine, key=lambda k: sine[k]["mean"] if k not in ("limit", "none") else 9) in ("slow", "slowBest")
      and sine["refit20"]["mean"] > sine["never"]["mean"] and sine["topup20"]["mean"] > sine["never"]["mean"],
      {k: round(v["mean"], 4) for k, v in sine.items()})

# ------------------------------------------------------------ the statements
print("\nThe statements about rates, against the loop")
r = R["rates"]
check("the shared-error loop is within 3 % of the formula up to a sum of 1.8",
      max(abs(x["spread"] / x["formula"] - 1) for x in r["shared"] if x["eta"] <= 1.8) <= 0.03)
check("independent readings within 3 % of their formula", max(abs(x["spread"] / x["formula"] - 1) for x in r["independent"]) <= 0.03)
f9 = [x for x in r["forgetting"] if x["rho"] == 0.9][0]
check("a forgetting user: the condition is above 2 although the rates sum to 1.95, and the loop runs away",
      f9["condition"] > 2 and f9["eta_u"] + f9["eta_w"] < 2 and f9["passed"] is not None)
check("with a ceiling the pair swings and never passes one million; without one it does",
      r["ceiling"][0]["passed"] is None and r["ceiling"][1]["passed"] is None and r["ceiling"][2]["passed"] is not None
      and r["ceiling"][1]["spread"] > 1.5 * r["ceiling"][0]["spread"])
check("practice 7 was run: no step of the fixed-step device runs away, and the spread grows with the step",
      all(x["passed"] is None for x in r["sign"]) and all(a["spread"] < b["spread"] for a, b in zip(r["sign"], r["sign"][1:])))
rho = 0.67 ** (1 / 200)
check("the remainder formula", abs(r["remainder"]["value"] - (1 - rho) * 0.8 / (1 - rho + 0.05)) < 1e-12)

# ------------------------------------------------------------ the correlation left open
print("\np = .69 in twelve people: what it leaves open")


def p_of_t(t, df=10, steps=200000, top=60.0):
    x = (np.arange(steps) + 0.5) * top / steps
    dens = (1 + x * x / df) ** (-(df + 1) / 2)
    return float(dens[x > t].sum() / dens.sum())


lo_t, hi_t = 0.0, 10.0
for _ in range(60):
    mid = (lo_t + hi_t) / 2
    lo_t, hi_t = (mid, hi_t) if p_of_t(mid) > 0.69 else (lo_t, mid)
rr = lo_t / math.sqrt(lo_t ** 2 + 10)
z, half = math.atanh(rr), 1.959964 / 3.0
low, high = math.tanh(-z - half), math.tanh(-z + half)
check("a correlation of about -.13 with an interval of about -.65 to +.48", abs(rr - 0.13) < 0.005 and abs(low + 0.65) < 0.006
      and abs(high - 0.48) < 0.006, f"{rr:.4f} {low:.4f} {high:.4f}")
check("the page computes it and does not hard-code it", "correlationLeftOpen()" in page and "signed(leftOpen.low, 2)" in page)
check("the authors' conclusion is quoted as theirs", "That conclusion is theirs" in page and "cannot rule out a moderate one" in page)

# ------------------------------------------------------------ the design review's rulings
print("\nThe rulings of the design review")
for banned, why in (("19.27", "no figure of the anatomy lesson"), ("wrist", "the anatomy source does not say wrist"),
                    ("82 to 100", "our own subtraction was dropped"), ("within 15 ms", "not served to the reviewer"),
                    ("clock decides", "times of different kinds are not ordered"), ("uncorrelated", "p = .69 is not no relation"),
                    ("did not predict", "p = .69 is not no relation"), ("dominated", "the first design's verdict"),
                    ("blows up", "with a ceiling it swings"), ("blew up", "with a ceiling it swings")):
    check(f"the page does not say “{banned}” ({why})", banned not in page and banned not in labs and banned not in figs)
check("both monkeys are printed for the mappings study", "in monkey J and p = ${S.sadtler.pL} in monkey L" in page and "pL: 0.088" in sources)
check("the standard errors are labelled", page.count("standard error") >= 3)
check("Woods: 131.2 and 120, both from the paper", "detection: 131.2, detectionCorrected: 120" in sources)
check("Avraham's ratios carry their intervals", "ratio1Lo: 0.88, ratio1Hi: 1.00" in sources and "ratio2Lo: 0.74, ratio2Hi: 0.96" in sources
      and "S.avraham.ratio1Lo" in page)
check("the rabbit's figure is not carried into a person", "The rabbit’s 60 ms is a rabbit’s" in page)
check("the acting end's sources are said in section 4 and in the limits (three papers since the full pass)",
      "The muscle’s side of this section rests on three papers" in page and "The muscle’s biology here is three papers" in page
      and "one abstract, from anaesthetised cats" not in page)

# ------------------------------------------------------------ sources read on 29 December 2026 (full pass)
print("\nSources read on 29 December 2026")
def has(name, text, where=None):
    check(f"{name}: “{text}”", text in (page if where is None else where))
has("Kim 2018: the implicit asymptote", "levelled off at about 25° in all three groups (30 people, 160 cycles of reaches)")
has("Kim 2018: the break point with its interval", "above about 4.4° (95% interval 3.9° to 4.9°)")
has("Kim 2018: the clamp sizes", "clamped at 1.75°, 3.5° or 15°")
has("Smith 2006: fitted slow process", "the slow process kept 0.992 of its state from trial to trial and learned 0.02 of each error")
has("Smith 2006: fitted fast process", "the fast one kept 0.59 and learned 0.21")
has("Smith 2006: illustrative values in the drawing", "const Af = 0.92, Bf = 0.03, As = 0.996, Bs = 0.004", figs)
has("Smith 2006: illustrative values in the caption", "fast: keeps 0.92 of its state per trial and learns 0.03 of each error; slow: keeps 0.996 and learns 0.004", figs)
rho = R["world"]["keep_session"] ** (1 / R["world"]["trials"])
check(f"the toy's ρ per trial, 0.67^(1/200) = {rho:.5f}, prints as 0.998", f"{rho:.3f}" == "0.998" and "(world.keep_session ** (1 / world.trials)).toFixed(3)" in page)
# the rebound of the drawing, recomputed with the paper's illustrative values
xf = xs = 0.0
for _ in range(200):
    e = 1 - xf - xs; xf = 0.92 * xf + 0.03 * e; xs = 0.996 * xs + 0.004 * e
n_un = 0
while xf + xs > 0:
    e = -1 - xf - xs; xf = 0.92 * xf + 0.03 * e; xs = 0.996 * xs + 0.004 * e; n_un += 1
peak = 0.0
for _ in range(150):
    xf *= 0.92; xs *= 0.996; peak = max(peak, xf + xs)
check(f"the drawing's rebound is real: after {n_un} unlearning trials the net correction rises again to {peak:.2f}", 0.1 < peak < 0.3 and xf < 0.01)
has("Milner-Brown 1973: units and men", "followed 145 motor units in three men")
has("Milner-Brown 1973: twitch against recruitment force", "which ranged from about 0.1 to 10 g, rose almost in a straight line with the force at which the unit joined, up to 2 kg")
has("De Luca & Hostage 2010: people, muscles, trains", "In six young adults, De Luca and Hostage split the electrical signal recorded on the skin over three muscles, at 20 to 100% of maximal effort, into 1,273 trains")
rates = (26.0, 27.4, 32.7)   # VL, TA, FDI, extrapolated at 100 % MVC, from the paper
has("De Luca & Hostage 2010: first units at maximal effort", f"the first units fired at about {round(min(rates))} to {round(max(rates))} spikes per second")
has("Mannard & Stein 1973: natural frequency read from figure 4", "roughly 7 to 8 Hz at 5 pulses per second to roughly 2 to 3 Hz at 20 to 40 pulses per second")
has("Mannard & Stein 1973: in the acting-end table", "roughly 7 to 8 Hz at 5 pulses per second against 2 to 3 Hz at 20 to 40")
has("Mannard & Stein 1973: the smoothing caption", "roughly 2 to 8 Hz, according to the drive", figs)
has("Bliss & Lømo 1973: 15 of 18", "potentiated in 15 of 18 rabbits")
has("Johansson & Vallbo 1979: the densities are estimates", "scaled up by a factor of 22 from a count of fibres in a single median nerve")
check("Johansson & Vallbo: “about four-fold” is 241 / 58", 3.8 < 241 / 58 < 4.4)
has("Gregory & Bickel and Bickel et al. are reported as an argument", "so the page reports it as their argument, not as a finding")
has("Shadmehr & Mussa-Ivaldi named as unread", "Not read, because it could not be opened: Shadmehr and Mussa-Ivaldi (1994)")
check("the five choices are listed and choice 4 is named as a choice", "<strong>five choices</strong>" in page
      and "the user does not learn during it" in page and "Now remove choice 4" in page)
check("the cliff is told as following from a choice", "it follows from choice 2 and is not a discovery" in page
      and "Suppose the user can carry no more" in page)
check("the frozen rival gets its fit, and the never-fitted device is its own row",
      "the frozen rival: one 20-trial fit on day 1" in page and "a device nobody ever fitted" in page)
check("the detector stands in the table and in the verdict", "fresh fit by the detector, block of 20" in page
      and "true of a refit on a schedule, and not of a refit as such" in page)
check("the carrying charge is printed with its three numbers", "carrying charge" in page and "charge[2].frozen.mean" in page)
check("tuning is handed to the two later lessons", page.count("recalibration}") >= 3 and "closedLoop}" in page)
check("the opening says suppose, and that nothing was examined", page.count("Suppose") >= 3 and "We examined no keyboard and no thumb" in page)

# "measured" belongs to [source]: never said of the simulation
text = re.sub(r"<[^>]+>|\{[^{}]*\}", " ", page)
bad = [s.strip()[:120] for s in re.split(r"(?<=[.!?])\s+", text)
       if re.search(r"measur", s) and re.search(r"\bour loop|\bthe toy\b|simulation|\[ours\]|our simulation", s)
       and "is used only of" not in s and "has to be measured" not in s and "not a measurement" not in s
       and "no number is a measurement" not in s and "no measured counterpart" not in s]
check("“measured” is never said of the simulation", not bad, " | ".join(bad))
for file, name in ((labs, "the labs"), (figs, "the drawings")):
    check(f"“measured” does not occur in {name}", "measured" not in file.lower() or all(
        "simulation" not in line and "loop" not in line for line in file.splitlines() if "measured" in line.lower()))
check("the closing advice says in our simulation", "In our simulation those three settled the choice" in page
      and "what followed in our simulation, with its conditions" in page)
check("no clinical word is used as a claim", not re.search(r"\b(patients? (improved|benefit)|therapy works|treats|cures)\b", page))

# ------------------------------------------------------------ rivals named where the page concludes
print("\nThe simple rivals stand wherever the page concludes")
for place, part in (("the opening", first), ("the answer", answer), ("the readiness lines", ready)):
    check(f"{place} names the frozen rival, the fresh fit, the detector, the top-up and the slow nudge",
          all(re.search(w, part) for w in ("frozen", "refit|fresh[- ]fit", "detector|rises", "[Tt]op[- ]?up|[Tt]opping", "nudg")))

# ------------------------------------------------------------ labs read the data, practice does not leak
print("\nLabs and practice")
check("lab 3 reads the final runs and computes nothing", "cliff.filter(r => r.allowance === world.allowance)" in labs and "cell.perday" in labs)
check("lab 2 takes its noise, forgetting, allowance and tolerance from the data module",
      all(k in labs for k in ("world.sigma", "world.keep_session", "world.allowance", "world.tolerance", "world.eta_u", "world.eta_w")))
check("lab 2 opens on the page's rates", "useState(world.eta_u)" in labs and "useState(world.eta_w)" in labs)
practice = page[page.index('"Practice"'):page.index("Further learning")]
outside = page.replace(practice, "") + read(os.path.join(CODE, "judge.stdout.txt")) + read(os.path.join(CODE, "loop.stdout.txt")) + labs + figs
answers = {"0.065": 0.10 * math.sqrt(0.6 / 1.4), "0.049": 0.10 * math.sqrt(0.2 / 0.84), "0.737": 2 - 2.4 / 1.9,
           "1.263": 2.4 / 1.9, "0.071": 0.01 * 1.5 / 0.21, "1.429": 1.5 - 0.01 * 1.5 / 0.21}
for printed, value in answers.items():
    check(f"practice answer {printed} is right and stands in the practice only", abs(float(printed) - value) < 6e-4
          and printed in practice and not re.search(r"(?<![\d.])0?" + re.escape(printed[1:]) + r"(?!\d)", outside), value)
def W(x, sigma=0.3, tol=0.5):
    cdf = lambda z: 0.5 * (1 + math.erf(z / math.sqrt(2)))
    return 1 - cdf((tol - x) / sigma) + cdf((-tol - x) / sigma)
w10, w0 = W(1.0), W(0.0)
bill3 = 12 / 300 * (w10 - w0)
check("W(0) here equals the data module's W0", abs(w0 - R["world"]["W0"]) < 1e-9, (w0, R["world"]["W0"]))
p3 = practice[practice.index('"3. A bill"'):practice.index('"4. A carrying charge"')]
for printed, value, digits in (("0.9522", w10, 4), ("0.0956", w0, 4), ("0.857", w10 - w0, 3), ("0.034", bill3, 3),
                               ("−1.67", (0.5 - 1.0) / 0.3, 2), ("0.04", 12 / 300, 2)):
    check(f"practice 3 prints {printed}, which is {value:.6f} rounded once", printed in p3
          and abs(float(printed.replace("−", "-")) - value) <= 0.5 * 10 ** -digits + 1e-12, value)
tail = 100 * 0.5 * (1 + math.erf(((0.5 - 1.0) / 0.3) / math.sqrt(2)))
check("practice 3's hint: the noise falls below −1.67 standard deviations about 5 times in 100", "about 5 times in 100" in p3 and 4.5 <= tail < 5.5, tail)
check("practice 3's case: 1.0 carried, a block of 12 in a session of 300, and the old case is gone",
      "carries 1.0 key-width of correction" in p3 and "block of 12 trials in a session of 300" in p3 and "1.2 key-widths" not in p3 and "0.022" not in page)
check("practice 3's case is in no table: no cell carries 1.0, no block of 12, sessions of 200",
      all(b["offset"] != 1.0 and b["block"] != 12 for b in R["bill"]) and R["world"]["trials"] == 200)
outside3 = outside + shipped + sources
for printed in ("0.034", "0.857", "0.9522"):
    check(f"practice 3's {printed} stands nowhere outside the practice (page, outputs, labs, drawings, data modules)",
          not re.search(r"(?<![\d.])0?" + re.escape(printed[1:]) + r"(?!\d)", outside3))
check("practice 7's numbers are in no printed output", all(f"{x['spread']:.3f}" not in read(os.path.join(CODE, "judge.stdout.txt")) for x in r["sign"][2:]))
check("practice 1 uses a noise the lab cannot be set to", "0.10 key-widths instead of the page’s value" in practice and "sigma" in labs and "setSigma" not in labs)

# ------------------------------------------------------------ corrections of round 1
print("\nShipped words, symbols and labels")
shipped_files = {name: read(os.path.join(CODE, name)) for name in sorted(os.listdir(CODE)) if os.path.isfile(os.path.join(CODE, name))}
shipped_files.update({"plasticity.jsx": page, "PlasticityLabs.jsx": labs, "PlasticityFigures.jsx": figs, "plasticity-sources.js": sources,
                      "plasticity-results.js (header)": shipped[:shipped.index("export const")],
                      "PlasticityShared.jsx": read(os.path.join(os.path.dirname(LABS), "PlasticityShared.jsx"))})
process = r"reviewer|design review|closure|coordinator|first author|second author|two authors|earlier design|first design|\bversion|skill-conformance|Users[\\\\/]|AppData"
S6_NOTE = "In the printout, S6 is the bill’s formula of section 6."
check("the printout's label S6 is explained once on the page", page.count(S6_NOTE) == 1)
for name, text in shipped_files.items():
    hit = re.findall(r".{0,30}(?:" + process + r").{0,20}", text)
    check(f"no process word, local path or user name in {name}", not hit, hit[:3])
check("data-provenance.md is shipped and records the two sources read once and then bot-checked",
      "data-provenance.md" in shipped_files and "met by a bot check" in shipped_files.get("data-provenance.md", "")
      and "Bi and Poo, and Sadtler" in shipped_files.get("data-provenance.md", ""))
for file, name in ((page, "the page"), (labs, "the labs"), (figs, "the drawings")):
    check(f"no raw underscore after η in {name} (η_u, η_w)", "η_" not in file, re.findall(r".{0,20}η_.{0,10}", file)[:3])
    file_s6 = file.replace(S6_NOTE, "")  # the one sentence that explains the printout's label is allowed
    check(f"no label “S6” in {name}", not re.search(r"\bS6\b", file_s6), re.findall(r".{0,30}\bS6\b.{0,10}", file_s6)[:3])
check("the lab sliders and the two drawings set the rates with a lowered letter",
      labs.count("η<sub>u</sub>") == 1 and labs.count("η<sub>w</sub>") == 1 and figs.count("etaSub('u'") == 2 and figs.count("etaSub('w'") == 2)
check("the bill drawing plots and keys what the table prints (refit with learning minus the frozen device)",
      "learnMinusTopup" not in figs and "r.learnMinusFrozen.mean" in figs and "the bill by the formula, for each" in figs
      and "follows the formula of the bill" in figs)
check("lab 2 compares with a settled mismatch only if the record has settled", "if it has settled by trial {LOOP.settleFrom}" in labs)
check("the detector's window is said to be fixed, not searched", "(a window of 20 that we fixed and did not search; only the threshold was searched)" in page)
check("Kitago's ± is said to be unlabelled", "(± as printed; the sentence does not say what it is)" in page)
check("no number in braces as text ({16})", "{16}" not in page)
check("Ganguly's units are tied to a 10-day comparison, not to days 9 to 19",
      "over a 10-day comparison" in page and "days 9 to 19" not in page and "days 9 to 19" not in sources)
check("the earlier-design sentences are gone and the replacement stands",
      "Comparing a device that was never fitted with one fitted once, or judging a refit at one block length only, would have made the refit look worse in every case than it is." in page)

# the rendered page of this round's build, saved by check_page.mjs in text mode
print("\nThe rendered page (rendered-page.txt and rendered-labels.txt, written from the built page)")
rendered = {n: os.path.join(HERE, n) for n in ("rendered-page.txt", "rendered-labels.txt")}
have = all(os.path.exists(f) for f in rendered.values())
check("the rendered text of the built page is saved here", have)
if have:
    text_r, labels_r = read(rendered["rendered-page.txt"]), read(rendered["rendered-labels.txt"])
    check("the rendered text is of this round (practice 3's new case is in it)", "block of 12 trials in a session of 300" in text_r)
    for blob, name in ((text_r, "rendered text"), (labels_r, "drawing labels and screen-reader labels")):
        check(f"no raw underscore after η, and no “\\eta”, in the {name}", "η_" not in blob and "\\eta" not in blob,
              re.findall(r".{0,20}(?:η_|\\eta).{0,10}", blob)[:3])
        blob_s6 = blob.replace(S6_NOTE, "")
        check(f"no “S6” in the {name}", not re.search(r"\bS6\b", blob_s6), re.findall(r".{0,30}\bS6\b.{0,10}", blob_s6)[:3])
        hit = re.findall(r".{0,30}(?:" + process + r").{0,20}", blob)
        check(f"no process word in the {name}", not hit, hit[:3])
    check("the rendered sliders read “User’s rate ηu” and “Device’s rate ηw”", "User’s rate ηu" in text_r and "Device’s rate ηw" in text_r)
    check("the second world's sentence is rendered four times",
          text_r.count("never touching the device comes within a few thousandths of the best and a daily block only costs: no policy is best in both worlds") == 4)

print(f"\n{checks - len(failures)} of {checks} checks passed")
if failures:
    print("FAILED: " + "; ".join(failures))
    sys.exit(1)
print("All claims hold.")
