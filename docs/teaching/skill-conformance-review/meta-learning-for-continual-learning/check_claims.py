"""python -B check_claims.py [text of the rendered page]   (from anywhere; writes nothing into the repository)

Recomputes every result of the lesson from the saved runs and compares it with the data file the page reads,
with the sentences of the page, with the lab and with the hand calculations. Bounds are checked unrounded.
The optional argument is the visible text of the built page (check_page.mjs writes it): then every number
with three decimals on the page must be one of the recomputed values.
"""
import glob, json, math, os, re, subprocess, sys
from fractions import Fraction as F
from math import comb, sqrt

sys.stdout.reconfigure(encoding="utf-8")
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../..")
CODE = os.path.join(ROOT, "public/learn-code/meta-continual"); RUNS = os.path.join(CODE, "runs")
bad = []


def check(ok, text):
    print(("ok   " if ok else "FAIL ") + text)
    if not ok: bad.append(text)


mean = lambda v: sum(v) / len(v)
T7 = 2.3646242510102993                                  # 97.5% point of t with 7 degrees of freedom
A = [json.load(open(p)) for p in sorted(glob.glob(os.path.join(RUNS, "a_final_*.json")))]
B = [json.load(open(p)) for p in sorted(glob.glob(os.path.join(RUNS, "b_final_*.json")))]
check(len(A) == 8 and len(B) == 8, "8 final worlds in part A and in part B")
a = lambda see, case, k: [mean(w[see][case][k]["seasons"]) for w in A]


def b(region, key, i=0):
    key = key if key in B[0][region] else key.replace("r15", "best")
    return [mean(w[region][key]["seasons"]) if "seasons" in w[region][key] and i == 0 else mean(w[region][key]["december, right after, change"][i]) for w in B]


def interval(x, y):
    d = [u - v for u, v in zip(x, y)]; m = mean(d); h = T7 * sqrt(sum((v - m) ** 2 for v in d) / 7 / 8); return m, m - h, m + h


# ---------------------------------------------------------------- the data file equals the runs
src = open(os.path.join(ROOT, "src/learn/data/meta-continual-results.js"), encoding="utf8").read()
data = {name: json.loads(text) for name, text in re.findall(r"export const (\w+) = (.*);\n", src)}
worst = 0
for case, sees in data["A"].items():
    for see, row in sees.items():
        for k, v in row.items(): worst = max(worst, max(abs(p - q) for p, q in zip(v, a(see, case, k))))
for key, row in data["B"].items():
    for region in ("home", "abroad"):
        for i in range(3):
            if row[region][i] is not None: worst = max(worst, max(abs(p - q) for p, q in zip(row[region][i], b(region, key, i))))
for key, row in data["REPLAY_R15"].items():
    for region, v in row.items(): worst = max(worst, max(abs(p - q) for p, q in zip(v, b(region, key + " r15"))))
check(worst < 1e-6, f"data file against the saved seasons: largest gap {worst:.1e}")

PAIRS = {"1": (a("oml", "equal", "steps"), a("pre", "equal", "steps")), "2": (a("pre", "equal", "unit_steps"), a("oml", "equal", "steps")),
         "3a": (a("pre", "unequal", "unit_steps_w"), a("pre", "unequal", "unit_steps")), "3b": (a("pre", "unequal", "unit_steps_w"), a("pre", "equal", "unit_steps_w")),
         "a1": (a("pre", "unequal", "unit_steps_w"), a("oml", "unequal", "steps")), "a2": (a("pre", "unequal", "unit_steps_w"), a("oml", "unequal", "steps_w")),
         "4": (a("oml", "equal", "averages"), a("oml", "equal", "steps")), "b equal": (a("oml", "equal", "spread"), a("pre", "equal", "spread")),
         "b two": (a("oml", "two", "spread"), a("pre", "two", "jar")), "d pre": (a("pre", "two", "two"), a("pre", "two", "averages")), "d raw": (a("raw", "two", "two"), a("raw", "two", "averages")),
         "two oml2": (a("pre", "two", "two"), a("oml", "two", "steps"))}
for r in ("home", "abroad"):
    PAIRS.update({f"c {r}": (b(r, "raw spread"), b(r, "even22 best")), f"5 {r}": (b(r, "even22 best"), b(r, "pre averages")), f"e {r}": (b(r, "even10 best"), b(r, "random10 best")),
                  f"6 {r}": (b(r, "pull best"), b(r, "single r15")), f"head {r}": (b(r, "head10 best"), b(r, "even10 best"))})
worst = 0
for key, (x, y) in PAIRS.items():
    m, lo, hi = interval(x, y); L = data["LINES"][key]
    worst = max(worst, abs(m - L["diff"]), abs(lo - L["lo"]), abs(hi - L["hi"])); assert L["wins"] == sum(u > v for u, v in zip(x, y)), key
check(worst < 1e-6, f"differences and intervals in the data file against a second calculation: largest gap {worst:.1e}")

# ---------------------------------------------------------------- what the sentences say about each line (unrounded)
SAYS = {"1": ("above", 0), "2": ("above", -.03), "3a": ("above", 0), "3b": ("above", -.03), "a1": ("above", 0), "a2": ("above", 0), "4": ("above", 0), "b equal": ("holds", 0), "b two": ("holds", 0),
        "d pre": ("above", 0), "d raw": ("above", 0), "two oml2": ("above", 0), "c abroad": ("above", 0), "c home": ("above", 0), "5 abroad": ("holds", 0), "5 home": ("below", 0), "e home": ("above", 0),
        "e abroad": ("above", 0), "6 home": ("holds", 0), "6 abroad": ("holds", 0), "head home": ("above", 0), "head abroad": ("holds", 0)}
for key, (word, need) in SAYS.items():
    m, lo, hi = interval(*PAIRS[key]); got = "above" if lo > need else "below" if hi < need else "holds"
    check(got == word, f"line {key:9s} difference {m:+.4f}, interval {lo:+.4f} to {hi:+.4f}: the page treats it as '{word} {need:g}'")
check(data["LINES"]["5 abroad"]["wins"] == 3, "replay ahead of the fixed averages abroad in 3 of 8 worlds")
m = lambda v: mean(v)
jsx = open(os.path.join(ROOT, "src/learn/data/topics/meta-continual.jsx"), encoding="utf8").read()

# section 5 and 6 sentences
stream = ["steps", "steps_w", "unit_steps", "unit_steps_w", "averages", "spread", "two", "jar"]
tops = [max(stream, key=lambda k: m(a(see, "equal", k))) for see in ("raw", "even", "none", "pre", "mean", "oml")]
check(tops.count("spread") == 5 and tops[4] == "averages", f"averages with spread best stream learner for five of six ways of seeing; plain averages on the network for averages ({tops})")
check(m(a("pre", "equal", "steps")) < m(a("raw", "equal", "steps")), "plain steps do not gain from the ordinary network")
check(m(a("pre", "equal", "averages")) - m(a("raw", "equal", "averages")) > .3 and 0 < m(a("pre", "equal", "spread")) - m(a("raw", "equal", "spread")) < .1, "averages gain a lot, averages with spread a little")
check(m(a("pre", "equal", "unit_steps")) >= m(a("oml", "equal", "steps")), "centred steps on the ordinary network at least as good as OML with plain steps")
check(m(a("oml", "unequal", "steps")) > m(a("pre", "unequal", "unit_steps")) and m(a("oml", "unequal", "steps_w")) > m(a("oml", "unequal", "steps")), "unequal: OML keeps more than the careless centred steps; weighted steps help OML")
check(A[0]["pre"]["equal"]["unit_steps"]["setting"][0] <= .001, "the best step size for the centred numbers was tiny")
check(A[0]["pre"]["two"]["spread"]["setting"][1] == .001, "two looks, ordinary network: the ridge lay at the low end of its list")
check(m(a("oml", "two", "steps")) > m(a("pre", "two", "averages")), "two looks: OML with plain steps beats one average on the ordinary network")
best_oml = max(m(a("oml", c, k)) for c in ("equal", "unequal", "two") for k in stream)
check(all(interval(a("oml", c, max(stream, key=lambda k: m(a("oml", c, k)))), a("pre", c, max(stream, key=lambda k: m(a("pre", c, k)))))[1] <= 0 for c in ("equal", "unequal", "two")),
      "in no case is the best learner on OML's network settled ahead of the best on the ordinary network (best picked on the finals, which favours OML)")
tune = json.load(open(os.path.join(RUNS, "a_tune_4190.json")))
tb = lambda see, k: max(v for _, v in tune[see]["unequal"][k])
check("reach 0.752 of the accuracy of training on everything together; with a spread table that is never updated 0.748; a replay method that keeps examples (iCaRL) 0.692; End-to-End, which keeps examples and trains the whole network in batches, 0.780" in jsx, "Hayes and Kanan's figures (their table 1) tied to their row")
check(f"{tb('omlu', 'steps'):.3f}" == "0.752" and f"{tb('oml', 'steps'):.3f}" == "0.750" and "0.752 against 0.750" in jsx, "OML trained on unequal seasons: 0.752 against 0.750 on the tuning world")
for case in ("equal", "two"):
    pick = {see: max(stream + ["replay"], key=lambda k: max(v for _, v in tune[see][case][k])) for see in ("oml", "pre")}
    check(pick == {"oml": "spread", "pre": "spread" if case == "equal" else "jar"}, f"best learners on the tuning world, {case}: {pick}")
tables = data["A_TABLES"]
check(tables["pre averages"][2] < 0, f"averages: change {tables['pre averages'][2]:+.3f} although nothing is forgotten")

# section 7 sentences
sets = lambda r, key: B[0][r][key]["setting"]
check(sets("home", "raw spread")[2] == 100 and sets("home", "pre spread")[2] == 100 and sets("abroad", "raw spread")[2] == 0 and sets("abroad", "pre spread")[2] == 0, "past spread table weighs 100 jars at home, nothing abroad")
check(sets("home", "even10 best")[0] == 40 and sets("abroad", "even10 best")[0] == 40 and sets("home", "even22 best")[0] == 40 and sets("abroad", "even22 best")[0] == 40, "replay rows 'best rounds' use 400 slopes")
check(sets("home", "pull best")[0] == 15 and sets("abroad", "pull best")[0] == 15, "pull row uses 150 slopes")
check(sets("abroad", "head10 best")[1] == 1 and json.load(open(os.path.join(CODE, "settings.json")))["b"]["home"]["all"] == .3, "ends of lists named in the note: last layer abroad (1), all at once at home (.3)")
bt = json.load(open(os.path.join(RUNS, "b_tune_4190_home.json")))["home"]
pull = [r[2] for r in bt["pull"] if r[:2] == [15, .01]][0]; single = [r[2] for r in bt["single"] if r[:2] == [15, .003]][0]
check(f"{pull:.3f}" == "0.732" and f"{single:.3f}" == "0.732" and "(0.732 and 0.732 at home)" in jsx, "tuning world: pull with step .01 and single steps with .003 both 0.732, in that sentence")
# replay's number of rounds: best at the end of its list (15, 40) everywhere, still rising there, and said so on the page
arms = [(r, k) for r in ("home", "abroad") for k in ("random10", "even10", "even22")] + [("abroad", "head10")]
check(all(sets(r, k + " best")[0] == 40 and sets(r, k + " r15")[0] == 15 for r, k in arms), "every whole-network replay arm (and the last layer abroad) chose 40 rounds, the larger of 15 and 40")
check(all(m(b(r, k + " r15")) < m(b(r, k + " best")) for r, k in arms), "and in the finals each scored higher with 40 rounds than with 15")
check(sets("home", "head10 best")[0] == 15, "replay on the last layer at home chose 15 rounds, so the note says 'on the whole network'")
note = "did best with the most rounds tried ({rounds('even22', 'abroad')}, that is {rounds('even22', 'abroad') * 10} slopes), at home and abroad, and was still rising there: with 22 jars abroad it went from {r15('even22', 'abroad')} with 15 rounds to {b('even22 best', 'abroad')} with {rounds('even22', 'abroad')}. Replay on the last layer did the same abroad. More rounds were not tried"
check(note in jsx and "Replay was still gaining from more passes over its memory" in jsx and "Replay did best with the most passes we tried and was still rising there." in jsx, "the end of replay's list of rounds is said in the section 7 note, section 7 and the answer")
bta = json.load(open(os.path.join(RUNS, "b_tune_4190_abroad.json")))["abroad"]["even22"]
up = [max(v[2] for v in bta if v[0] == n) for n in (15, 40)]
prov = open(os.path.join(CODE, "data-provenance.md"), encoding="utf8").read()
check([f"{v:.3f}" for v in up] == ["0.683", "0.781"] and "rose from .683 with 15 rounds to .781 with 40" in prov, f"tuning world, 22 jars abroad: {up[0]:.3f} with 15 rounds, {up[1]:.3f} with 40, as data-provenance.md says")
check(m(b("home", "pre averages")) > m(b("abroad", "pre averages")), "fixed averages fall abroad")
# lab against the table beside it: December, right after and change from the mean score tables
worst = 0
for r in ("home", "abroad"):
    for key, tab in data["TABLES"][r].items():
        n = len(tab); dec = mean(tab[-1]); after = mean([tab[i][i] for i in range(n)]); change = mean([tab[-1][i] - tab[i][i] for i in range(n - 1)])
        worst = max(worst, abs(dec - m(b(r, key))), abs(after - m(b(r, key, 1))), abs(change - m(b(r, key, 2))))
check(worst < 5e-4, f"lab (mean score tables) against the table of section 7: largest gap {worst:.1e}, less than half a unit of the third decimal")

# ---------------------------------------------------------------- by hand
out = subprocess.run([sys.executable, "-B", os.path.join(CODE, "by_hand.py")], capture_output=True, text=True, env={**os.environ, "OMP_NUM_THREADS": "1"}).stdout
saved = open(os.path.join(CODE, "by_hand.stdout.txt"), encoding="utf8").read()
tidy = lambda s: "\n".join(l.rstrip() for l in s.replace("\r", "").strip().split("\n"))
check(tidy(out) == tidy(saved), "by_hand.py prints its saved output")
for name in ("by_hand", "test_slopes"):
    text = tidy(open(os.path.join(CODE, name + ".stdout.txt"), encoding="utf8").read())
    check(text in tidy(jsx), f"{name}.stdout.txt stands on the page word for word")
dot = lambda u, v: sum(p * q for p, q in zip(u, v))
lime, acacia = (F(2), F(1)), (F(1), F(2)); w = (F(2, 5), F(1, 5)); e = dot(w, acacia) + 1
check(e == F(9, 5) and -F(1, 5) * e * 4 == F(-36, 25) and dot((F(1), F(-1)), lime) == 1 and dot((F(1), F(-1)), acacia) == -1, "section 1: error 1.8, move -1.44; the weights (1, -1) answer both jars")
w2 = tuple(p - F(1, 5) * e * q for p, q in zip(w, acacia)); check((dot(w2, lime) - 1) ** 2 / 2 == F(648, 625), "lime's loss 1.0368")
for r, row in ((F(1), ("4", "−0.44", "1.0368")), (F(2, 3), ("1.5", "0.04", "0.4608")), (F(1, 3), ("0", "1", "0")), (F(1, 6), ("−0.375", "1.24", "0.0288")), (F(0), ("−0.5", "1", "0"))):
    x = (F(3, 2) * r + F(1, 2), F(3, 2) * r - F(1, 2)); y = (x[1], x[0]); n = dot(x, x); w = tuple(p / n for p in x); eb = dot(w, y) + 1; w = tuple(p - eb * q / n for p, q in zip(w, y))
    got = tuple(f"{float(v):g}".replace("-", "−") for v in (dot(x, y), dot(w, x), (dot(w, x) - 1) ** 2 / 2)); check(got == row, f"dial r = {r}: overlap, answer, loss {got}")
# storage and practice
check(10 * 24 + 10 == 250 and 250 + 24 * 25 // 2 == 550 and 10 * 64 + 10 + 64 * 65 // 2 == 2730 and 50 * 25 == 1250 and 50 * 65 == 3250 and 2730 > 1250, "storage counts")
check(abs(comb(45, 10) / comb(50, 10) - .31) < .005 and abs(5 ** 10 / comb(50, 10) - .001) < .0005, "practice 4: 0.31 and 0.001")
check([f"{1 - .98 ** n:.3f}" for n in (5, 2, 8)] == ["0.096", "0.040", "0.149"], "practice 3: 0.096, 0.040, 0.149")
w = (F(1, 20), F(1, 10)); check(dot(w, (1, 2)) == F(1, 4) and dot(w, (3, 1)) + 1 == F(5, 4) and F(1, 4) - F(1, 20) * F(5, 4) * 5 == F(-1, 16) and F(1, 20) * F(5, 4) * 5 == F(5, 16) and dot((1, 2), (2, -1)) == 0, "practice 1: 0.25, error 1.25, moves by -0.3125 to -0.0625; (2, -1) has overlap 0")
P = [[.9], [.8, .9], [.6, .7, .9], [.5, .6, .8, .9]]; Q = [[.5], [.5, .5], [.5, .5, .5], [.6, .6, .5, .5]]
mk = lambda t: (mean(t[-1]), mean([t[i][i] for i in range(4)]), mean([t[-1][i] - t[i][i] for i in range(3)]))
check([round(v, 2) for v in mk(P)] == [.7, .9, -.27] and [round(v, 2) for v in mk(Q)] == [.55, .5, .07], "practice 2: P 0.7, 0.9, -0.27; Q 0.55, 0.5, +0.07")
ex = {"forgets": [[1], [.6, 1], [.4, .7, 1], [.3, .4, .6, 1]], "nothing": [[1], [1, 0], [1, 0, 0], [1, 0, 0, 0]], "late": [[.2], [.4, .2], [.6, .4, .2], [.7, .7, .7, .2]]}
check(abs(mk(ex["forgets"])[0] - .575) < 1e-9 and abs(mk(ex["late"])[0] - .575) < 1e-9 and round(mk(ex["forgets"])[2], 2) == -.57 and mk(ex["nothing"])[2] == 0 and abs(mk(ex["late"])[2] - .5) < 1e-9, "section 4: the three example tables")
# cost
log = {"first trials": 7.5, "check": .292, "tests": .027, "nets": 1.011 + 1.929, "tuning": 2.824 + .949 + .424, "finals": 1.634 + 2.046}
check(abs(sum(log.values()) - 18.64) < .005 and sum(log.values()) <= 19, f"processor minutes {sum(log.values()):.3f}: printed as 18.64, limit 19")

# ---------------------------------------------------------------- every three-decimal number of the rendered page
if len(sys.argv) > 1:
    page = open(sys.argv[1], encoding="utf8").read(); allowed = set()
    f3 = lambda v: f"{(0 if abs(v) < .0005 else v):.3f}".replace("-", "−")
    for case in data["A"]:
        for see in data["A"][case]:
            for k in data["A"][case][see]: allowed.add(f3(m(a(see, case, k))))
    for key in data["B"]:
        for r in ("home", "abroad"):
            for i in range(3):
                if data["B"][key][r][i] is not None: allowed.add(f3(abs(m(b(r, key, i)))))
    for key in PAIRS:
        for v in interval(*PAIRS[key]): allowed.add(f3(abs(v)))
    for v in tables.values(): allowed |= {f3(abs(x)) for x in v}
    for key, row in data["REPLAY_R15"].items(): allowed |= {f3(m(b(r, key + " r15"))) for r in row}
    for r in ("home", "abroad"):                           # the lab's readouts in its first state, and all its states
        for key, tab in data["TABLES"][r].items():
            for t in range(10): allowed |= {f3(mean(tab[t][:t + 1])), f3(tab[t][0])}
            allowed |= {f3(abs(v)) for v in (mean(tab[-1]), mean([tab[i][i] for i in range(10)]), mean([tab[-1][i] - tab[i][i] for i in range(9)]))}
    hand = {"0.575", "0.123", "0.174", "0.752", "0.748", "0.692", "0.780", "0.750", "0.732", "0.096", "0.040", "0.149", "0.375", "0.001", "1.037", "0.000", "0.510"}   # 0.510: the table cells "−0.5", "1", "0" printed side by side
    found = set(re.findall(r"(?<![\d.])[01]\.\d{3}(?!\d)", page)); extra = sorted(found - allowed - hand)
    check(not extra, f"{len(found)} different three-decimal numbers on the page, all recomputed or hand-checked {extra}")
print("\nALL CHECKS PASSED" if not bad else f"\n{len(bad)} FAILED")
sys.exit(1 if bad else 0)
