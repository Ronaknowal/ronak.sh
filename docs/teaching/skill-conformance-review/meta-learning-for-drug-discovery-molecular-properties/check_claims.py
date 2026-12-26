"""Check every number and every verdict of the lesson against the raw result files.

    python -B docs/teaching/skill-conformance-review/meta-learning-for-drug-discovery-molecular-properties/check_claims.py
    python -B .../check_claims.py --selftest     (changes one raw number in a temporary copy and expects the check to fail)

Run from the repository root. Writes nothing into the repository: make_results.py is run into a temporary folder.
1. The shipped results module equals what make_results.py derives from raw/final.
2. Key numbers are computed again here, straight from the raw files, by other code.
3. Every sentence of the page that states a verdict or a bound is registered with its condition, checked on unrounded values.
4. Fixed numbers written into the page (worked examples, practice, the table of shuffled lists) are recomputed.
"""
import glob, json, math, os, re, shutil, subprocess, sys, tempfile
import numpy as np

sys.stdout.reconfigure(encoding="utf-8")
ROOT = os.getcwd()
HERE = "docs/teaching/skill-conformance-review/meta-learning-for-drug-discovery-molecular-properties"
CODE = "public/learn-code/molecule-meta"
PAGE = open("src/learn/data/topics/molecule-meta.jsx", encoding="utf-8").read()
T975 = {2: 4.302653, 4: 2.776445, 9: 2.262157}
fails = []


def check(name, ok, detail=""):
    print(("ok    " if ok else "FAIL  ") + name + (f"   [{detail}]" if detail else ""))
    if not ok:
        fails.append(name)


def module(path):
    text = open(path, encoding="utf-8").read()
    return json.loads(text[text.index("export default ") + 15:].rstrip().rstrip(";"))


def run(raw_dir):
    tmp = tempfile.mkdtemp()
    out = os.path.join(tmp, "results.js")
    r = subprocess.run([sys.executable, "-B", os.path.join(ROOT, CODE, "make_results.py"), raw_dir, out], capture_output=True, text=True, encoding="utf-8",
                       env={**os.environ, "OMP_NUM_THREADS": "1"})
    assert r.returncode == 0, r.stderr[-2000:]
    return module(out), r.stdout, tmp


def close(a, b, tol=1e-12):
    if isinstance(a, dict):
        return set(a) == set(b) and all(close(a[k], b[k], tol) for k in a)
    if isinstance(a, list):
        return len(a) == len(b) and all(close(x, y, tol) for x, y in zip(a, b))
    if isinstance(a, float) or isinstance(b, float):
        return (a is None and b is None) or abs(a - b) <= tol
    return a == b


def evaluate(raw_dir, shipped):
    derived, stdout, tmp = run(raw_dir)
    check("results module equals what make_results.py derives from the raw files", close(derived, shipped))
    saved = open(os.path.join(CODE, "make_results.stdout.txt"), encoding="utf-8").read()
    check("saved make_results.stdout.txt is what the program prints", saved.strip() == stdout.strip())
    shutil.rmtree(tmp, ignore_errors=True)
    R = derived

    # ---- 2. recomputed from raw by other code
    def world_mean(f, arm, share, part="s24"):
        return float(np.nanmean(np.array(json.load(open(f))["arms"][arm][share][part], dtype=float)))
    mains = sorted(glob.glob(os.path.join(raw_dir, "main_46*_K16_n100.json")))
    check("ten main worlds, 4601 to 4610", [json.load(open(f))["seed"] for f in mains] == list(range(4601, 4611)))
    for arm in ("line", "directions plus fingerprint", "similar past waters", "network on parts", "past average, readings unused"):
        for name, share in (("with", "0.5"), ("without", "0.0")):
            v = float(np.median([world_mean(f, arm, share) for f in mains]))
            check(f"median of {arm}, {name} siblings, recomputed", abs(v - R["main"][arm][name]["all"]["median"]) < 1e-12, f"{v:.4f}")
    d = np.array([world_mean(f, "similar past waters", "0.5") - world_mean(f, "directions plus fingerprint", "0.5") for f in mains])
    half = T975[9] * d.std(ddof=1) / math.sqrt(10)
    got = R["diff"]["similar minus directions+fp, with"]
    check("interval of similar past waters minus directions plus fingerprint, recomputed", abs(d.mean() - got["mean"]) < 1e-12 and abs(d.mean() + half - got["hi"]) < 1e-9, f"{d.mean():+.4f} ± {half:.4f}")
    cpu = sum(json.load(open(f)).get("cpu_seconds", 0) for f in glob.glob(os.path.join(os.path.dirname(raw_dir), "**", "*.json"), recursive=True))
    check("stage 2 processor time below the limit of 1,800 s (result files plus 13 s of runs without a file)", cpu + 13 < 1800, f"{cpu + 13:.0f} s")

    # ---- 3. registered sentences: (text that must stand on the page, condition on unrounded values)
    T, D, C, G = R["main"], R["diff"], R["controls"], R["gain"]
    med = lambda arm, sup, table=T: table[arm][sup]["all"]["median"]
    holds0 = lambda x: x["lo"] <= 0 <= x["hi"]
    floor = R["floors"]["all"]["mean"]
    own = ["nearest", "smooth", "line", "forest"]
    U = R["units"]["rows"]
    claims = [
        ("All four are far above a shuffled list, and close to each other.", min(med(a, "with") for a in own) - floor > 0.2 and max(med(a, "with") for a in own) - min(med(a, "with") for a in own) < 0.04),
        ("Every plain rule loses about half of its score", all(0.4 <= T[a]["lost"]["mean"] / T[a]["with"]["all"]["mean"] <= 0.6 for a in own)),
        ("the plain rules scored about twice as high when siblings were among the readings", all(1.8 <= med(a, "with") / med(a, "without") <= 2.3 for a in own)),
        ("without siblings, the past average with the readings unused was level with the plain line", holds0(D["past average unused minus line, without"])),
        ("in both tests, behind the plain rule in the first and level with it in the second", D["past average unused minus line, with"]["hi"] < 0 and holds0(D["past average unused minus line, without"])),
        ("they lose about half their score when the siblings go", all(0.4 <= T[a]["lost"]["mean"] / T[a]["with"]["all"]["mean"] <= 0.6 for a in own)),
        ("Practice helps, and more so without siblings.", G["with"]["gain"]["lo"] > 0 and G["without"]["gain"]["lo"] > 0 and G["growth"]["lo"] > 0),
        ("The gain survives the split by body and is larger there.", G["without"]["gain"]["lo"] > 0 and G["growth"]["lo"] > 0),
        ("The split by body costs the book rules less.", all(T[a]["lost"]["mean"] < T["line"]["lost"]["mean"] for a in ("directions plus fingerprint", "similar past waters", "learned directions"))),
        ("So with siblings the directions plus fingerprint lead, and without siblings the two cannot be told apart.", D["similar minus directions+fp, with"]["hi"] < 0 and holds0(D["similar minus directions+fp, without"])),
        ("directions plus fingerprint lead the look-up of similar past waters with siblings", D["similar minus directions+fp, with"]["hi"] < 0),
        ("and without siblings the two are tied", holds0(D["similar minus directions+fp, without"])),
        ("behind the program in the first test, level with it in the second", D["similar minus directions+fp, with"]["hi"] < 0 and holds0(D["similar minus directions+fp, without"])),
        ("With siblings it is far behind the line.", D["past average unused minus line, with"]["hi"] < -0.05),
        ("an interval that holds 0: sixteen readings on other bodies", holds0(D["past average unused minus line, without"])),
        ("a rule that never looks at the new water is level with the plain line", holds0(D["past average unused minus line, without"])),
        ("with siblings, a tie, and", holds0(D["network on parts minus directions+fp, with"])),
        ("without, a lead; against the look-up", D["network on parts minus directions+fp, without"]["lo"] > 0),
        ("is tied with directions plus fingerprint with siblings and ahead of them without", holds0(D["network on parts minus directions+fp, with"]) and D["network on parts minus directions+fp, without"]["lo"] > 0),
        ("did as well with siblings and better without", holds0(D["network on parts minus directions+fp, with"]) and D["network on parts minus directions+fp, without"]["lo"] > 0),
        ("Whether it leads is read from paired differences over the ten worlds, not from medians.", True),
        ("So without siblings it leads the directions, and its lead over the look-up is not secured.", D["network on parts minus directions+fp, without"]["lo"] > 0 and holds0(D["network on parts minus similar, without"])),
        ("In every world the ridge chosen for the network lay inside its list.", R["ends"]["network on parts"] == 0 and R["ends"]["network on fingerprint"] == 0),
        ("level with directions plus fingerprint with siblings", holds0(D["past outcomes minus directions+fp, known half, with"])),
        ("and slightly ahead without", 0 < D["past outcomes minus directions+fp, known half, without"]["lo"] and D["past outcomes minus directions+fp, known half, without"]["mean"] < 0.05),
        ("scores exactly 0, the outing’s own average", max(abs(x) for k in ("with", "without") for x in D[f"past outcomes minus own average, fresh half, {k}"]["worlds"]) == 0),
        ("a body new to the book costs a few hundredths at most", all(0 <= T[a][s]["known"]["median"] - T[a][s]["fresh"]["median"] <= 0.06 for a in ("line", "directions plus fingerprint", "similar past waters") for s in ("with", "without")) or
            all(T[a][s]["known"]["median"] - T[a][s]["fresh"]["median"] <= 0.06 for a in ("line", "directions plus fingerprint", "similar past waters") for s in ("with", "without"))),
        ("Both intervals include 0, both only just", all(holds0(C["unrelated"]["diff"][f"directions+fp minus line, {s}"]) and abs(C["unrelated"]["diff"][f"directions+fp minus line, {s}"]["lo"]) < 0.02 for s in ("with", "without"))),
        ("it is well below the main world’s", C["unrelated"]["diff"]["directions+fp minus line, without"]["hi"] < D["directions+fp minus line, without"]["median"]),
        ("falls to the level of a shuffled list", abs(med("past average, readings unused", "with", C["unrelated"]["table"]) - C["unrelated"]["floors"]["all"]["mean"]) < 0.03),
        ("is level with directions plus fingerprint, not ahead of them, and far ahead of the plain line", holds0(C["meanonly"]["diff"]["past average unused minus directions+fp, without"]) and holds0(C["meanonly"]["diff"]["pull minus directions+fp, without"]) and C["meanonly"]["diff"]["past average unused minus line, without"]["lo"] > 0.04),
        ("level with directions plus fingerprint, also without siblings. A rule that knows", holds0(C["meanonly"]["diff"]["past average unused minus directions+fp, without"])),
        ("With unrelated waters a gain was not secured", holds0(C["unrelated"]["diff"]["directions+fp minus line, without"])),
        ("With ten past waters the medians of the book rules that read the sixteen readings already lie above the line’s without siblings; the past average with the readings unused does not",
            all(med(a, "without", R["past"]["10"]["table"]) > med("line", "without", R["past"]["10"]["table"]) for a in ("pull to the average", "learned directions", "directions plus fingerprint", "similar past waters", "similar past waters plus fingerprint"))
            and med("past average, readings unused", "without", R["past"]["10"]["table"]) < med("line", "without", R["past"]["10"]["table"])),
        ("Given the same fingerprint as the program, the look-up is a little ahead of it in the first test and level with it in the second.", D["similar+fp minus directions+fp, with"]["lo"] > 0 and holds0(D["similar+fp minus directions+fp, without"])),
        ("So the look-up given the same fingerprint leads directions plus fingerprint with siblings, by a small margin that the interval secures, and is tied with them without. Compared in the same form, the look-up is not behind.", D["similar+fp minus directions+fp, with"]["lo"] > 0 and D["similar+fp minus directions+fp, with"]["mean"] < 0.03 and holds0(D["similar+fp minus directions+fp, without"])),
        ("Given the fingerprint too, the look-up leads directions plus fingerprint with siblings (", D["similar+fp minus directions+fp, with"]["lo"] > 0),
        ("and is tied with them without. The small network", holds0(D["similar+fp minus directions+fp, without"])),
        ("with siblings the learned directions led a bare look-up of similar past waters and trailed the look-up given the same fingerprint; without siblings these were tied, and a small network on the parts list led the directions",
            D["similar minus directions+fp, with"]["hi"] < 0 and D["similar+fp minus directions+fp, with"]["lo"] > 0 and holds0(D["similar minus directions+fp, without"]) and holds0(D["similar+fp minus directions+fp, without"]) and D["network on parts minus directions+fp, without"]["lo"] > 0),
        ("More readings help the plain rules mainly when siblings are among them.", med("line", "with", R["sizes"]["32"]["table"]) - med("line", "with", R["sizes"]["8"]["table"]) > 2 * (med("line", "without", R["sizes"]["32"]["table"]) - med("line", "without", R["sizes"]["8"]["table"]))),
        ("the hand-made fingerprint is at least as good as the parts list", D["line on parts minus line, with"]["mean"] <= 0 and D["line on parts minus line, without"]["mean"] <= 0),
        ("the plain rules miss the cliff flies by about as much as the outing’s own average does", all(abs(D[f"cliff miss: {a} minus own average, without"]["median"]) <= 0.15 for a in ("nearest", "smooth", "line"))),
        ("The rules with the book do better still on cliff flies with siblings", D["cliff miss: directions+fp minus line, with"]["hi"] < 0),
        ("That expectation failed.", not next(l for l in R["lines"] if l["n"] == 8)["passed"]),
        ("the lead is still there", C["farcliff"]["diff"]["cliff miss: directions+fp minus line, with"]["hi"] < 0),
        ("Every rule that works from the fingerprint misses far cliffs by more than near ones", all(C["farcliff"]["table"][a]["with"]["cliff"]["median"] > T[a]["with"]["cliff"]["median"] + 0.2 for a in ("nearest", "smooth", "line", "learned directions", "directions plus fingerprint"))),
        ("as much as the line. If knowing who measured is enough", abs(U["writer only, scored against the book"]["mean"] - U["line, scored against the book"]["mean"]) <= 0.03),
        ("Here the score stays at", abs(U["line after reshuffling inside each writer, scored against that book"]["mean"] - U["line, scored against the book"]["mean"]) <= 0.05),
        ("the two differ by exactly 1.778; for the others by 0", R["units"]["copies_exact"] == 3 * 60 * 24 and R["units"]["copies_other"] == 0 and abs(R["units"]["shift"] - 1.778) < 0.0005),
        ("with a thin book the medians put the learned description behind the hand-made one, and with siblings behind the line that has no book at all", all(med("network on parts", x, R["past"]["10"]["table"]) < med("directions plus fingerprint", x, R["past"]["10"]["table"]) for x in ("with", "without")) and med("network on parts", "with", R["past"]["10"]["table"]) < med("line", "with", R["past"]["10"]["table"])),
        ("In this world, yes: by", G["with"]["gain"]["lo"] > 0 and G["without"]["gain"]["lo"] > 0),
    ]
    for text, ok in claims:
        check(f"sentence on the page: “{text[:70]}”", text in PAGE)
        check(f"   its condition holds", bool(ok))
    for l in R["lines"]:
        print(f"      frozen line {l['n']}: {'passed' if l['passed'] else 'FAILED'}")
    check("frozen lines: all passed except line 8, which the page reports as failed", [l["n"] for l in R["lines"] if not l["passed"]] == [8])
    check("score against the truth within .02 of the shuffled expectation (units)", abs(U["line fitted on the book, scored against the truth"]["mean"] - U["expected score of a shuffled list"]["mean"]) <= 0.02)
    return R


shipped = module("src/learn/data/molecule-meta-results.js")
raw = os.path.join(HERE, "raw", "final")
if "--selftest" in sys.argv:
    tmp = tempfile.mkdtemp(); bad = os.path.join(tmp, "final"); shutil.copytree(raw, bad)
    f = os.path.join(bad, "main_4603_K16_n100.json"); d = json.load(open(f))
    d["arms"]["line"]["0.5"]["s24"][0] += 0.2
    json.dump(d, open(f, "w"))
    evaluate(bad, shipped)
    shutil.rmtree(tmp, ignore_errors=True)
    print(f"\nselftest: {len(fails)} checks failed on the changed copy, as they must" if fails else "\nselftest: THE CHECK DID NOT NOTICE A CHANGED RAW NUMBER")
    sys.exit(0 if fails else 1)

R = evaluate(raw, shipped)

# ---- 4. fixed numbers written into the page
sys.path.insert(0, os.path.join(ROOT, CODE))
from flies import shuffled_expectation, average_precision
for n, w, text in ((8, 4, "+0.12"), (12, 6, "+0.10"), (24, 12, "+0.06"), (100, 50, "+0.02")):
    v = shuffled_expectation(n, w)
    check(f"shuffled list of {n} with {w} working is {text}", f"{v:+.2f}" == text and f"['{n}', '{w}', '{text}']" in PAGE, f"{v:.4f}")
ap = average_precision(np.array([6., 5, 4, 3, 2, 1]), np.array([1, 0, 1, 1, 0, 0]))
check("worked example: shares 1/1, 2/3, 3/4, average 0.81, score +0.31", f"{ap:.2f}" == "0.81" and f"{ap - 0.5:+.2f}" == "+0.31" and "Their average is 0.81" in PAGE and "that is +0.31" in PAGE)
check("log10 of 60 is 1.778", f"{math.log10(60):.3f}" == "1.778")
place = {"piece A": 2, "piece B": 7, "piece C": 11, "bead 2": 5, "bead 4": 14, "bead 6": 9, "bead 2 on A": 0, "bead 6 on A": 12, "bead 4 on C": 3,
         "A with B and bead 2": 8, "A with B and bead 6": 5, "B between A and C": 1, "C with B and bead 4": 14}
first = {place[k] for k in ("piece A", "piece B", "piece C", "bead 2", "bead 4", "bead 2 on A", "bead 4 on C", "A with B and bead 2", "B between A and C", "C with B and bead 4")}
second = {place[k] for k in ("piece A", "piece B", "piece C", "bead 6", "bead 4", "bead 6 on A", "bead 4 on C", "A with B and bead 6", "B between A and C", "C with B and bead 4")}
check("practice 1: places 0, 1, 2, 3, 5, 7, 8, 11, 14 and 1, 2, 3, 5, 7, 9, 11, 12, 14; 7 of 11 = 0.64",
      sorted(first) == [0, 1, 2, 3, 5, 7, 8, 11, 14] and sorted(second) == [1, 2, 3, 5, 7, 9, 11, 12, 14] and len(first & second) == 7 and len(first | second) == 11 and f"{7 / 11:.2f}" == "0.64")
s = lambda minutes: 1 - math.log10(minutes)
book = {"P1": s(7.5), "D1": s(540), "P2": s(3.0), "D2": s(150), "I2": s(2.4), "P3": s(48), "I3": s(60), "D4": s(27), "I4": s(0.5)}
check("practice 2: book values 0.12, −1.73, 0.52, −1.18, 0.62, −0.68, −0.78, −0.43, 1.30",
      [f"{book[k]:.2f}" for k in ("P1", "D1", "P2", "D2", "I2", "P3", "I3", "D4", "I4")] == ["0.12", "-1.73", "0.52", "-1.18", "0.62", "-0.68", "-0.78", "-0.43", "1.30"])
check("practice 2: Dov lies 1.85, 1.70 to 1.80 and 1.73 lower; repaired 0.05, 0.60, 1.35; cliff of about 2.05",
      f"{round(book['P1'], 2) - round(book['D1'], 2):.2f}" == "1.85" and f"{round(book['P2'], 2) - round(book['D2'], 2):.2f}" == "1.70" and f"{round(book['I2'], 2) - round(book['D2'], 2):.2f}" == "1.80"
      and f"{round(book['I4'], 2) - round(book['D4'], 2):.2f}" == "1.73" and [f"{s(v / 60):.2f}" for v in (540, 150, 27)] == ["0.05", "0.60", "1.35"]
      and 1.95 < (s(27 / 60) + s(0.5)) / 2 - (s(48) + s(60)) / 2 < 2.1)
tun = os.path.join(HERE, "raw", "tuning")
starts = [json.load(open(os.path.join(tun, f"net_0_s4000_d1e-4_st{i}.json")))["arms"]["network on parts"] for i in (0, 1, 2)]
spread = max(max(np.nanmean(np.array(a[sh]["s24"], dtype=float)) for a in starts) - min(np.nanmean(np.array(a[sh]["s24"], dtype=float)) for a in starts) for sh in ("0.0", "0.5"))
check("three starts of the network differed by up to 0.03", spread <= 0.03 and "differed by up to 0.03" in PAGE, f"{spread:.4f}")
one = open(os.path.join(CODE, "one_body.stdout.txt"), encoding="utf-8").read()
v = {m.group(1).strip(): (float(m.group(2)), float(m.group(3))) for m in re.finditer(r"  (.+?)\s+spread over four bodies ([+-][\d.]+)\s+all on one body ([+-][\d.]+)", one)}
check("practice 4: the line falls a little, the past average is unchanged, the book rules hold or gain slightly",
      0 < v["line"][0] - v["line"][1] < 0.05 and v["past average, readings unused"][0] == v["past average, readings unused"][1] and all(-0.001 <= v[a][1] - v[a][0] < 0.03 for a in ("pull to the average", "similar past waters")))
P = module("src/learn/data/molecule-meta-page-data.js")
check("one changed bead moves about a third of the places", 0.3 <= 1 - P["facts"]["sim_one_slot"] <= 0.42, f"{1 - P['facts']['sim_one_slot']:.3f}")
check("9,600 past readings; 3 x 60 x 24 copied casts", 100 * 96 == 9600 and R["units"]["copies_exact"] == 4320)
def pilot(name, support=0):
    """Mean of the two exam halves; support 0 = with siblings, 1 = without."""
    rows = {}
    for line in open(os.path.join(HERE, "raw", "pilots", name), encoding="utf-8"):
        m = re.match(r"(knn|ridge|dirs\+fp)\s.*?\|\s*([+-][\d.]+)\s+([+-][\d.]+)\s*\|\s*([+-][\d.]+)\s+([+-][\d.]+)\s*\|", line)
        if m:
            g = [float(m.group(i)) for i in range(2, 6)]
            rows[m.group(1)] = (g[2 * support] + g[2 * support + 1]) / 2
    return rows
b0, b1 = pilot("first_form_w0_K16.txt", 1), pilot("bare_body_added_w0_K16.txt", 1)
w0, w1 = pilot("first_form_w0_K16.txt", 0), pilot("bare_body_added_w0_K16.txt", 0)
near = lambda a, v: abs(a - v) <= 0.0005 + 1e-9
check("section 3: without siblings nearest .244 to .252, line .295 to .281; lead with siblings .063 to .086",
      near(b0["knn"], 0.244) and near(b1["knn"], 0.252) and near(b0["ridge"], 0.295) and near(b1["ridge"], 0.281)
      and near(w0["dirs+fp"] - w0["ridge"], 0.063) and near(w1["dirs+fp"] - w1["ridge"], 0.086)
      and "rose slightly (.244 to .252) and the line fell (.295 to .281)" in PAGE and "grew from .063 to .086" in PAGE)
v5 = shuffled_expectation(32, 16)
check("practice 5: shuffled list of 32 with 16 working is +0.049, printed only in the practice", f"{v5:+.3f}" == "+0.049" and PAGE.count("+0.049") == 1 and "0.049" not in PAGE.split('<H3>{"5. Read a table')[0])
factors = [10 ** abs(p["p_ok"] - p["p_hit"]) for p in P["pairs"]]
check("cliff lab: the six pairs differ by a factor of 10 to 90 in minutes", round(min(factors), -1) == 10 and round(max(factors), -1) == 90 and "a factor of 10 to 90 in minutes" in PAGE, ", ".join(f"{f:.1f}" for f in factors))
a0, a1 = pilot("first_form_w0_K16.txt"), pilot("bare_body_added_w0_K16.txt")
check("section 3: first form .375 / .390 / .453, after the change .341 / .373 / .459 (mean of halves, with siblings)",
      # halves are printed to 3 digits, so their mean ends in 5 at the 4th digit: printed value rounded half up, within .0005
      all(abs(a0[k] - v) <= 0.0005 + 1e-9 for k, v in zip(("knn", "ridge", "dirs+fp"), (0.375, 0.390, 0.453)))
      and all(abs(a1[k] - v) <= 0.0005 + 1e-9 for k, v in zip(("knn", "ridge", "dirs+fp"), (0.341, 0.373, 0.459)))
      and "fell from .375 to .341" in PAGE and "the line from .390 to .373" in PAGE and "(directions plus fingerprint .453, then .459)" in PAGE)
for text in ("above guessing",):
    check(f"the page never says “{text}”", text not in PAGE)
print(f"\n{len(fails)} failed" if fails else "\nall checks passed")
sys.exit(1 if fails else 0)
