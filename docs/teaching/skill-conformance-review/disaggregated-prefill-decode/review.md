# Disaggregated Prefill & Decode — skill-conformance review

Reviewed: 2026-12-08, source as of commit 472a8301 (no working-tree changes to this topic; last changed in 42b9cbba, 2026-09-28; first written in 02b89014, 2026-04-21). Reviewer: independent.
Verdict: material improvements — **FULL rewrite required**

## Scope and status

- Source: `src/learn/data/topics/disaggregated-prefill-decode.jsx` (the manifest maps the topic to this file; single hand-written file, sha256 `92213abd…`), using only the old shared primitives. No manuscript, lab components, CSS, programme bundle, saved results or claim ledger.
- **No ledger row** in `docs/teaching/lesson-delivery-progress.json`; inventory reports content/implementation `not-started`, design `individual-design-required`. The fix must produce a first `ledger-row-proposal.json` here at **revision 1, with no `previousRevisions`**, and the delivery record it names.
- Written in the April 2026 template; judged against the full current standard.

### Why a full rewrite, not targeted fixes

1. **Labs: none.** Two text steppers, one invented plot, one invented heatmap. Nothing lets the learner change prompt length, interconnect, pool sizes or arrival rate and see TTFT, inter-token latency and transfer time respond.
2. **The cost model at the heart of the lesson is wrong** (findings 1–2): prefill and decode time formulas misstate what dominates, every printed programme result differs from what the code prints, and one programme crashes.
3. **Foundational drawings missing:** the two-pool architecture with KV blocks moving between devices, and the co-located interference time line (the canonical DistServe/Splitwise picture).
4. **Practice:** exercise 1's answers are printed openly in a "Hints" code block; exercises 2–5 have **no hints or solutions at all**.
5. **Programmes:** nine unnamed blocks; no bundle; no library route a learner can run (vLLM's `--kv-transfer-config` with a connector, or SGLang/Dynamo); the "vLLM" block is an invented class, not vLLM's API.
6. **Research basis:** none recorded; paper results are misquoted and adoption claims are unsourced (finding 3).
7. **Missing sections:** further learning, technical references in the shared ending (sources are a text list inside a code block), readiness/next step, recap, links to KV cache management, continuous batching/chunked prefill, prefix caching and the routing/autoscaling lessons (0 links in the file).

Retain after correction: the prefill/decode resource contrast, the KV-transfer-on-the-critical-path framing and size formula, layer-wise pipelining, prefix-aware decode placement, the failure modes (transfer bottleneck, pool imbalance, block leaks and leases, retry semantics, per-phase metrics) and the exercise scenarios.

## Material findings

1. [A] **Timing model misstates what dominates.**
   - §1 and §3 say prefill time is dominated by O(n²) attention and "doubling the prompt quadruples prefill time". For Llama-3 70B at 4,000 tokens, the weight matmuls are about 2·70e9·4000 = 5.6e14 FLOPs and attention about 4·80·4000²·8192 = 4.2e13 FLOPs (recomputed): the linear term is >10× larger, so prefill is close to linear at these lengths. State when the n² term takes over.
   - §3 decode time counts only KV-cache reads (0.39 ms/token). Each decode step also reads all weights (≈140 GB in BF16, ≈42 ms at 3.35 TB/s), which dominates at small batch; batching amortises weight reads, which is the reason decode batches at all. The 0.4 ms decode step used in every simulation follows from this omission.
   - "A modern H100 can sustain roughly 100 BF16 FLOPs per byte": 989 TFLOP/s ÷ 3.35 TB/s ≈ 295.
   - The prefill time for 4,000 tokens is "~200 ms" in §2/§3, 800 ms from the lesson's own `prefill_duration(4000)`, and "~8ms" in the §4c comment.
2. [A/D] **No printed programme result reproduces; one programme crashes; the comparison is unfair.** Blocks run in page order (Python 3.12.8, NumPy 2.4.4):
   - §4a co-located TTFT: page p50/p95/p99 220/3,841/7,203 ms; actual **200/1,198/1,684 ms**.
   - §4b disaggregated: page 288/712/1,104 ms and "6.5× improvement"; actual **4/818/818 ms**. The comparison runs co-located on one GPU against 4 prefill + 8 decode workers, and the disaggregated simulator never models decode at all, so the gain comes from extra prefill GPUs, not from disaggregation.
   - §4c transfer times are all 10× too small on the page: 4k tokens over 400 Gbps is **26.2 ms** (page 2.7), 32k is **209.7 ms** (page 21.5), 4k over 25 Gbps is **419.4 ms** (page 42.5), 512 tokens is 3.4 ms (page 0.3). Exercise 1's own hint (5.37 GB → ~107 ms over IB) contradicts §4c. The conclusion "Ethernet makes disaggregation impractical … 13 ms" rests on the wrong numbers (actual effective overhead 5.2 ms with the stated pipelining model).
   - §4d crashes: `hashlib.sha256(bytes(tokens))` raises `ValueError: bytes must be in range(0, 256)` because token IDs exceed 255. The printed "56% hit rate, 18.43 GB saved" was never produced.
   - §4e table: every row differs; for example 512 tokens prints `True` (page `False`) and 16,000 tokens at 20/s gives 102.4 ms interference (page 10.0). `disagg_wins = interference > transfer/1000` compares a per-step stall with a per-request cost divided by an arbitrary 1,000.
   - Fix: one named programme in which both arms get the same GPUs, decode is modelled with weight + KV reads and batching, transfer uses the formula shown, and every figure and sentence is read from its saved output.
3. [A] **Paper and adoption claims misquoted or unsourced.**
   - Splitwise is credited with "2–3× improvements in p99 TTFT". Its abstract (arXiv 2311.18677, fetched 2026-12-08) reports 1.4× throughput at 20 % lower cost, or 2.35× throughput at the same cost and power, and no TTFT figure.
   - DistServe's 7.4×/12.6× matches the abstract, but the stated baselines ("vLLM, Orca and AlpaServe") and models ("OPT-13B through OPT-66B") must be checked against the paper's evaluation section; the abstract names neither.
   - "Meta, LinkedIn, Mistral, and HuggingFace run disaggregated serving in production through vLLM … confirmed" — no source.
   - "Mooncake … prefix sharing across geographically distributed decode workers" is not what the paper describes.
   - §6 plot caption "consistent with published DistServe results" for invented points.
   - Exercise 5(a) asserts 7.4× goodput implies vLLM ran at "~13.5% of its theoretical capacity"; goodput under SLO is not capacity.
   - Fix: quote each paper's measured setting, and drop adoption claims without a source.
4. [B/D] **Practice incomplete and leaking.** Exercise 1's answers (5.37 GB, 107 ms, 1.3 ms, 1,716 ms, 236 ms and the verdict) are printed in an open "Hints" code block under the prompt. Exercises 2–5 have no hint and no solution, so learners cannot check them. Fix: hints and solutions in disclosures for every task, changed numbers, and an implementation task (for example add per-layer pipelining with a finite link to the simulator and reproduce a given TTFT breakdown).
5. [C/A] **Invented figures labelled as results.** The p99-vs-concurrency plot ("illustrative") and the GPU-utilisation heatmap (labelled "(%)" but filled with fractions 0.70–0.95, and its "decode GPUs show high HBM utilisation that does not show in a compute metric" story) come from no programme or source.
6. [E] **Page-level sideways overflow** with a 32 px default font: 435 px at 390 and 76 px at 768, caused by the §3 display equations (decode-time fraction with `KV_bytes_per_layer`). With the normal 16 px font the page still scrolls sideways by 33 px at 390 (the `16.38 MB` line); 1280/16 px has no overflow. Fix: shorter symbols, stacked lines or a labelled local scroller.
7. [E] **Text below 12 px.** Both `StepTrace`s: title 10 px, `TokenStream` captions 10 px, counter and Prev/Next 11 px; heatmap title, labels and cells 10 px. KaTeX sub- and superscripts also render at 9–11.6 px with the 16 px font. Fixed pixel sizes ignore the reader's font size (measured at 16 px and 32 px defaults). Plot ticks 11.9 px at 390/32 px.
8. [E] **Unnamed code blocks.** All nine blocks render as `disaggregated-prefill-decode-example-NN.*`, including the decision matrix (block 7) and the reference list (block 8), which are text typeset as code.
9. [C] **Colour.** Green (`#4ade80`) marks "decode continues", "transferred" and "KV cache ready", and the same green is used for the decode worker in one step and for transfer completion in another; red marks blocked decodes; purple, gold and blue change roles between steps. No identity binding for requests or devices, as the inference vocabulary requires.
10. [C] **"Figures" are word chips in bordered cards.** The interference and the transfer pipeline are each a row of labelled chips per step, not a time line or a drawing of devices and KV blocks.

## Diagram and illustration gaps

1. **Co-located interference time line (canonical figure).** Currently a chip stepper and prose. Proposed: one GPU's iteration time line with decode ticks for requests A–C (identity colours) and a long prefill block that stalls them; the stall and each request's inter-token gap measured; then chunked prefill (Sarathi) as a second row so the learner sees the alternative before disaggregation.
2. **Two-pool architecture.** Currently prose. Proposed: router, prefill pool and decode pool drawn as devices; a request's KV blocks (paged, layer-labelled) leaving a prefill GPU over a labelled link (NVLink/IB/Ethernet with bandwidth) into the decode GPU's block table; first token emitted on the decode side.
3. **Layer-wise transfer pipeline.** Currently a chip stepper. Proposed: two aligned lanes (prefill layer compute, layer KV transfer) with per-layer blocks to scale, showing the exposed tail; numbers from the lesson's formula.
4. **Lab: when does disaggregation pay?** Controls: prompt length, link bandwidth, prefill:decode GPU split (same total GPUs). Drawing: the two time lines above; readout: TTFT, inter-token latency and transfer time from a model the page runs, compared with co-located on the same GPUs. Practice values must be unreachable.
5. **KV block lease life cycle.** Currently prose (§9). Proposed: a state diagram (allocated on P → in transfer → owned by D → freed) with the timeout edge, used for exercise 3.
6. **Roofline placement of the two phases.** Currently prose. Proposed: a roofline with prefill and decode (batch 1 and batch 64) points placed from computed arithmetic intensity.

## Minor findings

1. "All papers verified against arXiv and publisher records in April 2026" is a process note to learners.
2. The §9 retry paragraph says a re-run prefill "reflects a different random state if temperature is nonzero"; prefill computes the KV cache deterministically, and sampling state is separate. Reword.
3. "INT8 halves it again" (relative to FP8): both are 1 byte per value.
4. "GB200 NVL72 … designed specifically around high-bandwidth decode" is unsourced.
5. Raw subscript notation in prose code spans (`C_token`, `F_rate`, `B_net`, `KV_bytes_per_layer`).
6. The opening says "Using the examples and labs"; there are no labs.

## Verified clean

- `node scripts/find-jsx-comma-text.mjs`: clean.
- No raw TeX or literal `undefined`/`null`/`NaN`/`Infinity` at 1280/390/768 (32 px).
- No console or page errors; both steppers reach both ends with nothing outside their cards; no page overflow at 1280.
- §2/§3 KV-size arithmetic recomputes: 16.38 MB per layer and 1.31 GB for 4,000 tokens; 10.5 GB for 32,000; ≈105 ms for 1.31 GB over 100 Gbps.
- The heatmap table fits at 390 and 1280; sideways scrollers are `pre` blocks only.
- The served chunk `disaggregated-prefill-decode-BQedS2Sy.js` contains no local paths; the topic has no other served files.

- No topic CSS file exists (all styling is inline in the old primitives), so there is no brace balance to check; at 1280 with the normal 16 px font the page, steppers, heatmaps and plots are styled.

Evidence kept in this folder: `chip-stepper-1280-16px.png` (the request-lifecycle "figure" as word chips in a bordered card; raw `tok_1` underscores; 10–11 px text at 16 px).

Scratch: `scratchpad/review/dpd/` (`code/all.py`, `code/no4d.py` runs, `pass/report-32-*.json`, `pass16/`, screenshots).

## Corrections

Full rewrite, 2026-12-08, by the topic author (not an independent review). Route id, manifest entry and topic file name are unchanged; the old section anchors (`1-start-with-the-problem`, `2-build-the-intuition`, `3-make-the-idea-precise`, `4-from-scratch-implementation`, `5-production-implementation`, `6-visual-walkthrough`, `7-decision-matrix`, `8-what-scales-and-what-doesn-t`, `9-failure-modes-and-gotchas`, `10-primary-sources`, `11-self-check-exercises`) are kept as hidden aliases. A copy of the replaced topic file is in `original/`.

Lesson sources: `src/learn/data/topics/disaggregated-prefill-decode.jsx`; `src/learn/components/lesson-labs/DisaggShared.jsx`, `DisaggDrawings.jsx`, `DisaggLabs.jsx`, `disaggregation.css`; `src/learn/data/disaggregation-models.js`; `public/learn-code/disaggregation/` (five Python programmes, four saved stdout files, one vLLM launch script, README.md, data-provenance.md).

Research (all read 2026-12-08): DistServe arXiv 2401.09670 v3 abstract and evaluation section (OPT-13B/66B/175B; baselines vLLM and DeepSpeed-MII, not Orca/AlpaServe; 4 nodes × 8 A100-80GB, 25 Gb/s cross-node; SLO attainment 90%; transfer < 0.1% of latency; low-affinity placement keeps P/D pairs on NVLink); Splitwise arXiv 2311.18677 v2 abstract and body (1.4× throughput at 20% lower cost or 2.35× at equal cost and power; no TTFT figure; layer-wise transfer over InfiniBand; A100/H100, Llama2-70B, BLOOM-176B); Mooncake arXiv 2407.00079 abstract (525% only in simulated scenarios, 75% more requests in real workloads; KV store from CPU/DRAM/SSD; early rejection); Sarathi-Serve arXiv 2403.02310 v3 abstract; Llama 3 paper Table 3 (70B shape); NVIDIA H100 page (1,979 sparse BF16 TFLOP/s, 3.35 TB/s, 900 GB/s NVLink); vLLM "Disaggregated Prefilling (experimental)" (does not improve throughput; connector list) and "NixlConnector usage" (producer/consumer commands, proxy, decode pulls over RDMA, kv_load_failure_policy fail/recompute, kv_lease_duration 30 s); NVIDIA Dynamo 1.7.1 disaggregated serving page (NIXL VRAM-to-VRAM, when it helps and when not); Hao AI Lab DistServe blog (further learning). Claims about Meta/LinkedIn/Mistral/HF adoption, GB200 design intent, Dynamo "30×", and "Mooncake geographic prefix sharing" had no source and were dropped.

### Material findings

1. **Timing model.** Section 2 now derives prefill FLOPs as 2Wn + 2Ldn² (causal), states the share of attention (3.6% at 4,000 tokens, 23.2% at 32,000, 54.7% at 128,000) and the crossover n = W/(Ld) ≈ 106,000 tokens, and says doubling a short prompt roughly doubles prefill. Decode step = max(FLOPs/F, (2W + kΣc)/B) includes the 139 GB weight read (10.4 ms per step at batch 1 on a 4×H100 replica), which is why batching helps. Ridge point is 295 FLOP/byte (989.5 dense TFLOP/s ÷ 3.35 TB/s). One prefill time (145.8 ms for 4,000 tokens on the replica) is used consistently; all are labelled roofline lower bounds.
2. **Programmes.** Every number comes from programmes that run here (Python 3.12.8, standard library only) with saved stdout shown on the page: `phase_costs.py`, `disagg_sim.py`, `prefix_placement.py`, `kv_lease.py`, sharing `dg_common.py`. The comparison is fair: one simulation gives co-located, chunked and disaggregated arrangements the same eight replicas and the same seeded trace; decode is modelled with weight + KV reads and batching; KV memory admission; transfers use the formula shown, layer-wise with link contention. Transfer numbers recomputed (4,000 tokens: 26.2 ms at 400 Gb/s, 419.4 ms at 25 Gb/s; 32,000: 209.7 ms). The prefix programme hashes token IDs as 4-byte integers (`array('I')`), fixing the `bytes()` crash, and the page explains the old failure. The break-even function with its arbitrary /1000 is gone; section 10 replaces it with reasoning from the measured comparison. The page's JavaScript model matches the Python programmes exactly (`verify-models.mjs`, `model-parity.json`: constants, prefill/step times, 12 transfers, 10 simulations, all fields).
3. **Paper claims.** Splitwise quoted from its abstract (no TTFT claim); DistServe's baselines/models/network/SLO attainment from its evaluation section; Mooncake's 525% labelled simulated; unsourced adoption claims and the "consistent with DistServe" plot removed; practice 7 asks the learner to correct the "13.5% of capacity" reading (goodput is not capacity).
4. **Practice.** Seven tasks, each with Hint and Worked solution disclosures and new numbers/contexts: cache and transfer for a different model (64 layers, FP8, 12,000 tokens, 200 and 10 Gb/s); a roofline ceiling question on a different accelerator; schedule choice against two SLOs; pool sizing with Little's law; a lease trace with different timings; an implementation task (shared fabric link in `disagg_sim.py`; answers only in the solution, computed by a modified copy not shipped); reading the paper headlines.
5. **Invented figures.** The illustrative p99 plot and the fraction-filled heatmap are removed. Every quantitative drawing is computed from the cost model the page runs (one-request time line, roofline, interference time lines, pipeline lab, serving lab) and labelled as roofline bounds/simulation.
6. **Sideways overflow.** Display equations are short and sit in labelled keyboard-focusable local scrollers; see Verification for document overflow.
7. **Text below 12 px.** All drawings use 13–14-unit labels with narrow compositions; see Verification for the smallest rendered label.
8. **Unnamed code blocks.** Every block is a named file fetched from `public/learn-code/disaggregation/`; the decision matrix and reference list are prose and the shared references ending.
9. **Colour.** Requests A, B, C, D keep blue, cyan, violet, amber in every drawing that shows them; prefill work amber and decode work blue in role drawings, each stated in its caption or key; arrangement hues only in the serving lab, labelled by text. No green.
10. **Word-chip figures.** Replaced by drawings of time lines, devices, KV blocks and layer lanes (below).

### Diagram gaps

1. Interference time line (`DgInterference`, section 3): one replica, decodes of A–C as iterations with per-token dots, D's whole prefill stalling them (≈156 ms), and a chunked-prefill row (gaps ≈19 ms).
2. Two-pool architecture (`DgArchitecture`, section 4): router, prefill replicas as GPU groups, D's 80 layer slabs crossing a labelled link into D1's block grid, decode replica chosen up front, tokens out of D1.
3. Layer-wise transfer pipeline (`DgPipelineLab`, section 5): two lanes to scale, 80 blocks each, exposed tail bracketed; controls for prompt length, link and KV precision.
4. "When does disaggregation pay?" lab (`DgServingLab`, section 6): arrival rate, prompt length, prefill/decode split of the same 8 replicas, link; time lines of one replica of each kind and 99th-percentile TTFT and token-gap bars for all three arrangements; readout with prefill busy share, decode batch, exposed transfer and medians.
5. Lease life cycle (`DgLease`, section 9) with timeout edges, backed by `kv_lease.py` and vLLM's documented `kv_lease_duration`; used by practice 5.
6. Roofline (`DgRoofline`, section 2) with prefill (512, 4,000 tokens) and decode (batch 1, 64, 256) placed from computed intensity. Also a foundational one-request time line (`DgOneRequest`, section 1).

### Minor findings

1. The "verified in April 2026" process note is gone; references carry their read date once.
2. Retry wording corrected: a re-run prefill reproduces the same cache; sampling happens afterwards.
3. FP8 and INT8 are both 1 byte; the page says INT8 saves the same as FP8.
4. GB200 claim removed.
5. Notation is typeset (KaTeX) everywhere; no raw subscripts in prose.
6. The opening describes the two labs that exist.

### Removed on purpose

The old `simulate_disaggregated` / break-even code, the invented "vLLM coordinator" class (replaced by the documented `vllm serve` + NIXL commands, marked not run), the decision-matrix code block (its content survives as section 10's questions), the "what scales" paragraphs (independent pool scaling, network as a bottleneck and pool-ratio sensitivity survive in sections 4, 6 and 9), and the hardware-heterogeneity claim about GB200. All retained items from the review survive: the resource contrast (section 2), KV transfer on the critical path and its size formula (section 5), layer-wise pipelining (section 5), prefix-aware decode placement (section 7), and the failure modes (transfer bottleneck, pool imbalance, block leaks and leases, retry semantics, quantisation scales, thrashing, cross-pool authentication, per-phase metrics: section 9). The five old exercise scenarios survive in changed form as practices 1, 4, 5, 2/3 and 7.

### Verification (author, 2026-12-08)

- Programmes: all five Python files run with Python 3.12.8 (`-B`, standard library only); each saved `.stdout.txt` was regenerated and then compared byte for byte with a fresh run (identical). `vllm_nixl_launch.sh` was not run (no GPUs, vLLM not installed); the page and README say so. `node verify-models.mjs` → JavaScript models identical to the Python programmes (`model-parity.json`, no problems; about 140 ms per simulation in Node).
- Every number in prose, captions and practice solutions was recomputed from the programmes or the models (including the lab walkthrough states: 1P, 25 Gb/s, 500-token prompts, 24/s with 5P; and practice 6 via a modified copy of `disagg_sim.py` kept in scratch, not shipped).
- `node scripts/find-jsx-comma-text.mjs` on all changed .jsx files: clean. `npm run check:repository` and `check:content`: pass. `check:site-build` not run (it checks the shared `dist/`, which this author must not build).
- Production build to `dist-fix-disagg`, preview on 7170, Edge with real 32 px and 16 px default fonts at 390, 768 and 1280 (`evidence/check.cjs` + `check-fn.cjs`; `evidence/report-32.*`, `report-16.*`): document overflow 0 everywhere; no element outside the viewport; no SVG label overlap, label outside its drawing, stroke/arrow through a label or later fill over a label; smallest SVG label 12.6 px at 390 (both fonts, narrow compositions), 12.5 px at 768/32, 13.7 px at 1280/32; no raw TeX, `undefined`, `NaN`, `null` or process words (pattern includes new/earlier/original/retained…); no console errors. Lab sweep at 32 px, all three widths: pipeline lab every prompt step (500–32,000 by 500) × 4 links × 2 precisions; serving lab 5 rates × 3 prompt lengths × 3 splits × 2 links: 0 issues. Control distance (operate each control, diff every drawing/readout in its lab, gap to each changed one): largest 830 px at 390/32 (limit 844), 603 at 768/32, 622 at 1280/32. Text clipping (`textclip.cjs`, disclosures open): 0 at all widths. Practice disclosures opened and scanned: no raw TeX or run-ons; all code blocks carry learner file names, none `-example-NN`.
- Leak check (`evidence/leak.cjs`, `leak.json`): every practice answer and setup value against the body outside practice, drawing labels, all programme files and lab text over 1,520 lab states. 30 hits, all coincidental numbers in unrelated quantities (axis ticks, readouts of different settings, e.g. a lab prompt of 12,000 tokens on the 80-layer model vs practice 1's 64-layer FP8 model); no practice setup or answer is reproduced.
- Looked at every drawing and both labs at 390 and 1280 (16 and 32 px); kept three screenshots in `evidence/`.

Open: independent review of this rewrite; the vLLM script remains unvalidated here; shared change suggestion: none needed (topic CSS and shared-wrapper copies are topic-local).


## Closure (round 1, 2026-12-09)

Independent closure reviewer; did not write the rewrite. Server http://localhost:4796 (dist-review224, build start 21:52:50 on 2026-12-08). Every topic source is older than the build start (newest `DisaggLabs.jsx` 21:29:47); the served chunk `disaggregated-prefill-decode-81gLy2uU.js` contains the rewrite and no local paths; every file in `dist-review224/learn-code/disaggregation/` is byte-identical to `public/`. The 18 raw-byte SHA-256 hashes in `ledger-row-proposal.json` recompute exactly.

**Verdict: not accepted — 3 material items (all small), plus minors.** The cost model, programmes, parity, simulation fairness, paper claims, labs and the 32 px layout are otherwise sound.

### Material (blocks closure)

1. **Narrow lease drawing mislabels the normal path** (`DgLease`, narrow composition used at 390/32). The only "lease expires" label sits beside the solid owned-by-D → freed arrow (x = 128, just right of it), not beside the dashed timeout lines at x = 270/300. A learner reads the normal read-report edge as the timeout edge; the wide composition labels these correctly ("read report" solid, "lease expires" on each dashed edge). Fix: label the solid edge "read report" and put "lease expires" against the dashed edges in the narrow composition; while there, stop the held → freed dashed horizontal crossing the read → freed dashed vertical. Evidence: `scratchpad/closure/dpd/out/fig6-390-32.png`.
2. **Practice 5 worked solution is wrong about the 2 s lease.** It says "a healthy read starting at 4 s renews to 6 s". With the lesson's own rule (`kv_lease.py`: a heartbeat renews only before expiry), the lease granted when the prefill ends at 0 s expires at 2 s, two seconds before the read starts; the blocks are freed at 2 s and the read at 4 s is refused. Fix the reasoning: the blocks are gone before any read starts; even a read starting immediately would lose its lease between 3 s heartbeats. The conclusion (lease must exceed heartbeat interval plus delay) stands.
3. **Lease heartbeat timing does not match the cited vLLM page.** The NixlConnector page (fetched 2026-12-09) says: "While the request is queued on the decoder, periodic heartbeats automatically extend the lease", and the blocks are freed if "neither a heartbeat nor a read notification arrives" before expiry. The lesson attributes its model to vLLM but sends heartbeats only during the read: section 9 ("the decode replica starts reading and each heartbeat renews the lease"), `DgLease` ("being read by D / heartbeats renew") and `kv_lease.py` docstring ("While it reads, the decode replica sends heartbeats … This is the shape of the lease that vLLM's NIXL connector documents"). Under vLLM, case 4 (decode stalled, reads at 40 s) would keep its lease if the request was queued on a live decoder. Fix: say vLLM's heartbeats come from the decode side while the request waits in its queue and the read notification ends the lease; relabel the waiting state (e.g. "queued / being read by D") or state plainly that the programme's read-time heartbeat is a simplification. If `kv_lease.py` changes, rerun and resave its stdout (it is byte-stable here) and update the hashes.

### Minor (record or fix)

1. Further learning, Hao AI Lab blog: "a small worked example of one GPU split into two" is inaccurate. The post compares one co-located A100 (goodput 1.6 rps per GPU) with a 2P1D arrangement on three GPUs (about 3.3 rps per GPU); no GPU is split.
2. Section 6 walkthrough: "five prefill replicas keep disaggregated TTFT below co-located TTFT" at 24/s, 3,000 tokens holds only at the 99th percentile (223 vs 280 ms); the medians are 131.4 vs 125.7 ms. Say "99th-percentile TTFT".
3. Practice 2's setup value "131,072 bytes per token" is practice 1's first computed answer (64 × 8 × 128 × 2 × 1). Change one of them.
4. Practice 4 asks "how would you split ten replicas?" but the solution assigns five (3P + 2D) and leaves five aside; either answer for all ten or reword the question.
5. `disagg_sim.py` lets a prefill replica keep prefilling while its link queue grows without bound (no prefill-side KV memory back-pressure). The 25 Gb/s runaway is still correct in direction; one sentence noting the idealisation would help.
6. Model parity: the author's 10 cases match exactly; of 4 extra cases I added (chunked 30/s 500 tok 25 Gb/s; disaggregated 6/s 500 tok 7P 25 Gb/s; disaggregated 30/s 12,000 tok 6P 1,600 Gb/s; chunked 6/s 32,000 tok), one differs in `ttft_p50` by 3.6e-15 s (summation order). Displayed values cannot differ; "identical" is slightly overstated.
7. Shared follow-ups (do not block): KaTeX display scrollers at 390/32 (largest 478 px, labelled and focusable) and code `pre` scrollers.
8. Control distance is within the rule but tight: serving-lab arrival-rate slider to readout 830 px at 390/32 (limit 844).

### What I checked

- **Cost model** (recomputed by hand and against `phase_costs.py`): W = 80 × (2·8192² + 2·8192·1024 + 3·8192·28672) + 128,000·8192 = 69.50 billion multiplying weights, 2W = 139.0 GB; 139 GB ÷ 13.4 TB/s = 10.37 ms, 10.42 ms with batch-1 KV at context 2,000; arithmetic 0.04 ms; ridge 989.5 / 3.35 = 295.4; crossover W/(Ld) = 106,048 tokens for C = 2Wn + 2Ldn² (causal: 4d FLOPs per key over n²/2 pairs); attention shares 3.6 / 23.2 / 54.7%; prefill 4,000 = 145.8 ms; prefill/decode ratio 14.0; batch-256 intensity 120.4; tokens/s 49× from batch 1 to 64; KV 327,680 B/token, 1.31 GB / 10.49 GB; transfers 26.2 / 419.4 / 209.7 ms; exposed-time formula derived independently (last arrival c + Lp when p > c) and matches 275.48 / 1.31 / 65.76 ms; 189%.
- **Programmes**: all four Python programmes rerun with Python 3.12.8 `-B`; stdout byte-identical to the saved files. `vllm_nixl_launch.sh` matches the NixlConnector page's commands verbatim (env vars, `kv_producer` / `kv_consumer`, `kv_load_failure_policy` "fail", Qwen/Qwen3-0.6B, proxy path and flags) and is honestly presented as not run on the page, in the README and in its header.
- **Simulation fairness**: same 8 replicas and seeded trace for all arms; whole-prompt prefill as its own iteration (co-located), chunk + all decodes (chunked), decode modelled with weight + KV reads and batching, KV admission on whole-request reservations, layer-wise transfer with per-link queueing. The disaggregated arm emits the first token from the decode replica (one extra step, as with vLLM's proxy), which slightly penalises it. Fair.
- **Prose numbers**: section 6 parts 1–4 and the lab walkthrough (1P, 25 Gb/s, 500-token prompts at 14/s, 24/s with 5P) rerun; all as stated apart from minor 2. Practice answers 1–7 recomputed; practice 6 via a scratch copy with one shared link: 274.4 ms / 2.97 ms at 400 Gb/s, 19,196.6 ms / 11,586 ms at 100 Gb/s, as stated.
- **JS ↔ Python parity**: the author's verifier rerun as a scratch copy with 4 extra cases (minor 6).
- **Research claims** fetched: Splitwise abstract and HTML (1.4× at 20% lower cost, 2.35× at same cost and power, no TTFT; >50% power cap with almost no token-phase slowdown; flat token-phase power; layer-wise InfiniBand transfer; A100/H100, Llama2-70B, BLOOM-176B); DistServe abstract and HTML (7.4× / 12.6×, >90%; OPT-13B/66B/175B; vLLM and DeepSpeed-MII; 4 × 8 A100-80GB, 25 Gbps; <0.1% transfer for OPT-175B; low-affinity placement on NVLink; prefill-decode interference "intensifies with a longer prefill"); Mooncake abstract (525% simulated, 75% real, CPU/DRAM/SSD store); vLLM disaggregated-prefill page (experimental; does not improve throughput; NIXL, Mooncake, LMCache connectors); Dynamo 1.7.1 page (VRAM-to-VRAM NIXL, non-blocking, KV-aware prefill routing, low concurrency and decode-KV bottleneck caveats; the Dynamo link resolves). Hao AI blog: see minor 1. H100 and Llama 3 shape figures agree with the published specifications.
- **Browser** (Edge, persistent profiles with real 32 px and 16 px default fonts; `scratchpad/closure/dpd/pass.cjs`): direct load at 390/768/1280 (32 px) and 1280 (16 px): document overflow 0 (also with all 16 disclosures open); no raw TeX, undefined/NaN/null, `-example-NN` names or run-ons; no console errors; smallest SVG label 12.64 px at 390/32, 12.48 at 768/32, 13.72 at 1280/32, 13.0 at 1280/16; no label outside its drawing, no label overlap, no line through a label, no later fill over a label. Sweeps: pipeline lab every prompt step (500–32,000 by 500) × 4 links × 2 precisions at 390/32 (every 2,500 at 768/1280); serving lab rate {4,10,14,18,24} × prompt {500,2500,4000,6000,8000} × split {1,2,4,5,7} × 4 links at 390/32 (500 states) and × split {1,4,7} × 2 links at 768/1280: 0 issues. Control gaps (each slider at both ends and default, every button, measured to every drawing and readout of its lab): worst 830 px at 390/32, 603 at 768/32, 622 at 1280/32, 264 at 1280/16. Looked at every drawing and lab at 390/32 and the lease, architecture and serving lab at 768/32, 1280/32 and 1280/16; the 1280/16 page is fully styled. Topic CSS braces balanced (35/35 in source and served CSS). `find-jsx-comma-text.mjs` clean on the four .jsx files. Process-word grep over all topic files and programmes: no hits other than "DistServe's authors" (plain meaning).
- **Leak check**: every practice answer and setup value searched in the body outside practice, drawing code and all programme files: only coincidental substrings (e.g. "1462.9 ms" containing "62.9"); practice 6's answers are not computed by any shipped file. Cross-practice: minor 3.

Evidence: `scratchpad/closure/dpd/` (`sweep.log`, `out/log-*.txt`, `out/fig*-{390,768,1280}-{32,16}.png`, `runs/*.out`, `model-parity.json`, `p6/shared.py`).

## Corrections (closure round 1, 2026-12-09)

Author response to "Closure (round 1)".

### Material

1. **Narrow lease drawing.** In the narrow composition the solid owned-by-D → freed edge is now labelled "read report", and a single rotated "lease expires" label sits between the two dashed timeout lines. The dashed lines no longer cross: the outer line (from "held on P") now enters "freed on P" at its lower anchor and the inner line (from the claimed state) at its upper anchor.
2. **Practice 5.** The setup now matches the lesson's heartbeat rule (heartbeats every 3 s from when the decode replica queues the request at 1 s). The solution's first part: heartbeats at 1, 4, 7, 10 s, so the blocks are freed at 22 s, 11 s after the crash. The 2 s lease part is reasoned correctly: the heartbeat at 1 s renews to 3 s, the next is due at 4 s, so the lease expires at 3 s while the request is still queued. The blocks are freed before the read starts, and the read at 4 s is refused. The conclusion is unchanged.
3. **Heartbeat timing.** Matched to vLLM's NixlConnector page: heartbeats come from the decode replica from the moment it holds the request in its queue, while it waits and while it reads. `kv_lease.py` was rewritten that way, with an explicit queue time. The docstring quotes the documented behaviour. The cases are now normal hand-off; a busy decode replica that reaches the request only at 40 s, kept alive by queue heartbeats; a crash during the read; and no decode replica taking the request, followed by a late read. It was rerun and its stdout resaved. Section 9's prose, the `DgLease` state ("claimed by D / queued or reading") and caption, README.md and data-provenance.md now say the same. The case figures quoted in prose come from the new output (freed at 40.5 s, 28.5 s after the crash; late read at 40 s refused).

### Minor

1. Hao AI Lab entry: now describes one co-located GPU (about 1.6 requests per second of goodput) against two prefill GPUs and one decode GPU (about 3.3 per GPU).
2. 24/s walkthrough: now says the 99th-percentile TTFT is lower (223 against 280 ms) and the medians are within a few milliseconds.
3. Practice 2 now uses 163,840 bytes per token; the ceiling is 16 × 10⁹ / (1000 × 163,840) ≈ 97.7, still below the ridge of 250. It no longer repeats practice 1's answer.
4. Practice 4 now asks for a split of all ten replicas, and the solution answers it: 6 prefill + 4 decode (29% busy, 21% of slots), or 7 + 3 (24%, 28%). It explains why prefill gets the larger share and why 3 + 7 is worse.
5. Section 6 now has a sentence on the missing prefill-side back-pressure. The model lets a prefill replica keep prefilling while its link queue grows. A real one would fill its KV memory and stop admitting prompts, which moves the queue but not the collapse.
6. Parity wording: the JavaScript models match the Python programmes to display precision. The author's 10 cases are bit-identical; the reviewer found a 3.6 × 10⁻¹⁵ s difference in one extra case from summation order.
7. Shared scroller follow-ups: no topic change.
8. Control gap: the narrow comparison bars are shorter (row height 84 → 70, drawing 270 → 232 units), which brings the arrival-rate slider closer to the readout below them. See verification.

### Verification (author, round 1)

- `kv_lease.py` rerun with Python 3.12.8; saved stdout identical to a fresh run. Other programmes and models unchanged.
- Rebuilt to `dist-fix-disagg`, preview on 7170, Edge with real 32 px and 16 px fonts at 390/768/1280 (`evidence/report-32.txt`, `report-16.txt`): document overflow 0; no label overlap, stroke through a label, fill over a label or label outside a drawing (the narrow lease drawing included; screenshot `evidence/lease-390-32.png`); smallest SVG label 12.6 px at 390; no raw TeX, literals or process words; no console errors. Sweeps unchanged in scope (pipeline lab every prompt step × 4 links × 2 precisions; serving lab 90 states): 0 issues. Largest control gap is now 794 px at 390/32 (was 830; limit 844), 603 at 768/32, 622 at 1280/32. Text clipping with disclosures open: 0. Practice disclosures scanned: clean.
- Leak check over 1,520 lab states (`evidence/leak.json`): 34 hits, all coincidental numbers in unrelated quantities. The closest is "22 s", which appears in `kv_lease.py` case 3's title as the end of a read under a 30 s lease, while practice 5's 22 s is an expiry under a 12 s lease. Practices 1 and 2 no longer share a value.
- `find-jsx-comma-text.mjs` clean; `check:repository` passes.


## Closure recheck (round 2, 2026-12-09)

Independent closure reviewer. Server http://localhost:4795 (dist-review227, build start 01:19:48). Every topic file's mtime is older than the build start; the newest is `disaggregated-prefill-decode.jsx` at 00:39:06. The served chunk `disaggregated-prefill-decode-DZ8tGHFl.js` contains the new lease states. Every file in `dist-review227/learn-code/disaggregation/` is byte-identical to `public/`. The proposal lists all 18 topic files (none missing), and all 18 raw-byte SHA-256 hashes recompute.

**Verdict: ACCEPT.** All three material items and all minors from round 1 are fixed. No regressions.

### Material items

1. **Narrow lease drawing (390/32).** Fixed. The solid owned → freed edge is labelled "read report". One rotated "lease expires" label sits between the two dashed timeout lines, clear of both. The dashed lines no longer cross: the outer one enters at the lower anchor, the inner one at the upper. I looked at it: `scratchpad/closure/dpd/out2/fig6-390-32.png`. The label scan found no overlap, stroke through a label or fill over a label.
2. **Practice 5.** Fixed. Recomputed:
   - Heartbeats come every 3 s from the 1 s queue time: 1, 4, 7, 10 s. With the crash at 11 s, the expiry is 22 s, 11 s after the crash.
   - With a 2 s lease: the lease runs to 2 s, the 1 s heartbeat renews it to 3 s, and the next heartbeat is due at 4 s. The blocks are freed at 3 s while the request is still queued, and the read at 4 s is refused. Correct.
3. **Heartbeat timing.** Fixed. `kv_lease.py`, section 9, the `DgLease` state ("claimed by D / queued or reading"), the caption, README.md and data-provenance.md now say what the vLLM NixlConnector page says: heartbeats extend the lease while the request is queued on the decoder, and blocks are freed when neither a heartbeat nor a read notification arrives. The page re-read on 2026-12-09 confirms this. The programme's choice to keep heartbeats going during the read is stated as its own choice.
   - `kv_lease.py` rerun with Python 3.12.8 `-B`: stdout byte-identical to the saved file.
   - Prose figures match the output: freed at 40.5 s after the last heartbeat at 10.5 s, which is 28.5 s after the 12 s crash; case 2's queue heartbeats run to 35.5 s and the read completes at 40.5 s; case 4 is freed at 30 s and the late read at 40 s is refused (its report line is logged at 40.5 s, the end of the 0.5 s read).

### Minor items

1. **Hao AI Lab entry.** Now 1 co-located GPU (about 1.6 rps goodput) against 2P1D (about 3.3 per GPU). This matches the post.
2. **24/s walkthrough.** p99 TTFT 223 against 280 ms; medians 131.4 against 125.7 ms, which "within a few milliseconds" covers. Correct.
3. **Practice 2.** 16e9 / (1000 × 163,840) = 97.66 ≈ 97.7, below the 250 ridge. The values 163,840, 97.7 and 97.66 appear nowhere outside practice 2: not in the body, the drawings, the lab code or the programmes. It no longer repeats practice 1.
4. **Practice 4.** All numbers are correct: 1.71/6 = 28.5% ≈ 29%; 50.4/240 = 21%; 1.71/7 = 24%; 50.4/180 = 28%; 3 + 7 gives 57% and about 7.2 requests per decode replica. The reasoning is sound.
5. **Back-pressure.** The new section 6 sentence is accurate.
6. **Parity.** The wording is now accurate.
7. **Scrollers.** The shared follow-up is unchanged.
8. **Control gap.** Measured 794 px at 390/32 (limit 844), 603 at 768/32, 622 at 1280/32.

### Regression pass

Edge with real 32 px fonts at 390, 768 and 1280, plus 1280 at 16 px. Tool: `scratchpad/closure/dpd/pass2.cjs`.
- **Overflow and text:**
  - document overflow 0, also with all 16 disclosures open;
  - no raw TeX, undefined/NaN/null, run-ons or `-example-NN` names;
  - no console errors;
  - smallest SVG label 12.64 px at 390/32, 12.48 at 768/32, 13.72 at 1280/32, 13.0 at 1280/16;
  - no label outside its drawing, overlapping, crossed by a line or covered by a fill.
- **Lab sweeps:** 0 issues.
  - Pipeline lab: every prompt step × 4 links × 2 precisions at 390/32; every 2,500 at 768 and 1280.
  - Serving lab: 500 states at 390/32 (5 rates × 5 prompts × 5 splits × 4 links); subsets at 768 and 1280.
- **Narrow comparison bars:** I looked at the shortened bars; they are legible and nothing is clipped.
- **Static checks:** `find-jsx-comma-text.mjs` is clean on the three changed .jsx files, and the process-word grep finds no hits.

### Remaining minors (non-blocking)

- The wide `DgLease` aria-label still says "being read" instead of "claimed by D".
- Practice 5's sentence "every request waiting or reading longer than one heartbeat interval would fail" is loose. Strictly, a request fails once more than the 2 s lease passes without a heartbeat.

Evidence: `scratchpad/closure/dpd/sweep2.log`, `out2/`.
