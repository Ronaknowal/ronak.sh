"""What does the tagger find in sentences written for this lesson? No setting is chosen here."""
import json
import sys
from collections import Counter

from sentences import groups, styles
from simple_rules import capital_runs
from spans import count_overlap, rates, score, show, to_tags, without_type
from tagger import broken, readings, tag

saved = {}


def run(rows):
    out, bad, starts = [], 0, Counter()
    for (words, gold), scores in zip(rows, tag([words for words, _ in rows])):
        top, spans = readings(scores)
        bad += len(broken(top))
        for t, one in enumerate(top):
            before = top[t - 1] if t else "O"
            if one != "O" and before[1:] != one[1:]:
                starts[one[0]] += 1                 # an entity begins here: does it carry B or I?
            elif one.startswith("B-"):
                starts["B after its own type"] += 1
        assert spans["begin repair"] == spans["legal reading"] or broken(top)
        out.append((words, gold, spans["legal reading"], top))
    return out, bad, starts


def table(parts):
    print(f"{'':25s}exact TP FP FN    P     R     F1     border  overlap  right tags")
    every = []
    for name, rows in parts.items():
        docs = [(g, p) for _, g, p, _ in rows]
        every += docs
        c = score(docs)["counts"]
        border = score([(without_type(g), without_type(p)) for g, p in docs])["counts"][0]
        overlap = score(docs, count_overlap)["counts"][0]
        right = sum(a == b for w, g, _, top in rows for a, b in zip(top, to_tags(len(w), g)))
        saved[name] = dict(counts=c, border=border, overlap=overlap, right=right, tokens=sum(len(r[0]) for r in rows))
        print(f"{name:25s}{c[0]:8d} {c[1]:2d} {c[2]:2d}   " + "  ".join(f"{show(v)}" for v in rates(*c)) +
              f"  {border:6d}  {overlap:7d}  {right:4d} of {saved[name]['tokens']}")
    return every


results = {name: run(rows) for name, rows in groups.items()}
every = table({name: r[0] for name, r in results.items()})
total = score(every)
print(f"{'all':25s}{total['counts'][0]:8d} {total['counts'][1]:2d} {total['counts'][2]:2d}")
for kind, (c, r) in total["per_type"].items():
    print(f"   {kind:5s}{c[0]:23d} {c[1]:2d} {c[2]:2d}   " + "  ".join(show(v) for v in r))
rule = score([(gold, capital_runs(words)) for rows in groups.values() for words, gold in rows])["counts"]
print("simple rule, every run of capitals is a person:", rule)
print("broken tags:", sum(r[1] for r in results.values()), " entity starts:", dict(sum((r[2] for r in results.values()), Counter())))

print("\nwrong or missing outside the messages")
for name, (rows, _, _) in results.items():
    if name != "messages":
        for words, gold, found, _ in rows:
            text = lambda spans: ", ".join(f"{' '.join(words[a:b])} {k}" for a, b, k in spans) or "nothing"
            missed, extra = [s for s in gold if s not in found], [s for s in found if s not in gold]
            if missed or extra:
                print(f"  marked {text(missed)} | tagger {text(extra)}")

print("\nthe same facts in three styles")
results = {name: run(rows) for name, rows in styles.items()}
table({name: r[0] for name, r in results.items()})
print("broken tags:", sum(r[1] for r in results.values()))
saved["styles by item"] = {name: [len(set(g) & set(p)) for _, g, p, _ in r[0]] for name, r in results.items()}
saved["total"], saved["rule"] = total, rule
if len(sys.argv) > 1:
    json.dump(saved, open(sys.argv[1], "w"))
