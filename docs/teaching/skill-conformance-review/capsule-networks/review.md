# Capsule Networks — skill-conformance review

Reviewed: 2026-12-03, source as of commit 3f426dcd plus working tree. Reviewer: independent.
Verdict: material improvements

Files reviewed (all unmodified since 2026-10-05):
- `src/learn/data/topics/capsule-networks.jsx` (10-05 02:42);
- `src/learn/components/lesson-labs/` `CapsuleDrawings.jsx` (10-05 02:55), `CapsuleFlowLabs.jsx` (10-05 02:34), `CapsuleLabs.jsx` (10-05 02:32), `LessonFlow.jsx` (10-03), `useLessonViewport.js` (09-28), `NeuralLessonElements.jsx` (09-24), `LessonElements.jsx` (11-27 15:35), `capsule-flow.css` (10-05), `capsules.css` (09-24), `lesson-flow.css` (10-22), `lessons.css` (11-27 17:51); `src/learn/data/capsule-models.js`, `capsule-measurements.json` (09-24);
- `public/learn-assets/capsule-networks/` (09-24; `frozen-model.f32` 09-26).

Build checked: `dist-review11` on http://localhost:4798, `index.html` dated 2026-11-28 13:04. Every source above is older, so the rendered page is the current source and was judged as rendered.

Ledger: revision 5, content complete 2026-10-04T21:30, implementation 21:52; record `docs/teaching/deep-learning-beginner/capsule-networks/reading-flow-revision.md` (ends with "Shared production integration closure": both phases complete) and `reading-flow-review.md`. `scope.json`: "current-but-pre-skill-update". **No unfinished plan or redesign.** The review record retains superseded checkpoint lines ("Final manuscript… review is pending", "CSS is not yet frozen") above its acceptance.

Classification: **targeted fixes, not a reading-flow rework.** The lesson draws its objects well and in order: vector anatomy, channel-to-capsule grouping, part–whole relation, vote matrices, head-to-tail sums, squash, a routing step, parameter/value lifetime, the classifier shape chain, decoder mask, objective routes, frames, gradient routes, EM, density, prior, gate and coordinate addition. Defects are practice leaks, process language and internal file names, tables scrolling at 390, an illegible pair of sum planes, lines through labels, run-on text, and labs whose controls sit more than a screen from their drawing.

Programme reruns (Python 3.12.8, NumPy 2.4.4, scikit-learn 1.7.2, torch 2.6.0+cu124; nothing installed; the page names Python 3.12.14, PyTorch 2.14.0+cpu, NumPy 2.3.5, scikit-learn 1.9.1). All run here:
- `capsule-mechanics.py`: `mechanics-results.json` written **byte-identical** to the published file; stdout routing error 0.0, full-gradient error 1.15e-10 (page "about 1.2×10⁻¹⁰").
- `author-checks.py`: `author-check-results.json` differs from the published file in one float (9.3e-9).
- `capsule-learning.py` (139 s): `calculated-inputs.json` differs from the published file **only in the four version strings**; every value (all six fits' counts, margins, MSEs, shift and inference-count tables) is identical. Stdout reproduces the page (e.g. seed 1 three-step 117 correct, predicted-mask MSE .03334 vs label-conditioned .03293).
- The page shows no stdout blocks; the displayed `route` excerpt is the default path of the downloadable function. No hand-written or re-serialised output is presented as stdout.

Recomputed with Python -B (all correct): ‖(0.3,0.4)‖ = 0.5 and squash (0.12,0.16); vA ≈ (0.78535, 0.19634), length 0.80952; the three-step routing table (.5/.7447/.8996 …, lengths .8095/.9150/.9346 and .5/.6993/.7786); changed vote step 3 lengths .6491/.8585; child-2 share .8880; sensitivities .64/.4 and .01479/.19231; sigmoid .73106/.92767; EM means .48/1.84; cost activations .8/.2; classic CapsNet counts (20,992; 5,308,672; 1,474,560; 1,411,344; 8,215,568), vote bytes 23,592,960, 104² × 32 = 346,112, 44,302,336,000; prior 1/.5 and 1.8/.1; spread penalty .01; τ shares; practices 1–3, 6, 7 (mass .625, mean .8, variance 2.56). Script `scratchpad/review/dl1215/recompute.py`.

Evidence: `scratchpad/review/dl1215/cap/` (`cap/` screenshots and `report-*.json` at 1280/390/768 with a real 32 px default font; `minfont.txt`, `labelcheck-*.txt`, `ctrl-*.out`, `def-1280-capsule-*.png` deferred-lab captures), reruns in `scratchpad/review/dl1215/run/cap/`. `find-jsx-comma-text.mjs`: clean.

## Material findings

1. [D] **Practice answers and setups are on the page.**
   - Practice 1 (two then four identical children voting (1,0) to both parents) is §3's null-case paragraph verbatim: "Two children each voting (1,0) to both parents give each sum (1,0), output length 0.5; four such children give sum (2,0), length 0.8", plus "no agreement difference can break that symmetry".
   - Practice 8 (edit a class-vector coordinate by a value other than ±.1): the latent lab's "Coordinate change" slider runs −0.2…0.2 in 0.01 steps, so the task is a reachable lab state; §6 already states the invariants ("changing only class 5's vector cannot affect the masked decoder input").
   - Practice 4 (label-conditioned "inference reconstruction"): §4 "A reconstruction conditioned on the known true class is a separate diagnostic with extra information; we report it separately" and §5 "The lower diagnostic error uses information unavailable at ordinary inference".
   - Practice 2's answer 0.26894 is printed in §7 ("[0.2689,0.7311] at τ2"); practice 3's answer .06 equals §4's worked margin loss, and its coefficient conversion repeats §4's ".032 times pixel-mean MSE".
   - Practice 7's second question is answered in §7: "repeatedly multiplying a previously scaled q by a would incorrectly suppress children again and again".
   - Fix: practice 1 with three children and unequal identical votes to three parents (length after one step and whether symmetry breaks); limit the latent slider to ±0.1 (the demonstrated change) or ask practice 8 for a two-coordinate edit; practice 4 with a different leak (e.g. selecting the decoder mask by the highest-reconstruction-error class); change the §7 temperature example to logits [0,3]; practice 3 with true .75 and wrong lengths .25/.45 on a 12 × 12 image; practice 7's second part about a parent with zero effective mass.
2. [B] **Revision, author and process words attached to programs, runs and files.** "In the supplied program, the primary channels are ordered…"; "The recorded experiment used Python 3.12.14 and PyTorch 2.14.0+cpu"; links "Actual execution, environment and numerical checks" · "Complete measured record"; lab title "Change the recorded inference routing count…"; `author-checks.py` ("Read the independent NumPy encoder and saved-state comparison"); the linked `data-provenance.md`: "recorded paired fits", "the historical record remain applicable", "Node's warmed bounded-inference author check is recorded in the repository", "The following preparation record is historical provenance". Fix: "In capsule-learning.py…", "Results with Python 3.12 and PyTorch 2.14", links "Numerical checks" · "Measured results", "Change the inference routing count", rename `author-checks.py` (e.g. `numpy-reconstruction-check.py`) and remove process sections from the provenance file.
3. [E] **Internal example file names shown.** Code blocks titled `capsule-networks-example-02.sh` and `capsule-networks-example-03.py` (also in the file index). Fix: `install-and-run.sh`, `routing-excerpt.py`.
4. [E] **Run-on words and numbers.** "a part at(2,3) predicting a whole at(1,3)" (§6); "Compare τ0.5,1 and 2"; "shares approximately[0.1192,0.8808] at τ1, … and[0.2689,0.7311] at τ2" (§7); table headers "Infer1 Infer2 Infer3 Infer5"; figure names/captions "coordinates 0.3 and0.4", "the same4by4 locations", "child2's vote", "Routing step1", "only class4 passes", "Correct /120". Fix: add the spaces in the JSX strings and caption templates.
5. [E] **Tables scroll sideways at 390 px.** Ten tables (360–600 px in a 350 px column): running fixture, vote-lab step table (600), routing states (600), classifier stages, evidence (500), inference counts (500), shift results (500), both EM tables (500), alternatives. Fix: card layout below 40 em or split columns.
6. [E] **The head-to-tail sum planes are illegible and overlapping.** With fixed axes ±6 the contributions (0.5 × (2,0) etc.) occupy a few pixels at the origin; the title "Parent A · head-to-tail sum" overlaps the "coordinate 2" axis label (same for B); at 390 the planes' labels are 6.1 px (`head-to-tail-sum-illegible-1280-32px.png`, `minfont.txt` figures 5–6). The figure's teaching claim (three arrows placed head-to-tail) cannot be seen. Fix: axes ±2.5 (or auto-fit to the sum), thicker arrows with arrowheads, title above the plot area, and a narrow layout that keeps labels ≥ 12 px.
7. [E] **Lines through labels and stacked labels.** Stroke through "length 0.5" (anatomy), "radial · along arrow" (both sensitivity views), "next child shares" (EM process), "coupling c(u)" (gradient drawing); titles "input changes · enlarged" / "output changes · enlarged" overlap "coordinate 2"; at 390 the decoder drawing's class indices 0–9 overlap the "0" mask values. Fix: move labels into free lanes, shorten the class-index column, give axis labels their own margin.
8. [C] **Controls far from what they change.** At 1280 with 32 px text the routing lab is 4,601 px tall and its "Child 2 → A" sliders sit 1,129–1,271 px below the vote drawing they edit; the EM lab's "Child 3 → A coordinate 1" slider is 1,282 px below its plot; the shift lab's sliders are about 1,000 px below the shifted image; the latent lab is 7,430 px tall with its three controls about 3,700 px down, roughly 1,700 px below the class-vector drawing they edit. Fix: put the vote sliders directly under the vote/sum planes (tables after the controls), the shift sliders under the shifted image, and split the latent lab so the edit controls sit under the selected class vector and its reconstruction pair.

## Diagram and illustration gaps

None material: every core idea has a real drawing before its walk-through.

1. (minor) Votes inside the classifier — the composition drawing writes "learned votes → routing" in a box. Proposed: draw the 64 children × 10 parents vote tensor (one child's ten 8-vectors highlighted) between "regroup" and the ten class vectors, with the routing loop arrow, reusing the vote-matrix colours.

## Minor findings

1. The alternatives table reuses the caption "The stated topology determines these quantities" (copied from the parameter table); caption it "Alternative routing designs".
2. Two labs change no drawing (inference-count controls change only a table).
3. KaTeX displays scroll sideways at 390 (known shared follow-up).
4. Superseded checkpoint lines in `reading-flow-review.md`.

## Verified clean

- All programs run locally and reproduce every number on the page; no hand-written or re-serialised outputs.
- Recomputed values listed above.
- No raw `_`/`^`/TeX; "null" appears only in prose meaning null case; no literal undefined/NaN/Infinity; no console errors; no page overflow at 390/768/1280 with a 32 px font.
- Frozen-model labs load their weights when scrolled into view (checked at 1280); reset/null states return the original predictions.
- Colour roles follow the DL vocabulary; no green/olive.
- `find-jsx-comma-text.mjs`: clean.

## Corrections

All eight material findings and the minor vote-tensor proposal are closed in the topic files (`src/learn/data/topics/capsule-networks.jsx`, `CapsuleDrawings.jsx`, `CapsuleFlowLabs.jsx`, `capsule-flow.css`, `public/learn-assets/capsule-networks/`). No shared component, CSS, ledger or registry file was edited.

1. **Practice leaks.** Practices 1, 2, 3, 4, 7 and 8 have new setups and recomputed answers:
   - P1: three children with unequal votes (1,0), (2,0) and (0,2) to three parents, then a fourth opposing child (−3,−2). Answers: length 13/22 ≈ .59091, then 0 with shares fixed at ⅓.
   - P2: logits (0,0,0) with agreements (1, 2, 0.5). Answer: shares .23122/.62853/.14024. The §7 temperature example now uses logits [0,3], with shares [.0474,.9526] at τ = 1, [.0025,.9975] at τ = 0.5 and [.1824,.8176] at τ = 2. It no longer contains any practice answer.
   - P3: true class .78, wrong classes .24/.46 on a 12 × 12 image. Answers: coefficient .072, loss .089.
   - P4: best-of-ten-masks oracle reported as an inference error, which is a different leak from the label-conditioned diagnostic in §4–5.
   - P7: activations .6/.2 with a faulty in-place re-multiplication. Answers: 1.75, 1.6875 and round-3 mean 1.1071. The §7 "again and again" sentence is removed.
   - P8: a two-coordinate edit (+.15 on coordinate 2, −.15 on coordinate 5) of the source-251 seed-1 model, with a non-additivity question. The latent slider is replaced by a three-way choice (−0.1/0/+0.1).
   - `practice-leak-check.mjs` (this folder) recomputes the numeric answers of practices 1, 2, 3, 7 and 8, checks practice 6's geometry, and compares them with the same kind of printed quantity in 61,637 reachable lab states, and scans the lesson text for practice phrases. It finds one hit, which is coincidental. P2's .62853 appears as a routing share in the vote lab at vote (0.3, 2.8), step 4. That state reaches the same softmax arithmetic only by accident. Agreements (1, 2.2, 0.5) and (1, 2, 0.4) each produced a similar single coincidence, so the original setup was kept. The downloadable programmes and result files do not compute any practice answer. The only numeric matches are round-off coincidences inside the per-image measurement arrays.
2. **Process wording.**
   - Changed wording:
     - The prose now says "In capsule-learning.py…" and "Results with Python 3.12 and PyTorch 2.14".
     - The links are now "Measured results" and "NumPy reconstruction check".
     - The lab is now "Change the inference routing count while keeping the model weights fixed".
     - "Fixture" is now "example".
     - Revision-sense "original", "retained" and "supplied" are reworded.
   - Programme and file changes:
     - `author-checks.py` is now `numpy-reconstruction-check.py`, with output `numpy-reconstruction-results.json` and a learner-facing docstring. It was rerun here. The maximum errors are identical (6.39e-08 and 2.98e-07), and the verbatim new output is served.
     - The docstring of `capsule-mechanics.py` was reworded. An AST diff shows that only the docstring changed, and the rerun `mechanics-results.json` is byte-identical.
     - `data-provenance.md` is rewritten for learners, with no process history.
     - `native-verification.json` is no longer linked.
3. **Example file names.** The code blocks are now `install-and-run.sh` and `routing-excerpt.py`. No `capsule-networks-example-NN` name remains in the page, the downloads or the programme docstrings.
4. **Run-ons.** All listed strings are spaced, for example "at (2,3)", "τ0.5, 1 and 2", "Routing step 1", "coordinates 0.3 and 0.4" and "children 1, 2 and 3". `find-jsx-comma-text.mjs` is clean on the topic, lab and drawing files.
5. **Tables.** All tables use the topic-local `CapsuleTable`, which becomes a card layout below 34rem. Empty cells show "—", and long tables show an excerpt with a "Show all" button. At 390 with a 32 px font, no table scrolls and page overflow is 0.
6. **Head-to-tail sum planes.**
   - The axes now fit the sum, using limits from 1 to 8, so the contributions are visible.
   - The arrows have heads, and the title sits above a framed plot.
   - Tick labels are outside the frame, and the labels have dark halos.
   - The smallest SVG text is 13.7 px at 390 with a 32 px default font, and no figure has text under 12 px at 390/768/1280.
7. **Lines through labels.**
   - Labels that strokes crossed were moved into free lanes: anatomy, both sensitivity views, the EM process, the gradient, and the input/output titles.
   - The decoder mask rows are 18 units apart, with "kept/0" in its own column.
   - The label sweep covered every step of every slider plus a coarse two-slider grid: 1,084 lab states at each of 390, 768 and 1280. It found no stroke through a label, overlap or label outside its drawing. The fill check on the page's default state was also clean.
   - The arrow/text check found nothing. The box-edge check flagged only inline formulas that wrap across lines; with every solution open, no formula or word overflows or breaks.
8. **Control distance.** Measured with the single rule of 2026-12-04: the gap from each control to the nearest edge of every drawing, image, readout, bar group and table it changes, with a 32 px default font. An earlier measure looked only at the nearest changed element and missed overruns in the vote, sensitivity, geometry, EM and frozen-model labs. They are restructured as follows:
   - Vote lab: the controls sit between the two parents' planes on narrow screens and under both when wide. The same layout is used for the sensitivity and geometry labs.
   - The routing drawing and its per-child table are now a separate lab (`CapsuleRoutingLab`) with its own step control and a choice of child 2's vote.
   - EM lab: shorter planes and readout, so the table stays within reach.
   - Shift and pixel labs: shorter controls, readout and bars.
   - Latent lab: the controls sit between the edited images and the difference images. The pixel table is a separate lab with its own controls.
   - Result at 390, 768 and 1280: no gap reaches one viewport height. No slider, drawing or table was removed.

Minor findings:
- The classifier drawing now shows the 64 × 10 vote tensor, with one child's ten 8-vectors highlighted and a routing loop.
- The alternatives table caption is now "Alternative routing designs".
- The inference-count lab now has a prediction grid drawing.
- KaTeX horizontal scrolling remains a known shared follow-up, outside the topic scope.
- `reading-flow-review.md` is a historical record and was left unchanged.

Evidence: `scratchpad/fix-dl13/final/` holds `final.txt` and `final-frozen.txt` (control gaps, page overflow, select and word checks), `sweep-*.txt`, `fill-*.txt`, `minfont.txt` and lab screenshots. All used a production build and a real 32 px default font.

Open:
- `scripts/verify-capsule-models.mjs` stops at its check for 17 `<details>`. The lesson has 16, and had 16 in both earlier commits, so the pin was already stale. The script was not edited, so its later checks did not run.
- `native-verification.json` is unlinked but still on disk.

## Closure (2026-12-04, round 1)

Verdict: **not accepted. Four blocking defects.** Findings 2, 3, 4, 5 and 8 and the minor vote-tensor proposal are closed. Findings 1, 6 and 7 are partly open.

Server: http://localhost:4796 (`dist-review112`, build started 12:30:08). The newest topic source is 12:17:55, so the page is current.

### Blocking

1. **Practice 8 is still partly answered by the page (finding 1).** Two of its three questions are stated in §6, for the same image and model.
   - "Which quantities must not change": the latent lab's default state is source 251 with the seed-1 three-step model. Its note says "The mask stays class 4 for both edits, and the encoder's ten scores stay fixed", and its readout gives a change of 0 from editing class 5. That is the solution.
   - "What evidence would justify naming": §6 says "call it a local observed effect until it recurs under broader controlled tests".
   - Fix: keep the two-coordinate additivity question and replace the other two with questions the body does not answer. Keep the lab notes.
2. **Cancelling contributions cannot be seen (finding 6).** `CapsuleContributionDrawing` draws collinear arrows on top of each other.
   - In the default Parent B plane, child 3's violet arrow and the dashed sum cover the shafts of children 1 and 2. Only two small arrowheads remain. The prose asks the reader to see (0,0.5) and (0,−0.5) cancel there.
   - The same happens in Parent A when the reader follows the instruction to set child 2's vote to (−2,0): the amber arrow lies on the cyan one.
   - Fix: offset overlapping segments and the dashed sum sideways into separate lanes, and say so in the drawing. Check every step of the vote lab.
3. **The squash and sensitivity vector drawings are illegible at their default values.**
   - Squash: on fixed ±5 axes the input arrow is 11 drawing units long and the output arrow 4.4. They show as one speck at 390 and 1280. The prose asks the reader to compare the violet and cyan arrows.
   - Sensitivity: on ±6 and ±1.5 axes the arrows are about 10–17 units long, and the perpendicular output change is all arrowhead.
   - Fix: fit the axes to the current vectors, as the sum planes now do, with tick values, and size arrowheads to the arrow. Check the full slider ranges.
4. **The objective drawing's target-pixel route cannot be traced (finding 7's class).** The dashed line from the pixels runs at x = 6, exactly on the left borders of the "encoder" and "lengths" boxes, so it looks connected to both. The prose asks the reader to trace the dashed branches separately. The class-vector line also crosses the arrow into "margin loss" at its arrowhead.
   - Fix: give the dashed line its own lane clear of the boxes, and move the crossing away from the arrowhead.

### Minor

1. Decoder drawing: the two selector arrows end inside the "keep class 4" box, so their arrowheads are hidden. Objective drawing: the encoder arrow ends inside the 10 × 8 grid.
2. "the small inspected classifier" (programme section) uses a process word. Say "this small classifier".
3. Anatomy drawing: the "coordinate 1" label sits between the axis and its 0.3 value.
4. Vote drawing: "WᵢA" and "WᵢB" show A and B at full size. Use a real subscript.
5. Lifetime drawing: the two image captions sit at different heights.
6. Practice 1's last question (do the shares change?) and practice 6's "what must replace that assertion" follow directly from rules stated in the body. They are usable as application questions; rewording is optional.

### Checked

- **Practice answers.** 1, 2, 3 and 7 were recomputed with Python, 6 by hand, and 8 with the frozen weights through `practice-leak-check.mjs`. All are correct. 4 and 5 were read and are sound.
- **Practice 2's .62853.** It is a coincidence, not a leak. It is one of three shares, printed as 0.6285 in one unrelated vote-lab state. The squash lab also prints 0.6285 for input (2, 2). Neither tells a reader which parents gain or lose.
- **Other practice numbers.** My sweep of the printed lab text found only unrelated coincidences.
- **Lab sweep.** 1,777 states at each of 390, 768 and 1280 with a 32 px font: every slider step, plus every choice with the sliders at 0, ¼, ½, ¾ and 1. There were no label collisions, strokes, fills or arrowheads on labels, literals or console errors. One hyphenated word wraps at its hyphen.
- **Page.** On a direct load, page overflow is 0 at all three widths and no table scrolls. The smallest drawing label at 390 is 13.67 px. Only KaTeX displays and code blocks scroll (known shared follow-up).
- **Control gaps.** 61 controls at each width. No drawing, image, readout, bar group or table is a full viewport away. At 390 the only distances over 844 px are to the caption under the reconstruction image; the image itself is within reach.
- **Programmes.** All three were rerun here. `mechanics-results.json` and `numpy-reconstruction-results.json` are byte-identical. `calculated-inputs.json` differs only in its version strings.
- **Ledger proposal.** All 20 hashes match, and revision 6 correctly appends the current row. They must be recomputed after the fixes.

### Coordinator items

- `native-verification.json` is unlinked but still deployed. Removing it also removes it from the proposal's file list.
- `scripts/verify-capsule-models.mjs` has a stale `<details>` count.

Evidence: `scratchpad/closure/dl13/` (`page-*.out`, `sweep-*.out`, `gap.out`, `labtexts-*.json`, `a2.png`, `b1.png`, `b2.png`, `c1.png`, `run/`).

## Corrections (closure round 2)

All four blocking defects and all the minors are fixed.

1. **Practice 8.** The two-coordinate additivity question stays. The other two are replaced: does doubling both edits double the change at every pixel (largest change .1155, then .2286; some pixels depart by up to .0359), and what score would the edited class-4 vector have (.9109 becomes .8296; the next longest is .1834). §6 and the lab notes do not answer either. The lab notes are kept.
2. **Contribution planes.** Arrows that would cover each other, including the dashed sum, are moved into parallel lanes, and the drawing says so. Checked numerically in all 59,536 plane states of the vote lab (every vote step, all eight routing steps, both parents): no arrow is covered for 12% or more of its length, and none leaves the frame.
3. **Squash and sensitivity vectors.** Both now use the framed plane with axes fitted to the current vectors and tick values. Arrowheads scale with the arrow, and an arrow shorter than its head is a dot. The squash arrows are drawn side by side. The sensitivity drawings choose one enlargement per input radius and print it. When a change is too small to show, its label says so. The perturbation slider now runs from .01 to .05 and starts at .03, because smaller steps could not be seen.
4. **Objective drawing.** The dashed pixel-target route has its own lane, clear of the "encoder" and "lengths" boxes. The class-vector line crosses the arrow into "margin loss" near its middle, away from the arrowhead.

Minors:
- The decoder's selector arrows and the objective drawing's encoder arrow now end at the edge of their targets.
- The anatomy value 0.3 sits next to its axis, and the vote matrices have real subscripts.
- The lifetime captions are level.
- "The small inspected classifier" is now "this small classifier".
- Practice 1 now ends by asking which fifth vote gives length 0.5 (a = 3). Practice 6 asks whether any nonzero input passes the test (none does).

Coordinator items:
- `public/learn-assets/capsule-networks/native-verification.json` is deleted. `verify-capsule-native.py` now writes it to `docs/teaching/deep-learning-beginner/capsule-networks/`, and `generate-capsule-lesson.mjs` no longer links it. Neither script was run.
- `verify-capsule-models.mjs` expects 16 `<details>` and passes all 7 groups. It refreshed `docs/teaching/evidence/capsule-author.json`.

Final check (production build, 32 px default font, 390/768/1280): no control gap reaches a viewport height; no label issue in 1,042 lab states per width; no figure text under 12 px; no page overflow or scrolling table; with every solution open, no formula overflows and no word breaks. `practice-leak-check.mjs` covers the new answers and reports only the known .62853 coincidence.

## Closure recheck (round 2, 2026-12-04)

Verdict: **not accepted. One blocking defect, a regression from the lane change.** The four round 1 blocking defects are closed.

Server: http://localhost:4796 (`dist-review115`, build started 13:21:12). The newest topic source is 13:03.

### Blocking

1. **The default Parent A plane draws its sum in the wrong place** (`separateArrows` and `overlapAlong` in `CapsuleDrawings.jsx`; the first vector-sum figure and the vote lab default).
   - The sum (2, 0.5) is 14° from the other arrows and does not cover them, but it is moved into a lane. The dashed arrow starts above the origin and ends at about (1.96, 0.67), not at child 3's tip.
   - The prose says the last arrow's endpoint is the sum and gives it as (2, 0.5). The drawing contradicts that.
   - Fix: move only arrows that are close to parallel. Changing the angle cut-off in `overlapAlong` from `.35` to `.2` puts this sum back from (0, 0) to (2, 0.5) and keeps the lanes in both cancelling cases (calculated, not rendered). Re-run the vote-lab coverage check and look at the default at 390 and 1280.

### Minor

1. "Overlaps are drawn side by side." also shows when nothing overlaps.
2. Sensitivity lab at radius 0: the labels say "along arrow" and "turns arrow" when there is no arrow. At the smallest perturbation, two equal changes are called "almost no change" and "tiny change".

### Checked

- **Practices.** The solutions to 1, 6 and 8 are correct: 8 was recomputed with the frozen weights, 1 and 6 by hand. `practice-leak-check.mjs` finds no practice phrase in the body and only the known .62853 coincidence in 61,637 lab states.
- **Cancelling arrows.** Both cases (Parent B default; Parent A with child 2 at (−2, 0)) are visible at 1280. Parent A was also viewed at 390.
- **Squash and sensitivity.** Legible at the defaults and at the sampled slider ends. The perturbation slider runs .01 to .05 and starts at .03; the prose names no slider value, so it still matches.
- **Objective drawing.** The dashed pixel route has its own lane, and the crossing is clear of the arrowhead.
- **Round 1 minors.** Closed.
- **`native-verification.json`.** Gone from `public` and from the dist. It remains only in the proposal's history rows.
- **Page.** At 390, 768 and 1280 with a 32 px font: no page overflow on a direct load, no scrolling table, no console errors. The smallest drawing label at 390 is 13.67 px.
- **Changed labs** (squash, votes, sensitivity). 687 states per width with no label, table or literal issue.
- **Control gaps.** 61 controls per width. The only gaps over a viewport are three at 390, all to figure captions (accepted in round 1).
- **Ledger proposal.** All 19 hashes match. Recompute them after the fix.

Evidence: `scratchpad/closure/dl13r2/` (`v.png`, `w390.png`, `q.png`, `s.png`, `y.png`, `y2.png`, `lanes.mjs`, `lanes2.mjs`, `page-*.out`, `sweep-*.out`, `gap.out`).

## Coordinator follow-up (2026-12-04)

The round-2 recheck's blocking defect is fixed in `CapsuleDrawings.jsx`: arrows move into lanes only when they are within about 11.5° of parallel (sine 0.2), so the default Parent A sum is drawn from the origin to child 3's tip. The "Overlaps are drawn side by side" note shows only when something was moved. Checked on dist-review119 at 390 and 1280 with a 32 px default font, for the default and for child 2's vote at (−2, 0), where the cancelling arrows stay visible; and numerically with the recheck's lanes2.mjs (the default sum is not shifted). Open minor: the sensitivity lab's labels at radius 0.
