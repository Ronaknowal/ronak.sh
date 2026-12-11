"""A semantic response cache from scratch, and a threshold sweep on labelled questions.

Reads faq_pairs.json (questions, answers, which stored answer is correct for each
query) and embeddings.json (unit vectors from embed_queries.py).
Writes semantic_sweep.json for the lesson's threshold lab.
Run: python semantic_cache.py   (needs NumPy; tested with 2.4.4)
"""
import json

import numpy as np


class SemanticCache:
    """Nearest stored question by cosine similarity; a hit needs similarity >= threshold.

    Entries live in separate namespaces (tenant, model, system prompt version), so a
    lookup can only match questions asked under the same context.
    Lookup is a brute-force matrix-vector product: O(n * d) for n entries of dimension d.
    """

    def __init__(self, threshold):
        self.threshold = threshold
        self.vectors, self.answers, self.ids = {}, {}, {}

    def put(self, namespace, entry_id, vector, answer):
        v = np.asarray(vector, dtype=np.float32)[None, :]
        if namespace in self.vectors:
            self.vectors[namespace] = np.vstack([self.vectors[namespace], v])
        else:
            self.vectors[namespace] = v
        self.answers.setdefault(namespace, []).append(answer)
        self.ids.setdefault(namespace, []).append(entry_id)

    def nearest(self, namespace, vector):
        """(entry id, similarity) of the closest stored question, or (None, -1)."""
        if namespace not in self.vectors:
            return None, -1.0
        sims = self.vectors[namespace] @ np.asarray(vector, dtype=np.float32)
        j = int(np.argmax(sims))
        return self.ids[namespace][j], float(sims[j])

    def lookup(self, namespace, vector):
        entry, sim = self.nearest(namespace, vector)
        if entry is not None and sim >= self.threshold:
            return self.answers[namespace][self.ids[namespace].index(entry)], entry, sim
        return None, entry, sim


data = json.load(open("faq_pairs.json", encoding="utf-8"))
emb = json.load(open("embeddings.json", encoding="utf-8"))
NS = ("shop", "support-8b@2026-11-02", "sys-v7")


def build(threshold):
    cache = SemanticCache(threshold)
    for s, v in zip(data["stored"], emb["stored"]):
        cache.put(NS, s["id"], v, s["answer"])
    return cache


def outcomes(threshold):
    """Count hits that return the right answer and hits that return a wrong one."""
    cache = build(threshold)
    right = wrong = 0
    for q, v in zip(data["queries"], emb["queries"]):
        answer, entry, sim = cache.lookup(NS, v)
        if answer is None:
            continue
        if entry == q["same_answer_as"]:
            right += 1
        else:
            wrong += 1
    return right, wrong


queries = data["queries"]
answerable = sum(q["same_answer_as"] is not None for q in queries)
print(f"{len(data['stored'])} stored questions, {len(queries)} queries, "
      f"{answerable} of them have a correct stored answer")
print()
cache = build(0.0)
print("nearest stored question for six queries:")
for i in (0, 2, 4, 6, 7, 24):
    q = queries[i]
    entry, sim = cache.nearest(NS, emb["queries"][i])
    verdict = "same answer" if entry == q["same_answer_as"] else "different answer"
    print(f"  {q['question']:<42} -> {entry:<10} {sim:.3f}  {verdict}")

print()
print(f"{'threshold':>9}  {'hits':>4}  {'right':>5}  {'wrong':>5}  {'precision':>9}")
sweep = []
for k in range(50, 100):
    tau = k / 100
    right, wrong = outcomes(tau)
    hits = right + wrong
    sweep.append({"tau": tau, "hits": hits, "right": right, "wrong": wrong})
    if k in (50, 60, 70, 75, 80, 85, 90, 93, 95):
        precision = f"{right / hits:.2f}" if hits else "—"
        print(f"{tau:>9.2f}  {hits:>4}  {right:>5}  {wrong:>5}  {precision:>9}")

# Similarities of every query to every stored question, for the lab.
S = np.asarray(emb["stored"], dtype=np.float32)
Q = np.asarray(emb["queries"], dtype=np.float32)
sims = (Q @ S.T).round(4).tolist()
with open("semantic_sweep.json", "w", encoding="utf-8") as f:
    json.dump({"stored": [s["id"] for s in data["stored"]],
               "queries": [q["question"] for q in queries],
               "labels": [q["same_answer_as"] for q in queries],
               "similarity": sims, "sweep": sweep}, f)

# Namespaces: the same question under another tenant cannot match.
other = ("globex", "support-8b@2026-11-02", "sys-v7")
answer, entry, sim = build(0.8).lookup(other, emb["queries"][7])
print()
print(f"same query under tenant globex: answer={answer}, nearest={entry}")
