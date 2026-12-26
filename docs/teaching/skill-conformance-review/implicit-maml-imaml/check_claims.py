"""python -B check_claims.py : compares the numbers on the page with the saved outputs. Writes nothing."""
import hashlib, json, os, re, subprocess, sys
import numpy as np
sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(os.path.join(HERE, "../../../.."))
sys.path[:0] = [HERE, "public/learn-code/implicit-maml"]
import goats, make_data
P = "public/learn-code/implicit-maml/"
read = lambda p: open(p, encoding="utf-8").read()
raw = read("src/learn/data/topics/imaml.jsx"); flat = re.sub(r"\s+", " ", raw).replace("−", "-"); n = 0


def has(text, what):
    global n
    n += 1
    assert text in flat, (what, text)


row = lambda cells: "[" + ", ".join(f"'{c}'" for c in cells) + "]"
assert hashlib.sha256(open(P + "sine_tasks.py", "rb").read()).hexdigest() == "85df90875d1d28720cf31999053509d2a28676d5143027bba47fc9d6d54aafc2"
subprocess.run([sys.executable, "-B", os.path.join(HERE, "make_data.py"), "--check"], check=True)
for f in ("goats.stdout.txt", "end_slope.stdout.txt", ):
    has(re.sub(r"\s+", " ", read(P + f)).strip().replace("−", "-"), f)
for f in ("faulty.py", "repaired.py", "tests.py"):
    has(re.sub(r"\s+", " ", read(os.path.join(HERE, "practice", f))).strip(), f)

# resting places
for rope in (.25, 1, 2, 4, 16):
    cells = [goats.rest(rope, r) for r in ("end point", "first-order", "pull only")]
    has(row([f"{rope:g}"] + [f"{p:.2f} ({goats.miss(goats.evening(p, rope)):.3f})" for p in cells]), f"rest at rope {rope}")

# linear world, 20 steps, two targets
L = make_data.linear(); at = L["steps"].index(20); f3 = lambda v: "0" if v == 0 else f"{v:.3f}"
for key, name in (("walk back", "backpropagation through the walk"), ("solved", "end point, solved exactly"), ("10 rounds", "end point, 10 rounds"), ("5 rounds", "end point, 5 rounds"), ("2 rounds", "end point, 2 rounds"), ("first-order", "first-order version")):
    has(row([name, f"{L['balance'][key][at]:.3f}", f3(L["walk"][key][at])]), "linear " + key)
has(f"by {L['walk']['solved'][0]:.3f} even when it is solved exactly, and the first-order version is nearer, with {L['walk']['first-order'][0]:.3f}. With two steps it is {L['walk']['solved'][1]:.3f} against {L['walk']['first-order'][1]:.3f}", "short walks")
has(f"stops falling at {L['balance']['2 rounds'][-1]:.2f} however long the walk, with 5 rounds at {L['balance']['5 rounds'][-1]:.2f}", "floors")
for i, s in enumerate(L["steps"]):
    a, b = L["balance"]["solved"][i], L["balance"]["walk back"][i]
    assert a < b if s <= 20 else a <= b and b - a < .002

# memory and time
c = make_data.cost(); ways = ("backpropagation", "keep every place", "keep every tenth", "end point"); sec = lambda ms: f"{ms / 1000 + 1e-9:.2f} s"
for w in ways:
    has(", ".join([f"'{w}" + (", 5 rounds'" if w == "end point" else "'")] + [f"'{c[1000, s][w][0]:,}'" for s in (20, 100, 400)] + [f"'{sec(c[1000, 100][w][1])}'"]), "cost " + w)
has(f"'{sec(c[1000, 100]['walk'])}', 'none'", "time of the walk")
has("the four ways hold " + ", ".join(str(c[10, 100][w][0]) for w in ways[:3]) + f" and {c[10, 100]['end point'][0]} copies", "10 examples")
beyond = [(c[1000, 100][w][1] - c[1000, 100]["walk"]) / 1000 for w in ("end point", "backpropagation", "keep every tenth")]
assert round(c[1000, 100]["backpropagation"][0] / c[1000, 100]["end point"][0]) == 94

# creases
wilson = lambda k, m: [round(100 * v) for v in (lambda p, z: [(p + z * z / 2 / m + s * z * (p * (1 - p) / m + z * z / 4 / m / m) ** .5) / (1 + z * z / m) for s in (-1, 1)])(k / m, 1.959964)]
for kind, name in (("relu-untrained", "ReLU, five untrained starts"), ("tanh-untrained", "tanh, two untrained starts"), ("relu-trained", "ReLU, five starts trained by MAML")):
    rows = json.load(open(P + f"creases-{kind}.json"))["rows"]
    for pull in (3, 10):
        mine = [r for r in rows if r["pull"] == pull]; assert all(len(r["left"]) == 30 for r in mine)
        left = ", ".join(str(sum(v > 1e-3 for v in r["left"])) for r in mine)
        off = ", ".join(str(sum(abs(a - b) > .1 * abs(a) for a, b in zip(r["true"], r["formula"]))) for r in mine) if "true" in mine[0] else "not measured"
        has(row([name, pull, left, off]), f"creases {kind} {pull}")
        if kind.startswith("relu"): print(kind, pull, "median distance to a crease %.1e" % np.median([v for r in mine for v, l in zip(r["near"], r["left"]) if l > 1e-3]))
a, b, z = wilson(28, 30), wilson(14, 30), wilson(0, 30)
has(f"28 out of 30 has a 95% interval of {a[0]}% to {a[1]}%, one of 14 out of 30 of {b[0]}% to {b[1]}%, one of 0 out of 30 of {z[0]}% to {z[1]}%", "Wilson intervals")

# directions: every row of both tables and every count in the text, from the saved output
text = read(P + "direction.stdout.txt").replace("\r", ""); D = {}
for block in text.split("\n\n")[1:]:
    head, *lines = block.split("\n"); d = {}
    kind, pull, steps = re.match(r"relu-(\w+), pull (\d+), (\d+) steps$", head).groups()
    for l in lines:
        cos = [float(v) for v in re.findall(r"(\d\.\d\d) \(", l)]; a = re.search(r"ahead of first-order in (\d) of 5", l); b = re.match(r"\s+tasks where\s+(\d+) rounds met a downward bend:\s+(.*)", l)
        if cos: d[l.strip().split("  ")[0]] = dict(cos=cos, length=[float(v) for v in re.findall(r"\((\d+\.\d)\)", l)], ahead=a and int(a[1]))
        if b: d["failed", int(b[1])] = [int(v) for v in b[2].split()]
    assert all(len(v["cos"] if isinstance(v, dict) else v) == 5 for v in d.values()) and len(d) == 8
    D[kind, int(pull), int(steps)] = d
assert len(D) == 16
rng = lambda v: f"{min(v):.2f}" if min(v) == max(v) else f"{min(v):.2f} to {max(v):.2f}"
end = lambda r: f"end point, {r} rounds"
for kind, name in (("untrained", "untrained"), ("trained", "trained by MAML")):
    for steps in (20, 100):
        for pull in (1, 3, 10, 30):
            d = D[kind, pull, steps]; f = d["failed", 5]
            has(row([f"{name}, λ = {pull}, {steps} steps", rng(d["first-order"]["cos"])] + [f"{rng(d[end(r)]['cos'])} ({d[end(r)]['ahead']})" for r in (2, 5, 10)] + [str(f[0]) if min(f) == max(f) else f"{min(f)} to {max(f)}"]), f"direction {kind} {pull} {steps}")
            # "ahead" as printed by the program agrees with the two decimals wherever these differ
            for r in (2, 5, 10):
                pairs = list(zip(d[end(r)]["cos"], d["first-order"]["cos"]))
                assert sum(x > y for x, y in pairs) <= d[end(r)]["ahead"] <= sum(x >= y for x, y in pairs)
ahead = lambda kind, pull, steps, r: D[kind, pull, steps][end(r)]["ahead"]
T = [(p, s) for s in (20, 100) for p in (1, 3, 10, 30)]
# trained starts
assert all(ahead("trained", p, s, 5) == 5 and D["trained", p, s]["failed", 5] == [0] * 5 for p, s in T)
has("closer than the first-order version in all five starts", "trained, five rounds"); has("where no solve with five rounds failed", "trained, failed solves")
has(f"with the pull 1 they are ahead of the first-order version in only {ahead('trained', 1, 20, 2)} of 5 starts after 20 steps and in {ahead('trained', 1, 100, 2)} of 5 after 100", "trained, two rounds")
assert ahead("trained", 1, 20, 2) == 3 and ahead("trained", 1, 100, 2) == 4
# untrained starts
assert all(min(D["untrained", 30, s][end(r)]["cos"]) >= .99 for s in (20, 100) for r in (2, 5, 10)); has("With the pull 30 everything agrees", "pull 30")
assert [[ahead("untrained", p, 20, r) for p in (3, 10)] for r in (2, 5, 10)] == [[5, 5], [0, 3], [0, 2]]
has("two rounds are ahead of the first-order version in all five starts, five rounds in none and in three, ten rounds in none and in two", "untrained, 20 steps")
assert max(ahead("untrained", 1, 20, r) for r in (2, 5, 10)) == 3; has("With the pull 1 and 20 steps no number of rounds is reliable", "pull 1, 20 steps")
assert max(D["untrained", p, 100]["first-order"]["cos"][i] for p in (1, 3) for i in range(5)) < .55
assert sum(ahead("untrained", p, 100, 2) for p in (1, 3)) == 10 and sum(ahead("untrained", p, 100, 5) for p in (1, 3)) == 9 and ahead("untrained", 3, 100, 10) == 2
has("ahead of it in all ten cases with two rounds and in nine of ten with five rounds, but with ten rounds and the pull 3 in only two of five", "untrained, 100 steps")
longest = lambda r: max((max(D["untrained", p, s][end(r)]["length"]), p, s) for p, s in T)
# the output prints one decimal, so the unrounded value lies within 0.05 of it: every bound is tested at that edge
assert longest(5)[1:] == (1, 100) and longest(5)[0] + .05 <= 42 and longest(10)[1:] == (3, 100) and 195 <= longest(10)[0] - .05 and longest(10)[0] + .05 <= 205 and longest(2)[0] + .05 <= 2.3
has("up to 42 times as long as the exact one with five rounds (pull 1, 100 steps) and about 200 times with ten rounds (pull 3, 100 steps)", "lengths")
assert sum(sum(D[k, p, s]["failed", 2]) for k in ("untrained", "trained") for p, s in T) == 1; has("Two rounds met a failing direction in a single task of all these runs", "two rounds, failed")
two = [v for p, s in T for v in D["untrained", p, s][end(2)]["length"]]
assert max(two) + .05 <= 2.3 and min(two) == min(D["untrained", 1, 100][end(2)]["length"]) and min(two) + .05 < 1 / 6 and sum(v + .05 < 1 for v in two) > len(two) / 2
has("never more than 2.3 times as long as the exact one, and mostly shorter, down to less than a sixth of it with the pull 1", "two rounds, lengths")
G = lambda s, name: [D["untrained", p, s][name]["ahead"] for p in (1, 3, 10, 30)]; g = D["untrained", 3, 20]["5 rounds, guarded"]
assert G(20, "5 rounds, guarded") == [4, 2, 4, 5] and G(20, end(5)) == [1, 0, 3, 5] and G(100, "5 rounds, guarded") == [4, 5, 5, 5] == G(100, end(5)) and (min(g["cos"]), g["length"][g["cos"].index(min(g["cos"]))]) == (.45, 2.6)
has("ahead of the first-order version in 4, 2, 4 and 5 of 5 starts with the pulls 1, 3, 10 and 30, against 1, 0, 3 and 5 without the guard; after 100 steps in 4, 5, 5 and 5, the same as without it", "guarded, counts"); has("with the pull 3 and 20 steps one start stays at 0.45, with a slope 2.6 times too long", "guarded, worst start")
assert all(sum(5 - ahead("untrained", p, 20, r) for p in (1, 3)) == 9 for r in (5, 10))
has("after 20 steps, 5 and 10 rounds met downward bends and pointed worse than the first-order version in 9 of 10 starts at the pulls 1 and 3; 2 rounds pointed better at the pulls 3 and 10, and with the pull 30 all agreed", "closing row")
assert "untrained start or weak pull" not in flat and ahead("untrained", 1, 20, 2) == 3; has("or with only 2 rounds at the pulls 3 and 10 (not at the pull 1)", "closing row, two rounds")
for f in ["src/learn/data/topics/imaml.jsx", "src/learn/data/imaml-model.js"] + [P + n for n in os.listdir(P) if n.endswith((".py", ".md", ".txt"))]: assert not re.search(r"review|first version", read(f), re.I), f
a, b = wilson(5, 5), wilson(3, 5)
has(f"5 out of 5 has a 95% interval of {a[0]}% to {a[1]}%, one of 3 out of 5 of {b[0]}% to {b[1]}%", "Wilson, five starts")

# round 1: other statements that were changed
has(f"ahead again at five steps: {L['walk']['solved'][2]:.3f} when solved exactly and {L['walk']['5 rounds'][2]:.3f} with 5 rounds, against {L['walk']['first-order'][2]:.3f}", "five steps"); assert L["steps"][2] == 5
assert beyond[0] < .1 and .45 < beyond[1] < .6 and .9 < beyond[2] < 1.15, beyond  # unrounded, in seconds
has("the end point spent less than a tenth of a second here, backpropagation about half a second, and keeping every tenth place about one second", "time beyond the walk")
assert 2 * round(10000 ** .5) == 200 and c[1000, 100]["keep every place"][0] - 100 - 2 == 72; has("about 72 + 200 copies at 10,000 steps", "square root")
import meadows
rests = lambda peg, rope: sum(1 for p in np.arange(-2, 10, 1e-3) if (meadows.slope(p) + rope * (p - peg)) * (meadows.slope(p + 1e-3) + rope * (p + 1e-3 - peg)) < 0)
assert rests(3.9, .25) == 3 and rests(4.1, .25) == 3 and rests(2., .25) == 1 and rests(3.9, 2.) == 1
has("so for pegs near the middle there are two places where she can come to rest (and a third on the ridge between them", "balance points"); assert "so there are two balance points" not in flat
has("Backpropagation needs 50,000 copies of the weights, our end-point method 210", "practice 6"); has("One pass through a batch weighs 200 copies", "practice 6, pass"); has("Our inner loop has 250 steps", "practice 6, steps")
print(n, "statements agree")
