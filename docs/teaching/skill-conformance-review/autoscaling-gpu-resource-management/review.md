# Autoscaling & GPU Resource Management — skill-conformance review

Reviewed: 2026-12-08, source as of commit 472a8301 (no working-tree changes to this topic; last changed in 42b9cbba, 2026-09-28; first written in 11216bac, 2026-04-21). Reviewer: independent.
Verdict: material improvements — **FULL rewrite required**

## Scope and status

- Source: `src/learn/data/topics/autoscaling-gpu.jsx` (single hand-written file, sha256 `017a1ba4…`), using only the old shared primitives. No manuscript, lab components, CSS, programme bundle, saved results or claim ledger.
- **No ledger row** in `docs/teaching/lesson-delivery-progress.json`; inventory reports content/implementation `not-started`, design `individual-design-required`. The fix must produce a first `ledger-row-proposal.json` here at **revision 1, with no `previousRevisions`**, and the delivery record it names.
- Written in the April 2026 template; judged against the full current standard.

### Why a full rewrite, not targeted fixes

1. **Labs: none.** The lesson is about a control loop, yet the learner cannot change a threshold, cooldown, load time or forecast and watch capacity follow demand. One text stepper, two static plots, one 0/1 heatmap.
2. **The central simulation is wrong and unfair** (finding 1): its printed numbers do not reproduce, its predictive scaler ignores the cold start the lesson is about, and the comment on the demand curve is false.
3. **Foundational drawings missing:** the autoscaling control loop (metrics → decision → pods → nodes → load balancer) and the instance life cycle on a time line.
4. **Practice:** five exercises with full answers printed as plain paragraphs; no hints or disclosures; no implementation task.
5. **Programmes:** nine unnamed blocks; the §4b and §4d programmes fail when run alone (`NameError: LOAD_TIME_MINUTES`, `NameError: dataclass`); no bundle; no library route that a learner can run (the HPA/KEDA YAML is shown, but there is no explained mapping from the scratch rule to HPA's formula and behaviour fields).
6. **Research basis:** none recorded; several hardware and cloud facts are wrong (finding 2).
7. **Missing sections:** further learning, technical references in the shared ending, readiness/next step, recap, links to queueing theory, KV cache management and inference cost economics (0 links in the file).

Retain after correction: the asymmetry between scale-up and scale-down, the signal problem (CPU and GPU-utilisation are poor signals), cold-start amortisation, predictive plus reactive control, spot draining, flapping and quota failure modes, and the five exercise scenarios.

## Material findings

1. [A/D] **§4a simulation: wrong output, false comment, unfair comparison.**
   - Run as shown (Python 3.12.8, NumPy 2.4.4, seed 42): page prints reactive avg 6.3 instances / 412 dropped RPS-minutes and predictive 7.1 / 38; actual **reactive 6.5 / 930, predictive 10.9 / 0**. The §4a prose ("drops eleven times fewer … at the cost of one extra instance") and the §6 Pareto plot rest on the wrong numbers.
   - `base_rps = 20 + 15·sin(2π(t − 240)/1440)` peaks at minute 600 (10:00) and bottoms at 22:00, not "peak at 14:00, trough at 04:00" as commented; the §6 plot draws a 14:00 peak.
   - `predictive_autoscaler` sets `instances = target` immediately ("pre-warming means we've already done load"), so its instances never pay the 5-minute load time, while the reactive scaler does. Its Holt-Winters seasonal factors are initialised from the first day of the very series being forecast. The comparison therefore measures a cold-start-free scaler against one with cold starts.
   - The reactive scaler appends a new pending instance every minute the queue exceeds 3, and `inst_history` counts pending instances as capacity in the average.
   - Fix: one named programme in which both policies pay the same load time, the forecast is fitted on earlier data only, demand units are explained, and the plots are drawn from saved output.
2. [A] **False hardware and cloud statements.**
   - §8: "HBM bandwidth — roughly 80 GB/s on A100, 120 GB/s on H100 HBM3". The datasheet values are about 1.6–2.0 TB/s (A100) and 3.35 TB/s (H100 SXM), 20–30× higher.
   - §1: "a vLLM worker … utilization metric reads forty-five percent … HBM latency does not register as SM utilization". `nvidia-smi` utilisation is the fraction of time any kernel is running, so a memory-bound decode loop normally reads near 100 %. The real lesson is the opposite (utilisation saturates without saying anything about headroom).
   - "Spot instances can be reclaimed with two to five minutes of notice on most cloud providers": AWS gives two minutes; Google Cloud and Azure give about 30 seconds.
   - §8 "ReadWriteMany … reduces cold-start from minutes to seconds" contradicts the §6 stepper, where weights loaded from the shared NFS volume take 175 s.
   - KEDA "`minReplicaCount: 2` — preserving scale-to-zero" is self-contradictory (2 disables scale-to-zero).
   - Ray Serve: "increasing `upscale_delay_s` to 0" (that is a decrease).
   - Unsourced: Kubernetes HPA handles "approximately one hundred replicas … without operational friction"; quota failures appear as `RequestLimitExceeded` in CloudTrail; vLLM production-stack Helm chart "v0.1.9+" KEDA integration; KEDA "2.19 as of 2026".
   - Fix: check each against vendor documentation and cite it; remove what cannot be sourced.
3. [A] **Inconsistent cold-start definition and exercise errors.** §3 defines overhead as `t_load/(t_load + t_active)` with active time after loading; §4b's table uses total lifetime including load. Exercise 5's answer says "36 minutes per Exercise 1 analysis for a 5-minute load time", but exercise 1's 36 minutes is for a 4-minute load (5 minutes gives 45). Exercise 4's break-even is 6.67 (667 %), printed as "666%".
4. [B/D] **Practice answers printed in the body.** Each exercise has "Answer: …" in a plain paragraph immediately below. No hints, no disclosures, no implementation task. Fix: rewrite with hints and solution disclosures, changed numbers, and an implementation task (for example add hysteresis and a scale-up step limit to the scaler and reproduce a given capacity trace).
5. [C/A] **Plots of invented data.** "demand vs capacity — 48-hour simulation" is hand-entered hourly values, not the simulation output, and at hourly resolution cannot show the five-minute lag the prose describes. The cost-versus-drops "Pareto frontier" points are invented. Both are labelled as results.
6. [E] **Page-level sideways overflow, even on desktop.** With a 32 px default font the page scrolls sideways by **272 px at 1280**, 758 px at 768 and 1,118 px at 390. Source: the §3 `scale_up`/`scale_down` display equations (KaTeX blocks 1,210 px and 1,488 px wide in a 760 px column). With the normal 16 px font the page still scrolls sideways by 375 px at 390; 1280/16 px has no overflow. Fix: write the rules as stacked conditions or a small table, or give the display a labelled local scroller.
7. [E] **Text below 12 px.** `StepTrace` title 10 px, counter and Prev/Next 11 px; heatmap title, row/column labels and cells 10 px; step bodies are inline 12 px. KaTeX sub- and superscripts also render at 9–11.6 px with the 16 px font. Fixed pixel sizes ignore the reader's font size (measured at 16 px and 32 px defaults). Plot ticks render at 11.9 px at 390/32 px.
8. [E] **Unnamed code blocks.** All nine blocks render as `autoscaling-gpu-resource-management-example-NN.*`.
9. [E] **Mid-word breaks at 390 with 32 px text** in inline code: `vllm:gpu_cache_usage_perc`, `SageMakerVariantInvocationsPerInstance`, `stabilizationWindowSeconds` break inside the identifier.
10. [C] **Colour.** Reactive capacity is drawn in green; the stepper prints "pod marked Ready" and "HOLD" in green (`colors.green`); the decision heatmap uses the `green` scale. Against the module vocabulary (no green decoration; hue bound to identity).

## Diagram and illustration gaps

1. **The control loop (core object).** Currently prose. Proposed: engine metrics (KV use, waiting requests, TTFT) → Prometheus → autoscaler decision → Deployment replicas → cluster autoscaler adds a GPU node → pod Pending → weights load → Ready → load balancer endpoints; each arrow labelled with its delay (scrape interval, poll interval, node provisioning, load time). Place before §2's signals discussion.
2. **Instance life cycle on a time line.** Currently a text stepper. Proposed: a Gantt bar per instance (trigger, scheduling, image pull, weight load, warm-up, serving, drain, termination) with demand above it, showing where the dead time sits and why scale-down waits.
3. **Lab: reactive versus predictive scaler.** Controls: load time, scale-down cooldown, threshold (or forecast safety factor). Drawing: demand and step-function capacity over 48 h from a simulation the page runs, shortfall shaded; readout: GPU-hours and unserved request-minutes. Practice values must be unreachable.
4. **Why GPU utilisation misleads.** Currently prose. Proposed: one worker drawn with SM time, HBM bandwidth and KV block pool side by side at three loads, showing utilisation saturating while KV headroom is the true limit.
5. **Spot interruption drain.** Currently code. Proposed: a notice window on a time line with in-flight requests as bars, those that finish inside the window versus those re-routed.
6. **Flapping.** Currently prose. Proposed: capacity versus demand trace with short and long cooldowns side by side.

## Minor findings

1. "All verified as of April 2026" in the sources section is a process note to learners.
2. The decision matrix is a 0/1 heatmap; an HTML table with reasons reads better.
3. The scale-down rule uses `t_idle > T_cooldown` without defining `t_idle`.
4. `N_target = ⌈ŷ/(μ·ρ_target)⌉` uses requests per second as the capacity unit; tie it to the token-based capacity measured in earlier lessons.
5. The §6 plot's title is clipped at its left edge at 1280/32 px ("demand vs capacity").
6. Raw subscript notation in prose code spans (`t_load`, `N_od`, `c_spot`) where the equations use real subscripts.

## Verified clean

- `node scripts/find-jsx-comma-text.mjs`: clean.
- No raw TeX or literal `undefined`/`null`/`NaN`/`Infinity` at 1280/390/768 (32 px).
- No console or page errors; the stepper reaches both ends with nothing outside its card.
- §3 overhead examples recompute (3/13 = 23 %, 3/33 = 9 %, 3/63 = 5 %); §4b table, §4c decisions and §4d costs reproduce when the blocks are run in page order; exercise 1 (36 min) and the $20/h ≈ $14.6k/month saving recompute.
- The heatmap table fits at 390 and 1280; sideways scrollers are `pre` blocks only.
- The served chunk `autoscaling-gpu-1YCwQz4b.js` contains no local paths; the topic has no other served files.

- No topic CSS file exists (all styling is inline in the old primitives), so there is no brace balance to check; at 1280 with the normal 16 px font the page, steppers, heatmaps and plots are styled.

Evidence kept in this folder: `hand-entered-capacity-plot-1280.png` (hand-entered hourly series presented as the simulation; clipped title).

Scratch: `scratchpad/review/asg/` (`code/all.py` run, `pass/report-32-*.json`, `pass16/`, screenshots).
