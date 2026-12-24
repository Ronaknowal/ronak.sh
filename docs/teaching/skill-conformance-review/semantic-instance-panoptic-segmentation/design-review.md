# Semantic, Instance & Panoptic Segmentation: design review record

## Design review (23 December 2026)

Independent design review of `research.md`. **Verdict: CHANGES REQUIRED** (13 items). The hand arithmetic is right, the order is right, and the problem of two touching plates is a strong thread. The changes concern one false statement about boundary IoU, a loss claim that holds for only one form of Dice, one lab score that cannot work on its grid, and a run list almost three times too long.

**Opened:** all of `research.md`; the scripts in `segmentation/exp/` except `cues31.py`, `data.py` and `places_v1.py`; the scene sheet (which shows the first draft of the generator); panopticapi's `evaluation.py` and D2L 20.11 (both through a page reader); the passages behind the figures from FCN, U-Net, Mask R-CNN, MaskFormer, Mask2Former, Panoptic Segmentation, EoMT, nnU-Net, Cityscapes, Bertels, Boundary IoU and DeepLabv3+; the abstract page of PMT; scikit-image's entry for `coffee`.

**Run (own code):** both grid answers, panoptic pairs, the joined plate, both forms of soft Dice and cross-entropy by automatic gradients, boundary IoU at four band widths and on discs with holes, the rounded box, query costs and readings, the tile seam, the shrink table, object sizes.
Through the shared queue: tree classifiers on position, colour and background-relative colour; connected pieces at three rates of placing objects together (60 scenes each); class against drawing order (40 scenes).

**Not checked:** no training was run. The texts of Pitfalls (2302.01790), 2310.19252, Distill and clDice were not reopened. PMT's three PQ figures are not in its abstract and were not confirmed. EoMT's README was not opened. The coffee photograph's licence was confirmed only in scikit-image's documentation, which gives no link to a page by the photographer.

### Points decided

1. **Scores before models: yes.** A model section would otherwise quote a mean IoU the reader has not met. A beginner will see the reason only if section 2 opens with the two answers to one picture and the question "which would you give the table-clearing machine?", before any formula. See item 4 for what must leave section 2.
2. **Length: 11 teaching sections.** Merge section 5 into section 4 ("Shrink to understand, grow to place"). Keep there: grow a score map per class, never blend class numbers, and one row of coverage counts with the link to the convolution lesson. Section 11 stays, short. The shorter route becomes 1 to 4, then losses, boxes, and panoptic quality.
3. **Matching recall: four sentences are enough,** with a link to Object Detection, because the 3 x 3 cost table on the strip shows the idea again. Say which entries come from class and which from the mask: class alone gives the two plates equal costs in every row (-1.8 and -1.8, -1.6 and -1.6, -0.1 and -0.1).
4. **Skip trace with a hand-given coarse row: keep it, but change the numbers.** Both coarse rows now read `2 8`, so a reader will take the second for halved brightness. Let the second be a spoon score of `0 1`. Copied up and combined as `6 x score + brightness - 12`, it gives `-10 -10 -4 -10 -4 2 -4 -4`: only the handle is positive (checked). Say in the same sentence that this row answers a different question from the one made by halving.
5. **Flat drawn scenes: enough for this lesson.** Spoon handles are about 1.5 to 3.5 pixels wide, so thin parts are real here, and true borders are known exactly, which a photograph cannot offer. They do not contain unclear borders. The two-annotator calculation covers those, with the coffee outline moved in and out as its picture. The coffee photograph illustrates and measures nothing.
6. **The query model: do not train it.** The strip shows matching and both readings exactly. A failed small model would teach nothing about the method, and a working one would add no claim the page needs.

### REQUIRED

1. **Runs: at most 15 trainings.** Three arms, all the same network:
   - (i) skips with cross-entropy;
   - (ii) zeros in place of the skips, cross-entropy;
   - (iii) skips with cross-entropy + Dice.

   Each arm: two learning rates tried once each on validation (6 trainings, the first of which is also the pilot), then three final runs (9). Final run k uses its own training set and starting seed, shared by all arms, so arms are compared in pairs. Main outcomes: boundary IoU for (i) against (ii); spoon IoU for (i) against (iii). Resample test scenes for the interval and list the three runs separately. The conclusion covers this network and these scenes only.

   **Drop:** run A (the 7 x 7 result and the drawing carry the point; then the page may not say that a wider network view *was shown* to help), run D (geometry plus Mask R-CNN's own figures), run E, and the weighted and Dice-only arms (the pushes are computed exactly). Run F needs no training; keep it only as a described example with one finished network, or drop it.
2. **Correct the claim that boundary IoU "can miss a hole in the middle".** A hole creates its own edge in the answer, so the score sees it. On a disc of radius 32 with a 2-pixel band, a hole of radius 5 gives mask IoU 0.975 and boundary IoU 0.838; radius 10 gives 0.902 and 0.738. The real blind spot is an object emptied down to its own band: mask IoU 0.154, boundary IoU 1.000. Use that case as the reason to report both.
3. **State the band with every boundary score.** "Between 0.40 and 0.54" belongs to a 2-pixel band. For the same one-pixel error on discs of radius 4 to 64, a 1-pixel band gives 0.08 to 0.20 and a 4-pixel band 0.62 to 0.69. Fix the band for the 128 x 128 scenes before the runs. The paper's 2% of the diagonal would be about 4 pixels here. Say too how the outline at the picture's border is treated.
4. **Lighten section 2.** Keep overlap, IoU, Dice, pixel accuracy, the per-class row and mean IoU. Move the order flip after averaging, pooled against per picture, and the empty-class rules to the section on edges, retitled so that it covers what a reported average can hide. Section 2 ends with one sentence naming the rule this page uses.
5. **Fix one averaging rule and use it everywhere:** for each class, add pixels over the whole set, divide, then average the classes. A class absent from truth and answer is left out. A class only answered counts 0 here and in panopticapi, while Object Detection leaves out any class without truths. Say that difference once. Any per-picture score is named as such. This is now in `nlpcv-terms.md`.
6. **Dice: the conclusions hold only for the form with the sum of p.** With squared p (V-Net, which the ledger cites) the down/up ratio is 1.97 at p = 0.5, 1.34 at 0.1, 0.04 at 0.01 and 0.01 at 0.005, and the best constant answer is p = 0.071 (the square root of the spoon's share), not "as near 1 as allowed". Show the first form, name it in the figure and lab, and give this contrast in one or two sentences. Say also whether the sums run over a picture or a batch; nnU-Net uses both, depending on the network.
7. **Do not let the push table compare losses by size.** Cross-entropy is averaged over 10,000 pixels and Dice is one ratio, so 0.4975 against 0.00488 says nothing about which loss pushes harder. Only down against up within one loss is meaningful. "Who pushes harder?" must therefore mean background against spoon. Draw the two losses on separate scales and say why.
8. **Balance the loss evidence.** FCN's authors, with about three quarters of pixels background, "find class balancing unnecessary". Put this beside Bertels and nnU-Net, so that a rare class is a reason to test a loss and not a rule to change it.
9. **Lab A cannot show boundary IoU on its grid.** With a 2-pixel band a 4 x 4 plate and a one-pixel spoon are all band, so boundary IoU equals mask IoU. Remove that score from Lab A. The disc drawing already carries it.
10. **Use the joined plate to explain the strict "more than one half".** One answer covering both plates has IoU exactly 0.5 with *each*, so allowing equality would give one answer two partners. Above one half that cannot happen when segments do not overlap. State the no-overlap condition; it is what the proof uses. Add that PQ = SQ x RQ holds per class but not for class averages: here mean SQ 0.593 x mean RQ 0.75 is 0.445, while mean PQ is 0.593 (spoon SQ set to 0, as panopticapi does).
11. **RoIAlign: separate rounding from the extra cell.** The rounded box includes its last cell, so cells 2 to 9 are eight cells for a box seven cells wide. For the box from 47 to 159, the errors of 5 and 13 pixels come from both effects. Say so, or a reader will not be able to explain 13 pixels from rounding alone, which moves an edge by at most 8.
12. **The 0.799 from connected pieces.** Say what it proves: even a perfect class map does not contain the objects. The figure itself is set by the generator, which places about half of the objects beside another. On 60 scenes per setting, placing no object, half, or every object beside another gives 0.902, 0.784 and 0.601 (pooled over things). So print the setting beside the number, and never present it as how often connected pieces fail in real pictures. Even with no deliberate placing, 29 pieces held more than one object, because random positions also overlap. Say too that this figure pools the three classes, while PQ elsewhere on the page averages classes.
13. **Giveaways and data.** The colour-and-position row is not a fair test as set up: leaves of 3 samples and random feature choice let noise in colour dilute position. With leaves of 40 and all features offered at each split, position gives 0.592 accuracy and 0.178 mean IoU, and colour with position 0.587 and 0.174. Colour adds nothing by itself, so the design's conclusion stands; replace the two rows. **One stronger cue is missing from the table:** the pixel's colour compared with the picture's middle colour and its border colour, plus position, gives 0.801 accuracy and 0.321 mean IoU (table 0.90, cloth 0.63, cup 0, plate 0.08, spoon 0). It finds the table and most of the cloth without looking at texture. Add it as the baseline, and judge networks by the three object classes as well as mean IoU. Drawing order showed no clear link to class in 40 scenes, a small sample. Fix the minimum visible area before the runs: only 3 of 511 objects are below 30 pixels, so a limit near 30 costs little. Keep training, validation and test scenes separate as planned, and look at a sheet from the *current* generator; the saved one shows the first draft.

### Overlap

- **Object Detection** keeps box IoU, NMS, assignment, weighted matching and AP. Here mask AP is one sentence: the same AP with mask IoU in place of box IoU.
- **SAM** keeps prompts and video memory. **Medical Imaging** keeps clinical practice, patient splits and volumes, and reuses Dice and boundary IoU from here, so both need stable anchors.
- **Convolution** and **Depthwise & Dilated** keep transposed convolution and dilation. The merged section 4 must not explain them again.
- Terms and ownership lines are in `nlpcv-terms.md` ("Masks and panoptic scoring"). Rows are true and columns *predicted*, as in the rest of the module; the design says "answered".

### Checked and sound

- Grid: every IoU, Dice, accuracy and mean for answers A and B; plate pairs 0.75 and 0.80; joined plate 0.5 and 0.5.
- Cross-entropy pushes and sum-of-p Dice pushes at all four values of p. The disc table with a 2-pixel band.
- Rounded and exact halves for all three boxes. Query costs, the best pairing, and both readings.
- Seam at indices 12 to 19; a margin of 3 leaves a difference and a margin of 4 leaves none.
- The scene columns of the shrink table to three decimals; smallest visible object 14 pixels.
- Papers: FCN 59.4, 62.4, 62.7 and its shrink table; U-Net sizes, 10 and 5; Mask R-CNN 26.9 to 30.3, +7.3 and +1.5; Mask2Former weights, 12,544 points and the three losses without masked attention; Panoptic Segmentation's 69.7 and its threshold; EoMT 56.0 at 128 against 54.4 at 32; Cityscapes 96% and 98%; nnU-Net's half overlap with central weighting.
- D2L teaches model, growing, loss, then prediction, with pixel accuracy only. This design's order is a deliberate and better choice for its aims.
- Practice tasks use new grids and situations. The café problem and the endings are clear.

### Suggestions

- Leave PMT out unless its figures are read again on the writing day. EoMT makes the point alone.
- Practice 5 repeats the class-number blend taught in section 4. Give the damaged map and let the reader find the cause.
- In the opening, name the coffee photograph's source as scikit-image's documentation states it: CC0 by the photographer, Rachel Michetti.
