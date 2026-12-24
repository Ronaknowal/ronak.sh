"""The hand examples of the lesson, then checks of every function in spans.py against brute force."""
import itertools
import math
import random

from spans import (allowed, broken, count, count_overlap, from_characters, legal_path, pair, partial_boundary,
                   rates, score, shared, show, to_characters, to_spans, to_tags, without_type)

words = "Maya Chen left Cedar Labs in Porto for a job at Northwind Bank .".split()
gold = [(0, 2, "PER"), (3, 5, "ORG"), (6, 7, "LOC"), (11, 13, "ORG")]
found = [(0, 2, "PER"), (3, 4, "ORG"), (6, 7, "LOC"), (11, 13, "LOC")]
tags = to_tags(len(words), gold)
pairs = [f"{w}/{t}" for w, t in zip(words, tags)]
print(" ".join(pairs[:7]) + "\n" + " ".join(pairs[7:]))
print("back to spans:", to_spans(tags) == gold)

line = lambda name, c: print(f"{name:<28}TP {c[0]}  FP {c[1]}  FN {c[2]}   " + "  ".join(f"{n} {show(v)}" for n, v in zip(("P", "R", "F1"), rates(*c))))
print("\nmatching rule")
line("exact", count(gold, found))
line("border only, type ignored", count(without_type(gold), without_type(found)))
line("overlap, same type", score([(gold, found)], count_overlap)["counts"])
credit, possible, actual = partial_boundary(gold, found)
print(f"{'partial boundary (SemEval)':<28}credit {credit} of {possible} gold and {actual} predicted: P {credit / actual:.3f}  R {credit / possible:.3f}")
result = score([(gold, found)])
print("\nper type, exact")
for kind, (c, _) in result["per_type"].items():
    line(kind, c)
print(f"micro F1 {show(result['micro'][2])}, macro F1 {show(result['macro_f1'])} over {result['types_averaged']} types")
same = sum(a == b for a, b in zip(tags, to_tags(len(words), found)))
print(f"tokens with the right tag: {same} of {len(words)}; if every token were tagged O: {tags.count('O')}")

labels = ["O", "B-ORG", "I-ORG", "B-LOC", "I-LOC"]
table = [[.48, .42, .02, .06, .02], [.10, .08, .70, .02, .10], [.95, .01, .02, .01, .01]]
logs = [[math.log(p) for p in row] for row in table]
top = [labels[row.index(max(row))] for row in table]
print("\nHalden Steel rose")
print("best tag at each token:", *top, "  broken at", broken(top))
print("begin repair:  ", to_spans(top, "begin"))
print("discard repair:", to_spans(top, "discard"))
print("legal reading: ", *legal_path(logs, labels), to_spans(legal_path(logs, labels)))

print("\nundefined cases")
for name, g, p in (("nothing predicted", [(0, 1, "PER")], []), ("nothing to find", [], [(0, 1, "PER")]),
                   ("both, no match", [(0, 1, "PER")], [(1, 2, "PER")]), ("both empty", [], [])):
    line(name, count(g, p))
r = score([([(0, 1, "PER")], [(0, 1, "PER"), (2, 3, "LOC")])])
print(f"a type that was predicted but is never in the gold: macro F1 {show(r['macro_f1'])} over {r['types_averaged']} types")

# ---------------------------------------------------------------- brute force
rng = random.Random(0)


def random_spans(n, kinds=("PER", "ORG")):
    spans, t = [], 0
    while t < n:
        size = rng.choice((1, 1, 2, 3))
        if rng.random() < .5 and t + size <= n:
            spans.append((t, t + size, rng.choice(kinds)))
            t += size
        else:
            t += 1
    return spans


def every_pairing(g, p):
    if not g:
        yield []
        return
    yield from every_pairing(g[1:], p)
    for i, other in enumerate(p):
        for rest in every_pairing(g[1:], p[:i] + p[i + 1:]):
            yield [(g[0], other), *rest]


for _ in range(2000):
    n = rng.randint(1, 9)
    spans = random_spans(n)
    assert to_spans(to_tags(n, spans)) == spans
    chars, at = [], 0
    for _ in range(n):
        size = rng.randint(1, 5)
        chars.append((at, at + size))
        at += size + rng.randint(0, 1)
    assert all(from_characters(to_characters(s, chars), chars) == s for s in spans)
for _ in range(400):
    n = rng.randint(1, 5)
    scores = [[rng.gauss(0, 1) for _ in labels] for _ in range(n)]
    legal = [q for q in itertools.product(range(5), repeat=n) if all(allowed(labels[q[t - 1]] if t else None, labels[q[t]]) for t in range(n))]
    best = max(legal, key=lambda q: sum(scores[t][k] for t, k in enumerate(q)))
    assert legal_path(scores, labels) == [labels[k] for k in best]
for _ in range(2000):
    g, p = random_spans(7), random_spans(7)
    g, p = g[:4], p[:4]
    options = [m for m in every_pairing(g, p) if all(shared(a, b) for a, b in m)]
    typed = [m for m in options if all(a[2] == b[2] for a, b in m)]
    assert count_overlap(g, p)[0] == max(map(len, typed))
    made = pair(g, p, lambda a, b: 100 + shared(a, b) if shared(a, b) and a[2] == b[2] else 0)
    size = lambda m: (len(m), sum(shared(a, b) for a, b in m))
    assert size(made) == max(map(size, typed))
    assert partial_boundary(g, p)[0] == max(sum(1 if a[:2] == b[:2] else .5 for a, b in m) for m in options)
long_guess = [(0, 5, "ORG")]
assert count_overlap([(0, 2, "ORG"), (3, 5, "ORG")], long_guess) == (1, 0, 1)
assert to_spans(["O", "I-ORG", "I-ORG", "B-ORG"], "discard") == [(3, 4, "ORG")]
print("\n2,000 random round trips, 400 legal paths and 2,000 pairings agree with brute force")
