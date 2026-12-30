"""Check the numbers the lesson Neural Information Measures and Communication Metrics prints against the runs and
formulas that produced them.

Runs on a plain Windows console, writes nothing into the repository (judge.py and one_table.py are rerun in a
temporary folder and compared with the shipped files) and needs nothing outside the repository.

    python -B check_claims.py            exit code 0 if every claim holds
    python -B check_claims.py --break    the same checks on a results module with ONE digit changed: must fail

The page reads its simulated numbers from the results module. This file checks (1) that the module and the shown
program outputs are exactly what the runs and programs give, (2) the sentences of the rendered page against numbers
recomputed here from the raw runs (rendered-page.txt, written from the built page), with every bound checked
unrounded, (3) every hand-typed number of the practice solutions, and (4) that no practice answer appears in the body,
the drawings' labels or any lab state.
"""
import io, json, math, os, re, shutil, subprocess, sys, tempfile

import numpy as np

sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", "..", ".."))
CODE = os.path.join(ROOT, "public", "learn-code", "neuro-information")
RESULTS = os.path.join(ROOT, "src", "learn", "data", "neuro-information-results.js")
BREAK = "--break" in sys.argv
failures, checks = [], 0
sys.path.insert(0, CODE)
import world as W  # noqa: E402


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


shipped = read(RESULTS)
if BREAK:
    m = re.search(r'("mean":-?\d+\.\d{5})(\d)', shipped)
    shipped = shipped[:m.start(2)] + str((int(m.group(2)) + 1) % 10) + shipped[m.end(2):]
    print("--break: one digit of the results module was changed in memory; the run must fail\n")

print("1. The runs are complete, and the results module and printouts are what they give")
runs = [json.load(open(os.path.join(HERE, "runs", f"seed_{s}.json"), encoding="utf-8")) for s in range(2800, 2810)]
check("ten final runs on disk", len(runs) == 10)
with tempfile.TemporaryDirectory() as tmp:
    for f in ("world.py", "judge.py", "one_table.py"):
        shutil.copy(os.path.join(CODE, f), tmp)
    shutil.copytree(os.path.join(HERE, "runs"), os.path.join(tmp, "runs"))
    out = run(["judge.py", os.path.join(tmp, "results.js")], tmp)
    check("judge.py runs", out.returncode == 0, out.stderr[-400:])
    check("judge.stdout.txt is verbatim", out.stdout.replace("\r\n", "\n") == read(os.path.join(CODE, "judge.stdout.txt")))
    check("results module is what judge.py writes", read(os.path.join(tmp, "results.js")) == shipped)
    out = run(["one_table.py"], tmp)
    check("one_table.stdout.txt is verbatim", out.stdout.replace("\r\n", "\n") == read(os.path.join(CODE, "one_table.stdout.txt")))
page_src = read(os.path.join(ROOT, "src", "learn", "data", "topics", "neuro-information.jsx"))
one = read(os.path.join(CODE, "one_table.stdout.txt"))
start = '<Output file="one_table.stdout.txt">{`'
block = page_src[page_src.index(start) + len(start): page_src.index('`}</Output>')]
check("the page's copy of one_table's output is the file", block == one.rstrip("\n"))

print("\n2. Sentences of the rendered page against the raw runs")
text = read(os.path.join(HERE, "rendered-page.txt"))
labels = read(os.path.join(HERE, "rendered-labels.txt"))
flat = re.sub(r"\s+", " ", text)


def has(name, s):
    check(name, s in flat, f"missing: {s!r}")


def mean_over(fn):  # mean over the ten runs of a per-run mean
    return float(np.mean([fn(r) for r in runs]))


def e1(world, values, n_tr, arm):
    c = next(c for c in runs[0]["E1"] if c["world"] == world and c["values"] == values)
    i = runs[0]["E1"].index(c)
    j = [t["n_tr"] for t in c["tries"]].index(n_tr)
    return mean_over(lambda r: np.mean([x for x in r["E1"][i]["tries"][j]["reps"][arm] if x is not None])) - c["exact"], c["exact"]


def e2(world, n_tr, arm=None):
    i = [c["world"] for c in runs[0]["E2"]].index(world)
    j = [t["n_tr"] for t in runs[0]["E2"][i]["tries"]].index(n_tr)
    if arm is None:
        d = np.concatenate([r["E2"][i]["tries"][j]["reps"]["decoder difference"] for r in runs])
        return float(np.mean(d > 0))
    return mean_over(lambda r: np.mean(r["E2"][i]["tries"][j]["reps"][arm]))


def e3(errors, n_rep, key):
    i = [(c["errors"], c["n_rep"]) for c in runs[0]["E3"]].index((errors, n_rep))
    return mean_over(lambda r: r["E3"][i][key])


sgn = lambda v, d: ("+" if v >= 0 else "−") + f"{abs(v):.{d}f}"
pc = lambda v: f"{round(100 * v)} %"
d, exact = e1("informative", 21, 20, "plug-in")
has("plug-in excess at 20 tries (informative)", f"came out {sgn(d, 2)} bits above a true {exact:.2f}")
d0, _ = e1("null", 21, 20, "plug-in")
has("plug-in excess at 20 tries (uninformative)", f"and {sgn(d0, 2)} bits above a true 0")
has("relabelled at 20 tries", f"removed too much when there was something ({sgn(e1('informative', 21, 20, 'relabelled')[0], 2)})")
has("extrapolation at 20 tries", f"closest on average ({sgn(e1('informative', 21, 20, 'extrapolated')[0], 2)})")
has("plug-in timing extra, rate world, 80 tries", f"reported {e2('rate', 80, 'plug-in'):.2f} bits of “timing information” at 80 tries")
rate_max = max(e2("rate", n) for n in (10, 20, 40, 80, 160, 640))
has("decoder comparison shares (opening)", f"a single study still had the timing decoder ahead in up to {pc(rate_max)} of studies ({pc(e2('rate', 20))} at 20 tries). Where timing did add information it was ahead in {pc(e2('timing', 20))} of studies at 20 tries, short of the 90 % we had planned for, and {pc(e2('timing', 40))} at 40")
has("decoder comparison and L9 in the answer", f"It found the real gain in {pc(e2('timing', 20))} of studies at 20 tries, missing the planned bar of at least 90 % (line L9 failed)")
has("decoder row of the closing table", f"(planned: 90 %, missed) and in {pc(e2('rate', 20))} of studies with no timing to find")
nb = [c["n_rep"] for c in runs[0]["E3"] if c["errors"] == "neighbour"]
idx = [i for i, c in enumerate(runs[0]["E3"]) if c["errors"] == "neighbour"]
peaks = [runs[0]["E3"][max(idx, key=lambda i: r["E3"][i]["confusion"])]["n_rep"] for r in runs]
i3, i4 = [i for i in idx if runs[0]["E3"][i]["n_rep"] in (3, 4)]
dd = np.array([r["E3"][i3]["confusion"] - r["E3"][i4]["confusion"] for r in runs])
half = 2.2621571627409915 * dd.std(ddof=1) / math.sqrt(10)
has("neighbour peak at 3 or 4 repetitions, split and interval", f"highest at 3 or 4 repetitions ({e3('neighbour', 3, 'confusion'):.1f} and {e3('neighbour', 4, 'confusion'):.1f} bits per minute; the runs split {peaks.count(3)} to {peaks.count(4)}, and 3 minus 4 repetitions is {sgn(dd.mean(), 3)} ± {half:.3f} bits per minute, an interval that includes 0)")
check("that interval includes 0", abs(dd.mean()) < half)
has("worlds defined", "every signal has a mean of 6 knocks, so the exact MI is 0; the programs call it “null”")
# Full pass (29 Dec 2026): sources once refused are now read and named. Numbers below are copied from the sources'
# running text (Panzeri et al. 2007, J Neurophysiol 98:1064, read in a browser; Strong et al., arXiv
# cond-mat/9603127v2) and must appear on the page exactly as the source gives them, beside the source's name.
SRC = {
    "panzeri": ["its plug-in averaged 0.202 bits at 20 trials per stimulus", "carries 0.666 bits, and its plug-in averaged 0.703 bits, also at 20 trials per stimulus",
                "(13 stimuli, 8 bins of 5 ms, 28 relevant responses): the plug-in needed at least 32 trials per stimulus for each relevant response, and the corrections they compared needed 2 to 4",
                "a danger of concluding that spike timing is important even when it is not", "four times fewer than the best correction alone needed"],
    "strong": ["immobilised 13.24 cm from the screen of a display oscilloscope", "with a tungsten microelectrode near the cell"],
}
for key, phrases in SRC.items():
    for s_ in phrases:
        has(f"source text ({key}): {s_[:40]}", s_)
check("Panzeri 2007 and Strong 1998 are listed in the technical references", "Panzeri, S., Senatore, R., Montemurro, M. A. and Petersen, R. S. (2007)" in flat and "Strong, S. P., Koberle, R." in flat)
check("Dal Seno 2010 named only as not read", "Dal Seno and colleagues (2010)" in flat and "whose paper we could not read" in flat)
check("every source marker names its source", "[source]" not in flat and "[source," not in flat)
# Our numerators of section 3's formula for Panzeri et al.'s two neurons: sum over rows of (values used - 1) minus
# (values in the table - 1). Uninformative: two rows of 10 values, table 10. Informative: rows 1-6 and 5-10, table 10.
numer = lambda rows, table: sum(r - 1 for r in rows) - (table - 1)
check("numerators 9 and 1 for Panzeri et al.'s two neurons", numer([10, 10], 10) == 9 and numer([6, 6], len(set(range(1, 7)) | set(range(5, 11)))) == 1)
has("numerators printed", "the first table’s numerator is 9 and the second’s is 1 [ours, from their counts]")
has("speller keys: 26 letters, space and backspace", "The grid has 26 letters and a space, plus a backspace")
keys = re.search(r"KEYS = '([^']+)'", read(os.path.join(ROOT, "src", "learn", "components", "lesson-labs", "neuro-information-reading-flow", "InfoFigures.jsx"))).group(1)
check("the drawn grid has 26 letters, a space and a backspace (28 keys)", len(keys) == 28 and sum(c.isalpha() for c in keys) == 26 and keys[-2:] == "_⌫")
check("no '27 letters' left in text or labels", "27 letters" not in flat and "27 letters" not in labels)
check("no negative zero printed", "-0.000" not in flat and "−0.000" not in flat)
acc_bits = e1("informative", 21, 640, "accuracy bits")
has("accuracy turned into bits", f"gave {acc_bits[0] + acc_bits[1]:.2f} bits where the counts carried {exact:.2f}")
rows = [(c["n_rep"], e3("even", c["n_rep"], "formula")) for c in runs[0]["E3"] if c["errors"] == "even"]
best_f = max(rows, key=lambda x: x[1])
typed = [(c["n_rep"], e3("even", c["n_rep"], "typed")) for c in runs[0]["E3"] if c["errors"] == "even" and c["typed"] is not None]
best_t = max(typed, key=lambda x: x[1])
has("formula's best rate in the opening", f"shows about {best_f[1]:.1f} bits per minute at its best setting")
has("formula and typing bests", f"The formula’s best setting ({best_f[0]} repetitions per selection) typed more slowly than the typing best ({best_t[0]} repetitions)")
r15 = e3("even", 15, "typed")
has("15 repetitions", f"at 15 repetitions {100 * e3('even', 15, 'p_acc'):.2f} % of selections were right, and typing ran at {pc(r15 / best_t[1])} of the best rate")
d0b, ex_i = e1("null", 21, 20, "plug-in")[0], e1("informative", 21, 20, "plug-in")[1]
check("'almost half' of the informative value", 0.4 <= d0b / ex_i < 0.5, f"{d0b / ex_i:.3f}")
has("one count removes", "Hearing 7 knocks removed")
has("exact MI in section 2", f"MI = {exact:.3f} bits out of 3")
has("L9 printed as failed", "Line L9 asked for at least 90 % from 20 tries; it failed")
has("practice 6 clearing excludes the retype", "Clearing an error takes 3 right selections (delete, confirm, confirm again)")

print("\n   bounds, unrounded")


def bound(name, printed_pattern, raw, kind):
    m = re.search(printed_pattern, flat)
    if not m:
        check(name, False, f"pattern not found: {printed_pattern}")
        return
    v = float(m.group(1).replace("−", "-"))
    ok = v >= raw - 1e-12 if kind == "upper" else v <= raw + 1e-12
    check(f"{name}: printed {v} is a true {kind} bound of {raw:.6f}", ok)


bound("plug-in excess at <=20 tries", r"the plug-in excess was at least ([\d.]+) bits at 20 tries",
      min(e1(w, 21, n, "plug-in")[0] for w in ("informative", "null") for n in (5, 10, 20)), "lower")
bound("plug-in excess at 640", r"and ([\d.]+) or less at 640", max(e1(w, 21, 640, "plug-in")[0] for w in ("informative", "null")), "upper")
bound("relabelled, uninformative", r"stayed within ([\d.]+) of zero", max(abs(e1("null", 21, n, "relabelled")[0]) for n in (10, 20, 40, 80, 160, 640)), "upper")
bound("first-order from 80", r"was within ([\d.]+) from 80 tries", max(e1(w, 21, n, "first-order")[0] for w in ("informative", "null") for n in (80, 160, 640)), "upper")
bound("extrapolation from 20", r"the extrapolation was within ([\d.]+) of the exact value", max(abs(e1(w, 21, n, "extrapolated")[0]) for w in ("informative", "null") for n in (20, 40, 80, 160, 640)), "upper")
bound("accuracy bits below", r"at least ([\d.]+) below the exact value", -max(e1("informative", 21, n, "accuracy bits")[0] for n in (40, 80, 160, 640)), "lower")
bound("plug-in timing", r"the plug-in invented at least ([\d.]+) bits of timing", min(e2("rate", n, "plug-in") for n in (10, 20, 40, 80)), "lower")
bound("extrapolated timing", r"Even the extrapolation invented ([\d.]+) bits or more", min(e2("rate", n, "extrapolated") for n in (10, 20, 40, 80, 160)), "lower")
bound("rate world share", r"bins were ahead in at most ([\d.]+) % of studies \(line L8", 100 * max(e2("rate", n) for n in (10, 20, 40, 80, 160, 640)), "upper")
bound("dead-time share", r"bins were ahead in at most ([\d.]+) % of studies\. It invented", 100 * max(e2("dead time", n) for n in (10, 20, 40, 80, 160, 640)), "upper")
ev = [c["n_rep"] for c in runs[0]["E3"] if c["errors"] == "even"]
gap = max(abs(e3("even", n, "typed") / e3("even", n, "walk") - 1) for n in ev if e3("even", n, "p_acc") >= 0.6)
bound("walk agreement", r"agreed with the walk formula within ([\d.]+) %", 100 * gap, "upper")

print("\n3. Hand-typed numbers of the practice solutions")
T = np.array([[5, 4, 2, 1], [1, 2, 4, 5]])
check("P1 plug-in 0.216 and H(S,K) 2.784", f"{W.plug_in(T):.3f}" == "0.216" and f"{3 - W.plug_in(T):.3f}" == "2.784")
check("P1 excess 0.090 (3 / 33.27)", f"{W.first_order_excess(T):.3f}" == "0.090" and f"{2 * 24 * math.log(2):.2f}" == "33.27")
check("P1 corrected 0.126", f"{W.first_order(T):.3f}" == "0.126")
b = W.formula_bits(0.9, 6)
check("P2 1.884 bits, 16.1 and 15.9 bits/min", f"{b:.3f}" == "1.884" and f"{b * 60 / 7:.1f}" == "16.1" and f"{0.8 * math.log2(5) * 60 / 7:.1f}" == "15.9")
P = W.exact_table(W.MEANS["informative"], 20) / 8
edges = [0, 4, 7, 11, 21]
Q = np.stack([P[:, edges[i]:edges[i + 1]].sum(1) for i in range(4)], 1)
check("P3 groups and 0.737 bits", f"{W.mi_of_table(Q):.3f}" == "0.737" and [f"{x:.2f}" for x in Q.sum(0)] == ["0.30", "0.23", "0.27", "0.19"])
C = np.zeros((5, 5))
for i in range(5):
    C[i, i], C[i, (i + 1) % 5] = 0.75, 0.25
check("P5 1.511 and 1.011", f"{W.mi_of_table(C):.3f}" == "1.511" and f"{W.formula_bits(0.75, 5):.3f}" == "1.011")
check("P6 5.5, 6.6, 0.75 and 10.8 letters/min", f"{(1 - 4 * 0.02) * 6:.1f}" == "5.5" and f"{(1 - 4 * 0.14) * 15:.1f}" == "6.6" and f"{(2 * 0.86 - 1) * 15:.1f}" == "10.8")
check("one_table's plug-in is the opening's 1.2 bits", "plug-in:                1.230 bits" in one)

print("\n4. No practice answer in the body, labels or lab states")
R = json.loads(shipped[shipped.index("{"):shipped.rindex(";")])
lab = set()
for r in R["E3"]:
    for k in ("formula", "confusion", "walk", "walk_k2", "typed", "typed_k2"):
        if r[k]:
            lab.add(f"{r[k]['mean']:.1f}")
    lab.add(f"{r['p_acc']['mean']:.3f}")
for c in R["E1"]:  # what the counted-table lab prints: exact value, three means and one SD, medians minus exact
    lab.add(f"{c['exact']:.3f}")
    for t in c["tries"]:
        A = t["arms"]
        for k in ("plug-in", "relabelled", "extrapolated"):
            if k in A:
                lab.add(f"{A[k]['mean']:.3f}")
        if "extrapolated" in A:
            lab.add(f"{A['extrapolated']['sd']:.3f}")
        for k in ("plug-in", "first-order", "relabelled", "extrapolated", "confusion"):
            if k in A:
                lab.add(f"{A[k]['q'][2] - c['exact']:.2f}")
body = flat[:flat.index("Practice Tasks")] + " " + labels
for ans in ("0.216", "0.090", "0.126", "2.784", "1.884", "16.1", "15.9", "0.737", "1.511", "1.011", "5.5 letters", "6.6 letters", "10.8"):
    check(f"answer {ans} not in body or labels", ans not in body)
    check(f"answer {ans} not in any lab state", ans.split()[0] not in lab)

print(f"\n{checks - len(failures)} of {checks} checks hold")
sys.exit(1 if failures else 0)
