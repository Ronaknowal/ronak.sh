# Pose Estimation & Action Recognition: design review record

## Design review (24 December 2026)

**Verdict: CHANGES REQUIRED.** The question, the nine sections and their order are right, and all worked numbers agree. Two experiments need a different design: the covered-head comparison changes too many things at once, and the noise rule for actions adjusts the task to weaken the baseline. Both repairs cost no extra training.

**Opened by the reviewer:** COCO's `cocoeval.py` and Article 5 of the EU AI Act on the Commission's service desk (both through a page reader); a law firm's note of 27 July 2026 on the amended Act; the author's local texts of the integral-regression, DARK, RLE, ST-GCN, PoseConv3D and fairness papers at the quoted places; the pilot scripts.

**Run by the reviewer** (processor, short): the worked numbers; the cost of four answers under three losses; the simple action models trained on mixed noise and tested at five levels (60 and 30 made-up performers, own seeds). My two short network runs were cut off by the time limit before they printed a score, so nothing is said about networks here.

## Recomputed

| Item | Result |
|---|---|
| OKS 0.722, 0.897, 0.272; mean 0.634; distances for 0.5; grid error 1.53 and 2.83 | agree |
| COCO constants 2 x (.062, .072, .079, .087, .089, .107) | agree with the code |

**Two equally likely places, (20, 60) and (70, 30): average cost of an answer**

| Answer | Squared error | Absolute error on x and y | Straight distance |
|---|---|---|---|
| one of the two places | 1700 | 40 | 29.2 |
| midway | **850** | 40 | 29.2 |
| (70, 60), a corner far from both | 1700 | **40** | 40.0 |
| (80, 60), outside | 2300 | 50 | 45.8 |

Only squared error has one best answer. Absolute error on x and y is equally content anywhere in the whole rectangle with the two places at its corners, not only on the line between them.

**Simple action models, share correct (all; then the four pairs: one frame, wave/hold, squat/stand, circles)**

| Noise, share of torso | In-order hand-made numbers | Any order |
|---|---|---|
| 0% | .98 (1.00 .93 1.00 1.00) | .74 (1.00 .97 .45 .52) |
| 5% | 1.00 (1.00 .99 1.00 1.00) | .75 (1.00 1.00 .48 .52) |
| 10% | .99 (1.00 .97 1.00 1.00) | .75 (1.00 .98 .52 .49) |
| 20% | .94 (1.00 .75 1.00 1.00) | .68 (1.00 .74 .49 .50) |
| 30% | .88 (1.00 .54 1.00 1.00) | .64 (1.00 .54 .53 .48) |

The design's rule would stop near 20%. It would then have damaged only waving against holding, which does not need order. On both pairs that need order the simple model stays at 100% even at 30%.

## REQUIRED

1. **One network, two losses.** Replace the flattened direct model by the map network itself, trained through its weighted average: softmax over the cells, then the average position, then squared error on x and y. Body, map layers, parameter count and starting weights are then the same, and only the loss differs. This is a published design (integral regression, the variant with the loss on the joint only). It also makes section 3's "weighted average" the real method and not only a late reading. Describe direct regression from a flat layer in words, with the published figures of row 5.
2. **Use squared error for the point loss**, so that the run tests section 2's arithmetic. Add absolute error to section 2 by hand, with the table above, and correct the sentence "any point between two equal answers costs the same": it holds for the whole rectangle. Say that the integral paper found absolute error consistently better on real pictures, so ours is chosen to test an argument, not to win.
3. **Judge the covered head against the model's own answers.** For 1,000 new bodies draw three pictures that differ only in the head: facing us, from behind, covered. The eyes are the only sign, so the network's first two answers for "left wrist" should lie at the two wrists. Call them a and b.
   - First print the share of figures where a and b are each within 8 pixels of the wrist that is correct for that picture. If it is below 90% for a model, the page says only "not accurate enough to tell" about that model.
   - For the other figures give the place of the covered answer along the line from a (0) to b (1), and its distance from that line. Expected: near 0.5 for the point loss, near 0 or 1 for the map loss.
   - An inaccurate model has a close to b or far from the wrists, so it can no longer be mistaken for an averaging one.
   - Start condition, on validation only: median error of visible wrists at most 5 pixels for both models. If one misses it, double the steps once for both and report that.
4. **Say what is arithmetic and what is found.** Arithmetic: with two equal places squared error is lowest midway, and no method can beat a coin. Found: whether a trained network gets there, and what the map holds inside. Add two measurements without training: draw the inner map of the point-loss network under a covered head (one bump in the middle, or two bumps with an average between them); and count covered figures in which the map model puts all six left joints on the same side. Separate maps do not consult each other, so a left elbow from one side and a left wrist from the other are possible.
5. **Six pose trainings instead of eight:** two learning rates at seed 0 and one further seed for each loss. Drop main comparison 2 as a contest and show the visible-joint errors in a table without a winner. The effect sought is large and is measured within each figure; seeds are listed, never pooled.
6. **Replace the noise rule.** Train every model, simple ones and networks, on clips whose noise is drawn from 0 to 30%, and test at 0, 5, 10, 20 and 30%. Print all levels and all four pairs. Nothing is then chosen by looking at a competitor. The six short networks stay, in one processor call.
   Allowed conclusion: "On these movements a person who knew what to measure needed no network on the pairs that need order." State that the hand-made numbers were written by the author of the movements, who knew the answer; that is their advantage and the reason why it does not carry over to real recordings.
7. **Say beside every action score that the ceilings are built in,** by us, and hold for clean positions. With 20% noise the any-order ceiling is lower than 75%, because waving and holding become alike. The repair rule for a leak stays tied to 62.5% and 75%, which noise can only lower.
8. **Giveaway tests, complete list:** hip centre and torso length averaged over the clip; the same for frame 0, reported; clip length and noise level alone; first, middle and last frame alone; the order of the clips in the file; training on performers and testing on the same performers, to show how much the performer helps. For pictures: front or back from the covered picture; from background brightness and block size; from joint positions without names. The held-hand angle must match the waving hand's at every frame, not only at frame 7.
9. **OKS and AP.** Print from the code: v = 1 and v = 2 count alike; an unlabelled joint is left out and a guess there costs nothing; a person with no labelled joint is ignored, not failed; at most 20 people per picture; size bands all, medium (32² to 96²) and large. "Only medium and large sizes" is not what the code says: it also reports "all". COCO's area is the person's outline area from the file. Ours is half the box around the joints: a pose with raised arms gets a larger area and so a milder score. Say this and show one body in two poses.
10. **Correct row 13.** On the 30 body-movement classes the same table gives motion input 72.8%, above the skeleton's 72.4%; frames 70.4%. Quote all three. Otherwise the page suggests that skeletons were best.
11. **The law, dated.** The service desk page now shows the text as amended on 27 July 2026. Points (f) and (g) stand. Write "text read on 24 December 2026, version of 27 July 2026". The later date for listed high-risk systems (2 December 2027) comes from a law firm's note: read the Act's own article before printing it, or leave it out. Keep one sentence that national law and work agreements may ask more, and no advice.
12. **Skeleton identity claim (row 19):** name the data set, that people walked, and that this is the share right in a search among known people. "A skeleton is not anonymous" is supported; "a skeleton identifies you" is not.

## The author's eight questions

1. **Covered head as the centre: yes.** It gives the lesson an exact answer to measure against. It is more than arithmetic only with changes 1, 3 and 4. Say once that real pictures seldom offer exactly half and half.
2. **Loss: squared error in training,** not one joining sentence. Section 2 and the design's experiment did not agree, because absolute error does not lead to the middle.
3. **No pixel-based action model: right.** A drawn one could only find a shortcut that we planted. Say so in section 8's first lines.
4. **AP with OKS: enough,** with one worked case of two people and three answers, including one duplicate, and a link to Object Detection.
5. **Section 6 stays after the experiment.** The experiment answers section 4's question, has one figure in every picture and is on the longer route. The short route then runs from the score to several people.
6. **Depth of the EU rules: right.** Two points and one recital, dated, with links.
7. **Head and area: accept both,** marked as ours. Also print OKS without the head, since the head is what we cover.
8. **"People first" and "joints first": accept.** Give "top-down" and "bottom-up" once each.

## Budget

Six runs on the graphics card and six runs of seconds on the processor. Fewer would lose either the learning-rate choice or the second seed. Experiments C and D stay, since they train nothing. In C, use the map-loss model only.

## Overlap

- *Object Detection* owns AP, matching and suppression; its page names OKS and leaves it here.
- *Optical Flow* owns the reversal test. Practice 6 (design a pair that differs only in order) is new and fits.
- *Image Classification* owns splits by source. "Performer" is our source.
- *Video Generation* owns attention over time. One link.
- *Optical Flow* and *Camera Geometry* should drop "(planned)" for this lesson when it is published.

## Checked and sound

- Lab questions, no prediction step, colours without green, left and right told apart by line style as well.
- No picture, clip or proportion of a real person. The limits name wheelchair users, children and missing limbs plainly.
- Rows 3, 4, 5 and 14 agree with the local texts. Row 17: 657 pictures and the 57-picture group agree.
- The pilots are reported honestly, including the broken time limit. Their kinds of result are known beforehand, so the page may not call the comparison "fixed before any scoring".

## Not checked

- Rows 2, 6 to 12, 15, 16, 18, 19 and 21, and the torchvision source.
- Whether the point-loss network reaches 5 pixels in 3,000 steps. If it does not after doubling, come back before building section 5.
- Networks for actions, experiments C and D, and the survey used for coverage.
