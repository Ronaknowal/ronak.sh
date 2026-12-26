# Relation Networks: record

## Author record (26 December 2026)

**Files.** Page `src/learn/data/topics/relation.jsx`; drawings, labs and style in `src/learn/components/lesson-labs/relation-reading-flow/`; `relation-model.js`, `relation-results.js` in `src/learn/data/`; programs and saved runs in `public/learn-code/relation/`; one new line in `lesson-manifest.json`. Design, its review and the frozen plan with its amendment: `research.md`.

**Story.** A found pencil is nearest to one that was shorter this morning. The usual change added, and what it leaves open; a ruler that sees both, by hand and learned; its score as a share of true pairs; which part did the work; the usual case on signs with a control; costs, zero-shot use, choice. Deeper: two bells; a bent map.

**Design review.** All 13 changes applied. Own checks agree with the reviewer's numbers (`research.md`).

**Final results against the success lines fixed beforehand** (four seeds, four worlds, scored once; points):
| Line | Result |
|---|---|
| F1 learned ruler minus the best of plain, weights, matrix, each alone above 3 | 6.1 ± 0.4 (each alone): met |
| F1 within 2 points of the law | law minus ruler 0.06 ± 0.09: met |
| F2 order within 1 point for all three ways of training | met |
| F2 common cut-off after the line-up worse by more than 2 points | 1.25 ± 0.41: settled, but **smaller than said beforehand: not met**; the page prints 1.3 ± 0.4 |
| F2 not for the ruler that sees only the difference | 0.01 ± 0.08: met |
| F3 two maps fall by more than 10 points, gap ruler by less than 2 | 84.2 to 71.8 (long) and 25.9 (dark); gap ruler 86.8 to 86.7 and 86.6: met |
| F4 control: our ruler minus the best symmetric distance above 3, whole interval | 4.2 ± 0.9: met |
| F5 usual: our ruler minus one weight per number within ±1.5 | −0.2 ± 0.4: met |
| F6 poor description: our ruler minus plain above 5 | 10.2 ± 0.9: met; two bells lead by 1.3 ± 1.2 and 6.2 ± 2.6 |

**Departures from the plan.**
- Four seeds and four worlds instead of six, and signs tuned on world 1190 only. Decided and written down after timing the tuning and before any final run; the same for every ruler. With four runs the t factor is 3.18.
- Many chosen step sizes lie at an end of the list (named in `data-provenance.md`). The list was not widened.
- `joined` without help was not trained on the usual exam, as the design review asked; its cells are empty.
- The outside lab first showed only which child is chosen. The finals showed that the choice holds on this card while the score drifts, so the readout now shows the score. The lab's rulers and runs did not change.

**Computing.** Processor time 2,644 s = 44.1 minutes (938 s in the design, 1,706 s in this stage), limit 46 as granted. PyTorch runs through heavy.sh, up to 1.08 GB; NumPy runs through small.sh, up to 378 MB. Broken rule, in the design stage: two pilots in small.sh peaked at 3.9 and 1.5 GB.

**Checks.** `check_claims.py` (labs against the shipped rule and an integral, results file rebuilt from the saved runs, settings of every final run, code and output equal to their files, no stand-ins, no private paths; writes nothing), `check_practice.py` (all numbers worked out by hand), `test_relation.py`, `check_page.mjs` at 390, 768 and 1280 px with 16 and 32 px default font (390/16, 390/32, 768/32, 1280/16), labs moving at once and still under reduced motion, `npm run check:content`.

**Sources.** Sung 2018, Chen 2019, Rendle 2020 and Santoro 2017 were read through a page-reading tool that returns summaries and short quotations, not as full text by me. Ioffe 2006 and Prince and Elder 2007, where the "two bells" idea has predecessors, were not opened and are not named on the page.

**Limits.** One kind of made-up drawing; fixed descriptions, never an encoder trained with the ruler; one size of network; our ruler on signs was trained with one example per class only.

## Closure (round 1, 26 December 2026)

**Verdict: NOT ACCEPTED. Eight blocking points.** Independent closure reviewer. Every topic source is older than the build start (last change 05:10, build 05:42); all 34 hashes in the ledger proposal agree.

### Blocking
**B1. The main finding of section 5 comes from a step list that ended too early.** Weights for two sides won at the largest step tried (0.03), with the score still climbing (84.4, 84.7, 85.2% on tuning seed 1). The page's own program, tuning seeds 1 and 2, only the list widened:

| Right owner, seed 1 / 2 | step 0.03 | 0.1 | 0.3 | 1 | 3 | 10 |
|---|---|---|---|---|---|---|
| Weights for two sides | 85.2 / 85.4 | 85.8 / 86.0 | 86.1 / 86.3 | 86.4 / 86.5 | 86.4 / 86.5 | 86.4 / 86.6 |
| Learned ruler, sees both | 86.8 / 86.8 | 86.8 / 86.7 | | | | |

The law has 86.8 / 86.8. A fit of the same nine numbers to the end (own NumPy code, L-BFGS, own cards) gives 86.5 and 86.6% where the law has 86.7%, and squared error .0643, level with the network that sees only the difference (.0642). So the lead of the network is about 0.2 to 0.4 points, not 1.3 +- 0.2, and nine weights keep about 98%, not 90%. "The network adds the last bit" is false for the right owner. What the network that sees both does keep is the better common cut-off (9.1 against about 10.0). One weight per number, matrix and shift do not move with larger steps.
*Fix:* widen the list for all arms until no choice that matters lies at an end, on tuning seeds; run the finals again for the changed arms, on the same seeds, and say on the page that the list was widened after the first finals. Then change everything that rests on it: the bold sentence, the sentence with 1.3, table, ladder drawing and its label, the two-sided curves of the outside lab, closing table (rows 3 and 4), last line, Readiness, record.

**B2. Section 7 gives a fault of one way of training as a fault of the network.** "With darkness from 15 to 25 ... only 48% to 62%" is the ruler trained with the squared error. The same network trained on the line-up, in the same saved finals, gets 86.0, 86.5, 85.2 and 86.5% there. The page does not say so. *Fix:* print both, keep "no promise outside", drop the general reading; note that the step size also moves it (82.9% at 0.003 and 65.7% at 0.03 on tuning seed 1).

**B3. Poor description, five examples: the simplest rivals are missing.** The page calls this "the case for learning a ruler". A fitted line (ridge on the five examples of the card, nothing learned from past signs) gets 80.4 and 82.4% on tuning worlds 1190 and 1191, where our ruler has 79.1 and 84.1%, so it is level. Matching Networks prints the same picture: 83.8 (fitted line) and 85.0 (corrected votes) against 79.3 for averages. The full matrix, 84.4% against 78.7% for the ruler in the author's own design pilot, has only a dash. *Fix:* add matrix and fitted line to these columns, or say both facts beside the table with the link; the same in the closing table row "poor description", whose "both gained about 10 points" holds for one example only (with five: 11.2 and 5.0).

**B4. The outside lab counts wrongly.** Choices are made from scores rounded to three decimals, and ties go to Ada. Two maps, darker by 11: the lab says 1 of 4 choose Bela, the runs say 3; by 20: 0 against 2. Ranges are rounded twice (0.80 for 0.79, 0.58 for 0.59, 0.51 for 0.52). *Fix:* store the choice, or full digits.

**B5. The short route breaks in section 7.** Its reader skips section 6 but meets there, undefined: "our ruler", "the control", "the network with both side by side", "two bells", "stroke directions", "poor description", "our signs". *Fix:* one bridge paragraph at the start of section 7 and plain words in the table, or put section 6 on the route.

**B6. The main table contradicts its text.** "Knows the law" has a cut-off error of 9.7%, worse than the learned ruler's 9.0%, and nothing explains how a ruler beats the law. The law row leaves out how likely the found pencil is; the best score has 9.0%. *Fix:* give the best score's error in that row, or add a line.

**B7. "We cannot say which of the two it misses more" is contradicted by the saved runs.** Two maps (direction, but no joint view) have 84.2%, one map 80.7%, the ruler 86.8%: direction brings back 3.5 of the 6.1 points. *Fix:* use this arm in section 5.

**B8. Pencil lab: the dashed line runs through the scores** when the found pencil is long (seen at 15 and 16 cm at 390, 768 and 1280 px). *Fix:* end the scale before the numbers or stop the line above them.

### Minor
1. The page never says that all rulers on signs were trained with the line-up, after section 4 built up the squared error. Put it in the caption.
2. The page does not say that the lead of the squared error at the cut-off (1.3) was expected to be above 2. "Matters just where we expected" needs "but less than we expected". With steps 0.1 and 0.3 the line-up's error falls to 10.0 to 10.4, so the gap is near 1.
3. Four instead of six runs and choices at the end of the list stand only in the provenance file. One sentence on the page.
4. The link to Graph Neural Network-Based Meta-Learning reads as a finished lesson ("lets such learned comparisons run"). The topic is not published. Write "planned".
5. miniImageNet 50.4 against 49.4 with one example: the intervals of the paper overlap (+-0.8 each). Say "about level".
6. Practice 5 (c): averaging both orders removes only the part of the noise that depends on the order.
7. Raw scores missing in the repository: the first trial of the control (60.0 against 57.1), the pilot with three times the steps, the matrix on stroke directions.
8. Weights and a shift in the control: still rising at the end of the list (52.7, 53.2, 54.2% at 0.012, 0.036, 0.1 in world 1190; 55.3, 55.8, 56.4 in 1191). Widen with B1; no sentence changes.
9. Readiness and the closing line do not name the formula that wins on a poor description.

### Checked and right
- **Search on signs**, worlds 1190 and 1191, validation signs, wider lists: our ruler against one weight per number stays level (66.2 / 66.4 and 70.3 / 70.5); the bare joined network stays below the best symmetric distance in the control (52.0 / 52.8 and 55.3 / 55.8); our ruler keeps its lead there (57.2 and 60.2). These conclusions hold.
- **Own code:** law 86.7% (60,000 questions), plain 73.3, 2 cm added 79.8; box shares .549 and .204; two bells 0.51 and 1.93 from the densities; hand ruler, slopes, softmax shares, bent map.
- **Tables:** all means and all t intervals recomputed from the raw runs agree. No difference called settled has an interval with 0; the narrowest is two bells minus our ruler with one example, 1.3 +- 1.2.
- **Sources** opened as PDF: Sung 3.2, 3.3, tables 2 and 4, 5.2; Chen 4.1, tables 2 and A5 (tables 2, 4 and A5 as pictures); Rendle 3.5, 4, 5; Santoro. All quoted numbers and words are there.
- **Control:** wear 1 first, then 2, is told; the page claims only that the ruler can learn a direction. No verdict on the paper's method; that the image network was not trained with the ruler is said at the comparison.
- **Outside lab's readout:** the change to the score is honest. It shows more, not less, and the text names both facts. The page need not tell it.
- **Design review:** 12 of 13 changes are on the page; change 1 (rivals everywhere) is not complete for the poor description (B3).
- **Practices:** all eight solved; answers right (see minor 6); no leak found in body, outputs, lab states or labels.
- **Rendering:** no sideways scrolling, no console errors; tables, equations and drawings looked at.

### Not checked
Drawings at 390/16 and 768/32 (tables only at 768/32), and at 1280/16 only labs and tables; full lab sweep at 1280/32 by the author's script only; reduced motion; `test_relation.py` was read, not run; no final world was opened again. No command was refused.

Processor time about 12 minutes. Evidence: scratchpad `closure/relation/` (`widen.py`, `two.py`, `lb.py`, `card.py`, `stats.py`, `own.py`, `labs.mjs`, logs).

## Corrections (round 1, 26 December 2026)

All eight blocking points and all nine minor points are accepted.

**B1.** Rule written into `research.md` before any run ("Second search of the step sizes"): the same longer list for all twelve arms on pencils, tuning seed 1; the same rule for weights with a shift in the control, world 1190. Only two choices changed.
| | first finals | after the longer list |
|---|---|---|
| weights for two sides, right owner (step 0.03, then 1) | 85.5% | **86.6%** |
| their one cut-off: error | 10.3% | 9.9% |
| share of the possible gain | 90% | 98% |
| learned ruler minus weights for two sides | 1.3 +- 0.2 | **0.2 +- 0.1** (0.21 +- 0.08, still settled) |
| weights and a shift in the control, 20 ways, 1 example (0.012, then 0.1) | 53.0% | 54.1% |

Tuning seed 1 for two sides: 85.2, 85.8, 86.1, 86.4, 86.4 at 0.03, 0.1, 0.3, 1, 3. Final seeds 11 to 14 and worlds 1100 to 1103 again, only these two arms; old and new runs are both in `runs/`. New centre of section 5: once a rule knows the direction, nine numbers do almost all of it. What the network keeps: 0.2 points for the owner, 0.9 +- 0.04 points at one common cut-off. Changed: bold sentence, table, ladder drawing and its label, outside lab, closing table, last line, Readiness. The page tells that the list was made longer after the first finals and what those had shown.
**B2.** Both ways of training printed: 48% to 62% with the squared error, 85.2% to 86.5% with the line-up; the general reading is gone.
**B3.** Matrix (84.4 against 78.7) and fitted line (80.4 and 82.4 against 79.1 and 84.1) stand beside the table as trials on signs used for choosing settings, with the link to Matching Networks. "The case for learning a ruler" is gone. Closing table: about 10 points with one example; 11 and 5 with five.
**B4.** Choices are stored from the runs, scores with six digits; `check_claims.py` compares all 168 states of the lab with the runs.
**B5.** Bridge paragraph at the start of section 7; "our sign ruler" and plain words there and in the table.
**B6.** A paragraph explains the law's 9.7%; the best score's 9.0% is printed.
**B7.** Row and sentence for the two maps: 80.7, 84.2, 86.8; a little more than half of the missing points came from the direction.
**B8.** The scale of the pencils ends before the scores.
**Minor.** 1 caption names the line-up. 2 "less than we expected", with the 2 points. 3 four instead of six, and choices at an end of the list, on the page. 4 "planned". 5 "about level", with the 0.8. 6 only the part that depends on the order. 7 four printed pilots in `runs/pilots/`. 8 widened, see B1. 9 the formula is named in the last line and in Readiness.

**Not from the shipped programs:** the fitted line's two numbers are the closure reviewer's; the provenance file says that their program is not in the folder.
**Other changes:** `pick` and `climbing` (the rule of the search) have tests in `test_relation.py`.
**Superseded in the Author record above:** the rows of `settings.json`, and "The list was not widened".

**Computing.** 342 s = 5.7 of the 12 minutes: search 244 + 27, finals 30 + 31, tests 10. Whole lesson 2,986 s.

**Checks after the corrections**, on the final build: 390, 768 and 1280 px with 16 and 32 px default font: no overlap, no sideways scrolling, no console error; 390/16 and 768/32 with the web fonts blocked (the look before late fonts): no layout finding. Drawings and labs looked at in five of the six sizes, 768/32 by the script only. `test_relation.py`, `check_claims.py`, `check_practice.py`, the JSX comma check and `npm run check:content` pass. Hashes: `ledger-row-proposal.json`, 38 files.

**After the corrections:** the graph lesson is now published, so the sentence in Further learning (minor point 4) no longer says "planned" and names one finding of that lesson. Text only; built again, layout sweep not repeated.

## Closure recheck (round 2, 26 December 2026)

Same independent reviewer as round 1, on the copy whose build started at 09:41:29. **ACCEPT.** All eight blocking points are repaired; nothing new blocks.

**New search (B1).** The rule stands in `research.md` with a file time before the new tuning files, `settings.json` and the new final runs. Applied by me to the saved tuning scores, it gives the choices in `settings.json`. All twelve pencil arms got .001 to .3; weights for two sides alone went on, to 1 (86.38%) and 3 (86.43%), and stopped there by the rule. No pencil choice lies at an end of its list. From the raw runs: two sides 86.58% (before: 85.53%), common cut-off error 9.91%, 98.0% of the possible gain; the network leads by 0.21 ± 0.08 (before: 1.26 ± 0.19) and by 0.89 ± 0.04 at the cut-off. Shift in the control 52.99% to 54.13%; our ruler leads the matrix by 4.24 ± 0.87 there and the shift by 3.15 ± 0.59. I trained pencil seed 11 again for both rulers: identical to the saved run.

**On the page.** Text, table, ladder drawing and its label, outside lab, closing table, last line and Readiness all follow the new runs. The page tells that the list was lengthened after the first finals and what those had shown.

**B2 to B8.** Read at their places and in order. `check_claims.py` passes on a plain console, with all 168 lab states; `check_practice.py` and `test_relation.py` pass; 38 hashes agree; no lesson source is newer than the build start.

**What rests on my runs.** The page may rest on both, with these limits.
- *The fitted line, 80.4% and 82.4%.* I ran it again on exactly the cards on which our ruler was measured (worlds 1190 and 1191, validation signs, 400 cards, 20 classes, 5 examples): 80.3% and 82.4% at the best penalty (0.6), 80.3% and 82.3% at penalty 1. The penalty was picked on the same cards, which favours the line slightly. It leads our ruler in one world and trails in the other, and the page claims no more than that. The program was my own scratch and is not in the folder; the provenance says so.
- *Longer lists on signs moved no conclusion.* True for the two tuning worlds. Tried: one weight per number to 0.1 (strokes 0.3), matrix and joined network in the control to 0.1, our ruler down to 0.00025 (usual signs 0.00006), two sides on usual signs down to 0.00025. The full matrix on usual signs and two sides in the control were not widened; their best value lies inside the first list. Several sign choices do still lie at an end of the first list, as page and provenance say.

**Further learning.** The sentence reads correctly and agrees with the graph lesson: with 15 unnamed drawings of each sign the gain is large with one named example and small with five. It makes no claim about which rule wins.

**Layout.** 390, 768 and 1280 px with 16 and 32 px: no sideways scrolling, no overlap found, no console error; 87 lab states at each size equal my own calculation; no line crosses the pencil scores.

**Minor.** (1) The graph lesson also shows that unnamed things of other kinds do harm; "when they belong to the kinds on the card" would complete the Further learning sentence. (2) The provenance could name the penalty of the fitted line (1, best of 0.1, 0.3, 1, 3).

**Not checked.** Reduced motion; late fonts in this round; the link to the graph lesson beyond its address and heading, because this one-lesson copy does not contain that page's body; the other three pencil seeds and the sign worlds were recomputed from the saved runs, not trained again.


## After round 2 (editor)

Both optional minors are done: the Further learning sentence now adds that the unnamed things must belong to the kinds on the card and that strangers do harm, and the provenance names the fitted line penalty (1, the best of .1, .3, 1 and 3, chosen on the same cards).
