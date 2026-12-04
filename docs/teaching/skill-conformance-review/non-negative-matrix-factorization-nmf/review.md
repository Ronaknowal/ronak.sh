# Non-Negative Matrix Factorization (NMF) — skill-conformance review

Reviewed: 2026-11-30, source as of commit 3f426dcd plus working tree. The lesson files are unmodified in the working tree:
- `src/learn/data/topics/non-negative-matrix-factorization-nmf.jsx`;
- `NmfFigures.jsx`, `NmfLabs.jsx`, `NmfShared.jsx` and `nmf-labs.css`;
- `nmf-models.js`, `nmf-data.js` and `nmf-examples.js`.

Reviewer: independent.
Verdict: material improvements

## State of the topic: unfinished, and the page is the older revision

- **Restart entry** (`docs/teaching/LESSON-AUTHORING-HANDOFF.md`): "Revision 4 complete content and corrected private runtime source remain. Separate stored-H input arrows, text enlargement, query-step/reset and caption wrapping corrections were made and sampled in the browser. Normal integration and final acceptance remain."
- **Ledger row:** revision 4, content `complete` (manuscript `docs/teaching/classical-ml-reading-flow/non-negative-matrix-factorization-nmf/content-preparation/lesson.md`, 436 KB), implementation `in-progress`.
- **Record:** `reading-flow-revision.md` says the private runtime (`runtime-preview/`, 19 sections, 66 drawing jobs, 18 programme placements, 24 tasks, 22-file index) passed source closure and HTTP delivery in an isolated preview. Native narrow/enlarged reading, controls/reset/pixel-keyboard and file checks, and normal integration were still to do. "Fixed-size D46 text remains a native watch."

The served page is therefore **not** revision 4. It is the earlier implementation:

| | Rendered page | Accepted revision-4 plan |
| --- | --- | --- |
| Sections | 10 | 19 |
| Drawings | 10 (9 figure components plus one inline bound figure) | 66 drawing jobs |
| Investigations | 3 boxed investigations | local investigations under the reading-flow vocabulary |
| Programmes | 3 (`nmf_step.py`, `nmf_digits.py`, `nmf_words.py`) | 12 computational routes (18 placements) |
| Practice tasks | 8 | 24 |
| File index | none | 22 files |

**Missing from the page compared with the plan**, judged from the manuscript's section list (sections the live page covers only in a paragraph or not at all):
- §5 reusing one coordinate's arithmetic;
- §8 the full Frobenius PSD/descent proof and the beta-divergence MM mechanism with a positive-domain beta solver;
- §9 NNDSVD built from signed outer products, zero-fill variants and one-sweep changes, with scratch and library routes;
- §10 the ordinary API lifecycle and a CD-versus-MU block comparison;
- §11 penalties, weighted caches and missing-versus-measured-zero masks;
- §12 the expanded saved-digit contribution/normalization/correspondence programme;
- §13 representation decision versus evaluation;
- §14 identifiability with rank-one coverage and nonnegative versus ordinary rank;
- §15 the anchor/separable route (cone → slice, select and project out a span, near-parallel fragility) with an implementation;
- §16 application assumptions;
- §17 streaming updates;
- §18 tensors;
- practice A–X (24 tasks).

**Remaining to author before closure:**
1. Integrate the private revision-4 reader (`runtime-preview/nmf-lesson.jsx`, its figure modules, model, saved data and file index) into the normal `src/learn` topic.
2. Run the native narrow (390), 768 and 32 px reading of all 66 drawings and every control, including the D46 fixed-size text watch.
3. Get independent whole-runtime acceptance; Root then promotes the phase.

No new manuscript writing is required, but the integrated page must be re-reviewed against the closure bar below. The findings that follow apply to the page learners currently see.

Evidence: http://localhost:4798/learn/topic/non-negative-matrix-factorization-nmf (dist-review11). The Edge profile has `default_font_size` 32, and computed `html` is 32px at 390, 768 and 1280. Scripts and outputs are in `scratchpad/review/cml15/nmf/`:
- **Capture:** `capture.cjs`; no console errors.
- **Clipping:** `scan.cjs` and `textclip.cjs` at 390.
- **Control distance:** `ctrldiffg.cjs`; per-control results are in `control-distance.txt` here.
- **Sweep:** `sweep.cjs`, 247 states across 3 labs at 390.
- **Comma check:** `node scripts/find-jsx-comma-text.mjs` on the topic, `NmfFigures.jsx` and `NmfLabs.jsx` reports nothing.
- **Recomputed numbers:** initial loss 17.06; H⁽¹⁾ (2.075472, .408163, 2.470588); W⁽¹⁾ (.826888, .393655, 1.212145); loss after one sweep .0394474; KL/IS .613706/.193147/.093796/.004401; midpoint (1.5,.75) → product 1.125, loss .0078125; dense sweep cost 107,776 with factor storage 1,952; practice 2 loss .1 and practice 6 .6328125. All agree.
- **Not counted (shared follow-ups):** MathBlock display equations panning at 390 (14 KaTeX displays) and the LessonTable 40rem threshold.

## Material findings
1. [E] The page overflows at 390, with cut-off controls and drawing cells.
   - **Overflow:** `scrollWidth` is 427 against a 390 viewport.
   - **Cut Reset buttons:** the investigation headers put the title and Reset side by side. The "Step one alternating update" Reset reaches x=402, and the digit-contribution Reset 396 (`update-lab-reset-clipped-390-32px.png`).
   - **Cut drawing cells:** the nonnegative-rank support figure ("Four marked positive cells…") has `nm-matrix` grids reaching x=427. Its last-column cells ("1", "B", "0") are cut off by the hidden body overflow (`textclip.cjs`: six matrix-cell words past the viewport).

   Fix: stack the investigation header below 40em, and recompose the 4×4 support grids (smaller cell min-width, or one grid per row with the pair table beside it).
2. [E] Tables scroll sideways at every width: 15 `nm-table-scroll` tables at 1280 and 25 at 390. Examples:
   - "What each column of the CSV is used for", 1391/745 at 1280;
   - "Each component's contribution to this image", 1386/745;
   - "All 64 values for the observed, reconstructed and residual panels", 1235/745;
   - "Every fitted contribution on this image", 1194/692;
   - "What two different procedures do with the same fixed W", 1158/745;
   - "One absolute overestimate of 2…", 1142/745;
   - "Each residual cell…", 1029/745;
   - "The same multiplication as a table…", 908/745.

   Fix: wrap or transpose them, and replace the 64-value dumps with the image panels plus a compact selected-pixel readout.
3. [C] Every investigation breaks the section's lab contract.
   - **Card frames and lab headings:** each lab is a bordered, filled `nm-investigation` card with its own h3 heading, question box and note, so it reads as a separate panel rather than part of the text.
   - **Too many controls and a commit step:**
     - the mixture lab has 2 amount fields, 6 pattern cells, a 3-way radio, 5 preset buttons and "Save current mixture as reference";
     - the update lab has 9 X fields, 6 initial-H fields, 4 presets and an "Apply setup and restart" step, then Update H, Update W, Back and Reset;
     - the digit lab has a 60-option select plus 8 component toggles and a 64-pixel grid (73 buttons).

     The vocabulary asks for one to three already-taught quantities under the visual, and no preset wall.
   - **Distance from the drawings:** most controls are more than one screen from what they change (`control-distance.txt`):

     | Lab | Width | Controls over one screen | Worst gap |
     | --- | --- | --- | --- |
     | Mixture | 390 | 17 of 21 | 6307 px |
     | Mixture | 1280 | 13 of 21 | 2572 px |
     | Update | 390 | 26 of 30 | 6528 px |
     | Update | 1280 | 18 of 30 | 3755 px |
     | Digit contribution | 390 | 9 of 73 | 2787 px ("Reserved image" select) |
     | Digit contribution | 1280 | 2 of 73 | 1337 px |

   Fix: the revision-4 runtime replaces these with local investigations. Until it is integrated, split each lab into a drawing with one or two controls directly beneath it.
4. [C] Green decoration. `nmf-labs.css` paints sage green #8eb9a5/#a5c7b5 on:
   - the fit/transform dataflow arrows (`.nm-flow` stroke);
   - the first-pass route rule (`.nm-route`);
   - verdict borders and the selected-pixel ring;
   - focus rings.

   Panel borders and fills use green-grey #2b332f/#121816. The theme is charcoal and amber, and green/olive decoration is rejected. Fix: use neutral/amber for these roles.
5. [B] Author/process language reaches learners:
   - "The bounded author calculation executed these updates with NumPy 2.3.5" (§3);
   - "The author calculation executed the same data, split, fits…" (§5);
   - "This program was declared unexecuted in the content phase; it has since been run under the same NumPy … and the output above is that run rather than an expectation" (§8);
   - "inspected as version 1.9.1" and "The linked papers and substantive documentation were read for this lesson" (Sources).

   Fix: state the versions and what the run shows, without the authoring history.
6. [D] Two of 8 practice answers are on the page or reachable in a lab.
   - **Task 7** (gain ×3 → Frobenius ×9, KL ×3, IS unchanged): §2 states the general rule, "scaling both x and y by c>0 scales squared loss by c², KL by c, and leaves IS unchanged".
   - **Task 4** (remove the largest contributor from a held-out image and report the before/after MSE): the digit-contribution investigation computes exactly this for all 60 reserved images, and the hint says so ("The investigation in section 5 does exactly this for any of the 60 reserved images").

   Fix: ask task 7 with an additive offset or a different loss pair. Make task 4 require a quantity the lab does not show (a reoptimized activation, or a different component-ranking rule).

## Diagram and illustration gaps
These apply to the rendered page; the revision-4 contracts already specify drawings for them.
1. **Separability / anchor geometry** (§7) is prose only, with the points [1,0], [0,1], [.25,.75], [.6,.4] listed. Draw the normalized simplex segment with the two anchor rows as endpoints, the mixtures as interior points labelled by their weights, and a dashed wider enclosing segment when the anchors are removed.
2. **Loss comparison** (§2) is a two-row table. Plot ½(x−y)², generalized KL and IS against y for x=2 and x=20 on a shared, labelled axis, marking the +2 overestimate on each curve.
3. **NNDSVD initialization and solver choices** (§6) are prose only. Draw one signed singular-vector outer product split into positive and negative parts, the kept positive rectangle, and the zero cells filled differently by `nndsvd`, `nndsvda` and `nndsvdar`.
4. **Online sufficient statistics** (§8) are prose only. Draw the batch stream with the accumulating k×k and d×k statistic boxes and the scalar example (5, 10 → 14, 28 → pattern value 2).
5. **Words example** (§8): draw the four-word vocabulary bars for the two component rows and the reconstructed document [6,4,1,4].

## Minor findings
1. The §3 Checkpoint's answer (H₁₁ starting at 3 → 30/13) is also a one-click preset in the update lab ("Start H₁₁ at 3 instead of 1").
2. "Exact-fit null" preset labels make the rendered-text scan report a literal "null". It is a label, but "exact-fit case" would read more plainly.
3. `nm-cells` use `font: .78rem/1.3 var(--font-mono, monospace)`. If `--font-mono` is undefined in a context, the bare `monospace` fallback ignores the reader's text size.
4. The fit/transform figure's dataflow labels ("H · 8 × 64", "fit", "transform", "W") sit inside the bounding boxes of the green flow paths; confirm in the integrated version that no stroke runs through them.

## Verified clean
- Computed html font 32px at all widths; no console errors; no raw TeX in learner text; no literal undefined/NaN/Infinity in 247 swept lab states.
- No letter/digit run-ons (`runon.py`).
- The comma-expression scan is clean.
- The recomputed numbers above agree with the page.

## Corrections

Fixer pass, 2026-12-01. The topic was unfinished, so the outstanding phase came first: the private revision-4 reader under `runtime-preview/consolidated-review-correction/` is now the served lesson. It is used with its two later native corrections, `root-native-review/readability-correction/SavedDataFigures.jsx` and `root-native-review/control-and-caption-correction/IdentifiabilityFigures.jsx`. The findings below were then applied to the integrated page. Evidence is in the scratchpad folder `nmf/final/` (survey, textclip, ctrldiff, lab-state sweep, leak and minfont results) and in the check scripts kept here (`lab-states.cjs`, `practice-leak-check.mjs`, `practice-needles.json`).

### Integration
- `src/learn/data/topics/non-negative-matrix-factorization-nmf.jsx` is the revision-4 lesson body: 19 sections, 66 drawings through `NmfFigure`, 24 practice tasks and a file index.
- Its figure modules, model, saved data, file-index data and stylesheet now live in `src/learn/components/lesson-labs/nmf-reading-flow/`.
- The 41 programme, output and data files moved from the private middleware URL `/learn-assets/nmf-private/` to `public/learn-assets/nmf-reading-flow/`.
- `nmf_multiplicative.stdout.txt` was replaced by a fresh run of the current program (`python -B nmf_multiplicative.py`). The lines are identical and now cover the Frobenius and positive-KL parts together.
- The three `*.retained.stdout.txt` outputs were renamed `*.stdout.txt`.
- Retired: `lesson-labs/NmfFigures.jsx`, `NmfLabs.jsx`, `NmfShared.jsx` and `nmf-labs.css`. Nothing imports them, and byte-identical copies remain under `classical-ml-reading-flow/non-negative-matrix-factorization-nmf/preserved/`.
- Kept: `src/learn/data/nmf-models.js`, `nmf-data.js` and `nmf-examples.js`, because `scripts/verify-nmf-*` still import them. Those verifiers check the retired page and list the deleted component paths, so they should be retired by whoever owns `scripts/`.

### Material findings
1. **Overflow at 390.** Fixed on the new page.
   - `scrollWidth` equals the viewport at 390, 768 and 1280 with a 32 px font, and `textclip.cjs` finds 0 clipped words at all three widths.
   - The revision-4 page has no card headers, so no Reset sits beside a title.
   - Its arrays use a topic-owned fit-or-stack table: cells wrap, then each row becomes a labelled card.
   - A long code filename in the stacked file table overflowed by 18 px at 390; code inside table cells now wraps.
2. **Scrolling tables.** Fixed.
   - `Matrix`, `Table` (the lesson's `NeuralTable`) and `DotProduct` no longer scroll sideways. They wrap and then fall back to cards (`useFitTable` in `Drawing.jsx`).
   - Tables longer than 12 rows show 8 rows with a row count and a show-all button.
   - In D46, the 8×64 stored H and the 2×64 reserved pixel rows show 8 columns with a "Show all 64 columns" button.
   - Only the KaTeX display wrappers (the known shared MathBlock follow-up) and code blocks still scroll.
3. **Lab contract.** Fixed by the integration plus reordering.
   - Every lab sits inline in the reading flow with one to three controls, plus Step/Back/Reset where a process is traced. There are no cards, preset walls or apply steps.
   - Static drawings that sat between a live drawing and its controls were moved below the readout: D36, D38, D39, D40, D43, D51, D55, D58 and D62.
   - D43 and D45 use a compact image mode with one shared instruction line after the readout. Their select boxes now share a row.
   - `ctrldiffg.cjs` operated all 86 controls and diffed every drawing. Result: **0 controls more than one screen from the drawing they change, at 390 and at 1280.**
   - The 8 "changed no drawing" rows are explained. Back is disabled in the start state (D18, D20, D25, D55). Moving D29's Δ0 from 1 to −1 leaves |Δ0−Δ1| unchanged. Moving D30's β from 0 to 3 leaves γ = 1/2 unchanged.
4. **Green decoration.** Fixed. The revision-4 palette is blue, rose, cyan, violet and peach, with amber focus, on charcoal. A hex scan of the topic files finds no green or olive.
5. **Process language.** Fixed. About 210 phrase rewrites in the lesson and about 90 in figure labels and captions removed authoring and revision wording:
   - "recorded", "original … preserved rather than rerun", "newly executed", "supplied", "retained stream", "historical … run", "bounded", "witness" and "literal";
   - figure IDs (D25, D34, D36) used in prose;
   - "Those owners explain …".

   The version sentence now reads "The outputs below come from Python 3.12.14, NumPy 2.3.5, SciPy 1.18.1 and scikit-learn 1.9.1". A rendered-text scan leaves only subject uses: "earlier coordinates", "unchanged" for an invariance, retention ρ in streaming, and "retained fitted state" for a snapshot lifetime.
6. **Practice answers reachable.** Fixed. All 24 tasks were checked against the body (practice removed) and against 1,150 reachable lab states. The states came from sweeping every range and select over its full range in combination, plus every Step chain. 17 tasks leaked and were rewritten with new objects. Their answers were recomputed with Python, NumPy, SciPy and scikit-learn, and with `nmf_saved_digits.py` for D:
   - **D:** reserved source 132, which no figure shows. Its largest total contribution is C3 and its largest coefficient C7. The MSE goes from .025161137 to .058422135, and removing zero-amount C1, C5 or C8 changes nothing.
   - **G:** a common additive offset instead of a gain. Half-square stays 2, KL goes from .355306 to .261830, and IS from .063528 to .034400.
   - **I:** x = [3,6,7]; the exact amounts are [7/3, 16/3].
   - **J:** patterns [1,0] and [2,1] with query [1,2].
   - **K:** pattern [1,2] with row [3,0].
   - **L:** endpoints (1,3) and (3,1).
   - **M:** dictionary [[2,1,1],[0,1,2]], feasible only for t ≤ 1/2.
   - **N:** a weighted four-cycle with rank 3 and nonnegative rank 4.
   - **P:** σ = 10 with v = [5/13, −12/13].
   - **Q:** f = (z−3)² with a = 1.
   - **R:** swapped alphas, where the penalty falls from 6.6 to 6.3.
   - **S:** new IDs; the selection is (8,12).
   - **T:** a new lake/river/stone corpus with IDF [1.693147, 1, 1.693147].
   - **U:** H[C1,F2] is changed instead, with an NNLS boundary step for row 2.
   - **V:** a three-row dictionary, so an empty query has shape (0,3).
   - **W:** predicted rate 0.7.
   - **X:** new vectors and the spectra [2,±1].

   A, B, C, E, F, H and O did not leak and were kept. The final run uses 104 distinctive needles and finds **0 hits**. Short generic tokens that matched unrelated values, such as "[2,1]" and "0.7", were dropped from the needle list after their contexts were inspected.

### Diagram gaps
All five are drawn in the integrated page:
- separability and anchor geometry: D53–D56;
- the loss comparison: D12;
- the NNDSVD signed outer product, sign pairs and zero fills: D31–D34;
- online sufficient statistics: D60–D63;
- word patterns: D57 and D58.

D46 had the "fixed-size text" watch. It was recomposed from a 760-unit horizontal SVG inside a sideways scroller into a vertical 360-unit dataflow with no scroller. Each held X enters its transform from the left and the stored H enters from above. Its fixed-size SVG labels measure 12.6 px at 390 and 25 px at 768 (32 px font): above the 12 px bar but the smallest on the page (`final/minfont.txt`). Screenshot: `integrated-D46-390-32px.png`.

### Minor findings
1. The preset that leaked the H₁₁ checkpoint no longer exists, and the leak scan covers the whole body.
2. "null" and "undefined" wording: D53's "undefined direction" now reads "it has no direction". The remaining "null case" and "undefined quality" are mathematical statements. The D37 "NaN" cell is the nonfinite candidate being refused.
3. Topic cell text uses rem sizes, and no topic rule uses a bare `monospace` font shorthand.
4. Labels against strokes: the D46 labels sit in boxes clear of the arrows. Two overlaps found on the new page were fixed by placing the labels on opposite sides: D13/D15 ("fit" and "q") and D16 ("now" and "min"). The label-overlap, outside-mark, nonfinite-word and overflow checks across all lab states report 0 problems.

### Other fixes on the integrated page
- About 190 letter/number run-ons left in the private source were spaced, for example "Source242", "half-loss0", "slope−2" and "k8/seed19".
- Raw subscripts in prose (X_ij, W_ic, X_t and others) render as real subscripts, and the exponents in the β table as superscripts. Formulas in inline code, such as `W_ic * sum_j H_cj`, stay code.
- Absolute `https://ronak.sh/learn/...` links are now site-relative.
- Text uses `overflow-wrap: break-word` instead of `anywhere`.
- The comma-text scan is clean on every changed .jsx file.
- Smallest rendered label at 390 and 768 with a 32 px font: no label is below 12 px. The page minimum is 12.6 px (D46 at 390); the next smallest is 17.5 px.
- Further fixes: true mid-word breaks found by `wordbreak.cjs` ("Heuristic" in a bar label; long raw numbers in D49) were fixed by a content-width label column and rounding. The remaining wordbreak hits are breaks at hyphens, dashes or operators inside compounds and formulas. `boxedge.cjs` reports no text crossing box edges.
- SVG text has a background-coloured halo, and `Point` labels now sit away from the segments near the right and bottom edges.

### Still open
- `arrowtext.cjs` still reports 17 label/stroke contacts in D28, D30, D31, D32, D36, D38, D51 and D55 (down from 24). Most are leader lines ending at their own labels (D28, D30) or curves passing under short point labels; D51's '0' sits under its intended forbidden-zero cross. The halo keeps these labels readable, but each label has not been moved clear of every line. Screenshots: `nmf/final/arrowtext2/`.
- Shared follow-ups, not fixed here: MathBlock display equations still scroll inside their wrapper at narrow widths, and the shared code blocks scroll.
- The old `scripts/verify-nmf-*` verifiers need retiring (see Integration).
- Independent whole-page acceptance has not been done; implementation stays in progress.

### Corrections (labels)

This replaces the "Still open" label item above: no stroke touches any label at any measured width or lab state.

- **Label placement.** Topic plots now place every movable label (`Label` / `Point` text, in `Drawing.jsx`) after each render, beside its anchor. The chosen position is the first nearby one where no sampled stroke (with stroke width and an allowance for arrowheads), no other label and no edge of the drawing meets the label box. So labels stay clear in every lab state as well as the default.
- **Leader lines removed.** Leaders in D28, D30, D31, D36 and D56 that ended inside or near their labels were removed. Each label now sits next to the point or segment it names, so a leader no longer runs into its own label.
- **Point and curve labels.** Labels on curves and arrows (D13/D15 "q"/"fit", D16 "now"/"min", D19, D30 "touch 4" and "arg" labels, D32, D38 "best", D55, D59) now sit beside the stroke.
- **D51 forbidden-zero mark.** The full cross through each forbidden-zero cell is now four short corner ticks, so the "0" glyph is clear.
- **Check.** The reviewer's `labelcheck.cjs`, adapted to this page (copy kept here), tests stroke-through-label (thin glyphs, stroke width and arrowheads), label overlap, size and edge. It covered the whole page (91 SVGs, 487 labels) at default, and all 38 labs through select options, slider ends, all-max/all-min combinations and Step/Reset chains. Result: **0 issues at 390, 768 and 1280** (32 px font), with no console errors. Page width still equals the viewport at 390.
- The `scripts/verify-nmf-*` files are left as a shared follow-up, as the coordinator directed.

## Closure

Closure reviewer, 2026-12-01. Independent. Served build: http://localhost:4796 (dist-review30, built 23:24, after the last source edit at 23:13). Edge profile with `default_font_size` 32; computed `html` is 32px at 390, 768 and 1280. Evidence is in the scratchpad folder `closure/nmf/final/`.

Verdict: **not closed: 3 material items remain.** The integration is real and most of the old failures are gone. The remaining items are small, local edits.

### Material
1. **Revision words attached to programmes, outputs and files.** The bar explicitly includes "new". These all describe when a programme or output was written, not what it does:
   - **Page text:**
     - §8 "the new general-beta implementation";
     - §9 "The new code owns the sign split…";
     - §10 "This exact excerpt comes from the complete earlier program";
     - §13 "in this new execution", "The shown new result used Python 3.12.14…", and the figure labels "New predeclared six-coordinate comparison" (four labels);
     - §16 "Here is the complete new file" and "checks the new demonstration is 3×3";
     - §17 "the full output of the new two-arrival demonstration";
     - §18 "Here is its full new finite output".
   - **File index ("Teaching and execution role" column):**
     - "new foundation program/output" (nmf_arrays.py);
     - "complete new algorithm/output" (nmf_beta_mm.py);
     - "new changed-input lifecycle example" (ordinary_nmf_lifecycle.py).
   - **Linked public files** (`public/learn-assets/nmf-reading-flow/`):
     - `nmf_digit_comparison.py` has the docstring "A NEW predeclared rank-six study, separate from recorded rank-eight results", the error "The exact historical reserved source-ID order must be retained" and the printed role "new predeclared … not recovered historical PCA8 factors". That role also appears in its `.stdout.txt`.
     - `nmf_online.py` and its stdout: "New two-arrival streaming demonstration, no historical campaign replay".
     - `nmf_axis_phase.py` and its stdout: "New exact anatomy only…".
     - `nmf_text_spectra.py` and its stdout: "New tiny TF-IDF/Frobenius study, separate from original five-document count/KL run".
     - `nmf_saved_digits.py`: docstring "recorded digit factors"; errors "Recorded input identity differs", "Expected the recorded eight-component inspection model" and "Recorded CSV"; printed key `recorded_model`.
     - `ordinary_nmf_lifecycle.py`: comment "New constructed inputs, distinct from the earlier coordinate main"; printed key `new_lifecycle_checks`.

   Fix: say what each programme does, for example "the general-beta implementation", "Here is the complete file", "the two-arrival demonstration" and "the saved digit factors". Then rerun the programmes whose printed text changes and replace their `.stdout.txt` files, keeping page excerpts identical to the files.
2. **Letter/digit run-ons remain in rendered readouts and captions.**
   - D12 readout "At y1: … At y3:" (`ArrayFigures.jsx:53`);
   - D53 readout "At a0 the point…" (`IdentifiabilityFigures.jsx:28`);
   - D63 readout "At h1 both coincide" (`TransferFigures.jsx:58`);
   - D47 "Direct mark identities: ○ k1/seed7; ◇ k1/seed19 … k16/seed19" (`SavedDataFigures.jsx:148`). The Corrections say this pattern was spaced, but this template still produces it.
   - Also the letter/brace run-on "u row set{0,2}" / "v column set{1,3}" in the D51 row labels (`IdentifiabilityFigures.jsx:20`).

   Fix: "At y = 1", "a = 0", "h = 1", "k = 1, seed 7", "u row set {0, 2}".
3. **D36: the slider is about four screens from the drawings it exists to change.**
   - "Initial C0 amount" sits under the MU readout table. It also redraws the two "Simultaneous MU" gradient-direction plots and the MU addend table.
   - Those sit below the two static cyclic-CD plots and the 673 px CD addend table: 3,463 px below the control at 390 (4 screens) and about 4,660 px at 1280.
   - The Corrections list D36 among the figures whose statics were moved below the readout, but here the static CD block still sits between the control and the live MU plots.
   - The fixer's metric (`ctrldiffg.cjs`, nearest changed drawing) passes because the MU amount table above the slider changes.

   Fix: put the static CD plots and table before the live block, or after the MU plots, so that the MU plots sit directly above or below the slider.

### Minor
- **Controls far from some of the drawings they change** (`ctrl.cjs`, which measures the farthest changed drawing in the same figure). The nearest changed drawing is within one screen for all 86 controls at 390 and 1280: 0 over, matching the Corrections. But 44 controls at 390 and 35 at 1280 also change a drawing more than one screen away (`ctrl-390.out`, `ctrl-1280.out`). Most are long derivation chains whose upper tables update:
  - D20/D25 Step changes tables up to 4–5k px above;
  - D33, D34, D40 and D62 change tables 2.6–3.4k px above;
  - D12, D07, D50, D53 and D56 stack 2–3 square plots of 714 px at 1280, so the top plot is 1.3–2 screens from the slider.

  Consider smaller side-by-side plots at wide widths, or a repeated compact readout.
- **D53:** the static "all-zero row" table sits between the live plots and the slider.
- **D46** is legible at 390. Its labels measure 12.6 px, the page minimum, so it passes the 12 px bar. It does not scale with the reader's 32 px font (25 px at 768, 27.4 px at 1280). Keep it on watch (`shot-D46-390-crop.png`).
- **Shared follow-ups, not topic defects:**
  - KaTeX displays (`.neural-equation`) scroll at 390 (52), 768 (9) and 1280 (6), and 5 code `pre` blocks scroll;
  - green is used only by the shared site chrome (the "Published" status badge and the `reader-complete` button);
  - the `scripts/verify-nmf-*` files still need retiring.

### Checked and closed
- **Old failures.** All are gone:
  - Width: `scrollWidth` equals the viewport at 390, 768 and 1280, and no topic element extends past the viewport.
  - No table or drawing scrolls sideways. The only scrollers are the KaTeX displays and code blocks (`survey-*.json`).
  - `textclip.cjs` finds 0 clipped words at all three widths. Visually hidden stacked-table headers and `nmf-sr-only` text are excluded by design.
  - There are no card labs, preset walls or apply steps: 38 inline labs with 1–3 controls plus Step/Back/Reset.
  - A topic colour scan (computed styles and source hex) finds no green or olive, and the old sage arrows and rings are gone.
  - The old author-calculation wording is gone. See material item 1 for the remaining revision words.
  - Practice tasks 4 and 7 were replaced.
- **Labels.** The adapted `labelcheck.cjs` ran on 4796 at 390, 768 and 1280: 91 SVGs and 487 labels on the page, then 38 labs, 244 states each, including slider ends, all-max/all-min combinations, select options and Step chains. It found **0 issues** (stroke through label, overlap, outside the drawing, size under 12 px, literal words) and no console errors (`labelcheck-*.txt`). The screenshots below show labels placed beside their points:
  - D28 with a at its maximum;
  - D30 with β at its maximum;
  - D13 at its maximum query;
  - D55 after three Steps;
  - D51, where the forbidden-zero corner ticks leave the "0" glyph clear (`shot-*-crop.png`, `shot-D51-1280.png`).
- **Practice.**
  - `lab-states.cjs` at 390 found 1,213 distinct states in 39 figures, with 0 problems and 0 errors.
  - `practice-leak-check.mjs` with the fixer's 104 needles reports 0 hits.
  - 20 extra independent needles hit only unrelated coincidences: "1.4" inside 1.422005×10⁻¹⁴, "9/2" inside 11733/2, and others. Source 132 appears only as an ID in D46's order list.
  - The needles were also searched in all 40 public programme and output files. The only hit is an unrelated −0.0635285 in the digit-comparison output.
  - I read every solution, A–X. Recomputed with Python: G (.355306/.261830, .063528/.034400), I ([4.5,4.25], 4.1875, exact [7/3,16/3], 2/3), J (NNLS [0,.8], half-loss .9, clipped 4.5), P (.107692/.886154 → 8.861538; tie 60/169 → 3.550296), Q (7/3; 4/9 ≤ 4/3 ≤ 4), T (IDF [1.693147,1,1.693147]), U, X and D. For D, `describe_saved_row(saved, 132)` gives C3 as the largest total (5.781896), C7 as the largest coefficient, and C1/C5/C8 at zero. All agree.
- **Programmes.**
  - `python -B nmf_step.py`, `nmf_anchors.py` and `nmf_text_spectra.py` reproduce their `.stdout.txt` exactly; `nmf_step` differs only in the final newline.
  - All 38 linked `/learn-assets/nmf-reading-flow/` URLs return 200 with file content, not the HTML fallback. They include the 19 `*.stdout.txt` files, among them the renamed ones.
- **Diagram gaps.** All five are drawn: anchors D53–D56, loss curves D12, NNDSVD D31–D34, online statistics D60–D63, and words D57–D58.
- **Text checks.**
  - The comma-text scan is clean on the topic file and all `nmf-reading-flow/*.jsx` files.
  - There is no raw TeX, `^{` or `_{`.
  - "undefined", "NaN" and "null" occur only as explained mathematics or a refused candidate.
  - There are no D-numbers or internal IDs in learner text.
  - The page has 19 sections plus the file index, and 66 figures.

Evidence (scratchpad `closure/nmf/`):
- Scripts: `survey.cjs`, `textclip.cjs`, `ctrl.cjs`, `ctrlwhat.cjs`, `shot.cjs`, `labelcheck.cjs`, `lab-states.cjs`, `extra-needles.json`.
- Results in `final/`: `survey-{390,768,1280}.json`, `text-390.txt`, `textclip-*.json`, `ctrl-*.json/.out`, `ctrlwhat-1280.txt`, `labelcheck-*.txt/.json`, `states-390.json`, `practice.txt`, `assetlinks.txt`, `shot-*.png`.

### Corrections (closure round 2)

1. **Revision words attached to programmes, outputs and files.** Fixed.
   - **Page text**, replaced with descriptions of what each programme does:
     - §8 "the general-beta implementation";
     - §9 "This code handles the sign split…";
     - §10 "the complete program in section 6", "That section's program contains…", "the other examples";
     - §13 "the six-coordinate comparison", "The result shown used…", "in this run", the table header "Predeclared six-coordinate comparison", "the six-coordinate images as evidence for the eight-coordinate numbers", "runs only the NMF6/PCA6 study" and "another environment … another training result";
     - §16 "Here is the complete file" and "checks that the demonstration table is 3×3";
     - §17 "the two-arrival demonstration";
     - §18 "its full finite output";
     - §6 "beside nmf_arrays.py";
     - "without presenting one demonstration as an independent experiment".
   - **File-index roles:** "foundation program and output", "complete algorithm and output" and "changed-input lifecycle example".
   - **Public files:**
     - `nmf_digit_comparison.py`: docstring, source-ID error and printed role, which now reads "predeclared rank 6, seed 23 controlled comparison; PCA8 factors were never saved";
     - `nmf_online.py`: docstrings and scope "Two-arrival streaming demonstration on constructed rows";
     - `nmf_axis_phase.py`: scope;
     - `nmf_text_spectra.py`: scope;
     - `nmf_saved_digits.py`: docstring, every "Recorded" error, and the key `saved_model`;
     - `ordinary_nmf_lifecycle.py`: comment, docstring, and the key `lifecycle_checks`;
     - `nmf_initialization.py` and `nmf_anchors.py`: docstrings and comments;
     - the provenance notes ("The saved fits use…", "a constructed teaching fixture").
   - **Rerun:** `nmf_axis_phase`, `nmf_saved_digits`, `ordinary_nmf_lifecycle`, `nmf_online` and `nmf_text_spectra` were rerun with `python -B`. Each new stdout differs from the previous file only in the edited line, so it replaced the `.stdout.txt` (`lifecycle-main.stdout.txt` for the lifecycle). `nmf_digit_comparison.py` was rerun too, but the local NumPy 2.4.4 / scikit-learn 1.7.2 changes its fitted numbers and printed versions. Its stdout therefore keeps the stated Python 3.12.14 / NumPy 2.3.5 / scikit-learn 1.9.1 run, with only the printed role line replaced by the program's new literal string.
   - **Scans:**
     - Rendered text: no hits for new, original, earlier, historical, recorded, retained or supplied attached to a programme, run, file or output. The remaining hits are "new code" for a fresh encoding, "new row" and "H-first/new-H", which are algorithm terms. "projected" occurs only as "projected gradient".
     - Public `.py`, `.md` and `.txt` files: only algorithm uses ("new H", "fresh earlier columns", the `new` variable in `nmf_words.py`) and "original collectors / original loader index" in the dataset provenance.
2. **Letter/digit run-ons.** Fixed: D12 "At y = 1 / At y = 3 / zero at y = 2", D53 "At a = 0", D63 "At h = 1", D47 "○ k = 1, seed 7; … ◇ k = 16, seed 19", D51 "u row set {0, 2}" and "v column set {1, 3}". Also D49 "Row 4, column 3", and row₀…row₃ in the rank argument and practice N. A scan of every lab-state readout and of the body finds only component and feature IDs (C0, F35, H0, …).
3. **D36.** Fixed. The live Simultaneous MU lane (both gradient plots and the MU addend table) now sits directly under the slider and readout. The static cyclic-CD lane follows it. Its slider is 201 px from the nearest changed drawing at 390.

### Minor
- **Distance to the farthest changed drawing** (`ctrl.cjs`). Results went from 44 to 43 controls over a screen at 390 and from 35 to 26 at 1280.
  - Changes:
    - plot panels now sit side by side whenever they fit: flex basis 11rem, stacking only below 24rem (the old 44rem rule stacked every panel at a 32 px font, even at 1280);
    - compact live readouts right under the controls repeat the current step: D20 and D25 current W/H, D33 norm products, D34 current and one-step W, D40 local G/p, D62 new A/B;
    - D43's saved-amount bars moved under the readout.
  - The nearest changed drawing is within one screen for all 86 controls at 390 and 1280 (`ctrldiffg.cjs`).
  - The remaining far drawings are the upper steps of long derivation chains. They are still on the page, and each now has its current-state readout under the controls.
- **D53.** The static all-zero row table moved below the readout.
- **D46.** The vertical dataflow was recomposed on a 312-unit viewBox with 14-unit text. Its smallest label at 390 rises from 12.6 px to 15.7 px and grows with the column (about 33 px at 1280). An SVG that must fit a 350 px column cannot follow the reader's font size beyond that.
- Prose no longer says left/right for panels that stack: "first/last table", "first lane", "first plot / second plot".

### Verification on the rebuilt page (port 7018, 32 px font)
- `labelcheck.cjs`: 0 issues at 390, 768 and 1280. That is 91 SVGs and 487 labels, plus 38 labs at defaults, slider ends, all-max/all-min combinations, select options and Step chains, with no console errors.
- `ctrldiffg.cjs`: 0 controls with their nearest changed drawing over one screen at 390 or 1280.
- `lab-states.cjs` at 390: 0 problems. The practice leak check finds 0 of 104 needles.
- Page width equals the viewport at 390, 768 and 1280.
- `textclip.cjs`: the only words flagged are the 170 in the visually hidden `nmf-sr-only` image instructions (screen-reader text by design). No visible text is clipped.
- No label is under 12 px at 390.
- The comma-text scan is clean.
- **Digit-comparison output (follow-up).** The patched stdout is gone; every shown output is now a verbatim run.
  - **New output:** `nmf_digit_comparison.stdout.txt` is the real stdout of `python -B nmf_digit_comparison.py` with Python 3.12.8, NumPy 2.4.4 and scikit-learn 1.7.2.
  - **Saved data:** the lesson's `comparison` data in `saved-data.js` was rebuilt from that output, so the D48 images, the row MSEs computed from those arrays, the testMSE table and the prediction ranges all come from it.
  - **What changed:** compared with the previous output, all NMF values, iterations and the mean baseline are identical. Some PCA6 values differ only in their last floating-point digit (at most 2.2×10⁻¹⁶).
  - **Quoted numbers:** the three full-precision values the reserved-comparison table quotes were updated: 0.024163720237043145, 0.02194862078706403 and 0.02419786289557752. Every rounded quotation (for example 0.024164) is unchanged.
  - **Version statements:**
    - A sentence by the output now says it was printed with Python 3.12.8, NumPy 2.4.4 and scikit-learn 1.7.2.
    - The file-index version sentence names this one exception.
    - The NMF topic has no requirements pin file.
  - **Other reruns:** a byte comparison, ignoring CRLF, confirms that the stdout files of `nmf_axis_phase`, `nmf_saved_digits`, `ordinary_nmf_lifecycle` (`lifecycle-main`), `nmf_online`, `nmf_text_spectra` and `nmf_multiplicative` are verbatim reruns.
  - **Checks after rebuilding:**
    - lab-state sweep at 390: 0 problems;
    - practice leak check: 0 of 104 needles in the body and all reachable states. In the new output file the only match is a PCA pixel value, −0.0635285…, which coincides with the rounded IS loss 0.063528 in practice G; it is not a practice answer;
    - page width equals the viewport at 390;
    - the only clipped text is the visually hidden screen-reader text.

### Closure recheck (round 2), 2026-12-02

Closure reviewer, independent. Served build: http://localhost:4796 (dist-review32, built 00:31, after the last source edit at 00:25). Same 32 px Edge profile. Evidence is in the scratchpad folder `closure/nmf/final/`; the round-1 evidence moved to `closure/nmf/final-r1/`.

Verdict: **accept after one one-word fix.** All three round-1 material items are closed. One letter/digit run-on that round 1 missed remains: D42's table label "Magnified C1 address neighbourhood · row 4/column3 is F35=8×4+3" (`SavedDataFigures.jsx:63`). It should read "row 4, column 3". Under the bar this is material, but it is a single label edit. No other re-review is needed once that label renders spaced.

**Round-1 material items**
1. **Revision words: closed.**
   - **Rendered page text, including the file index:** a scan for new, original, earlier, historical, recorded, retained, supplied, witness, projected, newly and fresh, near programme, file, output, run, study or demonstration words, leaves only subject uses:
     - "a new fit" and "new rows we encode";
     - "H-first/new-H";
     - "our earlier dependent-pattern examples" and "earlier sections" (lesson sections);
     - "projected gradient" and "projected-stationarity";
     - "fresh code" (streaming).
   - **Public .py, .md and .txt files:** the same scan leaves only algorithm or provenance uses:
     - "Projected residuals" and "fresh earlier columns";
     - "original collectors / original loader index" and "new-writer evaluation".
   - **Keys:** `saved_model` and `lifecycle_checks` are printed. `recorded_model` and `new_lifecycle_checks` are gone.
2. **Run-ons: closed for D12, D53, D63, D47 and D51.**
   - Rendered: "At y = 1 … At y = 3 … zero at y = 2", "At a = 0", "At h = 1", "k = 1, seed 7", "u row set {0, 2}" and "v column set {1, 3}".
   - The remaining single-letter+digit tokens are deliberate index names in tables: h00, w0, i0/j1/t1, p0/q0/r0, k0/k1, n0/n1, x0/x1, l1/l2 as parameter names, and c3/r3 as image-neighbourhood axes.
   - Exception: D42 "column3", as above.
3. **D36: closed.** The Simultaneous MU lane, with both gradient plots and the MU addend table, now starts directly under the slider readout. At 390 that is about 650 px below the slider, in the same screen (`shot-D36-390-max-crop.png`). The static cyclic-CD lane follows it. The remaining far changes are only the "Old amounts" tables above, which are derivation-chain steps.

**Shown outputs (verbatim runs)**
- Local environment: Python 3.12.8, NumPy 2.4.4, scikit-learn 1.7.2.
- `python -B` was rerun for `nmf_digit_comparison`, `nmf_online`, `nmf_saved_digits` and `ordinary_nmf_lifecycle`. Each matches its `.stdout.txt` byte for byte, ignoring CRLF; the lifecycle output is `lifecycle-main.stdout.txt`.
- The digit-comparison output prints these versions. The page sentence by the output and the file-index exception both name them.
- The three updated full-precision values (0.024163720237043145, 0.02194862078706403 and 0.02419786289557752) appear in the output file and on the page.
- No other stdout file prints versions.

**Minor items**
- **Current-step readouts:** present under the controls.
  - D20/D25 show "Current W · this step" and "Current H · this step" side by side.
  - D33, D34, D40 and D62 each show a compact current-state table. The nearest changed drawing is now 40–476 px away at 390 and 40–222 px at 1280.
  - The farthest-changed counts are 43/86 at 390 and 26/86 at 1280. These are the upper steps of long derivation chains and are accepted as a minor, recorded watch.
- **Side by side:** plots now pair at 1280 (D12, `shot-D12-1280.png`).
  - Cosmetic: D12's third plot, Itakura–Saito, wraps to the full column width, so its scale differs visually from the two small plots above it. A fixed panel basis that keeps all three equal would read better. Not blocking.
- **D53:** the static all-zero table now follows the readout.
- **D46:** the smallest text is 15.7 px at 390 (`survey-390.json`), and it is legible (`shot-D46-390-crop.png`). The page minimum at 768 is 30.4 px and at 1280 17.8 px, both D32 tick labels.

**Regressions: none found.**
- **Width and clipping:** `scrollWidth` equals the viewport at 390, 768 and 1280. No topic element extends past the viewport, and no drawing or table scrolls; only the shared KaTeX displays (52/9/6) and 5 code blocks do. `textclip.cjs` finds 0 clipped visible words at all three widths.
- **Colour and console:** no topic green or olive (only the shared site chrome), and no console errors.
- **Labels:** `labelcheck.cjs` reports 0 issues at 390, 768 and 1280. That covers 91 SVGs and 487 labels, then 38 labs at defaults, slider ends, all-max/all-min combinations, select options and Step chains.
- **Controls:** nearest changed drawing within one screen for all 86 controls at 390 and 1280 (`ctrl-*.out`). The four "changed none" rows are the known D29/D30 invariances.
- **Practice:**
  - `lab-states.cjs` at 390 finds 1,213 states with 0 problems.
  - The leak check finds 0 of 104 needles.
  - My 20 extra needles give only the same unrelated coincidences as round 1.
  - Searching the needles in the public files finds only the unrelated PCA value −0.0635285 in the digit-comparison output.
- **Text:** no raw TeX. "undefined", "NaN" and "null" appear only in explained uses. Left/right wording refers only to matrix corners, SVD directions or arrow directions. The comma-text scan is clean on every topic .jsx file.

### Coordinator follow-up (2026-12-02)

D42's table label in SavedDataFigures.jsx now reads "Magnified C1 address neighbourhood · row 4, column 3 is F35 = 8 × 4 + 3", the run-on the round-2 recheck required. Text-only; no layout change.
