"""python -B check_claims.py : compares the numbers on the page with the saved results. Each line names what the number means."""
import glob, hashlib, json, os, re
import numpy as np
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../.."))
P = "public/learn-code/maml/"
read = lambda p: open(p, encoding="utf-8").read()
page = read("src/learn/data/topics/maml.jsx"); r = json.load(open(P + "results.json")); w = json.load(open(P + "second_world.json")); s = json.load(open(P + "settings.json"))
flat = re.sub(r"\s+", " ", page).replace("−", "-"); n = 0
def has(text, what, times=None):
    global n; n += 1; c = flat.count(text); assert c and (times is None or c == times), (what, text, c)
f3 = lambda v: f"{v:.3f}"; T = r["table"]; mean = lambda k: float(np.mean(T[k]["mean"])); cap = lambda k: sum(T[k]["capped"]); D = r["difference"]; iv = lambda v: f"{v[0]:.3f} to {v[1]:.3f}"
# the frozen program
for f, h in (("sine_tasks.py", "85df90875d1d28720cf31999053509d2a28676d5143027bba47fc9d6d54aafc2"), ("test_sine_tasks.py", "6283d186702eb063ac389fe71324e6e282449e9a63b946094b4d916759af212a")):
    assert hashlib.sha256(open(P + f, "rb").read()).hexdigest() == h, f
# printed output on the page is the saved output
norm = lambda t: re.sub(r"\s+", " ", t).strip()
for f in ("dial.stdout.txt", "maml_torch_func.stdout.txt"): has(norm(read(P + f)), f, 1)
# table of learners
for a, name in (("maml", "MAML"), ("first", "first-order"), ("joint", "joint training"), ("scratch", "from scratch")):
    has("['" + name + "', " + ", ".join("'" + f3(mean(f"{a},{K},{t}")) + "'" for K in (5, 10) for t in (1, 10, 1000)) + "]", "row " + a, 1)
for K in ("5", "10"): assert set(s["trained"]["maml"]["alpha"][K].values()) == {0.01}
has(f"in {cap('maml,5,10')} of 6,000 cases for MAML and {cap('joint,5,10')} for joint training", "capped, 5 points, 10 steps")
assert max(cap(f"{a},{K},{t}") for a in ("maml", "first", "joint") for K in (5, 10) for t in (0, 1, 5, 10, 100, 1000)) <= 60, "more than 1% capped: lead with the median"
m = D["maml-joint,10,5"]; has(f"The difference is {f3(m['mean'])}; its 95% interval over runs is {iv(m['over_runs'])}, and over tasks {iv(m['over_tasks'])}", "main question")
assert m["over_runs"][1] < 0 and m["over_tasks"][1] < 0 and mean("maml,5,10") < mean("joint,5,10") / 2
for K in (5, 10): assert D[f"maml-joint,1000,{K}"]["over_runs"][1] < 0, "1,000 steps: joint training behind"
m = D["maml-first,10,5"]; has(f"(difference {f3(m['mean'])}, interval over runs {iv(m['over_runs'])})", "first-order"); assert m["over_runs"][1] < 0
# rivals
for name, k in (("smooth curve", "smooth"),): has(f"'{f3(mean(k + ',5'))}', '{f3(mean(k + ',10'))}'", k)
for c in (100, 1000, 10000): has(f"'{c:,}', '{f3(mean(f'curves{c},5'))}', '{f3(mean(f'curves{c},10'))}'", f"curves {c}")
assert all(T[f"curves{c},{K}"]["curves"] == 2 for c in (100, 1000, 10000) for K in (5, 10))
for K in (5, 10): assert min(D[f"maml-curves1000,10,{K}"][o][0] for o in ("over_runs", "over_tasks")) > 0
assert min(D["maml-smooth,10,10"][o][0] for o in ("over_runs", "over_tasks")) > 0 and max(D["maml-smooth,10,5"][o][1] for o in ("over_runs", "over_tasks")) < 0
for k in ("maml-curves1000,10,5", "maml-curves1000,10,10", "maml-smooth,10,5", "maml-smooth,10,10"):
    has(f"'{f3(D[k]['mean'])}', '{iv(D[k]['over_runs'])}', '{iv(D[k]['over_tasks'])}'", "gap " + k, 1)
a, b = D["maml-first,100,5"]["over_runs"], D["maml-first,1000,5"]["over_runs"]; assert a[0] < 0 < a[1] and b[0] < 0 < b[1]
has(f"after 100 steps the interval over runs is {iv(a)}, after 1,000 steps {iv(b)}", "first-order, more steps", 1)
# movement
for a in ("maml", "joint", "scratch", "first"): v = r["movement"][a]["share"]; has(f"{min(v):.2f} to {max(v):.2f}", "share " + a)
# deeper part
for a in ("maml", "joint", "smooth", "curves1000"): has(f3(mean(f"{a} left,5" + (",10" if a in ("maml", "joint") else ""))), a + " on the unseen half")
has(f"in {cap('maml at 0.02,5,10'):,} of 6,000 cases", "0.02 repeated, MAML"); has(f"For joint training it is {cap('joint at 0.02,5,10')} case.", "0.02 repeated, joint")
# second family
for a, name in (("maml", "MAML"), ("joint", "joint training"), ("smooth", "smooth curve"), ("curves", "learned curves")):
    has(f"['{name}', '{f3(np.mean(w[a + ',5']['test']))}', '{f3(np.mean(w[a + ',10']['test']))}']", "second family " + a, 1)
v = w["smooth,5"]; has("lies between {:.3f} and {:.3f} over runs and between {:.3f} and {:.3f} over tasks".format(*v["over_runs"], *v["over_tasks"]), "second family, smooth curve", 1)
for K in (5, 10): assert not all(w[f"{a},{K}"][o][1] < 0 for a in ("joint", "smooth", "curves") for o in ("over_runs", "over_tasks")), "rule for a win"
assert w["smooth,5"]["over_runs"][0] < 0 < w["smooth,5"]["over_runs"][1]; assert round(sum(w["sizes"][:8]) / sum(w["sizes"]), 2) == 0.99
print(n, "statements agree with the saved results")
