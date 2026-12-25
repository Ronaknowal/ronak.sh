# Hierarchical RL (Options, Goal-Conditioned, HAM): review record

## Author record

Revision 1, 25 December 2026. This is the author's own check, not an independent review. Design, run plan with outcome sentences, results and the 14 required changes one by one: `research.md`, sections 12 to 12.4.

**What was built**

- Page: `src/learn/data/topics/hierarchical-rl.jsx`. Eleven teaching sections, eight drawings, four labs, eight practice tasks. Two marked branches (sections 4 and 10).
- Drawings, labs, styles: `src/learn/components/lesson-labs/hierarchical-rl-reading-flow/`. Lab model: `src/learn/data/hierarchical-rl-model.js`. Results: `src/learn/data/hierarchical-rl-results.js`, written by `make_results.py`.
- Programs, saved output, results, README and data note: `public/learn-code/hierarchical-rl/`.

**Checks run** (outputs in `evidence/`)

- `check_numbers.py`: seven printed outputs against the saved ones, and 34 passages with numbers against the saved runs. The two learning tables of section 6 are generated from the results.
- `check_labs.py` with `lab_states.mjs`: the world and the models of labs 1, 2 and 4 against Python in 975 states. Lab 3 shows numbers saved by `first_arrival.py`.
- `practice_check.py`: tasks 1, 2, 3, 4, 6; the printed functions of task 5 are run as printed (the faulty one fails all three tests).
- `test_hierarchical_rl.py`: options, ends and cuts inside an option, looking inside never changes the moves, the relabelling formula, repeatability.
- `browser_check.cjs` at 390, 768 and 1280 wide with a root font of 16, and 390 and 1280 with 32 px (printed in each run); `check_page.mjs`; links against the navigation. The only remarks left are the ways of section 4 that run through the letters of the gates; the line is interrupted behind each letter.

**Limits**

- One invented farm, tables only, step size 1, one cut. No network was trained; HER, HIRO, HAC, FeUdal Networks and option-critic with networks are described from their papers.
- Why gate whistles help at the trough although the first arrival is later, and why "keep going" is slower for gate s although it arrives sooner, was not tested; the page says so.
- For moves alone and for all four goal learners the best share of random choices was 1, the edge of the range.
- Option-critic: exact gradients, two options, three starting tables; not a test of the published algorithm, which did shrink for its authors.
- Reuse of the same whistles over many tasks is named as a reason for them and was not tested.
- Most papers were read in part; the page and `research.md` section 10 say which parts. Recent work: one dated paragraph, no survey.
- At a root font of 32 px and 1280 wide the second lab is taller than the window (1,034 of 900 px from the top of the drawing to the last control).
- Not tested: a full site build, a screen reader, browsers other than Edge.

## Closure review, round 1

25 December 2026. Independent review; the reviewer did not write the lesson. **Verdict: NOT ACCEPTED.** The numbers reproduce. Eight places on the page need text changes; no program has to be rerun.
Review copy: port 7627, build start 25 Dec 03:17:08; every topic source is older. All 56 hashes in `ledger-row-proposal.json` match. Scripts and output: `<scratchpad>/closure/rl-hier/`.

### Blocking

1. **Section 6 summary and closing: backward replay against the whole whistle learner.** "Replaying the walk backwards gives a similar jump without any value for a whistle" rests on the same-steps test and does not say so. With own steps it holds in one place only. Trough: 3,800 against 4,325, difference 525 steps, 95% interval -950 to 2,050 (not settled), and 10% of the replay runs need more than about 36,000 steps against about 9,600. Gate s: 1,175 against 150, whistle values sooner by 1,025 (800 to 1,275), about 8 times. The page never compares these rows. *Fix:* say both with intervals beside the table, and limit the summary (and the "cheap rivals" row of section 11) accordingly.
2. **Section 6, after the arrival lab:** whistles "move the search to certain places, and that helps when the goal, or the way to it, lies there". Three sentences earlier the search for the trough, whose way leads through gates, got longer (1,075 to 2,518). Of the 90 field cells behind a gate only 46 are found sooner. *Fix:* "helps the search when the goal lies near such a place". In section 11 the row "here the way to both goals leads through gates" gives as the reason what section 6 calls untested; state it as what was seen, and mark the closing rule as a reading of two goals on one farm.
3. **Section 2, after the time lab:** "The longer the whistle, the more a single γ overrates it" is false in states of that lab. Both times 1 to 7, γ = 0.5: excess 0, 2.00, 2.50, 2.25, 1.63, 0.81, -0.09. It also shrinks from some length on at γ = 0.6, 0.7 and 0.8, and is 0 at γ = 1. *Fix:* limit it to γ = 0.9 and this gate, or say the error depends on both.
4. **Sections 7 and 8: a hidden part of the program.** `goals.py` learns only after a walk has ended and goes through it from the last step to the first, in every arm. The page does not say so, although section 6 has just shown how much this does. It matters: own goal only, 10 runs, 20,000 steps, 0.048 backwards and 0.005 forwards. The four older rows come in random order, so that arm differs from "later goals" in order as well as in goals. My controls keep the conclusion: later-goal rows of old walks in random order 0.264, older walks replayed whole and backwards 0.055, older rows as shipped 0.049, later goals 0.310. *Fix:* disclose the order and name the second difference; optionally add these controls.
5. **Counts without intervals, and how unsolved runs count.** Exact 95% intervals: 0 of 100: 0 to 3.6%; 1: 0 to 5.4%; 3: 0.6 to 8.5%; 92: 84.8 to 96.5%. None is on the page (sections 6 and 9), though the module's rule asks for them. That an unsolved run enters the median as later than every solved one stands only in a program's docstring. *Fix:* add both.
6. **Practice 7 is answered in section 11.** The text gives the flat agent with lasting random moves and the one with rewards over several steps, and what their success means; the table lists lasting moves, n-step targets and hindsight goals, which are the three controls of the solution. *Fix:* give results of controls in a new case and ask what they allow one to conclude.
7. **Practice 3 and 6 need the branches the route tells a first reader to skip** (hierarchically and recursively optimal: section 4; the margin of option-critic: section 10). Nothing marks them. *Fix:* "needs section 4" and "needs section 10" at the tasks, and the same for the items in the readiness list.
8. **Section 5:** looking inside "learns earlier about whistles than the whole update does" is untested and not true in general. Same random steps, 30 runs, first value of any whistle at D (median): trough 6,289 looking inside, 3,496 whole; gate s 1,042 and 154. Averaged over all cells looking inside is closer to the true values from 1,000 steps on (gate) and 5,000 (trough). *Fix:* drop the sentence or give both halves.

### Minor

- Arrival lab: 9 of 372 states read "1 times later" or "1 times sooner" (1,133 against 1,159).
- Crossing lab with random goals: in 42 of 342 states the two rounded row counts do not add up to the printed total.
- Share of random choices 1.0: the page says "the end of the range"; only the data note says that no larger share exists. Say it on the page, and that the moves-only dog then never uses what it learns to choose its steps.
- `data-provenance.md`: "Nothing was changed after them", but one test was changed after the finals. The new test separates the biased from the honest value (0.75 to 0.87 against 0.4 to 0.6); it would also pass with m = 3.
- Section 9 does not name the 20% random choices or the averaging step size of `plank.py`.
- "n-step target" in sections 5, 6 and 11: add the condition of the neighbouring lesson (right for the policy that chose the steps in between).
- Practice 8 is partly answered by section 3 ("paid once, so it can pay back only if the same whistles serve for many goals").
- HIRO without its correction "often does quite well": the paper says it can do quite well.

### Checked

- All 14 design changes are present. The outcome sentences match the results, apart from the summary in blocking point 1. Changes 13 and 14 are met in the letter; see points 2 and 5.
- Looking inside: the equality is a proof, told as one; equal in 60 of 60 of my runs for each goal. Own code, other random draws. Same steps: whole sooner by 1,975 and 700, replay by a further 1,550 and 50 (60 runs). Own steps, 50 runs: 16,425 / 2,775 / 7,075 / 5,150 at the trough and 5,050 / 925 / 850 / 200 at the gate (moves, replay, gates, whole). Plank 0, 0, 0, 93, 0 of 100.
- Shipped programs: eight own-step arms (12 seeds each) and two goal arms (3 seeds each) equal the saved runs; all seven printed outputs and the test are the same byte for byte apart from line ends.
- 88% and 86%: (18,000 - 6,000)/(18,000 - 4,325) and (5,200 - 850)/(5,200 - 150). The page warns that a share can hide a lot and gives 5.7 beside it: enough. No cause is given in the text for "keep going" or for the trough, apart from point 2.
- All practice answers recomputed; the faulty function fails 3 of 3 tests, the repaired one passes.
- Root font printed as 16 and 32 px at 390, 768 and 1280 px: no page overflow, no table or equation cut, no page error, 272 lab states at each size, all drawings at least 12 px. Largest gap from a control to a drawing or readout 467 px of 844. The planning lab at 1280 px and 32 px font: gap 374 px of 900, so it passes; its height of 1,034 px is not what the rule measures. 768 px with 32 px: largest gap 374 of 1,024, passes. The lines at the gate letters are interrupted and readable.
- Links from the built page: all lesson ids are in the catalogue; served files exist. No "next lesson" wording. Braces balanced.
- Sources, read in the saved texts of the papers: Sutton, Precup and Singh (Theorems 2 and 3), Jong and others, option-critic, Harb and others, HER, USHER, HAC, HIRO, FeUdal Networks, Nachum and others 2019, Park and others 2025, HAM (four kinds of state), MAXQ (definition of the hierarchical optimum), Sutton and Barto 17.2.

### Not checked

- The live arXiv pages; Dabney and others; whether the "read in part" notes describe what the author really read. Tuning runs were not repeated. No screen reader, no browser but Edge, no full site build.

## Corrections, 25 December 2026 (after closure review, round 1; by the author)

No program that made the final results was changed or run again. New: `goal_order.py` (small, 10 runs an arm), and more tables in `whistle_tables.py` from the saved runs.

Blocking points

1. Whistle values against backward replay (section 6 and the table in section 11). The sentence "a similar jump" is gone. On the same steps replay was sooner for both goals. On each dog's own steps: trough 3,800 (replay) against 4,325, difference -525 (95% interval -2,000 to 925), not settled; gate s 1,175 against 150, whistle values sooner by 1,025 (800 to 1,250), 7.8 times (5.8 to 10.0). Slowest 10% for the trough: more than 36,150 steps (16,235 to 46,650) against 9,585 (8,520 to 11,350). `whistle_tables.py` prints all of it. Its trough interval resamples the two arms separately and is a little different from the reviewer's (-950 to 2,050 for the whole dog minus replay, in our sign -2,050 to 950); the conclusion is the same.
2. "or the way to it" is gone. The page gives 46 of 90 cells behind a gate, now printed by `whistle_tables.py`. The closing rule is called a reading of two goals on one farm.
3. Section 2: limited to gamma = 0.9 and this gate, with 2.50 and -0.09 at gamma = 0.5 as the counterexample.
4. Section 7 says that every goal dog learns after the walk, from the last step to the first. Section 8 names the second difference (order) and shows `goal_order.py`, marked as added after the review. Shares after 20,000 steps: own goal backwards 0.042, forwards 0.005; older rows in random order 0.050; older walks whole and backwards 0.050; later goals of older walks in random order 0.260 (0.256 to 0.267); later goals 0.314. Later-goal rows minus older rows, both in random order: 0.209 (0.204 to 0.218). The page now says that the gain lies mostly in the goals.
5. Exact intervals (Clopper and Pearson) for 0, 1, 3 and 92 of 100 in sections 6 and 9. Section 6 says that an unsolved run counts as later than all solved ones.
6. Practice 7 is a new case with made-up control results.
7. Practice 3 and 6 and the readiness items that need sections 4 and 10 are marked.
8. The sentence in section 5 is dropped.

Minor points

- Arrival lab: "less than 5% apart" in place of "1 times later". Crossing lab: the total is the sum of the two printed row counts, and the page says the numbers are averages.
- Random share 1.0: no larger share exists; the page says that the dog with moves only never uses what it learned to choose its steps.
- `data-provenance.md` names the test that was changed after the final runs and what was added after the review.
- Section 9 names the 20% random choices and the averaging. HIRO without the correction: "can do quite well". The condition for n-step targets is in sections 5, 6 and 11, with the link to the Monte Carlo and TD lesson.
- Practice 8: some pieces now lose time, so section 3 does not answer it.
- Table: now the one of `sac-reading-flow/SacShared.jsx`, with this lesson's class names.

Checked after the changes: the test file; 57 statements against the saved runs (`check_numbers.py`); `practice_check.py`; 975 lab states against Python; `check:content` and `check:repository`; a one-lesson build; 390, 768 and 1280 px with a printed root font of 16 and 32 px, 272 lab states each, no page errors and no page wider than the window. Known remark: ways in the first drawing pass under the letters of the gates, on purpose.

## Closure review, round 2

25 December 2026, by the reviewer of round 1. **ACCEPT.** The eight blocking points are fixed; no regression found.

What was done:

- Changed paragraphs read as rendered. Replay against whistle values: sections 6 and 11 agree with each other and with the output of `whistle_tables.py` (trough not settled, gate about 8 times sooner, slowest 10% 36,150 against 9,585), and the same-steps bullets are marked as such. The closing names no figure and does not contradict them.
- `whistle_tables.py` and the test file rerun: output identical to the saved files. The eight outputs shown on the page equal the saved files.
- `goal_order.py` read line by line. Its three new arms rerun for 3 of the 10 seeds and the three arms it takes from `goals.py` for 2: all equal to the saved runs. The reviewer's own control of round 1 (other seeds) gave 0.264 for later goals of older walks in random order, against 0.260 here. "The gain lies mostly in the goals" is supported on this farm. The record says that the test was added after the review and run twice.
- Practice 7: the four intervals recomputed and right. Practice 8: 6.5 hours, 19.2, so from 20 pieces: right.
- 59 of 59 hashes match; the newest of these files is from 08:16:42, the build from 08:16:49. Lesson links are in the catalogue; the linked programs and notes are served as they are in the repository.
- Browser, 390, 768 and 1280 px, measured root font 16 and 32 px: no errors, no page, table or equation wider than its place. Largest gap from a control to what it changes: 467 px of 844. Arrival lab, 372 states: readout agrees with its own numbers, 9 states "less than 5% apart". Crossing lab, 342 states: totals agree between text and drawing. The other two labs were not swept again.
- Pictures of the drawings, the labs and the last two tables looked at.

Not done:

- The picture of the learning curves at 1280 px and 16 px was taken at a wrong place on the page. The other five are right. The repeat was refused by a safety check of the tools and left out. A picture at 768 px was also displaced, by the code panel above it, so a page that still moved while loading is likely, but this was not confirmed.
- Sources were not opened again in this round, and learning runs other than those named were not repeated.

Minor, may stay: practice 8 refers to task 3, which needs section 4, without saying so; section 6 rounds 11,350 to 11,000.
