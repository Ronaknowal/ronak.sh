# Review record: Neural Information Measures and Communication Metrics

## Author record

**Scope.** New lesson, topic `neural-information-measures-and-communication-metrics` (module row 28), full mode
(design, finals, page, labs, programs, practice). Design and its review: `research.md` and `design-review.md` in this
folder (round 25 applied; "Response to design review" and "Stage 2" at the end of `research.md`). Pilots in `pilots/`
(pilot4.py is the design review's program check of the dead-time world and the correction cost).

**What was built.**
- Page `src/learn/data/topics/neuro-information.jsx` (sections 1–12 with a skippable "Deeper" section 10, practice,
  endings); manifest line added after the page file was in place.
- Drawings `InfoFigures.jsx`: the things themselves before any plot: the experiment, the partition (world), before and
  after one count, the channel with the two circles, the exact table, why counting inflates, the three repairs as
  procedures, the decoder and its confusion table, timing words, the bin model, Strong et al.'s experiment
  (schematic), the speller and one selection's timeline, the backspace walk with the correction-cost strip, two
  confusion tables at equal accuracy, a calibration block. Plots `InfoPlots.jsx`: excess against tries, timing extra
  and decoder shares, rates against repetitions, block estimates. Labs `InfoLabs.jsx`: the counted table (3
  controls, 28 states), the speller (3 controls, 36 states). Primitives `InfoShared.jsx` (own copy), `ninfo-reader.css`.
- Model `src/learn/data/neuro-information-model.js` (exact tables and entropies for the drawings, same rules as
  `world.py`); results module written by `judge.py`.
- Programs `public/learn-code/neuro-information/`: `world.py`, `one_table.py` (+ stdout), `finals.py`, `judge.py`
  (+ stdout), README, data-provenance. The ten run files lie in `runs/` of this folder (0.4 MB each; not on the site).

**Finals.** Seeds 2800–2809, 342 processor seconds (seed 2800 timed first). With pilots and the program checks about
6.6 processor minutes of the 20 allowed. 15 of 16 success lines hold; **L9 failed** (timing world, bins ahead in 0.857
of studies at 20 tries against 0.9 asked; 0.967 at 40) and is printed as failed in section 6, the opening and the
answer give both shares. Two pilot-stage changes before any line was written (the speller's gain 0.9 → 1.5; a leaking
first decoder replaced) are stated on the page in section 12.

**Checks run by the author** (author self-review is not independent review):
- `python -B check_claims.py`: 65 of 65 checks (output `check_claims.stdout.txt`); `--break` fails as it must. It reruns
  `judge.py` and `one_table.py` in a temporary folder and compares byte for byte, checks the page's copy of the
  program output, checks sentences of the rendered page (`rendered-page.txt`) against numbers recomputed from the raw
  runs, checks every "at least / at most / within" unrounded, recomputes every practice number, and searches body,
  labels and all lab states for practice answers.
- `node check_page.mjs` at 1280/16, 768/32 and 390/32 (one size per call): no page overflow, no scrolling equation, no
  label under 12 px, no line or mark over a label, no label outside its drawing, in the opening state and in all 66
  lab states; every lab control takes keyboard focus; no console errors. Screenshots of every drawing and lab state
  at the three sizes were looked at.

**Open for the reviewer.** The opening's "1.2 bits" and "0.6 bits" are hypothetical ("suppose"); the first is the
plug-in of one_table.py's evening, so it returns in section 3. The world "null" of the programs is printed
"uninformative" on the page. No published interface speed is quoted (ruling). The one-minute strip in the speller lab
is an illustration from the model with a fixed seed (said on the page).

## Closure (round 1, 27 December 2026)

**Verdict: REQUIRED CHANGES (7 blocking, 6 minor).** Independent closure reviewer, server http://localhost:7746 (dist-review-ninfo, build started 13:40:53). Every topic source is older than the build start (newest: the page at 13:36:06). All 16 raw-byte SHA-256 hashes in `ledger-row-proposal.json` match.

### What was checked
- `python -B check_claims.py` rerun: 65 of 65, its stdout identical to `check_claims.stdout.txt` (judge.py and one_table.py reproduced byte for byte in a temporary folder).
- Every printed E1–E4 number in the opening, sections 3–9, the answer and the closing table compared with `judge.stdout.txt`. From the ten raw runs: L11 typed difference 5 − 4 repetitions = +1.225 ± 0.185 bits/min (t, 9 df), interval excludes 0; the formula's best is 4 repetitions and the typing best 5 in **all ten** runs. 15 repetitions: accuracy 0.99947, typed 14.25 of 27.57 (52 %). Wilson interval and calibration rates (0.664–0.927; 29.7, 20.2–36.0, 28.5 bits/min), the one-count posterior (2.56 bits), the decoder's choice at 7 (signal 5), the bin-model scores (0.0050, 0.0018, 0.0035) recomputed.
- Practices 1, 2 and 5 recomputed and correct. Practice 3 reproduced with `world.py` (0.737 bits, groups 0–3, 4–6, 7–10, 11+). Practice 4 checked against E2. Practice 6: see B5. Leak search of the body with the practices removed, every label, every aria-label and all 66 lab states at four sizes: no practice answer found. "0.13 bits" (an SD) and lab values starting with "0.75" are other quantities.
- Page checks rerun after the last wording edits (the author's `check_page.mjs`, plus a gap and leak pass), one size per call: 390/32, 768/32, 1280/32 and 1280/16. All 66 lab states at each size showed no page overflow, no scrolling equation, no label under 12 px, no line or mark over a label, no label outside its drawing, and no console errors. The only console line was one `ERR_INTERNET_DISCONNECTED` at 768, logged during a network outage. The largest control gap to the canvas or readout was 167/196 px at 390, 128/179 at 768, 136/191 at 1280/32 and 114/114 at 1280/16, all under the window. Every drawing at 390 and 768 was looked at; confusion pair and tables also at 1280/32 and 1280/16. JSX comma script and JSX line-break scan: clean. CSS braces balanced (50/50). Process-word scan of the page, labs, README, provenance and programs: clean.
- No published interface speed or patient result appears on the page. The only literature rate is Strong et al.'s fly H1 "up to 90 bits/s", given with its conditions. Wolpaw and Dal Seno are marked "not read" wherever they are named.

### Blocking
- **B1. "Never showed a gain" / "invented nothing" is false per study.** In the rate world, where timing carries 0 bits, bins were ahead in 37 % of studies at 10 tries, 31 % at 20, 30 % at 40 and 17–19 % from 80. In the dead-time world: 34 % at 10 tries and 27 % at 20. The opening ("It never showed a gain where there was none") and the answer ("invented nothing") drop section 6's "on average". The 86 % at 20 tries is a per-study share, so it needs the 31 % false share beside it.
  - *Fix:* in the opening, the answer and the closing table's decoder row, say that it never favoured timing on average where there was none, but that a single study had bins ahead in up to 37 % of rate-world studies (31 % at 20 tries), against 86 % in the timing world at 20 tries.
- **B2. The L9 failure is missing from the answer.** The answer leads with "found a real gain in 97 % of studies from 40 tries (86 % at 20)". It must also say that the planned bar, at least 90 % at 20 tries, was missed (line L9 failed). Section 6 and the printed success lines already say so; the opening gives both shares and needs only B1.
- **B3. The neighbour-error peak is not resolved.** The confusion-table MI per minute peaks at 3 repetitions in 6 runs and at 4 repetitions in 4. The mean difference between 3 and 4 is 0.085 ± 0.089 bits/min, an interval that includes 0. Section 8 ("highest at 3 repetitions … accuracy 0.425 … nothing at all can be typed") and L13 rest on the ten-run mean only.
  - *Fix:* say "highest at 3 or 4 repetitions (18.3 and 18.2 bits per minute; the runs split 6 to 4), where accuracy is 0.43 to 0.50 and a backspace speller types 0 to 0.1 bits per minute".
  - The answer's "peaked where nothing could be typed" can stand if it reads "(almost) nothing".
- **B4. The two worlds of section 4 are never defined.** "Informative" and "uninformative" head the table, the lab, the plot and the conclusions, but the page never says that the uninformative world gives every signal a mean of 6 knocks (data-provenance.md). The shipped programs, judge.stdout.txt and the success lines printed in section 12 (L2, L5) say "null world", with no bridge.
  - *Fix:* one sentence where the final runs are introduced: the informative world (means 1 to 12 knocks) and the uninformative world (mean 6 knocks for every signal, so MI = 0; called "null" in the programs).
  - With that sentence the rename changes no meaning; otherwise it is consistent.
  - Also change ExcessPlot's aria-label "bottom the null world" to match.
- **B5. Practice 6 contradicts the page's own model.** The task says each error needs "3 extra selections to clear (delete, confirm, retype)". In the page's walk (section 8; the lab's "2 (backspace, confirm)"), the retype is ordinary forward progress and is not part of k. Those words describe k = 2 (1 − 3(1 − p): A 5.6, B 8.7 letters/min, B stops at 2/3), not the solution's k = 3.
  - *Fix:* reword the task so that clearing an error takes three selections and the retype is not one of them (for example delete, confirm, confirm again). Or keep the wording and recompute with k = 2. Rerun the leak search afterwards.
- **B6. Sources rule (neuro-brief, "Sources, one rule").** Panzeri, Senatore, Montemurro and Petersen (2007) was refused by a Cloudflare bot check (research.md source log). It is named in Technical references ("could not be opened"). A refused document is named nowhere: remove it.
  - Dal Seno et al. is logged as "IEEE, not served". If that was a permission or paywall stop, the same rule applies: drop the name from section 8 and the references, and keep "the utility expression Thompson et al. print". The coordinator decides which case applies. As printed, it is clearly marked not read.
- **B7. "Left/right" for stacked panels.** At a 32 px font the confusion-pair figure is stacked at 390, 768 and **1280**; it is side by side only at 16 px. Section 7 says "The left table … The right table". Name the panels by their headings ("even errors", "neighbour errors").

### Minor
1. **Bin-model drawing.** Each "word scores …" label sits at the top of its panel, closer to the previous panel's baseline than to its own bars. At 390 and 768, 0.0018 (falling) reads as the rising panel's score, which contradicts the text "scores higher under the rising signal". Put each score beside its panel's name or under its own axis.
2. **Timing table.** The rate world's exact extra prints "-0.000" (negative zero, with an ASCII hyphen): print 0.000.
3. **Missing units in drawings.** The calibration block's "over the interval: 20.2 to 36.0" and "at the true accuracy 0.815: 28.5" need bits/min. The speller figure's mean-score plot has no axis or unit (noise SDs). The block plot marks 2.5 % but not 97.5 %.
4. **Practice 3's hint.** "Cut the cumulative totals near 0.25, 0.5 and 0.75" gives 0–2, 3–6, 7–9, 10+ (the nearest cuts). The solution's groups follow "where the cumulative total first passes" 0.25, 0.5 and 0.75: say that.
5. **Confusion-pair caption.** "Drawn six times darker so that they show": on the dark theme they are drawn six times stronger.
6. **Mixed terms.** The timing plot's axis says "share of repeats", the text and table "share of studies": use one. Section 6's "The opening's 'extra 0.6 bits' … is what the plug-in invents" is firmer than practice 4's "can be pure excess" and pre-empts that practice: write "can be entirely".

### Evidence
- Scratch: `scratchpad/closure/ninfo/` (run390.log, run768.log, run1280.log, run1280n.log, claims.out). Screenshots of every drawing and the lab end states at 390/32 and 768/32 are kept for the recheck; browser profiles are deleted.
- Coverage limits:
  - Quotations from Thompson et al. and Strong et al. were not re-fetched; I relied on the author's source log.
  - The control-gap pass measured every choice button to the canvas and the readout in all 66 states. The 1280 checks used an 844 px window, stricter than the 900 px rule.

### Author repairs (round 1)
- B1: opening, answer and closing-table decoder row say the decoder comparison never favoured timing on average where
  there was none, but a single study had bins ahead in up to 37 % of rate-world studies (31 % at 20 tries), against
  86 % in the timing world at 20 tries.
- B2: the answer says the planned bar (at least 90 % at 20 tries) was missed, line L9 failed; the opening says "short of
  the 90 % we had planned for"; the closing table "(planned: 90 %, missed)".
- B3: section 8: "highest at 3 or 4 repetitions (18.3 and 18.2 bits per minute; the runs split 6 to 4, and 3 minus 4
  repetitions is +0.085 ± 0.089 bits per minute, an interval that includes 0). There accuracy is 0.43 to 0.50, and a
  speller with a backspace types 0.0 to 0.1 bits per minute." Answer: "peaked (at 3 or 4 repetitions) where almost
  nothing could be typed". The split and the interval are computed by judge.py from the saved runs (no new simulation).
- B4: one sentence where the final runs are introduced defines both worlds (means 1 to 12; mean 6 for every signal,
  exact MI 0; "the programs call it 'null'"). ExcessPlot's aria-label says "uninformative world (every signal 6 knocks,
  exact MI 0)". check_page.mjs exempts that one phrase from its word test.
- B5: practice 6 now reads "Clearing an error takes 3 right selections (delete, confirm, confirm again), and retyping
  the letter afterwards is ordinary progress"; k = 3 and the solution stand; leak search rerun (check_claims part 4).
- B6: Panzeri et al. 2007 and Dal Seno et al. removed from the page (Dal Seno was never fetched, so the removal rule
  applies); section 8 and the references keep only "the utility expression Thompson et al. print".
- B7: section 7 names the panels "the table headed 'even errors'" and "the table headed 'neighbour errors'".
- Minor 1: each bin-model score printed under its own panel's name (caption says so). Minor 2: the rate world's exact
  extra prints 0.000 (text and table). Minor 3: calibration lines in bits/min; speller score plot gains dashed levels 0 and
  1.5 and the unit "noise SDs"; block plot marks 97.5 %. Minor 4: practice 3's hint says "where the cumulative column
  total first passes". Minor 5: "six times stronger". Minor 6: the timing plot says "share of studies"; section 6 says
  "can be entirely what the plug-in invents".
- check_claims.py: 73 of 73 (new checks for B1–B6 and negative zero); `--break` exits 1.
- Port: 7746 is held by the review server (not ours), so the repaired build is served on 7766 (dist-neuro-information).
- Page checks on the repaired build (dist-neuro-information, port 7766), one size per call: 1280/16, 390/32, 768/32 and
  1280/32: opening state clean, 66 lab states each with no new fault, no console errors. One fault found on the way
  (the calibration line "over the interval: … bits/min" too long at 390/32 and 768/32) was fixed by shortening it to
  "interval: …" before these final runs. ledger-row-proposal.json regenerated.

## Closure recheck (round 2, 27 December 2026)

**Verdict: ACCEPT.** Scope: the 7 blocking and 6 minor items of round 1, plus regressions. Server http://localhost:7746 (dist-review-ninfo, build start 16:09:26). Every topic source is older than the build start (newest: InfoFigures.jsx at 15:26:25). All 16 raw-byte SHA-256 hashes in the regenerated `ledger-row-proposal.json` match.

- **B1 closed.**
  - The opening, the answer and the closing-table decoder row now say that the comparison never favoured timing on average where there was none.
  - They add that single studies had bins ahead in up to 37 % of rate-world studies (31 % at 20 tries), against 86 % in the timing world at 20 tries.
  - Section 6 keeps "at most 37.0 %".
- **B2 closed.** The answer says the planned bar (at least 90 % at 20 tries) was missed and that line L9 failed. The opening reads "short of the 90 % we had planned for". The closing table reads "(planned: 90 %, missed)".
- **B3 closed.**
  - The new judge.py block prints "3 repetitions in 6 runs, 4 repetitions in 4 runs; 3 minus 4 repetitions +0.085 ± 0.089 bits/min". This is identical to my independent value-based recomputation from the saved runs in round 1.
  - The block picks entries by position in runs[0]'s E3 list. The E3 order is the same in every run, so the result is right; matching by value would be more robust (not blocking).
  - Section 8 now prints 3 or 4 repetitions, the 6-to-4 split, the interval, accuracy 0.43 to 0.50 and typed rates of 0.0 to 0.1 bits/min. The answer says "almost nothing".
- **B4 closed.**
  - One sentence defines both worlds (means 1 to 12; 6 for every signal, exact MI 0) and says "the programs call it 'null'".
  - ExcessPlot's aria-label is corrected.
  - check_page.mjs exempts only the literal phrase "the programs call it “null”". String.replace removes that one occurrence, so any other rendered "null" would still be flagged. My own copy of the checker has no exemption: it flagged only that sentence in the rendered text, and every other "null" sits in program code or printed output, which the new sentence now explains.
- **B5 closed.** The task now names three clearing selections (delete, confirm, confirm again) and says the retype is ordinary progress. k = 3 and the solution (5.5 and 6.6 letters/min; B stops at 0.75) are now consistent.
- **B6 closed.** Panzeri et al. 2007 and Dal Seno et al. no longer appear on the page, the labs, the README, the provenance file or the programs. Section 8 keeps "the utility for a speller that Thompson and colleagues print". Wolpaw 1998 stays "named only, not read".
- **B7 closed.** The confusion tables are named by their headings ("even errors", "neighbour errors").
- **Minor items:** all six closed.
  1. Bin-model scores now sit under each signal's name: rising 0.0050, falling 0.0018, even 0.0035, unambiguous at 390 and 768.
  2. The negative zero is gone: the table shows 0.000.
  3. Units added: the calibration lines read "interval: 20.2 to 36.0 bits/min" and "true accuracy 0.815: 28.5 bits/min". The shortened line sits directly under "formula's rate 29.7 bits/min" and below "95 % interval 0.66 to 0.93", so it still says that it is the rate over the accuracy interval, with its unit; the values recompute (20.21, 36.00). The speller score plot has dashed levels at 0 and 1.5 and the unit "noise SDs". The block plot marks 97.5 %.
  4. Practice 3's hint now says "first passes".
  5. The caption says "six times stronger".
  6. The timing plot says "share of studies", and section 6 says "can be entirely".
- **Regression checks:**
  - check_claims.py rerun: 73 of 73 hold.
  - Page checks at 390/32 and 768/32 (one size per call): in the opening state and all 66 lab states, no overflow, small label, line or mark over a label, label outside its drawing, or console error.
  - Control gaps at most 196 px.
  - No practice answer in the body, labels or lab states.
  - Changed drawings looked at: bin model, calibration, speller, block plot, timing plot, timing table.
- Evidence: `scratchpad/closure/ninfo/` (r2-run390.log, r2-run768.log, claims2.out, screenshots in r2-390/ and r2-768/). Browser profiles are deleted.

## Full pass (29 December 2026): drawings, text and sources

Author record, not an independent review.

- **Drawings.** Added the speller in use (person, scalp electrodes, amplifier, ADC, computer, transducer and control
  interface). Redrew as the real things: the recording session (head-fixed mouse, screen, electrode through a skull
  window, zoom to the tip beside one pyramidal cell), the sleeper carriage of the stand-in, and the channel (drawn
  twice, knocks and a cell). The fly figure's description now follows the paper. Plan and per-object rows:
  research.md, "Drawing plan (full pass, Dec 2026)".
- **Corrections.** The speller grid has 26 letters, a space and a backspace; the text and the drawing's label said
  "27 letters and space" (the key list and N_sym = 28 were already right). Section 3 said chance differences between
  counted rows "always push the value up, never down"; that holds on average, not for every draw, and now says so.
  Raw underscores in two drawing labels (N_tr, t_sel, N_occ) are now subscripts.
- **Sources.** Panzeri et al. 2007, refused on 27 December, read through the user's browser: it now sources the
  first-order formula (their eq. 4), adds their two-stimulus example and their trial ratios with conditions, names
  the first-order correction as Miller–Madow (which they say underestimates the excess, agreeing with our L3), names
  quadratic extrapolation, cites eq. 8 for the decoder bound, and adds their warning on timing codes and the shuffling
  step (not run here; marked untested). Strong et al.'s set-up details (tungsten microelectrode, display
  oscilloscope at 13.24 cm) added. Thompson et al.'s transducer and control interface name the computer's two parts.
  Every bare "[source]" now names its source and links to its reference entry; the reference list became an anchored
  list. Dal Seno 2010, Wolpaw 1998 and Panzeri & Treves 1996 stay unread and are named with what each would have
  checked; the old note that the first-order excess was "written out here" only is dropped, since Panzeri et al. now
  source it.
- **check_claims.py.** The check that Panzeri 2007 and Dal Seno were absent (the withdrawn rule) is replaced by checks
  that every quoted source number and phrase appears beside its source, that both sources are listed, that no bare
  "[source]" remains, that our numerators 9 and 1 for Panzeri's two neurons are computed, and that the grid has 26
  letters, a space and a backspace. No other check changed. The program outputs and results module are unchanged.
- **Not done here.** The browser checks (check_page at 390/32 and 1280/16) and the refresh of rendered-page.txt and
  rendered-labels.txt are run by the batch coordinator; check_claims.py's new lines fail until the page text is
  refreshed (verified by hand in the live page: every new phrase is present, no "[source]" or "27 letters" remains).

## Full pass completed (30 December 2026, second author of batch p5)

- Technical references: the three unread sources now carry DOI links (Wolpaw et al. 1998, 10.1109/86.712231; Dal Seno et al. 2010, 10.1109/TNSRE.2009.2032642; Panzeri & Treves 1996, 10.1080/0954898X.1996.11978656; metadata checked on Crossref).
- ExperimentFigure: the cell in the zoom is clipped to the slab outline with a `<path>` clipPath (id from useId).
- check_page found opening-state faults in the redrawn drawings at both widths, now fixed: the grating patches used a `<circle>` clipPath (counted as marks outside the drawing) and their unclipped stripe lines ran through the stimulus numbers; stripes are now drawn as chords inside the circle, with no clip. The carriage's top labels sat outside the drawing (the carriage moved down 12 units, canvas 312). The hand crossed "a set speed" (now "set speed", moved left). The zoom line crossed "head-fixed mouse" (label moved above the mouse's back). The Venn circles were `<circle>` shapes counted as marks on the labels inside them (now paths). The computer case's vent slots ran below its outline through "transducer" (the kit case is drawn at full size and scaled, so its parts stay inside).
- check_page.mjs: the per-state lab re-check now tests only that lab's own drawings for label faults (the opening state still checks every drawing on the page); with the new anatomy drawings, re-testing every drawing at each of hundreds of lab states took over 15 minutes per width. No test was removed or loosened.
- Final build dist-fp5 (port 7828): see the results below.
- Results on the final build: check_page 390/32 and 1280/16 opening state [] at both, 66 lab states with 0 new faults, keyboard ok, no console errors (browser-checks-fullpass.txt). rendered-page.txt and rendered-labels.txt refreshed from the 1280/16 run. check_claims.py: 87 of 87 checks hold.
