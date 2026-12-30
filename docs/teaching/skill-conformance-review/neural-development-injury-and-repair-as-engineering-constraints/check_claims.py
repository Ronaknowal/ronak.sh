"""Check every number the lesson prints against the runs and formulas that produced it.

Runs on a plain Windows console, writes nothing into the repository (the data module and the
sixteen single injuries are rebuilt in memory or in a temporary folder and compared), and needs
no scratchpad.

    python -B check_claims.py            exit code 0 if every claim holds
    python -B check_claims.py --break    the same checks on a data module with ONE digit
                                         changed: must end with exit code 1
"""
import importlib.util
import io
import json
import math
import os
import re
import subprocess
import sys
import tempfile

sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", "..", ".."))
CODE = os.path.join(ROOT, "public", "learn-code", "neurorepair")
PAGE = os.path.join(ROOT, "src", "learn", "data", "topics", "neurorepair.jsx")
RESULTS = os.path.join(ROOT, "src", "learn", "data", "neurorepair-results.js")
SOURCES = os.path.join(ROOT, "src", "learn", "data", "neurorepair-sources.js")
FLOW = os.path.join(ROOT, "src", "learn", "components", "lesson-labs", "neurorepair-reading-flow")
BREAK = "--break" in sys.argv
failures, checks = [], 0


def check(name, ok, detail=""):
    global checks
    checks += 1
    print(f"  {'ok  ' if ok else 'FAIL'}  {name}" + ("" if ok else f"  {detail}"))
    if not ok:
        failures.append(name)


def read(path):
    return io.open(path, encoding="utf-8").read()


def module(text):
    return {m.group(1): json.loads(m.group(2)) for m in re.finditer(r"^export const (\w+) = (.*);$", text, re.M)}


def run(args):
    return subprocess.run([sys.executable, "-B", *args], capture_output=True, text=True, encoding="utf-8", cwd=CODE,
                          env={**os.environ, "OMP_NUM_THREADS": "1", "PYTHONIOENCODING": "utf-8"})


def load(name):
    sys.path.insert(0, CODE)
    spec = importlib.util.spec_from_file_location(name, os.path.join(CODE, f"{name}.py"))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def acc(v):
    """The page's acc(): three places, no leading zero."""
    return ".000" if abs(v) < 0.0005 else f"{v:.3f}".replace("0.", ".", 1) if v >= 0 else "−" + f"{-v:.3f}".replace("0.", ".", 1)


page = read(PAGE).replace("\r\n", "\n")
labs = read(os.path.join(FLOW, "RepairLabs.jsx")) + read(os.path.join(FLOW, "RepairFigures.jsx"))
shipped = read(RESULTS)
if BREAK:
    m = re.search(r'("score gain": \{"mean": 0\.)(\d)', shipped)
    shipped = shipped[:m.start(2)] + str((int(m.group(2)) + 1) % 10) + shipped[m.end(2):]
    print("--break: one digit of the data module was changed in memory; the run must fail\n")
R = module(shipped)

print("Programs and their saved output")
out = run(["race.py"])
check("race.py runs", out.returncode == 0, out.stderr[-300:])
check("race.stdout.txt is exactly what race.py prints", out.stdout == read(os.path.join(CODE, "race.stdout.txt")))
check("the page prints race.py's output unchanged", out.stdout.strip() in page)
out = run(["judge.py"])
check("judge.stdout.txt is exactly what judge.py prints", out.returncode == 0 and out.stdout == read(os.path.join(CODE, "judge.stdout.txt")), out.stderr[-300:])
traj = load("trajectories")
saved = json.load(open(os.path.join(CODE, "runs", "trajectories.json"), encoding="utf-8"))
again = []
for cut in (0.5, 0.9):
    for comp in (0.0, 0.3):
        for stopped in (False, True):
            for displace in (False, True):
                again.append(dict(cut=cut, comp=comp, regrowth="stopped" if stopped else "on", displace=displace,
                                  rows=traj.follow(cut, comp, stopped, displace)))
check("runs/trajectories.json is what trajectories.py computes", json.loads(json.dumps(again)) == saved)

print("\nThe data module is what make_results.py builds from the runs")
spec = importlib.util.spec_from_file_location("make_results", os.path.join(HERE, "make_results.py"))
mk = importlib.util.module_from_spec(spec)
spec.loader.exec_module(mk)
with tempfile.TemporaryDirectory() as tmp:
    built = mk.build()
check("src/learn/data/neurorepair-results.js equals a fresh build", built == shipped)
judge = load("judge")
S = judge.summary()

print("\nSentences of the page against the numbers")
D, D7, Sx, Sk = R["detect"]["default"], R["detect"]["psi0_0.7"], R["share"]["displace"], R["share"]["default"]
days = ["30", "60", "120", "240"]
others = ["score gain", "constrained score gain", "amplitude ratio", "motor-unit count ratio"]
lines = R["lines"]
passed = [k for k, v in lines.items() if v["passed"] and k != "L5 with sprouts pushed out"]
failed = [k for k, v in lines.items() if not v["passed"] and k != "L5 with sprouts pushed out"]
check("'Four held ... three failed' matches the success lines", len(passed) == 4 and len(failed) == 3 and "Four held" in page and "three failed" in page, f"{passed} {failed}")
check("the four that held are L1 to L4", sorted(passed) == ["L1", "L2", "L3", "L4"])
check("L6 needed at least .02 (sentence 'at least .02')", ".02: that line failed" in page and not lines["L6"]["passed"])
check("late motor units lead the four others at days 30 and 60 (default)", all(D[d]["late motor units"]["mean"] > max(D[d][k]["mean"] for k in others) for d in ("30", "60")))
check("at speed 0.7 the late reading is behind at days 30 and 60", all(D7[d]["late motor units"]["mean"] < max(D7[d][k]["mean"] for k in others) for d in ("30", "60")))
check("at speed 0.7 the best other reading at day 30 is the constrained score", max(others, key=lambda k: D7["30"][k]["mean"]) == "constrained score gain")
check("the calendar rule is .500 after day 30", all(abs(D[d]["calendar rule"]["mean"] - 0.5) < 5e-4 for d in ("60", "120", "240")))
check("all readings together beat late or count at day 120", D["120"]["all readings together"]["mean"] > D["120"]["late or count"]["mean"])
check("the count is steady (within .03, day 60 to 240)", abs(D["240"]["motor-unit count ratio"]["mean"] - D["60"]["motor-unit count ratio"]["mean"]) <= 0.03)
sd = R["detect"]["sproutdelay_1.0"]["30"]
check("sprout delay 1.0 ms: lead 'almost nothing' (under .01 over the best other)", 0 < sd["late motor units"]["mean"] - max(sd[k]["mean"] for k in others) < 0.01)
check("40 sampled raise the late reading", R["detect"]["sample_40"]["30"]["late motor units"]["mean"] > D["30"]["late motor units"]["mean"])
check("count error 0.10 lifts the count", all(R["detect"]["countsd_0.1"][d]["motor-unit count ratio"]["mean"] > D[d]["motor-unit count ratio"]["mean"] for d in days))
arms = ["the average", "cut-share curve", "all of it", "calendar rule", "motor-unit count", "late motor units", "count and late, averaged", "curve and readings together"]
check("sprouts kept: the curve is best of all arms from day 60", all(min(arms, key=lambda a: Sk[d][a]["mean"]) == "cut-share curve" for d in ("60", "120", "240")))
check("sprouts kept, day 30: the curve is behind late motor units and the calendar rule", Sk["30"]["cut-share curve"]["mean"] > Sk["30"]["late motor units"]["mean"] and Sk["30"]["cut-share curve"]["mean"] > Sk["30"]["calendar rule"]["mean"])
check("sprouts pushed out: 'all of it' best from day 60", all(min(arms, key=lambda a: Sx[d][a]["mean"]) == "all of it" for d in ("60", "120", "240")))
check("sprouts pushed out, day 30: 'all of it' is the worst rule", max(arms, key=lambda a: Sx["30"][a]["mean"]) == "all of it")
check("no rule wins under both choices (best at day 120 differs)", min(arms, key=lambda a: Sk["120"][a]["mean"]) != min(arms, key=lambda a: Sx["120"][a]["mean"]))
check("day 30: the curve and readings fitted together are best under both choices", all(min(arms, key=lambda a: X["30"][a]["mean"]) == "curve and readings together" for X in (Sk, Sx)))
check("at arrival speed 0.7 the late reading's day-30 error is behind the curve", R["share"]["psi0_0.7"]["30"]["late motor units"]["mean"] > R["share"]["psi0_0.7"]["30"]["cut-share curve"]["mean"])
check("'Three of the seven planned success lines failed' (L1b, L5, L6)", "Three of the seven planned success lines failed" in page and sorted(failed) == ["L1b", "L5", "L6"])
check("L6 printed as short of .02", "short of the .02 required: failed" in page and lines["L6"]["value"]["mean"] < 0.02)
check("the sprout delay is declared as a choice in the toy list", "adds up to 0.3 ms to a surviving motor unit’s latency" in page)
check("no sentence on recovery from the CNS review", "only modestly successful" not in page)
check("the repaired share stops moving after day 60 (sprouts kept, within .01)", abs(Sk["240"]["mean_share"]["mean"] - Sk["60"]["mean_share"]["mean"]) < 0.01)
sp = R["split"]["default"]["240"]
check("score below cut 0.8 says nothing by day 120 (within .01 of .5)", abs(R["split"]["default"]["120"]["cut under 0.8"]["mean"] - 0.5) < 0.01 and abs(sp["cut under 0.8"]["mean"] - 0.5) < 0.01)
plain = [D[d][k]["mean"] for d in days for k in ("score gain", "constrained score gain", "amplitude ratio")]
check("score gain at most .75 at every day (L4 sentence)", all(D[d]["score gain"]["mean"] <= 0.75 for d in days))
check("plain readings' range printed via plainLo/plainHi", "acc(plainLo)" in page and min(plain) > 0.5)

print("\nHand-written arithmetic")
check("take-over ceiling: 20% at 5 times, 12.5% at 8 times", "20% at 5 times, 12.5% at 8 times" in page and 1 / 5 == 0.2 and 1 / 8 == 0.125)
check("ΔL worked case 0.75 ms × 0.25 = 0.19 ms", "0.75 ms × 0.25 = 0.19 ms" in page and round(30 / 40 * (1 / 0.8 - 1), 2) == 0.19)
check("spread about 0.15 ms at 50 mm", "about 0.15 ms at 50 mm" in page and abs(50 / 40 * 0.12 - 0.15) < 1e-12)
toy = load("repair_toy")
a43 = float(toy.share_reconnecting(43, 2))
st = 47 * (math.exp(-2 / 47) - math.exp(-28 / 47)) / 26
check("practice 1 intermediate values", all(s in page for s in ("0.9583", "0.5512", "0.7361", "0.4574", "0.6329")) and f"{math.exp(-2/47):.4f}" == "0.9583" and f"{math.exp(-28/47):.4f}" == "0.5512" and f"{st:.4f}" == "0.7361" and f"{43/94:.4f}" == "0.4574" and f"{math.exp(-43/94):.4f}" == "0.6329")
check("practice 1 answers 0.536 and 0.375", f"{a43:.3f}" == "0.536" and f"{0.7 * a43:.3f}" == "0.375" and "= 0.536" in page and "0.7 × 0.536 = 0.375" in page)
cut3 = 1.4 * math.exp(2.3263478740408408 * 0.1)
lreg = 20 / 50 + 50 / 45
vstar = 50 * lreg / cut3
phi = 0.5 * (1 + math.erf(math.log(vstar / 50) / 0.1 / math.sqrt(2)))
check("practice 3 values 0.111, 1.767, 1.511, 42.8, −1.56, 0.059", f"{50/50*(1/0.9-1):.3f}" == "0.111" and f"{cut3:.3f}" == "1.767" and f"{lreg:.3f}" == "1.511" and f"{vstar:.1f}" == "42.8" and f"{math.log(vstar/50)/0.1:.2f}" == "-1.56" and f"{phi:.3f}" == "0.059" and all(s in page for s in ("0.111 ms", "1.767 ms", "1.511 ms", "42.8 m/s", "Φ(−1.56) = 0.059")))
check("practice 3: 0.6 late of ten, 0.1 if none regrew", f"{10*phi:.1f}" == "0.6" and "0.6 late ones" in page and "0.1 if none" in page)

print("\nPractice answers are not on the page outside their solutions, nor in a lab state")
body = re.sub(r"<details><summary>Solution</summary>.*?</details>", "", page, flags=re.S)
outputs = read(os.path.join(CODE, "race.stdout.txt")) + read(os.path.join(CODE, "judge.stdout.txt")) + read(os.path.join(CODE, "trajectories.stdout.txt"))
for ans in ("0.536", ".536", "0.375", ".375", "0.111", ".111", "1.767", "1.511", "42.8", "0.059", ".059"):
    check(f"answer {ans} not in the body, labs or outputs", ans not in body and ans not in labs and ans not in outputs)
reach = set()
for d in range(5, 151, 5):
    for v in (0.5, 1, 1.5, 2, 2.5, 3):
        for a in (13 / 99, 41 / 99):
            reach.add(acc(float(toy.share_reconnecting(d, v, a_inf=a))))
check("race lab never shows .536 or .375", ".536" not in reach and ".375" not in reach)
check("race lab cannot reach 43 mm", (43 - 5) % 5 != 0)

print("\nWords")
text = re.sub(r"“[^”]*”", " ", re.sub(r"\{[^{}]*\}", " ", re.sub(r"<[^>]+>", " ", page)))
for w in ("recorded", "retained", "canonical", "historical", "original", "revised", "supplied", "fixture", "witness", "receipt", "reviewer", "coordinator", "Users", "AppData"):
    check(f"no '{w}' in the page", re.search(rf"\b{w}\b", text) is None)
check("no bare 'unit' (always motor unit)", re.search(r"(?<!motor )\bunits?\b", text.replace("motor-unit", "motor unit")) is None, re.findall(r".{20}(?<!motor )\bunits?\b.{10}", text)[:3])
check("no patient-outcome source (de Ruiter)", "de Ruiter" not in page and "disappointing" not in page)
check("the repaired share has no symbol H on the page", re.search(r"<em>H</em>", page) is None)

print("\nSources read on 29 December 2026 (full pass)")
for name, frag in (
    ("Petanjek 2011: childhood density two to three times the adult's", "were two to three times as dense in childhood as in adults"),
    ("Petanjek 2011: pruning through the third decade", "went on through the third decade of life before it settled"),
    ("Petanjek 2011: ages", "from newborns to a person of 91"),
    ("Fu and Gordon 1995: motor units after more than six months", "more than six months of waiting left 15 ± 4 motor units against 137 ± 21 after an immediate repair"),
    ("Fu and Gordon 1995: species from the index terms", "rats according to the index terms; mean ± standard error"),
    ("Fu and Gordon 1995: three to five times the fibres, under half reinnervated", "each regenerated axon took on three to five times as many fibres as normal, yet fewer than half the fibres were reinnervated"),
    ("Fu and Gordon 1995: fibre areas", "(1,171 ± 84 µm² against 2,700 ± 47 µm²)"),
    ("Fu and Gordon 1995: the index terms name Sprague-Dawley rats", "Sprague-Dawley rats"),
    ("Ikeda and Oka 2012: regenerated internodes", "had internodes mostly of 100 to 400 µm"),
    ("Ikeda and Oka 2012: below control at every time", "stayed below the controls’ 74.2 m/s at 50, 100, 150 and 200 days"),
    ("Ikeda and Oka 2012: what it does not separate", "it does not separate the two"),
    ("Devor and Govrin-Lippmann named as unread, with what it would check", "Devor and Govrin-Lippmann (1979)"),
):
    check(name, frag in page, frag)
check("Fu and Gordon: 137 / 15 is about nine-fold, so “few motor units” and not “none”", 8 < 137 / 15 < 10)
check("the take-over limit's source is named at its claim", "in the number of motor units <Src id=\"gordon2020\">Gordon 2020</Src>" in page)
check("no bare [source] tag left", "[source]" not in page and "[source," not in page)

print(f"\n{checks} checks, {len(failures)} failed")
sys.exit(1 if failures else 0)
