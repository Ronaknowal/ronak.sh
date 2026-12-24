# Semantic, Instance & Panoptic Segmentation: design

Stage 1 (design), 23 December 2026; revised the same day for the 13 items of `design-review.md` (section 16 lists what changed). Topic id `semantic-instance-panoptic-segmentation`, level intermediate, port 7340, build directory `dist-segmentation`.

The curriculum inventory marks this topic as needing an individual design. It has no blueprint, no topic note and no recorded prerequisites, so the plan below is the author's own draft.

## 1. What the reader can do afterwards

Given a picture and a job, the reader can:

1. say whether the job needs a class map, separate objects, or both;
2. follow a picture through a network that shrinks it, grows it back and gives every pixel a class, and say what the skip connections carry;
3. compute IoU, Dice, a per-class average and panoptic quality from two small grids, including the empty and ignored cases;
4. pick a loss for a rare class and say what the choice costs;
5. tell a wrong object, a wrong class and a poor outline apart in a score;
6. explain how boxes or queries turn into one mask per object;
7. cut a large picture into tiles without seams;
8. read a current model's claims with its scoring rule in hand.

**Time:** about 2 hours for the main route, 3 with labs, programs and practice. To be re-estimated from the finished page.

### Boundaries with other lessons

| Subject | Owner | What this lesson does |
|---|---|---|
| Pixel edges, resizing, nearest for ID maps, moving labels with pictures | Digital Images (accepted) | Links. Adds only what a *network* does when it grows a score map, and why IDs must not be averaged there |
| Receptive field, transposed convolution, uneven overlap | Convolution, Pooling & Receptive Fields | Recalls in two sentences and one row of numbers; links |
| Dilation, output stride, ASPP | Depthwise Separable & Dilated Convolutions | One sentence and a link. No second explanation |
| Boxes, box IoU, NMS, assignment, one-to-one matching, AP | Object Detection | Recalls box and matching where used. Adds the mask cost, mask IoU, and what changes when AP uses masks |
| Cross-entropy, focal loss | Loss Functions | Recalls cross-entropy for one pixel. Owns Dice loss |
| Precision, recall, F1 | Evaluation Metrics | Recalls F1 where recognition quality appears |
| Validation and test rules | Image Classification | Follows them, restates them in one short passage |
| Prompts, promptable masks, video memory | SAM | One pointer |
| Clinical use, patient splits, 3D volumes, harm | Medical Imaging | One pointer. No clinical claim here |
| Annotation process | Data Annotation | Owns only what an unclear border does to a mask score |

This lesson owns: the three tasks, masks, mask IoU, Dice as score and loss, class averages for maps, boundary scores, encoder–decoder with skips for labelling, RoIAlign, masks from queries, panoptic quality, tiling.

### Prerequisites (exact catalogue titles)

- Digital Images, Sampling, Color & Geometric Transforms
- Convolution, Pooling & Receptive Fields
- Loss Functions (CE, MSE, Focal, Contrastive, Triplet)
- Evaluation Metrics (Precision, Recall, F1, AUC-ROC, AP, R², MAE)
- Self-Attention & Multi-Head Attention (for the query section only)
- Object Detection (YOLO, DETR, RT-DETR) (helpful for sections 8 and 9; both recall what they need)

## 2. Running example and data

**A table seen from above.** The reader has already met a coffee photograph with table, saucer, cup and spoon in Digital Images, and trays of cups, plates and spoons in Object Detection. This lesson keeps the subject and asks a finer question of it.

- **Material without countable parts ("stuff"):** table, cloth.
- **Countable objects ("things"):** cup, plate, spoon.

Two forms are used:

1. **The small grid**, 8 rows × 12 columns, used by hand in sections 1, 2, 8 and 10. Two plates of 4 × 4 pixels touch along one side. A spoon is one pixel thick and eight long. The cloth covers the four right-hand columns.
2. **Generated scenes**, 128 × 128, two to eight objects, with an exact class and object number for every pixel. The page says they are drawings made by a program, and that no result on them says anything about photographs, products or speed.

**One real photograph:** the coffee cup from scikit-image (CC0 in the terms file), with the outlines Digital Images already publishes. It shows how outline choices and shrinking act on a real shape. One picture illustrates; it measures nothing about a method.

### What the generator builds in

- Table and cloth colours come from one rule; only the weave differs.
- Cup, plate and spoon colours come from that same rule.
- Cups and plates have the same size range. Both have a ring; a plate's is wider. Only cups have a handle.
- A new object is placed near an existing one about half the time, so same-class objects often touch or overlap. The later object hides the earlier one, and masks cover visible pixels only.
- Pixels are labelled by the shape holding their centre. Colours are averaged; labels never are.

A cup in the middle and a plate in the middle look alike in a small window, so the job needs a view of the whole object. That is a choice of the generator and will be said beside every result.

### Giveaway checks

Final data: fitted on 400 scenes of seed 3, scored on the 500 test scenes (`giveaways.py`). Small tree ensembles, so a low score is weak evidence that a cue is useless.

| What the classifier sees | Pixel accuracy | Mean mask IoU | Cup | Plate | Spoon |
|---|---|---|---|---|---|
| nothing (always "table") | 0.521 | 0.104 | 0 | 0 | 0 |
| position | 0.589 | 0.178 | 0 | 0 | 0 |
| colour and position | 0.586 | 0.177 | 0.001 | 0 | 0 |
| 7 × 7 patch | 0.759 | 0.297 | 0.033 | 0.054 | 0.017 |
| colour against the picture's middle and border, and position | 0.828 | 0.418 | 0.223 | 0.195 | 0 |

The last row is the baseline that every network is compared with. The design review found 0.801 and 0.321 for it with less data. The notes below come from the design draft.

- **Position helps with the cloth** (IoU 0.32), because the cloth usually lies near the middle. Position finds no object class.
- **Class from the whole true mask:** visible area alone 0.659, simple shape measures 0.841, mean colour 0.362, centre 0.344, against 0.348 for the commonest class. Size mostly separates spoons. Shape is a fair cue for this job, and it will be stated.
- **First draft fixed:** plates were larger than cups, so area alone gave 0.708. The sizes now share a range. Bright scenes also clipped to white; brightness is now capped at 1.0.
- **Fragments:** the smallest visible object is 14 pixels. The final generator marks objects with fewer than 30 visible pixels as ignored (255).

## 3. Opening

**Bridge.** "Digital Images gave every pixel of a coffee photograph a number for table, saucer, cup or spoon. Here a program has to work those numbers out."

**Problem.** A café wants a machine to clear tables. To wipe, it needs to know which area is cloth. To lift plates, it needs to know where one plate stops and the next begins. A map that says "plate" over two touching plates serves the first job and fails the second.

The opening shows the same scene three times: class map, one mask per object, and both. No score, model name or acronym appears before the reader has seen what each answer looks like.

## 4. Concept ladder

| # | Section as built | Needs | Adds |
|---|---|---|---|
| 1 | Three questions about one picture | a grid of pixels | class map, object masks, both; countable or not; visible part only |
| 2 | Compare two maps | 1 | opens with two answers and a choice; pixel accuracy, mask IoU, Dice, per-class rows, one averaging rule |
| 3 | Give every pixel a class | convolution, softmax | score sheets, small windows, simple rules as baselines |
| 4 | Shrink to understand, grow to place | pooling | halving, encoder, decoder, skip trace; grow scores and never class numbers; coverage; the skips test |
| 5 | Choose what the loss asks for | cross-entropy | pushes of common and rare pixels, two Dice forms, smoothing, class weight, the mix test |
| 6 | What one number can hide | 2 | edges, boundary IoU and its blind spot, two annotators, ignored pixels, averages |
| 7 | One mask per object, starting from boxes | 1, 2 | connected pieces, mask head, RoIAlign, mask AP |
| 8 | One mask per object, starting from queries | attention, matching | mask cost, two readings, masked attention |
| 9 | Score finding and outlining together | 2, 7 | pairs above one half, SQ, RQ, PQ, ignored areas |
| 10 | Large pictures in tiles | field of view | seams, margins |
| 11 | What people use, December 2026 | all | a dated choice guide and a filled report |

Scores come before models so that no mean IoU or panoptic figure appears before it has been worked by hand. The marked shorter route is sections 1 to 5, 7 and 9. Every term used there is introduced there; this must be checked by reading only those parts.

## 5. Hand examples, computed

### The grid (sections 1, 2, 8, 10)

Truth: table 30 pixels, cloth 26, plate 32 (16 + 16), spoon 8. Answer A: plate one loses its right column, plate two gains a column on the right, and the spoon keeps only its first three pixels.

| Class | Shared | Either | IoU | Dice |
|---|---|---|---|---|
| table | 30 | 37 | 0.811 | 0.896 |
| cloth | 22 | 28 | 0.786 | 0.880 |
| plate | 28 | 36 | 0.778 | 0.875 |
| spoon | 3 | 8 | 0.375 | 0.545 |

Answer A: pixel accuracy 0.865, mean IoU 0.687, mean Dice 0.799.

**Answer B** is right everywhere except that it misses the spoon completely. Its pixel accuracy is **0.917**, higher than A's, and its mean IoU is **0.690**, about the same. The spoon's own IoU is 0. The lesson: accuracy rewards B; the average barely separates them; only the per-class row says a spoon was missed.

**Panoptic quality of A:**

| Class | Pairs above 0.5 | Unmatched answers | Missed objects | Outlining (SQ) | Finding (RQ) | PQ |
|---|---|---|---|---|---|---|
| table | 1 | 0 | 0 | 0.811 | 1 | 0.811 |
| cloth | 1 | 0 | 0 | 0.786 | 1 | 0.786 |
| plate | 2 (0.75, 0.80) | 0 | 0 | 0.775 | 1 | 0.775 |
| spoon | 0 (0.375) | 1 | 1 | no pair | 0 | 0 |

Mean PQ 0.593. The spoon's IoU is 0.375 and its PQ is 0, because a pair at or below one half does not count.

**The key contrast:** give the exactly right class map but one number for both plates. Plate IoU is 1. The joined plate overlaps each true plate by exactly 0.5, which is not above 0.5, so there is no pair, one unmatched answer and two missed objects. Plate PQ is 0.

### IoU and Dice

- D = 2J / (1 + J). For one pair of masks both rank answers the same way.
- **After averaging they can disagree.** Model 1 has IoU 0.90 and 0.10 on two pictures; model 2 has 0.52 and 0.45. Mean IoU: 0.500 against 0.485. Mean Dice: 0.565 against 0.652. The order flips.
- **Pooling pixels or averaging pictures:** a large plate with 900/1000 and a small one with 2/10 give 0.893 pooled and 0.550 averaged.

### Skip connection on numbers (section 4)

A row of eight pixels, brightness 2 with one bright pixel (8) at index 5: `2 2 2 2 2 8 2 2`.

- Halve by maximum twice: `2 2 8 2`, then `2 8`. Moving the bright pixel to index 4 gives the *same* two rows. The coarse row knows there is something bright on the right and has lost where.
- Copy back up: `2 2 2 2 8 8 8 8`.
- That shows the loss of place. To show why both rows are needed, the second half of the trace uses a coarse row that scores "a spoon lies hereabouts", as a filter that has seen a long shape would give. The page says that this row is given, not made by the halving above.
- Built version: coarse score `0 1`, copied up `0 0 0 0 1 1 1 1`; fine brightness `2 2 8 2 2 8 2 2` (glint at 2, handle at 5); `6 × score + brightness − 12` = `−10 −10 −4 −10 −4 2 −4 −4`. Only the handle is positive. With the skip off, `6 × score − 3` marks four places.
- These weights are chosen by hand, not learned, and the page says so.

U-Net's published sizes were checked by arithmetic: 572 → 568, 280, 136, 64, 28 (after each pair of unpadded convolutions) → 52, 100, 196, 388.

### Best possible score after shrinking (section 4)

Each block takes its commonest true class and is copied back. This is close to a ceiling for a map answered at that shrink and copied back; it is not a strict bound on IoU. FCN's authors did a related calculation on PASCAL (mean IoU 96.4 at factor 8, 86.1 at 32).

| Shrink | Scenes: mean IoU | Scenes: spoon | Coffee photo: mean IoU | Coffee photo: spoon |
|---|---|---|---|---|
| 4 | 0.844 | 0.543 | 0.966 | 0.919 |
| 8 | 0.729 | 0.243 | 0.934 | 0.848 |
| 16 | 0.593 | 0.007 | 0.876 | 0.713 |
| 32 | 0.448 | 0.000 | 0.784 | 0.559 |

The scene columns are the final generator's (60 scenes; `grow.py`). At a shrink of 32 the coffee map still has 0.925 pixel accuracy.

### Growing a map (section 5)

- Number of contributions per output cell, stride 2: kernel 3 gives `1 2 1 2 1 2…`; kernel 4 gives `1 2 2 2 2…`; kernel 2 gives all 1. In two dimensions kernel 3 gives 1, 2 and 4.
- Class numbers `0 0 0 3 3 3` (table, spoon) grown ×2 with bilinear weights give 0.75 and 2.25 at the join. Rounded, those are 1 and 2: cloth and plate, neither of which is there. Growing one *score* map per class and then choosing the largest avoids this. Nearest (`nearest-exact`) also keeps valid numbers.

### The push from a rare class (section 6)

10,000 pixels, 50 of them spoon, the model giving every pixel the same spoon probability p. Pushes are summed gradients with respect to the logits: total down from background and total up from spoon pixels.

| p | Cross-entropy: down / up | Ratio | Soft Dice: down / up | Ratio |
|---|---|---|---|---|
| 0.5 | 0.4975 / 0.0025 | 199 | 0.00488 / 0.00493 | 0.99 |
| 0.1 | 0.0995 / 0.0045 | 22 | 0.00812 / 0.00853 | 0.95 |
| 0.01 | 0.0100 / 0.0050 | 2 | 0.00438 / 0.00658 | 0.67 |
| 0.005 | 0.0050 / 0.0050 | 1 | 0.00248 / 0.00496 | 0.50 |

- With one constant answer, cross-entropy settles at p = 0.005, the spoon's true share. Soft Dice prefers p as near 1 as allowed. Neither is wrong: they ask for different things. Cross-entropy asks for a probability; Dice asks for overlap.
- So Dice does not leave probabilities one can read as frequencies. This is a consequence of the formula and will be said without a general claim about trained networks.
- **Empty class:** 100 pixels, none of the class, p = 0.01 each. Dice is 0 with no smoothing term, 0.5 with a smoothing term of 1, and about 0.00001 with 0.00001. The small constant decides the answer, so a report must state it.
- The Dice variant must be named: sum of p in the denominator (used here) or sum of p² (V-Net). They differ.

### Size, edges and thin parts (section 7)

Discs shrunk by one pixel all round; boundary IoU uses a two-pixel band inside each outline.

| Radius | IoU | Boundary IoU |
|---|---|---|
| 4 | 0.615 | 0.538 |
| 8 | 0.750 | 0.405 |
| 16 | 0.882 | 0.450 |
| 32 | 0.937 | 0.427 |
| 64 | 0.969 | 0.437 |

IoU climbs with size for the same error; boundary IoU stays between 0.40 and 0.54.

- **Thin strips moved sideways by one pixel:** width 2 → 0.333, 3 → 0.500, 4 → 0.600, 8 → 0.778.
- **Two annotators**, one drawing half a pixel outside the true edge and one half a pixel inside. Disc radius 4: IoU 0.605; 8: 0.779; 16: 0.882; 32: 0.939. Neither has made a mistake about the object. A model cannot be expected to score above what careful people reach with each other on small objects.

### Boxes to masks (section 8)

A box from x = 37 to 149 on a feature map with stride 16, cut into two halves. The halves' centres are at 65 and 121 in the picture.

- Exact positions (RoIAlign, `aligned=True`): 65 and 121.
- Rounded: cells 2 to 9, halves centred at 64 and 128. For a box from 47 to 159 the true centres are 75 and 131 and the rounded ones 80 and 144: 5 and 13 pixels off.
- Moving the box from 37 to 39 changes nothing in the rounded version, because both round to cell 2. The mask must move; its input does not.
- `aligned=False`, the default, gives 73 and 129: eight pixels off, half a cell.
- **Trap found:** `roi_pool` on a left-to-right ramp returns 88 and 152. That includes its *maximum* as well as its rounding. The page must show the rounding by geometry, not by that number.

### Queries (section 9)

A strip of eight pixels: plate one (0–2), plate two (3–5), table (6–7), with three queries.

- **Class map:** add up class probability × mask over the queries. Pixels 0–5 say plate, 6–7 say table. The two plates merge, correctly for that question.
- **One owner per pixel:** each query's best class score × mask, largest wins. Owners: `0 0 0 1 1 1 2 2`. The plates stay separate.
- One trained set of queries serves both readings. That is the point of the section.
- Matching cost with class, cross-entropy and Dice terms (weights 2, 5, 5) gives a clear one-to-one pairing on the diagonal: −0.26, 0.35, −0.29 against 9.6 to 15.1 elsewhere. Class alone could not separate the plates; the mask terms do.

### Tiles (section 11)

Four 3-wide averages in a row see nine pixels. A row of 32 cut in two at 16 without a margin differs from the whole answer at indices 12–19, four on each side. With a four-pixel margin that is then thrown away, the difference is exactly 0. This holds for pure convolution stacks; layers that average over the whole tile (group normalisation, attention) break the guarantee.

### Touching objects (section 7)

Final generator, `objects.py`, 60 scenes per row, true class maps read as connected pieces, PQ averaged over cup, plate and spoon: 0% placed beside another object 0.894, 50% 0.820, 100% 0.632. The figure depends on how often objects touch, so the page gives all three. A perfect class map still loses objects.

## 6. Drawings

1. One scene, three answers, with the small grid beside it.
2. Two masks laid over each other: shared, only true, only answered. IoU and Dice as two ways of counting the same three areas.
3. The same 7 × 7 window on a cup and on a plate, then the whole objects.
4. The encoder–decoder as a row of maps with sizes and channel counts, one skip highlighted, tied to the eight-number trace.
5. Coverage counts for kernels 2, 3 and 4; below it the class-number blend that invents cloth and plate.
6. Push from background and spoon pixels, two losses, four values of p.
7. Three discs and a strip with the same one-pixel error, area score and boundary score beside each.
8. A box on a coarse feature grid, rounded and exact.
9. Queries: three masks, three classes, two ways of reading them.
10. Panoptic quality as two factors, on the grid.
11. A tile with its margin: what is computed, what is kept.
12. The coffee photograph with its outline moved in and out by one pixel.

Colours: no green or olive. Classes are also told apart by pattern or label, so colour is never the only cue.

## 7. Labs

| Lab | Question | Computed live | Controls | Null case |
|---|---|---|---|---|
| A. Paint an answer | Which mistake does each score notice? | accuracy, IoU and Dice on a small grid | brush (class); preset answers; reset | the exact answer: all scores 1 |
| B. Lose and regain a pixel | What does the skip add? | the eight-number trace | position of the bright pixel; skip on or off | with no bright pixel and no spoon in the coarse row, on and off agree |
| C. Who pushes harder? | What does a rare class do to each loss? | the closed-form pushes above | share of rare pixels; current p; loss | at a share of one half and p = 0.5, cross-entropy pushes are equal |
| D. Find or outline? | Did PQ fall because an object was missed or drawn badly? | matching, SQ, RQ, PQ on the grid | shift one plate; join or split the plates; mark an area as ignored | exact answer: 1, 1, 1 |

No prediction gates. Each lab states that it runs an exact small calculation and not a trained model.

## 8. Programs

All in `public/learn-code/segmentation/`. Times are guesses until measured. Training programs choose the device themselves, print it and run on a CPU.

| File | Does | From scratch | Library for checking or use | Time |
|---|---|---|---|---|
| `scenes.py` | draws scenes with class and object maps | layout, labels | OpenCV fills | seconds for a sheet |
| `scores.py` | the grid, IoU, Dice, averages, boundary IoU, PQ | all scores | scikit-learn's confusion matrix and Jaccard score | seconds |
| `grow.py` | coverage counts, blended IDs, score maps | one-dimensional transposed convolution | PyTorch `interpolate`, `conv_transpose2d` | seconds |
| `losses.py` | pushes for cross-entropy, weighted cross-entropy, Dice, mix | gradients by formula | PyTorch autograd | seconds |
| `label_pixels.py` | trains the small encoder–decoder, with or without skips | network, training loop | PyTorch layers | a few minutes on a CPU, to be measured |
| `objects.py` | connected pieces, RoIAlign by hand, pasting a mask back | bilinear sampling at exact points | OpenCV, `torchvision.ops.roi_align` | seconds |
| `queries.py` | mask cost, matching, both readings | cost, merging | SciPy assignment; Transformers' Mask2Former post-processing if it accepts hand-made outputs | seconds |
| `tiles.py` | whole picture against tiles | tiling, margins, blending | PyTorch | seconds |

`panopticapi`, `pycocotools`, `torchmetrics`, MONAI and segmentation-models-pytorch are not installed. PQ will therefore be checked against a second, independently written brute-force version and against the rules read in panopticapi's `evaluation.py`. The page will name that library without claiming it was run.

## 9. Runs

Fixed in `plan.md` before any training: three arms (skips; zeros in place of the skips; skips with cross-entropy + Dice), two learning rates each on validation, three paired final runs. 15 trainings. The context, box and query runs are dropped, and the page says nowhere that a wider view was shown to help a network. Tiling uses one finished network and no training.

### Results (24 December 2026, all on the same RTX 2060)

The pilot passed (116 s, validation mean mask IoU 0.854), so nothing in the plan was changed. Validation mean mask IoU at 0.003 / 0.01: skips 0.854 / 0.844, zeros 0.689 / 0.683, mix 0.883 / 0.870. The rate 0.003 won for all three.

| Test, runs 1 to 3 | mean mask IoU | spoon | mean boundary IoU (2 px) |
|---|---|---|---|
| skips | 0.820 0.850 0.851 | 0.519 0.591 0.587 | 0.581 0.637 0.640 |
| zeros | 0.666 0.664 0.683 | 0.041 0.000 0.016 | 0.289 0.289 0.316 |
| mix | 0.863 0.888 0.886 | 0.645 0.699 0.692 | 0.643 0.707 0.697 |

Main outcomes: skips − zeros, mean boundary IoU +0.322 [0.316, 0.328]; skips − mix, spoon mask IoU −0.113 [−0.120, −0.107]. All three pairs agree in sign for every score. The interval covers the choice of test scenes only. Run 1 read as connected pieces: PQ 0.330 (SQ 0.801, RQ 0.402), true maps 0.801. Tiles: without a margin 0.69% of pixels change and mean mask IoU near a seam falls from 0.845 to 0.722; margin 16 gives 0.843.

## 10. Claims and sources

All read 23 December 2026. "Passages" means the relevant parts of the paper's text were searched and read, not the whole paper.

| Claim on the page | Source | Read |
|---|---|---|
| Pixel accuracy, mean accuracy, mean IoU as reported; combining finer layers took a PASCAL subset from 59.4 to 62.4 to 62.7 mean IoU; mean IoU is a poor measure of fine detail | FCN, arXiv 1411.4038 | passages, Appendix A |
| Contracting and expanding paths, copied features, unpadded sizes, overlapping tiles with mirrored borders, extra weight between touching cells (w₀ = 10, σ ≈ 5) | U-Net, 1505.04597 | passages |
| Uneven overlap when the kernel size is not a multiple of the stride; resize then convolve | Odena et al., Distill 2016 | article |
| Soft Dice for small foreground, squared denominator | V-Net, 1606.04797 | passages |
| Dice and Jaccard losses approximate each other; no weighting of cross-entropy does so; metric losses beat cross-entropy on overlap scores in five medical tasks | Bertels et al., 1911.01685 | passages |
| Dice + cross-entropy, half-overlapping patches with the centre weighted more | nnU-Net, 1809.10486 | passages |
| Under a stricter comparison many claimed gains over U-Net did not hold (3D medical benchmark) | nnU-Net Revisited, 2404.09556v2 | passages |
| Same boundary error scores differently with size; band of 2% of the diagonal for COCO; use the smaller of mask and boundary IoU; expert agreement above 0.9 at the median | Boundary IoU, 2103.16562 | passages |
| Decoder gain largest in the narrowest band around borders | DeepLabv3+, 1802.02611 | passages |
| Regular grids oversample smooth areas and undersample borders | PointRend, 1912.08193 | passages |
| Centre-line score for thin connected shapes | clDice, 2003.07311 | passages |
| 96% agreement on repeated labelling, 98% without void; a baseline from label frequency at each position | Cityscapes, 1604.01685v2 | passages |
| Single-pixel changes matter for small shapes; empty cases need a rule; overlap ignores borders | Pitfalls, 2302.01790 | HTML, first 100,000 characters |
| Pooled, per-picture and per-class averages differ; absent classes left out | 2310.19252 | HTML, first 100,000 characters |
| One sigmoid mask per class in each box; RoIAlign; at stride 16 mask AP 26.9 → 30.3; at stride 32 +7.3; with a feature pyramid +1.5 | Mask R-CNN, 1703.06870v3 | passages |
| Mask classification; the sum and largest-product readings | MaskFormer, 2107.06278v2 | passages |
| Attention limited to the previous mask; loss on 12,544 sampled points; mask weights 5 and 5, class weight 2, or 0.1 for "no object"; 100 queries by default, 200 with Swin-L for panoptic and instance; removing masked attention lost 5.9 AP, 4.8 PQ and 1.7 mean IoU | Mask2Former, 2112.01527 | passages, tables 1–5 |
| PQ, uniqueness above one half, factors, void rule; human PQ 69.7 on Cityscapes; people miss small objects more often | Panoptic Segmentation, 1801.00868 | passages |
| Edge rules: void removed from the union; answers mostly in void ignored; absent classes left out | panopticapi `evaluation.py` | the file |
| A plain vision transformer with queries: 56.0 PQ at 128 pictures/s with ViT-L against 54.4 at 32 for an adapter model with ViT-B; 5.8 PQ behind with ViT-S | EoMT, 2503.19108, and its README | passages |

**Not used:** PMT (2603.25398), not reread on the writing day; DINOv3's 63.0 mean IoU and LightlyTrain's 59.0 PQ, because neither was confirmed at its source.

**Care needed:** the EoMT pair compares *different* backbones and will be printed only with that said. Mask R-CNN's stride-16 and stride-32 gains come from different setups. Speeds depend on each paper's hardware.

### Current practice, December 2026 (section 12)

Three short choices, each dated and tied to a source above:

1. Few pictures, class map wanted: a well-tuned U-Net-style model is still a serious baseline.
2. Objects or both, general photographs: query models on a pretrained transformer; EoMT reports that large pretrained backbones need fewer extra parts, and that small ones still lose.
3. No fixed class list, or an outline from a click: SAM (planned lesson).

Stage 2 must search again on the day of writing and check licences on the source pages before recommending any weights.

### Coverage against standard treatments

- **Dive into Deep Learning 20.9 and 20.11:** task, dataset, crop with labels, fully convolutional network, bilinear start for transposed convolution. All covered or linked.
- **Foundations of Computer Vision, chapter 50 (50.5, 50.6):** class and instance segmentation, limits of pixel accuracy. Covered.
- Both leave out panoptic quality, boundary scores, Dice loss and tiling; this lesson adds them.

## 11. Likely stumbling points

| Belief | Answer on the page |
|---|---|
| 92% of pixels right means a good map | Answer B misses the spoon and beats A on accuracy |
| Instance is semantic plus a post-processing step | connected pieces join touching plates and split a plate under a spoon |
| Skips give the network more capacity | run B's control has the same parameters; the trace shows position being carried |
| Class numbers can be resized like colours | the join invents cloth and plate |
| Dice fixes imbalance | it changes what is asked for; empty classes and probabilities pay |
| Dice and IoU always rank models alike | true for one mask, not after averaging |
| A panoptic score of 0 means nothing overlapped | the spoon overlaps at 0.375 |
| A missing class scores 0, or 1 | it depends on the rule: left out if absent from both, 0 if only answered |
| An ignored pixel counts as background | it leaves both the loss and the score |
| Tiles need overlap only to look smooth | the margin replaces neighbours the network could not see |
| Boundary IoU replaces IoU | an object emptied down to its band still scores 1; use both |

## 12. Practice (tasks only)

1. Six jobs: choose class map, object masks or both. Two have more than one defensible answer; say what would decide it.
2. A new 5 × 6 grid: IoU, Dice, per-class average, and one absent class under two rules.
3. Two reports with equal mean IoU and different per-class rows: which serves a table-wiping machine?
4. A changed trace: a glint and a spoon handle swap sides, and the coarse row does not change. Predict the result with and without the skip.
5. Find the fault: a training script resizes class maps with the default bilinear call. Say what the reader would see, then repair it.
6. PQ on a new grid with a split object, a joined pair and an ignored area.
7. Decide between two losses for a class covering 0.2% of pixels when the probabilities will also be read.
8. Plan tiles for a 2,000 × 3,000 picture from a given receptive field and total shrink.
9. Transfer: overlapping leaves. Choose a method, a score and a rule for unclear edges, and name one failure the score would hide.

## 13. Terms and symbols introduced

- **Terms:** class map (semantic segmentation), object mask (instance segmentation), both together (panoptic segmentation); stuff and things, each explained at first use; mask; mask IoU; Dice; mean IoU; encoder, decoder, skip connection; soft Dice; boundary IoU; RoIAlign; mask cost; masked attention; segmentation quality, recognition quality, panoptic quality; margin.
- **Symbols:** J for IoU, D for Dice, in the one formula that relates them; p for a pixel's probability of the class; d for the band width in boundary IoU; SQ, RQ, PQ.
- **From the shared terms file:** (x, y) edge coordinates, arrays [row, column], [N, C, H, W], stride, box [x₁, y₁, x₂, y₂], box IoU, object query, C_ij, ignore ID 255, score limit and IoU limit, rows true and columns answered in the confusion matrix.
- **Clash to avoid:** D is also used for data in places and d for dimensions; both are defined beside their single use.

## 14. Endings

- **Published, link:** Digital Images (anchors `#4-where-is-a-pixel-edge-and-index-coordinates` and `#when-a-move-shrinks-average-first`), Convolution, Residual Connections, Depthwise & Dilated, Loss Functions, Evaluation Metrics, Imbalanced Learning, Data Annotation, Hypothesis Testing.
- **In the manifest today but still being built:** Object Detection. Link without an anchor.
- **Not in the manifest today, so "(planned)":** Image Classification, Super-Resolution. Check SAM, Medical Imaging, Few-Shot Detection & Segmentation and all of the above again when writing.
- No wording about lesson order.

## 15. Notes for the reviewer

1. Scores come before models (section 2 before section 3).
2. Section 8 repeats one-to-one matching in about four sentences and links to Object Detection.
3. The coarse row of the skip trace is given by hand; halving by maximum cannot supply it, and the page says that the weights are chosen by hand.
4. The coffee photograph is the only real picture. It illustrates and measures nothing about a method.

## 16. Design review items and what was done

| # | Item | Done |
|---|---|---|
| 1 | At most 15 trainings | `plan.md`, dated before the first run; query, box, context, weighted and Dice-only runs dropped |
| 2 | False claim about boundary IoU and holes | corrected here and on the page; recomputed: radius 5 hole 0.975 / 0.838; disc emptied to its 2-pixel band 0.154 / 1.000 |
| 3 | State the band | bands of 1, 2 and 4 pixels in `scores.py`; runs use 2; the picture's own border is not an outline (the paper's code pads with zeros, so there it is) |
| 4 | Lighten section 2 | order flip, pooling and empty classes moved to the section on edges and averages |
| 5 | One averaging rule | pixels per class over the whole set, then the mean over classes; stated once in section 2, the difference from detection in the section on panoptic quality |
| 6 | Name the Dice denominator | sum of p shown, p squared contrasted with its own numbers; batch sums stated |
| 7 | Do not compare losses by size | separate scales, ratio within one loss only |
| 8 | Balance the loss evidence | FCN's remark on balancing set beside V-Net, Bertels and nnU-Net |
| 9 | Boundary IoU out of lab A | done |
| 10 | Joined plate explains the strict one half; mean PQ | done, with the no-overlap condition |
| 11 | Rounding and the extra cell | separated; at most half a cell from rounding, the rest from the included last cell |
| 12 | Connected pieces | recomputed on the final generator, see below |
| 13 | Baselines | `giveaways.py`, on the test scenes, with the colour-against-middle-and-border cue |

**Evidence where a review figure was replaced.** Item 12 asked for 0.799, 0.902, 0.784 and 0.601. These came from the design draft of the generator and pooled the three classes. The final generator has a smallest visible area and slightly different odds, and the page averages PQ over classes everywhere. Recomputed on 60 scenes per setting (seed 21), mean over cup, plate and spoon: 0.894, 0.820 and 0.632 when none, half or all objects are placed beside another. The trend and the conclusion are the review's; the page prints the recomputed numbers, with their settings.
