# Image Classification: review record

## Author record

New lesson, revision 1, full mode, written 23 and 24 December 2026 under the lesson-authoring skill. This is the author's own record; it is
not an independent review. The design, the sources, the answers to the eleven design findings and the history of the final test are in
[research.md](research.md) (sections 15 and 16).

**Route.** Twelve sections, eight practice tasks, shared ending. Three labs: SplitLab (section 2), CropLab (5), SwapLab (10). The error browser is
a still gallery.

**Main experiment.** Generated pictures of five kinds on photographed CC0 surfaces, always called generated. Real handwriting stands beside
them, and a dated table of published measurements on real pictures. The plan was dated before the test pictures were drawn, and they were
drawn once. One network was trained again after a time limit had cut off its file; no score existed then.

**What the pictures cannot show.** Nothing about kitchens, other tableware or cameras. The size of the leak, the shortcut and the gain from
colour changes is built in, and the page says so.

**Checks.**

- Every table of `report.py` and `handles.py` read against every number in the text; means and intervals recounted with separate code.
- The page's network against PyTorch: 705 pictures and crops, no different answer, shares within 0.0016. The two surface networks: 436 pictures
  each, the same. Histograms and nearest matches equal Python in all ten split settings.
- Every lab state at 1280 px / 16 px font and 390 px / 32 px font (636 each): no overlapping or cut labels, no undefined or NaN.
- Drawings looked at by eye at 1280/16 and 390/32. By script: 390, 768 and 1280 px at 32 px font, 390 and 1280 px at 16 px font: no overflow, no page or KaTeX error, smallest label 14.4 px.
- CLIP programs: short run on a processor. `probe.py` runs with the small feature file alone.

## Closure (round 1)

Verdict: NOT ACCEPTED. Independent reviewer, 24 December 2026; own fast build of the final files, own scripts, saved scores recomputed.
Line numbers without a file name are in `src/learn/data/topics/image-classification.jsx`.

The experiment, its history and every number recomputed from the saved scores are sound. Five defects block; all are local.

### Blocking

1. **SplitLab never shows what the text says it shows (line 50; lab at line 49).** The text: "Split by object, the closest match in colour is some
   other thing, and the score falls to about what guessing gives, 0.20." In the lab, holding out objects gives 0 of 10, 0 of 20, 0 of 30, 0 of 40
   and 0 of 50, so the readout says 0.00 in every setting. With one picture per object, "hold out pictures" also gives 0 of 10. A reader who does
   what line 48 asks meets a score far below guessing and no explanation. Cause: only ten objects are held out, and seed 11 in `split()`
   (`src/learn/data/image-classification-model.js`) happens to draw ten that all miss. Over 200 other seeds the mean is 5.7 of 50, and 11.5% of the
   seeds give zero.
   Fix: say what the lab shows and why ("in this small lab none of the ten held-out objects finds its own kind, 0 of 50; ten objects are too few to
   measure a score near 0.20, and the program below uses all 200"), or hold out several quarters in turn and add them up. Do not only pick a seed
   that looks right: that would be choosing a result.
2. **Green in all three labs (in CropLab when the answer is right).** `IcShared.jsx` line 16, `good: '#8fd18a'`, used in `IcLabs.jsx` 54 (bars of CropLab and SwapLab), 80, 81 and 84 (SplitLab name,
   squares, key). Found in the computed styles at all four sizes, and it fills nearly the whole square field at the start. The house rule allows no
   green in drawings or labs. Fix: the light text colour for "right" (cyan and amber already mean "held out" and "training" in the same
   drawing). Keep filled against hollow squares and the bold true name, which are good second cues. Correct
   the comment in lines 10 to 12.
3. **Practice answers stand in the body.**
   - Practice 3 (lines 448 to 451) is answered by the table at lines 126 to 133: mirror and "left hand or right hand", mirror and "letters", mild crop
     and "how many there are", colour and "ripeness", half turn and "pictures from straight above". That is five of its six parts.
   - Practice 7 (lines 475 to 478) is the check at line 400 in other words: a label tied to its place, which pictures for the swap test, which result
     would worry you. The check's answer names the two rare corners.
   - Practice 1(b) (lines 437 to 441): "frames of a video, or a burst" keeps "the video" together, in the source table (lines 65 to 72).
   Fix: change the table's examples or the tasks. For practice 3, new cases such as a chest scan with the heart side, the
   price on a tag, moss on the north side of a tree. Not those of practice 7 in Digital Images (smoke plume, tomatoes, seeds, clock faces). Replace the
   check at line 400 by one about another point of section 10, such as what the usual test can never show. Give practice 1(b) a source that the table does not list.
4. **Section 8 uses "confidence" before it is explained, and does not say that its numbers were rescaled (lines 284 to 286, GalleryFigure).**
   The word is explained only at line 303, in section 9, which the short route skips. The numbers 1.00 to 0.97 are the largest shares *after* division
   by the temperature 0.51, fitted for section 9. With plain softmax the ten largest are 0.92 to 0.80, and the ten pictures change: one tumbler leaves
   and one mug enters. A reader who computes softmax as taught in section 1 gets neither the numbers nor the set. Fix: one or two sentences at line 284:
   confidence is the largest share; here the probe's scores were first rescaled on the validation pictures, as section 9 explains; or show plain shares.
   **The short route (line 27) also breaks at its last stop:** the lab in section 10 speaks of "tied" and "mixed" training, which only the text at line 355 explains.
   Fix: "read sections 1 to 6, 8 and the start of 10, up to its lab".
5. **A large built-in effect is not named: the size of the outline.** Line 29 promises "Wherever a result could depend on how the pictures were made, the
   page says so"; lines 382 to 389 list "Four results". The program draws each kind in its own range of size (bowl 0.20 to 0.30 high, bottle 0.74
   to 0.90, jug 0.60 to 0.78, mug and tumbler alike). I took the outline from each picture, trained a random forest on set A and scored the 1,200 test
   pictures: height and width alone, two numbers, name **0.77** correctly; six simple measurements 0.82. That equals the small network without changes
   (0.74 and 0.78). It explains why bowls and bottles are never wrong (line 283), and it is much of what the ladder measures. Fix: a row in the table
   ("bowls and bottles all correct | each kind has its own range of height | ...") and half a sentence at line 283. For mug against tumbler nothing
   simple gives the answer away: area 0.52, height 0.50, width 0.60, position 0.54 and 0.48, colour 0.51.

### Minor (same round)

1. Practice 6 (lines 463 to 473) asks for "three faults", but there is a fair fourth: the best rate, 0.003, is the largest one tried, with one run each. Line 187
   teaches exactly this. Name it in the solution, or ask for three faults "in how the pictures were used".
2. Practice 5 (lines 458 to 461) has a trap. `make_set` with the same seed and `show_object=False` returns the same surfaces and patches as the objects' pictures; and
   `"nothing"` as a kind raises a ValueError. Say: draw with an existing kind, another seed, and set the label to 5. The rest holds: on 160 empty
   pictures the page's network answers with all five names (59 bottle, 38 bowl, 32 mug, 23 tumbler, 8 jug), above 0.9 in 4%. The histogram finds 0.80 of the empties.
3. Line 349, Kumar: add the paper's own condition. It finds the probe better where the shift is *large* and the pretrained features are good. On its two closest
   test sets, CIFAR-10.1 and ImageNetV2, fine-tuning was better there too. So "our changes are mild" is **supported** by the paper as a kind of explanation,
   though nobody tested it on these pictures; "we trained only two blocks" is only **possible**. "So the two results do not contradict each other" may stay
   if the two reasons are told apart.
4. Line 298: "The puzzle is gone" is strong for 16 and 15 pictures. "This would explain it" is enough.
5. Line 29: "We know the cause of every mistake" is too much; line 286 rightly says "likely cause".
6. Line 393: "in over 99.9% of cases" holds for the two hospitals used for training (99.95% and 99.98%). For the third the paper gives 95.59%.
7. Line 250: the source of the 1.8 points warns that this single step is overstated, because longer training alone on the old recipe would not give it. Add the condition.
8. Line 230 or 189: say that one encoder was used and that the probe has no seeds (its interval is over objects only); and that the weak models had fixed
   settings while the others were tuned on validation. I tuned them: nothing changes (see below).
9. Line 143 uses "95% interval" before line 189 explains it. Half a sentence there.
10. The pictures and all three networks for the labs load with the page, about 1.3 MB, although a code comment says "when the lab is opened". Correct the comment or load near the lab.
11. The key of the handle drawing (section 8) does not say that the small network is the one of set A.

### Checked and sound

- **Opening story:** visible as plain text at the head of the lesson body, before the drawing; section 1 reads on from the "last picture of the mug". Its claims hold (1.00 and about 0.20).
- **All 52 hashes** in the ledger proposal match; no unlisted file.
- **Final test**, own code: test pictures redrawn and equal to the saved ones; 246 score lists; every mean and interval of the ladder within 0.003, drawn over objects.
  Probe minus small network +0.029 and +0.048, both clear; fine-tuned minus probe +0.016 (-0.006 to 0.038) and -0.005 (-0.029 to 0.017). No winner is named, as the plan says.
  Blur, noise and dark: six of six above zero, and every seed alike.
- **Weak models, tuned by me** on validation (four strengths, four numbers of neighbours, with and without mirrored pictures): best on the test pictures 0.25 for the histogram and
  0.48 for the pixels. The ladder keeps its order.
- **History of the test:** hashes, file times and logs agree with the account. Job 1 stopped in set B; job 2 ended on the cut file before any score; job 3 trained that network again and
  scored. The only difference in `final_test.py` is as recorded. Told in the README, research.md section 16 and the author record. No sign of an earlier score. (Files and logs cannot prove more than that.)
- **handles.py:** same output in my run; marked as found after the test, on validation pictures, with the small numbers given. My own pixel count agrees: in front 0.75, hidden 0.27.
  The four gallery mugs "with no handle at all" really have not one visible handle pixel.
- **Confusion table, averages per class, temperatures, confidences** and all numbers of sections 8 and 9: right. Hand cases in section 1 and practice 2: right.
- **Split:** taught by object with a table of sources; training, validation and test objects, sessions and photograph regions are disjoint; every reported number obeys it.
- **Page's network:** 120 test pictures of my choice against the saved scores: largest difference 0.002, no other answer. All 2,415 CropLab and 36 SwapLab states read from the page equal my
  own PyTorch results, except two exact ties (0.4914 against 0.4913, 0.4713 against 0.4705) that rounding decides.
- **Labs:** 2,751 states at 1280/16 and 226 at 390/32: no cut or overlapping label, no overflow, no error.
- **Page at 390/32, 390/16, 768/32, 1280/16:** no sideways scroll, no broken word, no page or KaTeX error; only program blocks scroll. Smallest drawing label 14.4 px.
  Largest distance from a control to what it changes, key and readout included: 657 of 844 px (390/32), 476 of 1,024 (768/32), 268 (390/16), 141 (1280/16).
- **Program outputs:** all 15 equal their files with line breaks kept, at 390 and 1280 px. My runs of augment, shortcut, check_shelf and handles gave the same text.
- **Drawings:** all 14 and the three labs looked at, at 390/32 and 1280/16. Apart from the green, every hue has a second cue (shape, place, word, filled or hollow).
- **Sources** read by me: Barz and Denzler, Beyer, Recht, Beery, Zech, Xiao, Northcutt, Wightman, RandAugment, Lapuschkin, DINOv3, Kumar, Hendrycks and Dietterich (testing only), the PyTorch recipe, the UCI digits. Numbers right, with minors 6 and 7.
- **Grid edge** of the fine-tuning rate: told where the choice is made (line 187).
- **Overlap:** Digital Images asks the same question about labels in one paragraph and one practice task, and says that this lesson continues it; the examples differ. CLIP owns robustness after
  fine-tuning and is not repeated. Transfer Learning, Evaluation Metrics, Multi-Label and Calibration are linked, not taught again. Link targets exist.
- **final-scores.npz (5.3 MB):** the page never loads it. It lets a reader rerun `report.py` and `handles.py` without training, so it is useful, and only a wish to do that fetches it.

### Not checked

- Training again of any network, and `features.py`, `finetune.py`, `final_test.py`: they need the graphics card or long runs.
- `network.py`, `digits.py`, `probe.py`, `labels.py` and `report.py` were not rerun to the end; the numbers of `report.py` were recomputed with other code.
- Lab states other than the first at 768/32 and 390/16.
- Of the published claims: mixup, Geirhos, Touvron, and Northcutt's count of six picture sets.
- Practice 8, a project with one's own pictures, was read but not carried out.

## Corrections

By the author, 24 December 2026, after closure round 1. Test plan, choices, test pictures and saved scores were not touched; nothing was trained again.

### Blocking

1. **SplitLab.** `split()` now gives four parts, and the lab holds out each quarter in turn, by picture and by object, with the same seed as before.
   By object 31 of 200, 27 of 160, 20 of 120, 13 of 80 and 7 of 40 are right (0.15 to 0.17). The text gives these shares and says that chance moves a score of 40 objects by
   several hundredths. Over 40 other orders the mean is 0.12 (15 to 35 of 200), so these 40 objects tend to lie below 0.20. `check-page-model.mjs` checks the new split.
2. **Green.** Removed from the labs: "right" is the light text colour, filled, against hollow coral; the chosen square is cyan. A search of the computed colours in all three
   labs at the four sizes finds no green.
3. **Practice.** 1 is now about hens' eggs (one picture per egg, the hen is the source); 3 has six new cases, none in the table; the check in section 10 asks what
   each network would score in a shop with both surfaces. Read against the whole page again: **4** was answered in section 8 (look at right pictures too) and now has a table of
   counts to work out; **2(c)** was answered in section 9 (the answer never changes) and now asks about the loss for two true classes; **5** no longer asks why the
   network cannot say "none", which section 1 tells.
4. **Confidence** is explained before the gallery, with the division by 0.51 and the plain shares (0.92 to 0.80, nine of the ten pictures the same). The short route
   is "sections 1 to 6, section 8 and the start of section 10, up to and including its lab".
5. **Size of the outline.** `simple_rules.py`, made after the test: a random forest on height and width, its leaf size chosen on validation, names 0.79 (A) and 0.76 (B) of
   the test pictures. In the table of built-in effects, at the ladder, in the report of section 12 and in section 8.

### Minor

All eleven: the fourth fault of practice 6 (1); seed and kind in practice 5 (2); Kumar with the paper's condition, one reason marked as untested (3); lines 298, 29 and
393 (4 to 6); the 1.8 points (7); one encoder, a probe without seeds, weak models with fixed settings, and their scores with chosen settings (8); "95% interval" at its first use (9);
the files of a lab are loaded when the reader is within 1,600 pixels of it (10); the key of the handle drawing (11).

Also: the history of the test in one sentence (section 6); the opening story as a plain paragraph again (the author's rebuild had overwritten the coordinator's change, and the source text
is now corrected); left padding for lists.

### Checked again

- 390/32, 390/16, 768/32 and 1280/16: no overflow, no page or KaTeX error; smallest label 14.4 px. Walking down the page a screen at a time at 390/32, 768/32 and 1280/16, every
  lab was ready when it came on the screen; at the top of the page only the drawings' pictures are fetched.
- Every state of the split lab and the same grid of states as before for the other two, 1,536 together, at 390/32 and 1280/16: no overlapping or cut label. The run at 390/32 was
  repeated on the final lab code.
- All 16 program outputs on the page equal their files. The page's networks agree with PyTorch and its nearest matches with Python, as before.
- The opening story and the lists looked at by eye at 390/32; the two changed tables at 390/32 and 1280/16; the split lab at 390/32.
- After these checks one table cell in section 10 was reworded and the page was built again and loaded, not swept again.

Not checked: the split lab by eye at 768/32, 390/16 and 1280/16; the whole-site build, the repository check and `check:content` after these corrections; `simple_rules.py` was run once to
the end.

## Closure (round 2)

Verdict: NOT ACCEPTED, for one sentence in one practice solution. Same reviewer, 24 December 2026; own fast build, own code. All five blockers and all eleven minors of round 1 are
repaired on the built page.

### Blocking

1. **Practice 5: the solution tells the reader to expect the opposite of what happens** (lines 477 and 479 of `src/learn/data/topics/image-classification.jsx`, the task's question "Do you expect the five-class
   network to be unsure about such pictures?" and the solution's "may well be sure of it, since nothing in training taught it to doubt"). I drew 160 empty validation surfaces and gave
   them to all ten saved networks with the chosen recipe. The mean largest share is 0.56 to 0.70, against 0.91 to 0.94 on pictures with an object; above 0.9 are 2% to 21%, against
   70% to 78%. So a reader who answers "yes, less sure" is right, and the solution marks it wrong.
   Fix: "It has to name something. In our networks it was much less sure than usual: the largest share was 0.56 to 0.70 on average, against more than 0.9 with an object. But a few to
   20 of 100 empty pictures still got a name with more than 0.9, so low confidence alone does not catch them all." Record the numbers in research.md.

### Minor (same round)

1. SplitLab prints 31 of 200 as 0.15 and 7 of 40 as 0.17. The exact values are 0.155 and 0.175, which readers round to 0.16 and 0.18. Line 50 repeats "0.15 to 0.17".
   Three decimals in this readout, or rounding half up, would agree with a pocket calculator.
2. For the site, not this lesson: on a phone a tap on an entry of "In this lesson" stops with the heading 14 to 81 px from the top (once 16 px above it), partly or wholly under the 57 px header,
   where 90 px is intended. It is the same with all the lab files and programs blocked, so the late loading does not cause it. A direct link with an anchor lands at 89 to 90 px.

### Checked and sound

- **SplitLab:** the four quarters rebuilt in Python: by object 7 of 40, 13 of 80, 20 of 120, 27 of 160, 31 of 200; by picture 7, 63, 110, 156 and 199. The page shows the same in all ten settings.
- **Why below 0.20: chance, and the page's sentence covers it.** Holding out objects leaves six of each kind to match, so the class balance is even and guessing is 0.20. The mean of 0.12 over 40 orders
  repeats here (0.119), but the orders share the same 40 objects, so they are not 40 separate tries. With the kinds shuffled among these objects the mean over orders is 0.19 with a
  standard deviation of 0.06, and 11% of the shuffles come out at 0.12 or less. Ten other sets of 40 objects give 0.10 to 0.30, mean 0.21. "Chance alone moves such a score by several hundredths" is right.
- **`simple_rules.py`:** outlines of 200 test pictures drawn again with my own glazes: no difference. My forests with the leaf size chosen on validation: 0.77 (A) and 0.76 (B), against the page's
  0.79 and 0.76; the four leaf sizes lie within 0.74 and 0.79. Only validation is used to choose, and page, program and README say that the check was made after the test.
- **What the network has learned:** ladder, sections 8, 10 and 12, summary and readiness agree with it. "Mostly in the kinds that share a size" holds: from outline to probe mug +0.17, tumbler +0.20, jug +0.15 (A).
- **Practice 1, 2, 3, 4 and 6 and the check in section 10,** solved again: answers right (2c: 0.17 to 0.46; 4: 0.30 and 0.30, 0.50 and 0.17; check: 0.515 and 0.70), no second answer left out, no answer in body, labs or checks.
  Practice 5: seed, source, kind and histogram are right; only the sentence above is wrong.
- **Late loading:** reading down at 390/16 moves nothing; reading up moves no text in view, except below a lab that is itself still loading, when its files come 0.6 s late and one jumps most of a screen every quarter second.
  At the top only the drawings' file is fetched. With the files blocked each lab shows "The pictures could not be loaded. Try once more", and Enter on the button loads them.
- **Keyboard:** arrows move the sliders, Tab goes through the controls in order, the space bar chooses, and every stop has a visible outline.
- **Look:** no green in the computed colours at the four sizes; filled against hollow squares beside white and coral. SplitLab seen in its final form at 390/32 and 1280/16; the five-row table of section 10 and the table of practice 4 seen
  at 390/32; list markers whole. Opening story visible, outside every closed panel, before its drawing.
- **Sizes:** no overflow, broken word or error at 390/32, 390/16, 768/32, 1280/16; smallest label 14.4 px. Largest distance from any control to anything it changes: 621 of 844 px (390/32), 476 of 1,024, 268, 192.
- **States:** all 1,200 pairs of SplitLab at 390/32 and at 1280/16; CropLab and SwapLab in full at 1280/16 and sampled at 390/16: no cut label, no error.
- All 16 program outputs equal their files, line breaks included. All 54 hashes match.

### Not checked

- `simple_rules.py` as a whole (about six minutes; the waiting line was too long); its parts were checked as above. CropLab and SwapLab states at 390/32 and 768/32 beyond the first (unchanged but for the colour since round 1).
- Slow loading while reading at 1280/16 and 390/32 in full; whole-site build, repository and content checks.


## Corrections (round 2, by the coordinator, 24 December)

Practice 5: the solution now reports the reviewer’s measurement on empty surfaces. Split lab readout with three decimals, and the text of section 2 to match.

## Closure (round 3)

Verdict: ACCEPT. Same reviewer, 24 December 2026; a check of the changed passages in the files, without a new build.

- **Practice 5** (`src/learn/data/topics/image-classification.jsx`, line 479): the solution gives the measurement as made, 0.56 to 0.70 against more than 0.9, and 2 to 21 of 100 above 0.9; research.md records it in full.
- **SplitLab:** the readout (`IcLabs.jsx`, line 101) has three decimals. The page's own functions give by object 0.175, 0.163, 0.167, 0.169 and 0.155 for one to five pictures each, all within "0.155 to 0.175" (line 50).
  By picture they give 0.175, 0.787, 0.917, 0.975 and 0.995.
- **Empty surfaces elsewhere:** no other passage says that the networks are sure about them. Line 40 speaks of shares that add up to 1; lines 358, 375 and 376 are about which name the two surface networks give, and only for them.
- **Hashes:** all 54 in the ledger proposal match.

Open for the site, not this lesson: links of the contents list on phones (round 2, minor 2). Not checked: the rendered page after these text changes, the whole-site build, the repository and content checks.
