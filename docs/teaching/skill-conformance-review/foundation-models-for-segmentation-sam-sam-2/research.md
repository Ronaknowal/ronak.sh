# Foundation Models for Segmentation (SAM, SAM 2): design

Stage 1 (design), 24 December 2026. Topic id `foundation-models-for-segmentation-sam-sam-2`, level advanced, planned short name `promptable-segmentation`, port 7366, build directory `dist-sam`.

The inventory marks the topic "individual design required". It has no blueprint, no destination note and no recorded prerequisites, so this plan is the author's draft. The title stays as it is. The unassigned inbox holds one closed item (bit manipulation), which has nothing to do with this topic.

## 1. What the reader can do afterwards

1. Choose a prompt for a job (click, box, earlier mask, words) and say what it leaves open.
2. List the masks that one click could mean, and work out what a single answer can score when nobody says which was meant.
3. Follow a picture and a click through the model, and say which part runs once and which part runs per click.
4. Explain "train only the closest of three", and what the model's own score for a mask does and does not estimate.
5. Read a "one click" result: one truth or several, own pick or best of three, where the click was placed.
6. Trace how a model helps to make its own training masks, and say what its filters cannot notice.
7. Say which frames a video memory should keep when an object turns, hides or has a twin.
8. Choose among current models with licence, data and known weaknesses in view.

**Time:** about 75 minutes to read, plus programs and practice; to be re-estimated from the finished page.

**First-pass route:** sections 1, 2, 3, 5 and 7. Sections 4, 6 and 8 are the fuller route. The unmarked parts must be read alone in stage 2 to check that every term is explained in them.

### Overlap decisions

| Subject | Owner | What this lesson does |
|---|---|---|
| Mask, class map, mask IoU, Dice (score and loss), boundary IoU, masks from queries, shrinking and thin parts | Semantic, Instance & Panoptic Segmentation | One reminder of mask IoU, then links without anchors. "A query's vector is compared with every pixel" is recalled in one sentence; here the vector depends on the *click* |
| Box, box IoU, NMS, one-to-one matching | Object Detection | Used by name in section 6 |
| Edge and index coordinates | Digital Images | One sentence and a link. Its section 4 is accepted; the anchor is in the terms file |
| Splitting by source, validation and test | Image Classification | Followed, not explained |
| Attention, cross-attention | Self-Attention & Multi-Head Attention | Used in sections 3 and 7, with a small numeric read-out |
| Patches, image transformers, resizing position codes | Vision Transformers | One sentence and a link: SAM's image encoder is a ViT |
| Teacher labels, confirmation of own mistakes | Semi-Supervised Learning (Label Propagation, Self-Training, Co-Training) | Its section on self-training teaches the general idea well. Section 6 adds only what is special to masks: people in the loop, the grid of clicks, the stability filter |
| How people label and agree | Data Annotation & Labeling; Active Learning | Links |
| Attention over the frames of a clip, making clips | Video Generation | Read. It uses memory to *make* the next frames; here a memory answers "where is the thing you pointed at?". One contrast sentence |
| Following a point; occlusion; round trip | Optical Flow & Video Understanding | It already points here for whole objects. "Hidden" is used in its sense |
| Pictures and words | CLIP | Link where word prompts are mentioned |
| Clinical use of promptable models | Medical Imaging (planned) | One pointer, no clinical claim |

Nothing above needs to change in another lesson for this one to work. Links they should gain: section 12.

### Prerequisites (exact catalogue titles)

- Semantic, Instance & Panoptic Segmentation
- Self-Attention & Multi-Head Attention
- Digital Images, Sampling, Color & Geometric Transforms
- Vision Transformers: ViT, DeiT, Swin & DINOv2 (helpful)
- Object Detection (YOLO, DETR, RT-DETR) (helpful, for section 6)

All five are in the manifest today. Segmentation is still being built: link without anchors.

## 2. Running example

**The café again, from above.** Segmentation's machine clears tables. Here a person looks at its camera picture and clicks on the coffee in a cup. Did they mean the patch of foam, the coffee, or the cup? Each is a sensible thing to point at, and the click does not say.

**The hand cup** (10 × 10 pixels, sections 2, 4 and 5): foam 4 pixels, coffee with its foam 16, whole cup with its handle 40. The three masks lie inside one another.

**Written rule for "valid":** a mask is on the list if it is the whole object under the click, or a painted part of it together with everything inside that part. The page says openly that a person could want something else (the china without the coffee; all cups), and that such wishes count as misses here.

**The drawn scenes** (sections 3, 5 and 6): 64 × 64, two to four objects. Cups with one, two or three nested levels, plates and spoons (one level each). Half are *plain* (flat colours, slight noise), half *patterned* (stripes and a brightness slope on table and objects). The two halves are always reported apart.

**The drawn clips** (section 7): one cup crossing a table; four kinds, described in section 6.4 of this file.

All pictures are drawn by our program, and the page says so. No photograph is used and no person appears. No picture on the page is an output of SAM, and one plain sentence near the first drawing says that too.

## 3. Concept ladder

| # | Section title | Main idea | Needs | Leaves the question |
|---|---|---|---|---|
| 1 | An outline on request | The job is no longer "label everything" but "outline what I point at", for things no class list names. Click (wanted / not wanted), box, earlier mask, words. Old tools do this too: grow a region from the click, fill the box, GrabCut. They set the bar | mask, mask IoU | The click on the coffee: which outline is right? |
| 2 | One click, several right answers | A list of valid masks instead of one truth. If the wish is unknown, even perfect outlines miss it often. One answer must be a compromise; several answers keep the meanings apart | section 1 | What kind of model can give several masks at once, quickly? |
| 3 | Look once, answer many clicks | Heavy picture encoder once; light click-and-mask part per prompt. The click changes the picture's features, a mask token turns into weights, weights times features give a score per pixel | attention, sigmoid | Where do the clicks for training come from, and which of three masks gets corrected? |
| 4 | Learning from pretend clicks | Clicks simulated from known masks, then correction clicks. Only the closest of three masks is pushed. A separate output guesses each mask's IoU | sections 2, 3 | Does it work, and how do you measure it when several answers are right? |
| 5 | Score the choice, not only the masks | Three questions, three scores: valid? wanted? was the wanted one among the three? "Best of three" needs the answer to be known. Our experiment, by place and picture kind first | all above | Small models learn from exact drawings. Who outlines a billion things? |
| 6 | A model that helps to label its own training pictures | People draw, model speeds them up; people add what it misses; a grid of clicks and filters replace people. What the filters let through and what they never see | sections 3, 5 | A clip has hundreds of frames. Must someone click in each? |
| 7 | Follow an object through a clip | A memory of earlier frames and masks, read by attention. What to keep decides which clips fail: turning, hiding, twin. Saying "not visible" is an answer | attention, section 1 | Which of this is in today's models? |
| 8 | What is available, December 2026 | SAM, SAM 2 / 2.1, SAM 3 / 3.1 in one dated table; no names from clicks; thin parts; long hiding; licences; whose faces and places are in the data | all | — |
| 9 | Practice | eight tasks | all | — |

Order check, as a beginner: "logit", "token" and "hypernetwork" are not used before section 3 (the last not at all: "turns into weights"). "Stability" first appears in section 6. "Best of three" first appears in section 5; section 2 says "the best single answer". Lab labels follow the same rule.

Common stumbling points and where they are met:

| Belief | Answer |
|---|---|
| A clicked mask has a class | section 1, again as a limit in 8 |
| With several truths a single model must draw a blurred, useless mask | section 2: for masks inside one another, cutting the average at one half always gives one of them |
| The score says how good the outline is | sections 4 and 5: it guesses the IoU with whatever the training clicks wanted |
| Best of three is the model's accuracy | section 5 |
| A model checked by itself improves by itself | section 6 |
| More memory is always better | section 7 |
| Tracking is finding the same colours | section 7, twin |

## 4. Hand examples (computed in `hand.py`)

**The wish is unknown (section 2).** Mask IoU between the three masks: foam–coffee 4/16 = 0.25, foam–cup 4/40 = 0.10, coffee–cup 16/40 = 0.40. If the three wishes are equally common, a *perfect* mask of each scores on average:

| Answer given | wanted foam | wanted coffee | wanted cup | average |
|---|---|---|---|---|
| foam | 1 | 0.25 | 0.10 | 0.45 |
| coffee | 0.25 | 1 | 0.40 | **0.55** |
| cup | 0.10 | 0.40 | 1 | 0.50 |

So 0.55 is the most a single answer can average here, with faultless outlines. Three answers contain the wanted one every time.

- For three nested masks and equal wishes the middle one always wins. With a = foam/coffee and c = coffee/cup, both between 0 and 1, the sums are 1 + a + ac, a + 1 + c and ac + c + 1. The middle leads by c(1 − a) and a(1 − c). Marked deeper.
- For **two** nested masks and equal wishes both answers average (1 + IoU)/2: a tie. The page must not say that the larger or the smaller wins.
- Other wishes change it: with 10%, 20%, 70% the averages are 0.22, 0.505 and 0.79, and the cup wins.

**The average of the masks (section 2).** Share of wishes that include a pixel: foam 1, coffee ring 2/3, china 1/3. Cut at one half, this is exactly the coffee mask. For masks inside one another the cut always gives one of them, because the shares only fall from the inside outward. (An exact half is a tie; state the cut.) For answers that do *not* contain one another it can give a mask nobody wants: three equally common wishes that share only the clicked piece leave just that piece. Conditions stated: one share per pixel, cut at one half. It is a fact about averages, not a claim about what a trained network does.

**Weights times features (section 3).** A row of ten pixels: table, china, coffee, foam, coffee, china, table, then *another* cup's china, coffee, china. Four feature columns: china, coffee, foam, "belongs with the click". The last is 0 for the second cup.

| Mask token's weights (plus constant) | Marked pixels |
|---|---|
| 4, 4, 4, 4 (−6) | `.#####....` whole cup |
| −4, 4, 4, 4 (−6) | `..###.....` coffee with foam |
| −4, −4, 4, 4 (−6) | `...#......` foam |
| 4, 4, 4, 0 (−2) | `.#####.###` both cups |

The last row is the reason why the click must change the picture's features and not only the weights: without that column the second cup is marked as well. The weights are chosen by hand, and the page says so.

**Which output is pushed, and what the score learns (section 4).** Click on the foam, wanted: coffee. Three outputs with mask losses 0.9, 0.2, 0.7: only the second gets a mask correction. Two rules for the score exist in the authors' own code: score only the chosen output, or score all three (`supervise_all_iou`). Their published SAM 2.1 training configuration sets the second. Under that rule and equal wishes, a perfect foam mask should get about 0.45, a perfect coffee mask 0.55 and a perfect cup 0.50. A low score there does not mean a bad outline. The derivation holds for squared error, whose best guess is the mean. SAM 2.1's configuration uses absolute error, whose best guess is the median: 0.25, 0.40 and 0.40 here. The page states the loss each time. **Our program uses squared error.**

**Stability (section 6).** Nine pixels with scores 3, 2.5, 2, 1.6, 0.6, 0.3, −0.4, −2, −3. Above 1: 4 pixels. Above −1: 7. Stability 4/7 = 0.57, far below SAM's limit of 0.95.

**A grid of clicks (section 6).** SAM lays 32 × 32 clicks. On a 1024-pixel picture they are 32 pixels apart, so a mask of area a holds a/1024 of them on average over all positions of the grid. A handle of 4 × 40 pixels: 0.16. A plate of radius 100: about 31. That is why the authors also run zoomed-in crops.

**Labour (section 6).** 1.1 billion masks at the 14 seconds that a person needed with the model's help would be about 4.3 million hours, over 2,000 working years of 2,000 hours. Our arithmetic, from two published figures. The 10.2 million masks of the first two stages are 0.9% of 1.1 billion.

**Reading a memory (section 7).** Three stored places with keys (2, 0) cup, (0, 2) table, (1, 1) edge; mask values 1, 0, 0. A new place that looks like the cup, query (2, 0), gives shares 0.867, 0.016, 0.117 and reads 0.87. One that looks like the table reads 0.02. A twin cup has the same query, so it also reads 0.87: looks alone cannot tell twins apart. Mention that attention is usually divided by the square root of the key length; here it is left out, and said so.

**Memory size (section 7).** 64 × 64 places, 64 numbers each, 7 frames: 28,672 places and 1,835,008 numbers. Follows from the paper's sizes and the code's default of 7 (the clicked frame and 6 recent ones).

## 5. Drawings

1. **Three meanings of one click**: the drawn cup with the click, then foam, coffee, cup. Opens section 2.
2. **Four prompts on one table**: click, click with a "not this" click, box, rough mask, each with an outline it could stand for. Section 1.
3. **Growing a region** at three tolerances on a plain and on a patterned cup. Section 1.
4. **The 10 × 10 cup** with pixel shares 1, 2/3, 1/3 and the cut at one half. Section 2.
5. **The whole model**, drawn to scale as grids and slabs: picture → encoder → grid of features (kept); click → token; both exchange information; three masks and three scores. The kept part and the per-click part have different grounds. This is the field's canonical picture. Section 3.
6. **The ten-pixel row**: features as four strips, weights, scores, marked pixels, with the second cup. Section 3.
7. **Only the closest is corrected**: three candidate masks, the wanted one, losses. Section 4.
8. **A correction round**: first answer, largest wrong region, new click in it, second answer. Section 4 (our model, development picture).
9. **Results by place**, plain and patterned side by side: dots per training run, baselines, and the ceiling for one perfect answer. Section 5.
10. **Three stages of labelling**: who draws, who checks, how many masks per stage, on a log scale. Section 6.
11. **What the grid finds**: one patterned scene, grid of clicks, kept, dropped by score, dropped by stability, never found. Section 6.
12. **A clip with its memory**: frames as a film strip, stored frames below, arrows from one new place to the stored places it reads. Section 7.
13. **Four clips, four failures**: strips of slide, turn, hide, twin with the outline of three methods. Section 7.

Colours: black, charcoal, amber, plus blue and coral; no green in drawings or scenes (the generator's colour rule must be tightened, see 6.1). Foam, coffee and cup keep one hue each through sections 2 to 5, and also differ by line style. Labels are few and short; long notes go into the caption.

## 6. Experiments, with fixed settings

Nothing has been trained. Everything below is fixed here and goes into a dated `plan.md` before the first run.

### 6.1 Pictures and giveaways

Draft generator `cups.py`. Design seeds 901 and 902 (50 and 60 pictures) are spent and will not be used again. The sheet has been looked at.

| Check | Result on the design pictures | Meaning |
|---|---|---|
| Wanted mask from click position and areas, three valid answers | 0.263 right, guessing 0.333, 38 clicks | no sign of a leak; small sample |
| Number of levels in a cup from its area, place and china colour | 0.467 right, guessing 0.333, 150 cups | possible weak cue; repeat with 1,000 cups. Levels are visible in the picture anyway, so this is not a leak of the wish |
| Blind discs: best single radius (13) / best three radii (8, 13, 19) | wanted 0.369 / 0.425 | three blind tries gain 0.056 without looking at the picture |

- **The click must not reveal the wish.** SAM's evaluation puts the first click at the point of the *true mask* farthest from its edge. With nested masks that place depends on the wish. Here the pixel is drawn first, uniformly inside a visible part, and the wish is drawn afterwards, uniformly from the valid list.
- Still to fix before freezing: no greens; every part at least 12 visible pixels, otherwise the picture is drawn again; repeat all checks on 1,000 pictures; score area, position and mean colour alone as cues.

### 6.2 Simple methods, given the same care

| Prompt | Simple method | Chosen on tuning pictures |
|---|---|---|
| click | grow a region of similar colour from the click, fill its holes | tolerance (fine grid whose best value is not at an end), smoothing, RGB or Lab |
| click, three answers | the same at three tolerances | the best three together |
| click, blind | disc; three discs | radius; three radii |
| corrections | add or remove the region grown from each new click | same tolerance |
| box | fill the box; the largest ellipse in it; GrabCut started with the box | iterations and margin for GrabCut |
| single answer, ceiling | the true mask with the best average IoU over the valid list | nothing; needs the truth, called "perfect outlines, wish unknown" |

Design figures (60 pictures, 233 clicks, chosen on 50 others, no training):

| Pictures | Grown region: closest valid | Grown region: wanted | Three grown regions, best | Perfect outlines, one pick: wanted |
|---|---|---|---|---|
| plain | 0.860 | 0.749 | 0.835 | 0.894 |
| patterned | 0.581 | 0.531 | 0.702 | 0.900 |
| all | 0.726 | 0.644 | 0.771 | 0.897 |

On plain coffee and foam the grown region is nearly perfect (0.98). A first grid of tolerances ended at 75 and the best value lay at its end, so it was widened to 150; 70 won. With the wider grid the three-try score rose from 0.738 to 0.771. The page tells this only if the final tuning repeats it.

Boxes, first 150 of those clicks: GrabCut 0.86 to 0.99 on everything but patterned spoons (0.46). The ellipse reaches 0.83 to 0.97 on round things and 0.21 to 0.24 on spoons. **GrabCut may well beat our network for boxes**, and the page will then say so.

### 6.3 The small promptable model: 8 trainings

**Network** (same for both arms, about 0.3 to 0.5 million numbers): convolutional encoder 64 → 32 → 16 → 8 and back to a 16 × 16 grid of 64 features, with a 32 × 32 copy kept for thin parts; click, "not this" click and box corners as Fourier codes plus a learned vector per kind; one score token and four mask tokens; two rounds in which tokens read the picture and the picture reads the tokens; masks at 32 × 32, grown to 64 × 64 by bilinear interpolation. It copies SAM's plan, not its size. SAM 2 has fine-grid copies too; the first SAM does not.

| Arm | First click | Box, or more than one click |
|---|---|---|
| `one` | one mask, trained towards the wish drawn for that click | the same single mask |
| `three` | three masks; only the one with the lowest combined loss is corrected | a separate single mask, as in SAM |

Both arms see the same pictures, clicks and wishes in the same order. Loss: 20 × focal + Dice (sum of p below the line) + squared error of the score, on all outputs shown. First prompt: click or box with equal chance; then one correction click in the largest wrong region, with the earlier mask fed back.

- **Data:** run k trains on 4,000 pictures from seed 20 + k with starting seed k. Pilots use seed 20. Validation 300 pictures, seed 31. Test 400 pictures, seed 41, drawn after the plan is frozen and scored once. Labelling test 200 pictures, seed 51.
- **Training:** 4,000 steps, 32 pictures with 4 prompts each, AdamW, learning rate 0.001 on a one-cycle schedule, weight decay 0.01.
- **Runs:** 2 pilots (one per arm), then 3 paired final runs of both arms: **8 trainings**. If a pilot takes over 6 minutes, or its box IoU on validation is below 0.7, settings may be changed once, for both arms, and the page says so. No learning-rate search: both arms share the encoder, losses and data. This is a limit, and it will be named.
- All through `gpu.sh`, same card for all runs, checkpoints written to a temporary name and renamed. A short processor run is tested as well.

**Scores for one click.** All use mask IoU.

| Name on the page | Question | Rule |
|---|---|---|
| closest valid | Is the answer sensible? | delivered mask against the valid list, best match |
| wanted | Did the person get what they meant? | delivered mask against the wish |
| best of three | Was the wish among the answers? | best of three masks against the wish; needs the truth |
| meanings covered | Do the answers differ usefully? | for each valid mask the best of the three, averaged |

"Delivered" for `three` is the mask with the highest own score. Every table prints the single-answer ceiling, the grown region, three grown regions and three blind discs. Best of three is compared only with other sets of three.

**Order of reporting.** First by place (china, coffee, foam, plate, spoon) and picture kind, with counts; then by prompt (one click, two corrections more, box); a check whether a few pictures carry a difference; only then a total, with its mix of clicks. Test pictures are resampled 2,000 times, differences are paired, the three runs are listed.

**Main outcomes, fixed now**

1. *Wanted*, one click on coffee or foam, `three` (own pick) minus `one`.
2. *Meanings covered*, same clicks, `three` minus three grown regions.

**What the page says for each result**

| Result | Sentence |
|---|---|
| `three` and `one` tie on *wanted* | Three masks do not tell the model what you meant. The gain is that the right one is there to be picked. The hand calculation makes this the likely result |
| `three` ahead on *wanted* | Its single delivered mask is also better here. We name the place it comes from; the cause was not tested |
| `one` ahead on *wanted* | Splitting the training among three outputs, or the score's choice, cost something. Compare with the best fixed choice of output to see which of the two |
| three grown regions cover as much | On such pictures a tolerance slider does the job. Show where the network leads, if anywhere |
| one output is almost never the closest | Report how often each output was used; the "three meanings" are then really two |
| GrabCut ahead for boxes | Say it with numbers: a box plus an old colour method beats this small network here. This says nothing about SAM |
| interval includes zero, or signs differ among runs | "No difference found", with the interval |

**The model's own score.** Without further training: average score against average measured IoU, by place, and how often the own pick is the best of the three. Both score meanings from section 4 can be checked against the ideal values computed from each picture's areas.

**Labelling without people** (`label.py`, no training). `three`, run 1, on the 200 pictures: 16 × 16 clicks, filter by own score, by stability (cut moved by ±1), then remove duplicates. The score limit is set on validation so that 90% of kept masks reach IoU 0.75 with some valid mask; the stability limit is 0.95 and the box IoU limit 0.7, as in SAM's code. Reported by part: share of kept masks that are valid, share of true parts found, and the same with each filter off. Expectation from section 4: foam is dropped because its score is low even when its outline is right. If foam and spoons are found as often as plates, the page says that the filter did no harm here. The page does **not** claim that retraining on such masks helps: that is not tested here, and the authors' own ablation is quoted instead.

### 6.4 The clip experiment: no training

`follow.py`. Clips of 16 frames, 64 × 64, the mask of the first frame given. Four kinds: **slide** (moves), **turn** (handle turns, light fades), **hide** (passes behind a tray, fully hidden for about 4 frames, comes back), **twin** (an equal cup moves the other way, close by). Features are fixed: colour averaged over a small and a larger neighbourhood, on a 32 × 32 grid. This is a matcher with a memory, not SAM 2: no learned features, no learned memory, no object pointer.

| Method | What it keeps |
|---|---|
| copy | the first mask, never moved |
| cut-out | the first cup's pixels, moved to the best match; "not visible" above a mismatch limit |
| first | frame 1 with its given mask |
| last | the frame just answered |
| first + last 6 | SAM 2's default arrangement |

The three memories are run with and without a penalty for distance. Settings (sharpness, distance weight, mismatch limit, whether empty frames are stored) are chosen once per method on 12 tuning clips per kind (seed 61); test 25 clips per kind (seed 71), scored once.

**Scores:** mask IoU on frames where the cup is visible; separately the share of hidden frames answered with an empty mask; and the last three frames. The benchmark code for DAVIS counts "empty and rightly so" as 1, so a method that loses the cup for good collects full marks while it is hidden. The two are kept apart for that reason.

**Design pilot** (two clips per kind, seed 903, untuned settings, single frames read off; far too few for a result):

| Clip | What happened |
|---|---|
| turn | *first* breaks down after 4 to 6 frames; *last* and *first + last 6* end one clip at 0.92 and 0.91 and the other at 0.52 and 0.40; *cut-out* holds about 0.8 in one and loses the other |
| hide | with the distance penalty no memory finds the cup again; *first* without it does (0.74 and 0.93 in the last frame); *cut-out* is poor on both sides of the tray |
| twin | *cut-out* is best (0.88 to 0.99) until it fails in the last two frames of one clip; *first* without distance marks both cups (about 0.4); all memories with distance drift |

So no memory rule wins everywhere, and a plain cut-out beats every memory on twins. Both facts stay on the page if the test repeats them. If one rule wins all four kinds, the page says that these clips do not show the trade-off, and the argument rests on the hand example.
Two faults of the pilot to repair: the cup stayed hidden for 7 or 8 of 14 frames, and it was partly covered already near the start.

### 6.5 What was not run, and why

- No small "SAM 2" is trained: learned memory at this size would teach little beyond the matcher and would need several more trainings.
- No retraining on the model's own masks (two arms with three runs each would double the budget).
- Transformers 5.5.4 has the classes for SAM, SAM 2 and SAM 3, but no weights are here. A tiny `SamModel` with random numbers would show shapes only. My first try did not finish within 30 seconds on the busy computer; it is therefore **not** confirmed. Stage 2 repeats it. Its masks are never drawn.

## 7. Labs

| Lab | Question | Live calculation | Controls | Null case |
|---|---|---|---|---|
| A. What was meant? (section 2) | How well can one answer do when the wish is unknown? | pixel shares, the cut at one half, average IoU of each answer, on the 10 × 10 cup | click on the cup (foam, coffee or china); share of wishes for the whole cup | a click on the china has one valid answer: every rule gives 1 |
| B. Click and see (section 5) | Which masks does our small model offer, and would it pick yours? | the trained decoder runs in the page on six saved development pictures; the picture part is precomputed, as in the real model | place a click; "wanted / not wanted" for further clicks; which meaning you had in mind | a plate has one meaning: the three masks nearly agree, or the page says how they differ |
| C. What should be remembered? (section 7) | Which stored frames keep the outline on the cup? | saved results of `follow.py` on four development clips | clip; memory rule; frame | on the slide clip with little change the rules nearly agree |

Lab B's JavaScript is compared with PyTorch on every lab picture and several hundred clicks. Keyboard: arrow keys move the click. Lab C says that its results are recorded. The outlines of the grown region can be shown in B only if this does not need a fourth control; otherwise they stay in the figure. No prediction gates.

## 8. Programs

`public/learn-code/promptable-segmentation/`. Times are guesses until measured.

| File | Does | From scratch | Library route | Time |
|---|---|---|---|---|
| `cups.py` | pictures, parts, valid lists | nesting rule, clicks | OpenCV fills | seconds |
| `meanings.py` | hand cup, averages, ceiling | all | NumPy | seconds |
| `simple.py` | grown region, discs, box, ellipse, GrabCut | region growing with a queue | OpenCV `floodFill`, `grabCut` | under a minute |
| `promptable.py` | the network, simulated clicks, both arms | token exchange, closest-of-three loss, score loss | PyTorch layers | minutes on the card; short version on a processor |
| `score.py` | the four scores, by place, with intervals | all | — | a minute |
| `label.py` | grid, stability, duplicates | filters | torchvision `nms` as check | a minute |
| `follow.py` | clips, matcher, memory rules | attention read-out, bank | PyTorch attention as check | a minute or two |
| `use_sam2.py` | the authors' calls for a click, several masks and a clip | — | transformers `Sam2Model`; labelled **not run, needs weights** | — |

Coordinates: our clicks and boxes are edge coordinates (x, y). SAM's code adds 0.5 to the coordinates it is given, clicks and box corners alike, so it reads them as pixel indices. One sentence and the conversion, with the link to Digital Images. The library file converts once at its border.

## 9. Sources and claims

All opened on 24 December 2026 through a page reader that answers questions about the page text. I did not see the pages as laid out. **Every number that reaches the lesson must be checked again against its table heading in stage 2.**

| Claim | Source | Note |
|---|---|---|
| The task: a valid mask for any prompt, sensible for at least one possible object | SAM, arXiv 2304.02643, section 2 | |
| Three masks (whole, part, subpart); only the lowest loss is corrected; a head estimates IoU; one separate mask, only when there is more than one prompt, never for a single prompt such as one box; focal to Dice 20:1; first prompt click or box with equal chance; 11 rounds per mask | same, section 3, appendix A | |
| Encoder ViT-H/16, 1024 × 1024 in, 64 × 64 out, 256 channels; prompt and mask part about 50 ms on a processor in a browser once the picture is encoded | same | never "SAM takes 50 ms" |
| Three stages: 4.3 M masks on 120 k pictures (34 s down to 14 s per mask, 6 retrainings); 5.9 M more on 180 k; 1.1 B on 11 M pictures; 99.1% of the released masks automatic | same, sections 4, 5 | |
| 94% of automatic masks have over 90% IoU with a professionally corrected version (500 pictures, about 50 k masks) | same, section 5 | corrected *starting from* the automatic mask; it does not count missed objects |
| Automatic masks only: about 0.5 mIoU below using all; 1 M pictures about as good as 11 M | same, section 7.6 | |
| One click, 23 data sets: ahead of RITM on 16; with the best of three chosen by the truth, on all 23; people rated SAM's masks 7 to 9 of 10 | same, section 7.1 | central example for section 5. The first click is at the centre of the true mask |
| Segmenting people, one click: intervals overlap for perceived gender and skin tone; for clothing a gap by perceived gender at one click, closed at three; regions: Africa 2.8% of pictures, low-income countries 0.9% | same, section 6, appendix C | |
| Limits: misses fine structure, invents small detached pieces, unclear how to get class maps from prompts | same, section 8 | |
| Defaults: 32 clicks a side, 0.88, 0.95, ±1.0, 0.7 | `automatic_mask_generator.py` | |
| Token layout, weights times upscaled features, which mask is returned | `mask_decoder.py`; the same logic read in transformers 5.5.4 `modeling_sam.py` | |
| Coordinates plus 0.5; codes for wanted, not wanted, corners | `prompt_encoder.py` | |
| Advice to ask for several masks for one click and one for several | `predictor.py` | |
| Lowest combined loss; score on the chosen or all outputs; losses off when the object is absent, visibility score always trained | SAM 2 `loss_fns.py`; `sam2.1_hiera_b+_MOSE_finetune.yaml` | SAM 1's training code was not found |
| Memory: 6 recent frames and the clicked ones, object pointers, time marked for recent frames only, visibility score, learned mark for hidden frames | SAM 2, arXiv 2408.00714, section 4, D.1; `sam2_base.py` (`num_maskmem=7`) | memories are stored for hidden frames too |
| In video several masks per frame; the one with the highest own score is carried on if no later click settles it | same, section 4 | code default differs: several masks while tracking are off in `sam2_base.py` and on in the 2.1 configuration |
| Labelling clips: 37.8, 7.4, 4.5 s per frame | same, table 1 | |
| SA-V: 50.9 k clips, 642.6 k masklets, 47 countries; 42.5% of hand-made masklets disappear at least once | same, section 5.2, appendix H | exact meaning of the rate to be reread |
| Average J&F over 17 data sets, one click 64.7 against 56.7 and 56.9 for SAM plus a tracker | same, table 4 | |
| Single pictures: 1-click mIoU 58.1 (SAM) and 61.9 (SAM 2); 130.1 against 21.7 pictures/s | same, table 5 | the text says 61.4: print the table's value and name the table, or leave it out |
| Fails across cuts, in crowds, after long hiding, on thin fast parts, with twins; objects handled separately | same, appendix C | |
| One click on people: male 81.9, female 75.1 J&F; with three clicks 95.1 and 94.1; part of the gap from body parts being outlined | same, table 13 | a fine case of section 2 |
| Consent forms from people filming, faces blurred, CC BY 4.0 | same, appendix H; SA-V page | |
| SA-1B: research licence, faces and plates de-identified, no class labels | SA-1B page; the repository README | licence text itself not read |
| SAM, SAM 2 and 2.1 code and weights: Apache 2.0. SAM 2.1 dated 30 September 2024 | the two repositories | |
| Storing past frames with masks and reading them by matching came earlier | STM, arXiv 1904.00607 | abstract only |
| SAM's outlines fall short on intricate structures | HQ-SAM, arXiv 2306.01567 | abstract only |
| SAM 2 falls from 76.4 to 50.9 on a harder video set | MOSEv2, arXiv 2508.05630 | abstract only |
| J is 1 when truth and answer are both empty; first and last frame are left out | DAVIS 2017 `metrics.py`, `evaluation.py` | |

**Coverage check against a teaching text.** *Deep Learning with Python*, third edition, chapter 11 (read through the page reader) teaches SAM with a click, a box and several ranked masks. It leaves out training, the meaning of the scores, evaluation and video, all of which this lesson covers. The homepages of *Foundations of Computer Vision* and Szeliski's *Computer Vision* gave no section on promptable models. The Hugging Face page for SAM 2 is saved but has only been skimmed.

## 10. After SAM 2: what was found, and how much of it belongs here

| Date | Release | What is new |
|---|---|---|
| November 2025 | SAM 3 (arXiv 2511.16719; ICLR 2026) | a short noun phrase or an example box asks for *all* matching objects, in pictures and clips. A detector and a tracker share one picture encoder; the tracker keeps SAM 2's design. A separate output asks whether the thing is there at all |
| 27 March 2026 | SAM 3.1 | objects tracked together, up to 16 per pass (Meta's blog). Meta gives about 7 times the speed at 128 objects on one H100. Text-prompted video scores go up on some sets and down on others |

Nothing newer was found on Meta's research page, its SAM 3 post, the repository's commit list (maintenance up to 18 December 2026) or by search. The page will say "none found on 24 December 2026", not "none exists". SAM 3D and SAM Audio are other tasks: half a sentence.

**Decision: one row each in the table of section 8 and two paragraphs.** The title promises SAM and SAM 2, and their three ideas (prompt, several meanings, memory) are still inside SAM 3. Two facts earn their place:

- **A click has not become clearer.** On 37 data sets SAM 3 reaches 66.1 mIoU with one click, SAM 2.1 L 66.4; with five, 85.1 against 84.3 (SAM 3 paper, table 6). This fits section 2 but does not prove its cause, and the page says so.
- **Words are ambiguous too.** SAM 3's test data keep three people's answers per phrase and count the best match: section 5's question again.

Words name what to find, so "no class names" holds for clicks and boxes, not for SAM 3's phrases. State it that way.

**Licence:** SAM 3 is under Meta's own SAM License (text dated 19 November 2025), with banned uses such as military ones and a request form for the weights. Its text does not speak of commercial use directly, so the page does not either; it says "read it".

**Figures that disagree between sources; do not mix them**

- SAM 2.1 L on SA-V test: 79.5 in the repository, 78.4 in SAM 3's paper, which is also SAM 2's own figure for its large model.
- SAM 2.1 L on MOSE: 74.6 in the repository, 77.9 in SAM 3's paper.
- MOSEv2: 50.9 for SAM 2 in that set's abstract, 47.9 for SAM 2.1 L in SAM 3's paper (zero-shot).

The page quotes no gain from SAM 2.1 to SAM 3 on video unless stage 2 finds out why they differ.

## 11. Practice (tasks only)

1. **Which prompt?** · core. Four jobs from a greenhouse. For each: click, box, words or none of these, and what stays open. Two have more than one defensible answer.
2. **Another nest** · core. A button on a pocket on a coat, new areas and unequal wishes. Which single mask should be delivered, and what does it average?
3. **A leaflet's claim** · core. "Ours 0.81, theirs 0.74": one is a best of three, the other a single mask. Say what may be concluded, and ask for the missing figures.
4. **Who gets corrected?** · core. Three outputs, a wish, losses. Which mask moves, which scores move under each of the two rules, and what if one output is never the closest?
5. **The missing cables** · diagnose. An automatic run finds sockets and no cables. Three possible causes; one test for each.
6. **Three clips, one memory** · apply. A snooker ball among equals, a flag, a bus behind a bridge. Choose what to keep; trace one read-out with new numbers; name the clip where your choice fails.
7. **Refuse a bad request** · build. Write the click-to-mask function of the simple method with "not this" clicks. It must refuse empty, outside, non-numeric and contradictory clicks. Tests supplied with the solution.
8. **Label a new collection** · transfer. Plan leaves with holes, or another set of your own: the written rule for "valid", which masks people check, how missing objects are found, the measure, the licence, and what would make you stop.

Checks in stage 2: every answer searched for in words and numbers on the page, in outputs and in every lab state; tasks 2, 4 and 6 solved by brute force for ties; task 7 fed hostile input.

## 12. Terms, symbols, bridges and endings

**Terms introduced:** prompt (here: click, "not this" click, box, earlier mask, phrase; in the language lessons it is text); valid list; wanted mask, the wish; delivered mask; own score (papers: predicted IoU); closest valid; wanted score; best of three (papers: oracle); meanings covered; grown region; stability; grid of clicks; memory, stored frame; masklet (one object's masks through a clip); hidden frame; twin.

**Symbols:** none new in formulas except a and c, two area ratios, in one marked paragraph. J is mask IoU, as in Segmentation. "J&F" is explained once: mean of mask IoU and a boundary F score that is not boundary IoU. "Query, key, value" as in the attention lesson, in words, since (u, v) are index coordinates. "Score" alone is never used: "own score" or the name of a measure.

**Opening:** a plain paragraph after the route note: the person, the camera picture, the click on the coffee. **Main bridge:** Segmentation gives every pixel an answer from a fixed list; here the list is gone and a person points.

**Ending links:** Semantic, Instance & Panoptic Segmentation; Optical Flow & Video Understanding; Semi-Supervised Learning (Label Propagation, Self-Training, Co-Training); Data Annotation & Labeling; CLIP & Language-Supervised Visual Learning; Medical Imaging (Segmentation, Detection, Classification) (planned). Status to be checked again in the manifest when writing. No sentence about lesson order.

**Links others should gain when this is published:** Segmentation (sections 11 and ending) and Optical Flow (section 9) already name this lesson as "(planned)": remove the word. Semi-Supervised Learning could point to section 6.

## 13. Limits stated on the page, once each

- Our results: one small network, drawn cups, one learning rate, uniform wishes that we chose.
- Clicks and boxes give a mask, not a name.
- Thin parts: named by the authors; our spoons show it only for our model.
- Video: long hiding, cuts, twins.
- A mask makes it easy to cut a person out of a picture or follow one through a clip. Consent and law are the user's duty; blurred faces in the training data do not change that.
- Pictures from low-income countries are 0.9% of SA-1B. Test on your own places and people.

## 14. Questions for the design reviewer

1. **Eight trainings, no learning-rate search.** Is one shared rate acceptable for two arms that differ only in how one click is answered? The alternative within eight is two rates per arm and two final runs, which I think is worse.
2. **The likely tie.** The hand calculation predicts that `three` and `one` tie on *wanted*. Is an experiment whose main message may be a tie the right centre for section 5? I think it is, because *meanings covered* carries the gain.
3. **Labelling without retraining.** Is the filter test plus the authors' ablation enough for section 6? A retraining comparison would cost six more runs.
4. **Clips without a trained model.** Is a fixed-colour matcher honest enough as a stand-in for the memory idea, given that a cut-out may beat it?
5. **Valid list.** China without coffee is not on the list. Should it be? It would break the nesting, and with it the simple result of section 2.
6. **Lab B** needs the decoder in JavaScript. If that is too much, saved answers for a grid of clicks would do, without correction clicks.
7. **Nine sections.** Section 4 could be folded into 3. I kept it because the score's meaning needs its own place.
8. **SAM 3** at two paragraphs and two table rows: enough?

## 15. Files behind the numbers

Scratch, not published, in the session scratchpad under `sam2lesson/`: `cups.py`, `pilot.py` (giveaways, boxes; tolerances to 75), `pilot2.py` (tolerances to 150), `hand.py`, `video.py` and `v2.py` (clips, one kind at a time), `sheet.png`. One processor, no graphics card, no training. Three early runs were stopped at 30 seconds without a result and repeated smaller.

**Not read:** the last 7,600 characters of SAM 2's page; SAM 3's appendix after character 190,000; the full SA-1B licence; the STM, HQ-SAM and MOSEv2 papers beyond their abstracts; OpenCV's GrabCut tutorial (access refused); any figure whose values are only in a picture (SAM figures 9 and 13).

---

# Stage 2

## 16. How the 12 required changes are resolved (24 December 2026)

Sections 6, 7, 8 and 11 above are the first design. Where this part differs, this part holds.

| Change | Resolution |
|---|---|
| R1 *wanted* is built in | No main outcome. Table printed beside "the most one perfect mask can reach", by place, with the words "built in by our drawing" |
| R2 one output cut three times | New main outcome 1, no extra training. Levels chosen on validation for the clicks on coffee and foam |
| R3 three scores | closest valid (1 mask), wanted (1), best of three (3): exact averages over the valid wishes. Second set of wishes: whole object 70%, then 20% and 10% (two meanings: 70% and 30%). Sets of three are never beside single masks |
| R4 six trainings | One gpu.sh job each. Pilots are run 0 if nothing is changed after them |
| R5 simple methods | Tuned on the 300 validation tables, own setting per score, GrabCut with a fixed random seed. Loss from the 32 x 32 grid printed |
| R6 clip matcher | Position measured from the cup's center in every rule, off after "not visible"; hiding fixed at frames 6 to 9; clip widened to 96 pixels so that the cup starts in the open; the cut-out has the same cue and the same kind of tuning |
| R7 conclusions of section 7 | Only "in this matcher with fixed colors". SAM 2 from its paper |
| R8 section 6 | Short, fuller route, four-row table |
| R9 labs | B uses saved answers of `three`, run 0, four validation pictures, 16 x 16 clicks. A: the two other shares keep their ratio when the share for the whole cup moves |
| R10 route, practice | First half of section 4 unmarked; practices 3 to 6 replaced |
| R11 facts | Reread at the source or dropped (list in section 18) |
| R12 licences, faces, places | One table in section 8 |

## 17. Plan, written before any training (24 December 2026, 04:56)

**Seen so far.** No network has been trained by anybody for this lesson except 10 steps on 50 pictures on a processor, to see that the program runs. Simple methods were tried on seeds 901 and 902 with the first drawing program; clips on 903 (two per kind) with the unrepaired matcher; the reviewer ran single clips. Those seeds are not used again.

**Pictures** (`cups.py`): 64 x 64, even numbers plain, odd numbers patterned, no green hues, drawn again if a part has fewer than 12 visible pixels. Training: 4,000 pictures from seed 20 + run. Validation: 300, seed 31. Test: 400, seed 41. Labelling test: 200, seed 51. One click per visible part, uniform within the part, in training and in the test; the wish is drawn after the click, with equal chance for every valid mask.

**Network** (`promptable.py`, 482,405 numbers): convolutional encoder to 16 x 16 x 64 with a 32 x 32 copy; Fourier codes for points; 1 score token, 4 mask tokens; two rounds; masks at 32 x 32, grown to 64 x 64. Both arms are the same network. Arm `one` answers everything with output 0. Arm `three` answers a first click with outputs 1 to 3 and corrects only the closest; boxes and second clicks use output 0. So in `one` the single output gets more training than each of the three.

**Training:** 4,000 steps, 32 pictures x 4 prompts, first prompt click or box with equal chance (box corners shifted by 5% of the side, standard deviation), then one correction click at a random pixel of the larger kind of mistake with the earlier mask. 20 x focal + Dice (sum of p below) + squared error of the own score on every output shown. AdamW, one-cycle to 0.001, weight decay 0.01, gradient length at most 1. One learning rate for both arms, no search. Same pictures, clicks and wishes in the same order for both arms of a run.

**Runs:** run 0 of both arms are the pilots. Changed only if one training takes over 10 minutes or box IoU on validation is below 0.7 for either arm; then both are discarded, named on the page, and runs 1 to 3 follow. Otherwise runs 1 and 2 follow: six trainings.

**Simple methods:** `simple.py`, chosen on validation. GrabCut: rounds 1, 2, 5, 8; margin 0, 1, 2.

**Main outcomes** (test, one click, best of three with equal wishes, clicks on coffee and foam):
1. `three` minus `one` cut at three levels, each run by itself;
2. `three` minus three grown regions.

Pictures are drawn again 2,000 times for a 95% interval; the three runs are listed; no interval covers new trainings. "No difference found" if an interval includes zero in two or more runs or the signs differ. Tables by place and picture kind come before any total.

**What the page says**

| Result | Sentence |
|---|---|
| `three` ahead in all runs | Three trained outputs kept the meanings apart where cutting one output did not. Show the saved probabilities as the likely reason, call it a reason only if they are near 0 and 1 |
| no difference, or the cuts ahead | For parts inside one another, one output cut three times did as well here. The three outputs are then good for answers that do not lie inside one another, for a score per mask, and for not needing levels chosen on labelled pictures; the first of these is an argument, not a result |
| grown regions ahead | In the running text: on these pictures an old method did better than our network, with the place |
| one output hardly ever the closest | Say how often each was used |
| *wanted* | Always with the ceiling and the words "built in by our drawing" |

**Second measures:** own score against measured IoU by place; how often the own pick is the mask with the highest average IoU over the wishes; corrections and boxes (`three` and `one` against grown regions and GrabCut); labelling (`label.py`, `three` run 0; limit so that 90% of kept masks are good on 100 validation tables).

**Clips** (`follow.py`): 16 frames of 96 x 64. After one small pilot on fresh seeds the settings grid is frozen below. Tuning 12 clips per kind, seed 61; test 25 per kind, seed 71, scored once. Outcomes by kind; a rule is called better on a kind only if the paired interval excludes zero.

### Change to the plan, 24 December 2026, 06:03, before any score was computed

The pilot of `three` (run 0) needed 318 seconds for 1,000 of 4,000 steps, because the shared processor and not the graphics card set the pace. That breaks the 10-minute limit. It was stopped at about step 1,200 (last printed loss 0.319) and nothing was scored; the pilot of `one` had not started. Both are discarded. New setting for both arms: 1,500 steps with 64 pictures x 4 prompts, everything else unchanged. Runs 1, 2 and 3 of each arm follow: six trainings. Run 1 of `three` replaces "run 0" wherever the plan names it (labelling, lab, correction drawing). The limit "box IoU on validation at least 0.7" is still checked for run 1.

### Clips: pilot and frozen plan, 24 December 2026, 06:10

Pilot with the repaired matcher: 3 clips per kind for the settings (seed 905), 4 per kind to look (seed 906). Read: IoU while visible for first / last / first + last 6 / cut-out: slide .905 .876 .914 .932, turn .494 .781 .740 .668, hide .800 .677 .733 .620, twin .851 .835 .890 .934. These numbers do not go on the page as a result. Seeds 905 and 906 are spent.

Changes after it, now frozen: the best values of position weight (3), sharpness (0.001) and look limit (0.3) lay at the ends of their lists, so the lists became sharpness .0003 .001 .003 .01, position 0 .1 .3 1 3 10, look limit .03 .1 .3 (72 settings per memory rule); cut-out: position the same, limit .01 to .32 (36 settings). Tuning on 8 clips per kind, seed 61, by the mean over all frames (a hidden frame counts 1 if the answer is empty). Test: 25 clips per kind, seed 71, once. New row, fixed before the test: "the same, no position" = first + last 6 with its chosen settings and position weight 0, to test the sentence on twins.

Expected and possible readings: the pilot suggests that keeping only the first frame loses the turning cup and keeping only the last lets errors grow. If the test shows something else, the page says what the test shows.

## 18. Facts reread for stage 2 (24 December 2026, through the page reader)

**Kept, with their conditions:** SAM: masks and pictures of the three stages, 34 to 14 seconds; 94% of about 50,000 automatic masks (500 pictures) over 0.9 IoU with a version corrected starting from them; 16 of 23 sets ahead of RITM with the click at the middle, all 23 with the best of three; people's mean ratings 7 to 9; about 50 ms without the encoder; clothing 76.3 ± 1.1 and 81.0 ± 1.2 with one click, 90.7 ± 0.5 and 92.3 ± 0.4 with three; Africa 2.8%, low-income countries 0.9%. SAM 2: 50,900 clips, 47 countries; table 4 (64.7, 56.9, 56.7); table 5 (58.1, 61.9; 21.7 and 130.1 pictures a second on an A100; 58.9 when trained on SA-1B alone); table 13 (81.9, 75.1; 95.1, 94.1); failures in appendix C; consent and faces in appendix H. SAM 3: table 6 (66.1 and 66.4; 85.1 and 84.3). Abstracts of HQ-SAM and MOSEv2. SAM License of 19 November 2025. SA-V page: CC BY 4.0.

**Corrected against the design:** the clothing gap does not close at three clicks (the intervals still do not meet); 42.5% of the *manual* masklets disappear and come back; the text of SAM 2 gives 61.4 where its table 5 gives 61.9, so the page names the table.

**Dropped:** the speed factor of SAM 3.1; the 42.5% (not needed); gains from SAM 2.1 to SAM 3 on video, because the sources disagree; the share of hidden objects; the exact release day of SAM 2.1.

**Not confirmed:** the token shapes of SAM by running its code with random weights (the attempt never finished on this busy machine); `use_sam2.py` was compared with the source of transformers 5.5.4 and not run.

### Runs so far, 24 December 2026, 08:04

Run 1 of both arms: 444 and 422 seconds; box IoU on 100 validation tables 0.924 (`three`) and 0.926 (`one`), above the limit of 0.7. Nothing was changed; runs 2 and 3 are queued with the same settings. Clips: tuning and test run once, 10.5 minutes together. Giveaways (1,000 tables, seed 5): the wish from place, areas and color 0.302 against 0.333 by chance; the number of levels of a cup from area 0.319, china color 0.364, place 0.382, all together 0.358, largest class 0.346. The position of a cup says a little about its levels, too little to matter here. A perfect mask through our 32 x 32 grid keeps IoU 0.984 (china), 0.989 (plate), 0.983 (coffee), 0.938 (foam), 0.879 (spoon).

### Final results, 24 December 2026

Six trainings, runs 1 to 3 of each arm, no change after run 1. Box IoU on 100 validation tables: `three` 0.924, 0.928, 0.931; `one` 0.926, 0.928, 0.931. The test (400 tables, 1,506 clicks, seed 41) was scored once.

- **Main outcome 1**, best of three, equal wishes, coffee and foam, `three` minus `one` cut at three levels: +0.033 [0.027, 0.038], +0.036 [0.031, 0.041], +0.036 [0.031, 0.041]. Ahead in all runs, but small. By place: coffee +0.023, +0.026, +0.032; foam +0.053, +0.058, +0.046.
- **Main outcome 2**, `three` minus three grown regions: +0.177, +0.180, +0.195, every interval above 0.16.
- The plan expected near-binary probabilities as the reason if `three` led. They were not: the single output gives about 0.88 to 0.91 in the foam, 0.63 to 0.65 in the rest of the coffee and 0.31 to 0.34 in the china. The cuts work well for that reason, and the page says so. Why `three` still leads was not tested, and the page gives no cause.
- *Wanted* is printed with its ceiling. With 70% wanting the whole (rescored from the same answers, `other_wishes.py`): coffee 0.695 (`one`), 0.822 (`three`), ceiling 0.852; foam 0.504, 0.740, ceiling 0.815. The own pick of `three` is the whole cup after 97 to 99% of coffee clicks and 79 to 85% of foam clicks. `other_wishes.py` was written after the first look at the results; the 70% rescoring itself was planned (R3).
- Boxes: GrabCut beats our network in 7 of 10 cells, and the running text says so. Corrections: foam 0.16, 0.38, 0.45 (`three-1`), a grown region from the first click 0.82.
- Labelling: both filters keep 335 masks, 99% good, no coffee and no foam. The own-score limit stayed at the lowest value of its list (0.30), because the stability test alone passed the 90% rule. SAM's stability limit was taken over untuned; the page says so.

### After closure round 1, 24 December 2026

`more_prompts.py` was run again for all three pairs (test tables, same code; the rows of pair 1 came out identical). Mean IoU over plain and striped, weighted by sessions, first click / one / two corrections:

| Wish | `one` 1, 2, 3 | `three` 1, 2, 3 |
|---|---|---|
| foam | .315 .543 .642; .321 .578 .649; .305 .606 .711 | .162 .381 .450; .174 .433 .518; .166 .391 .556 |
| whole cup | .766 .904 .943; .761 .902 .951; .771 .915 .951 | .934 .893 .891; .935 .898 .876; .938 .907 .915 |
| coffee | .748 .779 .807; .764 .776 .804; .770 .792 .834 | .541 .775 .803; .547 .781 .722; .539 .792 .823 |

After two corrections `one` is ahead for foam and whole cup in every pair. No cause was tested. No interval was calculated for this second measure.

SAM's fourth output reread in appendix A: returned only for several prompts. Our network also uses it for a box; the page now says that this is a difference.
