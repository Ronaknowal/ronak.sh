# Sampling, Aliasing and Quantization in Neural Recordings — review record

## Author record

Topic id `sampling-aliasing-and-quantization-in-neural-recordings`; page `src/learn/data/topics/neuro-sampling.jsx`;
drawings and labs `src/learn/components/lesson-labs/neurosampling-reading-flow/` (NspShared, NspFigures, NspLabs,
nsp-reader.css); lab arithmetic `src/learn/data/neuro-sampling-model.js`; numbers `src/learn/data/neuro-sampling-results.js`
(written by `make_results.py`); programs `public/learn-code/neuro-sampling/`. Design and design reviews: `research.md`
and `design-review.md` (rounds 11 and 16) in this folder.

**Scope.** What is lost and invented when a voltage becomes numbers: folding and the Nyquist frequency (Shannon's
theorem with its condition), the filter before the converter and its gain at the fold, the rate a spike needs (the
width rule, derived from the module's spike shape and stated conditionally), interpolation against sampling faster,
the step and its error (V_LSB²/12 with its condition; the topic note integrated), averaging below one step, bits
against the floor and the shrunken MAD, span and clipping, decimation of the field band, and (deeper) round-robin
skew and clock jitter. Filters are used, not taught (N7); spectra are not taught (row 454).

**Finals.** Ten worlds, seeds 801–810, run once after the thirteen lines were fixed; 60 s of processor time
(budget 10 minutes). Eleven lines passed; L8 (9-bit threshold fell 9.9 %, asked 15 %) and L13 (100–300 Hz ratio 1.08,
asked 1.2) failed and are printed as failed in their sections, in "Run it yourself" and in Readiness.

**Checks run by the author** (author checks are not an independent review):
- `node check_labs.mjs` (from the repository root): the labs' JavaScript arithmetic against the programs' saved
  results, every state in `spike_sampling.json` and `quantize.json`; largest difference 6e-14.
- `python -B check_claims.py rendered-page.txt`: every number in the prose and the rate and field tables against
  `results.json`, `fold.json`, `spike_sampling.json`, `quantize.json`; the one "at most" bound checked unrounded.
- `python -B check_practice.py`: every practice answer computed (output `check_practice.stdout.txt`); the answers are
  not stored in public/.
- `check_page.mjs` at 390/32, 768/32 and 1280/16 (Edge, persistent profile with the default font size set): labels
  at least 12 px, no label crossed by a line or mark, no mark outside its drawing, no page or equation overflow, no
  undefined/NaN; 306 lab states per size (Lab A: 7 rates × 12 tones; Lab B: 6 widths × 7 rates × 3 corners; Lab C:
  31 noise values × 3 trial counts); keyboard operation of sliders and choices.
- Process words and JSX run-ons scanned in every topic file.

**Open for the reviewer.** The spike widths of real tissue have no usable source (one was refused and is not
used), so no rate is recommended for real tissue; the width rule's constants hold for the module's spike shape and
a third-order filter only.

## Closure (round 1, 27 December 2026)

**Verdict: BLOCKED — six material items, then minors.** Served build: port 7727, `dist-review-nsampling`, build started 02:27:49; every topic source is older (page 01:57, figures 01:39, labs 01:23, programs ≤ 01:31). Ledger: all 24 raw-byte SHA-256 values in `ledger-row-proposal.json` recomputed and equal.

**Checked and holding.**
- Reruns (one thread): `fold.py`, `spike_sampling.py`, `quantize.py`, `library_route.py` give byte-identical stdout and JSON; `finals.py` gives a byte-identical `finals.txt` apart from the processor-time line (44 s against 60 s) and a `results.json` that differs only in `process_seconds`. So the current `world.py` (docstring edited after the finals) reproduces the run exactly; the AST claim is not needed to trust it.
- Width-rule constant: `finals.py` (hash equal to the frozen record) holds `RULE = {0.25: 4.3, 0.4: 2.8}`; its mtime 00:53:01 and `spike_sampling.stdout.txt` (00:51:21, products 4.08–4.25 and 2.57–2.75) both predate `finals.txt` (00:54:35); `pilots/pilot5.out` (before round 16) already holds 7.5 kHz × 0.567 ms = 4.25 > 4.2, so the raise corrects world-free arithmetic. Nothing on disk shows an earlier finals run; files alone cannot exclude a deleted one.
- Sukman & Stark: not named anywhere on the page, in `public/learn-code/neuro-sampling/` or in the lesson sources; one unnamed "Not used" line in the references. Neuropixels step withdrawn (section 8 explains why). Intan figures checked by me on page images of the 8 Dec 2023 datasheet: p. 6 (0.195 µV referred to the electrode at gain 192; 3rd-order Butterworth 10 Hz–20 kHz; complete DC rejection), p. 7 (2.4 µV r.m.s. typical, conditions blank, "< 15%"; 1.05 MHz; 32 amplifiers at 30 kS/s), p. 24 (0.12 at 2 f_H; "minimize aliasing"), p. 27 (±5.0 mV at 3.3 V; ±400 mV; 35 channels at 30 kS/s).
- N3's template is AST-identical to `signalling/stairwell.py`; mask, 6 × MAD ÷ 0.6745, downward crossings and greedy 1 ms dead time match N3's program; the page says "MAD scaled to a standard deviation". Borders: filters used not taught, f_c defined at its corner with the order stated each time; no windows or estimators (row 25 linked).
- L8 and L13 printed as failed in sections 8 and 10, "Run it yourself" and Readiness. The no-filter observation is marked "seen only after the run … we did not test why" in section 6. No rate recommended for real tissue.
- Practices: all eight recomputed (`check_practice.py` rerun; practice 5 by exact expectation); no answer in the body, drawing labels, aria labels or reachable lab states (Lab A cannot reach 230 kHz or 100 kS/s; Lab B has no 0.365 corner; Lab C's bump is 0.3 steps, not 0.4). `check_claims.py` on my own live-page text: 58 claims, 0 failed. `check_labs.mjs`: largest difference 6.45e-14.
- Browser (Edge, persistent profile, real default font): the record's `check_page.mjs` rerun by me at 390/32 and 768/32 on the current build (306 lab states each, 0 faults, 0 console errors, keyboard ok); my own clean shots with the site header hidden at 390/32, 768/32 and 1280/16 (`closure/nsampling/s390`, `s768`, `s1280` in the scratchpad), looked at: no page overflow, smallest drawing label 14.8 px at 390/32, tables styled at 1280/16, control gaps under one viewport. CSS braces balanced (46/46); no JSX run-ons; no comma-text hits; no process words or local paths.

**Material (block closure).**
1. *Closing table, "filter later"*: "where it is enough: never" contradicts section 6 of this page. In our worlds no filter at 10,000 per second lost 0.038 of the narrowest spikes against 0.178 with the filter (0.004 against 0.011 in the module's range), and the tissue floor rose 0.9 %. Fix: the row says where it was enough in our tissue worlds (marked seen after the run, cause untested) and where it misleads (anything that folds: a 31 kHz tone at 1 kHz; flat noise, salt water +107 %). The answer's "Put the filter before the converter" and Readiness's "why the filter has to come before" carry that condition.
2. *Interpolation against sampling faster* is overstated. Section 5 says "it beats sampling faster"; the closing table and Readiness say interpolation, "not a faster rate, recovers a peak". That holds for the sampled miss of one isolated, filtered spike. For detection, section 6's own arm shows 10,000 per second interpolated 3 times still lost 0.144 of the narrowest spikes, where 15,000 lost 0.053 and 20,000 lost 0.016. Fix: restrict the claim to the isolated spike's sampled peak wherever it stands, and print the detection result beside it in the closing table and Readiness.
3. *Section 7 and Lab C misname the measure.* "The expected average of 10,000 trials is off by only 0.046" is wrong. 0.046 is the expected r.m.s. error of one average (bias² plus spread ÷ N, `quantize.py` `averaged()`). The expected average itself is off by 0.009 (computed). The lab's "The averaged bump is off by X of its size" uses the same measure. Fix both wordings ("one average of N trials is typically off by …").
4. *The width rule without its shape condition.* The opening's rule sentence ("keeping 95 % of a spike's trough needs …") and the closing table's "what it says" state 4.3 as if it held for any spike. Fix: say "for the spike shape of this module, third-order filter at a quarter of the rate" in both places, as section 5 and section 11's last paragraph do.
5. *L8's and L13's reasons are readings after the run.* They are given as fact ("The reason is in the next table"; "spikes have slow parts"). Mark both as read after the run. For L8, also say on the page that the 15 % line was set on a pilot with 16 nearby cells, where 9 bits fell 19–22 % at a floor of about 10.9 µV, and that the finals world was raised to 32 cells before the run. That change after the line was set is missing from "What the first plan got wrong". Also note that the sweep at step ÷ floor 2 gives −13.6 %, not −9.9 %.
6. *The rate figure has no y-axis title in the drawing.* The meaning exists only in its aria label. Add a visible title, for example "change in the share of spikes found, against 30,000 per second (common band, reference threshold)".

**Minor.**
- L1's interval is printed [−0.022, 0.000]. Its upper end is −0.0004, so the loss is settled, but the dropped sign suggests the interval touches 0. Print −0.0004 or say "settled".
- Practice 7 was computed by adding an independent noise source. The edit the practice asks for (2.4 → 6 in `world.py`) gives 10.89 → 11.37 µV, +4.4 %, not 10.88 → 11.34, +4.2 %.
- Lab B with "no filter" still reads "The filter keeps 1.000 of the trough".
- Lab A at a tone of exactly half the rate says "below half the rate, it keeps its place".
- Lab A at a high tone and a low rate (60 kHz at 5 k) draws the tone as a solid band that hides the samples and the alias line.
- Lab C prints "−0.000" (noise 1.5, one trial).
- Rate figure: at 20 k the module circle and the middle diamond overlap.
- The group "0.25 to 0.33 ms, narrower" holds one module-range cell in world 802 (width just above 0.35, trough-to-peak under 0.33). Say that groups are by trough-to-peak.
- Opening: the chip "stores every channel at 30,000" — the datasheet says up to 30 kS/s each.
- The pre-registered 7.5 k arm (module range −0.037) is not printed.
- D4 (trough-to-peak marks, spectra) and D7 (width-rule boundary) are simplified against the design.
- Section 10: "folds everything between 1,250 and 15,000 Hz into the field band" should say into 0–1,250 Hz, part of which is the field band.

Evidence: `closure/nsampling/` in the scratchpad (rerun/, p7/, b390/, b768/, s390/, s768/, s1280/, intan/).

## Corrections

Answer to closure round 1. No new simulation: every number below is read from the saved finals (`public/learn-code/neuro-sampling/results.json`, `quantize.json`, `spike_sampling.json`), except practice 7, recomputed by `check_practice.py` itself.

**Material.**
1. *Filter later.* The closing-table row now reads: enough in our tissue worlds, seen after the run and cause untested (no filter at 10,000 lost 0.038 of the narrowest spikes against 0.178 with it; 0.004 against 0.011 in the module's range; floor +0.9 %). It misleads for anything that folds: a 31 kHz tone at 1 kHz; flat noise, as in salt water (+107 %). The answer's "Put the filter before the converter" and Readiness carry the same condition.
2. *Interpolation.* Section 5, the closing table and Readiness now limit it to the sampled peak of one isolated spike (0.35 at 10,000: interpolated 1.000). The detection numbers stand beside it: 10,000 interpolated ×3 lost 0.144 of the narrowest, 15,000 lost 0.053, 20,000 lost 0.016.
3. *Averaging measure.* Section 7: "one average of 10,000 trials is typically off by 0.046 of the response's size (r.m.s. over the bump, spread and bias together), and the expected average itself by only 0.009". The 0.009 is `averaged(0.5, ∞)`, the same in `quantize.py` (0.00937) and the JS port. Lab C's readout now says "One average of N trials is typically off by X (r.m.s.); the expected average itself is off by Y", and so does its aria label.
4. *Width-rule condition.* The opening's rule sentence and the closing table's "what it says" now carry "for this module's spike shape, third-order filter at a quarter of the rate". Readiness too.
5. *L8 and L13.* Both reasons are now marked as our reading after the run. L8: the page says the 15 % line was set on a 16-cell pilot (9 bits −19 to −22 %, floor about 10.9 µV), and the world went to 32 cells before the final run with the line unchanged. It also prints the sweep's −13.6 % at step ÷ floor = 2. The same point is added to "What the first plan got wrong" and Readiness. L13 also prints the 100–300 Hz non-field r.m.s. with and without filtering first (11.40 against 12.26 µV).
6. *Rate figure.* There is now a visible axis title in the drawing, "change in share of spikes found" (top left, 12 px or more). The full measure is in the caption and aria label.

**Minor.**
- L1's interval: interval ends that would round to zero keep a fourth decimal (page `end()`, `check_claims.py` `end()`). L1 now reads −0.011 [−0.022, −0.0004], "small but settled".
- Practice 7: `check_practice.py` now applies the edit the practice asks for (2.4 → 6 in an in-memory copy of `world.py`, same seed). World 801: 10.778 → 10.892 µV (+1.1 %) at 2.4 µV; 10.888 → 11.365 µV (+4.4 %) at 6 µV. The solution reads 10.89 → 11.37, +4.4 %, against 1.1 % in the same world. `check_claims.py` ties it to that stdout.
- Lab B, no filter: "With no filter the trough reaches the converter whole", plus "unfiltered trough" in the readout and aria label.
- Lab A at exactly half the rate: "exactly at half the rate, it stays there".
- Lab A, 60 kHz at 5 k: the tone is drawn at stroke 0.6 and opacity 0.35 when it has more than 40 cycles in view. Samples and the alias line stay visible (shot looked at).
- Lab C: the correlation prints 0.000 below half a unit in the last place, never "−0.000".
- Rate figure: group offset raised from 1.8 to 7 px. The 20k marks no longer overlap (shots at 1280/16 and 390/32 looked at).
- Groups: the middle group heading drops "narrower", and section 6 says groups are by trough-to-peak (one module-width cell in world 802 falls in the middle group).
- Opening: "can store each channel at up to 30,000 samples per second".
- The 7.5k arm is printed in section 6: module range −0.037 [−0.057, −0.016], band 300–3375 Hz, own threshold.
- D4 and D7: simplified against the design and left so. D4 shows the shapes without trough spectra, because spectra belong to row 25 (not taught here). D7 shows loss against rate per trough-to-peak group, not against trough-to-peak per rate with the rule's boundary. The boundary is given by the met/unmet numbers (0.003, n 780; 0.098, n 326) in section 6.
- Section 10: "folds everything between 1,250 and 15,000 Hz into 0–1,250 Hz, part of which is the field band".

**Checks after the fixes.** Rebuilt on 7712 (build-one-lesson). `check_page.mjs` at 390, 768 and 1280 with 16 and 32 px: 306 lab states per size, 0 faults, 0 console errors, keyboard ok, control gap under one viewport (see `check_page.txt`). `check_claims.py`: 70 claims, 0 failed, on the 1280/16 page text, now `rendered-page.txt`. It still fails on a one-digit change (0.009 → 0.008 gave 1 failure, exit 1). `check_labs.mjs`: largest difference 6.45e-14. `npm run check:content` passed. Ledger re-hashed with `make_ledger_row.py`.

## Closure recheck (round 2, 27 December 2026)

**Verdict: ACCEPT.** Build started 03:21:11; every changed source is older (page 03:05, figures 03:08, labs 03:02, shared 03:02). The 24 ledger hashes were recomputed and all match.

**Listed items, verified on the served page.**
- **Material 1 to 5:** read in my own live text at 390/32.
  - The filter-later row is now "enough in our tissue worlds, seen after the run, cause untested". It prints 0.038 vs 0.178 and 0.004 vs 0.011, the floor +0.9 %, and misleads for anything that folds. The answer and Readiness carry the condition.
  - Interpolation is limited to one isolated spike's sampled peak, with the detection numbers beside it (0.144 against 0.053 and 0.016) in section 5 and the closing table.
  - Section 7 and Lab C give 0.046 as one average's r.m.s. error and 0.009 as the error of the expected average. 0.009 agrees with `quantize.averaged(0.5, ∞)` = 0.00937.
  - The width rule carries "for the spike shape this module uses, third-order, corner at a quarter of the rate" in the opening, the closing table and Readiness.
  - L8 and L13 reasons are marked as readings after the run. The page states the 16-cell pilot (−19 to −22 %, floor about 10.9 µV) and the change to 32 cells, prints −13.6 % at step ÷ floor = 2, and repeats the 16-to-32 change in "What the first plan got wrong" and Readiness.
- **Material 6:** the rate figure shows "change in share of spikes found" inside the drawing; I looked at it at 390/32.
- **Minors:**
  - L1 now reads [−0.022, −0.0004].
  - Practice 7: `check_practice.py` rerun; its output is identical to the saved stdout (10.888 → 11.365, +4.4 %), which matches my own literal edit from round 1.
  - Lab B's no-filter readout: "the trough reaches the converter whole".
  - Lab A at 15 kHz / 30 k: "exactly at half the rate, it stays there", plus the phase caveat.
  - Lab A at 60 kHz / 5 k: the tone is now faint; samples and alias line are visible (shot looked at).
  - Lab C prints 0.000, not −0.000.
  - Rate figure marks at 20 k are separated.
  - The 7.5 k arm is printed (−0.037 [−0.057, −0.016], with the changed band stated).
  - The middle group heading is fixed, and so are the opening's "up to 30,000" and section 10's "0–1,250 Hz".
- **Regressions:** `check_page.mjs` at 390/32 on this build: 306 lab states, 0 faults, 0 console errors, keyboard ok, no overflow. `check_claims.py` on my live text: 70 claims, 0 failed. No practice answer in the body or drawing labels; the new world-801 figures 10.778, 10.892, 10.89 and 11.37 appear only in the solution.

**Minor, not blocking.**
- Lab A at exactly half the rate still ends with "Nothing in the twelve numbers tells which of the two tones made them". There the tone and its alias are the same tone.
- "What the first plan got wrong" says the 32-cell change is "part of why that line failed" without the "our reading" marker used in section 8.

Evidence: scratchpad `closure/nsampling/r2-390/` and `closure/nsampling/r2s/`.

**Closure round 2 minors.**
- Lab A, at exactly half the rate: the closing sentence now reads "Here the tone and the slowest tone through its samples are the same tone." It no longer says "which of the two tones made them". The other states are unchanged.
- "What the first plan got wrong": the 32-cell sentence now says "in our reading after the run, it is part of why that line failed".
- Rebuilt on 7712. check_page.mjs at 1280/16: 306 lab states, 0 faults, 0 console errors. The rendered page, labels and links text was re-rendered. check_claims.py: 70 claims, 0 failed. npm run check:content passed. Ledger re-hashed.

## Diagrams added (27 December 2026)

Owner's request: draw the objects the lesson explains, and let the prose walk through each drawing. New and changed drawings are in `NspFigures.jsx`, original SVG on the lesson's primitives and ink meanings (amber: what is wanted from the tissue; blue: the recording set-up; warn: what is invented or lost).

- **PathFigure** upgraded (`path`), §2 (audit item 1). Each stage now draws the signal as it leaves it:
  - the spike in the tissue;
  - the same spike with the amplifier's noise;
  - after the low-pass, with what it removed drawn faint in warn and the corner named (7.5 kHz, a quarter of the rate);
  - the sample clock as stems, one every 33.3 µs at 30,000 per second;
  - the rounding as coarse steps, with the chip's 0.195 µV named;
  - the stored integers.

  The caption says the trough is a 100 µV choice and the steps are drawn coarse to be seen. The paragraph after it gained one walk-through sentence. The old icon boxes were removed.
- **BandsFigure** (`bands`), §9 after the paragraph that splits a channel into two bands (audit item 2). One voltage, a field and spikes, goes into a field branch (0.5–500 Hz, 2,500 per s, wide span, few samples) and a spike branch (0.3–10 kHz, 30,000 per s, fine step, many samples). These are the probe datasheet's figures as the page quotes them. A walk-through sentence follows.
- **DecimateFigure** (`decimate`), §10 after the paragraph on decimation (audit item 3). Two spectrum sketches from 0 to 15 kHz:
  - keeping every twelfth sample folds the spikes and the hash above 1,250 Hz into the kept 0–1,250 Hz (salmon arrows);
  - filtering first removes them before anything is dropped.

  A walk-through paragraph follows.
- **MuxFigure** (`mux`), §12 after the paragraph on one converter (audit item 4). Channels through a switch into one converter (1.05 million per s), and a time line on which neighbouring channels are read 0.952 µs apart and the same channel again after 33.3 µs. The gaps are not to scale, which the caption says. A walk-through sentence follows.

Not drawn as an extra: the simulated electrode of section 6 (cells, hash, artifacts, detector) stays in words and tables. Its parts are each drawn elsewhere: the spike shapes, the path, the band, the threshold and the staircase.

No practice answer appears in a label or in the body; I searched the labels and body for every number in the practice solutions.

Checks on the build `dist-diag-multi`:
- `check_page.mjs` at 1280/16, 390/32, 768/32 and 390/16: no fault in the opening state, 306 lab states with no new fault, no console errors. A first 1280/16 run found the "ADC" label inside a rectangle mark; the box is now drawn as a path, and every size was rerun clean on the final build.
- I looked at the new figures at 390/32, 768/32 and 1280/16.
- `rendered-page.txt`, `rendered-labels.txt` and `rendered-links.txt` were re-rendered at 1280/16. `check_claims.py`: 70 claims checked against the page, 0 failed. The checker was not changed.

## Diagram review (27 December 2026)

Independent reviewer; did not draw these. Build `dist-drev-nsp`, port 7761. `check_page.mjs` at 390/32, 768/32 and 1280/16 (text): no fault in the opening state, 306 lab states with no new fault, no console errors. I looked at PathFigure, BandsFigure, DecimateFigure and MuxFigure at all three sizes.

`git diff` of `neuro-sampling.jsx`: insertions only. The "Read it from the top" paragraph gained its walk-through sentence. No claim, number, condition, mark, link, practice or program output changed.

Page text and labels were rendered fresh at 1280/16. They are identical to `rendered-page.txt` and `rendered-labels.txt`. `check_claims.py <fresh page-text>`: 70 claims, 0 failed. The checker does not read labels, so I compared every number in the practice solutions against the drawing labels: none appears there that is not also in the body.

Per figure:
- **PathFigure**: right.
  - The signal is drawn at each stage: noise added, the filter's loss in faint salmon with the 7.5 kHz corner, stems every 33.3 µs, coarse steps labelled 0.195 µV, then integers.
  - The integers come from the sketch's 100 µV trough [choice] divided by 0.195 µV. They are honest as a sketch, and the caption says so.
- **BandsFigure**: the content is right. The bands, the rates (2,500 against 30,000, drawn as 1 dot to 12) and [source] are correct. See change 1.
- **DecimateFigure**: right.
  - The kept band is 0–1,250 Hz. Spikes and hash fold into it when every twelfth sample is kept, and the low-pass removes them first.
  - The field band is amber, 0–500 Hz.
- **MuxFigure**: right. One converter at 1.05 million/s, neighbours 0.952 µs apart, the same channel again after 33.3 µs. "Not to scale" is stated.

Verdict: **REQUIRED CHANGES** (one):
1. **BandsFigure**: two problems.
   - (a) The spike branch is drawn at the same scale as the input, with a sample dot every 2 of 160 steps. At 390/32 and 768/32 the dots merge into a thick bar, and the spikes are dips of a few pixels, so the branch that should show "spikes with a fine step" shows almost nothing. The caption's point, that each branch has its own gain, is not drawn.
   - (b) Each branch's three lines ("0.5–500 Hz, 2,500 per s, wide span" and "0.3–10 kHz, 30,000 per s, fine step") sit at x = 4, under the "at the electrode" trace and the left margin. They do not sit under their own branch, so the field band's figures read as the input's.
   - Fix: draw the spike branch at a larger gain (e.g. spikes 3–4× taller and the field removed), and thin the drawn dots or show a short zoomed stretch so that individual samples can be seen. Put each branch's three lines under or beside that branch's trace, at x ≈ 128.

Still only in words (not required this pass):
- Section 9's clipping: a value beyond the span is recorded as the span's end. A trace flattened at ±span would draw it.
- Section 12's timing error: the error is about the slope × δt. One sample instant moved along a steep flank would draw it.
- The simulated electrode of section 6 stays in words and tables, as the record explains. I accept that, since each of its parts is drawn elsewhere on the page.

## Diagram changes after the diagram review (27 December 2026)

1. **BandsFigure.**
   - The two branches are now titled "field: low gain" and "spikes: high gain".
   - The spike branch is drawn at three times the field branch's gain on the spikes, so they fill its span, with samples drawn every 8th point. The field branch is drawn every 16th point.
   - Each branch's spec lines (band, rate, span) sit directly under its own trace.
   - The caption and the walk-through now say that each branch's span is set by its own gain.
2. **New figure: ClipFigure (section 9).**
   - A schematic trace with spikes and one slow artifact runs past the end of the span. The recorded trace follows the voltage inside the span and is flat at the end where the artifact exceeds it (salmon, "clipped: lost"). The spike riding on the artifact is lost with it.
   - It uses no numbers. A walk-through sentence follows it.
3. **New figure: JitterFigure (section 12).**
   - A sine wave with the same small delay δt applied at a steep flank and at a trough. The error, about slope × δt, is a visible bar on the flank and almost nothing at the trough.
   - It uses no numbers. A walk-through sentence follows it.

No number, claim, mark or link changed.

**Checks**
- check_page at 1280/16 (text), 390/32, 768/32 and 390/16: opening state [] and 306 lab states with 0 new faults; console errors 0.
- check_claims.py on freshly rendered text: 70 claims, 0 failed.
- integrate touch done.

## Diagram recheck (27 December 2026)

Same reviewer. Build `dist-drev-nsp`, port 7761, browsers run through `browser.sh`. `check_page.mjs` at 390/32, 768/32 and 1280/16 (text): no fault in the opening state, 306 lab states with no new fault, no console errors. `check_claims.py <fresh page-text>`: 70 claims, 0 failed. The lesson diff is still insertions only, plus the walk-through sentence on the "Read it from the top" paragraph.

1. **BandsFigure**: fixed.
   - The branches are titled "field: low gain" and "spikes: high gain", and the spikes now fill the spike branch.
   - Each branch's band, rate and span sit under its own trace. The caption says only every few spike samples are drawn.
   - Optional: at every 8th point most spikes carry no drawn sample. Drawing the spike branch's dots smaller and denser on the spikes, for example every 2nd point within each spike, would show that 30,000 per second does sample a spike.
2. **ClipFigure** (new, section 9): right.
   - Dashed span ends. The recorded trace follows the dotted voltage inside the span and is flat (salmon) where the artifact runs past the end.
   - The spike riding on the artifact is lost. No numbers are used, and the walk-through follows.
3. **JitterFigure** (new, section 12): right.
   - The same δt is applied at a steep flank and near a trough: a large salmon error bar on the flank and almost none at the trough.
   - The labels match "error ≈ slope × δt". The walk-through follows.

No regression in the other figures.

Verdict: **ACCEPT**.

## Optional diagram change after the diagram recheck (27 December 2026)

**BandsFigure, spike branch.**
- Every sample on a spike is now drawn as a smaller dot. Between spikes, samples are still drawn every 8th point. So each spike visibly carries samples.
- The caption now reads "only every few drawn between spikes, every one on them".

No number, claim, mark or link changed.

**Checks**
- check_page at 1280/16 (text), 390/32, 768/32 and 390/16: opening state [] and 306 lab states with 0 new faults; console errors 0.
- check_claims.py on freshly rendered text: 70 claims, 0 failed.
- integrate touch done.

## Diagram recheck 2 (27 December 2026)

Same reviewer. Build `dist-drev-nsp`, port 7761, browsers run through `browser.sh`. `check_page.mjs` at 390/32 and 1280/16 (text): no fault in the opening state, 306 lab states with no new fault, no console errors. `check_claims.py <fresh page-text>`: 70 claims, 0 failed.

**BandsFigure**: every sample is now drawn on each spike, so the spike branch visibly samples its spikes. The caption says so: every few samples between spikes, every one on them.

No regression.

Verdict: **ACCEPT**.


## Full pass (29 December 2026): drawings, text and sources

Author record, not an independent review. Drawing plan and source log: research.md, "Drawing plan (full pass, Dec 2026)".

**Drawings added** (src/learn/components/lesson-labs/neurosampling-reading-flow/NspSetupFigures.jsx):
- RigFigure (section 2): the set-up as objects — probe in cortex, nearby and distant cells, flex cable, headstage with the chip, cable, computer. PathFigure now follows it as the signal view.
- ChannelFigure (section 4): the chip with its lid cut away (32 amplifiers, one converter) and one channel as a circuit — differential amplifier, third-order low-pass (RC pole + Sallen–Key), multiplexer, sample-and-hold with clock, converter.
- ElectrodeWorldFigure (section 6): what one simulated world stands for — electrode, nearby wider (pyramidal) and narrower (basket) cells, distant cells, the three kinds of voltage.
- BandsFigure rewritten: the Neuropixels probe tip and base, one site split into two amplifier/converter branches; old BandsFigure deleted from NspFigures.jsx.

**Text changes:** section 2 walks through the rig and says what it makes clear (every loss is fixed on the headstage); section 4 walks through the channel circuit and ties the hold switch to the sample of section 3; section 5 matches the module's widths to real pyramidal and PV cells; section 6 walks through the world drawing; section 9 gives the probe makers' reason for 10 bits and the split, then walks through the new bands drawing; the closing-table row of the width rule now gives the real-tissue number; the marks legend says sources are named and linked.

**Source changes:**
- Restored: Sukman & Stark 2022 Table 1 widths (PV 0.29 [0.25–0.35] ms, pyramidal 0.77 ms) and the rates the width rule asks for: 14.8, 17.2 and 5.6 thousand per second [ours] (round 16 had removed them under the old rule). Caveat printed: widths from 1–5000 Hz, 20 kHz recordings.
- Added: Jun et al. 2017 (10 bits for base area and power; band split), with the field band attributed separately (0.5–1000 Hz in the paper, 0.5–500 Hz in the imec datasheet); Shin & Moore 2019 (FS threshold ≤ 0.4 ms).
- Notes removed: "Its makers' own reasoning is in a paper we could not read"; "We recommend no rate for real tissue … no source … we may use"; the "Not used" reference item. Notes kept: none needed.
- Bare or ambiguous source tags replaced: 10 "[source: datasheet …]" now name the Intan or imec datasheet, 2 bare "[source]" in figure captions named; every page tag links to an id in Technical references.
- check_claims.py: new checks for the restored widths and rates, the Jun band attribution, the absence of the withdrawn notes and of bare tags.

**Finishing (29 December 2026):** RigFigure: the "distant cells: the hash" label moved to the bottom right of the slab (at 390/32 it crossed the shank's tip and a faint cell's dendrites); the left faint cell raised 14 units; the slab texture cleared under the new label place. No text referred to the label's position.

**Checks:** check_claims 77 of 77 (page text saved at 1280/16 on 29 Dec); check_page 390/32 and 1280/16: opening state clean, 306 lab states with 0 new faults, console errors 0. `npm run check:content` and `node scripts/find-jsx-comma-text.mjs` pass.
