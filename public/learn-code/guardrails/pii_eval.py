"""Regex rules against a named-entity model on labelled support messages.

Run: python pii_eval.py
Needs transformers and torch, and the dslim/bert-base-NER weights (about 430 MB,
downloaded from the Hugging Face Hub on first use unless already cached).
Reads pii_set.txt; writes pii_spans.json.
"""
import json
import re
import time

from transformers import pipeline

from pii_regex import find_pii

MARK = re.compile(r"\[\[(\w+):(.+?)\]\]")


def parse(line):
    """Strip [[TYPE:text]] marks; return the plain text and the gold spans."""
    text, gold, pos = "", [], 0
    for m in MARK.finditer(line):
        text += line[pos:m.start()]
        gold.append((len(text), len(text) + len(m.group(2)), m.group(1)))
        text += m.group(2)
        pos = m.end()
    return text + line[pos:], gold


lines = [l.rstrip("\n") for l in open("pii_set.txt", encoding="utf-8") if l.strip() and not l.startswith("#")]
data = [parse(l) for l in lines]

ner = pipeline("token-classification", model="dslim/bert-base-NER", aggregation_strategy="simple", device=-1)
ner("warm-up")


def ner_spans(text):
    # PER and LOC are the personal-data candidates; ORG and MISC are not masked.
    return [(e["start"], e["end"], e["entity_group"]) for e in ner(text) if e["entity_group"] in ("PER", "LOC")]


def overlaps(a, b):
    return a[0] < b[1] and b[0] < a[1]


methods = {"regex": find_pii, "NER": ner_spans, "regex + NER": lambda t: find_pii(t) + ner_spans(t)}
results, saved = {}, []
for name, fn in methods.items():
    tp_pred = n_pred = found = n_gold = 0
    start = time.perf_counter()
    preds = [fn(text) for text, _ in data]
    ms = (time.perf_counter() - start) / len(data) * 1000
    for (text, gold), pred in zip(data, preds):
        tp_pred += sum(any(overlaps(p, g) for g in gold) for p in pred)
        n_pred += len(pred)
        found += sum(any(overlaps(g, p) for p in pred) for g in gold)
        n_gold += len(gold)
    results[name] = (tp_pred, n_pred, found, n_gold, ms)

print(f"{len(data)} messages, {sum(len(g) for _, g in data)} marked spans")
print(f"{'method':12s} {'precision':>14s} {'recall':>14s} {'ms/message':>11s}")
for name, (tp, n, f, g, ms) in results.items():
    print(f"{name:12s} {tp:3d}/{n:<3d} = {tp / n:.2f}  {f:3d}/{g:<3d} = {f / g:.2f}  {ms:11.2f}")

print("\nper gold type, found by regex / NER:")
for kind in ["EMAIL", "PHONE", "CARD", "SSN", "PERSON", "ADDRESS"]:
    g = [(t, s) for t, gold in data for s in gold if s[2] == kind]
    r = sum(any(overlaps(s, p) for p in find_pii(t)) for t, s in g)
    n = sum(any(overlaps(s, p) for p in ner_spans(t)) for t, s in g)
    print(f"  {kind:8s} {len(g):2d}   regex {r:2d}   NER {n:2d}")

print("\nmessages where the two methods disagree with the marks:")
for text, gold in data:
    rx, nr = find_pii(text), ner_spans(text)
    saved.append({"text": text, "gold": gold, "regex": rx, "ner": nr})
    wrong = [("regex missed", text[g[0]:g[1]]) for g in gold if g[2] in ("EMAIL", "PHONE", "CARD", "SSN")
             and not any(overlaps(g, p) for p in rx)]
    wrong += [("regex flagged", text[p[0]:p[1]]) for p in rx if not any(overlaps(p, g) for g in gold)]
    wrong += [("NER missed", text[g[0]:g[1]]) for g in gold if g[2] in ("PERSON", "ADDRESS")
              and not any(overlaps(g, p) for p in nr)]
    wrong += [(f"NER flagged {p[2]}", text[p[0]:p[1]]) for p in nr if not any(overlaps(p, g) for g in gold)]
    for what, span in wrong:
        print(f"  {what:16s} {span!r:24s} in: {text}")

with open("pii_spans.json", "w", encoding="utf-8") as f:
    json.dump(saved, f, indent=0)
