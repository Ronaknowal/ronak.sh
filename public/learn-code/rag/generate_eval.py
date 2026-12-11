"""Generate answers with a small local language model and score them stage by stage.

The generator is GPT-2 (124M parameters, 2019), a base model that continues text and was
never trained to follow instructions. It stands in for the LLM so that every answer below
is a real output; a modern instruction-tuned model would answer far more of them.

Run: python generate_eval.py   (needs transformers and sentence-transformers with the
gpt2, all-MiniLM-L6-v2 and ms-marco-MiniLM-L-6-v2 weights; about 10 minutes on a laptop CPU)
Writes answers.json, which the lesson page reads.
"""
import json
import re

import numpy as np
import torch
from sentence_transformers import CrossEncoder, SentenceTransformer
from transformers import AutoModelForCausalLM, AutoTokenizer

from rag_common import (BM25, build_prompt, by_section, evidence_spans, index_text, load_corpus,
                        load_questions, rank, relevance, rrf)

# Questions whose answer is a value, so correctness can be checked by string matching.
GOLD = {"q01": "30", "q02": "21", "q04": "5", "q11": "14", "q12": "75", "q14": "5 to 10", "q16": "24",
        "q17": "60", "q18": "2", "q25": "3", "q26": "200", "q27": "12", "q28": "11", "q32": "7",
        "q42": "7", "q43": "365", "q46": "70", "q49": "39 to 41", "q50": "50", "q53": "20,000"}
TOP_K = 3
NUMBER = re.compile(r"\d[\d,]*(?:\.\d+)?")
CITATION = re.compile(r"\[\d+\]")      # source markers such as [2] are not part of the answer

docs = load_corpus()
by_id = {d["id"]: d for d in docs}
questions = [q for q in load_questions() if q["id"] in GOLD]
chunks = [c for d in docs for c in by_section(d)]
texts = [index_text(c) for c in chunks]

encoder = SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2", device="cpu")
reranker = CrossEncoder("cross-encoder/ms-marco-MiniLM-L-6-v2", device="cpu")
vectors = encoder.encode(texts, normalize_embeddings=True, batch_size=64)
bm25 = BM25(texts)
tokenizer = AutoTokenizer.from_pretrained("gpt2")
model = AutoModelForCausalLM.from_pretrained("gpt2").eval()


def retrieve(question, k=TOP_K):
    """Hybrid retrieval with reranking, as in retrieve_eval.py."""
    q = encoder.encode([question], normalize_embeddings=True)[0]
    head = rrf([rank(bm25.scores(question)), rank(list(vectors @ q))])[:20]
    scores = reranker.predict([(question, texts[i]) for i in head])
    return [head[j] for j in np.argsort(-scores, kind="stable")[:k]]


def generate(prompt, max_new_tokens=24):
    """Greedy decoding; the answer is the first line of the continuation."""
    inputs = tokenizer(prompt, return_tensors="pt")
    with torch.no_grad():
        out = model.generate(**inputs, max_new_tokens=max_new_tokens, do_sample=False,
                             pad_token_id=tokenizer.eos_token_id)
    return tokenizer.decode(out[0, inputs["input_ids"].shape[1]:]).strip().split("\n")[0]


def correct(answer, gold):
    """The gold value appears as a whole number or phrase, not inside a longer number."""
    answer = CITATION.sub("", answer)
    return re.search(rf"(?<![\d.,]){re.escape(gold)}(?![\d,]|\.\d)", answer) is not None


def grounded(answer, context):
    """Every number in the answer also appears in the context; None if it has no number."""
    found = NUMBER.findall(CITATION.sub("", answer))
    if not found:
        return None
    available = {n.rstrip(".,") for n in NUMBER.findall(context)}
    return all(n.rstrip(".,") in available for n in found)


results = []
for q in questions:
    gold = GOLD[q["id"]]
    rel = relevance(chunks, evidence_spans(q, by_id))
    oracle = [i for i, r in enumerate(rel) if r][:1]
    retrieved = retrieve(q["question"])
    row = {"id": q["id"], "question": q["question"], "gold": gold,
           "retrieval_hit": any(rel[i] for i in retrieved)}
    for name, selected in (("closed book", []), ("retrieved", retrieved), ("evidence only", oracle)):
        context = "\n".join(texts[i] for i in selected)
        answer = generate(build_prompt(q["question"], [chunks[i] for i in selected]))
        row[name] = {"answer": answer, "correct": correct(answer, gold), "grounded": grounded(answer, context)}
    results.append(row)

print(f"GPT-2 on {len(results)} questions whose answer is a value (greedy decoding)\n")
for name in ("closed book", "retrieved", "evidence only"):
    n_ok = sum(r[name]["correct"] for r in results)
    print(f"{name:<14} correct {n_ok:>2} of {len(results)}")

print("\nWhere each retrieved-context answer went wrong:")
triage = {"correct": [], "retrieval miss": [], "distracted": [], "reader failure": []}
for r in results:
    if r["retrieved"]["correct"]:
        triage["correct"].append(r["id"])
    elif not r["retrieval_hit"]:
        triage["retrieval miss"].append(r["id"])
    elif r["evidence only"]["correct"]:
        triage["distracted"].append(r["id"])
    else:
        triage["reader failure"].append(r["id"])
for k, ids in triage.items():
    print(f"  {k:<15} {len(ids):>2}  {' '.join(ids)}")

print("\nNumber check on the retrieved-context answers (every number in the answer is in the sources):")
for label, test in (("correct and grounded", lambda r: r["correct"] and r["grounded"]),
                    ("wrong but grounded", lambda r: not r["correct"] and r["grounded"]),
                    ("wrong, invented number", lambda r: not r["correct"] and r["grounded"] is False),
                    ("no number in the answer", lambda r: r["grounded"] is None)):
    print(f"  {label:<24} {sum(bool(test(x['retrieved'])) for x in results):>2}")

print("\nSome answers (retrieved context):")
for qid in ("q11", "q12", "q14", "q17", "q43", "q53"):
    r = next(x for x in results if x["id"] == qid)
    a = r["retrieved"]
    print(f"  {qid} {r['question']}\n      -> {a['answer']}  [gold {r['gold']}; "
          f"{'correct' if a['correct'] else 'wrong'}; grounded {a['grounded']}]")

# Where the evidence sits: the evidence section plus four distractors, in five orders.
print("\nEvidence position among 5 sources (the other four: the most similar sections without the evidence):")
by_position = []
for pos in range(5):
    ok = 0
    for q in questions:
        rel = relevance(chunks, evidence_spans(q, by_id))
        evidence = [i for i, r in enumerate(rel) if r][0]
        qv = encoder.encode([q["question"]], normalize_embeddings=True)[0]
        distractors = [i for i in rank(list(vectors @ qv)) if not rel[i]][:4]
        order = distractors[:pos] + [evidence] + distractors[pos:]
        ok += correct(generate(build_prompt(q["question"], [chunks[i] for i in order])), GOLD[q["id"]])
    by_position.append(ok)
    print(f"  position {pos + 1}: correct {ok} of {len(questions)}")

with open("answers.json", "w", encoding="utf-8") as f:
    json.dump({"results": results, "triage": triage, "by_position": by_position}, f, indent=1)
print("\nsaved answers.json")
