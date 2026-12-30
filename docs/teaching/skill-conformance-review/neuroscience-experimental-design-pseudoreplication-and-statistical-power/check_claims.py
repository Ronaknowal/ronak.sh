"""python -B check_claims.py

Checks the lesson's numbers against their sources, and fails (exit code 1) on any mismatch.

1. The data module src/learn/data/expdesign-results.js equals what make_results.py builds
   from the saved runs now (built into a temporary file, compared, deleted).
2. Exact values recomputed from world.py: the hand rule, the ceiling, the counting trap,
   the shipped printout of study.py (rerun and compared byte for byte).
3. Sentences of the rendered page (rendered-page.txt, saved from the built page) carry the
   numbers the runs give, each tied to its sentence.
4. Success lines of section 8 recomputed from the runs.
5. Practice answers: none appears in the page outside the practice section, in a drawing
   label, or in any lab state swept by check_page.mjs (rendered-lab-states.txt).
Runs from the repository alone; writes nothing into the repository.
"""
import json
import os
import re
import subprocess
import sys
import tempfile

import numpy as np
from scipy import stats

sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", "..", ".."))
CODE = os.path.join(ROOT, "public", "learn-code", "expdesign")
sys.path.insert(0, CODE)
import world as W  # noqa: E402

fails = []


def check(ok, what):
    print(("ok   " if ok else "FAIL ") + what)
    if not ok:
        fails.append(what)


def runs(name):
    return json.load(open(os.path.join(CODE, "runs", name + ".json"), encoding="utf-8"))


# 1. data module
tmp = tempfile.NamedTemporaryFile(suffix=".js", delete=False)
tmp.close()
subprocess.run([sys.executable, "-B", os.path.join(HERE, "make_results.py"), tmp.name], check=True, capture_output=True)
built = open(tmp.name, encoding="utf-8").read()
os.unlink(tmp.name)
shipped = open(os.path.join(ROOT, "src", "learn", "data", "expdesign-results.js"), encoding="utf-8").read()
check(built == shipped, "data module equals a fresh build from runs/")
check("NaN" not in shipped, "data module holds no NaN")

# 2. exact values
check(abs(W.hand_rule(0.2, 50) - 0.5509093442485473) < 1e-12, "hand rule at ICC .2, 50 cells is .551")
check(abs(W.power_between(15, 20, 1e-12, 3, 1) - 0.111) < 0.0005, "ceiling at 3 rats per arm rounds to .111")
share9, mean9 = W.detected(9.0)
share12, mean12 = W.detected(12.0)
check(f"{mean12:.1f}" == "116.3" and f"{mean9:.1f}" == "98.5" and f"{share12:.3f}" == "0.381" and f"{share9:.3f}" == "0.570",
      "counting trap 116.3 -> 98.5 uV, .381 -> .570")
env = dict(os.environ, OMP_NUM_THREADS="1")
out = subprocess.run([sys.executable, "-B", "study.py"], cwd=CODE, capture_output=True, text=True, env=env).stdout
saved = open(os.path.join(CODE, "study.stdout.txt"), encoding="utf-8").read()
check(out.replace("\r\n", "\n") == saved.replace("\r\n", "\n"), "study.py reprints study.stdout.txt exactly")
page_jsx = open(os.path.join(ROOT, "src", "learn", "data", "topics", "expdesign.jsx"), encoding="utf-8").read()
check(saved.strip().replace("\r\n", "\n") in page_jsx.replace("\r\n", "\n"), "the page shows study.stdout.txt verbatim")

# 3. sentences of the rendered page
page = open(os.path.join(HERE, "rendered-page.txt"), encoding="utf-8").read()
F1, F2, F3, F4, F5 = (runs(k)["rows"] for k in ("F1", "F2", "F3", "F4", "F5"))
pc = lambda v: f"{100 * v:.1f}%"
p3 = lambda v: f"{v:.3f}".replace("0.", ".", 1) if v >= 0 else "−" + f"{-v:.3f}".replace("0.", ".", 1)
f1 = lambda a, c, i: next(r for r in F1 if r["n_a"] == a and r["n_c"] == c and abs(r["icc"] - i) < 1e-9)
f2 = lambda a: next(r for r in F2 if r["n_a"] == a)
f4 = lambda s, a: next(r for r in F4 if r["sigma_s"] == s and r["animals"] == a)


def said(fragment, what):
    check(fragment in page, f"{what}: “{fragment}”")


said(f"does nothing “significant” in {pc(f1(3, 50, .2)['cells_t'])} of simulated studies with three rats per arm", "opening, cell-level rate")
said(f"{pc(f1(3, 50, 0)['cells_t'])} when rats do not differ at all, {pc(f1(3, 50, .5)['cells_t'])} at ICC .5", "opening, ICC range")
said(f"hand rule gives {round(100 * W.hand_rule(.05, 50))}%, {round(100 * W.hand_rule(.2, 50))}% and {round(100 * W.hand_rule(.5, 50))}%", "opening, hand rule")
lo, hi = min(r["means_t"] for r in F1), max(r["means_t"] for r in F1)
said(f"keeps its rate between {pc(lo)} and {pc(hi)} in all 18 settings with equal cells per rat (with unequal cells it ranged from {pc(min(r['size_means_t'] for r in F5))} to {pc(max(r['size_means_t'] for r in F5))})", "opening, animal-means range, balanced and unequal")
said(f"kept a lead of {p3(f2(3)['diff_matched_hboot_minus_means']['mean'])} in power at three rats per arm that turned into a deficit of {p3(-f2(12)['diff_matched_hboot_minus_means']['mean'])} at twelve", "opening, bootstrap at equal rate")
said(f"never passes {p3(W.power_between(15, 20, 1e-12, 3, 1))}", "opening, ceiling")
said(f"lifts the power of six rats from {p3(f4(20, 6)['exact_between'])} to {p3(f4(0, 6)['exact_between'])} with split arms to between {p3(f4(20, 6)['exact_within'])} and {p3(f4(0, 6)['exact_within'])}", "opening, both arms per rat")
said(f"from {mean12:.1f} to {mean9:.1f} µV while no cell changes", "opening, counting trap")
said("22% (95% interval 17 to 29%) replicated the right entity, 46% (38 to 53%) had pseudoreplication, and 32% (26 to 39%)", "Lazic 2018 figures")
said("53% “included this type of data”", "Aarts 2014 figure")
check(round(100 * 2 / 17) == 12 and round(100 * 5 / 14) == 36, "Lazic 2010: 2 of 17 is 12%, 5 of 14 is 36%")
said("of the 17 papers that used statistical tests, 3 described their design fully enough to judge, and 2 of those had pseudoreplication (12% of the 17); of the 14 that did not, 5 (36%) were suspected of it", "Lazic 2010 counts (full text, 29 Dec)")
said("of 49 neuroscience meta-analyses from 2011, 730 studies in all, and put the median at 21%", "Button 2013 median power, as summarised by Nord 2017")
# the trace drawing of section 6: the same six spikes against two thresholds of six times the floor
rig = open(os.path.join(ROOT, "src", "learn", "components", "lesson-labs", "expdesign-reading-flow", "ExpdesignRigFigures.jsx"), encoding="utf-8").read()
spikes = [int(v) for v in re.findall(r"\{ t: [0-9.]+, a: (\d+) \}", rig.split("const SPIKES = [", 1)[1].split("];", 1)[0])]
bare = [a for a in spikes if a > 6 * 12]
coat = [a for a in spikes if a > 6 * 9]
check(spikes == [124, 64, 92, 58, 148, 66], "trace drawing spikes as listed in its source")
said("the dashed line sits at six times that, −72 µV, and only the spikes of 124, 92 and 148 µV cross it: three counted", "trace: bare threshold and counted spikes")
check(bare == [124, 92, 148] and len(coat) == 6, "trace: 3 spikes counted at 72 µV, 6 at 54 µV")
said(f"falls from {sum(bare) / len(bare):.0f} to {sum(coat) / len(coat):.0f} µV [ours, from the drawn sizes]", "trace: mean of counted spikes")
said("−2293.579 against −2293.806", "F5 diagnosis likelihoods")
said("2.6% of studies without an effect and 7.9% with one", "F5 failed decision check")
cp = lambda n: W.power_between(15, 20, 40, 3, n)
said(f"power is {p3(cp(5))} at 5 cells per rat, {p3(cp(20))} at 20, {p3(cp(100))} at 100", "section 4, ceiling curve")
said(f"Twenty rats per arm reach {p3(W.power_between(15, 20, 40, 20, 20))}", "section 4, twenty rats")
s6 = max(abs(r["exact"] - r["sim"]) for r in F3)
said(f"the largest gap was {p3(s6)}", "section 4, F3 gap")
for r in F5:
    d = r["diff_lmm_t_minus_means_t"]
    if d["mean"] - d["half"] > 0:
        said(f"{r['n_a']} rats per arm at ICC {str(r['icc']).replace('0.', '.')} (+{p3(d['mean'])} ± {p3(d['half'])})", "F5 lead")
for r in F1:
    icc = "0" if r["icc"] == 0 else str(r["icc"]).replace("0.", ".")
    name = f"{r['n_a']} rats per arm, {r['n_c']} cells, ICC {icc}"
    row = f"{name}\t{pc(r['cells_t'])}\t{pc(r['means_t'])}\t{pc(r['lmm_z'])}\t{pc(r['lmm_t'])}\t{pc(r['hboot'])}"
    said(row, "F1 table row")

# 4. success lines
s1 = [r for r in F1 if abs(r["means_t"] - .05) > .0135]
s2 = [r for r in F1 if r["icc"] > 0 and abs(r["cells_t"] - r["hand_rule"]) > .05]
s3 = [r for r in F1 if r["same_lmm_t_means_t"] < .97]
print(f"success lines: 1 failed in {len(s1)}, 2 failed in {len(s2)}, 3 failed in {len(s3)} (all ICC 0: {all(r['icc'] == 0 for r in s3)})")
said(f"failed in {len(s1)}:", "line 1 result")
s4 = [r for r in F1 if (r["icc"] == 0 and r["hboot"] >= .03) or (r["n_a"] == 3 and r["icc"] >= .2 and r["hboot"] <= .08)]
said(f"the bootstrap below 3% at ICC 0, and above 8% at 3 rats per arm with ICC .2 or more\tfailed in {len(s4)}:", "line 4 result")
worst = f1(3, 50, 0)
check(worst["check_z_differ"] > .02, "line 5: the balanced first-rule check exceeds 2% at 3 rats, 50 cells, ICC 0")
said(f"failed: in the balanced runs under the first rule (only fits returning no number set aside), {pc(worst['check_z_differ'])} at 3 rats per arm, 50 cells, ICC 0", "line 5 result")
later = max(max(r["check_z_differ"], r["check_t_differ"]) for r in F1[12:])
said(f"under the later rule at most {100 * later:.2f}%", "line 5, later rule")
said(f"differed in at most {100 * later:.2f}%", "section 3 deeper, later rule")
said(f"kept only {200 - f1(12, 50, 0)['check_failed_fits']} of 200", "section 3 deeper, thinnest coverage")
lead = [r for r in F5 if r["diff_lmm_t_minus_means_t"]["mean"] - r["diff_lmm_t_minus_means_t"]["half"] > 0]
check(len(lead) == 2 and all(r["icc"] == .05 for r in lead), "F5: the mixed model leads in 2 of 9 settings, both at ICC .05")
said(f"led the animal-means test with an interval clear of zero in {len(lead)} of {len(F5)} settings", "F5 lead count")
said(f"(ICC .05, at {' and '.join(str(r['n_a']) for r in lead)} rats per arm; not settled at the other settings)", "Readiness, F5 lead")
said("divided by 0.6745", "threshold as N3's scaled MAD")
said("the number of mice, 8, not 36", "practice 2 solution names the mice")
check(s6 < .01, "line 6 holds")
s7 = max(max(abs(r["exact_within"] - r["sim_within"]), abs(r["exact_between"] - r["sim_between"])) for r in F4)
check(s7 < .01, "line 7 holds")
gap = min(min(r["check"]["null"]["numpy_minus_statsmodels_loglik_min"], r["check"]["alt"]["numpy_minus_statsmodels_loglik_min"]) for r in F5)
check(gap >= -1e-6, "F5 likelihood check holds in every setting")
anchor = runs("F5-anchor")["largest_abs_z_difference"]
check(anchor < 1e-4, "numpy fit agrees with the balanced closed form")

# 5. practice leaks
practice_at = page.find("Practice\n")
body = page[:practice_at] if practice_at > 0 else page
labels = open(os.path.join(HERE, "rendered-labels.txt"), encoding="utf-8").read()
states = open(os.path.join(HERE, "rendered-lab-states.txt"), encoding="utf-8").read()
answers = {
    "1": ["the well is the experimental unit", "n = 24 wells", "360 units", "The plate, with its day"],
    "2": ["2.65", "23%", "1.63", "36 independent", "0.23"],
    "3": ["166.5", "1.70", "1.83", "0.36", "0.40", "23 animals per arm", "0.81"],
    "4": ["per-rat counts"],
    "5": ["hold out whole sessions", "leave one session out", "interpolates within sessions"],
    "6": ["two one-sided", "±5 µV", "−7 to 15 µV"],
}
for k, items in answers.items():
    for a in items:
        check(a not in body and a not in labels and a not in states, f"practice {k}: “{a}” is not given away")
# Lab 1 can never be set to practice 2's setting, nor lab 2 to practice 3's.
icc_steps, cell_steps = [0, .05, .2, .35, .5, .8], [1, 2, 5, 10, 20, 50, 100, 200, 500]
check(all(abs(1 + (c - 1) * i - 2.65) > 1e-9 for i in icc_steps for c in cell_steps), "no lab-1 state has practice 2's design effect")
check(all(round(100 * W.hand_rule(i, c)) != 23 for i in icc_steps for c in cell_steps), "no lab-1 state prints practice 2's rate")

print("FAILED:", len(fails)) if fails else print("all claims hold")
sys.exit(1 if fails else 0)
