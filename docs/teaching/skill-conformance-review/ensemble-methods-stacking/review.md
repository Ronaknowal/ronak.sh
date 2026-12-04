# Ensemble Methods & Stacking — skill-conformance review

Reviewed: 2026-11-28, source as of commit 3f426dcd plus working tree. The lesson files are unmodified in the working tree:
- `src/learn/data/topics/ensemble-methods-stacking.jsx`;
- the 17 `src/learn/components/lesson-labs/EnsembleFlow*.jsx` files and their `ensemble-flow-*.css`.

The only modified shared file is `LessonElements.jsx`, which belongs to the shared LessonTable work.

Reviewer: independent.
Verdict: material improvements

The science is careful and the arithmetic is right. Every value I recomputed checks:
- the ambiguity identity (11/3 − 10/3 = 1/3);
- w\* = 4/9 from Σbd = −24 and Σd² = 54;
- majority error .216;
- soft mass 103/300;
- simplex projection threshold .05;
- (5/6)⁶ = .334898, with 3.990612 distinct rows;
- bag-1 stump leaves 4/3 and 20/3 with SSE 2/3 and 8/3;
- α₁ = ½log 5 and Z₁ = √5/3;
- the first projected-gradient component 33/45;
- the OOF line cells −.35 and 4.75 (slope 1.7 on B, C, E, F);
- the stack query 3.8007;
- σ²[ρ + (1−ρ)/B] = 1.75 and 1.15;
- sigmoid(1.6) = .832018.

The exercise solutions also recompute: B (w = .2, MSE .8), C (4.5; −1.125 is impossible), D (64/125, 61/25, 3721/15625) and E (.423649, .100335).

The problems are presentation and practice:
- **Nothing fits the column.** Every one of the 61 drawing surfaces, and 25 topic-owned HTML tables, scroll sideways at every width, including 1280 px.
- **Figures have card chrome.** Each figure carries a bold title banner between ruled borders.
- **Key figures are formatted text.** The central OOF and stacking pictures are sentence boxes plus tables, not a drawn ownership matrix.
- **Practice is leaked.** About half the exercises are answered verbatim by the body or a reachable lab.
- **Process language is everywhere.** Internal IDs (N3, N4, N7, D20) and revision history ("retained", "new", "old", "original") reach learners in dozens of places.
- **Equations are raw text.** They are typed as Prose with raw `_` and `{}`.

Evidence: rendered page at http://localhost:4796/learn/topic/ensemble-methods-stacking. The Edge persistent profile had `default_font_size` 32, and computed `html` was 32px at 1280×900, 390×844 and 768×1024. Scripts are in `scratchpad/review/cml/`.
- **Captures** (`capture.cjs`, output in `ens/cap/`):
  - 47 figures, 61 SVGs and 108 element screenshots per width.
  - No console errors.
  - No page-level overflow at any width.
  - `textwide2.cjs` at 390 with all disclosures open found no text past the viewport.
- **Lab sweep** (`lightsweep.cjs ".ensemble-flow-figure" 390`, output in `ens/sweep/`): 47 roots and 492 states, covering every select option, every range at both ends and every action button.
  - No console errors.
  - No literal undefined/NaN/Infinity/null.
  - Issues found: the sideways scrolling in finding 1 and the overlaps in finding 7.
- **Narrow bar** (`minfont3.cjs`, 390): every drawing label is 28.8–32 px. None is below 12 px, because drawings never shrink; they pan instead (finding 1).
- **JSX:** `find-jsx-comma-text.mjs` on the topic and all 17 EnsembleFlow files is clean.
- **Figure close-ups** (`figshot.cjs`, 1280): D01, D02, D04, D07, D08, D10, D13, D15, D17, D18, D19, D24, D25, D31, D32, D36, D37, D41, D42 and D44.
- **Not counted:** shared fixed 12 px code blocks that scroll (15–19 `PRE`) and the LessonTable stacking. Note that the `NeuralTable` OOF table (400/350 px) and the WDBC results table (500/350 px) also scroll at 390. They are counted under the shared table item, not here.

## Material findings
1. [E] Every drawing and most figure tables scroll sideways at every width, including 1280 px.
   - **Cause.** `EnsembleFlowCanvas` (`EnsembleFlowCombination.jsx:17–26`) sets the SVG CSS size to `width/16` rem with `max-width: none` (`ensemble-flow-combination.css:21–25`). With a 32 px default font, a 640-unit canvas is 1280 px wide.
   - **Extent at 1280×900.** All 61 `.ensemble-flow-pan` surfaces scroll inside the 760 px column. The widest is 3100 px.
   - **Topic-owned tables also scroll at 1280.** There are 25 of them, using the `ensemble-*-table` and `ensemble-flow-probabilities` classes, and each fixes cell widths in rem. Examples:
     - the 30-feature serving table: 3296 px;
     - the WDBC comparison table: 2192 px;
     - the boosting bound table: 1816 px;
     - the bootstrap membership table: 1758 px;
     - the ballot/probability table (D04): 1418 px.
   - **Consequences.**
     - In the opening figure (`opening-figure-pans-and-titled-1280-32px.png`), the saved line's "+ intercept → forecast 7" and both stump leaves are cut off at the right.
     - In D04 (`vote-table-class1-offscreen-1280-32px.png`), the "Class 1 · delayed" column, which carries the .51/.51/.01 being voted on, is off-screen. The visible part shows only the class-0 bars.
     - D24 (`oof-matrix-sentence-boxes-1280-32px.png`) cuts every "Write P[…]" destination mid-value.
   - This breaks the module vocabulary ("recompose the figure and labels rather than shrinking an entire SVG") and `visuals-and-labs.md` ("recompose wide multi-panel figures into stacked panels at narrow widths rather than scrolling them").

   Fix:
   - Cap canvases at `max-width: 100%`, choose the label size so labels stay at 12 px or more at 390, and stack multi-panel canvases (D01's three panels, D08's member columns, D32's timeline) by measured width.
   - Let the `ensemble-*-table` grids wrap, or recompose them as one card per row/ID. The 30-feature table can show the focused feature plus a disclosure for the rest.
   - Move sentence-length SVG text (for example D39's "Served collection: … fold fits are not served", D36's "Exact probability law: …" and D32's "Fit: earlier feature AND availableAt≤origin …") into the HTML caption.
2. [C] Topic-owned card chrome.
   - Every one of the 47 figures is wrapped in `EnsembleFlowFigure` (`EnsembleFlowCombination.jsx:10–15`). It draws a top and bottom border rule (`ensemble-flow-figure` border-top/bottom) and a bold (650) `figcaption` title *above* the drawing, such as "Fresh fits omit held targets and write into their original row positions".
   - Every lab's controls also sit in bordered `fieldset` boxes, each holding a slider plus a duplicate "Exact value" text box (D04: three 300 px-tall boxes for three probabilities).
   - The skill says "No card chrome … without a border, filled panel, separate heading or 'figure' banner. Replace a bold figure title with the lead sentence before it."

   Fix:
   - Remove the border rules and the bold title.
   - Fold each title's content into the lead sentence that precedes the figure. Most §§ have no lead sentence: the figure follows the H2 directly (§2, §3, §5, §7 and §8).
   - Use one compact control per quantity (a slider with an inline value, or a text box), not both inside a bordered fieldset.
3. [D] Practice answers are already on the page (failure mode 16). Of the 16 exercises, six are answered verbatim and four are answered in part or reachable in a lab:
   - **I** (calibration of the mean at .75/.5). Answered by §10 (`:394`): "The .25 group has actual chance 0, the .5 group actual chance .5, and the .75 group actual chance 1. The mean is not calibrated … member's expected Brier risk is 3/16 … the mean's is 5/32." The D36 figure draws the same grouping.
   - **L** (seed 83, noise .20, tree omitted). §11 (`:424`) prints the complete answer: validation .271679 versus .301336, test 1.243178/.329349/.462221, accuracy .888889, threshold .333333, [[21,15],[1,35]] and cost 19.
   - **M** (align [silver, amber, blue] [.1, .6, .3]). Identical example and answer in §2 (`:67`) and the D06 figure.
   - **N** (project [.8, .3, −.1]). Identical example and answer in §3 (`:108`, [.75, .25, 0] versus [8/11, 3/11, 0]). The D10 projection lab accepts the same vector.
   - **O** (selection leakage for A/D fitted on B, C, E, F). Same setup and conclusion in §8 (`:344`) and D31.
   - **P** (swapped feature names plus refreshed checksum). Answered in §12 (`:490–492`): "Swapping two feature names while retaining old parameters is a stale schema … Merely refreshing a checksum cannot establish …". The D44 invalid-bundle control demonstrates it.
   - **E.** §5 (`:213`) states that half the next mass lies on the wrong subset. §6 (`:237`) states the ε = .5 and ε = 0 cases. The D21 lab reaches ε = .30 and .45 and prints "The finite optimum is 0.4236489" and "0.1003353".
   - **J.** The second half is stated in §12 (`:472`): "constant slopes … does not let those slopes switch with z".
   - **K.** The D39 lab reaches B = 4, K = 5, n = 1000 and prints 20 fold fits, row work 20000 and "Served collection: 4 full-refit bases + 1 meta learner; the 20 fold fits are not served".
   - **A.** D04 and D05 let the learner set probabilities .8, .4, .3 and weights 1, 1, 2 and read both decisions.

   Fix: give each exercise a changed case the page does not contain:
   - **I:** a non-uniform law, e.g. state masses .4/.1/.1/.4.
   - **L:** a different seed or noise level that has not been printed, with the output kept only inside the solution disclosure.
   - **M:** four classes with a missing class.
   - **N:** a four-coordinate vector with two active coordinates.
   - **O:** a feature-selection leak instead of a regularization leak.
   - **P:** a reordered class list.
   - **E:** ask for the next-round distribution of a concrete six-row case.
   - **J:** three members.
   - **K:** unequal folds outside the lab's 1000-row cap.
   - **A:** four members.
4. [B] Author and process language reaches learners throughout (failure mode 12). Rendered-text counts: "retained" ×35, "old" ×30+, "new" ×20+, "original" ×20+ and "historical" ×3, plus internal job and receipt IDs. Examples:
   - "This N7 implementation deliberately uses a different inference tie … It does not change §5/D20's retained zero→+1 rule" (`:255`);
   - "Saved N3 audit; coefficient IDs and selection-label IDs are separate" and "Actual N4 role IDs" (table captions in `EnsembleFlowPermissions.jsx`);
   - "N4/N6 models: original base A–C, meta D–F", "N5 fit: printed θ=…" and "N2 route: …" (figure text);
   - "New `ensemble-combination-core.py` supplies …" (`:73`, `:124`, `:302`, `:346`, `:379`, `:406`, `:438`, `:476`);
   - "The complete retained `combination-arithmetic` program", "The old `api-conventions` program" (`:330`) and "the original NumPy comparison … the new signed sweep" (`:237`);
   - "that historical asset contains grid observations" (`:400`);
   - "These sixteen tasks preserve the original A–L routes and add four transfers" (`:503`);
   - "The relevant written formulas/algorithms were inspected; the recordings were not watched" (`:837`), "A complete accessible primary copy was not obtained" and "Inspected installed 1.9.1 source" (`:841`);
   - "the new changed queries … do not overwrite the original eight-row evidence" (`:478`);
   - "The common Learning compass supplies section navigation, prerequisites and the full program index" (`:27`).

   Fix:
   - Name each programme by what it does ("the combination program", "the stump-sweep program").
   - Delete N/D identifiers and every retained/new/old/original qualifier that describes the revision rather than the subject.
   - Keep the provenance notes about sources in an author record, not on the page.
5. [E] Equations are typed as raw text with ASCII subscripts and braces (failure mode 18). They are written as `<Prose>` strings rather than `MathBlock` or `InlineMath`:
   - f̄(x)=Σ_b w_b f_b(x) (`:53`);
   - τ_j=(Σ_{i≤j}u_i−1)/j (`:110`);
   - Σ_{bc}=Cov(F_b,F_c) (`:144`);
   - σ_noise² (`:154`);
   - L_t=L_{t−1}Z_t … L_T=Π_t Z_t (`:239`; `capture.cjs` flagged the rendered `L_{t−1}`);
   - α_API (`:263`);
   - θ_slopes (`:306`);
   - −log(Σ_b w_b p_b,true) (`:396`);
   - w_b(x)=Σ_j v_bj c_j(x) (`:480`);
   - γ_t and Σ_{t≥1} in exercise F.

   The display equations at `:90`, `:94`, `:114`, `:118`, `:148`, `:211` and `:233` are ordinary paragraphs, so the derivations have no visual equation structure. Fix: render the displayed identities with `MathBlock`, and inline symbols with `InlineMath` or `<sub>`.
6. [C] The central stacking object is not drawn (failure modes 3 and 15). The blueprint's visual contract names an "OOF ownership matrix".
   - D24 is three bordered sentence boxes ("Fit fresh bases on B, C, E, F / held destinations A, D") with arrows to more sentence boxes ("Write P[…] A → [2, −.35]"), followed by an HTML table of predictions.
   - D25 repeats the same table with "unavailable" cells.
   - Nowhere does the learner see the canonical rows × folds grid, in which each row is held in exactly one fold, the fit cells are shaded, and arrows run from each fold's fitted base into its held cells of P.
   - The same applies to D02 (row permissions as three captioned token groups) and D17 (the bagging/boosting/stacking "graphs" as boxes). See gap 1.
7. [E] Labels collide in three drawings (`lightsweep` text-text overlaps, confirmed in close-ups):
   - **D32** `ForwardAvailabilityFigure`: the twelve "row 0 … row 11" labels sit on a 28-unit pitch at 32 px font, so each glyph box overlaps the next at every width. The top-line labels are also clipped by the drawing pan.
   - **D42** `ContextProductFigure`: "Retained exact constructed relation · context z=0" overlaps the "1−z" operand label at range ends z = 0 and z = 1.
   - **D20** `SavedBoostingVoteFigure`, "contradiction" fixture: the duplicated x-tick labels "x=0" and "x=1" are drawn on top of each other.

   Fix:
   - **D32:** row pitch of 36 units or more, or show only the rows in the current fold.
   - **D42:** drop the long label into the caption.
   - **D20:** draw the contradiction fixture's tied rows as one tick with two stacked markers.

## Diagram and illustration gaps
1. **Out-of-fold ownership matrix** (§7, replacing D24 and D25's sentence boxes). Proposed drawing:
   - **Grid.** Six rows A–F down the side, three fold columns across. In each column, cells for that fold's fit rows are filled with the base colour; the two held rows are hollow with an amber outline.
   - **Matrix P.** To the right, the 6×2 matrix P with columns "neighbour" and "line". An arrow from each fold column ends in its two held cells of P.
   - **Target column.** y is drawn as a separate column with a dashed boundary, labelled "teaches the combiner only".
   - **Interaction.** The fold-count step fills the arrows one fold at a time.
2. **Stacking system composition** (§7, before the full-refit figure). One end-to-end drawing:
   - **Training.** Training rows → K fold fits per base → OOF P → meta fit → w.
   - **Serving.** In a second lane, all rows → full-refit bases; at the query, the full-refit bases → base outputs → saved w → forecast.
   - It should mark which arrows carry targets. At present these steps are spread across D24–D28 and the API section, and the learner must assemble the system in prose (failure mode 3, "place in the system").
3. **Bagging versus boosting versus stacking** (D17, §5). It is currently boxed labels. Proposed drawing: three small lanes using the same six-row strip:
   - **Bagging:** parallel bags with multiplicities.
   - **Boosting:** sequential members, with the row-mass strip growing on misclassified rows between them.
   - **Stacking:** fold-held predictions feeding a meta learner.

## Minor findings
1. [C] Colour identity changes meaning between connected views (failure mode 6):
   - teal is "member A = saved line" in §§1–2;
   - in §3 it is "member A residuals" for a different fixture;
   - in §5 (D18) it is "true +1";
   - in §7 (D24–D25) it is "Member A: nearest".

   §3 also labels residual rows A–D next to members A and B ("Row A / A member"), and §§4 and 7 reuse A–F for rows. Fix: give members and rows disjoint names (members M1, M2; rows 1–6), or declare the rebinding at each section start.
2. [C] Lab controls exceed the question (failure mode 4). D18 and D19 have a fixture select, a stage slider with an "Exact value" box, Back/Advance, a reset and an "Advanced: allowed rounds" disclosure. The vocabulary forbids collecting parameters into an advanced grid or disclosure. Fix: drop the round-limit disclosure and the duplicate exact-value box.
3. [E] The table `caption` props repeat the section heading ("7. Teach a combiner with unseen-row predictions", "One fixed real-data experiment"), so the screen-reader caption does not describe the table.
4. [E] "625 probabilities per model,3125 total" (`:400`) is missing a space.
5. [B] The §4 link to Linear & Logistic Regression is absolute (`https://ronak.sh/learn/topic/…`, `:173`); every other cross-link is relative.
6. [B] The prose is extremely dense for an intermediate lesson. Many paragraphs carry three or four qualifications ("This is … not …"), and the same caution about finite results not being guarantees appears after almost every number (failure mode 7). State it once in §1 and §11.
7. [C] The D04 probability bars show class-0 mass first. The question is about class 1 ("delayed"), and the class-1 column is the one pushed off-screen (finding 1).

## Verified clean
- No console errors, no literal undefined/null/NaN/Infinity in any of 492 lab states, and no page-level overflow at any width. Every drawing label is at least 28.8 px at 390.
- `find-jsx-comma-text.mjs` is clean.
- Numbers recomputed with Python `-B` are listed in the opening paragraph. All agree with the prose, figures and solutions.
- No green/olive decoration. Amber is reserved for the combined result and focus.
- The statements about the scikit-learn contract are hedged to an inspected version, and the WDBC study states its provenance, label inversion, split seeds and single test evaluation. None of these were re-executed here.

## Corrections

Fixer: topic author, 2026-11-28, working tree on top of 3f426dcd. Built to `dist-fix-ens` and served on port 7007; checked in Edge with a persistent profile whose default font size is 32 px (computed `html` 32 px) at 1280×900, 390×844 and 768×1024. Evidence is in `docs/teaching/skill-conformance-review/ensemble-methods-stacking/` (`fix-results.json`, `practice-check.py` and the `fixed-*.png` screenshots). Scripts and raw logs are in the session scratchpad (`ens/`).

### Material findings
1. **Scrolling drawings and tables — fixed.** `EnsembleFlowCanvas` now sizes the SVG to the column (`width: 100%`, never wider than width/16 rem, so labels never exceed the root text size) and has no pan wrapper. Every drawing was recomposed for a ~420-unit column (narrow-first layouts, vertical serpentine chains in the WDBC forward view, stacked lanes, 3 × 2 entity grid, etc.); the four long horizontal chains in D01, D03 and D11 keep a wide layout and are recomposed as stacked crop panels (`stack`) whenever the whole drawing would put labels below 12.5 px. Sentence-length SVG text moved into the HTML around the drawing. All 25 topic tables now use `EnsembleFitTable`: it fits the column and, when a table's narrowest layout is still wider than the column, shows one block per row with each value labelled by its column. The 30-feature table now shows the focused feature, with all thirty in a disclosure. Both topic `NeuralTable`s were replaced (the OOF table by the new grid drawing, the WDBC results by `EnsembleFitTable`). Result: zero horizontally scrolling elements and zero page overflow at all three widths, across every lab state of the sweep; the smallest SVG label is 13.0 px at 390, 17.5 px at 768 and 19.2 px at 1280. The opening stump leaves and D04's class-1 column are fully visible (D04 is now HTML bars, class 1 first).
2. **Card chrome — fixed.** `EnsembleFlowFigure` draws no border and no visible title; the title is the figure's accessible name. Every figure now has a lead sentence before it that asks its question (including §§2, 3, 5, 7 and 8, which had none). Controls are one compact label + inline value + slider per quantity (`EnsembleQuantity`); the duplicate "Exact value" boxes and bordered fieldsets are gone; very wide numeric ranges use a single text box. The D18/D19 "Advanced: allowed rounds" disclosure and stage slider were removed (Back/Next round and Reset remain).
3. **Practice leaks — fixed with new numbers and contexts** (recomputed by `practice-check.py`; L by rerunning the program):
   - A: four members, weights 2, 1, 1, 1 (then 3), where the soft vote flips while the hard vote ties. The vote labs have three members.
   - E: a non-uniform six-row distribution with two wrong rows (ε = .35); asks for the next distribution [5/14, 3/26, 3/26, 3/26, 2/13, 1/7].
   - F (also exposed by D22, which called it "the same hypothesis as practice F"): edges .3/(t + 1); bound limit ≈ .890397. D22 keeps its own sequence and no longer names the exercise.
   - I: an uneven law (masses .4/.1/.1/.4, chances .1/.5/.5/.9): member forecasts .18/.82, mean rates .1/.5/.9, Brier 369/2500 and 1589/12500. D36 has no controls.
   - J: three members with quadratic weights (output 29/8); asks which product columns are needed.
   - K: B = 4, K = 6, n = 1450 (beyond the lab's 1000-row cap, unequal folds) and four member latencies (the lab has three).
   - L: `changed-protocol.py` now takes seed 47, noise .26, the neighbour removed and missed-event cost 6; rerun output replaces the catalog output and appears only inside the solution. §11 no longer prints any changed-protocol numbers. The rerun used local scikit-learn 1.7.2 / NumPy 2.4.4; the previous seed-83 configuration reproduced its stored output exactly under that environment before the change.
   - M: four classes with one missing (declared zero) and a margin variant.
   - N: a four-coordinate vector with two active coordinates (projection [.7, 0, .3, 0] vs clip [.6, 0, 1/3, 1/15]). The projection lab accepts three coordinates.
   - O: a target-based feature-screening leak (the body no longer mentions feature sets in that passage).
   - P: a unit change (millimetres for micrometres) that passes schema and checksum; not one of the lab's fault options.
   A rendered-text scan of everything outside the practice section (body, captions, figure text, programme output, open disclosures) finds none of the answer or setup strings (`textscan.json`).
4. **Process language — fixed.** N2–N7 and D-IDs, "retained/new/old/original/historical" revision wording, "New `….py` supplies", inspection/watching notes and the "Learning compass" sentence were removed from learner text, figure text, accessible names, table captions and control labels. Remaining matches of "original" describe the data ("the original labels") and one occurrence of "retained" is inside a program's printed output.
5. **Raw notation — fixed.** Displayed identities use KaTeX `MathBlock` (split into lines so all twelve fit 390 px; one rounds to 1 px); inline symbols use KaTeX or Unicode sub/superscripts (SVG labels use Unicode subscripts at full label size). The latency label no longer prints `^`. The rendered-text scan finds no raw `_`, `^` or TeX outside code and program output; all 116 KaTeX strings render without error.
6. **Central stacking object — drawn.** D24 is now the rows × folds ownership grid (fit cells grey, held cells amber, arrows from each fold's held cells into P, target column y inside a dashed boundary labelled "y teaches only the combiner", fold-by-fold Back/Fill controls) and replaces D24/D25's sentence boxes and both tables. D02 is now a drawing of the six rows with bracketed roles; D17 is gap 3 below.
7. **Label collisions — fixed.** D32 was redrawn on a 24-unit row pitch with every-third time labels (no overlaps); D42 lost the long label (context value is in the readout); D18 (the contradiction fixture) now draws one x tick per distinct value and stacks equal (x, y) markers. The sweep reports no text–text overlap in any state at 390, 768 or 1280.

### Diagram gaps
1. OOF ownership matrix — drawn (D24, finding 6).
2. Stacking system composition — new D24-system figure before the full-refit figure: fit lane (rows → fold fits → P → meta fit → w) and serve lane (query → full-refit members → outputs → × w → forecast), with target-carrying arrows dashed amber.
3. Bagging vs boosting vs stacking — D17 redrawn as three lanes on the same six-row strip: bag multiplicities and parallel fits; per-round mass bars with each stump's mistakes outlined (from the actual trace); fold holds and the fold that wrote each row of P.

### Minor findings
1. Colour identity: §3 residual rows renamed 1–4 (and P rows in the step table 1–3) so letters mean members; boosting classes are now blue (+1) and violet (−1) with no member teal; in §7 the line keeps its §1 teal and the neighbour is rose. Each rebinding is declared at the section start.
2. Lab controls: see finding 2.
3. Table captions now describe the tables.
4. "model,3125" spacing — rewritten ("625 probabilities per model, 3125 in total").
5. Absolute link made relative.
6. Density: the finite-result caution is stated once in the opening route and once in §11; many "this is … not …" qualifiers were cut. Prose was tightened throughout without removing necessary conditions (the technical claims were carried over and their numbers unchanged).
7. D04 shows class 1 first.

### Checks
- Sweep (`ens/sweep.cjs`, every select option, both ends of every range, every button, Back/Next to the ends): 264 states per width at 390, 768 and 1280; no console errors, no literal undefined/null/NaN/Infinity, no horizontal scrolling, no SVG text outside its drawing, no overlapping labels. Page overflow is 0 at all widths in the default state. With every disclosure open at 390 the page is 16 px wider; that comes from the shared code-downloads disclosure ("Practice and optional files"), not from a topic element, and is left to the shared components.
- Closure scripts `wordbreak`, `boxedge`, `arrowtext` (copied from `scratchpad/closure/`, pointed at port 7007): wordbreak finds breaks only at hyphens or dashes and inside 64-character hashes; boxedge finds no text crossing a box edge; arrowtext finds no stroke through text (after fixing the D29 link routing, the D38 threshold line, the D41 "rest of score" label, the D10 unit labels and the D23 empty-state message it first flagged).
- `node scripts/find-jsx-comma-text.mjs` on the topic and all EnsembleFlow files: clean. `npm run check:repository` and `check:content`: pass.
- `LESSON_PYTHON=python node scripts/verify-ensemble-methods.mjs` stops at its first program-output comparison because local scikit-learn is 1.7.2 and `api-conventions.py` prints the version (1.9.1 expected); the model and example files it checks were not changed.
- Not done: no independent review; the shared NeuralTable 14 px inline-code issue is left to the shared follow-up.

## Closure

Closure reviewer: independent (did not write the review or the fix), 2026-11-28.

Build: http://localhost:4798 serves `dist-review11`, built 13:04. That is after the fixer's last topic edit: the topic `.jsx` at 12:54 and the modified `EnsembleFlow*.jsx`/CSS at 12:45–12:54. The other EnsembleFlow files have October dates.

Browser: an Edge persistent profile with `default_font_size` 32; computed `html` was 32px at 1280×900, 390×844 and 768×1024.

Scripts and logs are in `scratchpad/closure/ens13/`:
- `capture.cjs` → `cap/`;
- `layout2.cjs` → `layout2.log`. It reports text rects past the viewport (ignoring the hidden-overflow body), visible elements past the viewport, sideways scrollers, and the distance from each lab's controls to its nearest drawing.
- `figs.cjs` → `figs/`, giving the per-figure block layout;
- `sweep.cjs` → `sweep/sweep-390.jsonl`;
- `minfont3.cjs` → `minfont390.log`.

Verdict: **not closed** — two material items remain, both presentation. Everything else is closed.

### Closed
- **Finding 1 (scrolling), drawings.** No topic drawing or table scrolls at any width; the only scrollers left are program-output `pre` blocks.
- **Finding 1, minimum label size.** The smallest drawing label at 390 is 13.0 px, across 47 figure roots.
- **Finding 1, stacked crops.** D01, D03 and D11 stack as crop panels, and the opening forecast "7 hours" and both stump leaves are visible.
- **Finding 1, D04.** D04 is HTML bars with class 1 first.
- **Finding 1, tables.** Topic tables use `EnsembleFitTable` and fall back to labelled blocks.
- **Finding 2 (chrome).** There is no figure border or visible title, every figure has a lead question, and D18/D19 lost the advanced disclosure.
- **Finding 3 (leaks).** Practices A, E, F, I–P are new cases. A scan of the rendered text before §13 finds none of their answers or setups. I recomputed with Python `-B` (independently of `practice-check.py`):
  - A: .4/.48, then .5 tie and 31/60;
  - E: [5/14, 3/26, 3/26, 3/26, 2/13, 1/7] and α=½log(13/7);
  - I: .18/.82 forecasts, Brier 369/2500 and 1589/12500;
  - J: 29/8;
  - K: folds 242×4 + 241×2, 29000/5800/34800 rows, 18.5/8.5 ms;
  - N: projection [.7, 0, .3, 0] at distance .13, and the clip at distance .158889.

  I reran `changed-protocol.py` (seed 47, noise .26, the neighbour omitted, cost 6) with local scikit-learn 1.7.2. It reproduces the solution exactly: validation picks the stack (.519692), test log loss .470703, Brier .145863, threshold .172550, confusion [[4, 32], [1, 35]], cost 38. Those numbers appear only inside the solution.
- **Findings 4–5 (process language, raw notation).** No N/D IDs or revision wording remain in learner text. There is no raw `_`, `^` or TeX outside code. The two leftovers are inside displayed code (minor 3).
- **Finding 6 and gaps 1–3.** These are drawn and read correctly at 390 (`cap/w390-41`, `-58`, `-62`):
  - the D24 rows × folds grid with held cells, arrows into P, the dashed y column and Back/Fill stepping;
  - the stacking-system fit/serve lanes, with target-carrying arrows dashed amber;
  - D17 as bagging, boosting and stacking lanes on the same six rows.
- **Finding 7 (collisions).** D32, D42 and D18 no longer collide. The 390 sweep covered 32 labs, every select option, both range ends, ±10⁶/0/−10⁻⁶ in every text field and Fill/Next to the end. It found no label overlap, no console error and no NaN/Infinity/undefined/null. The only flags are SVG text outside crop panels that the crop deliberately hides.
- **Minor findings 1–7.** Closed.
- **Unbounded inputs.** Eight free-text list fields have no min/max (forecast, residual, candidate, draw and latency lists; the thirty-feature query; feature 29). Each was driven to ±10⁶, 0 and −10⁻⁶ without a defect.
- **JSX:** `find-jsx-comma-text.mjs` on the topic and all EnsembleFlow files is clean.

### Remaining material items (block closure)
1. **Lab controls sit more than a screen away from their drawing in five labs.** In each, the long exact-value `EnsembleFitTable` was placed between the drawing and its controls. Gap from drawing bottom to first control (`figs.cjs` / `layout2.log`):

   | Lab | 390 | 1280 | Table in between |
   | --- | --- | --- | --- |
   | D32 forward availability | 6205 px | 4678 px | 4432 px card table at 1280 |
   | D28 combiner fit | 2220 px | 1676 px | |
   | D18 boosting round | 2113 px | 754 px | |
   | D23 margin curve | 2161 px | 705 px | |
   | D14 bag fit | 1451 px | 1092 px | |

   At 390 the learner presses "Next round" or changes the origin with the drawing several screens above (`closure-d18-controls-below-table-390-32px.png`). The 768 results are similar (D32 4787 px, D28 1734 px, D18 2015 px).

   Fix: put each lab's controls directly under its drawing, then the live readout sentence, then the exact-value table. Alternatively, move the table into a disclosure after the readout.
2. **The 390 page overflow is topic-owned, and it exists with every disclosure closed.** `scrollWidth` is 406 against 390 in the default state as well as with disclosures open. Visible-element scans attribute it to D44 ("Keep named schemas and every fitted array…"). The list item "Frozen validation choice: the line, with threshold 0.29624271447535583 and p ≥ t positive" has the unbreakable 17-digit number running to 406 px. Because `body` hides x-overflow, the number is visibly cut at the right edge (`closure-d44-threshold-clipped-390-32px.png`).

   The Corrections attribution to the shared "Practice and optional files" disclosure is therefore not right. No disclosure element appears among the elements past the viewport.

   Fix: print the threshold rounded (0.296243) with the full value in the table, or allow a break inside the number.

### Minor (do not block)
1. D01 crop panels sometimes slice a node box at the panel edge: the third panel opens on the right half of the "x < 1.5?" box.
2. The repeated-fits figure ("Hold the request fixed…") stacks the three experiments vertically at every width, yet the text below says "Each column is one imagined training sample". Say "Each block".
3. Displayed code still carries revision wording: the `ensemble-stump-sweep.py` docstring "The old NumPy/native comparison is neither imported nor executed", and a loader comment "never its historical main".
4. The D24 readout prints "-0.35" with an ASCII hyphen, while the grid uses "−0.35".
5. Open items judged:
   - The variance MathBlock's 1 px scroll at 390 is the shared MathBlock item; I accept it.
   - `verify-ensemble-methods.mjs` stopping on the 1.9.1 version string under local 1.7.2 is an environment mismatch. My rerun of `changed-protocol.py` under 1.7.2 matches its displayed output.

### Corrections (closure round 2)

Fixer, 2026-11-28. Rebuilt to `dist-fix-ens`, served on port 7007, Edge profile with a 32 px default font.

1. **Controls more than a screen from their drawing — fixed.** Every lab now runs drawing → controls → live readout → exact-value table. D18, D23 and D14 move their tables after the readout; D28 moves both its P table and its derivative table there; D32's permission table is now in a disclosure ("Every row's times and permissions") after the readout. Measured with `ctrlgap-ens.cjs` (the closure `ctrlgap2.cjs` adapted to this topic's markup; session scratchpad `ens/`), which gives the gap from each lab's controls to the nearest drawing above them:
   - largest gap: 665 px at 390 (D37, screen 844), 358 px at 768 and 1280 (D37, screen 900);
   - D32 410 / 256 / 205 px; D28, D18, D23 and D14 29 px at every width;
   - no table sits between any lab's controls and its drawing.
   D35 and D41 have several drawings; their controls sit 29 px below the drawing they change.
2. **16 px page overflow at 390 — fixed, and the round-1 attribution to the shared disclosure was wrong.** D44's fact list and the §11 prose now print the threshold as .296243 (to six decimals); the full value stays in the saved bundle. Stacked tables now hide their header row (each value already carries its column name), so no hidden header text extends past the column either. A scan of every rendered text node outside code and drawings finds none past the viewport, and page overflow is 0 at 390, 768 and 1280 in the default state and with every disclosure open.

Minors:
1. D01's stump drawing: the second crop panel now starts at x = 308, after the "x < 1.5?" box, so no node box is sliced.
2. The repeated-fits paragraph now says "Each block is one imagined training sample".
3. Revision wording removed from the displayed code: `ensemble-stump-sweep.py` docstring, the `ensemble-oof-state.py` loader comment and the `ensemble-context-gradients.py` docstring. `ensemble-real-comparison.py` still says "No historical main runs." because its SHA-256 is bound in the serving bundle, the checksum payload and `selection-frozen-before-test.json`, which D44 shows as the program identity. Editing it would break that recorded identity, so it is left unchanged (its bytes equal the committed file).
4. The D24 readout uses true minus signs (−0.35).

Checks: the 390 sweep (all labs, every option, range ends and buttons) finds no overlap, scrolling, text outside a drawing, literal word or console error; the rendered-text scan finds no practice answer outside §13. The ledger-row proposal keeps revision 5 with refreshed file hashes.

## Closure recheck (2026-11-28, round 2)

Closure reviewer: independent (same reviewer as the round-1 Closure).

Build: http://localhost:4797 serves `dist-review12`, built 15:21–15:23. That is after every topic source change. The latest are `ensemble-flow-combination.css` at 15:12, `ensemble-real-comparison.py` at 15:06 (byte-identical to the committed file) and `ensemble-context-gradients.py` at 15:03.

Browser: an Edge persistent profile with `default_font_size` 32. I checked 390×844, 768×1024 and 1280×900.

Scripts and output are in `scratchpad/closure/ens13/`:
- `layout2.cjs` → `r2/layout.log`. It runs with disclosures closed and open. It reports rendered text nodes past the viewport (ignoring MathML and visually hidden nodes), sideways scrollers, and the gap from each lab's controls to the nearest drawing in the same figure.
- `figs.cjs` → `r2/figs390/`, giving the block order per figure;
- `order.cjs` → `r2/order390.json` and `r2/order1280.json`, giving page offsets;
- `d41f.cjs` → `r2/d41f.log`;
- `sweep.cjs` → `r2/sweep/sweep-390.jsonl`.

Verdict: **not closed** — one material item remains (the D41 focused-feature control). Everything the round-1 Closure listed is fixed.

### Verified fixed
- **Control gaps.**
  - Every lab whose figure contains its own drawing now runs drawing → controls → readout → table.
  - The largest gap from a drawing to the controls below it is 723 px at 390 (D37, screen 844). By my measure (nearest drawing edge to the first control) other labs are 467 px or less: D32 467, D14 291. Every other lab is 29–416 px.
  - At 768 and 1280 the largest gap is 416 px.
  - D28, D18, D23 and D14 have their controls directly under the drawing.
  - In the HTML-bar labs, D04's controls are 705 px and D05's 735 px below the last bar at 390, which is within the 844 px screen. D31's controls sit directly under its row-role list.
- **Lab order.** D32's permission table is now the disclosure "Every row's times and permissions", after the readout.
- **Page width.** `scrollWidth` equals the viewport at 390, 768 and 1280, with disclosures both closed and open. No rendered text node lies past the viewport at any width. The only elements past the edge are SVG content hidden by the D01/D03/D11 crop panels' own viewBox and KaTeX's internal paths; neither is visible.
- **D44 threshold.** D44 prints "threshold 0.296243" and §11 prints "≈ .296243". The full 17-digit value remains only in a stored-values table, where it wraps.
- **Minors.**
  - D01's stump crop now starts at x=308 (viewBox `308 20 210 230`), so no node box is sliced (`r2/figs390/w390-D01.png`).
  - The repeated-fits text reads "Each block is one imagined training sample."
  - The revision wording is gone from the `ensemble-stump-sweep.py` and `ensemble-oof-state.py` comments and the `ensemble-context-gradients.py` docstring.
  - D24's readout and prose use "−0.35". The grid cell still prints "-0.35" with an ASCII hyphen; see minor 2.
- **Regression sweep at 390.** I covered 32 labs: every select option, both range ends, ±10⁶/0/−10⁻⁶ in every text field, and Fill/Next to the end. I found no label overlap, no sideways scrolling, no console error and no NaN/Infinity/undefined/null. The only flags are text hidden by the crop panels.

### Judgment: "No historical main runs." in `ensemble-real-comparison.py`
**Accepted.** The file's SHA-256 (`cdbbafc3…3f4b`) is recorded in `serving-bundle.json` and `selection-frozen-before-test.json`, and D44 displays it as the program identity of the frozen real-data experiment. Editing the sentence would invalidate the evidence that the selection was frozen before the test. The phrase is one docstring clause inside downloadable code, not lesson prose.

Change it only if the real-data comparison is re-executed and re-recorded. At that point replace it with "Importing this file runs nothing; run it as a script." and record the new hash.

### Remaining material item (blocks closure)
1. **The D41 focused-feature control is thousands of pixels below the drawings it changes, and has no local readout.**
   - **What it changes.** The "Focused feature / Value of feature N" figure (`data-ensemble-job="D41-feature"`) changes the query coordinate used by D41's drawings. Setting the value to 25 changes D41's SVG text and readout (`r2/d41f.log`).
   - **What it shows.** Its own figure contains no drawing, and only a static sentence ("The other 29 coordinates stay fixed …"). It gives no live result.
   - **Distance.** D41's last drawing ends at page y 316,434 at 390, and this control sits at y 326,926, about 10,500 px lower. At 1280 the gap is 6,139 px (`r2/order390.json` and `r2/order1280.json`). In between are D41's own controls and readout, the per-feature table, the thirty-feature disclosure, the 3,286 px nearest-rows table and the 4,549 px output/validation table.

   Fix, either of:
   - Put the focused-feature selector and value field into D41's control block, directly under the D41 drawings and next to the candidate select and the thirty-feature field. Leave the tables after the readout.
   - Or keep D41-feature as its own figure, but give it a live readout: the changed z and contribution for that feature and the new P(malignant) from each saved candidate. Place it directly after D41's readout, before the tables.

### Minor (do not block)
1. The docstring in `ensemble-stump-sweep.py` still says "The eight rows below are a new fixture." That is borderline revision wording; "a separate fixture" would do.
2. The D24 grid cell for A prints "-0.35" with an ASCII hyphen, while its readout uses "−0.35".
3. The shared MathBlock 1 px case at 390 and the `verify-ensemble-methods.mjs` version mismatch are unchanged from round 1. Both were accepted there.

### Corrections (closure round 3)

Fixer, 2026-11-28. Rebuilt to `dist-fix-ens`, served on port 7007, Edge profile with a 32 px default font.

1. **D41 focused-feature control far from its drawings — fixed.** The separate "D41-feature" figure is gone. Its feature selector and value field now sit in D41's own controls, together with the thirty-feature vector, directly under the per-feature drawings: line, Gaussian classes, normalization and nearest neighbour. The combination drawing follows, with the saved-candidate selector and Reset directly under it. Then come the readout and, last, all the tables: the focused-feature row, the thirty-feature disclosure, the nine nearest rows and the eight-rule outputs. The value field's range note moved into the readout.
2. **Control-gap measure, every control counted.** `ctrlgap-each.cjs` (session scratchpad `ens/`) measures each select, input, textarea and button inside a figure's control rows. For each one it takes the distance to the nearest drawing of the same figure, above or below; the "drawings" are SVG canvases, the HTML probability bars and the dataflow steps. No figure now keeps its controls apart from its drawing.
   - Results: 93 controls; none is more than one screen from its drawing at 390 (screen 844), 768 or 1280 (screen 900).
   - The largest gaps: 721 px at 390 (D39 Reset) and 560 px at 1280 (D28 Reset).
   - D41's controls are 29–233 px from their drawings at 390.
   - To get there:
     - D37's legend paragraph moved below its readout.
     - D28's matrix field is shorter: a three-line box with a short label, and the input format moved into the readout.

Minors:
- `ensemble-stump-sweep.py`'s docstring now says "The eight rows below form this program's own fixture."
- The D24 grid cells print true minus signs (−0.35), as does its readout.
- `ensemble-real-comparison.py` is unchanged, as accepted.

Checks:
- The 390 sweep over all labs finds no overlap, scrolling, text outside a drawing, literal word or console error.
- Page overflow is 0 at 390 with every disclosure open.
- The rendered-text scan finds no practice answer outside §13.
- The ledger-row proposal keeps revision 5, with refreshed hashes.

## Closure recheck (round 3, 2026-11-28)

Closure reviewer: independent (same reviewer as rounds 1–2).

Build: http://localhost:4797 serves `dist-review14` (directory time 15:47). That is after the last topic edits: `EnsembleFlowServing.jsx` at 15:39, `EnsembleFlowProbability.jsx` and `EnsembleFlowStacking.jsx` at 15:35.

Browser: the 32 px Edge profile, at 390×844 and 1280×900.

Scripts and output are in `scratchpad/closure/ens13/r3/`:
- `layout3.cjs` → `layout3.log` and `layout.json`. It measures every input, select, textarea and button separately: the distance to the nearest drawing in its own figure. It counts SVG canvases and the HTML probability bars as drawings. It also checks text rects and page width with disclosures closed and open.
- `../figs.cjs` → `figs390/`, giving the block order;
- `../order.cjs`;
- `../sweep.cjs` → `sweep/sweep-390.jsonl`.

Verdict: **not closed** — one small material item remains, at 390 only (D04/D05 slider order). Everything else is closed.

### Verified fixed
- **D41.** The separate D41-feature figure is gone. At 390 the focused-feature selector (y 1500), the value field (1647) and the thirty-feature field (1802) sit directly under the four per-feature drawings, which end at 1471. The candidate selector sits directly under the combination drawing. The readout and all four tables come after.
- **D37 and D28.**
  - D37's controls start 28 px under its probability field, and its legend paragraph is after the readout.
  - D28's constraint selector, λ field, matrix box and Reset start 29 px under its row drawing. Reset is at 821 px from the drawing top, within one screen.
- **Per-control distances.** These are measured from each control to the nearest drawing in its figure.
  - Every SVG lab is within one screen at both widths.
  - D31's controls sit directly under its row-role diagram (`figs390/`; the list items end 68 px above the first control). My script's 1–2k px figure for D31 is an artifact: it did not recognise the nested list as the drawing.
  - At 1280 every control, D04 and D05 included, is within 900 px; the largest is 697 px.
- **Page width.** The document width equals the viewport at 390 and 1280, with disclosures closed and open, and no text node is clipped.
- **Minors.**
  - The `ensemble-stump-sweep.py` docstring reads "The eight rows below form this program's own fixture. The NumPy comparison program is separate…". There is no revision wording.
  - D24's grid cells and readout print "−0.35" with a true minus.
- **Regressions.** The 390 sweep covered 31 labs, every option, both range ends, the extreme text inputs and Fill/Next to the end. It found no overlaps, no scrolling, no console errors and no literal words; the only flags are the hidden crop-panel text.

### Remaining material item (blocks closure, 390 only)
1. **D04 and D05: the B and C sliders and Reset sit more than one screen below the bars they change.**
   - **Layout at 390.** Each figure runs: member bars (D04 rows end at y 1087; D05 at 1825), then the soft-vote line, the hard-vote line, the 205 px scale sentence, and only then the three sliders and Reset.
   - **Distances from the last member bar,** measured per control:

     | Lab | A | B | C | Reset |
     | --- | --- | --- | --- | --- |
     | D04 | 705 px | 826 px | 947 px | 1068 px |
     | D05 | 735 px | 856 px | 977 px | 1097 px |

     The screen is 844 px (`closure3-d04-sliders-below-votes-390-32px.png`). A learner moving C cannot see C's bars.
   - The fixer's "721 px maximum" evidently measured to the vote lines or the first control.
   - Fix: put the three sliders and Reset directly under the member bars. Then follow with the soft/hard vote result lines, which change live, and finally the "Every bar uses the same scale…" note. That leaves every control within about 420 px of its bars at 390.

### Corrections (closure round 4)

Fixer, 2026-11-28. Rebuilt to `dist-fix-ens`, served on port 7007, Edge profile with a 32 px default font.

1. **D04 and D05: sliders too far below the bars — fixed.** The vote lines and scale note were split out of the member bars into their own `VoteSummary` block. Both labs now run: member bars → sliders and Reset → soft/hard vote lines → scale note → readout sentence. Each control's distance from the member bars it changes, measured with `ctrlgap-each.cjs`, where the drawing for these labs is the bars alone:

   | Lab | A | B | C | Reset |
   |---|---|---|---|---|
   | D04 at 390 | 77 | 198 | 318 | 381 px |
   | D05 at 390 | 77 | 198 | 318 | 381 px |
   | D04 and D05 at 1280 | 77 | 198 | 318 | 280 px |

2. **Per-control recheck of every lab.** The same rule was applied to all 93 controls, at 390 (screen 844) and at 768 and 1280 (screen 900): each control's distance to the nearest drawing of its own figure. None is over one screen.
   - Largest gap at 390: 721 px (D39 Reset).
   - Largest gap at 768 and 1280: 560 px (D28 Reset).

Checks:
- The 390 sweep over all labs finds no overlap, scrolling, text outside a drawing, literal word or console error.
- Page overflow is 0 at 390 with every disclosure open.
- The ledger-row proposal keeps revision 5, with refreshed hashes.

## Closure recheck (round 4, 2026-11-30)

Closure reviewer: independent (same reviewer as rounds 1–3).

Build: http://localhost:4797 serves `dist-review15`, built 2026-11-30 22:08. That is after the last topic edit (`EnsembleFlowCombination.jsx`, 2026-11-28 15:57).

Browser: a fresh Edge session on the 32 px persistent profile, at 390×844 and 1280×900.

Scripts and output are in `scratchpad/closure/ens13/r4/`:
- `layout3.cjs` → `layout3.log` and `layout.json`, measuring every control separately;
- `../figs.cjs` → `figs390/`;
- `../d31.cjs` → `d31.log`. It changes each D31 select and records which parts of the drawing change.
- `../sweep.cjs` → `sweep/sweep-390.jsonl`.

Verdict: **not closed** — one material item remains: D31. That item is a correction to my own round-3 recheck.

### Verified fixed
- **D04 and D05 order.** Both now run member bars → three sliders and Reset → soft-vote line → hard-vote line → scale note → readout (`figs390/`).
- **D04/D05 distances.** Measured per control at 390, from the last member bar: A 77, B 198, C 318 and Reset 381 px. At 1280: 77, 198, 318 and 280 px.
- **Other labs.** Apart from D31, every control in the lesson is within one screen of its drawing. The largest gaps are 721 px at 390 (D39 Reset; D32 Reset 677) and 560 px at 1280 (D28 Reset).
- **No regressions.**
  - The page is exactly the viewport width at 390 and 1280, with disclosures closed and open, and no text node is clipped.
  - The 390 sweep covered 31 labs, every option, both range ends, extreme text inputs and Fill/Next to the end. It found no overlaps, no scrolling, no console errors and no literal words.

### Remaining material item (blocks closure)
1. **D31's two selects and Reset sit far below the only diagram they change.**
   - **Layout.** D31 has two row diagrams:
     - the upper one, at y 0–790 at 390, covers labels choosing the setting, the coefficient fit and A's row of P;
     - the lower one, at 1245–2547, covers the twelve-row outer-assessment programme.

     The "Held row" select, the "Where the setting is chosen" select and Reset sit after both, at 2673, 2870 and 2959.
   - **What the controls change.** `d31.log` changes each select and compares the diagram rows. Both selects change only the upper diagram's rows (0–287, 328–513, 554–790). The lower diagram is static.
   - **Distance** from the upper diagram's last row to each control: 1883, 2080 and 2169 px at 390 (screen 844), and 1013, 1159 and 1147 px at 1280 (screen 900). See `closure4-d31-controls-below-second-diagram-390-32px.png`.
   - **Correction to round 3.** In round 3 I dismissed my 1–2k px D31 figures as a measurement artifact. That was wrong. The figures were right. The fixer's measure passes D31 only because it uses the nearest drawing, which is the static lower diagram.
   - **Fix:** put the two selects and Reset (and the live sentence "A enters neither…") directly under the upper diagram. Then the "Outer assessment, fold 1…" paragraph and the lower diagram can follow, or the lower diagram can become its own static figure.

### Corrections (closure round 5)

Fixer, 2026-11-30. I rebuilt `dist-fix-ens` and started a fresh server on port 7007, viewed in an Edge profile with a 32 px default font.

1. **D31 controls below the static diagram — fixed.** D31 now reads in this order:
   1. the upper row diagram, which the controls change;
   2. the "Held row" and "Where the setting is chosen" selects, and Reset;
   3. the live sentence ("A enters neither…");
   4. the outer-assessment boundary with its static diagram;
   5. the audit disclosure.

   At 390 the controls sit 90, 287 and 376 px from the upper diagram; at 1280 they sit 90, 236 and 224 px.
2. **Control-gap measure now follows the drawing each control actually changes.** The new script is `ctrldiff.cjs` in the session scratchpad `ens/`; its output is in `control-diff-390.json` and `control-diff-1280.json` in this folder. For every control in every figure it:
   - records the markup of every drawing on the page (SVG canvases, probability bars, dataflow steps);
   - operates the control: the next select option, the other end of a range, an edited text value, or a click on a button or checkbox;
   - diffs every drawing and measures the distance to the nearest drawing whose markup changed. A changed drawing in the control's own figure takes precedence. A validation message that replaces a drawing counts as a change, as in D44's fault selector.
   - Selects and ranges are restored after each measurement.
   - Before Reset or Reload is measured, the figure is first perturbed through its first control.
   - A control that starts disabled is retried after the following control, so D18's "Back one round" is measured after "Next round".

   Result: at 390 (screen 844) and at 1280 (screen 900), all 93 controls change some drawing, and none is more than one screen from the drawing it changes.
   - Largest gaps: 721 px at 390 (D39 Reset) and 560 px at 1280 (D28 Reset).
   - D04/D05 sliders: 77, 198 and 318 px. D41 controls: 29–233 px.
3. **Change found by the new measure: D18 "Back one round".** The new measure showed that stepping back from round 1 to round 0 changed no drawing in D18, because round 0 shows the same round-1 candidate; only the later figures changed. D18's Back button is now disabled at round 1, so every press visibly changes D18. The margin view's round selector still reaches round 0.

Checks:
- The 390 sweep over all labs finds no overlap, scrolling, text outside a drawing, literal word or console error, and page overflow is 0.
- The ledger-row proposal keeps revision 5, with refreshed hashes.

## Closure recheck (round 5, 2026-11-30)

Closure reviewer: independent (same reviewer as rounds 1–4).

Build: http://localhost:4799 serves `dist-review16`, built 22:36. That is after the last topic edits: `EnsembleFlowBoosting.jsx` at 22:23 and `EnsembleFlowPermissions.jsx` at 22:14.

Browser: the 32 px Edge profile, at 390×844 and 1280×900.

Scripts and output are in `scratchpad/closure/ens13/r5/`:
- `ctrldiff.cjs`: the fixer's diff-based measure, which I read in full and ran against 4799 on my own profile;
- `d18.cjs` → `d18.log`;
- `layout3.cjs` → `layout3.log`;
- `../sweep.cjs` → `sweep/sweep-390.jsonl`.

Verdict: **CLOSED** — every material finding, every diagram gap and every minor finding from the original review and from rounds 1–4 is resolved or has an accepted reason.

### Checked
- **D31 order.** D31 now reads, at 390:
  - the upper row diagram (y 0–790);
  - the controls block: "Held row" select, "Where the setting is chosen" select and Reset, at 822–1248;
  - the live sentence (1270);
  - the outer-assessment boundary with its static diagram (1558–3319);
  - the audit disclosure.

  Both selects change only the upper diagram (round 4 `d31.log`). They now sit 32 px below it.
- **D18 stepping.**
  - "Back one round" is disabled at "Round 1 of 8", becomes enabled after "Next round" (Round 2), and is disabled again after stepping back.
  - "Next round" is disabled at "Round 8 of 8".
- **The fixer's control-to-changed-drawing measure.** I read `ctrldiff.cjs` before running it.
  - **What it does.** It operates every select, input, textarea and button in each figure's controls, diffs the markup of every drawing on the page, and measures the distance to the nearest drawing that changed, preferring one in the control's own figure. It perturbs the figure first before measuring Reset.
  - **Results** (93 controls at each width):

    | Width | Screen | Over one screen | Changed no drawing | Page errors | Largest gaps |
    | --- | --- | --- | --- | --- | --- |
    | 390 | 844 px | 0 | 0 | 0 | D39 Reset 721; D32 Reset 677; D39 "Training rows" 657 px |
    | 1280 | 900 px | 0 | 0 | 0 | D28 Reset 560; D39 "Training rows" 504 px |

    That matches the fixer's `control-diff-390/1280.json`. My own count of controls in figures is also 93.
- **No regressions.**
  - The page is exactly the viewport width at 390 and 1280, with disclosures closed and open, and no text node is clipped.
  - The 390 sweep covered 31 labs, every option, both range ends, extreme text inputs and Back/Next/Fill to the ends. It found no overlaps, no scrolling, no console errors and no literal words.
