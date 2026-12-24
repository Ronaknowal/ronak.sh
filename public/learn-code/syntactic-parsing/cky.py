"""Fill a CKY chart for a small grammar, count the parses and print them.

Gaps are numbered 0 to n. Cell (i, k) covers words i+1 to k.
"""
from collections import defaultdict

RULES = [("S", "NP", "VP"), ("VP", "V", "NP"), ("VP", "VP", "PP"),
         ("NP", "Det", "N"), ("NP", "NP", "PP"), ("PP", "P", "NP")]
WORDS = {"Mia": ["NP"], "binoculars": ["NP"], "spotted": ["V"], "the": ["Det"], "otter": ["N"],
         "rock": ["N"], "river": ["N"], "with": ["P"], "on": ["P"], "by": ["P"]}


def fill_chart(words):
    n = len(words)
    count = defaultdict(int)          # (i, k, label) -> number of ways
    ways = defaultdict(list)          # (i, k, label) -> [(split, left label, right label)]
    tried = 0
    for i, word in enumerate(words):
        for label in WORDS[word]:
            count[i, i + 1, label] = 1
    for width in range(2, n + 1):               # short spans first
        for i in range(n - width + 1):
            k = i + width
            for split in range(i + 1, k):       # where the two parts meet
                for parent, left, right in RULES:
                    tried += 1
                    c = count.get((i, split, left), 0) * count.get((split, k, right), 0)
                    if c:
                        count[i, k, parent] += c
                        ways[i, k, parent].append((split, left, right))
    return count, ways, tried


def all_trees(words, ways, i, k, label):
    if k == i + 1:
        yield f"[{label} {words[i]}]"
        return
    for split, left, right in ways[i, k, label]:
        for a in all_trees(words, ways, i, split, left):
            for b in all_trees(words, ways, split, k, right):
                yield f"[{label} {a} {b}]"


if __name__ == "__main__":
    sentence = "Mia spotted the otter with binoculars".split()
    count, ways, _ = fill_chart(sentence)
    print("cells that cover more than one word")
    for (i, k, label), c in sorted(count.items(), key=lambda x: (x[0][1] - x[0][0], x[0][0])):
        if k - i > 1:
            print(f"  ({i}, {k}) {label:2}  ways {c}   splits {[w[0] for w in ways[i, k, label]]}   {' '.join(sentence[i:k])}")
    print("\nparses of the whole sentence")
    for tree in all_trees(sentence, ways, 0, len(sentence), "S"):
        print(" ", tree)
    print("\nwords  parses  rule checks")
    extra = ["with binoculars", "on the rock", "by the river", "with binoculars"]
    text = "Mia spotted the otter"
    for phrase in [None] + extra:
        text = text if phrase is None else f"{text} {phrase}"
        words = text.split()
        count, _, tried = fill_chart(words)
        print(f"{len(words):5} {count[0, len(words), 'S']:7} {tried:12}")
