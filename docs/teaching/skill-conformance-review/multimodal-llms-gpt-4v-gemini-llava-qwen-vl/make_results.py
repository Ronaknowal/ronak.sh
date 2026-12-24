"""python -B make_results.py FOLDER LETTERS.json : collects what the page shows into multimodal-llms-results.json.

FOLDER holds the six saved .npz files and scores.json (written by score_answers.py FOLDER scores.json).
"""
import json, os, sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, "../../../..")
sys.path.insert(0, os.path.join(ROOT, "public/learn-code/multimodal-llms"))
from shelf import make

folder, letters = sys.argv[1:3]
rows = json.load(open(letters))
heights = sorted({r["height"] for r in rows})
fonts = list(dict.fromkeys(r["font"] for r in rows))
cell = {(r["font"], r["noise"], r["height"]): r for r in rows}
right = [[[round(cell[f, sd, h]["right"] / 20, 2) for h in heights] for sd in (0, 8)] for f in fonts]


def plain(row):
    return {"grey": row["grey"], "asked": row["asked"], "answer": row["answer"],
            "objects": [[o[0], o[1], *(round(float(v), 2) for v in o[2:6]), o[6]] for o in row["objects"]]}


present, absent = make(2000, .6, 20262), make(2000, .6, 20264, 1)
nets = {k: np.load(f"{folder}/{k}0.npz") for k in "ab"}
lab = []
for i in range(8):                                                   # the first eight of each test set, in turn
    for kind, source in (("present", present), ("absent", absent), ("covered", present)):
        lab.append({"kind": kind, **plain(source[i if kind != "covered" else i + 8]),
                    **{k: [round(float(p), 4) for p in nets[k][kind][i if kind != "covered" else i + 8]] for k in "ab"}})
out = {"letters": {"heights": heights, "fonts": fonts, "right": right}, "shelf": json.load(open(f"{folder}/scores.json")),
       "examples": {"present": plain(present[0]), "absent": plain(absent[0])}, "lab": lab}
path = os.path.join(ROOT, "src/learn/data/multimodal-llms-results.json")
json.dump(out, open(path, "w", newline="\n"), separators=(",", ":"))
print(os.path.getsize(path), "bytes;", fonts, heights)
