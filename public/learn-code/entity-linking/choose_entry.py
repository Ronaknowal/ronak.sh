"""Four ways to choose an entry, each name on its own, with the right names given.

python choose_entry.py dev     choose window, weight and cut-off for every way; print all of them
python choose_entry.py test    use those settings once on the test documents
"""
import json
import random
import sys
from collections import Counter

from archive import HERE, ShortLists, read_documents, read_entries
from linking import ARMS, K, Texts, tune

entries = read_entries()
documents, lists, texts = read_documents(entries), ShortLists(entries), Texts(entries)
KINDS = ("full", "W", "P", "N", "X", "C", "U", "S", "O")


def alone(part):
    return [(d, [n], lists(n.text, K)) for d in documents if d.part == part for n in d.names]


def resample(top, below, group, times=10_000, seed=7):
    """95% interval of sum(top) / sum(below) when whole groups (documents or families) are drawn again."""
    units = sorted(set(group.values()))
    a = {u: sum(top[d] for d in top if group[d] == u) for u in units}
    b = {u: sum(below[d] for d in top if group[d] == u) for u in units}
    draw, out = random.Random(seed), []
    for _ in range(times):
        picked = draw.choices(units, k=len(units))
        out.append(sum(a[u] for u in picked) / sum(b[u] for u in picked))
    out.sort()
    return out[int(.025 * times)], out[int(.975 * times)]


def groupings(part):
    docs = [d for d in documents if d.part == part]
    return {"documents": {d.id: d.id for d in docs}, "families": {d.id: d.family for d in docs}}


def report(name, cases, answers):
    right = [a == n.entry for (_, (n,), _), a in zip(cases, answers)]
    on_list = [r for r, (_, (n,), ids) in zip(right, cases) if n.entry in ids]
    none = [n.entry is None for _, (n,), _ in cases]
    said = [a is None for a in answers]
    both = sum(x and y for x, y in zip(none, said))
    kinds = Counter(n.kind for (_, (n,), _), r in zip(cases, right) if r)
    print(f"{name:17} right {sum(right):3} of {len(right)} | on the list {sum(on_list):3} of {len(on_list)} | none: said {sum(said):2}, right {both} of {sum(none)}")
    print(" " * 17, " ".join(f"{k} {kinds[k]}" for k in KINDS))


def main(part):
    dev, chosen = alone("dev"), {}
    for arm, label in ARMS.items():
        chosen[arm], table = tune(texts, entries, arm, dev)
        c = chosen[arm]
        print(f"{label}: {c.window}, weight {c.weight}, cut-off {c.cut:.2f}")
        if part == "dev":
            print("  ", "  ".join(f"{w[:3]} {weight}: {n}" for w, weight, _, n in table))
    cases = alone(part)
    total = Counter(n.kind for _, (n,), _ in cases)
    print(f"\n{part}: {len(cases)} names;", " ".join(f"{k} {total[k]}" for k in KINDS))
    listed = [n for _, (n,), _ in cases if n.entry]
    ways = {"exact title": lists.by_title, "table": lists.by_table, "pieces of titles": lists.by_pieces, "table, then pieces": lambda t: lists(t, 99)}
    print("right entry among the first 1, 2, 3, 4, 8 (listed names; in brackets the forms that the table lacks)")
    for label, way in ways.items():
        count = lambda k, kinds: sum(n.entry in way(n.text)[:k] for n in listed if n.kind in kinds)
        print(f"   {label:19}", "  ".join(f"{count(k, KINDS):3} ({count(k, 'U')})" for k in (1, 2, 3, 4, 8)))
    print()
    answers = {arm: [chooser(*case) for case in cases] for arm, chooser in chosen.items()}
    for arm in ARMS:
        report(ARMS[arm], cases, answers[arm])
    if part == "test":
        dev_right = {arm: sum(chosen[arm](*c) == c[1][0].entry for c in dev) for arm in ("encoder", "cross")}
        better = "cross" if dev_right["cross"] > dev_right["encoder"] else "encoder"
        gain, size = Counter(), Counter()
        for (d, (n,), _), a, b in zip(cases, answers[better], answers["overlap"]):
            gain[d.id] += (a == n.entry) - (b == n.entry)
            size[d.id] += 1
        gain = {d: gain[d] for d in size}
        print(f"\n{ARMS[better]} minus shared words: {sum(gain.values())} names, {100 * sum(gain.values()) / len(cases):.1f} points;",
              f"better in {sum(g > 0 for g in gain.values())} documents, worse in {sum(g < 0 for g in gain.values())}, level in {sum(g == 0 for g in gain.values())}")
        for label, group in groupings(part).items():
            low, high = resample(gain, size, group)
            print(f"   95% interval over {label}: {100 * low:.1f} to {100 * high:.1f}")
        rows = [dict(doc=d.id, name=n.text, start=n.start, kind=n.kind, answer=n.entry, list=ids, **{arm: answers[arm][i] for arm in ARMS}) for i, (d, (n,), ids) in enumerate(cases)]
        (HERE / "choose_entry.answers.json").write_text(json.dumps(rows, indent=0), encoding="utf-8", newline="\n")


if __name__ == "__main__":
    if sys.argv[1:] not in (["dev"], ["test"]):
        sys.exit("say dev or test")
    main(sys.argv[1])
