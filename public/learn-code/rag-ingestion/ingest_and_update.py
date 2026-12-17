"""Ingest three snapshots of a handbook and follow every chunk and citation through them.

Run: python ingest_and_update.py   (needs sentence-transformers and the all-MiniLM-L6-v2 weights)
Writes lineage.json, which the lesson's lineage drawing reads.
"""
import json

from sentence_transformers import SentenceTransformer

from lineage_store import LineageIndex, load_snapshots, normalise, sections, sha

encoder = SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2", device="cpu")
data, snapshots = load_snapshots()
questions = {q["id"]: q["text"] for q in data["questions"]}
users = {name: u["groups"] for name, u in data["users"].items()}


class AppendOnlyIndex(LineageIndex):
    """Embeds every changed page again and never removes anything."""

    def sync(self, snapshot):
        report = []
        for doc_id, doc in snapshot["documents"].items():
            text = normalise(doc["text"])
            version = sha(text)[:10]
            if self.current.get(doc_id, {}).get("version") == version:
                report.append((doc_id, "unchanged"))
                continue
            chunks = sections(doc_id, text)
            vectors = self.embed([c.embed_text for c in chunks])
            for c, v in zip(chunks, vectors):
                self.entries[f"{version}:{c.key}"] = {
                    "doc": doc_id, "version": version, "heading": c.heading, "span": (c.start, c.end),
                    "acl": sorted(doc["acl"]), "text": c.text, "vector": v}
            self.texts[version] = text
            self.current[doc_id] = {"version": version, "acl": sorted(doc["acl"]),
                                    "keys": [f"{version}:{c.key}" for c in chunks]}
            report.append((doc_id, f"appended, {len(chunks)} embedded"))
        return report


class NoDeleteIndex(LineageIndex):
    """Upserts by document id but never asks which documents have disappeared."""

    def sync(self, snapshot):
        return [(doc_id, self.upsert(doc_id, doc, snapshot["date"]))
                for doc_id, doc in snapshot["documents"].items()]


def answer(index, qid, user):
    """An extractive answerer: the first sentence of the best permitted chunk, with its citation."""
    key, _ = index.search(questions[qid], users[user], k=1)[0]
    cite = index.cite(key)
    return {"question": qid, "user": user, "answer": cite["quote"].split(". ")[0].rstrip(".") + ".",
            "cite": cite}


def stale_entries(index, snapshot):
    """Searchable entries whose text is not in the current version of a listed document."""
    current = {d: sha(normalise(doc["text"]))[:10] for d, doc in snapshot["documents"].items()}
    return sum(e["version"] != current.get(e["doc"]) for e in index.entries.values())


index = LineageIndex(encoder)
cache = {}
raw = {}
for snap in snapshots:
    before = index.embedded
    print(f"== Sync {snap['name']} ({snap['date']}): {len(snap['documents'])} documents listed")
    for doc_id, outcome in index.sync(snap):
        doc = snap["documents"].get(doc_id)
        edited = doc is not None and raw.get(doc_id, sha(doc["text"])) != sha(doc["text"])
        if outcome == "unchanged" and edited:
            outcome = "unchanged (bytes differ, normalised text identical)"
        if outcome != "unchanged" or snap["name"] == "S0":
            print(f"  {doc_id:28s} {outcome}")
    raw = {d: sha(doc["text"]) for d, doc in snap["documents"].items()}
    print(f"  index: {len(index.entries)} entries, {index.embedded - before} embedded in this sync")
    if snap["name"] == "S0":
        for qid, user in [("q1", "sam"), ("q2", "dana"), ("q8", "priya")]:
            cache[(qid, user)] = answer(index, qid, user)
        print("  cached answers:")
        for (qid, user), a in cache.items():
            c = a["cite"]
            print(f"    {qid} for {user}: \"{a['answer']}\"  [{c['doc']}#{index.entries[c['key']]['heading']}"
                  f" v{c['version']} chars {c['span'][0]}-{c['span'][1]}]")
    else:
        print("  cached answers, checked against the index:")
        for (qid, user), a in cache.items():
            print(f"    {qid} for {user}: {index.check_citation(a['cite'], users[user])}")
    print()

print("Version log of policies/travel:")
for date, doc_id, version, event, acl in index.log:
    if doc_id == "policies/travel":
        print(f"  {date}  {event:8s} v{version}  acl={','.join(acl)}")
stale = cache[("q1", "sam")]
fresh = answer(index, "q1", "sam")
print(f"\nq1 cached:      \"{stale['answer']}\"")
print(f"q1 regenerated: \"{fresh['answer']}\"  [v{fresh['cite']['version']}]")
print(f"Old quote still verifies against v{stale['cite']['version']}: "
      f"{index.texts[stale['cite']['version']][slice(*stale['cite']['span'])] == stale['cite']['quote']}")

print("\nThe same three syncs through three pipelines:")
print(f"  {'pipeline':22s} {'embedded':>8s} {'entries':>7s} {'stale':>5s}  top result for q8 (priya)")
for name, cls in [("reconcile by id", LineageIndex), ("append only", AppendOnlyIndex),
                  ("upsert, no deletes", NoDeleteIndex)]:
    other = cls(encoder)
    for snap in snapshots:
        other.sync(snap)
    key, score = other.search(questions["q8"], users["priya"], k=1)[0]
    e = other.entries[key]
    print(f"  {name:22s} {other.embedded:8d} {len(other.entries):7d} {stale_entries(other, snapshots[-1]):5d}"
          f"  {score:.3f} {e['doc']}#{e['heading']}")
    if name == "append only":
        top = other.search(questions["q1"], users["sam"], k=2)
        print("    q1 (sam) top two: " + "; ".join(
            f"{s:.3f} v{other.entries[k]['version']} \"{other.entries[k]['text'][:44]}...\"" for k, s in top))

# Chunks of every snapshot, for the lineage drawing on the lesson page.
lineage = {"snapshots": []}
for snap in snapshots:
    docs = []
    for doc_id, doc in snap["documents"].items():
        text = normalise(doc["text"])
        docs.append({"doc": doc_id, "version": sha(text)[:10], "raw": sha(doc["text"])[:10],
                     "acl": sorted(doc["acl"]),
                     "chunks": [{"key": c.key, "heading": c.heading, "span": [c.start, c.end],
                                 "text": c.text} for c in sections(doc_id, text)]})
    lineage["snapshots"].append({"name": snap["name"], "date": snap["date"], "documents": docs})
lineage["answers"] = [{"question": a["question"], "user": a["user"], "answer": a["answer"],
                       "key": a["cite"]["key"], "doc": a["cite"]["doc"], "version": a["cite"]["version"],
                       "span": list(a["cite"]["span"])} for a in cache.values()]
with open("lineage.json", "w", encoding="utf-8") as f:
    json.dump(lineage, f, indent=1, ensure_ascii=False)
