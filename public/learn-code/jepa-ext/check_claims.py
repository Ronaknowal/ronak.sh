"""Checks every measured number on the page against the saved runs. Writes nothing into the repository.

Each claim is a piece of the page's text with the number recomputed from the raw runs and
formatted once; the piece must appear on the page exactly. Bounds ("within", "at most",
"below") are checked on the unrounded values. Also checks that the page's results file is
exactly what make_results.py writes from the runs.
usage: python check_claims.py        (exit 1 if anything fails)
"""
import sys, os, json, io, tempfile, contextlib, importlib
import numpy as np

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.abspath(__file__)); RUNS = os.path.join(HERE, "runs")
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
PAGE = open(os.path.join(ROOT, "src", "learn", "data", "topics", "jepa-ext.jsx"), encoding="utf-8").read()
sys.path.insert(0, HERE)
fails = 0


def ok(name, cond):
    global fails
    fails += not cond
    print(f"{'pass' if cond else 'FAIL'}  {name}")


def text(piece):
    ok(f"on the page: {piece[:110]}", piece in PAGE)


f3 = lambda v: f"{v:.3f}"; f4 = lambda v: f"{v:.4f}"
sg = lambda v, d: (f"+{v:.{d}f}" if v >= 0 else f"−{-v:.{d}f}")
ivs = lambda iv, d: f"[{sg(iv['lo'], d)}, {sg(iv['hi'], d)}]"

# ---- recompute the summary from the raw runs, into a temporary folder
report = importlib.import_module("report")
tmp = tempfile.mkdtemp()
with contextlib.redirect_stdout(io.StringIO()):
    report.main(RUNS, os.path.join(tmp, "summary.json"))
S = json.load(open(os.path.join(tmp, "summary.json")))
med = lambda h, a: float(np.median(S["rms"][h][a]))
mn = lambda h, a: float(min(S["rms"][h][a])); mx = lambda h, a: float(max(S["rms"][h][a]))
SIZE2, HAND = "objective's best, size 2", "hand-made, distance to goal"

# ---- the results file the page reads
mr = importlib.import_module("make_results")
saved = open(mr.OUT, encoding="utf-8").read(); mr.OUT = os.path.join(tmp, "r.js")
with contextlib.redirect_stdout(io.StringIO()):
    mr.main(RUNS)
ok("jepa-ext-results.js is exactly what make_results.py writes from the runs", open(mr.OUT, encoding="utf-8").read() == saved)

# ---- opening
d = S["L4"]["draught"]
text(f"(median miss {f3(med('draught', HAND))} against {f3(med('draught', 'true simulator'))} in the draught)")
ok("hand-made minus true simulator: whole interval below 0.03 (unrounded)", d["hand-made minus true simulator"]["hi"] < 0.03 and d["hand-made minus true simulator"]["lo"] > -0.03)
text(f"plan as well as those two numbers ({f3(med('draught', 'raw readings, as they are'))})")
ok("raw minus hand-made within +/- 0.03", -0.03 <= d["raw minus hand-made"]["lo"] and d["raw minus hand-made"]["hi"] <= 0.03)
text(f"is level with them ({f3(med('draught', 'reflex, four dials, polished'))}, within 0.03)")
ok("reflex minus hand-made within +/- 0.03", -0.03 <= d["polished reflex minus hand-made"]["lo"] and d["polished reflex minus hand-made"]["hi"] <= 0.03)
text(f"misses by <strong>{f3(med('draught', SIZE2))}</strong>")
text(f"that one plans at {f3(med('draught', chr(108) + 'ocal search' + chr(39) + 's other ending'))}")
ok("every draughty seed's other ending keeps trolley and claw", all(x["keeps"] == "trolley+claw" for x in S["learned"]["draught"]["local search's other ending"]))

# ---- section 3 and lab 1
sub = json.load(open(os.path.join(RUNS, "subsets.json")))
text(f"miss by a median of {f3(med('draught', 'hand-made, cost on the claw'))} in the draught; the same numbers with the energy as distance to the goal’s two numbers miss by {f3(med('draught', HAND))}")
text(f"(unexplained ten steps ahead {sub['draught']['trolley']['ten_steps']:.5f})")
text(f"misses by {f3(sub['draught']['trolley']['rms'])} in the draught and {f3(sub['calm']['trolley']['rms'])} in the calm hall")
text(f"its error one step ahead is small ({sub['draught']['claw']['one_step']:.5f} in the draught, {sub['calm']['claw']['one_step']:.5f} in the calm hall")
text(f"ten steps ahead it leaves {sub['draught']['claw']['ten_steps']:.2f} unexplained, and its plans miss by {f3(sub['draught']['claw']['rms'])} and {f3(sub['calm']['claw']['rms'])}")
ok("lab 1: every kept set with the claw has a 10-step error under 0.05 only if it also has the trolley",
   all((v["ten_steps"] < 0.05) == ("trolley" in k or k == "lamp") for h in sub for k, v in sub[h].items()))

# ---- section 4
gap = max(abs(l / p - 1) for h in ("draught", "calm") for l, p in zip(S["loss"][h], S["predicted"][h]))
text(f"lay within <strong>{100 * gap:.2f}%</strong> of this prediction")
for h, col in (("calm", 1), ("draught", 2)):
    sh = S["shares"][h]
    lo, hi = min(x["claw"] for x in sh), max(x["claw"] for x in sh)
    piece = f"{lo:.5f} to {hi:.5f}" if h == "calm" else f"{lo:.4f} to {hi:.4f}"
    text(f"'{piece}'")
lamp = [x["lamp"] for h in ("draught", "calm") for x in S["shares"][h]]
text(f"'{min(lamp):.4f} to {max(lamp):.4f}', '{min(lamp):.4f} to {max(lamp):.4f}'")
text(f"['trolley', '{max(x['trolley'] for x in S['shares']['calm']):.5f}', '{max(x['trolley'] for x in S['shares']['draught']):.5f}']")
ok("draught: best size 2 keeps trolley and lamp in 10 of 10; calm: trolley and claw in 10 of 10",
   S["keeps"]["draught"] == ["trolley+lamp"] * 10 and S["keeps"]["calm"] == ["trolley+claw"] * 10)
text(f"(claw readout median {S['L1']['claw_median']:.4f}, below 0.1 in all ten)")
ok("claw readout below 0.1 in all ten draughty seeds (unrounded)", max(S["L1"]["claw"]) < 0.1)
text(f"<strong>trolley and claw in 10 of 10 calm seeds</strong> (claw readout {S['L2']['claw_median']:.4f})")
text(f"with the lamp above, the claw was kept in {S['L2b']['above_count']['count']} of 10; with the lamp below, in {S['L2b']['below_count']['count']} of 10")
L1b = S["L1b"]
text(f"<strong>{L1b['total']['draught']} of 200</strong> starts in the draught and <strong>{L1b['total']['calm']} of 200</strong>")
text(f"is {sg(L1b['diff']['mean'], 3)} {ivs(L1b['diff'], 3)} (the mean over the ten seeds")
text("“settled” means the interval leaves out 0), so the draught moves a local search a little, and settled")
ok("L1b interval excludes 0", L1b["diff"]["lo"] > 0)
lb = [x for x in S["loss"]["draught"]]; lo_ = [x for x in S["other_loss"]["draught"]]
text(f"({min(lb):.4f} to {max(lb):.4f} for trolley and lamp against {min(lo_):.4f} to {max(lo_):.4f} for trolley and claw in the draught)")
ok("calm: encoder chosen without the push keeps trolley and lamp in 10 of 10", all(x["keeps"] == "trolley+lamp" for x in S["learned"]["calm"]["size 2, encoder chosen without the push"]))
text(f"(10 of 10) and misses by {f3(med('calm', 'size 2, encoder chosen without the push'))} there")

# ---- section 5 table
rows = [("true simulator", "true simulator", None), ("hand-made pair, cost on the claw", "hand-made, cost on the claw", 1),
        ("hand-made pair, distance to the goal’s two numbers", HAND, 1), ("raw readings, as they are", "raw readings, as they are", 1),
        ("tuned reflex, four dials", "reflex, four dials, polished", 1), ("push-towards reflex (gain 0.2)", "reflex: push towards the goal", 1),
        ("objective’s best, size 1 (the trolley)", "objective's best, size 1", 1), ("objective’s best, size 2", SIZE2, 1),
        ("local search’s other ending, size 2", "local search's other ending", 1), ("size 2, encoder chosen without the push", "size 2, encoder chosen without the push", 1),
        ("all whitened directions, nothing chosen", "all whitened directions", 1), ("the same, distance in the cells’ units", "all whitened directions, distance in the cells' units", 1)]
for label, arm, calm in rows:
    cell = lambda h: f"{f3(med(h, arm))} ({f3(mn(h, arm))}, {f3(mx(h, arm))})"
    if calm is None:
        text(f"['{label}', 'the state and the equations', '{cell('draught')}', '{f3(med('calm', arm))}']")
    else:
        i = PAGE.find(f"['{label}',"); seg = PAGE[i:PAGE.find("]", i)]
        ok(f"table row {label}: {cell('draught')} | {cell('calm')}", i >= 0 and f"'{cell('draught')}'" in seg and f"'{cell('calm')}'" in seg)
text(f"'{f3(med('draught', 'raw readings, each cell scaled to spread 1'))} ({f3(mn('draught', 'raw readings, each cell scaled to spread 1'))}, {f3(mx('draught', 'raw readings, each cell scaled to spread 1'))})'")
text(f"'{S['floor']['draught']:.4f}', '0'")
text(f"['joystick untouched', '—', '{f3(med('draught', 'joystick untouched'))}', '{f3(med('calm', 'joystick untouched'))}']")

# ---- section 5 prose
L1 = S["L1"]["diff"]
text(f"median {sg(L1['median'], 3)}, mean {sg(L1['mean'], 3)} {ivs(L1, 3)}, above +0.20 on every seed")
ok("L1 above 0.20 on every seed (unrounded)", min(L1["each"]) > 0.20)
pt = d["push-towards reflex minus best size 2"]
ok("push-towards reflex ahead of the best size 2 on every seed", max(pt["each"]) < 0)
text(f"on every seed (by a median of {-pt['median']:.3f})")
text(f"in the calm hall is {sg(S['L2']['calm_diff']['mean'], 4)} {ivs(S['L2']['calm_diff'], 4)}, and draught minus calm is {sg(S['L2']['diff']['mean'], 3)} {ivs(S['L2']['diff'], 3)}")
h_t = d["hand-made minus true simulator"]
text(f"The hand-made pair is {h_t['mean']:.3f} {ivs(h_t, 3)} behind the true simulator")
c_t = d["hand-made (cost on the claw) minus true simulator"]
text(f"it is level, {sg(c_t['mean'], 4)} {ivs(c_t, 4)})")
r_h = d["raw minus hand-made"]; text(f"({sg(r_h['mean'], 4)} {ivs(r_h, 4)}, within ±0.03)")
rf = d["polished reflex minus hand-made"]; text(f"the tuned reflex is {rf['mean']:.3f} {ivs(rf, 3)} behind the pair")
rt = d["polished reflex minus true simulator"]; text(f"and {rt['mean']:.3f} {ivs(rt, 3)} behind the true simulator")
ok("reflex minus true simulator: interval NOT within 0.03, so 'level with the true simulator' is never written", rt["hi"] > 0.03 and "reflex is level with the true" not in PAGE)
cr = S["L4"]["calm"]["polished reflex minus hand-made"]; text(f"(−{-cr['mean']:.4f} {ivs(cr, 4)})")
text(f"The true simulator stands {S['L0']['true_minus_floor']['median']:.3f} above the floor (median)")
big = S["L0"]["big_minus_small"]; text(f"moved it by {', '.join(sg(v, 4) for v in big[:2])} and {sg(big[2], 4)} on three seeds")
oe = d["local search's other ending minus hand-made"]; so = d["best size 2 minus local search's other ending"]
text(f"its plans miss by {f3(med('draught', chr(108) + 'ocal search' + chr(39) + 's other ending'))}, {oe['mean']:.3f} {ivs(oe, 3)} behind the hand-made pair and {so['mean']:.3f} {ivs(so, 3)} ahead")
ratio = np.median(S["other_loss"]["draught"]) / np.median(S["loss"]["draught"])
ok(f"other ending's loss is about four times the best ({ratio:.2f})", 3.5 < ratio < 4.5)
aw = d["all whitened minus raw"]; text(f"({sg(aw['mean'], 3)} {ivs(aw, 3)} behind them)")
cu = d["all whitened in the cells' units minus raw"]; text(f"level with the raw readings ({sg(cu['mean'], 4)} {ivs(cu, 4)})")
s21 = d["best size 2 minus best size 1"]; text(f"and plans worse: {sg(s21['mean'], 3)} {ivs(s21, 3)}")
c = S["L4c"]
text(f"The cut lowers the miss by {c['size2_minus_cut']['mean']:.3f} {ivs(c['size2_minus_cut'], 3)}")
text(f"level with the trolley alone ({sg(c['cut_minus_size1']['mean'], 4)} {ivs(c['cut_minus_size1'], 4)})")
ok("L4c: both parts hold", c["size2_minus_cut"]["lo"] > 0 and c["cut_minus_size1"]["lo"] <= 0 <= c["cut_minus_size1"]["hi"])
text(f"({sg(c['cells_units_minus_size1']['mean'], 3)} {ivs(c['cells_units_minus_size1'], 3)} behind size 1)")
text(f"({sg(c['goal_at_drop_minus_size1']['mean'], 3)} {ivs(c['goal_at_drop_minus_size1'], 3)})")
lr = S["lamp_row"]; speed = [abs(v) for r in lr for v in (r["on_other_now"], r["on_other_before"])]; push = max(abs(r["on_push"]) for r in lr)
ok(f"lamp terms on the speed between 0.007 and 0.095 ({min(speed):.4f} to {max(speed):.4f}); on the push at most 0.009 ({push:.4f})", min(speed) >= 0.007 and max(speed) <= 0.095 and push <= 0.009)
ok("with opposite signs on the trolley's two places in every seed", all(r["on_other_now"] * r["on_other_before"] < 0 for r in lr))

# ---- section 6
L = S["learned"]["draught"]; m = lambda a, k: float(np.median([x[k] for x in L[a]]))
text(f"['own forecast error, one step ahead (average alone: 1)', '{m(SIZE2, 'one_step'):.5f}', '{m('all whitened directions', 'one_step'):.5f}']")
text(f"['own forecast error, ten steps ahead', '{m(SIZE2, 'ten_steps'):.4f}', '{m('all whitened directions', 'ten_steps'):.4f}']")
L3 = S["L3"]["draught"]
text(f"'{sg(L3['size2_last']['median'], 4)}', '{sg(L3['white_last']['median'], 4)}'")
text(f"'{sg(L3['size2_first']['median'], 3)}', '{sg(L3['white_first']['median'], 3)}'")
cr_ = lambda a: float(np.median([x["reads"]["claw"] for x in L[a]]))
text(f"'{cr_(SIZE2):.4f}', '{cr_('all whitened directions'):.4f}'")
text(f"['miss measured on the real claw', '{f3(med('draught', SIZE2))}', '{f3(med('draught', 'all whitened directions'))}']")
text(f"differ by {sg(L3['size2_last']['median'], 4)}, against {sg(L3['white_last']['median'], 4)} for all three directions")
text(f"the paired difference is {sg(L3['diff_last']['mean'], 3)} {ivs(L3['diff_last'], 3)} under the last promise and {sg(L3['diff_first']['mean'], 3)} {ivs(L3['diff_first'], 3)} under the first plan’s promise, settled both times")
ok("L3 failed as printed: the paired differences exclude 0", L3["diff_last"]["lo"] > 0 and L3["diff_first"]["lo"] > 0 and not L3["passes"])
pp = (np.mean(L3["per_play_size2"]), np.mean(L3["per_play_white"]))
ok(f"gap within a single play about 0.10 for both ({pp[0]:.3f}, {pp[1]:.3f})", all(0.095 <= v <= 0.11 for v in pp))
ok("first promise off by about 0.05 for both", all(0.04 <= -L3[k]["median"] <= 0.06 for k in ("size2_first", "white_first")))
ex = json.load(open(os.path.join(RUNS, "extras.json")))
pb = lambda b, k: [ex[f"pullback_{b}_{s}"][k] for s in (9101, 9102, 9103)]
ok(f"pull-back: claw readout at most 0.0214 ({max(v for b in ('0.0', '0.05', '0.2') for v in pb(b, 'claw_readout')):.5f})", max(v for b in ("0.0", "0.05", "0.2") for v in pb(b, "claw_readout")) <= 0.0214)
ok("pull-back: size 2 keeps trolley and lamp at every strength", all(v == "trolley+lamp" for b in ("0.0", "0.05", "0.2") for v in pb(b, "keeps")))
text(f"{min(pb('0.0', 'trolley_ten')):.5f} to {max(pb('0.0', 'trolley_ten')):.5f} without the pull, {min(pb('0.05', 'trolley_ten')):.4f} to {max(pb('0.05', 'trolley_ten')):.4f} at strength 0.05, and {min(pb('0.2', 'trolley_ten')):.3f} to {max(pb('0.2', 'trolley_ten')):.3f} at strength 0.2")
one = [v for b in ("0.0", "0.05", "0.2") for v in pb(b, "trolley_one")]
text(f"one step ahead only {min(one):.5f} to {max(one):.5f}")

# ---- section 10 and practice 6
sharp = json.load(open(os.path.join(RUNS, "sharp.json")))
for label, arm in (("true simulator", "true simulator"), ("a person’s two numbers (centre of brightness)", "a person's two numbers"),
                   ("learned, size 2", "learned, size 2"), ("learned, size 3", "learned, size 3"), ("learned, size 4", "learned, size 4"),
                   ("straight line on the pixels", "straight line on the pixels"), ("joystick untouched", "joystick untouched")):
    text(f"'{' / '.join(f3(sharp[s]['arms'][arm]['rms']) for s in ('9101', '9102', '9103'))}'")
ok("sharp: 28 whitened directions on every seed", all(sharp[s]["directions"] == 28 for s in sharp))
ro = max(sharp[s]["arms"][f"learned, size {k}"]["claw_offset_readout"] for s in sharp for k in (2, 3, 4))
ok(f"sharp: claw readout below 0.03 ({ro:.4f})", ro < 0.03); text("(readout below 0.03)")
px = [sharp[s]["arms"]["straight line on the pixels"]["rms"] for s in sharp]; un = [sharp[s]["arms"]["joystick untouched"]["rms"] for s in sharp]
text(f"missed by {min(px):.1f} to {max(px):.1f}, against {min(un):.1f} to {max(un):.1f} for not touching")
pg = ex["practice_grainy_claw_9101"]
text(f"it became {pg['shares']['claw']:.4f}, far above the lamp’s {pg['shares']['lamp']:.4f}")
text(f"(trolley and lamp; claw readout {pg['reads']['claw']:.4f})")
ok("practice 6's answer appears only in its answer", PAGE.count(f"{pg['shares']['claw']:.4f}") == 1)

# ---- added after closure round 1
import claw
fl_ = claw.floor(0.08); fac = [float(claw.CLAW @ np.linalg.matrix_power(claw.A, j) @ claw.GUST) for j in range(4)]
dead = float(np.sqrt(sum(v * v for v in fac)))
text(f"so the floor is 0.08 × √(1 + 1.6²) = {fl_:.3f}")
ok("floor factors are 1 and 1.6", abs(fac[0] - 1) < 1e-12 and abs(fac[1] - 1.6) < 1e-12)
text(f"1, 1.6, {fac[2]:.2f} and {fac[3]:.3f}. The floor is the square root of the sum of their squares, {dead:.3f} times the gust’s spread ({0.08 * dead:.3f} at spread 0.08, against {fl_:.3f}")
ok("test_claw.stdout.txt prints the same dead-joystick floor", f"floor {dead:.4f}" in open(os.path.join(HERE, "test_claw.stdout.txt"), encoding="utf-8").read())
text("mean ± 2.262 × spread / √10")
ok("t(0.975, 9) rounds to 2.262", abs(report.T975 - 2.262) < 0.0005)
cl = S["L3"]["calm"]["diff_first"]
text(f"the line failed too under the first plan’s promise ({sg(cl['mean'], 3)} {ivs(cl, 3)})")
ok("calm L3 fails, first promise interval excludes 0", cl["lo"] > 0 and not S["L3"]["calm"]["passes"])
text(f"missed by {f3(med('draught', chr(108) + 'ocal search' + chr(39) + 's other ending'))} against {f3(med('draught', SIZE2))} for the objective’s best, {oe['mean']:.3f} behind the hand-made pair")
text(f"planned {oe['mean']:.3f} behind the hand-made pair and far ahead")
text(f"the worse-loss description that keeps the claw planned at {f3(med('draught', chr(108) + 'ocal search' + chr(39) + 's other ending'))}")
ok("the page's data file no longer carries practice 6's shares", "practiceGrainy" not in saved and f"{pg['shares']['claw']:.4f}" not in saved)

# ---- ratios and closing
r4 = med("draught", SIZE2) / med("draught", HAND)
ok(f"'about four times as much' ({r4:.2f})", 3.5 < r4 < 4.5)
# words of how the page was made, local paths, and wordings the page must avoid (spelled in pieces so this file holds none of them)
for i, word in enumerate(("re" + "view", "coordi" + "nator", "ver" + "sion", "Us" + "ers", "App" + "Data", "the learner drops " + "the claw", "fore" + "tell", "closed" + "-form")):
    ok(f"the page avoids listed word {i + 1}", word.lower() not in PAGE.lower())
print(f"\n{'all claims hold' if not fails else f'{fails} FAILED'}")
sys.exit(1 if fails else 0)
