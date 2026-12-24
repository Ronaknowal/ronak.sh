## Author record

New lesson, revision 1, built 24 December 2026. Author's account, not an independent review. Design, sources and the resolution of the twelve required changes: `research.md` (section 15 is the current state).

**Scope.** Seven sections and practice, five drawings, one lab, four programs, four practice tasks. One question for four families; a measured case of a change list that takes the reward away from what a task needs; choosing with a dated licence table; comparing fairly; people, consent and bias.

**Main results** (2,000 test pictures, scored once; plan written before training and before the pictures were drawn):

- Colour turned, ripe, seeds 0-6: nearest 0.98 0.52 0.56 0.55 0.55 0.55 0.53; linear with 1,000 labels 1.00 0.66 0.68 0.57 0.68 0.60 0.56; 16 labels 0.88 0.51 0.50 0.51 0.52 0.50 0.50. Kind with 16 labels 0.86-0.96, raw pixels 0.66.
- Mirrored, side: 0.48-0.54 in every seed and test; untrained network 0.64-0.98.
- Plain against raw pixels on kind with 16 labels: +0.08 -0.14 +0.17 +0.07.
- Turn-proof numbers of the body (grey level, distance from grey) give 0.52 on ripe.

**Known limits.**

- Drawn pictures, one tiny network, 1,000 steps, one set of unlabelled pictures. It shows what a change list does to features, not whether training without labels is worth its cost. The page says so.
- Training seeds 0-6 were used on other pictures during planning (stated in `test-plan.md`). The interval covers test pictures, not new trainings; all seeds are listed.
- A hidden-part training was tried in planning and did not learn its task; it is left out and the page says so. The page therefore has measured evidence for one family only; the others have hand calculations and published numbers.
- "A likely reason" for the better kind score (no easy colour clue) was not tested.
- DINO Table 2, the DINO collapse passage and DINOv3 sections 3.1, B.2 and Table 26 were quoted by a page-reading tool from the HTML papers; I did not see the PDF text. The BYOL, MAE, SimCLR, 2407.12210, PASS, Steed and DINOv2 numbers were read in the PDF text. Battle of the Backbones: abstract only, and the page says "in its abstract".
- Licences were read on 23 and 24 December 2026 and can change. CLIP's weights licence is unclear at the source and is reported that way.

**Checks.** `check_page_numbers.py` recomputes both tables and the scores quoted in section 3 and the opening from `answers.npz`, and searches the body, the lab's values, the programs and their output for the settings and answers of practice 1 to 4. `check_lab_rule.py` compares the lab's rule with the exact optimum in all 1,323 lab states and 400 random ones: no mismatch. The hand-written gradient agrees with finite differences to 1e-9. Browser, built page on port 7344: at 390, 768 and 1280 px with 32 px and 16 px default fonts, all disclosures open: no page overflow, scrolling formula, word broken in the middle, label under 12 px, label outside its drawing, overlapping label or line through a label; no console error. Lab states: all 1,323 at 390 px (both fonts), 108 at 768 px (32 px font) and 1280 px (both fonts), on the first build; the lab did not change afterwards. At 768 px with a 16 px font only the layout was checked. Controls end at most 465 px below their drawing. Every drawing and the lab were looked at. `check:content` and `check:repository` pass.
The first version of the opening used the `exploration` slot, which the reader hides inside a closed disclosure; the story now stands in the page.

## Closure (round 1)

24 December 2026. Independent reviewer; no lesson file was edited. Own build `dist-ssvreview`, port 7357, newer than every source. All 20 ledger hashes match, at the start and at the end. **Verdict: NOT ACCEPTED (5 blocking).** Line numbers are in `src/learn/data/topics/ssv.jsx` unless a file is named. Evidence: `scratchpad/closure/ssv/`.

### Blocking

1. **The shipped program does not give seed 0's numbers unless two threads are set, and nothing says so (77, 86, 89 to 90; agree.py; README.md).** The author's runs used `OPENBLAS_NUM_THREADS=2` (`scratchpad/ssv/run/go.sh`). I retrained `colour 0` with 1 thread, 4 threads and the default:

   | colour, seed 0 | ripe, nearest | ripe, 16 labels | mean loss, last 100 steps |
   | --- | --- | --- | --- |
   | page (2 threads) | 0.98 | 0.88 | 2.81 |
   | 1 thread | 0.79 | 0.64 | 2.82 |
   | 4 threads | 0.80 | 0.65 | 2.82 |
   | default | 0.80 | 0.65 | 2.82 |

   Sixty steps with two threads equal the author's saved losses exactly; the other settings drift from step 44. The cause is rounding, not a different program. Seed 4 (default threads) stays close: 0.51 on ripe and 0.86 on kind.
   So the most striking value in the table is one outcome of rounding, and "with the same program and the same list" (77) needs "and the same seed" too. A reader who runs the command gets neither the shown loss nor the table.
   Fix: set the thread count in `agree.py` before NumPy is imported, state it in the README and beside the output, and add one sentence at 77: the same seed with another thread count gave 0.64 to 0.65. Rerun seed 0 to confirm, and check at least one plain and one mirror seed with another count.
2. **The opening shows the middle network of seven and does not say so (28, 31).** "55% of the time with the other" is seed 4, chosen by the rule in the test plan. On the same test seed 0 scored 98%. That value, and the whole nearest-neighbour table (`NEAREST_ROWS`, unused), is nowhere on the page; only a linked output file has it. Section 3 returns to "the networks from the opening" (65) without naming the seed.
   Fix: say at 31 or 77 that the opening shows seed 4, the middle of seven on this test, and give all seven: 0.98, 0.52, 0.56, 0.55, 0.55, 0.55, 0.53.
3. **Ripeness is shown by red against green alone (NearestFigure in SsvFigures.jsx; the pairs at SsvLab.jsx 30; SsvShared.jsx 132).** In a simulation of deuteranopia the lab's two fruit colours become (143, 128, 41) and (164, 149, 70), and the red fruit among the green ones in the opening can hardly be picked out (`cvd.png`). "3 of 5" gives the count but not which. In the lab a reader cannot see which views redrew ripeness. It is also the green that the house style forbids.
   Fix: a second cue on every tile and fruit, for example a small letter, a dot for ripe, or an outline style, with its meaning printed. The experiment may keep its green because the third of a circle is needed; say that once. The fruits drawn by `Fruit` can use another colour.
4. **"Is it true that no list is needed? For MAE, nearly" leaves out the other half of the source's table (101; it also supports the "few labels" row of the choice table).** MAE Table 1, same rows, linear layer: random crops 73.5, no changes 65.7, crops with colour changes 71.9. Without changes full tuning loses 0.9 points and the linear layer 7.8. The page recommends this family for "few labels" because "there is hardly a change list to get wrong", and section 6 teaches that the two tests differ.
   Fix: give both tests and say "nearly, if you tune everything".
5. **The first further reading is described wrongly (241).** "with crops as the only change. There the model keeps colour and loses shape." The chapter shows two trainings: crops alone keep colour, and crops with random shifts of hue, brightness and saturation keep shape. The second is this lesson's own result. (Read through a page reader.)
   Fix: name both.

### Minor (same round)

- 76: "every training ends at guessing" is right for 16 labels. With 1,000 labels side is 0.514, 0.523, 0.534, 0.539; the last two are 3.0 and 3.5 standard errors above 0.5. Line 84 is careful about ripeness and silent about this. Add a clause.
- 93: the fourth training. The design review asked for its numbers: three seeds, error 0.021 against 0.0235 for the average picture (roughly comparable), and nearest-neighbour scores below the untrained network. The page says only "hardly learned its own task". The words are fair; the numbers are missing.
- 170: "It does not contain that line, and asks that publications acknowledge the use" reads as a second difference. Meta's page asks for the same acknowledgement. Only the display line differs.
- 168: EUPE's README says "FAIR Research License"; its licence file is titled "FAIR Noncommercial Research License" (v1, 18 August 2025). The page has the right one. Add that the README shortens it. "Made for small devices" was not found in the README; cite the paper (arXiv 2603.22387).
- 200: the DINOv3 appendix names neither the data set nor the measure in Table 26. "Accuracy" and "pictures of everyday things" come from the protocol it cites. Cite that, or say "score".
- 86: SimCLR's 67.6% and 25.6% come from a training with rotation added to its change list. Say so: it is the point of the example.
- 220, solution (a): the page's own table says CLIP's card puts any deployed use out of scope, and the hint asks which row rules something out. The solution never uses it. Name SigLIP 2 or Perception Encoder as ways round it.
- 106 and CollapseFigure (SsvFigures.jsx 62): the one long fruit is also the one green fruit, so the drawing cannot show that the teacher sorts by kind. Give the three fruits the same colour.
- Colours change meaning without a word: cyan and violet are kind and side in the lab, groups 1 and 2 in the collapse drawing, and models in the last drawing; coral is ripeness and then MAE.
- 85: that raw pixels solve the toy task is visible in the opening drawing, but "this task is easy" comes only after both tables. Half a sentence at 31 would help.
- A tuned simple baseline narrows one sentence, not the main result. Over the same ten draws raw pixels reach 0.67 at best on kind when C is varied, grey pixels 0.71, and 16 principal components of the grey unlabelled pictures 0.79 (best of the settings I tried, so flattering). The colour trainings (0.86 to 0.96) stay ahead in every seed. "Plain beats raw pixels in three seeds" would hold in one against the last of these.
- Author record: the largest distance from a control to the drawing is 501 px at 390/32, not 465.

### Checked and sound

- **Saved answers, own code:** all 54 cells of the three tables, by seed; every number quoted in section 3 and the opening. `fruit.py`, `by_hand.py` and `compare.py --saved` rerun: output identical.
- **"Stopped rewarding" and "removed would be false"** are what the numbers support: with 1,000 labels all seven colour networks are above guessing, the lowest at 0.561 (5.5 standard errors). The construction holds: red and green are a third of the circle apart, and leaf and background are grey.
- **Hand numbers:** both correlations, ln 255, 0.25 and 0.5, 0.325, 2.02, 0.693. **Lab:** my own optimum (eigenvalues of the shared covariance) agrees with the printed page in all 1,323 states.
- **Sources reopened:** DINO Table 2 and the collapse passage, DINOv3 3.1, B.2 and Table 26, both DINOv3 licence texts and dates, EUPE README and licence file, DINOv2 licences, blurring and near-copies, MAE, SimCLR and BYOL (PDF text), 2407.12210 (0.99; 26.6 and 47.7), abstracts of Battle of the Backbones, PASS and Steed and Caliskan, licence lines of SimCLR, MAE, SigLIP 2, Perception Encoder, and CLIP's card.
- **Rendering:** all lab states at 390/32 and 1280/16, 108 each at 768/32, 768/16, 1280/32 and 390/16. No page overflow, clipped or touching label, line through a label, split word, NaN or console error. Smallest label 14.4 px. Only code blocks scroll. Largest gap from a control: 501 px to the drawing, 371 px to the readout, against 844. Every drawing and table looked at at 390/32 (sections 5 to 7 too), 768/32 and 1280/16. The opening story stands in the page, outside any disclosure.
- **Practices 1 to 4** solved: solutions right; no setting or answer in the body, lab or program outputs. No second fair answer is missing apart from the licence point above.
- **Shorter route** (1, 2, 3, 5, 6): every term it uses is explained on the way.
- **Links:** all 15 lesson links clicked in a build with the linked lessons; all five anchors exist and are reached; all nine linked files open. CLIP was checked by address only: its files were in the middle of an edit and did not build.
- **Overview:** no family is taught in full. Vision Transformers, Loss Functions and ConvNeXt are linked for what they own. A reader leaves with a way to choose and named next lessons.

### Not checked

- A full 1,000-step run with two threads: the queue did not reach it. The match is over 60 steps. Other seeds with other thread counts, apart from seed 4 with the default.
- The end of the DINO and DINOv2 papers; the task tables of Battle of the Backbones; the text of LICENSE.PE.
- CLIP and Multimodal Pre-Training were searched for overlap, not read whole. No real reader, phone, Firefox or Safari.
- Two of my retrainings (seeds 0 and 4, default threads, 70 MB each) ran for over two minutes outside the shared queue, by mistake.

## Corrections

24 December 2026, by the author, after closure round 1. All five blocking points and all minor ones are accepted.

### Blocking

1. **Threads.** `agree.py` sets two threads before NumPy is loaded (a third argument sets another number); README and the text beside the output say so. Plan for the reruns: end of `test-plan.md`, written before they ran. Seed 0 with two threads repeated the saved features bit for bit. With 1 and 4 threads: ripe, nearest 0.79 and 0.80 (0.98 with two); 16 labels 0.64 and 0.65 (0.88). `colour` seeds 1 to 6 with one thread: 0.50 to 0.52 on ripe, as before. `mirror` seed 3: no score changed. **`plain` seed 1 changed too:** kind, 16 labels, 0.53 to 0.66; nearest 0.65 to 0.87. New subsection "One seed can turn on rounding". No conclusion, drawing or practice rests on 0.98 or 0.88; both stay visible as what the planned run gave. The sentence about features before and after the head no longer uses seed 0 alone.
2. **The opening** names seed 4, the middle of seven, and lists all seven values.
3. **Ripeness.** A white dot marks ripe fruit in the opening drawing and the lab, with "dot = ripe" printed in both. No green is left in a drawing: drawn fruit are purple (ripe) and yellow (unripe); the hue of the picture sheet is moved by a quarter of the circle. The programs keep red and green, and the page says so once. The two colours stay apart in a simulation of deuteranopia. Words that named the colours are corrected, the drawn fruit is now a plum.
4. **MAE.** Both tests are given (84.9 to 84.0 tuned; 73.5 to 65.7 linear; colour changes 84.3 and 71.9), checked again in the paper's text. The row of the choice table is corrected.
5. **First further reading** names both trainings.

### Minor

- Side with 1,000 labels: 0.51 to 0.54, the two highest three standard errors above guessing.
- The fourth training: its error and the average picture's, three seeds, neighbours worse than untrained.
- DINOv3: both texts ask for an acknowledgement; only the display line differs. EUPE: the README shortens the name; "small devices" is gone. Table 26: "score", not accuracy.
- SimCLR's 67.6% and 25.6%: quarter turns were on the list.
- Practice 3 (a) uses the row on CLIP and names two ways round it.
- Raw pixels solve the task: said in the opening.
- **Tuned simple baseline** (`recheck.py`): settings chosen on development pictures (seeds 400, 401), then scored once on the test pictures: 16 principal components of the grey pictures reach 0.81 on kind with 16 labels. One of four plain trainings in the table beats it; all seven colour trainings do. The page says so. The idea came from the reviewer's trials on the test pictures; the plan says that too.
- Colours: violet ripeness, cyan kind, coral side, amber only for targets, everything else grey. Groups in the collapse drawing are filled and hollow bars; models in the last drawing are solid and dashed lines. The three fruits of the collapse drawing are equally ripe.
- Largest distance from a control to the drawing: the 465 px in the author record is measured to the top of the last slider; use the reviewer's 501 px.

`check_page_numbers.py` now also covers the reruns, the baseline, the seven values and the outputs of all programs in the search for practice answers.

**Final build, port 7344.** 390/32, 390/16, 768/32 and 1280/16, all disclosures open: no overflow, split word, small, clipped or overlapping label, line through a label or console error. Lab: all 1,323 states at 390 px, 108 at the other two, no fault. Every drawing and the lab looked at at 390/32 (before the last changes of wording) and 1280/16; the opening and section 3 read at 1280/16. `check_page_numbers.py` passes.

**Not checked:** the new subsection was seen by eye only at 1280/16; `colour` with 4 threads only for seed 0; `plain` 0, 2, 3 and `mirror` 0 to 2 with other thread counts; other processors. The baseline search took 43 seconds and ran outside the shared queue: I had expected under 30.

## Closure (round 2)

24 December 2026. Same reviewer; no lesson file was edited. Own build `dist-ssvreview`, port 7357. All 24 ledger hashes match, at the start and at the end. **Verdict: ACCEPT.** No blocking defect is left. Line numbers are in `src/learn/data/topics/ssv.jsx`.

### The five blockers

1. **Threads: closed.** A copy of the shipped `agree.py`, cut to 60 steps and run without any thread setting, gives the author's saved losses for `colour` 0 and `plain` 1 bit for bit, and with the argument `1` those of the saved one-thread rerun of `plain` 1. The new scores for `colour` 0 (0.79 and 0.80; 0.64 and 0.65) are the ones I measured in round 1. My own scoring of the author's rerun features gives 0.53 to 0.66 on kind for `plain` 1, and no change for `mirror` 3. The subsection (82 to 84) is right, says that `plain` seed 1 moved, and is understandable without knowing what a thread does. No conclusion, drawing or practice rests on seed 0. With one thread seed 4 is still the middle of the seven, kind stays at 0.86 to 0.96, and all seven colour trainings still beat 0.81.
2. **Opening: closed.** Seed 4, the middle of seven, all seven values.
3. **Ripeness: closed.** The dot can be read at every size, and also in a simulation without red-green vision and in one without any hue. The key is printed in both drawings. The change from red and green in the programs is said once, under the first drawing, and the words of the page use purple and yellow throughout; I found no place where the two sets of names meet.
4. **MAE: closed.** Both tests, right numbers, and the choice table now warns about frozen features.
5. **First further reading: closed.** Both trainings are named.

### Tuned simple baseline

Sound. Settings were chosen among 30 on development pictures (seeds 400, 401). My own code gives 0.806 on the test pictures for the chosen one. The plan discloses that the idea came from trials on the test pictures, and the page says that the check was made after the main test. The conclusion is right: one of four plain trainings beats it, all seven colour trainings do.

### Colours and regression

- One meaning per colour: violet ripeness, cyan kind, coral side, amber target. Groups are filled and hollow bars, models solid and dashed lines; both can be told apart without hue. No green: the unripe tiles measure 22 to 51 degrees of hue, orange to yellow.
- Section 3's subsection and the opening looked at by eye at 390/16, 390/32, 768/32 and 1280/16: fine. All drawings, tables and lists looked at too.
- No page overflow, clipped or touching label, line through a label, split word, NaN or console error at the four sizes. Only code blocks scroll. All 1,323 lab states at 390/32 and 1280/16 agree with my own optimum; 108 states at the other two sizes.
- The lesson has no numbered list element, so there are no numbers to be cut off. Bullets are fully visible at 390/32.
- `recheck.py --saved` and `compare.py --saved` reproduce the shipped outputs. No old number or old colour word is left. Practices, solutions and the shorter route still hold, and the new text gives no practice answer away. All 11 linked files open; the five headings that other lessons' links point to still exist.

### Minor (optional)

- 84: "with either number of threads" can be read as covering all mirrored trainings. Only seed 3 was repeated. "after six of the seven colour trainings, with one thread or two" would be exact.
- 90: "0.05 or more in four of our seven" rests on 0.053 and 0.058, which rounding could move. "clearly better in four" is safer.
- 97: the error 0.021 and the 0.0235 of the average picture were measured on slightly different pictures (research.md, line 123: "only roughly comparable"). Add "roughly".
- Some dark yellow tiles in the opening look close to olive. They are data, not decoration, and the dot carries the meaning.

### Not checked

- No full 1,000-step training was repeated this round: my two runs did not reach the front of the queue, and I stopped them. The match covers 60 steps; the scores come from the author's saved features.
- Links to other lessons were clicked in round 1 and not again; this build leaves those lessons out. The search over the 30 baseline settings was not repeated.
- Threads for `plain` 0, 2, 3 and `mirror` 0 to 2; other processors; real readers, phones, Firefox, Safari.


**Coordinator, 24 December:** three wording minors of round 2 applied; dark yellow tiles left as they are.
