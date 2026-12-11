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

## Corrections

Full rewrite, 2026-12-09, by the topic author. New lesson sources: `src/learn/data/topics/edge-on-premise.jsx` (entry, same route id, title and manifest mapping), `src/learn/components/lesson-labs/EdgeOnPremShared.jsx`, `EdgeOnPremDrawings.jsx`, `EdgeOnPremLabs.jsx`, `edge-on-premise.css`, `src/learn/data/edge-on-premise-models.js`, `src/learn/data/edge-on-premise-data.js` (generated from the programmes' JSON) and the bundle `public/learn-code/edge-on-premise/` (8 programmes, 1 command sketch, README, data-provenance, saved stdout). Old section anchors (`1-why-it-exists` … `11-self-check-exercises`) are kept as aliases.

### Material findings

1. **Printed outputs do not reproduce.** Every number on the page now comes from a programme that was run here (Python 3.12.8, offline, HF_HUB_OFFLINE=1) and whose stdout is shown verbatim. The 4c sizing calculator, 4b selector and old exercises are gone. Cluster sizing (section 11) keeps the method with the recomputed example (10 QPS × 4,000 tokens / (1,800 × 0.7) = 31.7 → 32 GPUs), states that the per-GPU rate must be benchmarked, and links Inference Cost Economics, Queueing Theory and TCO for the rest. KV arithmetic is `2·L·H_kv·d_h·s` with the factor 2 named as K and V. The "All five implementations … embedded verbatim" sentence is removed.
2. **Arithmetic in prose and solutions.** Fleet example: 1,000,000 phones × 20 tok/s = 20 million tok/s (section 10). Fibre: c/1.47 ≈ 4.9 µs/km, ~5 ms one way per 1,000 km (section 1). The old exercises 3 and 5 are replaced; no self-correction text remains.
3. **False legal, hardware and software statements.** HIPAA: cloud processing permitted under a BAA, citing HHS's cloud guidance; GDPR Chapter V transfer mechanisms and the 10 July 2023 DPF adequacy decision; SOC 2 described as an auditor's report; FedRAMP as an authorisation of cloud services; decision table rewritten without "BAA not required". MLX: CPU or GPU only, per its unified-memory docs; Core ML is the Neural Engine route. "Llama 3.1 13B" removed (models used: Llama 3.2 3B, Llama 3.1 8B/70B, Qwen2.5 14B, configs cited). 70B: 141 GB in BF16 needs two 80 GB GPUs before any KV cache (section 11); no L40S claim. M5 date, "Snapdragon 8 Gen 4", "Gaudi 3 edge", Dell/HPE/Outposts/LM Studio/Ollama-MLX marketing figures, the INT8/INT4/INT2 retention table, 98.1% MMLU-Pro, "instruction-following loses more", "one MLOps engineer per 8–16 nodes" and "voice under 150 ms" are all removed rather than restated. NIST AI RMF cited as voluntary, with AI 600-1 (26 July 2024) from NIST's page.
4. **Figures contradicting the text / invented measurements.** The hand-entered TTFT plot and the feasibility heatmap are removed. Quantitative figures are now either analytic with stated assumptions (fit lab, latency lab), real published measurements with source (speed lab: llama.cpp discussion 4167), real model weights (Q4_0 blocks from GPT-2), or outputs of seeded/scripted programmes (router trace, offline buffer, rollout), each labelled as such. The routing stepper is replaced by a drawing of `router.py`'s actual trace; offline requests fall back or are queued exactly as the code does.
5. **Raw TeX.** All formulas are KaTeX `MathBlock`/`InlineMath`; long formulas are split into separate blocks (weights and KV; cloud and edge TTFT).
6. **Foundational drawings missing.** See the diagram gaps below.
7. **Practice answers on the page.** Seven new tasks with hints and worked solutions in disclosures, numbers and settings not reachable from the body or labs (checked by `scratchpad/fix-edge/lab_states.mjs` over every lab state plus a rendered-text scan); task 4 is an implementation task (breaker variant) with an exact trace to reproduce; task 7 is an open diagnosis with criteria.
8. **Page overflow at 390/32.** No display equation is wider than the column; verified in the browser pass below.
9. **Text below 12 px.** All drawing text is 14 drawing units with narrow compositions so it renders ≥ 12 CSS px at 390/32; no inline fixed font sizes.
10. **Unnamed code blocks.** Every block uses `RemoteCodeBlock` with a learner-facing file name.
11. **Process language.** Removed; reference dates appear once in the references section.
12. **Colour.** No green. Tiers: device cyan, site amber, cloud violet in every drawing; memory parts blue/rose/grey; formats violet/blue/cyan; failures rose with a cross, hatch or dash as a second cue.

### Diagram and illustration gaps

1. Tiers and routing path: `EpTiers` at the start of section 2 (boxes, LAN/WAN latencies, dashed site boundary, a sensitive path and a cloud path).
2. Memory map: `EpFitLab` (bar of weights + KV + runtime against four devices' free memory; controls model, format, KV tokens).
3. Latency budget: `EpLatencyLab` (two stacked bars, network/queue/prefill, edge-total line, crossover RTT in the readout; controls RTT and prompt length).
4. Quantization error: `EpQuantBlocks` (two real GPT-2 blocks on the 16-level Q4_0 grid, typical and outlier), plus `EpSpeedLab` for why bits matter to decode speed.
5. Fleet rollout: `EpRollout` (staircase target vs actual share and fleet error rate, better and worse model, gates).
6. Offline buffer and sync: `EpOfflineTimeline` (online windows, buffer level, limit, cumulative drops).
Added: `EpRouterTrace` (circuit breakers through an outage) and `EpAirGap` (signed bundle across an air gap).

### Minor findings

1. Tier sizes are now stated once (device ~3B at 4 bits; site 8B–70B depending on memory) and follow from the fit lab.
2. "INT2 recovers 8×" removed; Apple's 2-bit on-device model cited instead.
3. TensorRT: engines tied to the device type by default; hardware-compatibility levels (Ampere-plus) trade speed, per NVIDIA's engine-compatibility page.
4. GCP Distributed Cloud / Anthos paragraph removed with the vendor survey.
5. H100 cost figures removed; costs are routed to the TCO and inference-cost lessons.

### Removed on purpose

The vendor survey (Dell, HPE, AWS Outposts, Azure Local, GCP Distributed Cloud, LM Studio, Ollama, Qualcomm AI Hub figures): unverifiable or marketing numbers, and dated quickly; the runtime table keeps the technical distinctions. The four forcing functions, tier model, latency inequality (now with measured edge rate), fallback router with circuit breaking, offline buffering and sync, thermal throttling, pinned stacks, fleet rollout heterogeneity and "regional is not sovereign" are kept, each rewritten and corrected.

### Author checks (2026-12-09/10)

Build `dist-fix-edge` on port 7175 (stopped, dist deleted). `evidence/browser-checks.json` (from `evidence/check.cjs`): 390, 768 and 1280 px with 16 px and a real 32 px default font (Edge profile); no page overflow, no clipped text, no raw TeX or literal undefined/NaN, smallest drawing label 13.4 px, no label/stroke/fill collisions in any drawing; every lab state swept (fit 96, speed 5, latency 136 with prompt sampled every 250 tokens); largest control-to-target gap 819 px at 390/32; no console errors. Practice leak check `evidence/leak.py` against rendered body, programmes and all lab states (`lab_states.mjs`): only coincidental shared numbers remain ("16.0" inside "16.06 GB"; "35 ms" as an unrelated lab total), no reachable task. `node scripts/find-jsx-comma-text.mjs` clean on all changed files. Screenshots `evidence/tiers-390-32.png`, `evidence/quant-blocks-1280.png`. Programmes run offline with Python 3.12.8 (GPT-2 from the local Hugging Face cache, no downloads); llama.cpp is not installed here, so `llama_cpp_route.sh` is labelled as an unrun sketch. One build failed while another author's `multi-region-global.jsx` was mid-edit; the rebuild after it parsed passed.


## Closure (round 1, 2026-12-10)

Independent closure reviewer. Server http://localhost:4796 (dist-review241, build started 03:47:39 on 2026-12-10). Every topic source (entry jsx, four lab/drawing/CSS files, two data modules, the 26 bundle files) was last changed on 2026-12-09, before the build; the served bundle is byte-identical to `public/learn-code/edge-on-premise/`; the served chunk `edge-on-premise-BFeKBTSc.js` and the bundle contain no local paths. The 33 SHA-256 hashes in `ledger-row-proposal.json` recompute from raw bytes; revision 1, no `previousRevisions`.

**Verdict: not accepted. Three blocking defects (below); everything else is closed.**

### Blocking

1. **Display equations scroll sideways (finding 8 / caller check).** On a direct load at 390 px with a 32 px font, six of the seven `.lesson-math-display` blocks scroll inside their box: KV memory 379/350, decode bound 716/350, cloud TTFT 443/350, edge TTFT 418/350, crossover 364/350, GPU count 392/350 (scrollWidth/clientWidth). At 768/32 the decode bound still scrolls (716/691). The page itself does not overflow (0 px), so the Corrections' "no display equation is wider than the column" is not true; the author's `check.cjs` measured only the outer `.ep-math` wrapper, which never scrolls because the inner display does. 1280 (16 and 32 px) is clean. Required: recompose these displays (short symbols such as r for tokens per second and b for bytes per token defined in prose, `aligned` line breaks, splitting the fractions) so that no `.lesson-math-display` has scrollWidth > clientWidth at 390/32 and 768/32, and measure the inner element.
2. **Inline code identifiers break inside the token.** Rendered breaks: `-|-offline` (390, 768 and 1280 at 32 px), `--|metrics` (1280/32), `--|port` (390/32), `llama-|bench` (390/32 twice, 768/32). Required: keep short inline code unbroken in this lesson (for example `.ep-flow :not(pre) > code { white-space: nowrap; }`, checking that nothing then overflows at 390/32).
3. **Left/right wording for a stacked drawing.** The air-gap caption says "The left column runs where the model is built; the right column runs on the isolated site", but the narrow composition used at 390/32 stacks the build side above the site side. Required: wording true at every width (for example "The build side ... the site side ...").

### Minor (not blocking)

- Code-block file-name headers of the shared `RemoteCodeBlock` break mid-name at 390/32 (`block_quant.py.std|out.txt`, `onnx_runtime_brid|ge.py`, `offline_buffer.py.stdout.tx|t`); shared component, known follow-up.
- Practice 4 worked solution: "Compared with the original" is a process word; say "Compared with the breaker in router.py".
- Air-gap narrow drawing: the vertical arrow (x = 180) passes about 2 px to the right of "media" in "air gap: removable media"; move the label left or the arrow right so they do not touch.
- `data-provenance.md` calls the H100's 8 GB "memory kept for the operating system", while the lesson calls it "10% ... for the engine's own use"; use one description.
- Practice 6: "about twice the requests per day" understates the two-day case (z = 3 in two days needs 2.8 times the requests, in three days 1.9 times); say "two to three times".

### What was checked

- **Programmes, offline (Python 3.12.8, HF_HUB_OFFLINE=1, copies in scratch so public files were not touched):** `memory_budget`, `latency_budget`, `router`, `air_gap_bundle`, `offline_buffer`, `fleet_rollout` reproduce their saved stdout byte for byte (after CRLF and console-encoding normalisation), and `router_trace.json`, `offline_buffer.json`, `fleet_rollout.json` are identical. GPT-2 was already in the local cache, so `block_quant.py` was rerun: identical output (perplexity 23.810 / 24.052 / 728.135 / 26.368, bytes, 12 and 5 codes used) and identical `quant_blocks.json`. `onnx_runtime_bridge.py` rerun (onnxruntime 1.20.1): logit gap 1.8e-04, every file size and perplexity identical (652.2/163.5/164.2/235.3/365.6 MB; 23.810/261.931/202.828/859.501/26.167); timings differ on this run (fp32 19.97 ms, int4 4.55 ms, int4-head32 9.09 ms), as the lesson says they will; the int4 speed-up (4.4x here, 4.2x saved) and the doubling with an FP32 head hold.
- **Memory fit:** weights N b / 8, KV 2 L H_kv d_h s per token, plus 0.5 GB runtime; the 0.5 GB and the OS reserves (2/4/4 GB, 10% of the H100) are labelled planning assumptions in text and provenance. Body figures recomputed: 131,072 B/token, 1.07 GB at 8k, 6.48 GB total, 16.06 GB F16, 17.2 GB at 128k, 43.15 / 141.2 GB for 70B; model shapes and embedding sizes (128256 x 4096 etc.) check against the configs.
- **Decode bound:** bandwidth / (weights without untied input embedding + KV so far); 5.66 GB/token gives 21.2 / 36.2 / 592 tok/s. The five llama.cpp rows (M1, M2 Pro, M4 Pro, M3 Max, M2 Ultra: bandwidth, pp512 and tg128 for F16/Q8_0/Q4_0) match discussion 4167 exactly (fetched 2026-12-10); shares 83/79/70% (M4 Pro), 44% (M2 Ultra Q4_0), ratios 2.95 and 0.95 recompute.
- **GGUF blocks:** Q8_0 (d = amax/127, round half away, 34 B/32) and Q4_0 (d = signed max / -8, codes min(15, x/d + 8.5) truncated, low/high nibble j and j+16, 18 B/32) match ggml's reference quantizers; quantize README gives 8.5008 / 4.8944 / 16.0005 bpw for Llama 3.1 8B (fetched). Q4_0 output layer at higher precision in llama.cpp files: correct.
- **ONNX Runtime claims** (dynamic quantization computes activation scales on the fly; MatMul4BitsQuantizer block-wise, symmetric int4, MatMulNBits; RTN/GPTQ/HQQ) match the current quantization page.
- **Runtimes table:** MLX CPU/GPU per operation via stream, no Neural Engine (unified-memory page); TensorRT engines tied to the device type by default, Ampere-plus and same-compute-capability levels at some cost (engine-compatibility page); llama.cpp, MLC, Core ML and ExecuTorch rows are accurate.
- **Legal:** HHS 2016 cloud guidance (cloud provider is a business associate, usable under a BAA; confirmed via search, page itself returned 403); GDPR Chapter V Arts 44-49; DPF adequacy 10 July 2023 (EC press-release page returned no text; date is the known decision date); SOC 2 as an attestation and FedRAMP as an authorisation are correct; NIST AI RMF voluntary (NIST page) and AI 600-1 released 26 July 2024 (search). Practice 7's answer (remote access is a transfer, Art. 9 special category, BAA per service) is sound.
- **Latency and routing:** latency formulas, the 451 / 114 / 2,249 ms crossovers and practice 3 (745.2, 583.5, 58.5, 721.7 ms, 556 ms per 100 tokens) recompute; the lab's JS (`edge-on-premise-models.js`) uses the same constants as `latency_budget.py`. Router narrative and drawing match `router.py`'s trace (rings, crosses, breaker bars 22-55 s cloud, 58 s on site, queues at 44 and 66 s; no sensitive request reaches the cloud). Practice 4 was implemented from its spec and gives exactly the stated result column, half-open after 55 s and the site breaker opening at 66 s.
- **Air gap / offline / rollout:** bundle checks, 34 offline hours, drops from hour 38, 505 + 250 = 755 of 5,040 (15%), rollout z values and shares match the outputs. Practice 5 simulated: first drop hour 96, 7,280 dropped by day 30 (4.6%), 60,000 buffer first drops about day 197, 2,640/h removes all drops.
- **llama_cpp_route.sh:** labelled unrun in the file, the text and the references; `-m`, `-c`, `-np`, `--host`, `--port`, `--metrics`, `--offline`, `llama-quantize ... Q4_K_M`, `llama-bench -p 512 -n 128` and `convert_hf_to_gguf.py --outtype --outfile` all exist in the current READMEs; with `-np 4` set explicitly the unified KV buffer is off by default, so "4,096 each" holds.
- **Practice:** all seven answers recomputed (1: 6.41 + 4.30 + 0.5 = 11.21 GB, 34.5 / 24.2 / 27.1 / 54.3 tok/s; 2: 16.0 bound, 76% and 47%; 6: z = 1.27/day, 5.60 days). Leak scan of every number in the practice section against the pre-practice body, the references, all 741 lab states (fit 96, speed 5, latency 640 at every 50-token step) and every bundle file: only coincidences (197.1 tok/s, 23.5 tok/s, inputs like 128 or 8,000); no answer or setup reachable. No presets or graded gates.
- **Browser (Edge, real 32 px default font at 390/768/1280, and 1280 at 16 px):** no page overflow on direct load; tables fit (card layout at 390); no console errors; author's label checker rerun independently on every lab state (latency at every 50-token step at 390): smallest label 13.4 px, no overlaps, no strokes or fills over labels, nothing outside its drawing. Control gaps measured per control after operating it, to the nearest edge of every element it changed: largest 819 px at 390/32 (fit-lab KV slider to the drawing; under 844), 448 at 768/32 and 1280/32, 159 at 1280/16. Drawings looked at in screenshots at all four settings: tiers, fit, speed, quant blocks, latency, router, air gap, offline, rollout render correctly and are styled at 1280/16; no green (online band is dark cyan). CSS braces balanced (32/32); `find-jsx-comma-text.mjs` clean; no JSX line-break run-ons; process-word grep only the item above.

Evidence and scripts: `scratchpad/closure/edge/` (`out/` reruns, `p4p5.py`, `pass.cjs` and `shots/pass-*.json` with screenshots, `check50.cjs`).

### Corrections after closure round 1 (2026-12-10)

1. **Display equations.** Recomposed with short symbols defined in the prose and `aligned` line breaks: KV memory split after 2TL; decode bound now r ≤ B/m (r tokens per second, m bytes read per token, defined before it); cloud and edge TTFT split after the queue term, the edge rate written r_e; the crossover on three lines; the GPU count as G = ⌈QT/(Ru)⌉ with G, Q, T, R and u defined in the sentence after it. The check now measures the inner `.lesson-math-display`, `.katex-display` and `.katex` elements (scrollWidth against clientWidth) at 390/32, 768/32, 390/16, 768/16, 1280/32 and 1280/16.
2. **Inline code.** `.ep-flow :not(pre) > code` is `white-space: nowrap`. The six identifiers that are too long for a 390/32 line use a `LongCode` element that breaks only at `<wbr>` part boundaries (`llamacpp_|apple_|measurements|.json`, `onnx_|runtime_|bridge.py|.stdout.txt`, `MatMul4Bits|Quantizer`, `quantize_|dynamic`, `llama_cpp_|route.sh`, `memory_|budget.py`). Character-level check: every other inline code element renders on one line, every LongCode text part renders on one line, and no code fragment extends past the column, at all six settings.
3. **Air-gap caption.** It now reads "The build side … the site side …", which holds whether the drawing is side by side or stacked.

Minors: practice 4 now says "Compared with the breaker in router.py"; in the narrow air-gap drawing the label is two lines starting at x = 18 ("air gap:" / "removable media"), well clear of the arrow at x = 180; data-provenance.md now describes the reserves the way the lesson does (2/4/4 GB kept by the operating system and other programs, 8 GB = 10% of the H100 for the engine's own use); practice 6 says "two to three times the requests per day". The shared `RemoteCodeBlock` file-name header breaks remain a shared-component follow-up.


## Closure recheck (round 2, 2026-12-10)

Same independent reviewer. Server http://localhost:4796, dist-review243 (build started 04:32:20); the changed sources (topic jsx 04:23, drawings, CSS and data-provenance.md 04:16) are older than the build, and the served chunk `edge-on-premise-CMqLy53_.js` carries the new air-gap caption. All 33 SHA-256 hashes in `ledger-row-proposal.json` recompute from raw bytes.

**Verdict: ACCEPT.** All three round-1 blockers and all four lesson minors are closed; no regressions found.

1. **Display equations: closed.** I measured `.ep-math`, `.lesson-math-display`, `.katex-display` and every `.katex` (scrollWidth against clientWidth, and right edge against the `.ep-flow` column) on a direct load: none scroll or extend past the column at 390/32, 768/32, 1280/32 or 1280/16 (each display 350/350 at 390, 691/691 at 768). Screenshots at 390/32 (`shots2/math-all-390.png`) show all seven legible, with the aligned breaks reading naturally. The new symbols (r, m, r_e, G, Q, T, R, u) are each defined in the adjacent prose; the KV formula 2TL × H_kv d_h s is the same quantity as before.
2. **Inline code: closed.** Character-level check of all 29 inline `code` elements at the same four settings: every plain one renders on a single line, every `LongCode` part renders on a single line (breaks fall only at the `<wbr>` boundaries), and no code element extends past the column. No mid-token code breaks remain (`--offline`, `--metrics`, `--port`, `llama-bench` all whole).
3. **Air-gap caption: closed.** It reads "The build side ... the site side ...", true for both compositions.

Minors: practice 4 now says "Compared with the breaker in router.py"; the narrow air-gap label is two lines clear of the arrow (zoomed screenshot); data-provenance.md describes the reserves as the lesson does; practice 6 says "two to three times". The only remaining word breaks at 390/32 are the shared `RemoteCodeBlock` file-name headers (shared follow-up, not blocking) and ordinary hyphen breaks in captions.

Regressions: no page overflow, no sideways scrollers, no console errors at the four settings; label checker on every lab state at 390/32 (fit 96, speed 5, latency 640 at every 50-token step): smallest label 13.6 px, no overlaps, strokes or fills over labels; control gaps unchanged (819 px at 390/32, 448 at 768/32 and 1280/32, 159 at 1280/16); CSS braces balanced (34/34). Leak scan of the practice numbers against the new body, all 741 lab states and the bundle: the same coincidences as round 1 and no reachable answer; the only process-word hit is the `original` variable inside `block_quant.py`, a code identifier.

Evidence: `scratchpad/closure/edge/` (`pass2.cjs`, `shots2/`, `mathshot.cjs`, `check50.cjs`).
