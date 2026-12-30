"""Ties the page's printed numbers to the saved raw runs, independently of the page's own code.

    python check_claims.py [rendered page text]

Recomputes every headline number from public/learn-code/neurostates/runs/*.json (not from the data
module the page reads), formats it as the page prints it, and checks that the sentence holding it is in
the rendered page text (default: rendered-page.txt beside this file). It also reruns the three page
programs in a temporary folder and compares their output with the shown .stdout.txt files byte for byte.
Exits 1 on any mismatch. Writes nothing into the repository.
"""
import json
import os
import shutil
import subprocess
import sys
import tempfile

import numpy as np
from scipy import stats

sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, "..", "..", "..", ".."))
CODE = os.path.join(REPO, "public", "learn-code", "neurostates")
RUNS = os.path.join(CODE, "runs")
page_path = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "rendered-page.txt")
page = " ".join(open(page_path, encoding="utf-8").read().split())
failures = []


def load(name):
    with open(os.path.join(RUNS, name + ".json")) as f:
        return json.load(f)


def f3(v):
    if abs(v) < 0.0005:
        return "0"
    s = f"{v:.3f}"
    s = s.replace("-0.", "−.").replace("0.", ".", 1) if s.startswith(("0.", "-0.")) else s
    return s.replace("-", "−")


def pc(v):
    return f"{100 * v:.1f}%"


def need(phrase, what):
    if phrase not in page:
        failures.append(f"{what}: “{phrase}” not on the page")


def t_half(v):
    v = np.asarray(v, float)
    return v.mean(), stats.t.ppf(0.975, len(v) - 1) * v.std(ddof=1) / np.sqrt(len(v))


# ---------------------------------------------------------------- F1
rows = load("f1_main")["rows"] + load("f1_extras")["rows"]


def group(cells, q, rel=0.5, trials=600):
    return [r for r in rows if r["cells"] == cells and r["q_inner"] == q and r["rel"] == rel and r["trials"] == trials]


def med(cells, q, arm, **kw):
    return float(np.median([r["share"][arm] for r in group(cells, q, **kw)]))


CELLS = [5, 10, 20, 40, 80, 320]


def diff(cells, q):
    return t_half([r["share"]["peer reading"] - r["share"]["camera readings"] for r in group(cells, q)])


def lead_from(q):
    for n in CELLS:
        if all(diff(m, q)[0] - diff(m, q)[1] > 0 for m in CELLS if m >= n):
            return n
    return None


lead25, lead0 = lead_from(0.25), lead_from(0.0)
need(f"from {lead25} cells on, in our world where part of the shared state is unseen", "crossing with unseen state")
need(f"from {lead0} cells on in the same world with no unseen state", "crossing without unseen state")
for q in (0.25, 0.0):
    m, h = diff(5, q)
    if not m + h < 0:
        failures.append(f"at 5 cells the cameras are said to lead (q {q}) but {m:+.3f} ± {h:.3f}")
need(f"the other cells predicted a median {f3(med(80, .25, 'peer reading'))} of the single-trial variation, the cameras {f3(med(80, .25, 'camera readings'))}, the pupil alone {f3(med(80, .25, 'pupil'))}, and two means split by running {f3(med(80, .25, 'running split'))}, while the most that any reading could predict was {f3(med(80, .25, 'limit'))}", "opening, 80 cells")
for n in CELLS:
    for arm in ["running split", "pupil", "camera readings", "peer reading", "limit"]:
        need(f"{f3(med(n, .25, arm))} | {f3(med(n, 0.0, arm))}", f"table F1 {n} cells {arm}")
need(f"{f3(med(80, .25, 'pupil', rel=0.2))} at reliability .2, {f3(med(80, .25, 'pupil'))} at .5 and {f3(med(80, .25, 'pupil', rel=0.8))} at .8", "pupil reliability")
ratio = med(80, 0.0, "camera readings") / med(80, 0.0, "linear on true states")
need(("held" if ratio >= 0.7 else "failed") + f" ({f3(ratio)}", "line 3")
gap_pop = abs(med(80, .25, "population total", trials=1200) - med(80, .25, "population total"))
others = [a for a in ["running split", "pupil", "camera readings", "peer reading", "camera + peers", "linear on true states", "limit"]
          if abs(med(80, .25, a, trials=1200) - med(80, .25, a)) > 0.03]
need(f"failed in {1 + len(others)}: population total ({f3(gap_pop)})" if gap_pop > 0.03 else "", "line 4")

# ---------------------------------------------------------------- F2
f2 = load("f2_wirings")["cases"]
main = {c["wiring"]: c for c in f2 if c["kind"] == "main"}
corrs = [r["corr"] for w in "ABC" for r in main[w]["runs"]]
need(f"the observed correlation lay between {f3(min(corrs))} and {f3(max(corrs))}", "wirings correlation")
sl_ac = [r["set_slope"] for w in "AC" for r in main[w]["runs"]]
sl_b = [r["set_slope"] for r in main["B"]["runs"]]
need(f"{f3(min(sl_ac))} to {f3(max(sl_ac))} in A and C and {f3(min(sl_b))} to {f3(max(sl_b))} in B", "set-face slopes")
for c in f2:
    if c["wiring"] == "A" and max(c["tau_f"], c["tau_y"]) >= 2:
        lags = [r["lag"] for r in c["runs"]]
        follows = sum((g > 0) if c["tau_y"] > c["tau_f"] else (g < 0) for g in lags)
        if follows < 19:
            name = f"cell {c['tau_y']} bins slower" if c["tau_y"] > c["tau_f"] else f"camera {c['tau_f']} bins slower"
            need(f"{name} ({follows} of 20", "line 6")
fv = np.mean([r["face_var"] for r in main["C"]["runs"]])
fs = np.mean([r["face_var_silenced"] for r in main["C"]["runs"]])
need(f"from {f3(fv)} to {f3(fs)}", "silencing")

# ---------------------------------------------------------------- F3
f3r = load("f3_regress_out")
truth = f3r["truths"]


def coef(cell, arm):
    return [r["coef"][arm] for r in f3r["runs"] if r["cell"] == cell]


g_lick = float(np.median(coef("grating", "lick")))
l_lick = float(np.median(coef("lick-only", "lick")))
need(f"({f3(g_lick)} instead of 1)", "opening, grating cell")
need(f"a false negative effect ({f3(l_lick)})", "opening, lick-only cell")
m, h = t_half(coef("lick-only", "lick"))
need(f"mean of the 20 runs {f3(m)}, 95% t interval of that mean {f3(m - h)} to {f3(m + h)}", "lick-only interval")
need(f"0, {f3(truth['lick-only']['total'])}", "lick-only total (estimated)")
need("1.000, 1.000", "exact totals of the cells without a lick path")
for cell in ["lick-only", "grating", "decision", "uninstructed"]:
    plain = float(np.median(coef(cell, "plain difference")))
    if abs(plain - truth[cell]["total"]) > 0.05:
        failures.append(f"plain difference off for {cell}")
    need(f3(plain), f"plain difference {cell}")
for c in f3r["confound"]:
    adj = np.mean([v["adjusted"] for v in c["runs"]])
    need(f"{f3(adj)} at reliability {str(c['rel']).replace('0.', '.')} (formula {f3(c['formula_coef'])})", "residual confound")

# ---------------------------------------------------------------- F4
f4 = {r: load(f"f4_{r}") for r in ["tau0", "tau2", "tau5", "tau20", "tau100", "trend", "walk", "coupled"]}
need(f"passed the ordinary test of a correlation in {pc(f4['tau5']['rates']['naive'])} to {pc(f4['tau100']['rates']['naive'])} of pairs", "opening, drift")
gap = max(abs(f4[t]["hand_rule"] - f4[t]["rates"]["naive"]) for t in ["tau2", "tau5", "tau20", "tau100"])
need(f"the hand rule tracked it within {f3(gap)}", "hand rule gap")
need(f"failed when both series fell over every session ({pc(f4['trend']['rates']['n_eff'])})", "trend correction")
need(f"session permutation found it in {pc(f4['coupled']['rates']['session'])} of sets and the shift test in {pc(f4['coupled']['rates']['shift'])}", "power")
for r, d in f4.items():
    for k in ["naive", "n_eff", "shift", "session"]:
        need(pc(d["rates"][k]), f"F4 table {r} {k}")

# ---------------------------------------------------------------- numbers quoted from papers (full pass, Dec 2026)
# Each value as read in the source (route and date in research.md, source log of the full pass), and the
# source its [source: ...] tag must name: the first tag after the number on the page.  A value moved to
# the wrong paper, or the preprint/published attribution swapped, fails here.
SOURCED = [
    ("21% ± 1% of the total variance, which is 31% ± 3% of the reliable variance", "Stringer et al. 2019"),
    ("running, pupil and whisking together predicted 11% ± 1% SE of the total", "Stringer et al. 2019"),
    ("predicted on average 21.9% of the total variance, 40% of the estimated maximum", "Stringer et al. 2019"),
    ("The peak predictability of 20.2% ± 1.7% of variance explained", "Stringer et al. 2018, preprint"),
    ("= 38.3 ± 0.9% of variance against", "Musall et al. 2019"),
    ("= 17.6 ± 0.6% for task variables", "Musall et al. 2019"),
    ("= 17.3 ± 0.6%, and their unique contribution was", "Musall et al. 2019"),
    ("= 3.6 ± 0.2%, against 2.9 ± 0.2% for the task variables", "Musall et al. 2019"),
    ("“5-fold higher unique contribution”", "Musall et al. 2018, preprint"),
    ("= 17.8 ± 0.6%", "Musall et al. 2018, preprint"),
    ("“73% (n = 85), 44% (n = 41), and 26% (n = 35)”", "Buffalo et al. 2009"),
    ("“an overall increase in firing rate with attention of 23%, 19%, and 5%”", "Buffalo et al. 2009"),
    ("“most neurons showed more than a doubling of visually-evoked firing rate”", "Niell and Stryker 2010"),
    ("best at intermediate pupil-indexed arousal", "McGinley et al. 2015"),
    ("“186 transistors which resulted in loss of function for a single game”", "Jonas and Kording 2017"),
]
for phrase, src in SOURCED:
    i = page.find(phrase)
    if i < 0:
        failures.append(f"sourced number: “{phrase}” not on the page")
        continue
    j = page.find("[source:", i)
    tag = page[j + 8:page.find("]", j)].strip() if j >= 0 else ""
    if not tag.startswith(src):
        failures.append(f"sourced number: “{phrase}” is tagged “{tag}”, expected “{src}”")
if "[source]" in page:
    failures.append("a bare [source] tag is on the page")

# ---------------------------------------------------------------- shown program outputs
tmp = tempfile.mkdtemp()
try:
    for f in os.listdir(CODE):
        if f.endswith(".py"):
            shutil.copy(os.path.join(CODE, f), tmp)
    env = dict(os.environ, OMP_NUM_THREADS="1", PYTHONIOENCODING="utf-8")
    for prog in ["one_recording", "regress_out", "drift_rule"]:
        out = subprocess.run([sys.executable, prog + ".py"], cwd=tmp, env=env, capture_output=True).stdout
        shown = open(os.path.join(CODE, prog + ".stdout.txt"), "rb").read()
        if out.replace(b"\r\n", b"\n") != shown.replace(b"\r\n", b"\n"):
            failures.append(f"{prog}.stdout.txt differs from a fresh run")
finally:
    shutil.rmtree(tmp)

if failures:
    print(f"FAILED: {len(failures)}")
    for f in failures:
        print(" -", f)
    sys.exit(1)
print("all claims found on the page and every shown output reproduced")
