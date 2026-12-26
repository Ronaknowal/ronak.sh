"""python -B make_results.py : writes src/learn/data/siamese-results.js from the programs and their saved runs."""
import base64, json, math, os, struct, sys, zlib
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, "../../../.."); CODE = os.environ.get("SIA_CODE", os.path.join(ROOT, "public/learn-code/siamese"))
sys.path.insert(0, CODE)
from newts import album, photos
from twin import error_rates, table
from verify import load, pairs, ponds, questions, right_card


def png(p):
    """A 40 x 24 picture with 16 greys as a data address."""
    g = np.clip(np.round(np.asarray(p) / 1.1 * 15), 0, 15).astype(np.uint8); raw = b"".join(b"\0" + bytes((r[0::2] << 4) | r[1::2]) for r in g)
    part = lambda k, d: struct.pack(">I", len(d)) + k + d + struct.pack(">I", zlib.crc32(k + d))
    b = b"\x89PNG\r\n\x1a\n" + part(b"IHDR", struct.pack(">IIBBBBB", g.shape[1], g.shape[0], 4, 0, 0, 0, 0)) + part(b"IDAT", zlib.compress(raw, 9)) + part(b"IEND", b"")
    return "data:image/png;base64," + base64.b64encode(b).decode()


runs = [json.load(open(os.path.join(CODE, "runs", f"{k}.json"))) for k in range(6)]; rule = json.load(open(os.path.join(CODE, "runs", "rule.json"))); z = [load(k) for k in range(6)]
out = {"runs": {n: [round(100 * r[n]["eer"], 2) for r in runs] for n in runs[0] if not n.startswith("step")}, "asked": {n: [round(100 * r[n]["asked"], 2) for r in runs] for n in runs[0] if "asked" in runs[0][n] and not n.startswith("step")}}
dev, newts = album(200, 6, 2)                          # pictures at the start: the first four development newts, not chosen
out["sheet"] = [{"spots": [[round(float(v), 2) for v in s[1:]] for s in newts[i] if s[0]], "photos": [png(dev[i, j]) for j in range(3)]} for i in range(4)]
a, b = z[0]["dev"][0, 0], z[0]["dev"][0, 1]
out["twin"] = {"photos": [png(dev[0, 0]), png(dev[0, 1])], "vectors": [[round(float(v), 3) for v in q] for q in (a, b)], "distance": round(float(np.linalg.norm(a - b)), 3)}
hist = lambda v: [round(float(h), 5) for h in np.histogram(v, bins=40, range=(0, 2))[0] / len(v)]
for name, key in (("before", "untrained"), ("after", "test")): s, o = pairs(z[0][key]); out[name] = {"same": hist(s), "other": hist(o)}
cut = error_rates(*pairs(z[0]["dev"]))[2]; out["cut"] = round(float(cut), 3)
q = questions(z[0]["test"]); out["estimate"] = [[round(float(c), 2), round(float(ponds(*q, c)[2]))] for c in np.arange(0.40, 0.801, 0.02)]
bend = [photos(newts, [2], np.random.default_rng(5), [w])[0] for w in (0.0, 1.6, 3.2)]          # one photo, bent to the full size
out["bends"] = {"photos": [png(p) for p in bend], "rule": [round(100 * rule[k]["asked"], 2) for k in ("0.0", "1.6", "3.2")]}
n = [2, 3, 5, 10, 20, 50, 100, 200]; who = np.repeat(np.arange(200), 2); test = album(200, 6, 8899)[0]
from pose_rule import dark_spots
s = dark_spots(test[:, :3]).reshape(200, 3, -1); ds = table(s[:, 1:3].reshape(400, -1), s[:, 0]); dr = np.load(os.path.join(CODE, "runs", "rule.npz"))["0.0"].astype(np.float64)
out["cards"] = {"n": n, "nearest": [round(100 * float(np.mean([right_card(questions(t["test"])[0], who, k) for t in z])), 1) for k in n], "rule": [round(100 * right_card(dr, who, k), 1) for k in n], "spots": [round(100 * right_card(ds, who, k), 1) for k in n], "guess": [round(100 / k, 1) for k in n]}
out["batch"] = {"steps": [0, 100, 500, 1500], "tables": [[[round(float(v), 2) for v in r] for r in t] for t in z[0]["snapshots"]]}
t, rng, out["pond"] = z[0]["test"], np.random.default_rng(7), []
for _ in range(4):
    p = rng.permutation(200); cards, late = p[:40], np.r_[p[:16], p[40:64]]; r = rng.integers(1, 6, 40); d = table(t[late, r], t[cards, 0])
    out["pond"].append({"rows": [{"own": i if i < 16 else -1, "d": [round(float(v), 3) for v in d[i]]} for i in range(40)]})
d = table(t[:100, 1], t[:100, 0]); out["pick"] = {"cards": [png(x) for x in test[:100, 0]], "questions": [{"own": i, "photo": png(test[i, 1]), "d": [round(float(v), 3) for v in d[i]]} for i in range(12)]}
with open(os.path.join(ROOT, "src/learn/data/siamese-results.js"), "w", encoding="utf8", newline="\n") as f: f.write("// Written by make_results.py from the lesson's programs. Do not edit by hand.\nexport default " + json.dumps(out, separators=(",", ":")) + ";\n")
print("written", os.path.getsize(os.path.join(ROOT, "src/learn/data/siamese-results.js")) // 1000, "kB")
