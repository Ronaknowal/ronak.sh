# Model-Based RL (Dreamer, MuZero, World Models): review record

## Author record

Revision 1, 25 December 2026. This is the author's own check, not an independent review. Plan, sources, run plan, the 13 required changes of the design review and the results: `research.md`, sections 13 to 15.

**What was built**

- Page: `src/learn/data/topics/model-based-rl.jsx`. Twelve teaching sections, ten drawings, four labs, eight practice tasks. Three marked branches (sections 2 and 3; 7 and 8; 12).
- Drawings, labs, styles: `src/learn/components/lesson-labs/model-based-rl-reading-flow/`. Lab model: `src/learn/data/model-based-rl-model.js`. Results: `src/learn/data/model-based-rl-results.js`, written by `make_results.py`.
- Programs, saved output, results, README and data note: `public/learn-code/model-based-rl/`. `many_sac.py` is a marked copy of the SAC lesson's file; that file is unchanged.

The design had eleven drawings. Two became labs 1 and 2 (the night, the drift); a drawing of the waits was added.

**Checks run** (outputs in `evidence/`)

- `check_numbers.py`: printed outputs against the saved ones, and the numbers in the text against programs and saved runs. The tables of runs are generated from the results.
- `check_model.py` with `dump-model.mjs`: all four lab models against a Python version in 929 states.
- `practice_check.py`: the numbers of tasks 1 to 5; the code of task 6 is run as printed: the faulty version fails each of the three tests, the repaired one passes.
- `test_model_based.py`: maze, same walk until the first arrival, exact values of greedy walks, the rule for "good", true and learned pendulum model, the search, the shared starts. `test_pendulum.py` unchanged.
- `repeat_saved_run.py`: our SAC copy with one update per step repeats ten saved runs over 3,000 steps with difference 0.
- `browser_check.cjs`, `check_page.mjs`: `evidence/browser.txt`, `evidence/page.txt`. Widths 390, 768 and 1280 with a root font of 16 and of 32 px, 190 lab states each: no page overflow, no page error; only code blocks scroll. One remaining note of the script: in one of the 190 states (lab 4, 5% of the lines) the walk passes the start again; the letter S now has its own ground, so it stays readable. After this run two links (value iteration, MDPs) were added to the text and only the text check was repeated.
- Every internal link was found in the generated navigation. `npm run check:content` passed (it checks articles, not lessons).

**Limits**

- One race on one easy task that favours the model; ten runs; checks every 200 steps, so the steps at which a run "works" are coarse. In the maze checks come every 100 steps, and waits near 100 cannot be told apart from shorter ones.
- SAC's best setting lies at the edge of what was tried (four updates per step). The model's step size was never tuned.
- The network of the final model uses ReLU, the pilots used SiLU; changed before the first pendulum run to save time.
- Tuning runs stopped as soon as they worked, for both learners.
- Seconds come from a shared laptop, one run of each learner alone (29 s for 1,400 real steps, 191 s for 5,000). Five SAC runs side by side cost 54 s each, so seconds depend on the program. The page's first sentence on computing time rested on this one timing; it is withdrawn, see Corrections.
- `missing_lines.py` was written after the result it explains had been seen. The comparison at the gate was planned; the look into the notebooks was not.
- He and others, the 2026 paper of Barkley and Fridovich-Keil, and Asadi and others were read in the abstract only, and the page says so. DreamerV3 was read as arXiv version 2, not in Nature.
- Not tested: a full site build, a screen reader, browsers other than Edge.

## Closure review, round 1

25 December 2026, independent reviewer. **Verdict: NOT ACCEPTED.** All printed numbers were reproduced; the seven blocking defects are in sentences and labels. No learning run has to be repeated; defect 4 needs a few timings.

### Blocking

1. **Sections 1 and 2: "did nearly the same" contradicts the result.** The notebook's wait is 0.56 [0.52, 0.75] of the pile's, and 428 [396, 442] against 675 [589, 732] with 5 updates. A reader of the short route meets only "nearly the same". The 57 equal runs come from checks every 100 steps: the same 100 seeds checked every 10 steps give 44 against 89, ratio 0.49 [0.41, 0.61], shorter in 73, longer in 9, equal in 18. *Fix:* say that the pile gives most of the gain and the notebook waited about half as long here, in both places; say that "equal" means "at the same 100-step check". Both learners were good at about step 1,400.
2. **Maze tables: what differs between the arms, and how failures enter, is not told.** Every learner has its own step size and exploration rate, chosen from nine settings: 0.1 and 0.05, 0.2, 0.05, 0.1, 0.1; at the gate 1.0 (last result) against 0.1 (counts, pile). Runs that never become good count as later than all others in the medians (7,502; among the 69 good runs alone it is 6,380). *Fix:* one sentence on the settings and one on the medians, at the first table; repeat the step sizes at the gate table.
3. **Section 3: "missed the best way more often, in 31 runs against 23" has no interval and is not settled.** Same seeds: 11 runs only with counts, 3 only with last results, exact paired p = 0.057. With the same step size for both (0.1) the last result misses it in 28 runs. The other half holds: 14 against 5 runs that never arrive, p = 0.022; the share of the best value differs by 0.125 [0.080, 0.173] at equal step size. *Fix:* "31 against 23, not settled", exact 95% intervals for all failure counts of both maze tables and of the race (6 of 100: 2 to 13%; 23: 15 to 32%; 31: 22 to 41%; 0 of 100: 0 to 4%; 0 of 10: 0 to 31%).
4. **Section 11, computing time.** "Less computing too" rests on one timing each, of runs of different length (1,400 and 5,000 steps); the plan allowed seconds only if every run of one arm lies above every run of the other. My repeats: model 27.7, 20.4, 22.2 s; SAC 183.1, 183.2 s, so the order holds for whole runs alone. It does not hold until both work: five SAC runs together cost 49 to 54 s each, about 11 s for their first 4,000 updates, against roughly 10 s for the model. *Fix:* rest the section on steps, gradient steps and imagined moves; give at least three seconds per learner, also scaled to "until it works"; say that the order depends on how SAC is run. Delete "less computing too".
5. **Section 11: the model arm does more than the page says.** `pendulum_model.py` puts each predicted cosine and sine back on the circle, cuts the speed at 8 (a constant of the true world), and starts each search from the rest of the last plan. SAC reads rewards times 0.1. *Fix:* one or two sentences.
6. **Section 11: closing claims beyond the runs.** "Both learners tuned equally ... as many updates for the rival as help it": the model's step size was never tuned, and SAC's four updates were the edge of what was tried. "As good as SAC" for the hand rule (-140.1) is an unsupported equality. *Fix:* "the same number of settings for each, and what was not tuned said openly"; "about SAC's score".
7. **Practice 6: the printed tests do not run on the faulty code as the comments say.** They start with `book = {}`; the faulty `night` then stops with a KeyError and never gives "above 1". *Fix:* say that the faulty version needs `book = np.zeros((3, 2, 3))` in the tests.

### Minor

- Section 10 says 0.903, lab 4 shows 0.902 (0.9025 in both). Use one.
- Lab 1 offers "pile" before the page explains it. One sentence before the lab.
- Practice 3 and 4 are "core" but need sections 8 and 7, which the short route leaves out. Say so.
- Section 3: `missing_lines.py` came after the result. No setting or summary was changed by it, so this does not block; "Afterwards we looked into these notebooks" is enough.
- Dreamer-CDP: DreamerV3's 14.5 is copied from its paper, and the authors say "matches". Say so.
- Barkley and Fridovich-Keil: with a perfect model MBPO does not consistently surpass SAC in four of six tasks. "Below ... on several even with a perfect model" is stronger than that.
- Dreamer (2020) predicts whether the episode goes on only in tasks that can end early.
- Section 9: "every move ... better than average somewhat more likely" is not exact for a softmax step; "raises the numbers of" is.
- Drawing of the waits: the marks hide the interval of "notebook, 50 updates" and one end of two others. Smaller marks.
- Lab 4, bench at 15%: the promise is 0 and no walk is drawn, because the gardener pushes at S. A few words would help.

### Answers to the open questions

- **Design changes:** all 13 are on the page or in the programs; change 8 only in part (defect 4). ReLU was used in every counted run and stopping a tuning run once it works cannot change the choice: fair, no word needed on the page.
- **Three repeats of the true equations are enough.** Ten give -152.2 to -151.7, against -154.0 for the model and -140.9 for SAC. "The limit here is the planner" stands for this planner and these starts.
- **20 against 30 steps ahead:** five draws each give -150.0 to -147.2 and -159.2 to -156.7. The sentence holds.
- **Row 17:** `many_sac.py` and `sac.jsx` agree with that row's hashes; our copy differs only in marked places. No contradiction found.
- **DreamerV3:** more than 150 tasks, 10 Minecraft runs, 5 runs and 1 on ProcGen, and the ablation were found in arXiv version 2.
- **Search:** nothing beyond the scope table; MuZero's search is only named and linked.

### Checked

Maze, gate and race tables from the saved runs with own code; model seeds 3009 and 3010 and SAC seeds 3001 to 3005 rerun with the same steps and last scores; 77 hashes; sources older than the build; all lab models over their states; practice 1 to 8 worked, 3 to 6 also by program; every link of the built page. Pictures looked at for 390, 768 and 1280 px with measured root fonts of 16 and 32 px: no page overflow, no page error, smallest drawing label 14.4 px, only code blocks scroll. Numbers of PlaNet, Dreamer, DreamerV2, DreamerV3, Dreamer 4, World Models, the 2019 benchmark (tasks, steps, runs), Barkley and Fridovich-Keil and Dreamer-CDP found in the papers; PETS, TD-MPC2, value equivalence, He and others and the 2026 paper in their abstracts. (Correction, reported by the reviewer: at 768 px with a 16 px root font the page was measured and photographed, but those pictures were not looked at. Round 2 should look at them.)

### Not checked

MBPO's and Van Hasselt's numbers, TD-MPC2's three runs, PETS's ten runs and curves, MuZero's own text; the Nature text of DreamerV3; `doubt.py` was not rerun; control distances were taken from the author's log; no screen reader, no other browser. Scripts and pictures: scratchpad `closure/rl-mbrl/`.

## Corrections

25 December 2026, author, after closure review round 1. No learning run was repeated or changed. One short run was added (`dyna.py fine`).

**Blocking**

1. *Notebook and pile.* Sections 1 and 2 now say that the pile gives most of the gain and that the notebook waited about half as long. The 57 equal runs are split: 51 good at the same 100-step check, 6 never good with either learner. The finer numbers come from a new command, `dyna.py fine` (`results/maze-fine.json`): 44 and 89 steps, ratio 0.49 [0.41, 0.61]; notebook earlier in 73 runs, pile in 9, equal in 18 (10 of them not good within its 4,000 steps in either arm). They agree with the reviewer's.
2. *Maze tables.* Step size and exploration rate of every learner stand before both tables, and at the gate in the caption too. The caption says how runs that never become good enter the medians.
3. *31 against 23* is called not settled, with the exact paired p = 0.057; 14 against 5 has p = 0.022. Exact 95% intervals stand beside all failure counts of both maze tables and of the race. `dyna.py report` prints them all.
4. *Computing time.* The claim is deleted and the page has no seconds. The section rests on real steps, gradient steps and imagined moves, and says that these do not decide who paid more. This replaces the sentence of section 15 of `research.md`.
5. *What the model arm does besides* is told: circle, speed cut at 8 (a constant of the true world), search started from the rest of the last plan. SAC's rewards times 0.1 are named.
6. *Closing claims.* "Tuned equally" is gone; the untuned step size and the largest number of updates tried are named. The hand rule reaches "about SAC's score".
7. *Practice 6.* Both versions now have their own `new_book()`, so the printed tests run below either. `practice_check.py` runs both exactly as printed: the faulty one fails all three, the repaired one passes all three.

**Minor**

- Lab 4 rounds 0.9025 to 0.903, like the text (the output of `maze.py` shows 0.9025).
- The pile is explained before lab 1.
- Tasks 3 and 4 say in their titles and in the introduction which deeper section they need.
- `missing_lines.py`: "Afterwards we looked into these notebooks".
- Dreamer-CDP: DreamerV3's number is copied from published results, and the authors call it a match.
- Barkley and Fridovich-Keil: "not consistently above" SAC with a perfect model, tried on six tasks.
- Dreamer 2020: the end of an episode is predicted in tasks that can end early.
- Section 9 describes the softmax step exactly.
- The drawing of the waits shows each interval as a box and the median as an upright line.
- Lab 4 says when the gardener only pushes at S.
- The table is the version of `SacShared.jsx`, with our class names.

**Sources looked up again, in the texts of the papers**

- MBPO: Ant at 300,000 steps against SAC at 3 million; mean of five trials; 20 or 40 updates a step (Appendix C); one-step pieces on Hopper; the bound that is best without a model. Confirmed.
- Van Hasselt and others: roughly 25% higher at 100,000 interactions, higher in 17 of 26 games, 5 seeds. Confirmed and now on the page.
- TD-MPC2: 104 tasks, 3 seeds. Confirmed.
- PETS: 10 experiments, largest reward so far. Confirmed. "The reward formula is given" was not found there and is removed.
- MuZero: its hidden state need not match the true state or allow the picture to be rebuilt. Confirmed in its text.
- Asadi and others: the abstract names a bound on the error over several steps. Confirmed; only the abstract was read.
- DreamerV3: the claim that every one of ten runs found a diamond is removed. The page now quotes "reliably" and gives 10 runs.

**Checks after the corrections**

- `check_numbers.py`: 34 results in the text against the shipped files, none wrong. `practice_check.py`, `check_model.py` (929 lab states), `test_model_based.py` (8 tests), the pendulum tests and `npm run check:content` passed. `dyna.py report` and `race.py report` print the shipped outputs.
- Layout on the final text in Edge at 390, 768 and 1280 px, with a root font of 16 and 32 px: `evidence/browser.txt`. Links and headings: `evidence/page.txt`.
- Every sentence with a result was read again, the short route, closing, practice and summary included.
- Not done: the learning runs and `doubt.py` were not repeated; no full site build; no screen reader; no other browser. The result files still hold times in seconds; the page does not use them.

## Closure review, round 2

25 December 2026, same reviewer. **Verdict: ACCEPTED.** All seven blocking defects and the minor points of round 1 are corrected. No blocking regression was found.

**Checked**

- *Notebook and pile.* The page tells both parts (most of the gain; about half the wait). 57 = 51 + 6 agrees with the saved runs. `maze-fine.json` agrees with my own round 1 runs in all 100 seeds for both learners: 44 and 89, 0.49 [0.41, 0.61], 73, 9, 18. The page presents the finer check as a repeat made because the first was coarse; `data-provenance.md` says that it was added after a review. That is enough.
- *Maze tables.* Settings, the rule for runs that are never good, all exact intervals, p = 0.057 ("not settled") and p = 0.022 recomputed and correct.
- *Section 11.* No seconds and no claim about who paid more, in the body, closing, practice or summary. The three helps of the model arm, SAC's rewards times 0.1, what was not tuned, and the hand rule are told as they are in the programs.
- *Practice 6.* Both versions with the tests below them, as printed: the faulty one fails all three, the repaired one passes all three.
- *Minor points* of round 1: each found corrected on the page.
- *Papers, in the text:* MBPO (Ant at 300,000 against 3 million steps, five trials, 20 to 40 updates, SAC with as many updates), PETS (8 and 125 times, 10 experiments, largest reward so far, four tasks), TD-MPC2 (104 tasks, 3 seeds), Van Hasselt and others (roughly 25%, 17 of 26 games, 5 seeds).
- *Regressions.* 78 hashes agree; no source of the lesson is newer than the build; `test_model_based.py` and `test_pendulum.py` pass; the reports of `dyna.py` and `race.py` equal the shipped outputs; every lesson link is in the catalogue and the nine served files answer 200.
- *Layout,* fresh profiles, measured root font 16 and 32 px at 390, 768 and 1280 px: no page overflow, no page errors, smallest drawing label 14.4 px. Looked at: all drawings, labs and tables at 768 px with 16 px; at the other five sizes the drawing of the waits, lab 4 with the bench at 15%, and four tables.

**Optional, not blocking**

- With 390 px and a 32 px font, each card of "What the two spent" begins with a lone ":", because its first heading is empty. A heading such as "Count" cures it.
- The introduction still promises to compare real steps "with the cost in computing". "With the work done in the computer" fits section 11 better.

**Not checked:** MuZero's text and Asadi's abstract; the learning runs were not repeated in this round; `doubt.py` was not rerun; no screen reader, no other browser.

## Edits after acceptance

Two changes by the module editor, both suggested in round 2: the introduction says "the work done in the computer" instead of "the cost in computing", and the first heading of the table "What the two spent" is "Count" instead of empty.

## Corrections after the settings audit

25 December 2026, author. Two searches had ended at their edge. Plan, rules and amendment: `research.md`, section 16. This section replaces points 2, 3 and 6 above where they differ, and every number for the gate or the race in the parts before it.

1. *The hedge that gives way (section 3).* All three learners got nine more settings with step sizes 0.003, 0.01 and 0.03. The choices are now 0.03, 0.03 and 0.01, inside the grid. New finals on seeds 2001 to 2100 and a repeat on seeds 8001 to 8100, which had not been run before. Counts minus last result: 0.032 [0.012, 0.056] and 0.041 [0.022, 0.063], in place of 0.089. Counts minus pile: 0.023 [0.012, 0.035] and 0.025 [0.009, 0.040], in place of 0.040. The sentences on 31 against 23 and on 14 against 5 are removed. The page tells that the first search gave the bigger difference, and why. The count of the notebooks with missing lines was made again on the new runs (all 27).
2. *The race (section 11).* SAC got 8, 16 and 32 updates per step; 32 was chosen, again the largest, and the page says so. Ten finals with 32, stopped at 2,000 real steps: median 900 against the model's 600, ratio 1.5 [0.7, 2.3]. **The headline changes:** "needed fewer real steps" is now "not settled" against SAC's chosen setting. It stays against SAC with 4 updates, whose row is kept. The row with 16 updates comes from the auditor's saved runs, summarised by our program (our own tuning runs with 8 and 16 are identical to the auditor's); its two runs that never work are counted. "Its slowest run was earlier than SAC's fastest" is said only of 4 updates. The table of counts, the drawing and the sentences on gradient steps follow.
3. *Also changed:* the outputs of `dyna.py`, `race.py` and `missing_lines.py`, the data note, the README, the results file, `check_numbers.py`, the solution of practice task 7 (search on if the best setting lies at the edge).

The learned model was not tuned again: its four settings are a small grid and its choice lies at the edge of it. The page says so.

*Checks after these corrections.* `check_numbers.py` (37 results, none wrong), `practice_check.py`, `check_model.py`, `test_model_based.py` (8), the pendulum tests and `npm run check:content` passed. Layout in Edge at 390, 768 and 1280 px with a root font of 16 and 32 px: `evidence/browser.txt`; the changed passages, tables and the drawing were looked at in all six. *Not done:* no last score for SAC with 16 or 32 updates; more than 32 updates; a wider grid for the learned model; our own repeat of the ten finals with 16 updates; the pilot with chance 0.7 was not tuned.

## Closure review, round 3 (after the settings audit)

25 December 2026, same reviewer. **Verdict: NOT ACCEPTED; three passages remain.** Both changed verdicts (a small gain for counts; the race against SAC with 32 updates not settled) are right. No shipped run has to be repeated.

**Blocking**

1. *Section 1, "Repeating has a danger, too".* The page now teaches "if the best setting lies at the edge of a search, search on", but all five learners of the first table use step size 0.1, the smallest of their nine settings, and the page does not say so. It matters for one sentence. With 50 updates, exploration 0.1 and the same 100 seeds, step size 0.01 in place of 0.1 gives 0 of 100 runs that are never good in place of 6, for the notebook and for the pile. So the danger belongs to that step size, not to repeating alone. The other results hold: waits 84 and 146 (0.57 [0.52, 0.76]); at my best settings of a wider search (0.01 and 0.2) 88 and 141 (0.62 [0.53, 0.77]); real moves only 7,122, never good in 29. *Fix:* say that 0.1 was the smallest step size tried, and that with 0.01 none of the 100 runs failed while the waits hardly changed. A small extra run in `dyna.py` should carry the numbers.
2. *Section 11, table, "SAC, 16 updates: real steps made 5,000".* Not true of three of the ten runs: seeds 3004 to 3006 were stopped at 1,400 steps, after all three had worked. `race.py report` ("up to 5,000") is right. *Fix:* "1,400 or 5,000" in the table; one sentence in the data note.
3. *Section 11, "none fell below −200 again in its 1,400 steps ... three of its ten runs later fell".* The lengths differ: 1,400 steps against 2,000. Within 1,400 steps it is two of ten against none; the third fell at step 2,000. SAC with 4 updates never fell in 5,000 steps, which the page does not say. The two runs with 16 updates that never work stay near −212, just under the limit: that is not unsteadiness. *Fix:* give the count at equal length, and do not use the 16-update runs as evidence for "not steady".

**Optional**

- The seeds with 32 updates depend on the runs beside them, through rounding that grows. Seeds 3002 and 3004 in a batch of two worked from 1,000 and 1,000; in the shipped batch of ten from 1,800 and 400. The verdict does not rest on single seeds, but the data note should say it.
- Section 11 belongs to the short route, section 12 does not. One sentence in section 11 could point to a case where a model did save real steps against a rival with as many updates (MBPO, section 12).
- "Real steps are dear, the state is small and smooth: learn a model": add "and race it against a learner with many updates".

**Checked**

- Hedge: choices from the 18 settings (all inside), both seed sets, all differences, paired counts; 27 failed counts runs with at least 2,435 pushes each; `missing_lines.py` prints the shipped output. "Small gains" fits both sets. The page gives both; that the first set had been seen is told in the data note, which is enough.
- Race: steps, medians and ratios 1.5 [0.7, 2.3], 1.5 (lower end 1.3) and 2.0 [2.0, 2.3]; the first check is at step 400 and the rule is the same in every row; gradient steps 600, 22,400 and 4,000; the 16-update files equal the auditor's. The stop at 2,000 steps is told. The whole batch of ten with 32 updates, repeated up to step 600, gives the same checks in all ten.
- Fairness: both edges, the untuned step size of the model and the size of each search are told.
- The page read once from top to bottom. No sentence says that the model needed fewer real steps in the race in general, and it does not teach that models never help. No claim about time.
- `Table` with a box of width 0: code read; all tables render. 94 hashes; no source newer than the build; both test files; outputs of `dyna.py`, `race.py` and `missing_lines.py` as shipped; links and nine served files.
- 390, 768 and 1280 px, measured root font 16 and 32 px: no page overflow, no page errors. Looked at: the race drawing and the three changed tables in all six.

**Not checked:** the 32-update batch beyond step 600; the 16-update runs were not repeated; more than 32 updates; no screen reader, no other browser.

## Corrections after round 3

25 December 2026, author.

1. *Section 1.* New command `dyna.py slower` (step size 0.01, seeds 2001 to 2100; `results/slower-*.json`, printed by `report`). Never good: 0 of 100 for the notebook and for the pile with 50 updates, in place of 6; waits 84 and 146, ratio 0.57 [0.52, 0.76]. Agrees with the reviewer. The paragraph no longer speaks of a danger of repeating. It says that all five learners had chosen 0.1, the smallest step tried, and what 0.01 changes. Real moves only, with 0.01 and exploration 0.05, wait 6,436 steps (the reviewer's 7,122 is with exploration 0.1). No other passage of the page used the 6 of 100 as a danger.
2. *Section 11, table.* "1,400 or 5,000" for SAC with 16 updates; the data note names seeds 3004 to 3006.
3. *Section 11, falls.* Counted at equal length: two of ten within 1,400 steps against none of the model's; the third at step 2,000. SAC with 4 updates never fell. The runs with 16 updates are no longer used there.
4. *Optional points.* The data note says that a seed with 32 updates depends on its batch; section 11 points to MBPO in section 12; the advice adds the race against a learner with many updates.
5. *Links* in the closing to Hierarchical RL and to Decision Transformer.

*Checks:* `check_numbers.py` (39 results, none wrong), `practice_check.py`, `check_model.py`, both test files, `check:content`; the changed passages looked at in Edge at 390 and 1280 px. *Not done:* the full layout run was not repeated; the note on batches rests on the reviewer's runs.

### Closure review, round 3: confirmation

25 December 2026, same reviewer, build of 11:25:39. **ACCEPT.** The three blocking points and the optional ones are corrected.

- *Section 1.* Recomputed from the three `slower-*.json` with own code, and all three arms run again: equal to the shipped files except the seconds. Never good 0, 0 and 25 of 100; median waits 83.5, 146.5 and 6,436; ratio 0.57 [0.52, 0.76]. At 0.1 the same six seeds fail in both arms, all with last value 0.2503 (28 moves).
- *Section 11.* Recounted from the saved runs: falls within 1,400 steps in seeds 3004 and 3010, a third in 3005 at step 2,000, none for the model, none for SAC with 4 updates. Works-from steps, run lengths and the data note agree with the files.
- *Links.* Both target lessons were read in the source; the closing describes them truthfully, and both are in the catalogue.
- *Checks.* Both test files pass; the `report` outputs of `dyna.py` and `race.py` equal the shipped ones; 97 hashes agree. The changed paragraphs were looked at at 390, 768 and 1280 px with 16 and 32 px root font (measured), the race table with 16 px only. No page overflow, no console errors.
- *Not a defect:* 83.5 and 146.5 are printed as 84 and 146, because Python rounds halves to the even number.
- *Not done:* the pendulum runs were not trained again; the labs were operated by script, and their pictures not looked at again.

## Edit after the confirmation (25 December 2026)

The editor changed the closing paragraph only: "Next," became "From here,", and one sentence with a link to Offline RL was added, after the read-through of the whole module. No number changed.
