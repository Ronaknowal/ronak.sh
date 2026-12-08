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
