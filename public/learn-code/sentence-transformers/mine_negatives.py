"""Find wrong answers for training: random, from BM25, or from the encoder itself.

Known right answers are removed from every list: passages with the same summary, and
near-copies of the right passage. The last part asks how well a cross-encoder would do
that job on validation passages whose status is already known.

Usage: python mine_negatives.py --work FOLDER                 (BM25 lists)
       python mine_negatives.py --work FOLDER --check-teacher (cross-encoder on known answers)
"""
import argparse
import collections
import json
import os
import re

import numpy as np
import scipy.sparse as sp

from build_pairs import load, near_pairs, norm

TOP = 20


def words(text):
    return re.findall(r"[a-z0-9]+", text.lower().replace("_", " "))


class BM25:
    def __init__(self, passages, k1=1.2, b=0.75):
        self.ids = {}
        rows, cols, counts = [], [], []
        for i, passage in enumerate(passages):
            for word, n in collections.Counter(words(passage)).items():
                rows.append(i)
                cols.append(self.ids.setdefault(word, len(self.ids)))
                counts.append(n)
        n = len(passages)
        self.tf = sp.csr_matrix((np.array(counts, "f8"), (rows, cols)), (n, len(self.ids)))
        self.length = np.asarray(self.tf.sum(1)).ravel()
        df = np.bincount(self.tf.indices, minlength=len(self.ids))
        self.idf = np.log(1 + (n - df + 0.5) / (df + 0.5))
        self.set(k1, b)

    def set(self, k1, b):
        room = np.repeat(k1 * (1 - b + b * self.length / self.length.mean()), np.diff(self.tf.indptr))
        self.weight = self.tf.copy()
        self.weight.data = self.idf[self.tf.indices] * self.tf.data * (k1 + 1) / (self.tf.data + room)
        return self

    def scores(self, queries):
        rows, cols = [], []
        for i, query in enumerate(queries):
            for word in set(words(query)):
                if word in self.ids:
                    rows.append(i)
                    cols.append(self.ids[word])
        q = sp.csr_matrix((np.ones(len(rows)), (rows, cols)), (len(queries), len(self.ids)))
        return (q @ self.weight.T).toarray()


def right_answers(rows):
    """For every row, the other rows we already know to be right: same summary or near-copy."""
    known = [set() for _ in rows]
    groups = collections.defaultdict(list)
    for i, r in enumerate(rows):
        groups[norm(r["query"])].append(i)
    for members in groups.values():
        for i in members:
            known[i].update(members)
    passages = [r["passage"] for r in rows]
    for i, j in zip(*near_pairs(passages, passages)):
        known[i].add(int(j))
    return known


def top_lists(score_block, n, known, top=TOP, block=500):
    """Best `top` passages for each query without its own passage; then without all known right ones."""
    lists, removed, touched = [], 0, 0
    for start in range(0, n, block):
        scores = score_block(start, min(n, start + block))
        for i, row in enumerate(scores, start):
            best = np.argsort(-row, kind="stable")[:top + 1]
            best = [int(j) for j in best if j != i][:top]
            keep = [j for j in best if j not in known[i]]
            removed += len(best) - len(keep)
            touched += len(best) != len(keep)
            lists.append(keep)
    return lists, dict(listed=n * top, removed=removed, queries_touched=touched, empty=sum(not x for x in lists))


def check_teacher(work, queries=220):
    import torch
    from sentence_transformers import CrossEncoder, SentenceTransformer
    torch.set_num_threads(4)
    rows = load(work)["validation"]
    passages = [r["passage"] for r in rows]
    model = SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2", device="cpu")
    p = model.encode(passages, normalize_embeddings=True, batch_size=64)
    q = model.encode([r["query"] for r in rows], normalize_embeddings=True, batch_size=64)
    near = [set() for _ in rows]
    for i, j in zip(*near_pairs(passages, passages)):
        if i != j:
            near[i].add(int(j))
    known = right_answers(rows)
    best = {i: [int(j) for j in np.argsort(-(p @ q[i]), kind="stable")[:TOP + 1] if j != i][:TOP] for i in range(len(rows))}
    chosen = [i for i in best if known[i] & set(best[i])]  # its mined list holds a second right answer
    print(f"known right answers among the encoder's top {TOP}: {np.mean([len(known[i] & set(best[i])) / TOP for i in best]):.1%}")
    chosen = np.random.default_rng(0).permutation(chosen)[:queries]
    pairs, kinds = [], []
    for i in chosen:
        twins = [j for j in best[i] if norm(rows[j]["query"]) == norm(rows[i]["query"])]
        copies = [j for j in best[i] if j in near[i] and j not in twins]
        others = [j for j in best[i] if j not in known[i]]
        for kind, members in (("own passage", [i]), ("same summary", twins[:2]),
                              ("near-copy of own", copies[:2]), ("other mined", others[:2])):
            pairs += [(rows[i]["query"], passages[j]) for j in members]
            kinds += [kind] * len(members)
    teacher = CrossEncoder("cross-encoder/ms-marco-MiniLM-L-6-v2", device="cpu", max_length=256)
    score = np.asarray(teacher.predict(pairs, batch_size=32, show_progress_bar=False, activation_fn=torch.nn.Sigmoid()))
    kinds = np.array(kinds)
    print(f"cross-encoder on {len(chosen)} validation queries whose mined list holds a second right answer")
    print(f"{'passage':<20}{'count':>6}{'below 0.1':>12}{'median':>9}")
    out = {}
    for kind in ("own passage", "same summary", "near-copy of own", "other mined"):
        s = score[kinds == kind]
        out[kind] = dict(count=len(s), below=int((s < 0.1).sum()), median=float(np.median(s)))
        print(f"{kind:<20}{len(s):>6}{np.mean(s < 0.1):>12.1%}{np.median(s):>9.2f}")
    a, b = score[kinds == "same summary"], score[kinds == "other mined"]
    out["auc"] = float(np.mean((a[:, None] > b) + 0.5 * (a[:, None] == b)))
    print(f"same summary scored above other mined: {out['auc']:.2f} of the time")
    with open(os.path.join(work, "teacher.json"), "w") as handle:
        json.dump(out, handle)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--work", required=True)
    parser.add_argument("--check-teacher", action="store_true")
    args = parser.parse_args()
    if args.check_teacher:
        return check_teacher(args.work)
    rows = load(args.work)["train"]
    known = right_answers(rows)
    bm25 = BM25([r["passage"] for r in rows])
    lists, counts = top_lists(lambda a, b: bm25.scores([r["query"] for r in rows[a:b]]), len(rows), known)
    print("BM25 lists for training:", counts)
    with open(os.path.join(args.work, "known.json"), "w") as handle:
        json.dump([sorted(k) for k in known], handle)
    with open(os.path.join(args.work, "bm25_lists.json"), "w") as handle:
        json.dump(lists, handle)


if __name__ == "__main__":
    main()
