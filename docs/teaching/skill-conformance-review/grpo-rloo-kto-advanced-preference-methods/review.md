# GRPO, RLOO, KTO & Advanced Preference Methods — skill-conformance review

Reviewed: 2026-12-06, source as of commit 472a8301 plus working tree (topic `src/learn/data/topics/grpo-rloo-kto.jsx`, labs `src/learn/components/lesson-labs/GroupedPreference{Flow,Elements,Foundations,Objectives,Utility,Evidence}.jsx`, `grouped-preference-flow.css`; all unchanged since f5f36926, no working-tree edits). The topic file is hand-written (not generated). Rendered on http://localhost:4797 (build dist-review163) in Edge with a real 32 px default font (computed html font size 32px) at 1280×900, 390×844 and 768×1024, plus a 1280 pass at 16 px. All 31 figures are `figure.grouped-figure` elements with their controls inside; 91 controls and every select option were operated. Ledger record `docs/teaching/llm-architecture-training/grpo-rloo-kto-advanced-preference-methods/delivery.md` (ledger shows `implementation: stale`). Reviewer: independent.
Verdict: material improvements. The estimator argument (score function → constant baseline → self-mean factor (G−1)/G → leave-one-out → exact covariance/bias/MSE → standardization → ratios → clipping → reductions → k₃ KL and its gradient path → scratch/TRL routes → KTO utility, rotation reference, class weights, detached branch → measured poem evidence) is correct, complete and well bridged. The defects are presentational and practice-related: almost every structural figure is formatted text, every drawing is cut sideways at 1280 with large text, the charts carry no labels, controls sit far from what they change, and several practices are answered on the page.

## Material findings

1. [E] Every drawing and table wrapper scrolls sideways at every width with a 32 px font, and the plots lose their right edge. `GroupedPreferenceElements.jsx:254` and `:316` wrap each SVG plot (`Cloud`, `Curves`) in `<Local minWidth="28rem">` — 896 px at 32 px, against a 760 px column at 1280. All 31 `.grouped-local` wrappers scroll at 1280 (e.g. 1178/760 logit table, 1680/760 policy timeline `.grouped-timeline` with `9rem repeat(4,minmax(7rem,1fr))`, 1803/760 native-configuration table, 1791/760 32-verse outcome table, 1285/760 mismatch matrix) and all 21 `.grouped-preference-math` equations scroll (up to 1873/760). In the KTO utility, clipping and estimator-cloud figures the curves and the horizontal axis run into the hidden right sixth of the drawing (x > 425 of the 500-unit viewBox): the right plateau of both KTO curves and the high-ratio end of the clipped surrogate are off-screen until the learner scrolls each figure (`kto-curves-cut-1280.png`). Every figure therefore prints the orange "Scroll this aligned view horizontally…" note, and every equation prints "Equation: scroll horizontally when needed…" (`grouped-preference-flow.css:50`, shown even when it fits). At 390 the page itself also scrolls 28 px sideways (source not isolated: no visible element extends past the viewport, and hiding the first paragraph of §11 removes it). Fix: drop the rem `minWidth` on plot wrappers and let the SVG scale to the column (`width:100%`, viewBox already present) with labels ≥ 12 CSS px; transpose the long tables (one row per route/record) below ~40 em; break equations with `aligned`; show the scroll hint only when `scrollWidth > clientWidth` (the `Local` component already measures this).

2. [C] The basic objects are drawn as sentences in bordered boxes joined by glyph arrows (failure mode 15). D01 "Policy reward and baseline anatomy" (`anatomy-text-figure-1280.png`) is three bordered text columns ("First token: “negative” / ↓ EOS / A ◇ completed response → reward 0") and a "Prefix → learned value V = 1" box; D02 same-prompt groups is eight text branches of "↓ completed path → reward" with a number under each; D08 independence trees, D13 policy-lifetime grid, D18 regularization paths, D19 complete batch ("Current model —→ selected logps with gradient", "Old model ---→ cached logps"), D26 KTO batch, D30 decision map and D31 report policy are the same pattern. The 21 SVGs are only the line/cloud plots; none draws a token tree, a group of responses, a batch tensor or a model. See diagram gaps 1–3 for the proposed drawings.

3. [C] Charts have no labels inside the drawing. The label sweep reports 21 SVGs with 0 text elements: D09/D28 clouds, D10 budget, D15 clipped surrogate, D22 KTO utility, D25 saturation and the others show bare axis lines and curves; ranges are printed in a sentence below ("Horizontal −12 to 12; vertical 0 to 0.99776"), the clip bounds 1±ε, the reference k, the target "+" and the mean "◇" are unlabelled lines/marks, and series are identified only by a separate text legend. A learner cannot read the selected point against the readout. Fix: 3–5 labelled ticks per axis, axis titles, inline labels at the curve ends ("desirable", "undesirable"), labels on the 1−ε / 1+ε guides and on the k guide, and a label next to the target and mean marks.

4. [D] Practices answered on the page.
   - 3 (rewards (2, −1, 5), raw centered and LOO): D07 with "G = 3" and those rewards prints the whole table — other means 2 / 3.5 / 0.5, LOO 0 / −4.5 / 4.5, raw centered 0 / −3 / 3 — and "LOO = 1.5 × raw centered" (`leak-p3-loo.png`).
   - 13 (d = 0.7, k = 0.1, β = 0.4, weights 2/1): D22 fixes k = 0.2, so d = 0.8 gives the same d − k = 0.6; with β 0.4 and weights 2/1 it prints "Desirable loss 0.88057, derivative −0.19715; undesirable loss 0.55971, derivative 0.09857" — every number in the solution (`leak-p13-kto.png`).
   - 8 (token ratios 1.4, 0.7, 1.1, ε 0.2): D15 at ratio 1.4, 0.7 and 1.1 prints each token's clipped surrogate for A = +1 and −1 (1.2 / −1.4 at 1.4, etc.), so the per-token half of the answer is three lab states.
   - 4 (break independence): §4 `grpo-rloo-kto.jsx:340–344` states the construction and result ("copying one sampled response four times… Every copied reward equals its leave-one-out baseline and the estimate is zero").
   - 10 (negative sampled log ratio, positive KL; which weighting): §9 `:684–697` gives the same construction (A's log(1/2) with nonnegative KL) and the weighting answer ("Under current-policy sampling, the expectation of q/p… cancels… If the weighting distribution is an older policy, that cancellation generally fails").
   - 14 (cyclic mismatch, accumulation): the pairing (x₁, y₄), (x₂, y₁), (x₃, y₂), (x₄, y₃) is printed in §12 `:950–952` and D23, and the accumulation answer in §14 `:1068–1069` and under D23 ("accumulation does not reunite the microbatches").
   - 16 (audit an original-GRPO claim): §9–10 `:712–715`, `:832–839` list the same fields (default DAPO-style reduction, β = 0, bias-correction default true).
   Fix: 3 — use five rewards with a non-integer value outside ±5 (e.g. (6, −2, 0.5, 3, 9), beyond `NumberField`'s default range) or ask for G = 5; 13 — use a β above 2 or weights above 3 (D22's maxima), e.g. β = 2.5, weights 4/1; 8 — four token ratios with one outside [0, 2] or ask for the sequence-ratio clipped surrogate at ε = 0.1; 4 — ask for a different dependent construction (e.g. antithetic pairs: draw 2 is forced to differ from draw 1) and its LOO bias; 10 — use a three-outcome current/old/reference triple and ask for the expectation under the old policy; 14 — rotation +2 on five records and a partition of 3 + 2; 16 — give a printed config dict with two non-default fields and ask which original-GRPO properties it lacks.

5. [E] Controls far from what they change. Measured after operating each control, to the nearest edge of every element it changed (drawings, readouts, table rows, branch boxes): at 1280 67 of 73 effective controls in 20 figures are more than a screen (900 px) away; at 768 67 of 73; at 390 72 of 73 in 21 figures. Worst at 1280: D15 "Reward advantage" 2,877 px and "Clipping ε" 2,800 px from the "Advantage A = …" readouts; D12 "Equal questions" 2,725 px from the branch rows; D22 "β" 2,660 px and "Log-ratio d" 2,477 px from the d/k/u readout above the curves; D28 verse select 2,300 px. At 390 the worst is 3,715 px (D15 ε). Fix: place a compact control row directly under the first drawing it changes (D15/D22: between the readout line and the first plot; D12: above the branch rows), move long tables and legends after the controls.

## Diagram and illustration gaps

1. Material: one group through the estimator (topic's basic object). Currently D01/D02 text columns. Proposed drawing: a prompt node branching into four sampled response token strips (colour per answer identity, EOS cell outlined), each strip ending in a reward dot on a common reward axis; the group mean (raw) and each response's leave-one-out mean drawn as tick marks on that axis with the advantage as a signed arrow from baseline to reward; the self-term shown as a dashed edge from a response's own reward into the mean. States: varied rewards, all-equal (zero arrows), G = 1 (no LOO tick).
2. Material: the grouped batch and its three policies (D19, D13, D18). Currently text rows "Current model —→ selected logps". Proposed drawing: a B×G×T tensor block (prompts × responses × token positions) with mask cells shaded, PAD cells hatched, and three model blocks (current solid with gradient arrow back, old dashed, reference dotted with stop-gradient bar) each emitting a per-token log-prob strip into the ratio/k₃ node, then the reduction funnel to a scalar loss.
3. Material: KTO record flow (D26, D21, D30). Proposed drawing: four records as (prompt, completion, ±label) cards; a second row showing the rotated KL completions with curved arrows y₄→x₁, y₁→x₂…; both rows feeding current/reference blocks; the mismatch branch through mean → max(0,·) → stop-gradient into k, the labelled branch into u = β(d − k) and the two class losses.
4. Minor: D04 score geometry and D16 reduction grid would read better as a probability simplex with the score vectors drawn as arrows, and as a cell grid with weight shading per reduction.

## Minor findings

1. [E] D07 at "G = 1" prints the literal word "undefined" in the "Other mean" and "LOO advantage" cells (sweep: `select0=1 -> literal:undefined`); show "—" with the sentence below explaining why.
2. [E] D09/D28 readouts print float noise as a bias: "Bias (−5.55e−17, −4.16e−17, −1.11e−16); squared bias 1.71e−32" for an exactly unbiased estimator; round values below ~1e−12 to 0.
3. [B] Practice numbering is out of order: "16. Audit an original-GRPO claim" sits in §10 before 12–15, and 15 precedes 14 (§13 vs §14). Renumber in reading order.
4. [B] §9 `:687–688` "The alternative per-draw expression in the next column is nonnegative" — the k₃ expression is in the equation below, not a column; say "below".
5. [E] `grouped-preference-flow.css:51` `.grouped-preference-flow .flow-check { overflow-wrap: anywhere; }` lets practice prose break mid-word at 390; use `overflow-wrap: break-word` on code only.

## Verified clean

- Numbers recomputed (Python -B): exact gradient (−0.26, −0.09, 0.35); σ_G = 0.816497 and standardized (±1.224595); mixed-group probabilities 0.3438 / 0.7518 and targets 0.09 / 0.21; √1.2 = 1.095445; reductions 2, 7/3, 7/4; practice 6 enumeration (target (−0.63, 0.63), MSE 0.0021 / 1.0962 / 20.5821); KL 0.130812; KTO 0.880573 / 0.559714; report-policy 3 log 2/16 = 0.129965; measured restricted probabilities (0.002036, 0.056870, 0.941095) and target (−0.000116, 0.053635, −0.053520).
- Programs run offline: `group_estimators.py --group-size 4` (six methods) and `practice_answers.py` ("solved_tasks": 18, "model_loads": 0). The model programs (`online_preferences.py`, `trl_group_training.py`, `trl_kto.py`, `group_study.py`) need a local SFT checkpoint and were not run; prose numbers match the quoted saved results.
- Practices 1, 2, 5, 6, 7 (mostly; §6 states the translation/scale facts), 9, 11, 12, 15, 17, 18 require transfer; D04 rewards are only (0, 1, 2)/(1, 1, 1), D16 lengths are fixed at 2/4, D24 has three undesirable records, so 2, 9 and 15 are not reachable.
- Rendering: no raw TeX/`_`/`^` in learner text ("NaN" appears once as an explained term); no console errors at any width; label sweep over 30 labs at 1280 found no text overlaps (the SVGs contain no text); `find-jsx-comma-text.mjs` clean on all seven files; CSS braces balanced (57/57); 16 px pass is styled (tables, plots and controls present; only the timeline, configuration and outcome tables and code scroll).
- Correctness: the (G−1)/G factor, LOO unbiasedness conditions, KTO practical reference (detached, clamped, rotation within the microbatch) and the TRL 1.14.2 configuration notes are stated with their conditions.

## Corrections

Fixer pass, 2026-12-06 (rework of drawings). Files: `src/learn/data/topics/grpo-rloo-kto.jsx`, `src/learn/components/lesson-labs/GroupedPreference{Elements,Foundations,Objectives,Utility,Evidence,Flow}.jsx`, `grouped-preference-flow.css` (only this topic imports them). Built to `dist-fix-llm16`, served on 7138, checked in Edge with a real 32 px default font at 390×844, 768×1024 and 1280×900. Evidence (scratch): `scratchpad/fix-llm16/{audit.log,leak.log,lc390.log,lc768.log,lc1280.log,ctrl390.log,ctrl768.log,ctrl1280.log,practices-rendered.txt,practice_calc.py}` and `shots/`.

Material findings

1. Sideways scrolling. The rem `minWidth` wrappers are gone; every drawing is an SVG with a viewBox at most 480 units wide and 17–18 unit labels, so it scales to the column (smallest label 12.4 px at 390, 24.5 px at 768, 26.9 px at 1280). Tables wrap their cells and switch to labelled cards when even wrapped cells cannot fit (`Table` measures its own natural width); the policy timeline and the 32-verse outcome table no longer scroll. The scroll hint now appears only on real overflow and appeared nowhere; the always-on “Equation: scroll horizontally” CSS note is removed. Every display equation is broken into one relation per line (`gathered`/`aligned`) and a fitting `MathBlock` scales the type down only if a line still exceeds the column; no equation overflows at any width (smallest KaTeX size 12.1 px, only for the σ_G line at 390). The 28 px page scroll at 390 had two causes: the unbreakable word “acceptable/unacceptable” in §11 (now `acceptable/<wbr>unacceptable`; the same for “desirable/undesirable” and “files/configurations”), and KaTeX’s hidden MathML escaping the equation box (box is now `position: relative; overflow: hidden`). Document width equals the viewport at 390, 768 and 1280.
2. Text-box figures redrawn as drawings: D01 token tree with reward axis, critic baseline tick and advantage arrow; D02 token strips per response ending in reward dots on a shared reward axis, with each prompt’s mean line and centred arrows (gap 1); D07 adds an exclusion cell grid and the same strips with each draw’s own leave-one-out tick (gap 1, G = 1 shows no tick and “—”); D05 dependency graph (own-reward edge in the “own” state); D06 influence cell grid; D08 two probability trees from one prompt into reward/score nodes and the factorised expectation; D13 three-lane policy timeline (current solid with optimizer steps, old dashed with copy arrows, reference dotted); D18 two computation graphs with stop-gradient bars and the gradient return path; D19 B×G×T batch grid (selected, EOS outlined, PAD hatched, truncated row with cap bar, reward and centred columns) plus the three-model flow into ρ, k₃, surrogate and masked reduction with the backward path (gap 2); D21 quality tracks with a threshold line; D23 prompts/completions with rotation arrows, score chips and microbatch brackets; D25 detached-branch graph; D26 KTO record cards, rotated KL chips, current/reference blocks, labelled and KL branches through mean → max(0,·) → stop-gradient → k → u → class loss (gap 3); D30 decision tree; D31 two report bar charts under a report policy. D03 is now an SVG strip plus logit grid (it previously scrolled). D12, D14, D24 and D27 keep their HTML bars/branches (not listed as text figures).
3. Charts labelled: `Curves` and `Cloud` now draw 3–5 labelled ticks per axis, axis titles, curve labels in a right gutter with line samples (clamped, then separated), labelled guides (1−ε, 1+ε, k) and a labelled selection marker (ρ = …, d = …); the cloud has an in-drawing key for target +, mean ◇ and circle area, and is clipped to its plot.
4. Practices given new setups and recomputed (`practice_calc.py`): 3 — five verifier scores (6, −2, 0.5, 3, 7.5), factor 4/5 (D07 allows G ≤ 4 and |r| ≤ 5); 4 — antithetic two-draw sampler, LOO estimate (2, −2) with bias (1, −1), and the failing factorisation (not in the body); 8 — five token ratios (1.6, 1.5, 0.9, 1.1, 0.75), A = 1.5 and −0.5 (D15 offers only ±1, D14 at most four tokens); 10 — p = (0.5, 0.3, 0.2), q = (0.25, 0.25, 0.5), old (0.3, 0.3, 0.4), KL 0.218012 and old-weighted k₃ 0.296124 (D17 fixes q); 12 (was 16) — audit a printed `GRPOConfig(loss_type='grpo', beta=0.04, importance_sampling_level='sequence')`; 14 (was 13) — β = 2.5, weights 4/1 (D22 maxima 2 and 3); 16 (was 14) — five records, shift of two, partition 3 + 2 (the 2-record microbatch returns each record to its own completion). Rendered body text, captions and SVG labels contain none of the new setups or answers (`leak.log`; the one remaining hit is an unrelated D04 table value, −0.06).
5. Control distance. Each lab now reads drawing → controls → live readout → tables; live readouts sit before long tables/bars and static explanations move after them; controls are compact (label and field on one line, .82 em, 1.9 em high); long select options are shortened; the clouds (D09, D28) take their controls between the plot and its readout. Measured by operating all 91 controls and taking, for each, the gap to the farthest changed element (svg, readout paragraph, table/cards, bar block, strip, quote) with a 32 px font (`ctrl390.log`, `ctrl768.log`, `ctrl1280.log`): see the final numbers under “Final check”.

Diagram gaps 1–3: drawn as above (D02/D07, D19, D26 with D21/D23). Gap 4 (minor): D04 is now a probability simplex with score arrows from p to each corner; D16 is shaded cell grids, one per reduction, with fractional weights.

Minor findings: 1 — G = 1 prints “—” (fmt also returns “—” for non-finite values); 2 — values below 1e−12 print as 0, so the float-noise bias reads (0, 0, 0); 3 — practices renumbered in reading order (12 audit in §10, 13 labels, 14 KTO, 15 weights, 16 mismatch); 4 — “in the next column” → “below”; 5 — `.flow-check` uses `overflow-wrap: break-word` (code may still break anywhere).

Process words: learner text no longer uses recorded, retained, original, fixture, supplied, freeze, unrecorded or “new” in the process sense (“original GRPO” now names the DeepSeekMath recipe; select labels “Fixture group size” → “Group size”, “Reward fixture” → “Rewards”, “Constructed score fixture” → “Constructed scores”). Remaining hits are code identifiers. Slash compounds that could not wrap have `<wbr>`.

Other learner-text fixes: figure links in the configuration table say “(section 6)” etc. instead of internal figure IDs; “unchanged helper” and “Earlier failing checks” rewritten; new notation (m̄, C_D/C_U, c_j/c⋆) is defined in the adjacent prose. No correct explanation, caveat or source was removed; the text-box sentences of the redrawn figures moved into captions under the drawings.

Answer programme (resolved 2026-12-07, after the coordinator’s decision): see “Answer programme removed” below. The topic has no data-provenance.md.

### Final check (2026-12-07, last build of the source above)

- Page width equals the viewport at 390, 768 and 1280 with a 32 px font, and at 1280 with 16 px (`audit.log`, `audit16.log`); no figure scrolls and no equation overflows.
- Smallest SVG label per drawing at 390: 12.4 px (D02, D07, D19), all others 13.1–14.1 px; 24.5 px or more at 768 and 1280.
- Label sweep over every select option, typed extremes and buttons in all 31 figures: 0 overlaps, 0 strokes through labels, 0 labels outside their drawing, 0 console errors at 390, 768 and 1280 (`lc*.log`). Stacked text lines are now 25 units apart, curve end labels 24 units.
- Control distance: all 91 controls are within one screen of every element they change at 390, 768 and 1280 (maximum gaps 820 px at 390, 794 px at 768, 770 px at 1280). The only control that changes nothing is the disabled “Previous target” at its first step.
- Practice leak scan: none of the new setups or answers appears in body text, captions or drawing labels (`leak.log`).

### Answer programme removed (2026-12-07)

`practice_answers.py` computed the answers to practices 6, 9, 11 and 17 and to the earlier setups of 3, 4, 8, 10, 13, 14 and 16, so it broke the rule that shown or downloadable programmes must not compute or store practice answers. No other programme or check imported it.
- Page: its programme block, its run paragraph and its file-index row are removed; §17 now says each worked solution shows its intermediate values. Practice 5’s solution carries a short inline `masked_loo_check.py` snippet (run locally; it prints advantages (0, 0, −6, 6), mask (True, False, True, True), count 3, then zeros with count 1), replacing the masked-LOO function the programme held.
- Bundle: `practice_answers.py` and its output `evidence/practice-answers.json` are deleted from the served folder and from `grpo-rloo-kto.zip`; their entries are removed from `FILES.sha256.json`, and the `evidence/practice-answers.json` binding is removed from `provenance.json` (the .py itself had no binding). Both JSON files keep their exact CRLF, 2-space formatting (round-trip checked byte-exact before editing).
- README: the run line and the “changed practice answers” sentence are gone, and process words are reworded (recorded → saved, retained → kept, original/unchanged/preserve/freeze/new/accepted/later reworded).
- Zip: rebuilt from the previous archive’s member list: same 59 members minus the two removed, same order, same timestamps, attributes and deflate level 6. The 56 untouched members have identical CRC and compressed size; only README.md, provenance.json and FILES.sha256.json differ. Every member equals its served file and every `FILES.sha256.json` entry equals the file on disk; `testzip` is clean.
- Search: no page text, README line, zip member, served file or script names `practice_answers.py` or `practice-answers.json` any more (other topics’ own answer programmes are unrelated). Older author records under `docs/teaching/llm-architecture-training/` still mention it as history and were not edited.
- Re-check after the removal (new build on 7138): page width equals the viewport at 390 and 1280; all 91 controls within one screen at both widths; label sweep 0 issues and 0 console errors at 390 and 1280 (a first 1280 run hit one refused connection and was rerun clean); the practice 5 snippet renders inside its solution.

## Closure (round 1, 2026-12-07)

Reviewer: independent closure. Served build dist-review181 on http://localhost:4796, build started 02:24:55. Every topic source is older than that (newest: `grpo-rloo-kto.jsx` 02:00:04, bundle files 02:01:02). Checked in Edge with a real 32 px default font (computed html 32px) at 390×844, 768×1024 and 1280×900, plus 1280 at 16 px. Each page was loaded directly and every remote programme block was loaded before measuring. Evidence: `scratchpad/closure/grpo181/` (`audit*.cjs`, `shots/`, `cut/`, `sel390/`, `ctrlg-*.json`, `lc390.out`, `lc1280.out`, `bundle.py`, `calc.py`, `masked_loo_check.py`).

**Verdict: not accepted. Seven blocking items, listed below.**

### Verified closed
- Finding 1 (sideways scroll): the document width equals the viewport at every width and font size. No figure, table or wrapper scrolls. No KaTeX ink falls outside its box, including the `overflow:hidden` math boxes. No scroll hint shows.
- Finding 2 / gaps 1–3: the drawings are real drawings now: D01, D02, D07, D08, D13, D18, D19 grid, D23, D25, D26, D30, D31, D04 simplex and D16 grid. I looked at all 31 at 390 and the main ones at 1280 and 16 px. The exceptions are items 2–4 below.
- Finding 3 (chart labels): the plots have ticks, axis titles, curve-end labels, guides and markers. Label sweep over every select option, typed extremes and buttons in all 31 figures at 390 and 1280: 0 overlaps, 0 strokes through labels, 0 labels outside a drawing, 0 labels under 12 px (smallest 12.4 px at 390), 0 console errors.
- Finding 4 (leaks): I recomputed practices 1–18 (Python -B). All solutions are correct, including P3 (3.75, −6.25, −3.125, 0, 5.625; 5/4), P4 bias (1, −1), P6 MSE 0.0021/1.0962/20.5821, P8 1.782/1.122488/1.683731/−0.561244/−0.891, P9 2.5/1.75/7/6, P10 0.218012/0.296124, P14 1.510163/−2.350037/0.622459/0.587509, P16 mean 0.06 and pairs, and P17 0.24 log 3.5. Searching body text and SVG labels for the answer values found no leak. The lab-state sweep hits are only isolated coincidental values (2.25, 3.75, …) at typed ±1e6 extremes. The new setups are outside the lab ranges.
- Finding 5 (control distance, figure-local, nearest edge, all 91 controls operated): the maximum gap is 820 px at 390, 794 at 768 and 770 at 1280. D12 is measured to its two-question branch drawing, which sits directly above the controls. D07 draw 2–4 fields are re-created when G changes, so I checked them through draw 1 in the same row.
- Minors 1–5 are closed: "—" at G = 1, float-noise bias reads 0, practice order, "below", and `.flow-check` break-word.
- Answer-programme removal: no page text, README line, zip member, served file or source file names `practice_answers.py` or `practice-answers.json` any more. The zip has 59 members, the old 61 minus exactly those two, in the same order. The 56 untouched members have identical CRC, size and timestamps. `testzip` is clean. Every member equals the served file in `public/` and in `dist-review181/`. All 58 `FILES.sha256.json` entries match. All 42 `provenance.json` bindings match their files by hash. No served file is missing from the zip. No shipped file computes a practice answer.
- I ran the `masked_loo_check.py` snippet locally (NumPy 2.4.4). It prints `(array([ 0.,  0., -6.,  6.]), array([ True, False,  True,  True]), 3)` and `(array([0., 0.]), array([ True, False]), 1)`, which matches the prose under it.
- Selects: I screenshotted every option of all 27 figure selects at 390, and none is clipped. The verse options carry their own "…".
- Other checks are clean: no raw TeX, `_` or `^` in prose; "NaN" is explained, and "null" appears only as "null check". `find-jsx-comma-text.mjs` is clean. The JSX line-break scan finds only intended subscripts. CSS braces balance (59/59, 31/31). No internal figure IDs or example-NN names. The 16 px pass is fully styled.

### Blocking (material)
1. **Number fields clip their default values at every width and font size.** D04 "Logit A ◇"/"Logit B ○" (−1.609438, −1.203973), D09 "Constructed A/B logit", D14 "Token 1/2 log change" (0.405465, −0.223144) and D17 "Current A logit". The text needs about 127 px in a field with about 64 px of room, so the learner sees "-1.60943" or "-0.22314". Fix: size these fields to their longest default, or show shorter defaults (e.g. 4 decimals).
2. **D19 model-flow drawing (fixer's question).** An arrow from the current scores into k₃ is missing. The k₃ box reads "k₃: πθ vs πref", but only the detached reference strip feeds it. The drawing therefore says k₃ has no current-policy input and no gradient path, which contradicts §9, D18 and the caption under it. Fix: draw the log πθ strip into the k₃ node, keeping clear of the stop bars and labels. Placing the "πθ vs πref" text inside the k₃ box is fine. Also, θ, old and ref are flat text ("πθ", "πold", "πref") in the D19 nodes and strips and in D26. Render them as real subscripts.
3. **D03: the selected cell labels are unreadable.** The amber selected input cell "a₁", and the selected probability in the grid, are dark text with the dark `paint-order` stroke halo, so they smear at every width. Fix: drop the halo, or use light-on-dark, for text on the light fill.
4. **D16: the column headers run together** as "token 1token 2token 3token 4" at 390 and 1280, with "4" at the right edge. The caption also says "A hatched masked cell", but the mask cells have no hatching. Fix: use short headers (t1…t4) or wider spacing, and either hatch the masked cells or reword the caption.
5. **Mid-token splits.**
   - §10 inline code breaks as "online_preferences.p|y" at 390. Add `<wbr>` after the underscores in long inline code.
   - Practice 14's hint breaks "βσ(u)|(1−σ(u))" at 1280, and its solution breaks "σ(0.5)|(1 − σ(0.5))" at 390. Keep each product unbreakable, e.g. a nowrap span.
6. **Process words in learner downloads.**
   - `provenance.json` (in the zip) has `"source_prose_erratum": "Frozen program-protocol.md said 32 inputs; authoritative prospective JSON has 25, outer original program packet 31."` and the key `original_protocol_sha256`. These are internal author notes. Drop the erratum and rename the key (e.g. `protocol_sha256`).
   - The README says "separately reviewed continuation" and "the reviewed continuations". Say "a continuation" or "the continuation stages".
   - Then rebuild the zip and `FILES.sha256.json`.
7. **The ledger proposal is stale.** `ledger-row-proposal.json` still lists the two removed files, and 18 of its hashes no longer match: topic, labs, CSS, README, provenance, manifest, zip and shared components. Regenerate it after the fixes.

### Minor (do not block)
- Hash-bound programme and evidence files keep process wording: `group_study.py` docstring "Freeze…recorded…retained", `kto_loss.py` "kto-fixture.json", `program-review-acceptance.json` / `root-acceptance.json` with `"author": "alignment_author"`. They are pinned by `evidence/program-inputs.json` and the protocol source guard, so editing them would break the stated identity of what ran. I accept this as the recorded reason.
- §16 (line 1319): "beyond these inspected records". Say "these records".
- The D29 paragraph breaks the 64-character SHA-256 inside the hex string (unavoidable at 390/768/1280). Consider `<code>` with break-all, or an abbreviated hash with the full value in the bundle.
- D19 uses a hyphen-minus in "-S(ρ, A)".
- In the D19 batch, the cap-truncated response p1·d4 receives the top reward 2, although the strict parser requires EOS. Consider giving it reward 0, or say the rewards are illustrative.
- At 16 px the SVG labels are about 27 px against 16 px body text, and D04 is about 760 px tall. Everything is legible, just oversized.
- Label sweep was run at 390 and 1280; 768 was covered by the audit and the control pass only.

## Corrections (closure round 1 blockers, 2026-12-07)

Fixer pass on the seven blocking items and the minors above. Built to `dist-fix-llm16` and served with `vite preview --strictPort` on 7138. The build started after the last source edit. Checked in Edge at 390, 768 and 1280 with a 32 px default font, and at 1280 with 16 px. Evidence is in the session scratchpad `fix-llm16/`: `r5/` (audit and screenshots), `ctrlg*.out` (the closure reviewer's `ctrlgap2g.cjs`, port changed only), `lc*.log` and `leak.log`.

1. **Number fields.** `NumberField` sizes each input from its displayed value: `calc(max(4, length + 1)ch + 2.6em)`. Measured at every width and font size, the audit's `numClip` is empty for all fields, including D04, D09, D14 and D17. The fields grew, so D04's "Selected answer" select moved above the two logit fields; that keeps the logit fields within one screen of the contribution table at 390.
   Control distance, using the reviewer's tool and all 91 controls:

   | Width | Maximum gap | Round-1 value |
   | --- | --- | --- |
   | 390 | 820 px | 820 px |
   | 768 | 728 px | 794 px |
   | 1280 | 770 px | 770 px |

   The only gaps over one screen are the three D12 entries the reviewer already accepted (measured to the two-question branch drawing), and they are identical to round 1.
2. **D19.**
   - A new amber path runs from the current-score strip, below the ρ node, into the top of the k₃ node. It does not cross the stop bars or labels.
   - θ, old and ref are real SVG subscripts: a lowered 17-unit tspan, used through a shared `Sub` helper. This applies to the D19 nodes, strips and the ρ/k₃ nodes, and to the D26 KTO nodes.
   - Nodes that hold subscripts space their lines 28 units apart. D26's "d = log πθ − log πref" node is 58 units tall.
   - Label sweep: 0 overlaps at 390, 768 and 1280.
3. **D03.** Text on the amber selected cells (input a₁ and the selected probability) has no dark halo, so it is dark text on the light fill. It is legible in the 390 and 1280 screenshots.
4. **D16.** Column headers are now t1–t4 and are clearly separated at 390 and 1280. The caption now reads "A dark cell marked “mask” contributes neither loss nor gradient". There is no hatching claim.
5. **Mid-token splits.**
   - The page has `<wbr>` after `_` and `/` inside inline code (including `online_preferences.py`) and in the file-index names. The D20 table cell is `normalize_<wbr>advantages=<wbr>False`.
   - Practice 14's hint product βσ(u)(1−σ(u)) and its solution product σ(0.5)(1 − σ(0.5)) are in nowrap spans.
   - The model-weights SHA-256 is shown abbreviated, as the first 12 and last 8 hex digits. The sentence links to the complete saved report, which holds the full value.
   - The audit's split scan (whole main, inline code, all solutions open) finds 0 mid-token splits at 390, 768, 1280 and 1280/16 px.
6. **Learner downloads.**
   - `provenance.json` no longer has `source_prose_erratum`. `original_protocol_sha256` is now `protocol_sha256`; no script, test or page reads either key.
   - The README now says "a continuation stage" and "continuation stages".
   - `FILES.sha256.json` was recomputed, and `grpo-rloo-kto.zip` was rebuilt with the same 59 members, order, timestamps, attributes and deflate level. Only README.md, provenance.json and FILES.sha256.json differ.
   - Verified against disk: 58/58 manifest hashes match, every zip member is byte-equal to its served file, and `testzip` is clean.
7. **Ledger.** `ledger-row-proposal.json` was regenerated from the final files, with revision bump, previous revision, SHA-256 of raw bytes and implementation "in-progress". `implementation.reviewedFiles` was also re-hashed from the current bytes, and the two deleted files were dropped. All 342 file hashes in the row now match disk. The remaining `practice_answers` names in the row are historical author records under `docs/` and `scratch/`, and they still exist.

Minors:
- §16 now says "beyond these records".
- The D27/D29 hash is abbreviated, as in item 5.
- The D19 combine node already uses a true minus, "−S(ρ, A) + β k₃" (U+2212); the monospace face makes it look short.
- In the D19 batch, the cap-truncated response p1·d1 now has reward 0. The caption says the strict parser rejects it, so its reward is 0.

Other checks on the final build:
- Document width equals the viewport at all four settings. No figure scrolls and no KaTeX ink is outside its box.
- The smallest SVG label is at least 12 px at 390. There are 0 console errors and no raw TeX in prose; the only hits are underscore identifiers in inline code.
- The leak scan only hits the coincidental D04 default component −0.06, which predates this round and is unrelated to practice 16.
- The 32 px select-option estimate in the audit still flags 52 options by 2–8 px, the same as in round 1, and 0 at 16 px. These are the selects the reviewer screenshotted option by option and accepted. A ch-based minimum width for selects was tried, but it wrapped label rows and pushed D04/D28 controls past one screen, so it was reverted.

## Closure recheck (round 2, 2026-12-07)

Reviewer: the same independent closure reviewer. Served build dist-review190 on http://localhost:4796, build started 11:44:09. All topic and bundle sources are older than that (newest: Elements/Evidence 10:57:43). Edge with a real 32 px default font at 390×844, 768×1024 and 1280×900, plus 1280 at 16 px. Each page was loaded directly, all remote programme blocks were loaded, and all solutions were open for the text scans. Scope: the seven round-1 blockers, the minors, and regressions. Evidence is in `scratchpad/closure/grpo181/`: `r2shots/`, `r2cut/`, `r2sel390/`, `r2sel1280/`, `r2ctrlg*.out`, `r2lc*.out`, `r2d12-390.out`, `r2sub390.out` and `subsize.cjs`.

**Verdict: not accepted. One blocking item: D12 control distance at 390 (finding 5).**

### Round-1 blockers
1. **Number fields: closed.** `numClip` is empty at 390, 768, 1280 and 1280/16 px. The D04 logit fields show "-1.609438" in full in the 390 screenshot.
   D04's moved "Selected answer" select, gaps at 390: drawing 79 px, readout 375 px, contribution table 671 px. Logit A/B reach the table at 562/453 px and Rewards at 387 px; the per-row cards are inside that table. Every gap is under one screen.
2. **D19: closed.** I checked it at 390 and 1280 by eye.
   - The amber current-score path runs from the log π<sub>θ</sub> strip, under the stop bars, into the top of k₃. It only crosses the purple old-score arrow, and touches no label or stop bar.
   - θ, old and ref are real subscripts in D19 and D26; the smallest is 12.4 px at 390 (`r2sub390.out`).
   - Label sweep over every lab state at 390, 768 and 1280: 0 overlaps, 0 strokes through labels, 0 outside, 0 under 12 px, 0 console errors.
3. **D03: closed.** a₁ and the selected 0.7 are clean dark text on amber at 390 and 1280.
4. **D16: closed.** The headers t1–t4 are clearly separated at 390 and 1280. The caption now says "A dark cell marked “mask”…", which matches the drawing.
5. **Mid-token splits: closed.** With all solutions open, the scan finds 0 at 390, 768, 1280 and 1280/16 px; that covers prose, inline code, figure text and solutions. The weights hash is abbreviated.
6. **Learner downloads: closed.**
   - `provenance.json` keys are now topic, boundary, `protocol_sha256`, `native_continuation_inputs_sha256`, `rotation_convention`, data, model and bindings. There is no erratum.
   - The README has no "reviewed", "original" or "frozen".
   - The zip has 59 members, the old 61 minus the two removed files, in the same order. Only README.md, provenance.json and FILES.sha256.json differ; the other 56 have identical CRC, size, timestamps and attributes. `testzip` is clean.
   - Every member is byte-equal to `public/` and `dist-review190/`, all 58 manifest hashes match, and all 42 provenance bindings match.
7. **Ledger: closed.** I recomputed the raw-byte SHA-256 of every path in the current row: 25/25 content files and 317/317 `implementation.reviewedFiles` match disk. The mismatches left are only inside `previousRevisions`, which is history.

### Selects (the 52 flagged options)
I screenshotted every option of all 27 figure selects at 390 (108 images, fresh this round) and at 1280. Every option shows its full text plus the arrow. The audit's flag is a false positive: it assumes a 1.1 em arrow area, and the real arrow area is smaller. Not a defect.

### Blocking
**D12 "Bernoulli questions and group weighting", 390 × 32 px (finding 5, listed material).**
- Operating "Question 1 success probability", "Equal questions" and "Reset" changes the Question 1 block: its Failure/Success rows and its "Mixed-group probability" readout.
- After operating, those changed rows are 917, 1129 and 1195 px from the controls (`r2ctrlg390.out`); the static layout gives 754–1032 px (`r2d12-390.out`). That is over one screen (844).
- The two-question drawing as a whole sits 165–443 px away. In round 1 I accepted D12 by measuring to that outer drawing, and the fixer relied on that.
- That reading was my error. Under the "measure every changed element" rule, the Question 1 rows and readout are changed elements in their own right, and they are not adjacent to the controls.
- 768 (max 728) and 1280 (max 770) pass.

Required fix: bring the Question 1 elements within one screen of every control that changes them, at 390. Options:
- put each question's probability field inside or directly under its own question block, and the Equal/Reset buttons between Question 2 and the bars;
- or make the Failure/Success rows sit side by side, so each question block is short at 390.

Keep the bars within one screen as well.

### Minors: closed
- "these inspected records" is gone.
- The D19 combine node uses a true minus (U+2212), which looks short in the monospace face.
- The cap-truncated D19 row p1·d1 now has reward 0 and centred −1, and the caption explains it.
- The process-word scan of rendered text finds only plain meanings ("frozen reference", "unchanged", "acceptance rule").

### Regressions
None found:
- page width equals the viewport at all four settings;
- no figure scrolls and no equation is clipped;
- no raw TeX;
- 0 console errors;
- the remaining leak-scan hits are isolated coincidental values (2.25, 3.75, 4.25, 6.25) at typed ±1e6 extremes, unchanged from round 1.

## Corrections (closure recheck round 2: D12, 2026-12-07)

D12 had a material control-distance failure at 390 × 32 px. Two layout changes fix it; the numbers and text are unchanged.
- **Shorter question blocks.** The Failure and Success rows of each question stay side by side at every width. They use the compact .82 em control size, as does the "Mixed-group probability" readout. At 390 each question block is now about 350 px tall instead of about 500 px. This uses a new `pair` option on `Branches` and three CSS rules in the narrow container query.
- **Controls reordered.** "Equal questions" and "Reset" now come first, directly under the Question 2 block. The two probability fields follow, directly above the bars. Reset is now a button inside the controls rather than the `Controls` reset slot, so the order is explicit.

Built to `dist-fix-llm16`, served on 7138 with `--strictPort`. Each D12 control was operated and measured with the reviewer's `ctrlgap2g.cjs` (port changed only) against every element it changes: each question's rows, the readouts and every bar row. The table gives the gap to the farthest changed element.

| Control | 390 | 768 | 1280 |
| --- | --- | --- | --- |
| Equal questions | 570 | 358 | 358 |
| Reset | 636 | 358 | 358 |
| Question 1 success probability | 782 | 423 | 423 |
| Question 2 success probability | 552 | 283 | 283 |

- In each case the farthest changed element is a question row. The bars are nearer.
- Whole page: 91 controls, none over one screen. The maximum gap is 820 px at 390 (D28 estimator, unchanged), 728 at 768 and 770 at 1280.
- Label sweep: D12 has 0 issues in 18–19 states at each width; the whole page has 0 issues and 0 console errors.
- Audit: page width equals the viewport at 390, 768, 1280 and 1280/16 px. It finds no splits, no clipped number fields, no small labels, no math overflow and no figure scroll.
- The ledger proposal was regenerated with the new hashes.

## Closure recheck (round 3, 2026-12-07)

Reviewer: the same independent closure reviewer. Served build dist-review196 on http://localhost:4795, build started 16:23:05. All topic sources are older than that: the newest are `GroupedPreferenceFoundations.jsx` at 15:45:25, and `GroupedPreferenceElements.jsx` and `grouped-preference-flow.css` at 15:39:15. Edge with a real 32 px default font at 390×844, 768×1024 and 1280×900, plus 1280 at 16 px. Scope: the round-2 D12 blocker, and regressions from the `Branches pair` option and the three narrow-container CSS rules. Evidence is in `scratchpad/closure/grpo181/`: `r3d12.cjs`, `r3d12-*.json/.out`, `r3shots/`, `r3ctrlg*.out`, `r3a*.out`, `r3lc390.out`.

**Verdict: ACCEPT.**

### D12, every control operated
Each probability field was set to 0, 1 and 0.37; each button was clicked. After each action I measured the gap to every Failure/Success row of each question, both "Mixed-group probability" readouts, and every bar row (`r3d12-*.json`).

Worst gap after operating, in px:

| Control | Question 1 rows and readout | Question 2 rows and readout | Nearest bar row | Farthest bar row |
| --- | --- | --- | --- | --- |
| Equal questions | 570 / 394 / 358 | 195 / 151 / 151 | 620 / 288 / 288 | 1618 / 1128 / 1128 |
| Reset | 636 / 394 / 358 | 260 / 151 / 151 | 554 / 288 / 288 | 1552 / 1128 / 1128 |
| Question 1 success probability | 782 / 460 / 423 | does not change these | 408 / 223 / 223 | 1406 / 1062 / 1062 |
| Question 2 success probability | does not change these | 552 / 283 / 283 | 262 / 157 / 157 | 1261 / 997 / 997 |

Each cell gives the values at 390 / 768 / 1280. The screen heights are 844 / 1024 / 900.

- Every question row and readout a control changes is within one screen at all three widths, which closes the round-2 blocker.
- The eight bar rows form one bar chart: one header, one common axis, starting directly under the controls.
- Under the control-distance rule I measure to the chart's nearest edge (≤ 620 px), not to its far edge.
- The farthest bar row is over one screen, but that measures to the far edge, so it does not block. It has the same structure the earlier rounds accepted.

### Regressions
- **`Branches` users:**
  - D12 is the only figure using `pair`.
  - D14 and D27 use plain `Branches`. Their screenshots at 390 and 1280 are unchanged: stacked branches, and D27's sequence-probability paragraphs at normal size.
  - The `:has(> .grouped-pair) > p` rule applies only inside D12's question blocks.
  - At 390, D12 shows Failure and Success side by side and legible, with no overflow.
  - CSS braces balance (64/64).
- **Whole page, 91 controls:** maximum gap 820 px at 390, 728 at 768 and 770 at 1280. None is over one screen.
- **Audit at 390, 768, 1280 and 1280/16 px:** page width equals the viewport. Nothing scrolls sideways, no equation is clipped, no number field is clipped and nothing splits mid-word. There are 0 console errors, and the smallest drawing label is 12.4 px at 390.
- **Label sweep at 390, all 31 figures:** 0 overlaps, 0 strokes through labels, 0 labels outside a drawing. The only hits are the unrelated coincidental values at typed ±1e6 extremes, unchanged since round 1.
- **Bundle:**
  - The zip matches the served files in `public/` and `dist-review196/`.
  - All 58 manifest hashes and all 42 provenance bindings match.
  - `testzip` is clean.
- **Ledger:** I recomputed the raw-byte SHA-256 of every path in the current row: 25/25 content files and 317/317 `implementation.reviewedFiles` match disk.
