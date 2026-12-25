# R2D2, Agent57 & Atari-Scale RL: review record

## Author record

Revision 1, 25 December 2026. This is the author's own check, not an independent review. Plan, sources, runs and the 13 required changes one by one: `research.md`, sections 14 to 16.

**What was built**

- Page: `src/learn/data/topics/atari-scale.jsx`. Eleven teaching sections, fourteen drawings, three labs, nine practice tasks. Marked deeper parts in sections 5, 6 and 9.
- Drawings, labs, styles: `src/learn/components/lesson-labs/atari-scale-reading-flow/`. Lab models: `src/learn/data/atari-scale-models.js`. Results: `src/learn/data/atari-scale-results.js`, written by `make_results.py`.
- Programs, saved output, training runs, scores, README and data note: `public/learn-code/atari-scale/`.

**Checks**

- `check_numbers.py`: nine saved outputs equal a new run; 95 comparisons of numbers in text, table and practice with programs and formulas, none bad.
- `check_models.py` with `lab_states.mjs`: 2,460 states of the memory lab and 724 of the ranking lab agree with Python; the 180 saved walks are legal.
- `test_atari_scale.py`: 11 tests (environment contract, fast version against the environment, stored start, inverse, memory formula against simulation, cut trace, novelty, walks, exact values, scores).
- `browser_check.cjs`: 390, 768 and 1280 px with 16 px and a real 32 px default font, 160 lab states each. `check_page.mjs`: formulas, words, every link to a lesson against the navigation.

**Limits**

- Nothing here runs an Atari game. Large results are quoted.
- The archive task was shortened after a first version in which almost nothing trained on pieces learned. The two main arms use different step sizes, each the best of three; on the tuning runs their order was the opposite.
- The network test copies exact values. It is not a test of Agent57.
- The lifetime score in the three-planner example is a stand-in with a constant of our own.
- R2D2 was read only as the anonymous review copy; Garivier and Moulines and EfficientZero only in the abstract (BBF's table repeats EfficientZero's figures).
- Two differences inside papers are reported on the page or in `research.md`: d_0 (0.001 and 0.0001) and the window (160 and 90).
- Not tested: a full site build, a screen reader, browsers other than Edge.

## Closure review, round 1 (25 December 2026)

Independent reviewer. **Verdict: NOT ACCEPTED.** Three blocking defects; each needs only text, plus one short rerun for the first.

**Blocking**

1. **Section 8, `two_networks.py`, arm `one_scaled`: the program does not do what the page says.**
   - The page says the targets are "divided by their own spread". The program first subtracts each policy's mean, then divides: `(q_sum - middle) / spread`. The subtraction is not mentioned.
   - At bonus 0.3 the policy with weight 0.1 lies exactly on the border of section 7 (0.1 x 0.3 = 1 - 0.97). All its values are equal and its spread is 1.6e-16, pure rounding error. The arm divides by that and learns amplified rounding noise for this policy. The same happens at bonus 0.03 with weight 1 (9.6e-17). On a computer that rounds differently this can be a division by 0.
   - Reviewer's runs (seeds 100, 20 runs, bonus 0.3; runs with at least 95%). Division alone with the shipped code: 0 of 20 at all four step sizes. Division alone, flat policy left undivided: 0, 9, 20, 20 for 0.001, 0.003, 0.01, 0.03. Subtraction alone: 17, 19, 8, 1. Both, flat policy left undivided: 20 at every size.
   - So the conclusion can stand, but not on the shipped arm as described. Fix: leave a policy with (almost) no spread undivided; either drop the subtraction or name it; rerun this arm; say that one policy's values are all equal. Beside the interval say what it shows: both arms are at the ceiling, so it cannot rank them. "Enough" rests on 20 of 20 (95% interval 83 to 100%).
2. **Section 6, Never Give Up's test: figures from two variants are joined.** 10,400 with and 3,000 without the lifetime factor are the 32-policy agent (Table 3). In that table Pitfall is 8.4k ± 4.5k with and 7.7k ± 0.9k without, so it did not go better without. It did for the single-policy agent (Table 1: 9.4k ± 2.2k with, 15.2k ± 9.4k without). Fix: name the variant of each figure, or cite only the paper's words that the factor was generally harmful in Pitfall.
3. **Sections 4 and 8: counts without intervals, summaries without a name.** 0 of 10, 26 of 40, 34 of 40, 10 of 10, 1, 19 and 20 of 20 have none on the page or in the output. Exact 95% intervals: 0 to 31%, 48 to 79%, 70 to 94%, 69 to 100%, 0 to 25%, 75 to 100%, 83 to 100%. The speeds 1.14 and 1.34, their difference 0.21 and the 87% are interquartile means; the prose does not say so (difference of plain means: 0.14 [0.06, 0.22]). Fix: add the intervals to `run_summary.py` and the main ones to the text; name the interquartile mean.

**Minor**

- Section 4, bold sentence. The result repeats on 40 fresh runs: +0.22 [0.11, 0.30] with each arm's own step size. But solved runs were then 32 against 31, and at the same step size it is +0.28 [0.16, 0.38] at 0.003 and +0.06 [-0.06, 0.17] at 0.01. Better: "with each arm at its own best step size, the arm with a lead-in learned faster".
- Section 4: "best step size out of three" holds for the two main arms only; the others had four, on six runs. A zero start or a zero start with lead-in 2 never shows the label to the piece with the doors, so these arms could hardly come out otherwise: say so.
- Section 5: the formula has 0.001 and is credited to Pohlen and others, who use 0.01. The 0.001 is Agent57's setting.
- Compress drawing: the axis label "50" is drawn at 57, away from its guide line.
- Pieces drawing: the two dots at step 0 are cut by the left edge.
- Table 1 caption: the paper takes the maximum of the averaged curve, not the average of best windows.
- Practice 4: the listing in section 4 prints `start - lead`, the answer to line 1, and section 3 states the answer to line 6.
- `×9` in the key of the networks drawing: no such mark there.

**Checked**

- All 33 hashes; no source newer than the build. Nine program outputs equal on a rerun; 11 tests pass. Identical reruns: stored and stored with lead-in 2 (first and third ten runs of each), whole, zero, and the three bonus-0.3 network arms.
- Own code: speeds, differences, solved counts, Table 1 for both agents, cap 2,966.9% with one change of leader, 23 games ahead and 1 level.
- The 13 design changes are present, except that "divided by their own spread" (change 1B) was built differently. The plan was followed; the plan's timing is taken from the record.
- All nine practices worked: answers right.
- 529 lab states read, none bad (all of labs 2 and 3; a grid of 165 states of lab 1). Farthest control below its drawing 611 px at 390/32, under one 844 px screen.
- 390, 768, 1280 px with measured roots 16 and 32 px: no page overflow, no errors, smallest label 14.4 px. The grid line behind "×N" is cleared by the label's outline: not a defect.
- 42 page links: lesson ids in the navigation, files served; no order wording.
- Sources read through a page reader: Agent57, Never Give Up, MEME, BBF, Machado, Toromanoff, Ape-X, Pohlen, SimPLe, abstract of EfficientZero.
- Neighbours: rows 9, 10, 11, 18, 19 by the relevant passages, rows 21, 22, 27 by search. The shared sentence on medians matches rows 10 and 11.

**Not checked:** R2D2 (52 games, the five names, 80/40/40, the comparison of starts), Garivier and Moulines, Munos, Agarwal; EfficientZero's "14 of 26, 3 runs" only through BBF's paper; external addresses not opened from the page; rows 4 and 7 not reread; no design found for row 30; no screen reader; tuning runs not repeated.

## Corrections (25 December 2026, after closure review, round 1)

By the author. Plan written before the runs: `research.md` section 17; results: section 18.

**Blocking**

1. `two_networks.py`, arm `one_scaled`: divides by the policy's own spread and does nothing else; a policy whose spread is below 0.000001 (`FLAT`) is left undivided. Step size chosen again on seeds 0 to 5 (0.03 at bonus 0.03, 0.01 at bonus 0.3), final runs again on seeds 100 to 119: 20 of 20 at both sizes. The page names the flat policy, links it to the border of section 7, gives 83 to 100% for 20 of 20, and says that the two good arms stand at the ceiling and cannot be ranked. New test: `test_flat_policy_is_left_undivided`. Drawing, summary and results file are refreshed.
2. Never Give Up: figures now come with their agent and table (single policy, Table 1: Montezuma 8.7k with and 3.0k without, Pitfall 9.4k and 15.2k; 32 policies, Table 3: 10.4k and 3.0k, 8.4k and 7.7k). Read in the text copy of the paper.
3. `run_summary.py` prints exact 95% intervals for all counts, and the plain mean beside the interquartile mean; the main ones are in the text, each summary is named. New test: `test_exact_interval`.

**Minor**

- Section 4: the bold sentence is worded as asked. The reviewer's 40 fresh seeds were run again with the shipped program, for both arms at 0.003 and 0.01, and are shipped. Both batches are printed; the page says that the speed gap came back and the gap in solved runs did not, and that at equal step size 0.01 the gain is not settled.
- Step sizes: three for the two stored arms, four for the others. The two zero-start arms are called a check, not a finding.
- Compressing function: 0.01 in Pohlen and others, 0.001 in Agent57 and here.
- Table 1 caption and the note below: maximum of the averaged curve.
- Drawings: "50" stands at 50; the dots at step 0 are whole; each key names a count that its drawing has.
- Practice 4: the faults of lines 1 and 6 are replaced by the negative index of the first piece and the slow copy that reads a foreign memory.
- Found while rereading: three sentences claimed more than was shown (first priorities "far better", a prize "never found", "the best arm needs a window"); reworded.
- Checks now: `check_numbers.py` 113 comparisons, none bad; 13 tests pass; `check_models.py` as before; `check:content` passes; browser passes in `evidence/`.

## Closure review, round 2 (25 December 2026)

**ACCEPT.** The three blocking points of round 1 are closed, and no regression was found.

1. **Divided targets.** `one_scaled` now divides by each policy's own spread and does nothing else; `FLAT` = 0.000001 is in the code and explained in the text. Rerun by the reviewer: both finals are identical to `runs.json` (20 of 20 at bonus 0.03 and 0.3), and all eight tuning cells give the printed values. The page states 83 to 100%, the ceiling, and that the two good arms cannot be ranked.
2. **Never Give Up.** The four pairs stand with their agent and table. The row "w/o RND" of Table 3 was read in the ar5iv copy and in the arXiv PDF: Montezuma's Revenge 3.0k ± 0.0k, Pitfall 7.7k ± 0.9k.
3. **Intervals.** Every count has an exact interval; the interquartile mean is named and explained; 0.21 stands beside 0.14 for plain means.
4. **Fresh runs.** The shipped second batch equals the reviewer's 160 runs value for value. Solved: 31 without and 32 with the lead-in, in the order the page gives. The bold sentence, "In brief" and the readiness list speak of speed or of repair, not of solved counts.
5. **Minor points** of round 1 are done. The two new faults of practice 4 are real, and the setup gives what is needed to find them.
6. **The author's three rewordings** claim no more than is shown.
7. **Drawings** `compress`, `pieces`, `starts`, `networks` seen at 768 and 1280 px with both root fonts: 50 at its place, dots whole, each key names a count in its own drawing.
8. **Regressions.** 9 program outputs the same, 13 tests pass, 33 hashes right, no source newer than the build, 42 links resolve, 529 lab states without a fault, no sideways overflow or page error at 390, 768 and 1280 px with a measured root font of 16 and 32 px.

Left as it is, not a defect: the faint grid line behind some "×N" counts. Not rerun in this round: the finals of the arms that did not change (rerun in part in round 1).

## Edits after the read-through of the whole module (25 December 2026)

Four readers read the 32 lessons in order. Following their reports, the editor changed sentences and links in the lesson text only (terms, pointers to the owning lesson, claims that disagreed with another lesson). No result, program or lab changed. The changed passages were looked at in a browser at 390 and 1280 px; there was no page overflow and no page error.
