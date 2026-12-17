# Autoencoders & Denoising Autoencoders: review record

## Author record

New lesson, revision 1, full mode, written 17 December 2026 under the lesson-authoring skill.
This is the author's own record; it is not an independent review.

**Scope.** Every outcome, sequence step, misconception, the visual question and interaction, the
practice task and both review-focus points of the blueprint (`generativeGraphBlueprints` in
`src/learn/data/curriculum/generative-graph-expansion.js`) are taught; the coverage table, the
canonical sources, the claim ledger and the departures are in [research.md](research.md). Prerequisites
(backpropagation, loss functions) are linked at their points of use. PCA is linked for the
linear-autoencoder comparison (its sections 2–3) and its derivation is not repeated. Density,
likelihood, sampling, latent variables and fidelity/coverage are linked to the parallel foundation
lesson `generative-modelling-density-likelihood-sampling` (sections 2, 4, 5 and 6, anchors checked
against `src/learn/data/topics/generative-foundations.jsx` as it stood on 17 December 2026; if that
lesson's headings change, these four anchors need updating). "Code" is used throughout; "latent" is
named once as a synonym. The thread of the lesson is why good reconstruction does not give a
sampleable code space: §1 sets it up, §7 shows it in the code plane, §8 measures it.

**Route.** Shared opening (summary, prerequisites, exploration, first-pass route), ten numbered
sections and the shared ending:

1. Squeeze an image through two numbers — AnatomyFigure (input, encoder, code, decoder,
   reconstruction, error image, loss), the per-example loss, undercomplete/bottleneck, no
   probability in the loss.
2. Follow one pass by hand — HandForwardFigure, HandBackwardFigure, `hand_trace.py` and output.
3. Train one from scratch, then with PyTorch — `autoencoder_numpy.py` (manual backward, gradient
   check, Adam, mean baseline, per-digit errors), `autoencoder_torch.py` (same-state bridge: loss
   equal to 10 decimals, gradients to 5e-18; conventions of `nn.Linear` and `mse_loss`),
   PerExampleFigure.
4. A linear autoencoder finds PCA's subspace, not its axes — Baldi & Hornik result, invertible-M
   argument, PcaLineFigure, `linear_vs_pca.py`, nonlinear versus linear at k = 2, a check question.
5. What the code is forced to keep — table of objectives, ObjectiveLab (objective, width, masking,
   test image), `bottleneck_objectives.py`, dead relu units, the L1 scale loophole and its fixes,
   the clean/repair evaluation rule, a check question.
6. Where a denoising autoencoder points — conditional mean, FieldLab, `denoising_field_2d.py`,
   score connection and why repeated denoising is not sampling.
7. Walk around the code plane — the off-the-data yardstick, CodePlaneLab (draggable probe, sliders,
   four placements), BetweenFigure (code-space versus pixel-space interpolation).
8. Why a good reconstruction is not a sampler — `sampling_audit.py`, SamplingFigure, PriorFigure,
   the diagnosis, the prior and the bridge to VAE & ELBO, a check question.
9. Deeper: capacity, contractive penalty, BCE and tied weights, deep-AE history, latent diffusion,
   MAE, sparse autoencoders for interpretability.
10. Practice: eight tasks with hints and solutions (six core, two deeper; practice 7 is the
    blueprint's audit task on `bars.csv`, practice 8 asks for code).

**Programmes.** `public/learn-code/autoencoders/`: README.md, data-provenance.md, `ae_common.py`,
`hand_trace.py`, `autoencoder_numpy.py`, `autoencoder_torch.py`, `linear_vs_pca.py`,
`bottleneck_objectives.py`, `denoising_field_2d.py`, `sampling_audit.py`, `practice_bars.py`, and
the saved results the drawings read (`code-plane-model.json`, `objective-models.json`,
`field-models.json`, `sampling-audit.json`) plus `bars.csv`. Every output on the page is verbatim
stdout of a run here (Python 3.12.8, NumPy 2.4.4, PyTorch 2.6.0+cu124 with CUDA hidden, i.e. CPU,
scikit-learn 1.7.2). All programmes are seeded; a full rerun reproduced every output and
byte-identical JSON. Nothing was installed or downloaded: the digits are scikit-learn's bundled
copy, the other data are made by the programmes. The longest run is about two minutes.

**Wiring.** Manifest entry added in `src/learn/data/lesson-manifest.json`
(`autoencoders-denoising-autoencoders` → `./topics/autoencoders.jsx`), after the
graph-generation entry. No blueprint file: the blueprint is read from `generative-graph-expansion.js`.
The build regenerated `src/learn/data/generated/*` (navigation now lists the topic as published).
No shared component or CSS was edited; drawing primitives
(`autoenc-reading-flow/AeShared.jsx`, `ae-reader.css`) are a copy of the graph-generation lesson's
with an added pixel grid and dot, and colour roles for the code (violet) and digit classes.

**Browser models agree with Python.** `verify-models.mjs` (this folder) runs
`src/learn/data/autoencoder-models.js` on the saved weights: the code-plane test errors match the
PyTorch errors to 5e-6 and the codes to 5e-5; all twelve one-layer models run; it also prints every
lab value quoted in the prose (preset distances and verdicts, the 692/1,845 grid share, field-lab
distances).

### Checks run

On the final build (`dist-new-autoenc`, port 7249), Edge with a persistent profile whose default
font size is 32 px, and Edge defaults (16 px). Results in [browser-checks.json](browser-checks.json);
three screenshots in `shots/`.

- Page overflow 0 at 390/32, 768/32, 1280/32, 390/16 and 1280/16; no inner equation scrolls at any
  of them (the first equation was split into aligned lines after it scrolled at 390/32).
- Label check (stroke through label, label overlap, label outside drawing, labels under 12 px,
  literal undefined/NaN) on every drawing and on every lab driven through each choice, both ends of
  each slider, all sliders together at both ends, and each button: no issues at 390, 768 and 1280
  with 32 px. Fixed on the way: hand-trace headers clipped at the top, the v label crossed by an
  axis, numerals crossed by the zero axes and the probe crosshair (axes removed from the code plane;
  a numeral under the probe is left out), the sampling figure's values overlapping the names, tick
  labels outside the prior figure, two code cells overlapping at 1280.
- Smallest drawing label 14.4 px (390/16 and 1280/16), 14.8 px at 390/32.
- No mid-word breaks outside hyphens in any text, including open practice solutions; no bare
  `monospace` font; no raw TeX in prose (underscores found are code identifiers inside code
  elements and programme listings).
- Clipped-text check (textclip): none at 390 and 768 with 32 px.
- Control distance at 390/32: largest gap from any control to its drawing or readout is 702 px
  (ObjectiveLab), 638 px (CodePlaneLab), 412 px (FieldLab), all under the 844 px viewport.
- No console errors in any run.
- `node scripts/find-jsx-comma-text.mjs` on all changed JSX: clean.
- Practice leak check `leak-check.py`: no answer or distinctive setup phrase of any practice in the
  body, the lab sources, the programmes or their documentation. The practices use other data and
  contexts (weather readings, a two-dimensional PCA case, a four-number sparse code, product photos,
  spectrogram frames, leaves, bars), so no reachable lab state reproduces a task; `practice_bars.py`
  only writes data.
- Process-word scan of rendered text: none in learner prose; "unchanged" survives only inside one
  programme's printed output (subject use).
- `npm run check:content` passed.

Looked at: every figure and lab at 1280/16 and 390/32, including ObjectiveLab at its defaults,
CodePlaneLab at each placement during the sweep, FieldLab at each σ.

**Open.** Independent review not yet done. No real learner walkthrough. The foundation lesson was
being written at the same time; its section anchors used here should be rechecked once it closes.
The planned DDPM, score-based and MAE lessons are named but not linked. Shared change needed: none.

## Closure

17 December 2026, round 1, independent closure reviewer. Server http://localhost:4795 serving
`dist-review274` (build started 13:31:15); every topic source (topic, labs, models module, manifest,
programmes, saved results) was last modified before 13:20, so the build is current. The
`learn-code/autoencoders` files in the dist are byte-identical to `public/`.

**Verdict: not accepted. Five blocking defects, listed below.**

### What was checked and passed

- **Hand trace and practice arithmetic**, recomputed: h = 2, r = (1.6, 0.8, 2), loss 0.0667, the gradients, and the step to 2.24 / 0.0225. Practice 1 gives 1.5, (3, 1.5, 0.75), 0.604 and −1.417. Practice 2 gives 2.0, 0.8 and (1.2, 1.6). Practice 3 gives 0.2 against 0.05.
- **Programmes**: all eight were rerun offline in a scratch copy (Python 3.12.8, NumPy 2.4.4, torch 2.6.0+cu124 with CUDA hidden, sklearn 1.7.2). Six of the seven shown outputs match stdout exactly. All four JSON files and `bars.csv` came out byte-identical. The NumPy/PyTorch bridge (loss to 10 decimals, gradient gap 5.2e-18) reproduces.
- **Browser models**: `verify-models.mjs` passes. Errors match to 5e-6 and codes to 5e-5. The four presets, the 692/1,845 grid count and the field values match the prose.
- **Linear AE against PCA** is correct: same subspace, not the same axes. The invertible-M argument holds, and so does the tied-weights remark (only orthogonal M survive). The section links to PCA sections 2–3 and does not repeat their derivation.
- **Objectives**: clean and repair scores are kept in separate columns, with fixed test masks drawn apart from training. "37-fold", "nine times" and "a quarter" are right; "roughly halves" is wrong (see 2).
- **Score link** matches Alain & Bengio (r(x) − x ≈ σ²∇log p as σ → 0) and DLB 14.5.1 (a fixed σ gives a blurred density). The text says plainly that repeated denoising without noise is not sampling.
- **Sampling audit** numbers match the output: 5.6%, 488 of 944, 90.7% of draws in the square, 2.3% of the box area, 12.3%, 18.3% and 48.3%.
- **Data provenance**: 1,797 unique rows. DESCR confirms 13 writers for the test part. The CC BY 4.0 licence and the DOI are stated.
- **Ledger**: all 23 raw-byte SHA-256 hashes in `ledger-row-proposal.json` recompute.
- **Wiring**: the manifest entry and the generated navigation (published, order 239) are in place, as is the lazy import.
- **Links into `generative-modelling-density-likelihood-sampling`**: all four anchors exist now, recorded as `#2-density-probability-per-minute`, `#4-sampling-turning-random-numbers-into-new-commutes`, `#5-latent-variables-the-route-nobody-recorded` and `#6-fidelity-and-coverage-what-samples-show-that-likelihood-hides`. The PCA, loss-functions and backpropagation anchors resolve too, 8 of 8 in the browser.
- **Practice leaks**: `leak-check.py` finds no problems. A manual pass found no reachable lab state that reproduces a task, and `practice_bars.py` only writes data. §5 does teach the three fixes asked for in practice 3. That is taught material the practice applies, not a leaked worked answer.
- **Text scans**:
  - Process-word grep is clean apart from other lessons' anchor slugs.
  - `find-jsx-comma-text` is clean, and there are no JSX run-ons.
  - `ae-reader.css` has balanced braces (36/36).
- **Item 16**, with the tools copied to scratch, real Edge font profiles, and 390/32, 768/32 and 1280/16:
  - rule4: R2, R3, R3box and R4 are all 0 across 38 lab states. There is no page overflow, either on direct load or after mounting, and no console errors.
  - A full sweep of ObjectiveLab (469 states per width) and FieldLab (244 states per width) found no crossings, no literal undefined/NaN/Infinity and no overflow.
  - Control gaps, largest per width: 702, 423 and 141 (ObjectiveLab); 412, 319 and 89 (FieldLab); 638, 497 and 85 (CodePlaneLab). All are under the viewport height.
  - The CodePlaneLab sweep covered 1,080 states per width: presets, a step-2 grid, edges at 0.5 and a real pointer drag.

### Blocking defects

1. **PriorFigure and §8 prose: wrong probability.**
   - Problem: a circle of radius 2 holds 1 − e⁻² ≈ 86.5% of N(0, I), not 91%. The 90.7% in the audit is for the square from −2 to 2. The wrong figure appears in the figure's aria label, the key ("about 91% of standard-Gaussian draws") and the prose ("The white circle is where the standard Gaussian puts 91% of its draws").
   - Fix: draw the square [−2, 2]², which matches the audit, or say "about 86%" for the circle, consistently in all three places.
2. **§5, sparse paragraph: wrong ratio.**
   - Problem: "roughly halves the active code numbers per image, from 72.0 to 25.1". 25.1/72.0 = 0.35.
   - Fix: say it cuts them to about a third.
3. **CodePlaneLab: the probe crosshair crosses labels**, at all three widths (sweep `labsweep-plane.json`; screenshots `390-32-plane-left0.png`, `390-32-plane-bottom0.png`, `390-32-plane-code1label.png`).
   - Problem: with the probe on the left edge at code 2 = −10, 0, 10 or 20, a crosshair arm runs through that y tick label. On the bottom edge near code 1 = −10, 0, 10 or 20, it runs through the x tick label. Near the bottom-left corner it touches "code 1 →".
   - Fix: keep every label out of the crosshair's reach at the clamp edges. Either move the tick labels at least 10 units further out, or clip the arms to the frame, and move "code 1 →" (and "code 2 ↑") outside the frame. Then re-sweep the edges at 0.1 steps.
4. **CodePlaneLab: digit numerals sit on training-code dots** in every state, at all three widths.
   - Problem: the centres of many dots fall inside each numeral's glyph box (the sweep's dots-under check, and cross.cjs "marker inside"). The halo keeps the numerals readable, but the bar is that no marker may cross a label.
   - Fix: give each numeral an opaque backing chip, or place the numerals off the clouds without leader lines.
5. **§6 output is not verbatim.**
   - Problem: the shown output of `denoising_field_2d.py` drops its last stdout line, "saved field-models.json".
   - Fix: add that line, as the other outputs keep theirs.

### Minor

- **§8, coverage wording.**
  - "No draw produced a 0, a 4 or a 6" and "488 … look like a 2" describe the nearest-training-label of the on-data images. The 56 off-data draws are not classified. Say "no on-data draw was nearest a 0, 4 or 6" and "are nearest a 2".
  - "Sits on the clouds of the 2s, 8s and 1s": the counts after 2 (488) and 8 (277) are 5 (58), 7 (43) and 1 (33), and the median of the 1s (0.65, 4.17) lies outside the square. Say "the 2s and 8s".
- **§5, decoder rows.** "Against about 2 to 3 for the others": the other models range from 2.01 to 7.49. Say "2.0–3.2 for the other width-32 and width-96 models".
- **§5, dead units.** "Relu input negative for every image" was measured on the 271 test images only. Say so.
- **ObjectiveLab default.** The prose says the plain-96 error "stays close to that of the damaged input". At the default image the lab shows 0.0284 against 0.0334 and says "repaired part of the damage". Refer to the 271-image figures (0.0603 against 0.0719) instead.
- **AnatomyFigure.** The label "where r differs from x" is in the left column and its image in the right column, at every width. Put the label above the image.
- **HandBackwardFigure.** The three arrowheads converge into one blob at the left edge of the h box (768/32).
- **Research record.** Cite the Alain & Bengio paper body, or Vincent 2011 / Tweedie, for the exact small-σ and fixed-σ statements, which rest on the abstract only now. State the optimum and capacity condition. The DLB "equation 14.6" citation could not be checked here (the page fetch failed).
- **Tool note.** The whole-page `cross.cjs` scan reported 0 crossings at 390/32 and 768/32, but the lab-scoped scan finds the numeral/dot overlaps at those widths. Use the scoped scan for labs.

### Coverage limits

The probe interior was swept on a step-2 grid plus edges at 0.5 and one pointer drag, not every 0.1 step. A step-1 run was stopped for time. All crossings found sit on the edges, the corners or the numerals. Shots at 390/32 and 768/32 include the sticky site header over the top of some element captures; that is a capture artefact.

Evidence: scratchpad/closure/aeda/
- `run/`: reruns and outputs
- `tools/r4/agg.json`
- `tools/cross-out.txt`
- `tools/labsweep-{obj,field,plane}.json`
- `tools/shots-info.json` (overflow, console, anchors)
- `shots/`

## Corrections

Round 1, 17 December 2026, by the author. Final build `dist-new-autoenc` on port 7249; checks are
listed in [browser-checks.json](browser-checks.json).

Blocking:

1. **Circle probability.** The radius-2 circle holds 1 − e⁻² ≈ 86.5% of N(0, I). The PriorFigure
   aria label, its key ("holds about 86% of standard-Gaussian draws") and the §8 prose now say about
   86%. The prose gives 1 − e⁻² exactly and notes that the square from −2 to 2 used earlier in the
   section holds a little more. The square's 90.7% still describes the audit's square.
2. **Sparse ratio.** "Roughly halves" is now "cuts the active code numbers per image to about a
   third, from 72.0 to 25.1".
3. **Crosshair against labels.** The probe's crosshair arms are now clamped to the plane's frame,
   computed rather than clipped, so their geometry never leaves it. "code 2 ↑" now sits above the
   frame and "code 1 →" below the x tick labels. The image row moved down to make room, and the drag
   mapping follows the new top margin.
   - Re-swept with `planesweep.cjs` at 390, 768 and 1280 with a 32 px profile: all four clamp edges
     at 0.1 steps (1,684 states per width) and the interior at every integer code (1,845 states per
     width).
   - The check covers stroke through label, overlap, outside, under 12 px and literal
     undefined/NaN. It found 0 issues in every run.
4. **Numerals over dots.** Every digit numeral now sits on an opaque chip in the page colour, with no
   stroke. All chips are drawn before all numerals, so no chip covers a neighbouring numeral, which
   the first version did with 1 and 7. The sweep above also asserts that every numeral glyph is
   covered by a chip: 0 failures. A numeral the probe would cover is still left out while the probe
   is there.
5. **Verbatim output.** The §6 output now ends with "saved field-models.json".

Minor:

- **§8 wording.** It now says "no on-data draw was nearest a 0, a 4 or a 6" and that 488 of the 944
  on-data images "are nearest a 2". The square sits on "the clouds of the 2s and 8s".
- **§5 decoder rows.** Now "2.0–3.2 for the other width-32 and width-96 models".
- **§5 dead units.** Now stated as measured on the 271 test images. A unit that is off for every
  training image too receives no gradient.
- **ObjectiveLab default prose.** It now cites the 271-image figures (0.0603 against 0.0719 for the
  masked images themselves) and notes that a single image's gap varies.
- **AnatomyFigure.** "where r differs from x" is now right-aligned above its image.
- **Hand-trace figures.** The three arrows meet the h box at three separate heights in both the
  forward and backward figures, so their arrowheads no longer merge. Looked at in the 768/32 screenshot.
- **Research record.** It now cites Alain & Bengio's theorem 1, read from the paper body: eq. 3 is the
  optimum over all functions, and eq. 4 its expansion as σ → 0 with everything else fixed; theorem 2
  needs a once continuously differentiable p with full support. The fixed-σ statement is derived
  from eq. 3 by Tweedie's formula (the score of p smoothed by the noise), matching DLB §14.5.1.
- **Lesson wording, §6.**
  - The conditional mean is now stated as the output of "a denoiser trained to the minimum, with
    enough capacity to reach it".
  - The score paragraph now gives r(x) − x = σ²∇log p(x) + o(σ²) for the best possible denoiser,
    and the smoothed-density reading at a fixed noise level.
  - The DLB eq. 14.6 citation was rechecked against the HTML text read earlier: Ω(h) = λΣᵢ|hᵢ|.

Rechecked after the corrections:
- Label check over every drawing and lab state: 0 issues at 390, 768 and 1280 with 32 px.
- Page check: overflow 0, no scrolling equation, no labels under 12 px (smallest 14.4 px), no
  breaks inside words and no console errors, at 390/32, 768/32, 1280/32, 390/16 and 1280/16.
- Control gaps at 390/32: 702, 412 and 638 px, all under 844.
- `leak-check.py`: 0 problems. `find-jsx-comma-text`: clean. `npm run check:content`: passed.
- Screenshots looked at, of every drawing and lab: 390/32, 768/32 and 1280/16. Updated
  screenshots of the code plane at 390/32 and 768/32 and of the prior figure at 390/32 are in `shots/`.
- The ledger proposal's hashes and completedAt were regenerated.

## Closure recheck (round 2)

17 December 2026, independent closure reviewer. Server http://localhost:4795 serving
`dist-review276` (build started 14:39:04). Every changed source (topic 14:14, AeLabs 14:15,
AeFigures 14:19) predates the build, and the dist's `learn-code/autoencoders` files are
byte-identical to `public/`.

**Verdict: ACCEPT.**

### The five blockers from round 1

1. **86% for the circle: closed.**
   - The aria label, the key ("holds about 86% of standard-Gaussian draws") and the prose all give 86%.
   - The prose gives 1 − e⁻² and notes that the square holds a little more.
   - Seen in the rendered PriorFigure.
2. **"To about a third": closed.** §5 now reads "cuts the active code numbers per image to about a third, from 72.0 to 25.1"; 25.1/72.0 = 0.35.
3. **Crosshair crossing labels: closed.**
   - The arms are clipped to the frame, and "code 2 ↑" and "code 1 →" now sit outside it.
   - Re-swept at 390/32, 768/32 and 1280/16: 2,254 states per width, covering presets, a step-2 interior grid, all four edges at 0.1 steps and a real pointer drag. 0 issues.
   - The rule4 scan is clean, and the whole-page crossing scan finds 0 crossings and no sideways scroll at all three widths.
   - Screenshots `shots2/*-plane-left0.png` and `shots2/*-plane-bottom0.png`: the arms stop at the frame.
   - Drag mapping after the layout change: pointer presses at the frame's top-left and bottom-right corners, its centre, and the point a quarter across and three quarters down read back exactly (−18, 30), (22, −14), (2, 8) and (−8, −3) at all three widths.
4. **Numerals on dots: closed.**
   - Each numeral sits on an opaque chip drawn after the dots and before the numeral.
   - The chip-aware dots-under check finds 0 uncovered dots in any state.
5. **§6 verbatim output: closed.**
   - `denoising_field_2d.py` rerun offline: stdout is identical to the shown output, including "saved field-models.json".
   - `field-models.json` is byte-identical.

### Round-1 minors

All are fixed and seen on the page.
- §8 now says "on-data … nearest a 0, 4 or 6", "nearest a 2" and "the 2s and 8s".
- §5 gives 2.0–3.2 for the decoder rows, and the dead-unit sentence is scoped to the 271 test images.
- The ObjectiveLab prose now cites 0.0603 against 0.0719.
- The AnatomyFigure label sits above its image, and the HandBackwardFigure arrowheads are separate.

### §6 wording against the new citations

The prose now states Alain & Bengio theorem 1 for the minimizer over all functions: r(x) − x = σ²∇log p(x) + o(σ²) as σ → 0. It also says that at fixed σ the optimum points along the score of the noise-smoothed density. Both statements match Tweedie's formula, which `research.md` now cites (paper body, §2, eq. 3), and DLB 14.5.1. The record now reads DLB eq. 14.6 as λΣ|hᵢ|, matching the lesson. I did not re-fetch the page.

### Other checks

- `leak-check.py`: 0 problems.
- All 23 SHA-256 hashes in `ledger-row-proposal.json` recompute.
- `find-jsx-comma-text` is clean; there are no run-ons and no process words.
- All 8 anchors resolve.
- No overflow on direct load, and no console errors.
- Largest control gap for CodePlaneLab: 638, 497 and 85 px across the three widths.

### Remaining

None blocking. The interior was swept on a step-2 grid; the edges, where every round-1 crossing was found, were swept at 0.1 steps.

Evidence: scratchpad/closure/aeda/
- `run2/`: the `denoising_field_2d.py` rerun
- `tools/labsweep2-plane.json` and `tools/plane2.log`: the CodePlaneLab sweep and drag map
- `tools/r4b/`: the rule4 scan
- `tools/shots2-info.json`: overflow, console errors and anchors
- `shots2/`: screenshots
