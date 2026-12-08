# Edge & On-Premise Deployment Architectures — skill-conformance review

Reviewed: 2026-12-08, source as of commit 472a8301 (no working-tree changes to this topic; last changed in 42b9cbba, 2026-09-28; first written in 8aa9d7bd, 2026-04-21). Reviewer: independent.
Verdict: material improvements — **FULL rewrite required**

## Scope and status

- Source: `src/learn/data/topics/edge-on-premise.jsx` (one hand-written file, 1,090 lines) using only the old shared primitives. No manuscript, lab components, topic CSS, programme bundle, saved results or claim ledger.
- **No ledger row** in `docs/teaching/lesson-delivery-progress.json`; inventory: content/implementation `not-started`, design `individual-design-required`, `prerequisiteIds: []`. A later rewrite must produce a first `ledger-row-proposal.json` in this folder at **revision 1 with no `previousRevisions`**, and the delivery record it names.
- Overlaps `on-device-slms-small-language-models`, `edge-inference-tensorrt-coreml-tflite`, `post-training-quantization-ptq`, `gptq-awq-advanced-ptq-methods-for-llms`, `kv-cache-memory-management` and `queueing-theory-for-llm-serving`; the rewrite should link these for quantization, KV memory and sizing rather than restate them.

### Why a full rewrite, not targeted fixes

1. **Wrong numbers at the core.** The worked sizing programme prints 18 GPUs where its own code gives 120; fleet capacity is overstated 1,000×; two exercise answers are off by 33× and 1,000×; the KV-cache exercise triples its own result (findings 1–2).
2. **Legal and hardware statements that would mislead a practitioner:** cloud inference on patient records called "a HIPAA violation"; MLX said to run on the Neural Engine; a non-existent "Llama 3.1 13B"; 70B FP16 on two 48 GB L40S (finding 3).
3. **Labs: none.** Memory budget, latency crossover and fleet routing are all natural controls, none is offered.
4. **Foundational drawings missing:** no picture of the three tiers and the routing path, no memory map of a device (weights, KV cache, runtime), no latency budget drawn as segments.
5. **Raw TeX on the page** (§3) and invented "benchmark" plots and feasibility scores.
6. **Practice answers printed** in plain view, two with visible self-correction ("Wait — let's recalculate correctly").
7. **Programmes:** 13 unnamed blocks (three text tables), no bundle; no library route (llama.cpp / Ollama / MLX-LM commands a learner can run, with measured output).
8. **Missing sections:** further learning, references in the shared ending, readiness / next step, recap; 0 links.

Keep after correction: the four forcing functions (sovereignty, latency, offline, economics), the tier model, the latency inequality, the fallback router with circuit breaking, offline buffering and sync, thermal throttling, pinned software stacks, fleet rollout heterogeneity and the "regional is not sovereign" caution.

## Material findings

1. [A/D] **Printed outputs do not reproduce (Python 3.12.8, run offline).**
   - 4c cluster sizing (50 QPS × 3,000 tokens, H100 at 1,800 tok/s, 70 % target): page prints **18 GPUs, 3 nodes, 12.6 kW, $32,400/month, 4 % headroom**; the code gives **120 GPUs, 15 nodes, 84 kW, $216,000, 1 %** (150,000 tok/s ÷ 1,260). The `p99_latency_ms` argument is unused and `gpu_count_latency` just copies the throughput bound, although the comments describe an Erlang-C rule. `monthly_cost_on_prem` uses a cloud rental rate.
   - 4b model selector: the "smartphone" list omits Gemma 2 9B, which the code returns (5.1 GB ≤ 6, 130 ms ≤ 150); the smartphone case uses the Jetson TTFT column; the M4 Pro column is never used.
   - Exercise 1 (13B INT4 + FP16 KV cache, 40 layers × 40 heads × 128 × 2,048 × 8 sessions): page prints 42.9 GB KV and **57.5 GB total, "fits, but barely"**; actual **13.4 GB KV, 27.9 GB total**. The mitigations (INT8 to 21.5 GB, …) inherit the error. `kv_heads = 40  # both K and V` is wrong as a comment (the leading 2 already counts K and V).
   - Exercise 4: printed "Error rate at completion: 0.575 %"; actual **0.500 %** (day 16 updates all 8,000 servers). The block uses `math` without importing it.
   - §4 intro: "All five implementations below were executed in Python and outputs embedded verbatim" — false, and process language.
2. [A] **Arithmetic in prose and solutions.**
   - §3 fleet: 1,000,000 users × 20 tok/s = **20 million tok/s**, not "20 billion".
   - Exercise 3: 20 QPS × 3,500 × 86,400 ≈ 6.05 B tokens/day → at $3/MTok **≈ $544 K/month**, not "~$18 M/month".
   - Exercise 5: 1.8 T tokens/month = 1.8 M MTok × $5 = **$9 M/month**, not "$9,000,000,000 … $9 billion"; at 100 K MAU **$180 K/month**, not "$180 M". The printed comment "18,000,000,000,000 (18T)" is followed by "Wait — let's recalculate correctly".
   - §1: 1,000 km of fibre is ~5 ms one way (~3.3 ms in vacuum), not "at least 6–7 ms".
3. [A] **False legal, hardware and software statements.**
   - "When a hospital system wants an LLM to summarize patient records, cloud inference is … in most jurisdictions, a HIPAA violation": HIPAA permits cloud processing under a Business Associate Agreement; AWS, Azure, Google Cloud, OpenAI and Anthropic offer BAAs. The decision matrix repeats it ("BAA not required"); SOC 2 is listed as a law restricting data location (it is an attestation report). Rewrite §1 and the matrix with what each regime actually requires, and cite.
   - "MLX operations execute on whichever processor — CPU, GPU, or Neural Engine — is fastest": MLX runs on the CPU or GPU on a device the user selects; it does not use the Neural Engine.
   - "Llama 3.1 13B" (4b table) does not exist (Llama 3.1: 8B, 70B, 405B).
   - 4c hardware table, "70B model … FP16 weights": 140 GB of FP16 weights do not fit two L40S (96 GB); "H200 single-GPU for 70B" leaves ~1 GB of a 141 GB card for KV cache.
   - "The M5 chip announced in 2026" versus the sources' "announced at WWDC25"; the M5 was announced in October 2025.
   - "Snapdragon 8 Gen 4" is marketed as Snapdragon 8 Elite; "Intel Gaudi 3 edge variants" — no such product found.
   - NIST AI RMF "governs AI risk practices for federal agencies and FedRAMP-compliant systems": it is voluntary guidance; the generative-AI profile is NIST AI 600-1 (2024), not a "2025 update" cited from a consultancy blog.
   - "instruction-following tasks lose more than arithmetic tasks" under INT4: published quantization studies more often find math and reasoning the more sensitive; source or drop.
   - Unsourced or unverifiable: the INT8/INT4/INT2 "quality retention" table (99.5 / 97.5 / 88 %), "98.1 % on MMLU-Pro" (a Medium post), Ollama MLX "1.6× prefill", LM Studio "237 vs 149 tok/s" and "LM Link", Dell "4,000 customers", Outposts second generation "January 2026", "one MLOps engineer per 8–16 nodes", "voice … LLM budget under 150 ms".
4. [A/C] **Figures contradict the text and show invented measurements.**
   - TTFT-by-tier plot, labelled "(April 2026)", is hand-entered; the prose says "the crossover where edge server becomes slower than cloud occurs at high concurrent load", but the plotted edge line is below the cloud line at every point (580 vs 720 ms at 100 users).
   - Feasibility heatmap: the prose says "7B INT4 at 4 GB runs on every hardware class including mid-range phones", the heatmap gives 7B on a mid-range phone **0**. Scores (100/80/30 …) have no defined meaning. Uses the `green` colour scale. Evidence: `feasibility-heatmap-green-390.png`.
   - Routing stepper versus 4e code: step 2 uses a device latency of 65 ms (code: 50 ms); step 3 checks a "confidence 0.82 above threshold 0.60" that the lesson never defines; step 5 routes "to device unconditionally" when offline, whereas `route_request` raises `ValueError` if the request exceeds the device's limits.
5. [E] **Raw TeX in rendered prose.** §3 shows `8 \times 10^9 \times 16 / (8 \times 10^9) = 16\ \text{GB}`, `T_{cloud}`, `T_{edge}`, `L_{LAN}` and `RTT > T_{edge} - T_{cloud} + L_{LAN}` as source text (TeX inside `<Code>`), at every width and font size.
6. [C] **Foundational drawings missing** — see gaps 1–5. The tier comparison is a text table in a code block; the routing flow is formatted text in a stepper.
7. [D/B] **Practice answers on the page.** All five exercises are followed by full solution code with outputs in plain view. Exercise 2 repeats the §3 inequality with near-identical numbers; exercise 3 repeats the §3 sizing example's method. Fix: hints and solution disclosures, numbers unreachable from the body, and an implementation task (e.g. add a circuit breaker to `route_request` and reproduce a given routing trace).
8. [E] **Page-level sideways overflow** at 390 with a 32 px font: **320 px**, from the §3 memory display equation. 768, 1280 and 390/16 px are clean.
9. [E] **Text below 12 px**: heatmap title and all cells 10 px (fixed); plot ticks 11.9 px at 390; "Pause & reflect" label 9 px (16 px font). Stepper bodies use inline `fontSize: 12` that does not follow the reader's font size.
10. [E] **Unnamed code blocks.** All 13 render as `edge-on-premise-deployment-architectures-example-NN.*`.
11. [B] **Process language.** "verified and current as of April 2026", "outputs embedded verbatim", "Derived from AWQ/GPTQ benchmarks … April 2026", "Wait — let's recalculate correctly".
12. [C] **Colour.** Green heatmap scale; edge-server series green; green "ROUTE TO …" text in the stepper. Against the inference vocabulary (no green decoration; simulated values must not look like hardware measurements).

## Diagram and illustration gaps

1. **The three tiers and the routing path (core object).** Currently a text table and prose. Proposed: device, edge server, on-prem cluster and cloud drawn as boxes on a network map with link latencies (on-chip, LAN, WAN), what data crosses each boundary (shaded where sovereignty is violated), and one request's route with the router's decision at each hop. Place at the start of §2.
2. **Memory map of a device.** Currently a formula and code. Proposed: a bar the size of the device memory (e.g. 8 GB phone, 64 GB Jetson) filled with weights at the chosen bit width, KV cache per session × sessions, runtime and OS; lab controls: model size, bit width, sessions, context length; readout: fits / does not fit and the free margin. Practice values must be unreachable.
3. **Latency budget.** Currently an inequality. Proposed: two horizontal stacked bars (cloud: RTT + queue + prefill; edge: LAN + queue + slower prefill) on one millisecond axis, with the crossover RTT marked; control: RTT.
4. **Quantization error.** Currently a quality table. Proposed: a weight histogram before and after 4-bit rounding with the grid levels drawn, and the outlier channel AWQ protects; link to the quantization lessons for depth.
5. **Fleet rollout.** Currently code. Proposed: fraction of servers on the new model over days as a staircase with the fleet error rate beneath it.
6. **Offline buffer and sync.** Currently code. Proposed: a timeline of connectivity (online/offline bands), buffered events accumulating, and a sync burst when the link returns, with the buffer limit and dropped events shown.

## Minor findings

1. The edge tier row "7B–13B (4-bit)" disagrees with §2's "7B–70B with careful quantization on higher-end appliances".
2. "INT2 … recovers 8× the memory" — it reduces memory 8×.
3. "A TensorRT engine compiled for H100 will not run on an H200": both are SM 9.0; say engines are tied to the GPU model by default and hardware-compatibility builds exist.
4. GCP Distributed Cloud "via Anthos": Anthos is now GKE Enterprise.
5. H100 cost figures differ across lessons ($30 K per GPU here, $200 K per server in the TCO lesson, $250–400 K per node here); reconcile.

## Verified clean

- `node scripts/find-jsx-comma-text.mjs`: clean. Process-word grep: "canonical" (meaning a source-of-truth artifact) and `b_original` (a variable name); acceptable.
- No literal `undefined`/`null`/`NaN`/`Infinity` in rendered text; no console or page errors; the five-step stepper reaches both ends with nothing outside its card.
- 4a, 4d, 4e and exercise 2 outputs reproduce; the §3 sizing example (32 GPUs), exercise 3's GPU count, lease and capex figures and the 16.7-month payback recompute; 70B INT4 ≈ 35 GB and 405B INT4 ≈ 203 GB support the heatmap's row sizes with overhead.
- Heatmap table and plot fit at 390 and 1280; sideways scrollers are `pre` blocks only; no SVG label overlaps or is crossed by a line (32 px, three widths).
- The served chunk `dist-review217/assets/edge-on-premise-DgC3LdMe.js` contains no local paths; no other served files.
- No topic CSS file, so no brace balance to check; at 1280 with the 16 px font the stepper, heatmap and plot are styled.

Evidence in this folder: `feasibility-heatmap-green-390.png` (green scale; 7B on mid-range phone scored 0 while the text says it runs).

Scratch: `scratchpad/review/inf4/edge/` (`code/run-*.py` outputs, `pass/`, `pass16/`).
