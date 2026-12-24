# Pose Estimation & Action Recognition: research and design record

Topic id `pose-estimation-action-recognition`. Stage 1 (design) and stage 2 (build), from 24 December 2026.

## Stage 2: design review dispositions and final plan (this section supersedes the design below where they differ)

Written 24 December 2026, 04:26 (local time), before any final run. The pilots of section 8 and the reviewer's short runs on simple action models had already shown the *kind* of result to expect, so the page never says "fixed before any scoring". Nothing below had been scored when it was written; the new test seeds (103, 104, 203, 204) had not been drawn.

| # | Required change | Resolution |
| --- | --- | --- |
| 1 | One network, two losses | `PoseNet` is trained twice: map loss, or point loss through softmax and weighted average. Same layers, same number of weights, same starting weights per seed. Direct regression is described in words with row 5 |
| 2 | Squared error for the point loss | Done. Section 2 works out absolute error by hand and says it is content anywhere in the rectangle |
| 3 | Judge the covered head against the model's own answers | Triples as below; the 90% rule; the 5-pixel start condition on validation |
| 4 | Arithmetic against finding; inner map; mixed sides | Both measurements are planned below; the text labels what is arithmetic |
| 5 | Six pose trainings, no contest | Two rates at seed 0, one further seed, for each loss. Visible joints in a table without a winner |
| 6 | Noise 0 to 30%, five test levels | Done; no level is chosen by looking at a model |
| 7 | Ceilings marked as built in | Printed in the program's output and beside every action score |
| 8 | Complete giveaway tests | Listed below, run before any scoring |
| 9 | OKS details | `oks.py` tests each; the page shows one body in two poses |
| 10 | Row 13 | All three figures quoted |
| 11 | Law, dated | Points (f) and (g) with the date of the text; high-risk date only if the Act's own article is read |
| 12 | Identity claim | Data set, walking, search among known people |

### Experiment A: plan

- **Pictures:** `figures.py`. Training 20,000 (seed 101), validation 2,000 (102), test 2,000 (103), triples 1,000 bodies (104). The head is covered in a quarter of the first three sets. Arms may point anywhere (wider than in the pilot, so that the action clips are covered).
- **Triples:** one body drawn facing us, from behind, and covered; only the head differs. Kept only if the wrists are at least 20 pixels apart and neither lies under the block.
- **Training:** Adam, one-cycle schedule, 3,000 steps, batch 64, last step used, graphics card. Rates 1e-3 and 3e-3 at seed 0; the rate with the lower mean validation error on visible joints with the head visible; then seed 1. Six runs.
- **Start condition (validation):** median error of visible wrists, head visible, at most 5 pixels for both losses. Otherwise 6,000 steps once, for both. If the point loss still misses it: stop and report to the coordinator.
- **Reading:** map loss by fitted peak; point loss by its own weighted average.
- **Main measure (triples), each run apart:** a, b, c are the model's answers for "left wrist" facing us, from behind, covered. A body is usable if a and b are within 8 pixels of the right places. If fewer than 90% are usable, that run says "not accurate enough to tell". For usable bodies: t = place of c along a to b; shares with t below 0.25, 0.25 to 0.75, above 0.75; median distance of c from the line. 95% intervals resample bodies.
- **Reading of outcomes:** (i) point loss mostly 0.25 to 0.75 and map loss mostly outside: the arithmetic of section 2 is what the trained networks do here. (ii) point loss mostly at the ends: the network did not reach the lowest squared error; the page says so and that the cause was not studied. (iii) map loss often in the middle: two bumps were fused by the reading or by the map; the page shows such a map.
- **Without training:** share of the point-loss inner map within 8 pixels of a's place, of b's place, and of the midpoint, over the usable bodies; one drawing, the first usable body. For the map loss: covered figures in which all six left joints are nearer to the same side; the same count facing us as a control.
- **Table, no winner:** visible, hidden and covered cases by joint; four readings of the same maps; OKS with and without the head; the average training skeleton.
- **Scored once,** by `score_pose.py`, after the rates are chosen. Every answer is saved.

### Experiment B: plan

- **Clips:** `actions.py`, 15 frames, 8 actions, 4 clips per action and performer. Performers: 60 train (201), 20 validation (202), 40 test (203); new clips of the 60 training performers (204) only for the performer check. The clip's mean hip centre and its size are drawn independently of the action; clips are shuffled within the file.
- **Noise:** each training and validation clip has its own level, uniform from 0 to 30% of torso length. The same 1,280 test clips are scored at 0, 5, 10, 20 and 30%.
- **Models:** one frame (frame 7), any order (mean, spread and sorted values), in-order hand-made numbers (any-order numbers, last three frames minus first three, swept area). For each: support vector machine (C 1 or 10) or 300 random trees, chosen on validation. Networks: in-order (three convolutions along time, width 5, 64 channels, mean over time) and order-blind twin (width 1); Adam 1e-3, batch 64, 60 epochs, last epoch, seeds 0 to 2. Every model also sees each training clip mirrored with exchanged names.
- **Comparisons:** in-order network minus twin, and minus hand-made numbers, by pair and level; intervals resample 40 performers, for each seed apart.
- **Built-in ceilings, clean positions:** one middle frame 62.5%, any order 75%. A model whose interval lies wholly above its ceiling at 0% noise means a leak: repair, renew all seeds, report.
- **Giveaways before scoring:** mean hip centre and torso; the same in frame 0; clip length; noise level; place in the file; total movement; box size; frames 0, 7, 14 alone; same against new performers; held-hand against waving-hand angle at every frame.
- **Reading of outcomes:** if the hand-made numbers stay at or near 100% on the pairs that need order, the page says no network was needed there, and that their author also made the movements. If a network is ahead anywhere, that pair and level is named. If neither is ahead, "no difference found".

### Experiments C and D: plan

- **C.** The 1,280 clean test clips are drawn, each frame cropped by its true box and scaled as in training. Map-loss network, chosen rate, seed 0. Its joints go to the models of B. Four inputs: true joints; predicted joints; names exchanged in the whole clip; names exchanged in a random half of the frames. Both views occur in training, so a steady exchange looks like the figure from behind: expected to cost nothing. If it does cost, the page says the models lean on names.
- **D.** Pairs of figures at falling distance; shoulders to elbows by nearest distance or by exact limb direction; an upper limit for the second.

### Run log

- **24 December 2026, 06:02. Giveaway tests complete, before any scoring** (own seeds 1201 to 1204). Clips: middle frame alone 0.627 (new performers) and 0.616 (known performers), any order 0.752; both intervals contain their ceilings. Hip place and torso (clip mean) 0.120, place in the file 0.120, noise level 0.148 (chance 0.125; the level is drawn without looking at the action). Width and height of the box 0.605, all movement together 0.487: both below the one-frame ceiling. The box reaches 0.584 on waving against holding, which is fair evidence, because it covers all frames; on the pairs that need order both are at a coin (0.419 to 0.500). Waving and held hand: largest gap between the two height distributions 0.028 with 3,000 clips each. Pictures: 231 of 490 with covered head. No repair was needed.
- **First pose trainings, validation:** map loss at 1e-3, wrists median 2.09 pixels; point loss at 1e-3, 6.83, above the limit of 5. The 3e-3 runs were still waiting.
- **24 December 2026, 06:26. Start condition missed, steps doubled once.** Validation at 3,000 steps, seed 0 (mean error of visible joints; median of visible wrists): map 1e-3 3.67; 2.09. Map 3e-3 3.43; 1.84. Point 1e-3 4.37; 6.83. Point 3e-3 3.79; 5.69. Rate 3e-3 is chosen for both. The point loss misses 5 pixels, so both losses are trained with 6,000 steps at 3e-3, seeds 0 and 1: eight trainings in all instead of six. No test picture has been read.
- **24 December 2026, 08:14. Experiment B read** (test seed 203 scored once, output `actions-score.stdout.txt`). Clean: one frame 0.615, any order 0.743, hand-made 1.000, networks 0.999 to 1.000, twins 0.609 to 0.632. No leak. Pairs that need order: hand-made at least 0.994 at every level; networks no better. Wave against hold at 30% noise: networks ahead by 0.138, 0.091, 0.091, all intervals above zero; at 10% two of three intervals are above zero. **Not expected:** the twin fails on wave against hold even when clean, so its gap is evidence for order only on the last two pairs; the page says so.
- **24 December 2026, 10:45. Start condition met at 6,000 steps** (rate 3e-3, validation, wrists median): point loss 4.45 (seed 0) and 4.28 (seed 1); map loss 1.62 (seed 0). The scoring program is first tried on throw-away pictures (seeds 9103, 9104), to find mistakes in the program; the page's test pictures are then read once.
- **24 December 2026, 11:28. Trial of the scoring program** on 200 throw-away pictures and 60 bodies: no mistake found, nothing changed. It showed what to expect: map loss 88% and 90% usable bodies, answers near one end; point loss 60% and 72% usable, answers spread over all three thirds, inner map near the two places and not in the middle. By the 90% rule the point loss will probably be "not accurate enough to tell". The rule stays as written. The real test is scored next, once.
- **24 December 2026, 11:50. Experiment A scored once** (seeds 103, 104; output `score_pose.py.stdout.txt`). Visible wrists, median: map loss 1.7 and 1.8, point loss 4.5 and 4.4 pixels. Usable bodies: map 871 and 868, point 679 and 692 of 1,000: **all four runs are below the 90% rule, so the test does not decide** and the page says so. Description only: answers between 0.25 and 0.75, map 0.7% and 0.8%, point 30.2% and 26.4%. Inner map of the point loss: weight near both wrists (0.18 and 0.33; 0.16 and 0.31), none at the midpoint (0.00). This is outcome (ii) of the plan as far as the usable bodies go. All six left joints on one side: 443 and 446 of 1,000 covered, mixed 557 and 554; mixed with the head visible 320 and 316, mostly ankles (`page_checks.py`).
- **12:17. Experiment C** (`from_pictures.py`): steady exchange of names costs nothing, flicker in half of the frames is ruinous for all pairs with one active arm. The networks fall from 0.999 to 1.000 to 0.980 to 0.984 on joints found in pictures. **Test clips (seed 203) were used here a second time**, as planned, with the same trained models; no model was chosen by it.
- **14:22 and 14:29. Reruns after closure round 1**, same weights and settings, all earlier numbers equal. New printed lines: inner map by group, cost over all bodies, height at the fainter wrist, a third grouping rule. The reason given above for the flicker result ("pairs with one active arm") does not fit the output and is withdrawn. Lab A now has a seventh figure, chosen by a rule made after the results were known; the page says so.
- **Practice 7** uses its own 600 pictures (seed 105).
- **Added to the claim ledger at build time:** integral paper, section on losses: absolute error "consistently better" than squared (row 4). ST-GCN on 30 classes: frames 70.4, motion 72.8, skeleton 72.4 (row 13). AI Act read on 24 December 2026 through a page reader, consolidated text as at 27 July 2026: Article 113 gives 2 December 2027 for Annex III systems; Annex III point 4(b) lists monitoring and evaluating workers; Article 5(1)(f) and (g) unchanged (rows 20, 21). CASIA-B study: 57.49% is the average prediction over single poses, not one pose (row 19).

## 1. Blueprint and scope

**The blueprint is the author's own draft.** The catalogue marks the topic `individual-design-required`. There is no topic note.

**Title** kept. **Level** intermediate, depth core.
**Reader:** knows a picture is an array and what a convolution does, and has seen a detector's box. Has never worked with skeletons or clips.

**One-sentence question:** where is each joint in this picture, how sure can we be, and what does the way the joints move say about what is being done?

**Summary.** A pose is a list of named points. Two ways to predict one point differ most when the picture allows two answers. Joints must then be given to the right person and scored fairly for size. A clip of skeletons, or the pixels themselves, can then be given an action name, and simple baselines show how much of that needed movement at all.

**Outcomes**
1. Describe a pose as named points with a visibility flag, and tell the person's left from the picture's left.
2. Explain with two equally likely places why a squared-error point lands between them while a map keeps both.
3. Turn a map into a point in three ways and say what each loses.
4. Compute OKS by hand, and say why the same 10 pixels cost a wrist more than a hip and a small person more than a large one.
5. Choose between finding people first and finding joints first for a given scene.
6. Say, for an action, whether one frame, several frames in any order, or the order itself is needed, and choose the baseline that would expose a false success.
7. Explain what a temporal model and a graph model over joints share, and what skeletons leave out that pixels keep.
8. Decide what to measure, and when not to build the system.

**Prerequisites (exact catalogue titles, all in the manifest)**
- "Digital Images, Sampling, Color & Geometric Transforms": edge coordinates, stride, moving labels with the picture.
- "Convolution, Pooling & Receptive Fields": why the map is smaller than the picture.
- "Object Detection (YOLO, DETR, RT-DETR)": boxes and AP, for sections 6 onward.
- "Image Classification": splits by source, one test, shortcuts.

Recalled in one sentence with a link: Loss Functions; Evaluation Metrics; Message Passing & Graph Convolutions; RNNs, LSTMs & GRUs. Optical Flow, Camera Geometry and Video Generation come later in the reader order, so they are linked and never assumed.

**Visual:** drawn figure whose head is covered, with one joint's map beside it. **Interaction:** cover the head, change how the map is read. **Practice task:** audit an action report by asking which baselines it lacks; success is naming a check that could overturn it. **Review focus:** target averages, coordinate conventions, giveaways in the generated clips, limits of drawn figures, honest uses.

### Overlap decisions

| Neighbour | Already teaches it well | Decision |
| --- | --- | --- |
| Digital Images (accepted) | edge and index coordinates, resizing, mirroring must exchange left/right names, COCO joints stored as pixel indices | not retaught. One reminder sentence each, linked to its sections 4, 7 and 8 |
| Convolution (published) | stride, receptive field, transposed convolution | linked. We only say "the map has one cell per 4 pixels" |
| Object Detection (being built) | box IoU, NMS, assignment, one-to-one matching, AP and its average over levels | linked without anchors. We say only what changes: OKS takes the place of IoU |
| Image Classification (being built) | splits by source, choosing on validation, shortcut and swap tests | rules used, linked without anchors |
| Optical Flow (in final review) | motion between frames, following a point, "can it tell a clip from its reverse?", 3D convolution against stacked frames, the I3D and TimeSformer figures | those figures are not repeated. We name its reversal test in one sentence, then use the ordinary question "which action is it?" |
| Video Generation (accepted) | layouts and cost of attention over space and time | linked, not repeated |
| Message Passing & Graph Convolutions | averaging over neighbours, shared weights | one joint worked by hand on the skeleton, then linked |
| Self-Supervised Learning for Video (planned) | learning without labels | one ending link |
| Camera Geometry; Depth (planned) | distance from pictures | one sentence: 3D pose from one picture is not taught here |

No other lesson teaches joint maps, OKS or action naming. (`computer-vision-libraries`, `controllable` and `ssv` mention keypoints only in passing.)

## 2. Conventions

- Positions are (x, y) in edge coordinates. COCO files store joints as pixel indices, so half a pixel is added on reading.
- 13 joints: head centre, and left and right shoulder, elbow, wrist, hip, knee, ankle. **"Left" is the person's left**; when the figure faces us it is on the picture's right.
- Visibility flag v as in COCO: 0 not labelled, 1 labelled but hidden, 2 labelled and visible. In our drawings the hidden place is known exactly; a human annotator has to guess it.
- H_j[r, c]: the map ("heatmap") of joint j. Cell (r, c) has its centre at ((c + 0.5) x 4, (r + 0.5) x 4).
- Bump width is written out ("6 pixels wide at one standard deviation"), never as sigma, because OKS has its own sigma.
- d_j: distance in pixels between predicted and true joint. A: the person's area in square pixels. k_j: the joint's tolerance, twice the spread COCO publishes. s stays the image scale, so COCO's s is written as the square root of A.
- "Side exchange": left and right of one person traded (the literature: inversion). "Person mix-up": a joint given to somebody else (the literature: swap). The paper's words are given once.
- "Pose" always means body pose here, not a camera's position and direction.
- A clip has frames I[0] to I[14]. The joints of a clip form an array of 15 x 13 x 2.

## 3. Running example

**A stick figure**, drawn by our own program on a 96 x 96 grey picture. When it faces us, two eyes are drawn; seen from behind, none. The arms and legs have the same distribution on both sides. So the eyes are the **only** sign of which arm is the left one.

In a quarter of the pictures a grey block covers the head. Then "left wrist" honestly has two equally likely places. This gives the central question of the lesson an exact answer: no method can beat a coin, and what differs is *how* each fails.

Eight actions use the same body, in pairs chosen for the evidence they need:

| Pair | Evidence needed | Best possible with one middle frame | Any order | In order |
| --- | --- | --- | --- | --- |
| arms out; hands on hips | one frame | 100% | 100% | 100% |
| waving; holding the hand up | several frames, any order | 50% | 100% | 100% |
| squatting down; standing up | the first or last frame, or order | 50% | 50% | 100% |
| circling an arm, up on the outside; the same, down on the outside | only order | 50% | 50% | 100% |
| **all eight** | | **62.5%** | **75%** | **100%** |

These are design ceilings and do not depend on a model. Three facts make them so:
- the held hand is placed at an angle taken from the same distribution as a waving hand's angle at one moment;
- standing up is squatting down played backwards, with timing centred on the middle of 15 frames;
- the circle starts anywhere, so every single frame, and the whole set of frames, looks the same in both directions.

A one-frame model clearly above 62.5% means there is a giveaway, and the generator must be repaired **before** anything is scored. "Clearly" is fixed as: the lower end of the 95% interval is above the ceiling.

A general point for the page: if an action *goes somewhere*, its last frame tells it from its reverse. Order is needed only when the movement has no end state.

## 4. Concept ladder (reading order)

| # | Section | Route | Needs | Adds | Question leading on |
| --- | --- | --- | --- | --- | --- |
| 1 | A pose is a list of named points | short | edge coordinates | joints, limbs, the person's left, visible / hidden / not labelled | The picture is in, 26 numbers must come out. How should a network say "here"? |
| 2 | Say the point, or paint where it might be | short | 1, mean squared error | direct coordinates; one map per joint; cover the head: the average of two points is a point between them, the average of two maps is a map with two bumps | A map is not an answer yet. Where exactly is the joint? |
| 3 | From a map back to a point | short | 2, stride | highest cell; a step toward the second-highest neighbour; fitting the peak; weighted average, which brings back the in-between answer when there are two bumps | The point is 10 pixels off. Is that bad? |
| 4 | Score a joint, then a person | short | 1 | a fixed limit (PCK); then size and joint tolerance: OKS; what hidden joints do to the score | With a ruler in hand: which way works better? |
| 5 | Two small networks, joint by joint | longer | 2-4 | the experiment; joints first, then hidden heads, then the total; what larger published tests found | One figure per picture so far. What if there are five people? |
| 6 | Several people | short | detection | people first (a crop each) or joints first (then grouping); grouping by the direction of a limb, or by tags; one-stage models; AP with OKS in place of IoU | A pose freezes one moment. What is the person doing? |
| 7 | Name the action from the skeleton | short | 1, one-frame thinking | 15 x 13 x 2 array; what to subtract and what that throws away; three kinds of evidence; one-frame and any-order baselines; a filter along time; sharing along limbs | A skeleton has no cup and no kitchen. What if they matter? |
| 8 | Name the action from the pixels | longer | 7 | frames alone, frames and motion, 3D filters, attention; what each input keeps; the background as a shortcut; what published tests say about order | It works on the test. Should it be used? |
| 9 | Who it fails, and when not to watch | short | all | groups absent from the training data; small groups in fairness tests; skeletons can identify people; where the law draws lines; a table to fill in before use | practice |

Practice, further learning, references and readiness follow and are not numbered.

**Why this order.** Section 2 precedes any network because the difference is arithmetic. Scoring precedes the experiment so that nothing is reported in an undefined unit. OKS for one person is separated from AP, which only makes sense once several people have to be found. Skeletons precede pixels because the evidence can be controlled exactly there.

### Misconceptions answered directly
- The left wrist is not the wrist on the left of the picture.
- A hidden joint is not the same as an unlabelled joint.
- A map's peak height is not a probability that the joint is there.
- A finer map is not the only cure for grid error.
- "Heatmaps beat regression" is not a law: the training loss matters as much as the kind of output.
- A mean OKS of 0.8 may hide two exchanged wrists.
- Using a clip does not show that a model uses time.
- A skeleton is not anonymous.

## 5. Foundational drawings (inline, no cards)

1. **One figure, 13 names** (1): the same figure from the front and from behind; the left-side names change picture side.
2. **Two answers** (2): figure with covered head. Left column: two possible points and their average in empty space. Right column: two maps and their average with two half-height bumps. The central drawing.
3. **Four readings of one map** (3): 5 x 5 cells around a peak, true point, and the four answers; next to it a two-bump map where the weighted average falls in the gap.
4. **Equal distance, unequal cost** (4): 10 pixels at a wrist and at a hip, for a large and a small person, as tolerance circles.
5. **People first, joints first** (6): the same three-person scene along both paths.
6. **Whose elbow is it?** (6): two crossing figures; nearest elbow against limb direction, with the two pairings' totals.
7. **Three kinds of evidence** (7): the four action pairs as film strips, once in order, once shuffled, once as a single frame.
8. **A filter along time, a filter along limbs** (7): the 15 x 13 array, one elbow with its neighbours in time and on the body.
9. **What each input keeps** (8): a drawn scene as pixels, as motion arrows and as a skeleton.

Colour: black and charcoal ground, amber for the prediction, cyan for the person's left, pale violet for the right, white for truth. Left and right also differ by solid and dashed lines. No green.

## 6. Labs

No lab asks for a prediction. Every value shown comes from a saved run or from the formula on the page.

| Lab | Question | Model | Controls |
| --- | --- | --- | --- |
| A. One joint, two places (2-3) | What happens to the answer when the sign of left and right is covered? | saved maps and direct points for six test figures, each drawn with and without the block | figure; head covered or not; way of reading the map |
| B. What does this error cost? (4) | Which errors does OKS forgive? | OKS formula, computed live | which joint is moved, or a side exchange; distance; person size |
| C. What did the model need to see? (7) | Which actions survive when order, or all but one frame, is removed? | saved test scores of the three models on 16 clips | clip; input: one frame, shuffled, in order |

Lab A's six figures are chosen by a rule fixed now: the first six test pictures whose wrists are at least 20 pixels apart. Lab C uses the first two test clips of each action.

## 7. Worked numbers (computed 24 December 2026)

- **OKS.** For one joint: exp(-d^2 / (2 A k^2)); then the mean over labelled joints. Person of area 10,000. Wrist, k = 0.124, 10 pixels off: 0.722. Hip, k = 0.214, 10 pixels off: 0.897. The same wrist error on a person of area 2,500: 0.272.
- **Four joints:** wrist 10 off (0.722), elbow 6 off (0.917), hip 10 off (0.897), other wrist exchanged and 60 off (0.000). Mean 0.634: passes at level 0.50, fails at 0.75.
- **Distance at which a joint scores 0.5** (area 10,000): eye 5.9, wrist 14.6, elbow 17.0, shoulder 18.6, knee 20.5, ankle 21.0, hip 25.2 pixels.
- **Grid error.** If the true point is anywhere in a 4 x 4 pixel cell and the cell's centre is returned, the mean error is 1.53 pixels and the largest 2.83, even with a perfect map.
- **Head tolerance.** COCO has nose, eyes and ears but no head centre. We use 0.07 (its ear value) and say it is our choice. A stick figure has no meaningful outline area, so A is half the area of the box around the joints; also our choice, printed beside the result.

## 8. Pilots (24 December 2026, CPU; data and weights are not reused)

Two decisions depended on them. **The pose pilot broke the stage's five-minute limit:** its three short trainings took 824, 310 and 159 seconds on a busy machine, about 22 minutes. The action pilot stayed small. A third check (place and size, noise levels) was queued and then withdrawn; stage 2 settles it by the rules in section 9B.

**Actions: do the ceilings hold?** 60 made-up performers to train, 40 others to test, 1,280 test clips, 3% noise. Shares correct:

| Input | All | One-frame pair | Wave / hold | Squat / stand | Circles |
| --- | --- | --- | --- | --- | --- |
| Frame 7 only, support vector machine | 0.629 | 1.00 | 0.52 | 0.55 | 0.45 |
| Last frame only, same | 0.747 | 1.00 | 0.49 | 1.00 | 0.50 |
| Any order, mean and spread, random trees | 0.748 | 1.00 | 1.00 | 0.48 | 0.52 |
| All frames in order, straight-line model on raw positions | 0.723 | 0.92 | 0.53 | 1.00 | 0.45 |
| All frames in order, support vector machine | 0.881 | 1.00 | 0.54 | 1.00 | 0.98 |
| Hand-made numbers with ends and swept area | 1.000 | 1.00 | 1.00 | 1.00 | 1.00 |

- The ceilings of 62.5% and 75% hold, so the pairs do what they were built for.
- **The hand-made numbers are perfect, so no network could beat them.** The noise must be raised, by a rule that looks only at the simple model (section 9B).
- The box around the joints in frame 0 already gives 0.516. That is not a leak by itself: the box's shape describes the pose. The place-and-size test must use hip centre and torso length only, averaged over the clip. A squatting hip also moves, so frame 0's hip place carries real information.

**Poses: is the task learnable, and does the covered head separate the readings?** 5,000 training pictures, 700 steps, 800 test pictures, one seed, no tuning. A perfect map read four ways gives mean errors of 1.53 (highest cell), 0.76 (quarter step), 0.00 (fitted peak) and 0.05 pixels (weighted average).

| Model and reading | Head visible: median, all joints | Head visible: wrists | Covered head, 200 left wrists: near own / near other / near neither |
| --- | --- | --- | --- |
| Map, highest cell | 2.4 | 2.9 | 0.45 / 0.51 / 0.04 |
| Map, fitted peak | 1.7 | 2.3 | 0.45 / 0.52 / 0.03 |
| Map, weighted average | 5.2 | 9.2 | 0.01 / 0.03 / 0.95 |
| Direct, absolute error | 5.0 | 12.9 | 0.06 / 0.03 / 0.92 |
| Direct, squared error | 6.2 | 14.2 | 0.03 / 0.03 / 0.94 |

- The map model learns the task and picks a side like a coin.
- **"Near neither" does not yet show averaging for the direct model.** It misses visible wrists by 12.9 pixels too, so it may simply be inaccurate. Section 9A therefore adds two controls: the same three shares with the head visible, and *where between the two wrists* the answer falls.
- The direct model is probably undertrained at 700 steps. Nothing about which is better follows from this pilot.
- The same trained map gives 1.7 or 5.2 pixels depending only on how it is read. Our weighted average divides the raw positive map by its sum, so faint values far away pull it to the middle; the published method trains through the average. The page must say that this is our late reading, not that method.

A sheet of 24 figures and one clip of each action was looked at: figures, eyes, blocks and movements are readable.

## 9. Experiments planned for stage 2: 14 trainings

Everything below is copied into `plan.md` before the first run. Generated data: every result carries the line "drawn figures and generated movements, not people".

### A. Direct point against map (8 trainings)

| Item | Fixed value |
| --- | --- |
| Pictures | 20,000 train (seed 101), 2,000 validation (102), 2,000 test (103, drawn after all choices are saved, opened once). Every picture has its own body proportions |
| Hidden | head covered in 25% of pictures; one further block at a random joint in 35% |
| Shared body | the same five convolution layers, 96 x 96 down to 6 x 6 |
| Map model | two transposed convolutions to 24 x 24; squared error against bumps 6 pixels wide (one standard deviation) |
| Direct model | one linear layer from the 6 x 6 features to 26 numbers; mean absolute error, the usual published baseline |
| Both | loss on all 13 joints, hidden ones included; no mirroring; Adam, batch 64, 3,000 steps, one-cycle schedule; last step used; parameter counts printed |
| Same care | peak learning rate 1e-3 or 3e-3, chosen on validation with seed 0, separately for each model. Then seeds 1 and 2 |
| Reading the map | highest cell, quarter step, fitted peak, weighted average: all four reported, fitted peak named in advance as the main one |
| Simple baseline | the average training skeleton, which never looks at the picture |

**Main comparisons, named in advance**
1. *Covered heads, wrists at least 20 pixels apart.* Share of left-wrist answers within 8 pixels of the left wrist, within 8 of the right wrist, near neither; and the answer's position along the line from left wrist (0) to right wrist (1). The same numbers with the head visible stand beside them. Expected: the map model gathers near 0 and near 1; the direct model gathers near 0.5 when the head is covered and near 0 when it is not.
2. *Uncovered heads, visible joints.* Median distance, map (fitted peak) minus direct, by joint.

Then, without a verdict: hidden joints by joint; side exchanges; mean OKS. Intervals resample pictures, separately for each seed; three seeds are listed, never averaged into the interval.

**If it comes out the other way**
- *Direct model is near neither in both cases:* it is inaccurate, not averaging, and the page says only that.
- *Direct model picks a side as often as the map model:* "Squared error must answer in between; absolute error need not, since any point between two equal answers costs the same. Our network used that freedom." The arithmetic of section 2 stays true for squared error.
- *Direct model is as accurate or better on visible joints:* the page says so in the section's first sentence, adds that this is a small fixed picture with one figure, and cites the published comparison in which a better loss closed the gap.
- *No difference found* is written when an interval contains zero.
- *Weighted average is best overall:* the total is shown beside its covered-head row, where it should fail.

**Giveaway tests before training:** with covered heads, a small classifier must not tell front from back above chance (interval must include 50%); mean joint positions of left and right must mirror each other; the average skeleton's score is printed.

### B. Naming the action (6 trainings, seconds each)

| Item | Fixed value |
| --- | --- |
| Clips | 15 frames, 8 actions, 4 clips per action and performer; a performer has their own proportions and tempo. 60 performers train (201), 20 validation (202), 40 test (203, opened once). No performer is in two sets |
| Noise | joint positions disturbed in every frame. Level from 5, 10, 15, 20, 30% of torso length: the first at which the simple in-order model scores 95% or less on validation, fixed before any network is trained. If none does, 30% is used and the page says the simple model is near perfect |
| Preparation | one shift and one scale for the whole clip, from its mean hip centre and mean torso length. Shifting every frame would hide part of squatting down; the page shows this |
| One frame | frame 7 only; support vector machine or random trees, chosen on validation |
| Any order | mean and spread of each coordinate, and its sorted values; the same two model kinds, chosen on validation |
| Simple, in order | the any-order numbers plus end minus start and the area each joint's path sweeps; the same two model kinds |
| Network in order | three convolutions along time, width 5, 64 channels, then an average over time; 3 seeds |
| Its order-blind twin | the same with width 1, so each frame is handled alone before the average; 3 seeds |
| Both networks | Adam at 1e-3, batch 64, 60 epochs, last epoch used; mirroring with exchanged names for every model, simple ones included |

**Main comparisons:** (1) network in order minus its twin, on the four pairs separately; (2) network in order minus the simple in-order model. Intervals resample the 40 performers. The confusion table by action comes before the total.

**Giveaway tests:** mean hip centre and mean torso length of the clip (the interval must include 1/8, otherwise the generator is repaired); hip centre and torso length of frame 0, reported; first, middle and last frame alone; any order. Each has a ceiling in section 3.

**If it comes out the other way**
- *The simple model ties or wins:* "On clean generated movements, a person who knew what to measure did as well as the network." The network's value is then not claimed.
- *The order-blind twin passes 75%:* the generator leaks. It is repaired and all seeds are renewed; the page reports the repair.
- *The in-order network fails on the circles:* shown as a limit of this small network, with the simple model's circle score beside it as proof that the information was there.

### C. From pictures to actions (no training)

The test clips are drawn as pictures, each figure cropped by its true box (people first, with a perfect detector: said beside the result). Model A's maps give the joints; the networks of B name the action. Four inputs: true joints; predicted joints; true joints with left and right names exchanged in the whole clip; the same exchange made at random in half of the frames. Expected: a steady exchange costs little, a flickering one much. If the steady exchange costs as much, the page says the model relies on names more than on shape.

### D. Grouping (no training)

Two figures at falling distance. Shoulders and elbows are paired by smallest total distance, or by how well the line between them follows the drawn limb. The limb directions are **exact, not predicted**, so this shows the mechanism and an upper limit, nothing about a trained system.

No video model is trained. Section 8 uses exact statements and published results, and says so.

## 10. Programmes (`public/learn-code/pose-action/`, NumPy, PyTorch, scikit-learn; all run on a CPU)

| File | Shows | Expected time |
| --- | --- | --- |
| `figures.py` | draws figures, joints, flags; giveaway tests for A | under 30 s |
| `maps.py` | bump target, four readings, two-bump average by hand | under 5 s |
| `oks.py` | section 7's numbers; OKS against COCO's published formula; AP with OKS for a small case. "Follows COCO's published rule, not checked against pycocotools" | under 5 s |
| `train_pose.py` | experiment A; `--short` for a small run; ships with saved results | full runs on the graphics card through `gpu.sh`, all eight on the same device. On a busy CPU the pilot's 700 steps took up to 14 minutes, so the short mode is cut to about 200 steps and its time measured |
| `actions.py` | movements, ceilings, giveaway tests, baselines, the two networks | about 2 min |
| `group.py` | experiment D | under 10 s |

**Implementation route.** Scratch: map target, readings, OKS, one graph step. Library bridge: torchvision's `keypointrcnn_resnet50_fpn`. Its installed source was read: the picture goes in as [C, H, W]; joints come back as N x K x 3; training uses cross-entropy over the cells of one map, only for joints with v above 0; reading takes the highest cell of an enlarged map and adds half a cell. So its loss differs from ours: said on the page. For clips: `torchvision.models.video.r3d_18`, input [B, C, T, H, W]. **Weights are not on this machine**, so both snippets are shown for shapes only and labelled as not run with trained weights. Extension practice: number 7.

## 11. Data and rights

- Every figure and movement is generated by our programs. No photograph, no video, no recorded motion, no real person's proportions.
- **Real data considered and refused:** COCO keypoints, MPII, NTU RGB+D, Kinetics show identifiable people, and none is on this machine. The page says what is therefore untested: clothing, photographs, crowds, cameras that move, bodies unlike our figure (a wheelchair, a missing limb, a child), annotator disagreement.

## 12. Practice (answers live only in the answer panels and a check script)

1. **Compute** OKS for a new person with one unlabelled joint and one hidden joint, and decide at which levels the person counts as found.
2. **Read** a new one-row map with two unequal bumps in all four ways; say which answer you would pass on, and what else you would pass on with it.
3. **Correct** a mirrored training example whose joints were moved but not renamed, and explain what a network would learn from it.
4. **Choose** people first or joints first for a rowing boat filmed from the bank and for a single patient in a clinic; name the first failure you would test.
5. **Critique** a report: "91% on 20 kitchen actions, so the model understands movement." Ask for the missing baselines and say what each could show.
6. **Design** a pair of actions that differ only in order and has no end state, and a pair that only looks as if it needs order.
7. **Code:** add a "both sides possible" flag from the map and measure, on validation figures, how many covered heads it catches and how many clear ones it disturbs.
8. **Decide:** a warehouse wants to score workers' effort from skeletons, "because no faces are stored". Write the questions, the tests by group, and the case for not building it.

Values are new; none is a lab state.

## 13. Coverage against a canonical treatment

Used as the reference: Zheng et al., *Deep Learning-Based Human Pose Estimation: A Survey* (arXiv 2012.13392), contents and sections 2.1, 2.2 and 4.2 passages. No university text with an open chapter on both halves was found.

| Idea | Decision |
| --- | --- |
| Regression, heatmaps, top-down, bottom-up, PCK, OKS and AP | in |
| Hourglass, SimpleBaseline, HRNet, ViTPose | one dated sentence on what each changed; no family tree |
| Better regression losses (RLE), coordinate classes (SimCC), one-stage (RTMO) | one paragraph; they answer the reader's natural question "must it be a map?" |
| 3D pose, body meshes, hands, faces, animals | one sentence: out |
| Pose tracking through a clip | one sentence, link to Optical Flow |
| Finding when an action starts and ends in a long recording | one sentence: our clips are already cut, real recordings are not |
| Two-stream, 3D filters, SlowFast, video transformers | one table of what each reads and in what order; costs linked to Video Generation |
| Multi-stream skeleton models (bones, motion) | one sentence |

## 14. Claim ledger (accessed 24 December 2026)

| # | Claim | Source | Status |
| --- | --- | --- | --- |
| 1 | OKS formula; tolerance is twice the published spread; mean over joints with v above 0; people with no labelled joint are ignored; levels 0.50 to 0.95; at most 20 people; only medium and large sizes | COCO `cocoeval.py` (GitHub, master) | code read. The COCO evaluation web page did not load its text |
| 2 | Squared error on maps, transposed convolutions to 64 x 48, quarter step, average with the mirrored picture; 32 x 24 maps cost 2.5 AP | SimpleBaseline, arXiv 1804.06208 | method and ablation read |
| 3 | HRNet-W32 at 128 x 96: 61.2 AP with the highest cell, 66.9 with the quarter step, 68.4 with a fitted peak; also training on unrounded centres, 70.7 | DARK, arXiv 1910.06278, Tables 1 and 3 | read |
| 4 | Weighted average ("integral"): trains end to end, no grid error; loses less than the highest cell when maps shrink | arXiv 1711.08229, sections 2 and 4 | passages read |
| 5 | Same ResNet-50: direct regression 58.1 AP, with a learned error distribution 70.5 (71.3 with pretraining), heatmap 71.0; regression can also place joints outside the picture | RLE, arXiv 2107.11291, Table 1, introduction, appendix | passages read; authors' own comparison |
| 6 | Coordinates as two one-dimensional classifications, bins finer than a pixel | SimCC, arXiv 2107.03332 | introduction and method read; no figure used |
| 7 | About 75% of detected joints good in two 2016 systems; side exchanges mostly in the legs; person mix-ups in the upper body; misses rarer but cost most AP (about 15%), side exchanges about 4% | Ronchi & Perona, arXiv 1707.05388, section 3 | read. Dated: 2016 systems |
| 8 | Limb direction fields, line score, matching limb by limb on a tree; time for finding people first grows with people, the network part of joints first does not; people first was more accurate because each person gets more pixels | OpenPose, arXiv 1812.08008, sections 3 and 5 | passages read |
| 9 | Grouping by learned tags: near for one person, far for different people | Associative Embedding, arXiv 1611.05424 | read through a page reader |
| 10 | One-stage RTMO-l: 74.8 AP on COCO val, 141 pictures a second on a V100; time almost flat with people | arXiv 2312.07526 v2 | read through a page reader; makers' figures |
| 11 | RF-Keypoint (10 December 2026): predicts a mixture of bumps per joint; reports 82.4 against 82.2 AP for a much larger model | arXiv 2612.15952 | **abstract only**; one sentence on the kind of method, "as its authors report" |
| 12 | Sapiens2 (23 April 2026): pretrained on about 1 billion pictures of people | arXiv 2604.21681 | **abstract only** |
| 13 | ST-GCN: graph over joints and time; Kinetics skeletons 30.7%, frames 57.0%; on 30 classes about body movement 72.4% against 70.4% for frames | arXiv 1801.07455, sections 3 and 4, Tables 2 and 4 | read |
| 14 | PoseConv3D: stacks joint maps over time. One limb joint dropped per frame: 92.4 to 91.5, the graph model 92.0 to 77.7, or 90.6 if trained for it. A later pixel model reaches 92.7 on the same 30 classes, PoseConv3D 81.9 | arXiv 2104.13586, Table 4, Table 19 | read; authors' own comparison |
| 15 | People judged shuffled clips: only a small share of Kinetics and Something-Something classes need order; the network best overall (I3D) was poor on classes that need time | Sevilla-Lara et al., arXiv 1907.08340 | sections 1, 3, 4 read |
| 16 | V-JEPA 2: 77.3 on Something-Something v2 (June 2025) | arXiv 2506.09985 | **abstract only**; used as a date mark, not a ranking |
| 17 | Three pose systems on 657 COCO pictures: gaps differ by system; only 57 pictures of darker-skinned people; choosing other samples can turn the direction round; labels were judged by others, not given by the people | AAAI 2023 workshop, r2hcai.github.io paper 21 | sections 1 to 7 read |
| 18 | Wheelchair users, 2,464 pictures from 84 videos: standard model 63.1 keypoint AP, up to 68.0 after training on synthetic wheelchair users; box AP 35 to about 70 | WheelPose, arXiv 2404.17063 | first half read through a page reader. All interviewed users had spinal cord injuries; the method assumes four limbs |
| 19 | Skeletons identify people: up to 57.5% on CASIA-B from single poses without order; body proportions carry much of it | arXiv 2402.08320 | read through a page reader |
| 20 | EU AI Act: inferring emotions at work and in education is prohibited except for medical or safety reasons; sorting people by biometric data into listed sensitive groups is prohibited | Article 5(1)(f), (g), Commission AI Act Service Desk | read |
| 21 | Detecting a gesture is not emotion recognition unless it is used to infer an emotion; fatigue is not counted as an emotion | Recital 18, same site | read. The page is not legal advice |
| 22 | torchvision interfaces | installed source and documentation | read |

Rows 10, 14, 16: different test sets or settings; never in one table. Reopen each row at the exact passage before publishing.

**Could not be read:** the COCO evaluation page's text; Cornell CS 6670 lecture 6 (file too large); the full text of RF-Keypoint (too large); Szeliski's book (asks for personal details); WheelPose's second half. DeepPose, Hourglass, HRNet, ViTPose, I3D and the 2014 joint-map paper were only searched or skimmed: names and dates may be used, results may not until their passages are read.

## 15. Opening bridge and endings

- **Opening:** a covered head. "Raise your left hand", says the caption, and one hand of the figure is up. Which one is it? You need to know which way the figure faces. A detector gives a box round the whole figure; it cannot answer this.
- **Endings:** Optical Flow & Video Understanding: following any point, not only joints. Video Generation Architectures & Training: attention over time, making motion. Depth Estimation & Monocular 3D Understanding (planned): the third coordinate. Self-Supervised Learning for Video (VideoMAE, V-JEPA 2) (planned). Message Passing & Graph Convolutions.
- **Links others should gain:** Optical Flow already names this lesson; its "(planned)" goes when this is published. Digital Images section 8 could point to section 1.

## 16. Terms and symbols introduced (for nlpcv-terms.md)

joint (COCO: keypoint); limb; skeleton; visibility flag v (0, 1, 2); person's left; joint map H_j (heatmap); reading the map: highest cell, quarter step, fitted peak, weighted average (soft-argmax, integral); direct point (regression); side exchange (inversion); person mix-up (swap); people first (top-down); joints first (bottom-up); limb direction field (part affinity field); tag (associative embedding); PCK; d_j, A, k_j; OKS; one-frame model; any-order model (Optical Flow's "order-blind"); performer = the source.

**Clashes avoided:** COCO's s (image scale), sigma, "swap" (Image Classification's swap test) and "pose" (camera).

## 17. Questions for the design reviewer

1. Is the covered head a fair centre for the lesson? It makes the difference between point and map exact, but it is an artificial 50/50 case.
2. The direct model uses absolute error, the stronger published baseline, while the arithmetic of section 2 is about squared error. Is one sentence joining them enough, or should squared error be used in training too (3 more runs, 17 in all)?
3. Is it right to train no pixel-based action model and to say so? The alternative is a small one on drawn clips, which could only show a background shortcut that we put there.
4. AP with OKS: one paragraph and a worked case, relying on Object Detection. Enough?
5. Should section 6 stay after the experiment, or move before it so that all "where are the joints" methods are complete first?
6. Section 9 names the EU rules with date and links. Is that the right depth?
7. Our head tolerance and area rule are our own choices. Accept, or leave the head out of OKS?
8. "People first" and "joints first" as working names, with the usual names once: accept?
