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

## Corrections

Full rewrite, 2026-12-08, by the topic author (not an independent review). Route id, manifest entry and topic file name are unchanged; the old section anchors (`1-why-it-exists` … `11-self-check-exercises`, `10-primary-sources`) are kept as hidden aliases. A copy of the replaced topic file is in `original/`.

New lesson sources: `src/learn/data/topics/request-routing-load-balancing.jsx`; `src/learn/components/lesson-labs/RequestRoutingShared.jsx`, `RequestRoutingDrawings.jsx`, `RequestRoutingLabs.jsx`, `request-routing.css`; `src/learn/data/request-routing-models.js`; `public/learn-code/request-routing/` (six programmes, their saved stdout, three proxy configuration fragments, README.md, data-provenance.md).

### Material findings

1. **Programme results.** Every number in the lesson now comes from a programme that runs here (Python 3.12.8, standard library only) and whose stdout is saved beside it and shown on the page by fetching the saved file. The comparison is one programme, `routing_sim.py`: a real prefix model (12 system prompts, 3 resident per instance, LRU), five policies including a cost-aware rule whose service estimate depends on whether the prompt is resident on *that* instance (the bug that made the old cost-aware rule identical to JSQ is named in the prose). `hashlib.xxh64`, the length-bucket "prefix" and the unused helpers are gone. One meaning per symbol: the mix in section 3 is "30% long" throughout. The page's labs run the same models in JavaScript; `verify-models.mjs` (this folder) compares hash values, 9 ring settings, bounded loads, 9 supermarket runs and 30 pool runs with the Python programmes: all identical (`model-parity.json`). The cost-aware backlog sum was reordered in both languages so floating-point association matches.
2. **Mathematics.** Section 3 recomputes the mix: E[S] = 3.35 s, C_s = 1.300, factor 1.344, M/G/1 wait 18.0 s versus 13.4 s (printed by `routing_basics.py`). The formula is named Pollaczek–Khinchine (single server, Poisson arrivals); Kingman and the multi-server Allen–Cunneen approximation are named separately (also closes minor 2). Section 5 separates the static balls-into-bins result (Azar, Broder, Karlin, Upfal: ln ln n / ln d + Θ(1)), the dynamic supermarket model (Mitzenmacher 2001, Lemma 2 fixed point s_i = λ^((d^i−1)/(d−1)), checked in the paper's text) and JSQ (Winston 1977, read at abstract level). The old practice 3 conflation is now practice 3's diagnostic question.
3. **Library and configuration claims.** NGINX uses `hash $http_x_prefix_key consistent;` (doc and source checked: ketama, 160 CRC32 points per weight unit); the Lua admission script is removed. Envoy fragment has a route `hash_policy` and the prose says why it is required. HAProxy fragment uses `hash-type consistent` + `hash-balance-factor` (manual 3.0 checked). The configs could not be validated (no nginx/haproxy/envoy binaries; no installs allowed); the page and README say so and give the validation commands. Health endpoints: vLLM documents `/health` (liveness) and `/health_generate` (readiness); TGI claims removed. Redis Cluster: practice 4 now states it uses 16,384 hash slots, not a ring.
4. **vLLM Router.** Bloom filters and the "25% versus round-robin" claim are removed. Section 9 states the documented policies and the measured setting (Llama 3.1 8B, 8P/8D pods: ~25% over llm-d, ~2× the Kubernetes balancer), plus SGLang Model Gateway, Dynamo's KV router cost function and the Gateway API Inference Extension, each from its page read 8 Dec 2026. The unsourced "30–60% of prefill wasted" and Ray Serve claims are removed.
5. **Practice.** Seven tasks, each with a separate Hint and Worked solution disclosure, all with new numbers or settings: variability of a different mix; RR versus counting versus work (new queues); supermarket formula at λ = 0.72 (the lab's λ slider is 0.50–0.95 in 0.05 steps, so 0.72 is unreachable) with the JSQ conflation as the diagnostic part; virtual nodes for 30 instances (lab is 4→5 only) with the Redis correction; dashboard diagnosis (changed numbers); mixed-traffic design with criteria; and an implementation task (bounded loads, 6→7 instances, 32 points, c = 1.10, `doc-` keys) whose numbers appear only in its solution and are not computed by any shipped programme.
6. **Invented data.** The heatmaps, step trace and its numbers are removed. Every quantitative drawing is either a constructed example with its arithmetic in the caption (pool, count versus work, bounded walk, drain timeline) or a simulation the page runs (three labs), labelled as such; the pool model's constants are labelled "not measured on a GPU" on the page and in data-provenance.md.
7. **Sideways overflow.** Display equations live in a labelled keyboard-focusable local scroller (corrected after closure round 1: at 390/32 six displays scroll inside their scrollers, widest 769 px in a 350 px column, and one scrolls by 9 px at 768/32 and 1280/32; the page itself never scrolls sideways). Measured: document overflow 0 at 390/768/1280 with 32 px and 16 px default fonts; no element outside the viewport except KaTeX's hidden MathML and its clipped sqrt SVG.
8. **Text below 12 px.** All drawings use 14-unit labels with a narrow composition chosen when the label would render below 12 px; smallest rendered SVG label is 12.0–12.6 px at 390/32, 12.5 at 768/32, 13.7 at 1280/32 (see Verification).
9. **Code file names.** Every block is a named file fetched from `public/learn-code/request-routing/` (`routing_basics.py`, `choices_sim.py`, `hash_ring.py`, `ketama_bridge.py`, `routing_sim.py`, their `.stdout.txt`, and `configs/*.conf|cfg|yaml`).
10. **Colour.** Following the inference visual vocabulary: blue/cyan/amber/violet/rose bound to instance identity in the layers, count-versus-work, bounded-walk, ring and drain drawings, and to system-prompt identity in the pool and affinity drawings (each caption/lead says which). Policies in the choices lab have their own labelled hues; overload is rose with a text label. No green.
11. **Unlabelled category plot.** Replaced by labelled per-policy bars (hit rate and log-scale P99 with every value printed) in the affinity lab.

### Diagram gaps

1. Pool anatomy (`RrPool`, section 2): queues as work bars, resident prompts as coloured blocks, finish times and the four policies' choices (all different).
2. Consistent-hash ring (`RrRingLab`, section 6): arcs by owner, 48 key dots, one traced clockwise walk; points-per-instance and "E joins" controls with moved keys outlined; readout gives ring versus modulo movement and peak/mean over 10,000 keys.
3. Affinity versus balance lab (`RrAffinityLab`, section 8): popular-prompt share, bound c and arrival rate; per-instance busy share, request share, resident prompts and popular-prompt service count; live hit rate, P50, P99 and all-policy comparison.
4. Power of two choices (`RrTwoChoices` + `RrChoicesLab`, section 5): sampling picture; lab compares random, two choices and JSQ tail fractions against the large-n formula as n and λ vary.
5. Count versus work (`RrCountWork`, section 4): time bars with new numbers (6.0+5.0 versus four short), distinct from the queueing lesson's example, which is linked.
6. Health check and drain timeline (`RrDrainTimeline`, section 10): probes, stale window, mark-down, last stream, grace-period stop. Plus a new composition drawing for the four routing layers (`RrLayers`, section 1).

### Minor findings

1. Process notes ("verified as of April 2026", "Accessed April 2026") removed; references carry their read date once.
2. See material 2.
3. NAT caveat now stated where IP hashing is introduced (section 1).
4. The ring-position step trace is removed.
5. The opening describes the three labs that exist.

### Removed on purpose

The decision matrix, the "what scales" paragraphs (Bloom-filter staleness, heartbeat counts) and the gRPC head-of-line section were removed or folded: the first was a 0/1 grid; the second rested on the incorrect vLLM description; the useful point of the third (count connections versus long streams) survives in section 10's list. All eight old failure modes survive in section 10 (pinning to a dead instance, hot keys, retry amplification, health checks, NAT, stale tables, long streams, unbounded queues). The five old scenario prompts survive in changed form as practices 2–6.

### Verification (author, 2026-12-08)

- Programmes: all five run with Python 3.12.8 (`-B`, standard library only); saved stdout is byte output of those runs. `node verify-models.mjs` → all JavaScript models match the Python programmes (`model-parity.json`).
- Every number in prose and captions was recomputed from those programmes or the models (including the lab-walkthrough claims at rate 2, popular share 0 and c = 1.00/2.00, and practice solutions).
- `node scripts/find-jsx-comma-text.mjs` on the four changed .jsx files: clean. `npm run check:repository` and `check:content`: pass. `check:site-build` not run (it checks the shared `dist/`, which this author must not build).
- Production build to `dist-fix-routing`, preview on 7167, Edge with real 16 px and 32 px default fonts at 390, 768 and 1280 (`evidence/check.cjs`, `evidence/check-fn.cjs`; results `evidence/report-32.json`, `report-16.json`): document overflow 0 everywhere; no SVG label overlap, label outside its drawing, stroke through a label or later fill over a label; smallest SVG label 12.0 px (390/32), 12.5 px (768/32), 13.0 px (16 px font); no raw TeX, `undefined`, `NaN` or `null`; no process words; no console errors. Lab sweep at 32 px across 390/768/1280: choices lab 6 n × 4 λ, ring lab all 8 states, affinity lab 6 rates × 4 shares × 3 bounds × 5 policies: no label, overlap, outside or width issue. Control distance measured by operating each control and diffing the drawings/readouts it changes: largest gap 691 px at 390/32 (limit 844), 498 at 768 and 1280.
- The select's longest option fits its box at 390/768/1280; all 13 code blocks load and carry learner file names; no `-example-NN` names.
- Leak check (`evidence/leak.cjs`, `leak.json`): every practice answer and setup value against the body outside practice, drawing labels, saved programme files and lab readouts over 20 n × 10 λ, 8 ring states and 4 × 5 × 6 × 5 affinity states. 14 hits, all coincidental numbers in unrelated quantities (for example a lab mean time of 1.92, generic 30%/70%); no practice setup or answer is reproduced.
- Looked at every drawing and lab at 390 and 1280 (32 px); kept three screenshots in `evidence/`.

Open: independent review of this rewrite; configuration fragments remain unvalidated (no binaries here); a topic note for the autoscaling lesson was not needed (its link is in the readiness section).

## Closure (round 1, 2026-12-08)

Independent closure reviewer (did not write the rewrite). Served build `dist-review220` on :4795, build start 20:31:20; every topic source (topic file, four lab/drawing/CSS files, `request-routing-models.js`, all of `public/learn-code/request-routing/`) was last modified 19:44–20:14, so the build contains them; the served `learn-code` files are byte-identical to `public/`. Judged against the whole current standard (lesson-authoring skill, review reference items 15–16, closure bar), not only the original findings.

**Verdict: not accepted — two blocking items, both small.** Everything else in the original review is closed.

### Blocking

1. **Pool drawing says "Left/Right" where the panels are stacked (section 2).** At 390 px (32 px and 16 px fonts) `RrPool` uses its narrow composition and draws each instance's resident prompts *below* its queue, but the caption says "Left: its queue … Right: the three system prompts" and the prose before it says "On the right, each instance holds …". Fix: name the parts by what they are ("Each row: the instance's queue … and, beside or below it, the three system prompts …"; prose "Next to each queue, each instance holds …"). Evidence `scratchpad/closure/rrl/shots/el1-390-32.png`.
2. **Bounded-walk labels below 12 px at 390.** `RrBoundedWalk` (380-unit viewBox, no narrow composition) renders its 13-unit labels ("5 of 5, full", "3 of 5", "clockwise →", …) at **11.97 CSS px** at 390 px with both the 32 px and the 16 px default font (the record's "smallest 12.0" is this value rounded). Fix: 14-unit labels in this drawing, or a viewBox no wider than 13 × 350 / 12 ≈ 379, or a narrow composition; re-measure ≥ 12.0.

### Minor (do not block; coordinator fixes or records)

- Practice 7 solution says the plain six-instance ratio is **1.279**; the run with the shipped `peak_to_mean` and `.3f` prints **1.278** (2,557 keys against a mean of 2,000 = 1.2785 exactly, which binary floating point rounds down). Since the solution says "a Python 3.12 run gives these values", write 1.278 or "1.2785 (2,557 against a mean of 2,000)". All other practice-7 numbers reproduce exactly (1.361, 12.9 %, all moved keys to G, caps 2,200/1,886, 1.100/1.100, 16.0 %).
- Section 8, first walkthrough paragraph: "all four overload" for round robin and fewest requests at the default state; the lab marks three of four instances overloaded (round robin instance C is 96.0 % busy, under the 97 % mark). Say "three or four instances run near 100 % busy" or similar.
- Section 8, last paragraph: "the pool collapses at a rate that affinity-aware policies handle" — at 10 % on P0, prefix hash (affinity-aware) has P99 173.7 s and P50 38.6 s. Name bounded hash and least finish time.
- `configs/haproxy-bounded-hash.cfg` probes `GET /health` while section 10 says vLLM recommends `/health_generate` for readiness; either probe `/health_generate` or say in the fragment's comment why `/health` is used.
- Display equations: the record says none is wider than the column; at 390/32 six KaTeX displays scroll inside their labelled scrollers (widest 769 px in a 350 px column), and one display scrolls by 9 px at 1280/32 and 768/32. Page overflow is 0 everywhere and these are the known shared KaTeX follow-up, so correct the record rather than the page.
- Choices-lab key "dashed, hollow: large-n formula" wraps at the hyphen ("large-/n") at 390/32; a non-breaking hyphen would keep "large‑n" together.
- Bounded-walk drawing: the solid white segment from the new request to A is so short (about 11°) that it reads as a stray dash rather than the start of the walk; consider starting the key further before A.
- The shared downloads list at the end shows "Download envoy-ring-hash.yaml" but bare "configs/nginx-prefix-hash.conf" / "configs/haproxy-bounded-hash.cfg" descriptions (shared component; cosmetic).

### What was checked

- **Original findings 1–11, diagram gaps 1–6, minors 1–5:** all closed as the Corrections describe, verified on the page and in source. No `hashlib.xxh64`, no Lua, no Bloom filters, no invented heatmaps/step trace; every block has a learner file name (no `-example-NN`); no green/olive; the four-policy plot is replaced by labelled per-policy bars.
- **Programmes:** all five rerun here (Python 3.12.8, `-B`, offline): stdout byte-identical to every saved `.stdout.txt`. Python and JS models agree: my own parity run (`scratchpad/closure/rrl/parity.mjs`) compared 43 affinity-lab settings × 5 policies (random rates/shares/bounds plus all four corners) and 9 choices-lab (n, λ) pairs × 3 policies: 1,371 comparisons, 0 mismatches. Ring-lab readouts at 1/4/16/64 points equal `hash_ring.py` (7.5/18.1/16.7/19.7 %, 80.4 %, 2.129/1.496/1.179/1.174).
- **Every number in prose/captions recomputed:** section 3 mix (3.35, 1.300, 1.344, 18.01 vs 13.40), pool finish times (4.4/4.3/5.1/2.1), count-vs-work (12.2/3.8), choices claims (s₆ 0.483, two-choices s₆ 0.0028 < 1/300, λ = 0.5 mean times 1.961/1.256/0.998), ring claims (7.5 %, 2.129, 1.174, 1.046, 640 points ≈ 10 comparisons), bounded c = 1.25 (1.179 → 1.250, 20.7 % vs 16.7 %), affinity claims (91 %, 63 %, rate 2, share 0 still overloads, c = 1.00 → 59.0 %, c = 2.00 → 83.6 % with 39.5 % on one instance, tail shortest between: P99 29.3/9.8–12.3/15.3 s; bounded spills P0 mainly to A), retry 1.111/1.875/3.439, 500 × 2 s ≈ 16.7 min, drain timeline (fails at 10/12/14 → down at 14, stale 5 s ≤ 6 s bound, 9 + 30 = 39), bounded walk (15 + 1 = 16, ⌈1.25 × 4⌉ = 5).
- **Practice:** all seven solutions recomputed (1: 1.92, 1.583, 1.753, 7.86 vs 4.48; 2: 12.0/10.0/4.2; 3: 0.373, 0.269, 0.100, 0.0072, 1.67 vs 3.57; 4: 3.2 %, 240/3,840/61,440 points ≈ 2/30/480 KB, ≈ 8/12/16 comparisons; 7 as above). Leak check: no answer or setup phrase in the body, captions, drawing labels, programmes or saved outputs; λ = 0.72 is not a slider step; the ring lab only does 4 → 5; no programme uses `doc-` keys, 6 → 7 instances or c = 1.10.
- **Research claims (fetched 2026-12-08):** vLLM docs list `/health` (liveness) and `/health_generate` (readiness, recommended for readiness probes) — correct. SGLang Model Gateway `cache_aware` builds its radix tree from KV-cache events workers publish and falls back to `power_of_two` — correct. vLLM Router blog: 13 Dec 2025, Rust, derived from a fork of the SGLang gateway, policies consistent hashing/PoT/round robin/random, Llama 3.1 8B 8P/8D: 25 % over llm-d, 100 % over K8s native — correct. Dynamo 1.0.2: `cost = overlap_score_weight * prefill_blocks + decode_blocks`, lowest chosen — correct. Envoy: least request samples 2 by default, ring hash needs a routing hash value, Maglev table 65,537 and ≈ double the keys move on host removal — correct. Mitzenmacher Lemma 2 / Theorem 1 sum, Azar et al., Karger et al., MTZ cap and O(1/ε²), HAProxy hash-balance-factor and `balance hdr` fallback, NGINX `hash … consistent` (160 points per weight) checked against my knowledge of the sources (the HAProxy manual page is too large to fetch whole).
- **Browser (Edge, real 32 px default font at 390/768/1280; 16 px at 390 and 1280), direct load:** document overflow 0 at every size; no console errors; no raw TeX, `undefined`, `NaN`, `null`, `Infinity`; no process words; no run-ons; all lesson links resolve to manifest ids, and "queueing lesson's section 13" exists and covers routing by remaining work. Label checks (overlap, outside, stroke through label, later fill over label, size) on all ten drawings: clean except blocking item 2. Lab sweeps at all three 32 px widths: choices lab every n × every λ (200 states), ring lab all 8 states, affinity lab every rate × every share for all five policies plus every bound step for bounded hash at 7 settings (690 states): no issue. A full model sweep in Node of all 2,310 rate × share × bound settings (2,750 runs) found no non-finite value; the longest instance label is "100% busy · 79% of requests · overloaded". Initial states match their controls (100/0.90; 4 points, A–D; bounded hash, 50 %, 1.25, 3.00).
- **Control distance (gap to nearest edge of each changed drawing/readout/key):** max 393 (choices), 423 (ring), 691 (affinity) at 390/32 (limit 844); 267/258/459 at 768 and 1280/32 (limits 1024/900).
- **Looked at** every drawing and lab at 390/32, 768/32, 1280/32 and 1280/16 (`scratchpad/closure/rrl/shots/`). CSS braces balanced (`request-routing.css` 33/33, `lesson-flow.css` 31/31). `find-jsx-comma-text.mjs` clean on the four .jsx files.
- **Ledger proposal:** all 22 raw-byte SHA-256 hashes in `ledger-row-proposal.json` recomputed: all match; revision 1, no `previousRevisions`.

Evidence: `scratchpad/closure/rrl/` (`report-{390,768,1280}-32.json`, `report-{390,1280}-16.json`, `parity.mjs`/`parity.py`, `allstates.mjs`, `run/` reruns and `p7.py`, `shots/`).

### Corrections after closure round 1 (author, 2026-12-08)

- Blocking 1: `RrPool` caption now says "first its queue … then, beside or below the queue, the three system prompts"; section 2 prose says "Next to each queue, the drawing shows …". No left/right wording remains in the topic.
- Blocking 2: `RrBoundedWalk` labels are now 14 units (the 13-unit class removed); re-measured unrounded (see below).
- Practice 7: "1.2785 (2,557 keys against a mean of 2,000; the programme's three-decimal format prints 1.278)".
- Section 8: "three or four instances run at about 100% busy and their queues grow all run"; the 10 % paragraph now names bounded hashing and least finish time (P99 under 20 s) and says plain prefix hashing does not (173.7 s).
- `configs/haproxy-bounded-hash.cfg` probes `GET /health_generate`, with a comment on why.
- Record of display equations corrected (finding 7 above).
- Choices-lab key uses a non-breaking hyphen in "large‑n".
- Bounded walk: A moved to −45°, the key to −100°, so the solid start of the walk spans 55° before A; the "new request" label sits to the right of the key; caption names the solid white walk.
- Download labels: the shared download list took its label from the block `title`, which included `configs/`; titles are now the bare file names (fixed in the topic file, no shared change).
- Re-verified on a fresh build (dist-fix-routing, :7167), Edge real fonts: unrounded smallest SVG label in `RrBoundedWalk` 12.895 px at 390 (32 px and 16 px fonts), 25.466 at 768/32, 28 at 1280/32, 14 at 1280/16; every drawing ≥ 12.48 px. Page overflow 0; no label/stroke/fill/outside issues; no console errors; no process words; lab sweep at 390/768/1280 (32 px) clean; largest control gap 691 px at 390/32. Looked at the bounded walk and pool at 390. `evidence/report-32.json`, `report-16.json` updated; ledger proposal re-hashed.

## Closure recheck (round 2, 2026-12-08)

Same independent closure reviewer. Server :4796, `dist-review222`, build start 21:16:30. The topic sources were last changed at 21:04:32 or earlier, so the build contains them. The served `learn-code` files are byte-identical to `public/`. Scope: the two round-1 blockers, the eight minors, and regressions.

**Verdict: not accepted. One blocking item, newly found (my miss in round 1). Both round-1 blockers and all eight minors are closed.**

### Blocking

1. **`routing_common.py` cannot be obtained from the page.** `choices_sim.py`, `hash_ring.py` and `routing_sim.py` import it, and practice 7 says "Copy `hash_ring.py` and its `routing_common.py`". However, the page only names the file in `<code>`. It has no code block, no link, and no entry in the "Code & supporting files" download list (checked on the rendered page at :4796). The list does include README.md, data-provenance.md, the configs and the other programmes. A learner who downloads a programme from the page gets an `ImportError`, and so cannot do practice 7 as written. The file is served at `/learn-code/request-routing/routing_common.py`. Fix: make it reachable. Either show it as a `Program` block (for example, at the start of section 5 or before `hash_ring.py`), or make it a `download` link in the "Runnable files" paragraph so that the shared list picks it up. Then check it appears in the downloads list. I raise it now rather than as a minor because it leaves the shipped programmes broken for a learner.

### Round-1 items

- **Blocker 1 (pool left/right): closed.** The caption now says "first its queue … then, beside or below the queue, …", and the section 2 prose says "Next to each queue, the drawing shows …". I looked at the drawing at 390/32 (narrow layout, prompts below) and at 1280 (prompts beside); the wording fits both. No "left"/"right" wording remains in the topic prose or captions; the only remaining uses are layout identifiers in code.
- **Blocker 2 (bounded-walk labels): closed.** The labels are now 14 units. The smallest label in the drawing is above 12 px: the page-wide minimum is 12.64 px at 390 (32 px and 16 px fonts), and that minimum is in the count-versus-work drawing, not the bounded walk. It is 12.48 at 768/32, 13.72 at 1280/32 and 13 at 1280/16. Geometry: A is at −45°, the key at −100°, and the D arc now ends at 315° = −45°. The key lies between D (230°) and A, so A is its owner, and the solid walk is now clearly visible (looked at 390/32 and 1280/16). The "new request" label sits clear of the key and the A bar, and the label checks are clean.
- **Practice 7:** now "1.2785 (2,557 keys against a mean of 2,000; … prints 1.278)". This matches my run.
- **Section 8:** "three or four instances run at about 100% busy" is true (round robin 96.0–99.4 %, fewest requests 97.8–99.4 %). The 10 % paragraph's claims are also correct: bounded 19.46 s, least finish time 18.84 s (both under 20 s), prefix hash 173.69 s.
- **HAProxy fragment:** now probes `GET /health_generate`, and its comment explains why. This is consistent with section 10 and the vLLM docs.
- **Display-equation record:** corrected. Measured again: overflow 0; the KaTeX displays scroll inside their labelled scrollers. These are unchanged and are the known shared follow-up.
- **"large‑n":** uses a non-breaking hyphen and now wraps as a whole word at 390/32 (looked).
- **Download labels:** the configs now show bare file names in the list.

### Regression check

Direct load, real 32 px font at 390, 768 and 1280, plus 16 px at 390 and 1280:
- document overflow 0;
- no console errors;
- no label overlap, outside-label, stroke-through or later-fill issues in any of the ten drawings;
- no raw TeX, `undefined`, `NaN` or `null`;
- no process words.

Control gaps are unchanged: largest 691 px at 390/32 (limit 844) and 459 px at 768 and 1280. Lab sweeps were not repeated: the lab models and drawing geometry are unchanged, and only the key's hyphen changed in `RequestRoutingLabs.jsx`. The models file is unchanged since round 1, so the round-1 parity results and programme reruns still stand.

**Ledger proposal:** I recomputed all 22 raw-byte SHA-256 hashes in `ledger-row-proposal.json`; all match. It is revision 1, with no `previousRevisions`.

Evidence: `scratchpad/closure/rrl/r2/` (`report-{390,768,1280}-32.json`, `report-{390,1280}-16.json`, `shots/`), plus `dl.cjs` for the rendered downloads list.
- Closure recheck round 2: section 5 now shows `routing_common.py` as a named, downloadable Program block (with a lead sentence) before `choices_sim.py`, the first programme that imports it; the rendered "Code & supporting files" list includes `routing_common.py`. Rebuilt and re-checked at 390/768/1280 (32 px): page overflow 0, no label/fill/stroke issues, no console errors, no process words, largest control gap 691 px. Ledger proposal re-hashed (topic file changed).

## Closure recheck (round 3, 2026-12-08)

Same independent closure reviewer. Server :4797, `dist-review223`, build start 21:33:47. Only the topic file changed (21:27:17), so the build contains it.

**Verdict: ACCEPT.** No blocking items remain.

- **Round-2 blocker (routing_common.py): closed.**
  - Section 5 now has a sentence introducing `routing_common.py` and a named code block (52 lines) just before `choices_sim.py`; it renders at 390/32.
  - The rendered "Code & supporting files" list has a `routing_common.py` entry (`<a href="/learn-code/request-routing/routing_common.py" download="routing_common.py">`).
  - Clicking it in Edge downloads a file named `routing_common.py`. That file is byte-identical to `public/learn-code/request-routing/routing_common.py`, and so are the copies in `dist-review223` and on :4797.
- **Regressions: none.**
  - Direct load at 390/32 and 1280/16: document overflow 0 and no console errors.
  - All ten drawings pass the label checks (smallest label 12.64 px at 390, 13 px at 1280/16).
  - No raw TeX, `undefined`, `NaN` or `null`, and no process words.
  - Largest control gaps are unchanged: 393/423/691 px at 390/32.
  - `find-jsx-comma-text.mjs` is clean.
- **Ledger proposal:** all 22 raw-byte SHA-256 hashes in `ledger-row-proposal.json` recomputed. All match, including the new topic file and `routing_common.py`.
- **Minor, does not block:** the new sentence says "The lab in this page uses the same recipes"; the page has three labs ("The labs on this page …").

Evidence: `scratchpad/closure/rrl/r3/` (`report-390-32.json`, `report-1280-16.json`, `dl-routing_common.py`), produced by `dl3.cjs`.
