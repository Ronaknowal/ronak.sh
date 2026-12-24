"""Compare the page with the programs' output, the saved runs and the practice answers. Run from the repository root:
python -B docs/teaching/skill-conformance-review/syntactic-parsing-coreference-resolution/check_numbers.py"""
import json, math, pathlib, re, subprocess, sys
sys.dont_write_bytecode = True
here, code = pathlib.Path(__file__).resolve().parent, pathlib.Path("public/learn-code/syntactic-parsing").resolve()
page = pathlib.Path("src/learn/data/topics/syntactic-parsing.jsx").read_text(encoding="utf-8")
sys.path.insert(0, str(code))
bad = []
def need(what, ok):
    print("ok  " if ok else "BAD ", what)
    if not ok: bad.append(what)
# 1. shown output is a verbatim part of a fresh run
for file, shown in re.findall(r'<Output file="(\S+\.py) output[^"]*">\{`(.*?)`\}</Output>', page, re.S):
    out = subprocess.run([sys.executable, "-B", file], cwd=code, capture_output=True, text=True, encoding="utf-8").stdout
    need(f"output of {file}", "\n".join(l.rstrip() for l in shown.splitlines()) in "\n".join(l.rstrip() for l in out.splitlines()))
# 2. trained runs
runs = json.loads((here / "evidence/parser_results.json").read_text())
short = {"BiaffineParser": "graph", "TransitionParser": "transition"}
for r in runs:
    t, u = r["test"], r["unseen"]
    f = lambda v: "100" if v == 100 else str(v)
    row = f"['{short[r['parser']]}, {r['seed']}', '{f(t['uas'])}', '{t['attachment'][0]}/371', '{u['attachment'][0]}/400', '{t['crossing_sentences_right'][0]}/54', '{f(r['hand']['uas'])}']"
    need(row, row in page)
need("12 to 43 s", (min(r["seconds"] for r in runs), max(r["seconds"] for r in runs)) == (12, 43))
need("not a tree in 4 to 6", {r["hand"]["best_heads_not_a_tree"] for r in runs if "best_heads_not_a_tree" in r["hand"]} == {4, 6})
need("94% or more", min(min(r["test"]["uas"], r["unseen"]["uas"]) for r in runs) >= 94)
import sentences
data = sentences.make_data()
need("4,984 arrows, exactly 179 wrong in the first graph run, all at the last noun", sum(len(s["words"]) for s in data["test"]) == 4984 and runs[0]["parser"] == "BiaffineParser" and runs[0]["seed"] == 0 and runs[0]["test"]["wrong_arrows"] == 179 == 371 - runs[0]["test"]["attachment"][0])
need("371 of 600 and 400 of 400 have a with phrase", (sum(bool(s["case"]) for s in data["test"]), len(data["test"]), sum(bool(s["case"]) for s in data["unseen"]), len(data["unseen"])) == (371, 600, 400, 400))
co = json.loads((here / "evidence/coref_results.json").read_text())
pair, rank = [r for r in co if r["model"].startswith("pair")], [r for r in co if r["model"].startswith("ranking")]
need("pair counts", [r["test"]["later"][0] for r in pair] == [1358, 1358, 1355] and [r["test"]["first"][0] for r in pair] == [1087, 1086, 1087])
need("ranking counts", [r["test"]["later"][0] for r in rank] == [1371, 1370, 1368] and all(r["test"]["first"][0] == 1087 for r in rank))
need("some runs below the simple rule by hand", sum(sum(r["hand"][k][0] for k in r["hand"]) < 35 for r in pair + rank) >= 2)
need("company and Lena, all pair runs", all(["Lena", "She", "The company", "her"] in r["hand_entities"][7] for r in pair))
need("box and letter, all ranking runs", all(["a box", "The box", "the letter"] in r["hand_entities"][6] for r in rank))
sw = [r["swap"]["she_minus_he"] for r in rank]
p_same = 9 / 16 * 8 / 16 * 14 / 16 + 7 / 16 * 8 / 16 * 2 / 16
need("about 4 of 16 by chance", round(16 * p_same) == 4)
need("swap 9, 8, 14; 8 steady; 32 right", [sum(v > 0 for v in s.values()) for s in sw] == [9, 8, 14] and sum(len({s[j] > 0 for s in sw}) == 1 for j in sw[0]) == 8 and all(r["swap"]["right_links"] == 32 for r in rank))
# 3. practice answers
from arc_standard import teach
from trees import attachment_scores
from arc_standard import allowed, apply
def orders(heads):
    """Every legal order of actions that builds this tree."""
    found = []
    def go(stack, buffer, built, done):
        if not buffer and len(stack) == 1: found.append("".join(a[0] for a in done)); return
        for a in allowed(stack, buffer):
            s, b, h = stack[:], buffer[:], built[:]
            arc = apply(a, s, b, h)
            if not arc or heads[arc[1] - 1] == arc[0]: go(s, b, h, done + [a])
    go([0], list(range(1, len(heads) + 1)), [None] * len(heads), [])
    return found
need("task 3 has the oracle's order and two others", set(orders([3, 3, 4, 0, 6, 4, 4])) == {"SSSLLSLSSLRSRR", "SSSLLSSSLRLSRR", "SSSLLSSSLRSRLR"})
need("task 3", [a[0] for a in teach([3, 3, 4, 0, 6, 4, 4])[0]] == list("SSSLLSLSSLRSRR"))
from best_tree import NO, best_one_root_tree
T = [[NO, 1, 5, 3], [NO, NO, 3, 2], [NO, 8, NO, 9], [NO, 2, 10, NO]]
need("task 4", best_one_root_tree(T)[1:] == [2, 0, 2])
need("task 5", round(math.e / (1 + math.e), 2) == .73)
def share(v): z = sum(map(math.exp, v)); return [round(math.exp(x) / z, 2) for x in v]
need("task 7", share([0, 1.2, .3, -1])[:2] == [.17, .55] and share([0, -.5, -.2, -1.4])[0] == .37 and share([0, -.5, -.2, -1.4])[2] == .31)
need("task 8", [round(100 * x, 1) for x in (810 / 980, 810 / 1000, 1620 / 1980)] == [82.7, 81.0, 81.8])
# 4. practice material must not be in the programs
for w in ("heron", "Leeds", "tired baker", "oven"):
    hits = [f.name for f in code.glob("*.py") if w in f.read_text(encoding="utf-8")]
    need(f"'{w}' not in programs", not hits)
print("PROBLEMS", bad if bad else "none")
