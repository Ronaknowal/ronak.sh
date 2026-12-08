# RLAIF, IPO, ORPO & Emerging Alignment Methods — skill-conformance review

Reviewed: 2026-12-06, source as of commit 472a8301 plus working tree (topic `src/learn/data/topics/rlaif-ipo-orpo.jsx`, lab `src/learn/components/lesson-labs/RLAIFMethodsFlow.jsx`, `rlaif-methods-flow.css`; unchanged since f5f36926, no working-tree edits). **The topic file is generated:** its header says "Static projection of the complete independently accepted manuscript", and `scripts/render-rlaif-lesson.mjs` renders it from `docs/teaching/llm-architecture-training/rlaif-ipo-orpo-emerging-alignment-methods/lesson.md` (hash-pinned). Prose fixes belong in that manuscript (then re-render and update the expected hash); figure fixes belong in `RLAIFMethodsFlow.jsx`/`rlaif-methods-flow.css`. Rendered on http://localhost:4797 (build dist-review163) in Edge with a real 32 px default font (computed html font size 32px) at 1280×900, 390×844 and 768×1024, plus a 1280 pass at 16 px. All 35 figures are `figure.rf-figure` elements with controls inside; 117 controls and every select option were operated. Ledger record `docs/teaching/llm-architecture-training/rlaif-ipo-orpo-emerging-alignment-methods/delivery.md` (ledger shows `implementation: stale`). Reviewer: independent.
Verdict: material improvements. The teaching is thorough and correct: feedback source vs learning rule, the compiled judge prompt and conditional option mass, identity mapping across orders, soft BCE, distilled vs direct reward, finite-policy score vectors, aligned gathers and masks, IPO's finite target and noisy-label optimum, Ψ-preference tilt, missing support, ORPO's geometric odds and shared-weight opposition, a common-start real-data study with all seeds and its unfavourable results, native/explicit parity, metric units and work counts. Most figures are genuine SVG drawings. Defects: every drawing is wider than the column at 1280 with large text, several practices are lab states, manuscript-rendering artifacts reach the learner, and controls are far from their outputs.

## Material findings

1. [E] Every drawing is cut at 1280 with a 32 px font. `rlaif-methods-flow.css:14` `.rf-svg { width: 40rem; max-width: none }` makes all 28 SVGs 1,280 px wide in a 760 px column (and `.rf-svg--small` 21rem = 672 px), so the right ~40% of each drawing is off-screen until the learner scrolls it. D01 loses its whole right column ("AI pairs + I…", "Human pairs +…", "Direct pair…", "Training constr…", `axes-cut-1280.png`); D22's simplex loses its B vertex and label (`simplex-cut-1280.png`); the D09/D18/D19 loss and derivative curves, D05 order wires, D08 reward-head wiring, D17 gain coordinates and D25 shared-weight paths are likewise truncated. 50 regions scroll at 1280 (including 7 equations, e.g. ORPO's `o(a)` 1239/760) and 60 at 390. At 16 px the drawings fit (640 px), which is why the 16 px pass looks fine. Fix: `width: 100%; max-width: 40rem` with the existing viewBox, labels in em so they stay ≥ 12 CSS px at 390; recompose D01 and the three-panel curve figures vertically below ~40 em; break long equations with `aligned`.

2. [D] Practices answered on the page (lab states probed at 1280).
   - 1 (.65 when A first, .20 when B first): D05 at those slider values prints "Mapped A target 0.725; order gap 0.15" (`leak-p1-order.png`).
   - 9 (θ = 0, x_B = 3, λ .2 and .8, learning rate .05): D25 prints "Contrast derivative=1. Update θ′=0−0.05×(−0.3)=0.015" and "…×(0.3)=−0.015", plus "At λ=.5, xB=3, θ=0, the two contributions cancel" — every part of the solution (`leak-p9-shared.png`).
   - 10 (rating masses .2 at 2, .3 at 6, .5 at 9): D11 prints "E[rating]=2×0.2 + 6×0.3 + 9×0.5=6.7; reward=(6.7−5.5)/4.5=0.26667".
   - 2 (q = .6, p = .25): D09 at q .6 and gap −1.1 prints p 0.24974, full loss 0.94734, derivative −0.35026, A-only 0.8324 / −0.45016 and "Full optimum logit=0.40547" — the solution to rounding (`leak-p2-bce.png`).
   - 6 (unidentified C mass): §7 and D22 work the same construction (two policies with equal A/B ratio and different C mass, observed square zero); the practice only changes e to 3.
   Fix: 1 — three judge passes with one missing, or give log option scores; 9 — x_B = 5 or θ ≠ 0 outside D25's ranges (x_B ∈ [−3, 4], θ ∈ [−1, 1], lr ≤ .1), e.g. x_B = 6, θ = 1.5; 10 — a 1–5 rating scale or masses on four ratings with a [0,1] target range; 2 — q = .65, p = .2 with a weight-decay term; 6 — four actions with two observed pairs that do not connect all actions.

3. [E] Manuscript artifacts reach the learner. The released chosen/rejected responses in §11 are rendered as single paragraphs with literal blockquote markers inside them: "> Neither a hyrax nor a dog has hands. Hyraxes have four legs with feet that are > adapted for climbing… > paws…" and the rejected response with eleven stray ">" (`rlaif-ipo-orpo.jsx:1437`, `:1445`; manuscript `lesson.md:733–` blockquote lines). This is the lesson's one real AI-labelled record, shown again cleanly in D30 just above, so the learner reads it twice, once corrupted. Wrapped hyphens also survive: "response- only", "summed- score", "supplied- pair". Fix: make `render-rlaif-lesson.mjs` render `>` blocks as `<blockquote>` (or remove the duplicate quotation and point to D30), and join the hyphenated words in the manuscript.

4. [E] Controls far from what they change. After operating each control, to the nearest edge of every changed element: at 1280 49 of 92 effective controls in 18 figures are more than a screen away; 42 in 16 at 768; 62 in 20 at 390. Worst at 1280: D35 contract highlight select 2,748 px from the selected column cells; D10 "Trace response identity" 2,466 px from the reward-head drawing; D34 "Pairs per update" 2,379 px from the token tracks; D18 "DPO β" 2,217 px, "Raw preference margin h" 2,073 px and "IPO τ" 2,022 px from the first (DPO loss) plot. At 390 the worst is 5,005 px (D34). Fix: one compact control row under the first plot of each multi-panel figure (D18/D09), and controls above long token tracks and tables (D34/D35).

## Diagram and illustration gaps

None material: the feedback/objective axes (D01), judge context and option targets (D03), option-mass bars (D04), order wires (D05), reward-head wiring (D08), distilled vs direct routes (D10), aligned gather matrix (D14), causal target masks (D16), gain coordinates (D17), preference matrix and tilt (D20/D21), missing-support simplex (D22), shared-weight paths (D25), tiny causal architecture (D26) and the warm-start fork (D27) draw the topic's objects.
1. Minor: the ORPO total loss (imitation + λ·contrast) is shown only as separate bars; a small computation graph from the chosen/rejected token rows through mean log-prob → odds → margin → softplus, joined with the chosen NLL, would show where λ enters.

## Minor findings

1. [E] D01 selection ring overlaps the "AI pairs + IPO" / "Human pairs + DPO" label of the selected mark (label sweep, every state); move the label below the ring.
2. [B] The section 2 order-mapping (.8/.4 → .7, gap .2) and conditional-mass (.3/.1/.6 → .75) examples repeat the prerequisite CAI lesson's numbers exactly; either cite CAI's worked example and move on, or use new numbers so the review is not a rerun.
3. [B] `NeuralTable` captions are section titles ("11. Read the observations without changing their meaning" on three different tables, "12. Choose an evaluator…" on two); give each table its own caption.

## Verified clean

- Numbers recomputed (Python -B): .75, .7/.2; log 2 = .693147, −.3, .554518, −.4; reward .577778; log .21 = −1.560648; IPO losses 4/1/0/1, h* = .4, minimum .84; row means .4975/.3775/.4375/.6875 and tilt [.117152, .035286, .064295, .783268]; A masses .498634 / .784; missing-support .219318/.080682 and .657953/.242047; ORPO m = .542766, losses .458145/.503960, derivatives −1 / .735089; practices 3 (log .015 = −4.199705), 4 (2.25, −3, .125, −.75), 5 (3.84), 7, 8 (.916291), 11 (19/6, 3, 3.5).
- Programs run offline: `finite_preferences.py` (h* .4, minimum .84, IPO policy .498634), `preference_losses.py` (ORPO total .5039599), `feedback_learning.py` (gap .650983, p .657232, BCE .615013 — matching §11). `judge_labels.py`, `compare_training.py`, `trl_methods.py`, `run_all.py` load or fit models and were not run; quoted study numbers match the bundled observation files as cited.
- Practices 3, 4, 5, 7, 8, 11–14 require transfer: D17/D19 offer τ only on a 0.1 grid (τ = .25 unreachable), D14's rows are fixed, D23 edits only B (A stays at .8, .5).
- Rendering: no raw TeX/`_`/`^` and no literal undefined/null/NaN/Infinity in learner text or lab states; no console errors at any width; no page overflow at 390; `find-jsx-comma-text.mjs` clean; CSS braces balanced (67/67); 16 px pass styled (drawings fit; only code and two 7,000-px position strips scroll).

## Corrections

Fixer pass, 2026-12-06 (targeted). Generator check first: `scripts/render-rlaif-lesson.mjs`, run on the unchanged manuscript into a scratch copy, reproduced `src/learn/data/topics/rlaif-ipo-orpo.jsx` byte for byte, so prose fixes went into the manuscript (`lesson.md`, which is git-ignored under `docs/teaching/llm-architecture-training/`), the pin in the script was updated and the topic was regenerated and copied into place. The script now also gives every prose table its own caption and wraps display equations in a fit-to-column wrapper (`RLAIFFitMath`) instead of a horizontal scroller.

1. **Drawings cut at 1280 (material).** `.rf-svg` is now `width:100%; max-width:40rem` (small drawings `max-width:min(21rem,420px)`) with the existing viewBox, so every drawing scales to its column. Scaling alone put 16-unit labels at 8.8 px in the 352 px column at 390, so `Svg` now measures its column and, below 490 px, switches each 640-unit drawing to a 440-unit narrow composition: D01 (closer columns, two-line mark and axis labels), D05, D08, D10 (policy/reference route), D11, D20 graph, D22 simplex, D25, D26 (wrapped pipeline labels), D27, D33, plus the shared `Curve` and `SignedBars` primitives (bars put the name and value above the bar). The three-panel curve figures stay stacked. Long display equations were rewritten with `aligned` line breaks (q₁/σ, soft BCE, r̄/r_direct, ∂J/∂z, ℓ/ℓ̄, h, c/L_IPO/∂L, o(a)/m/L_contrast, ∂L_contrast) and shrink to fit if still wider. Tables no longer have a 32rem/24rem minimum width; a table that does not fit its column becomes one labelled card per row (`FitBox`), and the D14/D20 matrices have their own card form. The 70-position D26 strip now shows a ±3 window around the predictor with a "Show all 70 positions" button, and the 141-column D28 mask table became a run-length table of identical mask runs with a "List all 141 positions" button that wraps. Result: no sideways scrolling region, no drawing wider than its column and no drawing label under 12 CSS px at 390, 768 or 1280 with a 32 px font (see evidence below).
2. **Practices answered on the page (material).** New setups and recomputed solutions:
   - 1: two passes given as log option scores (−0.9/−2.1 with A first, −1.2/−0.6 with B first); A's conditional probabilities .768525 and .645656, mapped target .707091, gap .122868, wrong slot-1 average .561434. D05's 0.05 grid cannot reach these per-pass values and D05 never shows the conversion from log scores.
   - 2: reward scores 0.35 and 1.3 (gap −0.95, p=.278885) with q=.62; BCE .915956, derivative −.341115, weighted loss .791713, derivative −.447091, optimum gap .489548. D09's q (0.05 grid) and gap (0.1 grid) cannot reach q=.62 or gap −0.95.
   - 6: four actions with observed A>B and C>D (target log 4) under a uniform reference; policies [.4,.1,.4,.1] and [.16,.04,.64,.16] both give zero loss; the split between the pairs is unidentified and one linking comparison fixes it. D22 has three actions only.
   - 9: one weight w with features 2 (chosen) and 7 (rejected) at w=0, λ=.2 and .6, learning rate .04; imitation −1, contrast +2.5, totals −.5/+.5, updates +.02/−.02, cancellation λ=.4. D25 fixes x_A=1 and x_B ≤ 4.
   - 10: a 1–5 rating scale (masses .1, .2, .3, .4 on 1, 3, 4, 5), expectation 3.9, rewards .725 on [0,1] and .45 on [−1,1]. D11 is a 1–10 scale mapped to [−1,1].
   The check `practice-leak-check.py` (this folder) recomputes every number and searches the lesson body, lab source and observation files for each answer as a whole number; it reports no leaks (`practice-leak-check.json`). Practices 3–5, 7, 8 and 11–14 were rechecked against the labs as they stand after these edits.
3. **Manuscript artifacts (material).** The §11 duplicate quotation with literal ">" markers was replaced by a short description of both released responses that points to the full record view (D30) just above, so the record is no longer shown twice. "response-only", "summed-score" and "supplied-pair" are joined.
4. **Controls far from what they change (material).** Controls are now placed between the elements they change (measured to the nearest edge of every changed element after operating the control): D03 splits its rubric/context controls (above the prompt) from the option-target control (beside the decoder targets) and the validity message into a context line and a target line; D07, D09 and D18 put the controls between the curves with D18's dashed-line legend folded into its readout; D10 places the identity control between the two routes; D12, D14, D15, D16, D17, D19, D20, D21, D23, D24, D25 and D26 reorder drawing, controls, readouts and tables; D13 splits the reward-step control (under the state table) from the policy controls (between the two observation blocks); D33 and D35 keep their tables fixed and show the selected observation or contract in a panel directly under the select, and each D35 coefficient slider sits under its own curve; D34 splits pair/length controls (above the work table) from update/cache/teacher controls (below it), draws one mark per pair and shows sequences and visible positions in one column ("960 / 24000"); D20 puts the row/column selects above the matrix and the value slider, All ties and Reset between the matrix and the edge drawing; D21 orders its columns μ, reference, score, log weight. In narrow columns a table that does not fit becomes per-row cards, or per-column cards for the D21 and D34 numeric tables. Controls use a smaller type size and two per row in narrow columns. The D35 Reset button was removed: it changed every panel of a figure taller than two screens, and each of its four controls is a single select or slider.

Minor findings:
1. D01 mark labels now sit below the selection ring (baseline +38 units, ring radius 17) and carry a halo.
2. Section 2 uses new numbers (.35/.15/.5 → .7; .75 and .35 → mapped .65, average .7, slot-average .55, gap .1); D04 and D05 defaults match. The stored D02 target .7 is unchanged.
3. The five prose tables have their own captions (judge probabilities, terminal NLL/PPL, win counts, observation units, continuation work).

Diagram suggestion: D24 now opens with a computation graph (chosen and rejected token rows → mean log p → log odds → margin → λ × softplus(−m), joined at + with the chosen NLL −a → ORPO loss).

Removed on purpose: the two §11 blockquotes (their full text is in D30); D16's per-token "predictor i−1 → target i" line (stated once in the figure's lead paragraph); the per-pair "N positions" chip text in D34 (the heading above each track states the length); D35's Reset.

Process words: learner text in the manuscript, lab component and bundle README no longer uses retained, historical, original, supplied, fixture, receipt or "recorded" as process adjectives (replaced by saved, released, labelled, measured, example, stage record, or dropped). Kept where the word is the subject: "frozen"/"freeze" for parameters that receive no update, and "conserve" in the §9 and practice 14 headings (keeping the start state and invariants is the experimental act taught there; the headings also carry stable anchors). The README edit changed its bytes, so its entry in `download-manifest.json` and its copy inside `rlaif-methods-programs.zip` were updated together; every manifest entry matches both the disk file and the archive entry. `.rlaif-flow` now uses `overflow-wrap:break-word` instead of `anywhere`, so words and control labels no longer split mid-word; only hashes (`.rf-value`) may break anywhere.

Evidence (this folder): `fix-evidence.json` (control gaps after operating every control, measured to the nearest edge of every changed element: largest 813 px at 390, 659 px at 768, 661 px at 1280, none over one screen; D13 measured separately at 390 after its observations loaded, largest 799 px), `practice-leak-check.py` / `.json`, and `fixed-axes-1280.png`, `fixed-axes-390.png`, `fixed-simplex-1280.png`, `fixed-simplex-390.png` (D01 and D22 whole, with the B corner, at both widths). Other checks at 390, 768 and 1280 with a 32 px font: smallest drawing label 12 px or more in every figure; no sideways scrolling region and no drawing wider than its column; the stroke/fill/label checker reports no issues; no clipped text; no mid-word splits except code file names at their underscore break points (390/32 only). `find-jsx-comma-text.mjs` is clean, `npm run check:repository` passes, and the regenerated topic matches the generator output byte for byte.

D24 number fields: the two geometric-score inputs now take a full control row, so the exact default value of √.4 (0.6324555320336759) is fully visible. Every number and text input in the lesson was checked at 390, 768 and 1280 with a 32 px font and at 1280 with a 16 px font: no input value is wider than its field. D24 control gaps after the change: largest 788 px at 390, 557 px at 768, 506 px at 1280.

Note: the manuscript `lesson.md` sits under a git-ignored folder, so only the regenerated topic file and the pinned hash in `scripts/render-rlaif-lesson.mjs` show the prose changes in git; the evidence records in the manuscript folder (`runtime-projection.json`, `lesson.jsx`) were rewritten by the generator.

## Closure (round 1, 2026-12-07)

Independent closure reviewer. Build `dist-review179` on http://localhost:4795 (build start 01:20:52); every topic source is older than the build start (topic jsx 2026-12-06 20:34, generator 20:34, manuscript 20:33, `RLAIFMethodsFlow.jsx` 01:04:06, CSS 01:04:03, bundle README/manifest/zip 20:36). Edge with a real 32 px default font (computed html 32px) at 390×844, 768×1024 and 1280×900, plus 1280 with the normal 16 px font. All lazily loaded observation figures (D13, D26–D32) were loaded before every measurement (slow scroll passes until no "Loading saved observations…" remained). Scripts and outputs: `scratchpad/closure/rlaif-r1/`.

**Verdict: NOT ACCEPTED.** The drawing recomposition is good, but six material items remain.

### Material (blocking)

1. **Process words remain in learner-facing text** (the Corrections say they were removed).
   - Control label "Retained seed" in D27, D31 and D32 (`RLAIFMethodsFlow.jsx:3190, 3565, 3668`) and "Record inspected across seeds" in D32 (`:3690`). Use "Seed" and "Record compared across seeds".
   - D35 note "They do not retune or predict the frozen empirical study" (`:4049`): "frozen" here is not a parameter that receives no update. Use "the completed study".
   - Topic body (manuscript): §5 "The unmodified inspected `response_scores.py`" and §9 "reuses the complete inspected TinyLM causal classes". Drop "inspected".
   - Bundle `README.md` rows: "Verbatim inspected TinyLM dependency" and "Verbatim inspected shifted-target and mask dependency".
   - `FILES.md` (in the manifest, the zip and the lesson's download list, not edited in this pass): "original data", "Complete original selected source rows", heading "Retained actual observations", "Prospective freeze and source receipt/result hashes".
   - `study-protocol.md` (linked from the lesson): "Retained data and selection", "Supplied scores are historical GPT-4 judgments", "all retained", "Original strings", "record IDs retained", and "Separate author whole-content review…". Reword these in plain language, then refresh the manifest and the zip.
   Not blocking: "frozen/freeze" for parameters that receive no update is fine, and so is "conserve" in the §9 and practice 14 headings, where it plainly means "keep unchanged".
2. **The zip's own manifest is stale (a regression from this pass).** `rlaif-methods-programs.zip` contains `download-manifest.json`. That copy still lists README.md as sha256 `687ac49e…` with 4,085 bytes, while the README in the same zip and on disk is `fffa9801…` with 4,140 bytes. In HEAD the zip's README and manifest agreed. The outer `download-manifest.json` matches every disk file and zip entry; only the copy inside the zip was not refreshed. Rebuild the zip with the current manifest, and the current FILES.md and study-protocol.md after item 1, and check that every manifest entry matches both the disk file and the archive.
3. **Clipped select options** (selected text wider than the select; confirmed in screenshots `sel-*-profile32/`, `sel-1280-sheet.png`):
   - D32 "Diagnostic plotted" at every width, including 1280 with a 16 px font ("Reference-adjustec").
   - D32 "Record inspected across seeds" ("test_pref") at 1280, 768 and 390.
   - D30 "Real record" ("train_prefs:208") at 1280, 768 and 390, and "Record split" ("Held out") at 390.
   - D28 "Actual chosen batch row" at 390 ("train_pre").
   - D33 "Observation selected" at 390 ("Candidate ra").
   - D01 "Learning rule" at 390 ("Direct pa"); the 768 and 1280 widths fit.
   Fix: give these selects a full control row (as was done for D24's number fields), or shorten the option text.
4. **Control distance is not closed for the observation-driven figures.** `fix-evidence.json` was measured while observations were still loading (it says so for D13). With everything loaded, each control was operated and the gap measured to the nearest edge of each changed element (`gap.cjs`, `gap-390/768/1280.json`):
   - D32: seed/method selects to the 12-record table, 2,418 px at 1280, 4,509 px at 768 and 7,185 px at 390. "Diagnostic plotted" to the bar drawing, 1,524 / 1,493 / 2,888 px. "Record inspected" to the per-seed table, 1,665 / 1,874 / 3,430 px.
   - D27: seed select to the warm-state readout and fork drawing, 1,570 / 1,660 / 2,741 px; checkpoint slider to the drawing, 1,153 / 1,236 / 2,276 px.
   - D29: "Native contract" to the readout and parity table, 1,238 / 1,238 / 2,000 px.
   - D28: "Actual chosen batch row" and "Library full-prompt chosen NLL" to the top readout paragraph, 1,079 px at 1280 and 1,929 px at 390 with the position list collapsed (`d28gap-*.out`).
   The controls of all four sit below the whole figure. Put them under the first element they change (D32: above the 12-record table, with "Record inspected" next to the per-seed table; D27/D29/D28: above the readout and drawing), and measure again with observations loaded.
   D13 itself is fine: with its data loaded, its largest gap is under one screen at every width.
5. **Practice 8 is answered by two labs.** Typing the practice's qA=.4 and qB=.5 into D24's free number fields prints "Log-odds margin=-0.40547; sigmoid comparison=0.4; contrast softplus(−margin) = 0.91629" (the solution's margin, comparison probability and loss). D23 with B set to 3 tokens at .4, then 2 tokens at .5, prints the products and the mean logs −0.91629 / −0.69315 (`targeted.out`, `leak-p8-d24.png`). Fix: give A and B non-identical token probabilities so that q needs its own computation, and ask for a quantity no lab prints (for example the λ-weighted total with the chosen NLL, or the contrast derivative with respect to a). Recompute the solution.
6. **Mid-token splits at 390 with a 32 px font** (`splitctx-390.out`, `split-390-*.png`):
   - Practice 1 solution: `σ(1.2)≈.7685|25` and `σ(−0.6)≈.354|344`.
   - Practice 5: `=3|.84`. Practice 9: `=+2|.5`.
   - Practice 14 prose: "implementation/evalua|tion", a plain word split in a paragraph.
   - Body: `[.117152,.035286,.06|4295,.783268]`, `trl.experimental.orp|o` and the revision hash in code.
   Add break points (a space after `≈`/`=` and after commas, `<wbr>` after "/" and "."), or write "implementation and evaluation". The 768, 1280 and 1280/16 px passes show only hashes breaking (allowed in `.rf-value`).

### Minor (not blocking)

- D02 "Swap presentation order" and D06's two edit checkboxes measured 1,019–1,179 px at 390 to the first line of the changed slot or card. Measured on the screenshot, the changed card is about 620–780 px away. Recheck after the D32-style fixes.
- D30 "Next record" is 1,469–1,520 px from the top of the record prompt at 768/1280 (3,095 px at 390). The record view is one element whose bottom edge sits next to the controls, so this is not counted as a failure, but moving the record selector above the record would be better.
- A direct jump (scrollIntoView) to D26 or D29 can leave "Loading saved observations…" until the reader scrolls again, because neighbouring figures grow as they load. A normal slow scroll loads them within a second. Consider starting the fetch when the figure mounts, or using a larger root margin.
- Readouts print ASCII hyphen-minus for negatives (D25 "(-0.4)", D18 "-2", D24 "-0.40547") next to "−" in prose and labels.

### Fixer's questions

- **RLAIFMethodsFlow visual pass.** Every figure was screenshotted at 390/32, 768/32, 1280/32 and 1280/16 and looked at (`shots-*`, `fig-1280-16/`). Drawings scale to the column; the narrow (440-unit) compositions at 390 are legible; card tables read correctly. Label sweep over every select option, checkbox, slider step and button: 0 issues at 390, 768 and 1280. Smallest drawing label: 12.7 px at 390, 17.3 at 768, 19.0 at 1280. No drawing or table scrolls sideways (only code `pre` blocks). No page overflow on direct load at any width, and no console errors.
- **D13 at 390 after loading.** Steps and policy readouts check out (gradient [−0.16275, 0.16275] = −0.32549×[.5, −.5]; θ′ ±0.00814 at rate .05). Every control gap is under one screen.
- **Removals.** Nothing useful was lost:
  - D35 Reset: each control is a single select or slider with a visible default.
  - §11 quotation: D30 shows both full responses, and the new §11 summary matches them.
  - D16's per-token "predictor i−1 → target i": the lead paragraph states the shift once, and D14/D26 show aligned predictor/target pairs.
  - D34's per-pair chips: each track's heading states the length that every pair shares.
- **"conserve" and "frozen/freeze".** Accepted as described in item 1.
- **README, manifest and zip.** The outer manifest is consistent with the files. The copy of the manifest inside the zip is stale (item 2), and README.md still has "Verbatim inspected" twice.

### Verified

- Generator: running `scripts/render-rlaif-lesson.mjs` with its writes redirected to the scratch folder (`redirect.mjs`) reproduces `src/learn/data/topics/rlaif-ipo-orpo.jsx` byte for byte (sha256 `bfa0355f…`). `runtime-projection.json` is identical. The manuscript hash matches the pin `84eee639…`.
- All 14 practice solutions recomputed (Python -B): 1 .768525/.354344/.645656/.707091/.122868/.561434; 2 .278885/.915956/−.341115/.791713/−.447091/.489548; 3 log .015=−4.199705; 4 .5/2.25/−3/.125/−.75; 5 3.84; 6 the ratios; 8 .064/.25, −.916291/−.693147, −.405465, .4, .916291; 9 −1/+2.5/∓.5/±.02/λ=.4; 10 3.9/.725/.45; 11 19/6, 3, 3.5; 13 2 of 3, 5 of 6. All correct.
- Practice leak sweep at 1280 (`leak.cjs`, `leak-1280.json`; body text plus each figure's text across every select option, checkbox, every slider step and every button, 1,419 figure states). The only answers that appear are practice 8's, through D24/D23 (item 5). Practices 2, 3, 11 and the new 6, 9, 10 do not appear. For practice 1, D08 prints the intermediate σ values (gap 1.2 → 0.76852; ±0.6 → 0.64566/0.35434), but not the mapped target .707091, the gap .122868 or the wrong average .561434. That is minor: it acts as a sigmoid calculator, and the identity mapping still has to be done by the learner. D05, D09, D11, D17, D19, D22 and D25 cannot reach the new practices 1, 2, 10, 4, 5, 6 and 9.
- `find-jsx-comma-text.mjs` and the JSX line-break run-on scan are clean. CSS braces are balanced (`rlaif-methods-flow.css` 89/89, `lesson-flow.css` 31/31).
- Lab arithmetic spot-checked on screen: D09, D12, D17, D18, D20/D21 tilt, D22 simplex foot (A/B=e at 73% toward A), D24, D34 work counts, D35 curves.
- Ledger proposal: all 36 `content.files` sha256 values match the files on disk (`implementation` has no file hashes). They will change with the fixes above.

## Corrections (round 2, 2026-12-07)

Fixer pass on the six blocking items in "Closure (round 1)". The manuscript was edited and regenerated through `scripts/render-rlaif-lesson.mjs`, and the pin was updated. Running the generator again reproduces `src/learn/data/topics/rlaif-ipo-orpo.jsx` byte for byte (manuscript sha256 `739df9aa…`).

1. **Process words.**
   - Lab labels: "Seed" in D27, D31 and D32, and "Record compared across seeds" in D32. D35 now says "the completed study".
   - Manuscript: "inspected" is gone from §5 and §9.
   - Bundle README: "Unmodified TinyLM dependency" and "Unmodified shifted-target and mask dependency".
   - `FILES.md`: "Complete selected source rows as released", the heading "Saved observations", and "Hashes of every input fixed before fitting, and of each stage's inputs and results". It no longer says "original".
   - `study-protocol.md` is pinned. Its sha256 is in `run_all.py`'s common sources and in `provenance.json`, and the study records carry it. Rewording it would break the provenance of the completed study, so its bytes are unchanged. This is the least-invasive truthful fix: FILES.md and the README now say the file is kept byte-identical because its hash is part of the study record.
   - A grep of the topic, lab, README and FILES.md for recorded, retained, canonical, historical, original, revised, supplied, fixture, witness, receipt, conserved, freeze and inspected finds only "frozen"/"freeze" in the sense of a reference whose parameters receive no update.
2. **Zip.** `rlaif-methods-programs.zip` was rebuilt with the current README, FILES.md and outer `download-manifest.json`. The manifest inside the zip is byte-identical to the outer one. All 28 manifest entries match both the file on disk (sha256 and bytes) and the archive entry, with 0 mismatches.
3. **Selects.** A select whose longest option is over 8 characters now takes a full control row. D33's options use short names ("Judge likelihood", "Released labels", "Reward head", "Ranking", "Generations", "Human judgments"). Each select in D01, D28, D30, D32 and D33 was set to its longest option and measured. That option fits inside the select at 390, 768 and 1280 with a 32 px font, and at 1280 and 390 with a 16 px font. Screenshots are in this folder, `r2-sel-*.png` (for example, D32 "Relative mean margin" and D30 "train_prefs:208").
4. **Control distance, observations fully loaded.** Measured after slow scroll passes and after scrolling to each remaining "Loading" placeholder until none was left. The observer `rootMargin` is now 2400 px, so a direct jump also loads the figure.
   - D27: the seed, warm-start, reference and warm hash share one panel above the fork drawing. The controls sit under the drawing, followed by one sentence that all copies start from the warm state. The arm states at the selected step follow as one sentence of 16-digit hash prefixes; the full warm hash stays in the panel.
   - D28: a fixed text on conventions is followed by two short readouts (row targets, and current NLL), then the controls. The run table is next, with three columns: positions (count), visible/response/NLL mask, and token IDs. "List all 141 positions" writes one wrapped paragraph.
   - D29: one checkbox. The IPO and ORPO readouts sit directly under it, and both native/explicit contracts follow (there is no method select).
   - D30: the prompt record (prompt, source scores, target counts) comes first, then the record controls (record, previous, next, split, reset), then the source row. The "Full response shown" select (A, chosen / B, rejected) sits directly above the selected full response.
   - D32: the bars come first, then seed, method and diagnostic. "Chosen token NLL" is now a fourth plotted diagnostic, and every bar is labelled with its record ID and value, so the 12-row table is not needed. The record prompt and counts sit above "Record compared across seeds". Under that select, a line gives the SFT NLL per seed, followed by labelled bars of each arm's change from SFT for every seed. Both full responses are in D30 (held-out split).
   - D26: the "Show all 70 positions" toggle was replaced by a static paragraph listing all 70 input IDs.
   - D06: the count readout sits directly under the edit controls.
   - Result, 140 controls each operated and measured to the nearest edge of every element that changed: largest gap 813 px at 390, 659 px at 768 and 661 px at 1280. Nothing is over one screen. D02 is at most 778 px at 390, and D06's controls are under one screen.
5. **Practice 8.** It is now set on unequal token probabilities: A is .5, .2 and .4, B is .6 and .3, and λ = .25. The learner computes the products, the mean logs (−1.072959 and −.857399), the geometric scores (.341995 and .424264), the margin −.349123 and the contrast loss .882868. It then asks for two quantities no lab prints: the combined loss with the response-only imitation term, 1.293675, and its derivative with respect to a, −1.222797. The summed-score margin is −1.661706. D23 cannot reach three unequal token probabilities, and D24 needs the learner's own geometric scores. `practice-leak-check.py` now covers practice 8 and reports no leaks.
6. **Mid-token splits.**
   - Code spans in the manuscript now have spaces around ≈ and = and after commas.
   - The generator adds `<wbr />` after identifier dots and "/" in code spans longer than 18 characters (`trl.experimental.orpo`). It renders a 40–64 digit hex code span as a breakable hash.
   - "implementation and evaluation" replaces "implementation/evaluation".
   - Lab readouts use spaces around = (D13 "θ′ = θ − rate × gradient", D24, D25) and the Unicode minus sign in every formatted negative number.
   - With every observation loaded and every practice solution open, the scan finds no mid-token split at 390, 768 and 1280 with a 32 px font, or at 1280 and 390 with a 16 px font. The same scan finds no number or text input that clips its value and no select option wider than its select.

Also checked: the stroke/fill/label checker reports 0 issues at 390, 768 and 1280. No drawing label is under 12 px. `find-jsx-comma-text.mjs` is clean, and the build has no page errors.

Removed on purpose:
- D32's 12-row metric table. Its four diagnostics are now selectable labelled bars.
- D32's per-seed table. It is replaced by labelled change-from-SFT bars plus the SFT line.
- D32's copy of the full responses. They are shown in D30.
- D26's show-all toggle. It is replaced by the static ID list.
- D27's full per-arm hashes. Prefixes are shown, and the full warm hash and the start-equality check remain.
- D29's method select. Both contracts are shown.

## Closure recheck (round 2, 2026-12-07)

Scope: the six round-1 blockers and the listed minors, plus regressions. Build `dist-review189` on http://localhost:4795 (build start 11:40:10). Every topic source is older (the newest is `RLAIFMethodsFlow.jsx`, 11:09:40). Edge with a real 32 px default font at 390, 768 and 1280, plus 16 px passes at 1280 and 390. Every observation was loaded before each measurement. Evidence: `scratchpad/closure/rlaif-r1/r2/`, `fig-390-32r2/` and `r2-split-390-0.png`.

**Verdict: NOT ACCEPTED. One regression blocks; every round-1 item is closed.**

### Blocking

1. **Mid-word split at 390 with a 32 px font (regression in this pass's code-span break rules).** In practice 3's solution, the code span `logps.gather(-1, targets.unsqueeze(-1)).squeeze(-1)` breaks as ".squee|ze(-1)" (`r2/splitctx-390.out`, `r2-split-390-0.png`). The generator adds `<wbr />` after the dots in `logps.` and `targets.` but not in `)).squeeze`. Fix: also allow a break after a "." that follows ")", or split the span before `.squeeze`. Then rescan at 390 with all solutions open. Apart from this, the 390/32, 768/32 and 1280/16 scans break only hashes (D27, D29 and the revision hash; allowed).

### Round-1 items

1. **Process words: closed.**
   - "Seed", "Record compared across seeds" and "the completed study" are in place. "inspected" is gone from the manuscript and the README. FILES.md no longer has original, retained, freeze or receipt.
   - A grep of the topic, lab, README and FILES.md finds "frozen/freeze" only for parameters that receive no update, plus a JS comment in the topic file's header.
   - `study-protocol.md` was left byte-identical: `run_all.py` lists it among its common sources, which `--prepare` hashes, and `provenance.json` pins its sha256 `51d6ea4c…`. Changing it would break the provenance of the completed study, and README and FILES.md now say that it is kept byte-identical because its hash is part of the study record. I accept this, as with the pinned protocol files of other lessons.
2. **Zip: closed.** The `download-manifest.json` inside the zip is byte-identical to the outer one. All 28 entries match both the file on disk (sha256 and bytes) and the archive entry, with 0 mismatches.
3. **Selects: closed.** Every option of every select (113) fits its select at 390, 768 and 1280 with a 32 px font, and at 1280 and 390 with a 16 px font (`r2/ic-*.out`).
4. **Control distance: closed.** With all observations loaded, the largest gap from a control to the nearest edge of each changed element is 958 px at 390, 593 px at 768 and 609 px at 1280.
   - The 958 px case is D20 Reset changing the row/column selects in its own control row, the same artefact as in round 1. It is not counted: the matrix cell it also changes is closer.
   - Per figure (390 / 1280): D27 422 / 354, D28 812 / 255, D29 640 / 282, D30 628 / 487, D32 486 / 279, D13 799 / 579, D02 551 and D06 691 at 390.
   - D32's replacement of its tables loses nothing useful. All four diagnostics are still available per record as labelled bars with values. The per-seed comparison now gives the SFT NLL line plus change-from-SFT bars for every arm. The IPO values 0.64866, 0.58207 and 0.37761 equal round 1's paired differences. Both full responses are in D30.
   - The other removals are also acceptable. D27 shows 16-digit hash prefixes plus the full warm hash and the statement that all copies start from it. D29 shows both contracts. D26 lists all 70 IDs as static text.
   - The minor about the direct-jump lazy load is resolved (rootMargin is now 2400 px; everything loaded on every pass).
5. **Practice 8: closed.** Recomputed (Python -B):
   - Products .04 and .18; a = −1.072959 and b = −.857399; qA = .341995 and qB = .424264.
   - Margin −.349123, σ(m) = .413595, contrast loss .882868.
   - Combined loss 1.293675, derivative −1.222797, summed-score margin −1.661706. All correct.
   - D23 cannot reach three unequal token probabilities (A is fixed and B's are all equal). D24 prints the margin and contrast loss only after the learner computes q from the unequal probabilities, and no lab prints the asked combined loss or its derivative with respect to a.
6. **Mid-token splits: closed for every round-1 instance.** The numbers, "implementation and evaluation", `trl.experimental.orpo` and the revision hash now break correctly. The new instance is listed above.

### Also verified

- Generator: redirected to scratch, it reproduces `src/learn/data/topics/rlaif-ipo-orpo.jsx` byte for byte (sha256 `f1d4a728…`). `runtime-projection.json` is identical, and the manuscript matches the pin `739df9aa…`.
- Label sweep at 390 over every control state: 0 issues; smallest drawing label 12.7 px. No console errors.
- No page overflow; only code `pre` blocks scroll.
- `find-jsx-comma-text.mjs` is clean, and the CSS braces balance (90/90).
- Ledger proposal: all 36 `content.files` sha256 values match the files on disk. They will change with the fix above.

## Coordinator fix after closure recheck round 2 (2026-12-07)

The inline-code break rule in `scripts/render-rlaif-lesson.mjs` now also allows a break after a "." that follows ")" (call chains such as `targets.unsqueeze(-1)).squeeze(-1)`). The manuscript and its pin are unchanged; the topic was regenerated and copied from `lesson.jsx` (byte-identical). Practice 3's span now breaks as `unsqueeze(-1)).` / `squeeze(-1)`.

## Closure recheck (round 3, 2026-12-07)

Scope: the practice 3 split and regressions from the generator change. Build `dist-review192` on http://localhost:4795 (build start 15:37:38). The sources are older: topic 15:36:01, generator 15:36:00. Evidence: `scratchpad/closure/rlaif-r1/r3/`.

**Verdict: ACCEPT.**

- **Generator.** Redirected to scratch, it reproduces `src/learn/data/topics/rlaif-ipo-orpo.jsx` byte for byte (sha256 `9a3713d0…`). `runtime-projection.json` is identical, and the manuscript pin `739df9aa…` is unchanged.
- **Practice 3.** `…unsqueeze(-1)).squeeze(-1)` no longer splits inside "squeeze" at 390 with a 32 px font (`splitctx-390.out` is empty).
- **New break rule.** It only inserts a break between a "." (after a letter, "_" or ")") and a following letter or "_", so decimals cannot break.
- **Mid-token scan.** With all solutions open and all observations loaded, the scan finds no mid-token splits outside the allowed hashes (`.rf-value`: D27, D29, the revision hash):
  - 390 with a 32 px font: 4 hash splits only.
  - 768 and 1280 with a 32 px font: 3 hash splits only.
  - 1280 with a 16 px font: none.
  - No other code span breaks inside a word.
- **Ledger.** `content.files` mismatches are only `src/learn/data/topics/rlaif-ipo-orpo.jsx` and `scripts/render-rlaif-lesson.mjs` (rehashed by the integrate step); the other 34 entries match.
