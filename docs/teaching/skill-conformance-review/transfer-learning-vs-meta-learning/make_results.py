"""python -B make_results.py [file] : writes src/learn/data/transfer-meta-results.js from the saved final runs."""
import json, os, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "../../../.."))
sys.path.insert(0, os.path.join(ROOT, "public/learn-code/transfer-meta"))
import results as r

S, P, O, G, T, H = "shared plus correction", "practise", "one answer", "products", "same ten", r.THREE
PAIRS = [("one-practise", "0/200", (O, "habit"), (P, "habit"), "5"), ("shared-practise", "0/200", (S, "habit"), (P, "habit"), "5"),
         ("agree one-practise", "1/200", (O, "habit"), (P, "habit"), "5"), ("agree shared-one", "1/200", (S, "habit"), (O, "habit"), "5"),
         ("same-practise", "0/200", (T, "habit"), (P, "habit"), "5"), ("few same-practise", "0/20", (T, "habit"), (P, "habit"), "5"),
         ("few shared-practise 5", "0/20", (S, "habit"), (P, "habit"), "5"), ("few shared-practise 10", "0/20", (S, "habit"), (P, "habit"), "10"),
         ("few all-practise 10", "0/20", (r.ALL, "habit"), (P, "habit"), "10"), ("few one decay-practise 5", "0/20", (r.FIRST, "habit"), (P, "habit"), "5"),
         ("products-own 1", "0/200", (G, "habit"), (P, "own"), "1"), ("products-own 3", "0/200", (G, "habit"), (P, "own"), "3"),
         ("products-shared own 1", "0/200", (G, "habit"), (S, "own"), "1"), ("products-shared own 3", "0/200", (G, "habit"), (S, "own"), "3"), ("products-shared own 5", "0/200", (G, "habit"), (S, "own"), "5"),
         ("products-three own 3", "0/200", (G, "habit"), (H, "own"), "3")]

def build():
    out, worlds = r.load(); cells, by_world, held = {}, {}, {}
    for cell, arms in out.items():
        cells[cell] = {arm: {h: {K: round(float(r.scores(rows, h, K).mean()), 6) for K in (("0", "10", "30", "100") if h == "far" else r.KS)} for h in ("habit", "own", "far") if h in rows[worlds[0]]} for arm, rows in arms.items()}
        by_world[cell] = {arm: [round(float(v), 6) for v in r.scores(arms[arm], "habit", "5")] for arm in ("shared plus correction", "practise")}
        if cell in ("0/200", "1/200"):
            held[cell] = {arm: [round(float(v), 3) for v in np.mean([arms[arm][w]["held"] for w in worlds], 0)] for arm in ("untrained", "one answer", "shared plus correction", "practise")}
    diffs = {}
    for key, cell, (a, ha), (b, hb), K in PAIRS:
        d = r.scores(out[cell][a], ha, K) - r.scores(out[cell][b], hb, K)
        diffs[key] = [round(float(v), 6) for v in (*r.interval(d), d.min(), d.max())]
    return cells, by_world, held, diffs

def text():
    c, w, h, d = build()
    return "// Written by make_results.py from public/learn-code/transfer-meta/runs/final.jsonl and more.jsonl. Means over worlds 920 on; WORLDS: each world at 5 marks. DIFFS: mean, 95% t interval, smallest, largest over the worlds.\n" + "".join(f"export const {n} = {json.dumps(v)};\n" for n, v in (("CELLS", c), ("WORLDS", w), ("HELD", h), ("DIFFS", d), ("GLOSS", r.gloss()), ("ONEPULL", {K: round(v, 6) for K, v in r.control()["practise", 1].items()})))

if __name__ == "__main__":
    target = sys.argv[1] if sys.argv[1:] else os.path.join(ROOT, "src/learn/data/transfer-meta-results.js")
    open(target, "w", encoding="utf8", newline="\n").write(text()); print("written")
