"""python -B check_claims.py [folder with page.txt and links.json] : labs against Python, printed numbers against results.json, sums by hand, saved outputs, words, leaks, links. Writes nothing."""
import io, json, os, re, subprocess, sys, contextlib
import numpy as np
sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "../../../..")); CODE = os.path.join(ROOT, "public/learn-code/automl-meta")
FOLDER = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else None
sys.path.insert(0, CODE); os.chdir(CODE)
from scipy.stats import rankdata
from worlds import SETTINGS, LIBRARY
from starts import M, PastTable, follow, portfolio
import practice_list
v = json.loads(subprocess.run(["node", os.path.join(HERE, "check_labs.mjs")], capture_output=True, check=True, text=True, encoding="utf8").stdout); page = v["data"]
R = json.load(open("results.json")); bad = []
def ok(name, fine):
    print(("ok   " if fine else "BAD  ") + name); fine or bad.append(name)

# 1. Lab models
def three(T): T = np.array(T, float); return {"mean": T.mean(0), "rank": rankdata(T, axis=1).mean(0), "regret": ((T - T.min(1, keepdims=True)) / np.ptp(T, 1)[:, None]).mean(0)}
small = [[4, 5, 1, 2], [10, 15, 14, 11], [38, 28, 48, 40]]; garden = [[10, 14, 12], [30, 22, 27], [8, 9, 16]]; four = [[8, 18, 17, 10], [30, 6, 13, 26], [22, 17, 23, 22], [7, 27, 7, 24]]
for key, T in (("small", small), ("withE", [r + [e] for r, e in zip(small, (60, 12, 45))]), ("garden", garden)):
    ok("averages " + key, all(np.allclose(v[key][k], w) for k, w in three(T).items()))
E = np.array(page["coverLab"]["errors"])
ok("lists of the lab", v["lists"]["lab"] == [int(j) for j, _ in practice_list.greedy_list(E.tolist(), 6)] and v["lists"]["four"] == [2, 1, 0] and v["lists"]["garden"] == [1, 0, 2] and v["lists"]["singles"] == E.mean(0).argsort(kind="stable")[:6].tolist())
low = lambda s: E[:, s].min(1).mean()
ok("lab text 20.5 and 21.8", f"{low(v['lists']['lab'][:2]):.1f} {low(v['lists']['singles'][:2]):.1f}" == "20.5 21.8" and low(v["lists"]["singles"][:5]) - low(v["lists"]["lab"][:5]) < .12)
ok("names", all(abs(np.log10(float(n.split()[1].strip(","))) - SETTINGS[j, 0]) < .02 and abs(np.log10(float(n.split()[3])) - SETTINGS[j, 1]) < .03 for j, n in enumerate(v["names"])))
z = {k: np.concatenate([np.load(os.path.join("tables", f))["cv"] for f in sorted(os.listdir("tables")) if f.startswith(k)]) for k in ("like", "wavy")}
f = {k: np.concatenate([np.load(os.path.join("tables", g))["fresh"] for g in sorted(os.listdir("tables")) if g.startswith(k)]) for k in ("like", "wavy")}
# Every Monday must use the list of its own section: the usual ones the logbook without the last fifth, the wavier ones the whole logbook, as printed in afterwards.stdout.txt.
printed = open("afterwards.stdout.txt").read(); listed = re.search(r"list from all 160: (.+)", printed)[1].split("; ")
number = lambda name: int(np.argmin(np.abs(SETTINGS - np.log10([float(x) for x in re.findall(r"[\d.e+-]+\d|\d", name.replace("gamma", ""))])).sum(1)))
section7 = [number(name) for name in listed]; ok("list of section 7 as printed", section7 == portfolio(z["like"], 8) and abs(SETTINGS[section7[2], 1] - .5) < .01)
logs = {"like": z["like"][np.arange(160) % 5 != 4], "wavy": z["like"]}; ok("lab: wavier Mondays use the list of section 7", all(s["orders"]["list"] == section7 for s in page["tryLab"][2:]))
for s, kind, i in zip(page["tryLab"], ("like", "like", "wavy", "wavy"), (4, 9, 0, 1)):
    log = logs[kind]
    ok("tries lab " + s["short"], s["orders"]["list"] == portfolio(log, 8) and s["orders"]["table"] == [int(j) for j in PastTable(log).order(z[kind][i], 8)] and np.allclose(s["cv"], z[kind][i], atol=6e-5) and np.allclose(np.array(s["fresh"]) / 100, f[kind][i], atol=6e-5)
       and all(abs((lambda o: s["fresh"][min(o, key=lambda j: (s["cv"][j], o.index(j)))])(s["orders"][w][:t]) - 100 * follow(s["orders"][w], z[kind][i], f[kind][i])[t - 1]) < .01 for w in s["orders"] for t in range(1, 9)))
ok("page data equals results.json", all(page[k] == R[k] or k in ("like", "wavy", "straight", "real") for k in R) and all(page[k][q] == R[k][q] for k in ("like", "wavy", "straight", "real") for q in R[k]))

# 2. Saved outputs of the quick programs
for name in ("hand_tables", "practice_list", "afterwards", "trial_runs"):
    now = subprocess.run([sys.executable, "-B", name + ".py"], capture_output=True, text=True, check=True).stdout
    ok("output of " + name, now.split() == open(name + ".stdout.txt").read().split())

# 3. Numbers written into sentences
src = open(os.path.join(ROOT, "src/learn/data/topics/automl-meta.jsx"), encoding="utf8").read(); plain = src.replace("−", "-")
def need(text): ok("on the page: " + text, text in plain)
def r2(x): return "%.2f" % x
D = {k: R[k]["differences"] for k in ("like", "wavy", "straight", "real")}; I = lambda k, n: "[%.2f, %.2f]" % tuple(D[k][n][1:])
a = D["like"]["best single minus library default at 1"]; need(f"by {-a[0]:.2f} points, with a 95% interval from {-a[2]:.2f} to {-a[1]:.2f}"); c = page["like"]["counts"]["best single minus library default at 1"]; need(f"better on {c[0]} datasets and worse on {c[1]}")
a = D["like"]["portfolio minus search from scratch at 16"]; need(f"{a[0]:.2f} [{a[1]:.2f}, {a[2]:.2f}]")
a = D["like"]["past table minus past average, smooth spread at 4"]; need(f"by {-a[0]:.2f} points [{-a[2]:.2f}, {-a[1]:.2f}]")
a = D["like"]["past table minus portfolio at 4"]; need(f"is {a[0]:.2f} in favour of the list, with an interval from {a[1]:.2f} to {a[2]:.2f}")
a = D["wavy"]["best single minus library default at 1"]; need(f"by {a[0]:.2f} points [{a[1]:.2f}, {a[2]:.2f}]")
a = D["wavy"]["portfolio minus random among the 12 best at 4"]; need(f"by {-a[0]:.1f} points [{-a[2]:.1f}, {-a[1]:.1f}]")
a = D["wavy"]["portfolio minus library, then random at 4"]; need(f"by {-a[0]:.1f} [{-a[2]:.1f}, {-a[1]:.1f}]")
a = D["wavy"]["portfolio minus search from scratch at 8"]; need(f"by {a[0]:.2f} points [{a[1]:.2f}, {a[2]:.2f}]")
a = D["wavy"]["past table minus portfolio at 4"]; need(f"{a[0]:.2f} [{a[1]:.2f}, {a[2]:.2f}] against the list")
a = D["wavy"]["past table minus past average, smooth spread at 4"]; need(f"{a[0]:.2f} [{a[1]:.2f}, {a[2]:.2f}] against its double")
a = D["wavy"]["past table minus portfolio at 8"]; need(f"by {-a[0]:.1f} [{-a[2]:.1f}, {-a[1]:.1f}]")
a = D["straight"]["best single minus library default at 1"]; need(f"by {-a[0]:.2f} points [{-a[2]:.2f}, {-a[1]:.2f}]")
a = D["real"]["portfolio minus random at 4"]; need(f"by {-a[0]:.2f} points [{-a[2]:.2f}, {-a[1]:.2f}], on {page['real']['counts']['portfolio minus random at 4'][0]} of 17 sources")
a = D["real"]["portfolio minus library, then random at 4"]; need(f"({a[0]:.2f} [{a[1]:.2f}, {a[2]:.2f}])")
a = D["real"]["portfolio minus search from scratch at 4"]; need(f"({a[0]:.2f} [{a[1]:.2f}, {a[2]:.2f}])")
a = D["real"]["portfolio minus random among the 12 best at 4"]; need(f"behind by {a[0]:.2f}, and the interval runs from {a[1]:.2f} to {a[2]:.2f}")
a = D["real"]["best single minus library default at 1"]; need(f"difference of {-a[0]:.2f} points looks impressive, but its interval runs from {-a[1]:.2f} better to {a[2]:.2f} worse")
L, H = R["real"]["leaky"], R["real"]["means"]; need(f"from {H['portfolio'][3]:.2f} to {L['portfolio'][1]:.2f} after four tries, and the winners of the nearest datasets from {H['nearest datasets'][3]:.2f} to {L['nearest datasets'][1]:.2f}")
w = R["wavy"]["means"]; need(f"falls from {w['past table'][0]:.1f} to {w['past table'][1]:.1f} with that single step, while the list is still at {w['portfolio'][1]:.1f}")
need(f"by {-D['like']['nearest datasets minus random past datasets at 1'][0]:.1f} points after one try"); need(f"come down to {R['straight']['means']['portfolio'][1]:.1f}")
x = R["warning"]; need(f"['like the past', '{x['wavy'][0]:.0%}', '{x['wavy'][2]:.0%}']"); need(f"'{x['wavy'][1]:.0%}', '{x['wavy'][3]:.0%}'"); need(f"'{x['straight'][1]:.0%}', '{x['straight'][3]:.0%}'")
need("took as long as %s tries" % open("cost.stdout.txt").read().split()[-1]); need("on 44 of the 50 datasets its second try has a gamma of 3")
def lab(k, way, t): s = page["tryLab"][k]; o = s["orders"][way][:t]; return f"{s['fresh'][min(o, key=lambda j: s['cv'][j])] - min(s['fresh']):.1f}"
ok("lab text, opening Monday", [lab(3, "list", 2), lab(3, "table", 2), lab(3, "table", 3), lab(3, "list", 3)] == ["17.9", "4.5", "0.0", "2.6"]); need("still 17.9 points above the best setting"); need("is at 4.5 after two tries"); need("The list is at 2.6 by then")
ok("lab text, other wavier Monday", [lab(2, "list", 3), lab(2, "list", 4), lab(2, "table", 4)] == ["0.0", "0.0", "3.7"]); need("still 3.7 points behind after four tries")
# late questions and trial runs, against the printed reports
got = re.search(r"after 3: past table minus covering list: (.+)", printed)[1]; need("(difference " + got + ")")
fifths = [tuple(map(float, m)) for m in re.findall(r"without fifth \d: covering list ([\d.]+), past table ([\d.]+)", printed)]; need(f"anywhere from {min(a for a, _ in fifths)} to {max(a for a, _ in fifths)}, the past table from {min(b for _, b in fifths)} to {max(b for _, b in fifths)}")
ok("past table and list, three tries", "3.29" in printed and "4.09" in printed); need("the list is at 3.3 and the past table at 4.1")
trial = open("trial_runs.stdout.txt").read(); values = [[float(x) for x in re.findall(r"-?\d+\.\d+", l.split(":")[1])] for l in trial.splitlines() if ": " in l]
need(f"by {-values[0][0]:.2f} points [{-values[0][2]:.2f}, {-values[0][1]:.2f}] and {-values[1][0]:.2f} [{-values[1][2]:.2f}, {-values[1][1]:.2f}]"); need(f"by {-values[2][0]:.2f} points [{-values[2][2]:.2f}, {-values[2][1]:.2f}]")
a = D["like"]["portfolio minus random among the 12 best at 4"]; need(f"Here it is {-a[0]:.2f} [{-a[2]:.2f}, {-a[1]:.2f}]"); need(f"{-a[0]:.1f} better [{-a[2]:.2f}, {-a[1]:.2f}] at home")
a = D["real"]["portfolio minus best single at 4"]; need(f"(difference {a[0]:.2f} [{a[1]:.2f}, {a[2]:.2f}])"); need("with %.2f. After four tries it stands at %.2f" % (H["best single"][0], H["portfolio"][3])); need("singles in order have %.2f" % H["best singles in order"][3])
a = R["real"]["billed"]["look, 4 from list of the ten nearest minus portfolio of 8"]; need(f"the difference is {a[0]:.2f} [{a[1]:.2f}, {a[2]:.2f}]")
one = re.search(r"any one source left away: from (-[\d.]+) to (-[\d.]+)", open("compare_starts.stdout.txt").read()); need(f"between {one[2][1:]} and {one[1][1:]}")
a = page["leave"]["2 wavier past table"]["after"][2]; need(f"{-a[0]:.1f} better after eight")

# 4. Practice sums
ok("practice 3", 34 + 8 / 16 * 6 == 37 and 35 - 12 / 16 * 6 == 30.5); ok("greedy sums", [np.array(four)[:, s].min(1).mean() for s in ([2, 0], [2, 1], [2, 3], [2, 1, 0])] == [12.5, 11.75, 13, 9.5])

# 5. Words, leaks and links
body = src[src.index("export default"):src.index('data-lesson-ending="practice"')]
ok("practice answers not in the body", not [t for t in ("nursery", "garden", "30.5", "13.33", "14.33", "18.3,") if t in body])
learner = src[src.index("export default"):] + open("README.md", encoding="utf8").read() + open("data-provenance.md", encoding="utf8").read()
ok("words", not re.findall(r"\b(recorded|retained|original|revised|new programs|supplied|fixture|witness|receipt|freeze|frozen|canonical|historical|next lesson|this module|cannot|planned)\b", re.sub(r"cannot (show|separate)", "", learner), re.I))
print("  found:", re.findall(r".{30}\b(?:recorded|retained|original|revised|supplied|canonical|historical|cannot|planned)\b.{20}", learner))
if FOLDER:
    text = open(os.path.join(FOLDER, "page.txt"), encoding="utf8").read(); links = json.load(open(os.path.join(FOLDER, "links.json")))
    nav = open(os.path.join(ROOT, "src/learn/data/generated/navigation.js"), encoding="utf8").read()
    for l in links: print("  ", l); l.startswith("/learn/topic/") and ok("target " + l, f'"{l.split("/")[-1]}"' in nav)
    ok("no raw markup in the text", not re.findall(r"[{}]|undefined|NaN|\\\\", re.sub(r"∪{j}", "", text[:text.find("Run it yourself")])))
    print("words on the page", len(text.split()))
print("BAD:", bad)
