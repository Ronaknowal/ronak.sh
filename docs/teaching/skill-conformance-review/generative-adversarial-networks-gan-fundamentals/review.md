# Generative Adversarial Networks (GAN Fundamentals) — review record

## Author record

Revision 1, written and implemented 17 December 2026 (full mode, new lesson). There was no
catalogue blueprint for this topic: **the author drafted one** (purpose, prerequisites, outcomes,
sequence, visual question and lab, practice, misconceptions) from the lesson-authoring skill,
Goodfellow et al. (2014) and current references, and recorded it at the top of
[research.md](research.md). The shared curriculum files and the blueprint index were not edited.
Research record and claim ledger: [research.md](research.md).

### Scope

Fundamentals only, on one running example: 256 invented museum visit durations in hours (128
training, 128 held-out) from a known two-group process (quick visits 0.75 ± 0.15 h, 60%; full tours
2.0 ± 0.3 h, 40%). Sections: 1 a sampler with no density (data, link to the foundation lesson's
three operations and samplers); 2 the two players, the value function and the minimax game, one
sample traced through both networks, the canonical noise-to-data mapping figure, implicit models;
3 the optimal discriminator derived pointwise, the posterior reading, the logit as log density
ratio, a trained discriminator network against D*; 4 −log 4 + 2 JS, checked two ways, the
optimal-discriminator lab, the flat region of JS and vanishing minimax gradients, the scope of
the 2014 convergence result; 5 minimax against non-saturating losses through logit slopes, a
network experiment against a confident discriminator, the Adam caveat, and a deeper branch on
the divergence the non-saturating step descends (Arjovsky and Bottou, Theorem 2.5; 2 KL(m‖p));
6 Algorithm 1 from scratch in NumPy and in PyTorch with a step-for-step bridge; 7 the training
lab over two saved runs (Adam; momentum SGD), flat discriminator ≠ finished generator, mode
collapse introduced briefly and pointed forward; 8 the Dirac game, alternating against
simultaneous updates, its lab and programme; 9 no likelihood: Parzen estimates and their width
dependence, fidelity and coverage, the Fréchet distance and its two-moment blind spot, forward
links to the evaluation-metrics and variants lessons; 10 seven practice tasks; shared endings.

Vocabulary from the foundation lesson (density, likelihood, sampling, latent variable, fidelity
versus coverage, forward/reverse KL) is used as defined there and linked to its sections 1, 3, 4,
5, 6 and 7. The f-divergences lesson's discrete D* and JS derivation (its section 8) is linked,
not repeated. Mini-batches (section 4 of that lesson) is linked for the loop; Linear & Logistic
Regression, Backpropagation and Gradient Descent Variants for cross-entropy, backward passes and
Adam. Spectral Normalization & Gradient Penalty (published) is linked for discriminator
constraints. Planned lessons linked and labelled "(planned)" where named as next steps: GAN
Variants, Mode Collapse & Training Stability, Evaluation Metrics.

Departure from the skill's real-data rule: the caller asked for a tiny dataset created for the
lesson and no downloads; the known process lets every model be compared with the truth (stated
in the lesson and in data-provenance.md).

### Files

- Topic entry `src/learn/data/topics/gan-fundamentals.jsx`; manifest entry added after
  `generative-modelling-density-likelihood-sampling` in `src/learn/data/lesson-manifest.json`.
  No blueprint file added (adding one needs the shared blueprint index).
- Drawings `src/learn/components/lesson-labs/GanFundDrawings.jsx` (7 figures: visits, anatomy
  with a traced sample, noise-to-duration mapping, pointwise discriminator choice, JS flattening,
  generator loss curves and pushes, evaluation panels). Labs `GanFundLabs.jsx` (optimal
  discriminator: mean and spread sliders; training replay: run choice and step slider; Dirac
  game: update rule, learning rate, steps). Primitives `GanFundShared.jsx` (a copy of the
  foundation lesson's primitives with this lesson's colour meanings), styles `ganfund.css`.
- Model `src/learn/data/ganfund-model.js` (mirrors `museum_common.py`, `optimal_discriminator.py`
  and `dirac_game.py`); saved data `src/learn/data/ganfund-data.js` (visits, noise values and
  every 100th step of both runs, generated from the JSON outputs).
- Programmes `public/learn-code/gan-fundamentals/`: `museum_common.py`, `make_visits.py`,
  `optimal_discriminator.py`, `generator_losses.py`, `gan_numpy.py`, `gan_torch.py`,
  `dirac_game.py`, `evaluate_gan.py`, each with a verbatim `.stdout.txt` (the momentum run's
  output is `gan_numpy_momentum.stdout.txt`); `visits.json`, `training.json`,
  `training_momentum.json`, README.md, data-provenance.md.

### Checks run by the author

Evidence folder (scratch): `scratchpad/ganfund/` — `final-checks.txt`, `sweep-*.json`,
`page-*.json`, `readouts-*.txt`, `shots/*.png`, `leakcheck.py`, build logs.

- Programmes run locally with Python 3.12.8, NumPy 2.4.4 and PyTorch 2.6.0 (CPU), offline;
  nothing installed or downloaded. Shown outputs are the unedited stdout of the final runs. A
  final rerun of every NumPy programme reproduced its saved stdout and `visits.json`,
  `training.json`, `training_momentum.json` byte for byte. `gan_torch.py` matches the NumPy
  route to 4.3e-19 after one step and 6.7e-15 after 3000 steps (same starting weights, same
  mini-batches).
- JS model compared with Python (node probe): JS and max V for normal(1.5, 0.5) (0.170972,
  −1.044349), the JS flattening values (0.2600, 0.5712, 0.6759, 0.6931), the JS-best normal
  (JS 0.1398 at 1.34/0.66) and the Dirac distances for both rules at lr 0.1 and 0.5 (all equal to
  the printed values). A −∞ value of max V for generators with almost no tour mass was found in a
  sweep probe and fixed by computing q log(1 − D*) as q log(q/(p + q)) in both the JS model and
  `optimal_discriminator.py` (its stdout unchanged).
- Identity 2 KL(m‖p) = KL(q‖p) − 2 JS checked by expansion; Theorem 2.5 and the minimax
  counterpart checked numerically by finite differences in `generator_losses.py`.
- Every prose, caption and table number traced to a programme output or a probe; practice
  answers recomputed in Python (D* and contributions for task 1; sigmoid/loss/push values for
  task 2; two alternating and two simultaneous Dirac steps from (−0.6, 0.5) for task 3; the
  two-learning-rate run for task 5, printed by a scratch copy of `gan_numpy.py` with only the two
  learning rates changed).
- Own production build `dist-new-ganfund` served on port 7250 (both removed after the checks).
  Playwright + Edge persistent profiles with a real 16 px and 32 px default font at 390, 768 and
  1280 px: page overflow 0, no display maths scrolling (formulas split into left-aligned lines and
  set at 0.96em), no raw TeX, no `undefined`/`NaN`/`Infinity`/`null`, no bare `monospace`, no
  text outside the viewport, no console errors; smallest SVG label 13.4 px (768/32) and 13.6 px
  (390/32, narrow compositions). Mid-word breaks: none in lesson text; the only ones are long
  output file names in the shared file-index descriptions (shared component).
- Lab sweeps at 390/32, 768/32 and 1280/16: optimal-discriminator lab 144 states (mean 0.2–2.8 in
  0.2 steps × spread 0.1–1.0 in 0.1 steps, plus the four corners), training lab every saved step
  of both runs (62 states), Dirac lab 1640 states (both rules × all 20 learning rates × every
  reachable step count). Every state: SVG text inside its drawing, no text–text overlap, no
  sampled stroke, arrowhead, dot or fill inside a label box. Remaining flags: the six box labels
  drawn inside their own boxes in the anatomy figure (intended). Control-to-changed-element gaps
  all under one viewport (largest 632 px at 390/32 against 844).
- Fixes made after looking at screenshots and sweeps: mapping figure axis raised to 3 per hour
  (bars were clipped) and caption rewritten for the decreasing map; pointwise label moved off the
  curves; loss-curve labels moved and their in-plot value labels removed (values in the caption);
  JS-figure "data" label moved off the curve; Dirac lab axis letters moved outside the square,
  the equilibrium label moved to a key below the drawing, the generator label anchored to stay
  inside the drawing, drawing heightened so the axis labels fit.
- Leak check (`leakcheck.py`): every answer and setup phrase searched in the body outside the
  practice, the drawing and lab sources, every programme and output, and the readouts of all swept
  lab states. No setup (river temperatures, logits −4/0/3, Dirac start (−0.6, 0.5), the broken
  PyTorch loop, two learning rates, parcels, bus arrivals) is reachable. Numeric coincidences
  only: “coverage 0.74” appears in the training lab for the Adam run at one step (task 5's answer
  is for a different run), D* readouts can show 0.8 and 0.5 for unrelated generators (task 1's
  setup is not the visit process), and Dirac readouts print θ = −0.506 and ψ = 0.497 in some
  states (task 5's D values, unrelated).
- `npm run check:content` and `npm run check:repository` pass; `node scripts/find-jsx-comma-text.mjs`
  clean on the changed .jsx files; no control bytes in the changed files.

### Learning-experience self-check (author, not independent)

Opening present (summary, prerequisites, first-pass route). Each lab has its question in the
sentence before it, controls under its drawing, a live readout, and no prediction feature. Fixture
checks: the optimal lab's default shows D* high over the quick group and low in the gap; the
copy-one-group setting shows the 0.375/1 contrast described; the training lab's Adam run shows
the flat-discriminator-with-falling-coverage contrast and the momentum run the collapse; the Dirac
lab shows cycling (alternating) against spiralling (simultaneous), with a null case at 0 steps.
Cautions have one home each: conditions of the JS identity (end of section 4), the non-saturating
caveats (section 5), loss curves are not progress (section 7), Parzen width (section 9). The same
result by two routes is stated: max V by integral and by −log 4 + 2 JS; NumPy and PyTorch steps;
Theorem 2.5 and the d2l 2 KL(m‖p) form.

### Open items for the reviewer

- The shared file-index component breaks long `.stdout.txt` names mid-word at 390/32 (shared
  component; not changed here).
- The anatomy trace is taken at step 300, when D is near 1/2 for both samples; it is honest but
  less vivid than an early-training trace. Consider whether that serves the first picture.
- The momentum run is used to introduce mode collapse; it is one seed and one setting, presented
  as an illustration, with the full treatment left to the planned stability lesson.
- `ganfund-data.js` is about 110 kB (two runs × 31 snapshots); it loads only with this lesson.
- No blueprint file was added under `src/learn/data/curriculum/blueprints/` (the shared index would
  need editing); the drafted blueprint lives in research.md. The catalogue still marks the topic
  `individual-design-required` until a coordinator registers a blueprint.

## Closure (round 1, 17 December 2026)

Independent closure reviewer. Server http://localhost:4796 serving `dist-review277` (build started 15:14:13). Every topic source, the manifest and the foundation lesson are older than the build start (latest: `gan-fundamentals.jsx` and `GanFundDrawings.jsx` 15:04:51; `training*.json`, `visits.json` 15:12, byte-identical to my reruns). All 28 raw-byte SHA-256 hashes in `ledger-row-proposal.json` recomputed: all match. Evidence: `scratchpad/closure/ganfund/` (`run/`, `p5/`, `sat/`, `adamprobe/`, `probe.json`, `cross.txt`, `sweep-run.txt`, `sweep/states-*.json`, `sweep/shots/*.png`, `gaps.txt`, `papers/*.txt`).

**Verdict: NOT ACCEPTED — 5 blocking defects (B1–B5), minors M1–M12.**

### What was checked and holds

- Programmes rerun offline (HF offline variables set; nothing loads weights) in a scratch copy with Python 3.12.8, NumPy 2.4.4, PyTorch 2.6.0: `make_visits`, `optimal_discriminator`, `generator_losses`, `dirac_game`, `gan_numpy` (Adam and `--optimizer momentum`), `evaluate_gan`, `gan_torch` all reproduce their `.stdout.txt` byte for byte; `visits.json`, `training.json`, `training_momentum.json` identical.
- Maths against the papers (Goodfellow 2014, Arjovsky–Bottou 2017, Mescheder 2018 and Heusel 2017 full text read; d2l and the Google page read; the 2016 tutorial read via HTML, with §5.1.1/§5.2 only from a summary): value function (eq. 1), pointwise D* = p/(p+q) (Prop. 1), −log 4 + KL(p‖m) + KL(q‖m) = −log 4 + 2 JS (eqs. 5–6; −1.044349 both ways), JS ≤ log 2 and its flat region (slopes 1.5566 / 0.0007 / 0.0000), Prop. 2's conditions and the parametric caveat, Theorems 2.1/2.2/2.4/2.5 (2.5's form and sign match the lesson), 2 KL(m‖p) = KL(q‖p) − 2 JS (expanded by hand; d2l §16.1.3.2 states 2 KL(m‖p)), minimax slope −D and non-saturating D − 1, 0.0929 vs 14.4193 (155×), Dirac-GAN (Definition 2.1; Lemma 2.4 simultaneous norm increases for every h; Lemma 2.5 alternating on the unit circle for α ≤ 2), FID eq. 6, last pooling layer, 50,000 images, IS uses no real statistics, Parzen remark, Helvetica scenario, k = 1 and momentum in Algorithm 1's caption, TF-GAN `modified_generator_loss`.
- Adam claim: with the confident-discriminator setup of `generator_losses.py` part 3 and Adam (lr 2e-3) on the generator, the first 10 steps move the samples 3.25 → 3.07 (minimax) and 3.08 (non-saturating): the 155× gradient-size gap is indeed hidden by Adam. `gan_numpy.py --saturating` also trains (coverage 0.55 at 3000).
- NumPy vs PyTorch: same mini-batch order and start; gaps 4.3e-19 → 6.7e-15 reproduced.
- Dirac dynamics: alternating stays near 1 (max 1.1089 over 1000 steps), simultaneous grows (5.1372 at lr 0.5); JS model `diracPath` matches Python to 3e-14; spiral direction in the lab matches the update signs.
- Parzen ranking flip (−0.551 vs −0.922 at 0.2 h; −2.456 vs −0.939 at 0.05 h) and the single normal's Fréchet 0.0019 beating the visit process (0.0050) reproduced.
- JS models: `gameAgainstNormal` and `jsNormals` match Python to 5e-15 over 25 (mean, sd) pairs and 7 shifts; `ganfund-data.js` equals the JSON every 100th step (samples and D rounded to 3 decimals, first 200 samples, every 2nd D grid point).
- Practice: all seven recomputed (task 3 by hand-coded updates: 0.7813/0.7821/0.7838/0.7867; task 5 by running the edited `gan_numpy.py`: 0.44, 1.00, 0.74, 0.506, 0.497, trace 0.75 0.93 0.93 0.75 0.80 0.74). Leak search of every answer and setup phrase in body, captions, drawing and lab sources, README, provenance, programmes and outputs, and all 1983 swept readouts per width: no leak except M7.
- Vocabulary matches the foundation lesson (sampler, latent variable, fidelity = precision, coverage = recall with k = 3, reverse KL = KL(q‖p)); all six foundation anchors, the f-divergences §8 anchor and the mini-batches §4 anchor resolve on the server; the planned lessons resolve to their catalogue pages and are labelled planned. Mode collapse is one paragraph plus a forward link. Manifest entry and generated navigation (GANs, intermediate, published, prerequisites as blueprint) present.
- Drafted blueprint: complete against the skill's fields and faithful to the sources; accepted as the blueprint.
- Rendering (real 32 px Edge profile at 390/844 and 768/1024, 16 px at 1280/900): page and drawings never scroll sideways (0 scroller states), no console errors, smallest SVG label 13.6 px (390/32) and 13.4 px (768/32), no `undefined/NaN/Infinity/null` in any readout, no mid-word breaks (only hyphen breaks), CSS braces balanced (38/38), tables styled at 1280/16. Lab sweep 1983 states per width: optimal lab 270 grid + 8 edge states, training lab every saved step of both runs, Dirac lab both rules × 20 rates × 41 step counts. Control-to-change gaps all under one viewport (largest 632 px at 390/32). JSX comma scan clean; process-word scan clean.

### Blocking defects

- **B1 — momentum-run prose is wrong for the states the lab shows** (topic §7, paragraph beginning "Now switch to the momentum run"). "Coverage stays at 0.13 or below" from step 1000: the saved run (and the lab) reads 0.21 at 1100, 0.26 at 1200, 0.29 at 1300, 0.18 at 1400, **0.43 at 2300**, 0.22 at 2600. "All 400 samples sit in a band about a quarter of an hour wide": the full widths from step 1000 are 0.04–0.74 h (0.74 at 1100, 0.62 at 2500, 0.44 at 2000). Required fix: restate from the saved snapshots (e.g. "coverage stays below 0.45 and is mostly under 0.15; the band is usually under half an hour wide") or quote only the 500-step values and say so.
- **B2 — the Adam run's step-3000 failure is misdescribed** (§7 "At step 3000 the quick group is too narrow, so 43% of held-out visits have no sample near them"; §9 "the too-narrow quick group seen in section 7"). The 128 measured samples span only 0.722–2.093 h: of the 55 uncovered held-out visits, 38 are short visits below 0.72 h and **17 are tours above 2.10 h**; the mapping figure and the evaluation panel show the tours squeezed into a spike at 2.0–2.1 h. Required fix: say both groups are cut off (nothing below 0.72 h or above 2.09 h) in §7 and §9.
- **B3 — training-lab readout contradicts the text for the same run and step.** The lab computes "Share of samples longer than 1.3 h" on the 200 shipped samples (0.47 at Adam step 3000, the default state; differs from the 400-sample value at 57 of 62 states), while §6, §9 table and the stdout say 0.45 for the same run; fidelity and coverage in the same sentence are on the first 128 samples. Required fix: ship the 400-sample tour share per snapshot (or compute fidelity/coverage/tours on one stated base) and name the base in the readout.
- **B4 — Dirac lab label collision at 768/32 and 1280/16.** "generator θ = …" overlaps the panel title "path of (θ, ψ) from the start (1, 0)" by 4 px in the **default state** and in 1252 of 1641 states at 768/32 (1257 at 1280/16); `1280-16-fig8.png`. Clean at 390/32. Required fix: move the path title or the generator label so they cannot meet (e.g. raise `py0` or put the title below the square).
- **B5 — lines through labels** (item 16; every width): visits figure, "quick visits"/"full tours" sit on the density grid lines at 2 and 1 (`svg-768-visits.png`); loss-curves figure, "non-saturating: 1 − D" sits on the grid line at 1 (`svg-768-loss-curves.png`); training lab, the "← n below 0 h" / "n above 3 h →" overflow labels sit on the grid line at 3 (Adam 500, 600; momentum 100; `390-32-train-momentum-100.png`); evaluation figure, the axis title "visit duration (hours)" overlaps the "2" and "3" tick labels at 768/32 and 1280/16 (`1280-16-fig9.png`). The text halo hides part of the line but does not remove the crossing. Required fix: move each label clear of grid lines and tick text.

### Minors

- M1 Anatomy figure at step 300 (D = 0.477 vs 0.512): honest and correctly captioned, but the first picture of the game shows a discriminator that cannot tell real from fake, before the learner has seen what a working discriminator does. The Adam run never has a confident D, so consider tracing the confident-discriminator setup of `generator_losses.py` (D(G(z)) ≈ 0.005) for the first picture, or add one sentence on what the scores look like when D is winning. Not blocking.
- M2 §6 presents the three steps as Algorithm 1 but step 3 uses the non-saturating loss; Algorithm 1 itself descends log(1 − D(G(z))). Say the swap is the one §3 of the paper recommends.
- M3 §5 "in trial runs on this data, Adam trained the generator with either loss": point to `python gan_numpy.py --saturating` (reproducible, coverage 0.55 at 3000) instead of unshown trial runs.
- M4 §7 "saved its generator and discriminator every 100 steps": the JSON saves every 50 (README says 50); the lab shows every 100th.
- M5 `data-provenance.md`: "the first 200 noise values are saved too, under z" — `training.json` saves all 400 (only `ganfund-data.js` keeps 200).
- M6 Opening: "The museum logged 256 real visits" before §1 says the data were made for the lesson; add "(simulated, see section 1)" so the invented data are labelled from the first mention.
- M7 Practice 2's logit-0 case equals the D = 0.5 row of the §5 slopes table (both losses and slopes); one of three cases is readable from the body. Consider logit 1 instead of 0.
- M8 Evaluation figure clips the momentum panel's bars at 3.2 per hour without marking it, and has no density axis.
- M9 Readouts print "Fidelity 1" / "coverage 1" / "D* … 1" where the rest of the page prints 1.00; use fixed decimals.
- M10 Dirac lab: when |θ| > 3 the generator dot is pinned at the right edge while its label states the true value; mark the clamp (e.g. an arrow) as the path square does.
- M11 §4 "Training runs neither condition" → "Training meets neither condition".
- M12 Mapping figure: arrowheads end about 5 px below "generated duration x = G(z), hours" at 768/1280; not a crossing, but tight.

## Corrections (after closure round 1)

Author, 17 December 2026. Section anchors unchanged. Evidence: `scratchpad/ganfund/r1-sweep-*.json`,
`r1-page-*.json`, `shots/*.png` (390/32, 768/32, 1280/16), `leakcheck.py` output.

- **B1** §7 momentum paragraph restated from the saved snapshots: the band still quoted at steps
  1000, 1500 and 3000; over the 21 lab steps from 1000 to 3000 it is 0.04–0.74 h wide (median
  0.36) and coverage is below 0.15 at 15 of them, never above 0.43 (step 2300). These figures are
  now printed by new last lines of `evaluate_gan.py` (stdout regenerated; earlier lines unchanged).
- **B2** §7 and §9 now say both groups are cut off: samples span 0.72–2.09 h, tours squeezed into a
  spike just below 2.1 h; of 55 uncovered held-out visits, 38 are quick visits (longest 0.717 h) and
  17 are tours (shortest 2.103 h). Printed by `evaluate_gan.py`.
- **B3** `ganfund-data.js` now ships, per snapshot, the tour share and the counts below 0 h / above
  3 h computed on all 400 samples. The readout says "Of all 400 samples, the share longer than 1.3 h
  is …" (0.45 at Adam step 3000, matching §6, §9 and the stdout) and "Fidelity … and coverage …,
  from the first 128 samples against the 128 held-out visits"; the key says the histogram shows 200
  of the 400. Provenance describes the same bases.
- **B4** Dirac lab: path square and its title moved 30 drawing units lower (drawing 680/740 tall),
  so the generator label and the title cannot meet; sweeps of all 1640 states at 390/32, 768/32 and
  1280/16 show no overlap.
- **B5** visits figure labels moved between grid lines; "non-saturating: 1 − D" moved below the
  grid line at 1; the training lab's in-plot overflow labels removed and the counts moved into the
  readout ("n lie below 0 h and m above 3 h, outside the plot"); evaluation axis title moved below
  the tick labels (drawing 410/790 tall). The sweep tool no longer ignores grid lines; all sweeps
  are clean except the anatomy box labels inside their own boxes (intended).
- **M1** sentence added after the anatomy walk-through: a winning discriminator gives
  D(G(z)) = 0.005 on average (section 5's experiment). **M2** paragraph added after the three steps:
  step 3 follows the paper's section 3 swap, not Algorithm 1 as printed. **M3** "trial runs"
  replaced by `python gan_numpy.py --saturating` (coverage 0.55 at step 3000, rerun). **M4** "every 50
  steps; the lab shows every 100th". **M5** provenance: all 400 noise values saved. **M6** opening
  labels the visits as simulated. **M7** practice 2 now uses logit 1 (D = 0.7311; −1.3133, push
  0.7311; 0.3133, push 0.2689); not present in the body, programmes or any swept readout.
  **M8** evaluation panels have a 0/3 density scale and grid line; cut bars are marked with a
  triangle; caption explains. **M9** all lab readouts use fixed decimals (1.00, 0.860 …), with
  significant digits for tiny nonzero values. **M10** a triangle marks the generator dot when
  |θ| > 3. **M11** "meets neither condition". **M12** mapping arrowheads end 20 units below the axis
  title.
- Rechecked: `npm run check:content` passes; `find-jsx-comma-text` clean; page checks at 1280/16,
  768/32, 390/32 (overflow 0, no scrolling maths, no bare monospace, smallest label 13.4 px, no
  console errors); lab sweeps at the same widths (144 + 62 + 1640 states, control gaps ≤ 632/844);
  leak check rerun (coincidences only, as in round 1). Hashes and completedAt regenerated in
  `ledger-row-proposal.json`. Server on 7250 stopped; `dist-new-ganfund` deleted.

## Closure recheck (round 2, 17 December 2026)

Independent closure reviewer; recheck scope (listed items and regressions). Server http://localhost:4795, `dist-review280` (build started 16:23:35); every topic source is older (latest 15:48:16). All 28 SHA-256 hashes in `ledger-row-proposal.json` recomputed: all match. Evidence: `scratchpad/closure/ganfund/r2/`, `probe2.json`, `sweep2-run.txt`, `sweep2/states-*.json`, `sweep2/shots/*.png`.

**Verdict: ACCEPT.**

- Programmes: `evaluate_gan.py` rerun offline in a scratch copy reproduces its new stdout byte for byte (earlier lines unchanged; two new last lines). `gan_numpy.py --saturating` reproduces coverage 0.55 at step 3000 and its other lines as in round 1.
- B1 closed: from the snapshots, momentum steps 1000–3000 (21 lab steps) have widths 0.04–0.74 h, median 0.36, coverage < 0.15 at 15 steps, maximum 0.43 at 2300; matches §7 and the printed line.
- B2 closed: 128 measured samples span 0.72–2.09 h; 55 uncovered = 38 quick (longest 0.717) + 17 tours (shortest 2.103); §7 and §9 now say both groups are cut off.
- B3 closed: `ganfund-data.js` tour share and below/above counts equal the 400-sample values at all 62 snapshots; the rendered readout at all 62 training states matches the snapshots (tours, D loss, fidelity, coverage, outside-range counts), 0.45 at Adam step 3000 as in §6/§9; bases are named.
- B4 closed: Dirac lab 1641 states at 390/32, 768/32 and 1280/16: no overlap, no crossing.
- B5 closed: whole-page static scan (grid lines included) 0 crossings at all three widths; lab sweeps (1983 states per width) 0 crossings; screenshots of the visits, loss-curves, evaluation, mapping and training figures confirm.
- Minors M1–M12: each checked in source and on the page; all fixed (M7: practice 2 uses logit 1, values 0.7311 / −1.3133 / 0.3133 / 0.2689 recomputed; they occur only in the practice, not in body, programmes, outputs or any swept readout).
- Regressions: none found. No scrolling, no console errors, smallest label 13.4 px, no bad readout tokens, JSX comma scan clean, process-word scan clean.
