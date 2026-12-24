# Medical Imaging (Segmentation, Detection, Classification): review record

## Author record

New lesson, revision 1, full mode, 24 December 2026, under the lesson-authoring skill. This is the author's own record; it is not an
independent review. Design, sources, the plan dated before the first run, the answers to the 13 design-review items and the log of the runs are in
[research.md](research.md) (sections 10 and 17 to 19).

**Scope.** Eight teaching sections and practice (eight tasks), three labs: WindowLab (§1), SliceLab (§2), LimitLab (§5). Short route: sections
1 to 5, first part of 6, first part of 7, section 8. No medical image of a person is used; every chest is drawn.

**Runs.** Four trainings on one RTX 2060, as planned. A first test of 200 patients was spoiled by tied scores (closure round 1) and given up. The numbers below are from
the second test: 200 new patients, drawn after everything was fixed again and scored once (research.md, section 20).

**One change after a look at validation, before the test.** Marks of the network carried their highest probability rounded to four digits,
so many were tied at 1.0000. Validation of set 1 was 0.409 (rate 0.001) and 0.251 (0.003) with that fault. With seven digits, and with the mean
probability tried as a second score, it was 0.504 and 0.388. The highest probability was kept for the first test; for the second it was replaced by the summed probability.
The page tells both in section 5.

**One check after the first test**, on 12 validation patients: which setting makes the rule of set 1 fail in noise (`noise_check.py`). It changed no result.

**Results (second test).** 207 nodules in 100 of 200 patients. Mean over seven rates: rule 0.619 [0.557, 0.683], network 0.425 [0.379, 0.471], one-slice rule 0.251,
random order 0.132. Network minus rule -0.193 [-0.246, -0.147]; by training set -0.156, -0.191, -0.233. The rule finds 129, 128, 128 of 129 free nodules and 1, 0, 0 of
78 that touch a vessel. Mean Dice: network 0.428, 0.381, 0.326; rule 0.353, 0.512, 0.512; the order turns round in one set of three.

**Limits for the reviewer.**

- Drawings, one small network, 60 training patients, no search beyond two learning rates and three scores.
- The summed probability grows with volume, so the networks keep only 7, 6 and 2 of 75 nodules under 8 mm at their limits. The page says so.
- Balls define nodules, so a roundness rule is favoured by construction. The page says so beside the result.
- Intervals cover the choice of test patients, not training; per-set values are printed for that.
- The rules of sets 2 and 3 have the same setting, so the rule has two versions, not three.
- 23 of 207 test nodules are wider than every vessel of the same patient, a small clue that is left; so are number of vessels and vessel ends.
- `test-marks.json` allows every table to be recomputed; trained weights are not shipped.
- MASAI, Rodriguez-Ruiz, Lehman, Dratsch and Oh were read as abstracts only; the page marks them.

**Checks.**

- Built page at 390/32, 390/16, 768/32 and 1280/16: no page overflow, no scrolling equation, no broken word, no KaTeX or console error, no label overlap;
  smallest drawing label 14.4 px.
- Lab states: all 3,440 of WindowLab, every state of SliceLab, all 387 of LimitLab at 390/16. At the other three sizes every
  state of SliceLab and every fifth slider step of the other two (261 states per size). No fault.
- From a control to its drawing: at most 759 px at 390/32 (screen 844), 479 to 524 px at 768/32; to its readout at most 414 px.
- Lab B against an independent sampling of 42 slices: largest difference 2 HU, voxel counts equal. Lab C against `marks.py`: 129 limits, no difference.
- Rendered outputs equal their files (`report.py`: its first part). All internal links answer; one goes to a planned lesson and says so.
- Practices recomputed; the code of practice 8 run with seven bad spacings, all refused. Practice answers searched for in the body: no match.
- Not checked: the whole pipeline from the README in one go; training on a processor beyond 20 steps; a screen reader; the figures by eye at 768 px.
- `npm run check:content` passed. It checks articles, not lessons. The repository, full build and site-build checks were not run.


**Coordinator, 24 December, before closure round 1:** plain bullet lists got 1.2em of left padding (stylesheet only).

## Closure (round 1)

Verdict: NOT ACCEPTED. Independent reviewer, 24 December 2026; own fast build of the final files, own scripts, saved marks recomputed, and the
saved networks run again on the processor. Line numbers without a file name are in `src/learn/data/topics/medical-imaging.jsx`.
Four defects block. All need text and small program changes; none needs a new training.

### Blocking

1. **"With training set 2 it finds nothing at all at its limit" is a fault of our scoring, not a result of the network (lines 126, 133, 135, 140, 198 to 203; CurveFigure, ScannersFigure).**
   In `results/test-marks.json`, 765 of the 824 marks of network 2 have exactly the same score, 0.5610847. That number is sigmoid(output bias, 0.24557):
   in this network the last features with a clearly positive weight never react, so no voxel can score above the bias, apart from a few stray ones. The
   highest probability of a part therefore ties almost everywhere, on validation too (243 of 275 marks). The limit rule cannot cut inside a tie, so it lands just
   above it (0.5616) and throws everything away. The marks are there: with no limit, network 2 hits 128 of 196 nodules at 3.48 false marks per scan,
   more than networks 1 (116) and 3 (104).
   With the *mean* probability, the other score the program already offers, network 2 gets 0.391 instead of 0.206 on validation and finds 20 of 57
   nodules at its limit instead of 0. The score was chosen on set 1 only and kept for all, so this was never seen. It is the same kind of fault as the ties
   at 1.0000, which line 133 presents as repaired. A learner would copy it.
   What it touches: network mean 0.318, lead 0.312, the 0.441 of set 2 and "training again moves it more than that interval says", the jump of the network's
   curve from 2 to 4 false marks, every zero of set 2 in section 7, and the 0.087 in line 203 (set 2 adds 0 to it by construction).
   The lead itself survives. As a check only, on the old test marks: highest probability 0.432, 0.187, 0.334; mean probability 0.397, 0.330, 0.291;
   summed probability 0.430, 0.429, 0.351; rule 0.63.
   Fix: (a) say the cause at lines 133 and 140 and remove "finds nothing" as a fact about training; (b) choose the score for each network on validation,
   or use one that cannot tie, and report it as a repair made after the test, with both sets of numbers; a clean number needs new drawn patients with
   everything fixed beforehand (the saved networks suffice); (c) let `choose.py` print the share of tied marks and warn; (d) line 133 also leaves out that a second
   score, the mean, was tried in the first repair: say so.
2. **"Here the order turns round ... Two measures, two winners" holds for training set 1 only (line 147; `report.py` prints masks for set 1 alone).**
   Mean Dice over the 100 scans with a nodule, sets 1, 2, 3: network 0.385, 0.000, 0.268; 3D rule 0.323, 0.480, 0.480. Averages 0.218 and 0.428. With two of three
   sets, and on average, the rule wins on Dice as well. The middle volume error of hits is 52% for the rule of set 1 and 17% for sets 2 and 3, against
   25% and 19% for networks 1 and 3. Leaving out network 2, whose zero comes from fault 1, does not save the sentence: set 3 also favours the rule.
   Fix: print all three sets in `report.py` and on the page, and say that the order turned round for one set of three. The two rules differ
   in their brightness limit (-750 and -300 HU); that this causes the volume error is likely but was not tested. The point "choose the measure by the decision"
   can stand on the opening example and on the 0.895 scan.
3. **Consent and privacy are missing.** The words do not occur on the page. The module brief asks for them for medical data, and research.md line 43 records why pictures
   were rejected (no record of consent), which the reader never learns. Fix: one item in "How a program can do harm" (line 231) and half a line in the one-page report
   (line 240): scans were made for care, so other use needs consent or another legal ground and an ethics decision; removing the name is not enough, because
   headers, text burned into pictures and a face rebuilt from a head scan can identify a person; do not upload scans to outside services. Use a source that was read.
   Line 31 can say why no real scan is shown.
4. **Green in VoxelFigure** (`MedFigures.jsx`, `stack`, middle drawing "overlap"). Amber over cyan at 0.28 gives rgb(84,100,84) and rgb(92,97,73). The house rule allows no green
   or olive. Fix: outline only for the middle slice, or a neutral fill.

### Minor (same round)

1. Line 81 "In the middle slice you cannot tell them apart", and the label "The middle slices look the same" (BallTubeFigure): the slanted tube is 13 voxels wide and 11 high there,
   the ball 11 by 11, and the oval is visible. Say "hardly", or draw an upright tube there.
2. Line 127 "One small clue is left": two more are left, in `giveaways.py.stdout.txt`: number of vessels 0.37 and vessel ends 0.32. Name them, with the note that a program
   must first tell tubes from balls to use them.
3. Line 198 "Things that take up more pixels look larger to it" gives an untested cause as fact. Write "a likely reason".
4. Lines 84 and 86, SliceLab: the text gives -316 HU for the 3 mm ball, the lab shows -325, because a voxel has a width too. Half a sentence.
5. Line 202: say that the check with 12 validation patients was made after the test. It changed no result.
6. The output prints the limits of networks 1 and 3 as 1.000 (they are 0.9998615 and 0.9996556). A reader may think that only a perfect score passes. Print more digits.
7. Practice 6 needs the Wilson formula, which the page only links, and Hypothesis Testing is not in the prerequisites. Put the formula in the hint.
8. References: Rodriguez-Ruiz links to a search page; Lehman and Dratsch have no link. Give the DOI.
9. Practice 6, solution: "most likely healthy" should be "most likely without the disease".

### Checked and sound

- **Hashes:** all 36 match. **Order of events:** choices and marker file 10:55, first test patients 10:57, first scores 11:27; `marks.py`, `choose.py`, `final.py` last changed 09:19. Nothing contradicts the log.
- **Results, own code:** 0.629, 0.318, 0.238, 0.134; intervals within 0.005 with my own draws; differences 0.201, 0.441, 0.294; 123 of 124 and 0 of 72; size bands; three patient counts; every
  count for all eight scanner conditions; 29 lost, 6 gained, all 29 above -300 HU; 11 wider than every vessel; the 0.895 scan. As numbers they are right; faults 1 and 2 concern what they mean.
- **Fairness otherwise:** the round-shape advantage and the 72 touching nodules are said beside the result. Simpler rules are weaker: the rule's parts by volume 0.04, by smallness 0.29 and 0.12; a rule of mine that
  looks for a dark shell around each bright centre 0.42, also with none of the touching nodules.
- **Hand numbers** (Dice, volumes, voxels, partial volume, Wilson, 0.366, 99.95%, 8.3%, 0.786) recomputed. Lab B against my own sampling: voxel counts 195, 89, 9 and 0 equal.
- **Practices:** all eight solved, code of practice 8 run with ten bad spacings, all refused; no tie, no answer found in the body. Practices 1 to 5 can be done from the short route.
- **Programs:** hu_window, marks, pooled_auc, drawn_chest and report give their stored outputs again.
- **Page** at 390/32, 768/32, 1280/16: every drawing, table and list looked at; no overflow except the code of practice 8, no overlapping label, no console error, list markers whole, line breaks kept, opening story
  visible. Farthest control from what it changes: 663 px at 390/32 (screen 844), 428 px at 768/32. LimitLab: all 129 limits equal to my own count. Sliders and a choice button work by keyboard.
- **Sources opened by me:** MASAI, Dratsch, Lehman, LungIMPACT, LUNA16 and Oh (abstracts), the 2026 nodule study, NCI, FDA. Read in the author's saved texts: Zech, Yagis, PRAIM, Rodriguez-Ruiz, Daneshjou,
  Seyyed-Kalantari, Antonissen. Numbers agree; no sentence goes beyond an abstract.
- **Links:** lessons under construction without anchors; the one lesson marked "(planned)" is not in the manifest.

### Not checked

Training again; the pipeline from the README in one go; `giveaways.py`, `choose.py`, `final.py` and `noise_check.py` were read, not rerun; WindowLab and SliceLab at chosen states only; 390/16; a screen reader;
links clicked; Maier, DICOM and Metrics Reloaded against the text; `check:content`.

Evidence: scratchpad `closure/medrev/` (`net.py` and `net-*.txt` for fault 1, `rec.py`, `blob.py`, `look.cjs`, `sweep.cjs`, `shots/`).

## Corrections

Author, 24 December 2026. Every finding was checked against the saved marks and the files first; all four blockers and all nine minors were right. No new training.

**Blocker 1, tied scores.** Confirmed (765 of 824 marks at 0.5610847, 243 of 275 on validation). Repaired with a new test:

- Plan written before computing (research.md, section 20): three scores (highest, mean, summed probability), one rule for all three networks (no score with over 5% tied marks in any
  network, then the best validation mean), seeds 600000 to 600199, readings and intervals. It says that the validation and old test figures of the three scores were already known.
- Validation means: highest 0.363 (88% tied, not allowed), mean 0.398, sum 0.450. Taken: the sum, for all. The two rules and the random order came out unchanged.
- Programs, networks and `choices.json` hashed in the log, then patients drawn, then all eight conditions scored once; hashes checked again just before scoring.
- The new numbers stand everywhere: text, tables, curve, both drawings of section 7, LimitLab, example scan, output, data note. Section 5 has a part "A first test that we threw away" with
  the shared number, the count, the sign on validation, the mean score tried in the first repair, and what to look for. `choose.py` prints the largest tie of every method and warns above 5%.
- Changed conclusions: no training set "finds nothing"; the network's gap to the rule is 0.193, not 0.312; the loss on scanner B is 0.101 for the network and 0.085 for the rule. Kept: the rule beats this
  network, and fails on touching nodules.
- New and said on the page: the summed score throws away most small nodules that the networks had marked (41, 48, 25 marked, 7, 6, 2 kept of 75). Two tables for this and for the pixel test were added
  to `report.py` after scoring, from saved marks; all earlier lines of its output stayed the same.

**Blocker 2.** `report.py` prints outlines for all three sets, and the page has a table of them: by Dice the order turns round in one set of three, by volume the network is clearly better in one set.
**Blocker 3.** An item "It can expose people" in section 8, half a line in the report, and in the opening the reason why no real scan is shown. Source opened: Willemink and colleagues (2020). The advice against
uploading scans is ours, not theirs.
**Blocker 4.** Neutral fill in VoxelFigure. No other drawing lays one transparent hue over another.

**Minors.** 1 "hardly", and "nearly the same" in the label. 2 All three clues named. 3 Tested instead of marked untested: with limits 1.78 times as high the networks find 112, 61, 58 instead of 135, 94, 90.
4 Said beside the text. 5 Said. 6 Six decimals. 7 Formula in the hint. 8 Three DOIs. 9 Changed as proposed.

**Checks after the changes**, fresh build: 390/32, 390/16, 768/32, 1280/16 without overflow, scrolling equation, broken word, overlapping label or console error. All 387 states of LimitLab at 390/16, 81 at 390/32 and
1280/16; 36 of SliceLab at 390/16. LimitLab against `marks.py`: 129 limits, no difference. Outputs and shown programs equal their files; internal links answer. Changed drawings, tables and passages looked at in
390/32, 390/16 and 1280/16. The whole choose, draw, score, join and report chain ran first on 6 to 8 throwaway patients per group.

**Not checked:** training again; a screen reader; `giveaways.py` and `noise_check.py` again (their drawings and rules did not change); repository, full build and site-build checks.

## Closure (round 2)

Verdict: NOT ACCEPTED, for one new sentence. Same reviewer, 24 December 2026; own fast build, own scripts. All four blockers of round 1 are repaired and
the second test is sound. The fix below is text only. Line numbers are in `src/learn/data/topics/medical-imaging.jsx`.

### Blocking

1. **Line 148: "Most of the small nodules that the network marked are thrown away. That is the price of our score."** An untested cause given as fact, and mostly
   not true. I ran the saved networks on the 200 new patients with the other scores, limits from validation. Of the 41, 48, 25 marked nodules of 5 to 8 mm the sum
   keeps 7, 6, 2 and the mean probability 13, 13, 15 (false marks 0.83, 0.96, 1.20 per scan). The highest probability keeps 15, 0 (ties), 13. So the sum loses 99 of 114
   and the mean still loses 73: the choice of the score explains about a quarter of the loss. The rest is lost with the mean as well.
   Fix: "Part of that is the price of our score. ... With the mean probability the same networks keep 13, 13 and 15 of them, and find fewer nodules in all (84, 66 and 74 instead
   of 90, 81 and 79)." Mark it as a check made after the test, and put the program or its output in the folder. Without numbers: "Our score adds to that: ...; how much, we did not
   test."

### Minor

1. Lines 146 to 148 and 209: the "marked, any score" column and the limits times 1.78 were added after the scoring. The records say so, the page does not (line 213 does for the noise check). Half a sentence.
2. VoxelFigure, "touching": where an amber and a blue edge fall on the same line, the half-covered pixels mix to a pale green line (about rgb(168,201,170), 1280/16). The
   fills are clean. Leave a gap of one unit or draw the outlines in one neutral colour.
3. Line 157: the middle volume errors are over each method's own hits, and the rule hits many more small nodules. On the nodules both hit, the order stays: 16 and 37%, 13 and 13%, 18 and 13%. A clause would do.

### Checked and sound

- **Second test:** frozen hashes of nine programs, `choices.json` and the three networks compared: all equal but `report.py`, as disclosed. Choices 13:14, new patients 13:35 to 14:14, scores 15:13 to 15:18. Seeds 600000 to 600199, in no other group.
  Validation means 0.363, 0.398, 0.450 agree with my own of round 1. One tie rule for all; largest group with my count: network 0.6%, rule 2.1%, one-slice rule 3.6%. The page says that the
  results of all three scores on the old test were known.
- **Own code, saved marks:** 0.425, 0.619, 0.251, 0.132; difference 0.193 (0.156, 0.191, 0.233), intervals within 0.005; every count for eight conditions; free and touching; size bands with any score and at the limit;
  three patient counts; Dice and volume error for all sets; losses 0.101 and 0.085; 112, 61, 58; 18 lost, 4 gained, 9 and 9; 23 wider than every vessel; ball of 6.92 mm.
- **The rule's lead is not made by the choice of score:** on the new test the highest probability gives 0.468, 0.184, 0.361, the mean 0.404, 0.331, 0.322, the sum 0.467, 0.426, 0.384; the rule 0.62.
- **`report.py`** rerun from a copy: output, page values and lab marks equal the stored ones. `marks.py`, `hu_window.py`, `pooled_auc.py` too. Hashes 36 of 36.
- **"A first test that we threw away":** clear, complete and short enough; it stands before the results it explains.
- **Consent and privacy:** Willemink and colleagues read; it supports ethics approval, the usual waiver for stored scans, header, text in pictures and the rebuilt face. The advice on uploads is not given as theirs.
- **Minors of round 1:** all nine done. Practice 6 solved again: 0.80 to 0.99, 422 called, 5.7%. Practices 3, 5 and 7 recomputed; no answer given away.
- **Page** at 390/32, 390/16, 768/32, 1280/16 (32 px set before loading): changed drawings, tables and lists looked at; no console error, no overlap, all rows, no empty heading, markers whole, line breaks kept. LimitLab: 129 states equal to my count.
  Farthest control from what it changes: 663 px at 390/32, 428 px at 768/32.

### Not checked

Training; drawing the patients again; `choose.py` and `final.py` read, not rerun; the other seven conditions with the other scores; links clicked; a screen reader; `check:content`.

## Corrections after round 2 (coordinator)

- Blocker (section 5, small nodules): the passage now says that the score is only part of the loss, with the numbers for the mean probability. `score_check.py` was written for this; it runs the unchanged networks on the 200 patients of the second test and prints the reviewer's numbers. The page and the README say it was written after the test.
- Minor 1: the page says that the split by width and the higher limits were made after the test. Minor 2: the second outline colour in VoxelFigure is neutral, so no green can arise. Minor 3: one sentence on the volume errors over nodules that both methods found.

## Closure (round 3)

Verdict: ACCEPT. Same reviewer, 24 December 2026; only the corrections after round 2 were rechecked, on an own fast build. Nothing blocks, no new minor.

- **Small nodules (line 148):** `score_check.py` measures the same thing as my own `net.py` (saved networks, parts above 0.3, limits from validation, 200 test patients, scanner A). Its stored
  output equals my numbers in all nine rows. 99 and 73 of 114, 13, 13, 15 and 84, 66, 74 are right, and the page now calls the score a part of the loss. I compared code and output; I did not rerun the program.
- **"After the test"** stands at the split by width, at the new check and at the limits times 1.78.
- **VoxelFigure:** second outline neutral; no green line left at 390/32, 390/16 and 1280/16.
- **Line 157, volume error over nodules that both found:** agrees with my values (network and rule: 16 and 37%, 13 and 13%, 18 and 13%).
- **README and data note** describe `score_check.py`. The new link opens the output at all three sizes; no console error, no sideways scroll. Ledger hashes: 38 of 38.
- Correction to my round 2 note: eight frozen programs were compared equal, not nine; the ninth file was `report.py`, which differs as disclosed.
