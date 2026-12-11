"""Keep an index in step with its documents: add, update and delete by document id.

Run: python index_updates.py   (needs sentence-transformers and the all-MiniLM-L6-v2 weights)
"""
import hashlib
import json

import numpy as np
from sentence_transformers import SentenceTransformer

from rag_common import by_section, document_text, index_text, load_corpus

encoder = SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2", device="cpu")


class Index:
    """Chunks and vectors, with a record of which chunks came from which document version."""

    def __init__(self):
        self.chunks, self.vectors = {}, {}          # chunk id -> chunk, vector
        self.versions = {}                          # document id -> (content hash, [chunk ids])
        self.embedded = 0                           # chunks sent to the encoder so far

    def upsert(self, doc):
        digest = hashlib.sha256(doc["text"].encode("utf-8")).hexdigest()
        old = self.versions.get(doc["id"])
        if old and old[0] == digest:
            return "unchanged"
        if old:
            self.delete(doc["id"])
        self.versions[doc["id"]] = (digest, self.append(doc, digest))
        return "replaced" if old else "added"

    def append(self, doc, digest=None):
        """Embed and add a document's chunks without removing anything."""
        digest = digest or hashlib.sha256(doc["text"].encode("utf-8")).hexdigest()
        new = by_section(doc)
        ids = [f"{doc['id']}@{digest[:8]}#{i}" for i in range(len(new))]
        vectors = encoder.encode([index_text(c) for c in new], normalize_embeddings=True)
        self.embedded += len(new)
        for cid, c, v in zip(ids, new, vectors):
            self.chunks[cid], self.vectors[cid] = {**c, "updated": doc["updated"]}, v
        return ids

    def delete(self, doc_id):
        for cid in self.versions.pop(doc_id, (None, []))[1]:
            del self.chunks[cid], self.vectors[cid]

    def search(self, question, k=3):
        ids = list(self.vectors)
        q = encoder.encode([question], normalize_embeddings=True)[0]
        scores = np.array([self.vectors[i] for i in ids]) @ q
        return [(ids[j], float(scores[j])) for j in np.argsort(-scores, kind="stable")[:k]]


def show(index, question):
    print(f"  {question}")
    for cid, score in index.search(question):
        c = index.chunks[cid]
        line = c["text"].split("\n")[1] if "\n" in c["text"] else c["text"]
        print(f"    {score:.3f}  {c['doc']} (updated {c['updated']})  {line[:72]}")


docs = load_corpus()
with open("returns_policy_2025.json", encoding="utf-8") as f:
    old_returns = document_text(json.load(f)["document"])
current_returns = next(d for d in docs if d["id"] == "returns-policy")
others = [d for d in docs if d["id"] != "returns-policy"]
question = "How many days do I have to return something delivered in the US?"

# An index built in 2025, then updated by appending the new page.
appended = Index()
for d in others + [old_returns]:
    appended.upsert(d)
appended.append(current_returns)                       # the old chunks stay in the index
print("Append-only index after the update:")
show(appended, question)

# The same history with upsert by document id.
index = Index()
for d in others + [old_returns]:
    index.upsert(d)
before = index.embedded
print(f"\nUpsert by document id: built from {len(docs)} documents, {before} chunks embedded")
print(f"  returns-policy: {index.upsert(current_returns)}; "
      f"{index.embedded - before} chunks embedded for the update")
print(f"  stores-and-hours: {index.upsert(next(d for d in docs if d['id'] == 'stores-and-hours'))}")
show(index, question)

index.delete("community-tips")
print(f"\nAfter deleting community-tips: {len(index.chunks)} chunks, "
      f"{sum(c['doc'] == 'community-tips' for c in index.chunks.values())} from that page")
