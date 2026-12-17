"""Versioned documents, chunk lineage and permission-aware search for a small RAG index.

Imported by the other programmes. Run from this folder with Python 3.12.
"""
import hashlib
import json
import re
import unicodedata
from dataclasses import dataclass

import numpy as np


def load_snapshots(path="kestrel_source.json"):
    """Return the handbook and its snapshots, with "unchanged" entries filled in."""
    with open(path, encoding="utf-8") as f:
        data = json.load(f)
    states, current = [], {}
    for snap in data["snapshots"]:
        current = {doc_id: current[doc_id] if doc == "unchanged" else doc
                   for doc_id, doc in snap["documents"].items()}
        states.append({"name": snap["name"], "date": snap["date"], "documents": current})
    return data, states


def normalise(text):
    """One spelling for one content: NFC, \\n line endings, no trailing spaces."""
    text = unicodedata.normalize("NFC", text).replace("\r\n", "\n").replace("\r", "\n")
    return "\n".join(line.rstrip() for line in text.split("\n")).strip() + "\n"


def sha(text):
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


@dataclass(frozen=True)
class Chunk:
    doc: str        # stable document id, e.g. "policies/travel"
    title: str      # page title, written in front of the chunk for embedding
    heading: str    # section heading
    start: int      # character span of the passage in the normalised version text
    end: int
    text: str

    @property
    def key(self):
        """Content address: the same passage under the same heading keeps its key."""
        return sha(f"{self.doc}\n{self.heading}\n{self.text}")[:10]

    @property
    def embed_text(self):
        return f"{self.title} / {self.heading}: {self.text}"


def sections(doc_id, text):
    """Cut a normalised page at its '## ' headings; every chunk records where it came from."""
    title = text.split("\n", 1)[0].removeprefix("# ")
    chunks = []
    for m in re.finditer(r"^## (.+)\n((?:(?!## ).*(?:\n|$))*)", text, re.M):
        body = m.group(2).strip()
        start = text.index(body, m.start(2))
        chunks.append(Chunk(doc_id, title, m.group(1), start, start + len(body), body))
    return chunks


class LineageIndex:
    """A vector index that remembers which document version every chunk came from."""

    def __init__(self, encoder):
        self.encoder = encoder
        self.log = []          # append-only: one row per document event, with the version text
        self.texts = {}        # version id -> normalised text (kept for citations)
        self.current = {}      # doc id -> {"version", "acl", "keys"}
        self.entries = {}      # chunk key -> searchable entry with vector and metadata
        self.embedded = 0      # chunks sent to the encoder so far

    def sync(self, snapshot):
        """Reconcile the index with a complete listing of the document store."""
        report = [(doc_id, self.upsert(doc_id, doc, snapshot["date"]))
                  for doc_id, doc in snapshot["documents"].items()]
        for doc_id in sorted(set(self.current) - set(snapshot["documents"])):
            report.append((doc_id, self.delete(doc_id, snapshot["date"])))
        return report

    def upsert(self, doc_id, doc, date):
        text = normalise(doc["text"])
        version, acl = sha(text)[:10], sorted(doc["acl"])
        old = self.current.get(doc_id)
        if old and old["version"] == version:
            if old["acl"] == acl:
                return "unchanged"
            for key in old["keys"]:                     # permissions live on every chunk
                self.entries[key]["acl"] = acl
            old["acl"] = acl
            self.log.append((date, doc_id, version, "permissions", acl))
            return "permissions changed, 0 embedded"
        chunks = sections(doc_id, text)
        kept = set(old["keys"]) if old else set()
        fresh = [c for c in chunks if c.key not in kept]
        vectors = dict(zip([c.key for c in fresh], self.embed([c.embed_text for c in fresh])))
        for key in kept - {c.key for c in chunks}:      # passages that no longer exist
            del self.entries[key]
        for c in chunks:
            vector = vectors[c.key] if c.key in vectors else self.entries[c.key]["vector"]
            self.entries[c.key] = {"doc": doc_id, "version": version, "heading": c.heading,
                                   "span": (c.start, c.end), "acl": acl, "text": c.text,
                                   "vector": vector}
        self.texts[version] = text
        self.current[doc_id] = {"version": version, "acl": acl, "keys": [c.key for c in chunks]}
        self.log.append((date, doc_id, version, "updated" if old else "added", acl))
        reused = len(chunks) - len(fresh)
        return f"{'new version' if old else 'added'}, {len(fresh)} embedded, {reused} reused"

    def delete(self, doc_id, date):
        gone = self.current.pop(doc_id)
        for key in gone["keys"]:
            del self.entries[key]
        self.log.append((date, doc_id, gone["version"], "deleted", gone["acl"]))
        return f"deleted, {len(gone['keys'])} entries removed"

    def embed(self, texts):
        self.embedded += len(texts)
        if not texts:
            return []
        return self.encoder.encode(texts, normalize_embeddings=True)

    def search(self, question, groups, k=3, mode="filter first"):
        """Rank entries by cosine. Modes: 'filter first', 'filter after top-k', 'no filter'."""
        q = self.encoder.encode([question], normalize_embeddings=True)[0]
        allowed = lambda e: bool(set(e["acl"]) & set(groups))
        keys = [key for key, e in self.entries.items() if mode != "filter first" or allowed(e)]
        scores = np.array([self.entries[key]["vector"] for key in keys]) @ q
        ranked = [(keys[i], float(scores[i])) for i in np.argsort(-scores, kind="stable")[:k]]
        if mode == "filter after top-k":
            ranked = [(key, s) for key, s in ranked if allowed(self.entries[key])]
        return ranked

    def cite(self, key):
        """A citation names the chunk, the document version and the span inside it."""
        e = self.entries[key]
        return {"key": key, "doc": e["doc"], "version": e["version"], "span": e["span"],
                "quote": e["text"]}

    def check_citation(self, cite, groups):
        """Does this citation still point at current, permitted, identical text?"""
        start, end = cite["span"]
        if self.texts[cite["version"]][start:end] != cite["quote"]:
            return "broken: quote differs from its version"
        doc = self.current.get(cite["doc"])
        if doc is None:
            return "withdrawn: document deleted"
        if not set(doc["acl"]) & set(groups):
            return "no longer permitted for this user"
        if cite["key"] not in doc["keys"]:
            return "stale: passage changed in version " + doc["version"]
        if doc["version"] != cite["version"]:
            return "supported: passage unchanged in version " + doc["version"]
        return "current"
