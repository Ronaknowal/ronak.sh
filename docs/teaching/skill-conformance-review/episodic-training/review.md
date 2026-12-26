# Episodic Training

## Author record

26 December 2026. Design, sources, answers to the design review, the frozen plan and the chosen settings: `research.md`.

### What was built

- Page: `src/learn/data/topics/episodic.jsx`
- Drawings and labs: `src/learn/components/lesson-labs/episodic-reading-flow/`
- Lab model: `src/learn/data/episodic-model.js`; results and drawings: `episodic-results.js` (`make_results.py` here), `episodic-signs.js` (`make_signs.py` here)
- Programs, output and runs: `public/learn-code/episodic/`. `linear_map.py` was written for the whole module; its original stands beside the shared drawings.

### Experiments on the page

Twelve fresh worlds (400 to 411), test signs, scored once. Points, 95% t intervals over worlds, 20-way 1-shot unless another exam is named. Every step has 120 drawings.

| Experiment | Outcome |
|---|---|
| 15-way card minus three 5-way cards, the same drawings and examples | +1.9 +/- 0.3; at the 5-way exam +1.1 +/- 0.2 |
| 30-way minus 15-way; 60-way minus 30-way | +1.8 +/- 0.4; -0.2 +/- 0.4, not settled |
| Five shots, 20-way 5-shot exam: control minus 1 + 7; 5 + 3 minus control; 5 + 3 minus 1 + 7 | -1.2 +/- 0.3; -0.6 +/- 0.4; -1.8 +/- 0.4. At the 5-way 5-shot exam the middle one is not settled |
| **D_a**, 5-way cards minus classifier, bare, 1,000 steps | +3.8 +/- 0.4 |
| **D_b**, the same, tuned, 1,000 steps | -0.9 +/- 0.4 |
| **D_c**, the same, tuned, 3,000 steps | -0.1 +/- 0.4, not settled |
| 60-way card minus classifier, the three rounds | +7.3 +/- 0.4; +2.0 +/- 0.6; +1.3 +/- 0.5 |
| Linear map on stroke directions | 68.6%; ahead of the bare classifier by 5.0 +/- 0.6 and of the bare 5-way cards by 1.2 +/- 0.5 |
| Second scoring (mean of the past subtracted first) | D_a, D_b keep their sign; at 3,000 steps the classifier leads by 1.1 +/- 0.5 and is level with the 60-way card |
| Stored column or class mean, 5 rivals | the mean is ahead by 10.4 +/- 0.6 |
| 360 or 5 names in the sum, stored columns | 360 ahead by 6.6 +/- 0.6 |
| Near signs together minus spread | -0.9 +/- 0.5 |
| All pairs minus the 30-way card | -1.0 +/- 0.4 |
| 100 writers, bare | 5-way cards minus classifier -0.7 +/- 0.5; 60-way card minus classifier +4.1 +/- 0.4 |

By the outcome table fixed beforehand this is its second row: the order turns round at 1,000 steps and closes with patience.

### What changed after the design

- All fourteen changes of the design review.
- **During the search, before any final world:** the best first-round cell of the 5-way cards lay on the upper edge (.108), so the rate .324 was added for all arms: 96 settings, not 80. For "all pairs" alone .972 was added too; it was worse. No chosen setting lies on an edge.
- One-shot scores are exact means over all exams instead of 600 dealt ones.
- The page prints that near signs on a card did not help although section 4 suggests it, and that we had expected the opposite. No cause is given.
- The design hoped for a clear gain from 30 to 60 ways. There is none; section 6 and the advice say "many more ways than the exam", not "as wide as possible".

### Checks

- `test_episodic.py`, `test_linear_map.py` pass (deals, near groups, slopes of the spice example, fast losses against plain loops, the side-by-side trainer against ordinary PyTorch, exact scores against the shared exact program).
- `check_claims.py`: pull lab against Python in 300 random cases (largest difference below 1e-9), chances and bills of the deal lab, results file written again from the runs and compared, runs agree with the chosen settings, only worlds 400 to 411 in the finals, code and printed output on the page equal the files, no stand-in left.
- One saved encoder was loaded and scored again on the processor: all six scores agree to six digits.
- `check_practice.py`: every number of the practice answers.
- `check_page.mjs`: widths 390, 768 and 1280 px, each at a root size of 16 and 32 px, opening state and many lab settings, fonts loaded: nothing wider than its column, no label on another, no console error.
- All topic links exist in the navigation data. `npm run check:content` passes.

### Limits

- Made-up drawings, one small encoder, one training for each world. The settings for 3,000 steps were chosen at 1,000 steps.
- The classifier judges all 120 pictures of a step, the cards fewer, and it passes evenly through the past drawings. The page says so.
- Numbers from papers are quoted, none was run again. They were read in the text of the papers, not looked at as pictures of the tables. Arnold and colleagues (2021): summary only.
- No few-shot library was run.

## Closure (round 1, 26 December 2026, independent reviewer)

**Verdict: NOT ACCEPTED YET.** The experiments, tables and labs are sound: every measured number I recomputed agrees. The defects are in sentences: two misread papers, two practice solutions that do not work, two leaked answers, one claim that contradicts the MAML lesson, and results that are missing from the opening, the answer or the limits.

### Blocking

1. **Section 10, Vinyals row: the numbers are shifted by one row.** In Table 1, 26.7% belongs to raw PIXELS. The classifier has 69.5% (cosine, no fine-tuning), 70.6% (cosine, fine-tuned) and 72.9% (softmax, fine-tuned). The text extraction put the row names one line too high; the HTML copy of the paper shows the rows. Fix: "classifier 69.5% as it was, 70.6% after fine-tuning on the examples, 72.9% with a softmax". Correct research.md (change 9) in the author's answer too: the mistake comes from the design review.
2. **Section 10, Chen row: "In steps it was the other way round" is false.** Batches of 16: 400 x 38,400 / 16 = 960,000 steps for the classifier against 40,000 episodes. The classifier had more pictures and more steps. Fix the sentence.
3. **Practice 4, the proposed test fails on the correct program.** The encoder has batch norm. In training mode a change in one query picture moves every class mean (measured with `two_ways.py`'s encoder and the correct loss: largest change 0.020 where typical values are 1.0; exactly 0 in evaluation mode). Fix: change the query's vector in `z`, or put the encoder in evaluation mode first, and say why.
4. **Practice 6, the plan cannot be carried out.** The exam is 10-way, but the split has 6 validation and 8 test species. "If 6 are too few" is no "if", the test has the same problem, and rotating the split does not help. Fix: a split with at least 10 in both (for example 20, 10, 10, and then "20 names" and "at most 20" below), or a smaller exam.
5. **Practice 1 (a) leaks.** Loss 0.049, chances 0.95 and 0.0474 and slope 0.285 are printed in section 4, because squared distances 1 and 4 and the gap 3 are the same. Fix: other numbers; adjust the "35 times".
6. **Practice 7 leaks through the deal lab.** Ways 12, examples 1, queries 4 prints 2 cards, 96 judged, 11 rivals, 8.9%. Fix: ask for a deal the lab cannot show, or make the lab the stated check after the prediction.
7. **Section 11, "Episodes are the only way ... The same holds if ... each task is a curve or a person".** The MAML lesson beats MAML on curves with a few shared curves learned from past tasks by least squares, without episodes, and in Meta-Learning Problem Formulation support scores alone find good starts. Fix: "then a classifier over names is not possible"; do not say that episodes are the only way.
8. **The simple method that wins is missing from the opening and from the answer.** The learned linear map (68.6%) beats both friends in the bare round (by 5.0 +/- 0.6 and 1.2 +/- 0.5) and is not settled against the tuned 5-way cards (-0.2 +/- 0.5). The page says so only in section 9 and, without numbers, in step 1 of section 11. The house rule wants it near the start and in the answer. Fix: one sentence by section 1 or 2, one in the closing paragraph; in section 6 say that the three 5-way cards (67.4%) are still below it.
9. **The limit of the wide card is not told.** "Wins all three rounds" holds at the one-shot exams. After 3,000 steps the 60-way card is level with the classifier at both five-shot exams (20-way +0.07 +/- 0.20, 5-way +0.06 +/- 0.15). Against the 5-way cards it wins everywhere. Fix: one sentence in "Other exams", and "for one sniff" in the final advice.
10. **Fight lab, "100 writers, bare" with "new writers".** Those writers (20 to 39) were in that training. Only the data file says so. Fix: say it in the lab in that state, or do not offer the pair.
11. **Drawing of section 5:** the curve runs through the labels 42% and 70% (seen at 390, 768 and 1280 px; at 1280 px with a 16 px root only through 70%). Fix: labels to the upper left of the curve.
12. **"Bare" is used on the short route before it is defined** (caption of the table in section 7; defined in section 9). Fix: say "only the learning rate and the form of the score chosen" there.

### Minor

- Section 6, 30 to 60 ways: "each picture meets twice as many rivals, but a third fewer pictures are judged" reads as the reason. It is a count; add that the cause was not tested.
- Section 8, all pairs: on the two tuning worlds all pairs were ahead of the 30-way card (67.8 against 67.0%), in the finals behind. Say so.
- Sections 6 to 8 ran at 1,000 steps only; the limits list does not say that these were not repeated at 3,000. "We now know what good cards look like" is strong for that.
- Section 7: name one concrete difference from Snell and colleagues: they kept 15 queries for each class whatever the number of shots. That bears on the first step only.
- "Pull" is a push away from the rival; the arrow in the drawing points away from it. One clause beside the drawing would help.
- Pull lab: with caraway at sharpness 0 to 3 and sweetness 10 its mark covers "sweetness"; near (1.5 to 2.5, 1 to 1.5) an arrow crosses "cumin", and at (1.5, 2.5 to 3) caraway's mark covers it (7 to 14 of 120 positions).
- Practice 7: `train.py` has no command of its own; say which lines of `two_ways.py` change, or name `runs.py`. "Up to a point" should be 1.3 points (research.md, change 7).
- Screen-reader text of the deal lab: "1 cards".
- Section 9 does not say that the best four bare settings were also repeated in the two extra worlds.
- For the review of Prototypical Networks: "for these drawings no network is needed" sits badly with this page, where the 60-way card passes the linear map in all three rounds (+2.3, +2.7, +3.7).

### What I checked

- **Results, own code from the raw lines:** all means and 95% t intervals of the three rounds, ways, shots, switches, near signs, pairs, 100 writers, second scoring rule, other exams, losses, simple methods. All agree with the page. The five-shot result keeps its sign with the settings chosen by one-shot scores (-1.0, -0.9, -1.9). Its two steps are separated by an arm; what makes the second step is left open, and the page says so.
- **Even comparison:** 96 settings for each main way, the same aids open to all; choices recomputed from the search lines. The rate .324 was added for all; .972 for all pairs only and not chosen, so it favours nobody. That the 3,000-step settings were chosen at 1,000 is said in section 9.
- **"Neither way wins outright; one 60-way card beats three 5-way cards; do not copy the ways"** holds in every round, at every exam and with 100 writers.
- **Exact one-shot means:** equal to a full enumeration on a small box (3 and 5 ways). Two saved encoders scored again: equal to six digits.
- **Batches:** 120 different drawings in every step of every deal checked; three 5-way cards and one 15-way card hold the same drawings.
- **Section 4:** formula, all numbers, exact zero off the card. Pull lab: 120 positions against my own calculation, none wrong. Deal lab: 10 far settings, none wrong. Fight lab: all 16 results equal mine.
- **Programs:** `spice.py`, `deal.py`, `two_ways.py` print the shown output exactly. `check_claims.py`, `check_practice.py` pass. All 43 hashes in ledger-row-proposal.json agree; no source is newer than the build.
- **Practices:** all seven solved; numbers right except as listed.
- **Page:** 390, 768 and 1280 px with a 32 px root, and with a 16 px root (768 at 16 with the author's script only); fonts held back four seconds in the other five; no overflow, no console error, control gaps far below one screen. Drawings and tables looked at.
- **Design review:** all fourteen changes are on the page; change 9 was itself wrong in two places (items 1 and 2), change 1 is not in the opening or the answer (item 8).
- **Papers:** Vinyals Table 1 in the HTML copy; Chen's setup, Snell's ways and shots, Tian's and Meta-Baseline's numbers and Meta-Dataset's sentence in the extracted text.

### Raw data

Per-world scores of every arm, the search and the simple methods lie in `public/learn-code/episodic/runs/`. Only in the scratchpad: the 108 trained encoders (`episodic/cache/encoders`), the twelve tuned classifiers kept for the transfer lesson (`episodic/saved`), the drawn worlds (`glyphs.py` makes them again) and the pilot logs. The Prototypical Networks table depends on 24 of those encoders.

### Not checked

- Five-shot practice at 3,000 steps: my own run was still waiting for a free place when I closed.
- Tables of Snell, Chen, Tian, Cao, Laenen and Meta-Baseline as pictures; Arnold and colleagues.
- The fight lab's pictures beyond the opening state were not looked at (its printed results were).
- `test_episodic.py` was not run again. The lessons M1, M2, M3, M9 and M13 were searched for the shared points, not read in full; apart from item 7 no contradiction was found. Few-Shot Learning already tells that the linear map beats a trained encoder, which makes item 8 an easy reminder.

## Corrections

26 December 2026, by the author, to round 1 of the closure. No point is disputed. No new training; no measured number changed.

### Blocking

1. Vinyals: the row now reads 69.5 / 70.6 / 72.9%, with 93.8% for matching networks beside it. Checked in the HTML copy: 26.7% is the row of raw pixels. research.md is corrected in two places.
2. Chen: "It also took more steps: 960,000 batches of 16 against 40,000." research.md corrected.
   **Every other number of section 10 was read again in the HTML copies:** Snell 46.14, 48.57, 49.42; Tian 62.02 and 79.64; Meta-Baseline 58.91 and 63.17, with the remark on past and new classes; Chen's 400 passes, batch 16, 40,000 episodes, 16 queries, new layer; Meta-Dataset's sentence; Laenen and Bertinetto's result; Cao's on shots. All agree with the page. The 38,400 pictures are 64 classes of 600; Chen's paper does not print the product.
3. Practice 4: the test now changes the query's vector in `z`, and says why changing the picture fails in training mode. `check_practice.py` runs it with the encoder of `two_ways.py`: the class means of the repaired line move by 0 (vector), 0.018 (picture, training mode) and 0 (picture, evaluation mode); the colleague's line moves in all three.
4. Practice 6: split 20, 10, 10; the later sentences follow.
5. Practice 1: class means 1, 3, 8 and queries at 1.5 and 6. New answers from `check_practice.py`: 0.127, 0.477; 5.007, 9.93; ratio 21.
6. Practice 7: counts are written down first, and the deal lab is named as the check.
7. Section 11: names are "not possible" there; episodes are "the natural way" for a learned rule, "not the only way", with the curves of the MAML lesson as the example.
8. The linear map: 68.6% in section 1, in section 6 (ahead of the 5-way cards by 1.2 +/- 0.5), in step 1 of section 11 and in the closing answer.
9. Section 9, "Other exams": the lead of the 60-way card over the classifier is a one-shot lead; at 3,000 steps and five shots +0.07 +/- 0.20 (20-way) and +0.06 +/- 0.15 (5-way) (two keys added to `make_results.py`). The same limit stands in step 3 of section 11 and in the closing answer. The Readiness paragraph claims no winner and needed no change.
10. Fight lab: in that state the readout adds "These writers also drew for this training."
11. Drawing of section 5: labels from 15 signs upwards stand to the upper left of the curve.
12. The table of section 7 and section 8 say "no training aids: only the learning rate and the form of the score were chosen". "Bare" first appears in section 9, where it is defined.

### Minor

- Section 6: the two counts are called counts, and the cause untested. Section 7: Snell's 15 queries named. "In these runs of 1,000 steps the better cards were wide."
- Section 8: the tuning worlds pointed the other way for all pairs (67.8 against 67.0%). "Four tests". The limits in section 9 say that sections 6 to 8 ran at 1,000 steps only, and that the best four bare settings were repeated too.
- "Pull": the movement is a push; the text says where the arrows point.
- Pull lab: "sweetness" stands above the plane, and names have more places to go. All 441 positions of a grid of half units, at three widths: no name on a name, mark or arrow.
- Practice 7: which numbers of `two_ways.py` change; "up to 1.3 points". Screen-reader text of the deal lab: singular forms.
- Prototypical Networks, "no network is needed": another lesson; passed on to the coordinator.

### Checks

Layout at 390, 768 and 1280 px, root 16 and 32 px, 40 lab states each: nothing wider than its column, no label on another, no console error. After that run only two digits in one sentence and the rounding of the results file (seven places instead of five) changed. No other displayed difference, mean or interval moved; 390 px was checked again after the sentence, the last build only for building and serving.
`check_practice.py`, `check_claims.py`, `test_episodic.py` and `npm run check:content` pass. The first two write no repository file.

## Closure recheck (round 2, 26 December 2026, independent reviewer)

**ACCEPT.** All twelve blocking points of round 1 are closed, and no regression was found. Served copy: build started 04:39:31, after round 1; no source of the topic is newer; 43 of 43 hashes agree.

### The twelve points

1. and 2. Section 10: Vinyals 69.5 / 70.6 / 72.9% with 93.8% beside it, as in Table 1; Chen 400 x 38,400 / 16 = 960,000 batches of 16 against 40,000. Closed.
3. Practice 4: own program with `new_encoder()`, five seeds. After adding 1 to a query's vector the repaired line does not move (0) and the colleague's does (0.125). After a changed picture in training mode the repaired line moves too (0.15 to 0.26 with my pictures; 0.018 with those of `check_practice.py`), in evaluation mode not (0). Closed.
4. Practice 6: 20 + 10 + 10 = 40, and 10-way cards fit in each part. Closed.
5. Practice 1 by own calculation: 0.1269 and 0.4768; 5.0067 and 9.9331; ratio 20.8. The slopes agree with finite differences. Closed.
6. Practice 7: 96 judged, 11 rivals, 1,152 comparisons, 8.94%. The lab shows these counts, but the task now names it as the check after the prediction. Closed.
7. Section 11 no longer calls episodes the only way. The example with learned curves agrees with the MAML lesson. Closed.
8. The linear map (68.6%) stands in section 1, section 6, section 11 and the closing answer. Closed.
9. The wide card's lead over the classifier is called a one-shot lead. From the raw runs at 3,000 steps and five shots: +0.07 +/- 0.20 (20-way) and +0.06 +/- 0.15 (5-way). Readiness claims no winner and needs nothing. Closed.
10. to 12. The remark in the fight lab appears only for 100 writers with new writers; the labels of the section 5 drawing are free of the curve; "bare" first appears where it is defined. Closed.

### Numbers after the change to seven decimals

138 lists of twelve runs in the results file agree with the raw runs, and so do all 5-way minus classifier gaps. The differences printed on the served page were compared with a new calculation. Values near a half were computed further: -0.946, +0.446 and +4.148 are rightly printed as -0.9, +0.4 and +4.1. `check_practice.py` and `check_claims.py` pass.

### Page

Own script at 390, 768 and 1280 px, root 16 and 32 px, with fonts held back for 4 s: no overflow, no line through a label, 120 states of the pull lab and 10 of the deal lab right, no console error. The author's script again at the same sizes except 1280 px with root 32: no label on another, all 16 fight-lab readouts equal to the raw runs. The new practice answers occur only in their solutions, in no screen-reader label and no public program.

### Minor

- Section 10: 38,400 pictures (64 classes of 600) is our product, and the page does not say so; one clause would do.
- Pull lab with caraway at (1.5, 1.5): "cumin" stands well below its mark, with caraway's name between them. Readable by colour.

### Not checked

The author's label script at 1280 px with root 32 (long queue; my own script ran there); pictures of the labs were looked at in samples only; as in round 1, the five-shot comparison at 3,000 steps.

## After round 2 (editor)
- Section 10 now says that 38,400 is our own count (64 classes of 600).
- Left as it is: in the pull lab, with caraway moved to (1.5, 1.5), the word "cumin" stands below its mark; the colour identifies it.
