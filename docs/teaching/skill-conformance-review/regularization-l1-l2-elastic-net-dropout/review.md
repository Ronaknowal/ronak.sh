# Regularization (L1, L2, Elastic Net, Dropout) — skill-conformance review

Reviewed: 2026-12-02, source as of commit 3f426dcd plus working tree. The lesson files are unmodified in the working tree:
- `src/learn/data/topics/regularization-l1-l2-elastic-net-dropout.jsx`;
- `src/learn/components/lesson-labs/Regularization{Figures,Labs,Shared}.jsx`, `regularization-labs.css`;
- `src/learn/data/regularization-{data,models,examples}.js`.

Reviewer: independent.
Verdict: material improvements

## State of the topic, and what remains unfinished

The ledger row records revision 3 (concept-intuition, 26 September 2026) with both phases complete and `nextAction` "Current concept-by-concept revision is implemented and reviewed". The handoff restart map disagrees: "Assessment/design work remains under its existing Classical ML owner; a complete new revision was not released." The live page is revision 3, written before the current skill and the Classical ML visual vocabulary.

The unfinished work is in `docs/teaching/classical-ml-reading-flow/regularization-l1-l2-elastic-net-dropout/assessment-design/`. Its own `checkpoint-status.json` says "partial design checkpoint; not author-ready". Against its plan:
- **Present:** intake bindings, the existing-lesson assessment, the composed reading-flow design (`reading-flow-design.md`, 41 drawing jobs, 13 investigation groups, 11 programme contracts and 22 solved tasks named in prose), the research access ledger, the ten original practice blocks and the three decoded original programmes.
- **Missing:** the companion files the design says to read with it — `drawings-and-investigations.md`, `programmes-practice-and-resources.md` and `design-fixtures.json` — do not exist. The checkpoint itself lists them as pending: "Complete 41 drawing contracts and 13 small investigation groups", "Complete 11 programme and 22 solved-task contracts", "New constructed arithmetic checks only", "Whitespace/prose refinement of current reading-flow draft", "Full author readback and different-review handoff". It notes that "Attempted drawing-contract generator failed … no drawing-contract file exists".
- **Not done at all:** the different independent design review, any manuscript, the eight new programmes and their executed outputs, the twelve new practice tasks, the runtime, browser checks and a ledger revision. The design files also have run-together words throughout (for example "atlambda1", "D41's exactridgeeffectivecount"), so they need the planned prose pass before an author can use them.
- **Ledger mismatch:** the ledger row does not mention the open design; its `nextAction` reads as closed. A future owner should record the open design state in the row.

What remains to be authored, in order: the two companion contract files and fixtures; an independent design review; the full content-first manuscript (sections 1–11 in reading-flow form with the drawings D01–D41, the fold-local `Ridge alpha = n_fit·λ` derivation, the λ=0 duplicate line, the lasso duality gap and the NML example); the eight new programmes with executed output; the twelve new tasks; then implementation on the shared `lesson-flow` surface. The findings below are what that rewrite must fix; most of them are the same defects the design already identifies.

Evidence: http://localhost:4798/learn/topic/regularization-l1-l2-elastic-net-dropout (`dist-review11`, a production build of the current source). The Edge persistent profile has `default_font_size` 32, and computed `html` is 32px at 390, 768 and 1280. Scripts and outputs are in `scratchpad/review/cml16/` (`reg/`): `capture2.cjs` (shots, text dump), `scan16.cjs` (scrollers, frames, painted green, lab layout), `ctrldiffg.cjs` (control distance), `textclip.cjs`, `labelcheck16.cjs` (lines through labels, label size, lab sweep with typed extremes), `words.py` (author words, run-ons). No console errors in any run.

Numbers I recomputed with Python -B agree: four-row objectives 2.29 / 2.58 / 2.496667; lasso λ=0.5 slopes (2.5, 0); dropout practice 7/6; smoothness (3,5,3) → (3.5,4,3.5) and identity (1.5,2.5,1.5); AIC/BIC 306/302 and 313.8155/315.0259; practice 9 164/162 and 167.8240/169.6481; factor optimum at λ=0.25 product 0.5, total 0.375.

## Material findings
1. [D] Practice answers are on the page or reachable in a lab for 7 of 10 tasks.

   | Task | Where the answer is shown |
   | --- | --- |
   | 1 | Threshold lab accepts z = −2.4, λ = 0.6, ρ = 0 / 1 / 0.5 (ranges z ±4, λ 0–4) and prints the three coefficients |
   | 2 | Coordinate lab: λ = 0.5 on the default rows gives (2.5, 0); its "add 7 to every target" preset shows the intercept-only shift |
   | 4 | Coordinate lab "Two rows of duplicate sensors" preset with targets edited to ±3 and λ = 0.5 |
   | 5 | Dropout lab preset button "Practice 5: x = (1, 2), w = (2, 0), y = 1, q = 0.75"; the solution says "The dropout investigation loads this exact fixture from its practice preset" |
   | 6 | §5 prose: "The λ=0.001 final lasso refit … keeps all twenty terms" and "At λ=10 it leaves none and predicts the training mean" |
   | 7 | Figure 6 table "Four strengths under the same reduction" has the λ = 0.1 row (product 0.8, magnitude, data, penalty, total) |
   | 10 | Figure 7 table "Adding a constant to every input": 3, 5, 3 → 3.5, 4, 3.5 and identity 1.5, 2.5, 1.5 |

   Tasks 3, 8 and 9 are clean (task 3 applies the stated mapping to new row counts). Fix: change every task's operands and context (for example task 5 with three inputs and q = 0.6, task 10 with (1,4,2) and λ = 2), remove the practice presets, and drop the λ = 0.1 and (3,5,3) rows from the figures.
2. [C] The core mechanisms are tables and sentence cards, not drawings, and the labs are dashboards.
   - The coordinate-descent investigation ("Fit the residual, then inspect the prediction") has 26 controls (12 row fields, λ, ρ, order, "Output to predict", row, sweep and six preset buttons) and **no drawing at all**: 11,355 px tall at 390, all tables. The airfoil trace investigation has 10 controls, three buttons and no drawing either (13,534 px at 390).
   - Every lab opens with a separate `<h3>` title and Reset header inside a bordered `section.rg-investigation` card, and figures are stacks of bordered `div.rg-panel` cards (25 frames on the page). The section vocabulary asks for figures and labs in the text with no card frames or lab headings.
   - The threshold and dropout labs carry five and four preset buttons beside 3 and 6 numeric fields; the coordinate lab's "Output to predict" select asks the learner to choose something to predict.

   Fix: follow the design's D09–D13 (four rows → centred arrays → partial residual → one coordinate update → sweep, drawn as aligned cells with arrows naming what travels) with one to three controls under the drawing, and D18/D20 for the airfoil fold topology and one prediction's twenty contributions as a drawn bar chain.
3. [C] Controls sit far from the drawings they change (`control-distance.txt`).
   - At 390 (844 screen) 23 of the 23 controls that change a drawing are more than one screen away: threshold lab 954–3709 px, dropout lab 1620–4573 px. At 1280 (900 screen) 10 are over: threshold Reset 1611 and λ 938, dropout fields 1005–2020 px.
   - The controls are all above the drawing, separated by range captions, preset walls and tables. The 37 other controls (coordinate and airfoil labs) change no drawing because those labs have none.

   Fix: put each lab's drawing first and its one to three controls directly under it.
4. [E] Tables scroll sideways at every width: 25 at 390, 20 at 768 and 21 at 1280 (`.rg-table-scroll`). Examples at 1280: the twenty-term airfoil trace 1655/692 px, the coordinate update table 1383/692, the six two-coordinate problems 1317/745, the development results 1136/745. In Figure 1 the metres/centimetres card cuts "unchanged" and "÷ 10,000" at the right edge (`objective-figure-green-and-scrolling-table-1280-32px.png`). Fix: wrap cells at word boundaries and switch to labelled row cards when a table cannot fit, as the closed Classical ML lessons do.
5. [E] Lines run through labels in seven drawings (labelcheck at 390, confirmed on the shots):
   - threshold-lab objective plot: the grid line through "w* = 0" (and every "w* = …" state across the sweep) and the total curve through it;
   - the z → w map: the grid line and the band rectangle through "threshold band";
   - Figure 2's six constraint panels: contour circles and region outlines through "z" and the axis tick "2"/"−2";
   - Figure 3 (duplicate plane): axes through "0", the faint contour through "0.5" and "elastic net";
   - Figure 6 (factor curve): grid lines through "(2, 0.5)", "optimum" and "dashed: ab = 1".

   SVG text is also small: 41 labels at 10.3–10.5 px at 390 (threshold plots, mask tree, output stems). Fix: move each label off its line with a leader or a clear background, and recompose the 390 layouts instead of shrinking the whole SVG.
6. [C] Green is used as a meaning colour and named in learner text. `#8eb9a5` (sage) strokes the data-cost curve, the lasso path, positive bars and the code payload; `#4f6a5d` and `#3d4f47` fill faint states. Figure 1's key says "dashed green the data cost", and Figure 4's says "dashed green lasso". Fix: use the vocabulary's blue/rose/violet roles with direct labels, and rewrite the keys.
7. [B] Author and revision words reach learners.
   - "recorded" attached to runs and outputs: Figure 4 "These are the recorded development results"; the table "Recorded development results, rounded to six decimals"; the airfoil lab's "Recorded measurements" button, its "recorded" table column and "unchanged from the recorded row"; §5 "that row's recorded prediction"; "The recorded coordinate order was feature 1, then feature 2"; the readiness row "Read the recorded airfoil path".
   - "manuscript": the table caption "Matching each estimator to this manuscript's objective" and column "Settings matching this manuscript".
   - "fixture": practice 5's solution ("loads this exact fixture from its practice preset").
   - "inspected" as author process: "The inspected tomography reconstruction example", "The inspected MDL tutorial", "an inspected criterion/path visualization".
   - "The supplied .dat is tab separated" in the airfoil programme's comment.

   Fix: describe the subject ("the development results", "the measured row", "our objective"), and cite sources by what to read.
8. [A] Figure 4's caption is false: it says "no curve drawn between the fitted points", but the figure joins the six fitted strengths with polylines for every family and fold (`RegularizationFigures.jsx` lines 302–328). Either draw points only, or say the joining lines only show order between sampled λ values.
9. [E] Clipped inline text at 390: practice 1's solution sets "−21/13≈−1.615385." as one unbreakable run; with the solution open it ends at x = 532 on a 390 page (page scrollWidth 532, clipped by `body { overflow: hidden }`), so the number and the full stop are cut. Fix: allow a break after "≈" or format the value with a space.

## Diagram and illustration gaps
1. **The fitted object and one coordinate update** — currently tables only (the coordinate lab). Proposed drawing: the four rows as aligned X/y cells with their means, the centred Z/t arrays, the maintained residual, one column's partial residual (with the 10 − 8 + 3 = 5 row traced), the threshold and division, and the residual column being replaced; arrows name what travels. (Design D09–D11.)
2. **The airfoil pipeline** — currently prose and a 20-row table. Proposed drawing: 1,503 rows → 1,200 development / 303 reserved, three folds of 800/400, each fold's scaler and estimator fitted on its own training rows with arrows into the validation transform, and the refit on all 1,200 rows. (Design D17–D18.)
3. **One airfoil prediction** — currently a 20-row table. Proposed drawing: five raw inputs → twenty terms → standardized values → twenty signed contribution bars on one dB ruler that sum from the intercept to 124.465 dB, with the 1,250 → 1,750 Hz change overlaid. (Design D20.)
4. **Dropout on a network** — currently a probability tree and output stems. Proposed drawing: the two-input linear unit with mask gates on each input, the four masks as four small copies with dropped edges greyed and their outputs and losses, then the train/eval switch. (Design D21–D23.)
5. **Early stopping vs ridge filters** — currently a table. Proposed drawing: both filters against direction eigenvalue on one plot. (Design D29.)
6. **MDL code and the ridge smoother** — the bit code is a text row; draw the 17-bit and 5-bit messages as bit cells with the flag, and the design's D39 finite NML table as bars.

## Minor findings
1. The page is long for its stated time ("~65 min first pass · ~120 min complete read + 70–110 min code and practice"); the labs alone are 6,000–13,500 px each at 390.
2. The threshold lab's caption "A preset fills in inputs only; it never preselects the outcome" is process reassurance rather than teaching.
3. `duplicateAnalysis` treats any ρ < 1 as unique, which is wrong at λ = 0 (the whole line w₁ + w₂ = 2 minimizes for every ρ). The page only calls it at λ = 1, so nothing false renders today; the design records this for the rewrite.
4. "The later deep lesson owns mask placement" uses ownership language in learner prose.

## Verified clean
- Computed html font 32px at all three widths. No console or page errors in capture, scans or the lab sweep (36 + 118 + 49 + 52 states at 390, including typed ±1,000,000, 0, −0.000001, 1e309, letters and empty strings): no `undefined`, `NaN`, `Infinity` or `null` values, and no label drawn outside its SVG.
- No raw TeX, `_` or `^` in learner prose; the three "null" scan hits are "null space".
- No internal IDs and no letter/digit or letter/minus run-ons in rendered text.
- The comma-expression scan (`node scripts/find-jsx-comma-text.mjs`) is clean for the topic and its three component files.
- The scalar table, KKT statement, ridge normal equations, SVD filters, dropout expectation and AIC/BIC derivations are correct and carefully qualified; library objective mapping (`Ridge alpha = n_fit·λ`, `Lasso alpha = λ`) is right.
- Not counted (shared follow-ups): MathBlock panning at 390 (16 equations), code-block `pre` scrolling.


## Corrections

Author fix of live revision 3, 2026-12-02 (mode: improve, scoped to this review). Files changed: the topic entry, `RegularizationFigures.jsx`, `RegularizationLabs.jsx`, `RegularizationShared.jsx`, `regularization-labs.css`, `regularization-models.js` (duplicateAnalysis only) and one programme comment in `regularization-examples.js`. Nothing under `assessment-design/` was touched: that partial redesign stays unreleased and unauthored, and this fix does not close it. Evidence: `fix-results.json`, `practice-check.py` and three screenshots in this folder; scripts and full outputs in `scratchpad/fix-reg/` (server 7024, `dist-fix-reg`, Edge profile with a 32 px default font).

Material findings:
1. **Practice leaks (fixed).** Tasks 1, 2, 4, 5, 6, 7 and 10 have new numbers and new contexts, with recomputed hints and solutions: 1 a sensor drift with z = −5.4, λ = 1.2 (outside the threshold lab's z range of ±4); 2 four shops with targets (6.5, 2.5, 3.5, −0.5), λ = 1.6, shift +4 (slopes (0, 0.4), intercepts 3 and 7); 4 three identical thermometers, rows x = ±2, targets ±5, λ = 1 (sum 2.25); 5 three inputs x = (1, 2, −1), w = (1.5, 0, 2), y = 0.5, q = 0.6 (31/12); 6 a constructed comparison on another dataset (44 terms, 3.10 vs 3.12, λ = 5); 7 two gains in series, ½(ab − 2)² + 0.3(a² + b²) (p* = 1.4, total 1.02); 10 thermometers reading (10, 12, 10) (difference (10.5, 11, 10.5), identity (5, 6, 5)). The "Practice 5" preset and every other preset are gone, the λ = 0.1 row is gone from the factor table and the (3, 5, 3) shift table is gone from the smoothness figure. `practice-check.py` recomputes every changed answer and scans the rendered text before the practice section: 0 hits. No lab can reach a practice setup (threshold z ±4; coordinate lab only its two fixed row sets; dropout lab only x = (2, 1), w = (1, −1), y = 1).
2. **Labs without drawings (fixed).** The coordinate lab is now a drawing: centred Z₁, Z₂, the residual before the visit, the partial residual rⱼ and the residual r′ after the update as aligned cells, with the coefficient plane showing one axis-parallel move per visit and the converged ring. Controls: rows (orthogonal / correlated), λ, coordinate visit. The airfoil lab is now a drawing of the five inputs and the twenty contributions as steps on one dB ruler from b to ŷ, with the 1,250 Hz steps as grey outlines when the frequency moves; one frequency slider and a reset. The dropout lab draws the unit with its two mask gates and the four masks as four copies with dropped edges dashed; q slider and a training/evaluation switch. The threshold lab keeps its two plots and three sliders.
3. **Controls far from drawings (fixed).** Every lab and figure reads drawing → controls → readout → tables, inline with no frame and the title kept as a screen-reader heading. Figure-local diff (`ctrldiffg.cjs`): 12 controls change a drawing; 0 over one screen at 390 (largest 454 px) and at 1280 (largest 250 px). The path figure was split: a static error figure and a coefficient-path figure whose three selects sit directly under its drawing (the "follow one term" select was dropped).
4. **Figure 4 caption (fixed).** It now says the dots are the six fitted strengths, the lines only show their order and nothing was fitted between them. "Recorded" is gone.
5. **Lines through labels (fixed).** Tick labels moved to the margins, plots clip to their box, the "z", "w*", "threshold band", "(2, 0.5)", "optimum" and ridge/elastic labels moved into free space or margins with leaders, and the factor curve is now actually dashed. All labels have a dark halo and are 13/12 viewBox units. `tsne/labelcheck.cjs`: 0 issues on 30 drawings and 47–48 lab states at each of 390, 768 and 1280, no label under 12 px.
6. **Scrolling tables (fixed).** A topic `Table` wraps cells, turns into labelled cards when it still cannot fit, and shows a 12-row excerpt with "Show all" for the 18- and 20-row tables. No table or drawing scrolls at 390, 768 or 1280; the only remaining scrollers are KaTeX display equations and code blocks (shared follow-ups). The metres/centimetres table is a plain table in the prose ("the same" replaces "unchanged").
7. **Clipped value (fixed).** Practice 1 is new and its values are short (−2.454545, −4.2, −3). `textclip.cjs` with solutions open: 0 clipped visible words at 390, 768 and 1280 (only the visually hidden lab titles are reported).
8. **Sage green (fixed).** No green remains in the topic's code. Local roles are declared in the CSS and labelled in each drawing's key: amber total/selection, blue data cost/ridge/positive, rose penalty/lasso/negative, violet elastic net, grey context. The keys no longer name green.
9. **Process wording (fixed).** No "recorded", "supplied", "author", "manuscript", "inspected", "fixture", "original", "new", "unchanged", "earlier", "retained" or "preserved" in rendered text (`words.py`); "owned by"/"owns" became "taught in"; the programme comment reads "The .dat file is tab separated". Shown programme output is untouched; the coordinate and dropout programmes were rerun and match it.

Diagram gaps:
1. **Fitted object and one coordinate update (drawn).** A centring figure (raw x₁, x₂, y with their means → Z₁, Z₂, t, and b = ȳ − x̄ᵀw), a partial-residual ruler for the 10 − 8 + 3 = 5 row, and the coordinate lab described above.
2. **Airfoil pipeline (drawn).** 1,503 rows → 1,200 development / 303 reserved (never scored), three folds with their validation third, one fold's fit rows → fitted scaler and model → transform, predict, score, and the refit on all 1,200.
3. **One airfoil prediction (drawn).** The airfoil lab's step chart, with the 1,250 → 1,750 Hz change visible as the moved f-steps against grey outlines.
4. **Dropout on a network (drawn).** The dropout lab's unit, four mask copies and train/evaluation switch.
5. **Early stopping vs ridge (drawn).** One plot of the gradient-step factor 0.1a and ridge a/(a + 9), a/(a + 6) against the eigenvalue, ringed where each matches.
6. **MDL code and NML (drawn).** Both sixteen-bit messages and what is sent as bit cells with the flag, and the four Bernoulli strings with best-fit probabilities 1, 0.25, 0.25, 1 and NML probabilities 0.4, 0.1, 0.1, 0.4 as bars.

Minor findings:
1. Page length: reduced (labs no longer carry preset walls, typed fields or repeated tables); not otherwise shortened.
2. "A preset fills in inputs only" removed with the presets.
3. `duplicateAnalysis` at λ = 0 fixed: it now reports every allocation of the sum as tied (`wholeLine`) for any ρ; `verify-regularization-models.mjs` still passes.
4. "The later deep lesson owns mask placement" now reads "Mask placement … are taught in the later deep-learning lesson".

Not changed: the shared MathBlock and code-block scrolling, and the `assessment-design/` redesign, which remains unreleased.

## Closure

Closure review, 2026-12-02, independent of the fixer. Server http://localhost:4796 (`dist-review38`, index built 03:40:46, after the last source edit at 03:32:06 in `RegularizationLabs.jsx`). Edge persistent profile with `default_font_size` 32; computed `html` 32px at 390, 768 and 1280. Scripts and outputs: `scratchpad/closure/reg/` (`cap.cjs`, `gridcheck.cjs`, `fillcheck.js`, `labelcheck.cjs`, `ctrldiffg.cjs`, `textclip.cjs`, `selw.cjs`, `minfont.cjs`, `green.cjs`, `names.cjs`, `states.cjs`, `labtext.cjs`, `recompute.py`, `prog/`, `shots/`). No console or page errors in any run.

**Verdict: not closed. Two material defects remain, both in the new coordinate lab. Everything else passes the closure bar.**

### Material (blocks closure)
1. **Coordinate lab: cell values overflow their cells and overlap each other.** On the correlated rows, once the residual reaches round-off values the lab prints them in full, for example "−1.863 × 10⁻¹⁰", "−1.831 × 10⁻⁵" and "9.155 × 10⁻⁶". These strings do not fit the fixed cell width. They run across the cell borders into the next column and overlap that column's values. `gridcheck.cjs` reports 68 distinct overlap and stroke-through issues at each of 390, 768 and 1280, all on the correlated rows at λ = 0 and λ = 0.8. They start at about visit 33 of 64–68 and continue to the last visit. They also occur at the default λ = 1, visit 62 of 62 (`shots/coord-1280-corr-max.png`). Further shots: `shots/coord-1280-corr-l0-mid.png` and `shots/coord-390-corr-l0-v35.png`. The fixer's labelcheck sweep missed this because it only set each slider to its ends with the other control at its default; none of those states reaches a late visit on the correlated rows. Fix: show values below a display tolerance as 0 (the converged residual is 0 within the stated 1e-10 condition) or with a short fixed format, and make the cells fit the longest value that can occur.
2. **Coordinate lab: the correlated zigzag cannot be seen at the strength the prose names.** The prose says "On the correlated rows each update changes what the other feature sees, so the path zigzags toward the ring, and at λ = 1 …". At λ = 1, the default, the path from (1.2, 0) to (1, 0.4) occupies about 0.2 × 0.4 units on a fixed 0–3 plane: roughly a 10–20 px hook under the ring at 1280, and less at 390 (`shots/coord-1280-corr-v7.png`, `shots/coord-390-corr-max.png`). At λ = 0 the staircase from (2.2, 0) to (1, 2.4) is clearly readable (`shots/coord-1280-corr-l0-mid.png`). Fix one of these: scale the plane to the visited range, add an inset, or make the prose and the default state point at λ = 0, where the zigzag shows. The orthogonal case is fine as it is (one sweep).

### Minor
- `practice-check.py`'s leak scan is vacuous: `text.split("Practice: change the problem")[0]` splits at the table of contents (line 54), so the "0 hits" covered only the first 54 lines. Rerun with the split at "10. Practice: change the problem" over the full body plus 454 lab grid states (`pc-fixed.py`, `body-plus-labs.txt`, `pc-fixed.out`): hits are only coincidental substrings (fold MSEs such as 17.335409, airfoil coefficients −4.201222 and −3.100262, the threshold lab's "S(0, 0.4)" and "[−0.75, 0.75]"). There are no practice leaks. The script's split should still be corrected.
- `public/learn-assets/regularization/ATTRIBUTION.txt` calls the .dat "the unchanged member". "unchanged" is not on the closure list, but it is a provenance word attached to a file. "the member as distributed" would match the lesson's wording.
- SVG tick labels in Figure 2 and the factor-curve figure use a hyphen-minus ("-2", "-0.5") rather than "−".
- In the airfoil pipeline drawing the arrow label is split between two places: "transform, predict," sits by the arrow and "score MSE" by the box.
- The page is 282,743 px tall at 390 (157,692 px at 1280). The tables that dominate the labs are now excerpted, but the lab tables are still long.

### Checked and closed
- **Practice:** tasks 1, 2, 4, 5, 6, 7 and 10 have new operands and contexts. I recomputed each answer independently with numerical minimizers or full enumeration (`recompute.py`):
  - task 1: −2.454545, −4.2, −3;
  - task 2: (0, 0.4) with intercepts 3 and 7;
  - task 4: sum 2.25, with (2.25, 0, 0) and (0.75, 0.75, 0.75) tied at objective 2.375;
  - task 5: −0.5 and 31/12;
  - task 7: p = 1.4, √1.4 ≈ 1.183216, total 1.02 against 1.2;
  - task 10: (10.5, 11, 10.5) and (5, 6, 5), with the figure's base (0, 2, 0) → (0.5, 1, 0.5);
  - task 9 is unchanged.

  The hints and solutions agree with these values. No presets remain, so no lab can reach a practice setup:
  - threshold lab: z is limited to ±4;
  - coordinate lab: only its two fixed target sets;
  - dropout lab: x, w and y are fixed.

  The λ = 0.1 row is gone from the factor table, which now shows three strengths. The (3, 5, 3) shift table is gone; the smoothness figure keeps (0, 2, 0).
- **Control distance:** measured per control and figure-local on this build (`ctrl-390/768/1280.json`). 12 controls change a drawing and none is more than one screen away. The largest distances are 454 px at 390, 420 at 768 and 250 at 1280. The controls that change no drawing are the "Show all" excerpt buttons, "Back to 1,250 Hz" when the slider is already at 1,250, and "Training masks" in its default state.
- **Scrolling:** no table or drawing scrolls sideways at any width and the page does not overflow. The only scrollers are KaTeX display equations at 390 and the four code/output `pre` blocks (shared follow-ups).
- **Clipping:** `textclip` with every solution open found 0 clipped visible words at all three widths; the only reports are the visually hidden `h3.rg-sr` lab titles. Every select option fits its box (`selw.out`).
- **Labels:** every drawing label is at least 12 px at 390; the smallest is 12.35 px (`minfont-390.out`). Lines through labels: `gridcheck` ran the labelcheck test plus a fill-over-text test (self-tested in `names.out`) on 30 drawings. Lab grids covered every select option × button state × every slider at 0, ¼, ½, ¾ and 1 (27–54 states per lab, including mid coordinate visits). Result: 0 issues outside defect 1, and 0 filled shapes over labels anywhere. No literal undefined, NaN, Infinity or null.
- **Text scans:** no green or olive in the topic; the only green is the shared site status badge and "Mark as complete" button. No internal IDs. Code headers and downloads are `coordinate_regularization.py`, `airfoil_regularization.py`, `dropout_masks.py` and `*-output.txt`. No letter/digit or letter/minus run-ons outside the DOI, the SHA-256 and code. No revision or author words attached to programmes, runs, files or outputs. "historical rescaled variant" describes the paper's estimator, not a run.
- **New drawings:** looked at each. The centring arrays, the partial-residual ruler (10 − 8 + 3 = 5), the airfoil fold/pipeline drawing, the airfoil step chart (including f = 200 and 4,000, with grey 1,250 Hz outlines and amber f-terms), the dropout unit with four mask copies and the evaluation switch, the early-stopping vs ridge filter plot (rings at a = 1, λ = 9 and a = 4, λ = 6), the bit-cell code and the NML bars are all correct and readable. The lab readouts check:
  - airfoil: 124.465305 → 119.810101 / 126.208197, differences −4.655204 and +1.742891;
  - dropout: 2.5 and 47.5;
  - coordinate lab: λ = 0, 1 and 1.5 converge to (1, 2.4), (1, 0.4) and (0.7, 0).
- **Figure 4:** the caption now says the dots are the six fitted strengths and the lines only show their order. Both panels draw dots joined by lines, and the axis ranges match the caption (`shots/fig4a-1280-svg1.png`, `fig4b-1280-svg2.png`).
- **duplicateAnalysis at λ = 0:** returns `unique: false, wholeLine: true` for ρ = 0, 0.3 and 1, and every point on w₁ + w₂ = 2 has total 0. `verify-regularization-models.mjs`: PASS, 115 checks.
- **Programmes:** I extracted the coordinate and dropout programmes from `regularization-examples.js` and reran them with `python -B -I`. Both outputs match the displayed output byte for byte (`prog/*.out`), and the page shows that same text.
- `find-jsx-comma-text.mjs` on the topic and the three component files: clean.

Remaining before closure: fix material items 1 and 2 in `RegularizationLabs.jsx` (the coordinate lab), rebuild, and rerun `gridcheck.cjs` at 390, 768 and 1280.

### Corrections (closure round 2)

Author fix, 2026-12-02. Rebuilt to `dist-fix-reg` and served on 7024 with the same 32 px Edge profile. Scripts and outputs are in `scratchpad/fix-reg/` (`gridcheck-*.out`, `coordsweep-*.json`, `coord-*-corr-*.png`).

Material:
1. **Coordinate cells overflow (fixed).** Cells, the "now" and "ring" values and the coefficient readout now use a short fixed format: three decimals in the cells and four in the readout. Any value below half the last printed digit prints as 0, so the round-off left after convergence (for example 1.863 × 10⁻¹⁰) shows as 0. The longest value that can occur is six characters ("−3.405"), which fits the 56-unit cell. A sentence under the lab says the cells show three or four decimals and that round-off prints as 0.
   - The reviewer's `gridcheck.cjs` grid covers every select option × button state × each slider at 0, ¼, ½, ¾ and 1, with sliders set in DOM order, so the visit range is read after λ is set. Result: 0 issues on the page and in every lab at 390, 768 and 1280, including the coordinate lab's 50 states.
   - `coordsweep.cjs` covers both row sets × λ ∈ {0, 0.5, 0.8, 1, 1.5, 3} × visits {1, ¼, ½, ¾, last}. Result: 0 issues and no page errors at 390, 768 and 1280.
2. **Invisible zigzag (fixed).**
   - The coefficient plane is now scaled to the range each fit visits, with equal aspect and the origin included. The scale stays fixed while the visits are stepped, and the tick labels follow it.
   - The prose now points at λ = 0 on the correlated rows. There the first move takes w₁ to 2.2 and the staircase settles at (1, 2.4) after 34 sweeps (`coord-*-corr-l0-*.png`).
   - At λ = 1 the prose says the staircase is a short hook from (1.2, 0) to (1, 0.4), and the rescaled plane draws it larger than before.

Minors:
- `practice-check.py` now splits at the "10. Practice: change the problem" heading. It scans the full body plus the drawing text and any lab-state text appended to the dump. Rerun over the rendered body of this build plus the closure reviewer's 454 lab states (`scratchpad/fix-reg/body-plus-labs3.txt`): every hit is a coincidental substring. Examples: 5.45 in an intercept readout, −4.201222 and −3.100262 in the airfoil coefficients, the total 2.25 of section 1, and [−0.75, 0.75] in a threshold readout. No practice setup or answer appears in context.
- `ATTRIBUTION.txt` now reads "the member as distributed".
- Every SVG tick label in the figures prints a true minus sign: Figure 2, the factor plane, the reduced p plot and the objective figure. The coordinate plane's ticks use the same formatter.
- In the airfoil pipeline drawing, "transform, predict, score MSE" now sits together beside the arrow into the validation rows.
- Page length is not changed in this round.

The ledger-row proposal's file hashes are refreshed.

## Closure recheck (round 2), 2026-12-02

Independent closure reviewer. Server http://localhost:4796 (`dist-review41`, index built 04:21:40). The last source edits were at 04:11 (`RegularizationLabs.jsx`, `RegularizationFigures.jsx`, the topic entry and `ATTRIBUTION.txt`), so the build includes them. Same 32 px Edge profile; `html` is 32px at 390, 768 and 1280. Scripts are in `scratchpad/closure/reg/` and round-2 outputs in `scratchpad/closure/reg/r2/`. No console or page errors in any run.

**Verdict: ACCEPT.** Both material items from the first closure are fixed, all four minors are fixed, and nothing has regressed.

1. **Coordinate cells (closed).**
   - `coordsweep.cjs` covers both row sets × λ ∈ {0, 0.3, 0.5, 0.8, 1, 1.2, 1.5, 2, 3} × visits {1, 2, 3, 5, 7, ¼, ½, ¾, last − 1, last}: 76 states at each width (`r2/coordsweep-390/768/1280.out`). It runs the labelcheck test and the fill-over-text test, and checks that every cell value lies inside its own cell and that the drawing has no scientific notation. Result: 0 issues at 390, 768 and 1280. The longest cell value is six characters.
   - Converged round-off prints as 0, for example "2, 0, 0, −2" at λ = 1, visit 62 of 62.
   - The prose says the cells and readout use three or four decimals, so round-off prints as 0.
   - Small note, not blocking: at λ = 0 the unconverged residual of about 9 × 10⁻⁶ at visit 35 also prints as 0. The readout's own "largest optimality violation … so another sweep follows" sentence explains why sweeps continue.
2. **Coordinate plane (closed).**
   - The plane now scales to the visited range:
     - default orthogonal state: w₁ ticks 0–2, w₂ ticks −1 to 1;
     - correlated at λ = 1: 0–1;
     - correlated at λ = 0: 0–2.
   - The λ = 0 staircase from (2.2, 0) to (1, 2.4) reads clearly at 390 (`r2/r2coord-390-corr-l0-v35.png`).
   - The λ = 1 hook from (1.2, 0) to (1, 0.4) is now a visible small staircase (`r2/r2coord-390-corr-l1-max.png`, `r2/r2coord-1280-corr-l1-v7.png`).
   - The prose matches what is drawn:
     - it points at λ = 0: first move to 2.2, settling at (1, 2.4) after 34 sweeps (68 visits on the slider);
     - it calls the λ = 1 path a small hook;
     - the default orthogonal state converges in one sweep at (2, 0).
3. **Minors (closed).**
   - **Leak check:** `practice-check.py` now splits at "10. Practice: change the problem". I reran it over the rendered body plus the SVG text and 454 lab grid states (`r2/leak-input.txt`, `r2/practice-check.out`, contexts from `r2/ctx2.py`). Every hit is a coincidental substring:
     - an intercept of 5.45;
     - airfoil coefficients −4.201222 and −3.100262;
     - section 1's total 2.25;
     - 1.666667;
     - the threshold readout's "S(0, 0.4)" and "[−0.75, 0.75]";
     - a coordinate-cell value 1.4.

     There is no practice leak. All ten solutions are present and unchanged in substance, and "Practice 5:" is gone.
   - **ATTRIBUTION.txt** reads "the member as distributed".
   - **Minus signs:** no SVG tick label starts with a hyphen-minus (`r2/cap-1280/svgtext.txt`). Figure 2 and the coordinate plane print "−".
   - **Airfoil pipeline:** "transform, / predict, / score MSE" sits together beside the arrow into the validation rows (`r2/fig07-390.png`).
4. **Regressions (none).**
   - `gridcheck.cjs` at 390, 768 and 1280 (`r2/gridcheck-*.out`): 0 page issues, and 0 issues in every lab (27, 50, 54, 5 and 10 states). The fill-over-text test is self-tested in `r2/names.out`.
   - Control distance (`r2/ctrl-*.json`): 12 controls change a drawing and none is more than one screen away. The largest distances are 454, 420 and 250 px.
   - Layout: page width equals the viewport at all widths and no table or drawing scrolls; only KaTeX and the code `pre` blocks do. `textclip` with solutions open shows no clipped visible words (only the visually hidden lab titles), and every select option fits.
   - Smallest drawing label at 390 is 12.35 px. No green in the topic. Download names and code headers are unchanged and contain no IDs. No banned revision words; "historical rescaled variant" describes the paper's estimator.
   - The comma-expression scan is clean. `verify-regularization-models.mjs` passes 115 checks.

Remaining (not blocking): the page length (283,849 px at 390) and the shared KaTeX and code-block scrolling. The `assessment-design/` redesign remains unreleased and out of scope.
