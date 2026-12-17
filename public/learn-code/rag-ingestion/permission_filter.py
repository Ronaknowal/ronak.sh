"""Where the permission filter sits decides what a user can see.

Run: python permission_filter.py   (needs sentence-transformers and the all-MiniLM-L6-v2 weights)
Writes scores.json, which the lesson's permission drawing reads.
"""
import json

from sentence_transformers import SentenceTransformer

from lineage_store import LineageIndex, load_snapshots

encoder = SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2", device="cpu")
data, snapshots = load_snapshots()
users = {name: u["groups"] for name, u in data["users"].items()}
index = LineageIndex(encoder)
index.sync(snapshots[1])                                  # the handbook on 15 October 2026
MODES = ["filter first", "filter after top-k", "no filter"]


def allowed(key, user):
    return bool(set(index.entries[key]["acl"]) & set(users[user]))


k = 3
print(f"Top {k} for each user and question; '-' marks an empty slot, '!' a chunk the user may not read.")
totals = {m: {"returned": 0, "forbidden": 0} for m in MODES}
for user in users:
    print(f"\n{user} ({', '.join(users[user])})")
    for q in data["questions"]:
        cells = []
        for mode in MODES:
            hits = index.search(q["text"], users[user], k=k, mode=mode)
            totals[mode]["returned"] += len(hits)
            totals[mode]["forbidden"] += sum(not allowed(key, user) for key, _ in hits)
            names = [("!" if not allowed(key, user) else "") + index.entries[key]["heading"].split()[0]
                     for key, _ in hits]
            cells.append(" ".join(names + ["-"] * (k - len(hits))))
        print(f"  {q['id']:>3s}  first: {cells[0]:28s} after: {cells[1]:28s} none: {cells[2]}")

n = len(users) * len(data["questions"]) * k
print(f"\nOver {len(users)} users x {len(data['questions'])} questions x {k} slots = {n} slots:")
for mode in MODES:
    t = totals[mode]
    print(f"  {mode:18s} filled {t['returned']:3d}, forbidden {t['forbidden']:2d}, empty {n - t['returned']:2d}")

# A permission change is an update too: dana and the on-call rota before and after S2.
q7 = data["questions"][6]["text"]
for snap in snapshots[1:]:
    index.sync(snap)
    key, score = index.search(q7, users["dana"], k=1)[0]
    e = index.entries[key]
    print(f"\nAfter sync {snap['name']}, dana asks q7; best permitted chunk: {score:.3f} {e['doc']}#{e['heading']}")

# Cosine of every question with every chunk on 15 October, for the drawing.
index = LineageIndex(encoder)
index.sync(snapshots[1])
keys = list(index.entries)
out = {"users": users, "chunks": [{"key": key, "doc": index.entries[key]["doc"],
                                   "heading": index.entries[key]["heading"],
                                   "acl": index.entries[key]["acl"]} for key in keys], "questions": []}
vectors = [index.entries[key]["vector"] for key in keys]
for q in data["questions"]:
    qv = encoder.encode([q["text"]], normalize_embeddings=True)[0]
    out["questions"].append({"id": q["id"], "text": q["text"],
                             "scores": [round(float(v @ qv), 4) for v in vectors]})
with open("scores.json", "w", encoding="utf-8") as f:
    json.dump(out, f, indent=1)
