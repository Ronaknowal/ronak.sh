"""Check the wordings, the notes and the generated worlds before anything is trained."""
import collections
import re

import notes as N
import worlds as W

ws = W.load_wordings()
count = collections.Counter((w["part"], w["cell"] if w["cell"] != "none" else "none " + "-".join(w["types"])) for w in ws)
assert sum(w["part"] == "train" for w in ws) == 208 and len(ws) == 260
key = [" ".join(re.findall(r"[a-z{}]+", w["text"].lower())) for w in ws]
assert len(set(key)) == 260, "a wording appears twice"
print(f"{'cell':22} part   wordings  second name first  another name  words (mean)")
for (part, cell), n in sorted(count.items(), key=lambda x: (x[0][1], x[0][0] != "train")):
    mine = [w["text"] for w in ws if w["part"] == part and (w["cell"] == cell or cell == "none " + "-".join(w["types"]) and w["cell"] == "none")]
    assert all(t.count("{A}") == t.count("{B}") == 1 and t.endswith(".") for t in mine), cell
    print(f"{cell:22} {part:5} {n:6} {sum(t.find('{B}') < t.find('{A}') for t in mine):12}"
          f" {sum('{P}' in t or '{C}' in t or '{L}' in t for t in mine):16} {sum(len(t.split()) for t in mine) / n:12.1f}")
print("companions:", dict(collections.Counter(w["travels"] for w in ws if w["travels"])))
print("look-alikes:", dict(collections.Counter(w["looks"] for w in ws if w["looks"])))
for a in W.NAMES:
    for b in W.NAMES:
        if a < b:
            shared = {x for v in W.NAMES[a].values() for x in v} & {x for v in W.NAMES[b].values() for x in v}
            assert not shared, (a, b, shared)
notes = N.load_notes()
used, facts, opened = set(), collections.Counter(), 0
for n in notes:
    heads = [h for _, h, _ in n["tree"]]
    assert heads.count(0) == 1 and all(0 <= h <= len(heads) for h in heads), n["id"]
    for i in range(1, len(heads) + 1):      # every word reaches the root
        seen, j = set(), i
        while j:
            assert j not in seen, (n["id"], "loop")
            seen.add(j)
            j = heads[j - 1]
    flat = " ".join(w.replace("_", " ") for w, _, _ in n["tree"])
    assert flat == " ".join(re.findall(r"\w+", n["sentences"][0]["text"])), n["id"]
    for s in n["sentences"]:
        for a, r, b in s["facts"]:
            assert (a[2], b[2]) == W.TYPES[r], (n["id"], r)
            if n["id"][0] == "N":
                facts[r] += 1
        used |= {w for a, b, _ in s["spans"] for w in s["words"][a:b]}
    opened += len(n["open"]) * (n["id"][0] == "N")
taken = {x for part in W.NAMES.values() for v in part.values() for x in v}
print("note words also used as names in the worlds:", sorted(used & taken) or "none")
scored = [n for n in notes if n["id"][0] == "N"]
print(f"notes for scoring: {len(scored)}, sentences {sum(len(n['sentences']) for n in scored)}, names "
      f"{sum(len(s['spans']) for n in scored for s in n['sentences'])}, relations {sum(facts.values())} {dict(facts)}, open facts {opened}")
