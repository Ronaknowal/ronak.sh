"""Every way to choose an entry, on the sentence and on the whole report, beside a rule that never reads the text.

python compare_ways.py first       the first test, with settings from the first practice texts
python compare_ways.py practice    settings for the second test, from all practice texts
python compare_ways.py second      the second test, with those settings
"""
import json
import sys
from collections import Counter
from dataclasses import replace
from math import log

import archive
from archive import HERE, ShortLists, read_documents, read_entries
from choose_entry import resample
from linking import K, WEIGHTS, Chooser, Texts, group_names, longest, scale

NEW = ("full", "near", "far", "odd", "other-near", "other-far", "other-full", "new-first", "new")
archive.KINDS.update(NEW)
WAYS = [("commonest", "links", "sentence"), *((f"{label}, {place}", arm, window) for label, arm in
        (("shared words", "overlap"), ("two vectors", "encoder"), ("read together", "cross"))
        for place, window in (("sentence", "sentence"), ("report", "document")))]
SHORT = {"table": lambda lists, name: lists.by_table(name)[:K], "table, then pieces": lambda lists, name: lists(name, K)}

entries = read_entries()
lists = ShortLists(entries)


def rule(name):
    """Look the name up; take the commonest entry; found nothing, say none. The text is never read."""
    return next(iter(lists.by_table(name)), None)


def cases(docs, form, grouped=False):
    groups = lambda d: group_names(d.names) if grouped else [[n] for n in d.names]
    return [(d, g, SHORT[form](lists, longest(g).text)) for d in docs for g in groups(d)]


def settle(texts, arm, window, docs, forms, grouped=False):
    """The best list, weight and cut-off on the practice texts. Ties: first list named, smaller weight, lower cut-off."""
    best = (-1, None, None)
    for form in forms:
        rows = cases(docs, form, grouped)
        pairs = [(d, g, i) for d, g, ids in rows for i in ids]
        base = Chooser(texts, entries, arm, window, link_scale=scale([log(entries[i].links + 1) for *_, i in pairs]))
        if arm != "links":
            base = replace(base, text_scale=scale([base.raw(*p) for p in pairs]))
        for weight in WEIGHTS if arm != "links" else (0,):
            chooser = replace(base, weight=weight)
            top = [(*chooser.best(*row), row[1]) for row in rows]
            values = sorted({s for s, i, _ in top if i is not None})
            for cut in [float("-inf"), *((a + b) / 2 for a, b in zip(values, values[1:])), float("inf")]:
                right = sum((i if i is not None and s > cut else None) == n.entry for s, i, g in top for n in g)
                if right > best[0]:
                    best = right, form, replace(chooser, cut=cut)
    return best


def answer(chooser, form, docs, grouped=False):
    out = {}
    for d, g, ids in cases(docs, form, grouped):
        entry = chooser(d, g, ids)
        out.update({(d.id, n.start): entry for n in g})
    return out


def compare(label, a, b, docs):
    gain = {d.id: sum((a[d.id, n.start] == n.entry) - (b[d.id, n.start] == n.entry) for n in d.names) for d in docs}
    size = {d.id: len(d.names) for d in docs}
    total, names = sum(gain.values()), sum(size.values())
    spans = [resample(gain, size, group) for group in ({d.id: d.id for d in docs}, {d.id: d.family for d in docs})]
    show = " ".join(f"{word} {100 * low:.1f} to {100 * high:.1f}" for word, (low, high) in zip(("texts", "families"), spans))
    low, high = max(spans, key=lambda s: s[1] - s[0])
    print(f"   {label}: {total:+} names, {100 * total / names:+.1f} points; 95% {show}; judge (the wider) {100 * low:.1f} to {100 * high:.1f}")


def table(docs, answers, kinds):
    names = [(d.id, n) for d in docs for n in d.names]
    there = Counter(n.kind for _, n in names)
    print(f"{'':24}{'right':>5} {'none: said, right':>18}   " + " ".join(f"{k} /{there[k]}" for k in kinds))
    for label, given in answers.items():
        right = Counter(n.kind for d, n in names if given[d, n.start] == n.entry)
        said = [n.entry is None for d, n in names if given[d, n.start] is None]
        print(f"{label:24}{sum(right.values()):5} {len(said):11}, {sum(said):4}   " + " ".join(f"{right[k]:>{len(k) + len(str(there[k])) + 2}}" for k in kinds))


def run(texts, practice, docs, forms, kinds, save=None):
    answers = {"rule, no reading": {(d.id, n.start): rule(n.text) for d in docs for n in d.names}}
    best = {}
    for label, arm, window in WAYS:
        count, form, chooser = settle(texts, arm, window, practice, forms)
        best[label] = count
        print(f"{label:24} practice {count}; {form}, weight {chooser.weight}, cut-off {chooser.cut:.2f}")
        answers[label] = answer(chooser, form, docs)
    print()
    table(docs, answers, kinds)
    top = max((w[0] for w in WAYS[1:]), key=lambda w: best[w])
    print(f"\ncomparisons; best way on the practice texts: {top}")
    compare(f"{top} minus rule", answers[top], answers["rule, no reading"], docs)
    for place in ("sentence", "report"):
        compare(f"read together minus shared words, both on the {place}", answers[f"read together, {place}"], answers[f"shared words, {place}"], docs)
    compare("read together, report minus sentence", answers["read together, report"], answers["read together, sentence"], docs)
    grouped = {}
    for label, arm, window in WAYS[1:]:
        _, form, chooser = settle(texts, arm, window, practice, forms, True)
        grouped[label] = answer(chooser, form, docs, True)
    print("\ngrouped first, settings chosen again")
    table(docs, grouped, kinds)
    compare(f"{top}: grouped minus each name alone", grouped[top], answers[top], docs)
    if save:
        rows = [dict(doc=d.id, start=n.start, name=n.text, kind=n.kind, answer=n.entry, alone={w: a[d.id, n.start] for w, a in answers.items()},
                     grouped={w: a[d.id, n.start] for w, a in grouped.items()}) for d in docs for n in d.names]
        (HERE / save).write_text(json.dumps(rows, indent=0), encoding="utf-8", newline="\n")


def main(part):
    first = read_documents(entries)
    texts = Texts(entries)
    practice, both = [d for d in first if d.part == "dev"], ("table", "table, then pieces")
    if part == "first":
        old = ("full", "W", "P", "N", "X", "C", "U", "S", "O")
        test = [d for d in first if d.part == "test"]
        print("LISTS FROM THE TABLE, THEN PIECES OF TITLES\n")
        run(texts, practice, test, both[1:], old, "compare_ways.first.json")
        print("\nLISTS FROM THE TABLE ONLY\n")
        run(texts, practice, test, both[:1], old)
        return
    for name in ("practice_2",) + (("test_2",) if part == "second" else ()):
        texts.saved.update(json.loads((HERE / f"{name}.scores.json").read_text(encoding="utf-8")))
    practice += read_documents(entries, HERE / "practice_2.txt")
    if part == "practice":
        run(texts, practice, practice[-9:], both, NEW)
    else:
        run(texts, practice, read_documents(entries, HERE / "test_2.txt"), both, NEW, "compare_ways.second.json")


if __name__ == "__main__":
    if sys.argv[1:] not in (["first"], ["practice"], ["second"]):
        sys.exit("say first, practice or second")
    main(sys.argv[1])
