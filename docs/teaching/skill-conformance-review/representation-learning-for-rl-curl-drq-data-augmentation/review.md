# Review: Representation Learning for RL (CURL, DrQ, Data Augmentation)

## Author record

**Scope.** New lesson, row 21 of the reinforcement learning module. Question: when does a true change help, and what does it cost? Main route: sections 1 to 7 and 9; section 8 and the parts marked "Deeper" can wait. Design, frozen plan, results, the resolution of the 15 required changes and source checks: `research.md`, sections 15 to 18.

**Files.** Topic `src/learn/data/topics/rl-representation.jsx`; drawings, labs and style in `src/learn/components/lesson-labs/rl-representation-reading-flow/`; models and results in `src/learn/data/rl-representation-{models,results}.js`; programs in `public/learn-code/rl-representation/`.

**Checks made by the author** (scripts in this folder)
- `test_pond.py`: 20 tests pass.
- `check_models.py`: labs against Python over all states: 3,600 value rows and 13,080 changed pictures equal, 176 matching losses equal, 176 averages within sampling error.
- `check_numbers.py fresh`: numbers on the page against programs and formulas; the quick programs and both reports run again with the same output.
- `browser_check.cjs` at 390, 768 and 1280 pixels, each with a normal and a real 32 px font (root size printed): no overflow of the page, no broken words, no label below 12 px as displayed, none overlapping or crossed by a line; 192 lab states each; no page errors. Every drawing was looked at.
- `check_page.mjs`: no formula errors; all lesson links in the navigation. `npm run check:content` passes.

**Limits.** One small invented pond, found by looking for a task that can be learned (disclosed). Ten seeds. Step sizes below 0.001 and matching weights below 0.1 untried. At 390 pixels with 32 px text, the way from the top of lab A's drawing to its last control is longer than one screen (about 1,000 of 844 pixels); every single control is within one screen of the drawing.

## Closure review, round 1 (25 December 2026, independent reviewer)

**Verdict: NOT ACCEPTED.** The exact part, the programs, the labs, the links and the layout are right. Section 7 needs corrections in the text; no saved run has to change.

### Blocking
1. **The seeing test is false for the two mirror arms.** Text and figure say "pictures that a run never met". `seeing()` in `pixel_dqn.py` counts only stored pictures, but these arms also train on mirrored ones. In 42% of their "unmet" pictures the mirror image was stored, so they did meet them. Rerun, mean of ten runs: mirror exchanged +0.26 over all, +0.40 where the mirror image was stored, +0.17 where neither was. Mirror: -0.01 and +0.02. Fix: count for these arms only pictures of which neither version was stored, or take both rows out of the figure and say why.
2. **What the test shows is not said, and it is easily misread.** A chooser that sees only the duck, or only the berry, is right in 75% of the pictures (guessing 41.7%, +0.33) and earns 0.15 of the best return. So "above guessing" does not show that an arm sees duck and berry; the plain arm (53%) and the matching arm (65%) lie below that mark. The test scores the whole network, not the encoder, and the row "true state" sees no picture at all. Fix: two sentences and the 75% as a second line, and say what the true-state row is for.
3. **"The matching task hurts here" depends on weights that were all too large.** The page suspects this but says a smaller weight "might hurt less". Reviewer's runs, six fresh seeds (3000 to 3005), mean score at step sizes 0.001 / 0.003: no task 0.52 / 0.60; weight 0.001: 0.68 / 0.65; 0.003: 0.61 / 0.70; 0.01: 0.45 / 0.43. At the two smallest weights the harm is gone. Six runs do not show a gain. Fix: "With the three weights we tried, the matching task hurts", drop "might hurt less", and say that the sign of the result depends on the weight; or add the small weights with ten fresh seeds, marked as run afterwards.
4. **Section 7 gives verdicts without their intervals and tables without their summary.** Missing on the page: mirror exchanged against mirror +0.26 [+0.21, +0.32]; mirror against plain -0.06 [-0.11, -0.02]; matching + shift against shift -0.35 [-0.48, -0.24]; DrQ against batch 64 -0.12 [-0.21, +0.01]. The tables on stored steps and on the encoder swap name neither the middle-half mean nor 95%. Nothing says that a difference is the middle-half mean of ten paired differences, so 0.46 - 0.28 against +0.21 looks like an error. Fix: one sentence before the first figure, the four intervals, two captions.
5. **"A true change replaces data" rests on two gaps without an interval.** Shift with 500 against plain with 1,000 steps: +0.11 [+0.04, +0.18], which supports it. Shift with 1,000 against plain with 3,000: -0.03 [-0.17, +0.09], not settled, so "comes close to" is not shown. Fix: give the first interval, call the second not settled, limit the bold sentence to 500 against 1,000.
6. **An untested cause while playing.** "but the network now has nine times as many pictures to learn" stands as the reason for the slowdown, directly before the text says that no reason can be named. The list of differences between the two tests also omits the chosen step sizes, which are swapped (stored: plain 0.003, shift 0.001; playing: plain 0.001, shift 0.003). Fix: delete the clause, add the step sizes.

### Minor
- Design change 7 dropped "travels partly" unless a limit was fixed. The page says "a good part of the gain travels". Say "the gain travels with the encoder".
- The page does not name the step sizes, nor that 0.01 was worst for every arm and 0.0003 untried. Reviewer's check (seeds 0 to 3): 0.0003 gives 0.19 for shift, 0.23 for DrQ, 0.23 for mirror, all below the chosen size. The edge did no harm; one sentence is enough.
- About 17 paired comparisons and nine seeing tests, each with its own 95% interval and no correction: say so.
- Encoder: the page leaves out the dense layer, layer normalisation and tanh after the convolutions, the slow copy every 100 updates, and that the mirror arms flip each picture with chance one half.
- Batch 64 beats the true state (+0.11 [+0.02, +0.24]). The text only calls the true state "no ceiling". Say that it is beaten and that the reason was not tested.
- Camera moved: the shifted arm also falls, by 0.11 [-0.15, -0.07], on moves that it was trained on. "No surprise" passes over this.
- SVEA: its learner also sees the picture without the strong change, and a small random shift is applied to all methods by default, so the target's picture is not untouched. Correct the sentence.
- SPR: "foretelling adds to both" holds for five steps ahead. One step ahead (0.301) and none (0.271) have a lower median than changed pictures alone (0.346).
- "Averaging first ... would lower both" is true against one view. Against DrQ the spread is not lower (0.61 against 0.58 at likeness 0.5). Lab B prints 1.03 or 1.04; the text says the mean "does not move".
- Practice 4 calls only BigFish trustworthy but hides the spreads. StarPilot is 18.0 ± 0.7 against 20.3 ± 0.7: give them.

### Checked
- Design changes: 14 of 15 are done; change 7 only in part (above). The plan's comparisons, seeds, limits and outcome words match the results. That it was written before the finals rests on the author's record; I did not verify the order in time.
- Own summary code on all 19 final files: every central number and interval agrees to 0.01. Rerun: seven arms on 1,000 stored steps and both picture arms while playing, ten seeds each, all within 0.00005 of the saved scores; shift on 3,000 steps for seeds 2000 to 2004: four agree, seed 2002 gives 0.422 against 0.419 (run beside fewer runs; the README names this rounding effect). Every arm read line by line: ended and cut steps, pairing, the target's mask and no change while playing are right; no unguarded division found that these runs can reach.
- Fairness questions: both main results stand with equal weight in the ending; the disclosure opens section 7, before the results; the camera caveat stands beside the number.
- Labs against own models: 2,508 states of lab A (all changes, three stream settings) and 88 of lab C, no mismatch; 80 of lab B swept, a sample read.
- Layout at 390, 768 and 1280 px, root font measured as 16 and 32 px each time: no page overflow, no formula or page errors, labels at least 12.08 px; only code blocks scroll. Pictures looked at for 390 and 1280 at both sizes and 768 at 32. Lab A at 390 / 32: largest gap from a control to a drawing 816 px, to the text 719 px, window 844: passes the rule, which measures gaps and not the way from the top (1,036 px).
- Links: every site link on the built page answers, and every lesson link is in the navigation. All 65 hashes agree; sources are older than the build.
- Practice 1 to 6 worked: answers right. No answer found in the body.
- Sources. Opened as text: CURL Table 1 and E.4, Cetin's table, DrQ-v2. Through a page reader: SPR ablations, RAD Table 2, SODA Table I, SVEA, Almuzairee, Ma 2023 and 2024, DrQ. The quoted numbers agree. Li: only the crop column was seen (in Table 5); its CURL column was not. DrAC was not opened.

### Not checked
The encoder swap and the 500-step runs were not rerun, only recomputed from the saved files. `test_pond.py` was read, not run. DrAC, Li's CURL column and SVEA's score tables.

Scripts and output: scratchpad/closure/rl-rep/.

## Corrections (25 December 2026, author, after closure review round 1)

**Blocking**
1. Mirror arms: a picture is unmet only if neither it nor its mirror image was stored (`seeing(..., mirrored=True)`, new test). Both arms run again, scores identical. Exchanged +0.16 [+0.08, +0.25], false labels +0.02 [-0.04, +0.08], 149 to 243 pictures. Text and figure changed. (The review gives +0.17 as a mean of ten runs; ours is the middle-half mean.)
2. Section 7 says what the test shows and does not show; 75% is the second line in the figure (`pond.py` computes it: 75.0%, 0.145 and 0.158 of the best return); the true-state row is explained; section 2 points ahead.
3. Weights 0.001 and 0.003 tuned by the old rule, plan and sentences written first (`research.md`, section 19). Weight 0.003 on ten fresh seeds against shift: -0.01 [-0.10, +0.18], not settled. The page tells both and says that the result depends on the weight.
4. The four intervals, the two captions, and one paragraph on the summary and on paired differences.
5. "Replaces data" limited to 500 against 1,000 steps, with its interval; the other comparison is called not settled.
6. The untested cause is deleted; the swapped step sizes are in the list.

**Minor.** All ten: "the gain travels"; step sizes named; about 22 comparisons and nine seeing tests without correction (the new ones included); dense layer, normalisation, tanh, slow copy and the coin for the mirror; batch 64 above the true state, reason not tested; the shifted arm's own fall; SVEA; SPR at one step and none; "averaging first"; the spreads in practice 4.

**Also.** `Table` in `RrlShared.jsx` is now the version of `SacShared.jsx`. `check_numbers.py` checks the new numbers. The mirror interval's lower end is printed as +0.20 (0.2046).

## Closure review, round 2 (25 December 2026, same independent reviewer)

**ACCEPT.** All six blocking points and all ten minor points of round 1 are fixed on the built page.

### Checked by own runs
- **Seeing.** Both mirror arms trained again, unmet pictures counted by own code: exchanged +0.162 [+0.077, +0.246], false labels +0.017 [-0.035, +0.084], 149 to 243 pictures, scores equal to the saved ones within 0.00005. The +0.17 of round 1 was a plain mean (0.166). The seven other arms are unchanged. The different counting is told before the numbers.
- **What the test shows.** The sentence changed last is right: plain (+0.12), matching 0.1 (+0.24) and both mirror arms (+0.16, +0.02) lie left of the 75% line (+0.33), as drawn. This is about the summaries; single matching runs lie to the right. Figure looked at for 768 px / 16 px and 1280 px / 32 px.
- **Small matching weight.** All ten seeds 4000 to 4009 of both arms run again, within 0.00005. Own summary: 0.625 against 0.576, paired -0.012 [-0.095, +0.180]; the plain mean of the pairs is +0.038, because two runs gain 0.37 and 0.44. The plan's rule was followed: the lower end is below -0.05, so "the harm is gone" is not said. Section 7 says harm at 0.1, neither harm nor help settled at 0.003, no verdict on CURL. Ending and practice make no claim about it.
- **Intervals, "replaces data", slowdown.** All agree with report.py and the round 1 recomputation. The lower end +0.20 is right (0.2046); the +0.21 of round 1 rounded a rounded number. Counted from report.py: 23 comparisons and nine seeing tests; "about 22" is fair.
- **Regressions.** 21 tests pass; 69 hashes agree; newest listed source 03:36:03, build start 03:40:33; 21 site links answer. At 390, 768 and 1280 px with a measured root font of 16 and 32 px: no page overflow, no errors, labels at least 12.08 px, no table cut, also not at 31 widths from 330 to 1440 px. Largest gap from a control 816 px at 390 / 32 (window 844). Labs: 2,508 states of A and 88 of C without a mismatch.

### Minor, optional
- Beside 0.63 against 0.58 and -0.01, half a sentence would help: two of the ten pairs gain much, and the middle half leaves them out. The general paragraph on paired differences covers it already.
- Weight 0.01 (hurt in the reviewer's six runs) is only in data-provenance.md. Not a gap: the page claims nothing between 0.003 and 0.1.
- data-provenance.md, "Training runs", names only the weights 0.1, 0.3 and 1 as tuned; 0.001 and 0.003 follow two paragraphs later.
- SVEA: "the target's picture too" follows from the paper's statements that the shift is applied to all methods by default and that its base equals DrQ. The paper also calls the target's data "unaugmented", meaning the strong change. The sentence is right in substance, but an inference.

### Not checked
Tuning runs of the small weights (read, not rerun); that section 19 of research.md was written before its runs; SVEA read through a page reader, not in its PDF.

## Edits after acceptance

Two wording changes by the module editor after round 2: section 7 explains why the paired difference (-0.01) and the two summaries (0.63 and 0.58) do not match (checked against runs/after-*.json: two pairs of ten gain 0.37 and 0.44), and the page no longer speaks of a reviewer. data-provenance.md names the later weights where the tuning is described.

## Edit after acceptance: settings audit (25 December 2026)

By the module editor. A later audit widened the step-size search downwards. The chosen settings stand; the page and the data note now say what was tried and what came out. The table component also got the late-font fix. The edited sentences have not been looked at as rendered; the module read-through does that.

## Edits after the read-through of the whole module (25 December 2026)

Four readers read the 32 lessons in order. Following their reports, the editor changed sentences and links in the lesson text only (terms, pointers to the owning lesson, claims that disagreed with another lesson). No result, program or lab changed. The changed passages were looked at in a browser at 390 and 1280 px; there was no page overflow and no page error.
