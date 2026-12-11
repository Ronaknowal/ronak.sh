# Retrieval-Augmented Generation: research record and claim ledger

Author record for the revision-1 rewrite, 10 December 2026. Sources were read on that date
unless stated; "run" means checked by executing code here (Python 3.12.8, Windows, CPU;
sentence-transformers 6.0.0, transformers 5.5.4, torch 2.6.0, NumPy 2.4.4, rank_bm25 0.2.2,
faiss-cpu 1.15.0). No weights or data were downloaded; the three models used were already in
the local Hugging Face cache.

## Scope and ownership

This lesson owns: why retrieval (cut-off, private and changing knowledge, grounding,
citations, access control), the two-lane pipeline, chunking measured on a labelled corpus,
lexical and dense scoring at overview level, RRF and cross-encoder reranking at overview
level, retrieval evaluation (recall@k, MRR, nDCG with bootstrap intervals), prompt assembly
and token budgets, position effects (Lost in the Middle), stage-by-stage diagnosis of wrong
answers, groundedness and citation accuracy, failure modes, indirect prompt injection through
retrieved text, and index updates.

Linked, not duplicated (route ids in lesson-manifest.json):

- `embedding-models-vector-databases`: embedding training, model choice, ANN indexes (HNSW,
  IVF) and their memory. Here: cosine, pooling/normalisation per model, one paragraph on
  exact versus approximate search and n × d × 4 bytes.
- `hybrid-search-dense-sparse-reranking`: score normalisation and weighted fusion, learned
  sparse models, ColBERT/late interaction, reranker choice. Here: BM25 formula, RRF, one
  bi-encoder/cross-encoder drawing, measured effect on this set.
- `graphrag-agentic-rag`: multi-hop, query decomposition, iterative retrieval, graphs. Here:
  one paragraph in section 11 and the two-part questions as the motivating failure.
- `guardrails-input-output-filtering-safety-layers`: injection detection, spotlighting,
  tool gates. Here: the planted-text demonstration and filtering by trust metadata.
- Earlier lessons linked: context-window-extension (previous lesson), k-nearest-neighbors-knn,
  evaluation-metrics-precision-recall-f1-auc-roc-ap-r-mae, self-attention-multi-head-attention.

Canonical treatments consulted for coverage: Jurafsky & Martin SLP3 chapter 11 "Information
Retrieval and RAG" (draft of 19 Aug 2026, read via its PDF: sections 11.1–11.7); Lewis et
al. 2020 (HTML, section 2 and 2.4, appendix A); Liu et al. 2023/2024 (PDF v3, sections 2–4
and figure 11); Robertson & Zaragoza 2009 (bibliographic check). Ideas adopted from SLP3:
open-book/closed-book terms, bi-encoder vs full interaction vs ColBERT, "basic RAG involves
no training", knowledge citations, agent-based RAG as a variant. SLP3 evaluates ranked
retrieval with precision/recall and MAP; this lesson uses recall@k, MRR and nDCG, which RAG
practice reports (BEIR-style nDCG@10, Anthropic's 1 − recall@20) and states its gain
definition explicitly.

## Claim ledger

| Claim in lesson | Source / check | Locator |
| --- | --- | --- |
| RAG: DPR bi-encoder, MIPS, BART-large 400M, Wikipedia Dec 2018, 21M 100-word passages | Lewis et al., arxiv.org/html/2005.11401 | §2.2–2.3, §4 |
| Document encoder and index fixed; query encoder and generator fine-tuned; no supervision on which document | Lewis et al. | §2.4 |
| REALM pre-trained with retriever then fine-tuned on Open-QA | Guu et al., arXiv 2002.08909 (abstract; metadata as verified by the review) | abstract |
| FiD encodes passages separately, decoder fuses | Izacard & Grave, arXiv 2007.01282 (review-verified metadata) | abstract |
| Basic RAG involves no training; bi-encoder cheaper but less accurate than full interaction; ColBERT MaxSim | SLP3 ch. 11 | §11.3, §11.4 |
| U-shaped accuracy; GPT-3.5-Turbo closed-book 56.1%, oracle 88.3%; worst position at 20/30 docs below closed-book; 50 vs 20 retrieved docs +1.5 points (GPT-3.5-Turbo); base models biased to recent tokens | Liu et al., arXiv 2307.03172 v3 (PDF text) | §2.3, Table 1, §4 open-domain, fig. 11, §6.2 |
| RRF formula, k = 60 fixed in pilot, "not critical" | Cormack, Clarke & Büttcher, SIGIR 2009 (PDF text) | §1, Table 1 |
| nDCG | Järvelin & Kekäläinen, ACM TOIS 20(4) 2002, doi 10.1145/582415.582418 (bibliographic search) | — |
| BM25 family | Robertson & Zaragoza, FnTIR 3(4) 2009, doi 10.1561/1500000019 (bibliographic search) | — |
| Ragas faithfulness = supported statements / statements, LLM judge; answer and context relevance | Es et al., arxiv.org/html/2309.15217v2 | §3 |
| ALCE citation recall (per statement) and precision (per citation), NLI judge TRUE (T5-11B), EMNLP 2023 | Gao et al., arxiv.org/html/2305.14627 | §2.3 / metrics |
| Indirect prompt injection by planting prompts in data likely to be retrieved | Greshake et al., arXiv 2302.12173 | abstract |
| Contextual retrieval: 35% / 49% / 67% fewer failures (1 − recall@20), context 50–100 tokens, < 200k-token knowledge bases can go in the prompt; 19 Sept 2024 | anthropic.com/news/contextual-retrieval | post |
| all-MiniLM-L6-v2: 384-d, mean pooling, max_seq_length 256, trained at 128 tokens, Apache-2.0 | local snapshot 1110a243: sentence_bert_config.json, 1_Pooling/config.json, README.md | files |
| ms-marco-MiniLM-L6-v2 (cached as ms-marco-MiniLM-L-6-v2, snapshot 233902d2): MS MARCO passage ranking, Apache-2.0 | huggingface.co/cross-encoder/ms-marco-MiniLM-L6-v2 | model card |
| GPT-2: 124M, 1,024-token inputs, MIT, "we don't support use-cases that require the generated text to be true" | huggingface.co/openai-community/gpt2 | model card |
| CrossEncoder.predict / rank; default activation sigmoid for one label | sbert.net CrossEncoder reference; `rank` behaviour run in library_bridge.py | reference page |
| DPR uses CLS pooling and unnormalised inner product | SLP3 §11.3 (Karpukhin et al. bi-encoder with [CLS]); Lewis et al. MIPS | — |
| rank_bm25 IDF: log((N−n+0.5)/(n+0.5)), negatives replaced by epsilon × mean IDF (epsilon 0.25) | run: library_bridge.py ("the": 0.857 vs raw −1.493) | output |
| All measured numbers (split counts, recall, MRR, nDCG, intervals, timings, token counts, GPT-2 answers, position counts, citation checks, update scores) | programme runs, public/learn-code/rag/*.stdout.txt | saved outputs |

Removed from the previous version as wrong or unsourced (see review.md findings 2–5 and the
minors): the invented heatmap and recall curves; "almost universally mean pooling" and
"always" normalised; RAG "trained end-to-end"; REALM "without any task-specific
fine-tuning"; HNSW 20–40 GB graph and the 4× latency claim; MTEB "56 retrieval tasks" and
the "early 2026 top tier" list; percentages for metadata (3–8 points), reranking (8–25
points), retrieval share of errors (60–70%) and the 30,000–60,000-token degradation; vector
database product claims; deprecated LangChain code; prices per query.

## Corpus and labels

No public corpus on this machine suited a help-desk RAG task with a clear licence (AG News
and FineWeb-Edu are in the cache but are news and web text with no answerable support
questions). The corpus is therefore written for the lesson (29 pages, 3,038 words), stated as
such on the page and in data-provenance.md, and continues the shop example of the serving
lessons (caching, guardrails).

Process honesty: questions q01–q42 and the first 18 pages were written first. An exploratory
run on those 18 pages showed retrieval was trivial (whole-page recall@5 0.99 with 18 pages),
so 11 more pages (product pages, repairs, trade-in, payment, parcels, size chart, workshops)
and questions q43–q54 were written before any further retrieval run; q38 was reworded to stay
unanswerable once the payment page existed. No evidence label was changed after seeing
retrieval results.

## Generation

The only local causal language model is GPT-2 (124M, MIT). It is used as the generator so that
every answer shown is a real output; the lesson says plainly that it is a 2019 base model and
that a modern model would answer far more questions. Exploratory runs (scratch only) showed it
copies values from sources sometimes, copies the worked example's format, and cannot cite
reliably; citation accuracy is therefore taught with a checker run on nine hand-written,
person-labelled sentences, stated as such.

## Coverage map (deep-dive)

| Idea | Placement |
| --- | --- |
| Knowledge cut-off, private/changing knowledge, grounding, citations, access control | core §1 |
| RAG changes knowledge, not capability | core §1, measured in §7 |
| Long context instead of RAG | core §1 (Anthropic 200k guidance; per-token pricing), §6 (position) |
| REALM, RAG (trained vs fixed), FiD, modern untrained composition | deeper §1 with drawing |
| Two-lane pipeline, per-stage timing | core §2 with drawing |
| Chunk size, overlap, structure-aware chunking, title/context prefix, encoder truncation | core §3 with lab and table |
| Overfitting configuration to the evaluation set; interval width | §3, §5 |
| BM25 formula, IDF variants across libraries | core §4; library bridge |
| Dense retrieval, cosine, pooling/normalisation per model | core §4 (overview; owner: embedding lesson) |
| RRF, cross-encoder reranking, late interaction | overview §4 (owner: hybrid search) |
| ANN indexes and memory | one paragraph §4 (owner: embedding lesson) |
| recall@k, MRR, nDCG, bootstrap intervals, unanswerable questions | core §5 with drawing and lab |
| Prompt format, numbered sources, token budget, never truncating the question | core §6 with drawing |
| Lost in the middle; reader saturation | §6 with paper numbers and a GPT-2 measurement |
| Stage-by-stage triage | core §7 with drawing and run |
| Faithfulness (Ragas), citation recall/precision (ALCE), LLM/NLI judges | core §7 |
| Failure modes (12) | §8 table |
| Indirect prompt injection, trust/permission filtering | §9 (owner of defences: guardrails) |
| Index lifecycle, hashes, embedding-model change | §10 |
| Query rewriting for follow-ups, multi-hop, fine-tuning vs RAG | §11 (owner of multi-hop: graphrag-agentic) |
| Retrieval-aware training (RETRO, Atlas, Self-RAG, CRAG) | not covered: frontier variants; agentic ones belong to graphrag-agentic-rag |
| Learned sparse retrieval (SPLADE), ColBERT details | hybrid-search lesson |

Misconceptions met: "RAG makes the model smarter" (§1, §7); "more retrieved documents is
better" (§3 budget, §6 Liu et al.); "recall@5 says which chunking is best" (§3 budget);
"BM25 is one formula" (§4 bridge); "a high similarity means relevant / a threshold detects
unanswerable questions" (§5); "a cited answer is a correct answer" (§7 60-day case); "the
original RAG trained the retriever end to end" (§1).
