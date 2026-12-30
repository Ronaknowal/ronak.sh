# Review record: Neural Population Coding & Tuning Curves

## Author record

**Scope.** New lesson, topic `neural-population-coding-tuning-curves`, full mode (design, finals, page,
labs, programs, practice). Design and its two reviews: `research.md` and `design-review.md` in this
folder (round 17 and the round-19 addendum applied; responses at the end of `research.md`).

**What was built.**
- Page `src/learn/data/topics/population-coding.jsx` (13 sections, practice, endings); manifest line added.
- Drawings `PopFigures.jsx`: ten mechanism drawings before the plots (D1 the reaching experiment, D2 a
  tuning curve from trials, D3 the ring and its tuning curves, D4 one trial's hill, D5 the four readouts,
  D6 coverage and unequal peaks, D7 slope over spread, D8 gaps, D9 three noises as causes, D10 shuffling),
  the information curve, and four result plots (error against count, coverage bias, width and window,
  the sway limit). Labs `PopLabs.jsx`: the keeper's readouts (5 controls), shared noise (3 controls).
- Model `src/learn/data/population-coding-model.js` (JavaScript port of `world.py`); results module
  written by `judge.py`.
- Programs `public/learn-code/population-coding/`: `world.py`, `one_trial.py` (+ stdout), `finals.py`,
  `judge.py` (+ stdout), `runs/seed_1900…1909.json`, README, data-provenance.

**Finals.** Seeds 1900–1909, 11.9 processor minutes. 15 of 17 success lines hold; L12 and L15 fail and
are printed as failed on the page. Two pre-final changes after development-seed runs (ridge list widened;
L12b added) are stated on the page in section 12 and section 8.

**Checks run by the author** (author self-review is not independent review):
- `python -B check_claims.py`: 47 of 47 checks; `--break` fails as it must. It reruns `judge.py` and
  `one_trial.py` in a temporary folder and compares byte for byte, compares the drawings' trial with the
  program's, compares the JavaScript model with `world.py`, and checks typed numbers and practice leaks.
- `python -B check_practice.py` (output saved): every practice solution was run once.
- `node check_page.mjs` at 390, 768 and 1280 px with 16 px and 32 px default fonts (results below), with
  every slider of both labs swept through every step and a grid of states.
- `node scripts/find-jsx-comma-text.mjs` on the three JSX files: nothing found. `npm run check:content`:
  passed.

**Browser results (final build, port 7735, `check_page.mjs`, persistent Edge profile with a real default font).**
- 390, 768 and 1280 px, each at 16 px and 32 px: no page overflow, no label smaller than 12 px, no label
  crossed by a line or mark, no label outside its drawing, no scrolling equation, no empty cell, no
  undefined/NaN/Infinity, no console error (opening state empty at all six sizes).
- Full lab sweeps (every step of every slider, a grid of 162 Lab 1 states, every Lab 2 noise × size ×
  count): 493 states each at 390/32 (final build), 768/32 and 1280/16 (build before the last label fixes
  in static drawings and two readout sentences; labs unchanged since but for those sentences), with 0
  faults. Earlier sweeps found label collisions in Lab 1's ring and a too-strong mist sentence; fixed.
- Control distance: the gap from the last control to its drawing stays under one window (largest 449 px
  of 844 at 768/32 and 1280/32).
- Rendered text (`rendered-page.txt`, `rendered-labels.txt`) scanned for raw TeX, run-ons, process words
  and practice answers: none found (25.44, an RMS in a table, is not practice 5's 25.4°).

**Open for the closing review.** L12 and L15 failed and are printed so. The fitted line's extra cost under
mist is reported without a cause. Kafashan et al. is cited as the preprint (journal page answered 503).
The 1982 Georgopoulos paper and Moreno-Bote 2014 stayed unread (bot checks). Practice 1's solution
reports a flip the design did not expect.

## Closure (round 1, 27 December 2026)

Independent closure reviewer; did not write the lesson. Server http://localhost:7735 serving `dist-review-popcode` (index assets match the dist); build started 2026-12-27 08:16:06, and every topic source (page, PopFigures/PopLabs/PopShared, pop-reader.css, model, results, programs, runs) is older. Evidence: `scratchpad/closure/popcode/` (run-*.log, out/, look/, gaps.mjs).

**Verdict: NOT ACCEPTED: 4 material defects.** The numbers, programmes, practice and lab behaviour are sound. The blocking items are source fidelity, a false selection description, and one label collision.

### Material (block closure)
1. **Georgopoulos 1982 is unread, but the page gives it a task the read source does not describe** (section 1 prose, and the D1 label "handle at the centre"). "while the arm moved a handle from the centre to one of eight targets, 45° apart" is not in Mahan & Georgopoulos 2013. I checked the full text (fetch tool, all 135k characters). The review says only "arm movements in space" and "8 movement directions (every 45°) used in those experiments (Georgopoulos et al., 1982)". It mentions no handle, centre or targets, and the only manipulandum it names is an isometric one used with human subjects. Fix: keep only what the review says (the arm moved in eight directions, 45° apart). Either drop "handle at the centre" from D1 or label it as our schematic and not the 1982 apparatus.
2. **The eight-direction caution is credited to "some authors", but the review itself says it**, impersonally: "it is possible to attribute the wide presence of cosine tuning (i.e., a tuning midwidth of 90°) …". Fix: "the same review notes that it is possible to attribute …" (or quote "it is possible to attribute" verbatim). Drop "some authors".
3. **The gaps drawing (D8) is disclosed as chosen, but the selection rule printed in its caption is false.** The caption says the narrow-meter trial is "the first of the numbered trials 41 to 79 with an error over 45°", and that the broader-meter trial is "the first one drawn". I re-ran the page's own model (`faces(16)`, Δt 0.05 s, lantern 11.25°, `rng(seed)`; script `gaps.mjs`). At ν = 64 the first seed in 41–79 with an error over 45° is **47** (169°). The drawing uses **67** (174°), and 40, 47 and 49 also qualify. The broader trial uses seed 43, not the first (41). Fix: state plainly that both trials were picked by hand (seeds 67 and 43) to show one large error and one ordinary trial, keeping the 27% share. Or apply the stated rule and draw seed 47.
4. **Shuffle drawing (D10): the column headings run together** as "60°60°, shuffled" at 390/32, 768/32 and 1280/16 (out/768-32-fig-shuffle.png, out/1280-16-fig-shuffle.png, look/L390-32-shuffle.png). The automatic label check misses it because the boxes touch without overlapping. Fix: separate "60°" from "60°, shuffled" (move the column, or rename the heading "60° shuffled" in its own column).

### Judged as asked
- **Pre-final changes (ridge list, L12b): met.** Section 12 says the ridge list was widened from 0.001–10,000 to 0.001–100,000,000 after a development-seed run picked its top end. In the finals 0 of 330 picks fell at the top and 5 at the bottom, all at N = 4 (judge.stdout matches). Section 12 and section 8 say L12b was added at the same time, before the finals. The justification is correct: counting alone gives √(2/π)/√2999 = 0.0146 > 0.01, so L12's first half could never pass. **L12 is still printed as FAILED** in the success-line block and in section 8. judge.py labels L12b "(added after a trial run on a development seed, before the finals)". data-provenance.md and the README agree.
- **L15: met.** Printed as failed at 32 meters (median 1.38 against 1.4). The page gives the ring-to-ring spread and says the threshold came from a six-ring pilot.
- **Moreno-Bote 2014: met.** It is quoted only through the preprint: "as quoted by the preprint above [source, as quoted]", and named as "Named only, not read" in the references. I confirmed that Kafashan et al.'s preprint contains "only the f′f′T component, called differential correlations, limits information", attributed to Moreno-Bote et al. Minor: name Kafashan et al. in that sentence ("as summarised in Kafashan et al.'s preprint") rather than "the preprint above", since the preprint is introduced three sections earlier.
- **Kafashan quotes: verified.** All of these are in the bioRxiv text: "scales sublinearly, due to the presence of correlated noise", "tens of thousands of neurons are required to encode 95% of the information", linear growth after shuffling, layer 2/3, two-photon imaging, awake mice, eight directions, 10% contrast. 4651 rad⁻² and 48,000 are not printed (design review change 4 met).
- **Azeredo da Silveira & Rieke quotes: verified** in the arXiv PDF ("local in stimulus space"; "only a lower bound on the coding resolution, which may or may not be tight").
- **Lab sweeps on the final build: rerun at all sizes.** Each run used the author's sweep logic, copied to my folder and run with my own profiles: every step of every slider, a 162-state Lab 1 grid, and every Lab 2 noise × size × count, for 493 states per size. 768/32, 1280/16, 390/32 and 1280/32 each gave 0 new faults, no console errors, and an empty opening-state fault list. Keyboard focus works on every control. Largest control gap: 449 px of 844.
- **Design review rounds 17 and 19: met.** Unequal-peak cell and L15/L16 (change 1); conditions written in the same sentence (2); section 10 built from E2/E5 plus the review quote (3); preprint fallback (4); N18 cross-check, Δt in s, the trial-gain sentence with its link to N18, and D9 naming "a shared gain" (5 and the addendum). Optional item taken: the 5° arrow is the same length in all three panels.
- **Drawing rule: met in substance.** D1–D10 draw the experiment, a tuning curve built from trials, the ring, one trial's hill, the four readouts, coverage and unequal peaks, slope over spread, gaps, the noises as causes, and shuffling. Each comes before its plot, and the prose walks through each by its labels.

### Other checks
- Ledger: all 25 raw-byte SHA-256 hashes in ledger-row-proposal.json match.
- Programmes: in a scratch copy, `judge.py` reproduced judge.stdout.txt and population-coding-results.js byte for byte, and `one_trial.py` reproduced its stdout. The page's inline one_trial output equals the file.
- Practice: `check_practice.py` rerun gives identical output. I recomputed P2 (64.5 rad⁻², 7.13°, 37.5), P3 (38.8°), P4 (0.0178) and P5 (20.3° / 25.4°, x 698.1, y 331.5). Leak scan of the rendered body at 390/32: none (25.44 is a table RMS).
- Typed numbers recomputed: J at 30° = 14.89 rad⁻² (14.8°); flank peaks 64.1°/37.0°/19.1°; 180/√3; ratios in the summary.
- find-jsx-comma-text: clean. JSX inline-tag run-on scan: clean. Process words: only "recorded" in the sense of recording cells. CSS braces balanced in all four stylesheets. No page overflow at any size. Lab 1 SVG text is 12.9 px at 390/32.

### Minor (do not block)
- Lab readouts split "1/√J" across lines ("1/" | "√J") at 390/32, 768/32 and 1280/16. Wrap it in a nowrap span.
- Section 8: "counting noise alone gives a measured mean of 0.0146" is the formula value √(2/π)/√2999. The measured own-noise mean is 0.0145. Say "is expected to give".
- D6 caption: "brings the sum back". The drawn repair gives 122° against a lantern at 135° (72° → 122°). Say "most of the way back".
- ASCII hyphen used as a minus in figure text: tick labels "-180", "-90" (D2, D3, Lab 1), "peak at -175°" (D8), "clicks - 0.5" (D5). Use "−".
- Lab 1's drawing stays a small fixed canvas (about 10–12 px text at 1280/16 and 768/32). Legal, but cramped.
- Lab 2: "is only 0.0391" at sway 10° (above the 0.0146 counting level, so "only" misleads there). The cloud panel title "10 s, 240 to 490" is cryptic, and the cloud has no axis names.
- Lab 1 can print "180°" and "−180°" for the same answer in one sentence.
- (Addendum, same round) The D10 heading collision "60°60°, shuffled" also shows at 1280/32 (look/L1280-32-shuffle.png).

## Corrections (after closure round 1)

Material:
1. **Georgopoulos task.** Section 1 now says only that the monkeys "made arm movements in eight
   directions, 45° apart". D1 is labelled "our sketch, not the 1982 apparatus" (the handle label is gone;
   the top panel is titled "8 directions"), its screen-reader label says the same, and the prose under it
   reads "our own schematic, not the 1982 apparatus".
2. **Eight-direction caution.** Credited to the review itself: "it notes that “it is possible to attribute
   the wide presence of cosine tuning (i.e., a tuning midwidth of 90°) to the use of 8 movement
   directions”". "Some authors" is gone.
3. **D8 selection.** The caption now says both trials were picked by hand (numbered trials 67 and 43), to
   show one large error and one ordinary answer, beside the 27 % share from the final runs. The false rule
   is gone.
4. **D10 headings.** The shuffled column moved right (2.7 column widths) and its heading is "60° shuffled";
   checked visually at 390/32 and 1280/16.

Minor:
- Moreno-Bote sentence: "as summarised in Kafashan and colleagues’ preprint quoted in section 8".
- 1/√J and √(1/J + sway²) in lab readouts are in a no-wrap span (`.pop-nowrap`).
- Section 8: counting alone "is expected to give" 0.0146; the measured own-noise mean (0.0145 at 256
  meters) is printed beside it.
- D6 caption: crowding weights bring the sum "most of the way back" (72° → 122° for a lantern at 135°).
- True minus signs in every direction-axis tick and Lab 1's tick labels; Lab 1's readout shows −180° as
  180°, so one direction has one name.
- Lab 1's drawing may now take up to three quarters of the window (`fit={7.5}`, a lesson-local option of
  this lesson's own Canvas copy), so its labels grow above 12 px where the window allows.
- Lab 2: "only" is printed only when the correlation is below the 0.0146 counting level, with that level
  named; the cloud's title reads "10 s window, lo–hi clicks" and its axes are named ("across: meter at
  0°", "up: meter at 60°").

Rechecked: `check_claims.py` 47 of 47 (`--break` fails); find-jsx-comma-text clean; `check_page.mjs` on
the rebuilt page (results below); ledger proposal regenerated.

Browser recheck on the rebuilt page (port 7735, persistent Edge profile with a real default font):
- Opening state empty and no console errors at 390, 768 and 1280 px, each with 16 px and 32 px fonts.
- Full lab sweeps of 493 states at 390/32, 768/32 and 1280/16: 0 faults.
- Largest gap from a lab control to its drawing: 449 px of 844. Lab 1's drawing is now 504–633 px tall.
- One more fix came out of these checks: Lab 2's cloud title was too long and collided at 390/32. It now
  reads "lo–hi clicks", and the window and axis names sit below the drawings.
- The rendered text (`rendered-page.txt`, `rendered-labels.txt`, regenerated) holds no "handle", "some
  authors", false selection rule or "60°60°". Practice leak scan: clean.

## Closure recheck (round 2, 27 December 2026)

Scope: the 4 material items and 8 minors from round 1, plus regressions from the repair. Build started 2026-12-27 10:21:23; every changed source (page, PopFigures, PopLabs, PopShared, pop-reader.css) is older. Programmes, runs, model and results module are unchanged since round 1. Server 7735 serves the dist (asset names match). Evidence: `scratchpad/closure/popcode/` (r2-*.log, out2/, look2/). My browser profiles are deleted.

**Verdict: ACCEPT.**

Material items, all closed:
1. **Georgopoulos task.** Section 1 now says only that the monkeys "made arm movements in eight directions, 45° apart", which the review supports. D1 reads "8 directions" and "our sketch, not the 1982 apparatus", and the prose beneath it says the same. No "handle" remains anywhere in the page or drawings.
2. **Eight-direction caution.** Now credited to the review itself. I checked the quote "it is possible to attribute … (i.e., a tuning midwidth of 90°) to the use of 8 movement directions" as contiguous in the Frontiers full text.
3. **D8.** The caption says both trials were picked by hand (67 and 43), which matches the seeds in the code. The false rule is gone, and the 27% share is still printed beside them.
4. **D10.** The headings now read "trial 0°  60°  60° shuffled" with clear gaps. Looked at 390/32 and 1280/16.

Minors, all addressed:
- The Moreno-Bote sentence names Kafashan and colleagues' preprint.
- Readouts use `.pop-nowrap` (the rule exists in pop-reader.css); "1/√J" no longer splits at 390/32, 768/32 or 1280/16.
- Section 8 now says counting alone "is expected to give" 0.0146, with the measured 0.0145 beside it.
- The D6 caption now says "most of the way back".
- `fixed()` and the tick labels now output true minus signs.
- Lab 1 maps −180° to 180°, so one direction has one name in the readout.
- Lab 1's drawing grew to 504–633 px tall.
- Lab 2: "only" now appears only below the named 0.0146 counting level (it is absent at sway 10°, 0.039). The cloud is titled "lo–hi clicks", with "10 s window; across: meter at 0°, up: at 60°" beneath.

Regressions, none found:
- Full sweeps of 493 states each at 390/32, 768/32 and 1280/16 on the rebuilt page: 0 faults, empty opening state, no console errors, every control keyboard-focusable.
- Control gaps after Lab 1 grew: 391, 449 and 146 px from the last control to the drawing (windows 844); Lab 2 200, 240 and 115 px. The readouts sit directly under the controls.
- No page overflow. Lab SVG text is at least 14.8 px at 390/32.
- Leak scan of the rendered body at 390/32 is clean; "handle", "some authors", the old rule and "60°60°" are all absent.
- find-jsx-comma-text and the inline-tag run-on scan are clean; pop-reader.css braces balance (50/50).
- All 25 SHA-256 hashes in the regenerated ledger proposal match.

Not blocking: a large empty band under the D9 three-cloud panels at 390/32. Cosmetic only.
- (Closure round 2 leftover) D9's height now follows its column width (140 + (E − 20)/3 + 48 units), which removes the empty band under the cloud panels at narrow widths. Rechecked at 390/32 and 1280/16 (opening state empty, 493 lab states each with 0 faults, no console errors); `check_claims.py` 47 of 47; ledger proposal regenerated.

## Full drawing and source pass (30 December 2026, author, batch p7)

- **Added CellZoomFigure** (section 1): the cortex under the electrode (layers I–VI, a layer-V pyramidal cell, a farther cell, the wire tip) and the voltage at the tip with the counted spikes in the 0.25 s window. A paragraph walks it by its labels; the sentence that ended the raster walk-through now leads into it.
- ExperimentFigure (redraw F) checked: orientation and landmarks correct.
- Sources: Georgopoulos 1982 counts added (323 active, 241 tuned, 74.6%, ~¾ cosine) and the "prints none of its counts" note removed; Kafashan 2021 (published) now cited for the conclusion, with sessions and mice; 4651 rad⁻² and ~48,000 printed only as the 2020 preprint's, beside the published Fig. 4 reading by eye (~60 rad⁻², all pairs ~10–1,000); Moreno-Bote 2014 cited directly with the 1/ε saturation (ε defined as σ²sway here).
- 4 bare [source] tags replaced (Mahan ×2, Silveira, Moreno-Bote "as quoted"); the preprint mark named; all references carry ids and links.
- check_claims.py: new checks for 74.6%, the abstract counts, the preprint-only attribution of 4651 and 48,000, the published reading and no bare tags. 53 of 53 hold.
No program, result or practice changed.

- check_page.mjs: lab-state re-checks now test only that lab's own drawings against that lab's own opening faults; the opening state still tests every drawing. No test removed or loosened. Final run on the final build: opening state [] at 390/32 and 1280/16, new lab faults 0, console errors 0.
