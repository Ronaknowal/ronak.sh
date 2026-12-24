"""Which two passages can be the top two for some query?

1. points on a circle, on a sphere, and in four dimensions
2. a layout with four numbers per passage in which every pair can win, and its shrinking gaps
3. "Who likes ...?" with twelve invented people: an encoder, BM25 and a cross-encoder

Usage: python top_two.py
"""
import itertools

import numpy as np

from mine_negatives import BM25

PEOPLE = "Ada Bruno Chidi Dora Emre Farah Goran Hana Imre Joana Kofi Lena".split()
THINGS = """chess|rain|olives|jazz|sailing|marbles|lemon cake|old maps|pottery|swimming|crosswords|snow|figs|opera|kites|beetles
walnuts|poetry|cycling|puppets|garlic|stamps|judo|tulips|radio plays|ginger tea|archery|foxes|baking|comets|pickles|tango|fishing
velvet|cartoons|mushrooms|rowing|clocks|honey|graffiti|yoga|ferns|dominoes|chilli|skating|whales|knitting|cinnamon|tractors|haiku
bowling|owls|mustard|carpentry|thunder|lace|squash|bagpipes|plums|magic tricks|tents|goats|violins|cider|hiking|cacti""".replace("\n", "|").split("|")


def unit(x):
    return x / np.linalg.norm(x, axis=-1, keepdims=True)


def found(passages, queries):
    top = np.argpartition(-(queries @ passages.T), 2, axis=1)[:, :2]
    return len({tuple(sorted(t)) for t in top.tolist()})


def layouts():
    rng = np.random.default_rng(0)
    print("pairs that some query puts on top, 200,000 random queries, unit vectors")
    print(f"{'passages':>9}{'2 dims':>8}{'3 dims':>8}{'4 dims':>8}{'all pairs':>11}")
    for n in (4, 6, 8, 12):
        row = [found(unit(rng.normal(size=(n, d))), rng.normal(size=(200_000, d))) for d in (2, 3, 4)]
        print(f"{n:>9}{row[0]:>8}{row[1]:>8}{row[2]:>8}{n * (n - 1) // 2:>11}")
    most = max(found(rng.normal(size=(6, 2)) * rng.uniform(0.2, 2, (6, 1)), rng.normal(size=(20_000, 2))) for _ in range(2000))
    print("two dimensions, dot product, lengths free: at most", most, "pairs found for 6 passages in 2,000 layouts")


def four_numbers():
    print("\nfour numbers per passage: (cos t, sin t, cos 2t, sin 2t) / sqrt 2")
    print(f"{'passages':>9}{'pairs':>7}{'smallest gap':>14}   pairs still won with 64, 32 and 16 bits")
    for n in (6, 12, 46, 100):
        t = 2 * np.pi * np.arange(n) / n
        p = np.stack([np.cos(t), np.sin(t), np.cos(2 * t), np.sin(2 * t)], 1) / 2 ** 0.5
        pairs = np.array(list(itertools.combinations(range(n), 2)))
        a, b = t[pairs[:, 0]], t[pairs[:, 1]]
        q = unit(np.stack([np.cos(a) + np.cos(b), np.sin(a) + np.sin(b), -np.cos(a + b) / 2, -np.sin(a + b) / 2], 1))
        won, smallest = [], None
        for kind in ("f8", "f4", "f2"):
            s = q.astype(kind) @ p.astype(kind).T
            right = np.take_along_axis(s, pairs, 1).min(1)
            wrong = s.copy()
            np.put_along_axis(wrong, pairs, -np.inf, 1)
            gap = right.astype("f8") - wrong.max(1).astype("f8")
            smallest = gap.min() if smallest is None else smallest
            won.append(int((gap > 0).sum()))
        print(f"{n:>9}{len(pairs):>7}{smallest:>14.1e}   {won[0]}, {won[1]}, {won[2]}")


def who_likes():
    import torch
    from sentence_transformers import CrossEncoder, SentenceTransformer
    torch.set_num_threads(4)
    pairs = list(itertools.combinations(range(12), 2))
    encoder = SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2", device="cpu")
    teacher = CrossEncoder("cross-encoder/ms-marco-MiniLM-L-6-v2", device="cpu")
    score = {"all-MiniLM-L6-v2": [], "BM25": [], "cross-encoder (first 3 draws)": []}
    for draw in range(20):
        rng = np.random.default_rng(draw)
        things = [THINGS[i] for i in rng.permutation(len(THINGS))]
        likes = [[things[k] for k, pair in enumerate(pairs) if person in pair] for person in range(12)]
        passages = [f"{name} likes {', '.join(rng.permutation(x))}." for name, x in zip(PEOPLE, likes)]
        queries = [f"Who likes {x}?" for x in things]

        def recall(s):
            top = np.argsort(-s, axis=1, kind="stable")[:, :2]
            return np.mean([len(set(t) & set(pair)) / 2 for t, pair in zip(top.tolist(), pairs)])
        q, p = (encoder.encode(x, normalize_embeddings=True) for x in (queries, passages))
        score["all-MiniLM-L6-v2"].append(recall(q @ p.T))
        score["BM25"].append(recall(BM25(passages).scores(queries)))
        if draw < 3:
            s = teacher.predict([(a, b) for a in queries for b in passages], show_progress_bar=False)
            score["cross-encoder (first 3 draws)"].append(recall(s.reshape(len(queries), 12)))
    print(f"\nwho likes what: 12 passages, 66 questions, 2 right passages each; share of right passages in the top two")
    print("   example:", passages[0][:70] + "...", queries[0])
    for name, x in score.items():
        print(f"   {name:<30} mean {np.mean(x):.2f}, from {min(x):.2f} to {max(x):.2f}")
    print(f"   {'picking two at random':<30} mean {2 / 12:.2f}")


if __name__ == "__main__":
    assert len(set(THINGS)) == 66
    layouts()
    four_numbers()
    who_likes()
