"""Checks the lesson "Physical Units and Circuit Foundations for Neural Engineering" against its raw results.

    python check_claims.py              every check; exit code 1 if any fails
    python check_claims.py --selftest   proves the checker can fail: it is run on a copy of the
                                        results with one number changed and must report failures

What is checked:
  1. the data module equals what make_results.py builds from results.json;
  2. the shipped programs, run again in a temporary folder, print exactly the saved outputs and
     rebuild results.json (nothing in the repository is rewritten);
  3. the labs' JavaScript arithmetic equals the final run (check_labs.mjs);
  4. the practice answers equal what check_practice.py computes, and each stands in its solution;
  5. on the rendered page (rendered-page.txt, saved by check_page.mjs): every sentence listed in
     CLAIMS holds its number, derived here from results.json; every bound listed in BOUNDS is
     true of the unrounded value; every number on the page is either derived from results.json
     or registered below as a source value, a choice or a plain count; the headline stands in
     every part that concludes; no practice answer stands in the body, a drawing or a lab.
"""
import json
import math
import os
import re
import shutil
import subprocess
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", "..", ".."))
CODE = os.path.join(ROOT, "public", "learn-code", "neuro-circuits")
MODULE = os.path.join(ROOT, "src", "learn", "data", "neuro-circuits-results.js")
sys.stdout.reconfigure(encoding="utf-8")
ENV = dict(os.environ, OMP_NUM_THREADS="1", OPENBLAS_NUM_THREADS="1", MKL_NUM_THREADS="1", PYTHONDONTWRITEBYTECODE="1", PYTHONIOENCODING="utf-8")
failures, passed = [], 0


def check(ok, message):
    global passed
    if ok:
        passed += 1
    else:
        failures.append(message)


def read(path):
    with open(path, encoding="utf-8") as handle:
        return handle.read()


def down(v, digits=2):
    return f"{math.floor(v * 10 ** digits + 1e-9) / 10 ** digits:.{digits}f}"


def up(v, digits=2):
    return f"{math.ceil(v * 10 ** digits - 1e-9) / 10 ** digits:.{digits}f}"


def d(v, digits=2):
    return f"{v:.{digits}f}"


def pc(v, digits=1):
    return f"{100 * v:.{digits}f}"


def sgn(v):
    return f"{'−' if v < 0 else '+'}{abs(100 * v):.1f} %"


# ---------------------------------------------------------------- 1 to 4

def check_module():
    built = subprocess.run([sys.executable, os.path.join(HERE, "make_results.py"), "--print"], capture_output=True, env=ENV).stdout.decode("utf-8").replace("\r\n", "\n")
    check(built == read(MODULE), "the data module differs from what make_results.py builds")


def check_programs():
    with tempfile.TemporaryDirectory() as folder:
        for name in os.listdir(CODE):
            if name.endswith(".py"):
                shutil.copy(os.path.join(CODE, name), folder)
        for program, saved in (("byhand.py", "byhand.stdout.txt"), ("jar.py", "jar.stdout.txt"), ("finals.py", "finals.txt"), ("library_route.py", "library_route.stdout.txt")):
            out = subprocess.run([sys.executable, program], cwd=folder, capture_output=True, env=ENV).stdout.decode("utf-8").replace("\r\n", "\n")
            check(out == read(os.path.join(CODE, saved)), f"{program} no longer prints {saved}")
        check(json.load(open(os.path.join(folder, "results.json"), encoding="utf-8")) == json.load(open(os.path.join(CODE, "results.json"), encoding="utf-8")),
              "finals.py no longer rebuilds results.json")
    check(read(os.path.join(CODE, "pilot.txt")).replace(" (pilot)", "") == read(os.path.join(CODE, "finals.txt")), "the settings run and the final run differ")
    check(not any(n == "__pycache__" or n.endswith(".pyc") for n in os.listdir(CODE)), "a cache was left in the public folder")
    check("ALL: YES" in read(os.path.join(CODE, "finals.txt")) and "FAILED" not in read(os.path.join(CODE, "finals.txt")), "a line of the final run failed")


def check_labs():
    run = subprocess.run(["node", os.path.join(HERE, "check_labs.mjs")], capture_output=True)
    check(run.returncode == 0, "check_labs.mjs: " + run.stdout.decode("utf-8", "replace")[-300:])


PRACTICE = {  # task: strings its solution must hold, as check_practice.py prints them
    "1": ["60 µs", "2653 Hz", "50.6 µV"], "2": ["1.592", "1.126", "15.4 kΩ", "15 kΩ"], "3": ["0.75", "6.21", "2.07", "2.84"],
    "4": ["8333", "78.4 dB", "120 µV"], "5": ["0.429", "0.60 °C", "0.078", "7.7 times", "0.46 %"], "6": ["2.0", "1.97"],
    "7": ["7.40", "6.08", "3.04", "1.01"], "8": ["65.4 µV", "6.54 µV"], "9": ["2.02", "3.14", "3.90 to 5.04", "2.45 to 4.14", "1 of 24"],
}
PRACTICE_PROGRAM = {  # the same answers as fragments of check_practice.py's output
    "1": ["tau = 60 us", "corner 2653 Hz", "after 60 us 50.6 uV"], "2": ["1.5920 uV in all", "1.1257 per resistor", "R = 15.38 kOhm", "below 15 kOhm"],
    "3": ["n = 0.75", "rule 6.21 (2.07 times)", "cap 2.84"], "4": ["= 8333 = 78.4 dB", "120 uV per volt"],
    "5": ["share 0.4286", "arrives 0.60 C", "0.0778 C", "7.71 times above", "0.46 %"], "6": ["= 2.0 with", "1.97"],
    "7": ["7.40 uV rms", "6.08", "3.04", "1.01"], "8": ["65.4 uV", "6.54 uV"], "9": ["rule + amplifier 3.14", "3.90 to 5.04", "2.45 to 4.14", "1 of 24"],
}
LEAKS = ["2653", "50.6", "15.4 kΩ", "15 kΩ", "6.21", "2.07", "2.84", "8333", "78.4", "120 µV", "0.429", "0.078", "7.7 times", "0.46 %", "1.97", "7.40", "6.08", "3.04", "65.4", "6.54", "3.14", "3.90 to 5.04", "2.45 to 4.14", "1 of 24"]


def check_practice(page):
    out = subprocess.run([sys.executable, os.path.join(HERE, "check_practice.py")], capture_output=True, env=ENV).stdout.decode("utf-8").replace("\r\n", "\n")
    check(out == read(os.path.join(HERE, "check_practice.stdout.txt")), "check_practice.py no longer prints its saved output")
    lines = {line.split(".")[0]: line for line in out.splitlines() if line[:1].isdigit()}
    order = {"1": "9", "2": "1", "3": "2", "4": "3", "5": "4", "6": "5", "7": "6", "8": "7", "9": "8"}   # page number -> program number
    body, practice = page.split("\nPractice\n", 1)
    practice = practice.split("\nFurther learning\n")[0]
    tasks = re.split(r"\n(?=[1-9]\. [A-Z])", practice)
    for task in tasks[1:]:
        number = task[0]
        for fragment in PRACTICE_PROGRAM[number]:
            check(fragment in lines[order[number]], f"practice {number}: the program does not print “{fragment}”")
        solution = task.split("Solution", 1)[1]
        for answer in PRACTICE[number]:
            check(answer in solution, f"practice {number}: the solution does not hold “{answer}”")
    check(len(tasks) == 10, f"expected nine practice tasks, found {len(tasks) - 1}")
    return body


# ---------------------------------------------------------------- 5: the rendered page

def claims_of(r):
    """Sentences of the page with the numbers they must hold, derived from results.json."""
    b, c, t, s, e, j, h = r["budget"], r["claims"], r["thermal"], r["share"], r["electrode"], r["jar"], r["byhand"]
    A, B, C, D = c["A"], c["B"], c["C"], c["D"]
    base, rem = b["base"], b["remainder"]
    buy = lambda start: next(p for p in b["purchases"] if p["change"].startswith(start))
    sup = lambda level: next(x for x in b["suppose"] if x["hash"] == level)
    arm = lambda claim, figure, reading, name: claim[reading][figure]["arms"][name]
    rel = lambda claim, name: arm(claim, "10", "rms", name) / claim["rms"]["10"]["central"] - 1
    within = up(100 * max(rel(x, "datasheetRival") for x in (A, B, C)), 0)
    spike, low = t["spans"]["spike"], t["spans"]["low"]
    # the remainder, derived again here from the largest instrument figure (coordinator's ruling)
    at_least = {f: math.sqrt(f ** 2 - rem["largest"] ** 2) for f in (10.0, 20.0)}
    check(abs(at_least[10.0] - rem["floors"]["10"]["atLeast"]) < 1e-12 and abs(at_least[20.0] - rem["floors"]["20"]["atLeast"]) < 1e-12, "the remainder in results.json is not sqrt(floor² − largest²)")
    check(d(rem["largest"]) == "5.89" and d(rem["central"]) == "4.10" and d(at_least[10.0]) == "8.08" and d(at_least[20.0]) == "19.11", "the remainder is not 5.89, 4.10, 8.08, 19.11")
    return [
        f"a perfect electrode would improve the slide’s ratio by {pc(buy('no electrode')['relative'])} %, halving the hash by {pc(buy('hash 10 to 5')['relative'], 0)} %",
        f"lands within {within} % of the full calculation",
        f"a perfect electrode would improve the ratio by {pc(sup(0.0)['gain'], 0)} %",
        f"the slide’s ratio is {down(A['rms']['20']['low'], 1)}–{up(A['rms']['10']['high'], 1)} where 5 was claimed",
        f"Read the other way it is {down(A['pp']['20']['low'], 1)}–{up(A['pp']['10']['high'], 1)}",
        f"= {d(j['share'], 1)} of the way up", f"arrives at the thermometer as {d(j['arrives'])} °C", f"scatters by only {d(j['wobble'], 3)} °C",
        f"stands {d(j['above'], 1)} times above", f"At the thermometer that is {d(j['sunArrives'])} °C", f"improve the scatter by {pc(j['fineGain'])} %",
        f"= {d(h['rc']['tau_us'], 1)} µs", f"stands at {d(h['rc']['step_uV_at_tau'], 1)} µV",
        f"this is {h['capacitor']['10Hz_MOhm']:.0f} MΩ at 10 Hz and {d(h['capacitor']['1kHz_MOhm'], 1)} MΩ at 1 kHz",
        f"10 to the power 4.1 is {h['decibel']['82']:.0f}", f"For 90 dB it is {h['decibel']['90']:.0f}",
        f"That is {h['ratios']['offsetOverSpike']:.0f} times a 100 µV spike, or {d(h['decibel']['ratio4000_dB'], 1)} dB",
        f"= {d(h['count_uV'], 3)} µV [ours]",
        f"the shortcut gives {pc(s['others']['1200k']['shortcut'], 2)} %, and the four electrodes lose between {pc(s['at1kHz']['low'], 2)} % and {pc(s['at1kHz']['high'], 2)} %",
        f"a 5 MΩ tip {pc(s['others']['5000k']['1000'], 1)} %",
        f"effective share of {d(base['thermalShare'], 3)} where the spike and a flat hash pass with {d(base['share'], 3)}",
        f"{d(h['thermal']['constant_body'], 3)} × √(1 × 10 000) = {d(h['thermal']['1MOhm_10kHz_body'], 1)} µV r.m.s.",
        f"we get {d(h['thermal']['1MOhm_10kHz_body'])} and {d(h['thermal']['halfMOhm_10kHz_body'])}, at 25 °C {d(h['thermal']['1MOhm_10kHz_room'])} and {d(h['thermal']['halfMOhm_10kHz_room'])}",
        f"the rule says {d(t['rule']['spike'])} µV r.m.s. in a 300–5000 Hz band",
        f"the rule is {down(spike['ruleOverAll']['low'])} to {up(spike['ruleOverAll']['high'])} times too large on every row (from {down(spike['ruleOverAllSeries']['low'])} times",
        f"by a factor of {down(1 / low['ruleOverLeak']['high'], 1)} to {up(1 / low['ruleOverLeak']['low'], 1)}, for every electrode with a leak",
        f"{d(t['cells']['low']['1.00|none'])} µV, and there the rule is {up(low['ruleOverNoLeak']['high'], 1)} times too large",
        f"make {d(rem['central'])} µV r.m.s. at the input for our central electrode, and at most {up(rem['largest'])} µV, the largest value over all {rem['rows']} electrodes of our grid with the share applied",
        f"at least √(10² − {up(rem['largest'])}²) = {down(at_least[10.0])} µV", f"of a 20 µV floor, at least {down(at_least[20.0])} µV",
        f"the share is {d(base['share'], 3)}, so the hash arrives as {d(base['hashInput'])} µV, the electrode adds {d(base['thermalInput'])} µV",
        f"a floor of {d(base['total'])} µV r.m.s.", f"so the ratio is {d(base['ratio'])}, not 5", f"the ratio is {d(A['peak'] / A['rms']['10']['centralBudget']['total'])}.)",
        f"buys {pc(buy('no electrode')['relative'])} %. Halving the hash buys {pc(buy('hash 10 to 5')['relative'], 0)} %", f"buys {pc(buy('28 um')['relative'], 0)} %",
        f"it clears 5 on {B['rms']['10']['passing']} of {B['rms']['10']['rows']} electrodes", f"passes up to a hash of {down(B['hashForFive'])} µV",
        f"says {d(arm(B, '10', 'rms', 'datasheetRival'))}, {pc(rel(B, 'datasheetRival'), 0)} % above the central {d(B['rms']['10']['central'])}",
        f"behind a share of {d(B['rms']['10']['centralBudget']['share'], 3)} the electrode’s own {d(B['rms']['10']['centralBudget']['thermalInput'])} µV",
        f"given the same hash, says {d(arm(B, '10', 'rms', 'ruleAmpHash'))}",
        f"all {C['withSourceLeaks']['rows']} electrodes give {down(C['withSourceLeaks']['low'])}–{up(C['withSourceLeaks']['high'])}; the claim would pass at a hash below {down(C['hashForFive'], 1)} µV",
        f"passes on every electrode ({down(C['at60']['low'])}–{up(C['at60']['high'])})",
        f"All {D['rows']} electrodes give between {down(D['low'])} and {up(D['high'])} µV", f"says {d(D['ruleAmp'])} µV and so declares",
        f"{A['pp']['10']['passing']} of {A['pp']['10']['rows']} electrodes pass and the rest fail",
        f"peak ÷ hash says {d(arm(A, '10', 'pp', 'peakOverHash'), 1)}, {pc(arm(A, '10', 'pp', 'peakOverHash') / A['pp']['10']['central'] - 1, 0)} % too high",
        f"says {d(arm(A, '10', 'pp', 'datasheetRival'))}, {pc(arm(A, '10', 'pp', 'datasheetRival') / A['pp']['10']['central'] - 1, 0)} % too high",
        f"the electrode decides, and the simplest sum is {pc(arm(A, '10', 'pp', 'datasheetRival') / A['pp']['10']['central'] - 1, 0)} % too high",
        f"where the simplest sum ({d(arm(A, '10', 'pp', 'datasheetRival'))}) is {pc(arm(A, '10', 'pp', 'datasheetRival') / A['pp']['10']['central'] - 1, 0)} % too high",
        f"makes {d(h['thermal']['10kOhm_1to40Hz_uV'], 3)} µV r.m.s.", f"loses {pc(r['scalp']['shareLoss'], 2)} %",
        f"match within {down(r['scalp']['for90dB']['10M'], 0)} Ω",
        f"the simplest sum says the same ({d(arm(A, '10', 'rms', 'datasheetRival'))} and {d(arm(A, '20', 'rms', 'datasheetRival'))})",
        f"that is {d(e['cap']['c_e_pF'], 1)} pF and {d(e['cap']['formula'])} µV; a sum from 10⁻⁴ to 10⁷ Hz gives {d(e['cap']['integral'])} µV",
        f"but {d(arm(B, '10', 'rms', 'capNoShare'))} for the 5 MΩ tip, below every one of the {B['rms']['10']['rows']} electrodes",
        f"it says {d(D['capNoShare'])} µV without the share and {d(D['capShare'])} with the shortcut share",
        # sources read on 29 December 2026 (findings): Lempka et al. 2011, results; Woodman 2010, Figure 1
        "found 10.2 µV of this background (a standard deviation, that is an r.m.s. value) in a band of 450–5000 Hz, against about 6.2 µV of thermal noise from the electrode (6.18 to 6.32 µV over the contact sizes modelled)",
        "at a quarter of the density it found 3.86 µV, and in a wider band of 100–10,000 Hz 17.7 µV",
        "325 model neurons around a model microelectrode, at a density of 9.5 × 10⁶ neurons per cm³ firing 20 times a second",
        "the responses are drawn against a scale bar of 3 µV and the raw EEG against one of 30 µV",
        f"Take those two bars as a response of {r['scalp']['suppose']['peak']:g} µV peak under a floor of {r['scalp']['suppose']['floor']:g} µV r.m.s.",
        # the averaging drawing's walk-through: the floor after N trials, floor / sqrt(N)
        f"{r['scalp']['suppose']['floor'] / math.sqrt(r['scalp']['suppose']['repeats']['2']):.1f} µV after {r['scalp']['suppose']['repeats']['2']:.0f} trials and {r['scalp']['suppose']['floor'] / math.sqrt(r['scalp']['suppose']['repeats']['5']):.1f} µV after {r['scalp']['suppose']['repeats']['5']:.0f} [ours]",
    ]


def bounds_of(r):
    """(sentence on the page with its printed bound, kind, unrounded value). The printed number is read from the page."""
    b, c, t = r["budget"], r["claims"], r["thermal"]
    rem, A, B, C, D = b["remainder"], c["A"], c["B"], c["C"], c["D"]
    rel = lambda claim: claim["rms"]["10"]["arms"]["datasheetRival"] / claim["rms"]["10"]["central"] - 1
    instrument = max(p["relative"] for p in b["purchases"][:6])
    return [
        (r"at most (\d+(?:\.\d+)?) µV, the largest value over all", "at most", rem["largest"]),
        (r"= (\d+(?:\.\d+)?) µV of it comes from somewhere other", "at least", rem["floors"]["10"]["atLeast"]),
        (r"of a 20 µV floor, at least (\d+(?:\.\d+)?) µV", "at least", rem["floors"]["20"]["atLeast"]),
        (r"lands within (\d+(?:\.\d+)?) % of the full calculation", "at most", 100 * max(rel(x) for x in (A, B, C))),
        (r"came within (\d+(?:\.\d+)?) % of the full sum on our three claims", "at most", 100 * max(rel(x) for x in (A, B, C))),
        (r"Every change to the instrument is worth less than (\d+(?:\.\d+)?) %", "at most", 100 * instrument),
        (r"the rule is (\d+(?:\.\d+)?) to \d+(?:\.\d+)? times too large on every row", "at least", t["spans"]["spike"]["ruleOverAll"]["low"]),
        (r"the rule is \d+(?:\.\d+)? to (\d+(?:\.\d+)?) times too large on every row", "at most", t["spans"]["spike"]["ruleOverAll"]["high"]),
        (r"\(from (\d+(?:\.\d+)?) times if the series resistance is 150 kΩ", "at least", t["spans"]["spike"]["ruleOverAllSeries"]["low"]),
        (r"by a factor of (\d+(?:\.\d+)?) to \d+(?:\.\d+)?, for every electrode with a leak", "at least", 1 / t["spans"]["low"]["ruleOverLeak"]["high"]),
        (r"by a factor of \d+(?:\.\d+)? to (\d+(?:\.\d+)?), for every electrode with a leak", "at most", 1 / t["spans"]["low"]["ruleOverLeak"]["low"]),
        (r"the slide’s ratio is (\d+(?:\.\d+)?)–\d+(?:\.\d+)? where 5 was claimed", "at least", A["rms"]["20"]["low"]),
        (r"the slide’s ratio is \d+(?:\.\d+)?–(\d+(?:\.\d+)?) where 5 was claimed", "at most", A["rms"]["10"]["high"]),
        (r"Read the other way it is (\d+(?:\.\d+)?)–\d+(?:\.\d+)?", "at least", A["pp"]["20"]["low"]),
        (r"Read the other way it is \d+(?:\.\d+)?–(\d+(?:\.\d+)?)", "at most", A["pp"]["10"]["high"]),
        (r"passes up to a hash of (\d+(?:\.\d+)?) µV", "at least", B["hashForFive"]),
        (r"At a hash of 20 it fails everywhere \(highest (\d+(?:\.\d+)?)\)", "at most", B["rms"]["20"]["high"]),
        (r"would pass at a hash below (\d+(?:\.\d+)?) µV", "at least", C["hashForFive"]),
        (r"electrodes give (\d+(?:\.\d+)?)–\d+(?:\.\d+)?; the claim would pass", "at least", C["withSourceLeaks"]["low"]),
        (r"electrodes give \d+(?:\.\d+)?–(\d+(?:\.\d+)?); the claim would pass", "at most", C["withSourceLeaks"]["high"]),
        (r"electrodes give between \d+(?:\.\d+)? and (\d+(?:\.\d+)?) µV: the claim is possible", "at most", D["high"]),
        (r"where every electrode gives at most (\d+(?:\.\d+)?)", "at most", D["high"]),
        (r"match within (\d+(?:\.\d+)?) Ω", "at least", r["scalp"]["for90dB"]["10M"]),
        (r"against 100 MΩ, within (\d+(?:\.\d+)?) kΩ", "at least", r["scalp"]["for90dB"]["100M"] / 1000),
        (r"against 1 GΩ, within (\d+(?:\.\d+)?) kΩ", "at least", r["scalp"]["for90dB"]["1G"] / 1000),
        (r"moves between (\d+(?:\.\d+)?) and \d+(?:\.\d+)? µV beside a hash of 10", "at least", t["spans"]["spike"]["all"]["low"]),
        (r"moves between \d+(?:\.\d+)? and (\d+(?:\.\d+)?) µV beside a hash of 10", "at most", t["spans"]["spike"]["all"]["high"]),
        (r"it changes the simplest answer by (\d+(?:\.\d+)?) % at most", "at most", 100 * max(rel(x) for x in (A, B, C))),
    ]


def leaves(node):
    if isinstance(node, dict):
        for value in node.values():
            yield from leaves(value)
    elif isinstance(node, list):
        for value in node:
            yield from leaves(value)
    elif isinstance(node, (int, float)) and not isinstance(node, bool):
        yield float(node)


def derived_numbers(r):
    """Every way the page may print a value of results.json: 0 to 4 decimals, rounded, cut or raised, also as per cent,
    in kilo/mega units, as a reciprocal, and one level of the arithmetic the page itself does (ratios to the central value)."""
    values = set(leaves(r))
    c = r["claims"]
    for name in "ABC":
        for reading in ("rms", "pp"):
            for figure in ("10", "20"):
                cell = c[name][reading][figure]
                values.update(v / cell["central"] - 1 for v in cell["arms"].values())
                values.add(c[name]["peak"] / cell["centralBudget"]["total"])
                values.add(c[name]["peak"] * cell["centralBudget"]["share"])
                values.add(5 * cell["centralBudget"]["total"])
    values.update(1 / v for v in list(values) if v)
    values.update(100 * math.exp(-k) for k in range(6))
    out = set()
    for v in values:
        for scale in (1, 100, 1e-3, 1e-6, 1e3, 1e6, 1e12, 1e21):
            x = abs(v * scale)
            if x > 1e7 or (x and x < 1e-5):
                continue
            for digits in range(0, 5):
                out.update({f"{x:.{digits}f}", down(x, digits), up(x, digits)})
                out.add(f"{float(f'{x:.3g}'):g}")
    return out


# numbers that are not results: sources, choices, and plain counts. Each with why it may stand on the page.
REGISTERED = {
    "source: datasheet": "1.2 5 300 25 12 0.4 2.4 82 20 0.2 1300 13 4.12 2.64 16 2012 2023 11 8 180 68 33 18 6.8 3.3 200 500 1.0 2.0 5.0 10 100 1000 3 30 50 0.1",
    "source: review and notes": "0.1 1.0 28 2.7 9 0.5 1 10 100 12 5 20 1306.5709 178 278 2013",
    "source: measured paper": "44 67 46 0.88 0.7 0.98 97 400 2402.04389 2024 2403.07758 500",
    "source: requirement": "90 0.3 16 10",
    "source: Lempka et al. 2011, a simulation (read 29 Dec 2026)": "325 9.5 10 6 20 10.2 450 5000 6.2 6.18 6.32 3.86 100 10000 17.7 2011 2.4",
    "source: Woodman 2010, Figure 1 (read 29 Dec 2026)": "3 30 2010 1",
    "averaging drawing: floor / sqrt(N) for N = 400 and 2500, checked in claims_of": "1.5 0.6",
    "source: constants and old papers": "1.380649 1.380 649 23 1928 32 97 110 2022 37 25",
    "choice: grid, claims, jar, conventions": "0.80 0.85 0.90 0.95 1.00 0.8 0.9 150 60 600 3000 5000 000 6 1.36 2.04 2.76 2 3 4 7 15 40 18 0.01 80 45 21 24 1.4 4.1 63 95 26 3.00",
    "plain counts, section numbers, powers and unit arithmetic": "0 1 2 3 4 5 6 7 8 9 10 12 15 16 21 23 100 1000 2000 70 17 39 0.01 0.3 7500 299 531 0.029 0.301 4.282 2.88 22.5 2.5",
}


def check_page(r, page, labels, body):
    for sentence in claims_of(r):
        check(sentence in page, f"not on the page: “{sentence}”")
    for pattern, kind, raw in bounds_of(r):
        found = re.search(pattern, page)
        if not found:
            check(False, f"bound not found on the page: {pattern}")
            continue
        printed = float(found.group(1))
        check(printed >= raw if kind == "at most" else printed <= raw, f"false bound: page says {kind} {printed}, the value is {raw!r} ({pattern})")
    # every number on the page
    allowed = derived_numbers(r) | {n for group in REGISTERED.values() for n in group.split()}
    text = page.split("\nRun it yourself\n")[0] + page.split("\nPractice\n")[0].split("What the first versions got wrong")[-1]
    text = "\n".join(line for line in text.split("\n") if not line.startswith(("The share is ", "The input takes ")))   # lab readouts: state of the moment, checked by check_labs.mjs
    text = re.sub(r"(?<=\d) (?=\d{3}\b)", "", text)                      # 10 000 -> 10000
    unknown = sorted({n for n in re.findall(r"(?<![\w.])\d+(?:\.\d+)?", text) if n not in allowed and n.lstrip("0") not in allowed})
    check(not unknown, f"numbers on the page that are neither derived from results.json nor registered: {unknown}")
    # the headline, with its condition, in every part that concludes
    headline = "at a hash of 10 µV r.m.s. or more"
    parts = re.split(r"\n(?=(?:\d+\. [A-Z]|Run it yourself\n|Readiness and next study\n))", page)
    named = {p.split("\n", 1)[0]: p for p in parts}
    check(headline in parts[0], "the headline is missing from the opening")
    for number in ("4", "5", "6", "7", "8", "9", "10"):
        section = next((p for title, p in named.items() if title.startswith(number + ". ")), "")
        check(headline in section, f"the headline is missing from section {number}")
    check(headline in named.get("Readiness and next study", ""), "the headline is missing from Readiness")
    answer = next((p for title, p in named.items() if title.startswith("10. ")), "")
    check(answer.count(headline) >= 4, "the headline is missing from the closing table")
    verdict = "ot possible if the floor figures are r.m.s.; undecided, and decided by the electrode, if they are peak-to-peak"
    check(parts[0].count(verdict) == 1 and verdict in next((p for t, p in named.items() if t.startswith("8. ")), "") and verdict in named.get("Readiness and next study", ""), "the verdict on the slide is missing from the opening, section 8 or Readiness")
    check("ot if the floor figures are r.m.s." in answer and "if they are peak-to-peak" in answer, "the verdict on the slide is missing from the answer")
    # words the rulings forbid
    for word in ("mismatch", "single unit", "repaired rule", "exchange rate", "measured range", "every scalp guideline", "low-impedance rule", "Not used as sources", "a paper we have not read"):
        check(word not in page.replace("single units recording within subcortical layers", ""), f"the page says “{word}”")
    # every source is named at its claim (bare "[source]" withdrawn, 29 Dec 2026), and the restored ones are listed
    check("[source]" not in page and "[source]" not in labels, "a bare [source] tag stands on the page")
    for name in ("Lempka", "Woodman", "Marblestone", "Greenhorn", "Intan", "Kleinfeld", "Tatum", "Akwaboah"):
        check(page.count(name) >= 2, f"{name} is not both named at a claim and listed in the references")
    # practice answers outside the practice section
    for answer_text in LEAKS:
        check(answer_text not in body, f"practice answer “{answer_text}” stands in the body")
        check(answer_text not in labels, f"practice answer “{answer_text}” stands in a drawing, a label or a lab readout")


def main():
    r = json.load(open(os.path.join(CODE, "results.json"), encoding="utf-8"))
    selftest = "--selftest" in sys.argv
    if selftest:   # change one number of the final run; the page must then be found wrong
        r["budget"]["remainder"]["largest"] *= 1.01
        r["claims"]["A"]["pp"]["10"]["high"] *= 1.05
    else:
        check_module()
        check_programs()
        check_labs()
    page = read(os.path.join(HERE, "rendered-page.txt")).replace("\r\n", "\n").replace("\u00a0", " ")
    labels = read(os.path.join(HERE, "rendered-labels.txt"))
    body = check_practice(page) if not selftest else page.split("\nPractice\n", 1)[0]
    check_page(r, page, labels, body)
    if selftest:
        print(f"self-test: {len(failures)} failures reported on altered results (expected at least 3)")
        for message in failures[:6]:
            print("  " + message[:200])
        sys.exit(0 if len(failures) >= 3 else 1)
    print(f"{passed} checks passed, {len(failures)} failed")
    for message in failures:
        print("  FAILED: " + message)
    sys.exit(1 if failures else 0)


if __name__ == "__main__":
    main()
