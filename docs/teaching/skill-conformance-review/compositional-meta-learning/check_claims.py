"""python -B check_claims.py : the numbers and comparisons in the page's prose against results.json, the raw scores in runs/,
the shipped programs and the lab model. Changes nothing in the repository (temporary files only). Trains nothing."""
import json, os, re, subprocess, sys, tempfile
from pathlib import Path
import numpy as np
sys.stdout.reconfigure(encoding="utf-8")
HERE = Path(__file__).resolve().parent
REPO = HERE.parents[3]
CODE = REPO / "public/learn-code/compose-meta"
LABS = REPO / "src/learn/components/lesson-labs/compose-meta-reading-flow"
sys.path.insert(0, str(CODE))
import festival as F, make_results as MR  # noqa: E402

page = (REPO / "src/learn/data/topics/compose-meta.jsx").read_text(encoding="utf8")
flat = re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", page)) + re.sub(r"\s+", " ", page)
figures, labs = (LABS / "CmlFigures.jsx").read_text(encoding="utf8"), (LABS / "CmlLabs.jsx").read_text(encoding="utf8")
r = json.load(open(CODE / "results.json", encoding="utf8"))
m, d, done, bounds = r["miss"], r["difference"], 0, set()
AT = {7: 0, 9: 1, 12: 2, 15: 3}
SEEDS = (201, 202, 203)


def says(text, *truth):
    """The sentence stands on the page, and every condition holds."""
    global done
    assert text in flat, "not on the page: " + text
    for i, t in enumerate(truth):
        assert t, f"not true (condition {i + 1}): {text}"
    done += 1


def bound(text, printed, *values, where=None):
    """"Within" and "at most": the unrounded values must keep the printed bound. No tolerance."""
    global done
    assert text in (where or flat), "not on the page: " + text
    assert max(values) <= float(printed), f"bound broken: {text}: {max(values):.5f}"
    bounds.add((text.strip(), printed))
    done += 1


near = lambda a, b, digits=2: abs(a - b) <= 0.5 * 10 ** -digits + 1e-9
M = lambda arm, rule, seen: m[arm][rule][AT[seen]]
D = lambda key, seen=None: d[key] if seen is None else d[key][AT[seen]]
is_gap = lambda g, mean, low, high: near(abs(g["mean"]), mean) and near(min(abs(g["low"]), abs(g["high"])), low) and near(max(abs(g["low"]), abs(g["high"])), high)
below = lambda g: g["high"] < 0
above = lambda g: g["low"] > 0
holds_zero = lambda g: g["low"] <= 0 <= g["high"]
span = lambda values, lo, hi: near(min(values), lo) and near(max(values), hi)
plain, count, pool = "plain network per festival", "one plain network for the 400 new festivals of a count", "one plain network for all 1,600 new festivals"
reader = lambda s: f"reader, past {s}"
bells = lambda s: f"bells chosen, past {s}"
median = lambda v: sorted(v)[len(v) // 2]

# ---- opening, section 5
better_plain = min(M(plain, "two crews", 12), M(count, "two crews", 12))
gains = [better_plain - median([M(reader(s), "two crews", 12) for s in SEEDS]), better_plain - median([M(bells(s), "two crews", 12) for s in SEEDS]), better_plain - M("look-up, past 201", "two crews", 12)]
for text in ("by about a fifth to a third of a minute against the best she can do with tonight’s sheet alone", "learning from past festivals gains about 0.2 to 0.3 minutes over the better plain network", "2,000 old sheets are worth about 0.2 to 0.3 minutes against the better plain network"):
    says(text, all(0.18 <= g <= 0.34 for g in gains), all(below(D(f"{a} - {b}, two crews", 12)) for a in [reader(s) for s in SEEDS] + [bells(s) for s in SEEDS] + ["look-up, past 201"] for b in (plain, count)))
says("With 12 seen squares it misses by 0.39 minutes, about the size of the timing error itself, where nearest seen misses by 2.13", near(M("told the sum", "one crew", 12), .39), near(M("nearest seen", "one crew", 12), 2.13))
g = d["told the sum - plain network per festival, one crew"]
says("the told sum is ahead by 0.18 minutes at 12 squares (interval 0.13 to 0.22) and ahead at all four numbers of seen squares", is_gap(g[2], .18, .13, .22), all(below(x) for x in g), all(below(x) for x in d["told the sum - nearest seen, one crew"]))
says("0.64 minutes at 12 squares with one crew, against 2.13 for nearest seen", near(M(plain, "one crew", 12), .64))
pn = r["pair numbers"]
says("Its miss is then, to two decimals, the miss of saying the average of all seen squares for every unseen one, which is worse than nearest seen",
     *(f"{pn['plain network per festival, pair numbers'][k]:.2f}" == f"{pn['average of the seen squares'][k]:.2f}" and pn["plain network per festival, pair numbers"][k] > pn["nearest seen"][k] for k in ("one crew", "two crews")))
says("The told sum misses by 1.94 minutes at 12 squares, and the plain network is ahead of it (1.60). Knowing both rules would be worth a great deal: 1.04",
     near(M("told the sum", "two crews", 12), 1.94), near(M(plain, "two crews", 12), 1.60), near(M("told both rules (sampled)", "two crews", 12), 1.04), above(D("told the sum - plain network per festival, two crews", 12)))
says("each of 1,600 festivals was visited about 120 times, against 192 in the trial", 3000 * 64 / 1600 == 120, 3000 * 64 / 1000 == 192)
g1, g2 = d[f"{count} - {plain}, one crew"], d[f"{count} - {plain}, two crews"]
says("a little better with 7 squares and one crew, worse with 15 squares and one crew, and with two crews ahead only at 12 squares (by 0.10 minutes, interval 0.02 to 0.17)",
     below(g1[0]), above(g1[3]), holds_zero(g1[1]), holds_zero(g1[2]), below(g2[2]), is_gap(g2[2], .10, .02, .17), all(holds_zero(g2[i]) for i in (0, 1, 3)))
says("Their differences to the pool of 400 on the same festivals all have intervals that hold zero", *(holds_zero(d[f"pools of {k} - 400 of this count, {rule}, 12 seen"]) for k in (1, 20) for rule in ("one crew", "two crews")),
     r["pools"]["pools of 20"]["festivals per rule"] == 40, r["pools"]["pools of 1"]["festivals per rule"] == 10)

# ---- section 6
o = r["odd"]; a, b = o["one crew, no exception"], o["one crew, exception"]; aside = "told the sum, most surprising square set aside"
says("One odd square more than triples the miss of the sum, from 0.36 to 1.27 minutes. Setting a square aside brings it to 0.98", near(a["told the sum"], .36), near(b["told the sum"], 1.27), b["told the sum"] > 3 * a["told the sum"], near(b[aside], .98), below(b["difference set aside - told the sum"]))
says("It found the right square in 90% of the festivals, a wrong one in 9%, and none in 1%", near(b["right square set aside"], .90), near(b["wrong square set aside"], .09), near(1 - b["something set aside"], .01))
says("Without an exception it set nothing aside, so it cost nothing", a["something set aside"] == 0, a[aside] == a["told the sum"])
c = o["two crews, no exception"]
says("it set a square aside in 79% of the festivals that had no exception at all, and made the miss worse (2.17 against 1.92 minutes)", near(c["something set aside"], .79), near(c[aside], 2.17), near(c["told the sum"], 1.92), above(c["difference set aside - told the sum"]))

# ---- section 7
says("They chose 64 each time", *(max(v, key=v.get) == "64" for v in r["bells"].values()))
import reader as N  # noqa: E402
says("The reader has 8,673 weights in three layers", all(N.count_weights(N.load(p)) == 8673 for p in (CODE / "runs").glob("reader-*.npz")), len(list((CODE / "runs").glob("reader-*.npz"))) == 5)
first = HERE / "pilots/first-author"
p1 = [line for line in (first / "pilot1.txt").read_text().splitlines() if line.startswith("one crew  12")][0].split("|")[1].split()
p2 = {line.split("step")[1].split()[0]: re.findall(r"(\d\.\d\d)/ ?(\d\.\d\d)", line) for line in (first / "pilot2.txt").read_text().splitlines() if line.startswith("32 x 3, 0.01")}
says("0.90 minutes at 12 squares with one crew, where a network of the present kind had 0.58", p1[6] == "0.90", p2["6000"][3][0] == "0.58")
says("went from 0.81 to 0.58 minutes at 12 squares with one crew between 2,000 and 6,000 steps, and from 1.25 to 1.12 with two crews", p2["2000"][3] == ("0.81", "1.25"), p2["6000"][3] == ("0.58", "1.12"))
R12, B12 = [M(reader(s), "two crews", 12) for s in SEEDS], [M(bells(s), "two crews", 12) for s in SEEDS]
look12, look7 = M("look-up, past 201", "two crews", 12), M("look-up, past 201", "two crews", 7)
says("At 12 seen squares the three readers miss by 1.22 to 1.26 minutes, the 64 bells by 1.23 to 1.35, the look-up by 1.19 on its 100 festivals. The plain network for this festival misses by 1.60 and the repaired shared network of section 5 by 1.48",
     span(R12, 1.22, 1.26), span(B12, 1.23, 1.35), near(look12, 1.19), near(M(count, "two crews", 12), 1.48), D("look-up, past 201 - reader, past 201, two crews", 12)["festivals"] == 100)
vs_plain = [g for s in SEEDS for g in d[f"{reader(s)} - {plain}, two crews"]]; vs_count = [g for s in SEEDS for g in d[f"{reader(s)} - {count}, two crews"]]
says("each of the three readers is ahead of the plain network at all four numbers of seen squares (by 0.15 to 0.30 minutes) and ahead of the shared network (by 0.12 to 0.21); no interval holds zero",
     span([-g["mean"] for g in vs_plain], .15, .30), span([-g["mean"] for g in vs_count], .12, .21), all(below(g) for g in vs_plain + vs_count))
says("An untrained reader does as badly as always saying 10", all(u >= v - 0.01 for rule in ("one crew", "two crews") for u, v in zip(m["untrained reader"][rule], m["always 10 minutes"][rule])))
rb = {(s, n): D(f"{reader(s)} - {bells(s)}, two crews", n) for s in SEEDS for n in AT}
says("five of the six intervals hold zero", sum(holds_zero(rb[s, n]) for s in SEEDS for n in (9, 12)) == 5)
says("In the sixth (the second past, 9 squares) the bells are ahead by 0.07 minutes (interval 0.01 to 0.14)", above(rb[202, 9]), is_gap(rb[202, 9], .07, .01, .14))
l7, l12 = D("look-up, past 201 - reader, past 201, two crews", 7), D("look-up, past 201 - reader, past 201, two crews", 12)
says("by 0.07 minutes at 7 squares (interval 0.01 to 0.12) and by 0.10 at 12 squares (0.02 to 0.18)", below(l7), below(l12), is_gap(l7, .07, .01, .12), is_gap(l12, .10, .02, .18))
k7, k12 = D("look-up, past 201 - bells chosen, past 201, two crews", 7), D("look-up, past 201 - bells chosen, past 201, two crews", 12)
says("Against the bells the look-up is level (−0.05, interval −0.13 to 0.03, and −0.02, interval −0.16 to 0.11)", holds_zero(k7), holds_zero(k12), near(k7["mean"], -.05), near(k7["low"], -.13), near(k7["high"], .03), near(k12["mean"], -.02), near(k12["low"], -.16), near(k12["high"], .11))
says("one past, 100 festivals, two cells of the table", [v is not None for v in m["look-up, past 201"]["two crews"]] == [True, False, True, False], all(v is None for v in m["look-up, past 201"]["one crew"]))
says("at 15 squares the readers’ miss in the table is lower than that of the bells (0.74 to 0.80 against 0.95 to 1.01)", span([M(reader(s), "two crews", 15) for s in SEEDS], .74, .80), span([M(bells(s), "two crews", 15) for s in SEEDS], .95, 1.01))
says("Festival by festival the two are level in two of the three pasts", sum(holds_zero(rb[s, 15]) for s in SEEDS) == 2)
says("At 7 squares it goes the other way: the bells are ahead in the second past (0.07 minutes, interval 0.02 to 0.13) and level in the other two", above(rb[202, 7]), is_gap(rb[202, 7], .07, .02, .13), holds_zero(rb[201, 7]), holds_zero(rb[203, 7]))
says("the score that chose it was still rising", all(v["64"] > v["16"] > v["2"] for v in r["bells"].values()))
bt = {(s, n): D(f"{bells(s)} - told the sum, one crew", n) for s in SEEDS for n in AT}
bound("The 64 bells are within 0.08 minutes of the told sum from 9 squares on, in all three pasts", "0.08", *(max(abs(bt[s, n]["low"]), abs(bt[s, n]["high"])) for s in SEEDS for n in (9, 12, 15)))
says("(at 7 squares they are 0.10 to 0.13 behind)", span([bt[s, 7]["mean"] for s in SEEDS], .10, .13), all(above(bt[s, 7]) for s in SEEDS))
says("Even two bells are enough for that", all(max(abs(g["low"]), abs(g["high"])) <= 0.08 for s in SEEDS for g in d[f"bells 2, past {s} - told the sum, one crew"][1:]))
rt = [g for s in SEEDS for g in d[f"{reader(s)} - told the sum, one crew"]]
rp1 = [g for s in SEEDS for g in d[f"{reader(s)} - {plain}, one crew"]]
says("It is behind the told sum at every number of seen squares, by 0.11 to 0.39 minutes, and worse than the plain network that had no past at all in seven of twelve comparisons (level in the other five)", all(above(g) for g in rt), span([g["mean"] for g in rt], .11, .39),
     len(rp1) == 12, sum(above(g) for g in rp1) == 7, sum(holds_zero(g) for g in rp1) == 5, not any(below(g) for g in rp1))
says("does nearly as well as the told sum", all(g["mean"] < 0.15 for g in d["reader practised on sums, past 201 - told the sum, one crew"]))
says("it is as wrong as the told sum", all(abs(g["mean"]) < 0.06 for g in d["reader practised on sums, past 201 - told the sum, two crews"]))
both = "told both rules (sampled)"
says("at 12 squares 1.04 minutes against 1.19 to 1.35", near(min(R12 + B12 + [look12]), 1.19), near(max(R12 + B12 + [look12]), 1.35),
     all(above(D(f"{a} - {both}, two crews", n)) for a in [reader(s) for s in SEEDS] + [bells(s) for s in SEEDS] for n in (9, 12, 15)), above(D(f"look-up, past 201 - {both}, two crews", 12)))

# ---- section 8
O = lambda arm, rule, seen=12: m["other: " + arm][rule][AT[seen]]
OD = lambda a, b, rule, seen=12: d[f"other: {a} - {b}, {rule}"][AT[seen]]
g = OD("reader practised on both", "one bell, both", "half")
says("misses by 0.69 minutes where one bell from the same past misses by 0.83; festival by festival it is ahead by 0.12 (interval 0.07 to 0.17)", near(O("reader practised on both", "half"), .69), near(O("one bell, both", "half"), .83), below(g), is_gap(g, .12, .07, .17),
     O("one bell, both", "half") - O("reader practised on both", "half") >= 0.10)
says("does better still (0.57)", near(O("reader practised on spread", "half"), .57), below(OD("reader practised on spread", "reader practised on both", "half")))
g = OD("bells chosen, both", "one bell, both", "half")
says("1.03 against 0.83 minutes (difference 0.10, interval 0.02 to 0.19)", near(O("bells chosen, both", "half"), 1.03), above(g), is_gap(g, .10, .02, .19))
g1, g2 = OD("reader practised on both", "told the sum", "outside"), OD("reader practised on spread", "told the sum", "outside")
says("the plain told sum misses by 0.64 minutes. The reader that practised on two rules misses by 0.87, and festival by festival it is behind the sum by 0.20 minutes (interval 0.15 to 0.25)", near(O("told the sum", "outside"), .64), near(O("reader practised on both", "outside"), .87), above(g1), is_gap(g1, .20, .15, .25))
says("is the worst one outside: 1.05, behind by 0.38 (0.33 to 0.44)", near(O("reader practised on spread", "outside"), 1.05), above(g2), is_gap(g2, .38, .33, .44),
     O("reader practised on spread", "outside") == max(O(a, "outside") for a in ("told the sum", "one bell, both", "bells chosen, both", "bells chosen, spread", "reader practised on both", "reader practised on spread", "reader practised on sums", "told this rule (sampled)", "told the family 0 to 1 (sampled)")),
     above(OD("reader practised on both", "one bell, both", "outside")))
says("The reader that knows only sums is level with the told sum at 12 squares", holds_zero(OD("reader practised on sums", "told the sum", "outside")))
says("Being told the true rule would give 0.40", near(O("told this rule (sampled)", "outside"), .40))

# ---- section 9
s = r["shelf"]; best = "shelf, the search with the lower past loss"
says("The shelf misses by 0.18 minutes after three timings, as the true shelf does (0.19), and it was better than both the nearest evening and the bell in all twelve worlds", near(s["median"]["new 3"][best], .18), near(s["median"]["new 3"]["true shelf"], .19), s["below nearest and bell"][best] == 12, len(s["worlds"]) == 12)
says("memory is worse than saying the average", s["median"]["new 3"]["nearest past evening"] > s["median"]["new 3"]["average of past evenings"])
says("groups of similar past evenings are at least as good as the shelf", s["median"]["seen 3"]["groups of past evenings"] <= s["median"]["seen 3"][best])
says("in 5 of the 12 worlds it did not arrive", s["not arrived"]["shelf, 40 plain starts"] == 5)
says("That search missed in 1 world of 12. Keeping whichever of the two searches fits the past better missed in none", s["not arrived"]["shelf, evenings grouped first"] == 1, s["not arrived"][best] == 0)
says("The true shelf has about 0.45, five times the square of the timing error", near(s["median past loss"]["true shelf"], .45), abs(5 * 0.3 ** 2 - .45) < 1e-12)
hard = sorted(w["new 3"]["true shelf"] for w in s["worlds"])[-3:]
says("In three worlds even the true shelf misses by 0.7 to 1.5 minutes after three timings", near(hard[0], .7, 1), near(hard[-1], 1.5, 1), sorted(w["new 3"]["true shelf"] for w in s["worlds"])[-4] < 0.4)
check = (HERE / "pilots/shelf_check.txt").read_text().splitlines()[:10]
loss = [[float(v) for v in re.findall(r"plain (\d\.\d\d), grouped (\d\.\d\d) \|", line)[0]] for line in check]
says("in which each search had failed where the other had not", any(a > .6 and b < .6 for a, b in loss), any(b > .6 and a < .6 for a, b in loss))

# ---- section 11, closing table, readiness: the same numbers again
says("with 12 of 16 squares it misses by 0.39 minutes, and nothing learned was better", all(M(a, "one crew", 12) >= M("told the sum", "one crew", 12) - 0.03 for a in m if not a.startswith("other") and M(a, "one crew", 12) is not None and "told" not in a))
says("in five of six comparisons the interval holds zero; in the sixth the bells were ahead")
says("Looking the old sheets up was ahead of the reader at 7 and 12 squares, by 0.07 and 0.10 minutes; it was run on 100 festivals, one past and these two cases only")
says("the readers were 0.20 and 0.38 minutes behind a plain sum")
says("set it aside: 1.27 became 0.98")
says("two crews, 12 squares: bells 1.23 to 1.35, look-up 1.19 (100 festivals, two cases), reader 1.22 to 1.26; bells and reader level, look-up ahead of the reader")
says("two crews, 12 squares: 1.60; one crew: 0.64")
says("two crews, 12 squares: 1.04, ahead of every learner from the past")
says("pairings that never happened: 0.18 minutes after three timings (median of 12 worlds)")
says("Practice on puzzles helped between the practised rules and cost 0.20 to 0.38 minutes outside them")
six = [rb[s, n] for s in SEEDS for n in (9, 12)]
one_of_six = sum(above(g) for g in six) == 1 and sum(holds_zero(g) for g in six) == 5 and not any(below(g) for g in six)
says("a mixture of bells was level with the practised reader (ahead of it in one comparison of six) and a look-up was ahead of it where it was run (100 festivals, two cases)", one_of_six, below(l7), below(l12))
says("a plain statistical summary of the old sheets is level with a network that practised on them, or in one comparison of six ahead of it, and simply looking the old sheets up was a little better in the two cases where we ran it", one_of_six, below(l7), below(l12))
rp_plain1 = [g for s in SEEDS for g in d[f"{reader(s)} - {plain}, one crew"]]
says("and with one crew at least as good as the reader (better in seven of twelve comparisons, level in the rest)", sum(above(g) for g in rp_plain1) == 7, sum(holds_zero(g) for g in rp_plain1) == 5, not any(below(g) for g in rp_plain1))
learners = [reader(s) for s in SEEDS] + [bells(s) for s in SEEDS] + ["look-up, past 201"]
vs_both = {(a, n): D(f"{a} - {both}, two crews", n) for a in learners for n in AT if D(f"{a} - {both}, two crews", n) is not None}
says("that beats all of them from nine timed changes on, and is never beaten", all(above(g) for (a, n), g in vs_both.items() if n >= 9), not any(below(g) for g in vs_both.values()),
     any(holds_zero(g) for (a, n), g in vs_both.items() if n == 7), len([1 for (a, n) in vs_both if n == 7]) == 7)
ins = lambda a: OD(a, "told the sum", "outside")
says("Practice on such puzzles also cost something when tonight’s rule lay outside the old ones", above(ins("reader practised on both")), above(ins("reader practised on spread")))
says("The reply then tests one of the published networks: according to its authors, the one that generalised best, not the one also trained towards people’s answers; they write that the other variants show the same problems")
says("the reply described below calls its method meta-learning for compositionality (MLC)")
says("The paper has a table of results.")
says("so, as we read it, its test there need not be a test of pairs that never occurred")
says("after practice on many thousands of made-up puzzles")
says("Among the readers, the more one has made of its past, the more it pays when tonight’s rule lies beyond it",
     O("reader practised on spread", "outside") > O("reader practised on both", "outside") > O("reader practised on sums", "outside"),
     O("reader practised on spread", "half") < O("reader practised on both", "half"))
says("rules outside the past (section 8): the readers lost 0.20 and 0.38 minutes to a plain sum, though between the two practised rules they gained",
     above(g1), above(g2), is_gap(g1, .20, .15, .25), is_gap(g2, .38, .33, .44), below(OD("reader practised on both", "one bell, both", "half")), below(OD("reader practised on spread", "reader practised on both", "half")))
says("a shelf of parts: small pieces learned from past cases and chosen for each new one (section 9)")
says("'about 5%, 54%, 93%', '—']")
says("'38.3%, 77.8%, 88.4%', '—']")
notes = {(1, 1): 30, (1, 2): 45, (1, 3): 60, (2, 1): 40, (2, 2): 45, (2, 3): 60, (3, 1): 55, (3, 2): 55}
says("Ferry 1 with buses 1, 2, 3: 30, 45, 60. Ferry 2 with buses 1, 2, 3: 40, 45, 60. Ferry 3 with buses 1 and 2: 55 and 55")
first_bus = [b for b in range(0, 121) if all(max({1: 30, 2: 40, 3: 55}[f], {1: b, 2: 45, 3: 60}[k]) == v for (f, k), v in notes.items())]
says("with ferries at 30, 40, 55 and buses at 30 or earlier, 45, 60", max(first_bus) == 30, min(first_bus) == 0, len(first_bus) == 31)
prov = (CODE / "data-provenance.md").read_text(encoding="utf8")
for text in ("before the plan was fixed", "from the arXiv copies named on the page", "in an earlier network of the same kind"):
    assert text in prov, "not in data-provenance.md: " + text
    done += 1
shipped = [page, figures, labs, (REPO / "src/learn/data/compose-meta-model.js").read_text(encoding="utf8"), (REPO / "src/learn/data/compose-meta-results.js").read_text(encoding="utf8")]
shipped += [p.read_text(encoding="utf8") for p in CODE.rglob("*") if p.is_file() and p.suffix in (".py", ".md", ".txt", ".json") and "__pycache__" not in str(p)]
for text in shipped:
    for word in re.findall(r"(?i)\b(review|reviewer|reviewed|coordinator|versions?|first author|design reviewer|frozen|table_reader|users|appdata)\b", text):
        raise AssertionError("process word or local name in a shipped file: " + word)

# ---- quoted figures: every one stands in the text copies the first author kept (not in the repository), so only their presence on the page is checked here
for text in ("20,910 commands", "99.8%", "about 5%, 54%, 93%", "90.3%", "1.2%", "0.08%", "38.3%, 77.8%, 88.4%", "20.8%", "13.8%", "98.4% right", "they got 2.5%", "99.95%", "0.03%", "16.64%", "7.71%", "For 51 strings the network was right for every pairing, for 24 for some pairings, and for 25 for none", "162 possible tasks and 230 training tasks"):
    says(text)
says("We could not open that article here, so we have not read it, and we print no figure from it")
for banned in ("100,000", "100,000 episodes", "which named the method", "five settings", "no better than the plain network", "as good as the reader.", "published network itself", "80.7", "82.4", "58.6", "65.0", "algebraic", "kappa", "κ", "glaze"):
    assert banned not in page, "should not be on the page: " + banned

# ---- section 3: the counted table, the hand cases, the printed output
out = subprocess.run([sys.executable, "-B", "hand.py"], cwd=CODE, capture_output=True, text=True, check=True).stdout
assert out.strip() == (CODE / "hand.stdout.txt").read_text(encoding="utf8").strip() and out.strip() in page, "hand.py output"
out2 = subprocess.run([sys.executable, "-B", "practice.py"], cwd=CODE, capture_output=True, text=True, check=True).stdout
assert out2.strip() == (CODE / "practice.stdout.txt").read_text(encoding="utf8").strip(), "practice.py output"
for line in out.splitlines():
    v = line.split()
    if len(v) == 5 and v[0] in ("5", "6", "7", "8", "9", "10", "11", "12", "13"):
        cells = [v[0], f"{int(v[1]):,}", {"0.000": "0", "1.000": "1"}.get(v[3], v[3]), {"1.000": "1"}.get(v[4], v[4])]
        assert "[" + ", ".join(f"'{c}'" for c in cells) + "]" in page, cells
        done += 1
says("Of the 11,440 ways to time seven squares, 4,096 hang together completely", "4096 of 11440" in out)
says("The first corner says 8 + 7 − 3 = 12. The second says 8 + 7 − 5 = 10. Memory says (8 + 8 + 7 + 7) / 4 = 7.5", "corner through monologue and farce 12; corner through ghost play and court play 10; average of the four seen squares that share a piece 7.5" in out)
says("the fit says 13.0 for musical then circus instead of 15", "says 13.0 for musical then circus" in out, "set aside it says 15.0" in out)
says("says 10 + 8 − 7 = 11", "corner through ghost play and farce 11" in out)
says("(A+C) + (B+D) − (B+C) = 6, 11, 4", "(A+C) + (B+D) - (B+C) = [ 6 11  4]" in out)
for text, proof in (("which gives 8 − 7 + 5 = 6 hours", "second primer on first paint: 6 = 6"), ("The first says 4 hours for primer 1 with paint 4, the second says 3", "first primer on fourth paint: 4 or 3"), ("30 + 45 = 75 against 45 + 40 = 85", "75 against 85"), ("55 + 60 − 30 = 85 through one corner and 55 + 60 − 45 = 70 through another", "85 or 70 ; the later of two says 60"), ("so 9 fail", "fail: 9 of 36; all contain row 2, column 3: True"), ("= 8, 7, 3", "Y+Q from the three: [8 7 3] = [8 7 3]")):
    says(text, proof in out2)

# ---- the lab model against the Python programs
node = """import('./src/learn/data/compose-meta-model.js').then(m => { const out = { hang: [], state: [], shelf: [] };
  for (let k = 0; k < 65536; k += 97) { const seen = [0, 1, 2, 3].map(i => [0, 1, 2, 3].map(j => Boolean((k >> (4 * i + j)) & 1))); out.hang.push(m.hangTogether(seen).flat().map(Number).join('')); const s = m.fillState('one', false, seen); out.state.push([s.open, s.hidden, s.sumMiss, s.misfit]); }
  const start = [0, 1, 2, 3].map(i => [0, 1, 2, 3].map(j => m.START.some(([a, b]) => a === i && b === j)));
  out.start = ['one', 'two'].map(rule => [false, true].map(c => { const s = m.fillState(rule, c, start); return [s.open, s.hidden, s.sumMiss, s.nearMiss, s.misfit]; }));
  for (const p of m.PAIRS) for (const k of [0, 1, 2, 3]) for (const u of [false, true]) { const s = m.shelfState(p, k, u); out.shelf.push([p, k, u, s.shelfLeft, s.memoryLeft, s.corner.join(','), s.evening.join(',')]); }
  console.log(JSON.stringify(out)); });"""
lab = json.loads(subprocess.run(["node", "-e", node], cwd=REPO, capture_output=True, text=True, check=True).stdout)
ks = np.arange(0, 65536, 97)
masks = ((ks[:, None] >> np.arange(16)) & 1).reshape(-1, 4, 4).astype(bool)
assert ["".join(str(int(v)) for v in row.ravel()) for row in F.hang_together(masks)] == lab["hang"], "lab: hang together"
assert all(row[2] is None or row[2] < 1e-6 for row in lab["state"]) and all(row[3] < 1e-6 for row in lab["state"]), "lab: a sum grid is filled exactly where it is fixed"
assert [row[0] for row in lab["state"]] == [int((~F.hang_together(masks[i:i + 1])[0] & ~masks[i]).sum()) for i in range(len(ks))], "lab: open squares"
assert lab["start"][0][0][:2] == [6, 9] and lab["start"][1][0][4] > 0.5 and lab["start"][0][1][2] > 2, "lab: start state"
says("With one timing, two pairs fit. The second timing, 11, leaves only A with D, and the third must then be 4", ["A+D", 1, False, 2, 2, "6,11,4", "6,11,4"] in lab["shelf"], ["A+D", 2, False, 1, 1, "6,11,4", "6,11,4"] in lab["shelf"], ["A+D", 2, True, 1, 0, "6,11,4", "6,11,4"] in lab["shelf"])
assert all(row[5] == row[6] for row in lab["shelf"]), "lab: the corner gives every pair"
says("every open square closes at once", True)

# ---- practice answers must not stand in the body, a drawing, a lab or the printed output
start, end = page.index('data-lesson-ending="practice"'), page.index('data-lesson-ending="further-learning"')
body = page[:start] + page[end:] + figures + labs + (REPO / "src/learn/data/compose-meta-model.js").read_text(encoding="utf8")
for answer in ("8 − 7 + 5", "8 - 7 + 5", "75 against", "45 + 40", "8, 7, 3", "[8 7 3]", "9 fail", "27 hold", "primer", "ferry", "sauce", "55 + 60"):
    assert answer not in body, "practice answer or setup outside the practice section: " + answer
assert not any(row[5] == "8,7,3" for row in lab["shelf"]), "second lab shows the answer of task 5"
done += 1

# ---- "within", "at most" and the like with a decimal: each must have gone through bound()
WORDS = r"at most|within|less than|no more than|up to|never differs? by more than|stays below|no worse than|to within"
loose = []
for where in (flat, figures, labs):
    for hit in re.finditer(rf"(?:{WORDS})(?: about)? (\d*\.\d+)", where):
        near_by = where[max(0, hit.start() - 160):hit.end() + 160]
        if not any(b == hit.group(1) and t in near_by for t, b in bounds):
            loose.append(where[max(0, hit.start() - 60):hit.end() + 40].strip())
assert not loose, f"bounds without a check of their own sentence: {loose}"

# ---- results.json is what the raw scores give, and the page's data file is results.json
with tempfile.TemporaryDirectory() as tmp:
    json.dump(MR.build(), open(os.path.join(tmp, "results.json"), "w", encoding="utf8", newline="\n"), indent=1)
    assert open(os.path.join(tmp, "results.json"), encoding="utf8").read() == (CODE / "results.json").read_text(encoding="utf8"), "results.json differs from the raw scores"
subprocess.run([sys.executable, "-B", str(HERE / "make_page_data.py"), "check"], check=True, capture_output=True)
raw = np.load(CODE / "runs/main.npz")
i = [tuple(c) for c in raw["cells"]].index((0.0, 12.0))
assert abs(np.sqrt(raw["reader, past 201"][i].sum() / raw["count"][i].sum()) - M("reader, past 201", "two crews", 12)) < 1e-12 and raw["count"].shape == (8, 200)
t, y, mask = F.test_list(301, 0.0, 12, 200)
assert (raw["count"][i] == (~mask).sum((1, 2))).all(), "the saved scores belong to list 301"
print(done, "sentences and table rows checked, all true")
