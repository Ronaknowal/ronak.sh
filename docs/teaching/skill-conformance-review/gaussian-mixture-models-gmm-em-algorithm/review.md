# Gaussian Mixture Models (GMM) & the EM Algorithm — skill-conformance review

Reviewed: 2026-11-30, source as of commit 3f426dcd plus working tree. The lesson files are unmodified in the working tree:
- `src/learn/data/topics/gaussian-mixture-models-gmm-em-algorithm.jsx`;
- `src/learn/components/lesson-labs/gaussian-mixture-reading-flow/*`.

Reviewer: independent.
Verdict: material improvements

This is the strongest of the four lessons in this batch on teaching sequence and drawing coverage. It has 16 sections, 177 SVGs, 41 `flow-lab` investigations and 20 practice tasks plus a mini-project. It builds the objects before the behaviour:
- one Gaussian (centre, spread, area, unit change);
- the 2-D covariance ellipse with eigenaxes, the residual outer product and the Cholesky solve;
- the hidden-selector generator and the weighted curve sum;
- responsibilities through a shared denominator; fractional counts, centres and scatter with explicit θ timestamps;
- the E/M trace and objective, collapse and the exact floor proof;
- the permutation/tie identity, the covariance-family gallery with parameter counts, and two-pass blocked updates;
- AIC/BIC versus a locked validation rule on Iris, the narrow-component diagnostic and the reserved result (an honest loss to K=1);
- the touching bound, the k-means limit, conditioning, and a finite variational/Dirichlet branch.

Numbers I checked by recomputation agree:
- φ(1) = .241970725;
- 1−log3/2 = .450693856;
- the four-row EM: shares .982013790/.880797078, new mean −1.344824658, variance .691446639;
- ℓ = −7.158186977 → −6.461856301;
- (8/13, 2/13) and 144/169;
- floor Q values;
- the conditional u = 0 mean .357608766 and variance 1.694942;
- AIC 310/308 and BIC 323.025851/336.656872;
- reserved difference −.123974651.

Evidence: http://localhost:4798/learn/topic/gaussian-mixture-models-gmm-em-algorithm, a production build of the current source. The Edge persistent profile has `default_font_size` 32, and computed `html` is 32px at all three layouts. Scripts and outputs are in `scratchpad/review/cml14/` (`gm/`).
- **Capture and scan:** `gm/cap/report-<w>.json`, 198 figure shots at 390 and contact sheets `gm/sheet390-*.png`; `gm/scan-390.txt`; `gm/textwide-390.txt`.
- **`ctrlgap.cjs`:** `control-gap-*.txt` in this folder.
- **`sweep.cjs`:** 33 labs and 332 states at 390, with every select option and min/max (or ±10⁶, 0, −10⁻⁶) for every number input (`gm/sweep/`).
- **Rerun:** the ctrlgap and sweep runs were cut off by the 2026-11-28 machine restart, and I reran them on 2026-11-30 against the restarted 4798 server (same dist-review11 build).
- **Not counted (shared follow-ups):** NeuralTable 14 px inline code, MathBlock display equations panning at 390 (31 there), and the LessonTable 40rem threshold.

## Material findings
1. [E] Drawings and tables scroll sideways.
   - **At 390:** 143 `gmm-drawing-region` drawings, 12 selection drawings and 8 conditional drawings pan sideways. Most are 600–640 px in a 350 px column. The region is labelled "scroll horizontally when needed". So the learner sees, for example:
     - the standard-normal bell only from −6 to 0, with the right half off-screen (`bell-cut-at-zero-pans-390-32px.png`);
     - the covariance ellipses cut at x≈0;
     - the matrix cells cut mid-column.
   - **At 1280 and 768:** the covariance-family drawing (1300/760) and the selection drawing (1400/760) still pan.
   - **Tables at 1280:** about 55 tables scroll:
     - `gmm-readable-table-region` ×15;
     - `em-table-region` ×18, up to 1476 px;
     - `gmm-selection-table-region` ×8;
     - `gmm-bayes-inline-table` ×7, up to 1920 px;
     - `gmm-bayes-table-scroll`, 2136 px.
   - **Page overflow at 390:** the page itself overflows by 16 px. The unit-conversion lab's select label "Both coordinate units cm · identity factor 1 / mm · factor 10" reaches x = 406.

   This is the closure bar's first item.

   Fix:
   - Size SVGs to the measured column and recompose them at narrow widths (stack the paired panels, shorten axis ranges, move the long captions below).
   - Wrap or transpose wide tables.
   - Let the select's option text wrap or shorten it.
2. [C/E] Lab controls are far from their drawings. In 31 of 32 labs at 390 and 28 at 1280, the control sits more than one screen below the top of the drawing it changes (`control-gap-*.txt`). Worst at 390:

   | Lab | Screens |
   | --- | --- |
   | Unlabelled raw-query lab (§11) | 4.43 |
   | Shared-variance query (§13) | 4.28 |
   | D63 variational toy | 3.48 (8.24 from its first drawing) |
   | Two-pass block lab | 3.25 |
   | Changed source spread | 3.15 |
   | Minimum variance | 3.15 |
   | Narrow source | 3.05 |
   | Trial membership | 2.79 |
   | Crossing lab (D22) | 2.35 (9.53 from its first drawing) |
   | E/M trace (D29) | 1.87 (11.74 from its first drawing) |

   Fix: one drawing above its own one to three controls. Move derivation tables after the controls, and split the multi-drawing labs (D22, D29, D63) into successive investigations.
3. [D] Several practice answers are on the page or printed by a programme:
   - **Task 1** (.25/.75 weights, means 0/2): the crossing 1−log(3)/2 = 0.450693856 is in the §5 body ("The equality coordinate is …") and in `mixture_crossings` output ("crossing one linear crossing [0.4506938556659452]").
   - **Task 2** (observations 0, 2, 5, shares .8/.4/.1, floor 3): `fractional_gaussian_update.py` prints "changed scalar mean/raw/floored [… 1 …] [2.1538461538461533 …] [3.0 …]" (= 1, 28/13, 3). Its table shows "Mixing weight 1.3 / 3 = 13/30".
   - **Task 7:** `soft_assignment_limit` output prints "finite first share 0.5 1 0.9525741268224334".
   - **Task 8** (u = 0): the §14 body gives "At u=0 its mean is .357608766", and the output prints "conditional total moments [0.3576087660663526] [[1.6949422686315585]]".
   - **Task 12:** the §8 body gives the means-only swap value ".0726429020788005 → .045374068583378446" and the [−3,0,3] tie relabelling.
   - **Task 13:** §9 prints the one-cycle full/tied/diag means ±1.5392348254 and covariance .6807561522/.7166666667 for the same six-row toy.
   - **Task 5's** "independent" restricted choice is the body's own §10 selection and reserved result.

   Fix: change these tasks' operands, or drop the matching lines from the displayed outputs.
4. [B] Internal figure IDs and process wording reach learners.
   - **Visible IDs:**
     - "D33 will retain both reductions beside the trace" (§7);
     - "A share threshold also differs from D50's NLL threshold" (§11);
     - practice 19: "Change D62's prior mean strength…".
   - **Accessible names:** "D22 mechanism", "D26 mechanism", "D29 mechanism", "D37 complete component permutation…", "D39 one supplied allocation…", "D40 independent parameter cells", "D42 frozen old state…", "D61 prior…", "D63 supplied toy…", "D64…", "D65…".
   - **Process wording:**
     - "Here is the complete preserved scalar NumPy program … These are the original source and full original output";
     - "The historical analysis reports fourteen assignments … but its assignment ID list is absent";
     - "its complete source and historical output remain preserved";
     - "Historical Iris Bayesian parameter arrays were not retained";
     - "It is preserved with its full original stream";
     - "The original browser's nine-decimal representation is a separately rounded serialization";
     - "ownership lanes" / "distinct owners".

   Fix: name drawings by their question. Describe the saved Iris state as data ("saved fit, scikit-learn 1.9.1"). Drop the history and ownership wording.
5. [E] Letter/digit run-ons from missing spaces are fewer than in the sibling lessons, but present:
   - "variance fixed at2.5";
   - "means±1, variance1";
   - "The variance1 reference";
   - "all shares are exactly.5; means0 and variances2.5 … through all50 cycles";
   - "ν=3,d2,β=1".

## Diagram and illustration gaps
1. **EM on a two-dimensional cloud.** EM is currently traced only on the four-row 1-D ruler. The 2-D six-row toy and the Iris fit appear only as numbers, tables and one final contour. The canonical Bishop-style picture of ellipses migrating over the points is never drawn. Proposed drawing in §9, after `gaussian_em.py`'s toy is introduced:
   - small multiples for θ₀, θ₁, θ₂ and the final state (5 updates) on the six toy points;
   - each component's D²=1 ellipse in its declared hue;
   - each point drawn as a two-colour pie or bar of its current responsibility row;
   - the mean cross with an arrow from its previous position;
   - the current mean log likelihood labelled under each panel.

## Minor findings
1. At 390, 54 SVG labels run past their drawing's edge. Examples:
   - "Right: 0.119202922";
   - "Same density: shares foll…";
   - "Variance is squared coord…";
   - "Original floor 0.05; six…";
   - "Four recorded supplied-st…".

   Most of these are hidden because the drawing pans (finding 1). In §3/§12, 17 label pairs overlap at 390, such as "0.25 | 0.5" and "centre | +2 SD".
2. Number inputs: 34 "Exact …" text inputs have no `min`/`max` attributes. They validate in script; the sweep's ±10⁶, 0 and −10⁻⁶ entries produced no invalid readout. The "Observed ID (1–150)" and "Observed u (−2 to 4)" fields state their ranges only in text.

## Verified clean
- Computed html is 32px at 1280/768/390. There are no console errors at any layout or in the sweep, and no literal undefined/NaN/Infinity in any reached lab state. The "null" hits are prose ("stationary null").
- No raw `_`/`^`/TeX in learner text.
- `node scripts/find-jsx-comma-text.mjs` on the topic and all 16 `gaussian-mixture-reading-flow` .jsx files: clean.
- Colour: peach x₁ / blue x₂ coordinate identity, the Left/Right component hues and amber focus are kept from the scalar drawings through the EM and family views. The species marks use shapes in a separate lane, and there is no green/olive.
- The unfavourable reserved Iris result is kept and interpreted correctly. Validation chooses before test, and BIC stays a diagnostic.

## Corrections

Fixer: topic author, 2026-11-30 to 2026-12-01, working tree on top of 3f426dcd. Evidence: production build `dist-fix-gmm` served on port 7014, Edge persistent profile with `default_font_size` 32 (computed `html` 32px at 1280, 768 and 390). Lean evidence is in `fix-evidence/` beside this record (static checks, control diffs, sweep summary, leak check and screenshots); scratch scripts and full outputs are in the session scratchpad (`gmm/`).

### Material findings

1. **Drawings and tables scrolled sideways.** Fixed.
   - `GaussianDrawing` (and the two topic-owned `Drawing` copies in the model-selection and conditional files) now choose their layout width from the column in rem, never below 300 units, and the SVG scales to the column (`width: 100%`, `max-width` = layout width, aspect ratio from the viewBox). No drawing region scrolls, pans or carries a "scroll horizontally" label any more. At 390 px with a 32 px font the smallest SVG label in any drawing is 18.7 px; at 768 and 1280 it is 32 px.
   - The one fixed-width drawing (parameter counts) is now adaptive: its weight boxes, mean grid and covariance grids size their cells from the layout width.
   - Wide multi-panel drawings recompose when narrow: the four-row allocation picture stacks its Left and Right bars, the paired transform planes stack, the restriction matrices stack, and long SVG sentences were shortened or moved into HTML.
   - All tables are a topic-owned `GaussianTable` (in `GaussianTableRegion.jsx`): cells wrap; when the wrapped table still cannot fit, each row becomes a labelled card. Tables over 12 rows (51 stored states, 30 test rows, 90 training rows, 64 grid rows, 16 saved candidates) show the first 8 rows, a row count and a "Show all" button. The shared `NeuralTable` is no longer used. Long saved numbers are rounded to 6–9 significant digits in tables (full precision stays in the JSON and program outputs). Two duplicate tables (the 16-candidate grid and the role ID lists) were removed from the topic entry because the figures already carry them.
   - The 16 px page overflow at 390 came from the unit select; its options are now "Centimetres (factor 1)" and "Millimetres (factor 10)", selects wrap, and the derivation matrices of the paired outer-product example use a separate label line and 4-decimal cells.
   - Result: no scroller and no text outside the column at 390, 768 or 1280 (`fix-evidence/static-checks.json`).
2. **Controls far from their drawings.** Fixed. Every lab now reads drawing → controls → live readout → secondary drawings and tables. Static parts were moved out of the labs (identical-source share line, crossing anatomy and witnesses, objective ports and reductions, half-step circuit, repeated rows, broad Right component, partial swaps, scatter inputs, Cholesky factor, variational toy objects and ELBO, stick conventions). The multi-drawing labs were split: the crossing lab (now one weighted-curve drawing above its controls), the E/M lab (a new live drawing of the current bells over the four rows with their used-share bars), the variational lab (a compact query plane with the two factor contours above its controls), the collapse lab, the trial-bound lab, the distance lab, the conditional labs, the saved-query lab and the stick-threshold lab. The two entity editors put their selector, slider and E/M buttons in one control row under one drawing. The duplicate "Exact …" text inputs were removed (sliders keep their values beside the label), which also closes minor finding 2; the observed-ID and observed-u fields are number inputs with `min`/`max`.
   - ctrlgap2-style measure (control top minus bottom of the first picture in the lab, 32 px font): maximum 0.67 screens at 390 (the correlation lab) and 0.82 at 1280 (the residual lab, whose products drawing sits between its plane and its controls and also changes with them); all 33 labs are under one screen at 390, 768 and 1280 (`fix-evidence/static-checks.json`).
   - Measured against the drawing each control actually changes (markup diff per control): for every control, the nearest drawing it changes sits directly above the control row (bottom-to-control gap at most 0.6 screens at 390 and 1280; `fix-evidence/ctrldiff-390.txt` and `ctrldiff-1280.txt`). Secondary drawings that also change (trace, gain, root extent, reference panel) sit after the readout.
3. **Practice answers on the page.** Fixed by new numbers and contexts for tasks 1, 2, 5, 7, 8, 12 and 13, all recomputed in Python (`practice.py`): task 1 is now a cold/warm sensor with means 1 and 4 and priors .3/.7 (crossing 2.217567380); task 2 uses readings 1, 4, 6 with shares .5/.25/.75 and minimum 6; task 5 restricts the saved grid to tied and spherical families (validation picks tied K = 2, BIC tied K = 3, and no saved test score exists for that choice); task 7 uses centres 1 and 5 with priors .4/.6; task 8 a new joint mixture with means (0,0)/(3,−2) observed at u = 1.2; task 12 means −1/3, a new tie batch 5, 1, −3, a weights .4/.6 means-only swap and four-component share rows; task 13 four new 2-D rows, checked with `gaussian_em.block_update` at block sizes 1, 2 and 4. `practice_leak_check.py` in this folder scans the topic outside section 16, every lab source and model file, and every program and output file for each answer and setup phrase; it reports no hits and records why no lab control range reaches each task (no lab shares these means, centres or rows).
4. **Internal IDs and process wording.** Fixed. The prose no longer names D33, D50 or D62 (practice 19 now says "the one-factor normal-Wishart update of section 15"). No accessible name carries a figure ID: drawing wrappers have no region label, labs are named by their question, and the `Figure` wrapper is a plain `div`. "Preserved", "original source and full original output", "historical", "retained" (for saved state), "ownership lanes" and "distinct owners" were removed; the Iris state is described as the saved fit (scikit-learn 1.9.1). Internal labels such as "O1", "N8" and "N13 toy" were removed from SVG text and descriptions.
5. **Run-ons.** Fixed: "fixed at 2.5", "means ±1, variance 1", "exactly 0.5; means 0 and variances 2.5 … all 50 cycles", "ν = 3, d = 2, β = 1", the practice tasks' "at−.5", "Negativeρ", "covariance[[…", "moment(…", and roughly forty run-ons in SVG descriptions (a scripted pass over every `description`, with manual fixes where the rule could not decide). The rendered-text scan now finds only KaTeX operator spacing (for example "log.4" inside typeset math) and code identifiers.

### Diagram gap

1. **EM on a two-dimensional cloud.** Drawn. `GaussianEmPlaneFigures.jsx` (`GaussianEmOnPlane`) sits in section 9 right after the six points are introduced and before `gaussian_em.py`: four small multiples θ₀, θ₁, θ₂ and θ₅ on equal-scale axes, each component's D² = 1 ellipse in its Left (teal, solid) or Right (blue, dashed) hue, every point drawn as a two-colour disc of its current Left share, the mean as a cross with the previous panel's mean as a faint cross and an arrow when it moved visibly, and the mean log likelihood under each panel. The states come from `gaussian-em-plane-models.mjs`, which reproduces `gaussian_em.py`'s trace to 1e−15 (−3.1432816247, −2.8087559191, −2.5968010920, …, −2.5871652955). A walkthrough paragraph follows the figure; its numbers (.880797, .982014, ±1.539235, .680756, .716667, .989251, ±1.659186, .297102, ±1.666663, .272233 = 2/9 + .05) were read from that model.

### Minor findings

1. SVG labels past the drawing edge and overlapping pairs: fixed with the fit-to-column change plus narrow layouts; the static scan finds no label outside its drawing and no overlapping pair at 390, 768 or 1280, and the lab sweep (380 states at 390 and 1280: every select option, every slider at both ends, every number input at both ends, 0 and −10⁻⁶, every non-reset button) finds none either.
2. Number inputs without `min`/`max`: closed by removing the duplicate text inputs and making the two remaining typed fields number inputs with ranges.

### Not changed

- NeuralTable 14 px inline code and MathBlock equations scrolling in their own box at 390 (shared follow-ups, as briefed).
- Gaps measured from the top of a tall drawing still exceed one screen for some labs at 1280 with a 32 px font (for example 1.9 screens for the paired transform planes), because the drawings scale with the large font; every control sits directly under the drawing it changes.
- The closure wordbreak scan still reports line breaks at hyphens and slashes in compounds (for example two-dimensional, d/β); these are ordinary break points, not mid-word breaks. The lab sweep and the arrow/box scans ran on the build before the last label-position and header edits; the final build passed the static checks above.
- `scripts/verify-gmm-models.mjs` targets an earlier implementation (`gmm-models.js`) and was not run; program files and their outputs are unchanged.

## Closure

Closure review, 2026-12-01, by an independent reviewer (did not review or fix this topic), against http://localhost:4797 (`dist-review19`, built 00:28; the last source edit was at 23:58). Edge persistent profile with a real 32 px default font (computed `html` 32 px) at 1280×900, 768×1024 and 390×844. Scripts and output are in `scratchpad/closure/gmm/`.

**Verdict: NOT CLOSED.** Two section-bar items still fail, and both are small fixes. Everything else is closed.

### Remaining (bar)
1. **Author/revision wording.** "supplied" still appears 14 times in rendered learner text, and "new" is used as a revision word once. Examples:
   - "This is one supplied-allocation update, not a new fitted experiment" (twice);
   - "These are four updates of one supplied allocation";
   - "Keep the supplied rows, shares and new means fixed";
   - "The supplied unequal-weight example";
   - "The supplied ε coordinates";
   - "The supplied three-component responsibility row";
   - "the whole supplied four-row cycle";
   - "Six supplied breaks" / "its supplied .5 example";
   - "use this supplied comparison";
   - "ordinary supplied-state comparison/route" (twice);
   - §15 "The recorded new toy starts at ELBO …".

   Fix: use "given" or "fixed" ("one fixed-allocation update", "the given rows", "the example ε coordinates", "six breaks of .5"). Write "The recorded toy run starts at …".

   I judge the remaining hits of the listed words to be subject meanings, which need no change:
   - "new mean/θ/centre";
   - "original coordinates/mean" (before a transform);
   - "unchanged" in mathematical statements;
   - "retained steps/state";
   - in-lesson back-references such as "the earlier four-row start";
   - "the row that supplied it" and "seed 16 supplied these roles" (the verb); these could also become "provided".
2. **One control more than one screen from its drawing** (`ctrldiff.cjs`, adapted from `ens/ctrldiff.cjs` to `section.flow-lab`: each control is changed, every SVG is diffed, and the distance to the nearest changed drawing is measured).
   - In the correlation lab at 390, Reset is 993 px from the drawing it changes, more than one screen (844). The ρ, P₁ and P₂ sliders are 555–755 px away.
   - The cause is the multi-line caption between the drawing and the controls ("Σ = [1, 0.75; 0.75, 1]. White P: D² …, density …"), which at 32 px is about seven lines (`closure-correlation-lab-reset-far-390-32px.png`).
   - At 1280 every one of the 100 controls is within one screen (largest 606 px).
   - Fix: move that sentence below the controls, into the readout, as the other labs do.

### Bar items that pass
- **No scrolling drawings or tables.** No drawing or topic table scrolls at any width; only the shared MathBlock equations do (18 at 1280, 31 at 390) and code-output `pre` frames. Page width equals the viewport at all widths; the unit select no longer overflows at 390. All six tables over 12 rows show 8-row excerpts (16, 30, 30, 51, 64 and 90 rows) with "Show all".
- **Narrow bar and labels.** The smallest drawing label is 18.7 px at 390 and 26.7 px at 768 and 1280. `bandcheck.cjs` finds 0 overlaps, 0 strokes through a label and 0 cut labels at all three widths.
- **No clipped text** (`clip2.cjs`: word rects against the viewport and against clipping ancestors, with body overflow hidden). 0 clipped words at every width. The only hidden text is the visually-hidden table headers kept for screen readers in card mode (267, 155 and 128 nodes), which is intended.
- **No run-ons.** The rendered scan finds only KaTeX operator spacing ("log100", "plogn") and code identifiers.
- **No figure IDs** in learner text. The only "N1"/"N2" are the Dirichlet drawing's N₁/N₂ counts printed without subscripts (minor 1).
- **No practice leaks.**
  - `practice_leak_check.py` re-run: no hits.
  - Recomputed with Python `-B`:
    - task 1: φ = .129517596; crossing 2.217567380;
    - task 2: N = 1.5, weight .5, mean 4, variance 5, SD √6;
    - task 7: shares .973261150 and .999999831;
    - task 8: weights .289050497/.710949503, mean −.411676741, total variance 3.267378765.
  - Task 5: recomputed from `gmm_saved_iris.json`. Among tied and spherical candidates, validation selects tied K=2 (−2.729728603) and BIC selects tied K=3 (496.608178). The grid row is data; applying a restricted selection rule to it is transfer the page never performs. Acceptable.
- **No outline stand-ins.** The tall text blocks are card-mode tables placed after real drawings, not drawings replaced by outlines.

### Drawings and labs
- **Fit and the parameter count.** `GaussianDrawing` and the two topic `Drawing` copies fit the column at every width. The parameter-count drawing adapts: at K=3, d=2 it shows weights, means and covariance grids with total 2+6+9=17, and the family table gives tied 11, diagonal 14 and spherical 11.
- **EM-on-plane figure** (§9, `closure-em-plane-theta0-1-2-5-1280-32px.png`). Four panels θ₀, θ₁, θ₂ and θ₅ with D²=1 ellipses, share discs, previous-mean arrows and mean ℓ/n of −3.1433, −2.8088, −2.5968 and −2.5872.
  - Running `gaussian_em.py` gives the same trace (−3.1432816, −2.8087559, …, −2.5871653).
  - Means ±1.5392 after one update and ±1.66666 at convergence; x-variance .68076, then .27223.
  - The ellipse sizes agree.
- **E/M lab.** The new bells drawing with used-share bars sits directly above E / M / Back / Reset; the parameter and row tables follow the readout.
- **Light sweep** (`lightsweep.cjs`, 390). 33 labs and 276 states, covering every select option, every range at both ends, every number field at min and max, and every button: no issues and no console errors. This reruns the fixer's pre-edit sweep on the final build.
- **Fixer's note on 1.9 screens at 1280.** Measured from the bottom of the changed drawing to each control, the largest gap at 1280 is 606 px (0.67 screen). The 1.9 figure measures from a tall drawing's top, and the controls sit directly under the drawing. Acceptable.

### Minor
1. Dirichlet drawing: "α₀ + N1" and "α₀ + N2" should read N₁ and N₂. The parameter-count cells print "μ11" and "s12" (use μ₁₁, s₁₂).
2. Shared: MathBlock equations pan, including 18 at 1280.

### Evidence
- Scratch output in `scratchpad/closure/gmm/`:
  - `cap/`, `minfont.txt`, `clip2.out` and `bandcheck.json`;
  - `ctrldiff-390.json` and `ctrldiff-1280.json`;
  - `lsweep.out`, `words.txt` and `shots/`.
- Two screenshots are kept in this folder.

### Corrections (closure round 2)

Fixer: topic author, 2026-12-01. Rebuilt `dist-fix-gmm` on port 7014 and checked it with the same 32 px Edge profile.

1. **"Supplied" and revision wording.** Every rendered "supplied" is gone. The replacements:
   - "one update from a given allocation" (twice);
   - "one fixed allocation"; "the given rows"; "the fixed unequal-weight example"; "the fixed ε coordinates";
   - "constructed three-component rows" (twice);
   - "the whole fixed four-row cycle"; "six given breaks of .5"; "its .5 example"; "this fixed comparison";
   - "the ordinary comparison/route for a given state";
   - "the input X";
   - "which row it came from" and "seed 16 assigned these roles".

   §15 now reads "The recorded toy run starts at ELBO …". The trace message says "completed cycles", not "accepted cycles", and "the earlier namespace's" became "the namespace left by iris_density.py".

   A full rendered-text scan at 1280 covered main text, open disclosures, and SVG text, titles and descriptions. It finds no "supplied", "witness" or "accepted", and none of new/original/earlier/unchanged/retained/preserved attached to a program, run, file, source, output, toy, stream, execution or recipe.
2. **Correlation lab at 390.** The "Σ = … White P: D² …, density …" caption no longer sits between the changed panel and its controls. Its content is now in the readout, below the controls. The zero-correlation reference panel after the readout keeps its own caption.
   - `ctrldiffg.cjs` (copied from `scratchpad/review/cml15/` and pointed at port 7014) shows this lab's controls at 74, 215, 357 and 453 px (ρ, P₁, P₂, Reset) at 390. At 768 and 1280 they are 74, 215, 357 and 357 px.
   - Over all 100 controls, no measured control is more than one screen from the nearest drawing it changes. The largest distances are 668 px at 390, 514 px at 768 and 568 px at 1280 (`fix-evidence/ctrldiffg-390.json`, `-768.json`, `-1280.json`).
   - Seven controls changed no drawing because they already held the current value: the observed-ID and component-ID selectors, the already-pressed Left/Right and Full buttons, Reset at the default state, and the lower endpoint pushed past the upper one, which the lab refuses by design.
3. **Minor items.**
   - **Dirichlet drawing:** the labels now read "α₀ + N₁" and "α₀ + N₂".
   - **Parameter-count cells:** they now read μ₁₁…, s₁₁/s₁₂… and v₁…, with the diagonal family as s₁₁… too.

Static checks on the rebuilt page (`fix-evidence/static-checks-round2.json`) at 390, 768 and 1280:
- page width equals the viewport;
- no scroller, no text outside the column, no SVG label outside or overlapping, no lab over one screen, and no console errors.

`practice_leak_check.py` still reports no hits. find-jsx-comma-text is clean, and all topic files parse.

## Closure recheck (round 2), 2026-12-01

Independent closure reviewer, against http://localhost:4799 (`dist-review23`, built 20:53; no topic source file is newer than the build). Edge persistent profile with a real 32 px default font at 390×844 and 1280×900. Scripts and output are in `scratchpad/closure/gmm3/`.

**Verdict: NOT CLOSED, on one word.** Bar item 2 and the minors are closed, and there are no regressions. One flagged revision word survives in an SVG title. Fixing it needs only a text rescan, not another full review.

### Remaining (bar)
1. **"accepted" in a drawing title.** `GaussianObjectiveFigures.jsx` line 98, `GainDrawing`, `title="Signed total-log-likelihood gain of each accepted M-step"`. It renders as the SVG `<title>`, which is the drawing's accessible name. Plain EM accepts every M-step; this is the same wording that round 2 already changed in the trace message ("completed cycles", not "accepted cycles"). The fixer's scan did not catch it. Fix: "Signed total-log-likelihood gain of each M-step".

### Checked and closed
- **Revision wording.** Scanned all rendered text at 1280 (`words.cjs`, `text-1280.txt`, 354,706 characters). The scan covered main text with every disclosure open and every "Show all" expanded, SVG text, titles and descriptions, and aria-label, title and alt attributes.
  - No "supplied" or "witness" remains. "SciPy supplies …" is the ordinary verb.
  - §15 reads "The recorded toy run starts at ELBO -26.907594654511843 …".
  - The remaining new/original/earlier/retained hits are subject meanings: "no new fit", "not a new fitted model/result", "Original source areas: .5 / .5" (prior component areas before conditioning), "Historical code/defaults" (a library-version note on an external video), and "All seven terms and gains are retained" (what the program's trace stores).
- **Correlation lab at 390.** The only element between the changed drawing and the ρ slider is the slider's value. The "Σ = [1, 0.75; 0.75, 1] … White P: D² 1.142857143, density 0.135882281. Rose Q: D² 8, density 0.004407103 …" text sits in the readout below Reset (`corr-390.png`). Recomputed: D² = 0.5/0.4375 and 3.5/0.4375; the densities follow from exp(−D²/2)/(2π√(1−ρ²)).
- **ctrldiffg** (`section.flow-lab`; controls `input, select, button`; drawings `main svg`). There are 101 controls in 33 labs.
  - No control is more than one screen from the nearest drawing it changes. The largest distances are 668 px at 390 (screen 844) and 568 px at 1280 (screen 900).
  - Correlation lab: 74 / 215 / 357 / 453 px at 390 and 74 / 215 / 357 / 357 px at 1280 (ρ, P₁, P₂, Reset).
  - Eight controls changed no drawing, and I probed them (`probe.cjs`):
    - Lower endpoint: pushing it past the upper endpoint is refused by design. Driven to its minimum, it changes the drawing.
    - Density-lab Reset: the script's preceding change was the refused one, so there was nothing to undo.
    - Observed ID and Component ID: these change the lab text only.
    - Already-pressed buttons (Left/Right, Full ×2): no change expected.
    - "Show all 51 rows": changes a table.
- **Minors.** The Dirichlet drawing reads "Left · α₀ + N₁" and the counts read (N₁, N₂). The parameter-count cells read μ₁₁ and s₁₂.
- **Regressions.**
  - Page width equals the viewport at 390 and 1280. No SVG or table extends past the viewport. The only sideways scrollers are the shared MathBlock equations (28 + 3 KaTeX at 390, 18 at 1280) and code `pre` frames (21 at 390, 19 at 1280), all known.
  - `textclip.cjs` with disclosures open: all 531 (390) and 273 (1280) clipped words are visually-hidden `TH` headers of card-mode tables, which is intended. There is no other clipped text.
  - `bandcheck.cjs`: 170 visible drawings, 0 cut labels, 0 overlaps and 0 strokes through a label at both widths. The smallest label is 18.7 px at 390.
  - No console errors or page errors in any run.

### Coordinator follow-up (2026-12-01)

GainDrawing's title in GaussianObjectiveFigures.jsx now reads "Signed total-log-likelihood gain of each M-step" ("accepted" removed), as the round-2 recheck required. Text-only; no layout change.
