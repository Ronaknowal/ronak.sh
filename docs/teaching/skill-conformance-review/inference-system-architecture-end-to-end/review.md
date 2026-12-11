# Inference System Architecture (End-to-End) — skill-conformance review

Reviewed: 2026-12-08, source as of commit 472a8301 (no working-tree changes to this topic; the topic file last changed in 42b9cbba, 2026-09-28, and was first written in 5262a458, 2026-04-21). Reviewer: independent.
Verdict: material improvements — **FULL rewrite required**

## Scope and status

- Source: `src/learn/data/topics/inference-system-architecture.jsx` (single hand-written file, sha256 `4a958288…`). It imports only the old shared primitives (`Prose`, `CodeBlock`, `Callout`, `MathBlock`, `TokenStream`, `StepTrace`, `Heatmap`, `Plot`). There is no manuscript, generator, lab component, CSS file, programme bundle, saved evidence or claim ledger for this topic.
- **No ledger row.** `docs/teaching/lesson-delivery-progress.json` has no row for this topic, and `build-curriculum-inventory.mjs` reports content and implementation `not-started`, design `individual-design-required`. `docs/teaching/llm-architecture-training/inference-serving-scope.json` stops before this topic. The fix must therefore produce a first `ledger-row-proposal.json` in this folder at **revision 1, with no `previousRevisions`**, plus the delivery record it names.
- The lesson predates the current standard (April 2026 "flagship" template: why / intuition / math / from-scratch / production / visual walkthrough / decision matrix / scales / failure modes / sources / self-check). I judged it against the whole current standard, not only for defects.

### Why a full rewrite, not targeted fixes

Missing against the current standard (each is a required element, not polish):

1. **Labs: none.** The only interactive element is one `StepTrace` stepper of text chips. No live investigation of the architecture (for example latency budget per tier, queueing at the gateway, retry/back-off, availability composition).
2. **Foundational drawing: none.** The basic object — the serving stack with its tiers, hot path, cold paths and one traced request — is never drawn (see Diagram gaps).
3. **Practice in the current form: none.** The five exercises print their full answers in visible `Callout` boxes beside the prompts. No hints, no solution disclosures, no changed-input implementation task.
4. **Programmes: none in the current form.** Code blocks are unnamed snippets (rendered as `inference-system-architecture-end-to-end-example-01.py` … `-06.txt`), there is no learner bundle, no library/tool route (FastAPI/asyncio server, Envoy/NGINX, `prometheus_client`, vLLM's OpenAI server) and no bridge from scratch to library.
5. **Research basis: none.** No research record, no claim ledger, no canonical-treatment coverage check. Several citations and product claims are wrong or unsupported (finding 3).
6. **Required sections missing:** further learning (annotated alternatives), technical references in the shared ending, readiness/next step, recap. The only shared ending is `practice`. No links to any earlier lesson (0 links in the file), although the module has already taught queueing theory, KV cache management, continuous batching, prefix caching and inference engines.
7. **Reading-flow form:** section headings are the old template ("Mathematical foundation", "Visual walkthrough", "Decision matrix"); figures come in a separate "Visual walkthrough" section long after the prose they illustrate; the decision matrix is a text table inside a code block.

Retain from the old version: the hot-path/cold-path distinction, the tier list, TTFT/TPOT split, availability composition, the failure-mode catalogue (cascades, thundering herd on restart, stale affinity, slow-client back-pressure, retry storms) and the five scenario prompts, after correction.

Scoping note for the rewrite: later siblings already own several tiers (`caching-strategies-semantic-exact-kv-cache-sharing`, `multi-model-serving-model-routing`, `rate-limiting-quota-management-fairness`, `guardrails-input-output-filtering-safety-layers`, and the next three topics in this batch). This lesson should be the map that links them, not a second full treatment of each.

## Material findings

1. [A] **False and unsupported numbers in the body.**
   - §3 availability: `0.999^8 ≈ 0.992` "corresponds to about 63 hours of downtime per year". Recomputed with Python `-B`: (1 − 0.999⁸) × 8760 = **69.8 h**. Fix the number.
   - §3 "`L_prefill` is compute-bound and scales linearly with prompt length: a 10,000-token prompt takes roughly 10× as long". Linear only while the weight matmuls dominate; attention adds an n² term that dominates at long context. State the condition.
   - §3 "TPOT … is relatively constant regardless of load" contradicts the next sentence ("When a system is under load, TPOT degrades"). Say how batch size changes TPOT.
   - §8 "doubling batch size roughly halves per-request cost" holds only in the memory-bound decode regime; state it.
   - §6 heatmap caption says values are "normalized to the short-chat baseline", but every column sums to 1.00 (they are fractions of each request's latency). The prose then says "for short requests, network and queue dominate", while the drawn short column has prefill 0.25 and decode 0.25 as its largest cells (network 0.15, queue 0.10). The values have no source.
   - §6 P99-vs-RPS plot: "derived from queueing theory (M/M/k model) applied to realistic serving parameters" — no model, parameters or programme produces these points; the multi-tier curve is invented. This breaks "never invent benchmark points".
   - Exercise 4 solution: "costs ~5× less when served from cache (… roughly 10% of full input token price)" is self-contradictory (10% is 10×), ignores the cache-write premium and TTL, and "Claude claude-sonnet-4-5" is a typo of a model ID.
   - Exercise 1 counts the 68 ms network latency once in both TTFT and end-to-end although the prompt says "68 ms each way"; state the convention or count both directions.
   - Fix: recompute every number with a script that reads them, delete or replace invented plots with a model the page runs, and keep each condition next to its claim.
2. [A] **Product internals stated from memory or speculation.** §5 asserts OpenAI's stack and timeout handling, "Anthropic also operates what appears to be a disaggregated prefill-decode architecture … described in their engineering posts", Anthropic cache-hit metadata "in the response headers" (it is returned in the response body `usage` fields), "Free, Build, Scale, Custom" rate-limit tiers (out of date), Azure PTUs "provisioned in 100-unit increments" (minimums and increments vary by model and deployment type), and Together AI cold-start of "30–60 seconds". None is cited to a page that says it. Fix: describe only documented behaviour with a dated reference, or present the stack as a generic reference architecture; remove "inferred architecture" sections.
3. [A] **Wrong citations.** Sarathi-Serve is attributed to "Nikhil Bhatt, Yifan Chen, et al." (the authors are Agrawal, Kedia, Panwar, Mohan, Kwatra, Gulavani, Tumanov and Ramjee). Orca is given as "USENIX ATC 2022" (it appeared at OSDI 2022). The vLLM paper is said to describe "the multi-tier serving stack" in its section 3 (that section is about KV memory in serving, not a multi-tier stack). Fix: correct each and check every remaining citation against the paper.
4. [B/D] **Practice answers are printed in the body.** All five exercises show their answers in open `Callout` boxes directly under the prompt (exercises 1, 2, 4 with full arithmetic). There are no hints and no disclosures, so nothing can be attempted first. Fix: rewrite the practice with changed numbers and contexts, separate hint and solution disclosures, and at least one changed-input implementation task (for example extend the retrying gateway with jittered back-off and a circuit breaker and reproduce a given trace).
5. [B] **Author/process claims reach the learner.** §4 opens "Every piece of code in this section was tested against Python 3.11 and the outputs shown in comments are the actual outputs, verbatim". Block 1's output is elided with "… (all 6 succeed …)", so it is not verbatim. Block 3's comment says "all expected values verified". I re-ran all five Python blocks (Python 3.12.8): they run and their printed lines match, but the sentences are process claims. Fix: remove them; state run conditions in the file index instead.
6. [E] **Page-level sideways overflow from display equations.** With a real 32 px default font the page scrolls sideways by 668 px at 390 and 309 px at 768 (`report-32` in scratch): the KaTeX blocks in §3 (`L_e2e = …`, TTFT, throughput) have no wrapper scroller and no line breaks. With the normal 16 px font the page still scrolls sideways by 150 px at 390 (the TTFT equation); 1280/16 px has no overflow. Fix: break the equations into stacked lines at narrow widths or give each display a labelled local scroller.
7. [E] **Text below 12 px at every font size.** The shared old primitives use fixed pixel sizes that ignore the reader's text size (KaTeX sub- and superscripts also render at 9–11 px with the 16 px font): `StepTrace` title 10 px, step counter and Prev/Next 11 px; `Heatmap` title, row/column labels and cell values 10 px; `TokenStream` caption 10 px. Measured at 1280 and 390 with both 16 px and 32 px default fonts. Fix: the rewritten figures must use em-based sizes with a 12 px floor.
8. [E] **Unnamed code blocks.** All six code blocks have no `filename`, so the reader labels and downloads them `inference-system-architecture-end-to-end-example-01.py` … `-06.txt` (internal names). The sixth is a decision table typeset as code. Fix: give every block a learner-facing file name; render the decision matrix as an HTML table.
9. [C] **Colour.** `TokenStream` chips use green (`#4ade80` "Bearer token", `#34d399` load balancer) and the §6 plot draws the two-tier series in green, against the module vocabulary (no green/olive decoration; hue bound to identity). Colours in the stepper change meaning per step (gold = worker, red = safety, blue = edge and streaming relay). Fix: one identity colour per tier, declared once, reused in every view.
10. [C] **The figures are formatted text, not drawings.** The "full request lifecycle" is ten steps of word chips joined by "→" inside a bordered card with a banner title (failure mode 15 and "no card chrome"). The heatmap is a table of invented fractions, and the plot is invented. Nothing shows a request moving through boxes, a queue, a time line or a failure.
11. [B] **Terms before teaching / no prerequisites.** KV cache, prefill, decode, continuous batching, prefix cache, M/M/k, SSE, back-pressure, PTU, COGS, circuit breaker, CAS and RTO are used without explanation or links, although the module already teaches several of them. The opening says "The lesson introduces its prerequisites where they are needed", which it does not.

## Diagram and illustration gaps

1. **The serving stack itself (core object).** Currently: ten text-chip steps. Proposed drawing: one inline architecture diagram before §2's walk-through — client, edge, gateway (auth / validate / quota), router, pool load balancer, two worker pools (each worker drawn with its scheduler, KV pool and GPU), input/output safety, streaming relay; hot path in solid amber arrows with numbered hops, cold paths (quota ledger, health view, log bus, billing) dashed. Label each tier with its one job.
2. **One traced request with a time line.** Currently: prose plus an equation. Proposed: a horizontal time line for one concrete request (e.g. 1,200-token prompt, 150 output tokens) with stacked segments network → gateway → queue → prefill → first token → decode ticks → last token, TTFT and TPOT bracketed, values computed by the page. A second row shows the same request under load (queue segment grows, decode ticks spread).
3. **Lab: latency budget and queueing.** Controls: arrival rate, number of workers, prompt length. The drawing is the time line above plus a queue at the gateway; the readout gives TTFT, TPOT and P99 from a model the page runs (reuse the queueing-theory lesson's model). Practice numbers must be unreachable.
4. **Availability composition.** Currently: one sentence and a formula. Proposed: tiers drawn in series with their availabilities, and the same tier drawn as a redundant pair in parallel, with the composite computed live.
5. **Cascade and retry storm.** Currently: prose (§9.1, §9.10). Proposed: a small loop diagram (slow worker → queue depth → client timeouts → retries → arrival rate) and a two-panel time plot of offered load with and without jittered back-off, from a simulation the lesson ships.
6. **Thundering herd and slow warm-up.** Currently: prose. Proposed: per-worker load bars over time after a restart, without and with capacity ramp.
7. **Streaming relay and slow clients.** Currently: prose. Proposed: decode loop → per-client buffers, one client's buffer filling, with the disconnect threshold marked.

## Minor findings

1. "Self-check exercises" heading and "Primary sources" section are the old ending names; use the shared ending roles.
2. The rate limiter is said to make "the implementation correct under arbitrary call patterns without any thread-safety complexity" — true only in a single-threaded event loop; say so.
3. `Histogram.p99` returns a bucket upper bound; call it an upper bound, not "approximate P99".
4. §1 claims all labs "have all independently converged on … the diagram in section 2"; unsupported generalisation.
5. The decision matrix row "Co-locate gateway+worker … (<10 RPS)" thresholds have no basis.
6. "Using the examples and labs" in the opening is generic; there are no labs.

## Verified clean

- `node scripts/find-jsx-comma-text.mjs` on the topic file: clean (exit 0).
- Rendered text scan (32 px, 1280/390/768): no raw TeX, no literal `undefined`/`null`/`Infinity`. The one "NaN" is prose about GPU faults.
- No console or page errors at any width. The stepper reaches both ends (10 steps) with nothing drawn outside its card.
- Python blocks 1–5 run under Python 3.12.8 and print what the comments show (block 1's elided lines aside). Exercise 2 arithmetic recomputes (0.9995^(1/6) = 0.999917; 4.38 h).
- The served chunk `dist-review217/assets/inference-system-architecture-BQoKp_v0.js` contains no local paths; the topic has no other served files.
- Tables: the heatmap table fits at 390 and 1280 (no sideways scroller); only `pre` code blocks scroll sideways.

- No topic CSS file exists (all styling is inline in the old primitives), so there is no brace balance to check; at 1280 with the normal 16 px font the page, steppers, heatmaps and plots are styled.

Evidence kept in this folder: `heatmap-fractions-390.png` (heatmap columns that sum to 1, contradicting its caption).

Scratch: `scratchpad/review/isa/` (code extraction and runs, `pass/report-32-*.json`, `pass16/`, screenshots).

## Corrections

Full rewrite, 8 December 2026 (author, not independent). Source: `src/learn/data/topics/inference-system-architecture.jsx` (rewritten whole), new topic components in `src/learn/components/lesson-labs/inference-architecture/` (`StackFigures.jsx`, `ArchitectureLabs.jsx`, `ArchitecturePrimitives.jsx`, `inference-architecture.css`), models in `src/learn/data/inference-architecture-models.js`, learner bundle `public/learn-code/inference-architecture/` (six programs, their verbatim `*-output.txt`, `README.md`, `data-provenance.md`). Delivery record with research record, claim ledger and ownership map: `docs/teaching/llm-architecture-training/inference-system-architecture-end-to-end/delivery.md`. Ledger proposal: `ledger-row-proposal.json` (revision 1, no previous revisions).

Scope decision kept from the review's scoping note: the lesson is the module map. Each tier is introduced only to its job and interface, and the prose links the owning lesson at that point (request routing, autoscaling, disaggregated prefill/decode, caching strategies, prefix caching, multi-model serving, rate limiting, guardrails, observability, streaming, cost economics, cost/TCO, edge/on-premise, multi-region; prerequisites KV cache, continuous batching, queueing theory, inference engines, with section anchors where a specific section is meant). Sibling files being rewritten in parallel (routing, autoscaling) were not touched; they are linked by route only.

### Why-full-rewrite items

1. Labs: four live labs, each with its question stated in the prose before it and controls directly under its drawing: load and queueing (arrival rate, workers, prompt length; pool slots + queue, TTFT split for alone/mean/P99, token spacing), availability (one worker's availability, replica count; series chain with a parallel pool), retry storm (outage length, attempts, lower-panel policy; two stacked offered-load plots from a seeded simulation), warm-up (ramp length; per-worker in-flight grids without and with a ramp).
2. Foundational drawing: section 1 opens with the stack map (client, edge, gateway, router + pool balancer, worker pool with scheduler/KV pool/GPU per worker, output path; numbered hot path, response lane, dashed cold-path services) before the walkthrough. Section 2 draws one traced request (per-stage waterfall to first token, then the whole response with token ticks).
3. Practice: nine tasks with changed numbers and contexts, separate hint and worked-solution disclosures; task 5 is a changed-input implementation (jittered back-off plus circuit breaker on a virtual clock) with exact trace to reproduce, solved code and both traces inside the solution only.
4. Programmes: `latency_budget.py`, `serving_stack.py` (from-scratch gateway/router/batching workers/relay, asyncio, virtual clock), `starlette_gateway.py` (library route: Starlette + httpx, imports the scratch TokenBucket; bridge table in section 5), `availability.py`, `retry_storm.py`, `warmup.py`. All ran locally (Python 3.12.8, Starlette 1.6.0, httpx 0.28.1); every shown output is the verbatim stdout file. vLLM's OpenAI server is linked to the inference-engines lesson (not run here: no install).
5. Research: delivery.md holds the claim ledger (each source read 8 December 2026) and the canonical-treatment coverage decisions (SRE chapters on cascading failures, overload and risk; Orca, vLLM, Sarathi-Serve, DistServe, Mooncake).
6. Shared ending: practice, further learning (annotated), technical references, readiness with next step (Request Routing & Load Balancing), plus a summary/recap section. Links to 18 earlier and sibling lessons (36 links in all).
7. Reading flow: headings are questions in teaching order; every figure comes before its walkthrough; the decision matrix is now an HTML table (section 10) plus prose with conditions.

### Material findings

1. Numbers: 0.999^8 now 0.99203 and 69.8 h (computed by `availability.py`). Prefill linearity stated with its condition (weight products dominate; attention's quadratic share at long context). TPOT is modelled as τ(b) = τ₀ + kb and the text explains how batching raises TPOT; the "doubling batch halves cost" claim is limited to the weight-read-dominated regime and linked to the cost lesson's roofline section. The invented heatmap and P99 plot are deleted; every quantitative drawing is produced by a model the page runs (`inference-architecture-models.js`), mirrored by the programs (parity: 448 load states, 435 storm states, 13 warm-up ramps, 30 availability states, 0 mismatches; script `scratchpad/fix-isa/parity.mjs`/`parity.py`). The caching practice (task 8) is recomputed with write premium and read rate and states the lifetime condition; the model-ID typo is gone. TTFT counts the network in both directions and the lesson says which clock it uses.
2. Product internals: the OpenAI/Anthropic/Azure/Together section is removed. Section 11 describes only published research systems with their papers; the one product behaviour kept (429 with retry-after, token bucket) cites Anthropic's rate-limit page as read on 8 December 2026.
3. Citations: Sarathi-Serve authors corrected (Agrawal, Kedia, Panwar, Mohan, Kwatra, Gulavani, Tumanov, Ramjee; OSDI 2024); Orca now OSDI 2022; vLLM cited only for paged KV memory. Each reference was opened and checked.
4. Practice answers are only inside solution disclosures. Leak check: `leak-check.py` in this folder compares every task's answers and distinctive setup values with the rendered body (practice removed, drawing labels and aria labels included), the text of every reachable lab state (every slider step × every choice) and every shipped program/output file. Result: 0 leaks for 56 needles across 3,707 sources (body with drawing and aria labels, 3,692 lab states, 14 bundle files). A first run found six coincidental number matches (for example a load-lab readout of 83% busy, a 2.13 s mean TTFT, a storm readout of 15,600 attempts); those practice numbers were changed anyway (tasks 2, 6, 7, 8, 9) and the check rerun on the rendered practice text.
5. Process claims removed. Run conditions are in the README and next to section 5's programs.
6. No page overflow: display equations are short, wrapped in a labelled local scroller as a fallback; measured page overflow 0 at 390/768/1280 with 16 and 32 px default fonts.
7. Text size: drawings are laid out in CSS pixels from the column width and the reader's font (labels 12.5–15 px), never shrunk by a viewBox. Sweep minimum label size result: no label below 12 px in any figure or any swept lab state.
8. Every code block has a learner-facing filename (programs, outputs, the practice solution and traces).
9. Colour: one identity hue per tier group, declared in `ArchitecturePrimitives.jsx` and reused in every view (edge/network blue, gateway amber, router and its queue violet with hatching for waiting, workers rose, output path cyan; cold path neutral dashed). No green/olive. Warm-up figure marks the cold worker by hatching, not a new hue.
10. Figures are drawings: boxes in space with numbered arrows, a waterfall time line, slot grids, series/parallel chain, a feedback loop with cut points, time-series plots, per-worker grids, bounded buffer cells.
11. Terms are taught or linked at first use (prefill, decode, KV pool, continuous batching, Little's law, Erlang C, SSE, back-pressure as bounded buffers, circuit breaker, error budget). PTU, COGS, CAS and RTO are no longer used.

### Diagram gaps

1. Serving stack: `StackMap` in section 1. 2. Traced request: `TracedRequest` in section 2 (static) and the TTFT/TPOT rows of the load lab (loaded). 3. Latency/queueing lab: `LoadLab` (Erlang C from the queueing lesson's model, restated; mean-field occupancy). 4. Availability: `AvailabilityLab`. 5. Cascade and retry storm: `CascadeLoop` (static loop with cut points) and `StormLab` (two-panel offered load, seeded simulation shipped as `retry_storm.py`). The simulation showed that jitter alone does not remove amplification (peak 306/s against 320/s at once) while a retry budget does (88/s) at the cost of visible failures; the prose says exactly that rather than the expected story. 6. Thundering herd: `WarmupLab`. 7. Streaming relay: `RelayBuffers` (static) tied to `serving_stack.py`'s slow client r6.

### Minor findings

1. Ending names now follow the shared roles (practice, further learning, technical references, readiness). 2. The token bucket's lazy refill is described as safe only in one event loop with no await between read and write. 3. The bucketed histogram code is gone (metrics are plain counters); no "approximate P99" claim remains. 4. The "all labs converged" claim is removed; the lesson says deployments package the same jobs differently. 5. The RPS thresholds in the decision matrix are removed; choices are stated by condition. 6. The opening's lab statement now describes the labs that exist.

### Content removed on purpose

Product-internals section (unsupported); heatmap and P99 plot (invented values); 4c three-tier model router code (model choice belongs to the multi-model lesson; pool choice by context length survives in `serving_stack.py`); histogram code; specific numbers without a source (gateway 2–10 ms, router 50 ms budget, 400–600 KB per long log, 30–60 s cold start, DNS TTLs of 60–300 s, 0.1–1% quality sampling, 10–20% warm-up capacity). The corresponding ideas (observability sampling, silent output degradation, DNS caching during regional failover, warm-up ramp, stale routing tables, stale affinity, quota over-admission across gateway instances, synchronous logging cost) remain in sections 7, 8 and 10 without the invented figures.

### Checks run (author)

Build `dist-fix-isa`, preview on port 7166. Evidence: `scratchpad/fix-isa/` (sweep-*.json, ctrl-*.json, final.log, shots/f-*.png).
- `node scripts/find-jsx-comma-text.mjs` on every changed .jsx: exit 0.
- Label sweep (labels below 12 px, labels outside their drawing, label overlaps, strokes and arrowheads through labels, literal undefined/NaN/Infinity/null, page overflow) on every static figure and every lab state on the full grid (load 448 states with prompts 200/1,200/3,000/6,000 × every rate × every worker count; availability 30; storm 290; warm-up 12) at 390/32, 768/32, 1280/32, 1280/16 and 390/16: 0 issues in every figure and every lab state at all five settings, page overflow 0, no console errors (`scratchpad/fix-isa/sweep-*.json`, `final.log`).
- Rendered text: no raw TeX; the `_` hits are file names; no literal undefined/NaN; words split across lines only at hyphens or in file-name headers' break points: 390/32, 768/32, 1280/16, 390/16 checked; the only words cut by the viewport are the visually hidden header cells of the two tables in their stacked-card form.
- Control distance (every slider and choice button, gap to the nearest edge of every changed drawing/readout): largest gap 504 px at 390/32 (screen 844), 409 px at 768/32 and 1280/32 (`ctrl-*.json`). Three controls reported no change only because the tool operated them into an identical state (re-pressing an already selected choice; the attempts slider at a 2 s outage, where 2 and 4 attempts give the same run); the same controls change their drawings in the label sweep.
- Looked at every figure and lab at 390/32, 768/32 and 1280/16 (`shots/f-*`).

Open: no independent review yet. The response lane in the stack map is broken around hop circle 6 by design. Shared components and CSS were not changed.

## Closure (round 1), 8 December 2026

Independent closure reviewer (did not write the rewrite). Server http://localhost:4796, dist `dist-review222`, build start 21:16:30. Every topic source is older than the build start (newest: topic jsx 21:13:10, `data-provenance.md` 21:12:57). The 20 SHA-256 hashes in `ledger-row-proposal.json` recompute exactly from raw bytes.

**Verdict: not yet accepted — three small factual corrections block (B1–B3); everything else is closed.**

### Blocking (wrong for a learner; text-only fixes)

- **B1. Section 4, r5 paragraph.** "the gateway answers 429 with the one second the bucket needs to refill the 336-token shortfall at 2,000 tokens per second". 336 / 2,000 = 0.168 s; the 1 s is `math.ceil(wait)` in the header. Fix: say the bucket needs 0.168 s and the header rounds up to whole seconds (1 s).
- **B2. Section 4, r9 sentence.** "r9 ... received its first token only at step 12: 300 ms of pure queueing". Step 12 = 300 ms includes r9's own one-step prefill (alone it would get its first token at step 1, 25 ms, as r1 did), so the queueing is 11 steps = 275 ms. Fix: "275 ms of waiting for a slot (first token at step 12, 300 ms)" or equivalent.
- **B3. Practice 5 worked solution, last sentence.** "The half-open trial at 3.0 s hit the last failing call". The backend fails calls 2–6; the trial is call 5, not the last failing call (call 6 would fail too). Fix: "hit call 5, which the backend still fails". While there, "half-open" is used only here and is not defined; either say "the trial call after the open period" or define it once in section 7 where the breaker is introduced.

### What I checked (round 1, complete)

- **Original findings 1–11, diagram gaps 1–7, minors 1–6:** all closed as the Corrections describe. Product-internals section, heatmap and invented P99 plot are gone; no OpenAI/Azure/Together/PTU/COGS claims remain; no process claims ("verbatim", "tested against"); every code block has a learner-facing file name; no `example-NN` names in the page; palette has no green/olive and one hue per tier reused across views.
- **Numbers:** recomputed with Python -B: 223 ms TTFT, 3,277.5 ms end to end, 35 ms step at b = 30, load-lab prose (24.9 seqs, 32.5 ms, 0.036, 236/675 ms, 3.6 s at 11/s, 23.8 s at 11.5/s, unstable at 12/s, no wait with 3 workers at 11.5/s), availability (99.38%, 54.3/10.7/10.5 h, 0.99203 and 69.8 h), storm (320/160/31 s; 306/53/37 s; 88/392/20 s; 2 s outage with 2 attempts: 0/0/72), warm-up (72, 46, peaks 31 vs 27), relay 8/30 ≈ 0.27 s, section 4 token arithmetic (1,324 spent, 6,676 left, 336 short, 20,012 > 8,000).
- **Erlang C / Little's law:** the closed form for b follows from b = (λ/c)(L + (N−1)(τ₀ + kb)); `erlang_c` (Erlang-B recurrence) matches a direct log-space Erlang C sum to 5 decimals at 6 operating points; the M/M/c wait tail P(W>t) = C·e^{−(cμ−λ)t} and W₉₉ are correct; a 400,000-arrival M/M/64 simulation at the default state gives P(wait) 0.038, P99 wait 0.48 s against the model's 0.036 and 0.45 s.
- **JS models vs Python programmes:** my own parity run (`closure/isa/par.mjs`, `par.py`) over the FULL grid: 3,360 load states (every prompt step 200–6,000 × every rate × 1–4 workers), 30 availability, 435 storm (3 policies × 29 outages × 5 attempt counts, whole offered-load series compared), 13 warm-up ramps (all 60 snapshots compared): 0 mismatches.
- **Programmes:** all six rerun locally (Python 3.12.8, Starlette 1.6.0, httpx 0.28.1): stdout byte-identical to every `*-output.txt`. No programme computes a practice answer. The httpx `ASGITransport` claim matches the installed 0.28.1 source (`body_parts.append`). No weights or downloads involved.
- **Practice:** all nine recomputed (1,022/8,497/967/912 ms; 8.10, 18.24 ms, 2.024 s, 13.3/s; 0.998101, 191.5/20.1/16.7/16.6 h; 16 attempts; $318.00 vs $48.01, saves $269.99; 2.67 s, 50 ms). Practice 5 (late edit): the solution extracted from the page runs beside `retry_storm.py` and prints both traces byte-identical to the page (breaker and TRIP = 10⁹); the task statement matches the code. Rendering of practice 5 checked at 390/32, 768/32, 1280/32: hint and solution disclosures, code and traces in local scrollers, nothing clipped.
- **Leak check:** fresh dump from this server (body with drawing text and aria labels, practice removed; all 3,692 lab states from my own browser sweep) run through `leak-check.py`: 56 needles, 3,707 sources, 0 leaks. Extra needles: only coincidental occupancy readouts ("about 8.1 / 13.3 / 16.7 of its 32 slots") in a different quantity and context; not leaks.
- **Labs, every reachable state** (3,692 states) at 390/32, 768/32 and 1280/16: no label below 12 px (min 12.9 at 32 px, 12.0 at 16 px), no label outside its drawing, no label overlaps, no literal undefined/NaN/null/Infinity, no page overflow, no console errors. Initial states match controls (10/s, 2 workers, 1,200 tokens; 0.995 × 1; 10 s, 4 attempts, jitter; 30 s ramp). Unstable load states replace the bars with a plain statement.
- **Control distance** (gap to nearest edge of every changed drawing/readout, 32 px font): largest 635 px at 390 (limit 844), 540 at 768 (1024), 540 at 1280 (900). The two already-selected default buttons registered no change when re-pressed; their siblings change the same elements within 251/373 px.
- **Pages and drawings looked at** at 390/32, 768/32, 1280/32 and 1280/16 (`closure/isa/shots/`). Page overflow 0 at all five settings on direct load. Only KaTeX displays (largest: P(W>t) display +751 px at 390/32, inside its labelled local scroller) and `pre` blocks scroll sideways: shared follow-up, not blocking. Topic CSS braces balanced (28/28); styled at 1280/16.
- **Links:** all 22 distinct lesson routes load the right lesson; all 6 section anchors resolve to the intended headings; next lesson (Request Routing & Load Balancing) matches the catalogue order; 14 bundle files return 200; external references reachable.
- **Claim ledger:** checked against the sources: SRE cascading failures (Mike Ulrich; positive feedback; 4 attempts × 3 layers = 64; cold caches), Handling Overload (10% retry budget, 3 attempts, criticality, per-customer limits), Embracing Risk (request-based availability, error budgets, each improvement costs more), AWS Builders' Library (Brooker, 5 Dec 2019, 3 retries × 5 layers = 243×, retry at a single point), Anthropic rate limits (429, retry-after, token bucket, RPM/ITPM/OTPM), Orca/Sarathi-Serve/DistServe/Mooncake authors, venues and abstract claims. All match.
- **Scope:** the lesson stays a map: each tier gets its job, interface and failure modes and links its owner; Little's law/Erlang C are restated briefly with section links to the queueing lesson. No duplication of a sibling's main treatment found (queueing §14 covers attempt counting and complements section 7).
- `find-jsx-comma-text.mjs` on all topic .jsx: exit 0. No JSX line-break run-ons; process-word grep: only "accepted" in the sense of accepted requests.

### Minors (do not block)

1. Section 5: "for example vLLM's OpenAI-compatible server; Inference Engines & Serving runs one" — the linked section 9 runs llama.cpp's CPU server, not vLLM. Say "runs llama.cpp's server" or drop "runs one".
2. At 390/32, inline file names break at underscores ("retry_ / storm.py" in practice 5, "starlette_gateway.py" in section 5). Add `<wbr>` or `white-space: nowrap` if wanted.
3. The load lab's TTFT bars name their three parts only in the title order ("fixed path, queue, prefill"); a one-line colour key (blue / hatched violet / rose) would help.
4. Section 7 could link queueing-theory §14 (attempt counting) next to the retry discussion.

Evidence: `scratchpad/closure/isa/` (par.mjs/par.py, checks.py, breaker run files, pass.cjs + a*-*.json, sweep.cjs + s*-*.json, ctrl.cjs + c*.json, links.cjs, split.cjs, shots/).

## Corrections (closure round 1)

Author, 8 December 2026. Text-only changes in `inference-system-architecture.jsx`, plus a colour key in `ArchitectureLabs.jsx` and three colour rules in `inference-architecture.css`.

- B1: the r5 paragraph now says the bucket needs 336 / 2,000 = 0.168 s to refill the shortfall and that Retry-After is rounded up to whole seconds, so it says 1 s.
- B2: r9 now reads first token at step 12, 300 ms after arrival; alone it would have had it at step 1, so 11 steps, 275 ms, were spent waiting for a slot.
- B3: the practice 5 solution now says the trial call at 3.0 s was backend call 5, which the backend still fails, so the breaker opened again. Section 7 defines the trial state once ("a state often called half-open: a success closes the breaker, a failure opens it again").
- Minor 1: section 5 names vLLM's or llama.cpp's server and says the Inference Engines lesson runs llama.cpp's CPU server.
- Minor 3: the load lab has a colour key above the TTFT bars (blue fixed path, hatched violet waiting for a slot, rose prefill).
- Minor 4: section 7 links Queueing Theory for LLM Serving section 14 for counting attempts against their logical request.
- Minor 2 left as is (accepted by the coordinator).

Re-verified on a fresh build (`dist-fix-isa`, port 7171, because 7166 is assigned to another author): label sweep of every figure and every lab state at 390/32, 768/32 and 1280/16 with 0 issues, page overflow 0 and no console errors; rendered-text check with no literal undefined/NaN (the only words cut are the hidden header cells of stacked tables); control distance at most 754 px at 390/32 (limit 844) and 543 px at 768/32 and 1280/32; leak check on a fresh dump with 56 needles, 3,707 sources and 0 leaks; the changed sentences were read in the rendered page. The proposal's hashes were recomputed. Evidence: `scratchpad/fix-isa/final2.log`, `shots/g-*.png`, `dump.json`.

## Closure recheck (round 2, 2026-12-09)

Independent closure reviewer. Server http://localhost:4795, `dist-review225`, build start 00:31:54. All topic sources are older than the build (newest 12-08 21:44). The 20 proposal hashes recompute exactly. Topic CSS braces balance (31/31). `find-jsx-comma-text.mjs`: exit 0.

**Verdict: not accepted. One regression blocks (R1). B1–B3 and minors 1, 3 and 4 are closed.**

### Listed items

- **B1 closed.** The rendered text reads: 336 / 2,000 = 0.168 s, with Retry-After rounded up to 1 s.
- **B2 closed.** First token at step 12, 300 ms after arrival; 11 steps, 275 ms, spent waiting for a slot.
- **B3 closed.** The trial call at 3.0 s was backend call 5, which the backend still fails. Section 7 now defines "half-open" where the breaker is introduced, and the definition matches the code and the task statement.
- **Minor 1 closed.** Section 5 names vLLM's or llama.cpp's server and says the linked lesson runs llama.cpp's CPU server.
- **Minor 3 closed.** The colour key above the TTFT bars matches the bar colours (blue fixed path, hatched violet waiting, rose prefill). Looked at 390/32, 768/32 and 1280/16; it is shown only when the bars are drawn.
- **Minor 4 closed.** The new link to queueing-theory section 14 resolves to "14. Make retries and startup delays visible".
- Minor 2 was left as is, with the coordinator's agreement.

### Regression (blocking)

- **R1. Load lab, control distance at 390 px with a 32 px font.** The new key is 233 px tall at this width. It sits between the pool drawing and the controls. In the default state (2 workers; also with 3 or 4), the **prompt tokens** slider is now **885 px** below the bottom of the pool drawing, which that slider changes (queue label, slot fill, aria label). The limit is 844. The gap to the slider's label is 841 px, 3 px under the limit. In round 1, before the key, the same gap was 635 px. At 768/32 and 1280/32 the largest gap is 674 px, within the limits.
  - Required fix: bring the gap well under 844. Any of these would do: make the key one short line (for example "blue: fixed · hatched violet: waiting · rose: prefill"), with the definition of the fixed path moved into the prose above the lab; or draw the key inside the TTFT SVG as small swatches; or put the controls between the pool drawing and the bars.
  - Then re-measure the slider input itself, not its label, at 390/32 with 2, 3 and 4 workers.

### Regression sweep (all clean apart from R1)

- **Load-lab sweep.** I swept every reachable state of all four labs (3,692 states) at 390/32, 768/32 and 1280/16. No label is below 12 px (minimum 12.9 at 32 px, 12.0 at 16 px). No label lies outside its drawing, no labels overlap, and no literal undefined, NaN, null or Infinity appears. There is no page overflow and there are no console errors.
- **Direct load** at 390/32, 768/32, 1280/32, 1280/16 and 390/16: page overflow 0, no console errors.
- **Leak check** on a fresh dump (body, drawing labels and all lab states) run through `leak-check.py`: 56 needles, 3,707 sources, 0 leaks.
- **Links.** All lesson routes and all 7 section anchors resolve.

Evidence: `scratchpad/closure/isa/r2/`. It holds `a*-*.json` with shots, `s*-*.json`, `c390/768/1280.json` and `gap4.cjs`. The R1 measurement is in `gap4.cjs` output and `c390.json`.

## Corrections (closure recheck round 2)

Author, 9 December 2026. R1 (the round-1 colour key pushed the prompt-tokens slider 885 px below the pool drawing at 390/32) is fixed.
- The HTML key paragraph is removed. The time-to-first-token drawing now draws its own one-line legend inside the SVG: a swatch plus label for fixed path (blue), waiting (hatched violet) and prefill (rose). The legend wraps only if the column cannot fit it, and at 390/32 it fits on one line. What the fixed path contains (the network both ways, gateway, router and relay) moved into the prose before the lab, with the colour names.
- The unstable-state note that replaces the bars is shorter ("The queue grows without limit, so there is no steady P99 to draw."), at 0.9em; the readout below the controls still gives the rate and slot count. The CSS rules for the removed key are deleted.
- Re-measured on a fresh build (`dist-fix-isa`, port 7171) with `scratchpad/fix-isa/slidergap.cjs`. It measures each control's own element (range input, button), not its label, against the nearest edge of every load-lab drawing and readout, for workers 1–4 × prompt 200/1,200/6,000 × rate 0.5/10/14. Worst gap at 390/32: 629 px (limit 844), 629 for 2, 3 and 4 workers at the default rate and prompt, 499 for 1 worker. At 768/32 and 1280/32: 553 px; at 1280/16: 378 px.
- Label sweep of the load lab and every other lab and figure at 390/32, 768/32 and 1280/16: 0 issues, page overflow 0, no console errors. Rendered text has no literal undefined or NaN. The leak check on a fresh dump found 0 leaks (56 needles, 3,707 sources). The proposal is re-hashed. Evidence: `scratchpad/fix-isa/final4.log`, `shots/i-*.png`.

## Closure recheck (round 3, 2026-12-09)

Independent closure reviewer. Server http://localhost:4796, `dist-review228`, build start 01:36:17. The changed sources (topic jsx 00:48, ArchitectureLabs.jsx and CSS 01:06) are older than the build. All 20 proposal hashes recompute exactly. CSS braces balance (28/28). `find-jsx-comma-text.mjs`: exit 0.

**Verdict: ACCEPT.**

- **R1 closed.** I measured the range inputs and buttons themselves, not their labels, against the nearest edge of every load-lab drawing, the unstable note and the readout. I did this for workers 1–4 × prompt 200/1,200/6,000 × rate 0.5/10/14, with a 32 px font (`scratchpad/closure/isa/r3/gap.cjs`). The worst gap is 629 px at 390 (limit 844), with all four worker counts at 629. At 768 and 1280 it is 553 px. This matches the author's figure.
- **Legend.** The one-line legend inside the TTFT drawing was checked in every load-lab state (3,692 lab states in all) at 390/32, 768/32 and 1280/16, with a swatch check added to the sweep. No label is below 12 px (minimum 12.9 at 32 px, 12.0 at 16 px). No swatch or label lies outside the drawing, no swatch overlaps any label, and no labels overlap each other. I looked at it at 390/32 and 1280/32: it fits on one line, and its colours and hatching match the bars. The prose before the lab now explains the fixed path and names the colours.
- **Regressions.** The full sweep of all four labs at the three settings is clean: no literal undefined/NaN/null/Infinity, no page overflow, no console errors. The shortened unstable note renders in place of the bars, and the readout still gives the rate and slot count. Direct loads at 390/32, 768/32, 1280/32, 1280/16 and 390/16 have page overflow 0, no console errors and every figure label at 12 px or above. The leak check on a fresh dump finds 0 leaks (56 needles, 3,707 sources).
- **Minor, not blocking:** the pool drawing's aria label says "1 workers" in the one-worker state.

Evidence: `scratchpad/closure/isa/r3/`. It holds `gap.cjs` output, `s*-*.json`, `a*-*.json` and `shots/load-390.png` / `load-768.png` / `load-1280.png`.
