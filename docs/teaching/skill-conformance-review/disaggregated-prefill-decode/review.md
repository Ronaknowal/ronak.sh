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
