# Generative Modelling: Density, Likelihood & Sampling — review record

## Author record

Revision 1, written and implemented 17 December 2026 (full mode, new lesson from the planned
blueprint in `src/learn/data/curriculum/cross-domain-expansion.js`, "generative-models").
Research record and claim ledger: [research.md](research.md).

### Scope

One running example: an invented commute survey (80 training and 80 held-out times, minutes
only) drawn from a known three-route process (bike/bus/train). Sections: 1 the model and its
three operations (evaluate, sample, infer); 2 density as probability per minute, units, spike
against bump; 3 average held-out log-likelihood, nats/bits, units dependence, memorisation by
kernel density; 4 ancestral and inverse-CDF sampling, the sampler check, samplers as functions
of noise; 5 latent variables, posterior over routes, a continuous latent whose marginal has no
formula, Monte Carlo estimates and their variance and log bias, a tractability table by model
family, and a deeper branch on the change of variables; 6 fidelity and coverage (improved
precision/recall, k = 3), weights lab, spread lab, the copy machine and the 1% mixture
(Theis et al.), metric limits; 7 forward against reverse KL on one normal, objectives lab,
MLE = forward KL by two routes; 8 SciPy / scikit-learn bridge; 9 eight practice tasks; shared
endings.

Linked rather than repeated: Probability Distributions & Bayes' Theorem, Maximum Likelihood &
MAP Estimation, Entropy/Cross-Entropy/KL, Gaussian Mixture Models & EM (EM reused, not
re-derived), f-divergences, MCMC (via the family table), Causal Language Modeling. Planned
lessons are linked and labelled "(planned)": VAE & ELBO, normalizing flows, evaluation metrics,
GAN fundamentals, mode collapse, autoencoders, the diffusion-sampler sibling.

Departure from the skill's real-data rule: the caller asked for a made-up tiny distribution and
no downloads; the known process is used to compare every model with the truth (stated in the
lesson and in data-provenance.md).

### Files

- Topic entry `src/learn/data/topics/generative-foundations.jsx`; manifest entry added after
  `modern-hopfield-networks`. No blueprint file added (the catalogue plan serves).
- Drawings `src/learn/components/lesson-labs/GenFoundDrawings.jsx` (13 figures: survey,
  model anatomy, density area, spike/bump, likelihood reading, kernel-width curve, sampler,
  inverse CDF, route posterior, continuous latent, Monte Carlo dots, change of variables, k-NN
  intervals). Labs `GenFoundLabs.jsx` (weights lab: 3 sliders; spread lab: 1 slider and curves;
  objectives lab: mean and spread sliders, three jump buttons, two KL maps). Shared primitives
  `GenFoundShared.jsx`, styles `genfound.css`.
- Model `src/learn/data/genfound-model.js` (mirrors `commute_common.py`); saved data
  `src/learn/data/genfound-data.js` (generated from the programmes' JSON outputs).
- Programmes `public/learn-code/generative-foundations/`: `commute_common.py`,
  `make_commutes.py`, `density_basics.py`, `heldout_likelihood.py`, `sampling.py`,
  `latent_marginal.py`, `fidelity_coverage.py`, `objectives.py`, `library_bridge.py`, each with a
  verbatim `.stdout.txt`; `commutes.json`, `likelihood.json`, `monte_carlo.json`, README.md,
  data-provenance.md.

### Checks run by the author

Evidence folder (scratch): `scratchpad/genfound/` — `final-checks.txt`, `sweep-*.json`,
`readouts-*.txt`, `shots/*.png`, build logs.

- Programmes run locally with Python 3.12.8, NumPy 2.4.4, SciPy 1.16.2, scikit-learn 1.7.2,
  offline; nothing installed or downloaded. Shown outputs are the unedited stdout of the final
  run; rerunning `make_commutes.py` reproduces `commutes.json` byte for byte (SHA-256 compared).
- JS model compared with Python (node probes): held-out log-likelihood, fidelity and coverage
  for the commute model, bike-only, ×0.4 and ×2.5 (−3.771/80/75, −20.650/80/45, −5.927/80/52,
  −3.954/73/75); forward/reverse KL at the forward optimum (0.353/0.979), bike basin
  (12.54/0.665) and reverse optimum (0.476/0.483); posterior at 41.2 min (0.793/0.207).
- Every prose, caption and table number traced to a programme output or a probe; practice
  answers recomputed in Python (loaf density, queue log-likelihoods, dog samples and posterior,
  k = 1 counts, equal-spread model −3.823 / 79 / 73, unit shift log 1000 = 6.908).
- Own production build `dist-new-genfound` served on port 7248. Playwright + Edge persistent
  profiles with a real 16 px and 32 px default font at 390, 768 and 1280 px: page overflow 0, no
  display maths scrolling (display formulas split with aligned lines and set at 1.04em), no raw
  TeX, no `undefined`/`NaN`/`Infinity`/`null`, no bare `monospace`, no text outside the
  viewport, no console errors; smallest SVG label 13.6 px at 390/32 (narrow compositions), 14 px
  elsewhere.
- Lab sweep at 390/32, 768/32, 1280/16, 1280/32 and 390/16: weights lab 125 states (each slider
  0, ¼, ½, ¾, 1), spread lab all 56 steps, objectives lab 96 grid states plus the three presets.
  Every state: SVG text inside its drawing, no text–text overlap, no sampled stroke/dot point
  inside a label box. Remaining flags are only the route names drawn inside their own bars in
  the sampler figure (intended). Control-to-changed-element gaps all under one viewport
  (largest 412 px at 390/32 against 844).
- Mid-word break scan of the rendered page (text nodes outside code blocks and SVG): none in
  lesson text after scoping `overflow-wrap: normal` on inline code; the only remaining breaks
  are long output file names in the shared file-index descriptions (shared component).
- Leak check: practice answers and setup words searched in the body outside practice, drawing
  files, programmes and outputs, and all lab readouts and drawing text across the sweep. No
  setup (bakery, café, rescue centre, songs, delivery distances, equal spreads, k = 1 sets) is
  reachable; the labs only change the commute model's weights, a common spread factor, or one
  normal. Numeric coincidences only: count strings such as "73 of 80" and "79 of 80" occur in lab
  readouts for other models (they count samples of unrelated settings), and raw Monte Carlo
  estimates in `monte_carlo.json` contain digit strings like 0.0399. Not answers to any task.
- Screenshots of every figure and lab looked at (1280/16, 768/32, 390/32); fixes made after
  looking: anatomy redrawn for narrow columns and its bottom clipping fixed, sampler u-labels
  moved below the bar, likelihood-reading labels moved off the curves (narrow: values in a text
  row), kernel-width off-chart arrows enlarged, continuous-latent label and axis label, KL map
  shading range narrowed to 0.3–4 nats, spread-lab labels placed away from the marker, best-score
  label moved into the readout, Monte Carlo panel range raised.
- `npm run check:content` and `npm run check:repository` pass; `node scripts/find-jsx-comma-text.mjs`
  clean on the changed .jsx files.

### Learning-experience self-check (author, not independent)

Route and opening present (summary, prerequisites, first-pass route). Each lab has its question
in the sentence before it, controls under its drawing, a live readout, no prediction feature.
The weights lab's fixture shows the promised contrast (bike-only: fidelity 80/80, coverage
45/80, log-likelihood −20.650) and the null case (default weights). Cautions on log-likelihood
have one home (section 3) and on fidelity/coverage counts one home (section 6). The same
quantity by two routes is stated (MLE normal fit against forward-KL optimum, section 7; ancestral
samples against areas, section 4).

### Open items for the reviewer

- The catalogue places this foundation section last in the Generative Models module, after the
  GAN/VAE sections it prepares; consider moving it first (catalogue change, not made here).
- No module visual vocabulary exists for Generative Models; the colour meanings are recorded at
  the top of `GenFoundShared.jsx` (truth dashed light, model blue, training grey, held-out white,
  samples violet, routes cyan/amber/rose, misses rose ring) and could seed one.
- Shared file-index descriptions break long `.stdout.txt` names mid-word at 390/32 (shared
  component `lesson-code.css`).
- Independent review not yet done.

## Closure

17 December 2026, independent closure reviewer, round 1 (full check). Server http://localhost:4796 (dist-review275, build started 13:37:40). Every topic source is older than the build start (newest: GenFoundDrawings.jsx and GenFoundLabs.jsx, 13:23:01). Raw-byte SHA-256 of all 29 files in `ledger-row-proposal.json` recomputed: all match.

**Verdict: not accepted. Five blocking defects (B1–B5), then minors.**

### Checked and correct

- Content. Density units and densities above 1 (0.0665/min = 3.99/h). Spike against bump (0.160 against 0.030 peak; 0.02 against 0.3 mass; 15×). Average held-out log-likelihood (−3.888, −4.064, −3.771; 10⁻¹³⁵; 0.176 nats). The unit shift log 60 = 4.094, giving +0.206. KDE memorisation (−1.995 training; 66.8 min at −10,370.3; 130 nats). Ancestral sampling (33.07) and inverse-CDF sampling (15.48, 25.19, 52.00). Posterior at 41.2 min (0.793/0.207). Monte Carlo: unbiased p̂, relative spreads 0.16 and 0.85, 82% within a factor of two, 56% essentially zero. The Jensen downward log bias is stated correctly. Change of variables (strip probability 0.0819, factor 1/σ, Jacobian of the inverse map). Kynkäänniemi radius: the k-th neighbour excluding self, k = 3, ≤ test. The knn figure's counts (5 of 8, 4 of 8 at k = 2). Forward against reverse KL on one normal (moment match 29.6/13.70, 1.5% below 0, local reverse optimum at the bike route, global at 33.7/11.1). MLE = forward KL.
- Theis et al. §3.2 rechecked against the paper. The lookup table gives convincing samples and poor test log-likelihood. The 0.01p + 0.99q bound is log 100 ≈ 4.61 nats, and CIFAR-10 differences "can be in the thousands". The lesson's account is faithful (wording nit m10).
- Programmes. All 8 programmes were rerun offline (Python 3.12.8, NumPy 2.4.4, SciPy 1.16.2, scikit-learn 1.7.2) in a scratch copy. Every stdout and all three written JSON files are byte-identical to the shipped files. Nothing loads weights or downloads. Every prose, caption and table number traced to these outputs.
- JS model against Python. 215 weight settings plus all 56 spread steps give identical held-out log-likelihood (≤5e-4), fidelity and coverage counts. KL values agree at 9 settings. The posterior at 41.2 agrees.
- Practice. All eight recomputed: 0.0399/39.9/0.6827/0.03988; −4.102/−1.662/2.440/×11.5; 10.2/27.0/12.0; 0.535/0.465; 3 of 4 and 4 of 4; −3.823/79/73; 6.908/−0.342. No answer or setup phrase appears in the body, captions, drawing labels, programmes, outputs or any of the 2,076 swept lab states per width. No lab reaches a practice setting: the weights lab cannot change spreads, and the spread lab has one common factor.
- Invented data. It is labelled in section 1 ("the data was made for it") and in data-provenance.md ("The survey is invented"). See m3 for its placement.
- Wiring. Manifest and lesson-imports entries are present, and navigation lists the topic in generative-models (placement: m9). All four section anchors used by autoencoders.jsx exist on the page.
- Blueprint (cross-domain-expansion.js, about line 331). The objectives, sequence, lab question ("Can plausible samples coexist with poor coverage?"), weights-lab mechanism, report-style practice (task 8) and both misconceptions are present. Reading flow follows the skill: route and opening present, a question before each lab, controls under drawings, live readouts.
- Rendering, using the item-16 tools copied to scratch with a real 32 px profile (`rule4.cjs`, `cross.cjs`, `labcross-real.cjs` patched to write the font preference and add 768/32), plus my own full sweep. Weights lab: 11³ grid. Spread lab: every step. Objectives lab: both slider edges at 0.5-unit steps, an interior grid and the presets. 2,076 states each at 390/32, 768/32 and 1280/16. Results:
  - Page overflow 0 and no console errors.
  - No raw TeX or undefined/NaN/Infinity/null.
  - No bare monospace. Smallest label at or above 12 px (R2 = 0).
  - No mid-word breaks: all line breaks fall at hyphens or `<wbr>`.
  - Tables become cards when they do not fit.
  - Every lab state is clean except the items below.
  - Screenshots of every drawing, table and lab extreme were looked at, at all three widths.
  - CSS braces balanced (35/35).
  - `find-jsx-comma-text.mjs` clean.

### Blocking

- **B1. The objectives-lab presets contradict the prose (section 7).** The prose says "press the bike-only button … its forward KL is 12.5". The button sets sd 3.3, and the readout shows **12.912**. The prose also gives the forward-best normal's reverse KL as 0.979; the preset (sd 13.7) reads **0.978**. Fix: set OPTIMA to the programme's optima (29.600/13.702, 33.732/11.058, 18.300/3.345; state is kept, so off-step values are fine), or quote the preset values in the prose. Recheck that the readouts equal the text.
- **B2. Control distance at 390/32.** In the objectives lab, the "mean of the normal" slider is 857 px from the KL maps (limit 844). The spread slider is 839 px away, barely inside. Fix: reorder so that every gap is clearly under 844, for example by putting the maps directly under the controls or moving the jump buttons, and remeasure every control.
- **B3. The lesson-scoped `!important` on inline code is not harmless.** The rule is `.gf-flow p code, .gf-flow li code { overflow-wrap: normal !important }`.
  - The shared rule it targets is `:where(.reader-article …) code`, which has zero specificity. The existing `.gf-flow code { overflow-wrap: normal }` already beats it. What the `!important` actually overrides is the inline `overflow-wrap: break-word` that FileName.jsx's normaliser sets when it holds a `<wbr>`. That inline value is the last-resort break.
  - Result: at 390/32, `GaussianMixture.score` (last sentence of section 8) has its dot break held and cannot wrap. It runs to x = 379.5 against a column edge of 370 px, into the gutter.
  - Without the override it would split mid-word instead, so the override trades a mid-word split for an overrun.
  - Fix: delete the `!important` rule. Make this identifier break at its dot (for example `GaussianMixture` and `.score` as separate code elements, or a rewording). Verify at 390/32 and 768/32 that no inline code overruns or splits mid-word.
- **B4. Bandwidth figure.** The −5 gridline runs through the label "held-out off chart" at 390, 768 and 1280. Fix: move the label off every gridline, for example next to the off-chart triangles.
- **B5. The spread-curves marker is drawn off its value.** At factors 0.25 and 0.30 the held-out marker sits on the −8 floor line, but the values are −11.091 and −8.45, and nothing marks it as off the chart. Fix: an off-chart marker, such as a floor triangle with the value, or extend the axis.

### Minor

- m1. Label boxes that touch, each 2–3 px:
  - change-of-variables: the lower-panel title against the ε tick labels "−2" and "0", at all widths;
  - bandwidth: "−6" against "0.05";
  - spread curves: "−8" against "× 0.25".
- m2. "Read the drawing from the middle" (section 1) and the anatomy caption's "parameters in the middle" are wrong for the narrow composition. At 390/32 the parameter box is at the top.
- m3. The opening paragraph presents the survey as real. "Made for it" comes two paragraphs later, after the first figure. Say "an invented survey" in the first sentence.
- m4. Section 8 says "−3.889 for both", while section 3 and the table give −3.888 for the scratch fit. The −3.889 is the scikit-learn fit scored both ways. Say so.
- m5. Section 4 shows ε = −0.2326, then "u = 0.408 gives −0.2327". This reads as a contradiction. Note that the stored ε is rounded, or choose u to match.
- m6. Lab readouts print −20.65 where the prose and table print −20.650 (`num` drops trailing zeros). Use fixed decimals.
- m7. The objectives picture clips the normal's peak flat at 0.14 for small spreads (peak 0.266 at sd 1.5) with no cue.
- m8. The readout "Neither direction is dominated by one failure here" appears where both KLs are large (mean 5, sd 5: 14.7 and 10.5). Reword.
- m9. GAN fundamentals and autoencoders are labelled "(planned)" but are in the manifest of this build (sibling lessons in progress). Update the labels when they land. Catalogue order still places this foundation after the lessons that link into it (the author's open item, for the coordinator).
- m10. "Log-likelihoods of different models differ by thousands of nats": Theis et al. say they "can be" in the thousands.
- m11. "KL(q ‖ p)" in the objectives readout wraps at its inner space at 390/768. Use no-break spaces.
- m12. Practice 6 solution: the two newly uncovered held-out times are 60.1 (train tail) and 28.4 (bike–bus valley), not only train-tail commutes.
- m13. The reverse-KL readout at the extreme corner (mean 60, sd 25) reads 9.992 against about 10.11 on a wider grid. This is grid truncation at 140, shared with objectives.py, and negligible.

### Evidence

Scratch folder `C:/Users/ronak/AppData/Local/Temp/claude/ac4861d101058b57/701e4fc4-ad79-4ae0-8fb2-6895880c08a5/scratchpad/closure/gf/`:
- `run/`: programme reruns.
- `chk.py`, `jsprobe.mjs`, `js.json`: recomputations and the JS model comparison.
- `tools/`: copied and own scripts.
- `r4/results.jsonl`: rule4 scan.
- `out/log-{390-32,768-32,1280-16}.txt`, `out/readouts-*.txt`: sweep logs and readouts.
- `out/gaps.txt`: control gaps.
- `out/code-*.json`: inline-code geometry, with and without the override.
- `out/shots/`, `out/clean/`: screenshots.

## Corrections

Author, 17 December 2026, closing closure round 1. Evidence: scratchpad `genfound/` (`final3.txt`, `final4.txt`, `final5.txt`, `strict2-*.json`, `strict3-*.json`, `sweep3-*.json`, `r4-*.txt`, `shots/`).

- **B1.** OPTIMA set to the programme optima (29.600/13.702, 33.732/11.058, 18.300/3.345). Readouts at the three presets now print 0.353/0.979, 0.476/0.483 and 12.538/0.665; section 7 prose quotes 0.353, 0.979, 0.665, 12.54 and 0.483. Presets are now a select menu (see B2), and the prose says "menu".
- **B2.** Objectives lab reordered: picture, controls, KL maps, readout, key. The three jump buttons became one select ("jump to a best fit"). At narrow widths the two maps sit side by side (240 units high instead of 640). Weights lab: the colour key moved below the readout. The gap was remeasured from every input, button and select to every drawing and readout of its lab. Worst gaps: 357, 496 and 585 px at 390/32 (limit 844); 215, 282 and 490 at 768/32; 37, 88 and 417 at 1280/16.
- **B3.** The `!important` rule is deleted. Section 8 now writes "the `score` method of `KernelDensity`" and "the `score` method of `GaussianMixture`", so no dotted identifier with `score` remains. A new check compares each inline code rect with its paragraph's right edge: no overrun at 390/32, 768/32 or 1280/16. Mid-word scan: none in lesson text (breaks only after hyphens, dots or `<wbr>`).
- **B4.** "held-out off chart ↓" now sits midway between the −4 and −5 gridlines, above the triangles. A strict check with gridlines included and label boxes grown by 2 px finds no hit at any width.
- **B5.** Below −8 the spread lab draws a floor triangle at the current factor, plus a label "−11.09, below the chart" (−8.45 at 0.30) at the plot's right end. The circle is used only for on-chart values.
- **m1.** First x-tick labels sit at the left edge and are start-anchored (bandwidth 0.05, spread × 0.25, every minutes axis), so they no longer touch the y labels. The change-of-variables lower title moved 14 units down. Also moved: axis titles 5 to 6 units further from tick numbers, spike/bump labels off the 0.15 and 0.05 gridlines, the route-posterior plot top, and the spread-curves top. These were found with the stricter 2 px check.
- **m2.** Section 1 now says "Start with the parameter box"; the caption says "the parameters in the box".
- **m3.** The first sentence now reads "In an invented town, the transport office asked 160 people …".
- **m4.** Section 8: "−3.889 for the scikit-learn fit, and the scratch mixture density gives the same −3.889 for those parameters (the scratch EM fit itself scored −3.888 in section 3)".
- **m5.** `sampling.py` uses u = 0.40804, which prints ε = −0.2326 to match the stored ε. Rerun; the stdout file is replaced. Prose updated.
- **m6.** Lab readouts print log-likelihoods and KLs with three fixed decimals (−20.650).
- **m7.** When the normal's peak exceeds the axis, the picture prints "peak 0.266: cut off" at its top right.
- **m8.** Readout third case: "Both directions are large: …" when both exceed 2 nats, otherwise "The two directions give similar values for this normal."
- **m9.** "(planned)" removed for GAN fundamentals and autoencoders; it is kept for VAE, flows, evaluation metrics, mode collapse and the diffusion-sampler sibling, which are not in the manifest.
- **m10.** "can differ by thousands of nats".
- **m11.** No-break spaces in "KL(p ‖ q)" and "KL(q ‖ p)" in the readout.
- **m12.** Practice 6 solution names the bike sample at 10.47 min (fidelity) and the two newly missed held-out times: 60.1 (train tail) and 28.4 (bike–bus valley). Recomputed in Python.
- **m13.** Not changed. The truncation at 140 minutes is shared with `objectives.py`, and every quoted KL lies far inside the grid.

Rechecks after the final build:
- Full lab sweeps (125 + 56 + 99 states) at 390/32, 768/32 and 1280/16: no label outside its drawing, no text overlap, no stroke, dot or gridline through a label. The only remaining flags are the intended route names inside the sampler bars.
- No page overflow, scrolling display maths, raw TeX, undefined/NaN, bare monospace, text outside the viewport or console errors.
- Leak check of all readouts and drawing text: no practice answer or setup. The only hit, "60.1", is a forward-KL value (60.106) in the objectives lab, not a time.
- Screenshots looked at at 390/32, 768/32 and 1280/16.
- `npm run check:content` passes. Hashes and completedAt regenerated.

## Closure recheck (round 2)

17 December 2026, independent closure reviewer. Server http://localhost:4797 (dist-review278, build started 15:20:13). Every topic source is older than the build start (newest: GenFoundDrawings.jsx, 15:04:11). All 29 ledger SHA-256 hashes were recomputed from raw bytes and match; no topic file is missing from the ledger.

**Verdict: not accepted. One blocking regression (R1). B1–B5 and m1–m12 are closed; m13 is accepted as recorded.**

### Listed items

- **B1 closed.** The menu presets print 0.353/0.979 (forward), 0.476/0.483 (reverse) and 12.538/0.665 (bike-only). Section 7 quotes 0.353, 0.979, 0.665, 12.54 and 0.483, so prose and readouts agree.
- **B2 closed.** Every input, the select and each changed element (picture, maps, readout) were remeasured:
  - 390/32: worst gap 585 (mean slider to readout), against a limit of 844.
  - 768/32: worst 490, against 1024.
  - 1280/16: worst 417, against 900.
  - The prose says "menu" and "the two maps under the controls", which matches the new order.
- **B3 closed.** The `!important` rule is gone; inline code now computes `break-word`.
  - No inline code overruns its paragraph at 390/32, 768/32 or 1280/16.
  - No mid-word breaks remain. The only dotted identifier left is `scipy.stats.norm.logpdf`, which breaks at its `<wbr>` points.
- **B4 closed.** "held-out off chart ↓" sits between the −4 and −5 gridlines at all three widths, with no crossing (looked at).
- **B5 closed.** At factors 0.25 and 0.30 the plot shows a floor triangle and "−11.09, below the chart" (−8.45 at 0.30). Nothing crosses.
- **m1–m12 closed**, checked in screenshots and source:
  - the tick and title spacing;
  - "Start with the parameter box";
  - "In an invented town…";
  - the −3.889 explanation;
  - u = 0.40804 giving −0.2326;
  - fixed three decimals (−20.650);
  - "peak 0.266: cut off";
  - the "Both directions are large" readout at mean 5, spread 5;
  - "(planned)" removed only for the lessons that are in the manifest;
  - "can differ by thousands";
  - no-break spaces in KL(p ‖ q);
  - practice 6 now naming 10.47, 60.1 and 28.4.
- `sampling.py`: rerun offline. Its stdout is byte-identical to `sampling.py.stdout.txt`, and only `v` changed in the code. The other seven programmes were rerun too; all are still byte-identical.
- Section anchors are unchanged. `#2`, `#4`, `#5` and `#6` (used by autoencoders.jsx) all exist.
- Leak check repeated on the body, drawings, labs, programmes and outputs: no practice answer or setup phrase found.
- Re-sweep: 2,076 lab states each at 390/32, 768/32 and 1280/16. Zero issues: no stroke, marker, gridline or fill over a label, no overlaps, no labels outside a drawing, no labels under 12 px. No page overflow, no console errors, no raw TeX or undefined/NaN. The static scans show only the intended fills (route names inside sampler bars, anatomy box text, the 0.0194 label inside the mixture's faint fill).

### Blocking (regression)

- **R1. The new "jump to a best fit" select clips its selected option at 390/32.** With the bike-only preset selected, the label "bike-only fit (reverse KL)" measures 342 px against 303 px of inner width. It shows as "bike-only fit (reverse…" (screenshot `390-32-obj-local.png`). It fits at 768/32 and 1280/16. Fix: shorten the option labels so each fits about 300 px at 390/32 with a 32 px font (for example "bike-only fit"), or let the control wrap. Recheck every option at 390/32.

### Evidence

Scratch folder `C:/Users/ronak/AppData/Local/Temp/claude/ac4861d101058b57/701e4fc4-ad79-4ae0-8fb2-6895880c08a5/scratchpad/closure/gf/`:
- `run2/`: programme reruns.
- `out2/gaps.txt`: control gaps.
- `out2/log-*.txt`, `out2/readouts-*.txt`: sweeps and readouts.
- `out2/code-*.json`: inline-code geometry.
- `out2/anchors.txt`: section anchors.
- `out2/shots/`, `out2/clean/`: screenshots.
- `tools/r2-*.cjs`: the round-2 scripts, including `r2-select.cjs`.

## Closure recheck (round 3)

17 December 2026, independent closure reviewer. Server http://localhost:4795 (dist-review279, build started 15:47:00). The only changed source, GenFoundLabs.jsx (15:46:42), is older than the build. All 29 ledger SHA-256 hashes were recomputed from raw bytes and match.

- **R1 closed.** In the menu, OPTIMA.local.label is now "bike-only fit", matching the section 7 prose.
  - At 390/32 every option fits the menu's 303 px inner width. The widest is "forward-KL best" at 226 px; "bike-only fit" is 170 px. The "(slider values)" option was already seen unclipped at 390/32 in round 2.
  - The options also fit at 768/32 (inner width 471 px) and 1280/16 (inner width 235 px).
- **Presets unchanged from round 2.** Forward prints 0.353/0.979, reverse 0.476/0.483 and bike-only 12.538/0.665, with the same readout sentences.

**Verdict: ACCEPT.**
