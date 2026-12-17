"""The same ingestion with libraries: LangChain's indexing API and a FAISS index with ids.

Run: python library_bridge.py
Needs langchain-core, sentence-transformers, faiss-cpu and the all-MiniLM-L6-v2 weights.
"""
import time

import faiss
import numpy as np
from langchain_core.documents import Document
from langchain_core.embeddings import Embeddings
from langchain_core.indexing import InMemoryRecordManager, index
from langchain_core.vectorstores import InMemoryVectorStore
from sentence_transformers import SentenceTransformer

from lineage_store import LineageIndex, load_snapshots, normalise, sections

encoder = SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2", device="cpu")
data, snapshots = load_snapshots()
users = {name: u["groups"] for name, u in data["users"].items()}


class MiniLM(Embeddings):
    """Wrap the sentence-transformers model in LangChain's embedding interface, counting calls."""
    calls = 0

    def embed_documents(self, texts):
        MiniLM.calls += len(texts)
        return encoder.encode(texts, normalize_embeddings=True).tolist()

    def embed_query(self, text):
        return encoder.encode([text], normalize_embeddings=True)[0].tolist()


def as_documents(snapshot):
    """One LangChain Document per section, with the page id as its source."""
    return [Document(page_content=c.embed_text,
                     metadata={"source": doc_id, "heading": c.heading, "acl": ",".join(sorted(doc["acl"]))})
            for doc_id, doc in snapshot["documents"].items()
            for c in sections(doc_id, normalise(doc["text"]))]


print("LangChain indexing API, source_id_key='source':")
for cleanup in ("incremental", "full"):
    store, records = InMemoryVectorStore(MiniLM()), InMemoryRecordManager(namespace=f"handbook/{cleanup}")
    records.create_schema()
    MiniLM.calls = 0
    for snap in snapshots:
        before = MiniLM.calls
        r = index(as_documents(snap), records, store, cleanup=cleanup, source_id_key="source",
                  key_encoder="sha256")
        print(f"  {cleanup:11s} {snap['name']}: added {r['num_added']:2d}, updated {r['num_updated']}, "
              f"skipped {r['num_skipped']:2d}, deleted {r['num_deleted']}; embedded {MiniLM.calls - before:2d}; "
              f"records {len(records.list_keys())}")
        time.sleep(0.1)   # "full" deletes records last written before this run started; see below
    left = [k for k in records.list_keys(group_ids=["hr/restructure-draft"])]
    print(f"  {cleanup:11s} records still under hr/restructure-draft after S2: {len(left)}")

# FAISS: integer ids let us delete one page's vectors and restrict a search to permitted ones.
ours = LineageIndex(encoder)
for snap in snapshots:
    ours.sync(snap)
keys = list(ours.entries)
ids = np.arange(100, 100 + len(keys), dtype="int64")
flat = faiss.IndexIDMap2(faiss.IndexFlatIP(384))
flat.add_with_ids(np.array([ours.entries[k]["vector"] for k in keys], dtype="float32"), ids)
key_of = dict(zip(ids.tolist(), keys))
rota = np.array([i for i, k in zip(ids, keys) if ours.entries[k]["doc"] == "engineering/on-call-rota"], dtype="int64")
print(f"\nFAISS IndexIDMap2: {flat.ntotal} vectors; remove_ids for the rota's {len(rota)} returned "
      f"{flat.remove_ids(faiss.IDSelectorBatch(rota))}; {flat.ntotal} left")
flat.add_with_ids(np.array([ours.entries[key_of[i]]["vector"] for i in rota.tolist()], dtype="float32"), rota)

agree = 0
for user, groups in users.items():
    permitted = np.array([i for i, k in zip(ids, keys) if set(ours.entries[k]["acl"]) & set(groups)], dtype="int64")
    params = faiss.SearchParameters(sel=faiss.IDSelectorBatch(permitted))
    for q in data["questions"]:
        qv = encoder.encode([q["text"]], normalize_embeddings=True).astype("float32")
        _, found = flat.search(qv, 3, params=params)
        theirs = [key_of[i] for i in found[0].tolist() if i != -1]
        agree += theirs == [k for k, _ in ours.search(q["text"], groups, k=3)]
print(f"FAISS search with an IDSelectorBatch of permitted ids matches the scratch "
      f"'filter first' top 3 in {agree} of {len(users) * len(data['questions'])} user-question pairs")
