"""python -B check_reads.py lab.json reads-folder : what the labs say on the page against the programs."""
import json, os, re, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../../public/learn-code/distributional-rl"))
from kiln import exact_law
load = lambda f: json.load(open(f, encoding="utf8")); num = lambda t: float(t.replace("−", "-"))
d, F = load(sys.argv[1]), sys.argv[2] + "/reads-1280-16-"
fit = {(q, m): v for q, m, *v in d["fit"]}; n = bad = 0
def tell(ok, st, t):
    global n, bad
    n += 1
    if not ok: bad += 1; print(st, t)
for st, t in load(F + "a.json")["#drl-fit-lab"]:
    want = fit[tuple(map(float, st.split(",")))]; b = want[2]
    x = [num(a) for a in re.search(r"Mean at raw: ([−\d.]+) .*law: ([\d.]+)\. .*worth ([\d.]+) and", t).groups()]
    tell(all(abs(a - c) <= .0051 for a, c in zip(x, want)) and ("tied" in t if abs(b - 3) < 1e-6 else ("takes bold" in t) == (b > 3)), st, t)
print("fit readouts", n, "wrong", bad); n = bad = 0
z = exact_law(lambda k: 1)
for st, t in load(F + "b.json")["#drl-level-lab"]:
    if "walk" in st: continue
    tau, x = map(float, st.split(",")); lo, at = z[1][z[0] < x - 1e-9].sum(), z[1][z[0] <= x + 1e-9].sum()
    s = num(re.search(r"atom: ([\d.]+)\. Up", t).group(1))
    tell(abs(s - lo) < .0006 and ("moves " + ("up" if tau > lo else "down") in t or ("stands on" in t and lo <= tau <= at) or ("stays" in t and abs(tau - lo) < .0006)), st, t)
print("level readouts", n, "wrong", bad); n = bad = 0
plan = {(c, p): v for c, p, *v in d["plan"]}
for st, t in load(F + "c.json")["#drl-plan-lab"]:
    v, g, b, f = plan[tuple(map(float, st.split(",")))]; x = num(re.search(r"averages ([−\d.]+) from", t).group(1))
    apart = [("5 or more" if k == 5 else str(k)) for k, a in enumerate(g) if "either" not in (a, f) and a != f]
    said = re.search(r"part after (.*?) cracks?\.", t); said = re.split(r", | and ", said.group(1)) if said else []
    tell(abs(x - v) <= .0051 and said == apart, st, t)
print("plan readouts", n, "wrong", bad)
