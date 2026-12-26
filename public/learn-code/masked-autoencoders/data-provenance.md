# Where the numbers come from

**The mats are invented.** `mats.py` draws them: a lamp (a slope of light and one soft spot), one of eight weaves (four directions, two widths) at contrast 0.10, and noise of 0.10. The sizes of the parts are exact, by integration. An early version had contrast 0.08; it was raised after trial runs in which the trainings took too long, and fewer pictures were taken in each step (64, before 128).

**Photographs.** From scikit-image and scikit-learn, made grey and scaled to 224 by 224 pixels (112 by 112 in the lab on the page). Coffee: CC0, Rachel Michetti. Astronaut Eileen Collins: NASA, public domain. Brick: CC0Textures, CC0. The other pictures are used for numbers only and are not shown. Blending uses 30 random masks for each share; `blending-photos.json` holds mean, smallest and largest.

**Seeds of the trainings.** 0 to 22: trial runs, not used on the page. 30 and 31: contrast and batch were settled. 100 to 102: learning rate, number of words and speed of the slow copy were chosen on validation mats (`chosen.json`). 1000 to 1009: the results on the page. A seed fixes the mats (8,000 without labels, 4,000 with labels to draw from, 1,000 for validation, 2,000 for the test), the first weights, the order and the holes; all ways of asking share them.

**Search.** Rates 0.0005, 0.001, 0.002 for every way of asking. In addition 32, 64 or 128 words, or 0.99, 0.996, 0.998 for the slow copy, so these two had nine trials and the pixels three. Score: weave named rightly with 10 labels of each, on validation mats, average over steps 1,000 and 2,000 and the three seeds. The highest rate won in every arm, so the best rate may lie above it. The word counts without a network had their own search over 32, 64, 128 words and chose 128 for raw patches and 64 for evened-out ones; the masked networks chose 64 and 32.

| Asked for | Second setting | rate 0.0005 | 0.001 | 0.002 |
|---|---|---|---|---|
| brightness | | .242 | .420 | .656 |
| evened-out patches | | .746 | .821 | .910 |
| words, raw patches | 32 words | .588 | .737 | .807 |
| | 64 words | .613 | .743 | .829 |
| | 128 words | .598 | .752 | .808 |
| words, evened-out patches | 32 words | .929 | .956 | .969 |
| | 64 words | .896 | .945 | .961 |
| | 128 words | .873 | .911 | .938 |
| slow copy, mats | keeps 0.99 | .128 | .131 | .148 |
| | keeps 0.996 | .129 | .132 | .156 |
| | keeps 0.998 | .129 | .131 | .149 |
| slow copy, mats without a lamp | keeps 0.99 | .743 | .840 | .916 |
| | keeps 0.996 | .712 | .824 | .905 |
| | keeps 0.998 | .683 | .798 | .874 |

These networks were not kept; the table is copied from the printed output of the search.

**A gate for the slow copy.** Before the search we wrote down that the slow copy stays in the lesson only if, on mats without a lamp, it beats an untrained encoder by 0.10. The step for this was first 4,000 and became 2,000 when the search was shortened, before any score was seen. It passed: .993 against .542 on the tuning seeds. The final runs use the setting chosen on mats under a lamp (0.996) for all three kinds of pictures.

**What was written down before the final runs:** at 1,000 steps the lead of evened-out patches is above 0.10 and brightness is later in at least nine of ten pairs; words of raw patches beat raw pixels at 1,000 steps; 75% hidden is worse than 50% for evened-out patches at 1,000 steps; the lamp is named as the cause of the slow copy's trouble only if its gain without a lamp is larger by at least 0.10; from the evened-out start tuning beats an untrained start by more than 0.10. Everything else is reported without a prediction.

**Changes of plan**, all for lack of time on the graphics card and all before the scores concerned were seen:

- Final trainings end at 4,000 steps instead of 6,000 (the search at 2,000 instead of 4,000).
- Tuning on labels runs 1,200 steps instead of 2,400.
- A check at 8,000 steps with three seeds was planned if time allowed. It was dropped. Longer training was not tried.
- The share of 90% hidden was dropped.

**Not named in the plan:** the step at which the slow copy's gains with and without a lamp are compared. We used the main step, 1,000.

**Machine.** NVIDIA GeForce RTX 2060, PyTorch 2.6. Up to forty networks were trained side by side; a test shows that each equals the readable network of `mae.py`. Intervals are 95% t intervals over the ten seeds.
