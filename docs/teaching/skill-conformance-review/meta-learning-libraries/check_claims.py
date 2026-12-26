"""python -B check_claims.py [page.jsx] : compares the numbers on the page with the saved results. Needs no PyTorch and writes nothing.
An optional argument checks another copy of the page (to see the checker fail on a changed copy)."""
import json, math, os, re, sys
sys.stdout.reconfigure(encoding="utf-8")
PAGE = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else None
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../.."))
PAGE = PAGE or "src/learn/data/topics/meta-libs.jsx"
P = "public/learn-code/meta-libs/"
read = lambda p: open(p, encoding="utf-8").read()
page = re.sub(r"\s+", " ", read(PAGE)).replace("−", "-")
drawn = read("src/learn/components/lesson-labs/meta-libs-reading-flow/MlibFigures.jsx")
n = 0


def has(text, what, where=None):
    global n
    n += 1
    assert text in (where or page), (what, text)


# printed programs and outputs
has(read(P + "maml_lines.stdout.txt").strip(), "output of maml_lines.py")
code = read(P + "slopes_as_functions.py")
shown = re.search(r'filename="from slopes_as_functions.py">\{`(.*?)`\}', read(PAGE), re.S).group(1)
has(shown, "excerpt of slopes_as_functions.py", code)

# the kitchen by hand
F = ((2, 2, 8), (1, 2, 5))
phi = [6 - .1 * a * a * (6 - c) for a, b, c in F]; v = [b * b * (p - c) for (a, b, c), p in zip(F, phi)]; share = [1 - .1 * a * a for a, b, c in F]
felt = [s * x for s, x in zip(share, v)]
has(f"({felt[0]:.2f} + {felt[1]:.2f})/2 = <strong>+{sum(felt) / 2:.2f}</strong>", "right slope")
has(f"({v[0]:.1f} + {v[1]:.1f})/2 = {sum(v) / 2:.1f}", "slope without the shares")
(a, b, c), = F[:1]
has(f"Its trial pot holds {a} kilos, so <M>{{\"x^2={a * a}\"}}</M> and the slope is {a * a} · (6 - {c}) = {a * a * (6 - c)}", "sour trial pot")
has(f"The big pot holds {b} kilos too: there the slope is {b * b} · ({phi[0]:.1f} - {c}) = {v[0]:.1f}", "sour big pot")
has("The lab rounds to two decimals.", "lab rounding note")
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

# the training sentences of the opening, section 4 and section 8, recomputed from curves.json
word = {0: "no", 1: "one", 2: "two", 3: "three"}


def sentence(start, end):
    found = re.search(re.escape(start) + r".*?" + re.escape(end), page)
    assert found, ("sentence not found", start)
    return found.group(0)


right, trial, carried = C["right"], C["scored on the trial"], C["momentum carried"]
runs = len(right)
assert runs == len(trial) == len(carried) == 3
halved = sum(r["own"][1] < r["own"][0] / 2 for r in carried)                       # own loss more than halved
grew = sum(r["right"][1] > r["right"][0] for r in carried)                          # right loss grew
far_less = all(abs(m["right"][1] - m["right"][0]) < (r["right"][0] - r["right"][1]) / 3 for m, r in zip(carried, right))
gap = [t["right"][1] - r["right"][1] for t, r in zip(trial, right)]                 # paired, right loss after training
bound = math.ceil(max(abs(g) for g in gap) * 100) / 100
ahead = sum(g < 0 for g in gap)
assert halved == runs and grew == 1 and far_less, (halved, grew, far_less)
assert max(abs(g) for g in gap) < bound and 0 < ahead < runs, (gap, bound)          # unrounded; neither side ahead in every run
mean = sum(gap) / runs
sd = math.sqrt(sum((g - mean) ** 2 for g in gap) / (runs - 1))
half = 4.302652729911275 * sd / math.sqrt(runs)                                       # t(0.975, 2 degrees of freedom)
assert mean - half < 0 < mean + half, "the trial-judged program is settled, the page says it is not"

opening = sentence("Worse, the nephew cannot tell", "gave no warning either.")
for claim in ("more than halved the loss it prints", "barely moved", f"in {word[grew]} run got worse", f"within {bound:.2f} of the right one"):
    has(claim, "opening: " + claim, opening)
section4 = sentence("But do not conclude", "not settled either way.")
for claim in (f"within {bound:.2f} of the right program in all {word[runs]} runs", f"ahead in {word[ahead]};", f"with {word[runs]} runs the difference is not settled"):
    has(claim, "section 4: " + claim, section4)
closing = sentence("In short: a falling loss clears nothing.", "do not settle which is better.")
for claim in (f"more than halved its own loss in all {word[runs]} runs", "improved far less than the right program", f"in {word[grew]} run grew", f"within {bound:.2f} of the right program in every run", f"ahead in {word[ahead]} of {word[runs]}", f"{word[runs]} runs do not settle"):
    has(claim, "section 8: " + claim, closing)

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
timed = {}
for file in ("cost.stdout.txt", "cost_card.stdout.txt"):
    for unit, tasks, steps, way, mid, lo, hi in re.findall(r"^(cpu|cuda) tasks +(\d+) steps (\d+) (.+?) +ms median +([\d.]+) \(([\d.]+) to ([\d.]+)\)", read(P + file), re.M):
        timed[unit, int(tasks), int(steps), way.strip()] = (float(mid), float(lo), float(hi))
loops = ("loop, backward at the end", "loop, backward per task")
cost = sentence("With 32 tasks the batched way", "no gain is claimed there.")
# "less than half": the slowest end of the batched way against the fastest end of each loop, 32 tasks, every step count
cpu_ratio = max(timed["cpu", 32, s, "torch.func with vmap"][2] / timed["cpu", 32, s, l][1] for s in (1, 5) for l in loops)
assert cpu_ratio < 0.5, cpu_ratio
has("less than half the time of the loops on the processor", "cost: less than half", cost)
# "about tenfold or more": the fastest end of each loop over the slowest end of the batched way, on the card
card_ratio = min(timed["cuda", 32, s, l][1] / timed["cuda", 32, s, "torch.func with vmap"][2] for s in (1, 5) for l in loops)
assert card_ratio > 9.5, card_ratio
has("on the card the gap was about tenfold or more", "cost: tenfold", cost)
# "With 4 tasks the processor times overlapped": every loop range meets the batched way's range
for s in (1, 5):
    b = timed["cpu", 4, s, "torch.func with vmap"]
    assert all(timed["cpu", 4, s, l][1] <= b[2] and b[1] <= timed["cpu", 4, s, l][2] for l in loops), s
has("With 4 tasks the processor times overlapped", "cost: 4 tasks overlap", cost)
pilot = read(P + "pilot/company.stdout.txt")
for a, b in (("0.31475 slope 0.40465", "changed by 0.315 for each unit of the push, and the slope said 0.405"), ("0.38608 slope 0.38608", "both said 0.386")):
    has(a, a, pilot); has(b, b)
print(n, "statements agree with the saved results")
