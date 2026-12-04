# Gradient Boosted Trees (XGBoost, LightGBM, CatBoost) — skill-conformance review

Reviewed: 2026-11-28, source as of commit 3f426dcd plus working tree. The lesson files are unmodified in the working tree:
- `src/learn/data/topics/gradient-boosted-trees-xgboost-lightgbm-catboost.jsx`;
- `src/learn/components/lesson-labs/gbt-reading-flow/*` (13 `.jsx` files and `reading-flow.css`).

Reviewer: independent.
Verdict: material improvements

This is a careful, well-drawn lesson. The 50 numbered drawings are real pictures:
- saved trees with a diamond predicate and leaf boxes;
- aligned residual bars;
- derivative and curvature curves;
- prefix scans and histogram bins;
- a missing-value branch;
- level-wise versus best-first frontiers;
- GOSS sampling outcomes;
- EFB offset slots and a conflict graph;
- ordered-prefix histories;
- validation curves with best and stop markers;
- the measured Concrete comparison.

Each sits in the text without card chrome, and its caption follows it. Display equations use `MathBlock`.

Correctness is excellent. Every value I recomputed with Python `-B` agrees:
- the six-row trace (F₁ = 19/3 and 11/3; two-tree 7; SSE 44 → 12 → MSE 2/3);
- the five-row regularized split (−2/3, 1.125, 5/12; gains 2/3, 2.53125, 25/48; net 2.677083; updated scores 2.3 and 2.8375);
- Huber w = −.5;
- the pinball intervals [2, 8] at τ = .8 and [1, 2] at τ = .6;
- the Newton one-tree example (G/H (8, 3) and (−8, 3), leaves ±2, gain 16, scores 4.4/5.6);
- GOSS totals [4, 10, 6, 0, −4, 2] with mean 3, second moment 86/3 and variance 59/3;
- the ordered statistic (.25 and .625) and ordered-prefix M₄ = 43/16;
- gain importances 64/3 and 16/3 (.8/.2);
- PDP 11/3 and 19/3;
- weighted q\* = .5.

The exercise solutions also recompute: 1, 2, 3, 5, 8, 9, 11, 13 and 14.

The problems are layout, practice and wording:
- **Drawings and tables pan sideways.** Over half the drawings and 25 topic tables scroll sideways even at desktop width.
- **Practice is leaked.** Ten of the sixteen exercises reuse a worked body example or a reachable lab state verbatim.
- **Process language reaches learners.** This includes an "original"/"historical" programme archive with known defects linked from the learner page.
- **Text glitches are widespread.** Rendered text has raw subscripts and many missing spaces, including one lab caption that loses its equals signs.

Evidence: rendered page at http://localhost:4796/learn/topic/gradient-boosted-trees-xgboost-lightgbm-catboost. The Edge persistent profile had `default_font_size` 32, and computed `html` was 32px at 1280×900, 390×844 and 768×1024. Scripts are in `scratchpad/review/cml/`.
- **Stats** (`stats.cjs`, the `capture.cjs` scan without screenshots, output in `gbt/cap/report.json` and `gbt/cap/text.txt`):
  - 50 figures and 62 SVGs.
  - No console errors.
  - No page-level overflow at any width.
  - `textwide2.cjs` at 390 with disclosures open found no text past the viewport.
  - The element-screenshot pass was abandoned: element screenshots timed out on this page.
- **Lab sweep** (`lightsweep.cjs ".gbf-figure" 390`; output in `gbt/sweep.out`, `gbt/sweep2.out` and `gbt/sweep2/`):
  - All 50 figure roots and 228 states, covering every select option and every action button. That includes one − and one + step on every numeric field, and "Apply targets together".
  - Limit: the numeric fields carry no `min`/`max` attributes, so they were not driven to the ends of their stated domains (e.g. query −2…8, targets ±30). That coverage remains open for a closure check.
  - No console or page errors.
  - No SVG label overlap.
  - No mark outside its drawing.
  - The only literal values are intended prose: "x is null / NaN" and "identity null".
  - The only issue type is sideways scrolling (finding 1).
  - The Edge renderer crashed twice, after 17 and 13 labs, while scrolling to the next root. The crash did not recur at the same state when that root was swept on its own, so I attribute it to memory use over the long sweep, not to a lesson state.
- **Narrow bar** (`minfont3.cjs`, 390): all 50 figures have a minimum label size of 32 px. None is below 12 px; drawings do not shrink.
- **JSX:** `find-jsx-comma-text.mjs` on the topic and all `gbt-reading-flow` files is clean.
- **Not counted:** shared fixed 12 px code blocks that scroll, the LessonTable stacking, and the two `MathBlock` equation regions that pan at 390 (500 and 680 px in a 350 px column).

## Material findings
1. [E] Drawings and topic tables scroll sideways, including at 1280 px.
   - **Cause.** `Scene` (`gbt-reading-flow/Common.jsx`, `Scene`) sizes each SVG at `width/16` rem with `max-width: none` (`reading-flow.css` `.gbf-scene svg`). With a 32 px default font, every drawing wider than 380 units overflows the 760 px column.
   - **Drawings.** 34 of 62 drawing surfaces scroll at 1280×900. The widest are 1808, 1456, 1240, 1232, 1220 and 1200 px. 39 scroll at 768, and all 62 at 390. Each shows the "↔ Pan this figure…" cue.
   - **Tables.** The topic's own `Table` (`Common.jsx`, with `white-space: nowrap` and `min-width: max-content` in `reading-flow.css`) scrolls in 25 places at 1280. Examples:
     - "Explicit independent production choices": 2157 px;
     - "Actual predeclared workflows; all metrics…": 1537 px;
     - "Exact saved index/count API distinction": 1502 px;
     - "All stable rows: original bins, code and exact decode": 1353 px.

     At 390 there are 36.
   - This is the same pattern as the decision-trees lesson. It breaks "recompose wide multi-panel figures into stacked panels at narrow widths rather than scrolling them" and the module vocabulary's "recompose the figure and labels rather than shrinking an entire SVG".

   Fix:
   - Cap scenes at `max-width: 100%` and choose a label size that keeps labels at 12 px or more at 390.
   - Recompose the wide multi-panel scenes (D26 frontiers, D29/D30 sampling, D36 prefix histories, D43–D45 study) into stacked panels by measured width.
   - Let topic tables wrap: drop `nowrap` and `max-content` on prose columns, or turn wide tables into per-row cards. The 2157 px "production choices" table holds sentences and should wrap.
2. [D] Ten exercises are answered by the body or a reachable lab (failure mode 16):
   - **1.** "x=2.5 after the first half-strength tree": the body says "For x=2.5, F1=5−4/3=11/3" (§1, `:30`).
   - **2.** The same fixture, rate, cut, predictions, MSE 2.25 and equal-x null appear in §2 (`:110`): "Change the targets to [0,0,4,4] at x[1,2,3,4] and use η=.25 …".
   - **4.** Targets [1,1,1,9,9,9] with cuts 2.5/4.5 and "A device that computes these same coarse bins faster still cannot recover the removed cut" are in §5 (`:244`) and D21's coarse/fine toggle.
   - **6.** The identical validation trace [.50,.42,.44,.43,.45], patience 3, "round 2 is selected and round 5 stops" is in §8 (`:406`).
   - **7.** The identical overshoot (score −4, three rows left, λ = 0, η = 1 versus .1) is in §4 (`:210`) and D18.
   - **10.** "(n,1) against (n,) broadcasts to (n,n)" is in §9 (`:456`).
   - **11.** p = .1 and a = 9 give q = .5 in §10 (`:520`). D49's default state prints it, and its caption repeats "At p0.1,a9 it is0.5".
   - **13.** [−4, 0, 7] with δ = 2 ("mean is 1, and both the median and a Huber minimizer are 0") and [−4, 4] with δ = 1 ("every w in [−3,3] has objective 7") are both in §3 (`:148–150`).
   - **15.** The own-flip and earlier-flip results (.25 unchanged, .75) are in §7 (`:362`) and D34's flip toggles. Penalty scaling by c is in §4 (`:218`).
   - **16.** "LightGBM depth 3 has a slightly lower descriptive test RMSE; switching to it … would violate the declared protocol" is in §9 (`:476`).

   Fix: give each exercise a changed case:
   - **1:** a different query and rate.
   - **2:** a five-row target with an odd split.
   - **4:** a different bin layout where one coarse cut still works.
   - **6:** a trace with a tie and patience 2.
   - **7:** a different mixed leaf and score.
   - **10:** a multiclass (n, K) versus (n,) case.
   - **11:** p = .3, a = 4.
   - **13:** five residuals and δ = 1.
   - **15:** row 5's B statistic.
   - **16:** the CatBoost depth-3/4 pair, or a new hypothetical lock.

   Also remove D49's caption sentence, which states exercise 11's answer.
3. [B] Author and process language reaches learners (failure mode 12):
   - the H3 "The complete original three-stump trace" (`:42`);
   - "The five historical standalone examples and their preserved output text are linked at the end of §10" (`:48`);
   - §10's closing paragraph (`:538`). It links five archived programmes, `/learn-assets/gbt-reading-flow/archive/original-program-1…5.py`, and lists their defects: "calls a depth-2 tree a stump, omits an unsplittable-node guard …; The native API examples use the set named test for stopping/selection … the old files show precisely what changed". Learners are handed known-wrong code with a revision changelog.
   - "Compose the efficient published tree" (`:96`);
   - "The new binary program" (`:132`), "the new Newton learner" (`:238`), "the new program" (`:338`), "The new Concrete study" (`:324`, `:388`), "the new squared-loss example" (`:348`) and "The new one-tree … example" (`:228`);
   - table captions beginning "Actual …" or "retained …" ("Actual asymmetric costs at retained demand boundaries", "Original measured wrapper prefix counts versus stored rounds").

   Fix:
   - Name programmes by function.
   - Delete the archive paragraph and its links from the lesson, or move the archive to an author record.
   - Drop "Actual/retained/original/new" from captions.
4. [E] Raw notation and run-together text in the rendered page (failure mode 18; `capture.cjs` raw scan and `gbt/cap/text.txt`).
   - **Underscore notation in prose** (62 rendered `_`):
     - r_i=y_i−F(x_i) (`:54`);
     - f_m(x) (`:40`);
     - ∑_i(r_i−f_i)f_i=0 (`:70`);
     - G_L,H_L and G_R,H_R (`:184`, `:238`);
     - S_L+S_R−S_parent−γ (`:200`);
     - O(d n_v log n_v) (`:108`, `:226`, `:302`);
     - M_k and M_{j−1} (`:378`).
   - **Missing spaces.** About 30 places where a space before a number was lost, for example:
     - "adds.25", "to0", "beyond2", "At2.5", "so3.5" and "encode as[0,2,3,6]";
     - "subset{A,C}", "means.75" and "prefix.25";
     - "groups:274", "rate.05", "accuracy.5012", "threshold.5" and "gains are.8";
     - "rows,10 informative" and "for“NEW”".
   - **One lab caption loses its operators.** D49 reads "At p0.1,a9 it is0.5; a1 is the identity null" (`DiagnosticDrawings.jsx`), which should be "At p=0.1, a=9 it is 0.5; a=1 …".

   Fix:
   - Use `InlineMath` or `<sub>` for subscripts.
   - Restore the spaces (search the source for `[a-z][.][0-9]` and `[a-z][0-9]` after words).
   - Restore the `=` signs in the D49 caption.

## Diagram and illustration gaps
None material. Every blueprint visual is drawn at its point of use: residual stems with additive prediction, gradient/Hessian balance, raw-to-bin routing, growth topology, finite reweighting, ordered-prefix flow and validation curves. Nice-to-have:
1. **One-picture overview of a boosting round** (§4, before D14). Current score F → per-row g, h → split scan on G/H → leaf w\* → F + ηw → next round. The pieces are drawn separately in D14–D20. A compact loop drawing would place the Newton learner in the system before the derivations.
2. **XGBoost / LightGBM / CatBoost side by side** (§9). D37 and the §10 table compare the libraries in text. A three-lane drawing would show one row's route through each: histogram plus missing default; leaf-wise growth with GOSS/EFB; ordered statistic plus symmetric tree. It would make the contrast visual.

## Minor findings
1. [E] The `NeuralTable` `caption` props repeat section headings ("8. Choose a model without peeking at the test", "Answer the opening Concrete Strength question", "10. Diagnose …", "Deeper: reduce worker statistics …"). They do not describe the tables.
2. [C] Every numeric control shows "(min…max)" and a "Current: value" status line under the field. With ± buttons this makes each control three lines tall. In §1, the shared "Reset connected correction state" button resets state that drives three figures (D01–D03). The coupling is explained (`:60`), but the button sits under D01 only.
3. [B] The prerequisites links use `/learn/path/full-curriculum/...?module=classical-machine-learning` while sibling lessons use `/learn/topic/...`. Not wrong, but inconsistent.
4. [C] D26's "hypothetical frontier" gains (10, 6, 2, 5) are labelled hypothetical in prose. The drawing itself should carry "hypothetical gains", so that a reader who skips the prose does not read them as fitted values.

## Verified clean
- No card chrome: figures have no border or banner, and captions follow the drawing. The colour roles are consistent: amber for the active path or focus, blue/violet for trees 1 and 2 and for training/validation. No green/olive.
- No console errors at any width. The only "null"/"NaN" literals are intended prose and labels ("null update", "x is null / NaN", "Dense0 and denseNaN").
- No page overflow. All drawing labels are 32 px at 390.
- `find-jsx-comma-text.mjs` is clean.
- Numbers recomputed with Python `-B` are listed in the opening paragraph.
- The Concrete study is honestly framed: derived composition groups, validation-only selection, a selection lock before test, and LightGBM depth 4 kept despite depth 3's lower test RMSE.

## Corrections

Author fix, 2026-11-28, against this record.

Files changed:
- the topic entry `src/learn/data/topics/gradient-boosted-trees-xgboost-lightgbm-catboost.jsx`;
- `gbt-reading-flow/Common.jsx`, `reading-flow.css`, `Programs.jsx` and every drawing file except `Drawings.jsx`;
- `src/learn/data/gbt-reading-flow-original-examples.json` and `gbt-reading-flow-examples.json` (programme descriptions only);
- deleted `public/learn-assets/gbt-reading-flow/archive/` (ten files).

Evidence in this folder:
- `fix-browser-check.json`;
- `leak-check.py`;
- two screenshots, `fix-frontiers-390-32px.png` and `fix-prefix-histories-390-32px.png`.

All of it comes from a production build of the current source served on a private port. Browser checks used Edge with a persistent profile whose default font size is 32 px (computed `html` 32 px) at 1280×900, 768×1024 and 390×844.

### Material findings

1. **Drawings and tables pan sideways — fixed.**
   - **Cause removed.** `Scene` now renders each SVG at `width: 100%`, with `max-width` equal to its natural rem width, and no longer wraps it in a panning region. The topic `Table` lets cells wrap. When a table's narrowest layout is still wider than the column, it becomes one labelled card per row ("header: value"); a `ResizeObserver` measures this. `nowrap`, `min-width: max-content` and `overflow-wrap: anywhere` are gone.
   - **Recomposed within 424 viewBox units**, so 16-unit labels stay at 13 px or more in the 350 px column:
     - D07 trees;
     - D14 aggregation;
     - D20 prefix scan, now two rows of three cells;
     - D21 bins, a three-column grid;
     - D24 subtraction, with column headers;
     - D25 CSR, stacked;
     - D26 frontiers;
     - D27 symmetric tree;
     - D28 work grids;
     - D31 code ranges;
     - D33 categories, a 2×2 grid with the subset boundary drawn as a horizontal line;
     - D34 permutation, two rows of three;
     - D36 histories, a round × prefix grid with headers;
     - D37 lanes;
     - D38 roles;
     - D39 curves;
     - D40 step predictor;
     - D41 extents;
     - D43;
     - D44;
     - D46;
     - D50 workers, with column headers.

     Panels wrap instead of switching to a column layout, and no prose refers to left or right panels.
   - **Result.**
     - **Scrolling.** At every width, no drawing, table or other region scrolls sideways (code blocks and `MathBlock` equations excluded, as in the review). The page does not overflow and there are no console errors.
     - **Label size.** The smallest SVG label is 13.0 px at 390, 25.7 px at 768 and 27.2 px at 1280. The reviewers' `minfont` script agrees: 50 roots, 0 labels under 12 px.
     - **Collisions.** No label overlaps another label, crosses a drawn line or outline, or lies outside its SVG. The reviewers' `boxedge` script reports no text crossing box edges. The reviewers' `arrowtext` script reports no stroke-through-text hits. Their `wordbreak` script reports only line breaks at a hyphen or en dash in captions and table cells (for example "mean-leaf" or "lightgbm-depth4"). These are ordinary break points, not mid-word breaks; my own check, which allows breaks after - – / only, finds none.
   - **Collisions found and fixed on the way:**
     - D11 residual labels were crossed by a neighbouring stem. Labels now sit beside their circle and switch sides when an earlier stem would cross them.
     - D17's subscripted "S_R" overlapped its value.
     - D15, D16 and D18 axis values touched the axis; they are now right-aligned.
     - D26 "gain 10" crossed its circle; the radius is now 36.
     - D29 and D30 axis titles were clipped at the bottom.
   - **Sweep at 390/32.** 107 states:
     - each numeric field at its new `min` and `max`;
     - every select option;
     - every action button;
     - three extreme target vectors for D04.

     Smallest label across all states: 13.0 px. No overlap, stroke crossing, out-of-SVG mark, scrolling or mid-word break. The only flagged text is D13's intended prose "probability/curvature null". SVG geometry is width-independent, so 768 and 1280 were checked in the default state only.
2. **Practice leaks — fixed with new numbers and new contexts.**
   - **Exercise 1.** A heating stump (t ≤ 18 °C, raw leaves −1.2 and +2.4, intercept 10, η = .3). Predictions are 10.72 and 9.64 at the boundary; the residual against 11.5 is .78.
   - **Exercise 2.** Five rows, y = [1, 1, 1, 6, 6] with η = .4: cut 3.5, MSE from 6 to 2.16. Then a tie x = [1, 2, 3, 3, 5]: best cut 2.5, MSE 322/75.
   - **Exercise 4.** Boundaries 1.5 and 4.5. With targets [2, 2, 2, 2, 7, 7] nothing is lost. With [2, 2, 7, 7, 7, 7] the grid picks 1.5 (SSE 20), the raw scan finds 2.5 (SSE 0), and the learner adds 2.5. The GPU phrasing is removed.
   - **Exercise 6.** Trace [.61, .55, .55, .57, .53, .52] with patience 2. Under strict improvement, prefix 2 is selected and training stops at 4. If ties count as improvements, prefix 6 is selected and patience never triggers.
   - **Exercise 7.** A fraud-flag leaf with labels [0, 0, 0, 1] at logit −3:
     - w ≈ 4.484 and surrogate gain ≈ 1.817;
     - actual loss 3.194 → 5.270 at η = 1, while the quadratic predicts 1.378;
     - 2.564 at η = .2;
     - optimum log(1/3).
   - **Exercise 10.** `proba.argmax(axis=0)` on an (n, 3) matrix. It raises at n = 100 and silently runs at n = 3; the ValueError was run with NumPy 2.4.4.
   - **Exercise 11.** a = 24, the inverse question: p = 1/25 at q = .5, and p = 1/7 for q = .8. a = 24 is outside D49's 0.1–10 range.
   - **Exercise 13.** Residuals [−3, −1, 0, 2, 9]:
     - mean 1.4, median 0;
     - Huber 0 at δ = 1 and 1/3 at δ = 2;
     - replacing 9 by 90 moves only the mean, to 17.6.
   - **Exercise 15.** A new ordered fixture [C, A, C, C, A] with prior .4 and a = 2: .45, unchanged on the own flip, .2 on the row-1 flip. This is not reachable in D34/D35, which use their own fixture and prior .5. The second part now has a leaf (G −6, H 4, λ 2, α 1) whose weight changes when only the loss is scaled (5/6 → 7/6) and returns when λ and α scale as well.
   - **Exercise 16.** A hypothetical batch-grouped study whose plants leak across roles: report the locked 7.5, and group by plant for a new-plant question.
   - **D49 caption.** The sentence giving exercise 11's old answer is replaced by "At a = 1 the transformation returns p".
   - **Checks.**
     - All numbers were recomputed with Python `-B` (Fractions where exact).
     - `leak-check.py` runs on the rendered page text with disclosures open, plus the text of all 107 swept lab states. It passes: 52 phrases, 0 failures.
     - Numeric phrases must not be part of a longer number. ".45" is checked as "= .45" because the §8 trace contains .45 in an unrelated role.
3. **Process language — fixed.**
   - **Archive removed.**
     - The §10 paragraph linking the five archived programmes and listing their defects is deleted, as is the §1 sentence pointing to it.
     - The topic owned `public/learn-assets/gbt-reading-flow/archive/`, which nothing else references, so it is deleted.
     - The history remains in `docs/teaching/archive/gradient-boosted-trees-before-rewrite/` and in Git.
   - **Headings and programmes.**
     - H3 "The complete original three-stump trace" → "Trace three correction stumps"; "efficient published tree" → "efficient tree". H3s carry no anchors.
     - Programme titles "Complete original program", "Saved output from the original declared execution" and "Actual output from the new declared execution" → "Complete program: name.py" and "Saved output".
     - Programme descriptions lose "actual" and "Can the original … be reproduced". Files keep their URLs, including the `original/` folder.
   - **Prose.** "the new binary program", "the new Newton learner", "the new program", "The new Concrete study" (twice), "the new squared-loss example", "The new one-tree … example" and "beside the new script" now name the programme or section.
   - **Captions and labels.**
     - "Actual …", "retained" and "original" are removed from table captions, figure labels and SVG titles. This includes "Original measured wrapper prefix counts…" and "Actual asymmetric costs at retained demand boundaries".
     - The D37 column "new Concrete contract" → "Concrete study setting".
     - D08's "in D04" → "in the residual table above"; the further-learning "with D09" → "the score-vector drawing in §3".
4. **Notation and spacing — fixed.**
   - **Subscripts.**
     - Prose uses Unicode or `<sub>` for rᵢ, fₘ, ∑ᵢ, G/H with L and R, S with L, R and parent, n with v, M with k and M with j−1.
     - Table headers and captions use `<sub>`.
     - SVG labels use words ("left G = …"), Unicode subscripts (M₀–M₄, r₁–r₃, y₃) or a `tspan` subscript in a scene that is not shrunk (D17).
   - **Spacing.** About 60 run-together places in the topic and drawing files were respaced, with "=" restored. The D49 caption now reads as above. Formula captions that broke mid-token at 390 were spaced: D11, D13, D14, D15, D19, D49.
   - **Rendered-text scan** at 1280:
     - no raw `_`, `^`, `\` or TeX outside API identifiers in code;
     - no letter.digit or word-digit run-ons;
     - no literal undefined or Infinity;
     - NaN only in "NaN denotes missing" and the "x is null / NaN" branch label.
   - `find-jsx-comma-text.mjs` is clean on the topic and all `gbt-reading-flow` files.

### Diagram gaps (nice-to-have)

Not drawn. The boosting-round overview and the three-library lanes would be new figures beyond this scoped fix. The record lists both as nice-to-have, and D14–D20, D37 and the §10 table already cover the content.

### Minor findings

1. **Fixed.** The `NeuralTable` captions now describe their tables:
   - "What each data role may influence";
   - "Validation and descriptive test errors of the eight predeclared Concrete workflows";
   - "Mechanisms and contracts to check in each library";
   - "Symptoms, discriminating checks and reasoned responses".
2. **Fixed.**
   - Numeric fields are one label line, with the range in muted text, and carry `min`/`max` attributes. The "Current:" line is gone; a status line appears only for an invalid draft. ± buttons disable at the limits.
   - Reset buttons are named, for example "Reset the six-row example". The opening note no longer promises a stored-value readout.
   - A question naming the control was added: before D01, and in the walkthrough after D04, D14, D21, D34, D39 and D49. None of these labs had a visible title or card, so they were not affected by the shared-wrapper change.
3. **Fixed.** All internal lesson links use `/learn/topic/<id>`, with hashes kept.
4. **Fixed.** Both D26 frontiers carry "hypothetical gains" inside the drawing.

### Not changed

- **Shared follow-up.** The shared `NeuralTable` 14 px inline-code issue is known and was not touched here.
- **Equation panning.** The two `MathBlock` equations still pan at 390, as excluded by the review.

## Closure

Closure review, 2026-11-28, by the original independent reviewer, against http://localhost:4798 (dist-review7, built from 09:20).

**Verdict: ACCEPT.** Nothing remains that blocks closure.

### Build freshness

The latest relevant source edit was at 08:45, before the 09:20 build.

### Material findings

1. **Sideways scrolling: closed.**
   - **Scan.** I used the `capture.cjs` scan without screenshots, with Edge's default font size set to 32 px; computed `html` was 32 px at all three widths.
   - **1280 and 768.** No drawing, table or other region scrolls sideways (code blocks excluded).
   - **390.** Only the two shared `MathBlock` equations pan (500 and 680 px in the 350 px column). These are excluded as shared.
   - **Page overflow.** None at any width.
   - **Text past the viewport** (`textwide2.cjs`, 390, disclosures open): none.
   - **Narrow bar** (`minfont3.cjs`): the smallest label is 13.0 px at 390, 25.7 px at 768 and 26.7 px at 1280. Nothing is under 12 px.
   - **Rendered drawings read at 390.** D07, D20, D26 (`closure-d26-frontiers-390-32px.png`), D33 (`closure-d33-cards-390-32px.png`), D39, D44 and D50.
   - **Tables.** The one-card-per-row fallback works and reads cleanly. I recomputed D33's G, H and −G/H, the subset means .75 and 5.5, and the gain 22.5625.
   - **Sweep** (`lightsweep.cjs`, 390). All 50 roots and 294 states: every select option, every action button, and all 38 numeric fields driven to both their `min` and `max` (76 states).
     - No overlap, no mark outside its drawing and no scrolling.
     - No console or page errors.
     - The only literals are intended prose and labels: "null update", "x is null / NaN", "a null comparison" and "NaN denotes missing".
   - **Earlier coverage gap closed.** The numeric fields now carry `min`/`max`.
2. **Practice leaks: closed.**
   - **Solutions read.** I read all sixteen solutions and the independent report.
   - **New numbers recomputed with Python `-B`.**
     - Exercise 1: 10.72 / .78 / 9.64.
     - Exercise 2: scores 2.2/4.2, MSE 6 → 2.16; tie cuts SSE 25, 50/3 and 75/4; 53/15; MSE 322/75.
     - Exercise 4: SSE 30/25/0 and 20/0/25.
     - Exercise 6: strict rule selects prefix 2 and stops at 4; the tie-accepting rule selects prefix 6.
     - Exercise 7: p = .047426, G = −.810297, H = .180707, w = 4.484, gain 1.817; loss 3.194 → 5.270 (quadratic 1.378) and 2.564 at score −2.103; optimum log(1/3) with loss 2.249.
     - Exercise 11: 1/25 and 1/7.
     - Exercise 13: 1.4, 0; Huber derivative sums are 0 at w = 0 (δ = 1) and w = 1/3 (δ = 2); 17.6.
     - Exercise 15: .45 / .2; leaf 5/6 and 25/12, 7/6 when only the loss scales, 5/6 and 5.2083 when λ and α scale too.
   - **Leak check.** `leak-check.py` on my own rendered page text (1280, disclosures open) found 0 of 52 phrases in the body.
   - **Lab states.** The new setups are not reachable in the labs: exercise 11's a = 24 lies outside D49's range of 0.1–10, and D34/D35 use a different fixture and prior .5.
   - **Remaining overlaps are principles, not answers.** The body still teaches the principles (penalty scaling, overshoot, the shape hazard, weighted q*), with different numbers and contexts. That is acceptable transfer.
3. **Process language and the archive: closed.**
   - The §10 archive paragraph is gone. The rendered page contains no "archive" link and no `gbt-reading-flow/archive` reference.
   - `public/learn-assets/gbt-reading-flow/archive/` no longer exists.
   - No N/D programme IDs remain. The remaining uses of "original" and "retained" are subject meanings (original p, original columns, retained GOSS rows), plus the stable `original/` asset path in code, which is not visible prose.
4. **Notation and spacing: closed.**
   - Rendered underscores occur only in code identifiers (`raw_leaf`, `max_features`, `zero_as_missing`, API arguments).
   - The earlier run-together strings are gone.
   - The D49 caption reads "At a = 1 the transformation returns p".
   - `find-jsx-comma-text.mjs` is clean on the topic and all `gbt-reading-flow` files.

### Diagram gaps

The boosting-round overview and the three-library lanes were nice-to-have and remain not material. D14–D20 trace the round's parts in order, and D37 plus the §10 table cover the library contrast.

### Minor findings

1. Closed: all four `NeuralTable` captions now describe their tables.
2. Closed: numeric fields are compact, carry `min`/`max`, disable their ± buttons at the limits, and resets are named.
3. Closed: all internal links use `/learn/topic/`.
4. Closed: both D26 frontiers carry "hypothetical gains" in the drawing.

### Not counted

The two `MathBlock` equations that pan at 390 are the shared equation issue.

### Evidence

Scratch output is in `scratchpad/closure/gbt/`:
- `cap/report.json` and `cap/text.txt`;
- `minfont.txt` and `textwide.txt`;
- `sweep.out` and `sweep/sweep-390.json`;
- `shots/`.

Two screenshots are kept in this folder. My Edge processes are closed.
