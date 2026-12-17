# RAG Corpus Ingestion, Citation Lineage & Freshness: research record and claim ledger

Topic id `rag-corpus-ingestion-citation-lineage-freshness`, Large Language Models module, intermediate. New lesson, revision 1, written 17 December 2026 in full mode from the planned blueprint in `src/learn/data/curriculum/cross-domain-expansion.js` (section "Language-Model Data, Objectives & Complete Workflows").

## Scope from the blueprint and how the lesson meets it

| Blueprint item | Where in the lesson |
| --- | --- |
| Summary: keep retrieved answers tied to the correct document version and access scope | Sections 1–2 (opening failures, lineage of one answer) |
| Outcome: preserve document-to-chunk citation mappings | Sections 2, 4, 5 (ids, spans, content keys, citation check) |
| Outcome: design update, deletion and permission-aware retrieval tests | Sections 6, 7, 9 (sync lab, permission lab, five-invariant fixture) |
| Sequence: parse a small versioned document set | `kestrel_source.json`, three snapshots; section 3 normalisation and version ids |
| Sequence: choose chunks without losing boundaries | Section 4 (section chunks, spans; size trade-offs linked to RAG §3) |
| Sequence: attach provenance and access metadata | Section 2 (entry carries doc id, version, span, acl) |
| Sequence: refresh and remove stale records | Sections 4 and 6 (upsert, reconciliation, three pipelines compared) |
| Sequence: test citations against retrieved evidence | Section 5 (citation states) and invariant 5 |
| Visual: document-to-answer lineage; "Does a citation still support the answer after the source changes?"; edit or revoke a document and trace affected chunks and answers | LineageMapFigure (section 2), VersionDiffFigure (section 4), LineageSyncLab (section 6: edit, permission change, deletion across three pipelines with cached citations) |
| Practice: auditable retrieval fixture with a document update; stale or unauthorized chunks excluded, cited passages match the displayed version | Section 9 programme and output; practice 5 (a fourth snapshot, reproduce exact statuses) and practice 6 (design review) |
| Misconception: an attached citation does not prove a claim is supported | Sections 1 and 5 (identity check vs support check, link to RAG §7) |
| Misconception: deleting a source file does not automatically delete its index entries | Section 6 (listing problem; delete-blind pipeline keeps the draft at 0.708) |
| Review focus: distinguish document, index and cache freshness | Section 8 with FreshnessClocksLab and `freshness_clocks.py` |

Departure recorded: the blueprint's sources are Datasheets for Datasets and the SRE data-integrity chapter. Both are used, but neither covers vector indexes, permission filtering or cache freshness, so primary documentation for those (LangChain indexing API, FAISS, Azure AI Search security filters, OWASP LLM08, RFC 9111, Elasticsearch refresh, Qdrant filtering) was added. Ownership: ANN-level filtering and tombstones belong to Embedding Models & Vector Databases §11 and are linked, not repeated; chunk-size selection and support checking of citations belong to the RAG lesson §3 and §7 and are linked.

## Canonical treatment and coverage check

There is no textbook chapter devoted to RAG ingestion. The closest canonical treatment is Manning, Raghavan and Schütze, Introduction to Information Retrieval, chapter 4.5 "Dynamic indexing" (auxiliary index, deletions through an invalidation bit vector, periodic rebuild and switch). The book's site (nlp.stanford.edu) refused connections on 17 December 2026, so the chapter was not read and is not cited; a search result summary was seen but is not used as evidence. The ideas the lesson needs from it (deletion by marking, rebuild-and-switch) are supported by the FAISS, Embedding Models lesson and Scientific File Formats lesson sources instead. Decision: not cited; candidate for a later reference if the site becomes reachable.

Coverage decisions against practitioner documentation:
- LangChain indexing API (record manager, hashes of content plus metadata, cleanup modes): core, section 10, run locally.
- Change feed vs full listing: core, section 6.
- Tombstones and compaction: linked to Embedding Models §11; one paragraph here for the legal-deletion consequence.
- Atomic rebuild switch: linked to Scientific File Formats §7.
- Cross-tenant cache leakage and BM25 statistics under filters: core, section 7.
- Nested groups / identity-provider sync, document-level vs chunk-level ACLs inside one page: out of scope; mentioned as a limit in data-provenance.md.

## Claim ledger

All pages read 17 December 2026.

| Claim (where) | Source and what it says | Status |
| --- | --- | --- |
| PROV: entity, activity, generation, derivation (§2) | W3C PROV-DM https://www.w3.org/TR/prov-dm/ — definitions of entity, activity, derivation ("a transformation of an entity into another, an update of an entity resulting in a new one"), generation | checked |
| PROV Primer exists with worked examples (further learning) | https://www.w3.org/TR/prov-primer/ — title "PROV Model Primer", sections on entities, activities, derivation with examples | checked |
| Datasheets maintenance questions (§3, references) | https://arxiv.org/html/1803.09010v8 — "Will the dataset be updated", how updates are communicated, "Will older versions of the dataset continue to be supported/hosted/maintained?", retention limits; CACM December 2021 per arXiv listing | checked |
| Soft deletion as primary defence against developer error; out-of-band validation of invariants that would harm users (§6, §9) | https://sre.google/sre-book/data-integrity/ — "Soft deletion is the primary defense against developer error"; "only validate invariants that cause devastation to users" | checked |
| Security filter is a string match, app must authenticate and supply trusted groups; filters do not change BM25 statistics (§7) | https://learn.microsoft.com/en-us/azure/search/search-security-trimming-for-azure-search (updated 2026-11-26) | checked |
| Post-filtering returns fewer results than requested (§7) | https://qdrant.tech/articles/vector-search-filtering/ — "If many of the top results fail, you get fewer results than you asked for." | checked |
| OWASP LLM08:2025: unauthorised access, context leakage between users in multi-tenant vector DBs, permission-aware stores (§7) | https://genai.owasp.org/llmrisk/llm082025-vector-and-embedding-weaknesses/ | checked |
| HTTP fresh/stale, age, freshness lifetime (§8) | RFC 9111 §4.2 https://www.rfc-editor.org/rfc/rfc9111.html | checked |
| Elasticsearch refresh every second on indices searched in the last 30 s (§8) | https://www.elastic.co/docs/manage-data/data-store/near-real-time-search | checked |
| FAISS `remove_ids` on IndexFlat/IVF/IDMap; IndexIDMap2 keeps other ids; IDSelector via SearchParameters.sel (§10) | FAISS wiki pages "Special operations on indexes" and "Setting search parameters for one query"; behaviour run with faiss-cpu 1.15.0 (`library_bridge.py`) | checked + run |
| LangChain `index()` cleanup modes, source_id_key, key_encoder hashing content and metadata (§10) | langchain-core 1.2.14 installed source `langchain_core/indexing/api.py` (docstring read via GitHub raw and local `inspect`); API reference page https://reference.langchain.com/python/langchain_core/indexing/api/index confirmed to document cleanup | checked + run |
| Full cleanup deletes records with `updated_at` before the run's start time; Windows wall-clock resolution 15.625 ms caused a zero-deletion run (§10) | local `inspect.getsource(index)` and `InMemoryRecordManager.list_keys`; `time.get_clock_info('time')` → GetSystemTimeAsFileTime, resolution 0.015625; first unpaused run printed `full S1: … deleted 0` | run |
| Default key_encoder SHA-1 with a not-collision-resistant warning (§10) | UserWarning printed by langchain-core 1.2.14 on the first run | run |
| 40-bit id collision odds: 1,000 versions ≈ 4.5e-7; 10^6 keys ≈ 0.365 (§3) | birthday approximation 1 − exp(−n²/2N), N = 2^40, computed with Python | computed |
| all-MiniLM-L6-v2: 384 dimensions, Apache-2.0 (references) | model card, as cited in the RAG lesson; local cached copy used offline | reused |

Every number about the handbook (embedded counts, entries, citation states, scores 0.731/0.714/0.708/0.155/0.313/0.612, slot counts 90/60/30, freshness table, invariant table, LangChain and FAISS counts) is printed by a programme in `public/learn-code/rag-ingestion/`; lab default-state sentences were checked against the lab models (`src/learn/data/rag-ingestion-models.js`), which reproduce the programmes' pipeline and freshness results (node comparison recorded in review.md).

## Alternate learning resources assessed

- LangChain indexing API reference — selected (further learning): the library's own description of the mechanism in section 10.
- W3C PROV Primer — selected: approachable, example-led lineage vocabulary.
- SRE book chapter 26 — selected: data-integrity thinking for stores and their copies.
- Qdrant filtering guide — selected, labelled as a product article.
- Datasheets for Datasets — selected for the maintenance checklist.
- No video was watched; none is listed.
