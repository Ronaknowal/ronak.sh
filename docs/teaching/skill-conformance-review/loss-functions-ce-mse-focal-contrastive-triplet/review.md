# Loss Functions (CE, MSE, Focal, Contrastive, Triplet) — skill-conformance review

Reviewed: 2026-12-03, source as of commit 3f426dcd plus working tree. Reviewer: independent.
Verdict: material improvements

Files reviewed (all unmodified since 2026-10-04):
- `src/learn/data/topics/loss-functions-ce-mse-focal-contrastive-triplet.jsx` (2026-10-04 14:08);
- `src/learn/components/lesson-labs/LossFunctionsLabs.jsx`, `LossIntuitionFigures.jsx`, `loss-functions-labs.css`, `loss-intuition.css` (10-04), `NeuralProgram.jsx` (09-28), `NeuralLessonElements.jsx` (09-24), `LessonElements.jsx` (11-27), `lesson-flow.css` (10-22);
- `src/learn/data/loss-functions-program.js`, `loss-mechanisms-program.js`; `public/learn-assets/loss-functions-ce-mse-focal-contrastive-triplet/` (`loss-experiments.py`, `loss-mechanisms.py`, `recorded-output.txt`, `snippet-output.txt`, `loss-mechanisms-output.json`, `digits-400.csv`, `data-provenance.md`). The displayed programmes equal the downloads (CRLF only).

Build checked: `dist-review11` on http://localhost:4798. `index.html` is dated 2026-11-28 13:04; every topic source is older, so the rendered page is current and the source was judged as rendered.

Ledger: revision 8, both phases complete 2026-10-04 (record `docs/teaching/deep-learning-beginner/loss-functions-ce-mse-focal-contrastive-triplet/reading-flow-revision.md`, with `reading-flow-review.md` and closure); beginner revision 2026-09-29 and visual-foundations pass 2026-09-30 preserved; shared presentation reviews 2026-10-22 and 2026-11-27. `nextAction`: reading-flow revision implemented, reviewed and integrated. `scope.json`: "current-but-pre-skill-update". No unfinished plan or redesign: the record's "Remaining concerns" (SVG text not growing with root text; triplet labels placed for default positions; independent review pending) were followed by the 2026-10-04 review and closure; the label concerns are still visible (finding 2). Blueprint outcomes (`build-curriculum-inventory --topic`) are all taught.

Classification: **recent revision (reading-flow, 2026-10-04) that needs targeted fixes, not a reading-flow rework.** It already has the picture-first order, unframed figures, a training-step figure, tangent plot, pull and quantile balances, softmax traces, a draggable triplet board, a threshold lab over real probabilities and InfoNCE. The defects are narrow-layout rendering, label collisions, leaks, revision words, one re-serialised output file and two sentence-box figures.

Programme reruns (Python 3.12.8, NumPy 2.4.4, scikit-learn 1.7.2, torch 2.6.0+cu124; nothing installed; the page names Python 3.12.14, NumPy 2.3.5, scikit-learn 1.9.1, torch 2.14.0+cpu):
- `loss-experiments.py`: runs; stdout **byte-identical** to the linked `recorded-output.txt`, and the page's nine-row results table matches it.
- `loss-mechanisms.py`: runs; every value equals the linked `loss-mechanisms-output.json` (update 1.4427207023185467 → 1.3133061262137424, as the prose says), but the linked file is **not verbatim stdout**: it was re-serialised (`"max_gradient_error": 0` where the programme prints `0.0`, several lines). Closure bar: shown outputs must be verbatim runs.
- The three displayed snippets run; their stdout equals `snippet-output.txt` (1000.6566, 0.3599; 0.5600, 0.8000; 1.22517, [0. 0.]) and the in-code comments (≈1000.656631, .56 and .8, 1.225170).
- No hand-written output is shown as stdout.

Evidence: `scratchpad/review/dl0104/loss/` (`cap/` screenshots and reports at 390/768/1280 with a real 32 px default font, `runall.out` with the FlowLab sweep), `scratchpad/review/dl0104/run/loss/` (`prog/*.stdout.txt`, `snip/*.stdout.txt`), `scratchpad/review/dl0104/recompute.out`. Screenshots in this folder: `count-vs-loss-overflow-390-32px.png`, `tangent-plot-9px-labels-390-32px.png`, `triplet-board-labels-under-rings-1280-32px.png`, `encoder-figure-text-boxes-1280-32px.png`.

## Material findings

1. [D] Practice answers are printed or reachable.
   - **Different margin** (a = (0,0), p = (1,0), n = (1.2,0), margin .3): Investigation's lead says "Set the margin to .3: … n1 falls outside it and becomes easy, and with no semi-hard candidate left the anchor is skipped", and the board's margin slider reaches .3 with n1 at squared distance 1.44 — the whole answer.
   - **Different candidates** (tie of four): §InfoNCE states "With N equally scored candidates the loss is log N" and "The tied case is the null case: no temperature can separate equal scores"; the InfoNCE lab's tie case shows log 3.
   - **Diagnose a gradient** (coincident different pair): the pair section says "Libraries then use a zero-gradient convention, which can leave coincident embeddings stuck despite their positive loss".
   - **Run a changed objective** (focal γ = 0): "γ = 0 gives ordinary cross-entropy back" is in the body.
   - Fix: margin practice with a different geometry and a margin the slider cannot reach (or an unsquared margin); candidates practice with unequal scores where lowering τ hurts; a diagnose case the body does not state (e.g. a hinge triplet with a = p but n far away); the γ = 0 practice asking for the measured difference size instead of the relationship.
2. [E] Rendering at 390/768/1280 with a 32 px default font (closure bar):
   - Page overflow 16 px at 390: `CountVersusLossFigure` puts its cross-entropy column (2.1269 … 0.1269) outside the viewport, so the figure's point — the loss changing while the count is flat — is invisible on a phone (`count-vs-loss-overflow-390-32px.png`).
   - Labels at 9.4 px at 390 in the tangent plot and the pair-penalty plot (15 of 15 labels each; `tangent-plot-9px-labels-390-32px.png`); "L = (ŷ − 5)²" and "squared error L", "pair loss" and "threshold 0/0.5/1" drawn outside their SVGs (390, 768 and 1280).
   - Lines and fills over labels: the "after the update" curve through its own label and through ".04"; the triplet board's band, ring and margin edge run through "p", "semi-hard", "n1 · mined", the axis through "n0", point fills over labels, and "semi-hard" overlaps "easy" at every width (`triplet-board-labels-under-rings-1280-32px.png`); in the threshold lab "12 nines" overlaps "108 other digits" and a fill covers "called nine" at 390 (labelcheck-fill: 44 page issues at 390, 18 at 1280; triplet board 82/73 issues across its 7 states).
   - Tables scroll sideways: the experiment results table at 390 and 768 (700 px), the penalty table and the SimCLR mask table at 390.
   - Controls more than one screen from their drawing at 390 (844 px): threshold lab 1,207 px (seed/objective buttons below the image scan), triplet margin and buttons 1,033 px (the long caption sits between).
   - One framed card remains (`DIV.lf-node-op`).
   - Fix: recompose the count/loss figure as a plot (gap 1); give the two small plots a narrow-column viewBox with ≥ 12 px labels; move labels clear of curves and rings (or halo them) and re-place board labels from the current point positions; stack the results table rows below 40 rem; put controls directly under each drawing with captions after them.
3. [B] Revision/author/process words attached to programmes, runs, files and outputs: "The author's run used Python 3.12.14 and torch 2.14.0+cpu"; link text and file "Recorded full-program output" → `recorded-output.txt`; "Recorded comparison output" → `loss-mechanisms-output.json`; "The downloadable execution record contains both actual outputs"; "recomputed from the recorded probabilities"; "Move the threshold over fixed recorded probabilities" (lab label); "The update fixture's mean loss", "a separate three-row fixture"; the snippet comment "# derived: approximately .56 and .8". Fix: subject wording ("Output with torch 2.14.0 on a CPU", "stored probabilities", "the three-row example"), rename `recorded-output.txt` → `loss-experiments-output.txt`, and regenerate `loss-mechanisms-output.json` as the programme's verbatim stdout (finding 4).
4. [D] `loss-mechanisms-output.json`, linked as the programme's output, is a re-serialised copy rather than the programme's stdout (0.0 printed as 0). Fix: write the file from a real run's stdout, unchanged.
5. [C] Two figures that carry core ideas are sentences in boxes: `EmbeddingEncoderFigure` (the embedding section's basic object) draws photos, encoder, embeddings and "Compare the points" as text boxes with no points in a plane, so the anchor/positive/negative geometry first appears only on the later board (`encoder-figure-text-boxes-1280-32px.png`); `SimClrPipelineFigure` is the same pattern. `CountVersusLossFigure` and `ProbabilityPenaltyFigure` are tables of numbers where the comparison is a curve. Fix: diagram gaps 1–3.

## Diagram and illustration gaps

1. Count versus loss (§"Why not simply count mistakes?") — plot logit z from −2 to 2: the 0/1 count as a step (amber) and cross-entropy −log σ(z) as a curve (violet) on a second axis, with the six tabulated points marked and a tangent at z = −1; the flat step versus the sloped curve is the whole argument.
2. Encoder to embedding plane (§pairs/triplets) — keep the three photos and the shared-weights encoder, but land a, p and n as points in a small 2-D plane (the same coordinates the board uses) with the two squared distances drawn as segments labelled 1 and 1.44; the backward note becomes three orange arrows into the shared θ.
3. Push versus probability (§classification) — plot the logit push for cross-entropy (p − 1) and for squared probability error (2(p − 1)p(1 − p)) against p for a positive label, marking the four tabulated p values; the vanishing squared-error push near p = 0 becomes visible.
4. SimCLR two-view batch (§InfoNCE) — draw the four views as unit vectors on a circle (A₁, A₂ close; B₁, B₂ close) beside the 4 × 4 similarity matrix with the self cells struck out and the positive cells outlined, so the mask has geometry behind it.

## Minor findings

1. "supplied / learned / computed / backward" tags: "supplied" is a role label (data versus parameters), not a revision word; "given" would avoid the banned list.
2. Pinned installs (numpy 2.3.5, torch 2.14.0, scikit-learn 1.9.1) are newer than many stacks; every programme ran unchanged on the older local stack.
3. KaTeX displays scroll sideways at 390/768 (shared follow-up, not blocking).
4. The regression lab's fixed −5…105 scale crowds the default answers into the first few pixels (accepted in the earlier review; still true).

## Verified clean

- Coverage: the six blueprint outcomes (residual/penalty/update; mean/median/Huber influence with editable observations; stable CE and the complete focal derivative; stored probabilities and threshold-induced counts; pairs, triplet distance conventions and mining; InfoNCE masks, temperature and reduction denominators) are taught with worked numbers and a real-data experiment.
- Correctness (`recompute.out`): 10/7 and 1/6; BCE 0.1054/0.6931/2.3026; softmax (.7054, .2595, .0351), loss 1.3490, gradient (.7054, −.7405, .0351); entropy .56234 and KL .13081; focal gradient ratio .028965; lab pushes +.002990 and −1.102019, γ = 0 +10 and −.9, α = .25 net −.273262; focal optima .694 and .306; InfoNCE .5114/.6706 and .9426/.0591; SimCLR .6461/.1946/.1593, loss .4368; supervised-contrast .10536/1.26286/.79851; ArcFace 8.6603/7.6604; practice softmax (.0420, .1142, .8438), loss 2.1698; crowd totals 25.65/.511, 1.282/.204, .0641/.0817.
- `node scripts/find-jsx-comma-text.mjs`: no hits; JSX run-on scan: only attribute false positives. No raw `_`/`^`/TeX in rendered text (regex hits are the word "null" in "null case" and "0 ÷ 0: undefined" in the reduction figure, both intended prose); 0 console errors; html computed 32px. All lab sweeps (regression, focal, threshold, triplet, InfoNCE; 37 states per width) print no NaN/Infinity/undefined. No prediction/reveal gate; green only in site chrome. All practice solutions and the extension solution were opened and read.

## Corrections

Fixed 2026-12-03 (targeted fixes; the reading-flow structure, worked numbers, labs and their order of ideas are kept). Files changed: the topic entry, `LossIntuitionFigures.jsx`, `LossFunctionsLabs.jsx`, `loss-intuition.css`, `loss-functions-labs.css`, `src/learn/data/loss-functions-program.js`, and in `public/learn-assets/loss-functions-ce-mse-focal-contrastive-triplet/`: `loss-experiments.py`, `loss-mechanisms-output.json`, `data-provenance.md`, and `recorded-output.txt` renamed to `loss-experiments-output.txt` (bytes unchanged). No shared component, stylesheet, ledger or registry was edited.

### Material findings

1. **Practice leaks — fixed with new setups, recomputed** (`practice-leak-check.cjs` in this folder; 0 hits in the body, figures, aria labels and 1,893 lab states).
   - *Different margin* now uses unsquared distance with margin 1.5 and a = (0, 0), p = (−2.4, 1.8), n = (3.6, 1.5): unsquared loss 3 − 3.9 + 1.5 = .6 (active, semi-hard); squared 9 − 15.21 + 1.5 = −4.71 (easy). Both points lie outside the board's −1.5…2.5 range, so no board state reaches them; the margin-.3 lead sentence stays as a lab instruction and no longer answers a task.
   - *Different candidates* now asks for the loss at τ = 1, .25 and .05 with similarities .5 (positive), .6, .1, −.3: 1.1709, 1.0059, 2.1270 (shares .3101, .3657, .1192); lowering τ first helps then hurts, best τ ≈ .28 (loss ≈ 1.003). No lab case has four candidates.
   - *Diagnose a gradient* replaced by a collapsed InfoNCE run (N = 6, every embedding a multiple of (1, 2)): loss log 6 = 1.7918 and an exactly vanishing cosine gradient, (k̂ − cos q̂)/‖q‖ = 0 when every key is parallel; torch check: largest gradient entry 2.5 × 10⁻³². The body never states the cosine-gradient argument.
   - *Run a changed objective* now asks for the measured size of the γ = 0 versus BCE difference. A real run here (Python 3.12.8, NumPy 2.4.4, torch 2.6.0, CPU) printed lines identical to BCE's; largest validation-probability differences 1.8 × 10⁻⁷, 1.2 × 10⁻⁷, 6.0 × 10⁻⁸ (seeds 1–3), training-objective differences ≤ 7.5 × 10⁻⁹; the solution labels the environment.
   - New hints were added to the margin, candidates, γ = 0 and diagnose tasks. Numbers: `scratchpad/fix-dl03/practice_numbers.py`, `run/g0.stdout`.
2. **Rendering at 390/768/1280 with a 32 px default font — fixed.**
   - Drawings now measure their column and draw in CSS pixels (labels 13 px minimum, up to .75 rem): `LossPlot` (tangent, pair, count-versus-loss, push-versus-probability), the embedding and SimCLR drawings, `MaskMatrix`, and the threshold strip. Smallest rendered drawing label at 390/32: 13.5 px (board ticks); the tangent and pair plots are 14.6 px (were 9.4 px). Axis titles are horizontal above the axes and every label sits inside its SVG.
   - Every label has a dark halo and was placed clear of curves, points and fills: the "after the update" label and ".04" no longer touch a curve; the threshold strip puts "12 nines"/"108 others" in a left gutter and "called other/called nine" above the shaded region, so no dot or fill covers a label.
   - Triplet board: the shaded band is gone (an amber ring at the positive's distance and a grey ring at the margin's edge mark the zones); the cross axes through the anchor became edge axes; rings are drawn only inside the plane; every point and zone label is placed by a small search that keeps it clear of both rings, all spokes and arrows, every marker and every other label (a zone name that does not fit inside its zone is left out). The board range is now −1.5…2.5 at 90 units per coordinate so "semi-hard" fits in its zone at the default margin.
   - Tables no longer scroll: a lesson-local `LossTable` replaces the shared scrolling table and becomes one labelled card per row when its columns would not fit; long library names break only after dots and underscores or between joined words, and hyphenated table words use non-breaking hyphens.
   - Controls sit directly under each drawing, with readout, keys and tables after them (threshold lab: strip → controls → readout → confusion counts and scan; triplet: board → controls → readout → key). Per-control distance to the drawing it changes is under one screen at 390 and 1280 (`ctrldiff-*.json`); the first-drawing-to-controls gap is 28 px at 390.
   - The framed `lf-node-op` boxes are gone with the redrawn embedding and SimCLR figures.
   - Sweeps (labelcheck-fill CHECK on every slider step × every choice of every lab, 30 random board drags at three margins, collapsed states): 1,149 states per width, 0 issues at 390, 768 and 1280; page drawings 0 issues at all three widths; independent `labelcheck.cjs` 0; `b2-boxedge` and `b2-arrowtext` clean; `b2-wordbreak` "no broken words" (table words use non-breaking hyphens, the step-6 derivatives do not wrap inside an expression, and the rotated rail caption of the training-step figure was dropped because step 7 already says the parameters go back up the rail); smallest drawing label 13.5 px at 390 (minfont: 0 labels under 12 px at 390/768/1280); textclip lists only KaTeX display glyphs (minor 3).
3. **Revision and process words — fixed.** "The author's run …" now states the output file's environment and a rerun here that printed the same nine lines; link texts read "What loss-experiments.py printed" (`loss-experiments-output.txt`) and "What the three code snippets printed"; "The program's printed output (Python 3.12.8, NumPy 2.4.4, PyTorch 2.6.0 on a CPU)"; "recorded probabilities" → "stored validation probabilities"; the lab name → "Move the threshold over stored validation probabilities"; "fixture" → "example"; the snippet comment → "# about .56 and .8"; "supplied/supplies" → "given/provides"; "new/original/earlier/unchanged" reworded where they described the text rather than the subject. `data-provenance.md` was rewritten without packet/approval/phase language and with the missing spaces restored; `loss-experiments.py`'s `mechanism_fixtures` was renamed `mechanism_examples` and rerun here: stdout identical to the shown output, `calculated-inputs.json` keys unchanged; the displayed program module was regenerated from the file. Code blocks now carry learner-facing file names (`stable_logits.py`, `install-and-run.txt`, `triplet_distances.py`, `scratch_cross_entropy.py`) instead of `<lesson-id>-example-NN`. The softmax column header shows `exp(s ÷ τ)` instead of a raw caret.
4. **`loss-mechanisms-output.json` — fixed.** Replaced by the verbatim stdout (raw bytes) of `python -B loss-mechanisms.py` run here with Python 3.12.8, NumPy 2.4.4, PyTorch 2.6.0+cu124 on the CPU; every value equals the earlier file (`max_gradient_error` now prints as `0.0`, as the programme prints it). The page labels the environment. `loss-mechanisms.py` is unchanged (its hash is pinned by `scripts/verify-loss-normalization-depth-review.py`).
5. **Sentence-box figures — fixed** (diagram gaps 1–4 below).

### Diagram gaps

1. Count versus loss is a plot: the 0/1 count as a white step on a right axis, cross-entropy −log σ(z) in amber with the six tabulated points, and the tangent at z = −1 (slope −.73) dashed in orange; the values are listed under it.
2. The embedding figure keeps the three photos and the shared encoder, lands a, p and n as points in a plane at the board's coordinates and colours, draws the two squared distances as segments labelled 1 and 1.44, and shows three orange dashed backward arrows into the shared θ.
3. Push versus probability is a plot of 1 − p (amber) and 2p(1 − p)² (blue) with the four tabulated p values marked; the penalty/push rows stay under it.
4. The SimCLR figure draws the four views as unit vectors on a circle (A₁/A₂ 26° apart, B₁/B₂ 6° apart, angles chosen so row A₁ is .9, .3, .2) and the 4 × 4 cosine matrix computed from the drawn angles, with self cells dimmed and marked ×, positive cells outlined amber. The later mask figure uses the same drawn matrix.

### Minor findings

1. "supplied" tags → "given" (figure tags and prose).
2. Pinned installs: left as stated; the page and provenance now say which local versions reproduced the outputs.
3. KaTeX displays still scroll inside their own container at 390/768 (textclip lists only KaTeX glyphs): shared `MathBlock` follow-up, not changed here.
4. Regression lab scale −5…105: kept, because the late delivery reaches 100 and the three answers must stay comparable on one scale; the readout gives exact values.

Evidence: `fix-results.json` in this folder (summary) and `C:/Users/ronak/AppData/Local/Temp/claude/ac4861d101058b57/701e4fc4-ad79-4ae0-8fb2-6895880c08a5/scratchpad/fix-dl03/` (`final/` checker reports, `shots-final/` screenshots at 390 and 1280 with a 32 px default font, `run/` programme reruns). Build `dist-fix-dl03` on port 7060 (both removed after the checks).

Not changed and why: `scripts/generate-loss-functions-lesson.mjs` (a historical generator, not run by any check) still contains the old link text; it is not one of this topic's files.

## Closure

Closure review 2026-12-03, independent of the fixer. Verdict: **not accepted — two material defects remain** (one is a regression introduced by the fix), plus two minor items.

Build: `dist-review92` on http://localhost:4794 (build started 03:21:59, `index.html` 03:25:02); every topic source file is older (latest 02:59:37). Edge persistent profile with a real 32 px default font (html computed 32px) at 390, 768 and 1280. Scripts and outputs: `C:/Users/ronak/AppData/Local/Temp/claude/ac4861d101058b57/701e4fc4-ad79-4ae0-8fb2-6895880c08a5/scratchpad/closure/dl03/` (`page-*.out/json`, `sweep-*.out/json`, `sweep-*-texts.txt`, `leak.py`, `ctrl-*.out`, `prog-390.out`, `practice.py`, `run/`, `shots/`).

### Remaining material defects

1. **Display equations are cut off at 390 and 768 (regression).** The fix replaced `NeuralTable` with the lesson-local `LossTable` and dropped the topic's only import of `NeuralLessonElements.jsx`; that module is what loads `neural-lesson-elements.css`, so on a direct load the stylesheet is absent (no `.neural-equation` rule in any loaded sheet). `.neural-equation` lost `overflow-x: auto; max-width: 100%`, so 11 of the 12 display equations run past the column and are clipped by the page (body `overflow-x: hidden`; `scrollTo` cannot reach them): page scroll width exceeds the viewport by 502 px at 390 and 143 px at 768 (e.g. the softmax display ends at "L =", `shots/eq-clip-390-3.png`; also J(θ), the bias–variance identity, BCE, weighted BCE, focal and its derivative, pair, triplet, semi-hard band, InfoNCE). The rest of that sheet (`.neural-lesson`, `.neural-practice` spacing, summaries) is also gone. Fix: restore the stylesheet for this route (import `neural-lesson-elements.css` from the topic or from `LossIntuitionFigures.jsx`) or add a scoped `.loss-functions-lesson .neural-equation { max-width: 100%; overflow-x: auto; }`, then re-measure page overflow at 390/768.
2. **Triplet board markers cover tick labels at the board edge.** Sweeping every keyboard-reachable 0.5 grid position for each handle at margins 0, .3, 1, 2.5, 4, plus 100–150 real-mouse drags per width (1,883–1,933 board states per width): when a point sits on x = −1.5 or y = −1.5, its marker (positive circle, negative triangle/square/diamond), the mined ring and the push arrow lie over the axis numerals "−1", "0", "1", "2" (34–36 distinct hits at each of 390/768/1280; `shots/edge-1280.png`: the n0 diamond on "1", p on "0"). Every other board label (point names, zone names) was clean in all states. Fix: keep markers off the tick band (inset the clamp, e.g. −1.4…2.4, or move tick labels out by the largest marker half-size plus the selection ring), and re-sweep the edges.

### Minor

1. Regression lab at 390 (unchanged component, not raised before): the "100 minutes" scale label extends 14 px beyond the lab column, and "Huber, δ = 1" is 88 px wide in a 64 px name cell, so "Huber," runs up against "Huber answer 0.143". Fix: right-anchor the last scale label (`translateX(-100%)`) and let the narrow name cell take its content width.
2. KaTeX displays and the four snippet `pre` blocks: shared follow-up (minor 3), not blocking once defect 1 restores scrolling.

### Verified closed

- Practices (Python 3.12.8, NumPy 2.4.4, torch 2.6.0; `practice.py`): softmax .0420/.1142/.8438, loss 2.1698; weighted BCE .5 and .2; crowd 25.65/.511, 1.282/.204, .0641/.0817; margin: unsquared 3 − 3.9 + 1.5 = .6, squared 9 − 15.21 + 1.5 = −4.71 → 0; temperature 1.1709 (.3101), 1.0059 (.3657), 2.1270 (.1192), best τ ≈ .281 with loss 1.0030; collapsed InfoNCE log 6 = 1.791759, largest torch float64 gradient entry 2.5 × 10⁻³² (float32: 5.7 × 10⁻¹⁴). γ = 0: my own run (program plus a `focal_gamma_0` objective, `run/g0/`) printed lines identical to BCE's, max probability differences 1.79e-7, 1.19e-7, 5.96e-8 and objective differences ≤ 7.45e-9 — real and honestly labelled. Every solution and the extension solution were read.
- Leaks: no practice number or setup in the body, figures, SVG text or aria labels; `leak.py` over 11,937 lab states per width (every slider step × every choice of every lab, every threshold × every dot at 0/.5/1, every board grid position and drag) finds only coincidental digits in unrelated quantities (focal pushes, coordinates); the board cannot reach D² = 15.21 (maximum 12.5), and no lab has four candidates or N = 6.
- Programmes: `loss-experiments.py` differs from HEAD only by `mechanism_fixtures` → `mechanism_examples`; HEAD and working versions rerun here print identical stdout, equal (modulo CRLF) to `loss-experiments-output.txt`, which equals HEAD's `recorded-output.txt`; `calculated-inputs.json` keys (275) and values identical. `python -B loss-mechanisms.py` stdout is byte-identical to `loss-mechanisms-output.json`; `loss-mechanisms.py` unchanged. `loss-functions-program.js` equals the .py; both on-page program viewers load and equal their downloads. All seven downloads return 200 and the dist copies equal `public/`. `data-provenance.md` states sources and environments plainly with no revision or process words.
- Drawings: count vs loss (step 0→1 at z = 0 on the right axis, −log σ(z), points 2.1269…0.1269, tangent at z = −1 with slope σ(−1) − 1 = −.731); embedding plane on one scale with D² = 1 and .72² + .96² = 1.44 and three orange dashed arrows into θ; push plot 1 − p and 2p(1 − p)² (peak 8/27 at 1/3; rows .018, .25, .162, .0196); SimCLR angles −20°, 5.84°, 52.54°, 58.46° give the drawn matrix .9/.3/.2, .69/.61, .99 exactly.
- Rendering: page drawings 0 label/stroke/fill issues at all widths; regression, focal, threshold and InfoNCE labs 0 issues in every state; smallest drawing label 13.5 px at 390 (17.5 px at 1280); LossTable becomes cards when needed with no overflow or split words; role tables fit; every control is within one screen of what it changes (largest gap 446 px at 390); no rotated caption; no green/olive; 0 console errors.
- Text: no banned revision/process words (only plain "revised protocol" in the experiment-repair solution); no internal IDs; code-block headers are learner file names; `find-jsx-comma-text.mjs` clean; no JSX line-break run-ons or control bytes in source; rendered inline-boundary candidates are all separate grid cells or list items; literal "null case"/"0 ÷ 0: undefined" are intended prose.

## Corrections (closure round 2)

Fixed 2026-12-03; rebuilt as `dist-fix-dl03` and served on port 7060 (both removed afterwards). Checked with Edge and a real 32 px default font.

1. **Display equations clipped (regression) — fixed.** `LossIntuitionFigures.jsx` now imports `neural-lesson-elements.css` directly, so the stylesheet loads for this route without the shared table component. On a direct load of the topic URL: page overflow 0 px at 390, 768 and 1280; all 12 `.neural-equation` containers have `overflow-x: auto` and none extends past the viewport; the `.neural-equation` rule is present; `.neural-practice` spacing is back (margin-bottom 30 px, padding-top 22 px).
2. **Triplet board markers over tick labels — fixed.** Points are clamped to −1.25…2.25, which keeps the largest marker (the 16-unit mined ring) more than 22 units inside the plane. The push and pull arrows are shortened so that their heads stop .12 coordinate units inside the plane. The sweep now also drags every handle to a 5 × 5 grid that includes targets beyond both edges (−1.7 and 2.7, clamped), at margins 0, 1 and 4. Markers, rings, arrows and arrowheads are checked against every label, including the tick numerals. Result: 1,449 states per width, 0 issues at 390, 768 and 1280.
3. **Minor, regression lab — fixed.** The last scale label is right-anchored, and in the narrow layout the name cell takes its content width (`max-content`), with the value right-aligned beside it. At late = 0, 10, 50 and 100, no scale label leaves the lab column at 390, 768 or 1280, no name or value cell overflows, and no name touches its value. labelcheck-fill: 0 issues at 390 and 768.

Evidence: `C:/Users/ronak/AppData/Local/Temp/claude/ac4861d101058b57/701e4fc4-ad79-4ae0-8fb2-6895880c08a5/scratchpad/fix-dl03/final2/` (sweeps). Probe scripts: `tools/direct.cjs`, `tools/reglab.cjs` and `tools/sweepall.cjs` in the same folder.

## Closure recheck (round 2)

Closure recheck 2026-12-03, independent of the fixer. Verdict: **not accepted. Two material defects remain, both introduced by the round-2 fixes, plus one minor item.** The two round-1 material defects (clipped display equations; markers over the tick numerals) are closed.

Build: `dist-review96` on http://localhost:4794 (build started 07:35:29, `index.html` 07:39:38). Every topic source is older; the latest are `LossFunctionsLabs.jsx`, `LossIntuitionFigures.jsx` and `loss-functions-labs.css` at 06:53:32. Edge with a real 32 px default font (html computed 32px) at 390, 768 and 1280. Scripts, outputs and screenshots are in `C:/Users/ronak/AppData/Local/Temp/claude/ac4861d101058b57/701e4fc4-ad79-4ae0-8fb2-6895880c08a5/scratchpad/closure/dl03r2/`: `direct.cjs/.out`, `board.cjs`, `board-*.out/json`, `hitshot.cjs`, `hit3.cjs`, `reg.cjs/.out/json`, `conf.cjs/.out`, `page-*.out/json`, `ctrl-*.out/json`, `sweep-*.out/json`, `leak.py` and `shots/`.

### Remaining material defects

1. **Regression lab, 390 px: the scale labels collide ("50100 minutes").** Right-anchoring the last label (`.lf-fit-scale span:last-child { transform: translateX(-100%) }`) moves "100 minutes" (150 px wide at 32 px) left until it runs into the centred "50". The scale reads "50100 minutes" at every late-delivery value from 0 to 100 (`shots/reg-390-0.png` … `reg-390-100.png`). At 768 and 1280 the labels are clear, and the name cells now fit their text at every width. Fix: in the narrow layout, label the end tick "100" and move the unit into the note (or onto a line of its own), or hide the "50" tick when it would collide. Then re-measure a gap of at least 4 px between scale labels at 390, 768 and 1280.
2. **Threshold lab, 390 px: the confusion-grid headers break mid-word.** "calle|d nine" and "calle|d othe|r" appear at thresholds 0, .5 and 1 (`shots/confusion-390-*.png`; `conf.out`: 71 px header spans with `overflow-wrap: anywhere`). The restored `neural-lesson-elements.css` sets `.neural-lesson { overflow-wrap: anywhere }`, and that rule now reaches the column headers; only `[role=cell]` resets it (`loss-functions-labs.css:94`). Round 1, without the stylesheet, had no split words here, and this is the only new split on the page. Because each row is its own grid with `min-content` tracks, the header columns also do not line up with the count columns at 390. Fix: give the column and row headers `overflow-wrap: normal; word-break: keep-all`, and let all rows share one track template (a single grid, a subgrid or fixed track widths) so the header and count columns align. Then recheck the split-word scan at 390.

### Minor

1. **Triplet board: arrowheads can touch point-label halos.** In a few edge states an arrowhead's base corner meets the dark halo of "n2 · mined", "n1 · mined" or "p" (pull or push head; 2–4 distinct contacts per width). No glyph is crossed (`shots/hit1-zoom-390.png`, `hit3-1280-c-lf-board-push.png`). `placeBoardLabels` treats each arrow as a shaft padded by 3 units and ignores the head, which is 9 units wide on each side and reaches 3.6 units past the line's end. Fix: add the head triangles, or the shaft extended by the tip and padded by at least 10 units, to the label obstacles.

### Verified closed

- **Stylesheet (direct load, a brand-new profile per width).**
  - Page overflow is 0 px at 390, 768 and 1280, and the body overflow is 0.
  - There are 12 `.neural-equation` containers, all `overflow-x: auto; max-width: 100%`. None extends past the lesson column; the right edge is at most 370, 730 and 824, equal to the column edge. 11, 3 and 2 of them scroll inside their own box (KaTeX; shared follow-up).
  - Every selector of `neural-lesson-elements.css` is present in the loaded CSSOM; none is missing.
  - Rules in use on this page: `.neural-lesson` (colour, wrap), `.neural-lesson li` (16 px margin), `.neural-equation`, `.neural-practice` and its `summary`.
  - Practice spacing is margin 30 px, padding-top 22 px, with a 1 px top rule.
  - No console errors.
- **Triplet board edge sweep (`board.cjs`, 1,940 states per width).**
  - What was swept:
    - Real-mouse drags of each handle to a 7 × 7 grid of targets from −3 to 3.5 (well past both edges), at margins 0, .3, 1, 2.5 and 4.
    - p parked at five places, including edges and a corner, with n0 dragged to every edge target.
    - All 24 permutations of the four handles on the four corners and on the four edge midpoints, at every margin.
  - Coverage: 835 states per width show a push arrow, and both clamp values, −1.25 and 2.25, were reached.
  - Results:
    - No marker, ring, anchor, spoke, dashed ring, shaft or arrowhead touches a tick numeral. The closest clearance to a numeral is 3.95, 5.25 and 4.88 units (the margin ring near "−1").
    - Nothing reaches outside the plane.
    - No label overlaps another label or leaves the viewBox.
    - The shared labelcheck finds 0 issues.
  - The only contacts are those in minor 1.
- **Lab sweeps (`sweep.cjs`).** Regression (every minute), focal (2 × 21 × 200), threshold (3 × 101, plus every dot at 0, .5 and 1), InfoNCE (3 × 40) and the triplet margin, default and collapsed: 0 drawing issues, 0 overflow and no literal undefined/NaN at any width. `leak.py` over 36,073 sweep states and 5,818 board states finds only the round-1 coincidences in unrelated readouts (focal pushes, InfoNCE shares). The board's largest reachable D² is 10.125, against the practice's 15.21, and no "Practice N" text appears.
- **Page (`page.cjs`).**
  - 18 drawings: 0 label, stroke or fill issues. The smallest drawing label is 13.5 px at 390 (17.5 px at 768 and 1280).
  - No drawing or table is wider than the page. Sideways scroll occurs only in KaTeX displays and code `pre` blocks (shared follow-up).
  - LossTables and role tables do not overflow.
  - The flagged words are the same plain-meaning uses as in round 1 ("revised protocol", "now", "fixed scale"…). No internal IDs.
  - Literal "null case" and "0 ÷ 0: undefined" are intended prose. Zero-width characters occur only inside KaTeX (`ctrl.cjs`: none outside).
- **Controls (`ctrl.cjs`).** Every control is within one screen of the drawing it changes; the largest gap is 446 px at 390.
- **Source.** `find-jsx-comma-text.mjs` is clean on the three topic `.jsx` files. There are no JSX line-break run-ons (closing inline tag followed by a word, or a word followed by an inline tag) and no control bytes. The rendered inline-boundary candidates are separate grid cells or list items, as in round 1.

## Corrections (closure round 3)

Fixed 2026-12-03. Rebuilt as `dist-fix-dl03` and served on port 7060; both were removed afterwards. Checked in Edge with a real 32 px default font (the html element computes to 32px) at 390, 768 and 1280 px.

1. **Regression scale labels collided — fixed.** The end tick now reads "100". The unit is already in the figure note ("fixed scale from −5 to 105 minutes") and in the slider name ("Late delivery, minutes"). Measured at every late-delivery value from 0 to 100, the smallest gap between neighbouring scale labels is 99.7 px at 390, 254.8 px at 768 and 286.0 px at 1280. No label leaves the lab column.
2. **Confusion-grid headers broke mid-word and the rows were misaligned — fixed.**
   - `.lf-confusion` is now one grid with a single track template: `minmax(min-content, max-content) minmax(min-content, 1fr) minmax(min-content, 1fr)`. Each row uses `display: contents`, so every row shares the same columns.
   - Column headers, row headers and cells all have `overflow-wrap: normal; word-break: keep-all; hyphens: none`.
   - Measured over 3 objectives × 101 thresholds (303 states) per width: every column has one left edge, the grid does not overflow, no cell extends past it, and no word is split.
   - **Whole-page scan** (`tools/pagebreak.cjs`): every visible text node in the document, buttons included. Only `pre` is excluded, because it scrolls. The page was scanned in its opening state and after stepping every slider of all five labs under every choice: 161 scans per width.
     - The scan found 4 mid-word splits at 390 px, all in inline code: `TripletMarginWithDistanceLoss`, `label_smoothing=epsilon)` and the two `log_probability` expressions in the label-smoothing solution.
     - Fix: these spans now use `BreakCode`. Its break points were extended to come after `( [ = * ,` as well as after `.` and `_` and between joined words.
     - After the fix, a split between two letters or digits occurs 0 times at 390, 768 and 1280.
     - The remaining line breaks all fall at a hyphen, en dash, dot, underscore, `=` or another punctuation boundary: 42, 13 and 21 per width.
3. **Minor: arrowheads as label obstacles — fixed.**
   - `placeBoardLabels` now receives each arrowhead's real triangle. The marker scale is 6/10 × stroke 3 = 1.8, which puts the tip 3.6 units past the shaft end, the base 14.4 units behind it, and the corners 9 units to each side. The obstacle is the triangle's bounding box padded by 3 units for the label halo.
   - Edge sweep: the closure reviewer's `board.cjs`, repointed to port 7060, with an added arrowhead-only clearance measure. It covers 1,940 states per width: drags to a 7 × 7 grid from −3 to 3.5, five margins, parked positions, and all corner and edge-midpoint permutations.
   - Results at each width: 0 geometric issues, 0 generic labelcheck issues, nothing reaching outside the plane, and both clamp values reached.
   - Smallest arrowhead-to-label-box clearance: 2.10 units at 390, 4.57 at 768 and 4.53 at 1280. Every value is larger than the 2-unit halo, so no arrowhead touches a halo.
   - Smallest clearance from any mark to a tick numeral: 3.95, 5.25 and 4.88 units.
4. **Regression sweep.** `sweepall.cjs` covers every slider step of every lab × every choice, random drags and the board edge grid: 1,449 states per width, with 0 issues and 0 page errors at 390, 768 and 1280.
   - No new printed quantities were added.
   - The edited files contain no control bytes.

Evidence: `C:/Users/ronak/AppData/Local/Temp/claude/ac4861d101058b57/701e4fc4-ad79-4ae0-8fb2-6895880c08a5/scratchpad/fix-dl03/final3/`: `round3b.out`, `pagebreak2.out`, `pagebreak.json`, `board-390.out`, `board-768.out`, `board-1280.out`, `sweepall-390.out`, `sweepall-768.out` and `sweepall-1280.out`. Probe scripts are in `C:/Users/ronak/AppData/Local/Temp/claude/ac4861d101058b57/701e4fc4-ad79-4ae0-8fb2-6895880c08a5/scratchpad/fix-dl03/tools/`: `round3.cjs`, `pagebreak.cjs`, `board.cjs` and `sweepall.cjs`.

## Closure recheck (round 3)

Closure recheck 2026-12-04, independent of the fixer. Verdict: **not accepted. Two material defects remain**, both found by the stricter control-distance measure (every part a control changes, not only the nearest drawing). All four round-3 corrections are verified closed.

Build: `dist-review103` on http://localhost:4798 (build started 2026-12-03 22:11:31, `index.html` 22:15:28). Every topic source is older; the latest are the topic `.jsx` and `LossIntuitionFigures.jsx` at 21:42:46. Edge with a real 32 px default font (html computed 32px) at 390, 768 and 1280, one browser at a time. Scripts, outputs and screenshots are in `C:/Users/ronak/AppData/Local/Temp/claude/ac4861d101058b57/701e4fc4-ad79-4ae0-8fb2-6895880c08a5/scratchpad/closure/dl03r3/`: `board.cjs` (with an arrowhead clearance measure added), `board-*.out/json`, `near.cjs`, `near2.cjs`, `reg.cjs/.out`, `breaks.cjs`, `breaks-*.out/json`, `ctrl.cjs`, `ctrl-*.out/json`, `dec.cjs`, `inf.cjs`, `page-*.out/json`, `direct.out`, `sweep-*.out/json`, `leak.py`, `leak.out` and `shots/`.

### Remaining material defects

1. **Threshold lab (`#loss-decisions`): the confusion grid and the specimen are more than one screen from the controls that change them.** The readout paragraph sits between the controls and the grid and is 960 px tall at 390 (480 px at 768, 426 px at 1280). The order is strip, objective buttons, slider, readout, confusion grid, specimen. The lab is 2,292 px tall at 390.
   - Clicking any of the 120 strip dots changes the specimen pixels and its "Source N: …" line. These are 1,829–1,883 px from the clicked dot at 390, 1,143–1,231 px at 768 and 1,090–1,178 px at 1280. That is more than one screen at every width (`dec.cjs`; `shots/decisions-*.png`).
   - At 390, the threshold slider changes the confusion grid and the specimen's verdict. The grid starts 1,005 px below the slider; the farthest changed part is 1,131 px away, against an 844 px screen.
   - At 390, the objective buttons change parts up to 1,456–1,626 px away. At 1280, "Cross-entropy" changes the specimen 903 px away, against a 900 px screen (`ctrl-*.json`).
   - Required fix: put the confusion grid and the specimen directly under the strip and controls, ahead of the long readout, or shorten or split the readout. Then re-measure the farthest changed part for every dot, button and slider step at 390, 768 and 1280.
2. **InfoNCE lab (`#loss-infonce`), 390 px: the temperature slider is more than one screen below the caption rows it changes.** The three caption rows occupy 0–617 px, the case buttons 645–994 px and the slider 1,018–1,136 px. Moving the slider rewrites the logit and share bars in caption 0's row, 964 px above the slider, against an 844 px screen (`inf.cjs`). At 768 and 1280 the lab is within one screen.
   - Required fix: at the narrow width, place the slider directly under the rows (ahead of the case choices), or make the case choices compact. Then re-measure at 390.

### Verified closed

- **1. Regression scale labels.**
  - The end tick reads "100".
  - Measured at every late-delivery value from 0 to 100:
    - The smallest gap between neighbouring scale labels is 99.7 px at 390, 254.8 px at 768 and 286.0 px at 1280.
    - The smallest clearance from a label to the lab column or row edge is 7.7, 23.2 and 26.3 px.
    - No name or value cell overflows, and there is no page overflow (`reg.out`).
  - The unit is clear to a learner: the slider directly below the rows is named "Late delivery, minutes", and the figure note ends "fixed scale from −5 to 105 minutes". Compared with round 2, the only rendered-text change on the whole page is the removed "minutes" after "100".
- **2. Confusion grid** (`breaks.cjs`, 3 objectives × 101 thresholds = 303 states per width): 0 issues at 390, 768 and 1280.
  - Every column has a single left and right edge across the three rows, and each row's cells share one top.
  - No cell leaves the grid or scrolls, the grid stays inside the lab, and no word is split.
  - Semantics survive `display: contents`. Edge's accessibility tree is: table "Confusion counts at this threshold" → 3 rows → columnheader (empty corner), "called nine", "called other"; rowheader "actual nine", cell "N caught", cell "N missed"; rowheader "actual other", cell "N false alarm(s)", cell "N rejected".
  - The reading order is the DOM order: headers first, then each row.
- **3. BreakCode and whole-page breaks** (`breaks.cjs`).
  - What was scanned: every visible text node with all 21 `details` opened, including the label-smoothing extension solution; `pre` is excluded. The page was scanned in its opening state and after sweeping every slider step (≤200 steps per slider) of every lab under every button choice: 1,453 scans per width.
  - Result: 0 splits between two letters or digits at 390, 768 and 1280.
  - The remaining 46, 13 and 21 line breaks all fall at hyphens, en dashes, `.`, `=` or `_`.
  - BreakCode uses `<wbr>` only. For all 10 BreakCode spans, the text and the copied selection are identical to the source string, and they contain no zero-width or soft-hyphen characters. Breaks fall after `( [ = * , . _` and at camel-case joins (e.g. "TripletMargin|WithDistanceLoss"). No span overflows.
  - Outside KaTeX there are no zero-width characters (`ctrl.cjs`).
- **4. Arrowheads as label obstacles** (`board.cjs`, 1,940 states per width; both clamp values reached).
  - The smallest clearance from an arrowhead triangle to a board-label box is 2.10 units at 390, 4.57 at 768 and 2.14 at 1280. No arrowhead state at any width falls under the 2-unit halo, in 835, 835 and 1,208 states with arrows.
  - No mark touches a tick numeral: the closest is 3.95, 5.25 and 3.41 units. Nothing reaches outside the plane, and the shared labelcheck finds 0 issues.
  - Observation, not a defect: at 1280 with margin 0, two non-grid drag states put a diamond's tip on the top edge of the "p" or "n2" text box. These were reproduced with keyboard placement (`near.cjs`: 11,907 states, hits only at margin 0). The contact is with the empty ascent area: in the zoomed screenshots (`shots/hit-0-1280-zoom.png`, `hit-1-1280-zoom.png`) the tip stays about 3 units clear of the glyph ink and outside the halo.
- **5. Regressions.**
  - **Practice leaks.** All 9 practices and the extension were read; the practice text is identical to round 2's. `leak.py` was extended with the units (3600, "seconds"), weighted-BCE and softmax-total setups. Over 36,072 sweep and board states it finds only coincidental digits in unrelated readouts (focal pushes, triplet D² bands, InfoNCE logits). There are no practice phrases, and the body and SVG text contain no practice number or setup.
  - **Direct load** (a fresh profile per width): page overflow 0 at 390, 768 and 1280. The 12 equations have `overflow-x: auto`, and none extends past the column. Every `neural-lesson-elements.css` selector is present. No console errors.
  - **Page** (`page.cjs`):
    - No drawing or table is wider than the page; sideways scroll occurs only in KaTeX and `pre` (shared follow-up).
    - The 18 drawings have 0 label issues, and the smallest label is 13.5 px at 390.
    - The lab sweeps show 0 drawing issues, overflow or literal undefined/NaN.
    - The process-word, run-on and raw-text lists are byte-identical to round 2's, which were already ruled plain-meaning or cell boundaries. No "older/newer" wording appears in the sources or downloads.
  - **Source.** `find-jsx-comma-text.mjs` is clean on the three topic `.jsx` files. The topic sources, CSS and downloads have no JSX line-break run-ons and no control bytes. Every TeX string sits inside `InlineMath` or `MathBlock`.
  - **Controls.** Triplet handles (largest gap 899 px at 1280 against a 900 px screen), regression, focal and triplet margin are within one screen. The exceptions are defects 1 and 2.
- **6. Ledger.** The revision-9 proposal lists 16 content files. All 16 raw-byte SHA-256 hashes match the current files.

## Corrections (closure round 4)

Fixed 2026-12-04. Built as `dist-fix-dl03` and served on port 7060; both were removed afterwards. Checked in Edge with a real 32 px default font at 390, 768 and 1280 px, under the single control-distance rule in the fix brief: the gap from a control to the nearest edge of each thing it changes, against the full viewport height.

1. **Threshold lab (`#loss-decisions`): fixed.** The order is now strip, specimen, threshold slider, objective buttons, confusion grid, readout. The readout is shorter: the counts and the range of thresholds that give the same decisions. The sentences on metrics that stay fixed and on clicking a dot were removed because the paragraph above the lab already says both; the per-objective metrics are in the results table. The readout also no longer states the highest threshold that catches all 12 nines, which the investigation asks the learner to find.
   - Largest gap from any of the 120 dots to anything it changes: 124 px at 390 and 191 px at 768 and 1280.
   - Largest gap from the slider or an objective button: 706 px at 390 (last objective button to the strip), 430 px at 768 and 1280.
2. **InfoNCE lab: small change made before the rule was simplified, and kept.** The temperature slider now comes before the case buttons, and the case names are shorter ("positive leads", "negative leads", "all tied"); the similarities are shown in the rows. Largest gap: 388 px at 390.
3. **Open: triplet board at 1280, not changed.** With the opening points, the highest handle (n2) is 915 px from the readout it changes, against 900 px; the closure recheck measured 899 px. Dragging a handle higher makes the gap larger. The round-4 request was to change nothing else, so this is left for the coordinator. At 768 the same gap is 864 px of 1,024, and at 390 it is 671 px of 844, both measured from the opening points.

Page checks: confusion grid 0 issues over 303 states per width; `sweepall.cjs` 0 issues and 0 page errors over 1,449 states per width; `practice-leak-check.cjs` 0 hits over 1,893 states; `pagebreak.cjs` 0 mid-word splits at any width; page overflow 0 px. The reviewer's `board.cjs` was not rerun, because the triplet board did not change.

Evidence: `C:/Users/ronak/AppData/Local/Temp/claude/ac4861d101058b57/701e4fc4-ad79-4ae0-8fb2-6895880c08a5/scratchpad/fix-dl03/final4/` (`neargap.out`, `neargap.json`, `round3.out`, `sweepall-*.out`, `leak.out`, `pagebreak.out`, screenshots); probe `tools/neargap.cjs`.

## Closure recheck (round 4)

2026-12-04, independent reviewer. Verdict: **ACCEPT**. No blocking defect.

Build: `dist-review112` on http://localhost:4796 (build started 12:30:08). Every topic source is older; the latest is `loss-functions-labs.css` at 00:50:45. Edge, 32 px default font, 390, 768 and 1280. Evidence: `scratchpad/closure/r112a/` (`gap.cjs`, `gapT.cjs`, `gapT-loss-fu-*.json`, `sweep-*-texts.txt`, `sweep3.cjs`, `vals3.py`, `leak3.py`, `hashes.py`, `shots/`). The later dropout sweep overwrote `sweep-<w>.json` for this topic; the loss totals are below.

- **Threshold lab: closed.** The order is strip, specimen, slider, objective buttons, confusion grid, readout.
  - 663 states per width (3 objectives × 101 thresholds, plus 3 × 120 dots at 0.5) were recomputed from the stored probabilities. Counts, confusion cells, the range to six decimals, and the specimen's source, digit, probability and verdict are all correct.
  - Largest gap over all 124 controls: 706 px at 390, 430 px at 768 and 1280.
- **InfoNCE lab: closed.** 120 states per width recomputed: shares and loss are correct. Largest gap: 388 px at 390, 254 px at 768 and 1280.
- **Other labs.** All gaps are under one screen from the opening points. The n2 handle measured 899 px at 1280 here (915 px in the fixer's measurement); the coordinator accepts it as minor.
- **Regressions.** 2,184 lab states per width: 0 label, overflow or literal-value issues. Page overflow on direct load is 0 and there are no console errors. The leak scan of the 390 px states finds only coincidental digits in unrelated readouts; no practice phrase appears. `find-jsx-comma-text.mjs` is clean.
- **Ledger.** All 16 content-file hashes match. Some hashes in the `implementation.reviewedFiles` block no longer match; see minor 3.

Minor, not blocking:

1. Threshold lab at threshold 0 with "Cross-entropy" or "Positive weight 9": the readout says "Any threshold above 0 and up to 0 gives the same decisions". The smallest probability (6 × 10⁻⁸ or less) rounds to 0. The sentence was already there in round 3. Fix: omit the range when its upper end rounds to 0.
2. Triplet board at 1280: the accepted n2 handle distance.
3. `implementation.reviewedFiles` in the ledger proposal lists 9 files whose hashes have changed and 1 file that no longer exists (`recorded-output.txt`). Refresh it, or confirm it is meant as a record of the earlier review.

## Coordinator follow-up (2026-12-04)

The threshold readout no longer prints a range whose upper end rounds to 0 (`LossFunctionsLabs.jsx`). Checked on dist-review114 at 390, 768 and 1280 with a 32 px default font at thresholds 0, 0.5 and 1. Accepted as minor: the triplet board's highest handle at 1280 with 32 px text is about one screen (899–915 px, limit 900) from its readout.
