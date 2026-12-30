"""Ties the page's printed numbers to the saved final runs, independently of the page's own code.

    python -B check_claims.py <rendered page text> [lab states file ...]

Recomputes headline numbers from public/learn-code/oscillations/runs/*.json (not from the data module
the page reads), formats them as the page prints them, and checks that the sentence holding each is in
the rendered page text (written by check_page.mjs in "text" mode). Reruns the three shown programs in a
temporary folder and compares their output with the shown .stdout.txt files byte for byte. Checks the
copy of ratemodel.py against the published file. Exits 1 on any mismatch. Writes nothing into the
repository. Bounds are checked on unrounded values.
"""
import hashlib
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile

import numpy as np
from scipy import stats

sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, "..", "..", "..", ".."))
CODE = os.path.join(REPO, "public", "learn-code", "oscillations")
RUNS = os.path.join(CODE, "runs")
if len(sys.argv) < 2:
    sys.exit("usage: python -B check_claims.py <rendered page text>")
page = " ".join(open(sys.argv[1], encoding="utf-8").read().split())
fails, passed = [], 0


def load(name):
    with open(os.path.join(RUNS, name), encoding="utf-8") as f:
        return json.load(f)


def f3(v):
    s = f"{v:.3f}"
    if s.startswith("0."):
        s = s[1:]
    elif s.startswith("-0."):
        s = "−" + s[2:]
    return s.replace("-", "−")


def f2(v):
    s = f"{v:.2f}"
    return s[1:] if s.startswith("0.") else s.replace("-", "−")


def pc(v):
    """Percent with one decimal, ties rounded up (shares are counts of 400, so x.x5 % ties occur)."""
    import math
    return f"{math.floor(1000 * v + 0.5 + 1e-9) / 10:.1f}%"


def need(phrase, what):
    global passed
    if phrase in page:
        passed += 1
    else:
        fails.append(f"{what}: “{phrase}” not on the page")


def truth(cond, what):
    global passed
    if cond:
        passed += 1
    else:
        fails.append(what)


def tint(v):
    v = np.asarray(v, float)
    h = stats.t.ppf(0.975, len(v) - 1) * v.std(ddof=1) / np.sqrt(len(v))
    return v.mean() - h, v.mean() + h


def iv(v):
    lo, hi = tint(v)
    return f"{f3(lo)} to {f3(hi)}"


def lagtext(v):
    return ("+" if v >= 0 else "−") + f"{abs(v):.1f} ms"


med = lambda v: float(np.median(v))

# ---------------------------------------------------------------- F1
f1 = load("f1_regimes_T60s_dt0.1_runs20.json")
A = {(r["mu_ext_E"], r["sigma"]): r for r in f1["a"]}
cv = lambda mus, s, k="env_cv": [q[k] for m in mus for q in A[(m, s)]["runs"]]
SUS, DAM = (0.8, 0.95), (1.05, 1.2)
sus, dam = cv(SUS, 0.1), cv(DAM, 0.1)
need(f"envelope CV {f3(min(sus))} to {f3(max(sus))} for the sustained runs against {f3(min(dam))} to {f3(max(dam))} for the damped ones", "F1 opening ranges")
overlap = next((s for s in (0.05, 0.1, 0.2, 0.3) if max(cv(SUS, s)) >= min(cv(DAM, s))), None)
need(f"from noise SD {overlap} on the ranges overlap", "F1 overlap")
need((f"held ({f3(min(sus))} to {f3(max(sus))} against {f3(min(dam))} to {f3(max(dam))})" if max(sus) < min(dam)
      else f"failed ({f3(min(sus))} to {f3(max(sus))} against"), "line 1 verdict")
for m in DAM:
    gap = med([q["env_cv"] for q in A[(m, 0.1)]["runs"]]) - med([q["rival"]["env_cv"] for q in A[(m, 0.1)]["runs"]])
    if abs(gap) > 0.06:
        need(f"drive {m}: {'+' if gap >= 0 else '−'}{f3(abs(gap))}", "line 2 gap")
B = [r for r in f1["b"] if r["tau_I"] == 4.0]
B.sort(key=lambda r: r["mu_ext_E"])
fm = [med([q["f_peak"] for q in r["runs"]]) for r in B]
need(f"it rose from {round(fm[0])} Hz at drive {B[0]['mu_ext_E']} to {round(max(fm))} Hz", "frequency against drive")
rho = stats.spearmanr([r["mu_ext_E"] for r in B], fm).correlation
need(f"Spearman {f3(rho)}", "line 4 Spearman")
truth(rho > 0.9, "line 4 by the raw runs")
for mu in (0.8, 1.05):
    T = sorted([r for r in f1["b"] if r["mu_ext_E"] == mu], key=lambda r: r["tau_I"])
    vals = [med([q["f_peak"] for q in r["runs"]]) for r in T]
    need(f"from {round(vals[0])} Hz to {round(vals[-1])} Hz at {'drive 0.8' if mu == 0.8 else '1.05'}", f"tau_I sweep at {mu}")
s6 = [med([q["share6"] for q in A[(m, 0.1)]["runs"]]) for m in DAM]
need(f"medians {f3(s6[0])} and {f3(s6[1])} for the two damped drives", "share above 6 x median")
cyc = [q["cycles_kept"] for m in SUS for q in A[(m, 0.1)]["runs"] if np.isfinite(q["cycles_kept"])]
need(f"about {min(cyc):.1f} to {max(cyc):.1f} cycles for the sustained runs", "cycles kept")

# ---------------------------------------------------------------- F2
f2r = load("f2_locking_T30s_runs20.json")
R2 = {(r["wiring"], r["pulses"]): r["runs"] for r in f2r["rows"]}
lag = lambda w: med([q["lag_ms"] for q in R2[(w, False)]])
gap = abs(lag("hidden source, 2 and 7 ms") - lag("A drives B"))
need(f"lag was {lagtext(lag('A drives B'))} for the link and {lagtext(lag('hidden source, 2 and 7 ms'))} for the hidden source (medians; gap {gap:.2f} ms)", "F2 lags")
need(f"gave {lagtext(lag('hidden source, 4 and 4 ms'))}", "equal-delay lag")
above = {w: sum(q["B_after"]["20"] > f2r["null95"] for q in R2[(w, True)]) for w, _ in R2}
need(f"above the chance level in {above['A drives B']} of 20 runs with the link", "pulse counts link")
need(f"in {above['A drives B and hidden source']} of 20 with the link plus the source", "pulse counts combined")
need(f"and in {above['hidden source, 2 and 7 ms']}, {above['hidden source, 4 and 4 ms']} and {above['no link']} of 20 for the two hidden sources and for no link", "pulse counts null wirings")
truth(gap <= 1.0, "line 6 by the raw runs (gap within 1 ms)")
need(f"concentration exceeds {f2(f2r['null95'])} only 5 % of the time", "null level")

# ---------------------------------------------------------------- F3
f3r = load("f3_confounds_runs20.json")
sf = lambda nz, c, m: [q["spike_field"][nz][c][m] for q in f3r["runs"]]
ratio = lambda nz, c, m: [a / b for a, b in zip(sf(nz, c, m), sf(nz, "base", m))]
mratio = lambda nz, c: [q["spike_field"][nz][c]["matched"]["ppc"] / q["spike_field"][nz][c]["matched"]["ppc_base"] for q in f3r["runs"]]
for c in ("rate +20%", "power +69%", "both", "timing"):
    for m in ("plv", "ppc", "sfc"):
        need(iv(ratio("4.0", c, m)), f"F3 table {c} {m}")
    need(iv(mratio("4.0", c)), f"F3 table {c} matched")
lo, hi = tint(ratio("4.0", "rate +20%", "ppc"))
truth(0.9 <= lo and hi <= 1.1, "line 9 PPC inside the margin (noise 4)")
lo, hi = tint(mratio("4.0", "power +69%"))
need("too wide to show it gone" if not (0.9 <= lo and hi <= 1.1) else ", level", "matched power verdict")
ff = lambda c, k: [q["field_field"][c][k] for q in f3r["runs"]]
need(f"raised coherence from {f3(med(ff('base', 'coherence')))} to {f3(med(ff('power +69%', 'coherence')))}", "field coherence medians")
dt = [a - b for a, b in zip(ff("power +69%", "transfer"), ff("base", "transfer"))]
need(f"the transfer moved by {iv(dt)}", "transfer difference")
lo, hi = tint(dt)
truth(-0.03 <= lo and hi <= 0.03, "line 12 transfer inside ±0.03")
small = [q["spike_field"]["4.0"]["small"]["base|30"]["plv"] for q in f3r["runs"]]
need(f"base PLV was {f3(med(small))}", "small-count PLV")

# ---------------------------------------------------------------- F4
f4r = load("f4_behaviour_exp400.json")
rows = {r["row"]: r for r in f4r["rows"]}
called = lambda n, t: float(np.mean([p[t] < 0.05 for p in rows[n]["p"]]))
course = ["rho 0", "rho 0.5", "rho 0.8", "rho 0.9"]
sh = [called(n, "shuffle") for n in course]
need(f"called {pc(min(sh))} to {pc(max(sh))} of rhythm-free experiments rhythmic", "F4 shuffle range")
ar = [called(n, "ar1") for n in ["no course"] + course]
need(f"The aperiodic surrogate called {pc(min(ar))} to {pc(max(ar))}", "F4 surrogate range")
lo_b, hi_b = stats.binom.ppf(0.025, 400, 0.05) / 400, stats.binom.ppf(0.975, 400, 0.05) / 400
truth(abs(lo_b - 0.03) < 1e-12 and abs(hi_b - 0.0725) < 1e-12, "F4 band is 3.0 % to 7.25 %")
need("3.0 % to 7.25 %", "F4 band on the page")
need(f"({pc(called('no course', 'shuffle'))})", "line 13 value")
for a in (0.15, 0.25, 0.5):
    need(pc(called(f"rho 0.8, rhythm {a}", "ar1")), f"surrogate power at {a}")

# ---------------------------------------------------------------- programs and the copy
digest = hashlib.sha256(open(os.path.join(CODE, "ratemodel.py"), "rb").read()).hexdigest()
truth(digest == "f61194576708b0efa7b1f5cfe4ad0d902c56c4b53e5f2cd119247c098a1df5e9", "ratemodel.py hash")
truth(open(os.path.join(CODE, "ratemodel.py"), "rb").read() == open(os.path.join(REPO, "public", "learn-code", "ratenet", "ratemodel.py"), "rb").read(), "ratemodel.py equals the published file")
with tempfile.TemporaryDirectory() as tmp:
    for f in ("ratemodel.py", "engine.py", "one_rhythm.py", "pulse_test.py", "practice_4_solution.py", "plv_mean_check.py"):
        shutil.copy(os.path.join(CODE, f), tmp)
    env = dict(os.environ, OMP_NUM_THREADS="1", PYTHONIOENCODING="utf-8")
    for prog in ("one_rhythm.py", "pulse_test.py", "practice_4_solution.py", "plv_mean_check.py"):
        out = subprocess.run([sys.executable, "-B", prog], cwd=tmp, capture_output=True, env=env).stdout
        shown = open(os.path.join(CODE, prog.replace(".py", ".stdout.txt")), "rb").read()
        truth(out.replace(b"\r\n", b"\n") == shown.replace(b"\r\n", b"\n"), f"{prog} output differs from the shown file")

# ---------------------------------------------------------------- practice 4 solution, worded as printed
p4 = dict(re.findall(r"^(.+?): p < \.05 in (\d+) of 200", open(os.path.join(CODE, "practice_4_solution.stdout.txt"), encoding="utf-8").read(), re.M))
need(f"The shuffle called {100 * int(p4['shuffle']) / 200:.1f} %", "practice 4 shuffle rate as printed")
need(f"the AR(1) surrogate called {100 * int(p4['AR(1) surrogate']) / 200:.1f} % ({p4['AR(1) surrogate']} of 200", "practice 4 surrogate rate as printed")
z = 1.959964; k4 = int(p4["AR(1) surrogate"]); q4 = k4 / 200
c4 = (q4 + z * z / 400) / (1 + z * z / 200); h4 = z * np.sqrt(q4 * (1 - q4) / 200 + z * z / 160000) / (1 + z * z / 200)
need(f"Wilson interval runs from {100 * (c4 - h4):.1f} % to {100 * (c4 + h4):.1f} %", "practice 4 Wilson interval")
truth(c4 - h4 > 0.05, "practice 4: surrogate rate above 5 % (else drop 'above its nominal')")
need("somewhat above its nominal 5 %", "practice 4 wording")

# ---------------------------------------------------------------- line 12b: expected mean PLV, as printed
pm = re.findall(r"mean PLV of 30 phases ([0-9.]+); root mean square [0-9.]+; formula ([0-9.]+)", open(os.path.join(CODE, "plv_mean_check.stdout.txt"), encoding="utf-8").read())
truth(len(pm) == 2, "plv_mean_check output has two rows")
need(f"the expected mean PLV of 30 phases is {f3(float(pm[0][0]))} and {f3(float(pm[1][0]))}", "12b expected mean PLV as printed")
need(f"the line's formula gives {f3(float(pm[0][1]))} and {f3(float(pm[1][1]))}", "12b formula as printed")
obs = [med([q["spike_field"][nz]["small"]["base|30"]["plv"] for q in f3r["runs"]]) for nz in ("4.0", "1.0")]
truth(all(abs(o - float(m)) <= 0.0015 for o, (m, _) in zip(obs, pm)), "12b observed PLV within .001 of the expected mean")
need("plv_mean_check.py", "12b program named on the page")

# Brookshire 2022, Table 1 (read 29 Dec 2026 on PMC9489532): false positives over 1,000 simulated experiments per noise type
BK = {"fully random": (0.083, 0.028), "white noise": (0.219, 0.038), "random walk": (0.460, 0.044), "AR(1)": (0.226, 0.027)}
need("called 21.9% rhythmic when each person’s course was white noise held over trials, 22.6% when it was AR(1) noise and 46.0% when it was a random walk (8.3% on fully random data), while an AR surrogate called 2.7% to 4.4%", "Brookshire 2022 Table 1 rates")
truth(min(v[1] for v in BK.values()) == 0.027 and max(v[1] for v in BK.values()) == 0.044, "Brookshire AR surrogate range 2.7 to 4.4 %")
need("no evidence for behavioural rhythms in attentional switching after accounting for aperiodic temporal structure", "Brookshire 2022 abstract quotation")
need("Bastos et al. 2012, a theoretical review", "Bastos 2012 named as a review")
truth("[source]" not in page, "no bare [source] tag on the page")

print(f"{passed} checks passed, {len(fails)} failed")
for f in fails:
    print("FAIL", f)
sys.exit(1 if fails else 0)
