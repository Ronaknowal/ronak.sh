"""Writes src/learn/data/ocr-data.js and the pictures of the lesson from the saved runs. Run with -B."""
import json, os, sys, numpy as np, cv2
R = r"C:/Personal Projects and files/Portfolio/Portfolio/"; S = r"C:/Users/ronak/AppData/Local/Temp/claude/ac4861d101058b57/701e4fc4-ad79-4ae0-8fb2-6895880c08a5/scratchpad/ocr/"
P = R + "public/learn-code/ocr/"; sys.path[:0] = [S + "src", P]; os.chdir(S + "src")
from PIL import Image, ImageDraw, ImageFont
import prepare as pr, r3
from page import FONT
out = {}
notice = json.load(open(P + "notice.json")); out["notice"] = notice
def stop(font):
    dot = pr.full_stop(FONT[font], 42); a = [dot] + [cv2.medianBlur(dot, k) for k in (3, 5, 7)]
    y, x = np.where(dot < 250); y0, x0 = (y.min() + y.max()) // 2 - 6, (x.min() + x.max()) // 2 - 6
    return [q[y0:y0 + 13, x0:x0 + 13].tolist() for q in a]
out["stops"] = {f: stop(f) for f in ("SourceSans", "NotoSerif")}
page = np.asarray(Image.open(P + "notice.png").convert("L")); part = page[215:480, 100:1560]
rows = {}
for d in (0, 3):
    a = pr.turn(part, d) if d else part; k = 0.3; small = cv2.resize(a, None, fx=k, fy=k, interpolation=cv2.INTER_AREA)
    Image.fromarray(small).save(P + f"rows-{d}.png", optimize=True); ink = pr.row_ink(a); n = a.shape[0] // 4
    rows[d] = dict(size=[small.shape[1], small.shape[0]], ink=[round(float(v), 1) for v in ink[:4 * n].reshape(n, 4).mean(1)])
out["rows"] = rows
# "100" from the notice as a small line
l = next(l for l in notice["lines"] if "100" in l["text"]); f = ImageFont.truetype(FONT["NotoSerif"], 34); x = l["box"][0] + f.getlength(l["text"].split("100")[0])
out["hundred"] = [round(x) - 3, l["box"][1] - 2, round(x + f.getlength("100")) + 3, l["box"][3] + 1]

# cleaning lab: sums over the three pages of a font
import glob
rows = {}; missing = []
for f in ("SourceSans", "NotoSerif"):
    file = S + f"runs/r3-{f}.json"
    if not os.path.exists(file): missing.append(file); rows[f] = {c: {s: dict(edits=0, n=1, lost=0, stops=1, cer=0) for s in r3.STEP} for c in r3.COND}; continue
    d = json.load(open(file, encoding="cp1252")); rows[f] = {}
    for c in r3.COND:
        rows[f][c] = {}
        for s in r3.STEP:
            q = [o for o in d if (o["cond"], o["step"], o["dpi"]) == (c, s, 300)]; e, n = sum(o["edits"] for o in q), sum(o["n"] for o in q)
            rows[f][c][s] = dict(edits=e, n=n, cer=round(e / n, 5), lost=sum(o["lost"] for o in q), stops=sum(o["stops"] for o in q))
out["cleaning"] = dict(size=[390, 99], rows=rows)
if os.path.exists(S + "runs/lab-list.json"): d = json.load(open(S + "runs/lab-list.json", encoding="utf8")); out["listLines"], out["listTotals"] = d["lines"], d["totals"]
else: missing.append("lab-list"); out["listLines"] = [dict(true="stand-in", w=240, picture="list-0.png", label="stand-in", nb=[["stand-in", -1, 0], ["stand-on", -2, 1]])]; out["listTotals"] = dict(weights=[0, 1, 2, 4, 8], rows=[dict(words=0, hidden=0)] * 5)
out["skip"] = json.load(open(S + "runs/skip.json"))
print("MISSING", missing)
json.dump(out, open(S + "runs/assets1.json", "w"))
open(R + "src/learn/data/ocr-data.js", "w", encoding="utf8", newline="\n").write("// Shown data of the OCR lesson. Written by page-assets.py.\n" + "".join(f"export const {k} = {json.dumps(v, ensure_ascii=False, separators=(',', ':'))};\n" for k, v in out.items()))
print({k: len(json.dumps(v)) for k, v in out.items()}, out["hundred"]); print("\n".join("".join(" .:#"[min(3, (255 - v) // 64)] for v in r) for r in out["stops"]["NotoSerif"][3])); print("\n".join("".join(" .:#"[min(3, (255 - v) // 64)] for v in r) for r in out["stops"]["SourceSans"][0]))
