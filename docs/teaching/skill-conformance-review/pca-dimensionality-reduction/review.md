# PCA & Dimensionality Reduction — skill-conformance review

Reviewed: 2026-11-28, source as of commit 3f426dcd plus working tree (the topic files are unmodified in the working tree):
- `src/learn/data/topics/pca-dimensionality-reduction.jsx`;
- `src/learn/components/lesson-labs/PcaReadingFlow*.jsx` and `pca-reading-flow.css`.

Reviewer: independent.
Verdict: material improvements

The core route is a model of the reading flow. Four instrument records A–D are drawn as paired cells, then as points, then centered. A 45° ruler gives A's dot product −3/√2. The decoder returns A's foot and its perpendicular residual. Rotating the ruler conserves 20=18+2, and the right triangle shows 5=4.5+.5 as areas. The covariance matrix is built from same-record products, and Cv₁=6v₁ connects stretch to score variance. After that come:
- the trace, the SVD factors and a fixed-transform query;
- the unit-change rectangle;
- Wine raw versus standardized spectra;
- a validation budget with a mean baseline;
- a per-feature residual in original units;
- coefficient versus correlation, and a biplot;
- a label-discarding counterexample;
- matched-fold prediction.

The deeper branches (rank and ties, whitening/PPCA, sampling, randomized/incremental, kernel PCA, sparse/robust) each have a worked case. Every blueprint outcome is taught.

The problems are practice that is mostly already answered on the page, process language that labels the practice and outputs, drawings that pan sideways at narrow widths, and a few raw-notation and collision defects.

Numbers I recomputed agree:
- the core arithmetic (mean (3,2); scores ±3/√2; 18/2/20; covariance [[10,8],[8,10]]/3; eigenvalue 6; 10/3 for the horizontal ruler; trace 20/3);
- the correlation √.9≈.948683;
- the rectangle 16/(16+4)=.8 and 400/416;
- the storage count 1220;
- Original1 (variance 8, residual (1.5,−1.5), 4.5);
- P2 (1/√2, 4.5);
- P4 (6, 1.2, .4, 1.5);
- P5 (score 3/√2, (4.5,3.5), 12.5);
- P6, P9 (130, 100, .25), P10 (200 versus 80), P11 (1/3), P13, P14 (.8);
- P15 (M=4.5, 4/3, 1/9, 8/3);
- P16 (16/3);
- P17 (centered row [10/9,−20/9,10/9], coefficients (1,−2,1)/2, score 10/3);
- P18 (coefficients (0,√2), weighted error 1.5).

Evidence. Server: http://localhost:4798. Browser: an Edge persistent profile with `default_font_size` 32; computed `html` was 32px at 1280×900, 390×844 and 768×1024. Scripts are in `scratchpad/review/cml13/`.
- **Stats** (`capture.cjs`, output in `pca/cap/report.json` and `pca/cap/text.txt`): 107 SVGs, 57 figures, no console errors and no page overflow at any width.
- **Lab sweep** (`sweep.cjs` at 390, output in `pca/sweep/sweep-390.jsonl`):
  - 22 interactive drawings;
  - every select option;
  - every action button;
  - every typed number field at its declared bounds, ±1,000,000, 0 and −0.000001;
  - no console errors, and no NaN/Infinity/undefined/null in any state.
- **Unbounded inputs.** All 34 number fields are text inputs with no `min`/`max` attributes; each states its bound in visible text ("0 ≤ value ≤ 180") and rejects out-of-range entries. I drove each to ±1,000,000 as well as the stated bounds.
- **JSX:** `find-jsx-comma-text.mjs` on the topic and all `Pca*.jsx` files is clean.
- **Not counted:** the shared MathBlock/`neural-equation` regions that pan (10 at 390) and the 14 px NeuralTable inline code.

## Material findings
1. [D] Most of the original practice is answered in the body, a figure or a reachable lab state:
   - **Original3** (raw 99.8% versus standardized 36.2%, "Standardization destroyed 63.6% of the information"). §5 says: "Raw PC1 retains .998… largely reflecting the scale of proline … each fraction divides its own metric's total. Subtracting the first fractions would not measure destroyed information". The solution's key points (different denominators; proline dominates) are printed verbatim.
   - **Original4 and P8** (budget .06). §6 prints "Moving the budget to 6% makes nine fail at .0723539212176816 and ten pass at .052066326095135236". The solution itself admits "The budget lab above reproduces these two ratios exactly when you set 0.06". P8 repeats the same task.
   - **Original5** (scaler/PCA fitted outside the folds). §8 explains: "Each fold fits scaler, optional PCA and logistic regression on its training portion … Computing one whole-data scaler or PCA before the split would violate this boundary".
   - **Original6** (n=100, d=20, k=10 storage). §6 prints "With n=100,d=20,k=10 … 1000+200+20=1220 scalars in total, or 61% stored". The storage lab's defaults print "Original 2000 scalars. Scores 1000 + decoder 200 + mean 20 = 1220, or 61% of original".
   - **Original7** (U ∈ {−1,0,1}, W=U²). This is §10.1's drawn dependence example ("W = U²; horizontal U, vertical W … Mass 1/3"), and the prompt says "Read section 10.1's dependence example first".
   - **P12** (±10,±1 with labels from y). This is §8's worked example word for word ("retains 100/101≈99.01% … at each horizontal reading the two opposite labels collide").
   - **P1** repeats Original1's collinear diagonal (a three-point line of slope one) with a different offset only.

   Fix: change each of these to new values or a new context:
   - Original3: give two other spectra with a different dominant feature.
   - Original4/P8: a budget not printed or offered as a lab preset, e.g. .15. Remove the sentence that points at the lab.
   - Original6: n=60, d=30, k=5 with scales.
   - Original7: a different nonlinear dependence, e.g. W=|U| on {−2,−1,1,2}.
   - P12: unequal spreads with a diagonal label boundary.
   - P1: drop it, or replace it with a non-collinear table.
2. [B] Author and process language labels practice, outputs and code. Examples:
   - The practice section opens: "Original1–Original6 follow the core route; Original7 follows section 10.1 … The numbered new tasks are additional variants". Headings read "Original1. Change the data…".
   - Disclosures are labelled "Retained solution" and "New hint".
   - Program outputs are headed "Retained historical output" (8 times) and "Recorded new instructional output" (9 times).
   - Elsewhere: "The complete original budget program below records … Its original output remains unchanged"; "this is the historical scientific recipe"; "The preserved experiment used 133 training rows…"; "The preserved prediction comparison"; "The original library continuation is preserved separately. It expects np and X from the original svd.py … exec(Path("svd.py").read_text(), namespace)".

   None of this is about PCA. Fix: name exercises by number and topic ("Practice 1. Change the data…"), use "Hint"/"Solution", head outputs "Output of budget.py (Python 3.12, scikit-learn …)", and delete the old/new/preserved history and the namespace-exec recipe from learner text.
3. [E] Drawings and arrays pan sideways. They do so even at desktop width for the operand drawings, and at 390 for the basic coordinate planes.
   - **Counts** (`report.json`): 23 `pca-drawing-pan` drawings and 21 `pca-matrix` arrays scroll at 1280. At 768 the counts are 73 and 32; at 390 they are 103 and 62.
   - **At 1280:**
     - the dot-product, decoder, covariance-row and trace drawings (1080–1100 px);
     - the first Wine record (1660 px);
     - the "All current score products; 8 directions × 13" array (5639 px);
     - the row-35 measurement table (2898 px);
     - the fold accuracies (2473 px).
   - **At 390** even the 680 px equal-scale coordinate planes of D02–D07 pan in a 350 px window, so points C and D of the four-record cloud are off-screen (`d05-centered-plane-pans-390-32px.png`). That is the core picture of the lesson.
   - Fix: give the coordinate planes a `viewBox` that fits the column; their labels are few and stay legible. Stack the operand chains (dot product, decoder, covariance rows) vertically below the em breakpoint. Replace the 13-wide and 8×13 arrays with the traced row/column plus a download of the full array.
4. [E] Raw subscript and superscript notation appears in prose and in figure/array captions:
   - "move z_A units along the unit direction. The centered recovered vector is z_Av₁=(−1.5,−1.5)" (§2, the first decoder explanation);
   - "Let d_x be that feature's direction coefficient … s_x the feature's sample standard deviation … Cov(x,z)=d_x·λ" (§7);
   - "If A≈U_k S_k V_kᵀ, the two factors U_k S_k^γ and V_k S_k^(1−γ)" (§7 biplot);
   - the biplot array captions "Record factor: U S^γ" and "Feature factor: V S^(1−γ)".

   Fix: use `InlineMath` or Unicode subscripts (render z_A, U_k and S_k^γ through KaTeX; write d_x as dₓ), and rescan the rendered text.

## Diagram and illustration gaps
None material: the foundational object and its operations are all drawn in reading order. A minor one:
1. The §10.7 kernel PCA branch traces a centered kernel row arithmetically, but no drawing shows why the square kernel maps −2 and 2 together. A two-panel picture would close this: the 1-D inputs −1, 0, 1 (and queries ±2) on a line, and their images x² on the feature axis with the two queries landing on the same point. Place it before the centering arithmetic.

## Minor findings
1. Label collisions confirmed by the sweep and capture:
   - **D08:** "Unit ruler" overlaps record C's label in every state.
   - **D16 and D42:** at query y=0, "Reference" overlaps "Query" / "B: PCA foot".
   - **D33:** with "both" selected, the two "−10" ticks and "Both original coordinates" overlap.
   - **D43:** "Perpendicular noise (a,−a)" and "Parallel noise (a,a)" overlap the tick "5"; "Noisy" overlaps "Decode"; the residual readouts are drawn outside the SVG.
   - **D44:** "Signed values −1 to 1; no intensity clipping" runs outside its SVG.
   - **D49:** "New ×2" overlaps tick "1".
   - **At 1280:** several coordinate-plane labels (A, D, "Reference", "A: query", "B: PCA foot", "C: posterior") are crossed by grid or ruler lines.
2. D43 prints "Noisy-input squared residual 3.944305e-31" for an exactly zero parallel-noise residual. Report it as 0 (exact) or "below 1e−15".
3. Practices P7 and P13–P18 depend on §10, which comes after the practice section. They are marked "after section 10.x". Moving the deeper practice to the end of §10 would keep each task after its teaching.
4. The 34 numeric fields are text inputs with prose bounds instead of `type=number` with `min`/`max`. Assistive technology and the browser cannot see the range.
5. A few missing spaces ("to24", "seed42", "seed23") and NeuralTable captions that repeat the section heading.

## Verified clean
- Necessary conditions are kept:
  - the max-variance/min-loss equivalence holds only under fixed rows and weighting;
  - an empty variance fraction for identical rows;
  - a tie at m=2 with a declared numerical tie rule;
  - training-only scaler/basis for validation;
  - correlation undefined for a constant feature;
  - uncorrelated is not independent;
  - the population 10% versus the fitted sample share.
- Each concept moves from picture to walk-through to equation to code. Scratch NumPy SVD and scikit-learn routes are both shown and connected.
- Colour follows record identity (A–D hues) through the table, planes, decoder and arrays. Feature identity is kept in the Wine bars.
- No console errors and no page overflow at any width. Lab readouts are finite in every swept state.

## Corrections

Fixed 2026-11-28 by the topic author (not independent).

Files changed:
- the topic entry `src/learn/data/topics/pca-dimensionality-reduction.jsx`;
- the drawing files `PcaReadingFlowFoundation.jsx`, `…Wine.jsx`, `…Interpretation.jsx`, `…Spectral.jsx`, `…Computation.jsx`, `…Variants.jsx` and `…Primitives.jsx`, plus `pca-reading-flow.css`;
- `src/learn/data/pca-file-catalog.js` (file-index descriptions only);
- public programmes:
  - `library.py`, `eigen.py` and `originalUnits.py` are now self-contained;
  - ten docstrings lost their internal "N1–N11" tags;
  - `PCA-SETUP.md` was rewritten.

No model, saved state or recorded output changed. These programmes print exactly their recorded outputs with NumPy 2.4.4 and scikit-learn 1.7.2:
- the three self-contained ones;
- `svd.py`, `budget.py`, `wineScaling.py`, `gaussian.py` and `pipeline.py`;
- `centered_pca.py`, `saved_pca_queries.py`, `saved_pca_correlations.py`, `pca_whitening.py` and `saved_pca_outcomes.py`.

Checked on a production build (`dist-fix-pca`, port 7011), in an Edge profile with a real 32 px default font, at 1280×900, 390×844 and 768×1024.

Evidence in this folder:
- `practice-leak-check.py` and its output `practice-leak-check.json`: 49 checks, all pass;
- `fix-browser-check.json`: the page scan at all three widths, the lab sweep at 390 and 1280, and the control-gap measure;
- `fix-d05-plane-fits-390-32px.png`, which replaces the panning evidence, and `fix-d50-kernel-queries-390-32px.png`.

### Material findings

1. **Practice answered on the page: fixed.** The practice was rewritten as Practice 1–22, with new numbers and new contexts. Practice 1–14 follow section 8. Practice 15–22 and the mini-project moved to a new section 10.11, after the deeper branches.
   - **Original1, P1 and P5** are merged into Practice 1. It uses the non-collinear records (0, 1), (2, 5), (4, 3), with mean (2, 3), and the query (5, 2). The section 4 query lab is fixed to mean (3, 2), so it cannot reach this fit.
   - **Original2** became Practice 2: the weaker direction of the Practice 1 table. The four-record angle lab no longer answers it.
   - **P2** became Practice 3: a tilted ruler (.6, .8) with the query (3, 1).
   - **P3** became Practice 4: a mismatched-sign decode, squared error 30.28.
   - **Original3** became Practice 8: a soil survey dominated by nitrate. It asks for a lower bound from the variances (≈ .994), which the body does not state.
   - **Original4/P8** became Practice 9: a new spectrometer curve, with budgets .15 and .10.
     - At every count it differs from the Wine curve that the budget lab can reach.
     - The sentence pointing at the lab is removed, and the mini-project no longer hints at the .06 result.
   - **Original5** became Practice 13: a time-ordered sensor leak with no cross-validation.
   - **Original6/P10** became Practice 11: bytes with mixed types (float32 scores; float64 decoder, mean and scales). The answers are 2,880 bytes (20%) and a break-even at 8 rows. The storage lab prints only scalar counts.
   - **Original7** became Practice 15: W = |U| on {−2, −1, 1, 2}.
   - **P12** became Practice 14: a diagonal label boundary on (3, 2), (2, 3), (−2, −3), (−3, −2).
   - **P7** became Practice 6: a constant feature that hides a query's error. The old answer matched §5 word for word.
   - These leaks were not listed in the review and are also fixed:
     - **P15** became Practice 18: loading 3 and noise 1. The posterior lab fixes loading 2 and noise .5.
     - **P16** became Practice 20: unequal batches of 3 rows and 1 row.
     - **P17** became Practice 21: training inputs −2, 0, 2 with query 1. The old query 2 was traced in §10.7 and was reachable in its lab.
     - **P18** became Practice 22: atoms (1, 0) and (.6, .8), and times 0, 2, 3. The old atoms, query and grid were the D52/D54 defaults.
     - **Original8** became Practice 19: seed 24 at 40 and 100 rows. The values .242 and .184 come from running scikit-learn.

   The leak check searches for every answer and setup phrase in:
   - the body outside practice;
   - every drawing file and the imported data files;
   - every public programme, output and setup file.

   It also records why each lab's fixed values and control ranges cannot reach the task. The rendered solutions were opened and read.
2. **Process language: fixed.**
   - Practice headings read "Practice n. …", and the disclosures read "Hint" and "Solution".
   - Each output is introduced as "Output of name.py" and titled "Recorded output".
   - The original/new/preserved/historical wording and the namespace-exec recipe are gone from both the lesson and `PCA-SETUP.md`. The three continuation programmes now run on their own.
   - File-index descriptions read "Complete name.py …" and "Recorded output of name.py".
   - "D37a" in the 10.9 table, and the references to Original 7, P14 and P15, are now plain section and practice references.
3. **Drawings and arrays pan: fixed.**
   - **Sizing.** Drawings take `width:100%` and are capped at their natural size and at about 55% of the screen height. The pannable regions are removed.
   - **Width.** Every drawing is now at most 370 units wide. These were recomposed vertically: D01, D03, the D05/D16 score circuit, D06, D09, D11–D15, D17, D20, D21 (13 cells in a 4-column grid), D25, D27 (both drawings), D28, D29 and D30. D35 uses narrower lanes, and the D43 spectrum fits 20 bars into 350 units.
   - **Tables.** Tables wrap first, then fall back to one labelled card per row, measured live.
     - Tables with more than 8 rows show a 6-row excerpt with a count and a "Show all" button, and the selected row stays visible.
     - The 8×13 product array was removed; the selected-feature decoder table carries its content.
     - The three NeuralTables became the topic's own wrapping table.
   - **Measured.** No drawing or table scrolls at any width, and the document is exactly the viewport width.
     - The smallest SVG label is 13.2 px at 390, 16.9 px at 1280 and 19.2 px at 768.
     - The four-record plane fits at 390, with C and D visible.
     - The only scrollers left are the shared display equations (26 at 390), a known shared follow-up.
4. **Raw notation: fixed.**
   - These are now real subscripts and superscripts in prose: z<sub>A</sub>, dₓ, sₓ, U<sub>k</sub>S<sub>k</sub><sup>γ</sup>, V<sub>k</sub>S<sub>k</sub><sup>1−γ</sup>, u<sub>j</sub>, λ<sub>j</sub>, the Σ<sub>j</sub> sums, s<sub>k+1</sub>, K<sub>ij</sub> and ‖L‖<sub>*</sub>. The D32 caption and table labels and the D53 operand labels use them too.
   - SVG labels use Unicode subscripts, for example a₁, v₁ and λ₁.
   - The rendered-text scan finds no raw `_` or `^` outside code identifiers. The only braces left are the correct set notation U ∈ {−1, 0, 1}.
5. **Numeric inputs lack min/max: fixed.**
   - Every number field is `type=number`, with `min`, `max` and `step` matching its visible range note.
   - The sweep drove each field to its minimum, its maximum and maximum + 1, then set all fields to their maxima and then to their minima. There were no console errors and no undefined, NaN or Infinity readouts.

### Diagram gap

- **Kernel PCA: added.** D50 now draws input → squared feature → centered feature, with dashed maps from each input. The training inputs are shown together with the amber query diamonds −2 and 2, which both land on feature 4. The figure sits before the centering arithmetic.

### Minor findings

1. **Label collisions: fixed.**
   - Labels on the planes, biplot, label rectangle, noise lanes, batch line and time paths are placed by `placeLabels`. It avoids every drawn segment, mark and earlier label, and no leader line crosses a label.
   - Coordinate planes use frame ticks at round values instead of grid lines.
   - D42 uses the labels A, B and C, with a key above the plane.
   - D49's labels avoid the tick row, and the D43/D44 text moved into HTML readouts.
   - The sweep at 390 and 1280 finds no label overlap, no text outside its drawing and no line through text in any state. The one exception is D55, where the strike lines deliberately cross out the dropped y column.
2. **D43 tiny residue: fixed.** Quantities that are exactly zero print 0, and the caption explains the floating-point residue.
3. **Deeper practice placed before its teaching: fixed** by the move to section 10.11.
4. **Text inputs: fixed;** see material finding 5.
5. **Missing spaces and captions: fixed.**
   - Missing spaces: "to24", "seed42", "seed23", "178 wines,13", "59,71", the `,"}<code>` joins, "entryMSE", "Query−2" and "40GB".
   - SVG run-ons such as "units0,1,2" and "τ1".
   - Table captions now describe their table instead of repeating the section heading.

### Also changed

- **Lead questions.** Every lab now has its question as a lead sentence just before it.
- **Lab order and control gap.** Each lab now runs drawing, controls, readout, then tables.
  - D43, D44 and D53 were each split into a static figure and a lab (D43b, D44b and D53b).
  - D45 shows the live query first, and D48 and D51 put their tables after the controls.
  - Measured with the ctrlgap2 method, the gap from a lab's first drawing to its controls is at most 0.72 of a screen at 390 and at 1280.
- **Long numbers.** Exact decimals in prose and captions are rounded to about six significant figures. The full values stay in the code outputs and in the "Show all" tables. A text-rect check finds no text extending past the column at 390 or 1280.
- **Wording.** "Undefined" became "has no value" in learner text.
- **Checks.** `node scripts/find-jsx-comma-text.mjs` on the topic and on all `PcaReadingFlow*.jsx` files reports nothing. `npm run check:repository` and `npm run check:content` both pass.

### Still open

- The shared display equations still scroll inside their own box at narrow widths; this is the known shared follow-up.
- In five two-drawing labs, the span from the top of the first drawing to the bottom of the controls is over one screen even though the gap is under one. These are D08, D16, D19, D33 and D42, with spans of 1.24–1.83 screens.
- At 1280, labs with several number fields also exceed one screen, for example D29 at 1.24.
- At a 32 px font, one number field with its range note takes about a fifth of a screen.

## Closure

Closure reviewer: the original independent reviewer (did not write the fix), 2026-11-28.

Build: http://localhost:4799 serves `dist-review13` (directory time 15:40). That is after the last source edits: `PcaReadingFlowSpectral.jsx` and `PcaReadingFlowFoundation.jsx` at 15:27, `PcaReadingFlowPrimitives.jsx` at 15:17.

Browser: an Edge persistent profile with `default_font_size` 32; computed `html` was 32px at 1280×900, 390×844 and 768×1024.

Scripts and output are in `scratchpad/closure/pca13/`:
- `capture.cjs` → `cap/`;
- `layout3.cjs` → `layout3.log` and `layout.json`. It runs with disclosures closed and open, and it measures each control separately: the gap from every input, select and button to the nearest drawing in its figure.
- `figs.cjs` → `figs/`;
- `svgid.cjs`, for close-ups;
- `sweep.cjs` → `sweep/sweep-390.jsonl`;
- program reruns in `run/`.

Verdict: **ACCEPT** — every material finding and the diagram gap are closed. Three minor follow-ups remain; they do not block.

### What I checked
- **Practice.**
  - Practice 1–14 now follow §8, and Practice 15–22 sit in §10.11 after the deeper branches. All solutions are present.
  - `practice-leak-check.py` reruns with "ALL PASSED 49".
  - A scan of the rendered text before each practice finds no answer or setup phrase; the old Original/P values (.06 budget, 1220 scalars, ±10/±1, W=U²) are gone.
  - **Recomputed with Python `-B`:**
    - Practice 1: mean (2, 3), scatter [[8, 4], [4, 8]], eigenvalues 12/4, scores −2√2, √2, √2; query (5, 2) → (3, 4) with squared error 8.
    - Practice 6: standardized (.612, 2) with error 4.
    - Practice 11: 14,400 against 2,880 bytes, with break-even at 8 rows.
    - Practice 14: eigenvalues 50/2, fraction .962.
    - Practice 21: κ = 32/3, centered row [−20/9, 40/9, −20/9], score −5/3.
    - Practice 19: seed 24 with `default_rng` gives .2425 for 40 rows and .1836 for 100 rows, matching ".242" and ".184".
- **Programs.** `library.py`, `eigen.py` and `originalUnits.py` run standalone (`python -I -B`, local NumPy 2.4.4 / scikit-learn 1.7.2). Their output equals the recorded `.stdout.txt` files byte for byte, after normalizing Windows line endings.
- **Drawings and tables.**
  - The document width equals the viewport at all three widths, with disclosures closed and open.
  - No drawing or topic table scrolls. The only scrollers are the shared display equations (10 at 390, 2 at 1280; a known shared item) and program-output `pre` blocks.
  - No text node is clipped. The only elements past the viewport are KaTeX spans inside those scrolling equation boxes.
  - The four-record plane fits at 390 with C and D visible (`figs/w390-D08.png`; the same plane is used in D02–D07).
  - Tables longer than 8 rows show 6-row excerpts with "Show all", and the NeuralTables are gone.
- **Labs.**
  - The 390 sweep covered 27 labs and all 34 number fields, which are `type=number` with min and max. Every field was driven to its minimum, maximum, 0 and −10⁻⁶, and every select option and button was exercised.
  - There were no console errors, no NaN/Infinity/undefined/null, no label overlap and no text outside a drawing.
  - The smallest label size reported by the fixer, 13.2 px at 390, is consistent with the capture.
- **Control distance, measured per control.** At 390 every control that changes a drawing is at most 731 px from it (D29's Reset; screen 844). At 1280 the maximum is 463 px (D29).
  - The only larger gaps are D48's power-iteration controls: 2336 px at 390 and 1141 px at 1280. Those controls change only the tables (cards), not a drawing; D48's single drawing is a static operation arrow. They do not break the closure bar, but see minor 3.
  - "Show all" buttons are table toggles and were excluded.
- **D50 kernel drawing.** Inputs −1, 0, 1 map to squared features 0/1 and then to centered features −2/3 and 1/3. The amber query diamonds −2 and 2 both land on feature 4. It reads correctly at 390.
- **D55.** The diagonal strokes across the "y = …" cells deliberately cross out the dropped column. Accepted.
- **Process wording and run-ons.** Headings read "Practice n.", disclosures read "Hint"/"Solution", outputs read "Output of name.py". There is no Original/Retained/historical/preserved/namespace wording and no internal D-ID in learner text. "Supplied Wine table" describes the dataset, which is fine. The scan finds no missing spaces apart from math such as "n−1". `find-jsx-comma-text.mjs` is clean.

### Judgment: D08, D16, D19, D33 and D42 (two stacked drawings)
**Acceptable as they are.** In each lab the controls sit directly under the drawing they change: 32 px under D08's "current edited records" plane at 390, for example. The extra height is a fixed reference drawing above it: D08's original baseline, and the before/after or reference panes of the others. The reader sees the changed drawing and its controls together within one screen, and can scroll up once to compare with the reference.

Merging D08's baseline into the edited plane as faint ghost marks would save a screen. It is optional and would need its own legend.

### Minor follow-ups (do not block)
1. **D36 labels crossed** (the PPCA/eigen-ellipse figure in §10.1). This shows at 390, 768 and 1280.
   - The v₁ arrowhead runs into the "v₁, λ₁ = 6" label.
   - The ellipse outline passes through "a₂ = .6".
   - Evidence: `closure-d36-labels-crossed-1280-32px.png`.

   This is the only stroke-through-label case left (the drawing has no controls, so the lab sweep does not visit it). Fix: offset the λ₁ label beyond the arrow tip, and place the a₂ label inside the ellipse or outside the outline.
2. **Remaining ASCII and code-styled notation.**
   - D30 prints "× -2 = -1.414214" and "× -1 = -0.7071068" with ASCII hyphens.
   - §10.3 writes the PPCA loading columns as code `v_j√(λ_j−σ²)` with raw underscores.

   Use true minus signs and `InlineMath` (or vⱼ, λⱼ).
3. **D48 is a lab whose output is only cards.** At 390 its controls change about 7,000 px of stacked factorization tables, below a 73 px operation arrow. Consider drawing Y, Q and B as small labelled matrices with the retained direction highlighted, or showing only the B and singular-value cards next to the controls.

### Corrections (closure minors)

Fixed 2026-11-30 by the topic author. All checks ran on a fresh production build (`dist-fix-pca`, port 7011) in the 32 px Edge profile at 390, 768 and 1280.

The stroke check now also tests ellipses and circles. It missed D36 before because it sampled only paths and lines.

1. **D36 crossings: fixed.**
   - The in-plot "a₁ = .8" and "a₂ = .6" labels are removed. The ellipse crossed "a₂", and the line under the drawing already states "a₁ = .8; a₂ = .6; a₁² + a₂² = 1".
   - The "v₁, λ₁ = 6" label moved past the v₁ arrow tip, outside the ellipse.
   - The page scan at all three widths finds no label crossed by any path, line, ellipse or circle in D36, or in any other figure except D55. D55's strike lines deliberately cross out the dropped column.
2. **Notation: fixed.**
   - `formatNumber` (`pca-geometry.js`) now prints true minus signs, exponents included.
   - Every remaining raw numeric interpolation in the drawings and captions now goes through it: D05 and D21 ticks and values, D12, D17, D30, D34, D42, D44b, D45, D46, D47, D49, D50, D51 and the other axis ticks.
   - A new rendered-text check for an ASCII hyphen before a digit, in prose and SVG text, finds 0 at all three widths.
   - The §10.3 loading is now KaTeX inline maths: v<sub>j</sub>√(λ<sub>j</sub> − σ²).
   - Stage names now read "Power 1: …", without the run-on.
3. **D48 output: fixed.**
   - The stage tables and arrow drawings are replaced by one drawing of small signed matrix panels in reading order: A, Ω, the stages, B = QᵀA, its SVD and the k = 1 decode. Each panel's cells are sized to its longest value.
   - With more than three stages, the drawing shows the first two and the last. A readout gives the stage count, followed by a "Show all n stages" button.
   - The controls sit 19 px under the drawing. At 390 the whole figure is 2,057 px by default and 2,833 px at q = 3; the drawing is 653 px and 801 px respectively. The old version was about 7,000 px of cards.
   - The sweep at 390 and 1280, over every number field at its minimum, maximum and maximum + 1, finds no overlap, no text outside a drawing and no console error. Evidence: `fix-d48-panels-q3-390-32px.png`.

The practice leak check still passes, and `node scripts/find-jsx-comma-text.mjs` reports nothing on the changed files. `ledger-row-proposal.json` keeps revision 5, with refreshed hashes and timestamp.

## Closure recheck (minors) — 2026-11-30

Rechecked by an independent reviewer (did not write the fix) against http://localhost:4797, build `dist-review15` (built 22:04, after the last source edit at 21:58). Edge persistent profile with a real 32 px default font (computed `html` 32 px) at 1280×900, 768×1024 and 390×844. Scratch output is in `scratchpad/closure/pcam/`.

**Verdict: minors 1 and 3 are closed. Minor 2 is closed for D30's drawing and for §10.3, but ASCII minus signs remain in four places (below).** No regressions. The topic's ACCEPT stands; the remaining items are minor.

### 1. D36: closed
- **Labels are clear of every stroke.** The stroke check (`bandcheck.cjs`, extended to test ellipses, circles and rects as well as paths and lines) finds no D36 label crossed by any stroke at 390, 768 or 1280.
- **In-plot labels.** The in-plot a₁/a₂ labels are gone. The line under the drawing reads "a₁ = .8; a₂ = .6; a₁² + a₂² = 1".
- **v₁ label.** "v₁, λ₁ = 6" sits beyond the arrow tip, outside the ellipse (`recheck-d36-labels-1280-32px.png`; the sticky header in the capture is an artifact).

### 2. Minus signs: partly closed
- **Closed.** SVG text has 0 ASCII hyphens before a digit, at all widths and in D30's drawing (`hyphen.cjs`). §10.3 renders the loading as KaTeX: v<sub>j</sub>√(λ<sub>j</sub> − σ²).
- **Remaining ASCII hyphens before digits, in rendered text outside program-output blocks:**
  - **Table cells** printing raw saved floats with full precision:
    - D30's "Saved standardized PC1 coefficient" table, for example `malic_acid -0.2451875802572206` (3 negative cells);
    - D27's decoded-row table (26 cells such as `-0.48144861083825313`).
  - **Number fields** in D08, D16, D42, D44b, D45, D49 and D51: the range hint reads "-10 ≤ value ≤ 10" (`PcaReadingFlowPrimitives.jsx:55`, `{min} ≤ value ≤ {max}`).
  - **Inline-code arithmetic in prose:** `(-2)²+(-1)²=5`, `(-1.5)²+(-1.5)²=4.5` (topic entry, line 90) and `(-2)(-1)=2` (line 106).
- **Fix:**
  - pass the D27 and D30 table values and the range hint through `formatNumber`, rounding the table values to 6 significant digits;
  - write the three arithmetic spans with `−`.

### 3. D48: closed (`d48.cjs`)
- **Panels.** Signed matrix panels in reading order: A, Ω, Y = AΩ, Q = QR(Y), the power stages, B = QᵀA, its SVD and the k = 1 decode.
- **At q = 3.** The drawing shows the first two stages and the last, and the readout says "14 stages" followed by "Show all 14 stages" (`recheck-d48-q3-panels-390-32px.png`).
- **Controls.** They sit 110 px under the drawing at both 390 and 1280. The figure is 2,833 px at 390 and 2,787 px at 1280 at q = 3, against about 7,000 px before.
- **Cell checks.** At 390 and 1280, in the default state, at q = 3, after "Show all", and with q and p each at their min and max:
  - no SVG text overlap;
  - no cell value overrunning its cell;
  - no text outside the drawing;
  - no page overflow and no console error.
- **Label size.** The smallest label is 13.6 px at 390.

### 4. Regressions: none
- **Scrolling.** No drawing or table scrolls; only the shared display equations (2 at 1280, 10 at 390) and program-output frames do. No page overflow at any width.
- **Narrow bar.** The smallest drawing label is 13.2 px at 390, 18.8 px at 768 and 18.8 px at 1280.
- **Labels.** No label is cut and no SVG labels overlap.
- **Strokes.** The stroke hits are D55's deliberate strike lines, already accepted, plus one minor new note: in D37a's W = U² plot, the vertical axis runs through the "0" tick label under the horizontal axis at every width. End the axis at y = 0, or offset the tick.
- **Practice and source checks.** `practice-leak-check.py` reports "ALL PASSED 49", and `find-jsx-comma-text.mjs` is clean.

### Evidence
- Scratch output in `scratchpad/closure/pcam/`:
  - `cap/`, `minfont.txt` and `bandcheck.json`;
  - `d48-390.out` and `d48-1280.out`;
  - `hyphen.cjs`;
  - `shots/`.
- Two screenshots are kept in this folder.

### Corrections (closure minors 2)

Fixed 2026-11-30 by the topic author. Checked on a fresh production build (`dist-fix-pca`, port 7011) in the 32 px Edge profile at 390, 768 and 1280.

1. **ASCII hyphens before digits: fixed.**
   - **Tables.** `Matrix` with exact numbers now prints `formatNumber(value, 6)`: six significant figures with a true minus sign. This covers D30's coefficient table and every other exact table. D27's decoded-row table uses the same formatting.
   - **Range hints.** The hint under each number field passes its bounds through `formatNumber` ("−10 ≤ value ≤ 10").
   - **Inline code.** These spans now use "−": `(−2)²+(−1)²=5`, `(−1.5)²+(−1.5)²=4.5`, `(−.5)²+.5²=.5`, `(−2)(−1)=2`, `u₁=(−.5,−.5,.5,.5)` and `A=[[1,1],[−1,−1]]`. "[-.5,.5] bounds" now reads "bounds −.5 to .5".
   - **Wider scan.** The rendered-text check now reads all page text except program output and KaTeX. That includes inline code, table cells, readouts, range hints and SVG text, with every "Show all" table expanded. It finds 0 ASCII hyphens before a digit at all three widths.
2. **D37a "0" tick crossed: fixed.** The vertical axis of the W = U² plot now stops at the horizontal axis (y = 184), above the tick labels. The page scan finds no label crossed by any stroke at any width; D55's deliberate strike lines are the exception. The 390 lab sweep is clean, with no console errors.

`ledger-row-proposal.json` keeps revision 5, with refreshed hashes and timestamp.

## Closure recheck (minors 2) — 2026-11-30

Rechecked by an independent reviewer (did not write the fix) against http://localhost:4797 (`dist-review17`, built 23:05, after the last edit). Edge persistent profile with a real 32 px default font at 390, 768 and 1280. Scratch output is in `scratchpad/closure/pcam/r2/`.

**Verdict: ACCEPT.** Both remaining minors are closed, and there are no regressions.

### ASCII hyphens before digits: closed
- **Scope** (`hyphen.cjs`). The scan covers all rendered text outside program-output `pre` and KaTeX, with details opened and every "Show all" expanded (8 buttons at each width). It reports table and card cells, inline code, range hints, readouts, prose and SVG text separately.
- **Result.** 0 ASCII hyphens before a digit in every category at 390, 768 and 1280.
  - D30's coefficient table and D27's decoded-row table now print six significant figures with a true minus sign.
  - Range hints read "−10 ≤ value ≤ 10".
  - The inline-code arithmetic uses "−".
- **Broader pass** (`hyphen2.cjs`, any "-" before a digit, 390). It finds only the compounds "seed-42", "minus-4" and "plus-4", which are words, not minus signs.

### D37a: closed
The vertical axis of the W = U² plot stops at the horizontal axis. `bandcheck.cjs` (paths, lines, ellipses, circles and rects) finds no D37a crossing at any width. The only stroke hits are D55's deliberate strike lines, already accepted.

### Regressions: none
- **Scrolling.** No drawing or table scrolls; only the shared display equations (2 at 1280, 10 at 390) and program-output frames do.
- **Page.** No page overflow and no console errors.
- **Labels.** No labels overlap or are cut.
- **Narrow bar.** The smallest label is 13.2 px at 390.
- **Checks.** `practice-leak-check.py` reports "ALL PASSED 49", and `find-jsx-comma-text.mjs` is clean.
