"""ROUGE-1, ROUGE-2 and ROUGE-L from scratch. Small letters, no stemming, no word removed."""
from collections import Counter
from itertools import combinations
import re

from notice import MINUTES, NOTICE, words


def scores(matched, candidate_size, reference_size):
    p = matched / candidate_size if candidate_size else 0.0
    r = matched / reference_size if reference_size else 0.0
    return p, r, (2 * p * r / (p + r) if p + r else 0.0)


def rouge_n(candidate, reference, n):
    def grams(ws):
        return Counter(tuple(ws[i:i + n]) for i in range(len(ws) - n + 1))
    c, r = grams(candidate), grams(reference)
    matched = sum(min(count, r[g]) for g, count in c.items())  # clipped: never more than the reference has
    return scores(matched, sum(c.values()), sum(r.values()))


def common_places(a, b):
    """Places in a of the longest list of words that stands in a and b in the same order."""
    best = [[0] * (len(b) + 1) for _ in range(len(a) + 1)]
    for i, x in enumerate(a, 1):
        for j, y in enumerate(b, 1):
            best[i][j] = best[i - 1][j - 1] + 1 if x == y else max(best[i - 1][j], best[i][j - 1])
    places, i, j = set(), len(a), len(b)
    while i and j:
        if a[i - 1] == b[j - 1]:
            i, j = i - 1, j - 1
            places.add(i)
        elif best[i - 1][j] >= best[i][j - 1]:
            i -= 1
        else:
            j -= 1
    return places


def rouge_l(candidate, reference):
    """Both texts as one list of words."""
    return scores(len(common_places(reference, candidate)), len(candidate), len(reference))


def rouge_l_by_sentence(candidate, reference):
    """Compares every reference sentence with every summary sentence and joins the matches."""
    mine, wanted = ([words(s) for s in re.split(r"(?<=[.!?])\s+", text)] for text in (candidate, reference))
    free, matched = Counter(w for s in mine for w in s), 0
    for sentence in wanted:
        for i in set().union(*(common_places(sentence, s) for s in mine)):
            if free[sentence[i]]:  # clipped: each word of the summary is used once
                free[sentence[i]] -= 1
                matched += 1
    return scores(matched, sum(map(len, mine)), sum(map(len, wanted)))


def all_three(candidate, reference):
    c, r = words(candidate), words(reference)
    return rouge_n(c, r, 1), rouge_n(c, r, 2), rouge_l(c, r)


def show(name, candidate, reference):
    cells = "   ".join("/".join(f"{v:.3f}" for v in s) for s in all_three(candidate, reference))
    print(f"{name:26s}{cells}")


if __name__ == "__main__":
    print(f"{'precision/recall/F1':26s}{'ROUGE-1':20s}{'ROUGE-2':20s}ROUGE-L")
    show("worked example", "No cars: the small boat will carry passengers.", "The boat will carry no cars.")

    reference = "The Tarn Island ferry stops on Monday for nine days. A smaller boat will carry passengers but no cars."
    candidates = {
        "S1 + S2, the lead": NOTICE[0] + " " + NOTICE[1],
        "S1 + S4": NOTICE[0] + " " + NOTICE[3],
        "one word wrong": reference.replace("but no cars", "and cars"),
        "boat and ferry swapped": "The smaller boat stops on Monday for nine days. "
                                  "The Tarn Island ferry will carry passengers but no cars.",
        "true, other words": "Tarn Island loses its car ferry for just over a week from Monday, "
                             "though foot travellers can still cross on a replacement vessel.",
    }
    for name, text in candidates.items():
        show(name, text, reference)

    pairs = {c: all_three(" ".join(NOTICE[i] for i in c), reference)[0][2] for c in combinations(range(6), 2)}
    best = max(pairs, key=pairs.get)
    print("best pair of the notice by ROUGE-1 F1:", " + ".join(f"S{i + 1}" for i in best), f"{pairs[best]:.3f}")
    joined = {name: rouge_l_by_sentence(candidates[name], reference)[2] for name in ("S1 + S2, the lead", "boat and ferry swapped")}
    print("ROUGE-L sentence by sentence, F1: lead {:.3f}, boat and ferry swapped {:.3f}".format(*joined.values()))

    print("\nthe minutes")
    decision = ("The committee will close the north tap from Saturday and buy a new tank for 380 pounds, "
                "because the old one cannot be repaired.")
    show("first two sentences", " ".join(MINUTES[:2]), decision)
    show("last two sentences", " ".join(MINUTES[-2:]), decision)
