"""python -B check_claims.py [rendered page text]   (from anywhere; writes only into a temporary folder)

Recomputes the lesson's results from the saved runs and compares them with the data file the page reads,
with the verdict each sentence of the page gives, with the hand calculations and practice solutions, and
(with the optional argument, the visible text that check_page.mjs writes in text mode) with every
three-decimal number of the rendered page and the practice answers that must not appear before section 9.
Bounds are checked unrounded. Exit code 1 on any failure.
"""
import glob, json, math, os, re, subprocess, sys, tempfile

sys.stdout.reconfigure(encoding="utf-8")
ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../.."))
CODE = os.path.join(ROOT, "public/learn-code/nlp-meta"); RUNS = os.path.join(CODE, "runs")
PAGE = os.path.join(ROOT, "src/learn/data/topics/nlp-meta.jsx")
DATA = os.path.join(ROOT, "src/learn/data/nlp-meta-results.js")
HERE = os.path.dirname(os.path.abspath(__file__))
bad = []


def check(ok, text):
    print(("ok   " if ok else "FAIL ") + text)
    if not ok:
        bad.append(text)


mean = lambda v: sum(v) / len(v)
T7 = 2.3646242510102993                              # 97.5% point of t with 7 degrees of freedom
TMP = tempfile.mkdtemp(prefix="nlpm-check-")
env = dict(os.environ, OMP_NUM_THREADS="1", OPENBLAS_NUM_THREADS="1", MKL_NUM_THREADS="1")

# ------------------------------------------------------------ 1. the analysis reproduces from the raw runs
out = subprocess.run([sys.executable, "-B", "analyse.py", "runs", os.path.join(TMP, "results.json")], cwd=CODE, env=env,
                     capture_output=True, text=True, encoding="utf-8")
check(out.returncode == 0, "analyse.py runs on the saved runs")
shipped = json.load(open(os.path.join(RUNS, "results.json")))
check(json.load(open(os.path.join(TMP, "results.json"))) == shipped, "runs/results.json equals a fresh analysis of the saved runs")
check(out.stdout == open(os.path.join(CODE, "analyse.stdout.txt"), encoding="utf-8").read(), "analyse.stdout.txt equals what analyse.py prints")

# ------------------------------------------------------------ 2. the data file equals the results
sys.path.insert(0, HERE)
import make_results                                   # noqa: E402
cwd = os.getcwd(); os.chdir(ROOT)
try:
    fresh = make_results.text()
finally:
    os.chdir(cwd)
check(fresh == open(DATA, encoding="utf-8").read(), "src/learn/data/nlp-meta-results.js equals make_results.py on the saved runs")
R = json.loads(re.search(r"export const RESULTS = (.*);\n", fresh).group(1))
K = R["K"]

# ------------------------------------------------------------ 3. paired differences, recomputed from the final worlds
F = [json.load(open(p)) for p in sorted(glob.glob(os.path.join(RUNS, "final_45*.json")))]
check([f["world"] for f in F] == list(range(4501, 4509)), "eight final worlds 4501 to 4508")
score = lambda arm, kind: [[mean([s[i] for s in f["arms"][arm][kind]]) for i in range(len(K))] for f in F]


def paired(x, y, i):
    d = [a[i] - b[i] for a, b in zip(x, y)]; m = mean(d); h = T7 * math.sqrt(sum((v - m) ** 2 for v in d) / 7 / 8)
    return m, m - h, m + h


A = dict(self="counted table | started from all past, self-labelled notes", past="counted table | started from all past",
         close="counted table | started from all past shops with close writing", closest="counted table | started from the closest writing",
         ridge="ridge on words | all past pooled, refitted", codeEach="code each | code fitted [6]", practiseCode="practise code | code fitted [6]",
         layerEach="layer each | layer refitted [68]", practiseLayer="practise layer | layer refitted [68]", one="one answer | layer refitted [68]",
         random="code each (random ways) | code fitted [6]", layerCommon="layer each (common setting) | layer refitted [68]",
         practiseCodeLayer="practise code | layer refitted [68]", practiseLayerNotes="practise layer | layer refitted on bags and self-labelled notes [68]")
best_net = shipped["best_network"]
check(best_net == {"0": "practise code | layer refitted [68]", "2": "practise code | layer refitted [68]", "5": "practise code | code fitted [6]",
                   "10": "practise code | code fitted [6]", "20": "layer each | layer refitted [68]", "50": "layer each | layer refitted [68]",
                   "100": "layer each | layer refitted [68]"}, "best trained reader per K is the one fixed on the tuning worlds")


def pair_of(name, kind):
    if name in ("pastMinusNet", "ridgeMinusNet"):
        first = A["past"] if name == "pastMinusNet" else A["ridge"]
        return [paired(score(first, kind), score(best_net[str(k)], kind), i) for i, k in enumerate(K)]
    x, y = dict(pastMinusRidge=("past", "ridge"), practiseCode=("practiseCode", "codeEach"), practiseLayerOwn=("practiseLayer", "layerEach"),
                practiseLayerCommon=("practiseLayer", "layerCommon"), layerMinusCode=("practiseCodeLayer", "practiseCode"),
                codeMinusRandom=("codeEach", "random"), codeMinusOne=("codeEach", "one"), closestMinusAll=("closest", "past"),
                closeMinusAll=("close", "past"), selfMinusPractiseLayerNotes=("self", "practiseLayerNotes"))[name]
    return [paired(score(A[x], kind), score(A[y], kind), i) for i in range(len(K))]


worst = 0
for name in ("pastMinusNet", "ridgeMinusNet", "pastMinusRidge", "practiseCode", "practiseLayerOwn", "practiseLayerCommon", "layerMinusCode", "codeMinusRandom",
             "codeMinusOne", "closestMinusAll", "closeMinusAll", "selfMinusPractiseLayerNotes"):
    for kind in "BN":
        for i, (m, lo, hi) in enumerate(pair_of(name, kind)):
            s = R["diffs"][name][kind][str(K[i])]
            worst = max(worst, abs(m - s["mean"]))
            if s["ci"] is not None:
                worst = max(worst, abs(lo - s["ci"][0]), abs(hi - s["ci"][1]))
check(worst < 1e-6, f"24 rows of paired differences recomputed from the final worlds (largest gap {worst:.1e})")


# ------------------------------------------------------------ 4. the verdict of every sentence, unrounded
def verdict(name, kind, k):
    s = R["diffs"][name][kind][str(k)]
    if s["ci"] is None or not (s["ci"][0] > 0 or s["ci"][1] < 0):
        return "level"
    return "ahead" if s["ci"][0] > 0 else "behind"


def says(name, kind, ks, word, where):
    got = [verdict(name, kind, k) for k in ks]
    check(all(g == word for g in got), f"{where}: {name}, set {kind}, K {ks}: '{word}' ({', '.join(got)})")


ALL = K
says("pastMinusNet", "B", ALL, "ahead", "opening, section 5, closing table: table from all past ahead of the best trained reader")
says("pastMinusRidge", "B", ALL, "ahead", "section 5, closing table: ahead of ridge")
says("ridgeMinusNet", "B", ALL, "ahead", "opening, section 5, closing table, readiness: ridge on words ahead of the best trained reader")
says("ridgeMinusNet", "N", ALL, "ahead", "opening, section 6, closing table, readiness: ridge on words ahead of the best trained reader (style of its own)")
says("practiseLayerOwn", "N", [20], "behind", "section 6: at 20 bags own best rates behind, settled")
says("practiseLayerCommon", "N", [20], "ahead", "section 6: at 20 bags common rate ahead, settled")
m5, l5, h5 = paired(score(A["codeEach"], "B"), [[w[0]] * len(K) for w in score(A["codeEach"], "B")], 2)
check(abs(m5) <= 0.001 and l5 < 0 < h5, f"section 5 check: code each fitted at 5 bags minus the code left at its start: {m5:+.4f} ({l5:+.4f} to {h5:+.4f}), within 0.001 and not settled")
says("selfMinusPractiseLayerNotes", "B", ALL, "ahead", "section 5: self-labelled ahead of the practised layer with notes")
says("pastMinusNet", "N", [0], "behind", "opening, section 6, closing table, readiness: behind with no bag")
says("pastMinusNet", "N", [2], "level", "opening, section 6, closing table: level at 2")
says("pastMinusNet", "N", [5, 10, 20, 50, 100], "ahead", "opening, section 6, closing table: ahead from 5")
says("pastMinusRidge", "N", [0, 2], "behind", "section 6, closing table: behind ridge at 0 and 2")
says("pastMinusRidge", "N", [5, 10, 20, 50, 100], "ahead", "section 6, closing table: ahead of ridge from 5")
says("practiseCode", "B", ALL, "ahead", "opening, section 5, closing table: practise the code, each settled")
says("practiseCode", "N", ALL, "ahead", "section 6, closing table: practise the code, each settled")
says("practiseLayerOwn", "B", [0, 2, 5, 10], "ahead", "section 5: practise the layer up to 10 bags, own best")
says("practiseLayerCommon", "B", [0, 2, 5, 10], "ahead", "section 5: practise the layer up to 10 bags, common rate")
says("practiseLayerOwn", "B", [20], "level", "section 5: not settled at 20, own best")
says("practiseLayerOwn", "N", [5], "ahead", "section 6, closing table: practise layer at 5, own best")
says("practiseLayerCommon", "N", [5], "level", "section 6, closing table, readiness: not settled at the common rate")
check(R["diffs"]["practiseLayerOwn"]["N"]["20"]["mean"] < 0 < R["diffs"]["practiseLayerCommon"]["N"]["20"]["mean"],
      "section 6: at 20 bags the two readings point in opposite directions")
says("layerMinusCode", "B", [0, 2, 5, 10, 20], "level", "section 5, closing table: layer level with the code up to 20")
says("layerMinusCode", "B", [50, 100], "ahead", "section 5, closing table: layer ahead from 50")
says("layerMinusCode", "N", [0, 2, 5, 10, 20], "level", "closing table: layer level with the code up to 20 (style of its own)")
says("layerMinusCode", "N", [50, 100], "ahead", "section 6, closing table: layer ahead from 50 (style of its own)")
says("codeMinusRandom", "B", [5], "level", "section 5: code each against random ways at 5, not settled")
check(all(verdict("codeMinusRandom", "B", k) in ("level", "behind") for k in ALL), "closing table: random ways as good as code each or slightly ahead (known style)")
says("codeMinusRandom", "N", ALL, "ahead", "section 6, closing table: code each ahead of random ways (style of its own)")
says("closestMinusAll", "B", [0], "behind", "section 3, closing table: one closest shop behind all past")
says("closestMinusAll", "N", [0], "behind", "closing table: one closest shop behind all past (style of its own)")
says("closeMinusAll", "B", [0], "ahead", "section 3, closing table: close-writing pool ahead")
says("closeMinusAll", "N", [0], "ahead", "section 3, closing table: close-writing pool ahead (style of its own)")
for kind in "BN":
    check(all(s["settled"] and s["ci"][0] > 0 for s in R["diffs"]["selfMinusBest"][kind].values()), f"section 5/6: self-labelled ahead of the best reader without notes at every K, set {kind}")
    for arm, d in R["diffs"]["selfMinusNetNotes"][kind].items():
        check(all(s["ci"][0] > 0 for s in d.values()), f"opening: self-labelled ahead of '{arm}' at every K, set {kind}")
code = R["code"]["N"]
check(code["gain"]["median"] < 0.02 and R["diffs"]["layerMinusCode"]["N"]["100"]["ci"][0] > 0,
      f"section 6: 'ceiling' rule (gain 20 to 100 {code['gain']['median']:.4f} < .02, layer ahead at 100, interval excludes 0)")
check(R["code"]["B"]["gain"]["median"] < 0.02, "section 6: the code stops near its level for a known style too (gain < .02)")
for name, c in R["controls"].items():
    check(all(not (d["ci"][0] > 0 or d["ci"][1] < 0) for d in c["diff"]), f"section 5: control '{name}' not settled at every K")
s6 = R["seen"]
check(all(m["ci"][0] > 0 for m in s6["moreBags"]) and s6["B"]["gain"]["ci"][0] > 0 and s6["N"]["gain"]["ci"][0] > 0,
      "section 7: all three meanings of 'seen' matter (each interval above 0)")
check(s6["moreBags"][0]["mean"] > s6["moreBags"][1]["mean"] > s6["moreBags"][2]["mean"], "closing table: more past bags help more for shops far from their tradition")
check(R["who"]["gap"]["ci"][0] > 0, "section 3: same tradition minus other traditions, interval above 0")
lo, hi = R["who"]["intervals"]["writing_style"]
check(lo < 1 / 3 < hi, f"section 2: style hits by shared writing ({R['who']['hits']['writing_style']} of 48) are what luck gives (interval {lo} to {hi} holds 1/3)")
check(R["scrambled"]["table"][A["self"]][0] < R["limits"]["B"]["commonest"]["median"], "opening, section 6: self-labelled table on scrambled shops below guessing")
check(min(R["oneShop"]["other"]["low"], 1) < R["limits"]["B"]["commonest"]["median"], "section 3: some helpers from outside are below guessing")
check(all(v < 0 for k in ("2", "5") for v in R["scrambled"]["pastMinusOwn"][k]), "section 6: on scrambled shops the past is behind own bags at 2 and 5 in both worlds")
check(R["table"]["B"][A["practiseLayer"]]["median"][0] > R["table"]["B"][A["layerEach"]]["median"][0], "section 5: the practised layer leads already with no bag")
check(R["table"]["B"][A["practiseLayerNotes"]]["median"][1] > R["table"]["B"][A["past"]]["median"][1], "section 5: trained reader with notes passes the plain counted table at 2 bags")
# self-labelled table is the best reader in the room at every K, both sets (top rung)
for kind in "BN":
    t = R["table"][kind]
    check(all(t[A["self"]]["median"][i] >= max(v["median"][i] for a, v in t.items() if a != A["self"] and v["median"][i] is not None) for i in range(len(K) - 1)),
          f"top rung: self-labelled table highest median at every K up to 50, set {kind}")
    m_, lo_, hi_ = paired(score(A["self"], kind), score(A["close"], kind), len(K) - 1)
    check(m_ > 0 and lo_ > 0 if kind == "N" else lo_ < 0 < hi_, f"section 5 note: self-labelled minus close-writing table at 100 bags, set {kind}: {m_:+.4f} ({lo_:+.4f} to {hi_:+.4f}); level for a known style")
fit = R["fitSettings"]
txt = json.dumps(fit)
check("10000" in txt or "1e4" in txt or "10000.0" in txt, "section 5: a very strong pull (10,000) is among the chosen fit settings")
check(R["trainSettings"]["practise layer"][0] == R["trainSettings"]["code each"][0] == R["trainSettings"]["practise code"][0] == 0.0003,
      "section 5: three plans have the common rate 0.0003 as their own best")
rates = sorted({r[0] for r in R["search"]["901"]["one answer"] if r[1] == 0.001 and r[2] == 1200})
check(rates == [0.0001, 0.0003, 0.001, 0.003, 0.01, 0.03, 0.1], "section 5: the widened rate list")
for plan, rows in R["search"]["901"].items():
    rr = sorted([r for r in rows if r[1] == 0.001 and r[2] == 1200])
    best = max(range(len(rr)), key=lambda i: rr[i][3])
    check(0 < best < len(rr) - 1, f"section 5: best rate of '{plan}' inside the list ({rr[best][0]})")

# ------------------------------------------------------------ 5. hand calculations, practice, published arithmetic
out = subprocess.run([sys.executable, "-B", "by_hand.py"], cwd=CODE, env=env, capture_output=True, text=True, encoding="utf-8")
saved = open(os.path.join(CODE, "by_hand.stdout.txt"), encoding="utf-8").read()
check(out.stdout == saved, "by_hand.stdout.txt equals what by_hand.py prints")
page = open(PAGE, encoding="utf-8").read()
block = re.search(r'<Output file="by_hand.stdout.txt">\{`(.*?)`\}</Output>', page, re.S).group(1)
check(block.strip() == saved.strip(), "the output printed on the page equals by_hand.stdout.txt")
check(abs((2.1 * 1.1 - 1 * 0.9) / 3.41 - 0.4135) < 5e-5 and abs(2.1 * 2.1 - 1 - 3.41) < 1e-12, "section 4: (2.1 x 1.1 - 1 x 0.9) / 3.41 = 0.4135")
V, d, C, m = 584, 16, 4, 6
check((d + 1) * C == 68 and V * C == 2336 and V * d + (m + 1) * (d + 1) * C == 9820, "section 4: counts 68, 2,336, 9,820")
check((24 + 1) * 5 == 125 and 900 * 5 == 4500 and 8 * 5 == 40, "practice 2: 125, 4,500, 40 equations")
p4 = [(10 * 0.40 + 0) / 35, (10 * 0.10 + 9) / 25, (150 * 0.40 + 0) / 175, (150 * 0.10 + 9) / 165]
check([round(x, 3) for x in p4] == [0.114, 0.4, 0.343, 0.145] and p4[1] > p4[0] and p4[2] > p4[3], "practice 4: 0.114, 0.400, 0.343, 0.145 and the directions")
g = [63.5 - 61.0, 71.0 - 70.2, 58.9 - 55.4, 87.6 - 88.1]
check(abs(mean(g) - 1.575) < 1e-9, "practice 5: average gain 1.575")
check(round(0.91 - 0.84, 2) == 0.07 and round(0.91 - 0.62, 2) == 0.29, "practice 3: +0.07 and +0.29")
check(round(67.33 - 65.33, 2) == 2.00 and round(68.98 - 65.33, 2) == 3.65 and round(70.01 - 69.65, 2) == 0.36 and round(70.69 - 69.65, 2) == 1.04,
      "section 8: X-MAML differences 2.00, 3.65, 0.36, 1.04 from the printed table")
check(round(66.31 - 65.33, 2) == 0.98 and round(69.87 - 69.65, 2) == 0.22, "section 8: our averages 66.31 and 69.87 against the baselines")
check(round(79.63 - 78.38, 2) == 1.25 and round(83.90 - 83.09, 2) == 0.81, "section 8: MetaPrompting 1.25 and 0.81")
check(len(F[0]["rho_shops"]) == 18 and all(len(f["rho_shops"]) == 18 for f in F), "section 7: eighteen new shops per world for the correlations")

# ------------------------------------------------------------ 6. computing and memory as stated
secs = shipped["processor_seconds"]; mem = shipped["peak_memory_mb"]
check(abs(sum(secs.values()) - 267.47) < 0.05, f"finals: {sum(secs.values()):.2f} processor seconds over eight worlds")
check(max(mem.values()) < 553 and mem["4501"] > 550 and max(v for k, v in mem.items() if k != "4501") < 258, "provenance: 552 MB peak in 4501, at most 257 MB elsewhere")
ctl = sum(json.load(open(p))["processor_seconds"] for p in glob.glob(os.path.join(RUNS, "control_*.json")))
check(abs(ctl - 42.8) < 0.1, f"controls: {ctl:.2f} processor seconds")

# ------------------------------------------------------------ 7. words that may not ship
FORBID = re.compile(r"review|coordinator|\bversion\b|first author|AppData|Users[/\\]|scratchpad", re.I)
shipped_files = [PAGE] + glob.glob(os.path.join(ROOT, "src/learn/components/lesson-labs/nlp-meta-reading-flow/*")) + \
    [p for p in glob.glob(os.path.join(CODE, "**"), recursive=True) if os.path.isfile(p) and "__pycache__" not in p]
hits = [os.path.relpath(p, ROOT) for p in shipped_files if FORBID.search(open(p, encoding="utf-8", errors="ignore").read())]
check(not hits, f"no process words or local paths in {len(shipped_files)} shipped files {hits}")
check(not re.search(r"(?<!soft )(?<!Soft )\bprompt\b(?! tuning)", re.sub(r"<a [^>]*>.*?</a>|title: '[^']*'|prompt=\"|soft-prompt|text prompt|topic\('[^']*'\)", "", page)), "'prompt' alone is not used on the page (only 'soft prompt' and titles)")

# ------------------------------------------------------------ 8. the rendered page
if len(sys.argv) > 1:
    text = open(sys.argv[1], encoding="utf-8").read()
    cut = text.find("9. Practice")
    check(cut > 0, "rendered text has the practice section")
    before = text[:cut]
    folder = os.path.dirname(os.path.abspath(sys.argv[1]))
    labels_path = os.path.join(folder, "page-labels.txt")
    labels = open(labels_path, encoding="utf-8").read() if os.path.exists(labels_path) else ""
    dumps = sorted(glob.glob(os.path.join(folder, "lab-states-*.txt")))
    lab = "".join(open(p, encoding="utf-8").read() for p in dumps)
    n_states = max((len(open(p, encoding="utf-8").read().splitlines()) for p in dumps), default=0)
    check(n_states == 110, f"lab-state dump holds all 110 lab states ({n_states}, from {len(dumps)} file(s))")
    outputs = "".join(open(p, encoding="utf-8").read() for p in glob.glob(os.path.join(CODE, "**", "*.stdout.txt"), recursive=True) + [os.path.join(CODE, "data-provenance.md")])
    for ans in ("125", "4,500", "0.114", "0.400", "0.343", "0.145", "1.575", "+0.29", "+0.07"):
        pat = r"(?<![\d.,])" + re.escape(ans) + r"(?![\d])"
        where = [n for n, t in (("page before section 9", before), ("drawing labels", labels), ("lab states", lab), ("programme outputs", outputs)) if re.search(pat, t)]
        check(not where, f"practice answer {ans} occurs nowhere it could leak from {where}")

    def numbers(x, out):
        if isinstance(x, dict):
            for v in x.values(): numbers(v, out)
        elif isinstance(x, list):
            for v in x: numbers(v, out)
        elif isinstance(x, (int, float)) and not isinstance(x, bool):
            out.add(f"{x:.3f}"); out.add(f"{abs(x):.3f}")
            if isinstance(x, float) and x > 0.5:
                out.add(f"{1 - x:.3f}")

    known = set(); numbers(R, known)
    # differences shown as the opening's own subtraction
    t = R["table"]["B"][A["practiseCode"]]["median"]; known.add(f"{abs(t[-1] - t[0]):.3f}")
    found = set(re.findall(r"(?<![\d.])[−+-]?(\d\.\d{3})(?!\d)", text))
    hand = {"1.575", "0.114", "0.400", "0.343", "0.145", "0.200", "0.500", "0.050", "0.020", "0.059", "0.016", "0.010", "0.060"}  # by_hand output and the small published/hand values
    stray = sorted(n for n in found if n not in known and n not in hand)
    check(not stray, f"{len(found)} different three-decimal numbers on the rendered page all come from the runs or the hand calculations {stray}")

print(f"\n{'ALL PASSED' if not bad else str(len(bad)) + ' FAILED'}")
sys.exit(1 if bad else 0)
