# Support Vector Machines (SVM) — skill-conformance review

Reviewed: 2026-11-28, source as of commit 3f426dcd plus working tree (the topic files are unmodified in the working tree):
- `src/learn/data/topics/support-vector-machines-svm.jsx`;
- `src/learn/components/lesson-labs/SvmReadingFlow*.jsx` and `svm-reading-flow.css`.

Reviewer: independent.
Verdict: material improvements

The lesson is mathematically careful and well sequenced. It builds the affine score, the perpendicular foot, the canonical corridor, the hinge, the dual as a lower bound, KKT cases, the span argument, valid kernels with a Gram counterexample, the XOR RBF fit derived in closed form, the SMO pair step including zero curvature, held-out selection on moons and Wine, out-of-fold calibration, multiclass pairs, precomputed-kernel column order, the SVR tube and target units, the spectrum kernel, and RFF/Nyström approximations. Its 38 drawings (D01–D38) cover the basic object well. The problems are presentation (almost every drawing pans sideways at every width), three practice leaks, systematic missing spaces that change the meaning of numbers, process language, and three over-crowded labs.

Numbers I recomputed with Python `-B` agree:
- practice 1 (score 4, distance 2, foot (1,4));
- practice 2 (λ=1/36, C=3/4);
- practice 5 (δ=.7, primal = dual = 1.4);
- practice 7 (ε′=.5, C′=1.5);
- practice 13 (w′=[47/150,−.09], b′=2/15);
- practice 14 (.3 and −.8);
- the §3 hinge step (J=.7125, ∇w=[−37/30,−.05], w=[97/300,−.095], b=2/15);
- the projection (1.4,−.2) and 3/√5;
- the RBF values e⁻¹ and .018316;
- the XOR Gram eigen-relation Ky=(1−r)²y and the polynomial Ky=8y.

Not verified: the claim that `SVC(probability=...)` is deprecated in scikit-learn 1.9.1 and scheduled for removal in 1.11 (§8). The locally installed scikit-learn is 1.7.2 and raised no warning. Keep that sentence bound to a recorded 1.9.1 warning.

Evidence. Server: http://localhost:4798 (a production build of the current source). Browser: an Edge persistent profile with `default_font_size` 32; computed `html` was 32px at 1280×900, 390×844 and 768×1024. Scripts are in `scratchpad/review/cml13/`.
- **Stats** (`capture.cjs`, output in `svm/cap/report.json` and `svm/cap/text.txt`): 80 SVGs and no console errors at any width.
- **Lab sweep** (`sweep.cjs` at 390, output in `svm/sweep/sweep-390.jsonl`):
  - 25 interactive drawings;
  - every select option, both ends of every range, and min/max/0/tiny for every number input (all have min and max);
  - every action button, with Commit up to 16 times;
  - no console errors, and no literal `NaN`/`Infinity`/`undefined`/`null`.
- **Narrow bar** (`minfont3.cjs`): every lab text is at least 31.4 px at 1280 and 390. Labels are never shrunk; the drawings pan instead (finding 1).
- **JSX:** `find-jsx-comma-text.mjs` on the topic and all `Svm*.jsx` files is clean.
- **Not counted:** the shared MathBlock equations that scroll in their own box (18 at 390), the 14 px NeuralTable inline code, and recorded-output `pre` blocks.

## Material findings
1. [E] Almost every drawing scrolls sideways at every width, including desktop. Each drawing sits in `.svm-flow-pan` with full-size SVG text and a fixed pixel width.
   - **Counts** (`report.json`): 63 drawings pan at 1280, 67 at 768 and 69 at 390. Another 17/19/27 `svm-flow-table` arrays also pan.
   - **Widths at 1280:** D01 1480 px in a 760 px column. Others run 1300–2880 px: D12 2160, D16 2120, D33 2360 and the RFF coordinate drawing 2880.
   - **Banner:** each one is preceded by a "Pan horizontally for the remaining columns or operations…" notice.
   - **Effect at 390:** only a 350 px window of an 800–2880 px drawing is visible. In D09 (the loss comparison) the hinge corner at m=1 and the logistic label are off-screen, and the readout reports slopes the learner cannot see (`d09-hinge-corner-off-screen-390-32px.png`). In D05 the f=+1 level and the positive points are cut off (`d05-corridor-pan-window-390-32px.png`). Even at 1280 the D05 corridor's row table is cut at the "foot" column (`d05-corridor-pans-and-labels-crossed-1280-32px.png`).

   This is the drawing-scrolls-sideways failure (review checklist 16; visuals-and-labs "recompose wide multi-panel figures into stacked panels … rather than scrolling them").

   Fix:
   - Give each drawing a `viewBox` that fits the reading column at 1280, and keep labels at 12 CSS px or larger. The coordinate planes D02–D07 are 800–840 px and need only a modest reduction.
   - Recompose the dataflow and operand drawings (D01, D10, D12, D14, D16, D24, D26–D29, D33, D35–D38) into stacked rows at the em breakpoints instead of one long horizontal chain.
   - Convert the long row tables (Wine outcomes 1988 px, transformed RFF matrix 2540 px, eigenbasis 1085 px) into stacked records at narrow widths, or move the full arrays to downloads.
2. [D] Three practice answers are on the page.
   - **Practice 4** ("[[2,3],[3,2]] … find a short validity counterexample"). §5 gives the answer verbatim: "The proposed matrix [[2,3],[3,2]] instead gives2−3−3+2=−2 for the same combination", and the hint names the same (1,−1) vector. Fix: use a different matrix in the practice, e.g. [[1,2],[2,1]] or a 3×3 with a negative minor. Alternatively change the body example.
   - **Practice 5** (opposite labels at the zero vector, C=0.7). D23's zero-curvature drawing prints "q=0, g=2: gain rises to δ=.7" (`SvmReadingFlowKernels.jsx:75`). That is the practice's exact answer. The D11 lab's "Both at zero" option with C in [.05,4] also reaches C=.7 and prints w=0, the bias interval and P=1.4. Fix: draw D23 with the lesson's own C=1.2 case (gain to δ=1.2, matching `pair-move.py`'s "zero-curvature after: [1.2, 1.2]"), and change practice 5 to a value that D11 cannot reach or to a same-label zero-curvature pair.
   - **Practice 15** (Wine report). The task asks the learner to restate the frozen split, candidate list, tie rule and 36/36 result, all printed in §7 and D28. It is a recall/report task rather than transfer. Either label it as a review question or change it to a different saved study.
3. [B/E] Spaces are missing between words and numbers across the lesson. Some of these change the meaning.
   - The rendered text has about 60 distinct instances (`spaces.py` on `svm/cap/text.txt`):
     - "the two products are2 and2, then the bias makes the total3";
     - "The hinge has slope−1 below1 and is flat above1; at1 it has a corner";
     - "at m.6 the loss is .4²=.16" (meaning m=.6);
     - "At b.25, the negative/positive signed scores are.25/.75";
     - "With step size eta.1";
     - "lower bounds0,.18,.375";
     - "At z1, two positive observations share the same position" (meaning z=1);
     - "declared2000-step", "Practice13", "predicts+1", "multiplied by3".
   - "m.6", "b.25", "eta.1" and "z1" read as different symbols (z₁ is a coordinate name elsewhere in the lesson).
   - Fix: restore the spaces and equals signs in the topic strings (`grep -E "(are|and|is|to|of|at|by|below|above|slope)[0-9.−+]"` finds them), then rescan the rendered text.
4. [B] Author and process language reaches learners. Examples:
   - "The earlier programs retain their recorded … outputs; the new calculations also use…" (opening);
   - "The following complete earlier program retains its original inputs and output";
   - "Recorded output from the earlier execution" (14 times);
   - "The older lesson's implicit probability program is preserved in its source archive" (§8);
   - "The old manual investigation below" and "The deeper editor preserves the same mathematical state…" (§6);
   - "The supplied constant-rate SGDClassifier comparison";
   - "Newly executed model" and "Owned six-row training state" (D25 caption);
   - "These exact special-case formulas power this lab".

   Learners have no "earlier" or "older" lesson. Fix: describe each program by what it computes ("Output of margin-projection.py, Python 3.12.14, NumPy 2.3.5"). Drop the archive, old/new and owned wording.
5. [C] Three labs carry far more controls than their question needs (SKILL failure mode 4; vocabulary "one to three … changing quantities"):
   - **D22**, the pair editor: 5 selects, 4 number fields, 10 buttons. These cover row count, row coordinates, labels, coefficients and C, plus "optional numeric state import", Apply and Commit. The §6 prose then spends two paragraphs explaining the editor's draft/apply/import rules.
   - **D37**, RFF: 5 selects, 7 number fields, 8 buttons.
   - **D38**, Nyström: 5 selects, 8 number fields, 11 buttons.

   Fix: split each into the one question it answers. For D22: choose a pair and commit, with C fixed. Give arbitrary row editing its own small figure, or drop it. Move the editor-protocol prose out of the learner text.
6. [E] Labels collide with each other and with strokes in several drawings. These are confirmed in the capture and the sweep at 390, 768 and 1280:
   - **D02/D05/D06:** the axis label "x₂" overlaps the "normal w: amber arrow" legend in every state. In D05 the "one side 1" and "full 2" labels are crossed by the vertical boundary line (see the 1280 evidence).
   - **D09:** "hinge" overlaps "squared hinge". At the slider maximum (m=2) "hinge" is drawn outside the SVG.
   - **D32** (SVR tube): "+ε" overlaps "y=1"/"y=3" and "−ε" overlaps "prediction f" at the ends of both sliders.
   - **D30:** the "OVR display: 4 score columns" text overlaps the next note. In the OvO class graph, the vote labels "0v2: vote 2", "1v3: vote 1" and the node digits 0–3 are crossed by the pair edges.
   - **D33/D34:** the residual labels −ε/+ε/prediction f/y=0 are crossed by the tube lines.
   - **D23:** "−0.1" overlaps "−0.25" on the gain axis; after Commit, "−0.53846" overlaps "−0.5624".
   - **D25:** after selecting "linear, ten updates", P= and D= labels with the same value are stacked on each other.
   - **D37:** "matching product" lies outside its SVG for every option.

   Fix: move the legends below the plotting area, offset tick labels, and place the ε/prediction labels at the line ends with leader space. Hide one of two coincident labels or merge them ("P=D=2.62356").

## Diagram and illustration gaps
1. The canonical two-dimensional soft-margin picture is missing. Currently D08 shows five label-signed scores on a 1-D strip and D10/D11 show 1-D two-point cases; the 2-D six-point scene is only ever hard-margin. Proposed drawing: the same six-point plane as D05 with two added points, one inside the corridor (0<ξ<1) and one on the wrong side (ξ>1). Draw each slack as a perpendicular segment from the point to its own margin line, labelled ξ=.4 and ξ=1.2. Ring the free support vectors on the margins and mark α=C at the two slack points. Place it at the start of §3 before D08, so the strip reads as a projection of this picture.
2. I found no drawing of the lift from XOR corners into the polynomial feature space. Currently D17/D18 show operand chains and the Gram table. Proposed drawing: the four XOR corners in the input plane beside the same four corners in (x₁², √2x₁x₂, x₂²) space. Because the outer coordinates are constant here, it can be drawn as the √2x₁x₂ axis with the two classes at ±√2, plus a flat separating plane. Thin arrows join each corner to its image, and the curved input-space boundary x₁x₂=0 is drawn in the left panel. Place it in §5 after "Add this product as a feature".
3. The whole SMO loop is shown only through its pieces. D22–D25 show one pair, its gain curve, gradient maintenance and saved certificates. Proposed drawing: a small cycle diagram of the three-row fixture. Its four states are pick a violating pair → clip δ on [L,H] → update both α and the gradient columns → check the primal–dual gap. Show the gap value shrinking over three iterations (from the saved run). Place it before "A complete small solver" in §6.

## Minor findings
1. Two dangling sentences sit above tables as if they were captions: "Classification and margin shortfall are different questions" and "KKT cases for C-SVC with hinge loss". Meanwhile the NeuralTable captions repeat the section title ("4. Derive a checkable optimization certificate"). Use the sentence as the table caption.
2. The recorded output of `hinge-primal.py` is a 2000-step JSON trace of about 150 lines, and several other outputs are long JSON dumps. Print a short summary in the shown output and keep the full trace in the download.
3. Several "Which …?" question sentences stand alone before a program, with no answer nearby: for example "If every weight and the bias are multiplied by three, which printed quantities should change?". The output does answer them. Say so in one sentence after the output.
4. The opening "exploration" paragraph is mostly environment pinning ("NumPy2.3.5/sklearn1.9.1"). Move the version detail to the file index.
5. "Skip to content" and the sticky site header appear inside the element screenshots. This is a capture artifact, not a lesson defect; noted so later reviewers do not count it.

## Verified clean
- No console errors at 390, 768 or 1280. Across the sweep, no readout prints NaN, Infinity, undefined or null. The one "undefined" in the text is the intended "1/sqrt0 is undefined".
- The ordered build-up is sound: score → zero set → perpendicular foot → scale invariance → canonical corridor → which points constrain it → hinge → dual lower bound → KKT → span → kernel → pair step → selection → calibration → SVR → structured features. Each section opens with a bridge from the previous limitation.
- Necessary conditions are kept: w≠0 for distances; "may" for tight constraints with zero α; nonunique α and b; the PSD kernel versus indefinite-but-bounded box case; held-out data roles; and the scaler inside folds.
- Practice has hints and explained solutions throughout. Tasks 1–3, 6–14 change numbers or context and are not printed in the body.
- All number inputs declare min and max, so none was unbounded.

## Corrections

Author fix, 2026-11-28, scoped to this record. Changed: `src/learn/data/topics/support-vector-machines-svm.jsx`; `src/learn/components/lesson-labs/SvmReadingFlow.jsx`, `SvmReadingFlowDrawing.jsx`, `SvmReadingFlowGeometry.jsx`, `SvmReadingFlowKernels.jsx`, `SvmReadingFlowEvidence.jsx`, `SvmReadingFlowFeatures.jsx`, `svm-reading-flow.css`; new `SvmReadingFlowStack.jsx`; five new complete-output downloads in `public/learn-code/support-vector-machines-svm/` (`hinge-primal-output.json`, `svm_mechanisms-output.json`, `library-state-and-gram-output.json`, `epsilon-primal-output.json`, `kernel-feature-mechanisms-output.json`, each the recorded printed text moved out of the page). No shared component, CSS, ledger or registry was edited.

### Material findings
1. **Drawings and tables pan sideways.** Fixed. The pan region and its "Pan horizontally…" notice are gone from every drawing. `Scene` scales to the column (width 100%, capped at its natural em width; labels are 16 user units). A measuring `Fit` wrapper uses a wide composition only while its labels still render at 12.5 CSS px or more, otherwise a narrow one of at most 440 units. Wide (≤790 units) and narrow compositions now exist for D01, D10, D12 and D33 (a shared `PullbackFlow`, with columns ordered so each derivative sits directly under the column that feeds it), D17, D18, D19, D20, D21, D24, D26, D28, D29, D30, D31, D35, D37 and D38. D14 became three 1-D function panels (weight parabola, bias and slack lines), and D15 became five margin/coefficient ruler rows plus a table of the two complementary-slackness products. D28, D30 and D36 were split into small panels that wrap. Coordinate planes are 400–420 units. The topic's tables wrap first and fall back to one labelled card per row. Lists longer than eight rows open as a six-row excerpt with a count and a "Show all N rows" button (moons coordinates: 160 rows; Wine test rows: 36). The eight shared `NeuralTable`s scroll at 390 because of their fixed min-width, so they were replaced by the topic's wrapping table.
   - **Result** (`corrections/sweep-states-390-768-1280-32px.json`, 32 px default font): no drawing or table scrolls at 390, 768 or 1280, and body overflow is 0. The smallest SVG label across all 42 drawings, opening states and lab states is 12.7 px at 390, 14 px at 768 and 12.9 px at 1280. No text node passes the column at 390 or 1280.
2. **Practice leaks.** Fixed.
   - **Practice 4** now uses a three-document similarity [[1,.9,.2],[.9,1,.9],[.2,.9,1]]. The witness v=(1,−1,1) gives −.2, and the smallest eigenvalue is −.177. The body's [[2,3],[3,2]] example stays.
   - **Practice 5** now has opposite labels at the identical input (2,−1), C=5, and coefficients starting at .5. Then q=0, g=2, the interval is [−.5, 4.5], both α become 5, and D=P=10; skipping the pair would leave a gap of 9.
     - No lab reaches C=5: every C input stops at 4, the pair lab's C is fixed at 1.2, and its arbitrary-row editor is gone.
     - D23's zero-curvature panels are now symbolic: "q=0, g>0: choose upper end H" and "every δ ties: keep δ=0".
   - **Practice 15** is now a transfer task on a new five-candidate study with an exact tie and a capped candidate. The declared failure policy stops the test stage. A pre-declared eligibility rule would select candidate 1 by the first-entry tie rule. Adding γ=.3 after reading a test result needs a fresh declared study.
   - **Check:** `check-practice-leaks.py` recomputes the three answers. It searches the body outside practice, every lab file, the observation and model data, and every public program and output for the answers and setup phrases, and it checks every lab's C range. Result: clean (`practice-leaks.json`).
3. **Missing spaces.** Fixed. A literal-aware pass inserted about 110 spaces in prose strings, including "m=.6", "b=.25", "η=.1", "z=1", "pair 0, 2", "Practice 13", "Index 6", "a 3×2", "DOI 10.24432" and "BY 4.0". It also fixed the eight `text"}<code>` adjacencies in §3.
   - **Notation:** `sqrt`, `λ_K` and `g_w`/`g_b` in prose became √, κ and ∂J/∂w, ∂J/∂b. κ is the Gram eigenvalue, so it no longer collides with the regularization λ. Values like `1e−12` became 10⁻¹².
   - **Rendered-text scan of the built page:** no raw `_`, `^` or TeX in prose. The only literal "undefined" is the intended "1/√0 is undefined". The remaining letter/digit joins are innerText concatenations of adjacent SVG labels and card cells, not prose.
4. **Process language.** Fixed. Removed or rewritten:
   - "earlier programs retain…" and "complete earlier program retains its original inputs";
   - "Recorded output from the earlier execution" (14 times) and "…for the complete example above" (5 times), now "Its printed output:";
   - "older lesson … source archive";
   - "old manual investigation" and "deeper editor…" (both paragraphs were deleted along with the editor);
   - "supplied" (three places), "newly executed/declared" and "Owned six-row training state";
   - "These exact special-case formulas power this lab" and "the original lesson's Gaussian blobs";
   - "the full video was not watched" and "owned by".

   The rendered scan finds none of these phrases.
5. **Over-crowded labs.** Fixed.
   - **D22** has a fixture select (three rows, or opposite labels at one input; C fixed at 1.2), a pair select, Commit and Reset. The editor for rows, labels, coefficients, C and JSON is gone, and its two prose paragraphs are now one sentence.
   - **D37** keeps three controls (coordinate, γ, number of features) plus Reset. The shared matrix editor, the frequency/phase table and the 12-column product drawing were removed; the products are now a four-column table. The static hand-frequency drawing sits before the lab.
   - **D38** is split in two:
     - D38 is the hand duplicate-landmark lab, with one control, k.
     - New D42 is the general landmark lab (landmark IDs and γ), with eigenvalue, similarity and feature tables.
     - The cutoff input, direction select, eigenbasis and product tables and the editor were dropped.
6. **Label collisions.** Fixed.
   - **D02/D05:** the "normal w: amber arrow" legend is gone. "w" sits beside the arrow at the first spot clear of observations and axes. Level labels sit between the lines and hide when the half-corridor is under 22 px. Tags "m" and "2m" replace the crossed "one side 1 / full 2" text and hide on narrow corridors; the readout gives the values.
   - **D09:** curve names sit in a left gutter at each curve's left end, y ticks on the right, and there are no moving labels.
   - **D32–D34:** the line labels f, +ε and −ε sit at the right end, 24 units apart; targets and x values sit in a row under the axis.
   - **D30:** the OvO graph shows each vote as an arrow to the pair winner, and the edges stop at the node circles.
   - **D23:** tick labels are off the axis corner.
   - **D25:** only the first P/D pair and a merged final "P≈D=…" are labelled.
   - **D37:** the 12-feature product row is now a table.
   - **Sweep result** (opening states, every select option, both ends of every range, and up to 16 commits, at 390, 768 and 1280): no text/text overlap, no stroke through a label, no text outside its SVG, and no console error.

### Diagram and illustration gaps
1. **2-D soft margin: new D39 at the start of §3.** It shows D05's six points plus G (0.6, 2), positive and inside the corridor, and H (0.2, 2), negative and on the wrong side. Violet slack segments run to each point's own margin line, labelled ξ=.4, α=C and ξ=1.2, α=C. Rings mark B and D.
   - With C=.5, w=(1,0), b=0 is the exact optimum: B and D have α=.4, G and H have α=C, and P=D=1.3. Confirmed with scikit-learn SVC (installed 1.7.2) in `corrections/check-soft-margin-and-practice.py`.
   - A new paragraph after the §4 KKT table checks the picture against stationarity, label balance, the bias and the gap.
2. **XOR lift: D17 redrawn.** It shows the input plane with sign-shaded quadrants and the boundary x₁x₂=0 (here the axes), beside the axis φ₂=√2·x₁x₂ (below it at narrow widths). Corners 0 and 3 land at +√2, corners 1 and 2 at −√2. The flat plane φ₂=0 is drawn, and an arc joins each corner to its image.
   - It is placed after "Add this product as a feature".
   - The one-corner feature chain became D40, after the √2 paragraph.
3. **SMO loop: new D41 before "A complete small solver".** A four-state cycle: pick a pair → clip δ to [L, H] → update both α and G → check the gap. Inside the cycle are the saved RBF run's recorded gaps: 4.8, 2.9×10⁻⁴, 9.8×10⁻⁸ and 2.0×10⁻⁸ at steps 0, 10, 20 and 22.

### Minor findings
1. Fixed. The dangling sentences are gone; each now serves as its table's caption.
2. Fixed. The five long JSON outputs now show a short summary of the printed JSON, with the complete output as a linked download. Shorter outputs are unchanged.
3. Fixed. Every standalone question before a program now has a one-sentence answer after its output. This covers margin-projection, kernel-xor, pair-move, pair-coordinate-solver, moons-validation, heldout-classification, calibrated-pipeline, multiclass-and-gram, regression-tube-units and kernel-approximations.
4. Fixed. The opening note now only says how to run the files; versions and the install command moved to the file index.
5. No change; this is a capture artifact.

### Other changes
- **Version claim (§8), verified.** The official scikit-learn 1.9.1 SVC API page, fetched 2026-11-28, marks `probability` as deprecated in 1.9 and scheduled for removal in 1.11, and recommends `CalibratedClassifierCV(SVC(), ensemble=False)` in place of `SVC(probability=True)`. The sentence now links that page and states exactly that.
- **Lab structure.** Every lab has a lead sentence naming its question and where its controls are. Each lab runs drawing → controls → readout → tables:
  - long keys moved below the readout (D12, D36);
  - D23's panels and D27's grid come after their readouts;
  - D37's static drawing comes before the lab.
  - Control gap measured with closure `ctrlgap2.cjs` at a 32 px font: largest 0.53 screen at 390, 0.76 at 768 and 0.55 at 1280.
- **Numbers.** Long values in prose are rounded: .552837, .200035, .155922, .160571, .250765, .397524, .467222, and .976190 (= 41/42). The maintained-gradient table rounds to twelve significant digits and the solver-comparison table to ten. `number()` prints "—" instead of "undefined" and writes small values as a×10⁻ⁿ.

### Still open
- Shared follow-ups, not fixed here by instruction: shared MathBlock equations still scroll inside their own box at 390 (this topic's visible pan hint over them was removed). The NeuralTable 14 px inline code no longer affects this topic, which no longer uses NeuralTable.
- Recorded-output code frames still scroll inside their frame, as they do across the site.
- No independent closure review yet.

Evidence (this folder): `practice-leaks.json` and `check-practice-leaks.py`. Under `corrections/`: the full lab sweep at three widths (`sweep-states-390-768-1280-32px.json`, made by `sweep.cjs`), `check-soft-margin-and-practice.py` with its output, and the screenshots `D39-390-32px.png`, `D17-1280-32px.png`, `D12-390-32px.png` and `D05-390-32px.png`.

## Closure

Closure review, 2026-11-30, by an independent reviewer (not the original reviewer or the fixer), against http://localhost:4799 (dist-review13, built 15:38; the last source edit was at 15:13; the server was restarted on the same build).

Method: Edge persistent profile with a real 32 px default font (computed `html` 32 px) at 1280×900, 768×1024 and 390×844. Scripts are in `scratchpad/closure/svm/`.

**Verdict: NOT CLOSED, on one bar item only: two letter/sign run-ons remain.** Each needs a one-character fix. Everything else meets the section's bar.

### Bar checks

- **No topic drawing or table scrolls.** Met. At 1280, 768 and 390 no drawing or table scrolls sideways, and the page has no overflow. The topic no longer uses `NeuralTable`; its own tables wrap or become cards, with "Show all 12/36/160 rows" excerpts.
  - The only sideways scrollers are recorded-output `pre` frames and the `svm-flow-equation` wrapper around the shared `MathBlock`: 5 at 1280, 6 at 768 and 18 at 390.
  - Note that several equations (up to 1227 px) pan even at 1280. This belongs to the shared MathBlock follow-up; it is not counted against the topic.
- **Controls within one screen of their drawing.** Met (`clip.cjs`). Every figure with controls has its own drawing. The largest gap from a drawing's bottom to its first control is 0.49 screen at 390, 0.23 at 768 and 0.26 at 1280.
  - In D20, D21, D23, D27 and D30, part of the drawing sits below the controls; the controls remain adjacent to the drawing.
  - `orphan.cjs` finds no lesson control outside a figure; the only ones outside are the reader's own navigation.
- **No clipped inline text.** Met (`clip.cjs`). Every word's rect was tested against the viewport and against its nearest clipping ancestor, with body overflow hidden. At all three widths, 0 words are clipped and no SVG text lies outside its SVG.
- **No letter/digit run-ons.** NOT met. A scan of the rendered text, outside code, finds two run-ons:
  - "and slope−.8" (topic entry, line 151, §3 hinge);
  - "coefficients gives−.4·2+…" (topic entry, line 1035).

  Fix: write "slope −.8" and "gives −.4·2…". Other hits are legitimate math ("2cos(a+b)", "2min(n₊,n₋)").
- **No process wording.** Met. The listed phrases are absent. The remaining "retain" and "original" are subject meanings (retained eigenvalues, original units, original row IDs).

### Drawings

- **Narrow bar** (`minfont3.cjs`). The smallest label is 12.7 px at 390, 14.0 px at 768 and 12.9 px at 1280. Nothing is under 12 px.
- **Labels and strokes** (`bandcheck.cjs`). No stroke runs through a label and no label is cut at any width.
  - One label overlap remains at every width: in D05, the "C" point label touches the "f=−1" level label by about 2 px (`closure-d05-C-touches-f-minus1-1280-32px.png`). This is minor; move the f-level labels up, or C's label to the left.
- **Both layouts.** I read the narrow 390 compositions and the wide 1280 compositions for D05, D14, D15, D17, D22, D28, D30, D36–D42. All are legible and correct.
  - **D14:** three 1-D panels. Weight minimum −.02 at w=.2; bias flat only when Σαᵢyᵢ=0; slack coefficient .25−.1−.15=0.
  - **D15:** ruler rows plus product cards; both complementary-slackness products are zero in every row.
  - **D28 and D36:** split panels that wrap.
  - **D30:** price boxes above the weight inputs. The OvO arrows give votes 1/2/3/0, which agree with the drawn pair winners.
- **New drawings.**
  - **D39** (`closure-d39-soft-margin-1280-32px.png`): the slack segments run to each point's own margin (G → f=+1, length .4; H → f=−1, length 1.2), and the free support vectors B and D are ringed.
    - Recomputed with Python `-B`: at C=.5, w=(1,0) and b=0, α=(0,.4,0,.4,0,0,.5,.5) gives Σαᵢyᵢxᵢ=(1,0)=w and Σαᵢyᵢ=0.
    - The margins yf are (2,1,2,1,2,2,.6,−.2), so ξ=(…,.4,1.2).
    - P = ½ + .5·1.6 = 1.3 = D = 1.8 − ½.
  - **D17** (`closure-d17-xor-lift-narrow-390-32px.png`): corners 0 and 3 map to +√2 and corners 1 and 2 to −√2, with the plane φ₂=0.
  - **D40:** the one-corner feature chain.
  - **D41:** the SMO cycle with recorded gaps 4.8, 2.9×10⁻⁴, 9.75×10⁻⁸ and 1.97×10⁻⁸.
  - All are correct and fit both layouts.
- **Trimmed labs.**
  - D22: fixture select, pair select, Commit and Reset.
  - D37: three controls (coordinate, γ, D).
  - D38: one control (k).
  - D42: landmark IDs and γ.
- **Lab sweeps.**
  - The light sweep (cml13 `sweep.cjs`, 390): 24 labs and 138 states. My `lightsweep.cjs` covered all 42 roots in 247 states. Both are clean apart from the D05 near-touch: no overlaps, no mark outside a drawing, no scrolling and no errors.
  - The decimal `ExactInput` fields have bounds only in their labels, so I drove all 14 of them to both stated ends plus an out-of-range value (`exact.cjs`, 390 and 1280; 42 states each).
    - No issue at either end.
    - Every out-of-range value shows its bounded-error alert, including D34 μ ±1000 and D36 n=1,000,000.

### Practice

- **Practice 4.** vᵀKv = 3 − 1.8 + .4 − 1.8 = −.2 with v=(1,−1,1); the smallest eigenvalue is −.17671.
- **Practice 5.** q = 0, g = 2, interval [−.5, 4.5], both α become 5, D = P = 10, and the gap is 9 if the pair is skipped.
  - C = 5 is unreachable: every C input is bounded at 4, and the out-of-range alert was confirmed in the sweep.
- **Practice 15.** It is now a transfer task, and its logic is consistent.
- **Leak check.** `check-practice-leaks.py` reports clean.
- **JSX.** `find-jsx-comma-text.mjs` is clean.

### scikit-learn claim

The lesson links the SVC API page at `/stable/`, which currently serves the 1.9.1 documentation. That page says `probability` was deprecated in 1.9 and will be removed in 1.11, and says to use `CalibratedClassifierCV(SVC(), ensemble=False)` instead of `SVC(probability=True)`. The lesson's wording matches.

Minor: `/stable/` will move to later versions. Link the versioned 1.9 page so the citation stays true.

### Remaining

- **Blocking (bar), trivial:** the two run-ons "slope−.8" and "gives−.4".
- **Minor:**
  - the D05 "C" / "f=−1" near-touch;
  - pin the scikit-learn link to the versioned docs.
- **Shared:** MathBlock equations pan, including at 1280.

### Evidence

- Scratch output in `scratchpad/closure/svm/`:
  - `cap/`;
  - `minfont.txt`, `clip.json` and `bandcheck.json`;
  - `sweep/` and `lsweep.out`;
  - `exact-390.json` and `exact-1280.json`;
  - `shots/`.
- Three screenshots are kept in this folder.

### Corrections (closure minors)

2026-11-30.
- **Space fixes by the coordinator** in the topic entry: "slope −.8" (line 151) and "gives −.4" (line 1035).
- **D05 "C" against "f=−1".** Fixed in `SvmReadingFlowGeometry.jsx`.
  - One placement pass now handles every movable label in D02/D05: the level labels f=−1, 0, +1 (or f=0 alone), the f<0/f>0 side labels, and the m/2m bracket tags.
  - Each label tries a short list of positions along its own line and takes the first one whose box, grown by 4 px, meets nothing. The things it must avoid are the observation glyphs and names, the ticks, the axis labels, the "w" label (found exactly as the plane finds it) and labels already placed. Level labels stay between their own lines.
  - The axis label x₂ moved to the right of the axis, because it sat 0 px from the "3" tick.
  - **Check:** `corrections/d05touch.cjs` steps D02 and D05 through 75 states each (angle −45, −20, 0, 20, 45 × offset −.75, −.4, 0, .4, .75 × scale .5, 1, 3) at 390, 768 and 1280 with a 32 px font. It found no two labels within 2 px. The general sweep of D02–D05, D07 and D39 is also clean (overlap, stroke-through, text outside, smallest label 13.3 px at 390). Screenshots: `corrections/D05-390-32px.png`, `corrections/D05-1280-32px.png`.
- **Rendered run-on scan** (paragraphs, list items, captions, table cells and the opened solutions, with code, KaTeX and links masked): no word sits against "−" or a digit. The remaining matches are math expressions such as "x−t w", "C−αᵢ" and "(y−μ)/s", and the KKT row identifiers r1–r5.
- **Ledger proposal:** the same revision, 5, with every file hash refreshed.

## Closure recheck (minors) — 2026-11-30

Rechecked by an independent reviewer (did not write the fix) against http://localhost:4799 (`dist-review16`, built 22:34, after the last edit). Edge persistent profile with a real 32 px default font at 1280, 768 and 390. Scratch output is in `scratchpad/closure/svm/r2/`.

**Verdict: ACCEPT.** The blocking run-on item is closed, and the D05 near-touch and the x₂ placement are closed. One cosmetic extreme-state item is recorded below; it does not block.

### Run-ons: closed
- The rendered page now reads "slope −.8" and "gives −.4".
- A rendered-text scan for a word against "−"/"+" or against a digit, outside code, finds only the identifiers `expm1` and `float64`. No prose run-on remains.

### D05 and D02 labels: closed for touching
- **Method** (`d05.cjs`, `d05b.cjs`). D05 has no controls of its own: it shares D02's state. I drove D02's angle (−45, 0, 45), offset (−.75, 0, .75) and scale (.5, 1.75, 3), 27 states, at each width, and measured both D02 and D05.
- **"C" and "f=−1".** They no longer touch.
- **Smallest label-to-label gap:**
  - D05: 3.3 px at 390 and 6.9 px at 768 and 1280, between "A" and "2m" at angle −45°, offset 0, scale .5.
  - D02: 6.9 px at 390 and 14 px at 768 and 1280.
  - No two labels touch or overlap in any state, and no text lies outside its SVG.
- **x₂ label.** It sits right of the axis, 15 px from the "3" tick at 390 and 28.8 px at 768 and 1280.

### Remaining (minor, cosmetic, extreme state only)
- At angle −45° with offset −.75, at every scale and width, the f=0 boundary line and the A/B rings run through the "A" and "B" point names in D02 and D05 (`recheck-d05-extreme-angle-offset-1280-32px.png`).
- The default and intermediate states are clean.
- **Fix:** add the f=0 boundary and the support-vector rings to the obstacles that the point-name labels avoid, the same way the level labels already avoid them.

### Regressions: none
- **Scrolling.** No drawing or table scrolls; only the shared equation wrappers and output `pre` frames do. No page overflow and no console errors.
- **Label check** (`bandcheck.cjs`). In default states, at all three widths, it reports 0 overlaps, 0 strokes through a label and 0 cut labels; the earlier D05 "C | f=−1" overlap is gone.
- **Narrow bar.** The smallest label is 12.7 px at 390.
