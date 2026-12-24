"""python -B make_page_data.py WORK : writes src/learn/data/sentence-transformers-results.js from the saved runs.

Three questions for the first lab are taken in a fixed random order from statsmodels: the first ones whose own list
(first six places) holds a passage with the same summary, or a near-copy, and whose random list does not.
The second lab holds all validation questions in a fixed random order: BM25 against all-MiniLM-L6-v2.
"""
import csv
import json
import os
import re
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "../../../.."))
sys.path.insert(0, os.path.join(ROOT, "public/learn-code/sentence-transformers"))
from build_pairs import norm  # noqa: E402
from by_hand import PASSAGES, QUESTIONS, vectors  # noqa: E402
from evaluate import Data, reciprocal  # noqa: E402

work = sys.argv[1]
chosen = json.load(open(os.path.join(work, "chosen.json")))
data = Data(work, "validation")
own, bm = data.scores("one-0"), data.bm25(1.2, 0.75)
rng = np.random.default_rng(0)
stats = [i for i, r in enumerate(data.rows) if r["package"] == "statsmodels"]


def status(i, j):
    if norm(data.rows[i]["query"]) == norm(data.rows[j]["query"]):
        return "twin"
    return "copy" if j in data.wide_of[i] else "other"


def text(j, most=20):
    """First words of a passage, without the double backticks that mark code in a docstring."""
    words = data.rows[j]["passage"].replace("``", "").split()
    cut = " ".join(words[:most])
    return cut + (" …" if len(words) > most else "")


def ranked(scores, i):
    return [int(j) for j in np.argsort(-scores[i], kind="stable") if j != i][:6]


picked, wanted = [], [{"twin"}, {"copy"}, {"other"}]
for i in rng.permutation(stats):
    i = int(i)
    lists = dict(random=[int(j) for j in rng.choice([j for j in stats if j != i], 6, replace=False)], bm25=ranked(bm, i), mined=ranked(own, i))
    kinds = {status(i, j) for j in lists["mined"][:3]}
    want = wanted[len(picked)]
    if not want <= kinds or (want == {"other"} and kinds != {"other"}) or len(data.rows[i]["query"]) > 70 or re.search(r"[^\x20-\x7e]", data.rows[i]["query"]):
        continue
    if any(status(i, j) != "other" for j in lists["random"]) or norm(data.rows[i]["query"]) in {norm(p["q"]) for p in picked}:
        continue
    batch = rng.choice([j for j in range(len(data.rows)) if j not in data.wide_of[i]], 31, replace=False)
    picked.append(dict(q=data.rows[i]["query"], i=i, lists=lists, batch=batch))
    if len(picked) == 3:
        break

import torch  # noqa: E402
from sentence_transformers import CrossEncoder  # noqa: E402
torch.set_num_threads(4)
teacher = CrossEncoder("cross-encoder/ms-marco-MiniLM-L-6-v2", device="cpu", max_length=256)
push = []
for p in picked:
    i = p["i"]
    item = dict(q=p["q"], right=round(float(own[i, i]), 6), rightText=text(i, 17), batch=[round(float(own[i, j]), 6) for j in p["batch"]])
    for name, members in p["lists"].items():
        s = teacher.predict([(p["q"], data.rows[j]["passage"]) for j in members], show_progress_bar=False, activation_fn=torch.nn.Sigmoid())
        item[name] = [dict(cos=round(float(own[i, j]), 6), status=status(i, j), teacher=round(float(t), 2), text=text(j), pkg=data.rows[j]["package"]) for j, t in zip(members, s)]
    push.append(item)

order = np.random.default_rng(0).permutation(len(data.questions))
lists = [data.bm25(*chosen["bm25"]), data.scores("minilm")]
rows = []
for k in order:
    q = data.questions[k]
    tops = [np.argsort(-s[q["row"]], kind="stable")[:10].tolist() for s in lists]
    rows.append(["".join(str((j in q["wide"]) + 2 * (j in tops[1 - s])) for j in tops[s]) for s in (0, 1)])

table = list(csv.reader(open(os.path.join(work, "test_ranks.csv"))))
head, body = table[0], table[1:]


def mrr(column):
    c = head.index(column)
    return float(reciprocal([[float(x) for x in row[c].split("/")] for row in body]).mean())


methods = []
for title, name, kind in (("plain BERT", "plain BERT", "none"), ("BM25 search", "BM25 search", "none"), ("after stage one", "after stage one", "arm"),
                          ("then random", "then random", "arm"), ("then BM25 list", "then bm25", "arm"), ("then own list", "then mined", "arm"),
                          ("all-MiniLM-L6-v2", "all-MiniLM-L6-v2", "reference")):
    values = [mrr(f"{name} {s} shared") for s in (0, 1, 2)] if kind == "arm" else [mrr(f"{name} shared")]
    methods.append(dict(name=title, kind=kind, shared=round(float(np.mean(values)), 6), seeds=[round(v, 6) for v in values] if kind == "arm" else []))

# Full values, so that the page rounds only once.
grid = []
for source in ("bert-base-uncased", "sentence-transformers/all-MiniLM-L6-v2"):
    v = vectors(source, QUESTIONS + PASSAGES)
    grid += np.round((v[:3] @ v[3:].T).astype(float), 6).tolist()
out = f"""/* Numbers of the sentence transformers lesson, written by make_page_data.py from the saved runs.
 * The quoted docstrings come from statsmodels 0.14.6 and scikit-image 0.25.2 (both BSD 3-Clause); their notices are in public/learn-code/sentence-transformers/data-provenance.md. */

export const grids = {json.dumps(dict(bert=grid[:3], minilm=grid[3:]))};

export const results = {json.dumps(dict(methods=methods))};

export const push = {json.dumps(push, ensure_ascii=False, indent=1)};

/* One string per method and question: 0 wrong, 1 right, plus 2 when the other method lists the passage too. */
export const judged = {json.dumps(dict(names=["BM25", "MiniLM"], rows=rows), separators=(",", ":"))};
"""
open(os.path.join(ROOT, "src/learn/data/sentence-transformers-results.js"), "w", encoding="utf8", newline="\n").write(out)
for p in push:
    print(p["q"], "| right", p["right"])
    for name in ("random", "bm25", "mined"):
        print("  ", name, [(x["cos"], x["status"], x["teacher"]) for x in p[name]])
