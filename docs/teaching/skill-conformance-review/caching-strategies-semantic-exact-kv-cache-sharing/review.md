# Caching Strategies (Semantic, Exact, KV-Cache Sharing) — skill-conformance review

Reviewed: 2026-12-08, source as of commit 472a8301 (no working-tree changes to this topic; last changed in 42b9cbba, 2026-09-28; first written in eaeac16e, 2026-04-21). Reviewer: independent.
Verdict: material improvements — **FULL rewrite required**

## Scope and status

- Source: `src/learn/data/topics/caching-strategies.jsx` (single hand-written file, sha256 `4c2d923d…`), using only the old shared primitives (`StepTrace`, `TokenStream`, `Heatmap`, `Plot`, `MathBlock`, `CodeBlock`, `Callout`). No manuscript, lab components, topic CSS, programme bundle (`public/learn-code/` has none for this topic), saved results or claim ledger.
- **No ledger row** in `docs/teaching/lesson-delivery-progress.json`; the inventory reports content and implementation `not-started`, design `individual-design-required`, `prerequisiteIds: []`. The rewrite must produce a first `ledger-row-proposal.json` in this folder at **revision 1, with no `previousRevisions`**, plus the delivery record it names.
- Written in the April 2026 template (sections "Why it exists … Self-check exercises"); judged against the full current standard.
- Ownership to settle in the design: the system-design track has `caching-strategies-invalidation-stampede-control` (cache-aside, LRU/LFU, ARC/W-TinyLFU, singleflight, TTL jitter) and the inference track has `prefix-caching-prompt-caching` and `kv-cache`. This lesson re-teaches LRU/LFU, stampede control and engine prefix caching without linking any of them. The rewrite should own the *LLM-specific* parts (keying an LLM response, semantic-hit correctness, the three-layer stack, tenant isolation, routing for prefix reuse) and link the others for the generic mechanisms.

### Why a full rewrite, not targeted fixes

1. **Labs: none.** One text-only `StepTrace`, one hand-typed `Plot`, one 0/1 `Heatmap`. The lesson's central decision (similarity threshold versus wrong-answer rate) is never something the learner can operate.
2. **Every printed programme result except 4a and 4e is wrong**, and the central semantic-cache demo shows the opposite of what the prose says (finding 1). The plot and its conclusion are invented (finding 2).
3. **Foundational drawings missing:** the request key, the embedding neighbourhood with a threshold radius, the three-layer lookup as a pipeline, the prefix-block reuse inside the engine (Diagram gaps).
4. **Practice:** five exercises; three print the full answer in a visible code block directly under the prompt, two have no solution or hint at all; no disclosures; no implementation task with checkable values.
5. **Programmes:** 14 unnamed code blocks; a bash block that contains Python; library snippets that cannot run as written (finding 6); no learner bundle.
6. **Research basis:** none recorded; several citations and numbers are wrong (findings 3–5).
7. **Missing sections:** recap, further learning, technical references in the shared ending (sources are a plain code block), readiness/next step, and links to earlier lessons (0 links in the file).

Retain after correction: the three-layer framing and its ordering argument, the precision-versus-hit-rate threshold question, the France/French Polynesia and open/closed counterexamples, versioned keys on model update, tenant namespacing and the timing side channel, cache poisoning, the thundering-herd scenario, and the exercise 1 and 5 setups (with new numbers).

## Material findings

1. [A/D] **The §4 programmes do not produce the printed output; the semantic demo inverts the lesson's claim.** I concatenated blocks 4a–4e in page order and ran them (Python 3.12.8, `PYTHONHASHSEED` 0–5, identical results):
   - 4b threshold sweep: page "0.99: hits=0 … 0.97: hits=1 (return-policy paraphrase) … 0.92: hits=2 (also France/French Polynesia)"; actual **hits=1 at every threshold, and that one hit is France → French Polynesia** (cosine 0.9987). The return-policy paraphrase scores **−0.25**. `fake_embed` seeds its base vector from the first 20 characters, so "What is the capital " pairs collide and paraphrases never do. The prose under the block ("At threshold 0.92, the semantic cache returns Paris…") describes a run that does not happen; at 0.99 the wrong answer is already served.
   - 4c pipeline: page shows a `semantic` hit for "How do I return a product?" and `inference (kv-cold)` for the stochastic request; actual **inference (kv-warm)** for both (the paraphrase misses; `kv_warm` is fixed at `True`, so `kv-cold` can never print). Stats are `{'exact': 1, 'semantic': 0, 'kv': 0, 'inference': 4}`, not 1/1/0/3. The `kv` counter is never incremented.
   - 4d LRU/LFU: page 50.1 % / 54.4 %; actual **70.8 % / 77.5 %** (3,540 / 3,875 hits). The trailing "At 0.50/request saved, that's 215 additional free inferences" is a printed comment, not output.
   - Fix: one named, seeded programme per mechanism with saved output; a semantic demo whose embeddings are real (a small saved embedding table from a named sentence encoder, run offline) so that the threshold sweep shows paraphrase hits *and* the false positive at stated thresholds.
2. [A/C] **The LRU-versus-LFU plot is invented and its conclusion false.** I reran 4d at the plotted cache sizes (same seed and workload): LRU/LFU = 0.443/0.585 (10), 0.567/0.672 (20), 0.632/0.717 (30), 0.708/0.775 (50), 0.766/0.811 (75), 0.804/0.836 (100), 0.849/0.861 (150), 0.881/0.880 (200). The plot shows 0.28/0.31 … 0.80/0.83, and the prose says "LFU consistently outperforms LRU by three to five percentage points … at every cache size". The actual gap is 14 points at size 10 and zero (LRU slightly ahead) at 200. Fix: draw the plot from the saved programme output.
3. [A] **Wrong quantitative claims in §1, §3 and §8.**
   - "a forward pass through a seventy-billion-parameter model burns tens of thousands of FLOPs per token": the standard estimate is about 2 × 70 × 10⁹ ≈ **1.4 × 10¹¹ FLOPs per token** (seven orders of magnitude more).
   - Zipf model: `h(K) = H_K^(s)/ζ(s)` with "At s = 1 (standard Zipf) the top 1 % of queries account for roughly 7 % of traffic; the top 10 % roughly 25 %". ζ(1) diverges, so the formula is undefined at s = 1 and needs a finite catalogue size N. For a finite catalogue the shares are far larger: top 1 %/top 10 % = **39 %/69 %** (N = 1,000), **53 %/77 %** (N = 10,000), 62 %/81 % (N = 100,000). At s = 2 the top 10 queries carry **94 %**, not "50 %+". Recomputed with Python.
   - "The hit rate under uniform routing is approximately 1/N … which is often worse than no prefix caching at all." A hit rate of 1/N cannot be worse than no caching (0), and for a hot shared prefix every worker warms its own copy, so the steady-state hit rate under random routing approaches 1 at the cost of N copies. State the real cost (duplicated KV memory and cold misses per worker) and link the request-routing lesson.
   - "At one million entries with 384-dimensional float32 embeddings, HNSW index memory exceeds two gigabytes": vectors are 1.54 GB and graph links at ~128 B/entry add 0.13 GB, **≈1.66 GB**. Recomputed.
   - Fix: recompute every number in a claim check and state the finite-N Zipf model.
4. [A] **Citation errors.**
   - GPTCache: §5 says "Tang et al., NLP-OSS 2023" and §10 lists "Bang, J., Dai, S., Dong, Y., Guo, Z., Li, D., Su, J., … & Tang, X.". The ACL Anthology entry (2023.nlposs-1.24, checked 2026-12-08) has a **single author, Fu Bang**. The 2–10× speed-up on hits matches the abstract.
   - SGLang: "Shows 1.1–2.2× throughput improvement … over vLLM". The arXiv abstract (2312.07104, checked 2026-12-08) says **up to 6.4× higher throughput** than state-of-the-art systems.
   - OpenAI: "Cache read cost: 10× cheaper than write cost". OpenAI does not charge for cache writes; cached input is discounted relative to the uncached input price, and the discount differs by model. Restate per model with the date checked.
   - Anthropic: "Minimum cacheable: 1,024 tokens (Sonnet/Haiku), 2,048 tokens (Opus)". The current prompt-caching page (checked 2026-12-08) lists 4,096 tokens for Haiku 4.5, Opus 4.5 and 4.6, 2,048 for Opus 4.7, 1,024 for Sonnet 4.6, and 512 for the 5.x models. The 1.25×/2×/0.1× multipliers are correct for most models (0.05× and 0.025× exist for some 5.x models). Workspace-level isolation on the Claude API is confirmed, but "As of February 2026" has no source in the lesson.
   - "Every production stack should run exact-match caching … There is no correctness risk": wrong when any output-affecting field (system prompt version, tool list, retrieved context, model snapshot) is outside the key; the lesson itself says so in §9. Keep the necessary condition next to the claim.
5. [A] **Semantic-threshold heatmap contradicts the prose and itself.** Its caption says "Green = safe hit, Red = wrong answer served", but the 0/1 matrix is drawn in a single green scale and no cell is red. "exact duplicate" is 0 (no hit) at τ = 0.80–0.95, which is impossible (a duplicate has similarity 1). The prose says at τ = 0.95 "near-antonyms and different-answer-same-topic queries also hit", but the "similar topic, diff answer" row is 0 at 0.95. No data source. Fix: replace with a measured threshold sweep over labelled pairs (finding 1) and draw hits as correct/incorrect with distinct marks. Evidence: `threshold-heatmap-1280.png`.
6. [D] **Library code that cannot run as shown.**
   - The `redis.conf` block is labelled bash and mixes Redis config lines, Python imports and functions; `versioned_key` uses `hashlib`, which is never imported there.
   - GPTCache: `from gptcache.adapter import openai` with `openai.ChatCompletion.create` is the pre-1.0 OpenAI interface; the threshold is described only in comments (`cache.config.similarity_threshold`) and never set; `Onnx()` downloads a model. Comment "SearchDistanceEvaluation returns 1.0 for exact match" is unverified.
   - Pinecone: `pip install pinecone-client` is the retired package name; "Pinecone … uses HNSW internally" is unsourced.
   - Anthropic example: `"." * 1100` is not "> 1024 tokens" for every tokenizer, and the minimums differ by model (finding 4); `claude-sonnet-4-5` is retired on the Claude API.
   - Fix: every library route run offline against a pinned version or labelled clearly as a configuration sketch with its documentation link, and the learner's own scratch cache mapped to it.
7. [B/D] **Practice answers printed in the body; no hints or disclosures.** Exercises 1, 4 and 5 are followed by a visible code block headed "Expected workings" with the full answer; exercises 2 and 3 have none. Exercise 4's answer gives `p = exp(−β · remaining_ttl)` and attributes it to XFetch (Vattani et al., 2015); XFetch recomputes when `now − δ·β·ln(rand()) ≥ expiry`, so the formula is misattributed. I recomputed exercises 1 and 5: 1 → $1,000, $230, 77 %, 880 wrong answers/day; 5 → 0.49 + 4.00 + 0.08 + 2 + 16 ≈ 22.57 GB (both arithmetic correct). Fix: hints and solution disclosures, changed numbers, one implementation task with values to reproduce (for example, a namespaced semantic cache that must return the given hits/misses on a supplied labelled pair set).
8. [E] **Page-level sideways overflow.** With a 32 px default font: **157 px at 390** (the §3 hit-rate fraction "requests served from cache / total requests" in KaTeX, right edge 547 px); 768 and 1280 clean. With 16 px: no page overflow. Fix: split the fraction or use a short symbol with the words in prose.
9. [E] **Text below 12 px.** `StepTrace` title and token labels 10 px, step counter and Prev/Next 11 px; heatmap title, row/column labels and cells 10 px; plot tick labels 11.9 px at 390. These are fixed pixel sizes from the old primitives and do not follow the reader's font (measured at 16 px and 32 px default, 1280 and 390).
10. [E] **Unnamed code blocks.** All 14 blocks render as `caching-strategies-semantic-exact-kv-cache-sharing-example-NN.*`, including two that are not code (the decision "matrix" as a monospace text table, and the primary sources list). Fix: learner-facing file names; the decision matrix as a real table; sources in the shared technical-references ending.
11. [C] **Colour.** Green (`#4ade80`) carries generic success in the step trace and the heatmap fill; the inference vocabulary binds colour to identity (layer, tenant, request). Exact, semantic and KV layers have no consistent colours across the text, step trace and plot.

## Diagram and illustration gaps

1. **What a cache key is.** Currently prose and code. Proposed: one request drawn as fields (model snapshot, system-prompt version, tools, messages, sampling params, tenant) flowing into a hash; show two requests that differ in one field producing different keys, and one omitted field producing a wrong shared key.
2. **Semantic lookup geometry (canonical picture).** Currently prose. Proposed: a 2-D projection of stored prompts as labelled dots, an incoming query, the threshold drawn as a radius; paraphrase inside (correct hit), France/French Polynesia inside (wrong hit), unrelated outside; a second panel at a stricter threshold.
3. **Lab: threshold versus correctness.** Control: τ (and optionally the labelled pair set). Drawing: the neighbourhood picture above plus a precision/hit-rate curve from real saved embeddings with the current τ marked; readouts hits, correct hits, wrong hits. Practice values must be unreachable.
4. **The three-layer stack as a pipeline.** Currently a text step trace. Proposed: request flowing through exact → semantic → engine, each layer drawn with its store, what it returns on hit (full response versus reused KV blocks), and the per-layer saved work.
5. **KV prefix reuse inside the engine.** Currently prose ("start prefill from position P+1"). Proposed: two requests drawn as token blocks with a shared prefix, shared physical KV blocks, the unique tails computed; link to the prefix-caching lesson for the engine mechanics.
6. **Tenant isolation and timing side channel.** Currently prose. Proposed: two tenants' keys in one store with and without a namespace, plus a latency timeline showing how a hit is observable.
7. **Stampede at TTL expiry.** Currently prose and exercise. Proposed: a timeline of concurrent requests at expiry with and without request coalescing; or route to the system-design stampede lesson.

## Minor findings

1. "Verified against public sources in April 2026" and "Output (verified)" in every block are process notes to learners, and false (finding 1).
2. "`H_K^(s)`" and "`zeta(s)`" written as inline code after the KaTeX formula; one notation per symbol.
3. The step trace's "~5 ms vs ~800 ms … 160×", "sim = 0.982", "9000/10000 tokens" have no derivation.
4. "Pinecone … query latency is O(log N)" and HNSW "O(log N)" are stated as guarantees; HNSW search is empirically near-logarithmic, not a bound.
5. "`readTime: 44 min`" is shared with the next three topics regardless of length.
6. The first H2s render as "1. Start with the problem", "2. Build the intuition", "3. Make the idea precise" while the source says "Why it exists", "Core intuition", "Mathematical foundation"; the source and rendered titles should agree after the rewrite.

## Verified clean

- `node scripts/find-jsx-comma-text.mjs` on the topic file: clean.
- 4a (exact cache) and 4e (namespacing) programmes reproduce their printed results (MISS/HIT/MISS, size 1; `None`, A's summary, 1 entry, leak `True`).
- KV size claim: Llama 3 8B BF16 at 2 × 32 × 8 × 128 × 2 = 131,072 B/token; 10,000 tokens ≈ 1.31 GB (1.22 GiB), consistent with "1.25 GB".
- No raw TeX or literal `undefined`/`null`/`NaN`/`Infinity` in rendered text at 1280/390/768 (32 px) or 1280/390 (16 px). No console or page errors. The stepper reaches both ends; nothing is drawn outside its card.
- The heatmap and plot fit without sideways scrolling at 390 and 1280; the only sideways scrollers are `pre` code blocks.
- The served chunk `caching-strategies-B36Mmgg3.js` in `dist-review217` contains no local paths; the topic has no other served files and no topic CSS (nothing to brace-check). At 1280 with the normal 16 px font the page, step trace, plot and heatmap are styled.

Evidence kept in this folder: `threshold-heatmap-1280.png` (0/1 green-only matrix, exact duplicate not hitting at τ ≤ 0.95).

Scratch: `scratchpad/review/srv4/cache/` (`code/all.py`, `probe.py` similarity table, `plot.py` size sweep, `pass/report-32-1280_390_768.json`, `pass16/`).
