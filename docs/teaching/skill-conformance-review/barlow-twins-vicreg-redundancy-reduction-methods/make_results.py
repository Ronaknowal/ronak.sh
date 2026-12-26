"""python -B make_results.py : writes src/learn/data/decorrelation-results.js from the lesson's programs and their files."""
import base64, json, os, struct, sys, zlib
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, "../../../..")
CODE = os.path.join(ROOT, "public/learn-code/decorrelation"); sys.path.insert(0, CODE)
from cases import Cases, as_pictures


def png(p):
    p = np.round(p * 255).astype(np.uint8); h, w, _ = p.shape
    raw = b"".join(b"\0" + r.tobytes() for r in p)
    chunk = lambda t, d: struct.pack(">I", len(d)) + t + d + struct.pack(">I", zlib.crc32(t + d))
    return "data:image/png;base64," + base64.b64encode(b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", w, h, 8, 2, 0, 0, 0)) + chunk(b"IDAT", zlib.compress(raw, 9)) + chunk(b"IEND", b"")).decode()


read = lambda f: json.load(open(os.path.join(CODE, f), encoding="utf8"))
exact, rng = read("exact.json"), np.random.default_rng([7, 7])
some = Cases(4, [7, 8]); some.has[:] = [[1, 0, 1, 0, 0, 1], [0, 1, 0, 1, 1, 0], [0, 0, 1, 0, 0, 0], [1, 1, 0, 0, 1, 1]]
two = [as_pictures(some.photograph(np.arange(4), rng)) for _ in range(2)]
out = {"PAIRS": [[png(two[0][i]), png(two[1][i])] for i in range(4)],
       "CARDS": {k: {"W": v["W"], "rank": v["rank"]} for k, v in exact["cards"].items()},
       "GRID": [{k: g[k] for k in ("d", "off", "loss", "rank", "use")} for g in exact["grid"]],
       "STRICTNESS": [{k: g[k] for k in ("d", "strict", "rank", "use")} for g in exact["barlow"]],
       "ARMS": {}, "WIDTH": {}, "SHIFT": {"1.5": {}, "3": {}}}
if os.path.exists(os.path.join(CODE, "results.json")):
    R = read("results.json")
    for k, r in R.items():
        kind, name = k.split("|", 1)
        if kind == "relu 1.5":
            out["ARMS"][name] = {m: r[m] for m in ("few", "z_rank") if m in r}
        if kind in ("relu 1.5", "relu 3"):
            out["SHIFT"][kind[5:]][name] = r["few"]
        if kind == "width":
            out["WIDTH"][name] = {"few": r["few"]}
with open(os.path.join(ROOT, "src/learn/data/decorrelation-results.js"), "w", encoding="utf8", newline="\n") as f:
    f.write("// Written by make_results.py from the lesson's programs. Do not edit by hand.\n")
    for k, v in out.items():
        f.write(f"export const {k} = {json.dumps(v)};\n")
