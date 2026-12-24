# Object Detection (YOLO, DETR, RT-DETR): design review record

## Design review (23 December 2026)

Independent review of `research.md`, revision 1. **Verdict: CHANGES REQUIRED** (11 items). The scene, the order and the hand numbers are good. The class-cue check is too weak and gives the wrong answer; the main experiment has a flaw that would favour one side; and there is more here than one lesson can hold.

**Opened.** D2L 20.4 through a page reader (first 100,000 characters), as the canonical treatment; COCO's `cocoeval.py`, the matching, accumulation and settings lines; the abstracts of 2012.05780, 2511.09554, 2606.03748 and 2303.05499; the Ultralytics YOLO26 page; passages of the RT-DETR, YOLOX, DETR, focal loss, COCO, robustness, YOLOv10, FCOS and ATSS papers in the author's folder. The sheet of 24 scenes was looked at.
**Run** (scripts in the scratchpad, `nlpcv-rev/od/`): the assignment count on 500 current scenes; overlaps; class cues with stronger models; the AP example; GIoU gradients and the box-inside-a-box case.
**Not checked.** The blob baseline's figures; the author's agreement checks against torchvision and transformers; ledger rows 1-5, 9, 10, 13, 16, 17, 21 (body), 24 and 25. Nothing was trained.

### Points decided

- **Order: yes, AP before YOLO and DETR.** Their results are AP values. D2L also puts IoU, assignment and suppression first. Keep the rule that no AP figure appears before section 8.
- **"Stride" beside "jump":** accepted, with the one joining sentence.
- **Hand numbers, all confirmed:** IoU 0.5, 0.714, 0.333; GIoU -0.143 and -0.455; place (row 4, column 6) gives [41, 23, 66, 47]; empties against positives 471 and 9, then 9.4 and 18. A box anywhere inside another gives GIoU = IoU (0.25 at two places), so that blind spot is real. With boxes in the same rows, 1 - GIoU pulls the near side in seven times harder than it pushes the far side out: say this, so the growth is not overdrawn.
- **AP example confirmed:** 0.617 stepwise, 0.633 envelope, 0.637 at 101 points (21 at 1, 40 at 0.75, 20 at 0.667, 20 at 0). A false box added below the last hit changes nothing; the same box at the top gives 0.476.
- **The unexplained checkpoint** stays unused, as the author says.

### REQUIRED

1. **Correct the class-cue table.** Box width and height do not give the class "69%" of the time. That is the limit of a small tree. A forest on the same two numbers scores **0.89**; adding the ratio and the difference of the sides scores **0.92**, even with a small tree. Plates always have exactly square boxes, cups with handles sit near 0.8, and spoons are mostly long. Size and middle colour together: 0.75 with the author's tree, 0.82 with a forest. With box sides off by about one pixel, shape alone still gives 0.83.
2. **Do not try to remove this; report it.** A box's shape is part of an object's outline. Print beside every *class* result the score of "class from the true box alone" (0.92, and 0.83 with one-pixel errors) and the majority rate (0.47). It is not a rival to AP, which also needs the place. The planned equal-size set does **not** remove the cue (0.92 again), so call it a test of size and drink only. Say that the scenes cannot show that a network reads shape inside the box. Comparisons that change only the assignment are not affected, since both sides see the same scenes.
3. **Repair run 2 before comparing.** "Smallest box wins" does leave 50 of 1,924 objects with no place: confirmed on the current scenes. All 50 are spoons lying beside another spoon (5.5% of spoons). The code gives each object its nearest place and then lets a smaller box take it away. One-to-one never leaves an object out, so the planned comparison would mix duplicates with this handicap. Give each object a guaranteed place *after* the smallest-box rule. Keep the 50 in section 4 as the cost of the plain rule, "on these trays, with this grid"; FCOS reports that several levels make the problem rare on its data.
4. **Runs.** Needed: one-to-one and repaired one-to-many, 3 seeds on each of 2 training sets, 12 runs; then one-to-one without the class term, 3 seeds on the first set. **Cut** the DETR-style decoder and the focal-loss grid: matching is taught exactly, and published results cover both. Before running, write `plan.md` with data seeds, steps, settings, measures and comparisons. Choose the score limit and IoU limit on validation, separately for each kind of model, because their scores are not on one scale. Then draw the test from a new seed and open it once. Report every run; intervals resample scenes; seeds and training sets are described, not folded into that interval.
5. **What the runs may claim.** Main measure: AP without suppression minus AP with it, for each model, and boxes per object at a stated recall. Allowed: "with this small network on drawn trays, changing only the assignment changed duplicates by ...". Not allowed: that DETR or YOLO is better, anything about photographs, or speed. The fallbacks in section 3 are good; keep them.
6. **State exactly how our AP differs from COCO's.** One scoring function, not the two now in the scratch code; the older one divides by zero for a class without objects. List on the page or in the programme:
   - same: ranking by score; each truth used once; best free overlap at or above the level; envelope; 101 recall points; ten levels; classes with no truths left out of the mean;
   - score ties: both keep the input order, so the order of pictures decides; print this;
   - equal overlaps: COCO takes the last truth, ours the first;
   - COCO's limit of 100 is **per picture and class** in `cocoeval.py`, not per picture as ledger row 22 says; ours is 100 per picture;
   - no crowd boxes here. In COCO a detection matched to one is ignored, neither right nor wrong, and one crowd box can absorb several;
   - size bands: COCO ignores truths outside the band and unmatched detections outside it. Our size groups must do the same or be scored on separate sets. Its 32 and 96 pixel limits mean little on 128-pixel pictures, so define our own.
   Say "follows COCO's published rule, not checked against pycocotools".
7. **Show the 3 x 4 cost table in the design.** 1.8 and 1.1 are given without the twelve costs, so I could not check them. Give the table, both pairings, and the count of 24.
8. **RT-DETR needs one traced number.** It is in the title. For a 640 x 640 input the three grids have 6,400 + 1,600 + 400 = 8,400 places; attention only inside the coarsest handles 400 x 400 pairs instead of 8,400 x 8,400, 441 times fewer. Then the convolutional mixing, the choice of 300 places as queries (it prefers places whose class score and box quality agree), and leaving the decoder early. Keep the paper's own limit: small objects are still behind strong real-time detectors.
9. **YOLO as dated ideas, not a family tree.** Say once that the name is used by different groups, and give group, year and source with each entry. Never place two makers' speeds or scores in one table. YOLO26: arXiv, 2 June 2026, makers' numbers; the default is the head *with* suppression (57.5 against 56.9 for the largest), confirmed on their page. Read the RF-DETR paper before using its claim; so far only the record was opened.
10. **Detection from text prompts: one dated paragraph in section 11.** It is current practice and nothing was read on it. Read the relevant passages of Grounding DINO (2303.05499, v5 July 2024; the abstract reports 52.5 AP on COCO without COCO training) and of YOLO26's text-prompted variant. Say what goes in and out, and that the prompt's wording becomes a setting to test. Link CLIP for matching pictures to words. Rows marked "abstract" may support only what the abstract says.
11. **Core path and cuts.** Core: opening, 1-4, 6, 7, 8, 10 and 12. Shorter: 9 and 11, both dated. Fold 5 into 4 (counts, starting bias, dividing by positives; link Loss Functions) and 13 into 12: eleven sections. Drawings: join 5 to 4, and make 13 a table: eleven remain. Labs: four; the AP lab becomes drawing 9, because Evaluation Metrics has a ranking lab. Programmes: seven, with `matching.py` in `assign.py` and `blobs.py` in `groups.py`. Practice core stays 1, 2, 4, 5, 6.

### Overlap

Image Classification owns splits, the test rule and shortcuts: use its rules and link it as planned until it is in the manifest. Segmentation owns masks, mask IoU, Dice and PQ, and may rely on this lesson for box IoU, NMS and AP. Pose owns OKS. Evaluation Metrics owns AP from a ranked list; this lesson adds how a box becomes right or wrong. Network Flow owns unweighted matching; weighted one-to-one matching is owned here.

### Checked and sound

Overlap check before the suppression story (26 same-class pairs above 0.5 in 500 scenes, largest 0.63); boxes from outlines in edge coordinates; saucer pairs on two grids; RT-DETR's 53.1 and 54.3 AP at 108 and 74 frames a second; YOLOX's 0.8 AP cost; suppression helping DETR's first decoder layer; COCO's 7.7 objects; corrupted pictures down to 30-60% of the original score; the abstract of Sun et al. on both the one-to-one rule and the class cost; no prediction gates.

### Suggestions

- Open section 7 with the two spoons: it is the best picture in the lesson.
- Use the coffee photograph only if one still can explain the failure; otherwise drop it.
