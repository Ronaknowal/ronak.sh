# Depth Estimation & Monocular 3D Understanding: review record

## Author record

24 December 2026. New lesson, revision 1, written after the design review; not an independent review. The review items and
where each was resolved are in the table near the end of `research.md`; the runs, their rules and outcome are in `plan.md`.

**Scope.** Why one picture has no scale, cues, the three meanings of "how far", labels, scores and the scale-invariant loss,
relative depth and alignment, focal length, lifting, learning from a second picture, current models (dated), a 3D box on a
road, failures. Camera frames, K and stereo come from Camera Geometry; IoU from Object Detection; motion from matches is
left to Visual SLAM, scenes from many pictures to 3D Vision, matching of moving things to Optical Flow.

**Built.** 11 sections, 12 drawings, four labs, 8 programs (one is a practice solution) and one file that is not run,
7 practice tasks. Files and hashes are in `ledger-row-proposal.json`.

**Programs.** Python 3.12.8, NumPy 2.4.4, SciPy 1.16.2, OpenCV 5.0.0, scikit-image 0.25.2, PyTorch 2.6.0, RTX 2060. Saved outputs are
what the programs printed. The two training programs were run on the graphics card; on the processor only trials of 60 and 40 steps were made.
`practice_checks.py` recomputes the practice answers; practice 7 is `robust_fit.py` itself.

**Network results.** Three seeds for each of nine settings, every value printed. Repeating a training with the same seed on the
graphics card gave different values. The page shows both sets where a training was repeated after its results were seen (corrected after closure round 1).

**Browser checks.** Final build at 390, 768 and 1280 px with a real 32 px default font, and 1280 px with 16 px: no page overflow, scrolling
equation, split word, raw markup, or clipped, crossed or overlapping label, with every state of all four labs swept at each size.
All seven pictures load. The results drawing, the new tables and the photo credit (now a plain paragraph) were looked at at 390 and 1280 px.

**Text checks.** The page was reread in full after the results went in; several statements were corrected. The process-word and comma scans are clean.
`npm run check:content` passed; it covers the articles, not the lessons. After the last page checks one word was changed and the lesson built again.

**Limits.**

- The networks saw only drawn roads: one road height, simple boxes, wave patterns with a fixed size in metres. Nothing here is
  evidence about photographs. Three seeds are three values, without an interval.
- The learned-from-views runs were given the true motion and focal length, unlike the published video methods.
- No published depth model was run. Statements about them come from their own papers and repositories.
  `use_a_depth_model.py` was checked only for the existence of the library functions it calls.
- One real pair (Motorcycle) shows that a failure exists, not how often.
- Canonical labels repaired boxes at an unseen focal length only inside the range of canonical depths seen in training (corrected after closure round 1). Whether nearer boxes fail for their size or because the frame cuts them was not separated.

## Closure (round 1)

24 December 2026, independent reviewer. Own fresh build `dist-depthreview`, port 7374, started 06:15 from sources that match all 32 ledger hashes. No lesson file was edited. **Verdict: NOT ACCEPTED (7 blocking).** The order, the hand cases, the labs' arithmetic and the drawings are sound; most of the blocking points are about what our own runs show.

Line numbers are those of `src/learn/data/topics/depth-estimation.jsx`. Own scripts and pictures: `scratchpad/closure/depth/`.

### Blocking

**1. "They do not repair the boxes at 180" (line 148) is misleading, and the reason lies in our own test.** Training boxes stand 4 m away or more and f is at most 120, so no canonical label for a box is below 3 m (nearest in the saved training set: 3.08). At f = 180 the same streets put 45% of all box pixels below 3 m, in 100 of the 196 pictures with labelled boxes. From the author's saved predictions (12 test streets, mean of one score per picture):

| f = 180, boxes, seeds 1, 2, 3 | nearer than 6 m (outside the training range of canonical depth) | 6 m and beyond |
| --- | --- | --- |
| canonical labels | 0.60, 0.63, 0.61 | **0.10, 0.11, 0.12** |
| metric labels, split at 8 m | 0.20, 0.16, 0.19 | 0.30, 0.32, 0.33 |

- Inside the range canonical labels do repair boxes, close to their error at f = 90 (0.06 to 0.08 on all 200 streets). Averaged per pixel over 8 to 12 m, boxes cut by the top edge read about as well (0.08 to 0.12) as uncut ones (0.06 to 0.07); below 6 m uncut ones fail too (0.62 to 0.73). Between 6 and 8 m the few uncut pixels lie between (0.19 to 0.26). These are few pictures (5 or 6 with a box nearer than 6 m), so the 200 streets should decide.
- The sentence "We did not study which of the two matters" names two causes (size, cut by the frame) as if one must be it. The one above is missing.
- "No better than with plain labels" is also mild: it is worse in all three seeds.
- *Fix:* split the f = 180 box error at 6 m on all 200 streets (needs the weights, so rerun the canonical and metric arms and disclose it, or print the split of the 12 saved streets as such). Rewrite the bullet: inside the range of canonical depths seen in training the repair also holds for boxes; nearer than that it fails. Correct `plan.md` and the last limit in the author record.

**2. "It reads distances about 90/f times the truth" (line 128) holds for the road, not for all boxes.** The logs give box ratios of 1.48-1.50, 0.79-0.82 and **0.67-0.70** at f = 60, 120, 180, against 1.50, 0.75 and 0.50. The page shows the road ratio only, and the check on line 154 then applies the rule to a *car*. On the 12 saved streets boxes beyond 8 m read 0.50-0.51 and nearer ones 0.74-0.77: the network never had a label below 4 m for a box.
- *Fix:* say "on the road", add the box ratios (they are in `r1.jsonl`), and give the reason. Say too that 90/f on the road is what the row rule gives, because every road pixel's depth is fixed by its row. In the check, say that the car lies inside the range of training distances.

**3. The second trainings are only partly disclosed (lines 191-197).** The page says that seed 1 of the forward case was trained twice. It does not say that all three arms of seeds 1 **and 2** were, that this happened after their results were seen, why, or that the table shows the second set. First and second runs, all reported values:

| road / boxes | first | second (in the table) |
| --- | --- | --- |
| right, seed 1 | .224 / .127 | .183 / .118 |
| right, seed 2 | .215 / .121 | .131 / .122 |
| forward, seed 1 | 1.785 / .160 | .228 / .158 |
| forward, seed 2 | 1.826 / .202 | 2.023 / .206 |
| labels, seed 1 | .013 / .068 | .012 / .065 |
| labels, seed 2 | .016 / .078 | .013 / .065 |

- The second set is lower in 9 of 12 values. No conclusion on the page hangs on the choice: every box error stays far below 0.312 in both sets, and the page already refuses the order of the two motions. The choice was made for the longer report, not for the score; the training code is the same. But the reader cannot know this. `plan.md` also says "Nothing is rerun because of its result".
- *Fix:* show both sets, as in the table above (the inside/outside split exists for the second set and seed 3 only: say so), and one sentence on when and why.

**4. The strongest simple rule is missing (lines 124, 128, 196).** The page calls the box-row rule "the thing to beat" in a stronger form: told which pixels are boxes, it uses the median depth of their row. With that same information the rule that section 2 teaches does far better: in each column take the lowest box pixel and read its depth from the contact row. My version (f and height known, as they are fixed in training) scores on boxes:

| test | contact row | box-row rule | networks |
| --- | --- | --- | --- |
| f = 60 / 90 / 120 / 180, right f | .036 / **.027** / .083 / .294 | .32 / .31 / .33 / .38 | f = 90: .05 to .10 |
| section 9 test | **.031** | .312 | labels .065, no labels .12 to .21 |

  So a one-line rule beats every network at f = 90, once it is told where the boxes are. The networks are not told that, and are not wrong to lose, but the page must not leave 0.31 as the best a rule can do. (Without the right f it gives .50, .21 and .36 at 60, 120, 180.)
- *Fix:* add the rule to both programs and both tables, with what each method is given (box pixels, f, camera height).

**5. Section 6 explains the swapped order wrongly (line 105).** "Scale and shift still bring AbsRel to 0.31, by flattening everything to nearly one depth." The lab beside it shows 3.3, 3.8, 5.5, 9.9 and 51.1 m. The fit gives alpha = -0.98: it turns the map upside down, so near and far are right again.
- *Fix:* say that, and draw the lesson: a fit with a negative scale turns a backwards map into a decent one, so check the sign of alpha. (If alpha may not be negative, the best fit is one depth for all, 5.7 m, AbsRel about 0.53.)

**6. Numbered lists have no room for their numbers.** All three `ol` have a left padding of 0 px. The numbers hang into the page margin. At 390/32 the screen edge cuts them ("2." shows as half a digit and a dot; own screen picture). At 390/16 and 1280/16 they are whole.
- *Fix:* `padding-left: 2.2em` (or similar) for `.de-lesson ol`, then look at each list at 390/32.

**7. An olive-green box fills much of the road pictures** (`road-f90.png`, `road-f180.png`, section 7), against the house rule. *Fix:* use another of the 12 saved test streets (8 and 11 have almost no green), or draw the test street with other box colours; no training is needed.

### Minor

- Line 126: "its numbers differ a little" - the box error at f = 90 is 0.07 in the extra run and 0.10 in the same seed's planned run. Give the numbers.
- Sections 7 and 9 do not say that their scores are in metres **without any alignment**. Section 6 asks every author to say it. Put it in both captions.
- The step count was chosen on validation pictures of the mixed cameras, and pilots had been scored on an earlier test set. One sentence beside the first table.
- Lines 151-153: the tilt numbers fit "the row", not only "the contact row": any use of the height in the picture moves the same way. "A network that goes by size or by the distance from the horizon would stay at 1.00" would say what the test does exclude.
- Line 196: "Do not rank the two motions" is right, but the step to the right has the lower box error in all three seeds, in both sets. Say so.
- The reading under a tilt, h / tan(arctan(h/Z) + tilt), stands only in the program, yet practices 3(a) and 5(c) need it. One line in section 10.
- Practice 5(e) follows "In truth the road rises", so 14.5 m and 1.4 m (5.5 degrees, -95.5 degrees) is a second fair answer. Write "(e) Back on the flat road, ...".
- The opening does not say why one picture is worth the trouble when two measure: one cheap camera, old photographs, video already recorded.
- Object Detection has no accepted closure yet: its section link on line 247 should lose the anchor until then.
- Metric3D v2 was first sent to arXiv on 22 March 2024 by its own history; the number 2404 says April.

### Checked and sound

- **Tables from the logs, own code:** every value of the focal and tilt tables and of the no-label table agrees with `r1.jsonl`, `r3.jsonl`, `r3b.jsonl`; road ratios 1.47-1.49, 1.00, .75, .50; tilt 1.14-1.22 and .81-.84 against 1.30 and .81; 56 and 11 pictures with a box at the top edge; 7% and 34% of road pixels outside picture 2. The published programs equal the ones kept beside the final logs; they differ from the first training versions only in printing and in the tilt score.
- **Is the row shown to be used?** The page asks, computes the mistake in advance and says "in part". That is fair. A size cue or a cue relative to the horizon predicts 1.00, and the row-by-row median of boxes .93 and .87.
- **Fair input:** the row and box-row rules use the labels, cameras and f factor of the network beside them. All cameras hang at one height, and the page says so.
- **"Right" against "forward":** the page gives no reason for a difference and claims none; the idea of little parallax near the centre was tested by the author, not borne out, and left out.
- **Hand cases, recomputed:** scale and focal ambiguity, contact row, size, ray lengths, four pixels (AbsRel .1625, RMSE 1.09, 85%), losses at each lambda, variance and pair forms, alignment (0, .167, .132), room angles (67.4, 104.0, 112.6), moving car, tilts, box corners, observation angle, 3D overlap, and the half-pixel step from edge to index coordinates.
- **Programs:** `road_scenes`, `depth_scores`, `lift_points`, `boxes_on_ground` and `robust_fit` run again with the same output. For the Motorcycle shares my own small version gives 16%, 95% and 14% where the page has 17%, 95% and 16% (another way to turn colour into grey).
- **Practices:** all seven solved; numbers right; no answer found in the body, the labs or an output. Only 5(e) has a second fair answer. The first pass (practices 1 to 5) needs no deeper part.
- **Photograph pair:** Middlebury 2014, permission and citation confirmed on its page, credit beside the pictures, no person visible. The page uses it to show that a failure exists, which one pair supports.
- **Sources opened:** arXiv pages of Metric3D v2, Depth Pro, Depth Pro 2, MoGe-2 and MetricAnything, the Depth Anything 3 repository (formula, licences, depth and not disparity), the Booster paper (7.97 and 59.65). In the author's saved texts: Uhrig (4.0, 30.2, 16.1), Omni3D (.05 to .50), Depth Anything V2 (595K, 62M), Metric3D v2 (16 data sets), van Dijk and de Croon.
- **The program not run:** said on the page and in its first line; its classes, `post_process_depth_estimation` and the (height, width) order agree with Transformers 5.5.4.
- **Labs:** all 167 states at 390/16, 390/32, 768/32 and 1280/16, and the drawings looked at in all four: no label outside, crossed, overlapping or under 12 px, no mark outside a drawing, no overflow, no console error. Road and room readouts agree with my formulas in all 137 states, and the ruler lab in all 12. Largest gap from a control: 650 px to a drawing, 457 px to a readout (390/32, screen 844 px).
- **Page:** no sideways scrolling, split word or clipped text; outputs keep their lines and columns; braces balanced; comma and process-word scans clean. All linked lessons are in the manifest. Neighbours are linked, not taught again.

### Not checked

- `train_depth.py` and `learn_from_views.py` were not run; their numbers were taken from the logs. `next_frame.py` was not run whole (about 88 jobs waiting, withdrawn); its moving-car part agrees with the formula and with the lab. No network was trained. The splits in defects 1 and 2 rest on 12 of the 200 streets, because no weights were kept.
- Papers not named above were not opened. Firefox, Safari and phones were not tried.

## Corrections

24 December 2026, by the author, after closure round 1. Every finding was checked first; findings 1 to 5 were recomputed from the saved data. None is disputed.

| Finding | Correction |
| --- | --- |
| 1 Boxes at 180 | The two mixed-camera arms were trained again (six runs, used once each) under `range-split-protocol.md`, hashed in `plan.md` before the first run. The line is the nearest canonical box depth in training, 3.077 m. All 200 streets, seeds 1, 2, 3: inside, canonical .121 .133 .128, metric .289 .319 .299; nearer, canonical .635 .639 .656, metric .203 .183 .187. Page, plan and limit rewritten; first and second totals both shown; the rerun and its reason stated. Weights and all predictions are kept in the scratchpad (`depth-estimation/final3`). |
| 2 90/f | Said of the road only, with the reason. Box ratios in the main table. The near and far split of the one-camera network is given for the 12 saved streets, and called that. The check states the training distances. |
| 3 Second trainings | Both sets for seeds 1 and 2 of all three arms in one table, seed 3 marked as trained once, when and why, split at picture 2 for the later runs only. `plan.md` has a dated correction below the old sentence. |
| 4 Contact row | In both programs and in the text, with f right and f taken as 90, and what each method is told. Own values on boxes: .038 .029 .084 .296 (f = 60 to 180), .501 .029 .211 .364 with f = 90, .032 in section 9. The reviewer's .036 .027 .083 .294 and .031 come from a slightly different version. Section 7 keeps the rules in a table of their own, because they do not depend on the training run; section 9 has them in the output beside the table. The page says that the rule beats the networks at f = 90 and what a network is still for. |
| 5 Sign of alpha | Text rewritten; the lab now prints alpha and says when it is negative; the summary mentions the sign. One depth for all: 5.7 m, .53. |
| 6 Lists | `padding-left: 2.2em`. |
| 7 Pictures | Twelfth test street (index 11), no green. |
| Minor | All done: "metres, no alignment" in the captions; how the steps were chosen and the earlier test set; "the row", not "the contact"; the lower box error of the step to the right in every pair; the tilt formula in section 10; practice 5(e); why one picture; anchor to Object Detection dropped; March 2024. The sentence "differ a little" is gone with the run it described. |

**Found while correcting, not in the review.**

- *Direction of the tilt.* The road lab named its two directions the wrong way round, and the solution of practice 3(a) said "look up". A camera that looks down sees road points higher in its picture and reads too far. The drawn pictures, `road_scenes.py` and the table in section 7 were right. Model and solution corrected; the ranges for plus or minus half a degree are unchanged.
- *Tilt, all networks.* The logs also held the two mixed-camera networks. The canonical one follows the row (1.21 1.21 1.24 down, .80 .79 .80 up). The metric one errs the other way (.88 .99 .84 and 1.18 1.04 1.11). The page showed only the two networks that fit the story; it now shows all four, and says that the reason was not studied.

**Printed outputs.** `train_depth.py.stdout.txt` is the rerun with canonical labels, seed 1. `learn_from_views.py.stdout.txt` is the call with `--rules`, so nothing was trained only to print it. The earlier extra runs are no longer shown.

**Checks after the corrections.** Final build at 390/16, 390/32, 768/32 and 1280/16, every state of all four labs: no overflow, split word, or clipped, crossed or overlapping label; no console error at 390/32 and 1280/16. Looked at: the three numbered lists and the changed ruler lab at 390/32, and at 1280/16 the street pictures, the ruler lab and the changed tables. All pictures load. Practice answers recomputed.


**Coordinator, 24 December:** plain bullet lists got 1.2em of left padding (stylesheet only), so that their markers are whole at 390/32.

## Closure (round 2)

24 December 2026, same reviewer. Own fresh build on port 7374 (`dist-depthreview`, started 10:10, after the list padding was changed); all 32 ledger hashes match before and after. No lesson file was edited. **Verdict: NOT ACCEPTED (2 blocking, both text and table only).** Six of the seven defects of round 1 are closed (1 with a new sentence to correct, below); defect 4 is closed in the text and not in the two results tables. No training is needed.

### Blocking

**1. The contact row is missing from both results tables (lines 138-151 and 217-227).** The main table of section 7 holds only networks. The rule (0.03 at f = 90, against 0.05 to 0.10) is in another table before the program, and in a sentence below. The table of section 9 has nine network rows and no rule at all; 0.032 stands in the program output above it and in a sentence two paragraphs below. A reader who looks at either table alone sees the networks unbeaten. At 390/32 the main table is twelve cards long, so neither the rules table nor the sentence is near it.
- *Fix:* first rows in the main table, for example "Contact row, told the boxes, f and camera height" at 60, 90, 120, 180: 0.04, 0.03, 0.08, 0.30; reading / truth on boxes 1.00, 1.01, 1.02, 1.33 and on the road 1.00. In section 9 one row "Contact row, told the boxes, f and camera height": 0.03 / 0.00, no training, and one for the box-row rule, 0.31 / 0.36. The rules table can stay.

**2. The reading of the split names a cause that the test does not separate, and understates the rival (line 165).** "So the rule carries a network to a new lens, but not to a nearness it has never seen. (Near boxes are also cut by the frame more often; the split does not separate the two.)" Own computation on the saved predictions:
- *Every* box in the nearer group has its foot cut off: 121 of 121 boxes, 100% of the pixels. At f = 180 the road contact of anything nearer than 8.44 m (4.22 canonical metres) is below the picture. Beyond 6.15 m it is 116 of 367 boxes. "More often" is not the right word.
- The network's answer stops falling before the end of its training range. Boxes at 2.0 to 2.5, 2.5 to 3.08, 3.08 to 3.5 and 3.5 to 4.2 canonical metres are all read as 3.6 to 3.8. The same happens at f = 120, a trained lens, for depths inside the training range (3.08 to 3.5 read as 3.65 to 3.75, error 0.18). So a floor near 3.7 m is there without any new nearness.
- The error therefore grows step by step and not at the line: 0.10 beyond 8.44 m, 0.15 to 0.19 at 7 to 8.44 m, 0.25 at 6.15 to 7 m (metric labels there: 0.17 to 0.21), 0.47 to 0.54, 0.63 to 0.65, 0.94 nearer still.
- *Fix:* replace the two sentences, for example: "Every box in the nearer group also has its foot below the picture, so this split cannot say whether the new nearness or the missing foot is to blame. The network's typical answer for near boxes stays at about 3.7 canonical metres, even at f = 120, so its error grows gradually as boxes come nearer." Keep "inside the range they do repair boxes". Drop or soften the opening of line 160, "What a network can know is limited by what it was shown". `plan.md` names no cause and can stay.

### Minor

- Line 138: the caption does not say that these are the *first* runs. It can only be found by comparing numbers with the later table. Write "first three runs each".
- `README.md` of the programs says "scores it beside two rules"; there are more now.

### Checked and sound

- **Protocol:** SHA-256 of `range-split-protocol.md`, `train_depth.py` and `road_scenes.py` equal those in `plan.md`. The protocol was last written at 07:30:28, the first of the six runs ended at 09:46:52 after 90 s. Six records, one for each arm and seed, and the three logs hold two runs each. That the hash stood in `plan.md` before the first run cannot be proved from file dates, since that file was edited later; nothing speaks against it.
- **Split, own code, 200 streets:** training range 3.077 to 66.02; inside, canonical .121 .133 .128, metric .289 .319 .299; nearer, .635 .639 .656 and .203 .183 .187; 46% of the box pixels. 121 boxes in 102 pictures are nearer, 367 boxes in 183 pictures inside. No street carries it: without any one of them the values stay within .58-.66 (canonical nearer), .11-.13 (canonical inside), .16-.21 and .29-.32 (metric).
- **First runs and reruns:** f = 180 totals move by up to .021 for one seed (canonical, seed 2), and by up to .019 elsewhere. The page draws no order from the totals, whose gap is as small as that. The gaps in the split (.17 and more, .43 and more) are far larger.
- **Contact row, own code:** .038 .029 .084 .296, with f = 90 .501 .029 .211 .364; .022 at 180 where the foot is in view; .032 in section 9. What each method is told is said fairly, and so is what a network is still for.
- **Tilt:** by hand, 10 m seen from 1.5 m lies 8.53 degrees down; with the camera 3 degrees down it appears at 5.53, which reads 15.5 m; 3 degrees up reads 7.4 m. Down is too far, up too near. Text, formula, practice 3(a), section 7, and all 72 states of the road lab at three sizes agree. All four networks of the tilt table agree with the logs, and the reruns show the same pattern. The odd one is left unexplained, as it should be.
- **Alpha:** -0.98, places 3.3 3.8 5.5 9.9 51.1 m, one depth 5.7 m and .53. The lab prints alpha in all four "scale and shift" states and says when it turns the map over; text and summary agree.
- **Section 9 reruns:** both sets for all arms, seed 3 marked, reason and order of events stated. The lower box error of the step to the right holds in all five pairs.
- **Practices** 3 and 5 and the check in section 7 solved again from the page: 3.2 degrees and 27 m; 600 px or 0.96 m; 15.2 to 16.9 m; 12 m; -96.8 degrees; 20 m. 5(e) has one answer now.
- **Pictures of the street:** equal to test street index 11, pixel for pixel; no green; origin in the text and in `data-provenance.md`.
- **Browser, 390/16, 390/32, 768/32, 1280/16:** all 167 states of the four labs, no label or mark fault, no overflow, no split or clipped word, no console error. Largest distance from a control at 390/32: drawing 650, key 526, readout 457, other control 369 px, on a screen of 844. Numbers and bullets whole; the opening gives its reason outside the closed panels. Every output shown equals its file, line breaks and columns included.

### Not checked

No network was trained and no weight file was run. Sources were not opened again, since their statements did not change except the month of Metric3D v2. Firefox, Safari and phones were not tried.


## Corrections (round 2, by the coordinator, 24 December)

1. The contact-row rule stands in both results tables (four rows in section 7, one in section 9, with the box-row rule beside it there). Every value is printed by train_depth.py and learn_from_views.py. The caption says "the first three runs".
2. The split at f = 180 names no cause: every nearer box also has its foot below the picture; the typical answer stays at about 3.7 canonical metres, also at f = 120 (measured by the closure reviewer from the saved predictions). The opening of that passage asks a question instead of stating a limit.
3. README of the programs: "simple rules".

## Closure (round 3)

24 December 2026, same reviewer, narrow recheck on an own fresh build (port 7374, `dist-depthreview`). All 32 ledger hashes match. No lesson file was edited. **Verdict: NOT ACCEPTED (1 blocking, one line).** Both blockers and both minors of round 2 are closed in the source; the four new rows push others out of sight.

### Blocking

**1. The canonical rows of the main table are now hidden (line 138).** `Table` in `DepthShared.jsx` (lines 133 to 136) shows only 12 rows when a table has more than 14. The table grew from 12 to 16, so the page shows "12 of 16 rows shown" and a button "Show all", at 1280/16 and at 390/32. The four hidden rows are the canonical labels, the subject of the section. The text below relies on them: "the two kinds of labels look alike in the table" (line 162) and "Canonical labels keep the road right at 180".
- *Fix:* `limit={16}` on this one table. Opened by hand, all 16 rows are there and nothing is clipped at either size. Refresh the hash.

### Checked and sound

- **Rule rows:** section 7, .038 .029 .084 .296 on boxes, readings 1.00 1.01 1.02 1.33 and 1.00 on the road; section 9, .032 / .000 and .312 / .357. All equal the shipped outputs and my own computation, and agree with the text and the separate rules table. Both captions say what the rows are.
- **The split (lines 164 to 169):** it now claims only what was measured, and says that nearness and the missing foot come together. "Inside the range they do repair boxes" stands: .12 to .13 against .29 to .32 as means over the group. It does not hold evenly (6.15 to 7 m: .25 against .17 to .21), and the last sentence, on the gradual growth, covers that.
- **Agreement:** the opening, the summary, the readiness list and the practices make no claim that the new text contradicts. "First three runs" is in the caption; the README says "simple rules".
- **Browser, 1280/16 and 390/32:** the table of section 9 shows all 11 rows; no clipped cell, no sideways scrolling, no console error.

### Not checked

Only the points above; the labs, drawings and sources did not change. The two other sizes were not opened again.


## Corrections (round 3, by the coordinator, 24 December)

The main table of section 7 has `limit={16}`, so that all 16 rows show without a button. Confirmed on a fresh build at 390/16 and 1280/16 before integration.
