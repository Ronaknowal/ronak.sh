"""python -B check_claims.py <page.txt> : lab model against Python, and the numbers of the page against the runs and programs."""
import json, os, re, subprocess, sys
sys.dont_write_bytecode = True        # this check only reads; it writes nothing into the repository
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); CODE = os.path.abspath(os.path.join(HERE, "../../../../public/learn-code/ntm")); PAGE = os.path.abspath(sys.argv[1]); sys.path.insert(0, CODE); os.chdir(CODE)
import finding_holes as f, one_slip as o
from summarise import CARRIES, counts, fisher, load, wilson
v = json.loads(subprocess.run(["node", os.path.join(HERE, "check_labs.mjs")], capture_output=True, check=True, text=True).stdout)
gap = lambda pairs: max(np.abs(np.asarray(a, float) - np.asarray(b, float)).max() for a, b in pairs)
print("write lab", gap([(r, o.read(o.soft_write(o.RACK, np.array([0, 1 - a, a, 0]), np.full(3, e), o.NEW_SLIP)[1], np.array([0, 1 - a, a, 0]))) for a, e, r in v["write"]]))
rows, key = np.array([[1, 0, 0], [.6, .8, 0], [0, 1, 0], [0, 0, 1]]), np.array([1, 0, 0.])
print("dials lab", gap([(w, f.sharpen(f.shift(g * f.by_content(rows, key, b) + (1 - g) * np.eye(4)[2], 0, 1 - on, on), gamma)) for b, g, on, gamma, w in v["dials"]]))
print("walk lab", gap([(w, f.walk(n, 128, (0, 1 - on, on), gamma)) for n, on, gamma, w in v["walks"]]))
soft = lambda z: ((o.read(o.RACK, o.softmax(np.array([0, z, 1.2, 0]))) - np.array([0, 1, 1])) ** 2).sum()
print("choice drawing", gap([(a, soft(z)) for z, a, _ in v["soft"]]), [h for *_, h in v["soft"]])
print("full rack lab: waiting, long run, lost of asked, lost with the list", [(k, round(c, 3), round(r / n, 3), fr) for k, c, _, n, r, fr in v["ring"]])
assert all(abs(c - f.lost_by_ring(k)) < 1e-12 and fr == 0 for k, c, _, n, r, fr in v["ring"])

page = re.sub(r"\s+", " ", open(PAGE, encoding="utf8").read().replace("−", "-").replace("\u00a0", " ")); bad = []
def need(*texts):
    for t in texts:
        if re.sub(r"\s+", " ", t) not in page: bad.append(t)
runs = load("runs/final"); seeds = set()
def cell(k, n): lo, hi = wilson(k, n); return f"{k} of {n} ({100 * lo:.0f}–{100 * hi:.0f}%)"
get = lambda task, m, steps=2500: next(r for (t, a, _, s), r in runs.items() if (t, a, s) == (task, m, steps))
order = [("NTM", "copy", "ntm", 2500), ("LSTM", "copy", "lstm-192", 2500), ("LSTM, three times the steps", "copy", "lstm-192", 7500), ("Attention, ordinary positions", "copy", "attention-ordinary", 2500),
         ("Attention, rotary positions", "copy", "attention-rotary", 2500), ("Rule built in: plain tape", "copy", "tape", 2500), ("Rule built in: attention, restarted count", "copy", "attention-restart-32", 2500),
         ("NTM", "lookup", "ntm", 2500), ("NTM, better start", "lookup", "ntm-both-starts", 2500), ("Plain tape, better start", "lookup", "tape-open-reading", 2500), ("DNC", "lookup", "dnc", 2500), ("Attention without positions", "lookup", "attention-none", 2500)]
tables = re.sub(r"\s+", "", page)
UNUSED = {"tape": 1170, "tape-open-reading": 1170, "dnc": 780}       # stored, never read: 18 * 65 writing dials; 12 * 65 outputs. Slopes exactly 0: test_ntm.py
def row(name, r, weights=True):
    c, n = counts(r), len(r); assert len({x["seed"] for x in r}) == n and min(x["seed"] for x in r) == 200
    t = name + (f"{r[0]['weights'] - UNUSED.get(r[0]['machine'], 0):,}" if weights else "") + "".join(cell(c[k], n) for k in (10, 20, 40))
    if re.sub(r"\s+", "", t) not in tables: bad.append(t)
for name, task, m, steps in order: row(name, get(task, m, steps))
row("with the line", get("copy", "ntm"), False); row("without", get("copy_no_line", "ntm"), False)
k = lambda *a: (counts(get(*a))[10], len(get(*a)))
for name, a, b, printed in (("tape, NTM", k("copy", "tape"), k("copy", "ntm"), "0.53"), ("line", k("copy", "ntm"), k("copy_no_line", "ntm"), "0.02"), ("starts", k("lookup", "ntm-both-starts"), k("lookup", "ntm"), "0.21"), ("DNC, NTM", k("lookup", "dnc"), k("lookup", "ntm"), "0.04"),
    ("DNC, better start", k("lookup", "dnc"), k("lookup", "ntm-both-starts"), "0.61"), ("attention, better start", k("lookup", "attention-none"), k("lookup", "ntm-both-starts"), "0.01")):
    assert f"{fisher(*a, *b):.2f}" == printed, name; need("p = " + printed)
assert sum(r["nights_right"]["20"] for r in get("copy", "lstm-192", 7500)) == 0
ends = [(r["loss"][40], r["loss"][49]) for r in get("copy", "lstm-192")]; print("LSTM loss at 2,000 and at the end", ends); assert all(a > b for a, b in ends)
loss = {r["seed"]: r["loss"] for r in get("copy", "ntm")}
print("lowest loss before the jump: seed 204", min(loss[204][:28]), "seed 201", min(loss[201][:22]), "| after", loss[204][28:31], loss[201][21:24])
lines = open("failed_runs.stdout.txt", encoding="utf8").read().split("copy tape")[0].split("copy_no_line ntm")[1].strip().splitlines()
hit = [re.search(r"empty slip +(\d+) of 30, without (\d+) of 170", x).groups() for x in lines]
print("without the line: runs that lose nearly all nights with an empty slip", sum(int(a) <= 2 for a, _ in hit), [b for a, b in hit if int(a) <= 2])
need(*open("one_slip.stdout.txt").read().strip().splitlines(), *open("finding_holes.stdout.txt").read().strip().splitlines())
need("0.789", "0.401", "0.124, 0.338, 0.413 and 0.124", "0.164, -0.533, 0.339 and 0.030")
print("total runs", sum(len(r) for d in ("runs/settings", "runs/final") for r in load(d).values()))
body = page[:re.search(r"Practice ?Each task", page).start()]
print("practice answers in the body:", [t for t in ("0.84", "0.68", "0.178", "clear the rack", "0.97", "reverse_machine") if t in body])
print("missing from the page:", bad)
