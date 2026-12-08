# DPO (Direct Preference Optimization) — skill-conformance review

Reviewed: 2026-12-06, source as of commit 472a8301 plus working tree (topic `src/learn/data/topics/dpo.jsx`, `src/learn/components/lesson-labs/DPOFlow.jsx`, `dpo-flow.css`, `src/learn/data/dpo-models.js` unchanged since f5f36926). Rendered on http://localhost:4797 (build dist-review163) in Edge with a real 32 px default font (computed html font size 32px) at 1280×900, 390×844 and 768×1024, plus a 1280 pass at 16 px. All 27 figures (D01–D26 plus the ranking adjunct) are `figure` elements with their controls inside; every control and select option was operated. Ledger record `docs/teaching/llm-architecture-training/dpo-direct-preference-optimization/delivery.md`. Reviewer: independent.
Verdict: material improvements. Repair kind: TARGETED. The comparison → four scores → relative margin → logistic loss → token sums and masks → tilted optimum → normalizer cancellation → gradient and shared-mass counterexample → scratch run → native TRL run → cache lineage → held-out evidence → repeated labels/IPO/length reduction sequence is complete, correct and well bridged; defects are practice leaks, one very wide drawing, control placement and a few weak figures.

## Material findings

1. [D] Six practices are answered on the page.
   - 2 (policy −5/−4, reference −7/−5.5): D04 accepts any scores in [−30, −0.01]; typing them prints the gains 2 and 1.5, "Relative margin: 0.5 nats" and "Raw policy gap: −1 nats" — the whole solution.
   - 3 (β 0.3, policy (−2.4, −3.1), reference (−2.8, −2.9)): D04 gives m = 0.6; D06 at m 0.6, β 0.3 prints "logit 0.18, modeled A preference 0.5449, loss 0.6072, signed slope −0.1365".
   - 8 (zero-support epsilon and cross-prompt comparison): §5 `dpo.jsx:391–396` and `:434–437` state both answers ("Adding epsilon changes the reference and therefore changes the problem"; "If A belongs to x₁ and B to x₂ … leave c(x₁) − c(x₂)").
   - 10 (doubling β at margin zero; β large/small): §6 `:512–518` "at m = 0, the gradient magnitude is β/2, so doubling β doubles…" and D16 prints "At zero margin, the gradient magnitude is beta / 2" with β adjustable to 0.2 and 0.4.
   - 13 (chat template added; policy-only change): §9 `:741–746` answers both ("A policy update changes none of those reference inputs, so the cache remains valid. An added assistant header … changes the claim"); D21's select has exactly "Policy weights only" and "Chat template".
   - 15 (7 wins / 3 losses; ε = 0.2; IPO τ = 0.25): D24 at A 7, B 3 prints "Exact optimum z = 0.8473"; ε = 0.2 gives q = 0.8, the body's own 8-of-10 example with z = log 4 = 1.386294 (`:916–918`); D25's "IPO quadratic, tau 0.25" option prints "1 / (2 tau) = 2".
   Fix: 2/3 — use reference scores or β outside the lab ranges (e.g. positive "scores" to diagnose, or β 2.5 with a margin computed from token sums, so D04/D06 cannot reproduce them); 8 — a different identity failure (e.g. two prompts that differ only by a system message; argue whether c(x) cancels); 10 — ask for the β at which the fixed-margin weight is maximal for m = 3, which no panel prints; 13 — a change the lab does not list (tokenizer upgrade that leaves IDs identical for this data, or right→left padding); 15 — 9 wins / 2 losses, ε = 0.15, τ = 0.3.

2. [E] The native batch mask is cut at every width. `dpo-flow.css:234` `.dpo-native-matrix{min-width:52rem}` (1,664 px with the 32 px font; `grid-template-columns: 2rem repeat(85, 1fr)`) shows about 38 of 85 positions in the 760 px column at 1280: most rows' amber/violet response targets, and every row's padding end, are off-screen (`native-mask-cut-1280.png`). At 16 px it still scrolls (832 px). Smaller tables also scroll at 1280 (D08 attention table 774 px, D10 979 px, D13 843 px, D14 808 px, D20 position table 831 px), and at 390 25 regions scroll, including seven display equations; one paragraph in §8 overflows the 390 page by 7 px. Fix: draw the 16 × 85 mask as an SVG (or canvas-free CSS grid) sized to the column width — 85 columns fit at ~8 px per cell in 760 px — with the selected row outlined and the position readout below; let the vocabulary/tilt tables transpose to one row per response below ~40 em; break equations with `aligned`.

3. [E] Controls far from what they change. Each figure ends with its control fieldset after all charts and tables. Measured after operating each control, to the nearest edge of every changed element: at 1280 39 of 64 effective controls in 18 figures are more than a screen from something they change; at 768 45 in 20 figures; at 390 59 in 22 figures. Worst at 1280: D22 "Held-out row" 3,441 px from the length scatter and "Measured checkpoint" 3,273 px; D20 "Native batch pair" 3,184 px from the mask row; D18 "Training prompt" 2,452 px; D14 margin/β 2,265 px from the fan-in drawing; D15 "Initial theta" 2,233 px; D19 row select 2,277 px; D06 β 1,723 px from the loss axis. At 390 the worst is 5,810 px (D22). Fix: controls directly below the first drawing they change (D06: between the three charts' legend and the readout; D22/D20: a sticky or repeated compact control row above each panel; D18: prompt select above the sample table), with long tables moved after the controls.

## Diagram and illustration gaps

DPO draws its central objects better than its neighbours (the B×T×V gather table D07, masks D08, signed-gain bars D05, loss/probability/slope curves D06, objective curve D11, the native mask D20). Remaining gaps:
1. Material: the four-score anatomy D02/D03 is two columns of sentence rows ("x, A → sA = −2") under empty schematic weight grids joined by glyph arrows ("↙ shared weights ↘", "⇣"). This is the topic's basic object (two responses through a trainable and a frozen model giving a 2×2 of sequence scores). Proposed drawing: the prompt token strip forking into an A strip and a B strip; each strip entering the policy block (amber/violet token paths, solid) and the frozen reference block (dashed, stop-gradient bar); the four sums landing in a 2×2 score matrix whose row differences (gains) and column difference (margin) are drawn as brackets; one dashed gradient arrow returning only into the policy block.
2. Minor: the SVG charts (D06, D11, D16, D24, D25) have no tick marks or gridlines — only a "0 → 2.1269" range string and end labels; add 3–5 labelled ticks per axis so the plotted point can be read against the readout.

## Minor findings

1. [B] §4 `:314–316` quotes `pair_loss`'s fixture losses 0.554355 / 0.644397 without stating β = 0.2; a learner using the β = 0.4 just taught gets 0.437488 / 0.598139. State the β.
2. [B] D25's IPO option uses τ = 0.25 (target 2) while the prose immediately after calls it "the displayed IPO convention" and works τ = 0.4 (target 1.25); align them.
3. [E] D06/D16 readouts print 4 decimals while the prose uses 6 (0.6457 vs 0.645656); harmless but inconsistent.
4. [C] D02 colours "Reward head + language representation" and the policy grids the same blue as the trainable policy, so the reward model and the policy look like one object; give the reward head its own hue.

## Verified clean

- Numbers recomputed (Python -B): σ(0.6) = .645656, loss .437488; tilt [.784399, .173139, .042463], log Z .549691; weight .141737; shared-mass step [.233736, .191367, .574897], loss .598139; two-action optimum .86224189 and D11's .6849 readout; log 4; practices 3 (.544879/.607192/.136536), 7 (Z 1.152745, [.367297, .337803, .294900]), 9 ([.277105, .217978, .504917], .623737), 15 (.847298) all correct.
- Programs run offline: `dpo_algebra.py` (completes its checks; rejected-score partial .14173748) and `response_scores.py` (sums −4.165702 / −10.830213, masks [0,0,1,1]/[1,1,1,0], fixture losses .554355/.644397/.599376) match the prose. `scratch_dpo.py`, `trl_dpo.py`, `reference_cache.py`, `dpo_study.py` were not rerun (fits); prose numbers match the bundled `results/*.json` as quoted.
- Practices 1, 4, 5, 6, 7, 9, 11, 12, 14 require transfer; D10 fixes the reference at [.5, .3, .2] and D15 has no β or 2θ/7θ coupling, so 7 and 9 are not reachable.
- Rendering: no raw TeX/`_`/`^` in learner text (the four "null" hits are a Python variable inside a code block), no console errors, no SVG label overlaps or strokes through labels at 1280 over every lab state, no literal undefined/NaN in readouts (D24's "undefined" with zero labels is an explanatory sentence); `find-jsx-comma-text.mjs` clean; CSS braces balanced (53/53); 16 px pass styled, only code and the native mask scroll.

## Corrections

Fixer pass, 2026-12-06 (TARGETED). Files changed: `src/learn/data/topics/dpo.jsx`, `src/learn/components/lesson-labs/DPOFlow.jsx`, `src/learn/components/lesson-labs/dpo-flow.css`; added `practice-leak-check.mjs` in this folder. `dpo-models.js`, `dpo-observations.js`, programmes and public files are unchanged; no programme was rerun because no shown output or programme changed.

### Material 1 — practices answered on the page
- 2: new setup outside every lab range (policy −42/−38, reference −46.5/−40; D04 accepts only −30 to −0.01, D05 gains only −2 to 2). Answer: gains 4.5 and 2, m = 2.5, raw gap −4, exp(−4) ≈ 0.0183, reference gap −6.5.
- 3: β = 3.5 (above every β field: D06/D14 ≤ 2, D10/D11/D16 ≤ 3) and scores below −30 (policy −36.2/−41.9, reference −36.5/−42.0). Answer: m 0.2, z 0.7, p 0.668188, loss 0.403186, slope magnitude 1.161343. D06 can still evaluate the logit 0.7 through other inputs (for example m 0.35, β 2), which prints the same probability and loss but a different slope; that is the calculator role of the lab, not the practice's setup.
- 8: replaced the zero-support/epsilon and cross-prompt questions (both stated in §5) with a tiny-but-positive support case (C: 10⁻⁹ reference, 0.1 candidate → KL term 1.842068 nats, finite) and a system-message prompt-identity case. D13 offers only full support or exactly zero.
- 10: replaced "double β at m = 0" and the large/small-β limit (both stated in §6 and printed by D16) with: the β maximising β σ(−βm) at m = 6 (u σ(u) = 1, u ≈ 1.278465, β ≈ 0.213077, maximum 0.046411) and the β at which reference [0.25, 0.75] with rewards [2, 0] tilts to 0.5/0.5 (β = 2/log 3 ≈ 1.820478). D14's margin field now stops at 5 (was 20) so m = 6 is unreachable in D06, D14 and D16; D10/D11/D16 have fixed references that differ.
- 13: replaced the chat-template and policy-only cases (both in §9 prose and the D21 select) with a tokenizer upgrade that leaves IDs and masks byte-identical, and bfloat16 reference scoring with unchanged weights; neither is a D21 option.
- 15: 23 A-wins / 7 B-wins (q = 23/30, z = log(23/7) ≈ 1.189584; D24 counts stop at 20 and no a, b ≤ 20 has ratio 23:7), ε = 0.12 (q = 0.88, z = log(22/3) ≈ 1.992430; 22:3 also unreachable) and τ = 0.3 (target 1.666667; D25 now draws τ = 0.4).
- Leak check: `practice-leak-check.mjs` recomputes every changed answer with `dpo-models.js`, reads the lab ranges from the lab source, and searches the body, the lab source, the saved observations and the public programmes/results for each answer and setup string. All pass. One documented coincidence: "0.6682" (P3's probability at 4 decimals) also occurs as the saved scratch pair loss at step 10, comparison 6 (β 0.2, margin 0.252551, loss 0.668211), a different quantity. Practices 1, 4–7, 9, 11, 12, 14 and 16 were re-checked against the changed lab ranges and remain unreachable.

### Material 2 — wide drawings and scrolling tables
- Native mask D20: the `min-width: 52rem` grid is gone. Each of the 16 rows is now an SVG strip (`viewBox 0 0 85 1`, `preserveAspectRatio="none"`) beside an HTML row label, so all 85 positions fit the column at every width; the selected row keeps its white outline and the inspected position gets a white tick; a position axis (0, 84) sits below.
- Every table in the topic (figure tables and the two data tables, which now use the topic's own `DataTable` instead of the shared `LessonTable`) renders as a table while it fits and switches to one labelled card per row when its columns do not fit; nothing scrolls sideways.
- D08's attention table is drawn as a compact query/key dot grid (position numbers as column heads) that fits at 390.
- Display equations scale to their column (refit after web fonts load) instead of scrolling; smallest KaTeX text at 390/32 px is about 22 px.
- The 7 px page overflow at 390 came from the unbreakable "prompt/chosen/rejected" in §8; long slash compounds in the prose now carry `<wbr>` after each slash.

### Material 3 — control distance
Every control now sits within one screen of every element it changes, measured with the reviewers' `ctrlgap2.cjs` (operate each control, diff the markup, gap to the nearest edge of every changed element) at 390, 768 and 1280 with a real 32 px default font. Final run (83 controls, all operated): maximum gap 835 px at 390 (limit 844; D23 prompt select), 745 px at 768 (limit 1024) and 776 px at 1280 (limit 900); none over. Summary in `fix-evidence.json`.

What changed to get there:
- Order: controls follow the first drawing they change and precede the readouts and tables they also change — D01 under the request; D05 under the bars; D06 between the second and third chart; D07 under the token strip; D08 under the attention grid, then the role strip; D09 one control under each column (boundary under the tokenization, budget under the context bar); D10 under the table, bars after; D11 under the chart; D12 under the prompt constant; D13 under the table; D14 under the fan-in drawing (path select first); D15 between the "before" and "after" bars; D16 between question 1 and question 2 (stacked); D17 under the batch drawing, readout then table; D18 under the chart and its readout; D19 between the prompt and the two responses; D20 under the mask; D21 above the status line; D22 between the two scatters; D23 between the supplied pair and the free samples; D24 under the chart and label counts; D25 split into an objective control under the chart and a target-count control under the table.
- Compactness at 390 / 32 px: figure text is 0.85 rem (27 px at a 32 px default), number fields sit two to a row, short-option selects share a row, bar rows put the value beside the label, table cards flow as "label: value" pairs.
- Content moved, not removed: D14's w-dependent "A loss derivative" column is now a vector in the readout (the Jacobian table it multiplies stays); D20's five-position excerpt and D08's role table are drawn as position boxes (position, token, ID, visible, target and its predictor row); D18's eight samples are a compact pass/fail list (the stop column shows only when a sample did not stop at EOS, since EOS is visible in the text); D19 shows the two supplied responses side by side and D23 its two free samples side by side (token IDs first, decoded text below), so both start directly under the controls; D23's two path headings moved into the response titles and caption; the scatter's vertical range moved under the plot.
- D22 no longer repeats each held-out row's prompt and responses: its caption sends the reader to the split figure (D19), which lists the same 64 held-out rows in the same order (checked in code).
- D14's margin field stays mounted (disabled) for identical completions instead of disappearing.

### Diagram gap 1 — four-score anatomy
D03 is now a real drawing: prompt x forks into A (amber) and B (violet); solid identity-coloured teacher-forced paths enter a solid blue trainable policy block and a dashed frozen reference block; a white bar marks the stopped gradient; the four scores land in a 2 × 2 matrix (s and f columns) with a gain column; a bracket subtracts the gains into m = 1.5, then the loss; a dashed blue arrow returns the gradient to the policy only. Labels are 18 user units (≥ 12 CSS px at 390/32 px) with dark halos.

### Diagram gap 2 — chart ticks
All line charts (D06, D11, D18, D24, D25) now have 4–6 labelled ticks per axis chosen at round values, light gridlines and tick marks; the axis titles stay in HTML.

### Minor findings
1. §4 now states β = 0.2 for `pair_loss`'s two-pair check.
2. D25's IPO option uses τ = 0.4 (target 1.25, curve (m − 1.25)²), matching the prose, which now says the drawing uses τ = 0.4.
3. D06 prints m, β, logit, probability, loss and slope to 6 decimals, like the prose; D14 prints w to 6 decimals.
4. D02's reward head is rose (#e7a3b5), separate from the blue policy grids.

### Other changes
- Learner wording: "fixture" removed from prose and lab labels (D05 "Reference scores", D09 "Boundary example", "actual BPE tokenizer example"); "witness" → "counterexample" in Sources; practice 9 title "Another shared-parameter counterexample"; "The original IPO analysis" → "The IPO paper's analysis"; D23 caption drops "new"; D24's zero-label state no longer prints "undefined".
- Removed on purpose: D03's two columns of sentence rows and schematic grids (replaced by the drawing; the caption keeps "Four forward scores do not mean four separately trained model copies"); D22's duplicate copy of the selected row's prompt and responses (available in D19 for the same rows).
- Not changed: `study-protocol.md` in the public bundle says "boundary-merge fixture"; it is a frozen protocol file whose digest is pinned by the bundle's freeze and manifest files, so it was left as recorded. No `data-provenance.md` exists for this topic.

### Verification (final build, Edge, real 32 px default font unless noted)
- No sideways scroller and no page overflow at 390, 768 and 1280, nor at 1280 with a 16 px default; no console errors.
- No text below 12 CSS px in any figure at 390, 768 or 1280 (smallest: native-mask row labels 16.3 px at 1280); no clipped text (text-rect check at 390 and 1280).
- Reviewers' label checker over every lab state at 1280 and 390: 0 label/stroke/fill issues (`labelcheck-1280.json`); the one collision it found before the last build (D25 x-axis "−2" against y-axis "0") was fixed by moving x tick labels down.
- Every select's longest option checked visibly at 390; select fields now size to their longest option.
- `node scripts/find-jsx-comma-text.mjs` clean on both changed .jsx files; six JSX line-break run-ons in the topic file ("sameprompt", "periodis", "terms.pair_loss" and three more) fixed with explicit spaces.
- Readouts now print a true minus sign.
- Screenshots: `four-score-anatomy-390.png` (the skip-link and header bands in it are screenshot overlays, not page content) and `native-mask-fit-390.png`.

### Still open / for the reviewer
- At 390 with a 32 px font the tightest control is D23's prompt select at 835 px (under 844 but close); D23 depends on the length of the four recorded held-out prompts.
- Figure text is 0.85 rem (scales with the reader's default size); a reviewer may want to confirm this is acceptable relative to body text.
- D22 no longer shows the selected row's text; it points to D19 (same rows, same order).

## Closure (round 1, 2026-12-06)

Independent closure reviewer. Server http://localhost:4795 (dist-review169, build start 19:29:03). Topic sources older than the build start (dpo.jsx 15:43, DPOFlow.jsx 17:01, dpo-flow.css 16:30; dpo-models.js, dpo-observations.js and the public bundle unchanged since 2026-10-08). Edge, real 32 px default font (computed html 32px) at 390×844, 768×1024, 1280×900, plus 1280 at 16 px. Evidence and scripts: `scratchpad/closure/dpo169/` (ctrl-*.out/json, lc-*.out, minfont.out, tc-*.out, hs-768.out, sweep/sweep-390.jsonl, shots/{390,768,1280,1280-16}/).

Verdict: **not yet accepted — one material item (process words), otherwise closed.**

### Checked and closed
- Material 1 (practice leaks): all 16 practices re-read with solutions; every answer recomputed with Python -B (P2 4.5/2/2.5/−4/0.018316/−6.5; P3 m 0.2, σ(0.7) 0.668188, loss 0.403186, slope 1.161343; P4 0.496585; P7 Z 1.152745, log Z 0.142146, [0.367297, 0.337803, 0.294900]; P8 1.842068; P9 [0.277105, 0.217978, 0.504917], 0.623737; P10 u 1.278465, β 0.213077, max 0.046411 (also by brute-force search), 2/log 3 = 1.820478; P15 0.766667, 1.189584, 1.992430, 1.666667; P16 −0.4/0.1). `practice-leak-check.mjs` passes; lab ranges read from source and clamped in `NumberField` (typed out-of-range values clamp). D11's fixed reference 0.6/0.4 with rewards 1/0 cannot show P10's 0.5 tilt (would need e^{1/β} = 2/3); D10's reference differs; D21 does not list P13's cases; D24 counts ≤ 20 cannot form 23:7 or 22:3. P8's system-message case follows the original reviewer's own suggested replacement: the body states the general cross-prompt rule, the learner must recognise that a system message makes a different x — transfer, accepted. Lab sweep at 390 (every select option, number-field ends, buttons) printed no literal undefined/NaN/null and no practice value.
- Material 2 (wide drawings): no sideways scroller and no page overflow at 390, 768, 1280 or 1280/16 px (the only right-edge overhang is KaTeX's visually hidden MathML; scrollX stays 0). Native mask D20 now fits at every width with all 85 positions, row labels ≥ 16 px; looked at at 390 and 1280. Tables become cards when narrow; D13 table styled at 16 px. CSS braces balanced (dpo-flow.css 84/84, lesson-flow.css 31/31).
- Material 3 (control distance): reproduced with `ctrlgap2.cjs` (83 controls, every select option, number ends, buttons; gap to nearest edge of every changed element after operating): max 835 at 390 (limit 844, D23 prompt select → prompt text), 745 at 768, 776 at 1280. None over.
- Diagram gap 1: D03 is a real fork/2×2/bracket/gradient-return drawing; values correct (gains 1 and −0.5, m 1.5). Looked at at 390 and 1280; no overlaps. Diagram gap 2: ticks and gridlines present on D06, D11, D18, D24, D25.
- Minors 1–4 closed (β = 0.2 stated, 0.554355/0.644397/0.599376 recomputed; D25 τ = 0.4 matches prose, target 1.25; 6-decimal readouts; rose reward head).
- Label checker over every lab state at 390 and 1280: 0 issues; smallest drawing text at 390 is 13.1 px (D03), all ≥ 12 px; no clipped text (textclip 390/1280); no console errors; `find-jsx-comma-text.mjs` clean; JSX line-break scan finds no run-ons (the two hits carry a leading space inside `<em>`).
- D22 → D19 claim verified in data: D19's held-out list and D22's predictions are the same 64 row ids in the same order (before and after).
- Ledger hashes: all 295 raw-byte SHA-256 entries recomputed; every current-revision entry matches; the 11 mismatches are all under `previousRevisions[0]` (expected, historical).
- Programmes unchanged (ledger digests match); not rerun this round.

### Fixer's flagged items — learner cost
- D23 prompt select at 835/844: passes; the data are fixed (four recorded prompts), so it cannot drift, and the free samples it mainly changes start directly under it. No cost.
- Figure text 0.85 rem: at 390 figure text is 27.2 px against 23 px prose, scales with the reader's setting. No cost.
- D22 no longer repeats the selected row's text: small cost (the learner must go back to §8 to read the row); the caption gives an exact route and the order is verified. Acceptable; see minor 3.
- `study-protocol.md` "fixture": the file is a frozen, digest-pinned protocol and the word names a test example in its plain software sense. Accepted as recorded.
- D14 margin capped at 5: at m 5, β 2 the weight is already 9e−5, so saturation is still visible. No cost.

### Material (blocks)
1. Process/revision words attached to runs, outputs and files in learner text (bar list: recorded, historical, original, initial). Replace with plain "saved"/"measured" wording or drop:
   - `DPOFlow.jsx:1725` D21 readout "Recorded changed-policy loss"; `:1341` D17 "Recorded pre-clip gradient norm"; `:1354–1355` "recorded observations … were not recorded"; `:1368` D18 figure label "Recorded constructed training …"; `:1422` "All eight recorded samples"; `:1440–1441` "a guide to recorded observations, not unrecorded intermediate measurements"; `:713` "the recorded tensor example".
   - `dpo.jsx:304` "recorded results"; `:571` "unrecorded intermediate parameter values"; `:605` "every recorded checkpoint"; `:613` table caption "Recorded constructed-task outcomes"; `:821` "the recorded candidates".
   - `dpo.jsx:866–870` paragraph: "The historical initial and native-continuation freezes … describe the recorded observations … The initial native failure … the original three no-fit stages were conserved." Rewrite as plain instruction, e.g. "The two freeze files in the archive describe the environment behind the results shown here; do not overwrite them with your own. The native run was restarted once, before any DPO update, after a configuration-argument error; the constructed fit was not rerun."
   ("recorded comparisons/pairs" at `dpo.jsx:120, 133` mean collected human preference data — plain meaning, keep.)

### Minor (do not block)
1. Public bundle: `README.md:42–50` ("recorded historical source freezes", "initial native attempt", `provenance/`) and the `pair_records.py` docstring ("The original RLHF grouping seed is retained") use revision words. Programme files are pinned by executed digests (execution-provenance and freeze files) — leave them. README is pinned only by `download-manifest.json`; it can be reworded and the bundle/manifest/ledger regenerated, or the reason recorded.
2. D22 readout labels the margin "Relative gain 9.2523"; the lesson uses "gain" for one response's change. Say "Relative margin".
3. D22 caption: make "the split figure of section 8" a link to D19.
4. D22 at 390: each scatter is ~110 px tall and the x-range ends ("−35", "35") stack as separate lines around the axis title, so the selected point and the axis read weakly.
5. D13 table prints "-1" with a hyphen-minus (readouts elsewhere use a true minus).
6. D03 labels are 13.1 px at 390 (prose 23 px): passes the 12 px bar but is the smallest text on the page for the topic's central drawing.

### Corrections after closure round 1 (2026-12-06)

Material 1 (process words) — every flagged phrase rewritten:
- `DPOFlow.jsx`: D07 "the recorded tensor example" → "the measured tensor example"; D17 "Recorded pre-clip gradient norm" → "Measured pre-clip gradient norm"; D17 caption → "Shapes, scores and gradient norms are saved measurements … parameter arrays between checkpoints were not saved"; D18 figure label → "Measured constructed training and independent request checks"; "All eight recorded samples" → "All eight saved samples"; D18 caption → "Lines join the saved checkpoints as a guide; nothing was measured between them"; D21 "Recorded changed-policy loss" → "Measured changed-policy loss".
- `dpo.jsx`: §4 "recorded results" → "saved results"; §7 "unrecorded intermediate parameter values" → "parameter values between the saved checkpoints"; "every recorded checkpoint" → "every saved checkpoint"; table caption → "Measured constructed-task outcomes …"; §10 "the recorded candidates" → "the supplied candidates".
- `dpo.jsx` §10 freeze paragraph rewritten as a plain instruction: "The two freeze files in the archive describe the environment behind the results shown here; do not overwrite them with your own. The native run was restarted once, before any DPO update, after a configuration-argument error; the constructed fit and the three no-fit stages were not rerun. The runner's source and data checks show which files produced each result."
- Also rewritten for the same reason: the §8 paragraph about the obsolete configuration spelling ("A run that used an obsolete spelling of this field stopped after its warm-start, before any DPO update; the program therefore checks the configuration before fitting … The bundle's provenance folder keeps that run's source"); "Original comparison records" link → "Comparison records as released"; Sources "original regularized-objective derivation" → "the regularized-objective derivation", "original source for" → "source of"; "The unchanged SFT checkpoint" → "The SFT checkpoint".
- Kept, as the record directs: "recorded comparisons" (§2) and "recorded pairs" (§2), which name collected preference data. Remaining "original/initial/new" hits are subject uses (the model's initial state, the released text and row IDs, new judgments in a data refresh, "new masses" after an update).

Minors:
1. Public `README.md` reworded (environment sentence, freeze-file paragraph as a plain instruction, "retain/preserve" wording). Its digest is pinned in the bundle only by `download-manifest.json`; the manifest's README entry and `dpo-programs.zip` were regenerated with the identical member order, and every archive member was checked against the manifest. Programme files, freezes and `execution-provenance.json` are untouched. (`pair_records.py`'s docstring is a pinned programme file and was left as executed.) Older delivery records under `docs/teaching/llm-architecture-training/…` that quote the previous README digest are historical and were not edited.
2. D22 readout says "Relative margin".
3. D22 caption links to D19 (`#dpo-d19`); every figure now has a stable anchor `dpo-<figure id>` with scroll margin for the site header.
4. D22 scatters redrawn: taller plot (viewBox 600 × 300), labelled ends and zero on both axes inside the SVG, a larger outlined selected point drawn on top; the stacked HTML range row is gone.
5. D13 table prints the raw rewards through the formatter (true minus signs).
6. D03 labels raised from 18 to 20 user units ("receives gradient" → "gets gradients" to fit).

Re-verified on the final build (port 7135, Edge, real 32 px default font):
- Control distance (`ctrlgap2.cjs`, 83 controls): max 835 px at 390 (limit 844), 745 at 768, 776 at 1280; none over.
- Label checker over every lab state: 0 issues at 1280 and 390. An intermediate build put the new D22 tick labels on the SVG's bottom edge ("outside" at 1280); the plot was given more bottom and right margin before the final build.
- No sideways scroller and no page overflow at 390 or 1280; no console errors. Smallest drawing text at 390: D03 14.6 px (was 13.1), D22 ticks 13.4 px.
- `practice-leak-check.mjs` passes; `find-jsx-comma-text.mjs` clean; esbuild parses both changed .jsx files.
- `ledger-row-proposal.json` regenerated with the new hashes for `dpo.jsx`, `DPOFlow.jsx`, `dpo-flow.css`, `README.md`, `download-manifest.json` and `dpo-programs.zip`.

## Closure recheck (round 2, 2026-12-06)

Scope: round-1 material item 1, minors 1–6, regressions. Server http://localhost:4797 (dist-review173, build start 21:21:54); topic sources (dpo.jsx 20:11, DPOFlow.jsx 20:47, dpo-flow.css 20:09, README/manifest/zip 20:10–20:11) are older. Edge, real 32 px default font. Evidence: `scratchpad/closure/dpo169/r2/`.

Verdict: **ACCEPT.**

- Material 1 (process words): fresh grep of `dpo.jsx` and `DPOFlow.jsx` for the bar's list (plus initial/historical/unrecorded/predecessor/preserve) finds no revision word attached to a run, output or file. Every round-1 location now reads "saved"/"measured"; the §10 freeze paragraph and the §8 obsolete-spelling paragraph are plain statements of fact. Remaining hits are subject uses ("supplied" labels/responses, "initial" model or coordinate, "new" comparisons/judgments in a data refresh, "original reward optimization") and the kept "recorded comparisons/pairs" (§2). Closed.
- Minor 1: `README.md` reworded; `dpo-programs.zip` has the same 27 members in the same order as HEAD, and only `README.md` and `download-manifest.json` differ; every member equals its file on disk and every manifest digest matches (zip test clean). `pair_records.py` left as executed (pinned). Closed.
- Minor 2: D22 says "Relative margin". Closed.
- Minor 3: all 27 figures carry unique `dpo-<id>` anchors; D22's caption link `#dpo-d19` resolves and, clicked at 390, lands D19's top at 90 px under the 57 px sticky header. Closed.
- Minor 4: D22 redrawn; looked at at 390 in "After 40 updates / row 81" and "Before DPO / last row": taller plots, ends and zero labelled inside each SVG, selected point outlined on top, no stacked range row. Tick text 13.4 px at 390 (≥ 12). Closed.
- Minor 5: D13 rewards go through the formatter (true minus). Closed.
- Minor 6: D03 labels now 14.6 px at 390 (was 13.1); "gets gradients" fits; looked at. Closed.
- Regressions: control distance re-run over 83 controls — max 835 at 390 (limit 844), 745 at 768, 776 at 1280, none over; label checker over every lab state 0 issues at 390 and 1280 (28 SVGs, 102 texts); no sideways scroll at 390/1280 (scrollX 0); no clipped text at 390; no text under 12 px at 390; no page errors; `find-jsx-comma-text.mjs` clean; JSX line-break scan clean (two leading-space `<em>` hits, fine); `practice-leak-check.mjs` passes; dpo-flow.css braces 85/85.
- Ledger: all 295 raw-byte SHA-256 entries recomputed; all 33 current-revision entries match (including README, manifest and zip); the 17 mismatches are all under `previousRevisions` (historical digests of files since changed, expected).

New minor (not blocking): §7 `dpo.jsx:586` tells the reader to "Begin at `fixture`", the name of a function in the pinned, executed `scratch_dpo.py`. It cannot be renamed without a rerun; if wanted, add "(the function that builds the constructed examples)" after it.
