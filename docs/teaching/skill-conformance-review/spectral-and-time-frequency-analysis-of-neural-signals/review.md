# Spectral and Time-Frequency Analysis of Neural Signals — review record

## Author record

Scope: new lesson, full mode (design, design review round 26 with nine required changes answered in research.md
"Response to design review", finals, page, checks). Topic id `spectral-and-time-frequency-analysis-of-neural-signals`,
page `src/learn/data/topics/spectral.jsx`, drawings and labs in `src/learn/components/lesson-labs/spectral-reading-flow/`
(SpxShared, SpxFiguresA, SpxFiguresB, SpxLabs, spx-reader.css), lab arithmetic `src/learn/data/spectral-model.js`,
page data `src/learn/data/spectral-results.js` (made by `make_results.py` from `public/learn-code/spectral/results.json`),
programs in `public/learn-code/spectral/`. Manifest line added at the end of `src/learn/data/lesson-manifest.json`.

Finals: run once on seeds fixed beforehand (research.md "Finals frozen"); 590 processor seconds; 26 of 29 lines passed,
E1-d, E2-a and E5-c failed and are printed as failed in their sections, in "Run it yourself" and (E2-a) in the opening
and answer table. Raw per-run outputs: `raw-runs.json` (this folder). Processor time in total about 12 minutes of the 30
allowed.

Checks in this folder: `check_claims.py` (recomputes summaries from raw-runs.json, compares the page data file, lab C
against world.readings through `check_labs.mjs`, exact arithmetic, the copied spike shape, and numbers in their sentences
on a rendered page text); `check_practice.py` with `check_practice.stdout.txt` (every practice answer computed);
`check_page.mjs` (layout at one size per call, every lab control swept). Evidence of the browser checks: `evidence/`.

Known limits: labs A and D draw fresh simulated data (fixed seeds) and are not tied to a table; lab B shows the first
eight records of world 2611. MNE is not installed: its multitaper and Morlet functions are named, not run.

Changes made while checking the page (none touches a finals number):
- Lab A's band-power reading showed an absolute level that never moved, because the rhythm was scaled by raw energy
  rather than by band power. The rhythm is now scaled so its 15–29 Hz Welch power is exactly the chosen ratio of the
  background's (`bandPower` in spectral-model.js), and the reading is the lift over the background alone (6.7 dB at
  "weak", 2.7 at "equal", 0.7 at "strong").
- Practice 1 used NW = 6, which gave 11 tapers, the same count drawn in a figure label; it now uses a half-bandwidth of
  0.025 Hz (NW 7.5, 14 tapers), recomputed in check_practice.py.
- Figures redrawn for overlaps found at 390 px with a 32 px font (trials, generator, surrogate, decision, coherence,
  edges, flank, log-log, changes, spike leak, phase); long equations split over lines so none scrolls.
- Prose words changed on the page: "new" (four places) and "the same review says" (now "tutorial") rephrased; the
  word "Review" left on the page is in the title of Bastos and Schoffelen (2016).

Evidence (`evidence/`):
- `check-1280-16-full.txt`: every lab control swept at 1280 px, 16 px font: 979 states, 0 faults; keyboard checks ok;
  0 console errors.
- `check-390-32-full-before-fix.txt`: the same sweep at 390 px, 32 px font, run before the last layout fixes: 979
  states, one fault repeated (a bar over the label "relative power, 30–45 Hz" in lab C). Lab C rows now put the label on
  its own line; the opening states at every size were checked again after that fix.
- `check-<size>-opening.txt` and `check-390-32-final-opening-and-keyboard.txt`: figures, equations and lab opening
  states at 390/768/1280 px with 16 and 32 px fonts; the final 390/32 run reports no faults. The 768/32 and 1280/32
  files show two faults (pipeline labels, pixels label) that were fixed afterwards; the final runs at 1280/16 (full) and
  390/32 cover those figures.
- `page-text.txt`, `page-labels.txt`, `page-links.txt`: the page's text (practice solutions opened), drawing labels and
  links from the final build at 390/32.
- `check_claims.stdout.txt`: 38 checks, 0 failures on the final page text. The checker failed once on an earlier run
  (an en dash in "8–12 Hz" against a hyphen in the claim) before dashes were normalised on both sides.

Numbers in the body that equal a practice answer by chance: "500" (shuffles; simulated sessions; Miller's 500 Hz) is
not Practice 8's 500 expected false pixels; 1.358, +0.88 and 0.35 sit in tables about other quantities.

## Closure (round 1, 27 Dec 2026, independent reviewer)

Server http://localhost:7744 (dist-review-spectral, build start 17:02:27). Every topic source is older than the build
start (newest: spectral.jsx and SpxFiguresA.jsx, 16:50:22). The 21 SHA-256 hashes in ledger-row-proposal.json match the
raw bytes. Scratch and evidence: `scratchpad/closure/spectral-review/`.

**Verdict: NOT ACCEPTED — five blocking defects (B1–B5), minors below.**

### What was checked
- Programs rerun from a scratch copy (no downloads; Python 3.12.8, NumPy 2.4.4, SciPy 1.16.2, as stated):
  `library_route.py` (stdout byte-identical to library_route.stdout.txt); `judge.py` on runs rebuilt from raw-runs.json
  (finals.txt byte-identical, results.json identical — the "%%" fix changes no output; raw-runs.json lacks e1_2611's
  `lab` key, which I copied from results.json to let judge.py run); every run under ~60 processor s re-simulated:
  aperiodic 2616–2620, extras spikes 2621–2625, filtered 2609, coherence 2609, bursts finals 2606 32, reference 901,
  controls 2607 — all identical to raw-runs.json; estimators 2611–2615 identical except the "multitaper NW 4, 16 s"
  arm, which differs at the 14th digit (no printed number changes). Not rerun (over 60 s): surrogates 2608, pixels 2609.
  `world.test_copy()` true against the published stairwell.py; trough-to-peak 0.565 ms.
- check_practice.py rerun from a scratch copy: output identical; every practice answer recomputed by hand as well
  (P1 20 s and 14 tapers at NW 7.5; P2 6 µV, 24 µV²/Hz; P3 widths and verdicts; P5 0.125/0.354/0.01; P6 84.9 ms,
  3.2 and 32 cycles, 1.87 Hz; P7 measured values; P8 500).
- Page numbers recomputed from spectral-results.js (equal to results.json within rounding over 15,815 numbers):
  opening, sections 4–12, answer table, Readiness. The three failed lines (E1-d, E2-a, E5-c) are carried in their
  sections, the answer table (E1-d by its numbers, E2-a, E5-c), "Run it yourself", "What the first plan got wrong"
  (E1-d) and Readiness (E1-d); E2-a is in the opening.
- Changes after the finals: Lab A's band-power reading (lift 6.7–6.9 / 2.7–2.9 / 0.7–0.9 dB over all six durations,
  computed from spectral-model.js) touches no finals number; Practice 1 (0.025 Hz, 14 tapers) is correct and 14 does
  not appear as a taper count anywhere else; judge.py's text fix changes no output; redrawn figures carry no finals
  number except as noted below.
- Labs swept with a real 32 px default font at 390×844 (1,494 states, 0 new faults) and 768×1024 (see below): every
  Lab A duration × every cycle step × every background; all 11 Lab B arms; Lab C every exponent step at offset
  {−3, 0, 3} × peak {0, 0.5, 1}, plus every offset step × every peak step at exponent 1.4 and 2.6; Lab D every trial
  step × share {0, 0.45, 0.9} × 3 draws, plus every share step at 5 and 200 trials × 3 draws. Control gaps (control to
  nearest edge of drawing / readout) at 390: at most 323 px of 844. Keyboard operation ok; no console errors.
- Lab C readings equal world.readings (author's check_claims.py rerun read-only: 0 failures); body claims about Lab C
  (exponent 1.6: −1.26 / +2.34 dB, flank and fit 0.00; offset moves band power only; peak moves all five) recomputed.
- Links: multiple comparisons points to an existing page (src/learn/data/topics/multiple-comparisons-…jsx, in the
  generated navigation), so its link is right.
- Sources: no refused or bot-checked document is named; Donoghue 2020 is cited for its abstract only, as read.
- Drawings looked at (not only scanned) at 390/32 and 768/32 (tall viewport, header hidden), samples at 1280/16 (styled;
  CSS braces balanced 46/46); direct load: no page overflow at 390/768/1280; no drawing or table scrolls sideways;
  no console errors. Run-on, JSX-comma and process-word scans clean.
- Coverage limit: the 768/32 sweep was stopped by me (time) after Lab A (all 234 states), Lab B (all 11) and part of
  Lab C, 0 faults; Lab D at 768/32 only opening and two extreme states (its labels sit at fixed positions outside the
  circle; fully swept at 390/32). surrogates 2608 and pixels 2609 not re-simulated.

### Blocking defects
- **B1 — Deeper part, pixels drawing (SpxFiguresB.jsx PixelsFigure).** The "no effect" map fills 110 of 360 pixels
  (31 %) as "past the 5 % threshold" (field SD 2.2 against a threshold of 2.02), while the text reports 0.051 of
  pixels. Required: draw a map where about 5 % pass (e.g. threshold 1.96 × the field's SD, ~18 pixels, still in blobs),
  or relabel the key truthfully. Also at 768/32 the label "largest cluster per shuffle" extends outside the drawing
  (my check, opening state) and the rightmost circle is clipped at the edge: fix with the redraw.
- **B2 — Readiness links to planned topics.** Neural Recording Noise…, EEG, Event-Related Potentials and MEG
  Measurement, and Intracranial Recording… are not in the manifest or the topics folder (navigation status "planned")
  but are linked as ordinary lessons. Required: mark each "(planned)" as the site does elsewhere.
- **B3 — 32 bursts per second overclaimed (opening and section 7).** "there is nothing left to find" and "close to the
  5 % a Gaussian rhythm gives" while ratio 4 gives 0.16 [0.10, 0.24], an interval that excludes 5 % (fresh Gaussian
  sessions: 0.06, 0.02, 0.04). Required: say the share falls toward chance, 7–16 %, still above it at ratio 4; drop
  "nothing left to find" (the opening must agree with the measured result).
- **B4 — Lab B and estimator table: wrong record count for the 16 s arm.** The readout says "Over 1,000 records in
  five worlds" for every arm and the table caption says "five worlds of 200 records"; the 16 s row is 30 records per
  world, 150 in all (estimators.py line 83). Required: state 150 records of 16 s for that arm/row.
- **B5 — Lab A instruction not shown by the lab.** Section 7 says long wavelets "smear them into a band"; at 15 cycles
  (150 ms, any background) the map still shows separate blobs; 3 cycles gives tall full-band bars. Required: describe
  what the lab shows (short wavelets: sharp in time, spread over frequency; long: narrow in frequency, longer in time).

### Minors
1. "found them in 66 to 35 %" (section 7): reversed range; say 66 % at one and 35 % at two per second.
2. "Run it yourself" says E1-d, E2-a, E5-c failed "as the sections say", but only E2-a is named by id; add the ids in
   section 5 (E1-d) and section 9 (E5-c).
3. "too low about as often as too high" (opening "as often as", section 7) is an unmarked post-finals observation
   (150 low vs 127 high over all cells; 26 vs 15 in the 0.41 cell): mark it and soften the opening.
4. Practice 7's outcome is effectively in the estimator table, E1-b and Lab B (2.75/2.07/1.73/1.37 dB and
   1.00/0.99/0.98/0.87 against the answer 2.73/2.06/1.72/1.35 and 1.00/0.97/0.98/0.88); consider a setting not shown.
5. E2-g: "phase-scrambled copies give the same threshold" — the median was 14.5 % higher; say "within 15 %".
6. Tapers key precision mixed (100.0000 %, 99.9990 %, 99.9720 %, 99.49 %, 94.62 %).
7. [source] mixed with [ours]/[choice] in one sentence (section 5 leakage sentence; section 7 burst-shape sentence),
   against the module rule and data-provenance.md's own statement.
8. README says the whole set took "about seven minutes"; finals.txt and the page say 590 s (about 10).
9. library_route's coherence line prints a median over 1–100 Hz (0.185) of a coherence that runs from near 0 to near
   1 across that band with a bias floor near 1/15; the page does not use it, but the label "x plus equal noise"
   invites reading 0.185 as one value: print it at named frequencies or say what the median mixes.
10. Section 9 text calls the top-right tail "blue dashes"; at 1280/16 and 390/32 the only blue dashed mark there is
    the 300 Hz line. Phase figure's dashed envelope is hard to see at 390.
11. raw-runs.json lacks e1_2611's `lab` key, so judge.py cannot be rerun from the record alone.
12. Opening "about as often as chance allows (at most 0.10)": 10/100 has a Wilson interval [0.055, 0.17].

## Author response to closure round 1

Built on port 7763 into dist-spectral (removed afterwards). No finals number changed; judge.py was not rerun on
fresh simulations.

Blocking:
- **B1** PixelsFigure: the field is now the plain 3 × 5 neighbourhood sum over √k (unit-scale), and the threshold is
  1.96 × the field's own SD, computed in the drawing; with seed 91 that fills 18 of 360 pixels (5.0 %), in blobs.
  Shuffle circles now stay inside the drawing (x from 8 to the right edge less the radius room), the label sits
  inside, and the drawing is 10 units taller so the label's descenders are no longer cut.
- **B2** Readiness: "(planned)" after the three links (Noise/Referencing, EEG/ERP/MEG, Intracranial). Multiple
  Comparisons unchanged.
- **B3** Opening and section 7: at 32 per second the share "falls toward chance, but with the rhythm four times the
  background it stays above it (0.16 [0.10, 0.24])"; "nothing left to find" and "close to the 5 %" removed.
- **B4** Lab B readout reads "150 records of 16 s (30 in each of five worlds)" for the 16 s arm and "1,000 records of
  4 s (200 in each of five worlds)" otherwise; the estimator table caption states the 16 s row's 30 per world, 150 in all.
- **B5** Section 7 now describes what Lab A shows: at 3 cycles each burst is a tall bar, sharp in time and spread over
  frequency; at 15 cycles each blob is narrow in frequency and stretched in time, wider than the burst itself; the
  background buttons change how much of the map stands out, and the band-power reading.

Minors:
1. "66 % of sessions at one burst per second and 35 % at two".
2. Section 5 names E1-d ("that line, E1-d, failed"); section 9 names E5-c ("One line, E5-c, failed").
3. Opening: "in both directions". Section 7: "over all cells 150 flagged sessions were too low and 127 too high, 26
   and 15 in the cell at 0.41 (counts seen after the final runs)". The counts are computed by make_results.py from
   raw-runs.json with judge.py's thresholds (stored under `after.band_direction` in spectral-results.js) and
   recomputed independently in check_claims.py.
4. Practice 7 now uses 8 s records (not used anywhere else on the page), seed 43, NW 5, 10 and 16 (9, 19, 31 tapers):
   predicted 1.49/1.01/0.79 dB, measured 1.48/1.01/0.80 dB, two-peak shares 1.00/0.96/0.15 (check_practice.py rerun;
   check_practice.stdout.txt). None of those values or settings appears in the table, E1-b or Lab B.
5. E2-g: "a threshold within 15 % of it … (14 % higher)", the percentage computed from results.
6. Tapers key: all five concentrations to three decimals.
7. Leakage sentence, burst-shape sentence and the specparam sentence split so no sentence carries [source] with
   [ours] or [choice].
8. README: "590 processor seconds, about ten minutes".
9. library_route.py prints the coherence at 2, 10, 18, 60, 100 and 300 Hz with a note on the 1/15 bias floor
   (rerun; library_route.stdout.txt).
10. Section 9 text: "to the left of the blue dashed line at 300 Hz"; the phase figure's envelope is now a thicker,
    lighter dashed line.
11. raw-runs.json: `lab` key added to e1_2611 from the saved results.json (no re-simulation). judge.py rerun from the
    record alone (runs rebuilt from raw-runs.json in a scratch folder): finals.txt byte-identical, results.json equal.
12. Opening: "in at most 0.10 of sessions in any cell (0.10 [0.06, 0.17] at its highest, near the 5 % a Gaussian
    rhythm gives)"; section 7 carries the same interval.

Checks after the repairs (evidence/ prefixed `closure1-`):
- 768/32 full sweep: 979 lab states, 0 faults; then the remaining steps (lab C every offset × every peak step at
  exponent 1.40 and 2.60; lab D every trial step × shares 0/0.45/0.9 × 3 draws and every share step at 5 and 200
  trials × 3 draws): 1,020 states, 0 faults. Keyboard checks ok, 0 console errors, opening state clean.
- 390/32 and 1280/16: figures, equations and lab opening states clean, 0 console errors. Pixels and phase drawings
  looked at in the 390/32 screenshots: 18 filled pixels in blobs, circles inside, envelope visible.
- check_claims.py on the final page text: 44 checks, 0 failures (new: band-power directions, the 32 per second
  interval, the 14 % surrogate difference, the 150-record row and the lab B readout).
- check_practice.py rerun after the Practice 7 change; whole output read (check_practice.stdout.txt).
- judge.py rerun from raw-runs.json alone: `closure1-judge-rerun-finals.txt`, byte-identical to finals.txt.
- Numbers in the body equal to a Practice 7 value by chance: 0.96 (band-power change, Wilson bounds) and 0.15 (a
  χ² bias, a table cell); neither is a multitaper spread or two-peak share.

## Closure recheck (round 2, 27 Dec 2026)

Server http://localhost:7744 (dist-review-spectral, build start 19:56:00); every topic source older (newest 18:24:04).
The 21 ledger hashes match the raw bytes. Scope: the round-1 items and regressions.

**Verdict: ACCEPT.**

- B1: PixelsFigure recomputed from its code (seed 91, field SD 0.883, threshold 1.96 × SD): 18 of 360 pixels filled,
  in blobs; looked at 390/32 and 768/32 — circles inside the drawing, label inside; the 768/32 opening check is clean.
- B2: "(planned)" after the three planned links, rendered. Multiple Comparisons still points to the existing page.
- B3: rendered "falls toward chance, but … stays above it (0.16 [0.10, 0.24])"; neither overclaim remains.
- B4: Lab B readout gives 150 records of 16 s for that arm, 1,000 of 4 s otherwise; the table caption carries the 16 s row.
- B5: the Lab A text now matches the lab (looked at 150 ms, 3 and 15 cycles, 390/32).
- Minors 1–12 checked in the rendered text or the files: all done. The phase figure's dashed envelope is still faint at
  390/32 (not blocking).
- Practice 7: 8 s records, seed 43, NW 5/10/16. check_practice.py rerun from a scratch copy: output identical
  (predicted 1.49/1.01/0.79, measured 1.48/1.01/0.80 dB, shares 1.00/0.96/0.15; 1.25/2.5/4 Hz checked by hand).
  None of these settings or values is in the body, the labels or a lab. 0.96 and 0.15 appear only as other quantities.
- judge.py rerun from raw-runs.json alone (no patching): finals.txt byte-identical, results.json equal.
- library_route.py rerun: stdout byte-identical to library_route.stdout.txt (the new per-frequency coherence lines).
- Regressions: opening-state layout checks at 390/32, 768/32 and 1280/16 found 0 faults and 0 console errors. No
  page overflow and nothing scrolls sideways on direct loads at 390 and 768. Process-word and JSX-comma scans clean.
  Lab controls were not re-swept: lab code changed only in Lab B's readout text, and the author's 768/32 full sweep
  is recorded.

## Full pass (29 December 2026): drawings, text and sources under the updated skill

Author's record, not an independent review. Drawing plan in research.md ("Drawing plan (full pass, Dec 2026)").

**Drawings added.** AmbiguityFigure (four small log-log spectra after Donoghue et al.'s Fig. 1c: peak lower, peak
moved to 11.8 Hz, the whole spectrum 1.5 dB lower, the aperiodic line flatter; each lowers 8–12 Hz power, by the
amount computed and printed under it); FieldSpreadFigure (an active patch of pyramidal cells, nested equipotential
contours, shanks A and B at two distances, a surface reference, and the two recorded traces in phase).
**Drawings changed.** ShoeFigure: the shoe is now a running shoe from the side (outsole and tread, midsole, upper,
heel counter, laces) with the pod clipped along its laces. TrialsFigure: cells inset so no dendrite crosses the
slab's edge.
**Text.** Section 2 names the shoe's parts and the pod's axis; section 8 now reports Donoghue et al.'s four-way
ambiguity from the full text, walks through the four panels and adds that band power is never zero; section 10
walks through the field-spread drawing and ties it to the fourth arrow panel and the shoe pods.
**Sources.** CONFIRMS and ADDS: Donoghue et al. 2020 read in full (PMC); "abstract only" removed. Cohen 2019,
Prerau et al. 2017 and the FieldTrip tutorial stay unread, each with a "Not read" note saying what it would have
checked. 3 bare "[source]" tags replaced; the tags that already named a source now link to it.
**Claim checker.** New section 6: no bare tag, every source links to a reference, Donoghue read in full, the
unread notes, the four drawn changes recomputed (each lowers the band by more than 0.5 dB) and tied to the drawing's
settings. The rendered page text refreshed from the final build.

**Completion check (29 December 2026, later the same day).** Zoomed shots at 390/32 showed TrialsFigure's basal dendrites still crossing the slab's side after the inset, and FieldSpreadFigure's outer contour running out past the slab's side. The cells are now clipped to the slab with a clipPath (a `<path>`, id from useId) and each contour stops inside the slab. The page text was saved at 1280/16 (evidence/page-text.txt had not been refreshed since 28 December) and check_claims rerun on it.
