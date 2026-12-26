"""python -B check_claims.py [page.txt] : lab models against Python; with the page's text (innerText of .sslau-lesson at 1280 px,
where tables are real tables and come out as tab-separated lines; at narrow widths they become cards and the row checks fail)
also every measured number on the page, tied to its sentence or its table row, and every settled / not-settled word derived
from its interval. Only reads the repository."""
import json, os, re, subprocess, sys
sys.dont_write_bytecode = True; sys.stdout.reconfigure(encoding="utf-8")
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); PAGE = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else None
CODE = os.path.abspath(os.path.join(HERE, "../../../../public/learn-code/ssl-audio")); sys.path.insert(0, CODE); os.chdir(CODE)
import holes, report
from report import CONTROL, interval, scores
v = json.loads(subprocess.run(["node", os.path.join(HERE, "check_labs.mjs")], capture_output=True, check=True, text=True, encoding="utf8").stdout)

y, rng = np.array(v["sounds"]), np.random.default_rng(0); worst = far = 0
for h in v["holes"]:
    worst = max(worst, abs(h["p"] - holes.start_chance(h["share"], h["M"])), abs(h["run"] - holes.mean_run(h["share"], h["M"])))
    k = holes.holes(rng, 3000, len(y), h["M"], h["share"]); far = max(far, abs(holes.neighbour_knows(np.tile(y, (3000, 1)), k) - h["knows"]), abs(h["hidden"] - h["share"]))
print(f"hole lab: {len(v['holes'])} states, formulas differ by {worst:.1e}, counted shares by at most {far:.3f} (300 against 3,000 draws)"); assert worst < 1e-12 and far < .03

def told(t):
    t = np.array(t, float); q = t / t.sum(); d = lambda p: -(p[p > 0] * np.log(p[p > 0])).sum(); s = d(q.sum(0))
    return 0 if s == 0 else 1 - sum(r.sum() * d(r / r.sum()) for r in q if r.sum()) / s
worst = max(max(abs(q["told"] - told([[q["a"], 100 - q["a"]], [q["b"], 100 - q["b"]]])), abs(q["split"] - q["told"])) for q in v["names"]); print(f"names lab: {len(v['names'])} states, differs by {worst:.1e}"); assert worst < 1e-9
t = lambda a, n, **k: scores("tuned", a, n, **k); r = lambda a, n: scores("reader", a, n); N = (25, 100, 400)
for m in v["minutes"]:
    e = [t(m["arm"], n).mean() for n in N]; first = next((k for k, q in enumerate(e) if round(q, 6) <= m["goal"]), None)
    assert m["reached"] == (first is not None) and (first is None or m["at"] == (1, 4, 16)[first]), m
print("minutes lab:", len(v["minutes"]), "states agree with the raw scores")
assert open("results.stdout.txt", encoding="utf8").read() == subprocess.run([sys.executable, "-B", "report.py"], capture_output=True, text=True, encoding="utf8").stdout; print("report.py prints its saved output")
if not PAGE: sys.exit()

# ---------------------------------------------------------------- the page
raw = open(PAGE, encoding="utf8").read().replace("−", "-").replace("\u00a0", " ").replace("\u2060", "")
page = re.sub(r"\s+", " ", raw)                                       # running text, one line
rows = {tuple(c.strip() for c in l.split("\t")) for l in raw.splitlines() if "\t" in l}   # every table row, cells in order
bad = []

def need(*texts):
    """Whole phrases that must stand in the running text."""
    bad.extend("phrase: " + q for q in texts if q not in page)

def row(*cells):
    """A table row, exactly these cells in this order."""
    if tuple(cells) not in rows: bad.append("row: " + " | ".join(cells))

f = lambda q: f"{abs(q):.3f}"; mean = lambda q: f"{q.mean():.3f}"
def span(d):
    """Mean and interval as the page prints them: '+0.014 (0.004 to 0.023)'."""
    m, lo, hi = interval(d); return f"{'+' if m > 0 else '-'}{f(m)} ({'-' if lo < 0 else ''}{f(lo)} to {'-' if hi < 0 else ''}{f(hi)})"
def settled(d):
    m, lo, hi = interval(d); return lo > 0 or hi < 0
def word(d, yes, no):
    """The wording the interval allows: `yes` only where it excludes 0."""
    return yes if settled(d) else no

L, H, P, B = ([t(a, n) for n in N] for a in ("L", "H", "P1", "HP"))
R = {a: [r(a, n) for n in N] for a in ("spectra", "hand rule", "untrained", "P1", "HP")}
names_, names_h = r("names", 100), r("names hand", 100)

# section 4 table, as whole rows
for name, get, a in [("written minutes only", t, "L"), ("hand rule", t, "H"), ("listener", t, "P1"), ("hand rule and listener", t, "HP")] + \
        [("straight reader " + n, r, a) for n, a in (("on spectra", "spectra"), ("after the hand rule", "hand rule"), ("on names", "names"), ("on names after the hand rule", "names hand"),
                                                    ("on the frozen network, nothing heard", "untrained"), ("on the frozen listener", "P1"), ("on hand rule and frozen listener", "HP"))]:
    row(name, *[mean(get(a, n)) if len(get(a, n)) else "not run" for n in N])

# opening and section 8: whole phrases, and what makes them true
four = {"L": L[1], "H": H[1], "P1": P[1], "HP": B[1], **{"reader " + k: q[1] for k, q in R.items()}, "names": names_, "names hand": names_h}
assert min(four, key=lambda k: four[k].mean()) == "HP"                         # "the best result with four written minutes"
allmeans = [q.mean() for a in (L, H, P, B) for q in a] + [q.mean() for a in R.values() for q in a] + [names_.mean(), names_h.mean()]
pct = lambda q: f"{100 * q.mean():.0f}"
need(f"makes {pct(P[1])} mistakes in 100 sounds after four written minutes, where the same network without the hour makes {pct(L[1])}",
     f"already gets down to {pct(H[1])}", f"The best result with four written minutes, {pct(B[1])}, comes from using both",
     word(B[1] - H[2], "More writing would still beat it", "More writing would tie with it") + f": sixteen written minutes and the hand rule, without the hour, make {pct(H[2])}.")
need(f"made {pct(P[1])} mistakes in 100 sounds, not {pct(L[1])}", f"with no hour at all, made {pct(H[1])}", f"Both together made {pct(B[1])}")
q = interval(B[1] - H[2]); need(f"make {mean(H[2])} edits per sound against {mean(B[1])}, and that lead of {f(q[0])} has an interval from {f(q[1])} to {f(q[2])}. "
                               + word(B[1] - H[2], "So the hour does not replace twelve more minutes of writing.", "So the hour may replace twelve more minutes of writing."))

# section 4 sentences
order = all((L[i] > H[i]).all() and (H[i] > P[i]).all() and (P[i] > B[i]).all() for i in range(3))
need("The order is the same at every number of minutes and in each of the seven languages" if order else "The order changes")
need(f"with four written minutes it takes the edits from {mean(L[1])} to {mean(P[1])}")
share = (L[1].mean() - H[1].mean()) / (L[1].mean() - P[1].mean())
need("already gets " + ("more than half" if share > .5 else "less than half") + " of that gain")
need(f"Together they make {mean(B[1])}, " + ("fewer than either alone" if settled(B[1] - P[1]) and settled(B[1] - H[1]) and B[1].mean() < P[1].mean() else "level with the better one"))
need(f"it makes {mean(names_)}. If it sees what the frozen listener holds, {mean(R['P1'][1])}.")
need(("The names alone are no better than plain spectra" if not (settled(names_ - R["spectra"][1]) and names_.mean() < R["spectra"][1].mean()) else "The names alone beat plain spectra") + f" ({mean(R['spectra'][1])})")
need(f"The frozen network without listening makes {mean(R['untrained'][1])}")
need(f"A frozen listener with a straight reader ({mean(R['P1'][1])}) " + word(R["P1"][1] - H[1], "loses to", "is level with") + f" the hand rule with a whole network that learns ({mean(H[1])})")
need(f"With the rule before it, the frozen listener makes {mean(R['HP'][1])}. Against the tuned listener without the rule ({mean(P[1])}) that is "
     + word(R["HP"][1] - P[1], "settled", "not settled") + f": {span(R['HP'][1] - P[1])}.")

# section 5: the 4-against-16 table as rows, and its sentences
row("listener", span(P[1] - L[2]), span(P[1] - H[2])); row("hand rule and listener", span(B[1] - L[2]), span(B[1] - H[2]))
q = interval(P[1] - L[2]); assert settled(P[1] - L[2]) and q[0] > 0
need(f"The listener with four minutes makes {f(q[0])} edits per sound more than written minutes only with sixteen", f"{f(q[1])} to {f(q[2])} more",
     "So the listener alone comes close to a saving of four times, and does not quite reach it.")
need("Against sixteen written minutes alone, rule and listener together with four are " + word(B[1] - L[2], "settled", "not settled") + f": {span(B[1] - L[2])}.")
if not settled(B[1] - L[2]): need("They may reach a saving of four times, or fall just short of it.")
assert settled(P[1] - H[2]) and settled(B[1] - H[2]) and interval(P[1] - H[2])[0] > 0 and interval(B[1] - H[2])[0] > 0; need("and is then ahead of both")
lead = [H[i] - P[i] for i in range(3)]; assert all(settled(d) for d in lead)
need("The listener’s lead over the hand rule also shrinks as writing grows: {} with one minute, {} with four, {} with sixteen".format(*[f(d.mean()) for d in lead]))
q = interval(P[2] - B[2]); assert q[1] > 0 and q[1] < .0005                     # settled, by less than the last printed digit
need(f"adding the rule to the listener gives only {f(q[0])} more, with an interval that ends at zero")
s = {(k[1], k[3]): np.mean(list(z.values())) for k, z in report.settings().items() if k[0] == "tuned" and k[4] == 2000 and k[5] in ((), (.002, 6000))}
own, same = s["P1", .002] - s["HP", .001], s["P1", .002] - s["HP", .002]; print("rule added, own steps / same step:", own, same)
need(f"ahead by {f(own - 1e-9)} with their own steps, and by {f(same - 1e-9)} with the same step"); assert .28 < (own - same) / own < .38; need("So about a third of that lead may be tuning.")

# section 5: control languages, rows and sentence
c = {a: t(a, 100, worlds=CONTROL) for a in ("L", "H", "P1")}
for name, a in (("written minutes only", "L"), ("hand rule", "H"), ("listener", "P1")): row(name, mean(c[a]), ", ".join(f"{z:.3f}" for z in c[a]))
d = c["P1"] - c["H"]; m, lo, hi = interval(d)
need(f"The listener’s average is lower by {f(m)}, against {f((H[1] - P[1]).mean())} in the main languages. With three languages that is "
     + word(d, "settled", "not settled") + f": the interval runs from {'-' if lo < 0 else ''}{f(lo)} to {'-' if hi < 0 else ''}{f(hi)}.")

# section 7
P8 = t("P8", 100); q = interval(P8 - P[1]); assert settled(P8 - P[1]) and q[0] > 0
need(f"In writing the stretches were worse, by {f(q[0])} edits per sound ({f(q[1])} to {f(q[2])})")
l = report.lost(); assert settled(l["P8"] - l["P1"]) and settled(l["P1"] - l["untrained"])
need(f"A lost sound is named rightly in {pct(l['P8'])} of 100 cases after stretches, in {pct(l['P1'])} after single frames, and in {pct(l['untrained'])} by a network that never listened",
     f"and nothing else, gets {pct(l['neighbours known'])}.")
eight = [np.mean(list(z.values())) for k, z in sorted(report.settings().items(), key=str) if k[1] == "P8" and k[5] in ((.002, 6000), (.004, 6000))]
one = [np.mean(list(z.values())) for k, z in sorted(report.settings().items(), key=str) if k[1] == "P1" and k[3] == .002 and k[4] == 2000 and k[5] in ((.002, 6000), (.004, 6000))]
assert all(e > o for e, o in zip(eight, one)); need(f"stretches lost at each: {f(eight[0])} against {f(one[0] + 1e-9)}, and {f(eight[1])} against {f(one[1])}")

# closing table, as whole rows
row("a choice: the hour with 4 written minutes, or 16 written minutes without it", "16 written minutes with the hand rule" if settled(B[1] - H[2]) else "not settled",
    f"{mean(H[2])} against {mean(B[1])} for rule and listener with 4")
assert abs(B[2].mean() - min(allmeans)) < 1e-12
row("an hour and 16 written minutes", "hand rule, listening, then learn", f"{mean(B[2])}, the lowest on this page; the lead over the listener alone is almost nothing ({f((P[2] - B[2]).mean())})")
row("speakers who differ little beyond throat and microphone", word(d, "listener", "not settled") + f": listener {mean(c['P1'])}, hand rule {mean(c['H'])}, in three languages", "both together were not run there")
row("little time for training", "hand rule, frozen listener, straight reader",
    f"{mean(R['HP'][1])} at four minutes; without the rule {mean(R['P1'][1])}, which " + word(R["P1"][1] - H[1], "loses to", "ties with") + f" the hand rule with a network that keeps learning ({mean(H[1])})")
assert all(settled(H[i] - L[i]) for i in range(3)); row("written minutes, no other tapes", "hand rule, then learn", "better than written minutes only at 1, 4 and 16 minutes")

# Readiness
assert all(settled(P[i] - L[i]) and settled(P[i] - H[i]) and (H[i] - P[i]).mean() < (L[i] - P[i]).mean() for i in range(3))
need("listening to an hour beat training on the written minutes alone, and it beat a hand rule against different throats, by less (where speakers had no personal way of saying single sounds, that lead was "
     + word(d, "settled", "not settled") + " in three languages).")
assert all(settled(B[i] - P[i]) and settled(B[i] - H[i]) for i in range(3)); need("Rule and listener together were best.")
need("Against sixteen written minutes with the hand rule, four minutes and the hour were " + word(B[1] - H[2], "not enough.", "level."))

print("MISSING" if bad else "all numbers found", bad); sys.exit(bool(bad))
