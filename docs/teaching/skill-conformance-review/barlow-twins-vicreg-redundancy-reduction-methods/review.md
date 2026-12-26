# Barlow Twins & VICReg: review record

## Author record

**Question.** With nothing to push away, what stops every picture from getting the same answer?

**Story as built.** Two clerks fill in cards for the same suitcase; under agreement alone every box says "case". Section 2 adds "every box must vary" and shows why the hinge acts on the standard deviation. Section 3 adds "no two boxes alike" and lets the reader switch off each rule in an office small enough to be searched completely. Section 4 puts all three into one cross-correlation matrix, worked by hand, and finds the variance rule inside the standardising. Section 5 counts directions, by layer and centred. Section 6 takes each rule away from a trained network, with two kinds of units, and sets everything beside cheap rivals. Section 7: which questions fill the boxes; deeper: CCA and the row and column view. Section 8: strictness, width, batch. Section 9: use and logs. Six practices.

**Numbers.** Ten offices (1000 to 1009), 8 + 8 labels, h, means with 95% t intervals. `check_claims.py` works out every number of sections 6 to 8 again from `results.json` and looks for it on the page.

**Frozen predictions.** The table in `public/learn-code/decorrelation/data-provenance.md` lists each with its outcome. One missed its count: variance + covariance had more directions of z than VICReg in 8 of 10 offices with ReLU units, not 9. The wording fixed for that case is used ("about as many directions, worse score").

**Seen only after scoring, and marked so on the page:** with leaky units agreement alone *improves* h over the untrained start (+.046). The variance rule alone then adds nothing to h (.733 against .732).

**The design review's 13 points**
1. Strictness "decides most, not all"; 32 boxes at 255 is in; at strictness 3 the 512 boxes keep .012 (.006 to .019).
2. Wide card at three step sizes, two choosing offices: .56, .60, .57, all below untrained (.66).
3. Both kinds of units, moving units counted.
4. Movement 1.5 and 3 with all rivals; the hand-made measurements win at both and the page says so in sections 1, 6 and 9.
5. Linear CCA with 4, 6, 8, 12, 16, 32 directions and four ridges.
6. Barlow's diagonal stands beside agreement + variance with its reason.
7. Who searched what is on the page (details in section 6) and in the provenance file.
8. No pilot number is printed.
9. Agreement + variance against untrained: +.062 (.047 to .077).
10. Floor 3.03 beside 4.02 for unrelated outputs.
11. Practice 5 (a) and (d) changed. (d) now puts "fewer pictures" first in the check, because our own batch test found that cause.
12. Rows and columns folded into a deeper part of section 7; one small batch table.
13. ResNet-50 cited from torchvision.

**Changed during the building, before the final offices were opened:** two choosing offices, no width 128, wider search for every loss, wider grid for linear CCA. Reasons and times are in research.md, section 14.

**Limits**
- Five of the losses with a part missing, and training on labels, have their best setting at an edge of the search. The page says so.
- Drawn suitcases, one small encoder, 800 steps. Three times the steps were tried in two offices only.
- 36 search networks and all networks of the width and batch parts were trained on a processor, the others on a card.
- One run of the test program went past the queue once (about 15 seconds). One command was refused by a safety check and sent again in plain form with the Write tool, as the refusal allowed; it deleted nothing.

## Closure (round 1, 26 December 2026)

**Verdict: NOT YET ACCEPTED.** Six blocking points; the first five are changes of wording, the last is two missing files. The mathematics, the printed tables, the labs and the drawings are right. Every topic source is older than the build start (04:05:45). All 30 hashes in `ledger-row-proposal.json` match.

### Blocking
1. **Section 6, "in these trainings h was hurt only where units stop for good".** The lesson's own raw runs contradict it as written. With leaky units, "Barlow Twins, without its diagonal" ends below its untrained start by 0.0110 (0.0046 to 0.0174), in 9 of 10 offices, with all 64 units moving. In section 8 the card with 512 boxes at weight 0.5 falls 0.108 below untrained with 38 units still moving. *Fix:* limit the sentence to the two losses whose z falls to a point (agreement only: −0.028 with ReLU, +0.046 leaky; with covariance: −0.029 and +0.045), and say that another loss (without the diagonal) did lower h with leaky units.
2. **Simple rivals are not named everywhere.** Sections 1, 6, 7 and 9 have the hand-made rule. Missing: (a) section 6 never says that linear CCA *beats Barlow Twins* at the smaller movement, by 0.006 (0.002 to 0.010); (b) section 8 compares widths and batches (best 0.882) without a word that the hand-made rule (0.966) stays far ahead and that CCA has 0.863; (c) the answer in section 9 names only the hand-made rule, not linear CCA (0.863 against 0.870) nor training on the labels (0.845); (d) neither the closing advice ("something cheap") nor Readiness names them. *Fix:* one sentence in each place, with the condition: the network is ahead of CCA clearly only when the cases move further.
3. **"Only 0.007 behind VICReg (0.001 to 0.012)" depends on the grid.** The grid jumps from 8 to 12 directions. With 10 directions and ridge 0.1 the two choosing offices give 0.8625 (chosen setting: 0.8619), and the ten offices 0.8635, that is 0.006 behind (−0.002 to 0.014): not settled. *Fix:* write "about level", and say in the details that the best ridge lay at the edge of the search (now only in the provenance file). A larger ridge does not help: 3 gives 0.8595, 10 gives 0.842 in the choosing offices.
4. **The short route leaves out what its own lab needs.** It lists sections 1 to 6, 8 and 9. The lab of section 8 shows "colour × shape" and "3 of the 7 questions", and the text speaks of questions kept. Products of properties and the seven questions are explained only in section 7. The next sentence of the route ("in section 7 the parts marked Deeper can wait") points the other way. *Fix:* put section 7 up to its first "Deeper" heading on the route.
5. **An unopened source and an internal file name.** (a) The Skoltech lecture is recommended with a description of its content, but it was never opened; its host does not resolve from here either. Nothing else rests on it. Open it or take it out. (b) The command in practice 6 is headed "barlow-twins-vicreg-redundancy-reduction-methods-example-02.sh", with that name on the Copy and Download buttons. Give it a plain name.
6. **Raw tuning scores are missing.** `chosen.stdout.txt` holds only means over the two choosing offices, but the provenance file says "all scores of the choosing offices" are there. Add `tuning-110.json` and `tuning-111.json`. Everything else printed has its raw values: `answers.npz` gives all 61 rows of `results.json` again (largest gap 0.000004), `checks.stdout.txt` has both offices.

### Minor
- Section 8: "the published numbers fit this" passes over a difference. Barlow Twins' published weight means strictness 42 at 8,192 boxes and 84 at 16,384, where accuracy still rises; in this office 30 is already harmful. Say that the good value of the strictness belongs to the data and must be searched. (Garrido and colleagues' weights also do not keep it: 4 at 256 boxes, 0.5 at 8,192.)
- VICReg's table 7, cited in the references, reports *collapse* for variance and covariance without agreement and for weights 1, 1, 1. Here the first is 0.050 above untrained. One sentence with both conditions.
- Section 6: raw pixels (0.710) and PCA (0.723) are as good as the losses with a part missing (0.702 to 0.725). It would show how little "+0.062 over untrained" is worth.
- Section 7: boxes 3 and 4 "each half colour and half shape": any turn of the two costs exactly the same, plain colour and plain shape included. Say that the lab shows one of many equally good cards.
- Section 2: with equal weights the hinge on the variance switches a box off only below an agreement of 0.5. At 0.6, the example just before, it stays at 1.
- Section 8: the floor of 3.03 is for the correlations within one table; the Barlow loss trained there compares two tables. It holds for it only as far as the two photographs agree.
- "Strictness" is S11's word for the temperature. One of the two pages should say which is meant.
- "Deeper: …" is followed by a paragraph that begins "Deeper." again (twice). Table lab with two constant boxes: "Box 1 and box 2 never changes".
- At 390 px and 16 px the table "Share right with 8 and 8 labelled cases" ends 1.1 px past the column, also with fonts loaded. Not visible.
- Section 8 is where a learner would stop: width, step size, cost, floor, batch. The floor paragraph could become a deeper part.

### Checked
- **Small calculations, own code:** hinge (0.25, 0.625, 1; practice 0.417 and 2.4), the matrix and 0.056, the copy 0.208, 1.75, 0.0185, 3.03 and 4.02, 67 million, 268 MB, 151 million, rows against columns. **Small office**, searched again in another basis (eight kinds of case, joint table): all eight rule states and six width settings agree.
- **Tables:** all means and 95% t intervals recomputed from the raw answers; all agree with the page. `by_hand.py` and `score.py tables` reprint their files; all nine tests pass.
- **"It takes two rules, and agreement must stay"** follows for both kinds of units: the best pair reaches 0.733 (leaky), VICReg 0.869. The gain of h under agreement alone is marked as unexpected and has no untested reason. The missed prediction (8 of 10) is told.
- **Edges of the search:** the five losses at an edge are 0.14 or more behind, so no conclusion turns on them. Labels only gained 0.001 to 0.002 in its last doublings of the steps; its order would not change. Processor and card are not mixed between arms of one training comparison in a way that matters; the labels-only row holds both, told in the provenance file.
- **Papers, seen as pictures:** Barlow Twins figure 4, VICReg tables 7 and 12, Garrido table S5 (61.36, 65.01). Barlow Twins table 5 as extracted text. All numbers agree.
- **S1** needs no change: its section 8 says "do not make a law", names the unit and links here. **S11:** no contradiction in the order of questions or the uncorrelated outputs. **Design review:** all 13 points are on the page; point 4 needs blocking point 2.
- **Practices 1 to 5** solved, all right; for 6 the printed run was compared with its saved output, not run again. No leaked answer found in the text, outputs, opening lab states or screen-reader labels.
- **Browser:** 390, 768 and 1280 px at 16 and 32 px. No errors, no sideways scrolling, no overlapping or small labels in 66 width states, all 8 rule states and 66 table states; readouts equal own arithmetic; controls within one screen.

### Not checked
Trainings were not repeated. The late-font script did not get its turn in the queue. Balestriero and LeCun, Hua, Zhang, RankMe and the VICReg program were not opened.

One command was refused by the safety check (a heredoc it could not read); it deleted nothing and was sent again in plain form, as the refusal allows. Scripts and pictures: scratchpad `closure/decorr/`.

## Corrections (author, 26 December 2026, after closure round 1)

All six blocking points and all minors are taken over. Each was checked against `results.json` or the paper first; none was contradicted. No training was repeated.

**Blocking**
1. Section 6: the sentence on h and stopped units now speaks only of the two losses whose z falls to a point, with the numbers for both kinds of units. The exceptions stand beside it: Barlow Twins without its diagonal (leaky units, .011 below untrained, .005 to .017, all 64 units moving), and the wide card of section 8.
2. Simple rivals: section 6 (CCA ahead of Barlow Twins by .006, .002 to .010; labels only .845), section 8 (hand-made .966, CCA .863, distance to the best batch row), the answer in section 9 (all three, both movements), the closing advice and Readiness.
3. "About level" for CCA and VICReg. The interval for the .007 is no longer printed. The details say that the best ridge lay at the edge and that the list jumps from 8 to 12 directions. The reviewer's ten directions are not printed, since they were not recomputed here.
4. The short route is now sections 1 to 9; only the parts marked "Deeper" are left out.
5. The Skoltech lecture did not resolve on a second try and is removed. The command of practice 6 is named `run_your_width.sh`.
6. `tuning-110.json` and `tuning-111.json` are in the program folder, without local paths; the provenance sentence says what each file holds. A new test chooses all settings again from them and compares with `chosen.json`.

**Minor**
- Published strictness 42 and 84 beside our 30: "the good strictness belongs to the pictures and the network". The advice in section 9 says "start from the same strictness".
- VICReg table 7: one paragraph in section 6 with the conditions of both sides.
- Raw pixels and PCA beside the losses with a part missing.
- Section 7: one of many equally good cards. Section 2: the condition r below 0.5.
- The floor of 3.03 is stated for one table and moved into a "Deeper" part at the end of section 8.
- "Strictness" is introduced as short for "strictness against copies", with a pointer to the other use in S11.
- Doubled "Deeper." removed; the table lab says "never change" for two constant boxes; a table now turns into cards as soon as it is wider than its column.

**Checks after the corrections.** All ten program tests pass. `check_claims.py` finds every number it looks for, the new ones included, and changes no file. Layout at 390, 768 and 1280 px, root 16 and 32 px, and with late fonts at each width: no overflow, no cut table, no page errors, 45 lab states each. The new wording of the table lab for two constant boxes was not driven in the browser.

## Closure recheck (round 2, 26 December 2026)

**Verdict: ACCEPT.** All six blocking points and the minors of round 1 are closed. No regression found. The copy was built at 05:40:25 (build start 05:39:48); no topic source is newer. All 32 hashes in `ledger-row-proposal.json` match, and every program file is listed.

### The six points
1. **Sentence on h.** Limited to the two losses whose z falls to a point. −0.028 and +0.046, −0.029 and +0.045, the interval 0.042 to 0.051, and the exception (0.011 below, 0.005 to 0.017, 64 units moving) agree with the raw runs; so does the pointer to the wide card of section 8. The covariance pair stands in the text, not in the small table.
2. **Simple rivals.** Present in sections 6, 8 and 9, the advice and Readiness. Recomputed: CCA minus Barlow Twins 0.006 (0.002 to 0.010); VICReg minus CCA at 3 pixels 0.079 (0.072 to 0.086), minus labels only 0.051 (0.042 to 0.060); best batch row minus CCA 0.019 (0.008 to 0.030), with "after four times the steps" beside it.
3. **CCA "about level".** No sentence claims a lead of VICReg at the smaller movement. The details name the edge of the ridge and the jump from 8 to 12 directions.
4. **Short route.** It now holds everything its lab uses.
5. **Lecture and file name.** The lecture is gone from the page, its links and the built copy. Practice 6: Copy, Download and the saved file say `run_your_width.sh`.
6. **Tuning scores.** Own program: 666 settings in each file, 26 groups, the best of each equals `chosen.json`, and all 666 printed means agree. No local paths. All ten program tests pass.

### Also checked
- Strictness 42 and 84 beside 30, VICReg table 7 with the conditions of both sides, "r below 0.5", the floor for one table in its new place, one of many equally good cards, and "strictness" with its link to S11: all right.
- **Browser**, 390, 768 and 1280 px at root 16 and 32: no errors, no sideways scrolling, no table past the column (the 1.1 px at 390 px is gone), no label faults in the lab states, controls within one screen. Two constant boxes: the new wording is right and readable at all six sizes. **Late fonts** at the three widths, root 16: nothing cut.
- Lab readouts at 1280 px still equal own arithmetic. No practice answer found in the changed text, outputs or labels.

### Minor (no recheck needed)
- The short route is not very short: it leaves out the three "Deeper" parts, about 430 of some 4,300 words, and the opened details. The page header says "~55 min read", but the route does not say that it is most of the lesson. Half a sentence would do ("this is most of the lesson; a good place to pause is after section 6").
- `test_decorrelation.py` is offered for download and needs `tuning-110.json` and `tuning-111.json`. Both are served, but the page has no link to them; only the README and the notes on the data name them.

### Not checked
Trainings were not repeated. Late fonts at root 32. Practice 6 was not run. The downloads of `trainings.py` and `score.py` were not clicked (they stand in closed details); the served files equal the repository's. Papers not opened again.

## After round 2 (editor)
- The route says that it is most of the lesson and names a place for a break.
- The two tuning files that the tests read are linked beside them.
