"""python -B make_results.py : writes src/learn/data/masked-autoencoders-results.js from public runs/ and prints what the page quotes."""
import base64, json, os, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, "../../../.."); CODE = os.path.abspath(os.path.join(ROOT, "public/learn-code/masked-autoencoders"))
sys.path.insert(0, CODE); os.chdir(CODE)
import report
from mats import lamp_variance
e, v = report.load(), report.rivals(); r3 = lambda q: [round(float(z), 3) for z in q]
steps = sorted({s for t, p, q, s in e if (t, p, q) == ("raw", "mats", 0.5)})
byte = lambda z, top: base64.b64encode(np.round((np.clip(z, -top, top) + top) / (2 * top) * 255).astype("u1").tobytes()).decode()
g = {k: np.array(q) for k, q in json.load(open("runs/example.json")).items()}
hole = np.zeros(64, bool); hole[g["hidden"]] = True; hole = np.kron(hole.reshape(8, 8), np.ones((4, 4), bool)); T, E = 0.55, 2.2
total = lamp_variance() + 0.015
out = dict(mats=dict(covered=byte(np.where(hole, -T, g["x"]), T), rawWhole=byte(g["x"], T), rawTruth=byte(g["x"], T), rawAnswer=byte(g["raw_answer"], T), evenedTruth=byte(g["evened"], E), evenedAnswer=byte(g["evened_answer"], E),
           lamp=byte(g["lamp"], T), weave=byte(g["weave"], T), grain=byte(g["x"] - g["lamp"] - g["weave"], T),
           note="The first test mat of the first pair of networks, after 1,000 steps; it was not picked. In the right-hand pictures only the holes come from the network."),
           exact=dict(lampOnly=round(0.015 / total, 4), floor=round(0.01 / total, 4)))
ph = json.load(open("blending-photos.json")); out["between"] = ph["between"]
out["blending"] = dict(random={n: [ph[f"random {s}"][n] for s in (0.1, 0.25, 0.5, 0.75, 0.9)] for n in sorted(ph["between"], key=ph["between"].get)})
arms = [t for t in ("raw", "evened", "copy") if (t, "mats", 0.5, steps[0]) in e]
loss = json.load(open("runs/losses.json"))
out["curves"] = dict(steps=steps, lossSteps=[100 * (i + 1) for i in range(len(loss["raw"][0]))], rawLoss=[r3(q) for q in loss["raw"]],
                     **{t: np.round(np.array([e[t, "mats", 0.5, s]["weave"] for s in steps]).T, 3).tolist() for t in arms})
out["rivals"] = {n: r3(q["weave"]) for n, q in v.items()}
out["words"] = {t: {str(s): r3(e[t, "mats", 0.5, s]["weave"]) for s in steps} for t in ("words-raw", "words-evened")}
out["shares"] = {str(q): {str(s): r3(e["evened", "mats", q, s]["weave"]) for s in (report.MAIN, report.END)} for q in sorted({q for t, p, q, s in e if t == "evened" and p == "mats"})}
out["tune"] = {n: dict(probe=r3(q["probe"]), tuned=r3(q["tuned"])) for n, q in report.tuned().items()}
with open(os.path.join(HERE, ROOT, "src/learn/data/masked-autoencoders-results.js"), "w", encoding="utf8", newline="\n") as f:
    f.write("// Written by make_results.py from public/learn-code/masked-autoencoders/runs. Do not edit by hand.\nexport default " + json.dumps(out) + ";\n")
