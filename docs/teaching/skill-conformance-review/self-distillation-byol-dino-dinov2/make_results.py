"""Writes src/learn/data/self-distill-results.js from the saved numbers. python make_results.py [--out FILE]"""
import argparse, base64, io, json, pathlib, sys
import numpy as np
from PIL import Image
ROOT = pathlib.Path(__file__).resolve().parents[4]
CODE = ROOT / "public/learn-code/self-distillation"
sys.dont_write_bytecode = True
sys.path.insert(0, str(CODE))
from houses import Houses, as_pictures

a = argparse.ArgumentParser(); a.add_argument("--out", default=ROOT / "src/learn/data/self-distill-results.js", type=pathlib.Path)
out = a.parse_args().out
M, V = json.loads((CODE / "measured.json").read_text()), json.loads((CODE / "curves.json").read_text())
CHOSEN = json.loads((CODE / "chosen.json").read_text())
TOWNS = range(11, 21)
slug = lambda arm: arm.replace(" ", "-").replace(",", "")


def key_of(number, arm, steps):
    rate = f"{CHOSEN['fixed random copy']['rate']:g}" if arm.startswith("fixed") else ""
    found = [k for k in M if k.startswith(f"town{number}_{slug(arm)}_rate{rate}") and k.endswith(f"_n{steps}")]
    assert len(found) == 1, (number, arm, steps, found)
    return found[0]


def picture(x):
    f = io.BytesIO(); Image.fromarray((as_pictures(x[None])[0] * 255).round().astype(np.uint8)).save(f, "PNG")
    return "data:image/png;base64," + base64.b64encode(f.getvalue()).decode()


ARMS = ["all parts", "no slow copy", "no forecast", "no forecast, faster copy", "both sides corrected", "neither part",
        "fixed random copy", "fixed random copy, same photograph", "all parts, plain start", "all parts, plain start, batch normalisation"]
DRAWERS = ["centred and sharp", "sharp only", "centred only", "neither push", "no slow copy"]
arms, drawers = {}, {}
for arm in ARMS:
    keys = [key_of(n, arm, 4800) for n in TOWNS]
    arms[arm] = dict(few=[round(M[k]["few"], 3) for k in keys], steps=V[keys[0]][0], curves=[V[k][1] for k in keys])
for arm in DRAWERS:
    keys = [key_of(n, arm, 2400) for n in TOWNS]
    drawers[arm] = dict(steps=V[keys[0]][0], own=[V[k][2] for k in keys], every=[V[k][3] for k in keys])
rivals = {k: round(float(np.mean([M[f"town{n}_{k}"]["few"] for n in TOWNS])), 3) for k in ("untrained", "hand rule", "linear CCA")}
tells = [[round(100 * v / np.log(2)) for v in M[key_of(n, "centred and sharp", 2400)]["tells"]] for n in TOWNS]
some = Houses(6, [1, 77]); some.has[:] = [[1, 1, 1, 0, 1, 0], [0, 0, 1, 1, 0, 1], [1, 0, 0, 1, 0, 0], [0, 1, 0, 0, 1, 1], [1, 1, 0, 1, 1, 1], [0, 0, 0, 0, 0, 0]]
rng = np.random.default_rng(77)
shots = [some.photograph(np.arange(6), rng) for _ in range(3)]
rows = dict(HOUSES=[[picture(s[i]) for s in shots] for i in range(3)], ARMS=arms, DRAWER_ARMS=drawers, RIVALS=rivals, DRAWERS_TELL=tells)
text = "// Written by make_results.py from the lesson's saved numbers. Do not edit by hand.\n"
text += "".join(f"export const {k} = {json.dumps(v, separators=(',', ':'))};\n" for k, v in rows.items())
out.write_text(text, newline="\n", encoding="utf-8")
print(out, len(text))
