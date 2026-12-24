"""Four stages in a row, and what happens when some of them are given the right answers.

D find the names   G group the names   L list entries   C choose one entry or none for each group
python link_document.py dev | test
"""
import json
import random
import sys
from collections import Counter
from itertools import combinations, product

from archive import HERE, Name
from choose_entry import documents, entries, groupings, lists, resample, texts
from cluster_scores import SCORES, clean, rates, score
from linking import ARMS, K, group_names, longest, tune

STAGES = "DGLC"
found = json.loads((HERE / "found_names.json").read_text(encoding="utf-8"))
place = lambda n: (n.start, n.end)


def right_groups(names, truth):
    """The right clusters, as far as their names were found. An invented name stays alone."""
    homes = {}
    for n in names:
        homes.setdefault(truth[place(n)].answer if place(n) in truth else place(n), []).append(n)
    return list(homes.values())


def right_answer(group, truth):
    """What most names of the group mean; at a draw, the earliest. None also for invented names."""
    votes = Counter(truth[place(n)].answer for n in group if place(n) in truth)
    answer = votes.most_common(1)[0][0] if votes else "none:"
    return None if answer.startswith("none:") else answer


def link(doc, chooser, right="", grouped=True):
    """Returns [(name, entry or None)] and the clusters. `right` names the stages that get the right answers."""
    truth = {place(n): n for n in doc.names}
    names = list(doc.names) if "D" in right else [Name(doc.id, s, e, doc.text[s:e], kind) for s, e, kind in found[doc.id]]
    groups = right_groups(names, truth) if "G" in right else group_names(names) if grouped else [[n] for n in names]
    answers, clusters = [], {}
    for at, group in enumerate(groups):
        ids, wanted = lists(longest(group).text, K), right_answer(group, truth)
        if "L" in right and wanted and wanted not in ids:
            ids = [*ids[:K - 1], wanted]    # takes the last place, so the list grows no longer than K
        entry = (wanted if wanted in ids else None) if "C" in right else chooser(doc, group, ids)
        answers += [(n, entry) for n in group]
        same = entry or (at if grouped or "G" in right else longest(group).text)
        clusters.setdefault(same, set()).update(place(n) for n in group)
    return answers, list(clusters.values())


def link_counts(doc, answers):
    """Links to entries: right, too many, missing. Then the same three for `none`."""
    out = []
    for keep in (lambda e: e is not None, lambda e: e is None):
        gold = {(place(n), n.entry) for n in doc.names if keep(n.entry)}
        said = {(place(n), e) for n, e in answers if keep(e)}
        out += [len(gold & said), len(said - gold), len(gold - said)]
    return out


def f1(counts):
    tp, fp, fn = counts[:3]
    return 2 * tp / (2 * tp + fp + fn) if tp + fp + fn else None


def key_clusters(doc):
    homes = {}
    for n in doc.names:
        homes.setdefault(n.answer, set()).add(place(n))
    return list(homes.values())


def total(rows):
    return [sum(column) for column in zip(*rows)]


def choosers(arm):
    """One chooser for single names and one for groups, each with its own cut-off, window and weight from dev."""
    dev = [d for d in documents if d.part == "dev"]
    alone = [(d, [n], lists(n.text, K)) for d in dev for n in d.names]
    groups = [(d, g, lists(longest(g).text, K)) for d in dev for g in group_names(d.names)]
    return tune(texts, entries, arm, alone), tune(texts, entries, arm, groups)


def main(part):
    docs = [d for d in documents if d.part == part]
    tuned = {arm: choosers(arm) for arm in ("overlap", "encoder", "cross")}
    best_on_dev = lambda arm: max(row[3] for row in tuned[arm][0][1])
    arm = "cross" if best_on_dev("cross") > best_on_dev("encoder") else "encoder"
    (one, _), (many, table) = tuned[arm]
    print(f"chooser: {ARMS[arm]}")
    for label, c in (("name by name", one), ("groups", many)):
        print(f"   {label}: {c.window}, weight {c.weight}, cut-off {c.cut:.2f}")
    if part == "dev":
        print("   groups, all settings:", "  ".join(f"{w[:3]} {weight}: {n}" for w, weight, _, n in table))
    saved = {}

    print(f"\nnames found by the tagger in {part}")
    right = sum(place(n) in {(s, e) for s, e, _ in found[d.id]} for d in docs for n in d.names)
    print(f"   {right} of {sum(len(d.names) for d in docs)} right, {sum(len(found[d.id]) for d in docs)} found")

    print("\ngroup first, or name by name? (right names given)")
    gain, size, lines = {}, {}, []
    for d in docs:
        a, b = (dict((place(n), e) for n, e in link(d, c, "D", g)[0]) for c, g in ((many, True), (one, False)))
        gain[d.id] = sum((a[place(n)] == n.entry) - (b[place(n)] == n.entry) for n in d.names)
        size[d.id] = len(d.names)
        lines += [(d.id, n.text, n.kind, n.entry, b[place(n)], a[place(n)]) for n in d.names]
    saved["group_first"] = lines
    for label, at in (("name by name", 4), ("group first", 5)):
        kinds = Counter(l[2] for l in lines if l[at] == l[3])
        print(f"   {label:13} {sum(l[at] == l[3] for l in lines):3} of {len(lines)}  ", " ".join(f"{k} {kinds[k]}" for k in ("full", "W", "P", "N", "X", "C", "U", "S", "O")))
    print(f"   names rescued {sum(l[5] == l[3] != l[4] for l in lines)}, names lost {sum(l[4] == l[3] != l[5] for l in lines)};",
          f"documents better {sum(g > 0 for g in gain.values())}, worse {sum(g < 0 for g in gain.values())}, level {sum(g == 0 for g in gain.values())}")
    for label, group in groupings(part).items():
        low, high = resample(gain, size, group)
        print(f"   difference {100 * sum(gain.values()) / sum(size.values()):.1f} points, 95% interval over {label}: {100 * low:.1f} to {100 * high:.1f}")

    print("\nthe whole chain: F1 of links to entries; for `none`, said / right / there")
    grid = {}
    for flags in product((0, 1), repeat=4):
        name = "".join(s for s, f in zip(STAGES, flags) if f)
        grid[name] = {d.id: link_counts(d, link(d, many, name)[0]) for d in docs}
    show = lambda rows: (lambda t: f"{f1(t):.3f}   links right {t[0]:3}, wrong {t[1]:2}, missing {t[2]:2}   none {t[3] + t[4]} / {t[3]} / {t[3] + t[5]}")(total(rows))
    for name in sorted(grid, key=lambda s: (len(s), [STAGES.index(c) for c in s])):
        print(f"   right answers for {name or '-':5} {show(grid[name].values())}")
    assert f1(total(grid["DGLC"].values())) == 1 and total(grid["DGLC"].values())[4:] == [0, 0]
    simple = tuned["overlap"][1][0]
    print("   shared words, groups       ", show([link_counts(d, link(d, simple)[0]) for d in docs]))
    print("   same chooser, name by name ", show([link_counts(d, link(d, one, grouped=False)[0]) for d in docs]))
    saved["grid"] = grid

    base, top = (f1(total(grid[g].values())) for g in ("", "DGLC"))
    first = {s: f1(total(grid[s].values())) - base for s in STAGES}
    last = {s: top - f1(total(grid[STAGES.replace(s, "")].values())) for s in STAGES}
    print(f"\nmissing from 1: {top - base:.3f}")
    print("   repaired first:", "  ".join(f"{s} {v:+.3f}" for s, v in first.items()), f"  sum {sum(first.values()):.3f}")
    print("   repaired last: ", "  ".join(f"{s} {v:+.3f}" for s, v in last.items()), f"  sum {sum(last.values()):.3f}")
    print("   share of resamples in which the first stage gains more than the second, repaired first")
    for label, group in groupings(part).items():
        units, draw = sorted(set(group.values())), random.Random(7)
        by_unit = {name: {u: total(c for d, c in rows.items() if group[d] == u) for u in units} for name, rows in grid.items() if len(name) == 1}
        ahead = Counter()
        for _ in range(10_000):
            picked = draw.choices(units, k=len(units))
            value = {s: f1(total(by_unit[s][u] for u in picked)) for s in STAGES}
            ahead.update((a, b) for a, b in combinations(STAGES, 2) if value[a] > value[b])
            ahead.update((b, a) for a, b in combinations(STAGES, 2) if value[b] > value[a])
        print(f"      {label}:", "  ".join(f"{a}>{b} {ahead[a, b] / 100:.0f}%, {b}>{a} {ahead[b, a] / 100:.0f}%" for a, b in combinations(STAGES, 2)))

    print("\nmistakes of the choice when names, groups and lists are right")
    wrong = Counter()
    for d in docs:
        truth = {place(n): n for n in d.names}
        for n, e in link(d, many, "DGL")[0]:
            gold = truth[place(n)].entry
            if e != gold:
                wrong["none, should be a link" if e is None else "a link, should be none" if gold is None else "wrong entry"] += 1
    print("  ", dict(wrong))

    print("\ngroups of names: recall / precision / F1")
    ways = {"whole chain": lambda d: link(d, many)[1], "name by name": lambda d: link(d, one, grouped=False)[1],
            "whole chain, right names": lambda d: link(d, many, "D")[1],
            "right names, all in one": lambda d: [{place(n) for n in d.names}], "right names, each alone": lambda d: [{place(n)} for n in d.names]}
    for label, way in ways.items():
        result = score([(key_clusters(d), way(d)) for d in docs])
        average = sum(result[s][2] for s in ("MUC", "B-cubed", "CEAF-e")) / 3
        print(f"   {label:25}", "  ".join(f"{s} " + " / ".join("-" if v is None else f"{v:.3f}" for v in x) for s, x in result.items()), f"  average {average:.3f}")
    if part == "test":
        (HERE / "link_document.answers.json").write_text(json.dumps(saved, separators=(",", ":")), encoding="utf-8", newline="\n")


if __name__ == "__main__":
    if sys.argv[1:] not in (["dev"], ["test"]):
        sys.exit("say dev or test")
    main(sys.argv[1])
