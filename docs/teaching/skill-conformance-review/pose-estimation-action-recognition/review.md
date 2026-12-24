# Pose Estimation & Action Recognition: review record

## Author record

24 December 2026. New lesson, revision 1, written after the design review; this is not an independent review. The dated plan, the
run log and the claim ledger are in `research.md`.

**Scope.** Named joints and visibility, point against map, reading a map, OKS, one network with two losses, people first or
joints first, action names from skeletons and from pixels, who such systems fail and when not to watch. Motion between frames is
left to Optical Flow, detection and AP to Object Detection, attention over time to Video Generation, 3D pose is out.

**Built.** 9 sections, 9 foundational drawings and one result drawing, 3 labs, 10 programs, 8 practice tasks. Files and hashes
are in `ledger-row-proposal.json`.

### The 12 required design changes

| # | How it was resolved |
| --- | --- |
| 1 | One `PoseNet`, two losses, same weights at the start. Direct regression appears in words with published figures only |
| 2 | Squared error in the point loss. Section 2 has the table for squared, absolute and straight distance, and the rectangle |
| 3 | 1,000 bodies in three pictures, own answers as ends, 90% rule, 5-pixel start condition. **Both conditions bit, see below** |
| 4 | Section 5 separates what the arithmetic says from what the network did; inner map and mixed sides are measured |
| 5 | Visible and hidden joints in a table without a winner; every start listed. Eight trainings instead of six |
| 6 | Training noise 0 to 30%, five fixed test levels, all printed |
| 7 | Ceilings marked as built in in both action tables, the text and the program output |
| 8 | Giveaway tests run before scoring; saved in `actions-giveaways.stdout.txt` and `figures.py.stdout.txt`. No repair was needed |
| 9 | `oks.py` tests the flags, the unlabelled joint and the person without labels; one body in two poses is on the page |
| 10 | Skeletons 72.4, motion 72.8, frames 70.4 are all quoted |
| 11 | Text and version dated; 2 December 2027 printed after reading Article 113; one sentence on national law; "not legal advice" |
| 12 | Data set, walking, search among known people are named; "not anonymous" is claimed, "names its owner" is not |

### What did not go as planned

- **Steps doubled once.** At 3,000 steps the point loss missed the 5-pixel condition on validation (6.83 and 5.69). Both losses were
  trained again with 6,000 steps: point 4.45 and 4.28, map 1.62 and 1.67.
- **The covered-head test does not decide.** No run reached 90% usable bodies (map 87.1 and 86.8%, point 67.9 and 69.2%). The page
  gives the verdict fixed for this case, and then the numbers on the usable bodies as a description. *The design review asked for
  "only: not accurate enough to tell"; showing the description as well is the author's choice and open to the reviewer.*
- **The expected midpoint did not appear** as the common answer of the point loss: 30% and 26% of its answers lie between 0.25 and 0.75.
- **The order-blind twin fails on waving against holding**, which needs no order. The page limits what its gap proves.
- A trial of the scoring program on 60 throw-away bodies showed this kind of result before the real scoring. Nothing was changed.

### What was scored on test data, and when (24 December)

Action clips, seed 203: once at about 08:14 (`actions.py score`) and, as planned, again at 12:17 as input of `from_pictures.py`.
Pictures, seeds 103 and 104: once at 11:50. No choice was made from either. Every answer is saved (`action_answers.json`, `pose_answers.npz`).

### Checks

- **Browser, final build:** 390 px with a 32 px font, 390/16, 768/32 and 1280/16. No console error, page overflow, scrolling
  equation, broken word, or label that is too small, clipped, crossed or overlapping. Controls and picture of each lab fit in one window
  in all four views.
- **Lab states:** 893 states at 1280/16 and the same sweep at 390/32: no finding. The cost lab's distance slider was swept at every
  eighth value, the torso, figure, clip and step sliders at every value.
- **Browser code against Python:** the figure in 500 random cases and OKS in 3,165 cases (all 2,665 states of the cost lab, 500 random):
  largest difference below 1e-15. The other two labs only show saved results.
- **Outputs:** all 21 code and output blocks on the page equal their files. Every number on the page that no program prints comes from
  `page_checks.py`; practice numbers from `practice_checks.py`.
- **Links:** collected and read through; internal anchors are only those the module notes allow. External pages were not reopened by a script.
- `npm run check:content` passed (it covers articles, not lessons). The full site build was not run.
- **Machine use:** eight trainings through `gpu.sh`, 61 to 86 seconds each; the rest through `heavy.sh` and `browser.sh`. The first run of
  `figures.py` (90 seconds) and a few small checks ran outside the queue.

### Limits

- Drawn figures and generated movements only. Nothing here is a result about people; the page and the data note say so.
- The author of the movements also wrote the hand-made numbers, and says so on the page.
- OKS follows COCO's published code but was not run against pycocotools. Area and head tolerance are ours.
- The library models ran with random weights, for shapes only. No pixel-based action model was trained.
- Why the point loss stays off the midpoint, why the twin fails and why the flag of practice 7 misses heads was not studied.
- WheelPose, RTMO, the CASIA-B study and the AI Act pages were read through a page reader; WheelPose's second half was not read.
- Full training on a processor was not timed; a trial of 100 steps took 39 seconds.
- Self-Supervised Learning for Video is linked as "(planned)". Object Detection, Image Classification, Optical Flow and Depth
  Estimation are linked without anchors.


**Coordinator, 24 December, before closure round 1:** plain lists got left padding for their markers (stylesheet only).

## Closure (round 1)

Verdict: NOT ACCEPTED. Independent reviewer, 24 December 2026; own fast build of the final files, own scripts, saved answers recomputed, and
the saved network weights in the author's work folder run again on the processor. Line numbers without a file name are in `src/learn/data/topics/pose-action.jsx`.

The experiments, their history, every table and every hand number are sound. Six defects block. All are local, and none needs a new training.

### Blocking

1. **The first lab names the wrong wrist for two of its six figures** (`PoseLabs.jsx` line 37, and the spoken label at line 24). The readout always calls joint 5 "the wrist on the
   picture's right". In figures 3 and 5 the arms cross: joint 5 is at x = 31 and 48, joint 6 at x = 48 and 66. So 24 of the 72 states say the opposite of the picture.
   Figure 5, covered, fitted peak: the cross is on the left circle, the readout says 1 px from the wrist on the picture's right. In a lesson about left and right this undoes the point.
   Fix: compare the two x values and choose the words, or name the wrists "left if facing us" and "left if seen from behind".
   In the same place, line 90 says the crosses "usually sit on the **right** wrist", meaning the correct one, although they answer for the left wrist; line 132 has "the right wrists" again. Write "correct".
2. **Section 5 describes a typical inner map that hardly any body has** (line 140: "Typically 18% of the weight lies near one wrist, 33% near the other ... It gives weight to both places"). 0.18 and 0.33 are
   medians taken separately over two-sided distributions. Split by where the answer lies (first start; second start alike, 0.78 and 0.01, 0.24 and 0.30, 0.01 and 0.81):

   | Answer | Bodies | Near the facing place | Near the behind place |
   | --- | --- | --- | --- |
   | below 0.25 | 201 | 0.78 | 0.02 |
   | 0.25 to 0.75 | 205 | 0.27 | 0.28 |
   | above 0.75 | 273 | 0.01 | 0.82 |

   Only 29% and 23% of the bodies have at least a tenth of the weight at both places. The network mostly picks one wrist, and divides its weight only in the middle group. An average that no case shows is the very mistake this
   lesson warns of. Fix: "When the answer lies near one end, about 80% of the weight is at that wrist and 1 to 2% at the other. When it lies between, the weight is divided, roughly 25 to 30% at each. In all groups almost nothing is at the
   midpoint." Let `score_pose.py` print the three groups. "Its answer slides along the line with those weights" may stay (correlation 0.92 in both runs).
3. **The promised two half bumps are not to be seen in the lab** (lines 88 to 90: "With a covered head, the map often shows two bumps"; the learner is told to start with the covered head). At the start, figure 4, the second candidate is 0.16 times as
   high as the first. For the six covered figures it is 0.09, 0.38, 0.22, 0.16, 0.44 and 0.22, and I looked at all six: one bright bump each, at most with a smear. Over the 1,000 bodies the median is 0.42; the second is above half of the first in 42%.
   So the map loss does not reach the best answer of section 2 either, and the page says so only inside the solution of practice 7 (full route). Section 5 even says it "does what was expected" (line 139), which holds only for the place of the peak. First-pass readers see no other evidence.
   Fix: say at line 90 what is there ("one bump is usually much brighter; the other wrist gets a faint one, and sometimes nothing"), add "section 2 says what the best answer is, not that training reaches it",
   start with figure 2 or add a figure with a clear second bump, named as chosen for that, and give the 42% in section 5.
4. **"It cannot exceed 75%", and the table below shows 76.2%** (line 184, table lines 211 to 216 with "Ceilings ... as before"; the giveaway output also has 0.627 and 0.752). The ceilings hold on average: on the pairs a model can only guess, luck moves the score of 1,280 clips
   by a point or two. A reader must think that the clips leak. Fix: "on average no more than 75%; in one test, luck can put it a point or two higher or lower", and a word beside 76.2%.
5. **A wrong reason for the flicker result** (line 217: "ruinous for any action in which one arm does something the other does not ... Squatting and standing survive, since both legs do the same"). The output on the page contradicts it: in arms out against hands on hips both arms do the
   same, and the network falls to 0.597, 0.866 and 0.863 there, while on the circles, with one active arm, it keeps 0.800 to 0.900. Fix: report by pair without the reason: waving and holding are lost by every in-order and any-order model (1 to 33%), circles fall to 73 to 90%,
   the network also loses 13 to 40 points on the first pair, squatting and standing stay at 100%; "we did not study why".
6. **660 of 1,000 is not the score of "the nearest elbow"** (lines 156 and 160). `group.py` compares the two complete pairings and takes the one with the smaller **sum** of distances. My own count of "each shoulder's nearest elbow is its own, for both people" on the same pairs gives 1000, 1000, 647, 521, 381, 318.
   A reader who programs what the sentence says gets 381, not 660. Fix: "the pairing with the smaller total distance is right in 660 of 1,000 pairs, the direction rule in 992", and the same words at line 156 and in the output's heading (rerun needed; the numbers stay).

### Minor (same round)

1. AverageFigure (`PoseFigures.jsx` line 37): the cross marked "between, nowhere" falls on the grey block over the head, at the shoulder. The spoken label says "empty space". Raise both arms, so that the midpoint lies above the head.
2. Section 5, wording for decision 1 (below): add the test that needs no selection. Over all 1,000 covered bodies the mean squared cost against the two possible places is 606 and 621 for the point loss, 761 and 765 for the map loss, 386 for the midpoint.
   The point loss did lower the cost it was trained on, and stopped short of the best answer. This answers "Is the arithmetic wrong?" better than the present sentence.
3. Line 141: 443, 557 and 320 are the first start only; the second gives 446, 554 and 316. Say so. Lines 209 and 217 rest on one pose network, the first start; say so.
4. Line 202: "shows a need for order only in the last two pairs" is still a little strong, because a weak twin could fail there too. That order is needed there follows from how the clips are built. "Agrees with" is enough.
5. Practice 5 is in the first pass, but its test by kitchen and its background test rest on section 8 and on Image Classification. One sentence at line 191 on why the test performers are new ones would carry it.
6. Practice 6, solution: state the any-order limit for the drawer, 50%. The task asks for it.
7. Line 90: figure 2 has one arm over the head; the other hand is at the belly. "Arms folded over the head" is not what is drawn.
8. ToleranceFigure (line 71): the circles use 1.75 torso lengths as the root of the area; this pose gives 1.94 by the lesson's own rule, so the circles are 10% too small.
9. "Newer one-stage models" with RTMO (2023) as the only example is dated for December 2026. Give the year of the claim, or name what libraries ship now.
10. Children are named only in the data note. Add them to the bodies of section 9, and use the name "gait recognition" once.
11. Optical Flow (`optical-flow.jsx` line 332) still marks this lesson "(planned)". For the coordinator.

### Decisions put to the reviewer

- **Decision 1: keep the description.** The rule, its failure and the word "description" are plain and honest, and the drawing is worth having. What confuses is the explanation after it (blocker 2) and the silence about the map loss (blocker 3). With these and minor 2 the
  section reads: the rule does not decide; on the easier bodies the answers lie mostly near one hand; training lowered the cost, but not to the best value. Opening, summary, practices and readiness do not lean on the expected midpoint; lines 88 to 90 do.
- **Decision 2: sound**, apart from minor 4. The text says plainly that the hand-made numbers needed no network on the pairs that need order, that their author made the movements, and that the lead on waving is 9 to 14 points at 30% noise.

### Checked and sound

- **Pose results from `pose_answers.npz`, own code:** all medians of the table for both losses and starts, OKS 0.864, 0.864, 0.822, 0.822 (open) and 0.552, 0.556, 0.454, 0.461 (covered); usable bodies 871, 868, 679, 692; between 0.25 and 0.75: 6, 7, 205, 183; sides 443 and 557; 269 of 380 at the ankle.
  Networks run again from their weights: covered answers equal the saved ones for three of the four runs (rounding only).
- **Actions from `action_answers.json`:** all 225 scores at five levels equal the output. Network minus hand-made on waving at 30%: +0.138, +0.091, +0.091, my intervals all above zero; at 20% all three include zero.
- **From the picture to the name, own short program with the saved pose weights:** joint error 0.054 (median), 0.150 (mean), 11.29% above 0.3. Any-order, hand-made and first-start network scores by pair equal the output for all four inputs, the flicker row included.
- **Giveaways, own classifiers and seeds:** covered pictures 0.451, 0.522, 0.512; middle frame 0.588 to 0.627; any order with covariances 0.753; path length, speed profile and height give nothing beyond what they should.
- **Grouping:** 660 and 992 (and all other rows) repeated with my own line rule. `maps.py`, `oks.py`, `group.py` and `both_sides.py` print their saved outputs again.
- **Hand numbers:** both cost tables, four readings of both rows, all OKS values, tolerance distances, grid error, practices 1 to 3 and 7 (limit 0.35 is the only best one: 0.314, next 0.286). JavaScript against my Python on 300 random bodies: below 1e-13.
- **Practices:** all eight solved. No answer stands in body, headings, checks, labs or outputs. No ties. The first pass carries practices 1 to 4.
- **Disclosure:** doubled steps, eight trainings, trial on 60 bodies and one scoring are on the page.
- **Sources opened:** COCO's scorer (tolerances, 20 answers, sizes, people without joints); AI Act Articles 5 and 113, Annex III 4(b), Recital 18 (2 December 2027 stands in Article 113; version of 27 July 2026); RTMO; WheelPose (35.19 to 69.46, 63.11 to 67.93; 2,464 pictures, 84 videos);
  the CASIA-B study (57.49, average prediction). In the author's local texts: DARK, RLE, integral regression, ST-GCN, PoseConv3D, Only Time Can Tell, the fairness study, Ronchi and Perona. All figures agree. The legal text is worded as information.
- **Opening:** the raised hand and "Imagine now" read well together, and the figure follows within one phone screen.
- **Labs:** 961 states at 1280/16 and 857 at 390/32 against my own rules: all numbers right (the names of the wrists are blocker 1), nothing cut off. Every control works from the keyboard with a visible outline. (The clip menu's distance to the readout was not triggered by my test; estimated about 560 px at 390/32.)
  Largest measured distance from a control to anything it changes: 779 of 844 px (390/32), 524 of 1,024 (768/32), 262 (390/16), 115 (1280/16).
- **Look:** every drawing and table seen at 390/32, 390/16 and 1280/16. No green in the computed colours, no page overflow, no broken word, no console error, smallest label 14.4 px, every row shown, no empty heading, list markers whole, keys and tables unchanged by the list rule.
  The 19 programs and outputs shown in the open page equal their files, line breaks included, at 390/16 and 768/32 (at the other two sizes some had not loaded when read; `both_sides.py` was compared with its output, not on the page). All ledger hashes match. Of the linked lessons only Self-Supervised Learning for Video is missing from the manifest, and it is marked "(planned)"; the four anchors match headings of their lessons.

### Not checked

- The full scoring program was run again only up to its choice on validation clips (equal to the saved lines), then its time limit ended it; its test scores were recomputed from the saved answers instead.
- From pictures to names: only the first start of the network and two classifiers were run again; the other two starts and the order-blind twins there are read from the output, because no answers are shipped for them.
- Visible-head pictures were not run again through the networks (recomputed from saved answers only); four readings of one map only from the output; trainings were not repeated.
- Which joints' maps show two bumps apart from the left wrist. Drawings at 768/32 only by script. Annex III beyond points 1(c) and 4(b); SimCC, OpenPose, Associative Embedding, the survey and Simple Baselines not opened.
- Whole-site build, repository and content checks.

## Corrections

Author, 24 December 2026, after closure round 1. I checked every finding against the files and the saved weights before changing anything. All six
blockers are right. One number depends on the way of counting (blocker 3). No network was trained for the picture part again; answers are unchanged.

### Blocking

| # | What was done |
| --- | --- |
| 1 | The readout and the spoken label find the picture's right and left wrist from the coordinates, then say which one is correct (open head) or which one is the left wrist if the figure faces us (covered). "Correct" replaces "right" wherever it meant that, in the text and in the output of `score_pose.py`. Readouts now stand above the key in all three labs, nearer to the controls |
| 2 | The joint medians are gone from page and program. `score_pose.py` prints the three groups for both starts (first start 0.78 and 0.02, 0.27 and 0.28, 0.01 and 0.82; second 0.78 and 0.01, 0.24 and 0.30, 0.01 and 0.81); section 5 has them as a table |
| 3 | Section 3 says that section 2 gives the best answer and that training need not reach it. The lab has a seventh figure and opens with it. Rule: the first of the 1,000 bodies whose map is at least 0.9 times as high at the fainter possible wrist as at the brighter one, in the first start (body 14; 47 of 1,000 qualify). Page and slider say that it was chosen. This departs from the plan (first six only). Section 5 gives the share with a clear second bump: **39% and 38%** (387 and 383 of 1,000). The reviewer's 42% (418) is reproduced with their count, the best cell more than three cells away; ours looks only within 8 pixels of the two possible wrists |
| 4 | "On average" for both ceilings, "a point or two above or below" for one test, a word on 76.2% in the caption, and "on average" in the programs' own line |
| 5 | The reason is withdrawn. The result is given pair by pair, "we did not study why" |
| 6 | Three rules in text, program and output: nearest elbow 381, smaller total distance 660, direction 992 (half a torso apart) |

### Decisions

"Description" stays. "Shows a need for order" is now "agrees with what we know from how the clips were built".

### Minor

1. Both arms are up; the cross lies in empty space above the head. 2. Costs over all 1,000 bodies are printed and on the page: 606 and 621, 761 and 765, midpoint 386.
3. The second start's 446, 554 and 316 are given; section 7 says that one pose network, the first start, was used. 4. Done, see decisions. 5. Section 7 says why the test performers must be new.
6. The drawer's any-order limit, 50%, is stated. 7. Figure 2 is described as drawn. 8. The circles use the pose's own area. 9. YOLO26 pose models, from Ultralytics' documentation, opened on 24 December 2026 (56.9 to 71.7 AP); the page warns that the speeds were measured on other hardware.
10. Children and "gait recognition" are in section 9. 11. Left to the coordinator.

**Saved answers added:** inner-map weights and bump ratios in `pose_answers.npz`, all names of the four picture inputs in `picture_answers.json` (50 kB). The data note lists what is not shipped (weights, full maps, joints of the 19,200 frames).

### Reruns

`score_pose.py`, `from_pictures.py` (it trains the small action networks again) and `group.py` were run again. The old arrays of `pose_answers.npz`, the lab's six old figures and every old number equal the first scoring. The ceiling line in the two outputs of
`actions.py` and in that of `from_pictures.py` was changed as a label only, together with the program, without a rerun.

### Checks after the corrections

- Fresh build, large text set before the page loads: 390/32, 390/16, 768/32, 1280/16. No page overflow, console error, split word, or label clipped, crossed or overlapping.
  I looked at every changed passage, both changed drawings, the new table and the first lab at all four sizes, and at every drawing and table at 1280/16.
- Lab sweep at 390/32 and 1280/16, 905 states each, no finding (the cost lab's distance at every eighth value, all else at every value). The 84 readouts of the first lab
  were compared by a separate Python program with the saved coordinates: both distances and both side words right in all 84.
- From the top of the first control to the end of the readout, first lab: 946 of 844 pixels at 390/32, 869 of 1,024 at 768/32, 437 at 390/16. Evidence lab: 892 of 844 at 390/32. So in the largest text the last
  lines of the readout can need a short scroll. Picture and all controls do fit one window in every lab and size (773 and 829 of 844).
- One sentence of section 3 was reworded after the sweeps. The page was built once more, and passages, overflow and the 21 code and output blocks (all equal to their files) were checked on that last build.
- `npm run check:content` passed (articles only). The whole-site build was not run.

## Closure (round 2)

Verdict: ACCEPT. Same independent reviewer, 24 December 2026; own fast build of the final files, large text set before loading. All six blockers and minors 1 to 10 of round 1 are closed; minor 11 is the coordinator's. No new blocking defect.

### The six blockers

1. **Wrist names.** All 84 states of the first lab (7 figures, 3 heads, 4 readings) read from the built page at 390/32: distances, sides and the "correct" or "if the figure faces us" clause agree with the coordinates in readout and spoken label, 168 texts, by my own program. The lab holds the first start of each loss only. "Right" no longer stands for "correct" beside a wrist.
2. **Inner map.** The new table equals my medians from `point0_near` and `point1_near` for both starts, bodies included. At least a tenth at both ends: 194 and 159 bodies. The sentences below the table hold (medians at the midpoint at most 0.02; answer against weights, correlation 0.92 in both).
3. **Second bumps.** Run again from the saved weights: 387 and 383 of 1,000 at half height, 47 and 61 at 0.9, first number 14 in both; saved values equal mine within rounding. My count of round 1 gives 418 and 397. The page's definition is the better one here, because it asks about the two possible wrists and not about any distant cell.
   Figure 7 is what its rule selects (0.93); text and slider say that it was chosen, and why.
4. **Ceilings.** "On average" in text, caption and programs, 76.2% explained. The three outputs with a label changed by hand: `actions.py giveaways` and `actions.py score` were run again from a copy and print the saved files exactly. For `from_pictures.py` the changed line is the same constant, printed by the program; its 180 scores equal `picture_answers.json`.
5. **Flicker.** Every number by pair recomputed from the saved names: 0.6% for any order and hand-made; networks 23 to 33% on waving; circles 73%, 80 to 90%; first pair 60, 87, 86%; squat and stand 100%. No reason is claimed.
6. **Grouping.** 381, 660 and 992 (and all other rows) by my own rules; `group.py` run again prints its file.

### Questions put to the reviewer

- **The rule for figure 7 was made after the results.** Enough as it stands: the page says "we chose that figure", gives the rule, calls figures 1 to 6 simply the first six, and rests no result on figure 7. Section 5 gives the share over all 1,000.
- **YOLO26.** Ultralytics' table: five sizes, 56.9 to 71.7 AP on COCO val2017, times on an RTX PRO 6000 and EPYC processor cores. RTMO's times are for a V100, so the warning is right.
- **New order in the labs.** Reads well: the readout stands directly under the controls, the key last. Largest gap from a control to the nearest edge of what it changes: 530 of 844 px (390/32), 423 of 1,024 (768/32), 358 of 900 (1280/32). At 390/32 the readout begins 16 px below the last head button and both distances stand in its first lines, so a learner does not lose sight of the change. Its far end (946 px) is not the measure.
- **Practices.** 5 and 6 solved fresh. The new sentence in section 7 carries the principle for practice 5 without naming its answer. Practice 6 has both limits.

### Minor (does not block)

1. Section 5, "at least half as high at the fainter wrist": add "(highest value within 8 pixels of each)". So far only the program and its output below say it, and the 39% cannot be repeated from the sentence alone.

### Checked and sound

- 713 lab states at 390/32 in all three labs by my own rules, nothing cut off. No page overflow, console error, split word, green or empty heading at 390/32, 390/16, 768/32 and 1280/16; list markers whole; every table with all its rows; new inner-map table read as cards at 390/32.
- 19 program and output blocks equal their files, line breaks and columns included (390/32). The changed drawings and tables, and the first lab, were looked at in all four sizes.
- All 36 ledger hashes match. `maps.py`, `oks.py` and `both_sides.py` print their files again.

### Not checked

- `score_pose.py` and `from_pictures.py` were not run again as a whole; trainings of the pose networks not repeated. `both_sides.py` was not compared on the page.
- The slider for the figure stood at its end in my distance test, so its gap was not triggered; it lies between the menu and the head buttons (447 and 498 px at 390/32).
- Labs were swept in full at 390/32 only. Whole-site build, repository and content checks.
