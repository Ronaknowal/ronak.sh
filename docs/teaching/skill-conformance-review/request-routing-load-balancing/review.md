# Request Routing & Load Balancing — skill-conformance review

Reviewed: 2026-12-08, source as of commit 472a8301 (no working-tree changes to this topic; last changed in 42b9cbba, 2026-09-28; first written in 94ad008e, 2026-04-21). Reviewer: independent.
Verdict: material improvements — **FULL rewrite required**

## Scope and status

- Source: `src/learn/data/topics/request-routing-load-balancing.jsx` (single hand-written file, sha256 `065569bf…`), using only the old shared primitives (`StepTrace`, `Heatmap`, `Plot`, `MathBlock`, `CodeBlock`). No manuscript, lab components, CSS, programme bundle, saved results or claim ledger.
- **No ledger row** in `docs/teaching/lesson-delivery-progress.json`; inventory reports content/implementation `not-started`, design `individual-design-required`. The fix must produce a first `ledger-row-proposal.json` here at **revision 1, with no `previousRevisions`**, and the delivery record it names.
- Written in the April 2026 template; judged against the full current standard.

### Why a full rewrite, not targeted fixes

1. **Labs: none.** One text `StepTrace`, two static heatmaps and one plot. The central tension the lesson names (cache affinity versus load balance) is never something the learner can operate.
2. **Every printed programme result is wrong** (finding 1), so the whole §4 benchmark, the §6 plot and the §4/§6 conclusions have to be rebuilt from a programme that actually runs.
3. **Foundational drawings missing:** the hash ring, the pool with per-instance queues and KV caches, and the routing decision as geometry (Diagram gaps).
4. **Practice:** five exercises with full answers printed as plain paragraphs under each prompt; no hints, no disclosures, no implementation task.
5. **Programmes:** 13 unnamed snippets, one of which calls a function that does not exist; no learner bundle; production configs (NGINX, Envoy) are not runnable or are wrong (finding 3).
6. **Research basis:** none recorded; several library and paper claims are wrong (findings 3–4).
7. **Missing sections:** further learning, technical references in the shared ending, readiness/next step, recap, links back to the queueing-theory, prefix-caching and continuous-batching lessons (0 links in the file).

Retain after correction: the four routing layers, the cache-affinity versus load-balance framing, consistent hashing with virtual nodes, bounded-load consistent hashing, power-of-two choices, the NAT/IP-hash, health-check, drain and retry-amplification failure modes, and the five scenario prompts.

## Material findings

1. [A/D] **No printed result in §4 reproduces; two programmes are broken.** I concatenated the five Python blocks in page order and ran them (Python 3.12.8, NumPy 2.4.4, seed as shown). Page versus actual:
   - Round-robin P50/P99: page 4.21 s / 47.83 s; actual **8.99 s / 72.95 s**.
   - JSQ: page 3.87 / 31.14; actual **5.07 / 35.76**.
   - Cache-aware: page 2.14 / 29.67; actual **0.36 / 4.83**.
   - Consistent hash: page 9.2 % re-routed, "9.9x fewer"; actual **8.0 %, 11.3x**. Modulo 90.9 % versus actual 90.7 %.
   - Cost-aware: page 3.51 / 22.18; actual **5.07 / 35.76 — identical to JSQ**. `simulate_cost_aware` scores every instance as `backlog + est`, and `est` is the same for all instances, so the argmin is JSQ's. The headline conclusion "Cost-aware routing wins on P99" is therefore false for the code shown, and the §6 plot and §7 advice repeat it.
   - `prefix_hash` calls `hashlib.xxh64`, which does not exist in Python's `hashlib` (`hasattr(hashlib, "xxh64")` is `False`); it is dead code, and `cache_aware`/`instance_cache` are unused. The "prefix" is `prefix_tokens // 100`, a prompt-length bucket, not a prefix.
   - The workload text says "70% long" in §4 but §3 analyses `p = 0.3` long; one meaning per symbol.
   - Fix: rebuild the comparison as one named programme with a real prefix model (shared system-prompt IDs), a cost-aware policy whose estimate depends on the instance (queued token-work per instance), saved output, and a plot drawn from that output.
2. [A] **Wrong mathematics in §3 and exercise 3.**
   - Bimodal example (`p = 0.3`, 10 s / 0.5 s): `C_s` is **1.30**, not 1.42, and `(1 + C_s²)/2` is **1.34**, not 1.51 (recomputed).
   - "Mitzenmacher (2001) proved that JSQ is near-optimal …" and the formula `E[L_JSQ] ≈ ln ln N / ln(1/ρ)` attributed to him: the 2001 paper analyses the power of *d* random choices, not full JSQ, and the formula is not its result. Exercise 3 then says JSQ achieves `O(log log N)` and explains it with the "birthday paradox". Fix: separate JSQ, power-of-d and random assignment, state each result with its model (balls-into-bins maximum load versus supermarket-model queue tails) and cite the theorem.
3. [A] **Library and configuration claims that are wrong.**
   - NGINX `consistent_hash $http_x_prefix_hash;` is not a stock NGINX directive; the open-source form is `hash $http_x_prefix_hash consistent;`.
   - The Lua admission script reads `ngx.var.upstream_addr` in the access phase, before an upstream has been chosen, so the per-instance depth lookup cannot work as written.
   - Envoy `RING_HASH` needs a route `hash_policy`; the YAML only comments that it is configured elsewhere, so the snippet does not hash on the header.
   - "`/health/ready` endpoint in vLLM and TGI" — both expose `/health`; check before stating any readiness path.
   - Exercise 2: "Redis Cluster, DynamoDB and vLLM's consistent-hash implementation" use 150–200 virtual nodes. Redis Cluster uses 16,384 hash slots, not a virtual-node ring.
   - Fix: run or validate every config shown (for example `nginx -t`, Envoy's config validation) and cite the documentation page for each option.
4. [A] **vLLM Router described incorrectly.** §5 says workers publish Bloom filters of cached prefixes in heartbeats and the router reports "25% higher aggregate throughput than round-robin routing on chat workloads with shared system prompts". The cited vLLM post (fetched 2026-12-08 at `vllm.ai/blog/2025-12-13-vllm-router-release`) does not mention Bloom filters; its 25 % figure is versus llm-d on Llama 3.1 8B with prefill/decode disaggregation, and the comparison with the round-robin Kubernetes balancer is about 100 %. The §6 step trace repeats the Bloom-filter story. Also unsourced: "naive round-robin … wastes 30–60% of all prefill compute", Ray Serve replicas "publish their warmed prefix set to a shared Ray actor". Fix: describe documented policies only (consistent hashing, power of two, round robin), with the measured setting.
5. [B/D] **Practice answers printed in the body.** Each exercise is followed by "Answer: …" in an ordinary paragraph. No hints or disclosures. Exercise 2's answer contains the Redis error above, and exercise 3 the JSQ conflation. Fix: rewrite with hints and solution disclosures, changed numbers, and one implementation task (for example add bounded loads to the ring and reproduce a given displacement and maximum-load table).
6. [C/A] **Invented data drawn as evidence.** The per-instance hit-rate heatmap (75–86 %, "slight diagonal drift reflects temporal autocorrelation") is not produced by any programme. The step trace's "TTFT: 47ms (vs ~2.8s)", "~94 GPU-seconds" and "skip 4,309-token prefill" have no derivation; 4,309 = 4,821 − 512 is the *uncached* remainder, so the sentence states the opposite of a prefix hit. The decision "matrix" is a 0/1 heatmap.
7. [E] **Page-level sideways overflow, even on desktop.** With a 32 px default font the page scrolls sideways by **464 px at 1280**, 951 px at 768 and 1,310 px at 390. The source is the §3 display equation "displaced fraction = 1/N (vs 1 − 1/N for modulo hashing)" (KaTeX block 946 px wide in a 760 px column) and, at 390, Kingman's formula. With the normal 16 px font the page still scrolls sideways by 470 px at 390 (same equation); 1280/16 px has no overflow. Fix: split the equations or give them a labelled local scroller.
8. [E] **Text below 12 px.** `StepTrace` title 10 px, counter and Prev/Next 11 px; both heatmaps' titles, labels and cells 10 px; the step bodies are set in 12 px inline styles. KaTeX sub- and superscripts also render at 9–11.6 px with the 16 px font. Fixed pixel sizes ignore the reader's font (measured at 16 px and 32 px default, 1280 and 390). At 390/32 px the plot's tick labels render at 11.9 px.
9. [E] **Unnamed code blocks.** All 13 blocks (Python, five `text` outputs, nginx, Lua, YAML) render as `request-routing-load-balancing-example-NN.*`. Fix: learner-facing file names, outputs attached to the programme they belong to.
10. [C] **Colour.** Hit-rate heatmap and decision matrix use the `green` scale in the first and `gold` in the second for the same kind of value; the step trace prints the cache hit in green (`#4ade80`); the §6 plot draws P99 in green. No colour is bound to an instance or request identity, which the inference vocabulary requires.
11. [C] **The §6 plot draws four categories as a line at x = 0…3 with no category names** (only "0" and "3" tick labels), so a learner cannot tell which point is which algorithm.

## Diagram and illustration gaps

1. **The routing problem itself.** Currently prose. Proposed: a pool of four instances, each drawn with its request queue (bars sized by token-work, not count) and its KV cache holding coloured prefix blocks; an arriving request with its own prefix colour; arrows for where round-robin, JSQ, cache-aware and cost-aware would send it. Place before §3.
2. **Consistent hash ring (canonical picture).** Currently a formula and code. Proposed: a ring with instances' virtual-node arcs in instance colours, keys as dots, the clockwise walk drawn for one key; then the same ring after adding one instance with the moved arc highlighted, next to the modulo table showing how many keys move.
3. **Lab: affinity versus balance.** Controls: share of traffic on one popular prefix, load bound c (bounded-load consistent hashing), arrival rate. Drawing: per-instance queue bars and cache contents; readout: hit rate, P99, max load from a simulation the page runs. Practice values must be unreachable.
4. **Power of two choices.** Currently a sentence. Proposed: a sampling picture (two random instances lit, shorter chosen) and a small lab comparing random, power-of-two and JSQ max-queue as N grows.
5. **Count versus work.** Currently a sentence (§3 JSQ). Proposed: two instances, one with 2 long requests and one with 4 short, drawn as time bars, showing which JSQ picks and which a work-aware router picks.
6. **Health-check and drain timeline.** Currently prose. Proposed: a time line with registry polling, readiness failure, drain and termination, showing the stale-routing window.

## Minor findings

1. "Citations verified accurate as of April 2026" and "Accessed April 2026" are process notes to learners; replace with dated references in the ending.
2. Kingman's approximation is written with `c` servers without naming the multi-server variant (Allen–Cunneen); name the approximation used.
3. "Layer 4 … cannot see model IDs" is right, but "IP hash … for session stickiness when the upstream does not parse HTTP" needs the NAT caveat stated where it is introduced, not only in §9.
4. The step-trace ring position "2,847,201" for a 64-bit hash `0xA3F7…` does not match any stated ring size.
5. The opening says "Using the examples and labs"; there are no labs.

## Verified clean

- `node scripts/find-jsx-comma-text.mjs`: clean.
- No raw TeX or literal `undefined`/`null`/`NaN`/`Infinity` in rendered text at 1280/390/768 (32 px).
- No console or page errors. The stepper reaches both ends; nothing is drawn outside its card.
- The consistent-hash ring code runs and its modulo figure (≈ 90.7–90.9 %) matches the stated 1 − 1/(N+1) for N = 10.
- Tables (both heatmaps) fit without sideways scrolling at 390 and 1280; the sideways scrollers are `pre` code blocks only.
- The served chunk `request-routing-load-balancing-C36AY16S.js` contains no local paths; the topic has no other served files.

- No topic CSS file exists (all styling is inline in the old primitives), so there is no brace balance to check; at 1280 with the normal 16 px font the page, steppers, heatmaps and plots are styled.

Evidence kept in this folder: `algorithm-plot-no-names-390.png` (four algorithms drawn as an unlabelled line, green P99).

Scratch: `scratchpad/review/rrl/` (`code/all.py` run, `pass/report-32-*.json`, `pass16/`, screenshots).
