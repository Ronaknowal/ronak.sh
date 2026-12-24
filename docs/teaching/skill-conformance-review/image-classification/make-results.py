"""Numbers and pictures for the drawings of the lesson, read from the finished runs.
python -B make_results.py <programme folder> <figures.webp> <image-classification-results.js> <check file of export-page-data.py>"""
import json, os, sys
from pathlib import Path
import numpy as np, torch
from PIL import Image
code, sheet_file, js_file, check_file = map(lambda p: Path(p).resolve(), sys.argv[1:5]); sys.path.insert(0, str(code)); os.chdir(code)
import report as rp
from choices import C, POLICY
from final_test import CONDITIONS, altered
from network import change
from probe import probe
from features import load_features
from scipy.special import softmax
from sklearn.linear_model import LogisticRegression
from sklearn.neighbors import KNeighborsClassifier
from sklearn.model_selection import cross_val_predict
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from digits import XA, yA, XB, yB
from shelf import KINDS, SURFACES, draw, load, make_set, new_object, new_session
from shortcut import stamp
from split import histogram, small_pixels
d, y, objects = rp.d, rp.y, rp.objects
a = load("train-A")
R = lambda v: round(float(v), 4)
iv = lambda rows: [R(np.mean(rows)), *map(R, rp.interval(rows))]
pics = {}

for kind, k in (("mug", 0), ("tumbler", 1)):          # opening: the last mug picture has its handle hidden
    for j in range(40):
        rows = np.flatnonzero(a["object"] == 1000 * k + j)
        if k == 0:
            seen, hidden = rows[a["handle"][rows] > 6], rows[a["handle"][rows] < .5]
            if len(seen) < 3 or not len(hidden): continue
            rows = [*seen[:3], hidden[0]]
        elif a["surface"][rows[0]] == mug_surface: continue
        for i in range(4): pics[f"{kind}{i}"] = a["x"][rows[i]]
        mug_surface = a["surface"][rows[0]]; break

def pair(kinds, seed, same_glaze=False, places=None):
    """Pictures of one or two chosen objects on one surface."""
    g = np.random.default_rng(seed); s = new_session(g, "train", "gravel"); return g, s

g = np.random.default_rng(3); s = new_session(g, "train", "brick"); mug, bowl = new_object("mug", g), new_object("bowl", g)
for o in (mug, bowl): o["band"] = None
mug.update(height=.5, radius=.17); bowl.update(height=.22, radius=.26)
import shelf
one, _ = draw(bowl, s, np.random.default_rng(9), place=(.31, .93)); two, _ = draw(mug, s, np.random.default_rng(9), turn=.2, place=(.70, .86))
empty, _ = draw(mug, s, np.random.default_rng(9), show_object=False); mask = (np.abs(one.astype(int) - empty).max(2) > 0)[..., None]
cut = np.zeros((64, 64, 1), bool); cut[:, :33] = True
both = np.where(cut, one, two)
pics["both"] = both

glaze, g = np.array([.72, .33, .20]), np.random.default_rng(5); s = new_session(g, "train", "gravel")
for kind, h, r in (("mug", .56, .20), ("bottle", .84, .155)):
    o = new_object(kind, g); o.update(glaze=glaze, band=None, gloss=.25, height=h, radius=r)
    p, _ = draw(o, s, np.random.default_rng(12), turn=.15); pics[f"same-{kind}"] = p
    small = p.reshape(16, 4, 16, 4, 3).mean((1, 3)).round().astype("uint8"); pics[f"same-{kind}-small"] = small.repeat(4, 0).repeat(4, 1)
    box = (p.astype(int) * 6 // 256).reshape(-1, 3); key = box @ [36, 6, 1]; count = np.bincount(key, minlength=216)
    shown = np.concatenate([np.repeat(k, count[k]) for k in range(216)])
    pics[f"same-{kind}-colours"] = ((np.stack([shown // 36, shown // 6 % 6, shown % 6], 1) + .5) * 256 / 6).astype("uint8").reshape(64, 64, 3).transpose(1, 0, 2)

row = [r for r in np.flatnonzero((a["y"] == 0) & (a["handle"] > 8))][4]
x = (torch.from_numpy(a["x"][row][None]).permute(0, 3, 1, 2).float() / 255 - .5) / .25
back = lambda t: ((t[0].permute(1, 2, 0).numpy() * .25 + .5).clip(0, 1) * 255).round().astype("uint8")
def view(x, x0, y0, side):
    t = lambda c: 2 * (c + side / 2) / 64 - 1
    M = torch.tensor([[[side / 64, 0, t(x0)], [0, side / 64, t(y0)]]]).float()
    return torch.nn.functional.grid_sample(x, torch.nn.functional.affine_grid(M, x.shape, align_corners=False), align_corners=False, padding_mode="reflection")
pics["change-plain"] = a["x"][row]; pics["change-mirror"] = back(x.flip(3)); pics["change-down"] = back(x.flip(2)); pics["change-colour"] = back(x[:, [1, 2, 0]] * 1.05 + .05)
body = 26 if (np.abs(a["x"][row].astype(int) - 0).sum() > 0) else 26
pics["change-mild"] = back(view(x, 5, 8, 55)); pics["change-severe"] = back(view(x, 22, 28, 20))

run = rp.RUNS["A"][0]; p = softmax(run["probe__clean"], 1); T = rp.temperature(run["probe__validation"], load("validation")["y"])
p = softmax(run["probe__clean"] / T, 1); answer = p.argmax(1)
gallery = []
for r in sorted(np.flatnonzero(answer != y), key=lambda r: -p[r].max()):
    if len(gallery) < 10: pics[f"wrong{len(gallery)}"] = d["x"][r]; gallery.append(dict(kind=KINDS[y[r]], says=KINDS[answer[r]], p=R(p[r].max()), handle=R(d["handle"][r])))

h = d["handle"]
groups = [("under 1 pixel", "<1", (y == 0) & (h < 1)), ("1 to 3 pixels", "1–3", (y == 0) & (h >= 1) & (h < 3)), ("3 to 5 pixels", "3–5", (y == 0) & (h >= 3) & (h < 5)), ("over 5 pixels", ">5", (y == 0) & (h >= 5)), ("tumblers", "tum-", y == 1)]
handle = [dict(name=n, short=t, count=int(m.sum()), probe=[R((rp.RUNS[k][0]["probe__clean"][m].argmax(1) == 0).mean()) for k in "AB"], net=[R((r[f"{POLICY}__clean"][m].argmax(1) == 0).mean()) for r in rp.RUNS["A"]]) for n, t, m in groups]

names = ["clean", "blur 1.2", "blur 2.4", "noise 0.12", "noise 0.25", "dark ×0.35", "dark ×0.18"]
show = [r for r in np.flatnonzero((y == 0) & (h > 7))][3]; Ts = [rp.temperature(r[f"{POLICY}__validation"], load("validation")["y"]) for r in rp.RUNS["A"]]; changed = []
for i, (c, n) in enumerate(zip(CONDITIONS, names)):
    pics[f"condition{i}"] = altered(d["x"], c)[show]; z = [r[f"{POLICY}__{c}"] for r in rp.RUNS["A"]]
    a1 = [(s.argmax(1) == y).mean() for s in z]; a2 = [softmax(s / t, 1).max(1).mean() for s, t in zip(z, Ts)]
    changed.append(dict(name=n, right=R(np.mean(a1)), sure=R(np.mean(a2)), rights=list(map(R, a1)), sures=list(map(R, a2))))

for surface in ("brick", "gravel"):
    s2 = make_set("train", 5, 1, 111, ["mug", "tumbler"], lambda k, j: surface)
    pics[f"mug-{surface}"], pics[f"tumbler-{surface}"] = s2["x"][2], s2["x"][5 + 2]
five = make_set("test", 20, 2, 321); b = five["x"][np.flatnonzero(five["y"] == 2)[4]]; pics["stamp-off"], pics["stamp-on"] = b, stamp(b[None])[0]

ladder = [dict(name="same kind always", sets=[iv((y == 0)[None])] * 2)]
fits = {}
for name, f, model in [("colours", histogram, "l"), ("16 × 16 pixels", small_pixels, "l")]:
    out = []
    for data in "AB":
        t = load(f"train-{data}"); m = make_pipeline(StandardScaler(), LogisticRegression(C=.01, max_iter=3000)).fit(f(t["x"]), t["y"]); out.append(iv((m.predict(f(d["x"])) == y)[None]))
    ladder.append(dict(name=name, sets=out))
for name, key in [("small network, no changes", "no change"), ("small network, chosen changes", POLICY), ("pretrained, probe", "probe"), ("pretrained, fine-tuned", "fine-tuned")]:
    ladder.append(dict(name=name, sets=[iv(rp.right(k, key)) for k in "AB"]))

belief = cross_val_predict(LogisticRegression(max_iter=1000), XB, yB, cv=5, method="predict_proba")[np.arange(len(yB)), yB]
order = np.argsort(belief)
digits = dict(six=XA[np.flatnonzero(yA == 6)[1]], nine=XA[np.flatnonzero(yA == 9)[2]], doubt=[dict(label=int(yB[i]), values=XB[i]) for i in order[:8]])
clean = lambda v: [round(float(q), 4) for q in v]
digits = dict(six=clean(digits["six"]), nine=clean(digits["nine"]), doubt=[dict(label=q["label"], values=clean(q["values"])) for q in digits["doubt"]])

n, columns = len(pics), 10; rows = -(-n // columns); big = np.zeros((rows * 64, columns * 64, 3), "uint8")
for i, p1 in enumerate(pics.values()): big[i // columns * 64:i // columns * 64 + 64, i % columns * 64:i % columns * 64 + 64] = p1
Image.fromarray(big).save(sheet_file, lossless=True, method=6)
check = json.loads(check_file.read_text())
line = lambda name, v: f"export const {name} = {json.dumps(v, ensure_ascii=False)};\n"
js_file.write_text("/* Written by docs/teaching/skill-conformance-review/image-classification/make-results.py from the finished runs. */\n" +
    line("SHEET", [columns, rows]) + line("PICTURES", {k: i for i, k in enumerate(pics)}) + line("ANSWERS", [2, -1.5, 1.6, -2.5, -3]) + line("LADDER", ladder) + line("GALLERY", gallery) +
    line("HANDLE", handle) + line("CHANGED", changed) + line("DIGITS", digits) + line("CROPS", check["crops"]), encoding="utf8")
print("temperature", T); print(json.dumps(gallery, indent=0)); print(sheet_file.stat().st_size, js_file.stat().st_size)
Image.fromarray(big).resize((columns * 128, rows * 128), 0).save(code / "figures-check.png")
