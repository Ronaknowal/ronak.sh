"""What the generator's settings alone do to distant labels, before anything is learned.

For each relation r and each wording that states r, or travels with r: the share of its rows that carry label r.
"""
import collections
import sys

import worlds as W

SETTINGS = {"1 in 20": dict(companion_rate=0.05), "1 in 10": dict(companion_rate=0.10),
            "1 in 4": dict(companion_rate=0.25), "scattered": dict(scattered=True)}


def keep_best(rows, rng, how):
    """Keep one sentence for every fact a pair has in the list. perfect: one that states it, when there is one."""
    bags = collections.defaultdict(list)
    for i, r in enumerate(rows):
        bags[r["pair"]].append(i)
    kept = collections.Counter()
    for r in W.RELATIONS:
        for at in bags.values():
            if r in rows[at[0]]["listed"]:
                good = [i for i in at if r in rows[i]["said"]] if how == "perfect" else []
                kept[rng.choice(good or at), r] += len(at)
    return kept                 # (row, relation) -> number of the pair's rows it stands for


def table(rows, rule="all", weigh=False, rng=None):
    """relation -> [labelled, all] for stating rows and for companion rows; plus distant precision and recall."""
    kept = keep_best(rows, rng, rule) if rule != "all" else None
    out = {}
    for r in W.RELATIONS:
        c = collections.Counter()
        for i, row in enumerate(rows):
            if row["types"] != W.TYPES[r]:
                continue
            kind = "states" if r in row["said"] else "travels" if row["wording"]["travels"] == r and not row["swapped"] else "other"
            listed = r in row["listed"]
            n = 1
            if kept is not None and listed:
                n = kept[i, r]
                if not n:
                    continue          # dropped for this relation
                n = n if weigh else 1
            c[kind, listed] += n
            c["all", listed] += n
        share = lambda k: c[k, True] / max(1, c[k, True] + c[k, False])
        out[r] = dict(states=share("states"), travels=share("travels"), labelled=c["all", True],
                      wrong=1 - c["states", True] / max(1, c["all", True]),
                      missed=c["states", False] / max(1, c["states", True] + c["states", False]))
    return out


if __name__ == "__main__":
    import random
    ws = [w for w in W.load_wordings() if w["part"] == "train"]
    worlds = int(sys.argv[1]) if len(sys.argv) > 1 else 40
    print(f"averages of {worlds} worlds of 900 pairs; share of rows that carry the label r")
    plans = [(n, k, "all", False) for n, k in SETTINGS.items()] + [
        ("1 in 10, best kept (perfect)", SETTINGS["1 in 10"], "perfect", False),
        ("1 in 10, best kept, full weight", SETTINGS["1 in 10"], "perfect", True),
        ("1 in 10, one at random", SETTINGS["1 in 10"], "random", False)]
    for name, kw, rule, weigh in plans:
        total = collections.defaultdict(lambda: collections.Counter())
        micro = collections.Counter()
        for s in range(worlds):
            t = table(W.make_world(ws, "train", 900, 1000 + s, **kw), rule, weigh, random.Random(s))
            for r, v in t.items():
                total[r].update({k: x / worlds for k, x in v.items()})
        print(f"\n{name}")
        for r in W.RELATIONS:
            v = total[r]
            print(f"  {r:10} says r {v['states']:.2f}   travels with r {v['travels']:.2f}   labelled {v['labelled']:4.0f}   wrong {v['wrong']:.2f}   missed {v['missed']:.2f}")
