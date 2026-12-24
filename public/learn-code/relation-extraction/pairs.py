"""The name pairs every test wording is filled with. Chosen before any test wording was seen."""
import json
import random

import worlds as W

TRAIN_WORLD = dict(part="train", pairs=900, seed=1000, companion_rate=0.10)   # the world the fine-tuned models learn from


def choose():
    rng = random.Random(7)
    rows = W.make_world([w for w in W.load_wordings() if w["part"] == "train"], **TRAIN_WORLD)
    known, says = {}, {}
    for r in rows:
        if not r["swapped"]:
            pair = r["first"], r["second"]
            known[pair] = (r["types"], tuple(r["facts"]), tuple(r["listed"]))
            says.setdefault(pair, []).extend(r["said"])
    names = W.all_names("test")         # a wording with a third name gets one of these, never a name of the pair
    spare = {"{P}": names["person"][-1], "{C}": names["company"][-1], "{L}": names["city"][-1]}
    out = {"extra": spare}
    for t in W.TYPE_PAIRS:
        fresh = []                                    # both names never seen in training
        while len(fresh) < 5:
            p = rng.choice(names[t[0]]), rng.choice(names[t[1]])
            if p[0] != p[1] and not set(p) & ({x for q in fresh for x in q} | set(spare.values())):
                fresh.append(p)
        mine = [p for p, v in known.items() if v[0] == t]
        mixed = []                                    # both names seen in training, never together
        while len(mixed) < 5:
            p = rng.choice(mine)[0], rng.choice(mine)[1]
            if p[0] != p[1] and p not in known and p[::-1] not in known and not set(p) & {x for q in mixed for x in q}:
                mixed.append(p)
        seen = {}                                     # seen together: the list and at least one sentence say so
        for r in W.ALLOWED[t]:
            can = [p for p in mine if known[p][1:] == ((r,), (r,)) and r in says[p]]
            seen[r] = sorted(rng.sample(can, 3))
        seen["no fact"] = sorted(rng.sample([p for p in mine if known[p][1] == ()], 3))
        out["-".join(t)] = dict(new_names=fresh, known_names_new_pair=mixed, seen_pair=seen)
    return out


if __name__ == "__main__":
    text = json.dumps(choose(), indent=1)
    with open(W.HERE / "pairs.json", "w", encoding="utf-8", newline="\n") as f:
        f.write(text + "\n")
    print(text)
