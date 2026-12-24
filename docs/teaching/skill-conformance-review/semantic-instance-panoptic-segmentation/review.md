# Semantic, Instance & Panoptic Segmentation: review record

## Author record

New lesson, revision 1, full mode, written 23 and 24 December 2026 under the lesson-authoring skill. This is the author's own record;
it is not an independent review. The design, the source ledger and the answers to the 13 design-review items are in
[research.md](research.md) (sections 10 and 16). The training plan, dated before the first run, is [plan.md](plan.md).

**Scope.** Eleven teaching sections, nine practice tasks, shared ending. Four labs: PaintLab (§2), SkipLab (§4), PushLab (§5),
QualityLab (§9). Marked shorter route: sections 1 to 5, 7 and 9. Anchors for other lessons: `#mask-iou-and-dice`, `#dice-loss`,
`#boundary-iou`, `#ignored-pixels`, `#roi-align`.

**Runs.** 15 trainings on one RTX 2060, as planned; nothing was changed after the pilot. The trained networks were scored on the test
scenes once. The tree baselines were scored on the same scenes earlier and chose nothing. Afterwards, the sizes of the unmatched pieces
in the first 40 test scenes were counted for one sentence in section 9 (242 pieces, 122 with at most 3 pixels, median 3). Since round 1 `compare.py` prints that count.

**Programs.** Ten files, all run. Outputs on the page are the programs' own files. `label_pixels.py` was also run in its short form on the
processor (978 s on a busy machine). The nine weight files are not shipped; `compare.py` works from the shipped counts of every scene, and with `--score` from the weights.

**Design-review figure replaced.** Connected pieces: the review's 0.902, 0.784 and 0.601 came from the draft generator. With the final one
they are 0.894, 0.820 and 0.632. The conclusion is the same.

**Checks on the built page.**

- 390, 768 and 1280 px with a 32 px default font, and 390 and 1280 px at 16 px: no page overflow, no scrolling equation, no word broken
  inside, no clipped word, no KaTeX error, no console error; smallest drawing label 14.4 px. Only code scrolls sideways.
- Skip, push and quality labs: all 549 control states at every size above, no label overlap, overflow or undefined value. Paint lab: four
  starting maps with four brushes and five painted pixels each at 390/32, no fault; arrow keys move the focus.
- Five or six labels are flagged as covered by an image. False: those pictures are cut off at their frame. Looked at by eye.
- From a control to what it changes: this record first said 765 px at 390/32, but tables had not been measured. For the figures with tables, see
  Corrections.
- Browser model against the programs: 400 random grids with ignored pixels (mask IoU, Dice, accuracy, SQ, RQ, PQ), 72 push settings and all
  128 skip states agree.
- Practice answers searched for in the body, outputs and lab states. One match was found in the skip lab and task 4 was changed; what is
  left are chance matches of single numbers.
- Drawings and labs looked at by eye at 1280/16 and 390/32, labs in their starting state. The other sizes were checked by script. Two small
  text edits after the last full look were checked by script only.
- `npm run check:content` passed. It checks articles, not lessons.

**Limits for the reviewer.**

- Drawn scenes, one small network, three runs per version. Nothing here speaks about photographs.
- The interval covers the choice of test scenes, not the spread between trainings; the three runs are printed for that.
- The rare class in the push figure is 0.5% of the pixels, spoons in the scenes are about 1.3%.
- Panoptic quality follows the rules read in panopticapi, which was not run. Python and browser versions agree on 400 random grids, but both
  were written by the same author.
- Mask R-CNN, Mask2Former and EoMT are explained and quoted from papers, not run.
- The coffee outlines are hand-drawn, good to a pixel or two.

## Closure (round 1)

24 December 2026. Independent reviewer; no lesson file was edited. Own build `dist-segreview`, port 7372, started 04:32:40, newer than every source. All 39 ledger hashes match and cover all 32 files of the programs folder. **Verdict: NOT ACCEPTED (9 blocking).** The measurements are sound; the defects are in wording, two practices, one credit, one key, two labs' layout and the shipped evidence.

### Blocking

Line numbers are those of `segmentation.jsx` unless another file is named.

1. **Practice 5 describes a result that cannot happen (342 to 344).** Doubling a picture with bilinear weights blends in two directions. At every corner of a sign a new pixel takes 9/16 of the 6, which is 3.375 and becomes 3. PyTorch and OpenCV on a rectangular sign give classes 0, 1, **3**, 4, 6; a round sign adds 2 and 5. A reader who runs it does not get "0, 1, 4 and 6", and the solution cannot explain the 3.
   *Fix:* say that the signs are rectangles, let the check report 0, 1, 3, 4 and 6, and add the corner to the solution (9/16 of 6 = 3.375); or say that only the width is doubled.
2. **"How sure is this?" gives an interval that two of the three runs lie outside (148).** The interval is 0.316 to 0.328; the three differences are 0.292, 0.348 and 0.324. The page says what the interval covers, and names other pictures, longer training and other networks as not covered, but never the spread between trainings, and does not print the three differences.
   *Fix:* "The three pairs of runs gave 0.292, 0.348 and 0.324, so training again moves the gap more than this interval suggests. The interval covers only the choice of test scenes."
3. **The check in section 9 teaches a wrong conclusion (283, with 279).** RQ also falls when an object is found but drawn with a mask IoU of one half or less; the page's own spoon (0.375) is such a case. In the lab, a shift of 2 columns gives plate SQ 1.000 and RQ 0.500, and the whole fault is a badly placed mask. So a high SQ with a low RQ does not show that sharper outlines would "hardly" help, and "missed, invented or joined plates" leaves out the fourth cause. Line 279 says that SQ "slides down gently"; in the lab it goes 1.000, 0.800, then jumps up to 1.000 when the pair is lost, without a word.
   *Fix:* say in 279 that SQ rises again because it looks only at pairs. In the check: SQ and RQ alone cannot tell; look at the mask IoU of the unmatched plates. Just under 0.5: outlines. Near 0, or one mask over two plates: finding.
4. **The coffee photograph has no credit beside it (206; `SegFigures.jsx` 228 to 240).** The name and licence stand only at the end of the references (386). The page also never says who made the outline it calls "labelled".
   *Fix:* a plain line under the figure: "Photograph: Rachel Michetti, CC0, from scikit-image. The outline was drawn by hand for the Digital Images lesson and is good to a pixel or two."
5. **Two labs break the control-distance rule at 390 px with a 32 px font (screen 844 px).** Quality lab: the slider is 1,326 to 1,379 px from the table it changes, "one each" 1,137 px. Paint lab: "Paint with" and "Start from" up to 938 px from the table; the pixels of the top row 1,049 px from the sentence and 1,354 px from the table. The author record's "at most 765 px" counted drawing and sentence only. All other labs and sizes pass (768/32: at most 768, and 1,015 from the top row, of 1,024).
   *Fix:* keep the class table a compact table at this width instead of cards, shorten the quality sentence, and place the results between grid and controls, or drop columns that the sentence already gives. Measure every changed element again.
6. **Practice 2 is marked core, but its rule is not on the shorter route (327 to 329).** What to do with a class that is in neither map is taught only in section 6 (214), which the route skips. Section 9 gives only the case of a class that is predicted and not true.
   *Fix:* one sentence in section 2 (52): a class in neither map is left out; a class that is only predicted counts 0.
7. **Practice 8 has a second right answer, and a better one (357 to 359).** At the picture's own border there is no neighbour to protect. With the first and last tile keeping 512 − 96 = 416, all positions still multiples of 32, 6 rows × 9 columns = **54 tiles** give the exact answer; the solution allows only 70 and "nearly three times the work". 54 is 2.25 times 24.
   *Fix:* ask for the same margin on all four sides of every tile, or give both answers.
8. **The first figure's key names two objects wrongly (`SegFigures.jsx` 22 to 28, `objects.png`).** One key stands under all four pictures: amber is "cup". In "object masks" the small plate is amber and the cup is white. The same colours return without a word in "4 pieces" and "5 objects" (245 to 250), where the cup is amber in one and white in the other.
   *Fix:* draw the object masks in colours outside the class key, or add "In the object masks a colour only tells one object from the next", in both places.
9. **A reader cannot check the main table or its intervals, and is not told so (150; README).** No weights, no counts per scene and no pooled counts are shipped; `compare.py` needs nine files that take about nine trainings on a graphics card. The README says "nine files in `runs/`" but not that they are missing here. The module's rule asks for the single answers behind every interval.
   *Fix:* let `compare.py` save the counts per scene and arm, ship that small file with a mode that recomputes table and intervals from it; and say on the page and in the README that the weights are not included. At the very least, the plain sentence.

### Minor

- 140, "Both have the same number of parameters": true, but 69,120 of 495,237 weights (14%) in the zeros version only ever see zeros. One clause. It does not change the conclusion, which is as narrow as it should be.
- 194: the lesson asks for a full description of a Dice loss, but does not say that the two terms have equal weight, that Dice is averaged over the five classes, or that this arm's learning rate was chosen the same way (0.003 again).
- 86 and 140: the tree baselines were scored on the 500 test scenes before the networks. It chose nothing, but half a sentence belongs beside "scored once, at the end".
- 282, the unmatched pieces: **true**. My own count on the first 40 scenes: 242 pieces (the record says 243), 122 with at most 3 pixels, median 3. No shipped program prints it; add it to `compare.py`, which already saves those 40 maps. Worth adding: dropping pieces under 30 pixels, which no true object can have here, raises PQ on these scenes from 0.382 to 0.543 (true maps 0.838). A found repair, so it needs the usual caution.
- Push figure (185 to 196): the row labels 0.5 to 0.005 are not named on screen. Write "p = 0.5".
- Coffee figure, description for screen readers: the enlarged part shows only the handle, not the bowl.
- Push lab: 14 or so end states print "100% down" beside "0.03% up", or "0% down". "Over 99.9%" and "under 0.01%" would be right.
- 110: around a real spoon the rounded blend also invents cup (2.25 at corners), not only cloth and plate.
- 101: `grow.py` counts ignored pixels as table. The share of ignored pixels is 0.002% in the test scenes, so nothing changes.
- After the fixes, update the ledger hashes and the distance figure in the author record.

### Checked and found sound

- **Main table, own code from saved counts:** all 45 mask IoU values, all means, mean boundary IoU, accuracies, all 18 paired differences and their means (0.322; 0.113). Three weight files, run on the processor for 40 scenes, give the same pattern, and run 1 with skips repeats the saved maps exactly. Learning rates: 0.003 won on validation for all three arms; same scenes, seeds, steps and rates for each.
- **Dice:** gain in all three runs; spoon recall and precision both rise (0.70 to 0.80, 0.74 to 0.81 on average). The page says that a weighted cross-entropy was not tried and claims nothing about it. That is enough.
- **Baselines:** 0.828 / 0.418 on the page are the final data's. The design figures 0.801 / 0.321 are only in the record, with the reason.
- **Hand cases, recomputed:** grid scores, both Dice forms and their pushes (own formulas), best constants, disc table at three bands, hole and ring, softmax, order flip, 0.893 and 0.550, class counts after shrinking (own code, coffee included), coffee 0.84 and 0.97, RoI centres, seam. Over 20,000 random label pairs no segment had two partners above one half.
- **Ignored pixels:** no gradient, in no count, out of the PQ union, and the "mostly ignored" rule: same as panopticapi's `evaluation.py`, opened again. No panopticapi call is shown.
- **Giveaways:** in 3,080 objects neither place, order of drawing, colour nor brightness gives the class (at most 0.36, guessing 0.35). Area gives 0.64 because spoons are small; cup against plate stays at guessing for all twelve measures (at most 0.55).
- **Papers:** FCN, U-Net, Cityscapes (96%, position baseline), Mask R-CNN (24.8, 26.9, 30.3), Mask2Former (5.9, 4.8, weights), EoMT (56.0, 5.8), Panoptic (69.7, 84.2, 82.1), Bertels, nnU-Net and its 2024 follow-up, Boundary IoU: read in the saved paper texts; panopticapi, EoMT's page, roi_align and the coffee licence opened online.
- **Programs:** `scores.py`, `losses.py`, `queries.py` rerun, output identical; `objects.py` rerun for its 50% row and all of its box part, identical. All seven outputs on the page equal their files, line breaks included.
- **Labs, own rules:** at 1280/16 all 162 skip, 351 push and 36 quality states and 164 paint states with my own strokes; samples and all quality states at 390/16, 390/32 and 768/32. No wrong score, sentence, overlap or overflow.
- **Drawings:** every one looked at at all four sizes. No page overflow, no broken word, no console error, smallest label 14.4 px, no green. The opening story is visible as a plain paragraph after the compass and the route note, and section 1 reads on from it.
- **Practices** 1 to 4, 6, 7 and 9 solved: right, no answer given away. Shorter route: complete except for item 6. Overlap: links instead of second lessons; the two unpublished lessons say "(planned)"; terms as in the shared list.

### Not checked

- The intervals were compared with the saved ones, not drawn again: that needs all nine networks on 500 scenes, and the queue had 13 jobs before mine when I withdrew it. PQ 0.330 and 3,516 pieces on all 500 scenes, `giveaways.py`, the tile table, `grow.py` as a whole and the short training were not rerun.
- MaskFormer, PointRend, clDice, V-Net and the four further-learning pages were only searched or not opened. Firefox, Safari and phones were not tried. Keyboard use of the labs was not tested.

## Corrections

24 December 2026, by the author, after closure round 1. All nine blocking items and all minor items are changed. No anchor was renamed.

**Blocking**

1. Practice 5: the signs are upright rectangles, the check reports 0, 1, 3, 4 and 6, and the solution explains the corner (9/16 of 6 = 3.375).
   Run in PyTorch on a rectangle: exactly these classes, class 3 on one pixel per corner.
2. "How sure is this?" prints 0.292, 0.348 and 0.324 and says that the interval covers only the choice of test scenes and that training again
   moves the gap more.
3. Section 9 says that SQ jumps back to 1 when the pair is lost, and why. The check now says that SQ and RQ alone cannot tell, and sends the
   reader to the mask IoU of the plates left over.
4. Coffee photograph: name, licence, source and who drew the outline stand under the figure.
5. Quality and paint labs rebuilt: one choice, then the grid, the result and a compact table, then the other choices as select boxes. The mask IoU of
   each predicted plate and the pair counts are printed under the grid. Distances are listed below.
6. Section 2 has the rule for a class in neither map and for a class that is only predicted.
7. Practice 8 asks for the same margin on all four sides, and the solution also gives the 54 tiles without that rule.
8. `objects.png` and `pieces.png` redrawn in violet, coral, ivory, crimson and lemon, none of them in the class key. Every object and
   piece has a number. A sentence in both places says that colour and number only tell one object from the next.
9. `compare-counts.npz` (219 kB) holds the counts of all 500 scenes for all nine runs. `python compare.py` recomputes the table, the intervals and
   the objects from it in about 15 seconds; `--score` makes the file from the weights. Page and README say that the weights are not included.

**How the counts were made.** The nine networks were run on the test scenes a second time, unchanged, on the graphics card. Their pooled tables
equal the saved ones of the first scoring exactly, and every score and interval prints as before. The first version of the small-piece count gave 243
because it did not drop a piece that lies mostly on ignored pixels. The function now follows `panoptic_counts` and gives 242. Only this one array
was then computed again, on the processor, from the saved maps of the first 40 scenes; those maps give the same object counts as the new run.
`--score` was not run again from start to end after that change.

**Minor.** On the page: 14% of the weights in the zeros version see only zeros; equal weight of the two losses, Dice over five classes, learning rate
chosen in the same way; the simple rules were scored on the test scenes earlier and nothing was chosen from them; "p = 0.5" in the push figure;
"over 99.9%" and "under 0.01%" in the push lab; cup at the corners of a blended spoon; the coffee description names only the handle. Dropping pieces
under 30 pixels is on the page (PQ 0.382 to 0.543, perfect maps 0.838, first 40 scenes) as a hint found on test scenes, to be chosen on validation scenes.
`compare.py` prints these numbers. `grow.py`: a comment says that the few ignored pixels count as table; the numbers do not change, and it was not run again.

**Sizes.** Page rebuilt and tested at 390/32, 390/16, 768/32 and 1280/16: no page overflow, broken or clipped word, scrolling equation or console error.
At each size all 36 quality, 162 skip and 351 push states, and the 16 pairs of starting map and brush in the paint lab: no label overlap, table overflow or
undefined value. Paint lab with 80 painted states at 390/32: no fault. This last test ran before the final change, which only touched the quality lab.
The five or six labels "covered by an image" are the false ones of round 1.

Distance from every control, and from the top left pixel of the paint grid, to every changed element (drawing, sentence, table), largest over all states.
"Gap" is the empty way between the two nearest edges; "whole" runs from the outer edge of one to the outer edge of the other.

| Size (screen height) | Quality: gap / whole | Paint: gap / whole | Skip: gap / whole | Push: gap / whole |
| --- | --- | --- | --- | --- |
| 390/32 (844) | 473 / 834 | 506 / 799 | 439 / 779 | 617 / 838 |
| 390/16 (844) | 331 / 602 | 402 / 628 | 155 / 449 | 201 / 342 |
| 768/32 (1,024) | 663 / 1,092 | 562 / 1,008 | 311 / 898 | 403 / 685 |
| 1280/16 (900) | 331 / 531 | 402 / 628 | 84 / 378 | 84 / 225 |

Only the quality lab at 768/32 is taller as a whole than its screen, by 68 px; its gaps are far inside it. The type of the two result tables is tied
to the column width (15 px at 390 px), like the type of the drawings, so it does not grow to the full 32 px on a narrow screen.

Looked at by eye: both changed labs, the push figure and lab and the three changed figures at 390/32; the two labs, the first figure, the pieces and the photograph at 1280/16; the quality lab at 768/32.
Labs were looked at in their starting state only.

**A rule broken.** One rebuild started with 1,487 MB of free memory, under the 2 GB limit, because the waiting loop gave up and went on. It finished
without trouble. The script now refuses to build below the limit.

**Not checked.** `npm run check:content` was not run again; it reads articles, not lessons. Full `grow.py`, `giveaways.py`, `tiles.py` and the short training were not run again. The other limits of round 1 stand: MaskFormer, PointRend,
clDice, V-Net and the further-learning pages; Firefox, Safari and phones. Keyboard: only the arrow keys in the paint grid were tried.

## Closure (round 2)

24 December 2026, same independent reviewer; no lesson file was edited. Own build `dist-segreview`, port 7372. All 40 ledger hashes match and cover every file of the programs folder. **Verdict: NOT ACCEPTED, one blocking item.** All nine items of round 1 are closed. A regression outside them remains, and it is one attribute.

### Blocking

1. **The opening story is hidden again (`segmentation.jsx` 26).** The café paragraph carries `opening="exploration"`, which puts it into the closed panel "Using the examples and labs". Measured on the page: the only copy is inside that panel, closed on arrival, and the lesson body now begins with the heading of section 1. In round 1 it was a plain, visible paragraph, as the module's brief asks. The correction round seems to have started from an older copy of the file.
   *Fix:* a plain `<Prose>` after the route note (27), then renew the file's hash.

### The nine items of round 1: all closed

1. **Practice 5.** Solved from the page. A rectangle of 6 doubled in PyTorch with the decimals cut off gives 0, 1, 3, 4, 6, with class 3 on exactly four pixels, one per corner. Nearest-exact gives 0 and 6.
2. **Interval.** The page prints 0.292, 0.348 and 0.324, says that the interval covers only the choice of test scenes, and that training again moves the gap more. Own bootstrap from the shipped counts: 0.315 to 0.328 over scenes; 0.294 to 0.347 when the runs are drawn again too.
3. **SQ and RQ.** The jump of SQ back to 1 is explained, and the lab shows it. The check now sends the reader to the mask IoU of the plates left over. Right.
4. **Photograph.** Name, licence, source and origin of the outline stand under the figure at all four sizes.
5. **Labs.** See below.
6. **Absent classes.** Section 2 has both rules, so core practice 2 can be solved on the shorter route.
7. **Practice 8.** With the stated rule 7 × 10 = 70 tiles, without it 6 × 9 = 54, 2.25 times 24. Both are in the solution.
8. **Object and piece pictures.** Violet, coral, ivory, crimson and lemon; none is in the class key and none is green. Every shape has a number that can be read at all four sizes, and a sentence in both places says what colour and number mean.
9. **Counts.** `python compare.py` on a copy printed exactly the shipped output in 8 seconds. Own code on the file gives the page's table, both intervals, PQ 0.330, 0.801, 0.382, 0.543 and 0.838, and 242 / 122 / median 3. The pooled tables equal the saved ones of the first scoring for all nine runs. Page and README say that the weights are not included.

**`--score`.** Read, and run from start to end on the processor with the scene list cut to the first 6: every array has the shipped name, type and values, all nine networks included, and so do the first 29 unmatched sizes. Only the word for the device differs (cpu, cuda). So it writes the same counts; on another machine a few last pixels may differ, as the README says.

### Labs

- **Values, own rules.** All 36 quality states at each of the four sizes: letters, IoU lines, pair counts, table and mean PQ. Paint: 164 states with own strokes at 1280/16 and 36 at each other size. Skip 162 and push 351 states at 1280/16, 18 and 27 elsewhere. Nothing wrong, no overlap, no overflow.
- **Distance, by the house rule (gap to the nearest edge, less than one screen).** Largest, quality / paint / push / skip: 390/32 474 / 507 / 618 / 440 of 844; 768/32 664 / 562 / 404 / 311 of 1,024; 390/16 332 / 403 / 202 / 156; 1280/16 332 / 403 / 85 / 85. All pass.
- **Quality lab at 768/32:** the learner does not lose sight of the change. With the slider at the bottom of the screen, two of the four plate rows (all four are alike), the IoU lines, the pair counts, the mean and the whole table are in view.
- **Result table at 390 px:** 15.4 px with a 32 px font and 15.2 px with 16 px, full column width, nothing cut. Readable, and above the 12 px bar. It does not follow a reader's large font, which is the price of keeping it in sight. The choices in the select boxes are 13.65 px there.

### Regression

No old number is left on the page. All seven outputs equal their files. The five anchors named for other lessons exist once each and jump to 90 px from the top, under the header. No page overflow, console error, equation error or broken word at the four sizes; smallest drawing label 14.4 px. There is no "In short" on this page. The shorter route is complete.
Numbered lists: the lesson has none. The numbers of the contents list are whole at 390/32.

### Minor

- **Bullets at 390/32 are cut by the screen edge.** The plain lists have no left padding, so half of each dot is outside. Give `.seg-lesson ul` without a class about `1.1em` on the left.
- **Quality lab:** nothing visible says that white frames are the true plates and spoon, or that white cells are ignored; only the description for screen readers does. One short sentence under 278 would do.
- **Practice 8:** with a margin outside the picture, the page does not say what fills it. Answers near the picture's border equal those of the whole picture only if the whole picture is padded in the same way. One clause.

### Not checked

`--score` on all 500 scenes; `giveaways.py`, the trained part of `tiles.py`, the full `grow.py` and the short training. Sources were not opened again, since no claim from them changed. Firefox, Safari, phones and full keyboard use were not tried.

One rule was missed: the 6-scene run took 15 seconds outside `heavy.sh` but peaked at 619 MB, over the 500 MB limit.


**Coordinator, 24 December, after round 2:** the opening is a plain paragraph after the route note again; bullets have 1.1em of padding; practice 8 says how a margin outside the picture is filled.
