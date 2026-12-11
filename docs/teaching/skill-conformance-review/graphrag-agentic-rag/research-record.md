# GraphRAG & Agentic RAG — research record, design and claim ledger (revision 1)

Rewrite of `src/learn/data/topics/graphrag-agentic.jsx` against the review in this folder. Author record; not an independent review.

## Scope and owners

- This lesson: knowledge-graph retrieval as GraphRAG builds it (extraction, merging, hierarchical communities, community reports, local and global search), when graph retrieval helps and when it does not, indexing cost; agentic retrieval (decomposition, iterative retrieval, grading as in CRAG, Self-RAG's trained reflection tokens), loop failure modes, evaluation.
- Linked, not repeated: chunking/generation basics → `retrieval-augmented-generation-rag`; embeddings and vector search → `embedding-models-vector-databases`; graph vocabulary → `graphs-representations-bfs-dfs`; agent frameworks → `agent-workflow-frameworks-crewai-autogen-langgraph`; prompt injection and filtering → `guardrails-input-output-filtering-safety-layers`; next → `hybrid-search-dense-sparse-reranking`. Planned owners noted in the review (`information-extraction-knowledge-graphs`, `agentic-rag-deep-research-multi-step-retrieval`, `retrieval-context-management-for-agents`) are not published, so the lesson does not link them.
- Markov-decision-process framing from the earlier version dropped (no published prerequisite; the loop is taught as state, action and stop rule directly).

## Implementation owners

| Mechanism | Owner |
|---|---|
| Rule-based extraction, merging, weights | this lesson, `extract_graph.py` (LLM extraction described, not run: no local weights) |
| Modularity, Louvain local moving + aggregation, connectivity split, hierarchy | this lesson, `communities.py`; networkx bridge in `library_bridge.py` |
| TF-IDF ranking | this lesson, `retrieval.py`; scikit-learn bridge; dense embeddings owned by the embeddings lesson |
| Community reports, local search, global map-reduce | this lesson, `graph_search.py` (template reports and rule ratings stand in for the model) |
| Agent loop with grading | this lesson, `agent_loop.py` (scripted policy; no model outputs) |
| Evaluation by evidence coverage | this lesson, `evaluate.py` |
| Index cost arithmetic | this lesson, `index_cost.py` (assumptions labelled) |
| GraphRAG library | documented from v3.3.0 source; not run (needs model API) |
| Leiden refinement phase | described, not implemented (stated in prose) |

## Environment checks (2026-12-10)

Python 3.12.8; networkx 3.3 (no `leiden_communities`), scikit-learn 1.7.2, numpy 2.4.4, scipy 1.16.2; igraph, leidenalg, graspologic not installed. No language-model weights used. Note: a `tiktoken.get_encoding` probe during environment checks fetched the cl100k encoding file into the user temp cache (`%TEMP%/data-gym-cache`); tiktoken is not used by the lesson or programmes.

## Browser model agreement

`src/learn/data/graphrag-models.js` ports the programmes. Scratch check (`scratchpad/fix-graphrag/ref_py.py`, `ref_js.mjs`, `ref_cmp.py`) compared graph, Louvain partitions and modularity for γ = 0.25…3.00, hierarchy, reports, rankings, local and global search for every question at budgets 10…240 step 5, and agent runs for every question × steps 1…8 × both stop rules × both grader settings: 0 differences.

## Claim ledger

| Claim in lesson | Source and locator | Checked |
|---|---|---|
| Paper title, ten authors | arXiv 2404.16130 v2 header | 2026-12-10 |
| Pipeline: text units → element instances (entities, relationships, optional claims) → merged summaries → hierarchical Leiden → community reports bottom-up; exact title matching | paper §3.1.1–3.1.5 | 2026-12-10 |
| Gleaning; GPT-4 extracted almost twice as many entity references at 600 vs 2,400-token chunks (HotPotQA); gleaning allows larger chunks | paper §3.1.2 / Appendix A.2 | 2026-12-10 |
| Global: shuffle reports, chunk, partial answers with 0–100 helpfulness, drop 0, sort, fill, final answer | paper §3.1.6 | 2026-12-10 |
| Evaluation: two ~1M-token corpora; comprehensiveness, diversity, empowerment, directness control; C0–C3, TS, SS; 600-token chunks with 100 overlap; 1,669 podcast chunks; C0 34 and C3 1,310 podcast reports; >97% fewer tokens at root vs TS (26,657 vs 1,014,611); comprehensiveness win rates 72–83% podcast, 72–80% news; limitations (two corpora, sensemaking questions) | paper §4.1, §5.1, Table 2, §6.1 | 2026-12-10 |
| Local search: entity-description embeddings; gathers text units, community reports, entities, relationships, covariates; ranked, filtered, single context window | docs `query/local_search/` (no page date; © 2025) | 2026-12-10 |
| Global search map produces points with importance ratings; reduce ranks/filters; `allow_general_knowledge` default false | docs `query/global_search/` | 2026-12-10 |
| Default dataflow: 1,200-token chunks; claims off by default; embeddings of entity descriptions, text units, report text | docs `index/default_dataflow/` | 2026-12-10 |
| Defaults: chunking 1,200/100; `max_gleanings` 1; entity types organization, person, geo, event; `max_cluster_size` 10; `use_lcc` true; seed; local `text_unit_prop` 0.5, `community_prop` 0.15, `top_k_entities` 10, `top_k_relationships` 10, `max_context_tokens` 12,000; global `data_max_tokens` 12,000, `map_max_length` 1,000, `reduce_max_length` 2,000 | GitHub microsoft/graphrag tag v3.3.0 (released 2026-10-08), `packages/graphrag/graphrag/config/defaults.py` | 2026-12-10 |
| Hierarchical Leiden call uses resolution 1.0, modularity, max cluster size | v3.3.0 `graphs/hierarchical_leiden.py`; `index/operations/cluster_graph.py` (stable LCC when `use_lcc`) | 2026-12-10 |
| Local context builder: community share by matched entities; relationships in-network first, out-network by links; text units by entity order then relationship count | v3.3.0 `query/structured_search/local_search/mixed_context.py`, `query/context_builder/local_context.py` | 2026-12-10 |
| Community report context includes each node's edges (edges with both ends clustered) | v3.3.0 `index/operations/summarize_communities/graph_context/context_builder.py` | 2026-12-10 |
| Map prompt asks for points with 0–100 importance score | v3.3.0 `prompts/query/global_search_map_system_prompt.py` | 2026-12-10 |
| Extraction prompt template 6,483 characters; gleaning continue prompt | v3.3.0 `prompts/index/extract_graph.py` (measured) | 2026-12-10 |
| CLI: init, index, update, prompt-tune, query; `--method` local/global/drift/basic; `--community-level` default 2; dynamic community selection flag; indexing methods standard, fast, standard-update, fast-update | v3.3.0 `cli/main.py`, `config/enums.py` | 2026-12-10 |
| Leiden: Louvain up to 25% badly connected, 16% disconnected; Leiden guarantees connected; Sci. Rep. 9, 5233 | arXiv 1810.08473 abstract and journal ref | 2026-12-10 |
| Louvain: Blondel et al., J. Stat. Mech. P10008 (2008) | arXiv 0803.0476 | 2026-12-10 |
| Modularity maximisation NP-hard | Brandes et al., IEEE TKDE 20(2) 2008 (search result + preprint physics/0608255 abstract: NP-complete decision version) | 2026-12-10 |
| networkx `louvain_communities` phases, resolution meaning, node order affects output | networkx stable docs (3.7) | 2026-12-10; local runs used 3.3 |
| Self-RAG tokens and values; GPT-4 labels, 4k–20k per type; critic from Llama 2-7B with conditional LM objective; offline insertion; generator 7B/13B next-token, retrieved text masked; threshold 0.2; weights 1.0/1.0/0.5; segment beam; tasks; "outperforms ChatGPT" scoped | arXiv 2310.11511 §3.1–3.3, §4, §5.1 | 2026-12-10 |
| Segment score f = p(y_t given x, d, y_<t) + Σ w^G s^G_t, weights changeable at inference | paper §3.3 | 2026-12-10 |
| CRAG: T5-large 0.77B evaluator; Correct/Incorrect/Ambiguous by thresholds; decompose-then-recompose strips; web search with ChatGPT-rewritten keyword queries; Self-CRAG | arXiv 2401.15884 v3 §4.1–4.5, §5 | 2026-12-10 |
| IRCoT: ACL 2023; up to 21 points retrieval, 15 QA | arXiv 2212.10509 abstract | 2026-12-10 |
| ReAct: ICLR camera-ready; Wikipedia API on HotpotQA/Fever | arXiv 2210.03629 abstract | 2026-12-10 |
| RAG vs GraphRAG: RAG best on detailed single-hop; graph methods better multi-hop; ~65.8% HotpotQA answer entities in KG; complementary; selection/integration improve | arXiv 2502.11371 v4 §4.2–4.5 | 2026-12-10 |
| LazyGraphRAG: Nov 25 2024; defers LLM use; indexing cost identical to vector RAG and 0.1% of full GraphRAG; noun-phrase extraction | Microsoft Research blog | 2026-12-10 |
| GraphRAG blog Feb 2024 (further learning) | Microsoft Research blog | 2026-12-10 |
| LangGraph agentic RAG tutorial contents | docs.langchain.com `oss/python/langgraph/agentic-rag` | 2026-12-10 |

Claims removed from the earlier version on purpose: PageRank-weighted BFS presented as GraphRAG (not in paper or docs); "GraphRAG has no incremental indexing" (false: `update`); LangChain/LlamaIndex class names (not re-checked, not needed); "Leiden runs in O(N log N)"; speculative-retrieval and routing thresholds (unsourced); Self-RAG human annotation and discriminative loss (false).

## Canonical-treatment coverage

The paper and the GraphRAG documentation are the canonical treatment. Covered: element extraction and gleaning, merging, hierarchical communities, bottom-up reports, local and global search, evaluation design and limits, indexing cost, DRIFT and dynamic selection (named), fast indexing and LazyGraphRAG (named, with cost claims attributed). Deferred: claims/covariates detail (off by default; named), DRIFT mechanics (named only), prompt tuning internals.

## Design: drawings and labs

| Place | Job | Component |
|---|---|---|
| §1 | multi-hop and aggregation failures of similarity ranking | `GrChunkRanking` (question select) |
| §2 | one text unit through mentions, slots, patterns, instances | `GrExtractionTrace` |
| §2 | the merged entity graph (anatomy; typed, directed, weighted edges; provenance list) | `GrEntityGraph` |
| §3 | modularity worked by hand | `GrModularityExample` |
| §3 | resolution and hierarchy on the lesson graph | `GrCommunityLab` (γ, level) |
| §5 | local-search context assembly and budget shares | `GrLocalLab` (question, budget) |
| §6 | global map-reduce over reports | `GrMapReduce` |
| §7 | per-question comparison | `GrEvaluation` table |
| §8 | the loop (composition) and its trace (operation) | `GrAgentLoop`, `GrAgentLab` (question, steps, policy) |
| §9 | Self-RAG inference tokens and training pipeline | `GrSelfRag` |

Colour: organizations blue rectangles, people rose rounded (shape and hue); communities take the hue of an anchor entity so a group keeps its colour across γ; selection is a white outline; amber marks evidence and included context; no green.

## Practice leak record

Checked against body, drawing labels, every lab state (γ 0.25…2.5, both levels; 5 questions × budgets 40…200; 4 questions × steps 1…6 × 3 policies), programme outputs and results: see `practice-leak-check.mjs` and its output in this folder.
