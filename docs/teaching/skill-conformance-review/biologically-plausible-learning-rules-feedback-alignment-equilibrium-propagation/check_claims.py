"""Check the page's numbers against the saved runs. Exits 1 on any mismatch. Writes nothing in the repository.

python check_claims.py [page-text.txt]
- recomputes every mean, 95 % t interval, paired difference and line from runs/*.json and compares with
  public/learn-code/credit/judge.json;
- rebuilds src/learn/data/credit-results.js into a temporary folder and compares it byte for byte;
- runs the labs' JavaScript model (credit-model.js) with node and recomputes it in Python;
- checks the settings files' choices against their own grids (best mean of the two settings worlds);
- if the rendered page text is given: finds the main numbers in their sentences and searches the text
  for practice answers."""
import glob, json, math, os, re, shutil, subprocess, sys, tempfile
import numpy as np
from scipy import stats

sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", "..", ".."))
RUNS = os.path.join(HERE, "runs")
PUB = os.path.join(ROOT, "public", "learn-code", "credit")
fails = []


def check(cond, what):
    print(("ok    " if cond else "FAIL  ") + what)
    if not cond:
        fails.append(what)


def load(p):
    with open(p, encoding="utf-8") as f:
        return json.load(f)


J = load(os.path.join(PUB, "judge.json"))
W = list(range(3101, 3111))
fin = {w: load(os.path.join(RUNS, f"world_{w}.json")) for w in W}
check(J["worlds"] == W, "ten final worlds 3101-3110")


def interval(v):
    v = np.asarray(v, float)
    m, h = v.mean(), stats.t.ppf(0.975, len(v) - 1) * v.std(ddof=1) / math.sqrt(len(v))
    return m, m - h, m + h


for a, s in J["summary"].items():
    m, lo, hi = interval([fin[w]["acc"][a] for w in W])
    check(abs(m - s["mean"]) < 1e-12 and abs(lo - s["lo"]) < 2e-4 and abs(hi - s["hi"]) < 2e-4,
          f"{a}: mean {m:.4f} [{lo:.4f}, {hi:.4f}]")
pairs = {"FA - random features 1024": ("feedback alignment", "random features, 1024"), "BP - FA": ("backprop", "feedback alignment"),
         "BP frozen - FA frozen": ("backprop, readout frozen", "feedback alignment, readout frozen"),
         "pairwise - BP": ("pairwise rule", "backprop"), "EP - exact gradient": (J["ep_chosen"], "exact gradient")}
for k, (a, b) in pairs.items():
    m, lo, hi = interval([fin[w]["acc"][a] - fin[w]["acc"][b] for w in W])
    d = J["diff"][k]
    check(abs(m - d["mean"]) < 1e-12 and abs(lo - d["lo"]) < 2e-4, f"{k}: {m:+.4f} [{lo:+.4f}, {hi:+.4f}]")

# lines recomputed from the runs
S = {a: interval([fin[w]["acc"][a] for w in W]) for a in J["summary"]}
D = {k: interval([fin[w]["acc"][a] - fin[w]["acc"][b] for w in W]) for k, (a, b) in pairs.items()}
mine = {"L1": S["linear readout"][1] >= 0.48 and S["linear readout"][2] <= 0.52,
        "L3": D["BP - FA"][2] < 0.03,
        "L4": max(fin[w]["acc"]["feedback alignment, readout frozen"] for w in W) <= 0.56 and D["BP frozen - FA frozen"][1] > 0 and D["BP frozen - FA frozen"][0] >= 0.25,
        "L6": D["pairwise - BP"][1] > 0}
for k, v in mine.items():
    check(J["lines"][k] == v, f"line {k}: {v}")
first = [np.mean(fin[w]["extra"]["feedback alignment"]["trace"]["angle_batches"][:10]) for w in W]
last = [fin[w]["extra"]["feedback alignment"]["trace"]["angle_epoch"][-1] for w in W]
check(J["lines"]["L5"] == (min(first) > 70 and max(last) < 60), f"line L5: first {min(first):.1f}-{max(first):.1f}, last {min(last):.1f}-{max(last):.1f}")
skips = [max(fin[w]["extra"]["exact gradient"]["skips_per_epoch"]) / 2000 for w in W]
check(J["skips"]["weak_worlds"] == [w for w, s in zip(W, skips) if s > 0.05], f"weak reference worlds (skips > 5 % in an epoch): max share {max(skips):.4f}")

# settings: the chosen setting is the best mean of the two settings worlds among those scored on both
for g in ("cheap", "ep1", "ep2", "exact"):
    for arm, v in load(os.path.join(PUB, f"settings_{g}.json")).items():
        both = [r for r in v["grid"] if r.get("w3192") is not None]
        best = sorted(both, key=lambda r: (-(r["w3191"] + r["w3192"]) / 2, r["index"]))[0]
        check(best["cfg"] == v["chosen"], f"settings {arm}: chosen {v['chosen']}, edge {v['edge']}")
        for w in W:
            pass

# the generated data file
tmp = tempfile.mkdtemp()
try:
    src = open(os.path.join(HERE, "make_results.py"), encoding="utf-8").read().replace(
        'OUT = os.path.join(ROOT, "src", "learn", "data", "credit-results.js")', f'OUT = {json.dumps(os.path.join(tmp, "credit-results.js"))}')
    exec(compile(src, "make_results.py", "exec"), {"__file__": os.path.join(HERE, "make_results.py"), "__name__": "__main__"})
    a = open(os.path.join(tmp, "credit-results.js"), "rb").read()
    b = open(os.path.join(ROOT, "src", "learn", "data", "credit-results.js"), "rb").read()
    check(a == b, "credit-results.js equals a fresh build from the runs")
finally:
    shutil.rmtree(tmp)

# the labs' model, recomputed in Python
js = subprocess.run(["node", "-e", """
import('./src/learn/data/credit-model.js').then(m => { const f = m.feedForward(); const r = {}; for (const b of [0.05, 0.5, 1]) { const t = m.twoPhases(m.SETTLE, b, 30, 30); r[b] = {free: t.free, nudged: t.nudged, u: m.epUpdate(t, b, 0, 0).update}; }
console.log(JSON.stringify({ff: f, ep: r})); });"""], cwd=ROOT, capture_output=True, text=True)
out = json.loads(js.stdout)
A = dict(x=[1.0, -0.5, 0.8], W_in=[[0.6, -0.4, 0.2], [-0.3, 0.8, 0.5], [0.7, 0.1, -0.6]], b_hid=[0.0, 0.1, -0.1],
         W_out=[[0.9, -0.5, 0.4], [-0.2, 0.7, 0.6]], B_fb=[[-0.3, 0.8], [0.6, 0.2], [0.5, -0.7]], t=[1, 0])
x, Wi, Wo, B = (np.array(A[k], float) for k in ("x", "W_in", "W_out", "B_fb"))
h = np.tanh(Wi @ x + np.array(A["b_hid"])); d = Wo @ h - np.array(A["t"]); sl = 1 - h ** 2
bp, fa = sl * (Wo.T @ d), sl * (B @ d)
ang = math.degrees(math.acos(bp @ fa / np.linalg.norm(bp) / np.linalg.norm(fa)))
check(np.allclose(out["ff"]["bp"], bp, atol=1e-12) and np.allclose(out["ff"]["fa"], fa, atol=1e-12) and abs(out["ff"]["angle"] - ang) < 1e-9,
      f"Lab A feed-forward numbers (angle {ang:.2f} degrees)")
Sx = np.array([1.0, -0.5, 0.8]); SWi = np.array([[0.3, -0.2, 0.1], [-0.2, 0.3, 0.2], [0.1, 0.2, 0.25]])
Sbh = np.array([0.1, 0.3, 0.1]); SWo = np.array([[0.5, -0.4, 0.3], [-0.3, 0.4, 0.2]]); Sbo = np.array([0.1, 0.2]); St = np.array([1.0, 0.0])
sys.path.insert(0, PUB)
import creditlib as cl
for b, r in out["ep"].items():
    hh, oo = cl.settle(Sx[None], np.zeros((1, 3)), np.zeros((1, 2)), (SWi, Sbh, SWo, Sbo), 0.0, St[None], 30, 0.5)
    hn, on = cl.settle(Sx[None], hh, oo, (SWi, Sbh, SWo, Sbo), float(b), St[None], 30, 0.5)
    u = (hn[0, 0] - hh[0, 0]) * Sx[0] / float(b)
    check(np.allclose(r["free"]["h"], hh[0], atol=1e-12) and np.allclose(r["nudged"]["o"], on[0], atol=1e-12) and abs(r["u"] - u) < 1e-12,
          f"Lab D at beta {b}: the JavaScript model equals creditlib.settle (update {u:.4f})")

# the threshold check and the flow field
basic = load(os.path.join(RUNS, "basic.json"))
check(0.6 < basic["threshold"]["accuracy"] < 0.65, f"one threshold along u1 + u2: {basic['threshold']['accuracy']:.4f} (review: about .625)")
check(basic["conserved_drift"] < 1e-3, f"flow field: kept quantity drifted {basic['conserved_drift']:.2e}")

# the rendered text
if len(sys.argv) > 1:
    text = open(sys.argv[1], encoding="utf-8").read()
    f3 = lambda v: f"{v:.3f}".replace("-", "−")
    for a in ("backprop", "feedback alignment", "pairwise rule", J["ep_chosen"], "random features, 1024"):
        check(f3(J["summary"][a]["mean"]) in text, f"page shows {a} {f3(J['summary'][a]['mean'])}")
    check(f3(basic["threshold"]["accuracy"]) in text, "page shows the one-threshold accuracy")
    for k in ("L1", "L2", "L3", "L4", "L5", "L6", "L7", "L9", "L10", "L11"):
        v = J["lines"][k]
        word = "passed" if v is True else "failed" if v is False else "not run"
        check(re.search(rf"{k}\s.*?{word}", text, re.S) is not None, f"page states {k} {word}")
    # practice answers that must not appear in the body (before the practice section)
    body = text.split("Practice")[0]
    for leak in ("(−0.5, 0.5)", "(−0.5, −0.25)", "71.6°", "0.316", "(1 − c²)/(1 + β − c²)", "1 + β²/", "slope(h₁)"):
        check(leak not in body, f"practice answer not in the body: {leak}")

# full pass (Dec 2026): sources named at their claims, the journal version, new drawings
_root = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", ".."))
src = open(os.path.join(_root, "src", "learn", "data", "topics", "credit.jsx"), encoding="utf-8").read()
figc = open(os.path.join(_root, "src", "learn", "components", "lesson-labs", "credit-reading-flow", "CreditFigures.jsx"), encoding="utf-8").read()
refs = src.split('<H2>{"Technical references"}</H2>')[1].split("</section>")[0]
check("[source]" not in src and "[source," not in src, "no bare or unnamed [source] tag is left on the page")
sids = set(re.findall(r'<Src id="([a-z0-9]+)"', src)); rids = set(re.findall(r'<li id="ref-([a-z0-9]+)"', src))
check(bool(sids) and sids <= rids, f"every named source links to an entry of the technical references ({len(sids)} sources; missing {sorted(sids - rids)})")
check(all('href=' in li for li in re.findall(r'<li id="ref-[^"]+">.*?</li>', src, re.S)), "every anchored reference entry has a link")
check("PMC5105169" in refs and "7:13276" in refs and "was not read by us" not in src, "Lillicrap et al. 2016 read (journal version) and no longer listed as unread")
check(re.search(r"2\.4 % for backprop and 2\.1 % for feedback alignment, against 7\.2 % when only the last layer learns <Src id=\"lillicrap\">", src) is not None, "digits results 2.4 / 2.1 / 7.2 % carry the journal version")
check(re.search(r"25 % chance of being connected both ways,\s*feedback alignment still reached 2\.4 % test error.{0,80}<Src id=\"lillicrap\">", src, re.S) is not None, "sparse-wiring result (2.4 % with half the connections removed) carries the journal version")
check("PMC5716677" in refs and "e22901" in refs and "abstract only" not in refs.split('id="ref-guerguiev"')[1].split("</li>")[0], "Guerguiev et al. read in the published eLife version")
check("<DendriteFigure />" in src and "<FeedbackFigure />" in src, "new drawings stand where the text walks through them")
check("FB_SIGN = FB_WOUT.map(r => r.map(v => (v > 0 ? 0.5 : -0.5)))" in figc and "here ±0.5" in src, "feedback drawing: the sign grid is ±0.5 with the forward weights' signs, as the text says")

print(f"{len(fails)} failures")
sys.exit(1 if fails else 0)
