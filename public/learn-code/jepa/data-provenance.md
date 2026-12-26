# Where the numbers come from

**The quilts are invented.** `quilts.py` draws them: one of eight cloths (four directions, two widths of 5 and 8 threads), stripes of contrast 0.10, noise of 0.10 on every thread, 16 pieces of 8 by 8 threads, each at its own offset. The uncut cloth differs in one line. Contrast, noise, cloths, networks and the unit of brightness are those of the mats in the lesson on masked autoencoders, without the lamp.

**Seeds.** 1 to 4: trial runs. 201 and 202: the search, on validation pictures. 205: one extra check before the final runs. 2001 to 2010: the results on the page. A seed fixes the pictures (8,000 without labels, 800 with labels to draw from, 1,000 for validation, 2,000 for the test), the first weights, the order and the random numbers for the holes. All targets share them.

**What is scored.** The encoder that is trained, not its slow copy, on whole pictures, features averaged over the 64 patches. Labels: 2 or 10 of each cloth, 20 random draws, averaged for each seed. (I-JEPA's authors score the slow copy.)

**Search.** Three targets, two kinds of holes, two learning rates, two seeds, 2,000 steps; share named rightly with 2 labels, average over steps 1,500 and 2,000. The higher rate won everywhere and is the edge of what was tried, so the best rate may lie above it. The speed of the slow copy (0.996) was not searched. The guards use the rate of the slow copy with blocks. So do the runs on uncut cloth use the rates found on quilts; no rate was searched on uncut cloth. The number of labels in the guard lab (ten) was settled after the runs.

| Target | Holes | rate .001 | rate .002 |
|---|---|---|---|
| brightness | blocks | .186 | .200 |
| | scattered | .405 | .710 |
| slow copy | blocks | .793 | .875 |
| | scattered | .829 | .928 |
| never updated | blocks | .514 | .622 |
| | scattered | .533 | .640 |

The strengths of waves, with and without their place, were not searched: both ran at .001, fixed beforehand. The target that never moves was run with blocks only in the final runs.

**What was written down before the final runs.** Strengths without place lead those with place by more than .20 after 500 steps. With blocks the slow copy leads brightness by more than .10 after 2,500 steps. The slow copy's target holds more than half cloth in at least nine of ten runs, the one that never moves less than a tenth in all ten. With both sides corrected the spread falls below .05 in at least nine of ten and the score below the untrained encoder; without the places the score falls below it in at least nine of ten. The difference of gains between quilts and cloth is interpreted only if no average is above .95. Everything else was left open. `report.stdout.txt` shows what came out.

**Added after seeing results:** the "blurred" form of the hand-made rule. With two labels the plain rule was weaker than expected on uncut cloth, so nine forms were tried, on the validation pictures of seeds 201 and 202. Blurring with width 1 is best on uncut cloth. On the final quilts, with two labels, it is .01 better than the plain form (.006 to .017). For quilts the page gives the plain form, as planned, and the blurred one beside it where the rule is compared with brightness on scattered holes, in the closing table and in Readiness; for uncut cloth it gives the blurred one. `report.stdout.txt` has both for both. A first run on the seeds of the results had a square root in the blurred form (quilts .827 / .984, uncut cloth .919 / 1.000); it was replaced by the form that is best in this table.

| Form of the rule (2 / 10 labels) | Quilts | Uncut cloth |
|---|---|---|
| strength, plain | .846 / .990 | .724 / .958 |
| strength squared | .836 / .987 | .710 / .959 |
| logarithm | .687 / .933 | .559 / .861 |
| squared, blurred with width 1 | .853 / .991 | .937 / 1.000 |
| the same, square root | .822 / .983 | .917 / 1.000 |
| squared, blurred with width 1.5 | .778 / .987 | .894 / 1.000 |
| the same, square root | .746 / .968 | .862 / 1.000 |
| by patch | .700 / .757 | .644 / .687 |
| by piece | .715 / .867 | .718 / .862 |

**Trial runs mentioned on the page.** Evened-out patches as target, seeds 1 and 2, 2,000 steps, rate .001, 10 labels, 5 draws, 1,000 test pictures: with blocks .66 and .55, brightness .70 and .64; with scattered holes .92 and .80, brightness .87 and .80.

**Tried and dropped before the final runs.** Quilts whose pieces also have their own shade (spread .05, .10 and .20; the scores of most targets stayed near chance or were unclear), quilts under a lamp (all near chance), blocks of 5 to 8% as training holes (no clear difference), evened-out patches as target. Trial runs of 4,000 steps with blocks (seed 3, 10 labels) at rate .002: brightness .69, slow copy .91.

**The hand-made rule** measures the strength of every wave in the whole picture. It is a natural choice only because the pictures were built from waves.

**I-JEPA's share shown.** `context_share.py` is our rewriting of the rules in the released `multiblock.py`, read on 26 December 2026; the program itself was not run.

**Machine.** NVIDIA GeForce RTX 2060, PyTorch 2.6, ten to thirty networks side by side. `test_jepa.py` shows that each takes the same steps as the readable network in `jepa.py`. Intervals are 95% t intervals over the ten seeds.
