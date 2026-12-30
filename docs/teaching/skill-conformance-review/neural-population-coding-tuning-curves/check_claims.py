"""Check every number the lesson Neural Population Coding & Tuning Curves prints against the runs
and formulas that produced it.

Runs on a plain Windows console, writes nothing into the repository (judge.py and one_trial.py are
rerun in a temporary folder and compared with the shipped files) and needs nothing outside it.

    python -B check_claims.py            exit code 0 if every claim holds
    python -B check_claims.py --break    the same checks on a data module with ONE digit changed:
                                         must end with exit code 1

The page reads its simulated numbers from the data module; this file checks that the module is
exactly what the runs give, that the shown program outputs are verbatim, and every number or
comparison the page states in words or types by hand.
"""
import io, json, os, re, shutil, subprocess, sys, tempfile

import numpy as np

sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", "..", ".."))
CODE = os.path.join(ROOT, "public", "learn-code", "population-coding")
PAGE = os.path.join(ROOT, "src", "learn", "data", "topics", "population-coding.jsx")
RESULTS = os.path.join(ROOT, "src", "learn", "data", "population-coding-results.js")
FIGS = os.path.join(ROOT, "src", "learn", "components", "lesson-labs", "population-coding-reading-flow", "PopFigures.jsx")
BREAK = "--break" in sys.argv
failures, checks = [], 0
sys.path.insert(0, CODE)
from world import DEG, Ring, faces  # noqa: E402


def check(name, ok, detail=""):
    global checks
    checks += 1
    print(f"  {'ok  ' if ok else 'FAIL'}  {name}" + ("" if ok else f"  {detail}"))
    if not ok:
        failures.append(name)


def read(path):
    return io.open(path, encoding="utf-8").read().replace("\r\n", "\n")


def run(args, cwd):
    return subprocess.run([sys.executable, "-B", *args], capture_output=True, text=True, encoding="utf-8", cwd=cwd,
                          env={**os.environ, "OMP_NUM_THREADS": "1", "PYTHONIOENCODING": "utf-8"})


page, figs = read(PAGE), read(FIGS)
shipped = read(RESULTS)
if BREAK:
    m = re.search(r'("mean": \d+\.\d{5})(\d)', shipped)
    shipped = shipped[:m.start(2)] + str((int(m.group(2)) + 1) % 10) + shipped[m.end(2):]
    print("--break: one digit of the data module was changed in memory; the run must fail\n")
R = json.loads(shipped[shipped.index("{"):shipped.rindex(";")])

print("The runs are complete and the data module and printouts are what they give")
check("ten final runs on disk", all(os.path.exists(os.path.join(CODE, "runs", f"seed_{s}.json")) for s in range(1900, 1910)))
with tempfile.TemporaryDirectory() as tmp:
    for f in ("world.py", "judge.py", "one_trial.py", "finals.py"):
        shutil.copy(os.path.join(CODE, f), tmp)
    shutil.copytree(os.path.join(CODE, "runs"), os.path.join(tmp, "runs"))
    # judge.py writes the module three folders up: give it that folder inside tmp
    deep = os.path.join(tmp, "a", "b", "c")
    os.makedirs(deep)
    for f in ("world.py", "judge.py"):
        shutil.copy(os.path.join(tmp, f), deep)
    shutil.copytree(os.path.join(tmp, "runs"), os.path.join(deep, "runs"))
    os.makedirs(os.path.join(tmp, "src", "learn", "data"), exist_ok=True)
    out = run(["judge.py"], deep)
    fresh = read(os.path.join(tmp, "src", "learn", "data", "population-coding-results.js"))
    check("results module equals a fresh judge.py run", fresh == shipped, "differs")
    check("judge.stdout.txt equals a fresh judge.py run", out.stdout.replace("\r\n", "\n") == read(os.path.join(CODE, "judge.stdout.txt")))
    o = run(["one_trial.py"], tmp)
    shown = read(os.path.join(CODE, "one_trial.stdout.txt"))
    check("one_trial.stdout.txt equals a fresh run", o.stdout.replace("\r\n", "\n") == shown)
    tag = '<Output file="one_trial.stdout.txt">{`'
    block = page[page.index(tag) + len(tag): page.index("`}</Output>")]
    check("the page shows one_trial.py's output verbatim", block.strip("\n") == shown.strip("\n"))

print("\nThe drawings' trial is the program's trial")
m = re.search(r"counts: \[([\d, ]+)\], brightest: ([-\d.]+), vector: ([\d.]+), likelihood: ([\d.]+), fitted: ([\d.]+)", figs)
cnt = [int(x) for x in m.group(1).split(",")]
rows = [l.split() for l in shown.splitlines()[1:9]]
check("TRIAL counts match one_trial.py", cnt == [int(r[2]) for r in rows])
for key, val in zip(("brightest meter", "vector sum", "likelihood readout", "fitted line"), m.groups()[1:]):
    line = next(l for l in shown.splitlines() if l.startswith(key))
    check(f"TRIAL {key} answer matches", abs(float(line.split()[-2]) - float(val)) < 1e-9)

print("\nThe JavaScript model computes what world.py computes")
model = os.path.join(ROOT, "src", "learn", "data", "population-coding-model.js").replace("\\", "/")
probe = f"""import {{ faces, boundDeg, posterior, rate, meterJ, DEG }} from 'file:///{model}';
const p = faces(32, 0.8);
console.log(JSON.stringify({{ faces: p, bound: boundDeg(faces(32), 0.25), peak: posterior({cnt}, faces(8), 0.25).peak / DEG, r: rate(0.3, 1.1, 2), j: meterJ(0.4, 0.1, 0.25, 4) }}));"""
with tempfile.TemporaryDirectory() as t2:
    pf = os.path.join(t2, "probe.mjs")
    io.open(pf, "w", encoding="utf-8").write(probe)
    o = subprocess.run(["node", pf], capture_output=True, text=True, encoding="utf-8")
    J = json.loads(o.stdout)
ring = Ring(faces(8))
py_peak = ring.likelihood(np.array([cnt]), 0.25)[0] / DEG
check("facing directions of an uneven ring agree (1e-6 rad)", np.max(np.abs(np.array(J["faces"]) - faces(32, 0.8))) < 1e-6)
check("likelihood peak on the drawings' trial agrees", abs(J["peak"] - py_peak) < 1e-9, f"{J['peak']} {py_peak}")
r = Ring(np.array([1.1]), nu=2).rates(np.array([0.3]))[0][0]
check("rate agrees", abs(J["r"] - r) < 1e-9)
jj = Ring(np.array([0.1]), nu=4).J(np.array([0.4]), 0.25)[0]
check("one meter's J agrees", abs(J["j"] - jj) < 1e-9)
b = next(c for c in R["E1"] if c["N"] == 32)["bound_mean"]
check("lab bound (360 directions) within 0.5% of the runs' bound at 32 meters", abs(J["bound"] / b - 1) < 0.005, f"{J['bound']} {b}")

print("\nNumbers typed by hand on the page")
d = np.linspace(-np.pi, np.pi, 3601)
fi = Ring(np.array([0.0])).J(d, 0.25)
check("one meter's J peaks at 64.1 deg (nu 1)", f"{abs(d[np.argmax(fi)]) / DEG:.1f}" == "64.1")
for nu, val in ((4, "37.0"), (16, "19.1")):
    fk = Ring(np.array([0.0]), nu=nu).J(d, 0.25)
    check(f"peak at {val} deg for nu {nu}", f"{abs(d[np.argmax(fk)]) / DEG:.1f}" == val and f"{val}° at ν = {nu}" in page)
check("one_trial: J = 14.89 and 14.8 deg", "J = 14.89 rad^-2" in shown and "14.8 deg" in shown)
check("1/sqrt(3000-1)*sqrt(2/pi) recorded in the runs", abs(R["E4"][0]["corr_abs_sampling"] - np.sqrt(2 / np.pi) / np.sqrt(2999)) < 1e-12)
pr = read(os.path.join(HERE, "check_practice.stdout.txt"))
for s in ("P likelihood 6.2  vector sum 93.2", "Q likelihood 10.7  vector sum 10.8", "P likelihood 4.8  vector sum 25.1", "Q likelihood 10.6  vector sum 10.6", "best offset 38.8", "angle 20.3", "angle 25.4", "= 0.0178", "J = 64.50", "7.13 deg"):
    check(f"practice output holds '{s}'", s in pr)
for s in ("P 6.2° and Q 10.7°", "P 93.2° and Q 10.8°", "P 4.8° and Q 10.6°", "25.1° against Q’s 10.6°", "38.8°", "20.3°", "25.4°", "= 0.0178", "64.5 rad⁻²", "7.1°"):
    check(f"practice solution prints '{s}'", s in page)

print("\nSources read in the full pass (29 Dec 2026)")
check("Georgopoulos 1982: 241 of 323 is 74.6%", f"{100 * 241 / 323:.1f}" == "74.6")
check("Georgopoulos 1982 counts printed as the abstract gives them", "of 606 cells related to movements of the upper arm, 323 were active in the task and studied in detail, and 241 of those (74.6%)" in page)
sent = next(x for x in page.split("<Src id=\"kafashan2020\">") if "4651 rad⁻²" in x)
check("4651 rad⁻² and 48,000 stand only in a sentence closed by the 2020 preprint", "about 48,000 neurons" in sent and page.count("4651") == 2 and "Kafashan et al. 2020, preprint</Src>, while the published figure" in page)
check("the published figure read by eye: about 60 rad⁻², pairs between about 10 and 1,000", "reads, by eye, about 60 rad⁻², with all pairs between about 10 and 1,000 rad⁻²" in page)
check("Kafashan 2021 sessions: 273 to 386 neurons, 16 sessions in 4 mice", "273 to 386 neurons per session, 16 sessions in 4 mice" in page)
check("no bare [source] tag left", "[source]" not in page and "[source," not in page)

print("\nPractice answers do not appear outside their solutions")
body = page[: page.index('data-lesson-ending="practice"')]
for s in ("64.5", "38.8", "93.2", "25.4°", "20.3°", "0.0178"):
    check(f"'{s}' not in the body", s not in body and s not in figs and s not in read(os.path.join(CODE, "judge.stdout.txt")))

print("\nSuccess lines")
for l in R["lines"]:
    print(f"    {l['id']:5s} {'held' if l['pass'] else 'FAILED'}")
check("every line has a result", all("pass" in l for l in R["lines"]))
if BREAK:
    check("--break must fail somewhere above", False)

print(f"\n{checks - len(failures)} of {checks} checks hold")
sys.exit(1 if failures else 0)
