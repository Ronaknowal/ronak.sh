"""python -B make_page_data.py    (uses lab-networks.npz: the first of the ten networks of two boxes)
Writes public/learn-code/ssl-pretext/sheet.png and src/learn/data/ssl-pretext-data.js (pictures and stored answers for the labs)."""
import base64, json, pathlib, sys
import numpy as np, torch
from PIL import Image
ROOT = pathlib.Path(__file__).resolve().parents[4]; CODE = ROOT / "public/learn-code/ssl-pretext"; sys.path.insert(0, str(CODE))
import prints as P, puzzle, fields
from turns import network, run
saved = np.load(pathlib.Path(__file__).with_name("lab-networks.npz")); SHOW = 77                     # demonstration prints, in no experiment
things, kinds, _ = P.paper(3000, SHOW); blank = P.paper(3000, SHOW, thing=False)[0]; dates = P.date_layer(3000, SHOW)[0]; light = P.light_field()
full = P.put_together(things, light, dates)
def calm(x):                                                    # the page has no green: leave out prints with a green cast
    m = x.reshape(3, -1); return (m[1] - np.maximum(m[0], m[2]) > .04).mean() < .035
good = np.array([calm(x) for x in things])
first = lambda k, skip=0: int(np.flatnonzero((kinds == k) & good)[skip])
sheet = np.zeros((64, 3, 32, 32), np.float32) + .04
rng = np.random.default_rng(3); box = [first(k) for k in (0, 1, 2, 3, 4, 5, 6, 7)] + [first(k, 1) for k in (3, 0, 5, 4)]
box = [box[i] for i in rng.permutation(12)]; BOX_TURNS = rng.integers(0, 4, 12).tolist()
for i, (j, k) in enumerate(zip(box, BOX_TURNS)): sheet[i] = P.turn(full[j], k)
hero = first(0, 2); sheet[12] = full[hero]
for i, name in enumerate(("cover", "level", "both", "one box")): sheet[13 + i] = P.REPAIRS[name](full[hero:hero + 1])[0]
sheet[17] = things[hero]; sheet[18] = .5 + light; sheet[19] = P.put_together(np.full((3, 32, 32), .5, np.float32), 0, dates[hero])
x, ck, paint = P.paper(400, SHOW + 1, custom=.9)
pick = [int(np.flatnonzero((ck == k) & (paint == P.CUSTOM[k]))[0]) for k in (0, 7, 1, 6, 5, 4)]
for i, j in enumerate(pick): sheet[20 + i] = x[j]; sheet[26 + i] = np.clip(x[j], 0, 1).mean(0, keepdims=True)
puzzles = [first(k, 3) for k in (0, 4, 6, 2, 5, 7)]
PUZZLE = {}
for lit in (0, 1):
    z = np.clip(things[puzzles] + lit * light, 0, 1); sheet[32 + 6 * lit:38 + 6 * lit] = z
    q = np.round(z * 255) / 255
    for even in (0, 1):
        for gap in (0, 2, 4, 6):
            t = puzzle.cut(q, gap); PUZZLE[f"{lit}{even}{gap}"] = puzzle.mismatch(puzzle.even_out(t) if even else t).argmin(1).tolist()
f, crop = fields.photos(200, SHOW); keep = [calm(p) for p in f]; f, crop = f[keep], crop[keep]; sheet[48:51] = f[[int(np.flatnonzero(crop == c)[0]) for c in range(3)]]
img = (np.clip(sheet, 0, 1) * 255).round().astype(np.uint8).reshape(4, 16, 3, 32, 32).transpose(0, 3, 1, 4, 2).reshape(128, 512, 3)
Image.fromarray(img).save(CODE / "sheet.png", optimize=True)

# Lab 1: three prints, every cue absent or turned by 0 to 3 quarters, the first final seed of two boxes
three = [hero, first(3), first(4)]
pack = lambda z: np.clip((z + .5) / 2 * 255, 0, 255).round().astype(np.uint8); unpack = lambda b: b.astype(np.float32) / 255 * 2 - .5
L = [dict(kind=P.KINDS[kinds[j]], things=pack(things[j]), blank=pack(blank[j]), date="".join("1" if v >= 0 else "0" for v in dates[j][0, 25:30, 19:30].ravel())) for j in three]
def net(name):
    e, h = network()
    with torch.no_grad():
        for i, p in enumerate([*e.parameters(), *h.parameters()]): p.copy_(torch.tensor(saved[f"{name} w{i}"][0]))
    return torch.nn.Sequential(e, h)
nets = {"scanned": (net("as-scanned"), "none"), "both": (net("both"), "both")}; ANSWERS = {n: [] for n in nets}
for j, l in zip(three, L):
    X = []
    for t in range(5):
        for s in range(5):
            for d in range(5):
                base = P.turn(unpack(l["things"]), t - 1) if t else unpack(l["blank"])
                X.append(P.put_together(base, P.turn(light, s - 1) if s else 0, P.turn(dates[j], d - 1) if d else None))
    X = np.stack(X).astype(np.float32)
    for n, (m, rep) in nets.items():
        lg = run(m, P.REPAIRS[rep](X)); p = np.exp(lg - lg.max(1, keepdims=True)); p /= p.sum(1, keepdims=True)
        ANSWERS[n].append((p * 100).round().astype(int).ravel().tolist())
b64 = lambda a: base64.b64encode(a.tobytes()).decode()
out = dict(BOX_TURNS=BOX_TURNS, HERO=dict(kind="house"), PUZZLE=PUZZLE, LAYERS=[dict(kind=l["kind"], things=b64(l["things"]), blank=b64(l["blank"]), date=l["date"]) for l in L], ANSWERS=ANSWERS)
text = "/* Written by make_page_data.py from the programs in public/learn-code/ssl-pretext and the saved runs. */\n" + "".join(f"export const {k} = {json.dumps(v, separators=(',', ':'))};\n" for k, v in out.items())
(ROOT / "src/learn/data/ssl-pretext-data.js").write_text(text, encoding="utf8", newline="\n"); print(len(text), "bytes", kinds[box], hero)
