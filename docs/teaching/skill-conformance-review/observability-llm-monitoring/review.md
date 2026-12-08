# Observability & LLM Monitoring — skill-conformance review

Reviewed: 2026-12-08, source as of commit 472a8301 (no working-tree changes to this topic; last changed in 42b9cbba, 2026-09-28; first written in c72e3be0, 2026-04-21). Reviewer: independent.
Verdict: material improvements — **FULL rewrite required**

## Scope and status

- Source: `src/learn/data/topics/observability-llm.jsx` (one hand-written file, 962 lines) using only the old shared primitives (`StepTrace`, `TokenStream`, `Heatmap`, `Plot`, `CodeBlock`). No manuscript, lab components, topic CSS, programme bundle, saved results or claim ledger.
- **No ledger row** in `docs/teaching/lesson-delivery-progress.json`; the inventory reports content and implementation `not-started`, design `individual-design-required`, prerequisites `individual-review-required` with `prerequisiteIds: []`. A later rewrite must produce a first `ledger-row-proposal.json` in this folder at **revision 1 with no `previousRevisions`**, plus the delivery record it names.
- Written in the April 2026 template; judged against the full current standard.

### Why a full rewrite, not targeted fixes

1. **Labs: none.** The lesson is about choosing signals, sampling rates and thresholds, yet a learner cannot change a sample rate, a histogram bucket layout or a drift threshold and watch what is caught or missed.
2. **Drawings: the basic object is never drawn.** There is no picture of one request's trace (spans on a time axis with parent links), no picture of a histogram estimating a percentile, no picture of two distributions being compared. The only "trace" figure is a stepper of word chips (sentences in boxes); the heatmap and drift plot are invented numbers.
3. **Shown programmes do not reproduce their printed output** (4b, 4d, 4e), one is nondeterministic, and the drift detector's estimator gives a value twenty times the page's (finding 1).
4. **Practice:** five open-ended build tasks with no hints, no solutions, no disclosures, no manual calculation.
5. **Programmes:** eight unnamed blocks (three of them are text tables); no bundle, no README, no saved outputs; no library route (OpenTelemetry SDK, `prometheus_client`, an eval library) a learner can run and compare with the scratch versions.
6. **Research basis:** none recorded; the source list leans on vendor blogs, a dev.to post and listicles; several OpenTelemetry, pricing and vendor statements are outdated or unsourced (finding 3).
7. **Missing sections:** further learning, technical references in the shared ending, readiness / next step, recap; 0 links to earlier lessons.

Keep after correction: the four-layer framing (metrics, logs/traces, evals, drift), TTFT/TPOT routing of a regression, trace-ID joins between logs and traces, the redact-before-log rule, tail sampling, cardinality discipline, scorer drift, fire-and-forget telemetry, and the eight failure modes.

## Material findings

1. [A/D] **Printed outputs do not reproduce (Python 3.12.8, run offline).**
   - 4b metrics: page prints `TTFT P50: 200 ms`, `P95: 820 ms`; actual **100 ms** and **900 ms**. The four Sonnet TTFTs are 8, 85, 210, 820 ms; the true median is 147.5 ms. The 429 rate-limited request (8 ms) is fed into the TTFT histogram, which a lesson on TTFT should not do. The `+Inf` branch returns `prev_bound + frac·prev_bound`, an invented extrapolation.
   - 4d judge: `simulate_judge` seeds from `hash(prompt + response)`, which is randomised per process (`PYTHONHASHSEED`), and reseeds the global RNG that `eval_sample` uses for sampling. Three runs gave 11/0.750, 7/0.757 and (seed 0) 11/0.809. The docstring calls it "deterministic". `composite = sum/20` has minimum 0.55 (on four 1-to-5 scales with these ranges), not the "0–1" the comment claims.
   - 4e drift: page prints day-1..4 KL = 0.0031 / 0.0044 / 0.0028 / **0.2187**; actual **0.0007 / 0.0135 / 0.0041 / 4.5211**. Adding `epsilon` without renormalising, to bins where the baseline is empty, makes KL explode; the 0.10 threshold and the 0.15 "Arize guidance" are therefore meaningless for this estimator. The prose ("averaging 420 tokens … immediately detectable", "KL ≥ 0.1 practical starting point") rests on the wrong number.
   - 4a tracer: the comment output shows `"parent": "a1b2c3d4"`, i.e. the trace ID, for the child spans; the code actually sets the gateway's span ID (run: trace `5bd00987`, parent `e17d2b12`). This is exactly the trace-ID/span-ID distinction the section teaches. IDs are 8 hex characters; W3C trace IDs are 32 and span IDs 16.
   - §4 intro: "All code runs against Python 3.11 … The outputs shown in comments are verbatim from execution." False (above), and process language.
   - Fix: one named programme per mechanism with deterministic seeds, saved outputs read by the page, and a drift measure that handles empty bins (smoothed and renormalised histograms, PSI or Jensen–Shannon), with its threshold justified on the lesson's own data.
2. [A] **Arithmetic in the prose is wrong.**
   - §4d: 5 % of 200 QPS × $0.003 = $0.03/s = **$108/hour**, not $25; 50 % = **$1,080/hour**, not $250.
   - §8: "1,000 QPS … 86 million spans per day" — 86.4 million is requests; at 6 spans per request it is 518 million spans (the 250 GB figure assumes the latter).
   - §8: 200 QPS × 2 % × 2 KB × 86,400 s = **0.69 GB/day**, not 7 GB.
   - §9 failure 5: 500 QPS × 20 % × 8 KB = **69 GB/day**, not 700 GB; the "several thousand dollars per month" follows from the wrong figure.
   - "HDR histograms or t-digests are better choices for exact percentiles": both are approximate sketches (bounded relative or rank error).
3. [A] **Outdated or unsourced statements of fact.**
   - OpenTelemetry GenAI: the attribute is `gen_ai.response.finish_reasons` (array), not `finish_reason`; `gen_ai.system` has been replaced by `gen_ai.provider.name` in current semantic conventions; message content is no longer specified as per-message span events (current conventions use `gen_ai.input.messages` / `gen_ai.output.messages` and an inference-details event). "Attributes are always indexed" and "typically capped at 4 KB" are backend-specific (the SDK default attribute length is unlimited). Re-read the current spec and date it.
   - "When the KV cache fills, the serving engine must evict earlier context or reject new requests … shed load before quality degrades": engines such as vLLM preempt and recompute or swap whole requests; KV pressure raises latency, it does not degrade output quality.
   - "A sudden drop in decode throughput … usually means a thermal throttle": batch composition and context length change decode rate far more often; state it as one cause to check.
   - Cached input "typically billed at 10–30 %": OpenAI's discount has been 50 % on several models; Anthropic charges cache writes at 125 %, so the cost formula also needs a cache-write term.
   - Unsourced: Braintrust "$80M Series B … $800M valuation … Stripe, Notion, Vercel, Cloudflare"; Arize's "0.15" empirical threshold; "LiteLLM disables per-user Prometheus labels by default"; "visible in data two days before … support tickets"; "budget 5–10 % of inference cost for evals". Source each from a primary page or remove it.
   - `LANGCHAIN_TRACING_V2` is the legacy variable (`LANGSMITH_TRACING` is current); judge examples name retired models (`claude-3-opus`, `gpt-4o`, `claude-3-5-sonnet`).
4. [C/A] **Invented data presented as observations.** The heatmap scores model versions that do not exist ("sonnet-3", "haiku-3-5", "opus-3-5") on five task types; the drift plot is hand-entered (caption says the day-11 event is a "rollback", prose says "prompt template rollback"). The inference vocabulary forbids simulated values that look like real-product rankings. Evidence: `hand-entered-drift-plot-1280.png`. Fix: draw from the lesson's own seeded simulation and label it as simulated.
5. [C] **Foundational drawings missing** — see gaps 1–4 below. The `StepTrace` of `TokenStream` chips is formatted text, not a trace.
6. [D/B] **Practice.** Five build tasks, no hints, no solutions, no disclosures; no manual calculation (e.g. a percentile from bucket counts, a KL value by hand, a sampling budget). Fix: rewrite with hints and solution disclosures, changed numbers, and at least one implementation task with a checkable output.
7. [E] **Page-level sideways overflow.** The §3 percentile definition (`P_k = the value v such that k% …`, a `\text` sentence in a display block) pushes the page sideways by **529 px at 390** and **170 px at 768** with a 32 px font, and **80 px at 390** with the normal 16 px font. 1280 is clean. Fix: write the definition in prose or break it into short math.
8. [E] **Text below 12 px** (fixed pixel sizes that ignore the reader's font): `StepTrace` title 10 px, counter and Prev/Next 11 px; heatmap title and all cells 10 px; KaTeX subscripts in §3 render at 9.7–11.6 px with the 16 px font; plot ticks 11.9 px at 390/32. The "Pause & reflect" callout label renders at 9 px.
9. [E] **Unnamed code blocks.** All eight render as `observability-llm-monitoring-example-01.txt` … `-08.txt`. Three are text tables (metrics, decision matrix, sources) that should be HTML tables, not code.
10. [B] **Author/process language and undefined terms.** "As of April 2026" (×3), "The following primary sources were consulted in writing this topic", "verbatim from execution". TTFT, TPOT, prefill, KV cache, QPS and P99 are used without definition or a link to the lessons that teach them.
11. [E] **Mid-word breaks at 390/32**: `tokens_per_second_decode`, `gen_ai.usage.input_tokens`, `gen_ai.usage.output_tokens`, `gen_ai.response.finish_reason` break inside the identifier.
12. [C] **Colour.** Tool-call chips are green (`#34d399`); each pipeline stage gets an arbitrary hue with no meaning carried elsewhere. Against the inference vocabulary (hue bound to identity; no green decoration).

## Diagram and illustration gaps

1. **One request's trace (core object).** Currently a chip stepper. Proposed: a Gantt-style trace — gateway, router, prefill, decode, tool call, output filter, async eval — as bars on one time axis, each labelled with span ID, parent ID and duration; the trace ID shared across rows; the `traceparent` header drawn on the process boundary; the log line joined to its span. Place before §2's pillars.
2. **Where each signal is emitted.** Currently prose. Proposed: the serving path (client → gateway → engine → response) with metric, log, span and eval taps drawn as labelled side channels into Prometheus, a log store, a trace backend and an eval queue, showing which are synchronous and which are fire-and-forget.
3. **Histogram percentile estimate.** Currently prose and code. Proposed: bucket counts as cumulative steps, a horizontal line at 0.95·N, the interpolated estimate and the true sample quantile marked; lab control: bucket layout (two or three presets) and sample size, readout of the error.
4. **Drift between two distributions.** Currently prose. Proposed: baseline and today's histograms overlaid bin by bin, each bin's contribution to KL (or PSI) drawn as a bar, the empty-bin problem shown explicitly; lab controls: shift of today's mean and smoothing, readout of the divergence against a threshold.
5. **Sampling budget.** Currently prose. Proposed: head versus tail sampling drawn as a stream of traces with kept ones highlighted (errors and slow ones always kept under tail sampling), with a readout of stored GB/day.
6. **Eval estimate uncertainty.** Currently a sentence about σ²/n. Proposed: two models' mean scores with confidence intervals at n = 10 and n = 1,000.

## Minor findings

1. The 2,000× cost spread (50 vs 100,000 tokens) is a token ratio; cost is not linear in tokens for long prompts.
2. Prometheus bucket example (10 ms … 5 s) differs from the histogram in 4b (50 ms … 10 s); keep one layout.
3. The 4c redactor drops the whole content on a keyword match; call it a placeholder and link to the guardrails lesson.
4. "Using the examples and labs" in the opening refers to labs the page does not have.
5. Raw subscript notation in prose code spans (`S_{m,t}`, `n_in`, `p_out`, `D_KL`) where the equations use real subscripts.
6. The site breadcrumb and header inside `main` render at 8–10 px at every font size (shared chrome, not topic source; noted for the site owner).

## Verified clean

- `node scripts/find-jsx-comma-text.mjs`: clean. Process-word grep: only "canonical" (meaning the subject's standard dashboard), acceptable.
- No raw TeX or literal `undefined`/`NaN`/`Infinity` in rendered text at 1280/390/768 (32 px); the one `null` hit is JSON inside a code comment.
- No console or page errors; the six-step stepper reaches both ends with nothing outside its card.
- The heatmap table and the plot fit at 390 and 1280; sideways scrollers are `pre` blocks only; no SVG label is crossed by a line or overlaps another label (32 px, three widths).
- 4b total cost $0.0188, the heatmap's 34-point gap, the §3 SLO arithmetic and the 4c log record reproduce.
- The served chunk `dist-review217/assets/observability-llm-BeK_jze3.js` contains no local paths; there are no other served files for this topic.
- No topic CSS file exists, so there is no brace balance to check; at 1280 with the normal 16 px font the stepper, heatmap and plot are styled.

Evidence in this folder: `hand-entered-drift-plot-1280.png` (hand-entered KL series presented as a detector trace).

Scratch: `scratchpad/review/inf4/obs/` (`code/block-*.py` runs, `pass/report-32-1280_390_768.json`, `pass16/report-16-1280_390.json`, screenshots).
