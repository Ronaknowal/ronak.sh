"""python -B check_page_data.py WORK : compares every cosine of the first lab with the saved vectors of its own question.

It does not import make_page_data.py. The page data does not name its 31 batch passages, so each stored batch value must
occur among the cosines of that question, and no question with another text may fit as well. The right and the extra passages are found by their quoted first words.
"""
import json
import os
import re
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "../../../.."))
work = sys.argv[1]
source = open(os.path.join(ROOT, "src/learn/data/sentence-transformers-results.js"), encoding="utf8").read()
push = json.loads(re.search(r"export const push = (\[.*?\n?\]);\n", source, re.S).group(1))
rows = json.load(open(os.path.join(work, "pairs.json"), encoding="utf8"))["validation"]
with np.load(os.path.join(work, "runs", "one-0.npz")) as f:
    q, p = f["validation_q"].astype("f4"), f["validation_p"].astype("f4")
cosine = (q @ p.T).astype(float)
plain = [" ".join(r["passage"].replace("``", "").split()) for r in rows]
quote = [s.replace("``", "").replace(" …", "") for s in plain]
EPS = 2e-6


def fits(value, i, text):
    """Is there a passage that starts with the quoted words and has this cosine with question i?"""
    head = " ".join(text.replace("``", "").replace(" …", "").split())
    return any(quote[j].startswith(head) and abs(cosine[i, j] - value) < EPS for j in range(len(rows)))


bad = 0
for item in push:
    own = [i for i, r in enumerate(rows) if r["query"] == item["q"] and abs(cosine[i, i] - item["right"]) < EPS and fits(item["right"], i, item["rightText"])]
    if len(own) != 1:
        print(item["q"], "| right passage found", len(own), "times"); bad += 1; continue
    i = own[0]
    batch = np.array(item["batch"])
    hits = [int(np.sum(np.abs(cosine[k][None] - batch[:, None]).min(1) < EPS)) for k in range(len(rows))]
    extras = [fits(x["cos"], i, x["text"]) for name in ("random", "bm25", "mined") for x in item[name]]
    rival = max(h for k, h in enumerate(hits) if rows[k]["query"] != item["q"])
    print(f"{item['q']} | row {i} | batch values that belong to it: {hits[i]} of {len(batch)} (best other question: {rival}) | extras {sum(extras)} of {len(extras)}"
          f" | batch passages above the right one: {int((batch > item['right']).sum())}")
    bad += hits[i] != len(batch) or rival >= len(batch) or not all(extras)
print("every cosine belongs to its own question" if not bad else f"{bad} questions with a wrong cosine")
sys.exit(bool(bad))
