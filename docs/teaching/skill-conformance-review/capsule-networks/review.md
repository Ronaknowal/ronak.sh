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
   - P2: logits (0,0,0) with agreements (1, 2, 0.5). Answer: shares .23122/.62853/.14024. The §7 temperature example now uses logits [0,3], with shares [.0474,.9526] at τ0.5, [.0025,.9975]… and [.1824,.8176] at τ2. It no longer contains any practice answer.
   - P3: true class .78, wrong classes .24/.46 on a 12 × 12 image. Answers: coefficient .072, loss .089.
   - P4: best-of-ten-masks oracle reported as an inference error, which is a different leak from the label-conditioned diagnostic in §4–5.
   - P7: activations .6/.2 with a faulty in-place re-multiplication. Answers: 1.75, 1.6875 and round-3 mean 1.1071. The §7 "again and again" sentence is removed.
   - P8: a two-coordinate edit (+.15 on coordinate 2, −.15 on coordinate 5) of the source-251 seed-1 model, with a non-additivity question. The latent slider is replaced by a three-way choice (−0.1/0/+0.1).
   - `practice-leak-check.mjs` (this folder) recomputes every practice answer, including P5 and P6, and compares every printed quantity in 61,637 reachable lab states and the rendered body, including drawing labels. It finds one hit, which is coincidental. P2's .62853 appears as a routing share in the vote lab at vote (0.3, 2.8), step 4. That state reaches the same softmax arithmetic only by accident. Agreements (1, 2.2, 0.5) and (1, 2, 0.4) each produced a similar single coincidence, so the original setup was kept. The downloadable programmes and result files do not compute any practice answer. The only numeric matches are round-off coincidences inside the per-image measurement arrays.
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
4. **Run-ons.** All listed strings are spaced, for example "at (2,3)", "τ0.5, 1 and 2", "Routing step 1", "coordinates 0.3 and 0.4" and "children 1, 2 and 3". The rendered text was rescanned at 390/768/1280.
5. **Tables.** All tables use the topic-local `CapsuleTable`, which becomes a card layout below 34rem. Empty cells show "—", and long tables show an excerpt with a "Show all" button. At 390 with a 32 px font, no table scrolls and page overflow is 0.
6. **Head-to-tail sum planes.**
   - The axes now fit the sum, using limits from 1 to 8, so the contributions are visible.
   - The arrows have heads, and the title sits above a framed plot.
   - Tick labels are outside the frame, and the labels have dark halos.
   - The smallest SVG text is 13.7 px at 390 with a 32 px default font, and no figure has text under 12 px at 390/768/1280.
7. **Lines through labels.**
   - Labels that strokes crossed were moved into free lanes: anatomy, both sensitivity views, the EM process, the gradient, and the input/output titles.
   - The decoder mask rows are 18 units apart, with "kept/0" in its own column.
   - End labels are clamped before they are separated.
   - `labelcheck`, `labelcheck-fill` and the boxedge/arrowtext checks were run on every slider step × choice. They found no stroke, fill or arrowhead hit and no clipped text.
8. **Control distance.**
   - Vote lab: the sum planes come first, then the x/y sliders, then the routing drawing, the step control, the readout and the table.
   - Shift and frozen labs: the images come first, then the controls, then the readout and score bars.
   - Latent lab: the class-vector drawing comes first, then its controls, then the pixel images, then the table.
   - The resets are inside the control rows, and the tall drawings were compacted.
   - Measured figure-local with `ctrldiffg` against every element that changes (drawings, readouts and tables), no gap exceeds one screen. The largest gap is 591 px at 1280.

Minor findings:
- The classifier drawing now shows the 64 × 10 vote tensor, with one child's ten 8-vectors highlighted and a routing loop.
- The alternatives table caption is now "Alternative routing designs".
- The inference-count lab now has a prediction grid drawing.
- KaTeX horizontal scrolling remains a known shared follow-up, outside the topic scope.
- `reading-flow-review.md` is a historical record and was left unchanged.

Evidence for the rendered checks is in the fixer scratch folder `fix-dl13/`: `minfont.txt`, `labelcheck-*.txt`, `sweep-*.txt`, `ctrl-*.json`, `leak-check.out` and `shots/`. These checks ran on a production build in `dist-fix-dl13` with a real 32 px default font at 390/768/1280.
