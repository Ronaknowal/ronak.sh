# run by check_claims.py: `page` is the text of the page, CODE the program folder
from ssl_eval import interval
R = json.loads((CODE / "results.json").read_text()); B = R["boxes"]; C = R["colour"]; bad = []; n_checked = 0
f = lambda v: f"{float(v):.2f}"; m = lambda v: f(np.mean(v)); iv = lambda a, b: [f(abs(x)) for x in interval(np.array(a) - np.array(b))]
def need(sentence):
    global n_checked; n_checked += 1
    if sentence not in page: bad.append(sentence)
k = lambda a, n=20: B[a][f"kind {n}"]; u = lambda a, n=20: B[a][f"untrained {n}"]
need(f"Its kind score is {m(k('as scanned'))}. The same networks untrained had {m(u('as scanned'))}"); need(f"it is {m(k('as scanned', 100))} against {m(u('as scanned', 100))}")
for c in ("thing", "light", "date"):
    for w in ("votes", "alone"): v = B["as scanned"][w][c]; need(f"{m(v)} ({f(min(v))} to {f(max(v))})")
assert sum(l > d for l, d in zip(B["as scanned"]["votes"]["light"], B["as scanned"]["votes"]["date"])) == 9; need("The light wins in nine of the ten networks")
D1 = sorted(B["as scanned"]["alone"]["date"]); need(f"right in {round(100 * D1[0])} of 100 cases. The other nine do read the date, with {f(D1[1])[2:]} to {f(D1[-1])[2:]} of 100 right"); assert sum(v < b for v, b, a in zip(B["as scanned"]["votes"]["date"], B["as scanned"]["votes"]["light"], B["as scanned"]["alone"]["date"]) if a > .5) == 8; assert max(B["as scanned"]["alone"]["thing"]) < .28
for a in ("light 0.2", "light 0.1"): need(a[6:] + m(B[a]["exam"]) + m(B[a]["votes"]["light"]) + m(B[a]["votes"]["date"]) + "".join(m(B[a]["alone"][c]) for c in ("light", "date", "thing")))
for a, name in (("as scanned", "as scanned"), ("date covered", "date covered"), ("light levelled", "light levelled"), ("one box", "light levelled, one grey box on the date"), ("both", "both repairs"), ("plain", "plain prints")): need(name + m(B[a]["exam"]) + "".join(m(B[a]["alone"][c]) for c in ("thing", "light", "date")) + (" (the grey box alone)" if a == "one box" else ""))
P0 = B["plain"]["alone"]["date"]; need(f"{m(P0)}, between {f(min(P0))} and {f(max(P0))} in the ten trainings")
need(f"With both repairs the kind score is {m(k('both'))}"); need(f"from 1.00 to {m(B['both']['exam'])}")
d, lo, hi = iv(k("both"), k("as scanned")); need(f"{d} above the networks trained as scanned ({lo} to {hi})")
d, lo, hi = iv(k("both"), k("date covered")); need(f"{d} above those with the date covered ({lo} to {hi})")
d, lo, hi = iv(k("both"), k("light levelled")); need(f"{d} above those with the light levelled ({lo} to {hi})")
d, lo, hi = iv(u("light levelled"), k("light levelled")); need(f"score {d} lower than before they were trained ({lo} to {hi})")
D = R["blank columns"]; need("dropped {} to {} in the networks trained as scanned and {} to {} in those".format(min(D["as scanned: step 1000"]), max(D["as scanned: step 1000"]), min(D["both: step 1000"]), max(D["both: step 1000"])))
need(f"On plain prints the kind score is {m(k('plain'))}. Cover the corners of plain prints and it is {m(k('plain, covered'))}, much like both")
L = {q: m(v["kind"]) for q, v in R["labels only"].items()}; first = {q: m(v["shares"]) for q, v in json.loads((CODE / "final/labels-only-first.json").read_text()).items()}; need(f"first ten results ({first['5']}, {first['20']} and {first['100']})")
for name, get in (("the exam, 1,000 steps", lambda q: m(k("both", q))), ("the same networks untrained", lambda q: m(u("both", q))), ("edge directions, by hand", lambda q: m(B["both"][f"edges {q}"])), ("labels alone", lambda q: L[str(q)])): need(name + "".join(get(q) for q in (5, 20, 100)))
for q in (5, 20, 100): assert interval(np.array(B["both"][f"edges {q}"]) - np.array(k("both", q)))[1] > .1
assert json.loads((CODE / "final/labels-only.json").read_text())["100"]["steps"] == 4800; need(f"edge directions reach {m(C['0.9']['edges']['kind 20'])} on the same grey prints")
table = [line.split() for line in (CODE / "fields_singles.stdout.txt").read_text().splitlines()[1:]]
for i in range(0, 12, 4): assert all(abs(np.mean([float(t[-6 + c]) for t in table[i + 1:i + 4]]) - float(table[i][-6 + c])) < .0056 for c in range(6))
assert [t for t in (CODE / "fields_singles.stdout.txt").read_text().splitlines() if "seed" not in t] == (CODE / "fields_solution.stdout.txt").read_text().splitlines()
assert interval(np.array(k("both")) - np.array(R["labels only"]["20"]["kind"]))[1] > 0 and interval(np.array(k("both", 5)) - np.array(R["labels only"]["5"]["kind"]))[1] > 0 and interval(np.array(k("both", 100)) - np.array(R["labels only"]["100"]["kind"]))[2] < 0
need(", ".join(m(C[c]["trained"]["kind 20"]) for c in C) + "."); K = {c: C[c]["trained"]["kind 20"] for c in C}
d, lo, hi = iv(K["0.5"], K["0"]); need(f"it gains {d} (interval {lo} to {hi})"); d, lo, hi = iv(K["0.9"], K["0.5"]); need(f"another {d} ({lo} to {hi})")
d, lo, hi = iv(K["0"], C["0"]["untrained"]["kind 20"]); need(f"kind score {d} above the untrained network ({lo} to {hi})"); need(f"Its loss on new prints, {m(C['0']['loss'])}")
full = {a: np.mean(k(a)) for a in ("as scanned", "date covered", "light levelled", "one box")}; full["digit"] = np.mean(R["last digit"]["kind 20"])
assert min(full, key=full.get) == "digit" and max(full, key=full.get) == "date covered"; need(f"run from {f(full['digit'])} to {f(full['date covered'])}"); assert interval(np.array(R["last digit"]["kind 20"]) - np.array(u("as scanned")))[2] < 0
x = lambda a: (np.mean(B[a]["exam"]), np.mean(k(a))); assert x("both")[0] < x("plain")[0] and x("both")[1] < x("plain")[1] and x("plain, covered")[0] < x("plain")[0]
S = R["steps"]["as scanned"]; i = S["looks"].index(100); e = interval(np.array(S["kind"][-1]) - np.array(S["kind"][i])); assert e[2] < 0; need("at the end it is even a little lower")
print(n_checked, "sentences with our numbers checked; missing:", bad)
rows = [line.split() for line in (CODE / "longer.stdout.txt").read_text().splitlines()[1:]]; hundred = lambda *words: "{}, {} and {}".format(*(f(t[-1]) for t in rows if all(w in t for w in words)))
need(f"rose from {hundred('1000')} to {hundred('5000')}. On the same boxes labels alone reached {hundred('alone')}, and edge directions {hundred('directions')}")
assert [t.split()[-2:] for t in (CODE / "loader_solution.stdout.txt").read_text().splitlines()] and not bad, bad
print(n_checked, "in all; missing:", bad)
