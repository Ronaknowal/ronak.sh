"""An auditable retrieval fixture: five invariants checked after every sync, against the store.

Run: python audit_fixture.py   (needs sentence-transformers and the all-MiniLM-L6-v2 weights)
Each invariant is checked on the correct pipeline and on three faulty ones.
"""
from sentence_transformers import SentenceTransformer

from lineage_store import LineageIndex, load_snapshots, normalise, sections, sha

encoder = SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2", device="cpu")
data, snapshots = load_snapshots()
users = {name: u["groups"] for name, u in data["users"].items()}


class NoDeletes(LineageIndex):
    """Fault 1: documents that disappear from the store are never removed."""
    def sync(self, snapshot):
        return [(d, self.upsert(d, doc, snapshot["date"])) for d, doc in snapshot["documents"].items()]


class PermissionsAtFirstIngest(LineageIndex):
    """Fault 2: an unchanged text skips the update, so permission changes never arrive."""
    def upsert(self, doc_id, doc, date):
        old = self.current.get(doc_id)
        if old and old["version"] == sha(normalise(doc["text"]))[:10]:
            return "unchanged"
        return super().upsert(doc_id, doc, date)


class NoPermissionFilter(LineageIndex):
    """Fault 3: search ranks every chunk and never checks permissions."""
    def search(self, question, groups, k=3, mode="filter first"):
        return super().search(question, groups, k, mode="no filter")


def audit(index, snapshot, cache):
    source = {d: (sha(normalise(doc["text"]))[:10], sorted(doc["acl"]), doc)
              for d, doc in snapshot["documents"].items()}
    expected = {c.key for d, (_, _, doc) in source.items() for c in sections(d, normalise(doc["text"]))}
    results = {}
    # 1. Only passages of current versions are searchable, and all of them are.
    results["current versions only"] = set(index.entries) == expected
    # 2. Nothing from a deleted document is searchable.
    results["deleted documents gone"] = all(e["doc"] in source for e in index.entries.values())
    # 3. Every entry carries its document's current permissions.
    results["permissions current"] = all(e["acl"] == source[e["doc"]][1]
                                         for e in index.entries.values() if e["doc"] in source)
    # Ground truth from the store: the documents each chunk key belongs to and who may read them.
    readable = {c.key: acl for d, (_, acl, doc) in source.items() for c in sections(d, normalise(doc["text"]))}
    may_read = lambda key, groups: key in readable and bool(set(readable[key]) & set(groups))
    # 4. No search returns a chunk its user may not read in the store (every user, question and k up to 5).
    results["no forbidden results"] = all(
        may_read(key, groups)
        for groups in users.values() for q in data["questions"]
        for key, _ in index.search(q["text"], groups, k=5))
    # 5. Every cached citation still names a current, readable passage of a listed document.
    results["cached citations valid"] = all(may_read(cite["key"], users[user]) for (user, _), cite in cache.items())
    return results


print("Invariant checks after the last sync (S2). PASS means the invariant holds.\n")
names = None
rows = []
for label, cls in [("correct pipeline", LineageIndex), ("no deletes", NoDeletes),
                   ("permissions at first ingest", PermissionsAtFirstIngest),
                   ("no permission filter", NoPermissionFilter)]:
    index = cls(encoder)
    cache = {}
    for snap in snapshots:
        index.sync(snap)
        if snap["name"] == "S0":                      # answers cached on the first day
            for user, q in [("sam", data["questions"][0]), ("priya", data["questions"][7])]:
                key, _ = index.search(q["text"], users[user], k=1)[0]
                cache[(user, q["id"])] = index.cite(key)
        else:                                         # a cache that drops invalid answers
            cache = {uq: c for uq, c in cache.items()
                     if index.check_citation(c, users[uq[0]]) == "current"
                     or index.check_citation(c, users[uq[0]]).startswith("supported")}
    results = audit(index, snapshots[-1], cache)
    names = list(results)
    rows.append((label, results))
for i, name in enumerate(names, 1):
    print(f"{i}. {name}")
print()
print(f"{'pipeline':30s} " + " ".join(f"{i:>5d}" for i in range(1, len(names) + 1)))
for label, results in rows:
    print(f"{label:30s} " + " ".join(f"{'PASS' if ok else 'FAIL':>5s}" for ok in results.values()))
