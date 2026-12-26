"""python -B check_claims.py : compares the page with the saved runs, the lab model with the programs, and the printed outputs with new ones.
Writes only to a temporary folder. Needs node for the lab model. Trains one final world again (a few seconds)."""
import json, os, re, subprocess, sys, tempfile
os.environ["OMP_NUM_THREADS"] = "1"; sys.dont_write_bytecode = True; sys.stdout.reconfigure(encoding="utf-8")
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "../../../.."))
CODE = os.path.join(ROOT, "public/learn-code/meta-overfit"); sys.path.insert(0, CODE); os.chdir(CODE)
import scales as K, rules as E1, finals as FI, form as FO, judge as JU, advice as AD, report as RE
from tune import CELLS, name
read = lambda p: open(p, encoding="utf-8").read()
bad = []
def ok(text, truth): print("ok " if truth else "BAD", text); bad.append(text) if not truth else None
env = {**os.environ, "PYTHONIOENCODING": "utf-8", "PYTHONDONTWRITEBYTECODE": "1"}
run = lambda *a: subprocess.run([sys.executable, "-B", *a], cwd=CODE, env=env, capture_output=True, text=True, encoding="utf-8", check=True).stdout
page = read(os.path.join(ROOT, "src/learn/data/topics/meta-overfit.jsx"))
same = lambda a, b: a.split() == b.split()

# 1. results file, printed outputs, tests
with tempfile.TemporaryDirectory() as t:
    subprocess.run([sys.executable, "-B", os.path.join(HERE, "make_results.py"), t], check=True, capture_output=True, env=env)
    ok("results file is what the saved runs give", read(os.path.join(t, "meta-overfit-results.js")) == read(os.path.join(ROOT, "src/learn/data/meta-overfit-results.js")))
ok("report.py prints runs/report.txt", same(run("report.py"), read("runs/report.txt")))
for program, saved in (("exact.py", "exact.stdout.txt"), ("advice.py", "advice.stdout.txt")):
    ok(f"{program} prints its saved output", same(run(program), read(saved)))
blocks = re.findall(r'<Output file="([^"]+)">\{`(.*?)`\}</Output>', page, re.S)
ok(f"the {len(blocks)} outputs on the page are whole parts of the saved outputs", len(blocks) == 6 and all(b.strip() in read(f).replace("\r\n", "\n") for f, b in blocks))
ok("tests of the formulas and slopes", "all checks passed" in run("test_scales.py"))

# 2. the raw runs come out the same
frozen = json.loads(read("runs/settings.json"))
ok("settings.json is what the tuning scores give", json.loads(json.dumps(FI.choose_settings())) == frozen)
saved = json.loads(read("runs/final-0.json"))
again = json.loads(json.dumps(FI.final_world(0, 601, frozen, frozen["0|10"])))
flat = lambda o: [x for v in (o.values() if isinstance(o, dict) else o) for x in (flat(v) if isinstance(v, (dict, list)) else [v])]
ok("final world 601 of cell (0, 10) comes out the same, networks included", np.allclose(flat(again), flat(saved["601"]), atol=1e-6))
ok("final worlds 601 to 612 in all eight cells", all(sorted(k for k in json.loads(read(f"runs/final-{c}.json")) if k != "seconds") == [str(s) for s in range(601, 613)] for c in range(8)))
rules = json.loads(read("runs/rules.json"))
again = E1.one_world(1007, 10, 0, 30.0)
ok("world 1007 of rules.py comes out the same", all(np.allclose(again[k], rules["30|0|10"][7][k]) for k in again))
forms = json.loads(read("runs/form.json"))
ok("form.py: world 605 of the curved cell comes out the same", json.loads(json.dumps(FO.one_world(CELLS[7], 605))) == forms["1|200|curved"]["605"])
ok("runs/form.txt is what form.py printed", all(f"== {name(c)}" in read("runs/form.txt") for c in CELLS))
jsaved = json.loads(read("runs/judge.json"))
one = JU.one_world(1003, 10, 0)
ok("judge.py agrees with rules.py on what each judge's choice costs", all(abs(jsaved[f"{s}|{n}"]["held picks"] - np.mean([w["look + trust"] for w in rules[f"30|{s}|{n}"]])) < 1e-9 and abs(jsaved[f"{s}|{n}"]["seen picks"] - np.mean([w["trust on seen scales"] for w in rules[f"30|{s}|{n}"]])) < 1e-9 for s in JU.SHARES for n in JU.PASTS) and len(one["new"]) == 10)
w = K.make_world(601, 10, 0); mine, v = AD.beforehand(w["look"], w["photos"]); theirs = K.choose(w)[0]
ok("advice.py chooses as scales.py does", all(abs(mine[k][0] - theirs[k][0]) < 1e-9 and mine[k][1:] == theirs[k][1:] for k in theirs))

# 3. the lab model against the Python programs
lab = json.loads(subprocess.run(["node", os.path.join(HERE, "check_labs.mjs")], capture_output=True, text=True, encoding="utf-8", check=True).stdout)
S, V = K.SPREAD ** 2, 900 * K.FIT_NOISE; size = lambda x: float(np.sqrt((np.asarray(x) * K.WEIGHT).sum()))
ok("lab: exact values", abs(lab["exact"]["average"] - size(S)) < 1e-9 and abs(lab["exact"]["alone"] - size(V)) < 1e-9 and abs(lab["exact"]["pull"] - size(S * V / (S + V))) < 1e-9 and np.allclose(lab["exact"]["trust"], S / (S + V)))
ok("lab: plain model and best possible as exact.py prints", all(abs(a - size((1 - s) * S)) < 1e-9 and abs(b - size((1 - s) * S * V / ((1 - s) * S + V + 1e-300))) < 1e-9 for s, (a, b) in zip((0, .25, .5, .75, .9, 1), lab["plain"])))
worst = 0
for row in lab["imagined"]:
    T = row["tau"] ** 2 * S; a = (T - V / 4) / (T + 3 * V / 4)
    worst = max(worst, np.abs(a - row["share"]).max(), abs(size((1 - a) ** 2 * S + a ** 2 * V) - row["nothing"]), abs(size(a ** 2 * V) - row["all"]))
ok("lab: imagined scales use (T - V/4)/(T + 3V/4) at 61 sizes, misses as derived; largest gap %.1e" % worst, worst < 1e-9)
r = np.random.default_rng(11); n = 400000                       # the formula against a simulation of reused photos
for tau in (0, 0.3, 1, 3):
    line = r.normal(size=(n, 2)) * K.SPREAD; ph = line[:, :, None] + r.normal(size=(n, 2, 4)) * np.sqrt(V)[:, None]
    h = tau * K.SPREAD * r.normal(size=(n, 2)); m = ph.mean(2); x, y = ph[:, :, 0] + h - m, ph[:, :, 1:].mean(2) + h - m
    T = tau ** 2 * S; ok(f"lab: simulated share at size {tau}", np.abs((x * y).mean(0) / (x * x).mean(0) - (T - V / 4) / (T + 3 * V / 4)).max() < 0.01)
past = np.array(lab["past"]); stored = past[:, 1]; grid = np.arange(-100, 101, 5.0)
own = np.stack([grid, np.full_like(grid, lab["truth"][1])], 1)
for kind, count in (("list10", 10), ("list200", 200)):
    ok(f"lab: {kind} answers as list_rule of scales.py on 41 slider places", np.allclose(K.list_rule(stored[:count], own, V), lab["answers"][kind], atol=1e-6))
    lines = r.normal(size=(200000, 2)) * K.SPREAD; ex = lines + r.normal(size=(200000, 2)) * np.sqrt(V)
    ans = K.list_rule(stored[:count], ex, V); miss = K.typical_miss(ans, lines)
    other = np.roll(ex, 1, 0); moved = K.list_rule(stored[:count], other, V) - ans
    react = (moved * (other - ex)).sum(0) / ((other - ex) ** 2).sum(0)
    ok(f"lab: {kind} new miss {lab['records'][kind]['fresh']:.2f} (Python, 200,000 scales: {miss:.2f}), reaction within .03", abs(miss - lab["records"][kind]["fresh"]) < 0.5 and np.abs(react - lab["records"][kind]["reaction"]).max() < 0.03)
    i = np.arange(200000) % count; ex = past[i, 0] + r.normal(size=(200000, 2)) * np.sqrt(V)
    ok(f"lab: {kind} miss on known scales", abs(K.typical_miss(K.list_rule(stored[:count], ex, V), past[i, 0]) - lab["records"][kind]["past"]) < 0.5)
f = r.normal(size=(n, 2)) * np.sqrt(S + V / 4); b = r.normal(size=(n, 2)) * K.SPREAD; s = b + r.normal(size=(n, 2)) * np.sqrt(V)
ok("lab: by heart on new scales, simulated", abs(K.typical_miss(f - (s - f) / 3, b) - lab["records"]["heart"]["fresh"]) < 0.5)
m = b + r.normal(size=(n, 2)) * np.sqrt(V / 4)
ok("lab: by heart on known scales, simulated", abs(K.typical_miss(m - (s - m) / 3, b) - lab["records"]["heart"]["past"]) < 0.1)
ok("lab: the by-heart answer steps back by a third; pull and average as named", np.allclose(lab["answers"]["heart"], [[lab["looksLike"][k] - (o[k] - lab["looksLike"][k]) / 3 for k in (0, 1)] for o in own]) and np.allclose(lab["answers"]["pull"], own * S / (S + V)) and not np.any(lab["answers"]["plain"]))
ok("lab: no answer leaves the drawing (120 g)", max(abs(a[0]) for k in lab["answers"] for a in lab["answers"][k]) < 120 and np.abs(stored[:10, 0]).max() < 120)

# 4. sentences of the page that hold a number or an order in words. Bounds are tested on unrounded values.
R = json.loads(read(os.path.join(ROOT, "src/learn/data/meta-overfit-results.js")).split("export default ")[1].rstrip(";\n"))
F, L, E = R["final"], R["lines"], R["e1"]; up = lambda g: g[0] + g[1]; lo = lambda g: g[0] - g[1]
N = lambda c, arm, key="new": F[c]["nets"][arm][key]; RU = lambda c, rule, key="new": F[c]["rules"][rule][key]
straight = [c for c in F if "curved" not in c]
data = RE.load(); arms = RE.NETS
best_net = {c: min(RE.values(data[c], a).mean() for a in arms) for c in F}
ok("opening: app 18.3 and 69.4, worse than no correction and than the photos alone", N("0|10", "reader, untouched") > RU("0|10", "average") > RU("0|10", "examples alone") > N("0|10", "reader, untouched", "past"))
ok("opening: where the form fits, the rule is on average less than 1 g behind every trained network, except (1, 10)", all(F[c]["form"]["chosen"] - best_net[c] < 1 and RU(c, "look + trust") - best_net[c] < 1 for c in straight if c != "1|10") and 1.5 < F["1|10"]["form"]["chosen"] - best_net["1|10"] < 2.5)
ok("opening and answer: a network beats the straight rule by about 5 g on the curved look; squares beat every network", 4.5 < RU("1|200|curved", "look + trust") - N("1|200|curved", F["1|200|curved"]["picked"]) < 5.5 and lo(F["1|200|curved"]["gap"]["straight"]) > 0 and up(F["1|200|curved"]["gap"]["squares"]) < 0 and RU("1|200|curved", "look + trust, squares") < best_net["1|200|curved"])
al = R["along"]["reader, untouched"]
ok("section 3: training score falls to under 1 g, new miss dips at 30 steps and ends highest", al["training"][-1] < 1 and al["new"][2] == min(al["new"]) and al["new"][-1] == max(al["new"]) and abs(al["new"][0] - RU("0|10", "average")) < 3)
rx = {c: np.array([w["start and step, untouched"]["reaction"] for w in data[c].values()]) for c in F}
few = np.concatenate([rx[c] for c in ("0|10", "0|40", "0.5|40", "1|10", "1|40")])
ok("section 4: start and step without care reacts by -0.33 in each of 60 worlds with 10 or 40 scales", len(few) == 60 and few.min() > -0.345 and few.max() < -0.315)
ok("section 4: the app does not follow; held-out trust .84 and .78", abs(N("0|10", "reader, untouched", "reaction")[0]) < 0.05 and N("0|10", "reader, untouched", "reaction")[1] < -0.1 and [round(x, 2) for x in L["heart"]["asked"]] == [0.84, 0.78])
ok("line 1 (by heart): loss above 30 g with the interval above 0, reaction below half the trust called for", lo(L["heart"]["gap"]) > 30 and max(L["heart"]["ratio"]) < 0.5)
ok("line 2 (too few): 10 against 200 above 0; reaction at least half, the stretch only just", lo(L["few"]["gap"]) > 0 and min(L["few"]["ratio"]) >= 0.5 and L["few"]["ratio"][1] < 0.55 and N("0|10", "no look, untouched") > RU("0|10", "examples alone"))
ok("line 3 (plain is enough): at most 3 g, reaction at most .1, within 1 g of the plain network", up(L["plain"]["gap"]) <= 3 and max(np.abs(N("1|200", "reader", "reaction"))) <= 0.1 and up(L["plain"]["behind"]) < 1)
ok("line 4 (held-out scales inside the network): below 0; imagined scales and the pull better still", up(L["held"]["gap"]) < 0 and N("0|10", "start and step, imagined scales") < N("0|10", "start and step, held-out scales") and RU("0|10", "pull") < best_net["0|10"])
ok("line 5 (price): above 0", lo(L["price"]["gap"]) > 0)
shown = [c for c in straight if up(F[c]["gap"]["straight"]) < 1]
ok("line 6: shown in six straight cells, rule ahead in five, network ahead at (0, 200); not settled at (1, 10)", len(shown) == 6 and "1|10" not in shown and sum(up(F[c]["gap"]["straight"]) < 0 for c in shown) == 5 and lo(F["0|200"]["gap"]["straight"]) > 0 and lo(F["1|10"]["pullGap"]) > 0)
ok("line 7: at most 0.45 g behind the best rule from 20 scales on (unrounded %.4f)" % R["worst"][0], R["worst"][0] <= 0.45 and R["worst"][1] == "0|20" and sum(1 for k in E if k.startswith("30|") and int(k.split("|")[2]) >= 20) == 18)
ok("line 7: trust below .2 never where the look tells nothing; 1%, 6%, 64%, all where it tells everything", all(E[f"30|0|{n}"]["below"] == 0 for n in (10, 20, 40, 200)) and [E[f"30|1|{n}"]["below"] for n in (10, 20, 40, 200)] == [0.01, 0.06, 0.64, 1])
ok("section 5: list rule against the pull in the final worlds", all(F[c]["list"] > RU(c, "pull") for c in ("0|10", "0|40", "0|200")) and abs(lab["records"]["list10"]["fresh"] - E["30|0|10"]["list"]) < 0.2)
ok("section 6: the lazy plain network; the healthy one reaches the best rule", N("0|200", "plain network", "reaction") == [0, 0] and abs(N("0|200", "plain network") - N("0|200", "plain network", "past")) < 1 and N("0|200", "start and step") <= RU("0|200", "pull") + 0.05)
ok("section 6: right reaction .35 and .17 at a share of .9", [round(x, 2) for x in 0.1 * S / (0.1 * S + V)] == [0.35, 0.17])
e = lambda s, n, k, noise=30: E[f"{noise}|{s}|{n}"][k]
ok("section 7: learned plain model loses at .75 (200), wins at .9 (200), loses at .9 (20); look + trust better than both", e(0.75, 200, "lookAlone") > e(0.75, 200, "pull") and e(0.9, 200, "lookAlone") < e(0.9, 200, "pull") and e(0.9, 20, "lookAlone") > e(0.9, 20, "pull") and all(e(s, n, "lookTrust") < min(e(s, n, "lookAlone"), e(s, n, "pull")) for s, n in ((0.75, 200), (0.9, 200), (0.9, 20))))
four = lambda n: [e(0, n, k) for k in ("lookTrust", "seenTrust", "fresh", "same")]
ok("section 8: four ways in order at 10 scales; they differ by 2.5 g at 40 and 0.2 g at 200", four(10) == sorted(four(10)) and round(max(four(40)) - min(four(40)), 1) == 2.5 and round(max(four(200)) - min(four(200)), 1) == 0.2)
ok("section 8: on the same photos the trust is below .2 in every world with ten scales", all(w["both on the same photos: trust"][0] < 0.2 for w in rules["30|0|10"]))
ok("section 8: the second program's four numbers stand in research.md", "22.9, 35.1, 58.6, 96.4" in read(os.path.join(HERE, "research.md")))
cures = [N("0|10", a) for a in ("reader", "reader, extra decay on the look", "reader, imagined scales")] + [N("0|40", "reader, untouched"), N("0|200", "reader, untouched")]
ok("section 8: every cure helps the reader, none reaches the pull; start and step hardly beats its untrained start", all(RU("0|10", "pull") < c < N("0|10", "reader, untouched") for c in cures) and abs(N("0|10", "start and step") - N("0|10", "start and step, untrained")) < 0.5 and frozen["0|10"]["start and step"]["stop"] == 10)
ok("section 8: twelve settings per arm, five stops with ten scales", all(len(FI.settings_of(a)) == 12 for a in arms) and FI.scores_of(0, "reader").shape == (12, 6) and np.isinf(FI.scores_of(0, "reader")[:, 5]).all())
ok("section 9: with ten scales look + trust and the pull are within 2 g in every row", all(abs(e(s, 10, "minusPull")) < 2 for s in (0, 0.25, 0.5, 0.75, 0.9, 1)))
ok("section 10: squares cost up to 11.9 g where the look is straight (unrounded %.3f)" % max(RU(c, "look + trust, squares") - RU(c, "look + trust") for c in straight), max(RU(c, "look + trust, squares") - RU(c, "look + trust") for c in straight) <= 11.9 and max(straight, key=lambda c: RU(c, "look + trust, squares") - RU(c, "look + trust")) == "1|40")
fo = {c: F[c]["form"] for c in F}
ok("section 10: chosen form never more than 0.3 g behind the better one on average (unrounded %.4f); 12 of 12 where it matters" % max(v["behind"][0] for v in fo.values()), max(v["behind"][0] for v in fo.values()) <= 0.3 and fo["1|40"]["took"] == 0 and fo["1|200"]["took"] == 0 and fo["1|200|curved"]["took"] == 12 and all(abs(v["straight"] - v["squares"]) < 2 for c, v in fo.items() if c not in ("1|40", "1|200", "1|200|curved")))
ok("section 10: chosen rule behind the network in exactly three rows, only (1, 10) by more than 1 g; ahead on the curve", sorted(c for c in F if lo(fo[c]["net"]) > 0) == ["0.5|40", "0|200", "1|10"] and fo["1|10"]["net"][0] > 1 > max(fo["0|200"]["net"][0], fo["0.5|40"]["net"][0]) and up(fo["1|200|curved"]["net"]) < 0)
ok("answer: start and trust beat the examples alone in every final cell, with either source of settings", all(max(RU(c, "look + trust"), RU(c, "look + trust", "inside")) < RU(c, "examples alone") for c in F))
ok("answer: about 3 g and about 21 g", abs(RU("0|200", "examples alone") - RU("0|200", "pull") - 3) < 0.5 and abs(RU("1|200", "examples alone") - RU("1|200", "look + trust") - 21) < 0.5)
ok("answer: control with 20 g of noise gives the same order", e(0, 10, "same", 20) > e(0, 10, "alone", 20) > e(0, 10, "lookTrust", 20) > e(0, 10, "pull", 20))
ok("practice 4: start and step without care is the worst network", max(N(c, a) for c in F for a in F[c]["nets"]) == N("0|10", "start and step, untouched"))
ok("practice 8: high trust in most worlds at 20 scales, in about a third at 40", 1 - e(1, 20, "below") > 0.9 and 0.3 < 1 - e(1, 40, "below") < 0.4)
ok("drawings: every final world lies inside the 30 g axis, every lab curve inside 70 g", max(max(v) for c in F for v in F[c]["worlds"].values()) < 30 and max(max(v) for c in R["judge"].values() for k, v in c.items() if isinstance(v, list) and k != "trust") < 70)
# 5. sentences changed after the closure check of round 1
prov = read("data-provenance.md")
lw = RE.interval(RE.values(data["0|10"], "no look, untouched", "reaction")[:, 1] / RE.values(data["0|10"], "look + trust, straight", "inside_trust")[:, 1])
ok("section 5, line 2: world by world the stretch ratio is %.2f ± %.2f, so its interval holds one half" % lw, lw[0] - lw[1] < 0.5 < lw[0] + lw[1] and "the stretch passes that mark only just, and over 12 worlds it could as well lie below it" in page)
g10 = F["1|10"]["gap"]["straight"]
ok("opening and Readiness: tilted comparison about 2 g; with settings from the same place %.2f g (prints %.1f), not settled" % (g10[0], g10[0]), 1.5 < fo["1|10"]["net"][0] < 2.5 and lo(g10) < 0 < g10[0] and round(g10[0], 1) == 0.7
   and page.count("{fixed(F['1|10'].gap.straight[0], 1)} g and not settled") == 2
   and "a comparison tilted towards the network, whose settings came from two other worlds scored on true errors; with settings from the same place its lead was" in page
   and "about 2 g against the rule as she could set it herself" in page)
distinct = {a: len({json.dumps(x, sort_keys=True) for x in FI.settings_of(a)}) for a in arms}
ok("section 10, cures caption and provenance: eleven different settings for four arms, ten for held-out scales, twelve for the rest %s" % distinct,
   all(distinct[a] == 11 for a in ("reader", "start and step", "no look", "plain network")) and distinct["start and step, held-out scales"] == 10 and all(distinct[a] == 12 for a in arms if a not in ("reader", "start and step", "no look", "plain network", "start and step, held-out scales"))
   and "and for start and step with held-out scales two do, so these had eleven and ten different ones" in page and "eleven or twelve different settings" in page and "so that arm has ten different settings" in prov)
r10 = lab["records"]["list10"]["fresh"]
ok("sections 4 and 5: the lab's list was picked; its miss %.2f lies inside the range of the other lists, as provenance says" % r10, 25.6 <= r10 <= 30.8 and "we picked it from 14 lists because it lies at the mean over many lists (other lists of ten gave 25.6 to 30.8 g)" in page
   and "the lists were picked; see section 5" in page and "Fourteen generator seeds" in prov and "Other lists of ten gave 25.6 to 30.8 g" in prov)
worst_cell = max(fo, key=lambda c: fo[c]["worst"])
ok("closing: wrong choices in single worlds by up to 2.3 g (unrounded %.3f), outside the three rows that differ by more than 2 g" % fo[worst_cell]["worst"], round(fo[worst_cell]["worst"], 1) == 2.3 and worst_cell not in ("1|40", "1|200", "1|200|curved")
   and sum(abs(v["straight"] - v["squares"]) > 2 for v in fo.values()) == 3 and "in single worlds of other rows they sometimes chose the worse, by up to 2.3 g" in page and "as the caption in section 10 says" in page)
ok("section 10: imagined scales are told the true spreads 40 and 30 g", np.allclose(K.SPREAD, [40, 30]) and page.count("(with imagined scales: also the true spreads, 40 and 30 g)") == 2)
ok("section 11: Theorem 1 as the paper states it", "the change is drawn independently of question and answer, and the question together with the changed answer still fixes both the change and the true answer" in page and "whoever knows it" not in page)
gone = ("5.39", "8.48", "2.89", "7.33", "7.8%", "83.3", "26.3", "28.9", "41.1", "43.6")
ok("section 11: figures that stand only in tables of Yin and colleagues are gone; 99.2 and 2.26 kept with their sources", not [x for x in gone if x in page] and "right in 99.2% of past-task cases" in page and "an error of 2.26, the figure that Rajendran and colleagues quote in their appendix" in page and "appendix A.7" in page and "appendix C for the difficulty in reproducing 2.26" in page)
ok("section 11: Miranda's extremes are summary effects; practice 7 says program", "single effects, as the paper reports them, ranged from 0.778 to" in page and "The faulty program had found" in page)
words = re.compile(r"review|coordinator|first author|AppData|Users[/\\]", re.I)
ok("no process words or local paths on the page or in data-provenance.md", not words.search(page) and not words.search(prov) and "A second program, with other draws of photos and lists" in page and "we added one more world before any final run" in page)
ok("provenance: computing total about 18.7 of 21", "Together about 18.7 minutes" in prov and "raised to 21 before `form.py` and `judge.py` were run" in prov and "A line had been set at 16.5 minutes" in prov)
for text in ("= 0.84", "0.79", "0.727 against", "(23, 35, 59 and 96 g", "fewer than 20 past scales"):
    ok(f"page still holds: {text}", text in page)
print("all claims hold" if not bad else f"{len(bad)} BAD: " + "; ".join(bad))
sys.exit(1 if bad else 0)
