"""python -B check_numbers.py : numbers on the page and in the practice against the programs and formulas. "fresh" also runs the quick programs again."""
import math, os, re, subprocess, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "../../../.."))
page = open(ROOT + "/src/learn/data/topics/rl-representation.jsx", encoding="utf8").read().replace("−", "-")
os.chdir(ROOT + "/public/learn-code/rl-representation"); sys.path.insert(0, os.getcwd())
import changes as C, keeps as K, pond as P, report as R
bad = n = 0
def has(*texts):
    global bad, n
    for t in texts:
        n += 1
        if t not in page: bad += 1; print("NOT ON THE PAGE:", t)
f = lambda x: f"{x:.2f}"; s = lambda x: f"{x:+.2f}"; W = R.with_interval; col = R.column
br = lambda text, a, b, c: f"{text}{s(a)} [{s(b)}, {s(c)}]"; mid = lambda *a: f(W(col(*a))[0])
if "fresh" in sys.argv:
    for name, args in [(x, [x + ".py"]) for x in ("pond", "changes", "keeps", "views", "memory_table", "report")] + [("report-tune", ["report.py", "tune"])]:
        new = subprocess.run([sys.executable, "-B", *args], capture_output=True, text=True, encoding="utf8", env=dict(os.environ, PYTHONIOENCODING="utf-8"), check=True).stdout
        old = open((name if name == "report-tune" else name + ".py") + ".stdout.txt", encoding="utf8").read(); n += 1
        same = new.split() == old.split(); bad += not same; print(name, "equal to a new run" if same else "DIFFERS")
# sections 1 to 3
has("0.95^2=0.9025", "one lost step: 0.8145", "0.890 on average", "Random buttons reach 0.322", "in 41.7% of all pictures", "0.37 if a tie", "and 0.57 if it", "from 0.37 to 0.58")
assert round(P.V[P.STARTS].mean(), 3) == .89 and round(P.BEST[P.STARTS].mean(), 3) == .417 and 9 * 9 * 3 == 243
q = C.values_with_stream(.3); has("is worth 0.927", "to the left 0.865", "0.133", "64% of cases", "in 20% of cases", "up to 4 in 40%", "hides one of the two in 33%", "become 5,400")
# sections 5, 6
x = np.exp([1.8, .4, 2.0]); has(f"={-math.log(x[0]/x.sum()):.3f}", "0.903, 0.903 and 0.286", "average 0.697", f"\\\\log 3={math.log(3):.3f}")
for k in (1, 25, 64, 600): has(f"'{k}', '{K.least_loss(k):.2f}'")
assert K.least_loss(16) > K.least_loss(25) > K.least_loss(32)
has("0.70 with one view, 0.50 with two, 0.35 with four", "stays about 1.03 too high", "only reach 0.50 instead of 0.35")
# section 7
arms = ["true state", "untrained", "plain", "shift", "shift, batch 64", "DrQ", R.matching_arm(), "mirror", "mirror and exchange"]
assert R.matching_arm().endswith("0.1")
v = {a: mid("stored", a) for a in arms}; pair = lambda st, a, b, w="last": W(col(st, a, w) - col(st, b, w))
print(v)
a, b, c = pair("stored", "shift", "plain"); has(f"{v['shift']} against {v['plain']} for the plain", br("a difference of ", a, b, c))
has(f"the score is {v['mirror and exchange']}, with false labels {v['mirror']}", br("a difference of ", *pair("stored", "mirror and exchange", "mirror")), br("no change at all: ", *pair("stored", "mirror", "plain")))
a, b, c = pair("stored", "DrQ", "shift"); has(f"DrQ stands at {v['DrQ']}", br("one shift is ", a, b, c), br("this arm is ", *pair("stored", "DrQ", "shift, batch 64")), br("beats it, by ", *pair("stored", "shift, batch 64", "true state")), f"reaches {v['shift, batch 64']}")
assert R.verdict(col("stored", "DrQ") - col("stored", "shift, batch 64")) == "not settled"
has("learner loses " + br("", *W(col("stored", "shift", "moved_camera") - col("stored", "shift"))).lstrip("-"), f"true state reaches only {v['true state']}", f"stays at {v['untrained']}")
g = col("stored", "plain", "guess_unseen").mean(); r = lambda a: f"{100*W(col('stored', a, 'right_unseen'))[0]:.0f}%"; u = col("stored", "plain", "unseen")
has(f"right in {100*g:.0f}% of these pictures, the plain learner in {r('plain')}, the shifted one in {r('shift')}", f"arm is right in {r(R.matching_arm())}", f"the {u.min():.0f} to {u.max():.0f} pictures")
a, b, c = pair("playing", "shift", "plain"); has(f"{mid('playing','shift')} against {mid('playing','plain')}, " + br("a difference of ", a, b, c))
a, b, c = pair("playing", "shift", "plain", "speed"); has(br("changes by ", a, b, c))
third = lambda arm: f(R.middle(np.array([x["checks"][2] for x in R.load("final", "playing", arm)]))); has(f"stand at {third('shift')} and the plain ones at {third('plain')}")
for st, name in (("stored-500", "500"), ("stored", "1,000"), ("stored-3000", "3,000")):
    a, b, c = pair(st, "shift", "plain"); has(f"['{name}', '{mid(st,'plain')}', '{mid(st,'shift')}', '{s(a)} [{s(b)}, {s(c)}]']")
cross = lambda x, y: W(col(*x) - col(*y))
has(br("with 1,000: ", *cross(("stored-500", "shift"), ("stored", "plain"))), br("not settled: ", *cross(("stored", "shift"), ("stored-3000", "plain"))))
has("0.003 was chosen for the plain", "right in 75% of all pictures", "about 0.15 of the best")
step = lambda st, a: R.load("final", st, a)[0]["step_size"]
assert [a for a in arms if step("stored", a) == .003] == ["plain", "shift, batch 64", R.matching_arm()] and step("playing", "plain") == .001 and step("playing", "shift") == .003
assert all(max((np.mean([r["checks"][-1] for r in R.load("tune", st, a) if r["step_size"] == z]), -z) for z in (.001, .003, .01))[1] != -.01 and min((np.mean([r["checks"][-1] for r in R.load("tune", st, a) if r["step_size"] == z]), z) for z in (.001, .003, .01))[1] == .01 for st, x in (("stored", arms), ("playing", ["true state", "plain", "shift"])) for a in x)
m = col("stored", "mirror", "unseen"); has(f"leaves {m.min():.0f} to {m.max():.0f}")
after = lambda a: col("stored", a, phase="after"); small = R.matching_arm(R.FIRST_WEIGHTS + R.SMALL_WEIGHTS)
has(br("", *W(after(small) - after("shift"))), f"{f(W(after(small))[0])} against {f(W(after('shift'))[0])}", br("", *pair("stored", R.matching_arm(), "shift")))
base = col("swap", "plain")
for name, y in (("untrained", col("stored", "untrained")), ("shift", col("swap", "shift")), ("mirror, exchanged", col("swap", "mirror and exchange"))):
    a, b, c = W(y - base); has(f"['{name}', '{f(W(y)[0])}', '{s(a)} [{s(b)}, {s(c)}]'".replace("-0.00]", "0.00]"))
has(f"head reaches {mid('swap','shift')}, with the plain one's {mid('swap','plain')}".replace("'s", "’s"))
# section 9 and the end
has(f"falls from {v['plain']} to {mid('stored','plain','moved_camera')}, the shifted one from {v['shift']} to {mid('stored','shift','moved_camera')}", f"{mid('playing','plain','moved_camera')} against {mid('playing','shift','moved_camera')}")
has(f"from {v['plain']} to {v['shift']}.", f"{mid('playing','shift','speed')} against {mid('playing','plain','speed')} on average")
if os.path.exists("loss_sizes.py.stdout.txt"): print(open("loss_sizes.py.stdout.txt").read())
# practice
assert abs(.9 - .9**3 - .171) < 1e-12; has("0.9^3=0.729", "wrong by 0.171", "from -3 to 5 pixels", "between -4 and 4")
assert 730 > 541.4 and 215.1 > 172.1 and 442.6 > 422.1 and 471.5 < 563.4 and 569.8 < 654.4
print(n, "checked,", bad, "bad")
