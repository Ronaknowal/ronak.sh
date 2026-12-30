"""Check every number the lesson prints against the programs and runs that produced it.

Runs on a plain Windows console, writes nothing into the repository (programs are re-run in a
temporary copy and compared), and needs no scratchpad. About a minute.

    python -B check_claims.py            exit code 0 if every claim holds
    python -B check_claims.py --break    the same checks on a data module with ONE digit
                                         changed: must end with exit code 1
"""
import os
for _v in ("OMP_NUM_THREADS", "OPENBLAS_NUM_THREADS", "MKL_NUM_THREADS"):
    os.environ[_v] = "1"  # one processor thread, also for the practice-5 runs made in this process
import importlib.util
import io
import json
import math
import os
import re
import shutil
import subprocess
import sys
import tempfile

sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", "..", ".."))
CODE = os.path.join(ROOT, "public", "learn-code", "materials")
PAGE = os.path.join(ROOT, "src", "learn", "data", "topics", "materials.jsx")
RESULTS = os.path.join(ROOT, "src", "learn", "data", "materials-results.js")
SOURCES = os.path.join(ROOT, "src", "learn", "data", "materials-sources.js")
FLOW = os.path.join(ROOT, "src", "learn", "components", "lesson-labs", "materials-reading-flow")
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


def acc(v):
    return ".000" if abs(v) < 0.0005 else (f"{v:.3f}".replace("0.", ".", 1) if v >= 0 else "−" + f"{-v:.3f}".replace("0.", ".", 1))


page = read(PAGE).replace("\r\n", "\n")
figs = read(os.path.join(FLOW, "MaterialsFigures.jsx")) + read(os.path.join(FLOW, "MaterialsLabs.jsx"))
shipped = read(RESULTS)
if BREAK:
    m = re.search(r'("lowest frequency below day one": \{"mean": 0\.)(\d)', shipped)
    shipped = shipped[:m.start(2)] + str((int(m.group(2)) + 1) % 10) + shipped[m.end(2):]
    print("--break: one digit of the data module was changed in memory; the run must fail\n")
R = module(shipped)

tmp = tempfile.mkdtemp(prefix="materials-check-")
try:
    work = os.path.join(tmp, "materials")
    shutil.copytree(CODE, work)
    env = {**os.environ, "OMP_NUM_THREADS": "1", "PYTHONIOENCODING": "utf-8"}
    run = lambda *a: subprocess.run([sys.executable, "-B", *a], capture_output=True, text=True, encoding="utf-8", cwd=work, env=env)
    J = lambda *p: json.load(open(os.path.join(*p), encoding="utf-8"))

    print("Programs and their saved output (re-run in a temporary copy)")
    out = run("bend.py")
    check("bend.py runs", out.returncode == 0, out.stderr[-300:])
    check("bend.stdout.txt is exactly what bend.py prints", out.stdout == read(os.path.join(CODE, "bend.stdout.txt")))
    check("runs/bend.json is what bend.py writes", J(work, "runs", "bend.json") == J(CODE, "runs", "bend.json"))
    out = run("readings.py", "lab")
    check("readings.py lab runs", out.returncode == 0, out.stderr[-300:])
    check("lab.stdout.txt is exactly what it prints", out.stdout == read(os.path.join(CODE, "lab.stdout.txt")))
    check("runs/lab.json is what it writes", J(work, "runs", "lab.json") == J(CODE, "runs", "lab.json"))
    out = run("judge.py")
    check("judge.py runs", out.returncode == 0, out.stderr[-300:])
    check("judge.stdout.txt is exactly what judge.py prints", out.stdout == read(os.path.join(CODE, "judge.stdout.txt")))
    check("runs/judge.json is what judge.py writes", J(work, "runs", "judge.json") == J(CODE, "runs", "judge.json"))
    os.remove(os.path.join(work, "runs", "default.json"))
    out = run("readings.py", "default", "1", "1")
    a, b = J(work, "runs", "default.json")["runs"][0], J(CODE, "runs", "default.json")["runs"][0]
    check("final run 1 of the default setting repeats exactly", out.returncode == 0 and a == b, out.stderr[-300:])

    print("\nThe data module")
    out = subprocess.run([sys.executable, "-B", os.path.join(HERE, "make_results.py"), os.path.join(tmp, "r.js")], capture_output=True, text=True, encoding="utf-8")
    check("make_results.py rebuilds the shipped data module byte for byte", read(os.path.join(tmp, "r.js")) == shipped, out.stderr[-300:])

    print("\nThe lab's exact slip (JavaScript) against bend.py")
    labsrc = read(os.path.join(FLOW, "MaterialsLabs.jsx"))
    js = "\n".join(re.search(rf"(?:export )?function {f}\(.*?\n\}}\n", labsrc, re.S).group(0).replace("export ", "") for f in ("basis", "solve4", "slipShape", "meanSlip"))
    rows = R["bend"]["slip_table"]
    js += "\nconsole.log(JSON.stringify(" + json.dumps([r["L"] for r in rows]) + ".map(L => [slipShape(L)(L), meanSlip(L)])));\n"
    p = os.path.join(tmp, "slip.js")
    open(p, "w", encoding="utf-8").write(js)
    out = subprocess.run(["node", p], capture_output=True, text=True, encoding="utf-8")
    vals = json.loads(out.stdout)
    gap = max(max(abs(v[0] - r["tip"]), abs(v[1] - r["mean"])) for v, r in zip(vals, rows))
    check("lab slip equals bend.py at the table's points (within 1e-6)", gap < 1e-6, f"gap {gap}")
    for d in R["bend"]["designs"]:
        for name, Yt in (("about 1 kPa", 1e3), ("0.1 MPa", 1e5)):
            L = 2e-3 / (4 * d["YJ"] / Yt) ** 0.25
            assert abs(L - d["brain"][name]["ratio"]) < 1e-9

    print("\nSuccess lines as the page states them")
    Ls = R["lines"]
    check("readings lines: five passed, one failed (L1 to L5 passed, L6 failed)", [Ls[k]["passed"] for k in ("L1", "L2", "L3", "L4", "L5", "L6")] == [True] * 5 + [False])
    check("L1: every day at least .080 with interval above 0", all(c["mean"] >= 0.08 and c["mean"] - c["half"] > 0 for c in Ls["L1"]["cells"].values()))
    check("L2: every day at least .050", all(c["mean"] >= 0.05 for c in Ls["L2"]["cells"].values()))
    check("L3: every day at least .100", all(v >= 0.10 for v in Ls["L3"]["cells"].values()))
    check("L4: every day at or below .700", all(v <= 0.70 for v in Ls["L4"]["cells"].values()))
    check("L5: never lower by more than .030", all(v >= -0.03 for v in Ls["L5"]["cells"].values()))
    check("L6: all frequencies more than .030 ahead (failed)", Ls["L6"]["value"] > 0.03)
    m3 = R["bend"]["M3"]
    check("M3 at every tissue setting: tip stiffness >= .90 and check = 1 (passed); modulus above .60 (the part that failed, as the page says)",
          all(v["tip stiffness"] >= 0.90 and v["modulus rule"] > 0.60 and abs(v["bending length / shank length (check)"] - 1) < 1e-12 for v in m3.values()))
    from scipy import stats as _st
    _spec = importlib.util.spec_from_file_location("bendmod", os.path.join(work, "bend.py"))
    _b = importlib.util.module_from_spec(_spec); _spec.loader.exec_module(_b)
    _Y, _T = [], []
    for _n, _Yv, _sh, _a, _bb in _b.DESIGNS:
        for _ls in (1e-3, 2e-3, 4e-3):
            _lb = (4 * _Yv * _b.J_of(_sh, _a, _bb) / 1e3) ** 0.25
            _Y.append(_Yv); _T.append(_b.mean_slip(_ls / _lb))
    _rho = float(_st.spearmanr(_Y, _T).statistic)
    check("M3's modulus rule is Spearman with tied values averaged (scipy's spearmanr on the 21 rows)", abs(_rho - m3["about 1 kPa|c_w=1"]["modulus rule"]) < 1e-12, f"{_rho}")
    check("page: M3 failure stated in the opening, section 4, the closing table and Readiness",
          page.count("that line failed") >= 1 and "<strong>that part failed</strong>" in page and "the line “at most .600” failed" in page and "five passed and two failed" in page)
    check("page: L6 carried into the opening and the months row", "a line written beforehand that failed" in page and "behind all frequencies on day 180 (a line that failed)" in page)
    check("page: no “(planned)” for rows 36 and 38", "Electrochemistry</a> (planned)" not in page and "ADC Design</a> (planned)" not in page and "Electrochemistry (planned" not in page)
    check("mean slip falls at every step", R["bend"]["monotone"]["falls_every_step"])
    check("the best one-number reading is 10 Hz on every day (page says so)", set(Ls["L2"]["best_one"].values()) == {"lowest frequency below day one"})
    rd = R["readings"]
    check("sweep sentence: 1 kHz rule at 30 kΩ encapsulation on day 180 above .70", rd["enc_30k"]["180"]["1 kHz below day one"]["mean"] > 0.70)
    check("sweep sentence: label 0.2 raises and 0.05 lowers every reading on day 30",
          all(rd["label_0.2"]["30"][k]["mean"] > rd["default"]["30"][k]["mean"] > rd["label_0.05"]["30"][k]["mean"]
              for k in ("1 kHz below day one", "lowest frequency below day one", "all frequencies, logistic")))
    check("sweep sentence: 10 % scatter lowers every reading on every day",
          all(rd["noise_0.10"][d][k]["mean"] < rd["default"][d][k]["mean"] for d in rd["default"] for k in ("1 kHz below day one", "lowest frequency below day one", "all frequencies, logistic")))
    check("sweep sentence: 25 frequencies move the one-number readings by at most .015",
          all(abs(rd["nfreq_25"][d][k]["mean"] - rd["default"][d][k]["mean"]) <= 0.015 for d in rd["default"] for k in ("1 kHz below day one", "lowest frequency below day one")))
    check("the 'either' rule put its 1 kHz threshold at the top in most cells",
          sum(1 for e in R["run"]["edges"] if e[3] == "two readings, either" and isinstance(e[4], list) and e[4][1] == 40) > 100)
    lab = R["lab"]["cancel"]
    check("lab cancellation: 1 kHz equal to day one within 0.1 %", abs(lab["mag_1kHz_cancelled"] / lab["mag_1kHz_day_one"] - 1) < 1e-3)

    print("\nTyped figures: the sources module against the page's sentences")
    src = read(SOURCES)
    for s in ("modulus: 179e9", "kTip: 0.01, weeks: 2", "gfap: { stiffness: [0.89, 0.001]", "neun: { stiffness: [-0.92, 0.01]", "failMedian: 133", "connectors: 83",
              "meningeal: 14.5", "depth: 38.8", "median37: 363, median57: 138, ratio: 2.63", "df: 256", "rabbits: 4"):
        check(f"sources module holds {s}", s in src)
    check("72-fold = 179 / 2.5 rounded", round(179 / 2.5) == 72 and "72-fold softer" in page)

    print("\nPractice solutions, recomputed")
    Y, J_ = 4e9, 60e-6 * (10e-6) ** 3 / 12
    YJ, ls = Y * J_, 3e-3
    lb = (4 * YJ / 1e3) ** 0.25
    p1 = {"J": J_, "YJ": YJ, "lb": lb, "n": ls / lb, "k": 3 * YJ / ls ** 3, "P07": math.pi ** 2 * YJ / (0.7 * ls) ** 2, "P2": math.pi ** 2 * YJ / (2 * ls) ** 2}
    check("practice 1 numbers", f"{p1['lb'] * 1e3:.2f}" == "0.53" and f"{p1['n']:.1f}" == "5.6" and f"{p1['k'] * 1e3:.1f}" == "2.2"
          and f"{p1['P07'] * 1e3:.3f}" == "0.045" and f"{p1['P2'] * 1e3:.4f}" == "0.0055" and f"{math.pi ** 2 * 3 / 1.47:.1f}" == "20.1", str(p1))
    sys.path.insert(0, work)
    spec = importlib.util.spec_from_file_location("readings", os.path.join(work, "readings.py"))
    rmod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(rmod)
    import numpy as np
    b = dict(Rs=12.5e3, Q=2e-9, n=0.85, Rct=20e6, Cins=0.2e-9, Rsp=30e3)
    w = 2 * np.pi * np.array([10.0, 1000.0, 10000.0])
    z1 = np.abs(rmod.impedance(w, b["Rs"], b["Q"], b["n"], b["Rct"], 1.0, b["Cins"], 1e-12, 1e-9, 0.0, b["Rsp"]))
    z2 = np.abs(rmod.impedance(w, b["Rs"], b["Q"], b["n"], b["Rct"], 1.0, b["Cins"], 40e3, 1e-9, 0.7, b["Rsp"]))
    check("practice 4 numbers (9,790 / 219 / 32.0; 6,920 / 228 / 70.6; +4 %, × 2.21, −29 %)",
          [round(z1[0] / 1e4) * 10, round(z1[1] / 1e3), round(z1[2] / 1e2) / 10, round(z2[0] / 1e4) * 10, round(z2[1] / 1e3), round(z2[2] / 1e2) / 10] == [9790, 219, 32.0, 6920, 228, 70.6]
          and round(100 * (z2[1] / z1[1] - 1)) == 4 and f"{z2[2] / z1[2]:.2f}" == "2.21" and round(100 * (1 - z2[0] / z1[0])) == 29, f"{z1} {z2}")
    rmod.SETTINGS["noise_0.05"] = {"noise": 0.05}
    res = [rmod.run("noise_0.05", k) for k in range(1, 11)]
    got = [acc(float(np.mean([x["days"][d]["balanced_accuracy"][a] for x in res]))) for d in ("30", "180") for a in ("1 kHz below day one", "lowest frequency below day one", "all frequencies, logistic")]
    check("practice 5 numbers (.553 .722 .793; .612 .721 .844)", got == [".553", ".722", ".793", ".612", ".721", ".844"], str(got))

    print("\nPractice answers appear only in their solutions")
    body = page.split('data-lesson-ending="practice"')[0]
    after = page.split('data-lesson-ending="further-learning"')[1]
    outputs = "".join(read(os.path.join(CODE, f)) for f in ("bend.stdout.txt", "lab.stdout.txt", "judge.stdout.txt"))
    for ans in ("0.53 mm", "0.045 mN", "0.0055 mN", "20.1 mm", "6,920", "6920", "70.6 kΩ"):
        check(f"“{ans}” is not in the body, the outputs or the drawings", ans not in body + after and ans not in outputs and ans not in figs)
    # Practice 5's three-digit scores: no 5 % setting is run or printed anywhere; the same digits may occur by chance
    # in other cells of judge.stdout.txt (".793" is the 'either' rule on day 60 at encapsulation 30 kOhm), which is a different quantity.
    check("no 5 % scatter setting is run or printed", "noise_0.05" not in outputs and "noise_0.05" not in read(os.path.join(CODE, "readings.py")))
    for ans in (".553", ".722", ".793", ".612", ".844"):
        check(f"“{ans}” is not in the body or the drawings", ans not in body + after and ans not in figs)
    check("practice 1's material (4 GPa) is not in the lab's list", not re.search(r"(?<![0-9.])4e9", labsrc) and not re.search(r"(?<![0-9.])4 GPa", labsrc))
    check("practice 4's encapsulation (40 kΩ) is not a lab state", "40e3" not in labsrc and "40e3" not in read(os.path.join(CODE, "readings.py")).split("def lab")[1])
finally:
    shutil.rmtree(tmp, ignore_errors=True)

print("\nSources read in the full pass (30 Dec 2026, abstracts through Europe PMC)")
rig = read(os.path.join(ROOT, "src", "learn", "components", "lesson-labs", "materials-reading-flow", "MaterialsRigFigures.jsx"))
check("interface moduli as Sridharan 2013 gives them", "{ day: [0, 1], kpa: [4.1, 7.8]" in rig and "kpa: [24, 44.9]" in rig and "kpa: [6.8, 33.3]" in rig)
check("the page prints the same interface moduli", "4.1–7.8 kPa" in page and "24–44.9 kPa" in page and "6.8–33.3 kPa" in page)
check("Sridharan micromotion share 12–55% and 4–10%", "12–55% of the steady stress" in page and "4–10% after six to eight weeks" in page)
check("Gilletti 2006: 10–30 µm with breath, 2–4 µm with heartbeat, six rats", "in six anaesthetised rats" in page and "10–30 µm with each breath and 2–4 µm with each heartbeat" in page)
check("Budday 2015 slices: 1.389 and 1.895 kPa in figure and text", "grey: 1.389, white: 1.895" in rig and "1.389 kPa in grey matter and 1.895 kPa in white" in page)
check("the chosen 10 µm sway lies inside both reported ranges", 2 <= 10 <= 25 and 10 <= 10 <= 30)
check("70-fold drawn at one scale", "bh = 70 * pw * ph / 20.5" in rig)
check("no bare [source] tag", "[source]" not in page)

print(f"\n{checks - len(failures)} of {checks} checks passed")
sys.exit(1 if failures else 0)
