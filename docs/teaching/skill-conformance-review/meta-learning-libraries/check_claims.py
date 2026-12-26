"""python -B check_claims.py : compares the numbers on the page with the saved results. Needs no PyTorch and writes nothing."""
import json, os, re, sys
sys.stdout.reconfigure(encoding="utf-8")
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../.."))
P = "public/learn-code/meta-libs/"
read = lambda p: open(p, encoding="utf-8").read()
page = re.sub(r"\s+", " ", read("src/learn/data/topics/meta-libs.jsx")).replace("−", "-")
drawn = read("src/learn/components/lesson-labs/meta-libs-reading-flow/MlibFigures.jsx")
n = 0


def has(text, what, where=None):
    global n
    n += 1
    assert text in (where or page), (what, text)


# printed programs and outputs
has(read(P + "maml_lines.stdout.txt").strip(), "output of maml_lines.py")
code = read(P + "slopes_as_functions.py")
shown = re.search(r'filename="from slopes_as_functions.py">\{`(.*?)`\}', read("src/learn/data/topics/meta-libs.jsx"), re.S).group(1)
has(shown, "excerpt of slopes_as_functions.py", code)

# the kitchen by hand
F = ((2, 2, 8), (1, 2, 5))
phi = [6 - .1 * a * a * (6 - c) for a, b, c in F]; v = [b * b * (p - c) for (a, b, c), p in zip(F, phi)]; share = [1 - .1 * a * a for a, b, c in F]
felt = [s * x for s, x in zip(share, v)]
has(f"({felt[0]:.2f} + {felt[1]:.2f})/2 = <strong>+{sum(felt) / 2:.2f}</strong>", "right slope")
has(f"({v[0]:.1f} + {v[1]:.1f})/2 = {sum(v) / 2:.1f}", "slope without the shares")
K = {m[0].strip(): (float(m[1]), float(m[2]), float(m[3])) for m in re.findall(r"^  (.{24}) miss +([\d.]+)  slope +([+-][\d.]+)  number on the wall afterwards ([\d.]+)", read(P + "kitchen.stdout.txt"), re.M)}
for name, row, digits in (("right", "right", 2), ("no create_graph", "slope not recorded", 2), ("written into the start", "start overwritten", 2), ("inner .backward()", "inner .backward()", 2), ("scored on the trial", "judged on the trial pot", 3), ("adapts on both", "adapts on both pots", 3)):
    miss, slope, wall = K[name]
    has(f"['{row}', '{miss:.2f}', '{slope:+.{digits}f}'", "fingerprint " + name)
has(f"{K['written into the start'][2]:.2f} stays on the wall", "wall overwritten")
out = read(P + "kitchen.stdout.txt")
for a, b in (("factors kept: +0.3096", "the slope would be 0.31"), ("both slopes: +0.2600", "which gives 0.26"), ("-6.7400", "on top: -6.74"), ("6.2000  miss 2.3328", "at 6.2 in place of 5.92, and the miss is 2.33 in place of 2.24"), ("5.9231  miss 2.2431", "At 5.92.")):
    has(a, a, out); has(b, b)

# the checks
R = json.load(open(P + "checks.json"))
noticed = lambda name, value: abs(value - 2) > 1e-6 if name == "shift" else abs(value) > 1e-6
names = {"right": "plain, right", "slope not recorded": "plain, no create_graph", "detached copy": "plain, detached copy", "start overwritten": "plain, written into the start", "inner .backward()": "plain, inner .backward()",
         "judged on trial pot": "plain, scored on the trial", "adapts on both pots": "plain, adapts on both", "sum, not mean": "plain, sum, not mean", "memory carried over": "plain, momentum carried", "memory kept for ever": "plain, momentum kept for ever",
         "dropout, right": "drop, right", "dropout, fixed seed": "drop, fixed seed", "batch norm, right": "norm, right", "averages shared": "norm, shared averages", "judged in eval mode": "norm, evaluation mode", "eval mode, shared": "norm, evaluation mode, shared averages"}
grid = {m[0]: [int(x) for x in m[1].split(",")] for m in re.findall(r"\['([^']+)', ([01](?:, [01]){4})\]", drawn)}
assert set(grid) == set(names) and all(len(rows) == 10 for rows in R.values())
for label, key in names.items():
    want = []
    for columns in (("push",), ("twice", "moved"), ("order",), ("company",), ("shift",)):
        count = sum(any(noticed(c, row[c]) for c in columns) for row in R[key])
        assert count in (0, 10), (label, columns, count)
        want.append(count // 10)
    n += 1
    assert grid[label] == want, (label, grid[label], want)
assert not any(noticed(c, row[c]) for row in R["plain, momentum fresh"] for c in row)
low, high = (f([r["shift"] for r in R["plain, adapts on both"]]) for f in (min, max))
has(f"between {low:.2f} and {high:.2f} for the one that adapted on both", "shift, adapted on both")
assert all(abs(r["shift"] - 16) < 1e-6 for r in R["plain, sum, not mean"]) and all(abs(r["shift"]) < 1e-6 for r in R["plain, scored on the trial"])

# training
C = json.load(open(P + "curves.json"))
short = lambda x: f"{x:.0f}" if x > 100 else f"{x:.1f}" if x >= 10 else f"{x:.2f}"
for key, label in (("right", "right"), ("no create_graph", "slope not recorded"), ("scored on the trial", "judged on the trial examples"), ("inner .backward()", "inner .backward()"), ("momentum carried", "memory carried over")):
    cells = [", ".join(short(r[a][b]) for r in C[key]) for a, b in (("own", 0), ("own", 1), ("right", 1))]
    has("['" + "', '".join([label] + cells) + "']", "training, " + key)
    assert all(r["own"][1] < r["own"][0] for r in C[key])
m = C["momentum carried"]
assert all(r["own"][1] < r["own"][0] / 2 for r in m) and m[1]["right"][1] > m[1]["right"][0]
has(", ".join(f"{r['right'][0]:.2f}" for r in C["right"][:2]) + f" and {C['right'][2]['right'][0]:.2f}", "right loss before")

# functions
S = dict(re.findall(r"^(.{42}) (.+?)(?:   wall afterwards.*)?$", read(P + "slopes_as_functions.stdout.txt"), re.M)); S = {k.strip(): x for k, x in S.items()}
assert S["torch.autograd.grad for the inner slope"] == S["no_grad around the inner slope"] == S[".detach() on the inner slope"] == "-0.6000" and S["net(x) in place of functional_call"] == "-2.0000"
assert "wall afterwards 6.80" in read(P + "slopes_as_functions.stdout.txt")
J = read(P + "kitchen_jax.stdout.txt")
for a, b in (("+0.2027", "0.203 in place of 0.180"), ("+0.1793", "0.001 gives 0.179")):
    has(a, a, J); has(b, b)

# cost
for file, unit in (("cost.stdout.txt", "cpu"), ("cost_card.stdout.txt", "cuda")):
    rows = re.findall(rf"^{unit} tasks 32 steps 5 (.{{28}}) ms median +([\d.]+) \(([\d.]+) to ([\d.]+)\)  peak MiB ([\d.nan]+)", read(P + file), re.M)[:3]
    for _, mid, lo, hi, memory in rows:
        has("[" + ", ".join(str(int(float(v) + .5)) for v in (mid, lo, hi)) + "]", "time", drawn)
        if unit == "cuda": has(f"'{float(memory):.1f} MiB'" if float(memory) < 10 else f"'{float(memory):.0f} MiB'", "memory", drawn)
pilot = read(P + "pilot/company.stdout.txt")
for a, b in (("0.31475 slope 0.40465", "changed by 0.315 for each unit of the push, and the slope said 0.405"), ("0.38608 slope 0.38608", "both said 0.386")):
    has(a, a, pilot); has(b, b)
print(n, "statements agree with the saved results")
