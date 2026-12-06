# Spectral Normalization & Gradient Penalty — skill-conformance review

Reviewed: 2026-12-05, source as of commit eca8a984 plus working tree. Reviewer: independent.
Verdict: material improvements

Files reviewed: `src/learn/data/topics/spectral-normalization-gradient-penalty.jsx`; `src/learn/components/lesson-labs/SpectralMechanismFigures.jsx`, `SpectralMechanismLabs.jsx`, `SpectralMeasuredLab.jsx`, `SpectralStudyFigures.jsx`, `SpectralPrimitives.jsx`, `spectral-regularization-labs.css`; `public/learn-code/spectral-normalization-gradient-penalty/`. Line numbers without a file name refer to the topic file.

Build checked: `dist-review134` on http://localhost:4798, started 2026-12-04 21:42. No source of this topic is newer.

Classification: **reading-flow rework of the drawings and labs.** The section order and almost all prose can stay.

## Programme reruns

Both programmes run (Python 3.12, NumPy 2.4.4, torch 2.6.0; the page names NumPy 2.3.5 and torch 2.14.0). `sensitivity-results.json` is byte-identical. The nine GAN fits depend on the library version. Gradient penalty, seed 47, gives .149657 here and .318414 on the page. The conclusions hold: spectral normalization is best of the three and resampling is better still.

## Material findings

1. [C] **The opening drawing has a solid wedge** where the critic's score wire should be (`CriticDerivativeFigure`: the path to "score" has no `fill="none"`). The same drawing runs a wire through "generator" and puts the sample circle over "generated sample".
2. [E] **The plots are cut off at 1280 px and 768 px with a 32 px font.** In 21 drawings the right part is hidden behind a sideways scroll. The stretch to 3, which is the point of the circle-to-ellipse figures, cannot be seen. Cause: two fixed columns with a 15rem minimum drawing width. Stack the panels by em-based container width and let the drawing shrink.
3. [C] **Plots do not name their own axes or marks.** Every line plot says "vertical axis ↑" and "horizontal axis →"; every plane says "vertical coordinate". The real names are only in the caption. Curve labels sit below the plot and are joined by long lines around its edge, which look like more data (the kinked function seems to drop straight down at x = 4). Points have no labels. Captions end in "units. .". The two lowest tick labels overlap on every plane.
4. [C] **Controls too far from what they change**: 34 of 64 at 1280 and 41 of 64 at 390 have a gap over one screen. Two causes:
   - Neighbouring labs share one state. Matrix W 9,493 px, power matrix 5,400, unit angle 5,637, kernel taps 3,711, critic weights 2,237, probes 2,276, classifier bias 3,814.
   - Tall stacks sit above one slider. Norm target 4,042, power rounds 3,822, weight accesses 1,620, ODE rate 1,258, measured-data reset 11,988.
   Give each lab its own state and put each control under its own drawing.
5. [C] **Labs with too much in them.** Normalization shows five recipes plus direction, bias and rescaling labs. Power iteration spreads one round over five planes. The measured lab is about 13,000 px tall and holds images, clouds, curves, a score surface, latent edits and full tables. Keep the one or two controls each question needs, and drop the tables that repeat the drawing.
6. [D] **Practice answers are in a lab or on the page.** Use new numbers outside the lab ranges, or new situations:
   - 1 (365): the W editor reaches diag(4,2) and 0.2I. Line 115 also says that normalizing can enlarge a matrix.
   - 2 (381): the power lab reaches diag(2,5) with start angle 0.
   - 4 (413): the probe lab reaches this function and these probes.
   - 5 (429): lines 43 and 248 state both failures and both repairs.
   - 6 (445): lines 282 and 288 state the conclusion with the same numbers.
   - 7 (461): the convolution lab reaches this kernel, size and stride. Lines 166–168 work the same two cases.
   - 8 (477): the margin lab reaches W = 2I with a gap of 0.8 and prints the radius.
7. [E] **Lines through labels**: "fake score", "real score", "f₁", "f₂", "all-to-all", "24 components; ReLU" (both networks) and "generated projected values". In the W / σ drawing the σ(W) wire stops in empty space before the ÷ circle.
8. [E] **Select options are clipped at 390**: "Nonzero null-space start" needs 382 px and has 268; "Every second start" needs 293.
9. [B] **Process words and test jargon reach the learner.** "Null" is used for "a change that should do nothing" (292 and several labs). Other cases: "fixture", "declared", "companion calculation", "Actual measured dataset", "declared cache". Line 513 says "not all videos watched". `data-provenance.md` says "research-and-writing-only delivery" and "formal independent review … unperformed", with words run together ("Prepared13September2026"). Rewrite for learners.

## Diagram and illustration gaps

1. [Material] Power iteration turning towards the strongest direction (§3, line 123) — currently five separate planes, most of them cut off, for one round. Proposed: one plane with the ellipse of W, its longest axis marked, and the vectors of rounds 0, 1, 2 and 3 fanning towards that axis, with the estimate written at each tip. One slider for rounds.

## Minor findings

1. Line 204 says "the first column" for the target-one penalty, but the first column of that table is r. Name the objective.
2. Add one sentence at 296: another PyTorch version gives different GAN scores.
3. The convolution drawing is repeated three times with one state.
4. A value below rounding prints as "−3.886e−16"; print 0.
5. Matrix drawings show "input columns →" but do not label the output rows.

## Verified clean

- Recomputed: 2.863564 and 1.047645, all three convolution norms, gradient (9.6, 12.8) and step to penalty 11.52, the composition example, √2 margin, 722 and 697 parameters, practice answers.
- All links resolve; `find-jsx-comma-text.mjs` prints nothing; no undefined, NaN or Infinity; no console error; no page overflow at 390, 768 or 1280 with a real 32 px font; no label below 12 px.
- The two update jobs, transport distance, sensitivity, the bypass, and the route from digit to measurement pair are each drawn before they are used.

Evidence: session scratchpad, `review/dl3133/sn/`. No images are kept in this folder.

## Corrections

2026-12-05, fixer. All drawings and labs are new, in `src/learn/components/lesson-labs/spectral-regularization-reading-flow/`. The six old component files are removed; nothing else imported them. The section order and most prose stay. 22 labs replace 30; each has its own state and its own drawing.

1. **Opening drawing.** Redrawn top to bottom. Every wire ends at its part; the score is a circle with a normal wire.
2. **Cut-off plots.** Drawings are laid out at the measured column width. Nothing scrolls sideways at 390, 768 or 1280 px with a 32 px font.
3. **Axes and marks.** Every plot prints its own axis names. Curves and marks are named, with their values, directly below the plot. The leader lines around the plots are gone.
4. **Control distance.** The largest gap is 600 of 844 px at 390, 489 of 1,024 px at 768 and 435 of 900 px at 1280.
5. **Overfull labs.** Reduced on purpose:
   - Five recipes are six small ellipses with two sliders. Direction and bias are one lab. Rescaling all weights is the slider "Size of W".
   - One power round is one strip of numbers. The two cases without an estimate are in the search lab and the text.
   - The three convolution labs are two, with separate states.
   - The measured lab is six labs. Its full value tables stay in the downloads.
   - Matrix editors, the penalty strength, the probe count, the classifier weights and the pinned comparison of two generators are gone. The text covers their points.
6. **Practices.** 1, 2 and 4–8 are new. `practice-leak-check.mjs` recomputes answers 1–8 and searches the lesson, drawings, programs, results, notes and (optionally) the text of every swept lab state. What it finds in lab states are unrelated numbers that happen to be equal.
7. **Lines through labels.** None in any swept state: 7,906 states on the site build (390, 768 and 1280 px, 32 px font) and a longer pass with random joint settings on a build of this lesson alone.
8. **Selects.** All options fit at every width.
9. **Process words.** Rewritten. `data-provenance.md` is rewritten for learners.

Diagram gap: one plane shows the ellipse of diag(3, 2), its longest axis and the arrows of rounds 0–5 turning towards it, with the estimate at each tip and one slider. diag(3, 1) turns almost completely in one round, so the fan uses diag(3, 2).

Minors: the penalty paragraph names each objective; §7 states that another PyTorch version gives other GAN scores; tiny values print as 0 or ≈ 0; matrices with a drawing of their own name rows and columns.

Programs (Python 3.12.8, NumPy 2.4.4, SciPy 1.16.2, PyTorch 2.6.0): `sensitivity-calculations.py` was rerun after changes to comments and result names; all numbers are the same. In `critic-regularization-study.py` only the docstring and comments changed (checked with an AST comparison). Its stored results from PyTorch 2.14.0 are kept. A run with PyTorch 2.6.0 gives .149657 for gradient penalty, seed 47; spectral normalization is the best of the three for every seed, and resampling is better still.

Not changed: the older scripts `check-spectral-render.mjs`, `verify-spectral-reading-flow.cjs` and `verify-spectral-reading-flow-code.cjs` still name the removed components. They record earlier revisions.

## Closure

2026-12-05, round 1, independent closure reviewer. Verdict: **ACCEPT**. Build: `dist-review136` on port 4795, started 01:52:35; every topic source is older.

All nine material findings, the diagram gap and the five minor findings are closed.

Checked:

- **Labs:** all 22, at 390, 768 and 1280 px with a real 32 px default font, 3,750 states per width: every slider step (the 400-image slider and other sliders over 150 steps were sampled), every option and button, and 80 random joint settings for each lab with sliders. No line, fill or arrowhead on a label, no label outside its drawing or under 12 px, no clipped option, no sideways scroll, no console error. The checker did report two labels that were moved onto lines as a test.
- **Control gaps:** the largest is 600 of 844 px at 390. At 768 and 1280 every gap is under 60 % of the screen.
- **Drawings:** looked at every drawing at 390 and 768 with a 32 px font and at 1280 with a 16 px font, and at most of them at 1280 with a 32 px font.
- **Power iteration drawing:** diag(3, 2) from 80 degrees gives 2.080, 2.304, 2.685, 2.916 and 2.982, recomputed with NumPy. Every arrow ends on the ellipse and its length is the printed estimate.
- **Practices:** answers 1-8 recomputed. No answer is in the body, drawings, programs, results or notes. Equal numbers in lab states belong to other questions.
- **Programs:** `sensitivity-calculations.py` gives a byte-identical result file. `critic-regularization-study.py` was run in full with PyTorch 2.6.0: gradient penalty, seed 47, gives .149657. Spectral normalization is the best of the three for every seed, and resampling (.010039) is better still. The page tables match the stored PyTorch 2.14.0 results. PyTorch 2.14.0 is not installed here, so those results were not reproduced.
- **Removed files:** nothing in `src/` imports the six old components. Only four old scripts name them, and `package.json` runs none of those.
- **Removed controls:** nothing needed for learning is lost. The text, the remaining labs and the practices cover the same points.
- **Hashes:** all 25 in `ledger-row-proposal.json` match the raw bytes.

Minor, not blocking:

1. Lab `spectral-access`: the current evaluation mark is a hollow square in the plot and a filled square in the key.
2. The matrix drawing in section 3 writes "out1" and "out2" without a space, but "in 1" and "in 2" with one.
3. `sensitivity-calculations.py` still computes `more_examples`, which the lesson does not use.
4. `scripts/generate-spectral-lesson.mjs` would overwrite the lesson and import removed files. Retire it.

Evidence: session scratchpad, `closure/sn136/`.
