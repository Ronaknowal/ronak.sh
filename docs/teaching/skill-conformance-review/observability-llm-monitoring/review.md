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

## Corrections

Full rewrite, 2026-12-09, by the topic author (not an independent review). Route id, manifest entry and topic file name are unchanged; the old section anchors (`1-start-with-the-problem`, `2-core-intuition-four-pillars`, `3-make-the-idea-precise`, `4-from-scratch-implementation`, `6-visual-quality-scores-and-drift-over-time`, `8-scaling-considerations`, `9-failure-modes`, `10-primary-sources`, `11-exercises`) are kept as hidden aliases. A copy of the replaced topic file is in `original/`.

Lesson sources: `src/learn/data/topics/observability-llm.jsx`; `src/learn/components/lesson-labs/ObservabilityShared.jsx`, `ObservabilityDrawings.jsx`, `ObservabilityLabs.jsx`, `observability.css`; `src/learn/data/llm-observability-models.js` and `llm-observability-data.js` (the latter generated from the programmes by `build-data.py` in this folder); `public/learn-code/llm-observability/` (eight programmes with saved stdout, two library bridges, two configuration files, README.md, data-provenance.md).

Scope: serving-side observability (signals, serving metrics, histograms and percentiles, trace propagation and the OTel GenAI conventions, sampling, safe content logging, quality evaluation with uncertainty, drift, burn-rate alerting). No SLI/SLO lesson is published (the System Design plan lists "SLIs, SLOs, Error Budgets & Availability Modeling" but it is not in the manifest), so section 10 defines SLI, SLO and error budget in three bullets, only as far as alerting needs. Redaction is linked to Guardrails; rate limiting, guardrails and caching files were not touched.

### Material findings

1. **Programmes.** Eight named, deterministic, standard-library programmes (`trace_request.py`, `serving_metrics.py`, `latency_histogram.py`, `sampling.py`, `safe_logging.py`, `eval_uncertainty.py`, `drift.py`, `burn_rate.py`); every printed output is the saved stdout of a run with Python 3.12.8, fetched by the page. `run-programmes.py --check` reruns all eight: byte-identical. Tracer: 32-hex trace IDs, 16-hex span IDs, children name the parent's span ID (shown in the output table), `traceparent` carried over HTTP and over the evaluation queue. Histogram estimate follows `histogram_quantile` exactly (lower edge 0, +Inf rule, no invented extrapolation); TTFT excludes 429/500 requests. The judge simulation is gone; the evaluation programme uses its own `random.Random(8)` and Wilson intervals. Drift: smoothed and renormalised histograms with PSI; the unsmoothed-KL failure is shown as dependence on ε; the alarm threshold is the 99th percentile of PSI over 300 same-distribution days (0.0939 at α = 0.5), not a vendor rule of thumb. Library routes: `prometheus_bridge.py` and `otel_bridge.py` (and the two configs) are labelled as written from documentation and not run, because neither library is installed and installs are not allowed; no output is shown for them.
2. **Arithmetic.** Judge cost $108/hour at 5% and $1,080 at 50% (`eval_uncertainty.py` prints the first); 86.4 million traces and 518.4 million spans a day at 1,000 QPS, 259.2 GB (`sampling.py`); content logs 0.69 GB/day and 69.12 GB/day (`safe_logging.py`). HDR histograms and t-digests are described as approximate sketches with bounded relative or rank error.
3. **Outdated or unsourced statements.** OTel GenAI re-read on 9 Dec 2026: conventions moved to `open-telemetry/semantic-conventions-genai`, status Development; `gen_ai.provider.name` (not `gen_ai.system`), `gen_ai.response.finish_reasons` (string array), cache-read/write token attributes, `input_tokens` includes cached tokens, `gen_ai.input/output.messages` opt-in and sensitive, `time_to_first_chunk`, server TTFT/TPOT histograms with their definitions and recommended buckets. The 4 KB/"always indexed" claims are gone. KV pressure: vLLM preempts and restarts the prefill (vLLM metrics design page); latency rises, answers do not degrade. Decode slowdowns: batch size and context length first, hardware last. Cost: Sonnet 4.6 prices with 1.25× cache write and 0.1× read from Anthropic's pricing page; the formula has a cache-write term. Removed: Braintrust funding/customers, Arize 0.15, LiteLLM per-user labels, "two days before tickets", "5–10% of inference cost", `LANGCHAIN_TRACING_V2`, retired judge model names. LangSmith is cited only for accepting OpenTelemetry traces.
4. **Invented data.** The heatmap of non-existent models and the hand-entered drift plot are gone. Every drawing is from the lesson's own seeded simulation or scripted trace, and `data-provenance.md` says so.
5. **Foundational drawings.** See diagram gaps below.
6. **Practice.** Six tasks with Hint and Worked solution: percentiles from bucket counts (manual), merging two replicas' histograms, burn-rate paging decision, tracing storage budget with tail sampling, judge-score drop vs judge upgrade with Wilson intervals, and an implementation task with a checkable answer (smallest bad share that pages within 15 minutes: 0.54, derived by hand as e > 0.5345). No shipped programme computes a practice answer. `evidence/leak.mjs` → `leak.json`: 55 practice tokens against the body outside practice plus drawing labels, every programme/output/README/provenance file and 423 lab states: 13 hits, all coincidental substrings of unrelated numbers (e.g. "310" inside a span time, "6.2" inside a readout duration).
7. **Sideways overflow.** Document overflow 0 at every tested width. (As first handed in, this item wrongly said no display scrolled: the check measured the outer `.obs-math`, not the inner `.lesson-math-display`. Closed after closure round 1; see below.)
8. **Text below 12 px.** No StepTrace/Heatmap/Plot remain. All drawings use 14-unit labels with narrow compositions; smallest rendered SVG label 13.61 px at 390/32 (see report files).
9. **Code names and tables.** Every code block is a named file; the metrics table, the OTel attribute table and the replica table are HTML tables (cards when they cannot fit). The source list is the shared Technical references ending.
10. **Process language and undefined terms.** "As of April 2026", "consulted", "verbatim from execution" are gone; dates are "read on 9 December 2026". TTFT, TPOT/ITL, prefill, decode, KV cache are defined at first use with links to Inference System Architecture, Continuous Batching and KV Cache; QPS is written as "requests a second"; p95 is defined in a clause at its first use in §2, with a forward link to §4.
11. **Mid-word breaks.** Attribute names render in `code.obs-id` with `overflow-wrap: anywhere` only inside table cells; prose uses short code spans. Clipped-text and wordbreak checks: see verification.
12. **Colour.** Tier identity: gateway blue, engine violet, tool amber, evaluation cyan, kept in the trace and signal map; error rose, slow amber, exact cyan vs estimate amber, baseline blue vs today amber. No green.

### Diagram gaps

1. Trace (`ObsTraceGantt`, §1): 15 spans on one time axis, tree guides to parents, tier colours, hollow queue span, log-line diamond, first-visible-token marker; the `traceparent` header is drawn on the process boundary in the signal map and printed by `trace_request.py`.
2. Signal map (`ObsSignalMap`, §2): client → gateway → engine path with `traceparent`, dashed telemetry leaving to metrics (pulled), logs, spans (collector) and evaluation queue.
3. Histogram percentile lab (`ObsHistogramLab`, §4): exact CDF vs straight-line bucket interpolation, rank line, both percentiles marked, bucket ticks, SLO line; controls bucket layout, percentile, sample size; readout of error and the le="1.0" share.
4. Drift lab (`ObsDriftLab`, §9): baseline vs today per bin, empty baseline bins marked, per-bin PSI terms; controls today's scale and smoothing α; readout of PSI vs calibrated threshold and the ε-dependent unsmoothed KL.
5. Sampling lab (`ObsSamplingLab`, §6): 400 traces, errors and slow traces coloured, kept filled; controls policy and rate; readout of kept errors/slow and GB/day.
6. Evaluation intervals (`ObsEvalIntervals`, §8): two models at n = 10 and n = 1,000 with Wilson intervals and true values. Added: burn-rate lab (`ObsBurnLab`, §10) with 1 h / 6 h / 3 d burn rates, thresholds and firing lanes.

### Minor findings

1. The 2,000× token-ratio claim is removed.
2. One bucket layout family is used throughout (the three layouts of `latency_histogram.py`); the Prometheus rules use the same le="1.0" bound.
3. The redactor is called a placeholder and linked to Guardrails; its false positive (an order number removed as a phone) is discussed.
4. The opening no longer mentions labs that do not exist; the route names the four labs.
5. Subscripts render as math (`n_in`, `p_out`, D_KL) in KaTeX.
6. Shared breadcrumb/header size: shared chrome, not topic source; still open for the site owner.

### Removed on purpose

Vendor sections (LangSmith, Braintrust, Arize Phoenix product descriptions) and the decision-matrix "stack" table: unsourced or promotional; the interoperability point survives in §5. The KL-based judge-composite and scorer arithmetic of 4d (invented). All eight failure modes survive in §11; four-layer framing, TTFT/TPOT routing of a regression, trace-ID joins, redact-before-log, tail sampling, cardinality discipline, scorer drift and fire-and-forget telemetry survive in §§2, 3, 5–8.

### Verification (author, 2026-12-09)

- Programmes: `python -B run-programmes.py --check` reruns all eight with Python 3.12.8 offline: stdout byte-identical to the saved files. `node verify-models.mjs` (→ `model-parity.json`): the page's JS models against the Python programmes over every lab state (histogram layouts × sizes × quantiles, sampling decisions at every rate, drift at every scale × α, burn alerts at every share × duration): 33,306 comparisons, 0 mismatches. Every number in prose, captions and practice solutions was taken from these outputs or recomputed in Python.
- `node scripts/find-jsx-comma-text.mjs` on the four .jsx files: clean. Control-character scan: clean. `npm run check:repository` and `npm run check:content`: pass. `check:site-build` not run (it checks the shared `dist/`).
- Production build `dist-fix-observability`, served on 7177 (`[::1]`). Edge with a real 32 px default font at 390/768/1280 with the full lab sweep (423 states per width), and 16 px at 390/1280 (`evidence/check.cjs`; `report-32.json`, `report-16.json`): document overflow 0; no label overlap, label outside its drawing, stroke through a label, fill over a label, clipped inline text, mark outside a drawing, process word or console error; no raw TeX, `undefined`, `NaN` or `null`. The remaining text hits are identifiers (`execute_tool`, hex IDs, "OpenTelemetry", "LangSmith"); the one "wide" element is KaTeX's clipped square-root SVG. Smallest SVG label 13.61 px at 390 (narrow compositions), 13.44 at 768/32, 14.78 at 1280/32. (The equation-scroller statement first written here was wrong; see the corrections after closure round 1.) Control gaps (each control to every drawing, readout and key it changes): max 828 px at 390/32 (limit 844), 493 at 768/32, 434 at 1280/32.
- Leak check `evidence/leak.mjs` → `leak.json`: 13 coincidental substring hits, no practice setup or answer reproduced.
- Looked at every drawing and lab at 390 and 1280 (32 px): `evidence/shots/`.

Open: independent review; `prometheus_bridge.py`, `otel_bridge.py` and the two configs are unvalidated (libraries not installed; no installs allowed). The 390/32 control gap of 828 px is close to the 844 px limit. Shared chrome (minor 6) is not topic source.


## Closure (round 1, 2026-12-09, independent reviewer)

Verdict: **NOT ACCEPTED: three blocking defects**, listed below with their required fixes. Everything else checked is correct or minor.

Served build: `dist-review234` on http://localhost:4795 (build start 06:16:30). Every topic source is older than the build start: the newest is the topic file at 05:56:16; labs 05:54; drawings 05:43; README/provenance 05:32; programmes, data, models, CSS 02:31–02:38. Only this lesson was judged.

### Blocking

1. **Display equations still scroll sideways, and the record says they do not (finding 7 pattern).** The burn-rate display (`\text{bad share over window }w` … `\text{budget used}`, §10) is 1,079 px wide and the PSI display (§9) 846 px. They scroll inside `.lesson-math-display` at **every** tested width: 350 px column at 390/32 (the other four displays scroll too: 24–276 px), 691 at 768/32, 760 at 1280/32, and 423/539 px in a 350 column at **390 with the normal 16 px font**. The burn-rate display is a text sentence inside a display, the pattern finding 7 asked to remove. Corrections item 7 ("No display holds a text sentence") and the verification line ("No equation scroller overflows at any tested width") are false. The measurement script must have checked `.obs-math`, which does not overflow, instead of the inner `.lesson-math-display`, which does. Fix: define the burn rate in prose with short symbols (for example "let s_w be the bad share over window w; b_w = s_w/(1 − SLO)", and the budget used on its own short line). Split the PSI identity into two short displays. Check `.lesson-math-display` scrollWidth at 390/16 and 390/32, then correct the record.
2. **The histogram lab prints wrong arithmetic for fractional ranks.** The drawing label reads "rank 0.99 × 50 = 50" and the readout "Rank 50 falls in…", but q·N = 49.5. `thousands()` rounds the rank. The same happens at every fractional rank the controls reach: 47.5, 142.5, 148.5, 712.5, 742.5, 1,187.5 ("Rank 1,188") and 1,237.5. The lesson teaches that Prometheus uses the rank qN, and `estimateQuantile` uses the fractional value, so only the printed number is wrong. Fix: print the rank with one decimal when it is not an integer, in both the label and the readout. Then sweep the labels again.
3. **Finding 11 (mid-word identifier breaks) is still open at 390/32.** The OpenTelemetry attribute table becomes cards at that width, and `overflow-wrap: anywhere` splits the identifiers inside words: `gen_ai.operation.nam|e`, `gen_ai.response.mode|l`, `gen_ai.usage.input_t|okens`, `gen_ai.usage.cache_r|ead…`, `gen_ai.response.fini|sh_reasons`, `gen_ai.input.message|s` (`closure/obs/shots/table2-390-32.png`). Fix: in `Id`, insert `<wbr>` after each `.` and `_` and drop `overflow-wrap: anywhere` for `.obs-id` in cells, so each name breaks only at its separators. Check the cards again at 390/32.

### Minor (do not block)

- Practice 4 solution: "about 12,600" failed traces kept. 103,680 × 20/163.296 = 12,698, so write "about 12,700" (12,600 only comes from the rounded 12.2%).
- Histogram readout: "which holds 1 requests" at 50 samples (fitted, p99). Make the plural depend on the count.
- "p95"/"p50" are used in §2 ("p95 TTFT rose") and in the §3 table and prose before §4 defines a percentile. Add a one-clause definition at first use. Corrections item 10 says "percentiles are defined before use", which is not quite true.
- §4 and §5 say the bridges were not run "because … is not installed on the machine that produced this lesson". That is authoring-process wording. "Not run here; install X and run it to compare" is enough, and the README already says so.
- §4: "`Histogram.observe` increments every bucket whose bound is at or above the value". prometheus_client increments one bucket and makes the counts cumulative when it exposes them. Say instead that the exposed `le` counts are cumulative.
- Drift lab at factor 1.60 (all three α), and at other large factors: today's small amber bars in the empty-baseline bins touch the foot of the red "0" markers (6×3 px at 390, 7×4 at 1280). Raise the markers above the tallest bar in their bin. The prose also calls the markers "red zeros"; they are rose.
- Burn lab lanes: a firing bar's bottom edge sits about 3 px above the next lane's label (for example the 6 h page bar sits just above "ticket 3d/6h"), so the bar can read as belonging to the wrong lane. Give the lanes more spacing, or put the labels to the left of their lanes.
- Code blocks scroll sideways inside their `pre` at 1280/32. This is the known shared follow-up.
- Shared breadcrumb (minor 6): shared chrome, still open for the site owner.

### What was verified

- **Programmes.** Read all eight first; none loads weights or data. `python -B run-programmes.py --check` (Python 3.12.8, offline): all eight byte-identical. `build-data.py`, run into scratch, reproduces `llm-observability-data.js` byte for byte. A scratch copy of `verify-models.mjs`: 33,306 comparisons, 0 mismatches (the labs' JS models against the Python programmes over every lab state).
- **histogram_quantile.** Read against the Prometheus functions page (fetched): linear interpolation within the bucket, lower edge 0 when the first bound is positive, the second-highest bound when the rank falls in +Inf, `sum by (le)`. `estimate_quantile` and `estimateQuantile` follow it. The 220 ms → 295 ms example is the one on the Prometheus histograms page (fetched), which also says summaries cannot be aggregated.
- **Averaging percentiles.** Reproduced 0.708 / 2.394 → average 1.551 s against a true 1.270 s, with 1.304 s from summed buckets and 3.4% of requests slower than the average. Lab prose reproduced: 0.855 vs 0.726 (+18%), client default about 1%, p99 1.841 vs 1.241, fitted 1.240 and within 9 ms.
- **Cost.** 154 × 3 + 1,200 × 3.75 + 209 × 15 = 8,097, so $0.00810; window $19.82 against $25.76 without caching. Anthropic's pricing page (fetched): Sonnet 4.6 costs $3 input, $3.75 for a 5-minute cache write, $0.30 for a cache read and $15 output; write 1.25×, read 0.1×. Correct.
- **vLLM.** The metrics design page (fetched) gives `vllm:kv_cache_usage_perc`, the TTFT and inter-token-latency histograms, `request_success_total` by `finished_reason`, and says a preempted request "will be re-scheduled … and re-start its prefill phase". The claim is correct.
- **W3C Trace Context** (fetched): Recommendation of 23 November 2021; 32/16 lowercase hex characters; the sampled flag is the lowest bit; all-zero IDs are invalid. The trace output's child-parent links are span IDs, and both headers are well formed.
- **OTel GenAI** (fetched): client-inference and metrics pages are at status Development. The opentelemetry.io page says the conventions "have moved" to `open-telemetry/semantic-conventions-genai`. The attribute registry lists `gen_ai.system` as deprecated and "Replaced by `gen_ai.provider.name`". Requirement levels match the table; `input_tokens` SHOULD include cached tokens; `finish_reasons` is a string array; messages and system instructions are opt-in and flagged sensitive. `time_to_first_chunk` is measured from the start of the operation including retries; server TTFT "Includes queue time and the prefill phase". TPOT = (duration − TTFT)/(tokens after the first), which matches (D − TTFT)/(N − 1). Bucket boundaries 0.001…10 match the OTel layout.
- **Sampling.** 86.4 M traces, 518.4 M spans, 259.2 GB a day. Tail sampling at 1% keeps 5.56% of traces (all 1,175 errors and all 8,033 slow ones) for 14.4 GB; head sampling at 10% stores 25.9 GB and keeps 129 errors. The tail-sampling README (fetched): Beta, `decision_wait` 30 s, all spans of a trace on one instance, load-balancing exporter. The policy YAML syntax matches.
- **Wilson intervals and judge cost.** 8/10 gives 0.490–0.943; 819/1000 and 791/1000 intervals as printed; 1,566 and 6,036 answers per model. 200 × 5% × $0.003 = $0.03/s = $108/h, and 50% gives $1,080/h. Practice 5: 0.823–0.891 and 0.757–0.889; 2,281 per arm for 0.86 against 0.83.
- **PSI.** With α-smoothing and renormalisation. The 99th percentile over 300 seeded same-distribution days gives thresholds 0.1280 / 0.0939 / 0.0800 (rerun). The day 1–10 range is 0.0267–0.0726; day 11 is 0.2816. The largest terms at 1.20 are in bins 50–100 and 100–150 (0.040 and 0.031), as the prose says. KL at 1.20 depends on ε (0.1290 against 0.2119). The PSI = KL + reverse-KL identity holds.
- **Burn rate.** SRE Workbook (fetched): 1 h/5 m at 14.4 for 2%, 6 h/30 m at 6 for 5%, 3 d/6 h at 1 for 10%; short window 1/12 of the long one; the low-traffic remedies match. Recomputed: 10% for 6 h pages at +213 min and uses 8.33%; 100% for 10 min pages at +8 and clears at +14 (2.31%); 2% for 48 h gives the ticket at 1,919 min (32.0 h), with 8.88% used by then and 13.33% in total. The Prometheus rules use `le="1.0"`, matching the prometheus_client bucket label, and the long and short windows with the right multipliers.
- **Practice.** Recomputed all six. P1: 0.371, 1.381, 2.398, 0.935. P2: 1.0, 2.0, average 1.5, fleet 1.667. P3: 6.2, 8.0, 6.8, 6.4; the 6 h page fires; 5.7%; 4.4 days. P4: 163.3 GB, 4.74, 9.6%, 12.2% (see the minor). P5: as above. P6: a loop over `alerts` gives 0.54, firing at minute 615, and the hand bound e > 0.5345 is right. Leak check: answer and setup tokens searched in the body outside practice, the drawings and labs source, every programme, output, README, provenance and config, and every readout of the 423 lab states. Only coincidental substrings (SVG coordinates, a span time, "0.8235" inside a KL readout, "14.4 GB"). No lab reaches a practice setup: the burn shares do not include 0.54, and no lab takes bucket-count inputs.
- **Bridges and configs.** `prometheus_bridge.py` matches the prometheus_client API (Histogram/Counter/Gauge, `buckets=` with +Inf added automatically, `_total` suffix, `start_http_server`). `otel_bridge.py` matches the OTel Python SDK (TracerProvider, SimpleSpanProcessor(ConsoleSpanExporter), `start_as_current_span(context=…, kind=…)`, `propagate.inject/extract` with the default W3C propagator). The page, README and references all label them, and both configs, as written from documentation and not run, and no output is shown for them. Labelled honestly.
- **Rendered page.** Edge with a real 32 px default font (own profile) at 390/768/1280, direct load (`closure/obs/check.cjs`). Document overflow 0, no console errors, no raw TeX, undefined, NaN, null or Infinity, no process words. Smallest drawing label ≥ 12 px, since every drawing switches to its narrow composition at 390. No label overlaps another, sits outside its drawing or has a stroke through it in the static drawings. The only fill hits are labels inside their own tinted boxes, which is by design. Full sweep: 423 states at each width, each checking labels against strokes, fills, other labels and the drawing bounds, plus the readouts. The only hit is the drift "0" marker (minor). 1280 at 16 px: tables, drawings and labs styled; `observability.css` has 34/34 braces. `find-jsx-comma-text`: clean; no JSX line-break run-ons. Code blocks have learner-facing file names. Looked at every drawing and lab at 390, 768 and 1280 (32 px) and 1280 (16 px), plus seven extreme lab states (`closure/obs/shots/`).
- **Control distance.** Measured myself: each control against every drawing and readout it changes, after operating it. Maximum **828 px at 390/32**: the histogram samples slider against the drawing above it, under the 844 limit. 493 at 768/32, 434 at 1280/32, 253 at 1280/16. Confirmed.
- **Ledger proposal.** Raw-byte SHA-256 of all 29 listed files recomputed: all match, and no file in the programme folder is left unlisted. No ledger row exists yet, as expected for a first revision.

Scratch: `C:/Users/ronak/AppData/Local/Temp/claude/ac4861d101058b57/701e4fc4-ad79-4ae0-8fb2-6895880c08a5/scratchpad/closure/obs/` (`check.cjs`, `math.cjs`, `state.cjs`, `s390.json`, `s768.json`, `s1280.json`, `s1280-16.json`, `runall.out`, `model-parity.json`, `shots/`).

### Corrections after closure round 1 (author, 2026-12-09)

- Blocking 1 (display equations): every display now fits a 350 px column at 32 px. The burn rate is in prose with short symbols ("let s_w be the bad share over a window of length w"), then two short displays, b_w = s_w/(1 − SLO) and u_w = b_w · w/(30 days); no display holds a text sentence. PSI is three short displays: the bin term t_i = (q_i − p_i) ln(q_i/p_i), PSI = Σ t_i, and the two-line identity PSI = D(q‖p) + D(p‖q) introduced by a sentence. KL is written D(q‖p) on two lines; the cost formula is four aligned lines (10⁶ c = …); the histogram quantile is two displays (f, then x̂_q = ℓ + (u − ℓ) f); TPOT uses T₁ for the call's TTFT. `evidence/check.cjs` now measures the inner `.lesson-math-display` as well as `.obs-math`: no display scrolls at 390/16, 1280/16, 390/32, 768/32 or 1280/32. Corrections item 7 and the first verification line are corrected above.
- Blocking 2 (fractional ranks): the histogram lab prints the rank with one decimal when q·N is not whole, in the drawing label and the readout ("rank 0.99 × 50 = 49.5", "Rank 1,187.5 falls in…"). The label moved 7 units lower so it clears the marker circles at every state (the sweep had caught the circle at 50 samples, p99).
- Blocking 3 (identifier breaks): `Id` inserts `<wbr>` after every "." and "_"; `.obs-id` no longer has `overflow-wrap: anywhere`, the table rule for `code` is gone, and card values use `break-word`. Only the hex `traceparent` line (`.obs-hex`) may break anywhere. A new check walks every character of every `code.obs-id` and flags any line break not directly after ".", "_" or "-": none at any tested width. Cards at 390/32: `evidence/shots/otel-attributes-390-32.png`.
- Minors: practice 4 says about 12,700; "which holds 1 request" (plural follows the count); p95 is defined in a clause at its first use in §2 with a forward pointer to §4; the "machine that produced this lesson" wording is gone from §4 and §5 ("not run here; install X and run it to compare"); §4 now says `Histogram.observe` adds one to the bucket the value falls in and the library makes the `le` counts cumulative when scraped; drift "0" markers sit 8 units above the top of today's bar in their bin, and the prose says "rose zeros"; burn-lab lanes are 44 units apart with 14-unit bars, so each label is 14 units clear of the bar above.
- Not changed: code blocks scrolling inside their `pre` (shared follow-up) and the shared breadcrumb.
- Re-verified on a fresh `dist-fix-observability` served on 7179 (7177 was held by another process, PID 32288, not mine). Edge, real fonts: 16 px at 390/1280; 32 px at 390/768/1280 with the full 423-state sweep at each width. Document overflow 0; no label overlap, label outside its drawing, stroke or fill over a label, clipped text, display scroll, identifier break, process word or console error; sweep issues 0 at all three widths; smallest label 13.44 px; largest control gap 828 px at 390/32 (limit 844). Programmes byte-identical on rerun; `verify-models.mjs` 33,306 comparisons, 0 mismatches; leak check 13 coincidental hits, unchanged; `find-jsx-comma-text` clean. Ledger proposal re-hashed. Server stopped, port 7179 free, dist deleted.


## Closure recheck (round 2, 2026-12-09)

Verdict: **NOT ACCEPTED: one blocking defect.** Finding 11 is closed in the attribute table but still open in prose code spans. Every other round-1 item is closed, and the changed labs show no regressions.

Served build: `dist-review238` on http://localhost:4796 (build start 07:17:23). All topic sources are older: the topic file and labs are from 06:59:24, the CSS from 06:41:49, and everything else is unchanged since round 1. All 29 raw-byte SHA-256 hashes in `ledger-row-proposal.json` match, and no file in the programme folder is unlisted. The programmes, saved outputs, data and models have not changed since round 1 (hashes as verified then), so the parity and rerun results carry over.

### Blocking

1. **Finding 11: inline code spans in the prose still break inside words.** The original finding named `gen_ai.usage.input_tokens`. In §3 at 390/32 it renders as `gen_ai.usage.input_t|okens` (`closure/obs/r2/shots/brk0-390-32.png`). These spans also break mid-word at 390/32: `vllm:num_requests_wa|iting`, `vllm:time_to_first_t|oken_seconds`, `vllm:inter_token_lat|ency_seconds`, `localhost:8000/metr|ics`, `{gen_ai.operation.na|me} {gen_ai.request.mod|el}`, `gen_ai.system_instr|uctions`, `gen_ai.server.time_to_first_t|oken`, `gen_ai.server.time_per_outp|ut_token`. `chat assist|ant-small` breaks the same way at 768/32 and 390/16. The cause is the shared `code` rule: these spans compute `overflow-wrap: anywhere`, and the round-2 fix covered only `Id`. Fix: render every multi-part identifier in prose through `Id` (with `<wbr>` after `.`, `_`, `:`, `/` and `-`) or a prose class with `overflow-wrap: normal`. Then rerun the character-walk check on every non-`pre` `code` at 390/32, 768/32 and 390/16. The author's check walked only `code.obs-id`, which is why it reported none.

### Closed

- **Blocking 1 (displays).** All 10 `.lesson-math-display` elements now fit with no overflow (scrollWidth equals clientWidth) at 390/16, 390/32, 768/32, 1280/32 and 1280/16. That makes 350, 350, 691, 760 and 760 px; no display or `.katex-display` on the page overflows. The burn rate is prose plus `b_w = s_w/(1 − SLO)` and `u_w = b_w · w/30 days`. PSI is t_i, Σ t_i and the two-line KL identity, which is correct (expanding the log gives D(q‖p) + D(p‖q)). The other rewritten displays (TPOT with T₁, the four-line cost, f then x̂_q) are equivalent to round 1.
- **Blocking 2 (fractional ranks).** Every reachable fractional rank prints with one decimal: 47.5, 49.5, 142.5, 148.5, 712.5, 742.5, 1,187.5 and 1,237.5. Integer ranks never print a ".0" (all 36 cases checked). The drawing shows "rank 0.99 × 50 = 49.5" and the readout "Rank 49.5 falls in…" (`r2/shots/st-hist-fitted-p99-50-0-390-32.png`).
- **Blocking 3, table part.** The attribute cards at 390/32 break only after `.` or `_` (`r2/shots/table2-390-32.png`).
- **Minors.**
  - Practice 4 now says "about 12,700".
  - "1 request" is singular. The rest of that sentence ("assumes they are spread evenly") reads oddly for one request, but this is trivial.
  - p95 is defined at first use in §2.
  - The "machine that produced this lesson" wording is gone; the page now says "not run here; install … to compare".
  - The `Histogram.observe` wording is correct.
  - Drift "0" markers sit above today's bars at factor 1.60 (`r2/shots/st-drift-a01-160-0-390-32.png`), and the prose says "rose zeros".
  - Burn-lab lanes are 44 units apart, and each bar sits under its own label (`r2/shots/st-burn-2-48h-0-390-32.png`).
- **Regression checks.** Edge with a real 32 px font at 390/768/1280, direct load, full 423-state sweep at each width. 0 label issues: no overlaps, no labels outside a drawing, no strokes or fills over labels other than the signal map's own tinted label boxes, no label under 12 px. Readouts never show undefined, NaN, null or Infinity. Document overflow 0; no console errors; no raw TeX or process words; no scroller apart from code `pre` blocks (the shared follow-up). 1280 at 16 px is styled. Control gaps, each control against every drawing and readout it changes: maximum 828 px at 390/32 (limit 844), 493 at 768/32, 434 at 1280/32, 253 at 1280/16. `find-jsx-comma-text` is clean on the topic and labs files.

Scratch: `C:/Users/ronak/AppData/Local/Temp/claude/ac4861d101058b57/701e4fc4-ad79-4ae0-8fb2-6895880c08a5/scratchpad/closure/obs/r2/` (`check.cjs`, `math.cjs`, `brk.cjs`, `state.cjs`, `s*.json`, `runall.out`, `shots/`).

### Corrections after closure recheck round 2 (author, 2026-12-09/10)

- Blocking (finding 11 in prose): every inline code span in the topic file now renders through `Id`, which inserts `<wbr>` after ".", "_", ":", "/", "(", "," and "-" (57 spans converted; none left as plain `<code>`). `observability.css` sets `overflow-wrap: normal; word-break: normal` on `.obs-flow code:not(pre code)`, scoped to this lesson; only the hex `traceparent` line (`.obs-hex`) may still break anywhere. No shared CSS was edited.
- New check `evidence/codebreaks.cjs`: walks every character of every `code` element outside `pre` and lists each line break with the text on either side (`codebreaks-32-390.json`, `codebreaks-32-768.json`, `codebreaks-16-390.json`). 390/32: 68 inline code elements, 37 wrap, 0 breaks inside a word (for example `gen_ai.|usage.in`, `{gen_ai.|operatio`, `st:8000/|metrics`, `chat |assistan`). 768/32: 16 wrap, 0 mid-word. 390/16: 14 wrap, 0 mid-word. `check.cjs` applies the same rule to all inline code at every width.
- Re-verified on a fresh `dist-fix-observability` served on 7179 (7176 was held by another process). Edge, real fonts, 16 px at 390/1280 and 32 px at 390/768/1280 with the full 423-state sweep per width: document overflow 0; no label, stroke, fill, clipped-text, display-scroll, code-break, process-word or console issues; sweep issues 0; largest control gap 828 px at 390/32. `find-jsx-comma-text` clean. Ledger proposal re-hashed; server stopped; dist deleted.


## Closure recheck (round 3, 2026-12-10)

Verdict: **ACCEPT.**

Served build: `dist-review241` on http://localhost:4796 (build start 2026-12-10 03:47:39). The topic sources are older than the build: the topic file is from 2026-12-09 07:37:42, the CSS from 07:37:12, and the other files from earlier. All 29 raw-byte SHA-256 hashes in `ledger-row-proposal.json` match, and no file in the programme folder is unlisted.

- **Last blocker (finding 11, prose code spans): closed.** The topic file has no plain `<code>` left; every inline span goes through `Id`, which adds a `<wbr>` after `. _ : / ( , -`. `observability.css` sets `overflow-wrap: normal` on `.obs-flow code:not(pre code)`; its braces balance (36/36).
  - My own character-level check (`closure/obs/r3/brk.cjs`) walks every character of every `code`/`.obs-id` element outside `pre` and flags a line break between two letters or digits. It found two hits at 390/32, 768/32 and 390/16, and neither is a mid-word break:
    - The `traceparent` hex line (`.obs-hex`) is allowed to break anywhere by design (`r3/shots/brk0-390-32.png`).
    - `chat assistant-small` breaks at its space. The tool flags it only because a space collapsed at the end of a line has zero width (`r3/shots/brk0-768-32.png` shows "chat | assistant-small").
  - Every previously failing identifier now breaks at a separator: `gen_ai.usage.input_tokens`, the `vllm:` metric names, `{gen_ai.operation.name} {gen_ai.request.model}`, `localhost:8000/metrics` and `open-telemetry/semantic-conventions-genai`.
- **Regressions: none.**
  - Edge with a real 32 px font. At 390 I ran the full 423-state sweep; at 768 and 1280 I checked the static page and every control's gap.
  - 0 label issues of any kind: overlap, outside the drawing, stroke or fill over a label, under 12 px. The only fill hits are the signal map's own tinted label boxes.
  - Readouts never show undefined, NaN, null or Infinity. Document overflow 0, no console errors, no raw TeX or process words, and no sideways scroller apart from code `pre` blocks (the shared follow-up).
  - All 10 display equations fit at 390/32, 390/16 and 768/32.
  - 1280 at 16 px is styled.
  - Control gaps: 828 px at 390/32 (limit 844), 493 at 768/32, 434 at 1280/32 and 253 at 1280/16.
  - `find-jsx-comma-text` is clean.
- **Still open, not blocking:** code blocks scroll inside `pre` (shared follow-up), and the shared breadcrumb is small (site owner). A trivial wording point remains in the histogram readout: "assumes they are spread evenly" when the bucket holds 1 request.

Scratch: `C:/Users/ronak/AppData/Local/Temp/claude/ac4861d101058b57/701e4fc4-ad79-4ae0-8fb2-6895880c08a5/scratchpad/closure/obs/r3/` (`brk.cjs`, `check.cjs`, `math.cjs`, `s*.json`, `runall.out`, `shots/`).
