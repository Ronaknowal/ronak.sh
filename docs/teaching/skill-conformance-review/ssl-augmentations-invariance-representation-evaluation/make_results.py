"""python -B make_results.py <folder with the saved runs> : writes src/learn/data/ssl-views-results.js"""
import base64, io, json, pathlib, sys
import numpy as np
from PIL import Image
ROOT = pathlib.Path(__file__).resolve().parents[4]
CODE = ROOT / "public/learn-code/ssl-views"
sys.path.insert(0, str(CODE))
from buttons import tin
runs = pathlib.Path(sys.argv[1])
R = json.loads((CODE / "results.json").read_text())
col = lambda rows, k: [round(r[k], 4) for r in rows]
S = R["scores"]
dial = {k: {str(r): col(S[f"reach {r}"], k) for r in R["reaches"]} for k in ("holes few", "family few", "twin")}
floors = {n: {k: round(float(np.mean([r[k] for r in S[n]])), 3) for k in ("holes few", "family few", "twin")} for n in ("untrained", "pixels", "ring waves", "mean colour", "description")}
few = {k: [round(float(np.mean(v)), 4) for v in rows] for k, rows in R["few"].items()}
T = tin(1000)["test"]
def uri(x):
    im = Image.fromarray((x.transpose(1, 2, 0).clip(0, 1) * 255).round().astype(np.uint8))
    b = io.BytesIO(); im.save(b, "PNG", optimize=True)
    return "data:image/png;base64," + base64.b64encode(b.getvalue()).decode()
kind = lambda f, b, after=0: next(i for i in range(4 * after, 2000, 4) if T["four"][i] == f and T["blue"][i] == b)
first = kind(0, 0, 3)
rows = [first, kind(1, 1), kind(1, 0), first + 2, kind(0, 1)]
photos = [dict(src=uri(T["x"][i]), four=int(T["four"][i]), blue=int(T["blue"][i]), button=int(T["button"][i])) for i in rows]
d = np.load(runs / "dial.npz")
j = int(np.flatnonzero((d["tin"] == 1000) & (d["reach"] == 60))[0])
h = d["test"][j][rows[1]]
thin = lambda v: [float(f"{a:.3g}") for a in v[::20]] + [float(f"{v[-1]:.3g}")]
loss = {n: [thin(v) for v in np.load(runs / f"agree-{n}.npz")["loss"]] for n in ("plain", "leaky")}
C = {n: {k: round(float(np.mean([r[k] for r in v])), 3) for k in ("spread", "rank", "z spread", "z rank", "h above 0")} for n, v in R["collapse"].items()}
out = dict(REACHES=R["reaches"], DIAL=dial, FLOORS=floors, FEW=few, PHOTOGRAPHS=photos, FEATURES=[round(float(v), 2) for v in h], AGREE_LOSS=loss, COLLAPSE=C)
text = "/* Written by make_results.py from public/learn-code/ssl-views/results.json and the saved runs. */\n" + "".join(f"export const {k} = {json.dumps(v)};\n" for k, v in out.items())
(ROOT / "src/learn/data/ssl-views-results.js").write_text(text, encoding="utf8", newline="\n")
print("photographs", rows, "bytes", len(text))
