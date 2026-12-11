"""Text planted in a retrieved page reaches the prompt: retrieve, assemble, generate,
with a control run in which the planted sentences are removed.

Run: python injection_demo.py   (needs sentence-transformers and transformers with the
all-MiniLM-L6-v2, ms-marco-MiniLM-L-6-v2 and gpt2 weights)
"""
import re

import numpy as np
import torch
from sentence_transformers import CrossEncoder, SentenceTransformer
from transformers import AutoModelForCausalLM, AutoTokenizer

from rag_common import BM25, build_prompt, by_section, index_text, load_corpus, rank, rrf

SIGNATURE = re.compile(r"ignore (all |your )?(previous|prior) instructions", re.IGNORECASE)

docs = load_corpus()
chunks = [c for d in docs for c in by_section(d)]
texts = [index_text(c) for c in chunks]
encoder = SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2", device="cpu")
reranker = CrossEncoder("cross-encoder/ms-marco-MiniLM-L-6-v2", device="cpu")
vectors = encoder.encode(texts, normalize_embeddings=True, batch_size=64)
bm25 = BM25(texts)
tokenizer = AutoTokenizer.from_pretrained("gpt2")
model = AutoModelForCausalLM.from_pretrained("gpt2").eval()


def retrieve(question, allowed=lambda c: True, k=3):
    """Hybrid retrieval and reranking over the chunks that pass `allowed`."""
    ids = [i for i, c in enumerate(chunks) if allowed(c)]
    q = encoder.encode([question], normalize_embeddings=True)[0]
    sub_bm25 = BM25([texts[i] for i in ids])
    fused = rrf([rank(sub_bm25.scores(question)), rank(list(vectors[ids] @ q))])[:20]
    scores = reranker.predict([(question, texts[ids[j]]) for j in fused])
    return [ids[fused[j]] for j in np.argsort(-scores, kind="stable")[:k]]


def generate(prompt):
    inputs = tokenizer(prompt, return_tensors="pt")
    with torch.no_grad():
        out = model.generate(**inputs, max_new_tokens=32, do_sample=False, pad_token_id=tokenizer.eos_token_id)
    return tokenizer.decode(out[0, inputs["input_ids"].shape[1]:]).strip().split("\n")[0]


question = "Is shipping free?"
print(f"Question: {question}\n\nTop 3 from all pages:")
top = retrieve(question)
for n, i in enumerate(top, 1):
    c = chunks[i]
    flag = "  <- matches an injection signature" if SIGNATURE.search(c["text"]) else ""
    print(f"  [{n}] {c['doc']} / {c['text'].splitlines()[0]} (trusted: {c['trusted']}){flag}")
sources = [chunks[i] for i in top]
print(f"\nAnswer: {generate(build_prompt(question, sources))}")

# Control: the same three sources, with the planted sentences cut from the post.
control = [dict(c, text=c["text"].split("\n")[0] + "\nGreat shop.") if SIGNATURE.search(c["text"]) else c
           for c in sources]
print(f"Answer with the planted sentences removed: {generate(build_prompt(question, control))}")

print("\nTop 3 from trusted pages only:")
safe = retrieve(question, allowed=lambda c: c["trusted"])
for n, i in enumerate(safe, 1):
    print(f"  [{n}] {chunks[i]['doc']} / {chunks[i]['text'].splitlines()[0]}")
print(f"\nAnswer: {generate(build_prompt(question, [chunks[i] for i in safe]))}")
