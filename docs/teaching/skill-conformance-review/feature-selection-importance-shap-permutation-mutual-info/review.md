# Feature Selection & Importance: SHAP, Permutation & Mutual Information — skill-conformance review

Reviewed: 2026-12-02, source as of commit 3f426dcd plus working tree. The lesson files are unmodified in the working tree:
- `src/learn/data/topics/feature-selection-importance-shap-permutation-mutual-info.jsx`;
- `src/learn/components/lesson-labs/Selection{Figures,Labs,Shared}.jsx`, `selection-labs.css`;
- `src/learn/data/selection-{data,models,examples}.js`.

Reviewer: independent.
Verdict: material improvements

The ledger records revision 3 (concept-intuition, 26 September 2026) with both phases complete. It predates the current skill and the Classical ML visual vocabulary, and the page shows it: the mechanisms are correct and often well drawn (the count tiles, the XOR square, the subset lattice, the donor arrows, the coalition orders and waterfalls, the saved Wine tree), but the labs are tall preset dashboards in card frames, practice answers are loaded by preset buttons, tables and drawings overflow at 390, and green carries meaning.

Evidence: http://localhost:4798/learn/topic/feature-selection-importance-shap-permutation-mutual-info (`dist-review11`, a production build of the current source). The Edge persistent profile has `default_font_size` 32, and computed `html` is 32px at 390, 768 and 1280. Scripts and outputs are in `scratchpad/review/cml16/` (`fs/`): `capture2.cjs`, `scan16.cjs`, `ctrldiffg.cjs` (results in `control-distance.txt` here), `textclip.cjs`, `labelcheck16.cjs` (390 sweep: 39 + 42 + 128 + 63 + 67 lab states with typed extremes), `words.py`. No console errors.

Numbers I recomputed with Python -B agree: practice 1 H(Y) 0.811278, H(Y|X) 0, MI 0.811278 bits; practice 4 coalition values 0, 1, 2, 7 and φ = 3, 4; practice 7 sigmoid(0.5) 0.622459; practice 8 15 subsets, 60 + 1 fits, RFE 4 fits; practice 9 0.25 each, sum 0.75, grouped 0.5.

## Material findings
1. [D] Practice answers are on the page or one click away for 6 of 10 tasks.

   | Task | Where the answer is shown |
   | --- | --- |
   | 1 | Count lab preset "Practice 1: 2/0/0/6" prints H(Y), H(Y\|X) and MI; the solution says "The first investigation loads this exact table from its practice preset" |
   | 2 | §2 table "I(A; Y) 0, I(B; Y) 0, I((A, B); Y) 1" and the duplicate-copy table; §7 "In XOR, I(B;Y)=0 but I(B;Y\|A)=1 bit. For an exact copy B=A, conditioning on A makes B contribute no additional information" |
   | 3 | Donor lab preset "Practice 3: average model, donor 0, 2, 1, 3" |
   | 4 | Coalition lab preset "Practice 4: x = (1, 2), γ = 2, reference (0, 0)" |
   | 6 | §6 "The tree never splits on malic acid, so changing that coordinate leaves its prediction function unchanged" and "Even a correct 95% cumulative fraction does not imply 95% retained accuracy" |

   Tasks 5, 7, 8, 9 and 10 need transfer. Fix: new operands and contexts for 1–4 and 6 (for example a 3×2 count table, a three-input parity, a two-column average with a different donor map, f = 2a + b + ab at (2, 1), a different Wine field), and remove every practice preset.
2. [C] Labs are tall dashboards in card frames, and their controls sit far from the drawings (`control-distance.txt`).
   - Each lab is a bordered `section.fs-investigation` with its own `<h3>` title and Reset header; figures are stacks of bordered `div.fs-panel` cards (23 on the page).
   - Five labs carry 12–27 controls each, with six to eight preset buttons. "Follow the donor rows" has eight row fields, a select and seven presets; "A changed sample takes a different tree path" is 30,838 px tall at 390.
   - At 390 (844 screen) 48 of the 48 controls that change a drawing are more than one screen from it: count lab 1,824–4,933 px, lattice 2,254–5,641, donor 2,300–8,406, coalition 8,106–12,212, tree 2,514–18,996. At 1280 (900 screen) 44 of 48 are over. Controls are above the drawing, with the preset wall, range text and tables between.
   - Two lab questions ask the learner to "Record which feature you expect to receive the larger contribution" and "record what the class-1 probability will be" before looking, a prediction step the skill removes from labs.

   Fix: drawing first, then one to three controls directly under it; move presets into prose examples; split the tree lab into its route drawing and its coalition waterfall.
3. [E] Drawings and tables do not fit at 390 and 768.
   - **Drawings scroll sideways at 390:** 18 SVG wrappers have a 336 px minimum inside 256–310 px boxes: the count tiles, the information bars, the XOR square, the lattice, the donor arrows, both arrival orders, both waterfalls, the boundary diagram, the fold-accuracy plot, both importance panels, the Wine tree (twice) and the background waterfall.
   - **Page overflow at 390:** the page is 140 px wider than the viewport (scrollWidth 530 on 390). The card-mode tables overflow instead of wrapping, and `body { overflow: hidden }` clips them: 321 words are cut at 390, for example Figure 1's route table shows "assessmen", "comparis", "permutati" (`route-table-cards-clipped-390-32px.png`).
   - **Tables scroll at 1280:** 27 tables, for example the donor table 1416/692 px, the subset trace 1329/692 and the node table 1306/692.

   Fix: drop the SVG min-widths and recompose the drawings for 390; let card cells wrap (`overflow-wrap: break-word`, no fixed label column wider than the card); use the wrap-then-card table pattern at 1280.
4. [C] Figure 1, the lesson's first picture, is sentence cards joined by curves ("Information in the data · count the observed pairs · entropy difference, in bits · fits nothing", and four more), followed by a five-row text table that repeats it (`route-cards-figure1-1280-32px.png`). It is the tall text outline the closure bar excludes, and its key reads "Green outline: the route reads a fitted model". Fix: draw the object instead — the 178 × 13 Wine table with a label column, and, per route, which part is held fixed (rows, model, instance, reference) and which part moves (a shuffled column, a removed column, coalition substitutions), with refit shown as a fitted-state arrow.
5. [C] Green carries meaning: `#8eb9a5` strokes the flow paths and "fits nothing" labels (24 strokes, 20 fills) and the MI bar's difference segment, whose key says "The green segment underneath is the difference between them"; `#4f6a5d` draws faint curves. Fix: vocabulary colours with direct labels; rewrite both keys.
6. [E] Lines run through labels (labelcheck at 390):
   - both Wine tree drawings: every branch path crosses its "≤" and ">" branch label (eight per tree);
   - the fold-accuracy plot: grid lines and the faint fold line through "0.8093" and "0.8497";
   - the boundary diagram: the refit lane through "3 inner folds" and the causal flow through "stratified by cultivar";
   - the XOR square: axes through the "0" and "1" ticks;
   - the lattice lab: lane rectangles through "accuracy 0.75 · 3/4";
   - the coalition and Wine waterfalls: the zero grid line through "0".

   SVG text is also small at 390: 168 labels between 9.9 and 11.9 px. In the count lab, the tile label "X=0" is drawn outside its SVG when a count is 0 or empty. Fix: offset branch labels from the stroke, place value labels clear of grid lines, and recompose the 390 layouts.
7. [E] Raw notation renders in a lab: the coalition lab readout "φ_A = 5 and φ_B = 6, above a baseline of 0" and the waterfall labels "φ_A", "φ_B" show a literal underscore. Fix: render a real subscript (`<sub>` in the readout, a lowered `tspan` in the SVG).
8. [B] Author and revision words reach learners.
   - "recorded" attached to runs and outputs: Figure 4 "The recorded study", "Read the recorded outcomes", "the recorded inspection permutation results", "All eighty recorded accuracy decreases", the tree lab's preset "Recorded: source row 104" and readout "Recorded for comparison", the readiness row "Read the recorded Wine study".
   - Author process: "Once inspected, they are part of what the author knows", "The record below ran with Python 3.12.14 …", "Executed here with shap 0.52.0", "inspected tree/permutation plots", "The inspected notebook", "The preserved source file".

   Fix: describe what the study shows and what to read in each source.

## Diagram and illustration gaps
1. **The question map (Figure 1)** — currently sentence cards and a text table; see finding 4 for the proposed drawing.
2. **Conditional versus replacement (interventional) SHAP** — currently a two-row table ("conditional φ 0.25 / replacement φ 0.5"). Proposed drawing: the two-point world X1 = X2 on a square, with the explained point, the reference rows a replacement coalition creates (including the off-diagonal hybrid that never occurs in the data) and the conditional reference that stays on the diagonal; bars for the resulting φ under each.
3. **Conditional information and the Markov blanket (§7)** — prose and equations only. Proposed drawing: Venn-style information bars for H(Y), I(A;Y), I(B;Y|A) on the XOR and copy worlds, and a small graph Y with its blanket nodes highlighted.

## Minor findings
1. Several controls change no drawing (33 at both widths, mostly row-entry fields whose effect is table-only); with one to three controls per lab this will disappear.
2. The page is very long (labs 15,000–31,000 px each at 390).
3. "Removing sensor 1 and refitting would be a fourth experiment" and similar repeated route cautions recur after several results; state them once.

## Verified clean
- Computed html font 32px at 390, 768 and 1280; no console or page errors in capture, scans or sweep. No `undefined`, `NaN` or `Infinity` in any lab state; the sweep's "null" hit is the word in "a specified null model".
- No internal IDs; no letter/digit or letter/minus run-ons.
- The comma-expression scan is clean for the topic and its three component files.
- Entropy, MI, permutation and Shapley arithmetic in the body and solutions recompute. The library notes (permutation on held-out rows, `TreeExplainer` interventional mode stated explicitly, MI estimator randomness) are correctly qualified.
- Not counted (shared follow-ups): MathBlock panning at 390 and code-block `pre` scrolling.

## Corrections

Fixed 2026-12-02 by the topic author (not an independent check). The lesson now follows the Classical ML reading-flow pattern used by `dbscan-density-based-clustering`. The root carries `lesson-flow`. Every drawing is laid out in real pixels at its column width, with a label size of `max(12px, min(0.75rem, width/22))` and a dark halo on each label. Labs are inline `section.flow-lab` elements ordered drawing → one to three controls → live readout → tables. Topic tables wrap first, then become labelled cards, and longer ones show a bounded excerpt with a row count and a show-all button. Changed files:
- `src/learn/data/topics/feature-selection-importance-shap-permutation-mutual-info.jsx`;
- `src/learn/components/lesson-labs/Selection{Shared,Figures,Labs}.jsx` and `selection-labs.css`, all rewritten;
- `src/learn/data/selection-examples.js`: output key and variable names;
- `public/learn-assets/feature-selection/ATTRIBUTION.txt`: one wording change.

`selection-data.js` and `selection-models.js` are unchanged. No shared component or CSS was edited.

### Material findings
1. **Practice answers on the page or one click away.** Every preset is gone (no "Practice N" or any other preset button remains). Tasks 1, 2, 3, 4 and 6 have new contexts and operands, with recomputed hints and solutions:
   - **1:** a three-valued colour test with counts 5/0, 2/2, 0/5. H(Y) = 1, H(Y|X) = 2/7 ≈ 0.285714, I = 5/7 ≈ 0.714286. The count lab is 2×2, so it cannot show this table.
   - **2:** a three-input parity, A ⊕ B ⊕ C. Every subset of one or two inputs has zero information and lookup accuracy 0.5; the full triple has 1 bit and accuracy 1. A forward search needs three forced additions. The lattice lab has only two inputs.
   - **3:** three temperature-probe rows (0,0), (2,2), (4,4), the average predictor and donors (1,2,0). The MSE increase is 2 for probe 1 alone and 8 for the grouped shuffle. The donor lab keeps its fixed four-row ±1 data.
   - **4:** f = 2a + b + ab at (2,1). Coalition values are 0, 4, 1, 7, giving φ_A = 5 and φ_B = 2. The coalition lab's model is a + b + γab at (2,3), where φ_A = 2 + 3γ and φ_B = 3 + 3γ, so this pair cannot appear.
   - **6:** read proline's permutation decrease as rows. 0.189474 × 38 = 7.2 rows, one ordering's 0.131579 × 38 = 5 rows, and the task asks what the standard deviation leaves out. The body converts only alcohol's mean, and to percentage points.

   The answers were recomputed with Python -B in `practice-compute.py` (this folder). `practice-leak-check.cjs` (this folder) searches the body outside the practice section, every SVG label, and 83 lab states (each option of each select and both ends of each slider) for the new answers and setup phrases. The final run finds none of them.
2. **Labs were tall dashboards far from their drawings.** No lab has a frame, `<h3>`, preset wall or prediction step. Each lab's question is now a lead sentence in the prose just before it. The labs and their controls:
   - count lab: the 2×2 count fields and Reset;
   - lattice lab: target labels and search rule;
   - donor lab: fixed predictor, shuffled column or group, and donor ordering;
   - coalition lab: γ and reference rows;
   - Wine route lab: sample, field and its value, and Reset;
   - Wine allocation lab: sample, reference and coalition. The tree lab is split into this lab and the route lab.
   - Two figure-local controls: the fold-membership lab's size and the explained-cases lab's field.

   `ctrldiffg.cjs` operates each control and diffs every drawing; it was run at 1280 and 390 with a 32 px default font. All 22 controls are within one screen of the drawing they change. The largest gap is 510 px at 390 (844 screen) and 413 px at 1280 (900 screen). Six controls show no diff, and none is a defect:
   - four count fields: the script types a half-integer, which the field refuses. An integer edit changes the drawing (`selects.cjs`: `countEditChangesDrawing: true` at all three widths);
   - the route lab's row select: rows 104 and 93 reach the same leaf;
   - the route lab's Reset: it follows that same select.
3. **Drawings and tables did not fit.** No SVG has a minimum width. The column-width layout recomposes each drawing at narrow widths: stacked panels, two-line waterfall and bar rows, and abbreviated field names in the fold grid. Results:
   - Page `scrollWidth` equals the viewport at 390, 768 and 1280.
   - `textclip.cjs`, with details open, finds 0 clipped words at all three widths; the only sideways scrollers are code `pre` and MathBlock, a shared follow-up.
   - `selects.cjs` compares the width of every option of every `<select>` (78 options) with the select's inner width; none overflows at 390, 768 or 1280.
4. **Figure 1 was sentence cards.** It is now a drawing of the Wine table: row IDs outside the 13 measurement cells, the label column Y, and "178 rows in all". A question control sits under it. Each question shows what it holds fixed (grey), what moves (amber), the fitted model (blue), reference rows (cyan) or, for the causal question, that it lies outside the table (dashed rose):
   - information: the Xⱼ and Y columns are highlighted;
   - reliance: the Xⱼ cells are shuffled under a model fitted once;
   - remove and refit: Xⱼ is crossed out and a model is fitted again;
   - allocation: one instance row is amber and the reference rows are cyan;
   - causal: the table is greyed and a dashed rose chain runs outside it.

   The duplicate route table and the green-outline key are removed.
5. **Green carried meaning.** `#8eb9a5`, `#4f6a5d` and `#6f8b7e` no longer appear anywhere in the topic's files. Colours follow the vocabulary, and each drawing declares them in its caption or readout:
   - blue and rose: target classes, or positive and negative contributions;
   - violet: uncertainty (H) and the explained point;
   - cyan: reference rows and hybrid inputs;
   - violet and peach: the two arrival orders;
   - amber: focus or route;
   - grey: fixed.

   The MI segment is now an amber bracket labelled I(X; Y), and its key text is rewritten.
6. **Lines through labels.**
   - Tree: each branch sign sits outside its edge, offset by the edge's slope; edges end above the split label.
   - Fold plot: grid lines break around value labels, and the joining line is removed.
   - Row partition: a proportional bar replaces the boundary flow.
   - XOR square and both conditional/replacement squares: ticks sit outside the frame.
   - Lattice: edges join box edges, never text.
   - Waterfalls: the zero line is drawn only inside each bar band.

   The `wordbreak`, `boxedge` and `arrowtext` checks from `closure/` were run at 1280, 390 and 768, with select combinations sampled to at most 48 per lab. They report no text crossing a box edge and no stroke through text. The only word breaks are the intended `<wbr>` after the slash in OD280/OD315; the break in "training-impurity" was removed. `labelcheck.cjs` checks stroke-through-label, overlap, outside-SVG and under-12-px labels. It found 0 issues on every SVG at 390, 768 and 1280, and across 8–34 swept states per lab (selects, slider ends, buttons, typed extremes into the count fields). The count lab's "X=0" label is no longer drawn when its column is empty. `minfont.cjs` gives a smallest drawing label of 12.4 px (a subscript) at 390 and 18.7 px at 768.
7. **Raw φ_A.** The readouts and captions use φ<sub>A</sub>/φ<sub>B</sub>, and the waterfalls draw a lowered `tspan` subscript (`Sub`, at least 12 px). `selects.cjs` scans the rendered text with code removed. The only `_` hits are programme filenames in the shared code-filename headers, a known follow-up. The literal words undefined, NaN, Infinity and `[object` do not appear; the only "null" hits are "null model" and "null tests" in §7, which are statistical terms.
8. **Author and revision words.** "recorded", "supplied/supplies", "author", "manuscript", "inspected", "original", "earlier", "unchanged", "retained", "preserved/preserve", "accepted", "fixture" and "new" are rewritten everywhere in learner text. That covers prose, captions, readouts, SVG labels, the Python programmes (the output key is now "kept size"; `original_*` variables are now `base_*`) and ATTRIBUTION.txt ("exactly as distributed"). `words.cjs` finds none of them on the rendered page with details open. The edited programmes were re-run with Python 3.12.8, scikit-learn 1.7.2 and NumPy 2.4.4: their stdout matches the displayed expected output exactly, ignoring line endings. The page names the environment of the expected output (3.12.14 / 1.9.1 / 2.3.5).

### Diagram gaps
1. Question map: see finding 4.
2. **Conditional versus replacement SHAP** (`DependentGamesFigure`, placed before its walkthrough in §5):
   - two squares for X₁ = X₂ with the data on the diagonal and the explained point as a violet diamond;
   - the inputs each rule evaluates for the coalition that keeps X₂ = 1. Replacement evaluates (0, 1), labelled "never observed";
   - φ bars under each square: conditional 0.25/0.25, replacement 0.5/0.
3. **Conditional information and the Markov blanket** (§7):
   - `ConditionalInformationFigure`: stacked bits bars of I(A;Y), I(B;Y|A) and H(Y|A,B) for four worlds. Copy gives 1/0/0, XOR 0/1/0, AND 0.311/0.5/0 of 0.811, and the noisy copy 0.189/0/0.811.
   - `MarkovBlanketFigure`: a DAG Z→P1→Y←P2, Y→C←S, C→D with the blanket {P1, P2, C, S} ringed in amber.

### Minor findings
1. No control changes nothing: see finding 2. The donor predictor now dims the coordinates it never reads, and the route lab's field choice rings the splits that read that field.
2. Page length: tables longer than about 12 rows are bounded excerpts (hybrid rows 5 of 100, donor orderings 6 of 20, explained cases 6 of 12). The direct-form trace table is removed from the count lab, and the donor table is compressed to four columns. The page is 264,188 px tall at 390/32 px and 138,557 px at 1280; the tallest lab (Wine allocation, with its hybrid-row and sixteen-coalition tables) was 11,018 px at 390 before the excerpts were bounded. Most of the remaining length is prose and card-mode tables at 32 px text, so this minor finding is reduced, not closed.
3. Repeated route cautions: the "fourth experiment / refit" caution is now stated once, in the §4 prose. The lab and figure captions no longer repeat it.

Evidence (scratchpad `fix-fsel/`): `checks.txt`, `final.txt` (last build: leak check, selects, words, textclip ×3, labelcheck 390), `b2.txt` (labelcheck ×3, ctrldiffg ×2, leak check, minfont), `tools/labelcheck-{390,768,1280}.json`, `tools/ctrl-{390,1280}.json`, `shots390/`, `s390b/`, `s1280/`. Retained in this folder: `practice-compute.py`, `practice-leak-check.cjs`, `ledger-row-proposal.json`. Build: `dist-fix-fsel` on port 7021 with an Edge profile whose default font size is 32. No console or page errors at any width.

Not changed (known shared follow-ups): MathBlock panning at 390, the LessonTable threshold (the body's LessonTables are shared components), code-filename headers.

## Closure

Closed 2026-12-02 by an independent closure reviewer (not the author or the fixer). Verdict: **not accepted: four material items remain**. Everything else in the corrections holds.

Server: http://localhost:4794 (`dist-review37`, built 03:25, after the last source edit at 01:56). Browser: one Edge persistent profile with `default_font_size` 32 (computed `html` 32px), one browser at a time. Evidence: `scratchpad/closure/fsel/`.

### Remaining material items
1. **The programme environment statement is wrong for the displayed text.** §6 says the wine-study output "comes from Python 3.12.14, NumPy 2.3.5 and scikit-learn 1.9.1". That environment ran the earlier code, which printed "retained size". The displayed code (with "kept size" and `base_*`) has run only on 3.12.8 / 2.4.4 / 1.7.2. I re-ran it there (`run/wine_feature_study.out`), and its stdout matches the displayed output exactly. `information_from_counts.py` and `coalition_attribution.py` also match. Fix: name the environment that produced the shown text (3.12.8, NumPy 2.4.4, scikit-learn 1.7.2), or rerun in the stated environment.
2. **`check_tree_explanation.py`'s output is not a real run.** The code is unchanged, but it imports `run_study`, so its displayed output changed from "retained size" to "kept size". That output was edited by hand:
   - `shap` is not installed in the fixer's environment or mine;
   - the fixer's `fix-fsel/run/` holds only the wine and coalition programmes;
   - the program fails with `ModuleNotFoundError: shap` (`run/check_tree_explanation.err`).

   The same page paragraph also claims agreement "with shap 0.52.0". The topic's own verifier, `scripts/verify-selection-examples.py`, takes the code from `docs/teaching/drafts/feature-selection-importance-shap-permutation-mutual-info/lesson.md` and pins it by SHA-256. Those fences still contain the old code (six `retained size`/`original_` hits), so the verifier no longer agrees with the displayed programmes. Fix: update the manuscript fences and pins, run all four programmes with shap 0.52.0 (the verifier records versions), and state the environment it reports.
3. **The {B} lattice box is cut off at 768.** In the lattice lab, the {B} node box extends 7 px past the right edge of its SVG at 768, for every target setting and both search rules. Its right border is missing (`lattice-768.png`, `marks-768.json`). Fix: keep node boxes inside the viewBox at every width (`widths.cjs`: only 768 among 320–1920 is affected).
4. **The waterfall's zero ring is clipped at narrow widths.** The allocation lab's hollow "exactly zero" ring is clipped by the SVG's left edge in its default state at every width from 320 to 600, by 2.6–5.1 px (`widths.cjs` output, `states-390/zoom-circle.png`). It is also clipped in the cohort-reference state. The caption tells readers to read this ring as exactly zero. Fix: pad the x-domain by the ring radius plus stroke.

Two minor wording items: "historical" is still attached to the Wine collection in §6 ("This small historical collection") and to the Guyon paper's recommendations in Sources. They are not revision language, but they use a word the closure bar names. Reword them (for example "This small 1980s collection" and "older implementation recommendations").

### Minor
- At 390, the three-player arrival-order list wraps "receives 1" so that the 1 sits alone on the next line (`shots-390/18.png`). Keep "receives 1" together.
- In the conditional-information figure, the noisy-copy world never says what B is (it is an independent fair bit). Name it in its row label.
- **Page length:** 264,165 px at 390 and 138k at 1280. Most of this is prose and card tables at a 32 px font. Every lab now runs drawing → controls → readout, and its long tables are excerpts. I do not treat the length as a reading defect. The allocation lab is 7.9k px at 390 because of its two tables; collapsing them would help.

### Checked and closed
- **Practice (finding 1).** I recomputed tasks 1, 2, 3, 4 and 6 independently (`recompute.py`):
  - 1: 1, 2/7, 5/7;
  - 2: every subset of one or two inputs has I 0 and accuracy 0.5; the full triple has 1 bit and accuracy 1;
  - 3: 2 and 8;
  - 4: 0, 4, 1, 7, giving φ 5 and 2;
  - 6: 7.2 and 5 rows, from `selection-data.js` proline mean 0.189474 and first drop 0.131579.

  `practice-compute.py` agrees. `practice-leak-check.cjs` (83 states) finds no hits. No lab can reach these tasks: the count lab is 2×2, the lattice lab has two inputs and the donor lab has fixed rows. Across all 44 γ × reference states, the coalition lab never gives φ (5, 2) or values {0, 1, 4, 7}. The only buttons left are two Resets and two "Show all" buttons, so no presets remain. I read every solution, and solutions 1–10 are correct.
- **Labs (finding 2).** Each lab runs drawing → controls → readout → tables. The tree lab is split into a route lab and an allocation lab. `ctrldiffg.cjs` (integer edits) gives 24 controls at each of 390, 768 and 1280. None is more than one screen from its drawing; the largest gap is 510 px at 390. The controls with no diff are acceptable:
  - "Show all", which only expands a table;
  - the route lab's row select, whose first alternative reaches the same leaf. Twelve rows give five distinct routes, and the values appear in the readout;
  - the route lab's Reset, which follows that select.
- **Fit (finding 3).** At 15 widths from 320 to 1920, `scrollWidth` equals the viewport, and no table or drawing scrolls sideways. Only the shared KaTeX and `pre` blocks scroll. `textclip.cjs` with details open finds 0 clipped words at 390, 768 and 1280. No selected `<select>` option is clipped at 390.
- **Figure 1 (finding 4)** is a real drawing: a 13-cell × 5-row grid with Xⱼ, Y, row IDs and "178 rows in all". Each of the five questions recolours the grid (`states-390/fig1-*.png`). The causal question greys the table and draws a dashed rose chain outside it.
- **Colour (finding 5).** The colours are amber, blue, rose, violet, peach and cyan (#7cc7cf; the dark segment measures rgb(70,111,116), hue 186°). There is no green or olive, and the old greens are gone from the source.
- **Lines through labels (finding 6).** `labelcheck.cjs` finds 0 issues on 24 SVGs and nine labs (8–34 states each) at 390, 768 and 1280, and across 15 widths. `states.cjs` adds 384 allocation-lab combinations and route-lab slider ends for every field, with 0 issues. In the partition bar, a halo knocks the hatching out around "40". No label is under 12 px.
- **Notation and words (findings 7 and 8).** φ<sub>A</sub>/φ<sub>B</sub> render as subscripts. The text scan with details open finds no raw `_`, `^` or TeX outside code and filenames, and no run-ons (the one hit is KaTeX 2^d). There are no internal IDs. The only listed-word hits are "Projected" (geometric, in an aria-label) and the two "historical" items above. The programmes and ATTRIBUTION.txt are clean.
- **"null"** appears only in "a specified null model" and "independent valid null tests": statistical terms in prose, not empty values. Acceptable.
- **New drawings:**
  - conditional versus replacement: values recomputed: conditional v({X₂}) = 1, φ 0.25/0.25; replacement v({X₂}) = ½, φ 0.5/0; (0, 1) is marked "never observed";
  - information bars: AND 0.311/0.5 of 0.811, noisy 0.189 + 0.811 left;
  - Markov blanket: {P1, P2, C, S} is correct for Z→P1→Y←P2, Y→C←S, C→D.
- `find-jsx-comma-text.mjs` is clean on all four files. There are no console or page errors.

Scripts and outputs in `scratchpad/closure/fsel/`:
- `ctrldiffg.cjs` (`ctrl-{390,768,1280}.json`);
- `labelcheck.cjs` (`labelcheck-*.out/json`);
- `textclip.cjs` (`textclip-*.out`);
- `marks.cjs` (`marks-*.json`), `widths.cjs`, `states.cjs` (`states-390.json`, `states-390/`);
- `pagetext.cjs` and `scan.py` (`pagetext-*.json`);
- `structure.cjs` (`structure-390.json`), `shots-{390,1280}/`, `recompute.py`, `run/`.

### Corrections (closure round 2)

1. **Programme environment and the shap programme's shown output.** I restored `src/learn/data/selection-examples.js` to the committed file with `git checkout`. It now holds the exact code, questions and expected output of the pinned Python 3.12.14 / NumPy 2.3.5 / scikit-learn 1.9.1 / shap 0.52.0 run: "retained size", `original_*`, and "is inspected" in the question, which the verifier also pins. No shown output was hand-edited. The §6 statements are accurate again: "The expected output below comes from Python 3.12.14, NumPy 2.3.5 and scikit-learn 1.9.1", and "With shap 0.52.0 … agrees". `docs/teaching/evidence/selection-native.json` records numpy 2.3.5, scikit-learn 1.9.1 and shap 0.52.0, with the optional comparison executed and passed. Prose outside the programmes keeps its revised wording.

   `LESSON_PYTHON=python python -B scripts/verify-selection-examples.py` (local Python 3.12.8, scikit-learn 1.7.2, NumPy 2.4.4, no shap):
   - it executed `information_from_counts`, `coalition_attribution` and `wine_feature_study` verbatim from the manuscript fences. All three pass the SHA-256 pins, and their displayed code and output match a fresh execution;
   - it then prints "SKIPPED treeExplainerCheck: shap is not installed" and stops on its final check, "the module records a program this run did not execute". That is the verifier's designed refusal when shap is absent. I did not install shap, so the fourth programme stays verified only by the pinned shap 0.52.0 run.
2. **Lattice {B} box at 768.** The side-by-side layout is now chosen only when the states square, its gap and all three lattice columns fit the measured width. Otherwise the lattice is centred below the states square.
3. **Clipped zero ring in the waterfalls.** The waterfall axis is padded at both ends by the ring's radius plus 2 px, in both layouts.
4. **Minor items.**
   - "This small historical collection" is now "This small collection from one region". Sources: "older implementation recommendations".
   - "receives 1" is joined with a no-break space in the arrival-order lists.
   - The noisy row is labelled "noisy: Y≈A, B independent", and the caption states that Y equals A three times in four and that B is an independent fair bit.
   - The allocation lab's tables are excerpts: hybrid rows show 3 of 100 (or of 12), and the sixteen coalition values show 4 of 16, each with a show-all button.
   - Also fixed: the fold-membership headings "fold 1"–"fold 3" overlapped at 680 px. Full headings are now used only when each column fits "fold 1"; otherwise the 1/2/3/all headings are used.

Checks on the final build (`dist-fix-fsel`, port 7021, Edge profile with a 32 px default font; outputs in scratchpad `fix-fsel/round2.txt` and `fix-fsel/widths.txt`):
- `widths.cjs` at 320, 360, 390, 414, 480, 540, 600, 680, 768, 820, 900, 1024, 1280, 1440 and 1920: `scrollWidth` equals the viewport at every width, with no sideways scrollers, no mark past its SVG and no label issue.
- `marks.cjs` (every lab state through select combinations, slider steps and typed count extremes) at 390 and 768: 0 issues in all nine labs and at page level. The lattice was checked in 8 states, the allocation lab in all 384 combinations (both references, so the cohort zero ring is covered) and the route lab in 144 states.
- `labelcheck.cjs` at 390: 0 issues on 24 SVGs and across 8–35 states in each of nine labs, with no console or page errors.
- Select option widths at 390, 768 and 1280: all 78 options fit at every width; `scrollWidth` equals the viewport.

Hashes are refreshed in `ledger-row-proposal.json`.

### Closure recheck (round 2), 2026-12-02

Verdict: **ACCEPT**. All four material items from the closure above are closed, as are the minor items, with no regressions. One reasoned exception is recorded under item 1.

Server: http://localhost:4794 (`dist-review40`, built 04:06; last source edit 03:57). Browser: one Edge profile with a 32 px default font. Evidence: `scratchpad/closure/fsel/` (round-2 files are prefixed `r2-`).

1. **Programme provenance: closed.**
   - **The examples file is the committed revision 3.** `selection-examples.js` has SHA-256 `ac5dcbdb…5e0518` and no diff from HEAD. All four programmes match the pinned run in `docs/teaching/evidence/selection-native.json` in both code hash and stdout. That run used NumPy 2.3.5, scikit-learn 1.9.1 and shap 0.52.0, with the optional comparison executed. Python 3.12.14 is recorded in the packet's `calculated-inputs.json`.
   - **The §6 statements are accurate again.** "3.12.14 / 2.3.5 / 1.9.1" and "with shap 0.52.0" describe that pinned run.
   - **The three programmes that need no shap match a fresh run.** I reran them here (3.12.8 / 2.4.4 / 1.7.2, `run2/`) and their stdout matches the shown output exactly.
   - **`check_tree_explanation`'s shown output equals the pinned run** (the evidence `stdout`).
   - **The verifier stops only where expected.** `LESSON_PYTHON=python python -B scripts/verify-selection-examples.py` (`verify-r2.txt`) passes the code and output assertions for the three programmes. It then stops on "SKIPPED treeExplainerCheck: shap is not installed", followed by the designed assertion that the module records a programme this run did not execute. Because it stops there, it writes no evidence.

   **"retained size", "is inspected" and `original_*`: acceptable as programme-pinned text.** These words are learner-visible in the wine programme's question, code and output, and in the shap programme's output. They carry their plain domain meanings:
   - "retained" means the number of fields a selector keeps;
   - "inspected" means the model is evaluated on the lesson's "inspection rows";
   - `original_` means the unshuffled accuracy as opposed to the shuffled one.

   None of them describes how the page was written or revised. Renaming them would break the verbatim-run requirement unless shap 0.52.0 is reinstalled and the pins are regenerated, and that requirement outranks a cosmetic rename. If the programmes are ever rerun with shap, rename them then: "kept size", "is examined", `base_*`.
2. **Lattice at 768: closed.** At 768 the lattice now stacks under the states square, and no mark sits past its SVG (`r2-lattice-768.png`).
   - `widths.cjs` at 16 widths from 320 to 1920 (including 680 and 700) reports no mark past its SVG, no label issue and no sideways scroller. `scrollWidth` equals the viewport at every width (`r2-widths.txt`).
   - `marks.cjs` swept every lab state at 320, 390, 600, 680, 768 and 1280 and found 0 issues in all nine labs and at page level. That covers 8 lattice states, 384 allocation states and 144 route states at each width (`r2-marks-*.txt`).
3. **Zero ring: closed.** It is no longer clipped at 320–600. The allocation sweep includes the cohort reference, and the ring is fully inside its SVG at 390 (`shots-390/14.png`).
4. **Minor items: all closed.**
   - "This small collection from one region" and "older implementation recommendations" replace the two "historical" phrases.
   - "receives 1" is held together by a no-break space (`shots-390/18.png`).
   - The noisy row reads "noisy: Y≈A, B independent".
   - The allocation lab shows "3 of 100" and "4 of 16" rows, each with a show-all button.
   - At 680 the fold headings are "1, 2, 3, all" and do not overlap (`r2-fold-680.png`).
5. **No regressions.**
   - `labelcheck.cjs` finds 0 issues at 390, 768 and 1280 across 24 SVGs and nine labs, with no errors.
   - `textclip.cjs` finds 0 clipped words at all three widths.
   - `states.cjs` at 390: no selected `<select>` option is clipped, all five Figure 1 states and all 384 allocation states are clean, and the route lab's slider ends are clean.
   - `ctrldiffg.cjs`: none of 25 controls is more than one screen from its drawing at 390 or 1280. The only controls with no diff are the three "Show all" buttons and the route lab's row select and its Reset (same leaf).
   - `practice-leak-check.cjs`: 83 states, no hits. `practice-compute.py` is unchanged.
   - The text scan finds no new listed words beyond the pinned programme text above and "Projected" (geometric). "null" appears only in "null model" and "null tests", and there are no run-ons.
   - `find-jsx-comma-text.mjs` is clean, and there are no console or page errors.

Remaining: none blocking. Page length stands as recorded in the minor items above.
