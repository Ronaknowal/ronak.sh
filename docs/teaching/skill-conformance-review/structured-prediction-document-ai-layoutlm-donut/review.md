## Author record

Structured Prediction & Document AI (LayoutLM, Donut), built 24 December 2026. No independent review of the finished lesson yet.

**Files.** Page `src/learn/data/topics/document-ai.jsx`; drawings and labs in `src/learn/components/lesson-labs/document-ai-reading-flow/`; `src/learn/data/document-ai-model.js` (lab rules) and `document-ai-data.js` (written by `makedata.py` from the results); programs in `public/learn-code/document-ai/`. Design, settings and evidence in this folder: `research.md`, `plan.md`, `freeze.json` (hashes), `clue-check.txt`, `runs/`.

**Order of events.** (1) Two repairs to the invoice generator after clue checks, before any rule or model was scored. (2) New validation and test layouts, seed 2612, written down first. (3) First freeze at 06:37; "own values" added to the rule at 06:46 and frozen again, while the clue check and all trainings still waited; nothing had been scored on the new layouts. Rule, scoring and scripts had been tried on the old development layouts of seed 5. (4) Clue check, once: highest .60 in a group, .57 over both. (5) Pilot: 0.21 s a step, peak 848 MB, so three seeds. (6) Nine trainings, frozen scoring, scans.

**After the scores were seen** (`post.py`, `joint2.py`; the page says so for the first two): hiding the label words; the sending question for the rule; counts of how often a sum that holds goes with three right amounts. The planned sending test for the tagger was empty: 534 or 535 of 540 records had an error.

**Main results.** New layouts with known pieces, field F1: rule .967; words .502; boxes .469; distances .457. Boxes minus words −.033 [−.097, +.030]; distances minus boxes −.012 [−.031, +.007]. Words minus rule −.465 [−.530, −.398]. No field passes the test for "understood". Hiding all labels leaves the boxes and distances taggers unchanged within .01: they learned places. The sum bonus raised invoices with three right amounts from 72–98 to 339–390 of 444 where the sum is true.

**Weak points for a reviewer.**
- The taggers are weak even on known layouts (.75 to .78). Weights were kept by validation loss, often at step 200 to 400. Having only 20 training layouts is the likely cause, not a tested one; more training layouts were not run (it needs new trainings and new test layouts).
- The weight for "empty" was chosen at the lowest value tried (.01) for four of nine taggers, and the bonus at the highest (8; 4 was close on validation; on the test 4 gives 357, 359, 332 and 8 gives 373, 390, 339).
- The rule's own-value condition gives a lower F1 than the plain rule on all test groups; the page says so.
- The two worked F1 examples are both .60; the page says it is chance.

**Not checked.** The papers were read in the passages cited, not in full. Company registers were not searched for the invented firm. No LayoutLM or Donut was run.


**Coordinator, 24 December, before closure round 1:** plain lists got left padding for their markers (stylesheet only).

## Closure (round 1)

Verdict: **NOT ACCEPTED**. Independent reviewer, 24 December 2026; own fast build of the final files (12:29, newer than every source), own scripts, saved
answers recomputed. Line numbers without a file name are in `src/learn/data/topics/document-ai.jsx`. My scripts and logs: scratchpad `closure/docair/`.

The records, the arithmetic, the labs and the rendering are sound. The experiment is honest in its numbers, but the rival is undertrained, and that decides
the lesson's main result. Eight defects block.

### Blocking

1. **The taggers are not a fair test, and the page does not say how they were trained (lines 119, 131, 135 to 140).**
   - Not on the page: 800 steps (the design said 1,500), and that the weights with the lowest loss on *new* layouts were kept. For boxes and distances
     these are the weights of step 200 in four of six runs, 300 and 400 in the others; for words 700, 700 and 300. So the first column (.75 to .78) also
     measures networks stopped early.
   - Signs in the author's own table: to the right of its label a value is found by "next value" in 1.00 and by the words tagger in .56, although both get the same
     order of words. And no tagger is shown to be ahead of the best single clue on new layouts: words .502 against .473, difference +.029, my interval
     [−.047, +.106]. The page gives the clue row but never says this.
   - I trained the published `tagger.py` again, seed 0, with the same number of invoices (1,200), varying layouts (20 or 200) and steps (800 or 1,800), and scored on 30 layouts of
     my own (240 invoices, not the lesson's test). Field F1 there, and with labels hidden:

     | Input | 20 layouts, 800 steps (the lesson's) | 20 layouts, 1,800 steps | 200 layouts, 800 steps | 200 layouts, 1,800 steps |
     |---|---|---|---|---|
     | Words | .447 / .435 | .549 / .454 | .491 / .470 | **.748 / .501** |
     | Boxes | .461 / .460 | .457 / .458 | .492 / .499 | .474 / .482 |
     | Distances | .423 / .416 | .456 / .438 | .487 / .492 | **.952 / .520** |

     On the same 30 layouts: rule .976, next value .75. So with more layouts **and** more steps the same published network, given distances, comes close to
     the rule, and it falls to .52 when the labels are hidden: it has learned to use labels. Neither change alone does it for distances, so the page's "obvious
     thing to try next" (line 139: more layouts) did not help at 800 steps in my one training. Edges as input (boxes) still learn places. One seed each: a strong
     pointer, not a result.
   - What this means: "the rule is far ahead of every tagger" and "boxes did not help" are results of this training budget, and may turn round. The page says "small
     taggers and 20 layouts", but not "short training", so the reader takes home a wrong picture of what boxes can do.
   - Fix. **A further run is needed**, because the lesson's first and third finding hang on it and my check points the other way: 200 training layouts with 6 invoices each, 1,800 steps, the three
     inputs, three trainings each (nine runs; mine took 4 to 11 minutes each), written down first, scored once on test layouts drawn with a new seed; hiding test and
     split by side included. Keep the present table as the "20 layouts" case and show both. Print steps, the rule for keeping weights and the kept steps. If the
     run is refused, the least that can stand is: state the budget and the kept steps, write "our short trainings on 20 layouts", say that no tagger beat the best
     clue, drop the hint that more layouts alone would repair it, and report this check as a single-seed
     pointer of the review.
   - Say when a LayoutLM-type model earns its cost. The body never does; only the solution of practice 8 hints at it. Missing: many layouts, wordings nobody
     listed, labels far from values, and pre-training. DocILE has the fitting evidence (its table 3, field F1): LayoutLMv3 pre-trained on many document
     pages .698 against .664 for the text model RoBERTa; pre-trained on DocILE's own pages .639 against .645. The first LayoutLMv3 used data the
     benchmark forbids; say so.
   - Line 140 calls the DocILE figures of line 116 evidence about "such models". They belong to RoBERTa, which gets no boxes. Only Laatiri's 7.5 points fit.
2. **"Boxes did not help" hides two opposite differences (lines 131, 133, 146).** Boxes minus words on new layouts, share of printed values found: to the right
   of the label −.104 [−.183, −.024], behind in all three trainings; below the label +.073 [−.002, +.142], ahead in all three (+.068, +.071, +.081). Distances
   minus words: −.102 [−.181, −.022] and +.040. The design review (item 8) asked for this split because it expected it. The table shows the numbers, but the text speaks only of
   the two rules. Fix: say it in line 131 or 146 and give the intervals. It is also the clearest thing the lesson has to say about boxes.
3. **"At these costs it is still cheapest to send everything" is false (line 217), and the lab shows it.** The lab's own charge limit gives cheaper plans at cost 10.
   All 540: failed line sum or charge from 100 on: 449 sent, 1 wrong passed, cost **459** against 540. In the lab, new layouts with known pieces: 279 against 360; layouts with a new piece:
   149 against 180. Fix: "cheapest of these five", name the plan with the charge, and add that this limit was found on the test invoices and could not
   have been chosen on validation, which has no errors. The sentence about cost 5 (403) is right, also against all charge limits.
4. **Empty fields are not reported, although section 2 asks for it (line 73) and the goal promises it.** The rule's 33 blank due dates are the only figure. On the 360
   invoices, absent due dates left empty: rule 86 of 86, words 33 to 40, boxes 0 to 3, distances 0 to 3. Blank ones: 33 of 33, 8 to 16, 0 to 5, 0 to 4.
   Absent taxes: 40 of 40, 5 to 17, 0 to 7, 1 to 10. "Empty if there is no label" gets every absent field. The boxes taggers hardly ever leave a
   field empty, which costs them F1. Section 15 of research.md (items 9 and 11) says all this is on the page; it is not. Fix: one small table, with whole records right (rule 255 of 360, without
   own values 289, words 4 to 6).
5. **The rule's row does not say what the reader must know (lines 121 to 131, 146 to 148).** (a) Validation chose own values (1.000 against .997); only this
   explains why the weaker version leads the table. Say it, with the chosen settings: factor 5, limit 450, and factor 20 for the version without own values, so the two
   rows differ in two things. (b) The rule takes its wordings directly from the generator's list; one author wrote both. Line 148 tells half of it. (c) The simplest
   floors are missing, though the lesson opens with one: largest amount = total in .47 of the new layouts with known pieces (.49 with a new piece), last amount .25 (.07), commonest place in
   training .44 (.35).
6. **Disclosure is incomplete.** README.md says two parts came after the scores; there are three: the counts in line 183 (`joint2.py`) as well, and the page does not say so there.
   Also absent from page and README: own values were added after a first fixed plan, when the rule had already been tried on earlier layouts (about .99 and .72), and the steps were cut
   from 1,500 to 800 after timing. Neither followed a score on the final layouts, so one or two sentences are enough.
7. **Empty table heading (line 194).** At 390/32 the table becomes cards, and each begins with a lone ":". Fix: "Question" or "Property" as heading.
8. **Link with an anchor to a lesson under construction (line 221),** `#10-can-this-amount-be-trusted`. OCR has no accepted review, and the anchor is not in
   nlpcv-terms.md. Fix: link the lesson without the anchor.

### Minor

1. Line 154: "for example the text of a label" fits 17 of the 54 or so cases. In 8 the own-value condition alone turned the answer, in 4 the limit; the rest is mixed. Give the 17.
2. TogetherLab: nothing says what the bars are, that they start at −7, or that violet is the bonus. One line under the drawing.
3. MoveLab gives 398 where the figure and program above it give 308 for the same label and value. Say that the lab has its own spacing.
4. Practice 8(a) advises own values, which lowered F1 in every test group. Give the reason (it invents less) or leave it open.
5. Practice 7(d): "8.9%, no usual tax rate". New York City's sales tax is 8.875%. Compare with the rate printed on the page instead.
6. Practice 2 ends with the empty program, whose F1 of 0 the check at line 74 gives in the same form.
7. Line 312: the cited invoice page does not list the fields; they are in the linked schema page on GitHub. Cite that.
8. "Millbrook Seed Library": the public library of Millbrook, New York, really lends seeds. The name comes from the OCR lesson. Rename in both, or say that it is
   invented. No firm "Tilsby Print Works" found, by search only.
9. The opening picture's own print is about 5 px tall at 390 px. The enlarged pieces follow in section 1; an enlarged totals block there would serve the story.
10. Headings that end in "?" become "?:" on cards. Rows named "second" and "third" are unclear on cards: write "Tagger, words, second training".
11. The empty weight .01 at the edge of the grid is harmless (weights down to .001 move F1 by less than .01 in those four). A half sentence on the page. In this
    file, "4 gives the same counts except on validation" is wrong: bonus 4 gives 357, 359, 332, bonus 8 gives 373, 390, 339.

### Checked and sound

- **Recomputed with my own code from the saved answers and probabilities:** every value of the F1 table, the ranges, the six drawn differences and intervals (mine agree within about .01), the split by
  side, 129 missed and 0 wrong, 62 values and 18 of 33 due dates, the joint choice in all four groups and at all steps, 330/294 and 1,392/1,123, 36 and 269, the rule's reading split 797, 90, 176, 17,
  the sending table. The hiding table agrees with post.log. "No field passes" holds.
- **JavaScript against Python:** all 840 sending rows equal mine; 144 settings of group, sum and limit equal; joint choice at 81 bonuses for three documents equal; changes at 0.318 and 4.67.
- **Hand numbers, formulas, all eight practices** solved by me; the pairing tie in 3 is named; no second best record in 5; the printed solution of 6 runs. The unmarked route carries tasks 1, 2, 5 and 7.
- **Programs:** five rerun, output and picture byte-equal; shown output equals the files with its line breaks. All 23 ledger hashes and all 14 frozen hashes match.
- **Structured prediction** is explained and used (whole records scored, the best consistent one found), with links to both neighbours.
- **Sources opened by me:** LayoutLM, LayoutLMv2 table 5, Laatiri, Colakoglu table 9, ReceiptBench, the two Microsoft pages: figures as cited. DocILE by layout and Donut's table 2
  only in the author's extracted texts.
- **Page:** 390/32, 768/32, 1280/16, 390/16: no overflow, no console error, story in plain text, list markers whole, no green, no clipped or overlapping label. Labs: 747 states swept at 390/32 without a
  fault. Largest distance from a control to anything it changes 734 px at 390/32 and 843 at 768/32 (limit 900). Every control works by keyboard. I looked at every drawing and table.

### Not checked

The tagger's reading split and the hiding test were compared with the logs, not run again. Papers not read in full; licences not opened; no company register. LayoutLMv3, GriTS and Zhang were not opened.
The labs were swept at 390/32 only; at the other sizes I took samples. The table of trainings in item 1 has one seed for each cell.

## Corrections (author, after closure round 1, 24 December 2026)

I checked each finding before changing anything (`runs2/verify1.py`, `verify2.py`, `verify3.py`). None is wrong. Small differences: my interval for boxes minus words to the right is [−.183, −.016]; I count 55, not 54, reading errors in which the right value stands among the read words; and with a finer charge limit than the lab offers, the layouts with a new piece could be sent for 126 instead of 149.

**Blocking**
1. Second run made as approved: plan and hashes first (research.md, section 19; `freeze-second-run.json`), nine trainings, one scoring (section 20). It turned the first conclusion round in part: with 200 layouts and 1,800 steps the taggers use the labels, distances reach .892 on the mean, and one training .980. The rule (.977) is still ahead on the mean. Section 4 is rewritten around both runs: first table kept as "First run", steps and the rule for keeping weights stated, no tagger ahead of the best clue stated, the reason for the second run stated, a table of both runs on the same new pages, a drawing of all trainings (it replaces the drawing of differences by layout), kept steps, and the limits of three trainings. New program `many_layouts.py` and answers in `results-many-layouts.json`. The reviewer's numbers are not on the page. New part on when a LayoutLM-type model earns its cost, with DocILE table 3, read in the text extracted from the paper; the figures by known layouts are now given to RoBERTa. The question at the end of section 4 was replaced, because the new results answer the old one; practice 8(b) was extended.
2. Table by side of the label for both runs, with the two opposite differences of the first run and those of the second, with intervals.
3. "Cheapest of these five"; the plan with 459 is named, with the warning.
4. One table: absent and blank due dates, missing taxes, whole records, for the rule and all eighteen trainings, on the second test.
5. Chosen settings, own values worse in every group and why they stand in the table, same author and same wordings, three floors for the total.
6. On the page: own values and the cut in steps beside the first table, the counts of section 5 as made after the scores. README names three parts.
7. The heading is "Property". 8. The link has no anchor.

**Minor**
1. The 17 misread labels are given. 2. A line above the drawing says what the bars are. 3. The lab's own spacing is stated. 4. The reason for own values is given, with its price. 5. The rate printed on the page is used. 6. Practice 2 now asks which repair raises F1 more. 7. The list of fields on GitHub is cited (opened). 8. Name kept, as decided; the data note says that all names are made up and any likeness is chance; the sentence about a web search is gone. 9. The totals are shown again, enlarged, under the invoice. 10. No colon after a heading with a question mark; rows are named in full. 11. Half a sentence on the page (checked: at most .005 for those four), and my wrong remark above is corrected.

**Checked on the final build.** 390/32, 390/16, 768/32, 1280/16: no finding, no console error; 225 lab states at 390/32 without a fault; I looked at every drawing, table and lab at the four sizes, and at the running text of section 4 at 390/16 and 1280/16. Output blocks of `rule.py`, `score.py` and `embed.py` equal their files. `many_layouts.py`, started as a program, gives its training the same invoices as the run. The published answers give the F1 values of the second table again.

**Not done.** Layouts and steps were not varied one at a time, and the second run was not extended. Sections 5 and 7 and the OCR part still use the taggers of the first run, and say so.

## Closure (round 2)

Verdict: **ACCEPT**. Same reviewer, 24 December 2026; own fast build at 15:30, newer than every source. No blocking defect. Six small wording points are left.
Line numbers are in `src/learn/data/topics/document-ai.jsx`. My scripts: scratchpad `closure/docair/` (`r2.py`, `r3.py`, `r4.py`, `nov.py`, `pg.mjs`, `sec.mjs`).

### The second run
- **Order of events, by file times:** programs 14:24 to 14:25, freeze 14:27, nine trainings saved 14:34 to 15:08, answers 15:14, measures 15:15. The hash of the plan text and all 22 file
  hashes match today, the old weights included. One log and one set of answers exist; I found no sign of a second scoring, though files alone cannot prove that.
- **New layouts:** I drew them again. 30 combinations, none in the 200 training layouts, none in any layout of the first run. All 630 test records come out equal.
- **Numbers:** from the published answers, with my own code: every value and range of the table, the side split, the empty fields and whole records of all rows, and the hidden-label scores agree.
  Intervals agree within about .02 at the wide ends and .003 elsewhere (distances − rule −.085 [−.117, −.052]; with a new piece −.010 [−.151, +.184]). Line items agree with the log.
- **Per field:** distances beat the best clue in all six fields and the rule in none, as stated.

### Round 1 items
All eight blockers and all eleven minors are repaired on the built page. (Minor 8 was settled by keeping the name, with a note that likeness is chance.) Where our counts differed:
55 reading errors is right (I had asked for an overlap with the true box as well, which drops one); 126 is right for limits finer than the lab's (309 to 311), and 149 for the lab's own steps; for
boxes minus words to the right, 6,000 draws give an upper end between −.018 and −.020, so .016 and my .024 are both noise of the drawing. No change needed.

### Conclusions on the page
The first run's results now carry their condition everywhere. The page says that layouts and steps changed together, that five of nine trainings were still improving, that three trainings do not make the order safe,
that a reviewer's trial led to the second run, that rule and data have one author, and that the OCR part and sections 5 and 7 use the first taggers. The DocILE figures match table 3, and the
forbidden pre-training is named.

### Minor
1. Line 183: "For the tagger, a better scan would change little: most of its errors are choices" rests on the weakness of the first-run tagger. Write "for this tagger of the first run", and that a better one would have to be measured again.
2. Line 200: the large gain from the bonus also rests on that weakness. Half a sentence: a better tagger leaves less to repair.
3. Line 239: the planned test was empty for the first-run tagger only. With 200 layouts distances get 101 to 382 of 450 records right, so it could now be made. Say that it was not.
4. Line 162: "Distances are ahead of words on both sides" and "ahead below by .131" hold for the mean. In one of three trainings the sign turns: distances −.009 and −.055, boxes below −.018. Add "on the mean, not in every training".
5. Line 177: "So boxes and pictures alone did not win there either". Drop "either", since in the second run boxes were ahead of words on the mean. Add that the authors blame mainly their simpler pre-training and an incomplete search of settings.
6. `data-provenance.md`: "a combination of pieces that no other layout of either run has" is off by one: a layout with a new piece shares one of the 30. "No training layout and no layout of the first run" is exact.

### Checked and sound
- 390/32, 390/16, 768/32, 1280/16, with the font set before loading: no overflow, no overlap, no small or cut label, no console error; story in plain text; no lone ":" and no "?:".
- Labs: 747 states at 390/32 without a fault, all 11 controls by keyboard at four sizes. Largest distance to a changed element: 734 px at 390/32, 843 at 768/32, 421 at 390/16, 318 at 1280/16 (limit 900).
- Drawing of all trainings: the scale .4 to 1 holds all 18 points (.403 to .980); shape and row tell the groups apart without colour, dash patterns the two lines; no green.
- I looked at every drawing, table and list at the four sizes, and at the running text of section 4 at 390/32, 390/16 and 1280/16.
- Output blocks of rule, score and embed equal their files. All 25 ledger hashes match. No `__pycache__`.
- Changed practices 2, 7 and 8 solved again (.75, .89, .86). The new tables give no answer away. The short route still carries tasks 1, 2, 5 and 7. Links have no anchors, and every linked topic is in the manifest.

### Not checked
The nine new trainings were not repeated; I scored their saved answers. The labs were swept only at 390/32. The first-run programs were not run again, since their files are unchanged. DocILE was read in the author's extracted text.
