"""python -B check_claims.py    reads files of this repository only and writes none (page.txt is written by check_page.mjs)
Labs against Python (pictures, stored answers, puzzles, paints), then every number of our own on the page against the results."""
import base64, hashlib, io, itertools, json, os, pathlib, re, subprocess, sys
sys.dont_write_bytecode = True
import numpy as np, torch
from PIL import Image
HERE = pathlib.Path(__file__).resolve().parent; ROOT = HERE.parents[3]; CODE = ROOT / "public/learn-code/ssl-pretext"; sys.path.insert(0, str(CODE))
import prints as P, puzzle
from turns import network, run
v = json.loads(subprocess.run(["node", str(HERE / "check_labs.mjs")], capture_output=True, check=True, text=True).stdout); saved = np.load(HERE / "lab-networks.npz")
text = (ROOT / "src/learn/data/ssl-pretext-data.js").read_text(encoding="utf8"); L = json.loads(re.search(r"export const LAYERS = (.*);", text)[1])
raw = lambda s: np.frombuffer(base64.b64decode(s), np.uint8).reshape(3, 32, 32).astype(np.float32) / 255 * 2 - .5
def compose(p, s):
    l = L[p]; d = np.full((3, 32, 32), -1, np.float32); on = np.array(list(l["date"])).reshape(5, 11) == "1"; d[:, 25:30, 19:30][:, on] = P.ORANGE[:, None]
    base = raw(l["blank"]) if s["thing"] is None else P.turn(raw(l["things"]), s["thing"])
    return P.put_together(base, 0 if s["light"] is None else P.turn(P.light_field(), s["light"]), None if s["date"] is None else P.turn(d, s["date"]))
for p, s, x in v["pictures"]: assert abs(compose(p, s) - np.array(x).reshape(32, 32, 3).transpose(2, 0, 1)).max() < 2e-4, (p, s)
def net(name):
    e, h = network()
    with torch.no_grad(): [q.copy_(torch.tensor(saved[f"{name} w{i}"][0])) for i, q in enumerate([*e.parameters(), *h.parameters()])]
    return torch.nn.Sequential(e, h)
X = np.stack([compose(p, s) for p, s, _, _ in v["answers"]]).astype(np.float32)
for j, (name, rep) in enumerate((("as-scanned", "none"), ("both", "both"))):
    lg = run(net(name), P.REPAIRS[rep](X)); q = np.exp(lg - lg.max(1, keepdims=True)); q /= q.sum(1, keepdims=True); A = np.array([a[2 + j] for a in v["answers"]])
    assert abs(q * 100 - A).max() < .6, name; ties = (np.sort(A, 1)[:, -1] == np.sort(A, 1)[:, -2]).sum(); same = (A.argmax(1) == q.argmax(1)).mean(); print(name, "answers agree", same, "ties after rounding", ties)
sheet = np.asarray(Image.open(CODE / "sheet.png"), np.float32) / 255; cell = lambda i: sheet[i // 16 * 32:i // 16 * 32 + 32, i % 16 * 32:i % 16 * 32 + 32].transpose(2, 0, 1)[None]
for l, e, g, p, order in v["seams"]:
    t = puzzle.cut(cell(32 + 6 * l + p), g); assert list(puzzle.ORDERS[puzzle.mismatch(puzzle.even_out(t) if e else t).argmin()]) == order, (l, e, g, p)
a, b = np.array([.75, .53, .22]), np.array([.25, .47, .78]); assert abs(a.mean() - b.mean()) < 1e-9
for q, r in v["paints"]:
    grid = [(q * ((c - a) ** 2).sum() + (1 - q) * ((c - b) ** 2).sum(), w) for w in np.linspace(0, 1, 201) for c in [w * a + (1 - w) * b]]; best = min(grid)
    assert abs(best[0] - r["error"]) < 1e-4 and abs(best[1] - q) < .006
bmp = np.asarray(Image.open(io.BytesIO(base64.b64decode(v["bitmap"].split(",")[1]))), float) / 255; assert abs(bmp.transpose(2, 0, 1) - compose(0, dict(thing=0, light=0, date=0))).max() < .003
print("labs agree:", len(v["pictures"]), "pictures,", len(v["answers"]), "states,", len(v["seams"]), "puzzles,", len(v["paints"]), "paint shares")
T = puzzle.table(); labs = (ROOT / "src/learn/components/lesson-labs/ssl-pretext-reading-flow/SslpLabs.jsx").read_text(encoding="utf8")
assert json.loads(re.search(r"SEAM = (.*);", labs)[1]) == [[T["0|0"], T["0|1"]], [T["0.4|0"], T["0.4|1"]]]
stamp, page = (HERE / "page.txt").read_text(encoding="utf8").split("\n", 1)
assert stamp == hashlib.sha256((ROOT / "src/learn/data/topics/ssl-pretext.jsx").read_bytes()).hexdigest(), "page.txt is older than the page: build it and run check_page.mjs"
page = re.sub(r"\s+", " ", page.replace("−", "-").replace("\u00a0", " "))
exec((HERE / "claims.py").read_text(encoding="utf8"))
