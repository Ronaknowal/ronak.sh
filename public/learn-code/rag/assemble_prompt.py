"""Assemble the prompt for one question and fit it into the generator's context window.

Run: python assemble_prompt.py   (needs sentence-transformers and transformers with the
all-MiniLM-L6-v2, ms-marco-MiniLM-L-6-v2 and gpt2 tokenizer files)
Writes prompt_budget.json, which the context-window drawing on the lesson page reads.
"""
import json

import numpy as np
from sentence_transformers import CrossEncoder, SentenceTransformer
from transformers import AutoTokenizer

from rag_common import (BM25, EXAMPLE, INSTRUCTIONS, build_prompt, by_section, format_source, index_text,
                        load_corpus, rank, rrf)

WINDOW = 1024            # GPT-2's context window in tokens
ANSWER_RESERVE = 48      # tokens kept free for the answer

docs = load_corpus()
chunks = [c for d in docs for c in by_section(d)]
texts = [index_text(c) for c in chunks]
encoder = SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2", device="cpu")
reranker = CrossEncoder("cross-encoder/ms-marco-MiniLM-L-6-v2", device="cpu")
vectors = encoder.encode(texts, normalize_embeddings=True, batch_size=64)
bm25 = BM25(texts)
tokenizer = AutoTokenizer.from_pretrained("gpt2")


def count(text):
    return len(tokenizer(text)["input_ids"])


def retrieve(question, k):
    q = encoder.encode([question], normalize_embeddings=True)[0]
    head = rrf([rank(bm25.scores(question)), rank(list(vectors @ q))])[:max(20, k)]
    scores = reranker.predict([(question, texts[i]) for i in head])
    return [head[j] for j in np.argsort(-scores, kind="stable")[:k]]


def fit(question, ranked):
    """Keep whole sources in rank order while the prompt and the answer reserve fit the window."""
    kept = []
    for i in ranked:
        if count(build_prompt(question, [chunks[j] for j in kept + [i]])) + ANSWER_RESERVE > WINDOW:
            break
        kept.append(i)
    return kept


question = "I paid with Basecamp points and returned the item. What happens to my points, and when are points normally added to my account?"
top = retrieve(question, 3)
prompt = build_prompt(question, [chunks[i] for i in top])
print(prompt)
print("\n--- token counts (GPT-2 tokenizer) ---")
parts = [("instructions", count(INSTRUCTIONS)), ("worked example", count(EXAMPLE))]
parts += [(f"source [{n}] {chunks[i]['doc']}", count(format_source(n, chunks[i]))) for n, i in enumerate(top, 1)]
parts.append(("question", count(f"Question: {question}\nAnswer:")))
for name, n in parts:
    print(f"  {name:<40} {n:>4}")
total = count(prompt)
print(f"  {'whole prompt':<40} {total:>4} of {WINDOW} (parts plus separators)")

print("\nAsking for 20 sources instead of 3:")
twenty = retrieve(question, 20)
kept = fit(question, twenty)
dropped = [i for i in twenty if i not in kept]
print(f"  {len(kept)} fit with {ANSWER_RESERVE} tokens kept for the answer "
      f"({count(build_prompt(question, [chunks[i] for i in kept]))} tokens); dropped:")
for i in dropped:
    print(f"    {chunks[i]['doc']} / {chunks[i]['text'].splitlines()[0]}")
naive = count(build_prompt(question, [chunks[i] for i in twenty]))
print(f"  all 20 would need {naive} tokens; cutting the text at token {WINDOW} would remove the question itself")

with open("prompt_budget.json", "w", encoding="utf-8") as f:
    json.dump({"window": WINDOW, "reserve": ANSWER_RESERVE, "parts": parts, "total": total,
               "twenty": {"kept": len(kept), "needed": naive,
                          "sizes": [count(format_source(n, chunks[i])) for n, i in enumerate(twenty, 1)]}},
              f, indent=1)
print("\nsaved prompt_budget.json")
