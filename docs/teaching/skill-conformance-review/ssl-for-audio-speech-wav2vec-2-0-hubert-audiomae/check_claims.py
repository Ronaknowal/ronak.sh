"""python -B check_claims.py [page.txt] : lab models against Python; with the page's text also the numbers printed on the page. Only reads the repository."""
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

page = re.sub(r"\s+", " ", open(PAGE, encoding="utf8").read().replace("−", "-").replace("\u00a0", " ")); bad = []
def need(*texts): bad.extend(q for q in texts if q not in page)
f = lambda q: f"{abs(q):.3f}"; mean = lambda q: f"{q.mean():.3f}"
flat = page.replace(" ", ""); names = [("written minutes only", t, "L"), ("hand rule", t, "H"), ("listener", t, "P1"), ("hand rule and listener", t, "HP")]
names += [("straight reader " + n, r, a) for n, a in (("on spectra", "spectra"), ("after the hand rule", "hand rule"), ("on names", "names"), ("on names after the hand rule", "names hand"), ("on the frozen network, nothing heard", "untrained"), ("on the frozen listener", "P1"), ("on hand rule and frozen listener", "HP"))]
for name, get, a in names:
    line = name + "".join(mean(get(a, n)) if len(get(a, n)) else "not run" for n in N)
    if line.replace(" ", "") not in flat: bad.append(line)
L, H, P, B = ([t(a, n) for n in N] for a in ("L", "H", "P1", "HP"))
assert all((L[i] > H[i]).all() and (H[i] > P[i]).all() and P[i].mean() > B[i].mean() for i in range(3))
span = lambda a, b: (lambda q: f"{'+' if q[0] > 0 else '-'}{f(q[0])} ({'-' if q[1] < 0 else ''}{f(q[1])} to {f(q[2])})")(interval(a - b))
need(*[span(a, b) for a in (P[1], B[1]) for b in (L[2], H[2])])
q = interval(B[1] - H[2]); need(f"make {mean(H[2])} edits per sound against {mean(B[1])}, and that lead of {f(q[0])} has an interval from {f(q[1])} to {f(q[2])}", f"without the hour, make {100 * H[2].mean():.0f}.", f"{mean(B[2])}, the lowest"); assert all((P[i] > B[i]).all() for i in range(3))
need("{} with one minute, {} with four, {} with sixteen".format(*[f((H[i] - P[i]).mean()) for i in range(3)]), f"gives only {f((P[2] - B[2]).mean())} more")
P8 = t("P8", 100); q = interval(P8 - P[1]); need(f"by {f(q[0])} edits per sound ({f(q[1])} to {f(q[2])})")
l = report.lost(); need(f"rightly in {100 * l['P8'].mean():.0f} of 100", f"in {100 * l['P1'].mean():.0f} after single frames", f"in {100 * l['untrained'].mean():.0f} by a network", f"gets {100 * l['neighbours known'].mean():.0f}.")
c = {a: t(a, 100, worlds=CONTROL) for a in ("L", "H", "P1")}; need(*[", ".join(f"{z:.3f}" for z in q) for q in c.values()], *[mean(q) for q in c.values()], f"by {f((c['H'] - c['P1']).mean())} and not by {f((H[1] - P[1]).mean())}")
s = {(k[1], k[3]): np.mean(list(z.values())) for k, z in report.settings().items() if k[0] == "tuned" and k[4] == 2000 and k[5] in ((), (.002, 6000))}
own, same = s["P1", .002] - s["HP", .001], s["P1", .002] - s["HP", .002]; print("rule added, own steps / same step:", own, same); need(f"by {f(own - 1e-9)} with their own steps", f"by {f(same - 1e-9)} with the same step")
eight = [np.mean(list(z.values())) for k, z in sorted(report.settings().items(), key=str) if k[1] == "P8" and k[5] in ((.002, 6000), (.004, 6000))]; one = [np.mean(list(z.values())) for k, z in sorted(report.settings().items(), key=str) if k[1] == "P1" and k[3] == .002 and k[4] == 2000 and k[5] in ((.002, 6000), (.004, 6000))]
need(f"{f(eight[0])} against {f(one[0] + 1e-9)}, and {f(eight[1])} against {f(one[1])}")
need(*["{:.0f}".format(100 * q[1].mean() - 1e-9) for q in (L, H, P, B)]); need("14 mistakes in 100 sounds, not 23", "made 17", "made 12")
print("MISSING" if bad else "all numbers found", bad); sys.exit(bool(bad))
