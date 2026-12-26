"""Checks every printed number and every verdict of the lesson against the raw results.
Run from the repository root:
  python docs/teaching/skill-conformance-review/few-shot-object-detection-segmentation/check_claims.py [folder with page.txt and lab-states.txt]
  ... --selftest   proves that the checks can fail (a raw value is changed in memory and the run must report failures)
Writes nothing into the repository."""
import json, glob, sys, os, re, math, subprocess, itertools, statistics
sys.stdout.reconfigure(encoding="utf-8")
RES = "public/learn-code/fewshot-detect/results/"; PAGE = "src/learn/data/topics/fewshot-detect.jsx"
SELF = "--selftest" in sys.argv; args = [a for a in sys.argv[1:] if not a.startswith("--")]
fails = []; done = [0]
def check(ok, what):
    done[0] += 1
    if not ok: fails.append(what)
T = 2.3646                                                     # t for 7 degrees of freedom, 95%
raw = {w: json.load(open(RES + "world_%d.json" % w)) for w in range(4401, 4409)}
if SELF:                                                       # spoil one raw score: the checks below must notice
    for r in raw[4403]["rows"]:
        if r["arm"] == "templates": r["ap"] -= 0.4
page = json.loads(json.loads(open("src/learn/data/fewshot-detect-results.js", encoding="utf-8").read().split("export default JSON.parse(", 1)[1].rstrip().rstrip(";").rstrip(")")))
MAIN = {"last": "last layer", "all": "all layers", "templates": "templates", "nearest": "find, then nearest example", "episodic": "find, then episodic mean", "blob": "dark blob, then nearest example"}
def wv(arm, past, key, w, draws=(0, 1)):
    v = [r[key] for r in raw[w]["rows"] if r["arm"] == arm and r["past"] == past and r["draw"] in draws]
    if not v and arm.startswith("templates"): v = [r[key] for r in raw[w]["rows"] if r["arm"] == arm and r["past"] == "clean" and r["draw"] in draws]
    return sum(v) / len(v)
def ser(arm, past, key, draws=(0, 1)): return [wv(arm, past, key, w, draws) for w in raw]
def paired(a, b):
    d = [x - y for x, y in zip(a, b)]; m = statistics.fmean(d); h = T * statistics.stdev(d) / math.sqrt(len(d))
    return dict(mean=m, lo=m - h, hi=m + h, median=statistics.median(d))
def same(a, b, what, tol=1e-9): check(abs(a - b) <= tol, "%s: page data %r, raw %r" % (what, a, b))
ahead = lambda s: s["lo"] > 0
behind = lambda s: s["hi"] < 0
unsettled = lambda s: s["lo"] <= 0 <= s["hi"]

# 1. the page's data against an independent recomputation from the raw rows
KEYS = ["ap", "ap_every", "ap_old", "found_m", "found10", "named_found", "named_true", "ap_names_right", "ap_no_empty", "ap_no_part"]
S = {k: {p: {key: ser(a, p, key) for key in KEYS} for p in ("clean", "overlap")} for k, a in MAIN.items()}
for k in MAIN:
    for p in ("clean", "overlap"):
        for key in KEYS:
            for i, v in enumerate(S[k][p][key]): same(page["arms"][k][p][key][i], v, "arms.%s.%s.%s[%d]" % (k, p, key, i))
P8 = {p: {a + "|" + b: {key: paired(S[a][p][key], S[b][p][key]) for key in ("ap", "ap_every")} for a, b in itertools.combinations(list(MAIN), 2)} for p in ("clean", "overlap")}
for p in P8:
    for pair, v in P8[p].items():
        for key in ("ap", "ap_every"):
            for q in ("mean", "lo", "hi"): same(page["lines"]["L8"][p][pair][key][q], v[key][q], "L8.%s.%s.%s.%s" % (p, pair, key, q), 1e-4)
        verdict = "ahead" if ahead(v["ap"]) and ahead(v["ap_every"]) else "behind" if behind(v["ap"]) and behind(v["ap_every"]) else "not settled"
        check(page["lines"]["L8"][p][pair]["verdict"] == verdict, "verdict of %s %s" % (p, pair))
grid = lambda past, f, n, key: [[r[key] for r in raw[w]["rows"] if r["arm"] == "grid" and r["past"] == past and r["finder"] == f and r["namer"] == n][0] for w in raw]
FM = {p: {f: {key: grid(p, f, "nearest", key) for key in ("found_m", "found10")} for f in ("untouched", "last", "templates", "dark blob")} for p in ("clean", "overlap")}
for p in FM:
    for f in FM[p]:
        for key in FM[p][f]:
            for i, v in enumerate(FM[p][f][key]): same(page["finders"][p][f][key][i], v, "finders.%s.%s.%s[%d]" % (p, f, key, i))
            for n in ("last", "nearest", "episodic mean", "templates"): check(grid(p, f, n, key) == FM[p][f][key], "found depends on the namer: %s %s %s" % (p, f, n))
d0 = lambda arm, past, key: ser(arm, past, key, (0,))
N0 = "find, then nearest example"

# 2. the answer-key identity (L2) in every raw row
for w in raw:
    for r in raw[w]["rows"]:
        for a, b in zip(r["ap_key_kind"], r["found10_kind"]): check(abs(a - b) < 1e-12, "identity in world %d, %s" % (w, r["arm"]))

# 3. sentences with a verdict or a bound, each with the condition it states (checked on unrounded values)
m = lambda k, p, key: statistics.fmean(S[k][p][key])
claims = [
 ("templates are ahead of every other arm in both columns and both pasts", all(ahead(P8[p]["templates|" + b][key]) for p in P8 for b in ("nearest", "episodic", "blob") for key in ("ap", "ap_every")) and all(behind(P8[p][a + "|templates"][key]) for p in P8 for a in ("last", "all") for key in ("ap", "ap_every"))),
 ("two of the template intervals end near 0 (clean past: all layers, dark-blob pair)", abs(P8["clean"]["all|templates"]["ap"]["hi"]) < 0.03 and abs(P8["clean"]["templates|blob"]["ap"]["lo"]) < 0.03 and abs(P8["clean"]["last|templates"]["ap"]["hi"]) >= 0.03 and abs(P8["clean"]["templates|nearest"]["ap"]["lo"]) >= 0.03),
 ("last layer against all layers: not settled (clean)", unsettled(P8["clean"]["last|all"]["ap"])),
 ("last layer against nearest example: not settled (clean)", unsettled(P8["clean"]["last|nearest"]["ap"])),
 ("all layers against nearest example: not settled in the main score (clean)", unsettled(P8["clean"]["all|nearest"]["ap"])),
 ("with every kind listed the nearest example is ahead of both fine-tuned arms (clean)", behind(P8["clean"]["last|nearest"]["ap_every"]) and behind(P8["clean"]["all|nearest"]["ap_every"])),
 ("dark-blob pair not settled against last layer, all layers, nearest example (clean)", all(page["lines"]["L8"]["clean"][k]["verdict"] == "not settled" for k in ("last|blob", "all|blob", "nearest|blob"))),
 ("episodic mean behind last layer, nearest example, templates in both columns (clean)", all(ahead(P8["clean"][k][key]) for k in ("last|episodic", "templates|episodic", "nearest|episodic") for key in ("ap", "ap_every"))),
 ("7 of 15 pairs not settled (clean)", sum(v["verdict"] == "not settled" for v in page["lines"]["L8"]["clean"].values()) == 7 and len(page["lines"]["L8"]["clean"]) == 15),
 ("in 10 boxes the dark-blob pair finds least and the last layer most (clean)", min(MAIN, key=lambda k: m(k, "clean", "found10")) == "blob" and max(MAIN, key=lambda k: m(k, "clean", "found10")) == "last"),
 ("named from true boxes: nearest example lowest and templates highest of the five, episodic below all", m("templates", "clean", "named_true") == max(m(k, "clean", "named_true") for k in MAIN) and min(m(k, "clean", "named_true") for k in MAIN if k != "episodic") == m("nearest", "clean", "named_true") and m("episodic", "clean", "named_true") < m("nearest", "clean", "named_true")),
 ("L5 strict: trained finder ahead of the dark-blob rule by an interval that ends near 0", 0 < paired(FM["clean"]["untouched"]["found_m"], FM["clean"]["dark blob"]["found_m"])["lo"] < 0.02),
 ("L5 in 10 boxes: not settled", unsettled(paired(FM["clean"]["untouched"]["found10"], FM["clean"]["dark blob"]["found10"]))),
 ("L3 unboxed past lowers the untouched finder, strict and in 10", ahead(paired(FM["clean"]["untouched"]["found_m"], FM["overlap"]["untouched"]["found_m"])) and ahead(paired(FM["clean"]["untouched"]["found10"], FM["overlap"]["untouched"]["found10"]))),
 ("L3 the untouched finder falls below the dark-blob rule (overlap, strict)", ahead(paired(FM["overlap"]["dark blob"]["found_m"], FM["overlap"]["untouched"]["found_m"]))),
 ("L4 last layer above the untouched finder and above the dark-blob rule (overlap, strict), still short of its clean value", ahead(paired(FM["overlap"]["last"]["found_m"], FM["overlap"]["untouched"]["found_m"])) and ahead(paired(FM["overlap"]["last"]["found_m"], FM["overlap"]["dark blob"]["found_m"])) and ahead(paired(FM["clean"]["last"]["found_m"], FM["overlap"]["last"]["found_m"]))),
 ("the join is a loss for last layer, all layers, templates, nearest example (clean)", all(ahead(paired(S[k]["clean"]["named_true"], S[k]["clean"]["named_found"])) for k in ("last", "all", "templates", "nearest"))),
 ("examples cut as true boxes: larger join and lower AP for the nearest example", paired(d0(N0 + ", examples cut as true boxes", "clean", "named_true"), d0(N0 + ", examples cut as true boxes", "clean", "named_found"))["lo"] > paired(d0(N0, "clean", "named_true"), d0(N0, "clean", "named_found"))["hi"] and ahead(paired(d0(N0, "clean", "ap"), d0(N0 + ", examples cut as true boxes", "clean", "ap")))),
 ("templates cut as grid windows: AP difference not settled", unsettled(paired(d0("templates", "clean", "ap"), d0("templates cut as grid windows", "clean", "ap")))),
 ("names on found moths are the largest single repair for last layer and templates", all(m(k, "clean", "ap_names_right") > max(m(k, "clean", "ap_no_empty"), m(k, "clean", "ap_no_part")) for k in ("last", "templates"))),
 ("all layers against last layer on the new kinds: not settled in both pasts and columns", all(unsettled(paired(S["all"][p][key], S["last"][p][key])) for p in P8 for key in ("ap", "ap_every"))),
 ("all layers behind on the old kinds and on strict found, both pasts", all(behind(paired(S["all"][p][key], S["last"][p][key])) for p in P8 for key in ("ap_old", "found_m"))),
 ("overlap costs the fine-tuned arms no measurable AP, and costs the nearest example", unsettled(paired(S["last"]["clean"]["ap"], S["last"]["overlap"]["ap"])) and unsettled(paired(S["all"]["clean"]["ap"], S["all"]["overlap"]["ap"])) and ahead(paired(S["nearest"]["clean"]["ap"], S["nearest"]["overlap"]["ap"]))),
 ("dark-blob pair ahead of the nearest example on the untouched finder (overlap, both columns)", all(behind(P8["overlap"]["nearest|blob"][key]) for key in ("ap", "ap_every"))),
 ("the nothing dial raised AP", ahead(paired(d0(N0, "clean", "ap"), d0(N0 + ", no dial", "clean", "ap")))),
 ("class mean below nearest example (draw 0)", statistics.fmean(d0("find, then class mean", "clean", "ap")) < statistics.fmean(d0(N0, "clean", "ap"))),
 ("untrained network: lower AP for the same namer", ahead(paired(d0(N0, "clean", "ap"), d0(N0 + " in an untrained network", "clean", "ap")))),
 ("episodic mean against class mean: not settled", unsettled(paired(d0("find, then episodic mean", "clean", "ap"), d0("find, then class mean", "clean", "ap")))),
]
dr = {w: {k: [r["ap"] for r in sorted((r for r in raw[w]["rows"] if r["arm"] == MAIN[k] and r["past"] == "clean"), key=lambda r: r["draw"])] for k in MAIN} for w in (4401, 4402)}
FOUR = ["last", "all", "templates", "nearest"]
ranges = [max(dr[w][k]) - min(dr[w][k]) for w in dr for k in FOUR]; means = sorted(m(k, "clean", "ap") for k in FOUR); gaps = [b - a for a, b in zip(means, means[1:])]
claims += [("ten draws on worlds 4401 and 4402", all(len(dr[w][k]) == 10 for w in dr for k in FOUR)),
           ("L6 median range over draws at least the median gap between neighbouring arm means", statistics.median(ranges) >= statistics.median(gaps)),
           ("the fine-tuned arms move most from draw to draw", min(statistics.stdev(dr[w]["last"]) for w in dr) > max(statistics.stdev(dr[w][k]) for w in dr for k in ("templates", "nearest")))]
same(page["lines"]["L6"]["median_range"], statistics.median(ranges), "L6 median range"); same(page["lines"]["L6"]["median_gap"], statistics.median(gaps), "L6 median gap")
for a, b in itertools.combinations(FOUR, 2):
    sign = math.copysign(1, m(a, "clean", "ap") - m(b, "clean", "ap")); n = sum(math.copysign(1, dr[w][a][i] - dr[w][b][i]) != sign for w in dr for i in range(10))
    check(page["lines"]["L6"]["reversals"][a + "|" + b]["reversed_10draws"] == n, "reversals %s|%s" % (a, b))
for q in page["lines"]["L7"]["pairs"]: claims.append(("L7 pair on world %d" % q["a"]["world"], abs(q["a"]["ap"] - q["b"]["ap"]) <= 0.02 and (abs(q["a"]["found_m"] - q["b"]["found_m"]) > 0.10 or abs(q["a"]["named_found"] - q["b"]["named_found"]) > 0.10) and abs(q["a"]["ap"] - wv(MAIN[q["a"]["arm"]], q["a"]["past"], "ap", q["a"]["world"])) < 1e-9))
for name, ok in claims: check(bool(ok), "sentence fails: " + name)

# 4. numbers typed into the page by hand (everything else is computed from the data when the page is drawn)
ap = lambda rights, n: sum(max(sum(rights[:j + 1]) / (j + 1) for j in range(i, len(rights)) if rights[j]) for i in range(len(rights)) if rights[i]) / n
hand = {"0.644": ap([0, 1, 1, 0, 1, 0], 3), "0.917": ap([1, 1, 0, 1, 0], 3), "0.75": ap([0, 1, 1, 1, 0], 3), "0.505": 51 / 101,
        "43.2": statistics.fmean([41.2, 47.9, 38.5, 45.0, 43.4]), "3.59": statistics.stdev([41.2, 47.9, 38.5, 45.0, 43.4]), "4.45": 2.776 * statistics.stdev([41.2, 47.9, 38.5, 45.0, 43.4]) / math.sqrt(5),
        "38.7": 43.2 - 4.45, "47.7": 43.2 + 4.45, "51.46": sum((v - 43.2) ** 2 for v in [41.2, 47.9, 38.5, 45.0, 43.4]),
        "15.76": 2.6 ** 2 + 3 ** 2, "20.17": (5 - 15 / 11) ** 2 + (4 - 15 / 11) ** 2, "1.36": 15 / 11, "3.64": 5 - 15 / 11, "2.64": 4 - 15 / 11,
        "15.25": 9 + 6.25, "13.78": 2 * 2.625 ** 2, "10.25": 4 + 6.25, "20.03": 3.625 ** 2 + 2.625 ** 2, "13.14": 3.625 ** 2, "6.89": 2.625 ** 2, "5.96": 4 + 1.4 ** 2, "13.98": (4 - 9 / 7) ** 2 + (4 - 10 / 7) ** 2, "7.37": (4 - 9 / 7) ** 2, "6.61": (4 - 10 / 7) ** 2,
        "1.29": 9 / 7, "1.43": 10 / 7, "8.2": 40.8 - 32.6, "21.8": 55.3 - 33.5, "0.8": 41.7 - 40.9}
for text, value in hand.items(): check(abs(float(text) - value) <= 0.5 * 10 ** -len(text.split(".")[1]) + 1e-9, "hand number %s is %r" % (text, value))
src = open(PAGE, encoding="utf-8").read(); body = src[src.index("<LessonIntro"):]
plain = re.sub(r"\{[^{}]*\}", " ", re.sub(r"\{[^{}]*\{[^{}]*\}[^{}]*\}", " ", body))            # text outside JS expressions
allowed = set(hand) | {"0.5", "0.95", "0.9", "0.8", "0.7", "0.6", "0.40", "0.55", "0.02", "0.10", "0.75", "0.64", "0.81", "0.48", "0.79", "0.74", "0.90", "0.50", "0.88", "0.97", "0.62", "0.71", "0.51", "0.1", "1.0",
           "41.2", "47.9", "38.5", "45.0", "43.4", "45.2", "2.776", "4.00", "22.09", "3.24", "0.04", "3.6", "6.5", "1.375", "2.625", "5.4", "6.25", "1.96", "7.6", "7.0", "2.6", "8.2", "21.8"}
allowed |= {"0.05"} | {"3.1", "2.2", "4.2", "3.3", "4.1", "3.2"}          # a made-up gain in a check question; section numbers of the cited papers
plain = re.sub(r"\b\d{4}\.\d{5}(v\d)?", " ", plain)                    # arXiv numbers
for num in sorted(set(re.findall(r"(?<![\w.])\d+\.\d+(?![\w.])", plain))):
    check(num in allowed, "a decimal typed into the page is not registered: " + num)
fold = {"Their method": [33.6, 55.3, 40.9, 33.5, 40.8], "Nearest neighbour (1-NN)": [25.3, 44.9, 41.7, 18.4, 32.6], "Logistic regression": [26.9, 42.9, 37.1, 18.4, 31.4], "Fine-tuning": [24.9, 38.8, 36.5, 30.1, 32.6], "Siamese network": [28.1, 39.9, 31.8, 25.8, 31.4]}
for name, v in fold.items():
    check(all(("'%s'" % x) in src for x in map(str, v)), "table of Shaban and colleagues, row " + name); check(abs(statistics.fmean(v[:4]) - v[4]) < 0.1, "mean of the row " + name)      # the paper prints 31.4 for a row whose four values average 31.3

# 5. programme outputs on the page are what the programmes print
out = subprocess.run([sys.executable, "table.py"], cwd="public/learn-code/fewshot-detect", capture_output=True, text=True, encoding="utf-8").stdout
check(out == open("public/learn-code/fewshot-detect/table.stdout.txt", encoding="utf-8").read(), "table.stdout.txt is not what table.py prints")
for f in ("table.stdout.txt", "score.stdout.txt"): check(page["outputs"][f] == open("public/learn-code/fewshot-detect/" + f, encoding="utf-8").read(), "page output differs from " + f)
check("%.3f" % m("templates", "clean", "ap") in out and "%.3f" % m("last", "overlap", "found_m") in out, "table.py does not show the recomputed means")

# 5b. the labs' JavaScript models against the Python scorer
sys.path.insert(0, "public/learn-code/fewshot-detect"); sys.dont_write_bytecode = True
import score as SC, numpy as np
js = json.loads(subprocess.run(["node", "docs/teaching/skill-conformance-review/few-shot-object-detection-segmentation/check_labs.mjs"], capture_output=True, text=True, encoding="utf-8").stdout)
one, zero = np.array([1.0]), np.array([0.0])
for named, empties, a_all, a_101 in js["failures"]:
    dets = [(2.0 - 0.01 * i, i % 4, zero) for i in range(empties)] + [(1.0 - 0.01 * i, i, one) for i in range(named)]
    same(a_all, SC.ap(dets, 4), "lab 3 at %d named, %d empty" % (named, empties), 1e-12); same(a_101, SC.ap(dets, 4, points=101), "lab 3 with 101 points at %d, %d" % (named, empties), 1e-12)
check(js["hand"]["P"] == 0.5 and js["hand"]["R"] == 0.5 and js["hand"]["tiesWrongFirst"] == 0.5 and js["hand"]["tiesRightFirst"] == 0.5, "hand cases in the page's model: %r" % js["hand"])
same(js["hand"]["practice1"], hand["0.644"], "practice 1 in the page's model", 1e-12)
check(abs(js["proto"]["moth"][0] - 7.6) < 1e-12 and abs(js["proto"]["moth"][1] - 7.0) < 1e-12 and abs(js["proto"]["rest"][0] - 15 / 11) < 1e-12 and js["query"]["moth"] and abs(js["query"]["toMoth"] - 15.76) < 1e-9, "prototype hand example")
for key, r in js["draws"].items():
    w, a, b, n = key.split("|"); A_, B_ = dr[int(w)][a], dr[int(w)][b]; sign = math.copysign(1, sum(A_) - sum(B_))
    cnt = sum(1 for c in itertools.combinations(range(10), int(n)) if (lambda d: 0 if d == 0 else math.copysign(1, d))(sum(A_[i] - B_[i] for i in c)) != sign)
    check(r["reversed"] == cnt and r["total"] == math.comb(10, int(n)), "lab 2 count for " + key)
for w in dr:
    for k in FOUR: check(js["series"][str(w)][k] == dr[w][k], "lab 2 uses the raw draws of %s, world %d" % (k, w))
# 5c. Lab 1 shows the saved boxes of world 4401; its sentence about eight worlds is the grid
check(page["lab"]["boxes"] == raw[4401]["lab"] and page["lab"]["sheets"] == raw[4401]["lab_sheets"], "lab 1 data differ from the raw run")
for p_ in ("clean", "overlap"):
    for f_ in ("untouched", "last", "templates", "dark blob"):
        for n_ in ("last", "nearest", "episodic mean", "templates"):
            for key in ("ap", "found_m", "named_found"): check(page["grid"][p_][f_][n_][key] == grid(p_, f_, n_, key), "grid %s %s %s %s" % (p_, f_, n_, key))

# 6. the built page, if its text was saved by check_page.mjs: no broken numbers, no practice answer outside its solution
if args:
    text = open(os.path.join(args[0], "page.txt"), encoding="utf-8").read(); labs = open(os.path.join(args[0], "lab-states.txt"), encoding="utf-8").read()
    for bad in ("NaN", "undefined", "Infinity", "−0.00 ", "[object"): check(bad not in text and bad not in labs, "the built page shows " + bad)
    check(fixed := ("%.2f" % m("templates", "clean", "ap")) in text, "the built page lacks the templates' AP")
    cut = re.search(r"Practice\s*Tasks 1, 2, 3 and 6", text); check(cut is not None, "the practice heading was not found in the built page")
    before = text[:cut.start()] if cut else text
    for answer in ("0.644", "0.917", "38.7", "47.7", "15.25", "13.78", "5.96", "13.98", "9 unmarked"):
        check(answer not in before and answer not in labs, "practice answer %s stands outside the practice" % answer)
print("checks made:", done[0], "| failures:", len(fails))
for f in fails[:40]: print("  FAIL", f)
if SELF:
    print("self-test: a spoiled raw score was %s" % ("NOTICED, the checks can fail" if fails else "NOT noticed")); sys.exit(0 if fails else 1)
sys.exit(1 if fails else 0)
