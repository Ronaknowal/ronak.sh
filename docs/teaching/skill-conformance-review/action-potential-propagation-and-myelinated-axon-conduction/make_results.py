"""Gather the saved program outputs (public/learn-code/propagation/*.json) into
src/learn/data/propagation-results.js, which the page, its drawings and its labs read.
Numbers are copied, never rounded here; the page rounds once.
Run from the repository root:  python docs/teaching/skill-conformance-review/<topic>/make_results.py"""
import json, os, sys

sys.stdout.reconfigure(encoding="utf-8")
ROOT = os.getcwd()
SRC = os.path.join(ROOT, "public", "learn-code", "propagation")
OUT = os.path.join(ROOT, "src", "learn", "data", "propagation-results.js")


def load(name):
    return json.load(open(os.path.join(SRC, name), encoding="utf-8"))


e1 = load("e1_bare.json")
m = e1["map"]
# the bare-axon map is thinned for the drawing: every second time and place
e1["map"] = dict(t=m["t"][::2], x_mm=m["x_mm"][::2], V=[row[::2] for row in m["V"][::2]], v=m["v"],
                 duration_ms=m["duration_ms"], length_mm=m["length_mm"])
e3 = [r for g in range(4) for r in load(f"e3_spacing_{g}.json")["rows"]]
unbal = load("e3_nok_unbalanced.json")["rows"]
maps = load("maps.json")
for k, mp in maps["maps"].items():
    mp["t"] = mp["t"][::2]; mp["V"] = mp["V"][::2]
data = dict(
    e1=e1, e2=load("e2_diameter.json"), e3=e3, e3fine=load("e3_fine.json"),
    e3unbalanced=[dict(name=r["cell"]["name"], max_slope=r["max_slope"]) for r in unbal],
    wu=load("wu.json"), maps=maps,
    margins=load("e4_margins_0.json")["rows"] + load("e4_margins_1.json")["rows"],
    ratio=load("e4_margins_2.json")["rows"],
    thin=load("e5_demyelin_0.json")["rows"], thinShort=load("e5_demyelin_1.json")["rows"],
    thinWarm=load("e5_demyelin_2.json")["rows"],
)
with open(OUT, "w", encoding="utf-8") as f:
    f.write("/* Saved outputs of the programs in public/learn-code/propagation/, gathered by make_results.py.\n"
            " * Do not edit by hand: run the programs, then make_results.py. */\n")
    for k, v in data.items():
        f.write(f"export const {k} = {json.dumps(v, separators=(',', ':'))};\n")
print(f"wrote {OUT} ({os.path.getsize(OUT)} bytes)")
