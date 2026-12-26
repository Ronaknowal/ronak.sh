"""python -B make_results.py : public/learn-code/task-vectors/results.json -> src/learn/data/task-vectors-results.js (what the drawings and labs read)."""
import json, os
HERE = os.path.dirname(os.path.abspath(__file__)); REPO = os.path.abspath(os.path.join(HERE, "../../../.."))
r = json.load(open(os.path.join(REPO, "public/learn-code/task-vectors/results.json"), encoding="utf8"))
N = str(r["N"])

def rnd(v):
    if isinstance(v, float): return round(v, 6)
    if isinstance(v, dict): return {k: rnd(x) for k, x in v.items()}
    if isinstance(v, list): return [rnd(x) for x in v]
    return v

SWAPS = ("arrow | no receipts", "arrow | town B", "asked ride | town B")
CONTROLS = ("control: own state back | town B", "control: third town | town B", "control: town A, other receipts | town B", "control: random numbers | town B")
def swap(block):
    out = {}
    for kind in ("free", "read_first"):
        t = block[kind]["score"]
        out[kind] = dict(tests={k: t[k] for k in SWAPS}, controls={k: {b: {c: {"median": v["median"], "low": v["low"], "high": v["high"]} for c, v in row.items()} for b, row in t[k].items()} for k in CONTROLS},
                         chosen=block[kind]["chosen"])
    return out

cos = lambda rows: [{k: v for k, v in row.items()} for row in rows]
page = dict(
    N=r["N"], points=r["points"], seeds=r["seeds"], rate=r["rate"], K=r["exam_K"],
    rivals=r["rivals"], rivalsMedian=r["rivals_median"],
    share={K: {p: v for p, v in by.items()} for K, by in r["share"].items()}, medianShare={K: by[N] for K, by in r["median_share"].items()},
    against={K: {m: {k: iv[k] for k in ("mean", "low", "high", "verdict")} for m, iv in by.items()} for K, by in r["against"].items()},
    readFirstMinusFree=r["read_first_minus_free"], ownRate=r.get("own_rate"),
    departure={p: dict(free=cos(v["free"]), readFirst=cos(v["read_first"])) for p, v in r["departure"].items()},
    rivalsToOneStep=r["departure_of_rivals_to_one_step"], stepEarlyMinusLate=r["step_share_early_minus_late"], distanceIsExtraError=r["distance_equals_extra_error"],
    order=r["order"], swap={step: swap(b) for step, b in r["swap"].items()}, machines=r["machines"],
    notes={p: r["notes"][p] for p in ("0", N)}, noteSummary=r["note_summary"], readoutReference=r["readout_reference"],
    longer=r.get("longer"), oneLayer=r["one_layer"], search=r["search"], law=r["law"], leastSquaresBatches=r["least_squares_batches"], stack=r["stack"], hand=r["hand"], traffic=r["traffic"])
text = "/* Made by make_results.py from public/learn-code/task-vectors/results.json; see data-provenance.md there. Shares of the fare difference still missing, weights of swap fits, cosines. */\nexport default " + json.dumps(rnd(page), separators=(",", ":")) + ";\n"
open(os.path.join(REPO, "src/learn/data/task-vectors-results.js"), "w", encoding="utf8", newline="\n").write(text)
print(len(text), "characters")
