"""Compare the page with fresh runs, the saved answers and the practice solutions. Run from the repository root:
python -B docs/teaching/skill-conformance-review/relation-extraction-open-information-extraction/check_numbers.py   (about two minutes)"""
import json, os, pathlib, re, subprocess, sys
import numpy as np
sys.dont_write_bytecode = True
here, code = pathlib.Path(__file__).resolve().parent, pathlib.Path("public/learn-code/relation-extraction").resolve()
page = pathlib.Path("src/learn/data/topics/relation-extraction.jsx").read_text(encoding="utf-8")
data = pathlib.Path("src/learn/data/relation-extraction-results.js").read_text(encoding="utf-8")
os.environ["RELATION_RUNS"] = str(code / "answers"); os.environ["PYTHONIOENCODING"] = "utf-8"
sys.path.insert(0, str(code))
bad = []
def need(what, ok):
    print("ok  " if ok else "BAD ", what)
    if not ok: bad.append(what)
clean = lambda s: "\n".join(l.rstrip() for l in s.strip().splitlines())
# 1. shown and shipped output equals a fresh run
fresh = {}
for f in ("label_by_list", "score_facts", "news_counts", "open_triples", "tables", "distant_test"):
    fresh[f] = subprocess.run([sys.executable, "-B", f + ".py"], cwd=code, capture_output=True, text=True, encoding="utf-8").stdout
    need(f"{f}.stdout.txt", clean(fresh[f]) == clean((code / f"{f}.stdout.txt").read_text(encoding="utf-8")))
for file, shown in re.findall(r'<Output file="(\S+)\.py output[^"]*">\{`(.*?)`\}</Output>', page, re.S):
    need(f"output of {file} on the page", clean(shown) in clean(fresh[file]))
# 2. main table, by relation, figure
import tables as T
raw = T.load(); tab = {n: [T.share(p, c) for p, c, *_ in v] for n, v in raw.items()}
two = lambda v: f"{v:.2f}".lstrip("0")
names = {"types only": "types only", "types, words between": T.FLOOR, "word patterns": "word patterns", "counting words": "words", "cue words": "cue words", "frozen encoder": "frozen, names hidden", "trained encoder": "fine-tuned"}
for n, f, lo, hi in re.findall(r"\{ name: '([^']+)', f1: ([\d.]+), lo: ([\d.]+), hi: ([\d.]+)", data):
    need(f"figure {n}", all(abs(float(a) - round(b, 2)) < 1e-9 for a, b in zip((f, lo, hi), T.f_range(tab[names[n]]))))
import worlds as W
for j, r in enumerate(W.RELATIONS):
    c = {n: (np.mean([(h * T.RIGHT)[:, j].sum() for h in hs]), np.mean([(h * ~T.RIGHT)[:, j].sum() for h in hs])) for n, hs in tab.items()}
    row = f"['{r}', '{T.RIGHT[:, j].sum()}', '{c[T.FLOOR][0]:.0f} + {c[T.FLOOR][1]:.0f}', '{c['cue words'][0]:.0f} + {c['cue words'][1]:.0f}', '{c['words'][0]:.0f} + {c['words'][1]:.0f}', '{c['fine-tuned'][0]:.1f} + {c['fine-tuned'][1]:.1f}']"
    need(row, row in page)
ft, fd, wo = tab["fine-tuned"], tab["fine-tuned, distant labels"], tab["words"]
d = T.difference(ft, wo); need("11.7 points, 5.6 to 18.4", [round(100 * x, 1) for x in d] == [11.7, 5.6, 18.4])
cu = tab["cue words"]; d = T.difference(ft, cu); need("cue words: 7.7 points, 0.0 to 16.1", [round(100 * x, 1) for x in d] == [7.7, 0.0, 16.1])
need("cue words run by run 9, 6, 8; macro .75", [round(100 * (T.pooled(h) - T.pooled(cu[0]))) for h in ft] == [9, 6, 8] and two(T.macro(cu[0])) == ".75")
d = T.difference(ft, tab["frozen, names hidden"]); need("trained minus frozen 10.8, 5.3 to 16.5", [round(100 * x, 1) for x in d] == [10.8, 5.3, 16.5]); print("trained minus frozen", [round(100 * x, 2) for x in d])
import hashlib; need("cue_words.py is the recorded file", hashlib.sha256((code / "cue_words.py").read_bytes()).hexdigest() == "257d53770903e06340be54e1817682ef414a4315e368cc56ac0431cdfb5c9f01")
look = np.array([bool(w["looks"]) for w in T.TEST]); no = ~T.RIGHT.any(1)
need("12.3 and 2.2 false on look-alikes and plain", [round(np.mean([h[m].sum() for h in ft]), 1) for m in (look & no, no & ~look)] == [12.3, 2.2])
need("precision .87 .65 .19", [round(.75 * (1 - q) / (.75 * (1 - q) + .1 * q), 2) for q in (.53, .8, .97)] == [.87, .65, .19])
need("runs 13, 10, 12", [round(100 * (T.pooled(h) - T.pooled(wo[0]))) for h in ft] == [13, 10, 12])
d = T.difference(fd, ft); need("8.0 points, 3.9 to 11.9", [round(100 * x, 1) for x in d] == [-8.0, -11.9, -3.9])
need("runs 7, 13, 4", [round(100 * (T.pooled(a) - np.mean([T.pooled(b) for b in ft]))) for a in fd] == [-7, -13, -4])
g = lambda hs, m: round(np.mean([T.pooled(h, m.astype(int)) for h in hs]), 2)
need("gap .85 .83 and .49 .30", (g(ft, T.GAP <= 4), g(ft, T.GAP >= 5), g(tab[T.FLOOR], T.GAP <= 4), g(tab[T.FLOOR], T.GAP >= 5)) == (.85, .83, .49, .30))
none = ~T.RIGHT.any(1); v = (round(np.mean([h[none].sum() for h in fd]), 1), round(np.mean([h[none].sum() for h in ft]), 1), int(none.sum())); need(f"false on 80 sentences {v}", v == (27.7, 14.5, 80))
need("test runs .85 .82 .84", [round(float(T.pooled(h)), 2) for h in ft] == [.85, .82, .84])
need("names shown .63", round(np.mean([T.pooled(h) for h in tab["frozen, names shown"]]), 2) == .63)
# 3. ten worlds
w = T.worlds(); f = {k: np.array([T.pooled(h) for h, _ in v]) for k, v in w.items()}
for s, label in (("1 in 20", "companions 1 in 20"), ("1 in 10", "companions 1 in 10"), ("1 in 4", "companions 1 in 4"), ("scattered", "scattered")):
    a, b = (100 * np.mean(f[s, arm, "right"] - f[s, arm, "distant"]) for arm in ("words", "frozen"))
    need(f"{label} {a:.1f} {b:.1f}", f"['{label}', '{a:.1f}', '{b:.1f}']" in page)
for rule, label in (("distant", "all"), ("best", "the best"), ("random", "one at random")):
    c = np.array([T.parts(h).sum(0) for h, _ in w["1 in 10", "frozen", rule]])
    row = f"['{label}', '{two((c[:, 0] / c[:, 1]).mean())}', '{two((c[:, 0] / c[:, 2]).mean())}', '{two(f['1 in 10', 'frozen', rule].mean())}']"
    need(row, row in page)
need("best beats all in 2 of 10", (f["1 in 10", "frozen", "best"] > f["1 in 10", "frozen", "distant"]).sum() == 2)
need("words .42 .57 .49", [two(f["1 in 10", "words", r].mean()) for r in ("best", "distant", "random")] == [".42", ".57", ".49"])
need("full weight does not beat all labels, either learner", all(f["1 in 10", a, "best full weight"].mean() < f["1 in 10", a, "distant"].mean() for a in ("words", "frozen")))
need("no shrinking in 4 of 10 worlds, both learners", all(((f["1 in 20", a, "right"] - f["1 in 20", a, "distant"]) <= (f["scattered", a, "right"] - f["scattered", a, "distant"])).sum() == 4 for a in ("words", "frozen")))
# 4. notes
from notes import load_notes
rows = [s for n in load_notes() if n["id"][0] == "N" for s in n["sentences"]]
key = lambda i, a, r, b: (i, tuple(a), r, tuple(b))
right = {key(i, *x) for i, s in enumerate(rows) for x in s["facts"]}
runs = [{key(*x) for x in r["facts"]["nothing put in"]} for r in json.loads((code / "answers/notes.json").read_text())["runs"]]
need("39 stated, 184/3 given, 106/3 right", (len(right), sum(map(len, runs)), sum(len(r & right) for r in runs)) == (39, 184, 106))
need("no false fact in the eleven two-name sentences", sum(len(s["spans"]) == 2 for s in rows) == 11 and not any(len(rows[x[0]]["spans"]) == 2 for r in runs for x in r - right))
need("5 of 208 with a third name", (sum(any(x in v["text"] for x in ("{P}", "{C}", "{L}")) for v in W.load_wordings() if v["part"] == "train"), sum(v["part"] == "train" for v in W.load_wordings())) == (5, 208))
pairs = [(i, a, b) for i, s in enumerate(rows) for a in s["spans"] for b in s["spans"] if a != b and (a[2], b[2]) in W.TYPE_PAIRS]
give = {("person", "city"): ["born_in", "lives_in"], ("company", "company"): ["acquired"], ("company", "city"): ["based_in"]}
naive = {key(i, a, r, b) for i, a, b in pairs for r in give.get((a[2], b[2]), [])}
need("types only on the notes .31", round(2 * len(naive & right) / (len(naive) + len(right)), 2) == .31)
false = [x for r in runs for x in r - right]; need("26 of 78 state the relation for another pair", (len(false), sum(any(y[0] == x[0] and y[2] == x[2] for y in right) for x in false)) == (78, 26))
said = {(x[0], x[1][:2], x[3][:2]) for x in right}; free = [(i, tuple(a), tuple(b)) for i, a, b in pairs if (i, tuple(a)[:2], tuple(b)[:2]) not in said]
need("2 and 59 pairs state nothing", (sum(len(rows[i]["spans"]) == 2 for i, *_ in free), sum(len(rows[i]["spans"]) > 2 for i, *_ in free)) == (2, 59))
word = lambda i, s: " ".join(rows[i]["words"][slice(*s[:2])]); three = [{(word(x[0], x[1]), x[2], word(x[0], x[3])) for x in r - right} for r in runs]
need("four named false facts, each in all runs", all(f in t for t in three for f in (("Kasimir Bloom", "lives_in", "Braga"), ("Alder Phones", "based_in", "Porto"), ("Lotte Bering", "lives_in", "Kiel"), ("Linnet Group", "acquired", "Gorse Steel"))))
# 5. practice, by brute force
F = lambda a, b, c: round(2 * a / (b + c), 2)
need("practice 3", (F(45, 50, 45), F(10, 50, 20), F(55, 100, 65)) == (.95, .29, .67))
def shares(rows): return (sum(l and not s for l, s in rows), sum(l for l, s in rows), sum(s and not l for l, s in rows), sum(s for l, s in rows))
need("practice 4", shares([(1, 1), (1, 0), (1, 0), (0, 1)]) == (2, 3, 1, 2) and shares([(1, 1), (1, 0), (1, 1), (0, 1), (0, 1)]) == (1, 3, 2, 4))
one, second, true = dict(X=(.55, .6, .2), Y=(.7, .3), Z=(.5, .45)), dict(X=(.75, .4, .1), Y=(.8, .25), Z=(.35, .3)), dict(X=0, Y=0)
best = lambda m, low=0: {k: v.index(max(v)) for k, v in m.items() if max(v) >= low}; wrong = lambda b: (sum(true.get(k) != i for k, i in b.items()), len(b))
need("practice 5", [wrong(best(one)), wrong(best(second)), wrong(best(one, .5)), wrong(best(second, .5))] == [(2, 3), (1, 3), (2, 3), (0, 2)])
need("practice 7", (round(850 / 1050, 2), round(2 * 850 / 2050, 2), round(850 / 1170, 2), round(850 / 930, 2)) == (.81, .83, .73, .91))
import score_facts as S
q, p2, e, d2, o = (0, 2, "company"), (3, 5, "company"), (6, 7, "city"), (8, 10, "person"), (11, 13, "person")
stated = [("d", q, "acquired", p2), ("d", p2, "based_in", e), ("d", d2, "works_for", q), ("d", o, "left", p2)]
said = [stated[0], stated[0], ("d", p2, "based_in", (6, 7, "company")), ("d", d2, "works_for", (0, 1, "company")), ("d", p2, "left", o)]
for strict, want in ((False, (2, 4, 4)), (True, (1, 4, 4))):
    a, b = {S.key(x, strict) for x in stated}, {S.key(x, strict) for x in said}
    need(f"practice 6 strict {strict}", (len(a & b), len(b), len(a)) == want)
for name in ("Dina Holt", "Fern Audio", "Skagen", "Dora Lind", "Quill Metals", "Vejle", "Reed Optics", "Plinth", "Rook Paint", "Tilburg", "Quarry", "Corvo"):
    need(f"practice name {name} only in practice", name not in page[:page.index('{"8. Practice"}')] and name not in data and not any(name in x.read_text(encoding="utf-8", errors="ignore") for x in code.glob("*.*") if x.is_file()))
print("\n", len(bad), "problems", bad)
