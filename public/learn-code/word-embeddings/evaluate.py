"""Test the vectors: neighbours, analogies, and the baseline that ignores the relation."""
import glob
import json

import numpy as np

from news_corpus import Corpus, load_news, unit
from word_lists import CAPITALS, COUNTRIES, PLURALS


def analogy(vectors, ids, pairs):
    """Three tables of right and wrong answers. Row: the example pair. Column: the pair asked about."""
    first, second = np.array([[ids[x], ids[y]] for x, y in pairs]).T
    size = len(pairs)
    right = {rule: np.full((size, size), np.nan) for rule in ("offset", "inputs allowed", "neighbour only")}
    for j in range(size):                                             # b = first[j], the answer = second[j]
        example = np.array([i for i in range(size) if i != j])
        query = vectors[second[example]] - vectors[first[example]] + vectors[first[j]]
        by_offset = vectors @ query.T
        by_neighbour = np.repeat((vectors @ vectors[first[j]])[:, None], len(example), 1)
        right["inputs allowed"][example, j] = by_offset.argmax(0) == second[j]
        for scores in (by_offset, by_neighbour):                      # the three input words may not win
            scores[first[example], range(len(example))] = -np.inf
            scores[second[example], range(len(example))] = -np.inf
            scores[first[j]] = -np.inf
        right["offset"][example, j] = by_offset.argmax(0) == second[j]
        right["neighbour only"][example, j] = by_neighbour.argmax(0) == second[j]
    return right


def gap_interval(gap, draws=2000):
    """Offset minus neighbour, with the pairs (not the questions) drawn again."""
    rng, size = np.random.default_rng(0), len(gap)
    means = []
    for _ in range(draws):
        q = rng.integers(0, size, size)
        means.append(np.nanmean(gap[np.ix_(q, q)]))
    return np.percentile(means, [2.5, 97.5])


def country_share(vectors, corpus, how_many=10):
    """Of the nearest words of every test country, the share that are themselves countries."""
    hits = []
    for country, _ in CAPITALS:
        cosine = vectors @ vectors[corpus.id[country]]
        near = np.argsort(-cosine)[1:how_many + 1]
        hits.append(np.mean([corpus.words[i] in COUNTRIES for i in near]))
    return np.array(hits)


def bert_table(corpus):
    from transformers import AutoModel, AutoTokenizer
    known = AutoTokenizer.from_pretrained("bert-base-uncased").get_vocab()
    table = AutoModel.from_pretrained("bert-base-uncased").embeddings.word_embeddings.weight.detach().numpy()
    words = [w for w in corpus.words if w in known]
    return unit(table[[known[w] for w in words]]), {w: i for i, w in enumerate(words)}


if __name__ == "__main__":
    corpus = Corpus(load_news()[0])
    saved, seed_gaps = {}, {"capitals": [], "plurals": []}
    print(f"{'vectors':<13}{'pairs':<10}{'questions':>9}{'offset':>8}{'allowed':>9}{'neighbour':>11}   gap, 95% interval")

    def report(name, vectors, ids):
        for relation, pairs in (("capitals", CAPITALS), ("plurals", PLURALS)):
            pairs = [p for p in pairs if p[0] in ids and p[1] in ids]
            right = analogy(vectors, ids, pairs)
            gap = right["offset"] - right["neighbour only"]
            if name.startswith("skip-gram"):
                seed_gaps[relation].append(gap)
            low, high = gap_interval(gap)
            score = {rule: float(np.nanmean(t)) for rule, t in right.items()}
            questions = len(pairs) * (len(pairs) - 1)
            print(f"{name:<13}{relation:<10}{questions:>9}{score['offset']:>8.3f}{score['inputs allowed']:>9.3f}"
                  f"{score['neighbour only']:>11.3f}   {low:+.2f} to {high:+.2f}", flush=True)
            saved[f"{name} {relation}"] = {**score, "low": low, "high": high, "questions": questions}

    for path in sorted(glob.glob("vectors/skipgram-*.npz")):
        report("skip-gram " + path[-5], unit(np.load(path)["W"]), corpus.id)
    for window in (1, 5, 10):
        report(f"counts w{window}", unit(np.load(f"vectors/svd-w{window}.npz")["W"]), corpus.id)
    glove = np.load("vectors/glove-0.npz")
    report("GloVe 0", unit(glove["W"] + glove["U"]), corpus.id)
    table, known = bert_table(corpus)
    report("BERT table", table, known)
    print(f"BERT table: {len(known):,} words searched; missing pairs:", *[" ".join(p) for p in CAPITALS if not (p[0] in known and p[1] in known)])

    print("\noffset minus neighbour, averaged over the five skip-gram seeds")
    for relation, gaps in seed_gaps.items():
        low, high = gap_interval(np.mean(gaps, 0))
        each = [float(np.nanmean(g)) for g in gaps]
        print(f"  {relation}: {np.mean(each):+.3f}, 95% interval {low:+.2f} to {high:+.2f}; seed by seed " + " ".join(f"{x:+.3f}" for x in each))
        saved["seeds " + relation] = {"each": each, "low": low, "high": high}

    narrow, wide = (country_share(unit(np.load(f"vectors/svd-w{w}.npz")["W"]), corpus) for w in (1, 10))
    q = np.random.default_rng(0).integers(0, len(narrow), (2000, len(narrow)))
    low, high = np.percentile((narrow - wide)[q].mean(1), [2.5, 97.5])
    print(f"\nneighbours of 30 countries that are countries: window 1 {narrow.mean():.0%}, window 10 {wide.mean():.0%}, "
          f"gap {low:+.0%} to {high:+.0%}")
    saved["country share"] = [narrow.mean(), wide.mean(), low, high]
    json.dump(saved, open("vectors/evaluate.json", "w"), default=float)
