"""python -B check_claims.py : compares the numbers on the page with the saved results. Writes nothing."""
import json, os, re, sys
import numpy as np
sys.stdout.reconfigure(encoding="utf-8"); sys.dont_write_bytecode = True
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../..")); P = "public/learn-code/anil/"; sys.path.insert(0, P)
from results import S, V, T
read = lambda p: open(p, encoding="utf-8").read(); page = read("src/learn/data/topics/anil.jsx"); flat = re.sub(r"\s+", " ", page).replace("−", "-"); n = 0
F = {g: json.load(open(P + f"final_{g}.json")) for g in ("same", "own")}; best = lambda g, a: F[g][f"{a}@{S[g][a]['first']:g}"]; at3 = lambda g, a: F[g][a + "@0.03"]


def has(text, what):
    global n; n += 1; assert text in flat, (what, text)


f3 = lambda v: f"{v:.3f}"; m = lambda d: float(np.mean(d["runs"]))
def diff(a, b): d = np.subtract(a["runs"], b["runs"]); w = T[len(d)] * d.std(ddof=1) / len(d) ** .5; return [f"{v:.3f}".replace("-0.000", "0.000") for v in (d.mean(), d.mean() - w, d.mean() + w)]
iv = lambda q: f"{q[0]} ({q[1]} to {q[2]})"
rows = {"maml": "MAML: everything, one common step", "anil": "ANIL: the head, one common step", "head": "the head, two learned step sizes", "block": "everything, one learned step size per block", "sgd": "Meta-SGD: everything, 1,761 learned step sizes"}
for a, name in rows.items(): has(f"['{name}', " + ", ".join(f"'{f3(m(best(g, a)[k]))}'" for g in ("same", "own") for k in ("one", "ten")) + "]", name)
has(f"['the head, solved exactly', '{f3(m(F['same']['ridge']['one']))}', '–', '{f3(m(F['own']['ridge']['one']))}', '–']", "ridge")
has("['ordinary training on all pools, then steps', " + ", ".join(f"'{f3(m(F[g]['joint'][k]))}'" for g in ("same", "own") for k in ("one", "ten")) + "]", "joint")
has(f"least squares', '{f3(m(V['same']['curves 100000']))}', '–', '{f3(m(V['own']['curves 100000']))}'", "curves"); has(f"no counts used', '{np.mean(V['same']['average 100000']):.3f}', '–', '{np.mean(V['own']['average 100000']):.3f}'", "average day") if not isinstance(V["same"]["average 100000"], dict) else None
has(f"their error is {f3(m(V['same']['curves 500']))} and {f3(m(V['own']['curves 500']))}", "500 past pools")
o = lambda a, k="one": best("own", a)[k]
for name, a, b in (("choice of steps: ANIL minus head with learned steps", "anil", "head"), ("moving the body: head with learned steps minus per block", "head", "block")):
    has(f"['{name}', '{iv(diff(o(a), o(b)))}', '{iv(diff(at3('own', a)['one'], at3('own', b)['one']))}', '{iv(diff(o(a, 'ten'), o(b, 'ten')))}', '{iv(diff(at3('own', a)['ten'], at3('own', b)['ten']))}']", name)
has(f"0.03 would have been better ({f3(m(at3('own', 'block')['one']))})", "per block from .03")
s = lambda a, k: m(best("same", a)[k]); every = [s(a, "ten") for a in ("maml", "block", "sgd")]; R = {g: F[g]["ridge"]["one"] for g in F}; signs = lambda a, b: int((np.subtract(a["runs"], b["runs"]) > 0).sum())
has(f"ANIL has {f3(s('anil', 'ten'))}, the methods that move everything {f3(min(every))} to {f3(max(every))}", "same clock, ten steps"); has(f"{diff(best('same', 'anil')['one'], best('same', 'sgd')['one'])[0]} better than ANIL, in all ten runs", "same clock, one step"); assert signs(best("same", "anil")["one"], best("same", "sgd")["one"]) == 10
gap = [m(R["same"]) - s(a, "ten") for a in rows]; has(f"is ahead of it, by {min(gap):.3f} to {max(gap):.3f}", "exact head on the same clock")
q = diff(o("head", "ten"), o("sgd", "ten")); has(f"stays {q[0]} ahead of the head after ten steps ({q[1]} to {q[2]})", "Meta-SGD, ten steps")
has(f"(ANIL minus MAML, {diff(o('anil'), o('maml'))[0]}), then learn the step sizes (MAML minus per block, {diff(o('maml'), o('block'))[0]})", "other order"); assert all(float(diff(o(a), o(b))[1]) > 0 for a, b in (("anil", "maml"), ("maml", "block"), ("anil", "head"), ("head", "block")))
q = diff(o("block", "ten"), o("blockpos", "ten")); has(f"it <em>helps</em> by {q[0]} ({q[1]} to {q[2]})", "sign, ten steps")
has(f"exactly: {f3(m(R['own']))}, against {f3(min(m(o(a, 'ten')) for a in rows))} for the best that takes steps", "needed, own clock"); assert all(m(R["own"]) < m(o(a, k)) for a in rows for k in ("one", "ten"))
has(f"ANIL {f3(s('anil', 'ten'))}, moving everything {f3(min(every))} to {f3(max(every))}; with one step {f3(s('anil', 'one'))} against {f3(s('sgd', 'one'))}", "needed, same clock"); has(f"ahead of MAML, {f3(s('anil', 'ten'))} against {f3(s('maml', 'ten'))}", "used, not needed")
q = diff(o("block"), o("sgd")); has(f"by {q[0]} on the own clock ({q[1]} to {q[2]}) and by {diff(best('same', 'block')['one'], best('same', 'sgd')['one'])[0]} on the same clock", "Meta-SGD"); q = diff(at3("own", "block")["one"], at3("own", "sgd")["one"]); has(f"shrinks to {q[0]} ({q[1]} to {q[2]})", "Meta-SGD from .03")
q = diff(o("blockpos"), o("block")); has(f"{f3(m(o('blockpos')))} against {f3(m(o('block')))} (difference {q[1]} to {q[2]})", "sign"); has(f"costs {iv(diff(at3('own', 'blockpos')['one'], at3('own', 'block')['one']))}", "sign from .03")
assert all(v < 0 for v in best("own", "block")["steps"][5][0]); mv = lambda g, k: f3(m(best(g, "maml")[k])); u = best("own", "maml")
has(f"error rises from {mv('own', 'full')} to {mv('own', 'only head')}", "body put back"); has(f"error is {mv('own', 'swapped body')}, worse than taking no step", "swap"); assert m(u["swapped body"]) > m(u["start"])
has(f"{mv('same', 'only body')} with the body’s move alone, {mv('same', 'only head')} with the head’s alone", "same clock"); has(f"yes: {mv('own', 'full')} becomes {mv('own', 'only head')}', 'yes: {mv('same', 'full')} becomes {mv('same', 'only head')}", "used")
for g in ("same", "own"): assert f"{np.mean(best(g, 'maml')['similarity']['own']):.2f}" == "0.99" and abs(np.mean(best(g, "maml")["similarity"]["own"]) - np.mean(best(g, "maml")["similarity"]["swapped"])) < 1e-3
has(f"similarity of {np.mean(F['own']['untrained']['similarity']['own']):.3f} before", "untrained"); has(f"output by {np.mean(u['output']['changed_by_body']):.2f} (mean square), while the start’s whole output varies by only {np.mean(u['output']['spread_of_start']):.2f}", "output")
miss = lambda v: f"{10 * v ** .5:.1f}"; has(f"typically {miss(m(V['same']['curves 100000']))} swimmers in the first region and {miss(m(V['own']['curves 100000']))} in the second", "lifeguards"); has(f"single step misses by {miss(s('sgd', 'one'))} and {miss(m(o('sgd')))}, the exactly solved last layer by {miss(m(F['same']['ridge']['one']))} and {miss(m(F['own']['ridge']['one']))}", "lifeguards, network")
has(f"ANIL {f3(s('anil', 'one'))}, after ten steps {f3(s('anil', 'ten'))}; exact head {f3(m(R['same']))}", "closing table"); has(f"own clock: {f3(m(o('block')))}, {f3(m(o('head')))}, {f3(m(o('sgd')))}", "closing table"); has(f"ten steps: {f3(m(o('head', 'ten')))}; per block {f3(m(o('block', 'ten')))}, or {f3(m(at3('own', 'block')['ten']))} from first step 0.03; Meta-SGD {f3(m(o('sgd', 'ten')))}", "closing table"); has(f"exact head {f3(m(F['own']['ridge']['one']))}, best learned steps {f3(m(o('sgd')))}", "closing table")
# the pool with two numbers: printed by two_dials.py
two = read(P + "two_dials.stdout.txt")
for t in ("5.363", "0.732", "0.570", "0.080", "22.655", "0.327", "0.124", "13.831", "0.674", "0.670"): assert t in two or t.lstrip("0") in two, t
for f in ("meta_sgd.stdout.txt",): has(re.sub(r"\s+", " ", read(P + f)).strip(), f)
# drawings and labs use the same file
data = read("src/learn/data/anil-results.js"); runs = json.loads(re.search(r"RUNS = (.*);", data).group(1)); levels = json.loads(re.search(r"LEVELS = (.*);", data).group(1)); ex = json.loads(re.search(r"EXAMPLES = (.*);", data).group(1))
for g in runs:
    for a, v in runs[g]["one"].items(): assert np.allclose(v, F[g]["ridge"]["one"]["runs"] if a == "ridge" else best(g, a)["one"]["runs"], atol=6e-5); n += 1
    assert abs(levels[g]["curves"] - m(V[g]["curves 100000"])) < 1e-4 and len(ex[g]["pools"]) == 4
if os.path.exists(P + "longer_own.json"):
    L, K = json.load(open(P + "longer_own.json")), json.load(open(P + "settings_own.json")); g = L["stretch"]; one = lambda rows, a: next(float(np.mean(r["one"][g.index(S["own"][a]["one"])])) for r in rows if r["arm"] == a and r["first"] == S["own"][a]["first"])
    has("; ".join(f"{t} {one(K['steps'], a):.3f} and {one(L['steps'], a):.3f}" for a, t in (("head", "the head with learned steps"), ("block", "one step per block"), ("sgd", "Meta-SGD"))), "longer training")
if os.path.exists(P + "longer_same.json"):
    L, K = json.load(open(P + "longer_same.json")), json.load(open(P + "settings_same.json")); i = L["stretch"].index(S["same"]["block"]["ten"]); b = [next(r["ten"][i] for r in z["steps"] if r["arm"] == "block" and r["first"] == S["same"]["block"]["first"]) for z in (K, L)]
    has(f"its error was {max(b[1]):.2f}, and the mean rose from {np.mean(b[0]):.3f} to {np.mean(b[1]):.3f}", "overshooting run")
print(n, "statements agree with the saved results")
