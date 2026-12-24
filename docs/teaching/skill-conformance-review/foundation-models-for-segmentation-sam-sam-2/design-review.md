# Foundation Models for Segmentation (SAM, SAM 2): design review record

## Design review (24 December 2026)

**Verdict: CHANGES REQUIRED.** The idea (one click, several right answers), the order and the hand arithmetic are good, and the scores are named with care. But the first main outcome is almost settled by our own drawing rule, two of the four scores are the same number, a missing baseline could explain the gain, and the clip pilot had a fault that decided its result.

**Opened by the reviewer.** The author's `cups.py`, `hand.py`, `pilot.py`, `pilot2.py`, `video.py`, `v2.py` and `sheet.png`; Segmentation's built source (its five anchors exist); Semi-Supervised Learning's passages on confirmation bias and teacher and student; and, through a page reader that summarises, SAM (2304.02643), SAM 2 (2408.00714v2), SAM 3 (2511.16719, first part), the SAM 2 and SAM 3 repository pages, the SAM License and the SA-V page. The paper's own section 3 and appendix A served as the canonical treatment.

**Run by the reviewer** (processor, under 30 seconds each; `scratchpad/nlpcv-rev/sam/`): `ceil.py` (what one perfect answer can score, 700 plain pictures; level cue, 1,026 cups), `grid.py` (loss from a 32 × 32 mask grid), `sl.py` (the clip kind the author had not run), `pos.py` (the matcher with a corrected position cue, one clip per kind). No network was trained.

## The author's eight questions

1. **One learning rate, no search.** Accepted, and stated as a limit. The arms share network, data, order and losses. Six trainings instead of eight (R4).
2. **The likely tie.** A tie on *wanted* cannot be the centre, because it is built in (R1). The experiment is worth its time once it asks what the arithmetic cannot say (R2).
3. **Labelling without retraining.** Enough. No retraining. Keep the section short and on the fuller route (R8).
4. **A fixed-color matcher.** Honest as a picture of *reading a memory*, not as a stand-in for SAM 2. Repair the position cue first (R6), and limit the conclusion (R7).
5. **China without coffee.** Keep it off the list. One sentence says that this is our rule and that such a wish counts as a miss. Practice 8 can take it up.
6. **Lab B.** Use saved answers (R9).
7. **Nine sections.** Keep 3 and 4 apart: "how a mask is made" and "how it is trained" are two ideas. Part of 4 must become unmarked (R10).
8. **SAM 3.** Two paragraphs and two rows are enough.

## Recomputed

- Hand cup, the 10/20/70 case, c(1 − a) and a(1 − c), the cut at one half, stability 4/7, grid clicks, labour, memory size and the means and medians of the score targets: all agree.
- **Levels of a cup.** The 0.467 of the pilot was chance: with 1,026 cups the same cue gives 0.344 (guess 0.333). No repair needed.
- **Click position.** The pixel is drawn before the wish, so it cannot reveal the wish. Sound by construction.
- **Twelve-pixel rule.** None of 938 parts had fewer than 12 pixels, so it does no harm at present. If it ever triggers, redraw without looking at the number of levels: small cups would otherwise lose their foam and size would give the levels away.

What one *perfect* answer scores on *wanted*, equal wishes:

| Click on | Valid answers | Best single answer | Always the smallest | Always the whole |
| --- | --- | --- | --- | --- |
| china, plate, spoon | 1 | 1.000 | 1.000 | 1.000 |
| coffee | 2 | 0.749 | 0.749 | 0.749 |
| foam | 3 | 0.585 | 0.462 | 0.542 |

## REQUIRED

**R1. Take *wanted* out of the main outcomes.** On coffee every valid mask averages the same, so neither arm can lead there by choosing better. On foam the whole range from worst to best choice is 0.12. The tie follows from the nesting and from equal wishes, which we chose. Keep the score, print the table above beside it, and label it "built in by our drawing". Do not average it with places that have one valid answer: the ceiling of 0.897 "for all" hides 0.75 and 0.59. Remove the outcome row "`three` ahead on *wanted*: the cause was not tested" for coffee; a lead there can only come from better outlines, which *closest valid* shows.

**R2. Add the comparison the arithmetic itself suggests.** Section 2 says that the pixel shares of nested masks are 1, 2/3 and 1/3. Then **one** output, cut at three levels, may already give the three meanings. Add this without any training: arm `one`, its probabilities cut at three levels chosen on validation, against `three`, both as sets of three. New main outcome 1: *meanings covered*, clicks on coffee and foam, `three` minus "`one` cut three times". Main outcome 2 stays `three` minus three grown regions. If the cuts do as well, the page says so: for nested parts three outputs were not needed here. Dice pushes probabilities towards 0 and 1, so the cuts may also fail; report the saved probabilities on foam, coffee ring and china.

**R3. Three scores, not four.** With equal wishes the average of "best of three against the wish" is *meanings covered* itself. Keep: *closest valid* (delivered mask), *wanted* (delivered mask), *best of three* (= meanings covered, defined once). Compute *wanted* and *best of three* as the exact average over all valid wishes, not with one drawn wish per click: the same meaning with less noise.
- Every column says how many masks it was allowed: 1 or 3. A set of three is never placed in the same bar group as a single mask.
- Vary the built-in part for free: score the same saved answers again with wishes 70% whole object, 20% and 10%, and show both.
- "Best fixed output" is chosen on validation.

**R4. Six trainings.** Run one pilot per arm. If neither pilot trips the stated limits and nothing is changed, they are run 0, and two more pairs follow. If something is changed, both pilots are discarded, named on the page, and three new pairs follow. Three pairs are listed one by one; no interval may be read as covering new trainings. Each training is its own `gpu.sh` job. Before the plan is frozen, state: same sampling of clicks in training and test (one per visible part), equal number of steps, and that `one` also uses its single output for boxes and corrections, so that output receives more training than each of the three.

**R5. Simple methods: the same care, the same pictures.** Tune the grown region, discs, ellipse and GrabCut on the 300 validation pictures, not on 50. Give each score its own tuned setting and say so. GrabCut: fixed random seed, identical box. If a simple method wins, it goes into the running text of section 5, not only the table: "On these plain pictures, growing a region from the click did better than our network." The wording "says nothing about SAM" stays.
- Our 32 × 32 mask grid alone costs thin parts something: a perfect mask reduced and enlarged again keeps 0.98 on cups and plates, 0.93 on foam and 0.875 on spoons (worst tenth 0.76). Print this limit beside the spoon results; it is our design, not a weakness of click models.

**R6. Repair the clip matcher before anything is judged.** The distance penalty compares a new place with the place where the cup *was* in the stored frame. So *first* fails on the easiest kind: on the two slide clips it falls from 97 and 93 to 7 and 12 (IoU × 100), and without the penalty it stays at 97 and 91. The pilot measured this fault, not memory. Use one position cue for all rules: distance from each stored mask's centre, compared with distance from the last answered centre. With it (one clip each, untuned) slide ends at 97, 91 and 96 for *first*, *last* and *first + last 6*; turn ends at 0, 92 and 88; twin still fails for all; hide fails for all because the old position no longer holds. Therefore:
- after a frame answered "not visible" the position cue is off for the next frames, for every rule;
- repair the length of hiding (about 4 frames) and the early covering, as the author plans;
- the cut-out gets the same limits and tuning;
- after the repair, one new small pilot on seeds not used before; then freeze. The two-clip pilot is too thin to fix the design, and none of its scores goes on the page.

**R7. What section 7 may conclude.** Allowed: "In this matcher with fixed colors, keeping only the first frame failed when the cup turned; keeping only the last let small errors grow; …" as far as the test repeats it. Not allowed: any sentence on how well SAM 2's memory works, or that its choice of "first + 6" is best. SAM 2's behaviour comes from its paper: named failures in appendix C, scores with table numbers. If the cut-out wins on twins, say why it can: it carries the exact pixels and our cup hardly changes. Give IoU while visible and "correctly empty" separately, as planned.

**R8. Section 6 shorter.** Its own content is the three stages, the grid of clicks and what the filters cannot see. Keep figure 10 and figure 11, the `label.py` table in four rows, and one sentence with a link to Semi-Supervised Learning for learning from one's own mistakes. The authors' ablation carries the question of benefit: automatic masks alone, about 0.5 mIoU lower. State first which rule trained the score, because the expected loss of foam follows from "score all three with equal wishes", which we chose: built in again, say so.

**R9. Labs.** Lab B: saved answers of `three`, run 0, for a 16 × 16 grid of clicks on four validation pictures; first click only, controls: picture, click, which mask is shown. The page says that they are saved. The correction click stays in figure 8. A JavaScript copy of the decoder would need its own parity tests and teaches nothing more. Lab A: the share for the whole cup must also move the two others in a stated way.

**R10. Route and practice.**
- The first-pass route skips section 4, but section 5 uses "own score" and practice 4 (core) needs "only the closest is corrected". Make the first half of section 4 unmarked: pretend clicks, closest of three, what the own score guesses. The two score rules and the mean/median argument stay deeper.
- Practice 4: drop "under each of the two rules" from the core task or move it to a deeper task.
- Practice 5 (cables): the page's section 6 lists exactly these causes. Change the case: one plate is returned three times, and a tiled floor as 200 masks; which filter, which setting, which test.
- Practice 6: ball, flag and bridge match twin, turn and hide one to one. Use mixed cases: a bus that turns *while* hidden; two flags of the same club that cross.
- Practice 3 must not repeat the sentence in section 5; give it a table with three claims, one of which *is* fair.

**R11. Correct or re-read these facts.**
- **Clothing gap, SAM table 6.** The design says "closed at three". The table gives 76.3 ± 1.1 against 81.0 ± 1.2 with one click and 90.7 ± 0.5 against 92.3 ± 0.4 with three. It shrinks from 4.7 to 1.6 points and the intervals still do not meet, although the paper's text says "closes". Print the numbers.
- **SAM 2.1**: the repository gives both 29 and 30 September 2024. Write "September 2024".
- **SAM 3.1**: 27 March 2026 is confirmed in the repository, which gives no factor of speed and no results table. "About 7 times at 128 objects" needs the maker's blog post with its conditions, or is left out.
- **SAM 2, 61.9 against 61.4**: the conflict is real. Use the table's 61.9 with "table 5".
- **SAM's own sentence** that a single output "will average multiple valid masks" is met by section 2. Say that averaging nested masks and cutting at one half gives one of them; a blurred average is a statement about the uncut output.
- Confirmed through the page reader: 16 of 23 data sets; 4.3 M, 5.9 M, 1.1 B, 99.1%, 34 to 14 s; 94%; about 0.5 mIoU; 11 rounds, 20:1, squared error for the score; Africa 2.8%, low-income 0.9%; SAM 2 tables 1, 4, 5 and 13; SAM 3 table 6 and the best match among three annotations.
- **To be read in the original before use:** the 42.5% disappearance rate and its definition; appendix C of SAM 2; the rating "7 to 9"; 50 ms; SAM 3's scores on video; MOSEv2; HQ-SAM; the SA-1B licence text.

**R12. Licences, faces and places.** One small table: SAM and SAM 2/2.1 Apache 2.0; SAM 3 and 3.1 SAM License, 19 November 2025, not open source in the usual sense, bars military uses, passes its terms on, says nothing on commercial use; SA-V CC BY 4.0; SA-1B its own terms. "Faces blurred" for SA-V stands in the paper's appendix, not on the data set's page: cite the paper. State that blurring is not consent, and that consent forms were given by the people who filmed; the paper does not thereby say that everybody filmed agreed.

## Scope

- **Segmentation:** link to `#mask-iou-and-dice`, `#dice-loss` and `#boundary-iou`; no second derivation.
- **Semi-Supervised Learning:** owns teacher labels and confirmation of mistakes.
- **Video Generation and Optical Flow:** one contrast sentence each, as planned.
- **Medical Imaging:** owns clinical use, volumes and patient splits. This lesson says one sentence and no number.

## Overlap

Segmentation (section 11 table and its ending) and Optical Flow (section 9) name this lesson as "(planned)"; the word goes when it is published. Nothing else has to change.

## Checked and sound

Order of sections; clicks drawn before wishes; reporting by place first; weights-times-features row with the second cup; the separation of "empty and rightly so"; the decision not to train a small SAM 2; the search for successors, worded as "none found on 24 December 2026".

## Not checked

Any training, its time or memory; the network's code (not written); the transformers classes; GrabCut's figures; the SAM 3 paper after its first part; Meta's blog posts; the last parts of the long papers.
