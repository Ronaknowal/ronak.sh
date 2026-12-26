"""python -B check_claims.py [page.txt] : lab models against Python; with the page's text also the numbers printed on the page."""
import json, os, re, subprocess, sys
sys.dont_write_bytecode = True      # this program only reads the repository
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); PAGE = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else None
CODE = os.path.abspath(os.path.join(HERE, "../../../../public/learn-code/masked-autoencoders")); sys.path.insert(0, CODE); os.chdir(CODE)
from blending import misses, photographs
from mats import GRAIN, LAMP, WEAVE, lamp_variance, make_mats, patches
v = json.loads(subprocess.run(["node", os.path.join(HERE, "check_labs.mjs")], capture_output=True, check=True, text=True).stdout)
photos, worst, count = {n: np.round(p * 255) for n, p in photographs(112).items()}, 0, 0
for b in v["blends"]:
    h = np.array(b["hidden"], bool).reshape(14, 14); assert abs(h.mean() - b["share"]) < 0.005, (b["kind"], h.mean())
    miss, grey = misses(photos[b["name"]][None], h, 8); worst = max(worst, abs(1 - miss[0] / grey[0] - b["gain"]))
    pad = np.pad(h, 1, constant_values=True); alone = h & pad[2:, 1:-1] & pad[:-2, 1:-1] & pad[1:-1, 2:] & pad[1:-1, :-2]; assert alone.sum() == b["alone"]; count += 1
print("blend lab against blending.py,", count, "states, largest difference", worst)
work = lambda n, T, d: n * (12 * T * d * d + 2 * T * T * d); worst = 0
for s, d, b in v["bills"]:
    t = 196 - int(np.floor(196 * s + 0.5)); e, dec, full = work(12, t, 768), work(d, 196, 512), work(12, 196, 768)
    worst = max(worst, abs(b["saved"] - (full + dec) / (e + dec)), abs(b["encoder"] - e / full), abs(b["pairs"] - t * t))
print("bill lab", worst)
m = make_mats(4000, 5); inside = lambda q: float((patches(q) - patches(q).mean(-1, keepdims=True)).var())
size = {False: dict(lamp=lamp_variance() / LAMP**2, weave=0.5, grain=1.0), True: dict(lamp=inside(m["lamp"]) / LAMP**2, weave=inside(m["weave"]) / WEAVE**2, grain=15 / 16)}; worst = 0
for l, w, g, e, q in v["pays"]:
    want = dict(lamp=size[e]["lamp"] * l * l, weave=size[e]["weave"] * w * w, grain=size[e]["grain"] * g * g)
    worst = max(worst, *(abs(q["part"][k] - want[k]) for k in want))
print("points lab, against 4,000 drawn mats", worst)
print("two answers", max(max(abs(q["tone"] - (1 - 2 * p)), abs(q["miss"] - (1 - (1 - 2 * p)**2)), abs(q["surprise"] + sum(z * np.log(z) for z in (p, 1 - p) if z > 0))) for p, q in v["two"]))
assert all(np.array_equal(np.argsort(s), b) for s, b in v["routes"]); print("route lab: way back is the inverse in", len(v["routes"]), "shuffles")
if not PAGE: sys.exit()

import report
page = re.sub(r"\s+", " ", open(PAGE, encoding="utf8").read().replace("−", "-").replace("\u00a0", " ")); bad = []
def need(*texts):
    bad.extend(t for t in texts if t not in page)
e, v, t = report.load(), report.rivals(), report.tuned(); at = lambda a, s, r=0.5, p="mats": np.array(e[a, p, r, s]["weave"]); f = lambda q: f"{q:.2f}".replace("-0.00", "0.00")
cell = lambda q: f"{q.mean():.2f} ({q.min():.2f} to {q.max():.2f})"
gap = lambda d: "%s (%s to %s)" % tuple(f(q) for q in report.interval(d))
words = lambda d: "(%s to %s)" % tuple(f(q) for q in report.interval(d)[1:])
for a in ("raw", "evened", "words-raw", "words-evened"): need(*[cell(at(a, s)) for s in (1000, 2000, 4000)])
lead = report.interval(at("evened", 1000) - at("raw", 1000)); need(f(lead[0]), f"from {f(lead[1])} to {f(lead[2])}", gap(at("evened", 4000) - at("raw", 4000)), f"{at('evened', 4000).mean():.3f} and {at('raw', 4000).mean():.3f}")
assert all(at("raw", 500)[i] < .6 and at("raw", 1000)[i] < .6 <= at("evened", 1000)[i] for i in range(10))
for k in ("raw", "evened"):
    need(words(at("words-" + k, 1000) - at(k, 1000)), gap(at("words-" + k, 4000) - at(k, 4000)))
    c = next(np.array(q["weave"]) for n, q in v.items() if n.startswith("counts-" + k)); need(f(c.mean()), f"{f((at('words-' + k, 1000) - c).mean())}", words(at("words-" + k, 1000) - c))
for n in ("pixels", "untrained", "frequencies"): need(f(np.mean(v[n]["weave"])), f(np.mean(v[n]["weave_many"])))
for p, floor in (("mats", "untrained"), ("no-lamp", "untrained-no-lamp"), ("evened", "untrained-evened")): need(f(np.mean(v[floor]["weave"])), *[f(at("copy", s, 0.5, p).mean()) for s in (1000, 2000, 4000)])
g = {p: at("copy", 1000, 0.5, p) - v[q]["weave"] for p, q in (("mats", "untrained"), ("no-lamp", "untrained-no-lamp"))}; need(gap(g["no-lamp"] - g["mats"]), f"{f(g['no-lamp'].mean())} without a lamp and {f(g['mats'].mean())}")
d = report.interval(at("evened", 1000, .25) - at("evened", 1000)); need(f"{f(d[0])}, from {f(d[1])} to {f(d[2])}", f"{f(at('raw', 1000, .75).mean())} after 1,000 steps and {f(at('raw', 4000, .75).mean())} after 4,000", f"{f(at('evened', 1000, .75).mean())} after 1,000 steps and {f(at('evened', 4000, .75).mean())} after 4,000")
for n, q in t.items():
    need(f(np.mean(q["probe"])) + f(np.mean(q["tuned"])))                # neighbours in the table
    if n != "scratch": need(("+" if np.mean(q["tuned"]) > np.mean(t["scratch"]["tuned"]) else "") + gap(np.subtract(q["tuned"], t["scratch"]["tuned"])))
rule = np.array(v["frequencies"]["weave"]); signed = lambda d: ("+" if np.mean(d) > 0 else "") + gap(d); first = {}
for a in ("words-evened", "evened", "words-raw", "raw", "copy"):
    first[a] = next((s for s in (500, 1000, 2000, 3000, 4000) if at(a, s).mean() > rule.mean()), None)
    need((f(at(a, 1000).mean()) + (f"{first[a]:,} steps" if first[a] else "not by 4,000") + signed(at(a, 4000) - rule)))          # one row of the table in section 10
print("first above the hand-made rule:", first)
d = report.interval(np.subtract(t["evened"]["tuned"], rule)); need(f"{f(d[0])}, from {f(d[1])} to {f(d[2])}", f"({f(at('words-evened', 500).mean())} against {f(rule.mean())})")
notes = open("data-provenance.md", encoding="utf8").read(); need(*[f(float(z)) for z in (".656", ".746", ".242", ".420", ".588", ".829", ".807")]); assert all(z in notes for z in ("| .242 | .420 | .656 |", "| .746 | .821 | .910 |", "| .613 | .743 | .829 |"))
def holes(a, s): r = json.load(open(next(p for p in report.RUNS.glob(f"holes_{a}_r0.5*_t{s}.json"))))["rows"]; return [round(100 * np.mean([z[k] for z in r])) for k in ("lamp", "weave")]
print("in the answers (lamp, weave):", {(a, s): holes(a, s) for a in ("raw", "evened") for s in (500, 1000, 4000)}); need(*[f"{q}%" for a, s in (("raw", 1000), ("raw", 4000), ("evened", 500)) for q in holes(a, s)], f"{holes('evened', 1000)[1]}%")
lamp = [np.mean(q["lamp"]) for (a, p, r, s), q in e.items() if p == "mats" and r == .5 and "lamp" in q]; print("lamp side, smallest and largest mean, half hidden:", min(lamp), max(lamp))
print("numbers missing from the page:", bad)
