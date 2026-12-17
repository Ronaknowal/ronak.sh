# Mode Collapse & Training Stability — review record

## Author record

Topic `mode-collapse-training-stability` (Generative Models → GANs, level advanced), revision 1,
full mode, written and implemented 17 December 2026. No catalogue blueprint existed; the author
drafted one at the top of [research.md](research.md) (purpose, prerequisites, outcomes, sequence,
visual question and lab, practice, misconceptions) and did not edit the shared curriculum files.
Author self-checks below are not independent review.

**Scope as built.** Mode collapse measured as coverage on a ring of eight Gaussians (good share =
fidelity side, modes covered = coverage side, plus k-NN fidelity/coverage); why it happens (the
generator's best reply to a fixed D is a point mass; samples move together; D* lowers where the
bunch is; rotation, linked to the Dirac game of GAN fundamentals §8); diagnosis (losses at log 4 /
log 2 identical for a collapsed and a healthy run; coverage on fixed noise over time); remedies as
changes to the game, each first on the Dirac game (unrolling, minibatch features, R1 with the
eigenvalue derivation, spectral normalisation with a library bridge, two constant learning rates;
WGAN mentioned and linked to GAN Variants); a comparison of six methods under one step budget with
hyperparameters chosen on validation seeds 100/101 and five evaluation seeds; a real-data check on
Fisher's iris petals (bundled with scikit-learn).

**Files.** Topic `src/learn/data/topics/mode-collapse.jsx`; drawings
`src/learn/components/lesson-labs/ModeCollapseDrawings.jsx` (ring anatomy, unrolling graph,
minibatch layer, spectral-norm ellipse, loss-versus-coverage diagnosis); labs
`ModeCollapseLabs.jsx` (coverage counting, replay of two saved runs with D map and the D-around-the-
ring strip, Dirac game with remedies, comparison dot plot with final samples and traces);
`ModeCollapseShared.jsx`, `modecollapse.css` (copies of the GAN fundamentals helpers with an `mc-`
prefix, no shared file edited); `src/learn/data/modecollapse-model.js`, `modecollapse-data.js`
(built from `public/learn-code/mode-collapse/replay.json` and `results.json`); programmes in
`public/learn-code/mode-collapse/` with README.md and data-provenance.md. Manifest entry added for
this topic only.

**Links to siblings.** GAN fundamentals §6, §7, §8 (anchors confirmed against the published source:
`6-alternating-updates-on-mini-batches`, `7-watching-a-run`, `8-why-alternating-updates-can-circle`);
foundation lesson §6; Spectral Normalization & Gradient Penalty §3 and §5; GAN Variants (planned,
written in parallel) for WGAN; next lesson Autoencoders & Denoising Autoencoders.

**Checks run by the author (artifacts in `scratchpad/mcol/` of this session; results summarised
here).**
- Every programme run locally with Python 3.12.8, NumPy 2.4.4, PyTorch 2.6.0, scikit-learn 1.7.2;
  every `.stdout.txt` is verbatim stdout. 30 evaluation and 16 validation training runs.
- JS models against Python: `diracPath` reproduces `dirac_remedies.py` for every row to printed
  precision except the growing "D/G = 4" row (4.31 vs 4.29; prose quotes Python). `coverage` and
  the mixture sampler reproduce the lab's quoted defaults. Replay readouts quoted in §2 recomputed
  with the lab's functions over all 25 checkpoints of both runs.
- Production build `npx vite build --outDir dist-new-modecol` (exit 0); preview on port 7252.
- Browser (Edge, persistent profiles with default font 16 px and a real 32 px default font): at
  390/32, 768/32, 390/16 and 1280/16 — no console errors, page overflow 0, no display math whose
  `.katex-display` scrolls (four long displays were rebroken into aligned lines after the first
  check found them scrolling at 390/32), smallest drawing label 12.6 px at 390/32 (θ subscripts;
  raised from 11 drawing units after the first check), no SVG label–label overlaps or labels
  outside their drawing, no process words, no raw TeX in prose (the only `_` hits are code
  identifiers inside `<code>`), inline code breaks only at spaces or after `. _ : /` (flags kept
  whole with `.mc-nowrap`).
- Lab sweeps (`sweep.cjs`): coverage lab across four mode subsets × all 49 spread values; replay
  lab both runs × 25 steps; Dirac lab every remedy × every slider step; comparison lab 6 methods × 5
  seeds. First sweep found the mode-0 count label leaving the drawing at 390/32 (labels moved
  inside the ring); the rerun is recorded below. No NaN/undefined/Infinity in any state.
- Leak check: practice answers (square-mode counts, 25-mode loss readings, eigenvalues for
  f′(0) = 0.4, γ = 3 results) searched in prose, captions, drawing labels, every programme output,
  `results.json`, `replay.json`, the lab data and the lab ranges. The Dirac lab uses slope 1/2 only,
  so practice 3 (slope 0.4) is not reachable; its real part −γ/2 is the same formula, which the task
  expects the learner to know. Practice 6's γ = 3 runs exist only in
  `practice6-r1-gamma3.txt` in this folder.
- Screenshots of every drawing and lab looked at at 1280/16, 768/32 and 390/32 (default states plus
  the plain and R1 replay, minibatch and R1 comparison runs, and the Dirac remedies).
- Closure label checker (`closure/tsne/labelcheck.cjs`, copied and pointed at port 7252; strokes,
  arrowheads, label overlaps, label size, labels outside, every lab driven through its buttons and
  slider ends): first run found axis lines through the axis-mode labels of the ring drawings, a panel
  border through "not good" and the Dirac path through the θ axis label; after the fixes (axis lines
  removed from ring frames, labels moved) 0 issues at 390/32 and 1280/32.
- Control gaps (32 px font, control to drawing edge / control to readout): largest 754 px at 390
  (comparison seed buttons), all under one viewport (844 / 1024 / 900).
- `npm run check:content` passed; `node scripts/find-jsx-comma-text.mjs` clean on the changed files.

**Open for the reviewer.**
1. The minibatch-features and spectral-norm settings were not tuned (stated in §6). The lesson
   deliberately does not speculate on why spectral normalisation fails at these settings.
2. `results.json` (386 KB) and `replay.json` (292 KB) are public learner files.
3. Shared-component observation, not changed here: the shared downloadable-file index can break a
   long `.stdout.txt` file name inside a word at 390/32 (seen in the file list rendered by the shared
   code components); same in other lessons.
4. Independent review of teaching continuity, especially §3 (the chase) and §5.3 (eigenvalues).

## Closure (round 1, 17 December 2026)

Independent closure reviewer. The author's blueprint is not changed by this review. Server http://localhost:4795 (dist-review281, build started 18:32:10). Every topic source, lab, model, data file and programme is older than that build: the newest is ModeCollapseDrawings.jsx at 18:25:46. Evidence: `scratchpad/closure/mcol/` (sweep/sweep.log, sweep/*.png, r4/results.jsonl, run/o_*.txt, mescheder.txt, metz.txt, pacgan.txt, heusel.txt).

**Verdict: NOT ACCEPTED. 9 blocking defects, 7 minors.**

### Blocking defects
1. **Replay lab: sample dots cover the mode-number labels.** The samples are drawn after the labels. In the default state (plain run, step 2250) label "3" is completely hidden at 390/32, 768/32 and 1280/16. Labels 0–7 are also covered at other steps of both runs, for example plain at steps 500, 1750, 4250, 5000, 5750 and 6000, and R1 at steps 500, 750, 4000 and 4250. Fix: draw the labels above the samples with a halo, or move them into a margin outside the plotted area.
2. **Dirac lab, two-learning-rate states.**
   - (a) `clip` drops points outside |θ|, |ψ| ≤ 2 instead of clipping segments. From D/G ≈ 2.75 up, the polyline therefore joins points that are not consecutive and draws long straight chords the game never took. See `dirac-remedy-lab-390-t4.00.png`.
   - (b) The path runs through "ψ (discriminator)" at D/G = 2.50–3.75, at all three widths.
   - Fix: break the polyline where the path leaves the frame (or clip each segment to it), and move the ψ label outside the frame.
3. **Coverage lab: dots under the per-mode count labels.** This happens at spread ≥ 3.7 and in every spread-5 single-mode and 0–2 state, at all widths, for example "0: 13", "4: 7" and "k: 70". The labels have halos, but the brief's rule is that no marker may cross a label. Fix: put the counts where no dots reach (for example at 0.5 × the radius, since dots at spread 5 stay beyond about 1.25 from the centre), or list them in HTML.
4. **§4 says the losses are "the same to two decimals: D loss near 1.386 … G loss near 0.693 throughout". This is false.**
   - Plain run: G 0.700–0.712, D 1.382–1.395.
   - R1 run: G 0.693–0.697 from step 1500, D starting at 1.367.
   - The later sentence "Its loss columns match the plain run's" has the same problem.
   - Fix: say both runs stay within about 0.02 of log 4 and log 2, and that differences of a hundredth do not separate a collapsed run from a healthy one.
5. **§6 "Unrolling covered all eight modes on all five seeds from about step 2,000 on" is wrong.** In results.json the five seeds reach 8 for good from steps 2750, 3500, 2500, 2250 and 3500. Seed 1 covered at most one mode until step 2250. Fix: "from step 3,500 at the latest".
6. **§6 "then lost modes on three of five seeds" contradicts the table.** Four of five seeds are below 8 at step 6000 (5, 3, 8, 3, 5): seed 0 fell to 5 at the last checkpoint. Seeds 1, 3 and 4 lost modes for most of the second half. Fix: state it exactly.
7. **§7 describes the k-NN coverage backwards.** The prose says a flower counts as covered when a generated point lies inside the flower's disc, which reaches to its third-nearest fellow flower. The code is `knn_fidelity_coverage`, which is Kynkäänniemi recall, the measure the foundation lesson defines. It counts a flower as covered when it lies inside some generated point's disc, which reaches to that point's third-nearest generated neighbour. The iris_petals.py docstring describes this correctly. Fix the prose.
8. **data-provenance.md names files that do not exist:** `compare_remedies.stdout.txt` and `validation.stdout.txt`. The real names are `compare_remedies.py.stdout.txt` and `compare_remedies_validation.stdout.txt`. Fix the names, then update the hash in the ledger proposal.
9. **Two worked solutions have wrong numbers.**
   - Practice 1: (0.2, 0.1) is 4.03 from (3, 3), not 4.10 (√16.25).
   - Practice 2: run B's G loss of 0.699 is 0.006 from log 2, not "within 0.003". Say "within 0.006".

### Minors
1. §2 says the R1 map is "between 0.49 and 0.50 everywhere on the grid from step 1250 on". The grid minimum is 0.48 at steps 1250 and 1500; the range is 0.49–0.50 from step 1750. On the ring itself it is exactly 0.50.
2. The Dirac lab prose says "above about 2 it grows". Over the lab's 300 steps, every D/G above 1 widens the loop (largest distance 1.22 at 1.25, 1.59 at 2), and quickly above about 2. Suggested wording: "above 1 the loop slowly widens, and above about 2 it grows quickly".
3. §5.5 says Lemma 2.5 holds "whatever their ratio".
   - Lemma 2.5 is stated for one rate h with n_g and n_d steps. The two-rate case is the same calculation, with α = √(h_g h_d) f′(0); say so.
   - That linear analysis also predicts a cycle at D/G = 4. The growth there is a nonlinear effect far from the equilibrium. One sentence would stop learners being confused.
4. replay.json is derived from `--grid` runs (samples rounded to 2 decimals, `d_percent`), but there is no conversion script. Say how it was made in data-provenance.md or the README.
5. At 1280/16 the results-table cell "unrolled, K = 5" breaks between "=" and "5". Keep it on one line.
6. Metz et al. appendix A does not state the discriminator's hidden width, and says the input is scaled to "roughly (−1, 1)". The 128 units are this lesson's choice; consider saying so.
7. My `time_methods.py` rerun gave 6.4× (unrolled) and 7.4× (minibatch) on a busy machine, against the 4.6× and 5.3× shown. The lesson already says timings vary, so no change is required.

### What was checked and found correct
- **Programme reruns (Python 3.12.8, NumPy 2.4.4, PyTorch 2.6.0+cu124, scikit-learn 1.7.2, offline). All identical to the shown stdout apart from the seconds line.**
  - count_coverage, dirac_remedies, spectral_norm_check: byte-identical.
  - iris_petals: byte-identical.
  - train_ring plain seed 0 and r1 γ = 10 seed 1: identical apart from timing.
  - Four evaluation runs (unrolled 0, two-rates 1, minibatch 1, spectral 4): coverage, good share, losses and final samples identical to results.json.
  - Practice 6 (r1 γ = 3, seeds 0, 1 and 2): 8/0.716, 8/0.608 and 8/0.705, as the solution says.
  - compare_remedies: the runs folder is not public, so its summary was recomputed from results.json. The table matches the stdout.
  - Not rerun: the other 22 evaluation runs and the 16 validation runs. The validation choice (3.95 against 3.65) was recomputed from its stdout.
- **Replay readouts, recomputed with the lab's functions over all 25 checkpoints.** 134° / 230° / 40° at step 2250; D peaks between 45° and 119° ahead at every checkpoint from 250 to 6000; the lap 40 → 92 → 109 → 167 → 241 → 328 → 40; D on the ring between 0.417 and 0.580.
- **Paper claims, checked against the extracted PDF text.**
  - Mescheder: Definition 2.1; Lemmas 2.4, 2.5, 3.1 and 3.3 (numbers and statements); the critical γ; the 2-D runs with γ ∈ {1, 3, 10}, tuned per method, R1/R2 "slightly better"; eigenvalues −0.150 ± 0.477i, −0.5, −0.086 and −2.914.
  - Metz: ring of 8 with sd 0.02, radius 2; G 2 × 128; D input ÷ 4; z of 256 dimensions; Adam 1e-4, β₁ 0.5; minimax G loss; the best reply to a fixed D is a delta function.
  - PacGAN: MD 4.3 ± 0.8 modes on the ring, 23.8 on the grid, "sensitive to experiment settings"; 98.9%.
  - Heusel: a(n) = o(b(n)); ELUs satisfy A1 but ReLU networks do not.
  - PyTorch 2.15 spectral_norm page: signature, n_power_iterations = 1, a power step on each training-mode access.
  - Salimans and Goodfellow paraphrases are consistent with the papers.
  - The R1 linearisation and its eigenvalues were rederived by hand.
  - Constant two rates stay on a closed loop at D/G = 0.25 over 20,000 steps (largest distance 1.003).
- **Results honesty.**
  - All RESULTS and DIRAC table cells match the stdout.
  - Validation seeds 100/101 and the fixed candidate lists match the stdout.
  - The untuned minibatch and spectral-norm settings and the departures from the papers are disclosed in §6 and research.md.
  - "Every unrolled and R1 run above every plain and spectral run" is true. The lesson ranks nothing within groups.
- **Iris.** Provenance (load_iris, scikit-learn 1.7.2 DESCR) is fine. All numbers in §7 match the output; only the coverage definition is wrong (blocking 7).
- **Practice.** All six solutions were recomputed: P3 and P5 are exact, P6 matches the reruns, P1 and P2 need fixes (blocking 9). No answer or setup is reachable in any lab state:
  - the Dirac lab uses slope 1/2 only;
  - no ring run with γ = 3 is public;
  - no 25-mode grid data, square mixture or X/Y table appears anywhere;
  - numeric matches in results.json are coincidental (checked).
- **Links and wiring.**
  - GAN fundamentals anchors §6, §7 and §8, the foundation §6 anchor, and SNGP §3 and §5 all resolve on the built site with matching headings.
  - The GAN fundamentals content matches the lesson's references (museum-visit band, Dirac V, learning rate 0.5).
  - WGAN is only linked (GAN Variants, published).
  - Manifest and lesson-imports have one entry each; navigation places the topic after GAN Variants (order 237); "next" goes to Autoencoders.
  - Every file link returns 200.
- **Rendering, with item-16 tools copied to scratch.**
  - Tools: rule4.cjs; a sweep that uses cross.cjs's SCAN over 275 lab states per width (coverage: 49 spreads plus 54 mode subsets; replay: 2 × 25; Dirac: every slider step of every remedy; compare: 6 × 5). Grid lines were included.
  - Real 32 px profiles at 390 and 768, 16 px at 1280.
  - Page overflow 0; no drawing or table scrolls; tables stack readably at 390/32 and are styled at 1280/16.
  - rule4: R2, R3 and R4 all 0. The R3box hits are the replay mode digits sitting over heat-map cells; that is a background, not a crossing.
  - Smallest drawing label ≥ 13.4 px (rule4 measure; 12.6 px subscripts per the author).
  - No console errors; no NaN, undefined, null or Infinity in any lab state.
  - Control gaps under one viewport everywhere (worst 839 of 844 at 390, compare seed buttons).
  - modecollapse.css braces balanced (38/38); find-jsx-comma-text clean; no process words.
  - I looked at the screenshots of every drawing at 390/32 and 1280/16 and of the key lab states. The only crossings are those in blocking 1–3.
- **Ledger.** All 28 SHA-256 hashes in ledger-row-proposal.json match the files.

## Corrections

Response to Closure (round 1), 17 December 2026. Evidence in `scratchpad/mcol/` of the author
session: `gridcheck.cjs` (the closure label/stroke checker driven through every remedy × every
slider step of the Dirac lab, both replay runs × 25 steps, four mode subsets × all 49 spreads of the
coverage lab, and 6 × 5 comparison runs: 364 states, 0 issues at 390, 768 and 1280 with the 32 px
profile), `sweep.cjs` (same states, plus a dot-under-label test for the coverage lab: 0 bad states at
390/32, 768/32, 1280/16), `check.cjs` (no console errors, overflow 0, no scrolling display maths, no
process words, inline code breaks only at allowed points, smallest drawing label 12.5 px), and
screenshots at 390/32, 768/32 and 1280/16 including the default replay state, Dirac two rates at
D/G = 3.5 and the coverage lab with three modes at spread 5.

1. Replay lab: mode-number labels are drawn after the samples, so dots no longer cover them ("3"
   at step 2250 is visible at every width).
2. Dirac lab: paths are clipped segment by segment at the frame edge (Liang–Barsky, `clipPath`), so
   no chords join non-consecutive points; "ψ (discriminator) ↑" moved above the frame and
   "θ (generator) →" below it.
3. Coverage lab: per-mode counts moved out of the drawing into the readout ("Good samples per mode,
   0 to 7: …"); the drawing keeps single-digit mode numbers at 0.35 × the ring radius, where no
   sample reaches in any swept state (checked by the dot-under-label test).
4. §4 and the R1-log paragraph: replaced "the same losses to two decimals" and "loss columns match"
   with "both D losses within about 0.02 of log 4 and both G losses within about 0.03 of log 2".
5. §6 unrolling: "from step 3,500 at the latest (the seeds settled at steps 2,750, 3,500, 2,500,
   2,250 and 3,500)", recomputed from `results.json`.
6. §6 minibatch features: "at step 6,000 four of the five seeds were below eight (5, 3, 8, 3 and 5
   modes)".
7. §7 iris: coverage described as the foundation lesson's k-NN recall (a flower is covered when it
   lies inside a generated point's disc reaching to that point's third-nearest generated neighbour),
   matching `iris_petals.py`.
8. data-provenance.md now names `compare_remedies.py.stdout.txt` and
   `compare_remedies_validation.stdout.txt`.
9. Practice 1: 4.03 (and the hint now says "more than 4 from every centre"); practice 2: "within
   0.006 of log 4 and log 2".

Minors: R1 map is 0.48–0.50 at steps 1250 and 1500 and 0.49–0.50 from step 1750; the Dirac lab prose
says the loop is closed below a ratio of 1, slowly widens above 1 and widens quickly from about 2.5
(swept in the JS model); §5.5 says the two-rate case is Lemma 2.5's calculation with the product of
the two rates, that the linear analysis predicts a cycle at ratio 4 too, and that the growth there is
nonlinear; `make_replay.py` added (rerun on the two saved runs reproduces `replay.json` byte for
byte) and named in data-provenance.md, README.md and the lesson's runnable-files paragraph; table
cells use no-break spaces around "=" ("unrolled, K = 5", "R1, γ = 10", Dirac rows); the
discriminator's hidden width is stated as this lesson's choice (Metz et al. do not give it).

Leak check rerun after the edits: practice values (square-mode distances and counts, the 25-mode
loss readings, eigenvalues for f′(0) = 0.4, γ = 3 results, the blog table) are absent from prose,
drawings, every reachable lab state and every programme output; the only numeric coincidences are
loss readings in the saved training logs, which are different quantities. `npm run check:content`
passed. Ledger proposal hashes and completedAt regenerated.

## Closure recheck (round 2, 17 December 2026)

Server http://localhost:4795 (dist-review283, build started 19:15:20). Every topic source is older than the build start: the newest are ModeCollapseLabs.jsx (19:02:32) and mode-collapse.jsx (18:59:56). Scope: the nine listed items, the minors, and regressions. Evidence: `scratchpad/closure/mcol/` (sweep2/sweep.log, sweep2/*.png, run2/).

**Verdict: NOT ACCEPTED. One listed blocking item is still open.**

### Still blocking
1. **Replay lab: dots still cross the mode-number labels (round-1 item 1).** The labels are now drawn above the samples with a halo, but the sample bunch still sits on top of the label boxes. The states are the same as in round 1, at 390/32, 768/32 and 1280/16:
   - default state (plain run, step 2250): label "3";
   - plain run: "2" at step 500, "1" at steps 1750, 4250 and 5000, "5" at 3750, "4" at 5750, "0" at 6000;
   - R1 run: "7" at step 500, "4" at 750 and 1000, "6" at 4000 and 5250, "5" at 4250, "3" at 4500.

   At 1280/16, plain step 5000, the "1" is hard to pick out inside the cloud (`sweep2/crop-replay-1280-5000.png`). Round 1 required no marker to cross a label in any state, and the coverage lab was held to the same rule, so drawing order with a halo does not close this item.

   Required fix: put the numbers where no sample can be. Options:
   - in a margin outside the 25 × 25 map, at each mode's angle;
   - drop them from the map and rely on the lower panel's mode axis.

   An inner radius does not work here: the R1 samples sit near the centre at steps 0–250 (average distance 0.11–0.81 from it).

### Closed
2. **Dirac lab.**
   - Paths are now clipped segment by segment (Liang–Barsky `clipPath`, code read). No chords appear at D/G = 4.00 (`sweep2/dirac-remedy-lab-390-t4.00.png`).
   - The ψ and θ titles sit outside the frame.
   - Across all 89 states (every slider step of every remedy) there are 0 crossings at all three widths.
3. **Coverage lab.**
   - The per-mode counts are now in the readout. With the "missed" list kept, no information is lost: all eight counts appear, mode colour still marks covered or missed, and the key says what the numbers are.
   - Mode numbers at 0.35 × the ring radius: 0 crossings in 104 states per width, including spread 5 with one mode only or modes 0–2.
4. **§4 losses.** "Within about 0.02 of log 4" and "0.03 of log 2" are true from step 250 on:
   - largest D gap 0.019 (R1, 1.367); largest G gap 0.027 (R1, 0.720);
   - plain run: D 1.382–1.395, G 0.700–0.712.

   The R1-log sentence was reworded the same way.
5. **§6 unrolling.** Settle steps 2750, 3500, 2500, 2250 and 3500 match results.json, so "from step 3,500 at the latest" is correct.
6. **§6 minibatch features.** "Four of the five below eight (5, 3, 8, 3, 5)" is correct.
7. **§7 iris.** The coverage definition now matches `knn_fidelity_coverage` and the foundation lesson: each generated point's disc reaches to its third-nearest generated neighbour, and a flower is covered when it lies inside one.
8. **Provenance.** data-provenance.md names the real files. All 29 ledger hashes, including make_replay.py, match.
9. **Practices.** Practice 1 now says 4.03 (√16.25) and its hint says "more than 4". Practice 2 now says 0.006 (G 0.699), and run A's "about 0.02" is correct (0.015 and 0.019).

**Minors.**
- R1 map now 0.48–0.50 / 0.49–0.50: correct.
- Two-rate wording ("closed below 1, slowly widens above 1, quickly from about 2.5"): consistent with my round-1 long runs.
- §5.5 now explains the two-rate case through the calculation of Lemma 2.5, and says the linear analysis predicts a cycle at ratio 4 too: correct.
- Table cells no longer break around "=".
- The discriminator's hidden width is stated as this lesson's choice.

**make_replay.py.** I reran `train_ring.py --grid --save` for plain seed 0 and r1 γ = 10 seed 1, then make_replay.py. The output equals replay.json in every field except each run's `seconds` timing (21.4 / 25.4 here against 85.0 / 59.4 saved). So "byte for byte" holds only when the author's saved run files are used. No learner-facing file claims byte identity, so this is not a defect.

**Regressions.** None found:
- page overflow 0 at all widths;
- no console errors;
- compare lab: 0 issues;
- control gaps unchanged and within one viewport (worst 839 of 844);
- no NaN or undefined in any state.

**Leak check (rerun).** Practice values (0.716 / 0.608 / 0.705, 0.2646, 0.2438 / 0.6562, 4.03, 23.6 / 23.2, the 25-mode losses, the square centres) appear only in the practice section. The few matches in training logs (0.705, 1.383) are different quantities in other contexts. No lab can reach any task.

**New minor, not blocking.** §5.3 still says the R1 map is "flat to two decimals". The map varies 0.48–0.50, so "flat within 0.02" would be more exact.

### Corrections after Closure (round 2)

- Item 1 (replay lab labels): the mode numbers are no longer drawn on the map. Each sits in a margin
  outside the 25 × 25 map, on the ray from the centre through its mode, 0.32 units beyond the map's
  edge (samples are clamped to the map, and heat cells end 0.125 units outside the outermost grid
  point). The map was shrunk slightly to make room at every width. `sweep.cjs` now applies the
  dot-under-label test to the replay lab as well: both runs × all 25 steps, 0 bad states at 390/32,
  768/32 and 1280/16; `gridcheck.cjs` 364 states, 0 issues at 390 and 1280. Screenshots of the
  default state (plain, step 2250) at 390/32 and of plain step 5000 at 1280/16 looked at.
- Minor: §5.3 "flat to two decimals" now reads "flat within 0.02".
- Ledger proposal hashes and completedAt regenerated; `npm run check:content` passed.

## Closure recheck (round 3, 17 December 2026)

Server http://localhost:4795 (dist-review284, build started 19:29:01). The changed sources, ModeCollapseLabs.jsx and mode-collapse.jsx, were last modified at 19:24:08, before the build start. Evidence: `scratchpad/closure/mcol/` (sweep3/sweep.log, sweep3/replay-lab-*.png, sweep3/r3-390.png, sweep3/r3-1280.png, outside.mjs).

**Verdict: REJECT, for one small item about clamped samples. The label crossings are closed.**

### Closed
- **Round-2 item 1, replay labels.** The mode numbers now sit in the margin outside the map, on each mode's ray.
  - I swept the replay lab at every step of both runs (2 × 25 states) at 390/32, 768/32 and 1280/16, with grid lines, strokes and markers all tested: 0 crossings, and no dots under any label.
  - I looked at the default state (step 2250) and at plain steps 500, 5000 and 5250: every number reads clearly.
  - Smallest replay label: 13.4 px at 768/32.
- **No regression in the replay lab or elsewhere.**
  - Coverage lab (104 states), Dirac lab (89) and compare lab (31): 0 issues at all three widths.
  - Static drawings: 0 crossings. Page overflow 0, no console errors, control gaps unchanged (worst 839 of 844 at 390/32).
- **§5.3** now reads "flat within 0.02", which is correct (0.48–0.50).
- **Ledger.** All 29 hashes match.

### Remaining (blocking, one-line fix)
1. **Clamped samples are neither marked nor explained.** The replay lab draws any sample beyond ±3 on the map edge (`Math.max(-3, Math.min(3, x))`). This is not new in round 3, and I should have caught it in round 1. Measured from `modecollapse-data.js`:
   - plain step 500: 23 of 150 samples are piled in a straight row along the top edge;
   - plain step 5250: 18 of 150 sit in a vertical line on the left edge;
   - plain step 2750: 14; R1 step 500: 7; up to 5 at 13 other steps.

   On screen they look like samples at y = 3 or x = −3, and that straight edge is drawn by the clamp, not by the data. The angle readouts use the true coordinates, so the text is correct.

   The compare lab clamps the same way: spectral seed 3 has 39 of 150 final samples on the edge, plain seed 2 has 11 and spectral seed 0 has 22.

   Required fix, in both labs: say it in the key, for example "samples beyond ±3 are drawn on the map's edge", or draw clamped samples with a distinct mark (hollow dot or edge tick).

### Corrections after Closure (round 3)

- Clamped samples: in the replay lab and the comparison lab a sample beyond ±3 is now drawn as a
  hollow violet dot on the map's edge (`SampleDot`), and both keys carry a live line "hollow dots:
  samples beyond ±3, drawn on the map's edge (n now)". The counts shown match the closure's
  `outside.mjs`: 23 at replay plain step 500 and 39 at comparison spectral norm seed 3.
- Checks: `sweep.cjs` (dot-under-label test now covers hollow dots too) 0 bad states at 390/32,
  768/32 and 1280/16; `gridcheck.cjs` (stroked marks, which include the hollow dots, against every
  label) 364 states, 0 issues at 390, 768 and 1280; screenshots of replay plain step 500 and
  comparison spectral seed 3 at 390/32 looked at. Hashes and completedAt regenerated;
  `npm run check:content` passed.

## Closure recheck (round 4, 17 December 2026)

Server http://localhost:4795 (dist-review286, build started 19:41:04). ModeCollapseLabs.jsx was last modified at 19:36:28; every other topic source is older still. Evidence: `scratchpad/closure/mcol/` (sweep4/sweep.log, sweep4/r4.png, keycount.cjs).

**Verdict: REJECT, for one regression caused by this round's change.**

### Closed
- **Clamped samples (round-3 item).** SampleDot draws samples beyond ±3 as hollow violet dots on the map edge, and both keys carry a live count.
  - `keycount.cjs` checked all 50 replay states and all 30 compare runs against `modecollapse-data.js`. In all 80 states the key number and the count of drawn hollow dots both equal the data count (for example 23 at plain step 500, 39 at spectral seed 3, 0 where nothing is clamped).
  - **Judgement on plain step 500.** The hollow dots along the top edge are almost hidden under the filled bunch at 390/32 and 1280/16, but the key says "23 now" in that state. The reader is told that a quarter of the samples are drawn on the edge, and the bunch visibly runs into it. I accept that as stated.
  - At compare spectral seed 3 the hollow row along the lower edge is clearly visible.
- **Sweep.** All four labs (coverage 104 states, replay 51, Dirac 89, compare 31) and the fixed drawings were swept at 390/32, 768/32 and 1280/16, with hollow dots counted as marks and grid lines included: 0 crossings, 0 overflow, 0 console errors.
- **Ledger.** All 29 hashes match.

### Remaining (blocking, regression)
1. **Compare lab, 390/32: the seed buttons are now more than one screen from the drawing.** The new key line pushed the controls down:
   - seed buttons 0–2 are 907 px from the drawing, and 3–4 are 991 px, over the 844 limit;
   - in round 3 they were at 754 and 839.

   The replay lab is still within the limit (778 px). At 768/32 and 1280/16 every gap is fine.

   Required fix: bring the seed buttons back within one screen at 390/32. Options:
   - shorten the narrow-width key, for example "hollow: beyond ±3 (n)";
   - put the hollow-dot line in the readout instead of the key;
   - move the Seed choice above the Method choice.

   Then remeasure every compare control at 390/32.

### Corrections after Closure (round 4)

- Control distance regression (compare lab at 390/32): the Seed choice now comes before the Method
  choice; the compare lab's hollow-dot explanation moved from the key into the readout ("n of the 150
  samples shown lie beyond ±3 …"), with a short key line kept; and in all four labs the key now sits
  above the drawing, so only the controls lie between drawing and readout.
- Remeasured every button and slider of every lab (gap from the control's top to the drawing's
  bottom, and from its bottom to the readout), 32 px profile: largest at 390 is 633 px (last Method
  button of the compare lab; seeds are closer), replay 303, coverage 375, Dirac 424; at 768 and 1280
  the largest is 294. Was 919 / 778 before this change.
- Sweeps (`sweep.cjs`, including the dot-under-label test) 0 bad states at 390/32, 768/32,
  1280/16; `gridcheck.cjs` 364 states, 0 issues at 390 and 1280; compare lab at spectral seed 3
  looked at at 390/32. Hashes and completedAt regenerated; `npm run check:content` passed.

## Closure recheck (round 5, 17 December 2026)

Server http://localhost:4795 (dist-review287, build started 19:54:42). ModeCollapseLabs.jsx (19:50:13) and modecollapse.css (19:50:34) are both older than the build start. Evidence: `scratchpad/closure/mcol/` (sweep5/sweep.log, sweep5/r5-390.png, keycount5.cjs).

**Verdict: ACCEPT.**

- **Round-4 item, compare control distance: closed.** I remeasured every control in all four labs, at 390/32, 768/32 and 1280/16, as the gap to the drawing and to the readout.

  | Lab | worst at 390/32 | worst at 768/32 | worst at 1280/16 |
  | --- | --- | --- | --- |
  | Compare | 633 (two rates → drawing) | 294 | 62 |
  | Dirac | 424 | 254 | 85 |
  | Coverage | 375 | 254 | 85 |
  | Replay | 303 | 170 | 85 |

  The limits are 844 at 390, 1024 at 768 and 900 at 1280. The 390/32 values agree with the author's figures.
- **Sweep.** The coverage (104 states), replay (51), Dirac (89) and compare (31) labs, plus the fixed drawings, were swept at all three widths with grid lines, strokes, markers and hollow dots tested: 0 crossings, no dots under labels, page overflow 0, no console errors.
- **Hollow-dot counts.** `keycount5.cjs` checked all 50 replay states (key "(n now)") and all 30 compare runs (readout "n of the 150 samples shown lie beyond ±3"). In all 80 states the stated number and the number of hollow dots drawn both equal the count from `modecollapse-data.js`. When n is 0, the compare readout leaves the clause out.
- **Keys above the drawings.** At 390/32 each key reads as a legend directly above its drawing: colour swatches, the dash, and the hollow ring with its short explanation. Nothing in a key depends on what comes below it, and the drawing, controls and readout now follow in order.
- **Regressions.** None. modecollapse.css braces balance (38/38). All 29 ledger hashes match.
