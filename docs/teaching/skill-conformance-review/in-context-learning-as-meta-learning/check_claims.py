"""Recompute the numbers the page prints from the saved runs, and compare.

    python -B check_claims.py           seconds; NumPy and SciPy, and node for the lab's formulas
    python -B check_claims.py --slow    also runs the PyTorch programs again (about two minutes)
    python -B check_claims.py --break   proof that it can fail: the raw new-guest scores of the town of 4,096
                                        are raised by 0.02 in memory; the run must end with failures

Nothing is written into the repository: programs that write a file are run in a copy
inside the system's temporary folder. Runs on a plain Windows console.

How a claim is checked. Every printed number is formed again from the raw scores in
runs/*.json, rounded once (half up), set into the sentence or table row of the page, and
that exact text must stand in the page. Sentences with "at least", "no ... smaller than",
"more than", "to" as a range or "less than" are checked against the unrounded values.
"""
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
from decimal import ROUND_HALF_UP, Decimal
from math import log

import numpy as np
from scipy.stats import t as student

sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", "..", ".."))
CODE = os.path.join(ROOT, "public", "learn-code", "icl-meta")
SLOW = "--slow" in sys.argv
sys.path.insert(0, CODE)

page = open(os.path.join(ROOT, "src/learn/data/topics/icl-meta.jsx"), encoding="utf8").read()
figures = open(os.path.join(ROOT, "src/learn/components/lesson-labs/icl-meta-reading-flow/IclFigures.jsx"), encoding="utf8").read()
notes = open(os.path.join(CODE, "data-provenance.md"), encoding="utf8").read()
load = lambda name: json.load(open(os.path.join(CODE, "runs", name + ".json"), encoding="utf8"))
fails, checks = [], 0


def r(value, digits=2):
    """Round once, half up, from the shortest decimal that names the float."""
    return str(Decimal(repr(float(value))).quantize(Decimal(1).scaleb(-digits), rounding=ROUND_HALF_UP))


def stands(text, where=page, name="page"):
    global checks
    checks += 1
    if text not in where:
        fails.append(f"not in the {name}: {text}")


def holds(name, condition):
    global checks
    checks += 1
    if not condition:
        fails.append("does not hold unrounded: " + name)


def near(name, got, want, tol=1e-9):
    global checks
    checks += 1
    if abs(got - want) > tol:
        fails.append(f"{name}: {got} against {want}")


def interval(x):
    x = np.asarray(x, float)
    half = student.ppf(0.975, len(x) - 1) * x.std(ddof=1) / len(x) ** 0.5
    return x.mean(), x.mean() - half, x.mean() + half


# ------------------------------------------------------------------ the final runs, from the raw marks
READ = ("new", "usual", "returning", "empty", "tonight", "habit")
arm = {}
for run in ("final1", "final2"):
    d = load(run)
    steps = [h["step"] for h in d["hist"]]
    for k in dict.fromkeys(a["arm"] for a in d["arms"]):
        ix = [i for i, a in enumerate(d["arms"]) if a["arm"] == k]
        S = {q: np.array([[h["score"][q][i] for h in d["hist"]] for i in ix]) for q in READ}
        choose = np.array([[h["choose"]["new"][i] for h in d["hist"]] for i in ix])
        at = choose.argmax(1)                                   # best mark, chosen on other evenings than those scored
        best = S["new"][np.arange(len(ix)), at]
        arm[k] = dict(S=S, steps=steps, best=best, end={q: S[q][:, -1] for q in READ}, seeds=[d["arms"][i]["seed"] for i in ix],
                      lr={d["arms"][i]["lr"] for i in ix}, loss=np.mean([d["last300"][i] for i in ix]))
A, B, C, D, E, F, G, H = (arm[k] for k in "ABCDEFGH")
if "--break" in sys.argv:
    B["end"]["new"] = B["end"]["new"] + 0.02
mean = lambda a, q: a["end"][q].mean()
holds("ten networks for the pair, five for the others", [len(arm[k]["seeds"]) for k in "ABCDEFGH"] == [5, 10, 5, 5, 5, 10, 5, 5])
holds("towns 31 to 40 and 31 to 35", B["seeds"] == list(range(31, 41)) == F["seeds"] and A["seeds"] == list(range(31, 36)))
holds("3,000 steps, 34 marks", B["steps"][-1] == 3000 and len(B["steps"]) == 34)

# section 3: the table of eight towns
for label, a in (("'1,024 regulars'", A), ("4,096 regulars</strong>", B), ("'16,384 regulars'", C), ("'4,096, but few come often'", H), ("'4,096, no second rounds (p = 0)'", D),
                 ("'4,096, few second rounds (p = 0.2)'", E), ("4,096, one in five changes (c = 0.2)</strong>", F), ("'4,096, drinks drawn afresh each night'", G)):
    stands(f"{label}, '{r(mean(a, 'new'))}', '{r(a['best'].mean())}', '{r(mean(a, 'empty'))}', '{r((a['end']['returning'] - a['end']['empty']).mean())}']")
near("any drink from the list, with strangers", 1 / 8 + 7 / 8 / 8, 0.234, 0.001)
stands("about 0.23 of the time")
holds("p = 0.2: no network past the any-drink stage (best below 0.30)", E["best"].max() < 0.30)
holds("no second rounds: no network uses the list (best below 0.30)", D["best"].max() < 0.30)
holds("1,024: none of five looks up", (A["best"] > 0.5).sum() == 0)
holds("16,384: all five look up", (C["best"] > 0.5).sum() == 5)
holds("1,024: training cost close to zero", A["loss"] < 0.05)
stands(f"bring the list back to {r(mean(F, 'new'))} in the town of 4,096")
stands(f"There strangers reach only {r(mean(H, 'new'))}.")
holds("no town's network has 0.99 with strangers and with an empty list at once", all(min(mean(a, "new"), mean(a, "empty")) < 0.9 for a in arm.values()))

# section 6: what fades
fall = B["best"] - B["end"]["new"]
stands(f"rises to {r(B['best'].mean())}. Then it falls, in ten networks out of ten, and ends at {r(mean(B, 'new'))}.")
holds("B fades in ten of ten (at least 0.10 below the best mark)", (fall >= 0.10).sum() == 10)
stands("(Ten of ten still leaves room for a share as low as about 0.7 among all networks trained this way.)")
near("lower end of the exact 95% interval for ten of ten", 0.025 ** 0.1, 0.7, 0.01)
holds("F fades in none", ((F["best"] - F["end"]["new"]) >= 0.10).sum() == 0)
stands(f"right to the end: {r(mean(B, 'returning'))}, in every single network at least 0.95.")
holds("returning regular at least 0.95 in every network of B", B["end"]["returning"].min() >= 0.95)
stands(f"With an empty list the same regulars get {r(mean(B, 'empty'))}.")
stands(f"gets it again in {r(mean(B, 'tonight'))} of the cases at the end, and the usual in {r(mean(B, 'habit'))}.")
stands(f"There the ten networks end at {r(mean(F, 'new'))} with strangers.")
lead = F["end"]["new"] - B["end"]["new"]
m, lo, hi = interval(lead)
stands(f"<strong>{r(m)}</strong> on average, with a 95% interval of {r(lo)} to {r(hi)}.")
holds("main success line: the interval of F - B lies above 0", lo > 0)
stands("In no pair is the lead smaller than 0.29.")
holds("no pair below 0.29", lead.min() >= 0.29)
rows = []
for i in range(10):
    row = []
    for a in (B, F):
        ok = np.where((a["S"]["usual"][i] >= 0.5) & (a["S"]["empty"][i] >= 0.5))[0]
        row += [a["steps"][ok[0]], a["S"]["new"][i][ok[0]]] if len(ok) else [None, None]
    rows.append(row)
holds("equal memory reached in all ten pairs", all(None not in row for row in rows))
rows = np.array(rows, float)
stands(f"gets there after {int(rows[:, 0].min())} to {int(rows[:, 0].max())} steps, the other after {int(rows[:, 2].min()):,} to {int(rows[:, 2].max()):,}.")
m, lo, hi = interval(rows[:, 3] - rows[:, 1])
stands(f"strangers get {r(rows[:, 1].mean())} in the first and {r(rows[:, 3].mean())} in the second. The lead is still {r(m)} ({r(lo)} to {r(hi)}).")
common = []                                                     # the plan's other reading: one mark per pair at which all four readings reach 0.5
for i in range(10):
    ok = np.where((B["S"]["usual"][i] >= 0.5) & (B["S"]["empty"][i] >= 0.5) & (F["S"]["usual"][i] >= 0.5) & (F["S"]["empty"][i] >= 0.5))[0][0]
    common.append(F["S"]["new"][i][ok] - B["S"]["new"][i][ok])
holds("the common mark is the changing town's own first mark in every pair", all(int(F["steps"][np.where((F["S"]["usual"][i] >= 0.5) & (F["S"]["empty"][i] >= 0.5))[0][0]]) == F["steps"][np.where((B["S"]["usual"][i] >= 0.5) & (B["S"]["empty"][i] >= 0.5) & (F["S"]["usual"][i] >= 0.5) & (F["S"]["empty"][i] >= 0.5))[0][0]] for i in range(10)))
m2_, lo2, hi2 = interval(common)
holds("both readings of equal memory exclude 0", lo > 0 and lo2 > 0)
stands(f"Each network is compared at its own first such mark (fixed usuals at steps {int(rows[:, 0].min())} to {int(rows[:, 0].max())}, changing orders at {int(rows[:, 2].min()):,} to {int(rows[:, 2].max()):,}), so that both have the same memory; this gives the smaller lead, {r(m, 3)} ({r(lo, 3)} to {r(hi, 3)}).", notes, "provenance note")
stands(f"(in practice the mark of the changing town): there the lead is {r(m2_, 3)} ({r(lo2, 3)} to {r(hi2, 3)}). Both intervals lie above 0.", notes, "provenance note")
holds("the own-mark reading is the smaller lead", m < m2_)
stands("The readings “returning regular” and “empty list” were also added after those trials, on the suggestion of a reader of our plan who saw that the first networks still used the list for regulars; the final towns and networks were trained after that.")
holds("no process word on the page (film reviews are content)", not re.search(r"\breviewers?\b|\breview\b|coordinator|first author|second author", page, re.I))
stands("and the rule beats every network here on every one of our questions that has a right answer.")
stands("'random labels; 12 models, up to 26 data sets, 16 examples'")
at500 = B["steps"].index(500)
stands("Around step 500 memory is right for less than a third of the regulars")
holds("memory below a third at step 500, both readings", max(B["S"]["usual"][:, at500].mean(), B["S"]["empty"][:, at500].mean()) < 1 / 3)
stands(f"the difference, {r(mean(B, 'returning') - mean(B, 'empty'))}, comes from the list")
stands(f"The {r(mean(B, 'returning'))} says nothing about their {r(mean(B, 'new'))}.")
holds("step sizes of the pair: 0.01 and 0.003", B["lr"] == {0.01} and F["lr"] == {0.003})

# the search, and the pair at a common step size
search = {}
for name in ("search", "search03"):
    s = load(name)
    for i, a in enumerate(s["arms"]):
        search[a["arm"], a["lr"]] = (s["last300"][i], s["hist"][-1]["score"]["new"][i])
for lr in (0.003, 0.01):
    stands(f"at {r(search['B', lr][1])} against {r(search['F', lr][1])} when both use {lr}")
s = load("search")
slow = {}
for i, a in enumerate(s["arms"]):
    if a["arm"] in "BF" and a["lr"] in (0.0003, 0.001):
        b_ = max(s["hist"], key=lambda q: q["choose"]["new"][i])                # best mark, chosen on other evenings
        slow[a["arm"], a["lr"]] = (b_["score"]["new"][i], s["hist"][-1]["score"]["new"][i])
stands(f"at 0.0003 it had not fallen within 3,000 steps ({r(slow['B', 0.0003][0])} at its best mark, {r(slow['B', 0.0003][1])} at the end), at 0.001 it fell from {r(slow['B', 0.001][0])} to {r(slow['B', 0.001][1])}. "
       f"The town with changing orders ended at {r(slow['F', 0.0003][1])} and {r(slow['F', 0.001][1])} there.")
holds("search, B at 0.0003: not fallen (end not 0.10 below the best mark)", slow["B", 0.0003][0] - slow["B", 0.0003][1] < 0.10)
holds("search, B at 0.001: fallen (end at least 0.10 below the best mark)", slow["B", 0.001][0] - slow["B", 0.001][1] >= 0.10)
for k in "ABCDEFGH":
    chosen = min((0.0003, 0.001, 0.003, 0.01, 0.03), key=lambda lr: search[k, lr][0])
    holds(f"{k}: the final step size is the one with the lowest cost in the search, and not at an edge", {chosen} == arm[k]["lr"] and chosen not in (0.0003, 0.03))
    line = " | ".join(("**%s (%s)**" if lr == chosen else "%s (%s)") % (r(search[k, lr][0], 3), r(search[k, lr][1])) for lr in (0.0003, 0.001, 0.003, 0.01, 0.03))
    stands(line, notes, "provenance note")

# section 9: closing table, and the answer
for label, a in (("'network, 1,024 regulars'", A), ("'network, 4,096, fixed usuals'", B), ("'network, 4,096, one in five changes'", F), ("'network, 16,384 regulars'", C)):
    stands(f"[{label}, '{r(mean(a, 'new'))}', '{r(mean(a, 'empty'))}', '{r(mean(a, 'tonight'))}',")
stands(f"(0.96), while the use for strangers fell from {r(B['best'].mean())} to {r(mean(B, 'new'))}")
stands(f"strangers still got {r(mean(F, 'new'))}.")

# ------------------------------------------------------------------ rules nobody trained
rv = load("rivals")
holds("ten towns, limit 0.55", list(rv["towns"]) == [str(s) for s in range(31, 41)] and rv["limit"] == 0.55)
rule = {n: {q: np.array([t[n][q] for t in rv["towns"].values()]) for q in READ} for n in ("copy", "book", "both")}
order = ("new", "usual", "empty", "returning", "tonight", "habit")
stands("['copy the most similar face', " + ", ".join(f"'{r(rule['copy'][q].mean(), 3)}{' (a guess)' if q == 'empty' else ''}'" for q in order) + "]")
stands("['ask the book', " + ", ".join(f"'{r(rule['book'][q].mean(), 3)}'" for q in order) + "]")
stands("list if similar enough, else book</strong>, " + ", ".join(f"'{r(rule['both'][q].mean(), 3)}'" for q in order) + "]")
own = load("rivals-on-towns")["right"]["both"]
stands("As a check made after the final runs, with nothing tuned on it, we also scored the rules on the networks’ own ten towns: there the last row reads " + ", ".join(r(np.mean(own[q]), 3) for q in order[:-1]) + f" and {r(np.mean(own['habit']), 3)}.")
b = rule["both"]
holds("opening: the rule leads every network on every reading with a right answer; on the habit (no right answer) a network is ahead", all(b[q].mean() > mean(a, q) for a in arm.values() for q in ("new", "usual", "empty", "returning", "tonight")) and max(mean(a, "habit") for a in arm.values()) > b["habit"].mean())
stands(f"gets {r(b['new'].mean(), 3)} with strangers and {r(b['empty'].mean(), 3)} with an empty list at once")
stands(f"{r(b['new'].mean(), 3)} with strangers, {r(b['returning'].mean(), 3)} with returning regulars and with an empty list, {r(b['tonight'].mean(), 3)} for tonight’s changed drink")
holds("the network of the middling town is behind the rule on all four", all(mean(B, q) < b[q].mean() for q in ("new", "returning", "empty", "tonight")))
stands("was right more than 0.99 of the time with strangers, with regulars, and with tonight’s changed orders, and, in the check made after the final runs, in every one of the networks’ ten towns too")
holds("rule above 0.99 in every town, both sets of towns", min(min(min(own[q]), b[q].min()) for q in ("new", "usual", "empty", "returning", "tonight")) > 0.99)
holds("no network comes near on all three", all(min(mean(a, "new"), mean(a, "empty"), mean(a, "tonight")) < 0.9 for a in arm.values()))
stands("[<strong>copy, else the book</strong>, '%s', '%s', '%s'," % (r(b["new"].mean()), r(b["empty"].mean()), r(b["tonight"].mean())))
stands("would be a flat line at 1.00 for both readings", figures, "figures")
holds("the rule rounds to 1.00 on the readings of the figures", all(r(b[q].mean()) == "1.00" for q in ("new", "usual", "returning", "empty")))

# ------------------------------------------------------------------ heads of our own networks
h = load("heads")
for when, cells in (("best", ("new", "returning")), ("end", ("new", "returning", "empty"))):
    ix = [i for i, n in enumerate(h["nets"]) if (n["arm"], n["when"]) == ("B", when)]
    holds(f"B {when}: ten networks", len(ix) == 10)
    if when == "best":
        holds("the early mark is step 500 for all", {h["nets"][i]["step"] for i in ix} == {500})
        early = {o: [r(np.mean([v[q][i] for i in ix])) for q in cells] for o, v in h["score"].items()}
    else:
        late = {o: [r(np.mean([v[q][i] for i in ix])) for q in cells] for o, v in h["score"].items()}
    count = [sum(h["one"][i]) for i in ix]
    holds(f"B {when}: one to four first-layer heads look back", min(count) >= 1 and max(count) <= 4)
for label, o in (("['nothing'", "nothing"), ("(one to four of them)'", "first layer, looks one step back"), ("['the other first-layer heads'", "first layer, the others"), ("['all four second-layer heads'", "second layer, all four")):
    stands(label + ", " + ", ".join(f"'{v}'" for v in early[o] + late[o]) + "]")
stands(f"Without the list they fall from {late['nothing'][1]} to {late['second layer, all four'][1]}")
att = load("attention")
stands(f"(weight {r(att['first'][4])})")
stands(f"{r(att['second'][5])} of its look goes to the right drink. (It also puts {r(att['second'][0])} on the very first face")

# ------------------------------------------------------------------ GPT-2 small
g = load("gpt2")
row = {x["name"]: x for x in g["rows"]}
cells = lambda x: [x["prompts"][q] for q in ("new", "usual", "tonight", "habit")]
none, off, large = row["nothing off"], row["4 matching heads off"], row["4 large others off"]
others = [x for n, x in row.items() if n.startswith("4 others off")]
holds("ten draws of four others", len(others) == 10)
holds("no head twice in a draw, none of the matching ones", all(len({tuple(q) for q in x["heads"]}) == 4 for x in others) if "heads" in others[0] else True)
stands(f"correctly {r(none['repeat']['right'], 3)} of the time")
stands(f"switched them off: {r(off['repeat']['right'], 3)}.")
stands("all stayed at 0.985 or above")
holds("others and large others at 0.985 or above", min([x["repeat"]["right"] for x in others] + [large["repeat"]["right"]]) >= 0.985)
stands("['GPT-2', " + ", ".join(f"'{r(v)}'" for v in cells(none)) + "]")
stands("['four matching heads off', " + ", ".join(f"'{r(v)}'" for v in cells(off)) + "]")
span = np.array([cells(x) for x in others])
stands("['four others off, ten draws', " + ", ".join(f"'{r(a)} to {r(b_)}'" for a, b_ in zip(span.min(0), span.max(0))) + "]")
stands("['four others with the largest output off', " + ", ".join(f"'{r(v)}'" for v in cells(large)) + "]")
stands(f"fall from {r(none['prompts']['new'])} to {r(off['prompts']['new'])}. But draws of four other heads range from {r(span[:, 0].min())} to {r(span[:, 0].max())}, and the four large others give {r(large['prompts']['new'])}")
holds("copying rule on the prompts", g["copy"] == {"new": 1.0, "usual": 0.0, "changed": 1.0})
holds("400 prompts for each reading", all(abs(v * 400 - round(v * 400)) < 1e-9 for x in g["rows"] for v in cells(x)))
holds("31 capitals", g["countries"] == 31)
stands(f"With eight heads off: repeating {r(row['8 matching heads off']['repeat']['right'], 3)}, invented countries {r(row['8 matching heads off']['prompts']['new'], 3)}.", notes, "provenance note")

# ------------------------------------------------------------------ formulas: costs, kinds, practice
from costs import costs, usual_cost  # noqa: E402
from kinds import belief, forecast   # noqa: E402

k0, k2 = costs(0.5, 0), costs(0.5, 0.2)
for text in (f"8 · 0.5 / 9 = {r(k0['again'], 3)}", f"Cost ln 8 = {r(log(8), 3)}.", f"0.556 · 2.079 = {r(k0['list'], 3)}", f"= {r(usual_cost(0.2), 3)}\"}}</Equation>", f"0.556 · 0.890 = {r(k2['both'], 3)}",
             f"saves {r(k2['book'] - k2['both'], 3)} per order", f"= 0.35 that is {r(k0['again'] * 0.65 * log(8), 3)}, for 0.8 it is {r(k0['again'] * 0.2 * log(8), 3)}, for 1 it is 0."):
    stands(text)
stands(f"0.75 · 0.75 + 0.25 · 0.25 = <strong>{r(forecast('b'), 3)}</strong>")
near("belief after one beer", belief("b"), 0.75)
stands(f"the forecast is {r(forecast('bb'))}. If a tea follows, it is back at {r(forecast('bbt'), 3)}.")
near("average of the next forecasts", forecast("b") * forecast("bb") + (1 - forecast("b")) * forecast("bt"), forecast("b"))
stands(f"0.625 · 0.70 + 0.375 · 0.50 = {r(forecast('b'), 3)}")
near("ceiling of the forecast", forecast("b" * 40), 0.75, 1e-9)
stands("The list is ahead by a factor of")
holds("512 times", 0.5 * 1024 == 512)

# the data file of the page against the raw marks
js = json.loads(open(os.path.join(ROOT, "src/learn/data/icl-meta-results.js"), encoding="utf8").read().split("export default ", 1)[1].rstrip().rstrip(";"))
for k, a in arm.items():
    holds(f"data file, steps of {k}", js["arms"][k]["steps"] == a["steps"])
    for q in READ:
        holds(f"data file, {k} {q}", np.array_equal(np.array(js["arms"][k][q]), np.round(a["S"][q] * 100).astype(int)))
near("data file, look of the first layer", js["attention"]["first"][4], att["first"][4], 6e-4)
near("data file, look of the second layer", js["attention"]["second"][5], att["second"][5], 6e-4)
res = json.load(open(os.path.join(CODE, "results.json"), encoding="utf8"))
near("results.json, main difference", res["main"]["end"][0], lead.mean())
near("results.json, B best", res["arms"]["B"]["best_mean"][0], B["best"].mean())

if "--break" in sys.argv:
    print(f"deliberately broken input: {len(fails)} of {checks} checks failed, as they must" if fails else "BROKEN INPUT WAS NOT NOTICED")
    for f in fails:
        print("  FAIL", f)
    sys.exit(0 if fails else 1)

# ------------------------------------------------------------------ printed outputs are what the programs print
def run(file, cwd=CODE):
    env = dict(os.environ, OMP_NUM_THREADS="1", PYTHONIOENCODING="utf-8")
    return subprocess.run([sys.executable, "-B", file], cwd=cwd, env=env, capture_output=True, text=True, encoding="utf-8").stdout.replace("\r\n", "\n").strip()


saved = lambda file: open(os.path.join(CODE, file.replace(".py", ".stdout.txt")), encoding="utf8").read().replace("\r\n", "\n").strip()
for file in ("costs.py", "kinds.py", "race.py", "practice.py"):          # these write nothing
    holds(file + " prints its saved output", run(file) == saved(file))
block = page.split('<Output file="small_barman.py">{`', 1)[1].split("`}</Output>", 1)[0].replace("\r\n", "\n").strip()
holds("the output shown under small_barman.py is the saved one", block == saved("small_barman.py"))
if SLOW:
    with tempfile.TemporaryDirectory() as tmp:
        copy = os.path.join(tmp, "icl-meta")
        shutil.copytree(CODE, copy, ignore=shutil.ignore_patterns("final*.json", "search*.json", "pilot*.json", "*.pt"))
        for file in ("rivals.py", "rivals_on_towns.py", "test_barman.py", "small_barman.py"):
            holds(file + " prints its saved output", run(file, copy) == saved(file))

# the practice: numbers of the solutions, and no answer earlier on the page
body, practice = page.split('data-lesson-ending="practice"', 1)
out = saved("practice.py")
for number in ("1.386", "1.109", "0.435", "0.348", "0.087", "0.694"):
    holds(f"practice number {number} is printed by practice.py and stands in a solution", number in out and number in practice)
    holds(f"practice number {number} does not stand in the body", number not in body and number not in figures)
holds("task 3: 10 times, then 20", "10 times faster" in practice and "20 times" in practice and "10 times" not in body)

# ------------------------------------------------------------------ the lab's formulas against the Python ones
script = ("import { race, evening } from %s; const out = {};"
          "for (const sharp of [20, -6]) for (const C of [64, 256, 1024, 4096, 16384]) { const rows = race(0.5, C, sharp); out[sharp + ' ' + C] = Math.max(0, ...rows.map(q => q.use - q.memory)); }"
          "out.b = evening([1]).beer; out.bb = evening([1, 1]).beer; out.bbt = evening([1, 1, 0]).beer; out.top = evening(Array(10).fill(1)).beer; console.log(JSON.stringify(out));"
          % json.dumps("file:///" + os.path.join(ROOT, "src/learn/data/icl-meta-model.js").replace("\\", "/")))
try:
    lab = json.loads(subprocess.run(["node", "--input-type=module", "-e", script], capture_output=True, text=True).stdout)
    table = [float(x.split()[-1]) for x in saved("race.py").splitlines() if "regulars" in x]
    for (key, got), want in zip(((f"{s} {c}", lab[f"{s} {c}"]) for s in (20, -6) for c in (64, 256, 1024, 4096, 16384)), table):
        near("race lab against race.py, " + key, got, want, 0.03)
    near("kind lab, one beer", lab["b"], forecast("b")); near("kind lab, two", lab["bb"], forecast("bb")); near("kind lab, beer beer tea", lab["bbt"], forecast("bbt"))
    holds("kind lab: ten beers stay below 0.75", lab["top"] < 0.75)
except Exception as error:                                   # node missing: say so, do not pass silently
    fails.append(f"lab formulas not checked: {error}")

print(f"{checks} checks, {len(fails)} failed" + (" (with the slow programs)" if SLOW else " (run with --slow for the PyTorch programs)"))
for f in fails:
    print("  FAIL", f)
sys.exit(1 if fails else 0)
