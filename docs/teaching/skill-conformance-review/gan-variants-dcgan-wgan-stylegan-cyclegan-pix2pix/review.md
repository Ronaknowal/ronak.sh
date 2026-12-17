# GAN Variants (DCGAN, WGAN, StyleGAN, CycleGAN, Pix2Pix) — review record

## Author record

Revision 1, written and implemented 17 December 2026 (full mode, new lesson). There was no
catalogue blueprint for this topic: **the author drafted one** (purpose, prerequisites, outcomes,
sequence, visual question and lab, practice, misconceptions) from the lesson-authoring skill and
the six primary papers, and recorded it at the top of [research.md](research.md). The shared
curriculum files and the blueprint index were not edited. Research record, coverage map,
design decisions (including experiments that did not work) and claim ledger:
[research.md](research.md).

### Scope

Organised around the problem each variant fixes, on two data sets: the fundamentals lesson's
256 museum visit durations (copied file) and scikit-learn's 8×8 digits (real, shipped with the
library). Sections: 1 five open problems of the basic GAN → five variants (table); 2 WGAN:
transport picture, W1 definition and CDF-area formula, earth-mover lab (W1 against JS as a
narrow generator moves; the best critic and the share of samples pushed each way), samples by
sorting, the CDF formula and SciPy, the Kantorovich–Rubinstein duality, the best critic f*
derived on a line (valley at 1.327 h, 60.6% pushed left), a trained critic against f*;
3 Lipschitz critics: weight clipping (paper's settings and criticism) against WGAN-GP (eq. 3,
λ = 10, interpolates, no critic batch norm, two-sided), ring-of-eight-spots lab with four saved
critics (slopes, weights at ±c, score surface), the √(π/2) bound check, link to Spectral
Normalization & Gradient Penalty §5 for mechanics, forward link to Mode Collapse & Training
Stability; 4 DCGAN: digits and the digit reader, the guidelines, architecture drawing,
transposed convolution as a scatter (traced; NumPy against PyTorch), batch-norm experiment
(3 seeds each: coverage 0.82–0.86 with, 0.00 without), snapshots figure, noise-walk lab running
the trained generator in the page; 5 StyleGAN: architecture drawing, AdaIN traced (NumPy against
`instance_norm`), the disentanglement sketch (after figure 6, labelled as a sketch), style
mixing, a small style-based generator trained with WGAN-GP (coverage 0.14, mixing test 90% /
56% / 20% from A), mixing lab running the generator in the page; 6 pix2pix: conditional GANs,
why per-pixel losses average (three-stroke example), objective, U-Net and PatchGAN drawing
(receptive field checked by a gradient probe), five-objective ablation, lab over saved
completions; 7 CycleGAN: architecture drawing, cycle loss, three set-ups (permutation with
fully connected generators; thickening that works; hidden information with convolutional
generators on the quarter turn), lab over the five runs, limitations; 8 comparison table;
9 eight practice tasks; shared endings.

### Files

- Topic `src/learn/data/topics/gan-variants.jsx`; manifest entry added after GAN Fundamentals in
  `src/learn/data/lesson-manifest.json` (no blueprint file: adding one needs the shared index).
- Drawings `src/learn/components/lesson-labs/GanVarDrawings.jsx` (12 figures), labs
  `GanVarLabs.jsx` (6 labs), primitives `GanVarShared.jsx` (copied from the fundamentals
  lesson's primitives, with this lesson's colour meanings and a Pixels component), styles
  `ganvar.css` (a renamed copy of the fundamentals lesson's).
- Models `src/learn/data/ganvar-model.js` (exact W1, JS and f*; the DCGAN and style generators);
  saved data `src/learn/data/ganvar-data.js` (copies of the programmes' JSON outputs and twenty
  training digits, built by a scratch script from the JSON files).
- Programmes `public/learn-code/gan-variants/`: `variants_common.py`, `earth_mover.py`,
  `wgan_critics.py`, `building_blocks.py`, `dcgan_digits.py`, `style_digits.py`,
  `pix2pix_digits.py`, `cyclegan_digits.py`, their `.stdout.txt`, the JSON outputs,
  `visits.json`, `README.md`, `data-provenance.md`.
- Leak check `leakcheck.py` in this folder.

### Checks run by the author (not independent review)

- Every programme run locally (Python 3.12.8, NumPy 2.4.4, SciPy 1.16.2, scikit-learn 1.7.2,
  PyTorch 2.6.0, CPU, one thread, offline); shown outputs are verbatim. `wgan_critics.py` and
  `style_digits.py` were rerun after small output changes (centred critic scores; extra
  crossover lines): earlier printed lines and `style.json` were byte-identical.
- JavaScript models against Python: W1/JS/f* match `earth_mover.py` (0.53376 vs 0.5338; JS
  0.61182 vs 0.6118; f*(0.75) 0.55, f*(2.0) 0.648); DCGAN generator max difference 0.0009 and
  style generator 0.022 on the 0..16 pixel scale against the saved PyTorch `check` outputs.
- Every prose number was taken from the stdout files; practice answers recomputed with scripts
  (uniform JS 0.3466; transposed-convolution stamp; AdaIN; the moved generator at 1.18 h).
- Production build `dist-new-ganvar`, served on port 7251. Browser checks with Edge persistent
  profiles at 16 px and a real 32 px default font, 390/768/1280 px (scratch scripts
  `check.cjs`, `sweep.cjs`, and copies of the closure tools `labelcheck.cjs`, `ctrlgap2.cjs`,
  `textclip.cjs`, `wordbreak.cjs`): no console errors, no page overflow, no scrolling display
  maths at 390/32 after splitting every display into short aligned lines, smallest drawing
  label 13.4 px (all drawings switch to their narrow composition at 390/32), no text outside
  the viewport, every lab swept over a grid of all choices × slider steps (519 states at each
  of 1280/16, 390/32, 768/32: no marks outside the drawing, no label overlaps, no bad
  readouts), control-to-drawing gaps at most 0.19 viewport heights, no clipped text.
  Final results are in the Final browser pass below.
- Leak check (`python -B leakcheck.py <sweep readouts>`): every practice answer and setup
  phrase searched in the body, drawing/lab sources, programmes, outputs, JSON and all swept lab
  readouts. Remaining hits are digit substrings inside weight and score arrays of `style.json`
  and `critics.json` (not readable as answers). Practice 2 and 8 were changed during authoring
  to avoid numbers that coincided with body values (1.75; 1.42 in a lab readout).
- Rendered-text scan: no raw `^ { } \`, `undefined`, `NaN`, `Infinity`, `null`; the only `_`
  is in programme file names; process words scanned and two subject uses reworded.
- Looked at every drawing and lab at 1280/16 and 390/32 (and key states: ring critics, walk,
  mix, pix2pix, cycle runs); fixed label/stroke crossings, a crowded push-arrow row, caption
  left/right wording for stacked panels, and spacing in the architecture drawings.

### Known limits for the reviewer

- The tiny style-based generator covers the digits less well than the DCGAN (0.14 against
  0.84); the lesson says so. Its non-saturating version was not usable (research.md).
- CycleGAN and pix2pix results are single seeds; DCGAN has three seeds per arm.
- En-dash compounds (Jensen–Shannon, Kantorovich–Rubinstein) and hyphenated words may break at
  the dash at 390/32; no break inside a letter run was found.
- The lesson links the parallel Mode Collapse & Training Stability lesson by its id only and
  makes no claim about its content.
- `ganvar-data.js` is about 495 kB (mostly the two generators' weights), loaded only with this
  lesson.

### Final browser pass (build `dist-new-ganvar`, port 7251, 17 December 2026)

- `check.cjs` at 16 px and 32 px, 390/768/1280: 0 console errors, 0 page overflow, 0 scrolling
  display maths, 0 text outside the viewport, smallest drawing label 13.4 px (768/32), 13.6 px
  (390, narrow compositions), 14–14.8 px (1280). Rendered-text scan clean apart from programme
  file names containing `_`.
- `sweep.cjs` 32 px at 390: 519 lab states, 0 problems, 0 errors (also clean earlier at 1280/16
  and 768/32).
- `labelcheck.cjs` at 390/768/1280 (32 px): 0 issues in drawings and labs.
- `ctrlgap2.cjs` at 390 and 1280: largest gap 0.19 viewport heights (ring lab).
- `textclip.cjs` at 390/768/1280: no clipped words.
- `wordbreak.cjs` over all lab states: remaining hits are breaks at hyphens or en dashes in
  compound words and the rotated "slant" label of the sketch (a false positive of the
  character-row test); no break inside a letter run.

## Closure (round 1, 17 December 2026)

Independent closure review of revision 1 (new lesson, no earlier review). Build `dist-review282`
on http://localhost:4796, build started 18:50:04. Every topic source is older than the build
start (latest: topic 18:47, labs 18:31, drawings 18:18, data 17:59, model 17:57, css 16:20,
programmes ≤ 17:58, manifest 17:52). The shared `LessonFlow.jsx` has mtime 18:50:05 but no diff
against HEAD (touched, unchanged), so it does not affect this build.

**Verdict: not accepted. Three blocking defects (B1–B3), all wording or number fixes; no
re-run of any programme is needed.**

### Blocking

- **B1. Single-run results are not stated (sections 5, 6, 7).** The pix2pix ablation, the five
  CycleGAN runs and the style-based generator are each one training run with seed 0
  (`train_objective(..., seed=0)`, `train_cyclegan(..., seed=0)`, `torch.manual_seed(0)` in
  `style_digits.py`). The lesson says the DCGAN has three seeds per arm but never says the other
  three experiments are single runs, and it draws comparisons from small gaps: L1 77% vs
  L1 + cGAN 75% vs L1 + GAN 77%; grey share 23.0% vs 20.6%; run B 89% → 93% and 0.157 → 0.093
  with λ = 10; mixing 90% / 56% / 20%. Required fix: say plainly, once in each of sections 5, 6
  and 7 (and in the table labels or the sentence before each table), that every row is one
  training run with one seed, so differences of a few points may not repeat; word the
  comparisons as "in this run" (for example "L1 + cGAN kept L1's error with sharper strokes in
  this run", "here the cycle loss lowered the error from 0.157 to 0.093"). Claims attributed to
  the papers can stay as they are.
- **B2. "as B's digit never" overclaims (section 5, the paragraph after `style_digits.py`).**
  The programme prints "as B's digit 0.00" at two decimals, which only says fewer than 0.5% of
  the 441 pairs (at most 2). Rebuilding the generator from the saved `style.json` weights (max
  pixel difference 0.022 of 16 from PyTorch) and rerunning the test gives A 395 / 441 (0.90)
  and B **2 / 441**. Required fix: "and as B's digit almost never (under 1%)" or equivalent; or
  print counts in the programme and quote them. Keep the existing caveats (coverage 0.14,
  "a working model of the mechanism, not of StyleGAN's quality").
- **B3. Two table cells are double-rounded and disagree with the labs.**
  - Ring table (`RING`, row "clip c = 0.001", column "Score follows spots"): 0.27. The stored
    correlation is 0.26489 (printed 0.265, then rounded again); the ring lab readout shows
    0.26. Fix: 0.26.
  - CycleGAN table (`CYCLE`, row C, "Digit kept"): 14%. The stored share is 0.13468 (40 of 297,
    printed 0.135); the cycle lab readout shows 13%. Fix: 13%.
  Every other table and prose value was rechecked against the full-precision JSON and is
  rounded correctly.

### Minor

1. Row/column convention: section 4 counts from 1 ("the 1.5 in row 2, column 2", and the
   PatchGAN caption "row 2, column 3"), practice 4 counts from 0 ("the 3 at row 0, column 1",
   "row 1, column 2 is 3.25"). Both are internally right; pick one convention or say "counting
   from 0" in practice 4.
2. "learned strengths are between 0.002 and 0.005": the printed per-layer means are 0.0023 to
   0.0052. Say "about 0.002 to 0.005".
3. "The WGAN paper calls f the critic rather than a discriminator, because it outputs an
   unbounded score": the paper names it the critic but does not give that reason. Reword so the
   reason is the lesson's ("Unlike a discriminator, it outputs an unbounded score…").
4. Earth-mover readout prints "0%" for the share pushed one way in 270 of 443 swept states.
   Where the share is exactly zero this is right; consider "under 1%" when it is positive but
   rounds to 0 (the drawing already hides that arrow below 0.5%).
5. DCGAN "in roughly even numbers": seed 0 produces between 13 and 51 of each digit. "though
   not in equal numbers" would be safer.
6. README run time for `wgan_critics.py` says about 4 minutes; it ran in 47 s here.
7. Cosmetic: the ring lab's score map shows a visible lattice of seams (overlapping cells with
   partial opacity) at 390 and 1280; the walk, mix and pix2pix drawings leave a large empty
   band below the images at 390/32 (viewBox taller than its content). Not label crossings.
8. `building_blocks.py` docstring opens "The new operations of the GAN variants"; subject sense,
   but "The operations the GAN variants add" avoids the process-word list.

### What was checked

- **Content against the papers.** W1 as the area between CDFs and its slope 1 against JS
  flattening at log 2 (earth_mover.py part 1; slope 1.53e-3 at 3.5 h, 6.2e-9 at 4.5 h);
  Kantorovich–Rubinstein (WGAN eq. 2), the integration by parts, f*′ = sign(F_q − F_p), the
  valley at 1.327 h, 60.6% / 60.5%, gap = W1 = 0.5338. WGAN: eq. 1, example 1, c = 0.01,
  n_critic = 5, RMSProp 5e-5, the "clearly terrible" quote, Adam instability, no observed
  collapse. WGAN-GP: Proposition 1, eq. 3, λ = 10, Adam 1e-4 (0, 0.9), no critic batch norm
  with layer norm suggested, two-sided, figure 1 set-up (real plus unit noise) and figure 1b
  weights at the limits; the √(π/2) = 1.2533 bound and the 1.38 > 1.25 argument. DCGAN
  guidelines, init 0.02, Adam 2e-4 β1 0.5, LeakyReLU 0.2, batch norm preventing collapse to a
  single point, latent walk (6.1); transposed-convolution trace and output-size formula
  recomputed. StyleGAN: AdaIN eq. 1 (trace recomputed), mapping network, constant input, noise
  B, mixing 90%, coarse/middle/fine effects, figure 6 argument with PPL and separability,
  WGAN-GP / R1 losses. pix2pix: eqs. 1–4, λ = 100, halved D objective, dropout noise, L1 median
  vs L2 mean (6.40 vs 7.68 recomputed), U-Net skips, 70 × 70 PatchGAN, 5 × 5 receptive field,
  unconditional collapse. CycleGAN: eq. 2, λ = 10, least squares, Johnson generators,
  under-determined mapping, tree/building label permutation, geometric failures; Chu et al.
  steganography (abstract). All match; only minor 3 is attribution wording.
- **Results honesty.** DCGAN three seeds per arm, BN 0.82–0.86 coverage vs 0 without (all six
  rows checked). Style generator: coverage 0.14 and WGAN-GP loss stated plainly; overclaim B2.
  pix2pix / CycleGAN single-seed not stated: B1.
- **Programme reruns (offline, Python 3.12.8, NumPy 2.4.4, SciPy 1.16.2, scikit-learn 1.7.2,
  PyTorch 2.6.0, in a scratch copy):** all seven programmes rerun: `earth_mover.py`,
  `building_blocks.py`, `wgan_critics.py`, `pix2pix_digits.py`, `cyclegan_digits.py`,
  `style_digits.py`, `dcgan_digits.py`. Every stdout and every JSON output is byte-identical to
  the shipped files. No programme downloads or loads pretrained weights.
- **In-page models against Python** (node, importing `ganvar-model.js` and `ganvar-data.js`):
  W1 / JS at μ = 1.3, 2.0, 2.5, 3.0, 3.5, 4.5 equal the printed values to 4 decimals; share
  0.6064, f*(0.75) 0.5500, f*(2.0) 0.6480, turn at 1.327. DCGAN generator max difference
  0.00092 and style generator 0.02172 (0..16 scale) against the saved PyTorch `check` outputs
  (within 0.001 and 0.022). Walk-lab largest step 1.440 across the six pairs (prose 1.44).
  `ganvar-data.js` equals the five JSON files exactly.
- **Practice.** All eight answers recomputed (uniform JS 0.3466; package-weight W1 1.5 and turn
  at 2; transposed-convolution output; AdaIN −5.243 / 3.243; moved generator 1.211, 0.6019,
  0.430, 0.760, 0.4936, JS 0.5526). Leak check (`leakcheck.py` plus 525 swept readouts at
  390/32): only digit substrings inside weight arrays and one lab readout "JS = 0.4301" (a
  different quantity from practice 8's f*(0.75) = 0.430); practice 8's 1.18 h / 0.12 h is not on
  the lab's 0.05 grid; no other practice input is reachable in any lab. No leak.
- **Data provenance.** sklearn `load_digits().DESCR` checked: copy of the UCI optical digits test
  set, 13 writers of 43, 32×32 bitmaps counted in 4×4 blocks, Alpaydin 1998. `visits.json` is
  byte-identical to the fundamentals lesson's file.
- **Links and wiring.** All 13 distinct `/learn/` links load the right lesson; the four section
  anchors (fundamentals §4 and §6, SNGP §5, convolution §9) exist. Manifest entry present;
  navigation order 236 fundamentals → 237 this lesson → 238 Mode Collapse; the evaluation-metrics
  link is to a planned page and is called "planned". Stability is linked, not taught.
- **Rendering (item 16).** Tools from `item16-rendering/tools/` run from
  `scratchpad/closure/ganvar/` with real Edge profiles (default_font_size 32 / 16, html computes
  to 32px / 16px). `cross.cjs` (all SVG lines, grid lines, paths, markers and fills against every
  label) at 390/32, 768/32, 1280/16: 0 crossings, 0 inner scrollers. `labcross-real.cjs`
  (patched to write the 32 px preference, add 768/32 and sweep every slider step): 6 labs,
  236 states per width, 0 issues. `rule4.cjs`: R2 = R3 = R3box = R4 = 0 at all widths. Own
  sweep (`check.cjs`): earth-mover lab every μ step × spread {0.05, 0.1, 0.3, 0.6, 1}, ring
  4 critics, walk 6 pairs × ends, mix all 64 combinations, pix2pix 5 objectives × examples 1 and
  12, cycle 5 runs; no NaN / undefined / null / Infinity in any readout. Direct load and after
  mount: no page overflow at any width, 0 console errors, no raw TeX (only `_` in code file
  names). Smallest drawing label 13.6 px (390/32, all 18 drawings in narrow composition),
  13.4 px (768/32), 14 px (1280/16). Control-to-target gaps at most 511 px (mix lab, 390/32),
  under one viewport at every width. CSS braces balanced (38/38). Tables render as cards at
  narrow widths, no sideways scroll. Screenshots looked at for every figure and the key lab
  states at all three widths (including μ at 0.2 and 5 with spread 0.05 and 1, all ring
  critics, run C, GAN objective at example 12): no line, marker or fill through a label;
  stacked-panel captions use upper/lower; style-architecture "left/right column" stays side by
  side at 390.
- **Ledger.** All 30 raw-byte SHA-256 hashes in `ledger-row-proposal.json` recomputed: match.

Evidence: `C:/Users/ronak/AppData/Local/Temp/claude/ac4861d101058b57/701e4fc4-ad79-4ae0-8fb2-6895880c08a5/scratchpad/closure/ganvar/`
(`cross.out`, `labcross.out`, `r4/results.jsonl`, `check-report-*.json`, `readouts-*.json`,
`shots/`, `rerun/`, `jscheck.mjs`, `rerun/never.py`).

Later rounds may block only on B1–B3, regressions, or something plainly wrong for a learner.

## Corrections (after closure round 1)

### Blocking

- **B1.** Sections 5, 6 and 7 now each state that the results are one training run with one seed (seed 0), and that differences of a few points might not repeat with another seed: §5 in the paragraph before the style programme's results, §6 in the sentence before the table and in the table label ("one training run (seed 0) each"), §7 the same. The comparisons are now worded for this run: "In this run, L1 alone has the lowest pixel error"; "L1 + cGAN kept L1's error (0.182) with sharper strokes (20.6%) ... the gap to L1 in sharpness is small enough that another seed could narrow it"; "Here, with λ = 10, the cycle loss lowered the error ... from 0.157 to 0.093 ... the change from 89% is small for a single run"; the mixing results read "in this run" and "in the same run". Claims attributed to the papers are unchanged.
- **B2.** "as B's digit never" is now "as B's digit almost never (under 1%)". The coverage-0.14 and "working model of the mechanism" caveats are kept. The programme is unchanged.
- **B3.** RING row "clip c = 0.001", "Score follows spots": 0.27 → 0.26. CYCLE row C, "Digit kept": 14% → 13%. Both now match the stored values (0.26489, 0.13468) and the lab readouts.

### Minor

1. Practice 4's worked solution now says "counting rows and columns from 0"; section 4 keeps counting from 1.
2. "between 0.002 and 0.005" → "about 0.002 to 0.005".
3. Critic naming: "The WGAN paper calls f the critic. Unlike a discriminator, it outputs an unbounded score, not a probability."
4. Earth-mover lab readout (and the shares it prints) uses "under 1%" / "over 99%" for a share strictly between 0 and 0.5% (or 99.5% and 100%); exact 0 and 1 still print 0% and 100%.
5. DCGAN: "produce every digit, though not in equal numbers (seed 0 makes between 13 and 51 of each in 297 samples)".
6. README: `wgan_critics.py` run time "under a minute".
7. Ring lab score map: cells now use opaque fills (critic colour mixed with the page background) with crisp edges, so the seams are gone (checked in screenshots at 390/32 and 1280/16). Empty bands removed at 390/32: walk drawing narrow height 430 → 300, mix and pix2pix 230 → 136 (desktop 230 → 190), cycle 560 → 472 (desktop 330 → 300).
8. `building_blocks.py` docstring: "The operations the GAN variants add, ...". Rerun offline: stdout byte-identical to `building_blocks.py.stdout.txt`. No other programme or JSON changed; `ganvar-data.js` not regenerated.

### Checks after the corrections

Fresh build `dist-new-ganvar` on port 7251. `check.cjs` at 390/32, 768/32 and 1280/16: page overflow 0, console errors 0, inner math scroll 0, offscreen 0; smallest drawing label 13.6 px (390/32, all 18 drawings narrow), 13.4 px (768/32), 14 px (1280/16). `sweep.cjs` at 390/32 and 1280/16: 519 states each, 0 errors, 0 problem states. `labelcheck.cjs` at 390, 768 and 1280: 0 issues, 0 errors. Screenshots looked at for the ring, walk, mix, pix2pix and cycle drawings at all three widths. `leakcheck.py`: only the same digit substrings inside weight arrays as before. `npm run check:content` and `find-jsx-comma-text` rerun (results below). Hashes in `ledger-row-proposal.json` regenerated (4 files changed: topic, labs, README, building_blocks.py) with a new `completedAt`.


## Closure recheck (round 2, 17 December 2026)

Build `dist-review285` on http://localhost:4796 (build started 19:34:46; the served index and
the `gan-variants` chunk are from that build). Changed topic sources: topic 19:17:40, labs
19:27:30, README and `building_blocks.py` 19:18:09. All are older than the build start.
Drawings, shared primitives, CSS, model, data and the other programmes are unchanged since
round 1.

**Verdict: ACCEPT.**

- **B1 closed.** Sections 5, 6 and 7 each state "one training run with one seed (seed 0), so
  differences of a few points might not repeat with another seed". The pix2pix and CycleGAN table
  labels say "one training run (seed 0) each". The small-gap comparisons are hedged: "In this
  run" for L1 / L1 + cGAN, with "another seed could narrow it"; "Here, with λ = 10, the cycle
  loss lowered…" and "the change from 89% is small for a single run"; mixing results "in this
  run" and "in the same run".
- **B2 closed.** The text now reads "as B's digit almost never (under 1%)", which matches the
  printed 0.00 and the 2 / 441 reconstruction.
- **B3 closed.** The ring table shows 0.26 and the CycleGAN table 13%. They match the ring and
  cycle lab readouts (0.26 and 13%).
- **Minors 1–8 all fixed.**
  1. Practice 4 says "counting rows and columns from 0".
  2. "about 0.002 to 0.005".
  3. The critic reason is reworded as the lesson's own ("Unlike a discriminator…").
  4. The earth-mover readout shows "under 1%" / "over 99%" for a positive share that rounds to 0
     (174 of 451 swept states); it shows "0%" only for exact zeros.
  5. "though not in equal numbers (seed 0 makes between 13 and 51…)".
  6. The README says "under a minute".
  7. The ring map cells are opaque, with no seams (screenshots at 390/32 and 1280/16). The empty
     bands below the walk, mix, pix2pix and cycle drawings are gone at 390/32; nothing is clipped.
  8. The docstring now begins "The operations the GAN variants add".
- **Programme.** `building_blocks.py` was rerun offline in a scratch copy; its stdout is
  byte-identical to `building_blocks.py.stdout.txt`.
- **Rendering.** All three scans used real Edge profiles at 32 px and 16 px, with grid lines
  included in the crossing checks.
  - `cross.cjs` at 390/32, 768/32 and 1280/16: 0 crossings, 0 inner scrollers.
  - `labcross-real.cjs` swept every slider step: 6 labs, 236 states per width, 0 issues.
  - `check.cjs` at all three widths, including every μ step × 5 spreads and all 64 mix
    combinations: no page overflow on direct load, 0 console errors, no raw TeX. The smallest
    label is 13.6 / 13.4 / 14 px. The largest control gap is 511 px, at 390/32.
  - I looked at the screenshots of the changed labs.
- **Leak check.** `leakcheck.py` over the sources plus the swept readouts from all three widths
  finds only the round-1 substrings inside weight arrays, and the lab readout "JS = 0.4301",
  which is a different quantity from the practice answer 0.430. No leak.
- **Ledger.** I recomputed all 30 SHA-256 hashes and every one matches. No file changed since
  round 1 is missing from the rehash: the author's four rehashed files are the only topic files
  that changed.
- **Non-blocking note.** The sentence "What usually picks the intended correspondence is the
  generator's architecture, as in run B, not the cycle loss" generalises from these runs and the
  paper's tree/building case. "In these runs" would be safer, but the effect behind it is large
  (5% against 89–93%).

Evidence: `C:/Users/ronak/AppData/Local/Temp/claude/ac4861d101058b57/701e4fc4-ad79-4ae0-8fb2-6895880c08a5/scratchpad/closure/ganvar/r2/`
and `shots2/`, `rerun2/`.
