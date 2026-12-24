# Review record: Synthetic Data Generation for Training

## Author record (24 December 2026)

Lesson: `src/learn/data/topics/synthetic-images.jsx`, seven sections and practice, three labs, eight practices.
Design and sources: `research.md`. Design review: `design-review.md`; all 11 points are answered in `research.md`, section 14.

**Result on 1,797 digits by 13 other writers, 20 draws.** Drawn digits added to the changed 50: +3.0 points (2.0 to 4.1). The 50 looked-at
digits added instead: +2.9 (2.0 to 3.9). Between the two: +0.1 (-0.6 to 0.9). 200 more labels instead of drawings: 2.2 points better.
Drawn digits alone 0.735, below nearest neighbour on 50 real ones, 0.849. The page uses the text that the test plan had fixed for this case.

**Checked**

- `draw.py` had the same SHA-256 before the first training and after the last. The test file was scored once by the networks and once by the floors.
- The page's own drawing code agrees with `draw.py` on 832 settings, all 64 counts each.
- The batched trainer agrees with ordinary torch layers and AdamW (random numbers). `study.py quick` runs on a processor in 19 s.
- Edge, 390 px and 768 px with 32 px text, 390 px and 1280 px with 16 px: 116 states of the three labs at each size. No label cut or
  overlapping, none under 12 px, no sideways scrolling, no equation that scrolls, no console error or failed request. Last control within one screen.
- `check:content` passes (it covers articles only). `check:repository` stopped at `public/learn-code/early-fusion/__pycache__`,
  which belongs to another lesson, so it did not get further.
- Practice answers were compared with the body and the labs. Practice 2 was changed because its answers equalled numbers of section 4.

**Not checked or limited**

- `mix.py` took 100 s on the loaded machine, outside the processor queue; it had been expected to take less than 30.
- The mixtures chose the largest number of steps and the highest learning rate on offer; the grid was not widened.
- Not run: the first program in a mixture, drawn digits on top of 100 real ones. The page says so.
- Several published tables were read through an HTML reader, not in the PDF: Azizi, Geng, 2602.19946 and the rows of Wood's table 3.
- Full site build, keyboard-only and screen-reader use were not tested.

**Links other lessons could gain:** Image Classification (drop its "(planned)"), Object Detection, Semantic/Instance/Panoptic Segmentation,
Synthetic Data Generation for Pre-Training, Super-Resolution, Text-to-Image Systems Compared.

## Closure (round 1)

Verdict: NOT ACCEPTED. Independent reviewer, 24 December 2026; own fast build of the final files, own scripts, saved answers recomputed.
Line numbers without a file name are in `src/learn/data/topics/synthetic-images.jsx`.

The experiment, its order and every score recomputed are sound. Eight local defects block, all in wording, one practice solution and one drawing. No new training is needed.

### Blocking

1. **A "no clear difference" result is written as a ranking, and names something not tested (line 148; line 157).** "Looking at 50 digits to build the program was worth no more than training on them." The interval, −0.6 to 0.9, allows a gain. The test file comes in runs of about 130 rows that look like single writers (14 runs by my cut, neighbours of one digit much more alike than random pairs). Resampling draws and those runs gives −1.0 to 1.3. Also, the first program (no looking) was never tried in a mixture (line 155), so the value of *looking* was not measured. The check at line 157 has the same fault: "worth as much as the renderer". That the plan fixed the sentence beforehand does not make it follow. Fix: "We could not show that building the program with the help of 50 digits brought more than training on those 50. A difference of about a point either way is still possible." Line 157: "then this report does not show that the renderer brought more than those pictures would have."
2. **Edges of the grid only half disclosed (line 155).** The changed 50 and drawn mixture chose the largest step count AND the highest learning rate (3,000; 0.008). Drawn only chose the smallest of both (300; 0.0005), and 50 real unchanged took 300 and 0.008. The main rival, the changed 50, was inside the grid for both. So the edge does not explain the +3.0, but the mixtures and drawn-only scores might be higher with a wider grid, which matters for the +0.1 and for "drawn digits alone did not replace even 50 real ones". Fix: say this in two sentences; the grid was not widened.
3. **Scope of the result is missing (lines 151, 155).** Nowhere is it said that the result holds for small scanned digits, 8 × 8 numbers, and one kind of small network, and that nothing here measured photographs. research.md section 2 promised it. Fix: one sentence in "What this test cannot say".
4. **False sentence about the scene (line 34).** "The boxes around the tin come from the object map." Only the white one does. The dashed box, [69, 30, 139, 126], cannot be read from a map that shows visible pixels; `scene.py` gets it by tracing the tin alone. This contradicts the point of the section. The dashed box is also unexplained until the next figure. Fix: "The white box comes from the object map. The dashed one goes around the whole tin, hidden part included; for it the program looks at the tin alone." 
5. **Lean goes the other way from the text (line 43; DrawLab).** "Lean the barred 7 to the right, and soon the closest real digit is a 3 or a 9." Positive lean moves the top to the LEFT and the foot to the right. A 7 that leans right in the ordinary sense (slider below 0) is read as 7 at −0.1, −0.3, −0.5, −0.7 and −0.9; 3 appears from +0.2 and 9 at +0.9. Fix: "Move the lean slider to the right, so that the top of the barred 7 tips to the left", or turn the sign in lab and SettingsFigure.
6. **Geng and colleagues misdescribed (line 177).** "A classifier on top of a fixed network rose from 64.9 to 68.7." In the paper the image network itself is trained further on the generated or fetched pictures; then it is held fixed and a linear classifier is trained on the task's own real training pictures. As written, the reader thinks that the pictures trained only the classifier, and that no real aircraft pictures were used. Fix: say those two steps.
7. **Practice 5 rejects a fair answer (line 222).** Stop, speed limit and no entry are bold signs; roadworks and school carry small figures. Blur or low resolution can destroy just those two, so an appearance gap fits the table. The solution says that such a gap "would hurt all kinds" and that the table "speaks against" blur. Fix: accept it as a third cause, with its test (blur the rendered signs as the photographs are blurred, score the two kinds again), and say that other causes with a fair test count.
8. **Labels crossed by the axis at 390 px, 32 px font (DifferenceFigure, SynFigures.jsx).** The zero line and the edge of the band run through "50 more real added to 50", "50 + drawn − 100 real" and "50 + drawn − 250 real". Fix: draw band and axis only beside the interval rows, or put the names above or outside the plot.

### Minor

- Line 153: "it shows why trying is better than calculating: a network can use different parts of the two piles for different things" gives an untested cause as fact. Mark it as a reading, as line 133 does. Also say that each share was given its own best settings.
- Line 155: the interval treats the digits as independent although 13 people wrote them. With the runs above, drawn added to 50 gives 1.8 to 4.4 and is positive in all 14 runs; 50 more real 1.9 to 4.0; against 250 real −3.3 to −1.1. The conclusions stand; worth a sentence. The control rests on one set of 50 looked-at digits.
- DigitsFigure: the white diamond covers the blue circle for 0, 2, 3, 5 and 7, though the text asks to compare them. Offset the marks or draw the circle larger and hollow.
- Tables as cards at 390/32: the rule for plain lists (`:is(ul, ol):not([class])`, end of the CSS file) also hits the card list and wastes 83 of 350 px. Exclude `.syn-table ul`.
- Line 57: "It scored 78.1" names no measure (average precision at IoU 0.5, easy cars).
- Line 173: "in every row" is true only of the rows that have both numbers.
- Line 230: `mix.py` uses one draw and prints no share per digit, but the task and solution ask for both. Name the lines to change.
- Line 151: "Writing the program took far longer" is not measured.

### Checked and sound

- 37 of 37 ledger hashes; `draw.py` has the hash in the plan. File times: plan 05:30, first training files 07:18, choice 07:32, result 10:01. No file in the author's scratch folder that builds the drawing program reads the test file.
- From `answers.npz` and `floors.npz` with my own code: all means, lowest and highest, digits, floors. E − B 3.02 (1.9 to 4.1), 18 of 20; control − B 2.92 (1.9 to 4.0); E − control 0.10 (−0.6 to 0.9), 9 of 20; E − 250 real −2.18 (−2.8 to −1.6), 0 of 20. The page's interval resamples draws and test digits and says so.
- The 50 looked-at, 200 development and all few-real digits do not overlap; no test row is in the training file. Every arm was offered the same steps, widths and rates.
- The page's drawing code equals `draw.py` on 1,060 of my own settings; strokes and the 50 real digits equal the program and the file. Range table, struck digits, telling-apart text, hand numbers, best shares and batch counts recomputed.
- `share.py`, `real.py` and both `report.py` jobs rerun with identical output. The three outputs on the page equal their files, line breaks included.
- Labs against my own rules at 390/32: ShareLab all 2,121 states, RangeLab all 5, DrawLab 665 of 5,776; 302 states each at 768/32 and 1280/16. No mismatch, cut or overlapping label. Every changed element is at most 476 px from its control (screen 844). Controls work from the keyboard with a visible focus ring.
- All drawings and tables looked at at 390/32 and 1280/16. No sideways overflow, console error or failed request; story visible outside panels; list markers whole; no green; hues have a second cue.
- Sources opened: Azizi, 2602.19946 (accepted at CVPR 2026), 2605.27495, Geng, Wood, Tobin, Tremblay, Kar, Fan, Carlini, both licences: numbers agree except item 6. TADA's ICLR line and Stadler's outliers were read in the author's saved text of the papers.
- Practices 1 to 4 and 6 to 8 solved; answers right, none given away. The shorter route carries the four core practices. Links have no anchors; "(planned)" is right for the three lessons so marked.

### Not checked

No training was rerun; `gap.py`, `floors.py`, `mix.py`, `scene.py` were read, not run. Screen reader. Drawings at 768 px by script only. The last parts of the long papers. Full site build.

## Corrections (after closure round 1, 24 December 2026)

No training and no new scoring; `draw.py`, `study.py`, `answers.npz` and `floors.npz` are unchanged. All eight blockers and all minors are accepted.

| Point | What was done |
| --- | --- |
| 1 ranking | The page now says: we could not show that building the program with the help of 50 digits brought more than training on them; about a point either way is still possible; what looking was worth was not measured. The check uses the reviewer's wording. Dated correction at the end of `test-plan.md`, old text untouched. Opening, summary, readiness, practices and labs do not state the old conclusion |
| 2 edges | A paragraph names who chose which end, that the list was not widened, and that the mixtures and drawn-only might gain. "Did not replace" became "as trained here, fell short of" |
| 3 scope | First sentences of "What this test cannot say": 8 x 8 scanned digits, 13 people, one kind of small network, no photographs. New program output `report.py blocks`: 14 equal stretches of the file, called stretches, not writers |
| 4 boxes | White box from the object map, dashed box from looking at the tin alone |
| 5 lean | `draw.py` is frozen, so the page's words changed: slider values read "top to the left" or "top to the right", the settings drawing says the same. Checked in pixels: at +0.9 the top of the 7 is at column 13 and the foot at 24, at -0.9 at 20 and 7. The text's 3 (from 0.2) and 9 (at 0.9) agree with the lab |
| 6 Geng | Both steps, reread in the paper's HTML version |
| 7 practice 5 | Four fair causes, each with a test: content, blur, labels, surroundings; and a hint to count the signs. Task and hint no longer lead away from blur |
| 8 drawing | Shaded patch and zero mark only beside the interval rows, no line behind a name |
| Minors | Reading marked as a reading, own best settings per share stated, B's score at each strength added, marks set apart vertically, card lists without padding, plain lists 1.3em, measure of 78.1 named, "in every row that has both numbers", practice 7 names the lines to change, unmeasured writing time removed |

The author record above says that the page uses the plan's fixed text for this case. That is no longer so.

Checks after the corrections, on a fresh one-lesson build (port 7377, Edge): the lesson at 390/16, 390/32, 768/32 and 1280/16, all states of the
three labs, page no wider than the screen at 390/32. The widest gap between a control and a part it changes is 670 of 844 pixels (390/32), 434 of
1024 (768/32), 108 of 900 (1280/16). The four outputs shown on the page equal their files. The changed drawings were looked at in pictures at 390/32
and 1280/16. The table cards are at full width.

## Closure (round 2)

Verdict: ACCEPT. Same independent reviewer, 24 December 2026; second fast build, own scripts. All eight blockers and all minors of round 1 are closed. No regression blocks.
Line numbers without a file name are in `src/learn/data/topics/synthetic-images.jsx`.

### Rechecked

1. **Ranking (lines 148, 151, 168).** The page says that no advantage could be shown, that about a point either way is possible, and that looking was not measured. The built text holds no trace of the old sentence; opening, sections 4 and 7, readiness, practices and captions do not state it. The dated correction in `test-plan.md` stands below the old text, which it says is untouched; I did not have the old file to compare.
2. **Grid (line 166).** Agrees with `chosen.json` for all five ways: A 300 and 0.008, B 1,000 and 0.002, C 300 and 0.0005, D and E 3,000 and 0.008. "As trained here, fell short of 50 real ones" is supported (0.735 against 0.849, 11.4 points).
3. **Scope and stretches (lines 155 to 164).** Own code for 14 equal stretches: distances 881 and 1437; E − B 1.75 to 4.42, 14 of 14; control − B 1.92 to 3.96, 14 of 14; E − control −0.98 to 1.36, 6 of 14; E − 250 real −3.24 to −1.12, 2 of 14. Agrees within the luck of resampling. With 10, 13 or 18 stretches the four conclusions are the same. "Stretches" is the right word: the page says that the file names no writers and claims no more.
4. **Boxes (line 34)** and **Geng (line 188)** are now right.
5. **Lean.** All 19 slider steps moved by keyboard and measured in the drawing: the top goes right below 0 and left above 0, as the readout says. Nearest digit 7 from −0.9 to 0.1, 3 from 0.2 to 0.8, 9 at 0.9, as line 43 says. SettingsFigure agrees.
6. **Practice 5.** Four causes accepted, each with a test that can fail. Solved again; see the minor below.
7. **Drawings.** DifferenceFigure has no line behind a name and DigitsFigure shows all 30 marks, at 390/32 and 1280/16. Cards use the full width, list markers are whole.
8. **Tables** have 5, 7 and 5 rows, all shown; there is no "Show all" button on the page.
9. The four outputs on the page equal their files; `report.py blocks` and `report.py result` rerun identically. 38 of 38 ledger hashes. `draw.py` still has the hash of the plan.
10. Labs: 2,121 + 5 + 665 states at 390/32 and 302 at 1280/16 agree with my rules, no cut or overlapping label. Largest gap measured from a control to a changed part 476 of 844 px. Every control works by keyboard, the gap slider included. No sideways overflow, console error or failed request at 390/32, 768/32 and 1280/16.

### Minor (do not block)

- Line 241, practice 7: followed literally, the steps stop with a TypeError. Once `right` returns two things, the line in `mix.py` that prints `f"{s:.3f}"` fails (tried with 2 steps and 60 drawings). The loop over `d` itself runs. Add: "and change the line that prints the scores to match".
- Line 233, practice 5: "Here are four fair causes; any two with a real test are a good answer" can be read as these four only. Another fits too: the two kinds may be mixed up with each other, or have worn and temporary signs that no range covers. Say "another cause with a fair test counts as well".
- Line 166: the network size was also chosen at an end. There were two sizes, and all but the changed 50 with drawings took the larger, the main rival included. One clause would complete the paragraph.
- Line 156: a reader will ask why 14 stretches for 13 people. "Other numbers of stretches, from 10 to 18, change nothing" would answer it (own check above).
- SettingsFigure and lean readout: "upright" stands under a 7 whose stem slopes by nature. "As written" would fit better.

### Not checked

No training was rerun; practice 7 only with a tiny run. Lab states at 768/32 were not swept again. Screen reader and full site build.


**Coordinator, 24 December:** all five minors of round 2 applied (practice 5 and 7, network sizes, 10 to 18 stretches, "as written" in the lean readout and SettingsFigure).
