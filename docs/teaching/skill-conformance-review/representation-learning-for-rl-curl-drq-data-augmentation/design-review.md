# Design review: row 21, Representation Learning for RL (CURL, DrQ, Data Augmentation)

## Design review (25 December 2026)

**Verdict: APPROVED with 15 required changes.** The exact part is right and is the best part of the lesson. Two things in the run plan must change before any run: the comparison with the table depends on a hidden rule for ties, and the time estimate is about half of what the plan costs.

### What I recomputed with my own code

| Claim | Mine |
|---|---|
| v = 0.95^(d-1), mean 0.890; random buttons 0.322, 54% arrive | the same |
| Mirror: v the same, q differs in 90%, at most 0.098; label names no best button 16.7%, cost 0.035; exchanged: exact | the same |
| Stream 0.3 and 0.5, exchanged: v differs in 85%, q in all, 0.133 and 0.220, cost 0.002; 0.927 against 0.865 | the same |
| Only the animals move: 2,480 moves, 60% change q, at most 0.0475, best buttons kept | the same, for moves by **one** square in eight directions. Over all possible distances it is 75% of 6,000. Say "by one square" |
| Shifts: 64% cut the shore at 2; 20% and 40% lose an animal at 3 and 4; erased patch 33% | the same |
| Averaging: 1.03 with 0.70, 0.50, 0.35; second form 0.73, 0.51; correlated 0.5 | the same |
| Contrastive loss 3.47, 0.69, 0.31, 0.04 | the same (3.466, 0.686, 0.306, 0.035) |
| 1,000 steps: about 20 rewards, 270 pictures, 605 pairs | 19; 270; 609 |
| Table 0.24, 0.38, 0.61, 0.75; with mirrored steps 0.38, 0.59, 0.83, 0.92 | 0.235, 0.375, 0.625, 0.785; 0.36, 0.58, 0.84, 0.94, **only** with ties fixed once. See change 1 |
| Practice 1 and 2 | the same (by hand) |

That a shift with the shore keeps every q follows from the drawing: the shifted picture shows the same state and nothing is cut. Checked by counting what is lost, not by code on pixels.
Read, not rerun: all network pilots. Their logs agree with the tables in section 5.

### Decisions

1. **Budget.** From the pilots' own times (8 to 18 processor seconds a run) the plan as written costs about **80 to 90 minutes**, not 40. Approved: at most **50**, by these cuts: drop the arm "contrast only" (CURL's own appendix answers that question); two step sizes, 1e-3 and 3e-3, with 3e-4 or 1e-2 only as the one extension; four tuning seeds, not six; E3 only for plain, shift, mirror exchanged and untrained. The contrast + shift arm keeps its three weights. Final runs stay at ten seeds. Run E1 and E2 first, E3 and the data-size question (change 3) second. If measured time on the first arm predicts more than 50, stop and report.
2. **Main question.** Fixed data as the main comparison: yes, and E2 beside it with the same size of figure and the same place in the summary. The honest question is: **"When does a true change help, and what does it cost?"** Fixed text is in changes 3 to 5.
3. **Names.** `target_views`, `value_views`, view_k(o), `kinds`, feat_w stay. `match_w` becomes **`match_matrix`**, symbol W_match: lower-case w is a value weight. The duck's food may not be called **seed**, because this lesson speaks of random seeds on every results page: call it a **berry**. Entered in rl-terms.md.
4. **Section 6.** The first paragraph alone is not enough for a method in the title. Main route: the matching head by hand, the cloud table (4.3) and lab C. Deeper: self-prediction, collapse and SPR.
5. **Contrast from our own runs.** See change 8. No run with the cloud; 4.3 stays a statement about the loss.
6. **Outcome sentences.** Mostly fair. Changes 1, 2, 6 and 7 correct four of them.
7. **Sources.** See changes 11 to 14.

### Required changes

1. **The table's score depends on how ties are broken, and this decides the main claim.** For pictures it has never met, the table has four equal values. With ties fixed once per picture (the pilot's rule) it scores 0.375 at 1,000 steps. With ties drawn again at every step it scores **0.575**: a duck that wanders does not get stuck. The pilot's shift arm (0.50) beats the first and loses to the second. So "sees more than it remembers = above the table" cannot be the test. Do this:
   - The test of seeing is **the share of right buttons in pictures that are not in the data set**: among the pictures the data never showed, how often is the chosen button truly best? A table can only guess there: one chance in 2.4 (0.417, exact, over all pictures; compute it for each data set's own unseen pictures). An arm sees if its paired difference from that guess has an interval above 0.
   - Show both table scores as lines in the return figure, with the rule named. Never write "no better than a table" from one of them.
2. **The mirror arms do not separate "one value for all versions" from "more data".** A mirrored picture is a real picture of the pond. In my table (500 steps, no encoder, ties redrawn) true mirrored labels raise the score from 0.45 to 0.54 and false ones lower it to 0.38. So the pair of mirror arms shows that *true labels matter*, and nothing about an encoder. Only the shift arms can speak about one value for all versions, since their pictures never occur in play. Rewrite that row of the table in section 6 and drawing 8.
3. **Add a small question on the amount of data:** plain and shift, the same frozen settings, 500 and 3,000 stored steps beside the 1,000, ten seeds, main measure only. This is the only fair test of "a change replaces data", because E1 and E2 differ in who collects, in steps and in updates per step. Without it, delete that sentence.
4. **What the page must disclose** (short, before the results): "We changed the task three times after seeing results: colour instead of grey pictures, a smaller pond, and stored data instead of play. In the earlier versions shifting did not help. So this is a setting in which shifting helps, found by looking for a task that could be learned; it says that this can happen, not how often." A frozen plan with fresh seeds is enough for the claim *in this setting*. It cannot repair how the setting was chosen, so no general sentence may rest on E1.
5. **Opening, summary, closing.** The opening stays, because it asks what is *true* about a shift. The summary carries three equal sentences: the shift is exactly right here; with few stored steps it did X; while playing it did Y (slower, if the finals agree). The closing says that a true change can still cost speed. The title of no figure may say "augmentation helps".
6. **The moved-camera test is not a test of something new for the shift arms.** They were trained on exactly those one-pixel shifts. Say so beside the number: "This is what it was trained for; the plain learner was not." Section 9 then goes to changes that nobody trained on.
7. **E3.** A frozen encoder trained by reinforcement learning on the same data has already seen those rewards. The sentence "the gain travels with the encoder" is allowed; "a better encoder is the reason" is not, as planned. Fix the numbers now: *travels* means that the paired difference of the two swapped heads has an interval above 0; *not settled* otherwise. Drop "travels partly" unless you fix a limit for it.
8. **What may be said about contrast.** "In this small clean pond, with three weights and two step sizes, adding the matching task to shifting did (not) change the score by more than X." Compare **contrast + shift with shift**, never with plain. Add that this world should *suit* the matching task, since the only things that separate its pictures are duck and berry, so the cloud cannot be blamed. No judgement of CURL; the published table stands beside it.
9. **Success number.** "Helps" needs 0.05 and an interval above 0: good. State the same for "hurts". DrQ against shift has a pilot gap of 0.06 with runs from 0.44 to 0.73, so ten seeds will probably not settle it; say this beforehand.
10. **Coordinates.** The example "duck (2,1), seed (2,4): right 0.9025, the others 0.8145" is right only when counting from 0. Counting from 1, the duck stands at the shore and "left" is 0.8574. State the counting once and check practice 1 with the same rule.
11. **Li and others 2022.** I read Table 11 on the rendered page: all twelve numbers are right (CURL 730.0, 471.5, 215.1, 717.8, 569.8, 442.6; crop only 541.4, 563.4, 172.1, 724.6, 654.4, 422.1). Name it "random crop with SAC (SAC-Aug(100))", not RAD: the same paper's RAD has other settings and other numbers. "Three up, three down" stays; finger differs by 7 with a spread above 130, so call it level: three up, two down, one level.
12. **SPR.** Medians and means are right on the rendered page. Two corrections: the paper does not state the number of seeds for the ablation rows, so remove "10 seeds" there. And three matching variants are listed: medians 0.200, 0.231, 0.172, means 0.379, 0.473, 0.506, against 0.346 and 0.480 for changes alone. All medians are below, one mean is slightly above. Say so.
13. **Check against the page image or leave out:** RAD's six single changes (the source is a grid of pairs, and the single values sit on its diagonal), RAD's Procgen numbers in practice 4, SODA's and SVEA's rows, CURL's Table 1 columns. Checked by me in the extracted text only: Cetin's five numbers (86.5, 9.2, 79.1, 43.6, 77.6) and CURL's 2.0 and 1.7 times. RAD prints 918 in one table and 920 in another; do not mix them.
14. **Newer work and code.** One search of mine found nothing dated 2025 or 2026 that settles these questions; that is not proof. Two papers should be opened in stage 2: *Learning Better with Less* (arXiv 2305.16379) and *A Recipe for Unbounded Data Augmentation in Visual RL* (arXiv 2405.17416, which revisits SVEA). Do a second search and write "as of December 2026, in the papers we read". Every statement about released code (CURL crops before the critic, DrQ's mask, DrQ-v2 has no averages) needs a pinned commit and the file itself read; otherwise write what the paper says.
15. **The public program shifts real pixels**, as you plan, and a test compares this with the pond drawn at the shifted place for all 600 pictures and nine shifts. This test is also the proof on the page that nothing is lost.

### Overlap

Rows 10, 16, 17: links only, as planned. Row 20 owns Atari 100k as a benchmark; the SPR table may stay, compared only inside itself. Row 23 owns learning from fixed data: use its words *data set* and *never tried*, and one link. Row 22 owns learned dynamics for planning. The published lessons on loss functions, CLIP, image classification and self-supervised vision own contrast, collapse and labels; the recalls are short enough. Your note on the three missing contrastive lessons is accepted: "(planned)" once, at the end.

### Order

Good: value claim first, loss second, extra tasks third, causes fourth. With decision 4, section 7 no longer uses a word that the first-pass reader has met in one paragraph only.

### Optional

- Drawing 9 and the method table in 7.2 show the same; keep one.
- Lab B could start with one view, so that "steadier, not lower" is seen at the first move.
- In lab A, let the reader open the case "only the animals move". It is the most surprising exact result.
