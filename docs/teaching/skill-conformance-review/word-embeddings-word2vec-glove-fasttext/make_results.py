"""Writes src/learn/data/word-embeddings-results.js from the saved results of the lesson's programs.

python -B make_results.py <folder with vectors/>
"""
import json
import os
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "../../../.."))
sys.path.insert(0, os.path.join(ROOT, "public/learn-code/word-embeddings"))
sys.dont_write_bytecode = True
from counts_pmi_svd import SENTENCES, surprise
from glove import count_pairs
from news_corpus import Corpus, load_news, unit
from word_lists import CAPITALS

os.chdir(sys.argv[1])
read = lambda name: json.load(open(f"vectors/{name}.json")) if os.path.exists(f"vectors/{name}.json") else None
r = lambda v, n=3: round(float(v), n)
out = {}

# the seven sentences in two numbers per word
small = Corpus([s.split() for s in SENTENCES.split("\n")], 1)
P = np.nan_to_num(surprise(count_pairs(small, 2, by_distance=False)).toarray())
left, strength, _ = np.linalg.svd(np.maximum(P, 0))
Z = left[:, :2] * np.sqrt(strength[:2])
Z = Z * np.sign(Z[small.id["tea"]])
hand = {w: [r(a) for a in Z[small.id[w]]] for w in small.words}
top = np.abs(Z).max()
out["shortHand"] = hand

corpus = Corpus(load_news()[0])
W = unit(np.load("vectors/skipgram-0.npz")["W"])
used, offset, near = {}, [], []
def listed(scores, n):
    return [[used.setdefault(int(i), len(used)), r(scores[i], 2)] for i in np.argsort(-scores)[:n]]
for a, a2 in CAPITALS:
    row = []
    for b, b2 in CAPITALS:
        if a == b:
            row.append(None)
            continue
        q = W[corpus.id[a2]] - W[corpus.id[a]] + W[corpus.id[b]]
        scores, inputs = W @ (q / np.linalg.norm(q)), [corpus.id[w] for w in (a, a2, b)]
        cosines = [r(scores[i], 2) for i in inputs]
        scores[inputs] = -9
        row.append([listed(scores, 5), cosines])                     # best five other words; cosines of a, a2, b
    offset.append(row)
for b, _ in CAPITALS:
    scores = W @ W[corpus.id[b]]
    scores[corpus.id[b]] = -9
    near.append(listed(scores, 7))
words = [corpus.words[i] for i in used]
out["analogyLab"] = {"words": words, "pairs": CAPITALS, "offset": offset, "near": near}
names = [p[0] for p in CAPITALS]
best, cosines = offset[names.index("france")][names.index("japan")]
rows = [[words[i], v, False] for i, v in best] + [[w, v, True] for w, v in zip(("france", "paris", "japan"), cosines)]
out["queryExample"] = {"example": "paris minus france plus japan", "rows": sorted(rows, key=lambda x: -x[1])[:6]}

fit = read("target_fit") or []
out["targetPoints"] = [{"name": name, "r": r(row["r"], 2), "points": row["points"]} for low, name in ((0, "rare pairs"), (25, "common pairs"))
                       for row in fit if row["seed"] == "0" and row["low"] == low]
if not fit:
    out["targetPoints"] = [{"name": n, "r": 0, "points": []} for n in ("a", "b")]
small_run = read("small_corpus")
label = {5: "5–19 times", 20: "20–99", 100: "100–999", 1000: "1,000+"}
out["overlapBySeed"] = [{"name": label[int(row[0])], "mean": r(row[1], 2)} for row in small_run["overlap"]] if small_run else []
out["sizeCurve"] = [{"share": row[0], "scores": [r(v) for v in row[2]]} for row in small_run["size"]] if small_run else [{"share": 1, "scores": [0]}]

bias = read("bias_check")
title = {"skipgram-0": "skip-gram", "counts-svd": "counts + SVD", "glove-0": "GloVe"}
rows = [{"model": title[x["model"]], "names": x["names"], "raw": r(x["raw"]), "d": r(x["d"], 2), "dMean": r(x["d_mean"], 2), "dSd": r(x["d_sd"], 2),
         "rawMean": r(x["raw_mean"]), "dHits": x["d_hits"], "rawHits": x["raw_hits"], "lean": x["lean"], "background": x["background"]}
        for x in bias["rows"] if x["model"] in title]
out["biasResults"] = {"sets": bias["sets"], "rows": rows}

few = read("classify")
out["fewLabels"] = [{"labels": x["labels"], "method": x["method"], "mean": r(np.mean(x["all"]))} for x in few] if few else [
    {"labels": n, "method": m, "mean": 0.5} for n in (40, 200, 1000) for m in ("skip-gram", "TF-IDF + SVD", "naive Bayes, labelled texts only", "TF-IDF, labelled texts only")]

hidden = read("fasttext-hidden-0")
CHOSEN = sys.argv[2].split(",") if len(sys.argv) > 2 else []
if hidden:
    both = dict(zip(hidden["0"]["words"], hidden["0"]["scores"]))
    out["hiddenWords"] = [{"word": w, "auc": r(both[w]["pieces"], 2), "nearest": [[a, r(c, 2)] for a, c in both[w]["nearest"]]} for w in CHOSEN]
else:
    out["hiddenWords"] = [{"word": "placeholder", "auc": 0.5, "nearest": [["x", 0.5]]}]

path = os.path.join(ROOT, "src/learn/data/word-embeddings-results.js")
with open(path, "w", encoding="utf8", newline="\n") as f:
    f.write("/* Results of the programs in public/learn-code/word-embeddings, for the drawings and labs of that lesson. */\n")
    for name, value in out.items():
        f.write(f"export const {name} = {json.dumps(value, ensure_ascii=False, separators=(',', ':'))};\n")
print({w: hand[w] for w in ("tea", "coffee", "car", "van")}, "largest", top, os.path.getsize(path))
