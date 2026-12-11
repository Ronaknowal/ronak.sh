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

## Corrections

Full rewrite, 8 December 2026 (author; not independent review). Route id, manifest entry and topic file name unchanged; old section fragments (`1-why-it-exists` … `11-self-check-exercises`) kept as aliases.

New sources: `src/learn/data/topics/autoscaling-gpu.jsx` (manuscript); `src/learn/components/lesson-labs/autoscaling/` (`AutoscalingFigures.jsx`, `FleetLab.jsx`, `AutoscalingDrawing.jsx`, `autoscalingModel.js`, `autoscaling.css`); programmes, outputs and data in `public/learn-code/autoscaling-gpu/` (README, data-provenance, Azure trace + licence). Checks in this folder: `check-model.mjs` (browser model = Python, all 390 lab settings, 0 differences), `check_practice.py` (every practice answer), `check-leaks.mjs` (practice values vs every lab state, programme outputs and rendered body). Research and claim ledger: `research.md`.

### Material findings

1. **Simulation.** Replaced by one named programme, `fleet_model.py` + `fleet_simulation.py`. Both policies pay the same load time for every replica; loading replicas are rented but serve nothing (they are no longer counted as capacity); the reactive rule requests the shortfall once instead of one replica per minute; Holt–Winters (additive, FPP3 §8.3 equations) is initialised from day 1 and only learns from past minutes; results are scored on day 3 only. Demand is in k tok/s with the unit explained. The old false comment and wrong printed numbers are gone; every number in the prose comes from the saved stdout. The browser lab runs the same model (exact match, `check-model.mjs`). A statsmodels bridge (`holt_winters_bridge.py`) reproduces the forecaster to 3.6e-15. A real-data replay of the Azure LLM conversation hour (`trace_replay.py`) adds measured demand.
2. **False hardware/cloud statements.** HBM bandwidth now 2,039 GB/s (A100 80GB SXM) and 3.35 TB/s (H100 SXM) from NVIDIA data sheets. GPU utilisation explained from the NVML definition (kernel-busy time) and shown saturating at light load (SignalLab), the opposite of the old claim. Spot notices: AWS 2 min, Azure 30 s, Google Cloud configurable 0/120 s + up to 30 s shutdown (each cited). Shared-volume claim corrected: avoids per-pod download but read rate still bounds the load. KEDA `minReplicaCount` default 0 vs a warm floor of 2 explained correctly; `cooldownPeriod` applies only to scaling to zero. Ray Serve: "lower `upscale_delay_s`". Removed: "~100 replicas without friction", CloudTrail `RequestLimitExceeded`, production-stack Helm version, "KEDA 2.19 as of 2026", PredictKube, SageMaker section (unsourced detail). HPA tolerance/windows/policies/scale-to-zero (beta, 1.37) cited from the current HPA page.
3. **Cold-start definition and exercise errors.** One definition: overhead = L/(L+S), L = request-to-Ready, S = serving time; used consistently in text, programme and practice 3. The old exercises are rewritten with new numbers; the 36/45-minute and 666% errors no longer exist (old exercise 4 became practice 6 with a correct break-even of 4.47 interruptions per replica-hour).
4. **Practice.** Nine tasks with separate Hint and Worked-solution disclosures, changed numbers and contexts, one implementation task with exact per-minute values to reproduce (practice 8: scale-up rate limit), one open diagnosis with criteria (practice 9). Answers recomputed by `check_practice.py`; leak check clean (one coincidental `1.08`, the day-3 growth factor in `fleet_model.py`, unrelated to practice 2's ratio).
5. **Invented plots.** Removed. Every plot is drawn from data or a model the page runs: the Azure hour (real), the fleet lab and flapping figure (the same JS model as the Python run).
6. **Page overflow.** Scale rules are a reflowing table; display equations are short (HPA rule `N_new = ⌈N·x/x*⌉`, Holt–Winters split into aligned lines with `p_t`). Measured: page overflow 0 and no scrolling math at 390/32, 768/32, 1280/16, 1280/32, 390/16 (`pagecheck`).
7. **Text below 12 px.** Drawings switch to a narrower coordinate width (and stacked layouts) instead of shrinking; see the evidence for the smallest label measured.
8. **Unnamed code blocks.** Every block has a learner-facing file name (programmes, outputs, YAML, `rate_limited_scale_up.py`).
9. **Mid-word breaks.** Inline identifiers break only after `_ : . / -` or at camelCase boundaries (`<wbr>`); see wordbreak evidence.
10. **Colour.** No green. Identity hues follow the LLM vocabulary: demand neutral, reactive blue, forecast-led violet, unserved/waiting/moved rose, rented GPU time amber, KV cyan; labels and line styles carry the same meaning.

### Diagram gaps

1. Control loop: `ControlLoopFigure` (section 3), numbered delays with a wrapping key; two-row loop on wide screens, stacked with a return arrow on narrow ones.
2. Instance life cycle: `LifecycleLab` (section 5), rented vs serving vs phase bars incl. drain, choice "no GPU free / GPU node free".
3. Reactive vs predictive lab: `FleetLab` (section 6), controls load time 1–15, scale-down window 0–60, view; shortfall shaded; readout GPU-hours, unserved tokens, short minutes, starts. Practice values are not reachable (no ρ/μ controls; leak check).
4. Why GPU utilisation misleads: `SignalLab` (section 4), kernel strip, KV pool grid, waiting queue under one slider.
5. Spot drain: `DrainLab` (section 8), notice 120 s / 30 s.
6. Flapping: `FlapFigure` (section 7), same model with window 0 vs 30, starts marked, rented-incl.-loading line.

### Minor findings

1. "Verified as of April 2026" removed; dates live in the references and here.
2. Heatmap replaced by an HTML decision table with reasons (section 12).
3. `t_idle` removed; the scale-down condition is the stabilization window, defined.
4. Capacity is in tokens per second at the service mix, measured by load test, linked to Inference Cost Economics.
5. The clipped §6 plot no longer exists.
6. No raw subscripts in prose; symbols are typeset (`L`, `S`, `N_od` etc. via KaTeX).

### Retained from the earlier lesson (corrected)

Scale-up/scale-down asymmetry; the signal problem; cold-start amortisation (3/13, 3/33, 3/63 examples); predictive + reactive control; spot draining; flapping, quota, staleness, drift, noisy neighbours and wrong-target failure modes (section 11); the five exercise scenarios (now practice 1–7 with new numbers).

### Verification (author, own build `dist-fix-autoscale` on port 7168, Edge, real 16 px and 32 px default-font profiles)

- Programmes: all six rerun; stdout byte-identical to the saved `.stdout.txt` files and `fleet-results.json` unchanged. YAML files parse (PyYAML 6.0.3); not applied to a cluster.
- `check-model.mjs`: 390 settings, 0 differences between browser model and Python. `check_practice.py` output saved as `check_practice.out.txt`.
- `check-leaks.mjs` against every fleet-lab setting, every signal-lab value, all programme outputs and the rendered body at five width/font combinations: no practice value found except the unrelated growth factor 1.08 in `fleet_model.py`.
- Page (`pagecheck`, practice disclosures opened): document overflow 0, no sideways-scrolling math or tables, no raw TeX/`undefined`/`NaN`, no process words, no console errors at 390/32, 768/32, 1280/16, 1280/32 and 390/16.
- Every lab state swept (signal slider 0–300 in steps of 5; both life-cycle choices; fleet lab 3 views × load 1–15 × window 0–60 step 5; both drain notices = 650 states) with the closure label/stroke/fill checker: 0 issues at 390/32 (smallest drawing label 13.0 px); results for 768/32 and 1280/16 in `evidence/sweep-*.json`.
- Clipped text (textclip, 390/768/1280 at 32 px, disclosures open): 0. Smallest drawing text (minfont): 12.2 px (control-loop notes at 768/32), all others ≥ 13 px. Word breaks: only at hyphens, `_`, `.` and camelCase boundaries in identifiers; none inside a word. Control distance (ctrldiffg, figure-local): largest gap 221 px.
- Screenshots looked at for every drawing and lab at 1280/16 and 390/32; a few kept in `evidence/`.

Not done: independent review of this rewrite; no learner walkthrough. Shared components and CSS were not changed.

## Closure (round 1), 8 December 2026

Independent closure reviewer (did not write the rewrite). Server http://localhost:4795, dist `dist-review221`, build start 21:07:44. Every topic source is older than the build start (newest: `fleet-results.json` 20:31:34, topic jsx 20:30:05, `AutoscalingFigures.jsx` 20:25:39); the served `learn-code/autoscaling-gpu/` files are byte-identical to `public/`. Judged against the whole current lesson-authoring standard as well as every finding above.

**Verdict: not accepted. One material defect (M1); minors listed below.**

### Material

- **M1. Life-cycle lab: the Ready marker sits inside its own label, in the default state at every width.** `LifecycleLab` (`AutoscalingFigures.jsx`, lines 251–252) clamps the label x to `split - textWidth(...) - 4`, which moves "Ready 7:30" left over the filled triangle at `x(ready)`; the triangle shows between "e" and "a" of "Ready" at 390/32, 768/32 and 1280/16 (`shots/lab1-*-default-*.png`, `zoom-lab1-A_replicas_life-max-b0-390-32.png`). In "a GPU node is free" ("Ready 4:30") the label sits clear. Filled shapes over labels block closure under the section bar; the stroke-only checkers miss it because the marker has no stroke. Fix: when the label cannot sit right of the marker, anchor it to end left of the marker (`x(ready) - 10`, anchor end) or put it above the marker with a clear vertical gap. Then check both choices at 390/32, 768/32 and 1280/16 (and 1280/32), and use a check that treats filled marks as obstacles.

### Findings and diagram gaps of the original review: all closed

1. Simulation: `fleet_model.py` checked line by line. Both policies pay the same load time. Loading replicas are rented and not counted as capacity. The shortfall is requested once. Holt–Winters follows the FPP3 §8.3 additive updates (season updated with ℓ_(t−1)+b_(t−1)), starts from day 1 and only sees past minutes. Scoring is day 3 only. All six programmes were rerun here (Python 3.12.8, NumPy 2.4.4, statsmodels 0.14.6, offline): stdout byte-identical to the six `.stdout.txt` files, and the regenerated `fleet-results.json` is byte-identical too. Every number in §§1–8 prose was recomputed from those runs (0.106/0 surge; 0.750 burst both; 188.05 vs 185.98 = +1.1 %; 5 vs 9 short minutes; 170 starts and 1.781 vs 0.856; 169.65 vs 185.98; trace replay 0.416/0.101/1.002, 8.68 vs 6.93, 19 vs 8 starts; HPA walk-through 1.06/1.92/23→16/20/12; spot 3,500 and 10,000; $48.00/$34.00/$0.05; 3/13 etc.; 5.94→12.96, 0.585/min, 3.06, 5.2 min). Flap figure: 22 starts vs 0 in 11:00–13:00; only 5 of the 22 reach ready ("most are removed" holds). Burst at load 1: 0.178 vs 0.750 at load 5 ("most of it disappears" holds).
2. Hardware/cloud claims: checked live on 8 Dec 2026. HPA page: scale to zero is "Beta since Kubernetes v1.37; enabled by default", object/external metrics only. Default tolerance is 10 %, scale-down window 300 s, scale-up Percent 100 / Pods 4 per 15 s with selectPolicy Max, sync 15 s. Google Spot: notice 0 s (default) or 120 s, shutdown best effort up to 30 s. Azure Spot: "evicts … with 30 seconds' notice". KEDA 2.21 defaults: polling 30 s, cooldown 300 s for scaling to 0 only, min 0, max 100, metricType AverageValue. Ray Serve: 2 / 30 s / 600 s / 10 s / 1. Knative: 60 s, 10 %, 200 %, no scale-down in panic. NVML `gpu` field definition. vLLM metric names incl. `vllm:kv_cache_usage_perc` ("1 means 100 percent"). A100/H100 bandwidths match the data-sheet values. The research.md claim ledger agrees with each source.
3. One overhead definition L/(L+S) throughout; the old 36/45 and 666 % errors are gone.
4. Nine practice tasks with Hint and Worked-solution disclosures, no gates. Every answer recomputed by hand: 10 replicas / 0.65 / 0.72; 9 then hold then hold at 9; 46 min; 6 → 5.33 min → L ≤ 4, 8 → 12 min → L ≤ 11; P, R finish and 1,350 tokens; $52/$21/$0.6933, p < 4.47, $21.69; 3 starts vs 1; practice 8's per-minute (desired, ready, loading, unserved) trace and its no-limit comparison. All agree with `check_practice.out.txt`. Leak check: answers and setup values were searched in the body, all programme sources and outputs, the bundle docs and the lab components. The only hits are coincidental constants (GROWTH 1.08, knot 12.0, reading 2.4, layout 0.72/0.45), plus `up_limit` as the HPA rate-limit lambda in `hpa_rule.py`. That is a different programme with different semantics and does not give practice 8's trace. No lab offers ρ, μ, speed or margin controls, so no practice setup is reachable.
5. No invented plots: the trace figure's 58 per-minute sums equal an independent recomputation from the CSV, and the fleet and flap drawings run the shared model.
6. Overflow: document overflow 0 on direct load at 390/32, 768/32, 1280/32, 1280/16 and 390/16. The only sideways scrollers are `pre` code blocks (known shared follow-up). The three tables fit their column.
7. Text size: no HTML text below 12 px in figures, labs, keys or tables. The smallest SVG label is 12.21 px at 390/32 and 390/16 (control-loop notes), 15.25 at 768/32 and 16.76 at 1280. The record puts the 12.2 px at 768/32; it is at 390.
8. Every block has a learner-facing file name.
9. Inline identifiers break only after `_ : . / -` or at camelCase. My character-level scan found no mid-word break in lesson text at any width (see minor 8 for the shared code headers).
10. No green or olive. Identity hues are kept across the fleet lab, flap figure and life-cycle lab (reactive blue, forecast violet, rented amber).
- Diagram gaps 1–6: present as drawings or labs and looked at (control loop with numbered delays and a return arrow; Gantt life cycle; fleet lab; signal lab; drain lab; two-panel flap figure).
- Original minors 1–6: closed.

### Data provenance (Azure trace)

The local `azure-llm-conversation-2023.csv` (719,188 bytes, CRLF, 19,366 requests, SHA-256 2f1e5b66…) is byte-identical to `scratch/queueing-research/azure-conversation-pinned.csv`. That copy was fetched on 8 Oct 2026 from raw.githubusercontent.com at commit 215becdacba1ce682c7368642ce97d5a332de7a6 (`acquisition.json`). Its raw git blob hash 5b9219f2caf93bbbf95ec29894e206115658e235 equals the GitHub API entry for `data/AzureLLMInferenceTrace_conv.csv` at that commit and at current master (same size). So the file is genuine and unchanged. `AZURE-DATA-LICENSE.txt` equals the repository's `LICENSE` blob (a2c95fc1…), which is CC BY 4.0. The dataset README (blob df3ef62c…) asks for the Splitwise citation, which the lesson and `data-provenance.md` give, and says the sample was "collected on November 11", while the timestamps run 16 Nov 18:15:46 to 19:14:08; `data-provenance.md` discloses this. Recomputed from the CSV: 58 full minutes, mean 7.59, min 3.60, max 13.35, steepest 5-minute rise +3.98 (minute 17→22, 6.39→10.38), peak at minute 31 falling to 5.76 by minute 37 (more than half), token deciles 368 and 2,820.9 (9.8 % below 368, 10.0 % above 2,820), 21 minutes above 7×1.125, ceil(mean) 7 and ceil(max) 12. All match the lesson.

### Labs, drawings and page (closure sweep)

- Browser model vs Python: the full per-minute ready/loading/desired arrays of 40 runs (both policies × load 1, 2, 5, 8, 15 × window 0, 5, 30, 60) and the 4,320-minute trace match exactly. The author's `check-model.mjs` was rerun here: 390 settings, 0 differences.
- Every lab state swept at 390/32, 768/32 and 1280/16: signal slider 0–300 step 5 (61); both life-cycle choices; fleet lab 3 views × load 1–15 × window 0–60 step 5 (585); both drain notices. Label overlap, outside-drawing, stroke-through-label, sub-12 px and literal-word checks found 0 issues, and there were no console or page errors. Static drawings were also clean.
- Control distance, using the largest gap from any control to any element of its lab (a conservative over-count): 835 px at 390 (under 844), 775 at 768 (under 1024) and 457 at 1280.
- No raw TeX, `undefined`/`NaN`/`null`/`Infinity` or process words in the rendered text, SVG text or aria labels at any width. `find-jsx-comma-text.mjs` is clean, there are no JSX line-break run-ons in the source, and the CSS braces balance (21/21).
- Screenshots looked at for every drawing and lab at 390/32, 768/32, 1280/32 and 1280/16, including slider extremes and each choice (`shots/`).

### Minor (do not block; fix or record)

1. §1 calls the file "one hour of requests" to the service. The dataset is a published sample (README: "a sample of the traces"). Say "a one-hour sample", and keep the 11 vs 16 November note in provenance.
2. §1 "Nothing in this hour is unusual for a public service" is unsupported. Drop it or soften it.
3. "TTFT" is used in the control-loop drawing (§3) and the §5 table but never expanded. Write "time to first token (TTFT)" at its §4 introduction.
4. §6 uses `h` for both headroom (lag condition) and the forecast horizon (Holt–Winters forecast). Rename one of them, e.g. horizon `k`.
5. §12 table: "spot … can disappear with 30 to 120 seconds’ notice" contradicts §8's Google default of 0 s notice (plus up to 30 s shutdown). Write "0 to 120 seconds".
6. Fleet lab: when both policies coincide (burst view, any load), the violet line covers the blue one entirely, and only the readouts show they are equal. In the whole-day view with window 0, per-minute flapping steps render as solid blue/violet blocks that look like the "unserved demand" swatches. Consider a one-line note, or offsetting or dashing the second line.
7. Trace figure: rose (the lesson's "unserved/waiting/moved") marks the steepest climb and amber ("rented GPU time") marks the mean. This drifts from the stated colour vocabulary; consider neutral highlighting.
8. Shared code headers: `Program`/`Output` pass `title = filename`, so each header prints the file name twice. At 390/32 the shared header and the downloads index split long output names mid-token ("capacity_rule.py.st|dout.txt", "holt_winters_bridg|e.py"). This is the shared code-block wrap follow-up, not lesson-specific, but passing no separate title would remove the duplicate.
9. CC BY 4.0: the technical reference names the licence but does not link it. Add a link to the licence (or to `AZURE-DATA-LICENSE.txt`) next to the attribution.
10. Record accuracy: the Corrections say the smallest drawing text (12.2 px) is at 768/32; it is at 390/32 (control-loop notes, 15-unit text). It is still at least 12 px.

Evidence (scratch): `C:/Users/ronak/AppData/Local/Temp/claude/ac4861d101058b57/701e4fc4-ad79-4ae0-8fb2-6895880c08a5/scratchpad/closure/asg/` — `pass.cjs`, `sweep-390.out`, `sweep-768.out`, `sweep-1280-16.out`, `pass-1280-32.out`, `pass-390-16.out`, `pass-*.json`, `trace_stats.py`, `dump.py`/`cmp.mjs` (Python vs JS arrays), `run/` (programme reruns), `shots/`.
Ledger proposal: all 26 raw-byte SHA-256 hashes recomputed and matching.

## Corrections (round 1)

- **M1.** The life-cycle "Ready" label now sits right of the marker only when it fits before the axis break; otherwise it ends 10 units left of the marker (anchor end), and its baseline is 4 units lower so it no longer overlaps the triangle vertically. Checked with the fill-aware checker (`labelcheck-fill.cjs`, copied to scratch and pointed at port 7168): static drawings 0 issues at 390, 768 and 1280 (32 px). Every lab state (650) also swept with its CHECK at 390/32, 768/32, 1280/16 and 1280/32: 0 issues (`evidence/sweepfill-*.json`). Both choices ("Ready 7:30", "Ready 4:30") are covered by those sweeps; screenshot `evidence/lifecycle-390-32.png`.
- The same fill check found the longer control-loop note ("first-token time") running into the pod chips at 768 and 1280; boxes in the wide layout are now 196 units tall. Rechecked: 0 issues.
1. §1 now says "a one-hour sample of requests … timestamped 16 November 2023"; the 11 vs 16 November note stays in `data-provenance.md`.
2. "Nothing in this hour is unusual…" removed.
3. TTFT is spelled out as "time to first token (TTFT)" in §3, where it is first used; the control-loop drawing says "first-token time".
4. The forecast horizon is now `k` (ŷ_{t+k} = ℓ_t + k b_t + s_{t+k−m}); `h` is used only for headroom.
5. §12 table: "0 to 120 seconds’ notice".
6. Fleet lab: the forecast-led capacity is dashed (so a shared step shows both lines) and the forecast dotted. Unserved demand is rose, the role colour for unserved demand: solid for reactive and hatched for forecast-led. Flapping steps (blue/violet) can no longer be mistaken for it. The key and the §6 prose describe this.
7. Trace figure: the steepest climb is highlighted in neutral white and the mean line is neutral, so rose and amber keep their lesson roles.
8. `Program`/`Output` no longer pass a separate title, so each code header prints its file name once. The mid-token split of long file names in the shared header and downloads index is shared code-block behaviour, left to that follow-up.
9. The Azure reference links CC BY 4.0 and the bundled licence text beside the Splitwise attribution.
10. Record correction: the smallest drawing text (12.2 px, control-loop notes) is at 390/32 (and 390/16), not 768/32; every other drawing label is ≥ 13 px.

Re-verified on a fresh build (port 7168): page overflow 0, no scrolling math, no raw TeX/undefined/process words, no console errors at 390/32, 768/32, 1280/16, 1280/32 and 390/16; `find-jsx-comma-text.mjs` clean. Programmes, models and practice answers were not changed, so the earlier reruns and `check-model.mjs` / `check_practice.py` results still apply.

## Closure recheck (round 2, 2026-12-09)

Same independent closure reviewer. Server http://localhost:4796, dist `dist-review226`, build start 00:39:06. Every topic source is older than the build (newest: `AutoscalingFigures.jsx` 12-08 22:02:12, jsx 21:54:43, `FleetLab.jsx`/`autoscaling.css` 21:54:24), and the served `learn-code/autoscaling-gpu/` files are byte-identical to `public/`. Scope follows the recheck rule: the listed items plus regressions from the round-1 corrections.

**Verdict: ACCEPT.**

- **M1, closed.** The life-cycle label now ends 10 units left of the marker (anchor end) when it cannot fit right of it before the axis break. I added a fill-aware test to the closure CHECK: every filled rect, path, polygon or circle with opacity ≥ 0.2 and a non-background fill is treated as an obstacle against each label's glyph band. To prove it detects the old defect, I moved the Ready triangle under the label in the live page; the check reported "fill path over Ready 7:30". It then found 0 issues on the static drawings and in every lab state at 390/32, 768/32, 1280/16 and 1280/32: 650 states per width, both life-cycle choices included. Screenshots looked at: "Ready 7:30" (left of the marker) and "Ready 4:30" (right of it), both clear of the triangle and the axis, at 390/32, 768/32 and 1280/16.
- **Minors 1–10, all closed**, checked in the source and the rendered page:
  - "a one-hour sample … timestamped 16 November 2023"; the unsupported sentence is gone.
  - TTFT is spelled out in §3 before its first use; the drawing says "first-token time".
  - The forecast horizon is `k`; `h` is only headroom.
  - §12 now says "0 to 120 seconds".
  - Fleet lab: dashed violet capacity (a shared step shows both lines), dotted forecast, rose unserved demand (solid for reactive, hatched for forecast-led), with a matching key and §6 prose. Whole-day flapping steps in blue/violet no longer read as unserved demand.
  - Trace figure: climb highlight and mean line are neutral.
  - Code headers print each file name once. The remaining mid-token splits of long output names at 390/32 (4, down from 9) are the shared code-block follow-up, not this lesson.
  - The CC BY 4.0 licence and the bundled licence text are linked beside the attribution.
  - The record correction (12.2 px at 390) matches my measurement.
- **Regressions: none.**
  - Fleet lab re-swept, 3 views × load 1–15 × window 0–60: 0 issues at every width.
  - Page and drawings at 390/32, 768/32, 1280/16, 1280/32 and 390/16: page overflow 0, only `pre` scrollers, tables fit, smallest SVG label 12.21 px, and no raw TeX, literal words, process words or console errors.
  - Control gaps are under one viewport: 835/844, 775/1024, 457 and 806/900.
  - Taller wide control-loop boxes: the "first-token time" note clears the pod chips by a few px at 768/32 and 1280/16 (looked at; tight but not touching).
  - Programmes, model and practice are unchanged (hashes), so the round-1 reruns still apply.
- **Ledger proposal:** all 26 raw-byte SHA-256 hashes recomputed against the current files and matching (revision 1).

Evidence: `C:/Users/ronak/AppData/Local/Temp/claude/ac4861d101058b57/701e4fc4-ad79-4ae0-8fb2-6895880c08a5/scratchpad/closure/asg/` `pass2.cjs`, `check_fn2.js` (fill-aware CHECK), `dbg2.cjs` (proof that it detects the old overlap), `r2-sweep-390.out`, `r2-sweep-768.out`, `r2-sweep-1280-16.out`, `r2-sweep-1280-32.out`, `r2-pass-390-16.out`, `shots2/`.
