"""Find passages with BM25, read them, and split the errors between the two.

Usage: python open_domain.py --work FOLDER
"""
import argparse
import collections
import json
import math
import random
import re

from archive import ANSWERABLE, PASSAGES, TWO_PASSAGE, text
from build_questions import whole
from score_answers import exact
from train_reader import load, pick_device, predict, tokenizer


def words(s):
    return re.findall(r"\w+", s.lower())


class BM25:
    def __init__(self, passages, k1=1.5, b=0.75):
        docs = [collections.Counter(words(p)) for p in passages]
        sizes = [sum(d.values()) for d in docs]
        mean, df = sum(sizes) / len(docs), collections.Counter(w for d in docs for w in d)
        self.n, self.post = len(docs), collections.defaultdict(list)
        for i, d in enumerate(docs):
            for w, f in d.items():
                idf = math.log(1 + (len(docs) - df[w] + 0.5) / (df[w] + 0.5))
                self.post[w].append((i, idf * f * (k1 + 1) / (f + k1 * (1 - b + b * sizes[i] / mean))))

    def rank(self, question):
        s = [0.0] * self.n
        for w in set(words(question)):
            for i, v in self.post.get(w, ()):
                s[i] += v
        return sorted(range(self.n), key=lambda i: (-s[i], i))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--work", default="qa-work")
    ap.add_argument("--device", default="auto")
    args = ap.parse_args()
    device, tok = pick_device(args.device), tokenizer()
    net = load(args.work, "full", 0, device)
    rows = [x for x in json.load(open(f"{args.work}/questions.json"))["test"] if x["answer"]]
    pool = list(dict.fromkeys(x["passage"] for x in rows))
    where, bm = {p: i for i, p in enumerate(pool)}, BM25(pool)
    ranked = [bm.rank(x["rest"])[:20] for x in rows]  # `rest` is the headline without the question word
    print(f"1. Retriever: {len(rows)} headline questions, {len(pool)} passages\n   top k   source passage found   answer string found")
    for k in (1, 5, 20):
        source = sum(where[x["passage"]] in r[:k] for x, r in zip(rows, ranked))
        string = sum(any(whole(x["answer"], pool[i]) for i in r[:k]) for x, r in zip(rows, ranked))
        print(f"   {k:>5}{source / len(rows):>17.3f}{string / len(rows):>22.3f}")

    some = random.Random(0).sample(range(len(rows)), 400)
    print("\n2. Reader over the top k, 400 of those questions; the best span wins by margin or by raw score")
    print("   top k   exact, margin   exact, raw score")
    got = {}
    for n in some:
        got[n] = predict(net, tok, [rows[n]["question"]] * 10, [pool[i] for i in ranked[n][:10]])
    given = predict(net, tok, [rows[n]["question"] for n in some], [rows[n]["passage"] for n in some])
    print(f"   given the source passage {sum(exact(g['answer'], [rows[n]['answer']]) for n, g in zip(some, given)) / 400:.3f}")
    for k in (1, 3, 5, 10):
        r = {how: sum(exact(max(got[n][:k], key=lambda g: g[how])["answer"], [rows[n]["answer"]]) for n in some) / 400 for how in ("margin", "score")}
        print(f"   {k:>5}{r['margin']:>13.3f}{r['score']:>17.3f}")
    split = collections.Counter()
    for n in some:
        x, g = rows[n], got[n][:5]
        pick = max(range(5), key=lambda i: g[i]["margin"])
        source = where[x["passage"]]
        if exact(g[pick]["answer"], [x["answer"]]):
            split["right" + ("" if ranked[n][pick] == source else ", but read in another passage")] += 1
        elif source not in ranked[n][:5]:
            split["wrong: source passage not found"] += 1
        elif ranked[n][pick] != source:
            split["wrong: found, but another passage won"] += 1
        else:
            split["wrong: right passage, wrong span"] += 1
    print("\n3. Where the top-5 answers end up")
    for k, v in sorted(split.items()):
        print(f"   {k:<42}{v:>4}")

    names = list(PASSAGES)
    bm = BM25([text(p) for p in names])
    print("\n4. The archive: 12 passages")
    ranks = [[names[i] for i in bm.rank(q)].index(p) + 1 for p, q, _ in ANSWERABLE]
    print(f"   one-passage questions: right passage first {sum(r == 1 for r in ranks)}, in the top two {sum(r <= 2 for r in ranks)}, of {len(ranks)}")
    print("   two-passage questions: rank of the first and second passage; both searched again with the linking name")
    for q, first, second, _, bridge, _ in TWO_PASSAGE:
        order, again = [names[i] for i in bm.rank(q)], [names[i] for i in bm.rank(q + " " + bridge)]
        print(f"   {order.index(first) + 1:>3}{order.index(second) + 1:>4}   then{again.index(second) + 1:>4}   {q}")


if __name__ == "__main__":
    main()
