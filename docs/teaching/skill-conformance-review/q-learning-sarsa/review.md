# Q-Learning & SARSA

## Author record

24 December 2026. Design and sources: `research.md` (section 12 lists how each design-review point was resolved).

### What was built

- Page: `src/learn/data/topics/q-learning.jsx`
- Drawings and labs: `src/learn/components/lesson-labs/q-learning-reading-flow/`
- Lab model: `src/learn/data/q-learning-models.js`
- Programs, output and data: `public/learn-code/q-learning/`

### Experiments on the page

| Program | Runs | What was known before |
|---|---|---|
| `two_scores.py` (seed 7506) | 1,000 per method and setting, 500 episodes | Step sizes tuned on seed 11, 100 runs each. The order of the methods had been seen there. The page says so |
| `step_noise.py` (seeds 7507, 7508, 7511) | 200 a line, 5,000 episodes | Pilots with other seeds had shown the direction |
| `noisy_choice.py` (seed 7509) | 10,000 a line | Known textbook example |
| `guarantees.py` (seed 75060) | 100 a line, 300,000 steps | Pilot with other seeds |

Changes before any result of a final run was seen: `two_scores.py` first reported medians. The module's reporting rules arrived after the program was queued, so it was changed to interquartile means and to saving the score of every run, and was then started. No job produced output under the earlier version. `follow()` compares exact entries since the comparison with the page's JavaScript; before, a rounding tolerance could misjudge near ties.

A planned test failed: double Q-learning was expected to find the edge road on the cliff. It does not (3 of 200 runs after 5,000 episodes). This is reported in section 9. The reason given there, that each table has seen different falls, is our reading: low values near the drop were seen, but the cause was not tested separately.

### Checks

- `test_control.py`: 11 checks passed (output saved beside it). The courier grid file is byte-equal to the one in `public/learn-code/mdp/`.
- Lab model against Python: largest-guess values differ by at most 7e-6, road returns by at most 3e-9; 180 training runs identical.
- All 180 states of the training lab read as numbers before the sentences about it were written.
- Every program and output block on the page equals its file.
- Page checks with a browser at 390 and 768 px with a 32 px default font and at 1280 px with 16 px: see the end of this record.

### Limits

- The Gymnasium snippet was not run (the library is not installed); the page says so. Action numbers, rewards and the start index were read in its source.
- The 2018 edition of Sutton and Barto was not read. The page cites a 2014–2015 draft and gives no section numbers of the later edition.
- SARSA's convergence is cited for a discount below 1; the cliff has none. The page states the extension for Q-learning only.
- The fading-exploration schedule goes by episode, not by visits, and is called an illustration.

### Page checks, 24 December 2026

At 390 x 844 and 768 x 1024 (32 px default font) and 1280 x 900 (16 px): no sideways scrolling, no label below 12 px, no overlapping or cut labels, no word broken inside, no console errors, display formulas fit. Lab states opened at 390: 756 (targets), 114 (roads), 180 (training runs), 3,300 (largest guess; long sliders sampled); a ninth of them at the other sizes. Largest distance from a control to what it changes: 747 px at 390 x 844, 885 px at 768 x 1024, 373 px at 1280 x 900. `npm run check:content` passes; it covers articles only.

## Closure (round 1), 24 December 2026

**Verdict: NOT ACCEPTED. Three blocking corrections of text and one of a drawing.** Independent reviewer; server 7606; all listed sources are older than the build; all 36 ledger hashes match.

### Blocking

1. **Section 9, why double Q-learning fails on the cliff.** The page gives a cause that was not tested: "different falls and different successes". Tested here with separate code (`own.mjs`, 200 runs a line, 5,000 episodes, epsilon 0.1, step 0.5). Final tables on the edge road:

   | Learner | Edge road, of 200 |
   |---|---|
   | double Q-learning | 4 |
   | two tables, each using its own largest value | 200 |
   | double, every fall corrects both tables | 180 |
   | double, every step except falls corrects both tables | 9 |
   | double, both tables start with -113 for stepping off | 185 |

   A second program with other random numbers (`dq.py`) gave 1, 200, 183 and 5 for the first four. So the different *falls* are the main cause, and "different successes" is not supported. The values are too low as stated: "right" beside the drop is about 67 points too low on average after 5,000 episodes. Required: remove "and different successes", say how it was tested and give the counts from a program in the public folder (at least double, falls shared, all but falls shared). Otherwise call the cause open.
2. **Section 7, the condition for a discount of 1.** "...when an ending is certain to be reached, which is the case of the cliff" is false. Watkins and Dayan (section 4) assume an ending is reached *whatever the actions are*. On the cliff a cart can push against a wall for ever, and the page itself reports 145 tables that circle. The result is still true, from another source: Tsitsiklis (1994, Machine Learning 16) and Yu and Bertsekas (2013, Mathematics of Operations Research 38(2), 209-227, https://www.mit.edu/~dimitrib/Qlearning_Bounded_MOR.pdf, assumption 1.1 and theorem 2.1). It needs at least one policy that surely ends, and a return of minus infinity from some state for every policy that may not end. The cliff meets both. Correct the sentence and the reference, and say that the SARSA and double Q-learning theorems cited here are for a discount below 1.
3. **Section 4, what the book claims.** The page says the figure shows the top road "for a learner after 500 episodes". The book does not say that. In the 2020 printing, example 6.6 (section 6.5, page 132), the drawing marks a "Safer path" along the top row, the text says Sarsa "learns the longer but safer path through the upper part of the grid", and only the separate graph of returns runs to 500 episodes. State that, then the difference: the exact best road at 0.1 is the middle one, and 500 episodes with a large step usually end on the top one.
4. **Largest-guess lab, 32 px font.** The grid line at 1 runs through "one table" and "two tables" at 390 and 768 px, and through "two tables" at 1280, in all 3,300 states. Move the labels or stop the line.

### Confirmed with separate code

- Exact: -13, -15, -17 and -51.81, -21.05, -22.27; best value at 0.1 -20.708 (middle road); changes at 0.0076 and 0.1574; random cart -65,375; -113, and -100 with the fault; practice 3 (b) and (c).
- 1,000 runs, 500 episodes, step 0.5, middle mean of the training return and roads: SARSA -25.3, top 807, never arrives 137; expected SARSA -20.7, middle 999; Q-learning -50.1, edge 1,000; double -23.2, top 923.
- 5,000 episodes: step 0.3 top 187; 0.05 middle 188; k^-0.7 middle 176. Fading: SARSA edge 0, expected SARSA 63, Q-learning 200.
- "The cart visits the edge less, so old news is hardly corrected" is supported: with fading only in the target and the actor held at 0.1, 150 of 200 expected SARSA tables reach the edge road instead of 63.
- Largest-guess table, +0.253, the one-state curve, and the two-state world for all four learners and both means.
- Practice 1, 2, 4, 5 and 7 by hand or code, and the exact -15 and -17.048 of practice 6; the target spread 14.5. No practice answer is reachable in a lab, drawing or program outside its own solution.
- Statements about epsilon 0, 0.02 and 0.3 in section 5 hold in all 180 states of the training lab.
- cliff, td_control, look_further and fall_as_ending print the saved output exactly. The courier grid file equals the shared one.

### Design review

Points 1 to 4 are met on the page. The values -50.8 and -51.8 are both shown and their difference explained; research.md section 12 still says one number.

### Page

Sweeps at 390, 768 and 1280 (32 px) and 1280 (16 px): 1,456 states of the targets lab (every third value, all near the ends, seven exploration rates, four draws), and every state of the other three (114, 180, 3,300). No overlap, cut label, overflow, clipped equation or console error except point 4. Largest gap from a control to what it changes: 747, 885 and 747 px at 390, 768 and 1280, all under one screen. Drawings were looked at in all four settings. Reading as a beginner: terms are defined before use, and the opening question is answered in section 5.

### Minor

- Cite the 2020 printing in place of the draft: 6.4 (Sarsa, page 129), example 6.5 (windy grid, 130), 6.5 and example 6.6 (131-132), 6.6 (Expected Sarsa, 133), 6.7 and example 6.7 (134-136). Example 6.7 confirms mean -0.1, variance 1, epsilon 0.1 and step 0.1; it says "many" actions, not ten. Section 6.6 also says Sarsa does well in the long run only with a small step, which supports section 6.
- Section 9, "it does harm": true with exploration off. With exploration on, double Q-learning earned more than Q-learning (-23.4 against -49.6). Say which score is meant. The harm also fades: after 40,000 episodes 19 of 50 tables drove the edge road.
- Section 5: -20.5 looks better than the "best possible" -20.7. One clause would help: a middle mean leaves out the worst runs; the plain mean is -20.8.
- Section 11, first row: "whatever policy acts" needs "as long as it tries every pair".
- Scores drawing, text for screen readers: the curves start near -300, not "about -1000".
- Section 7 at 390 px, 32 px: "k-th" breaks after the hyphen.

### Not covered

The processor queue was full, so two_scores.py, step_noise.py, noisy_choice.py, guarantees.py, largest_guess.py, windy_grid.py and test_control.py were not rerun; their numbers were checked with separate code, except the courier-grid errors, the learned (not the exact) values of the windy grid, and the row with each method at its own best step. The Tsitsiklis paper was read only as reported by Yu and Bertsekas. Code and output: scratchpad/closure/rl-qls/.

## Corrections, 24 December 2026 (author, after closure round 1)

### Blocking

1. **Double Q-learning on the cliff.** "Different successes" is removed. New program `causes.py` (own code, seed 7512, 200 runs a line, 5,000 episodes, epsilon 0.1, step 0.5), written after the reviewer's test and disclosed as such on the page. Tables on the edge road: unchanged 0; every fall corrects both tables 182; every step except falls corrects both 13; each table uses its own largest value 200. After 40,000 episodes 91 of 200 unchanged tables drive the edge road and the training return falls from -25.3 to -39.7, so the harm shrinks. Section 9 now says which score is meant: worse in evaluation, better in training (-23.4 against -49.6).
2. **Discount of 1.** Section 7 states the two conditions of Yu and Bertsekas (2013), assumption 1.1, read in the paper, and why the cliff meets them. It says that the theorems cited for SARSA, expected SARSA and double Q-learning are for a discount below 1. Tsitsiklis (1994) is named only as reported there.
3. **The book's claim.** Section 4 now says what the 2020 printing shows (drawing with a "safer path" along the top row, text about the longer, safer way, separate graph over 500 episodes) and then what differs here.
4. **Largest-guess lab.** The grid lines stop above and below the two names. The author's sweep had skipped lines of the grid colour; that exception is removed. It then also found grid lines in the drop and behind the road names, and both are gone. One flag remains in the script, "top" in the roads drawing: a patch covers the line there.

### Minor

- The 2020 printing replaces the draft, with the sections, examples and pages listed in the review; "many" options against our ten is stated.
- Section 5: one sentence on -20.5 against -20.7. Section 11: "as long as it tries every pair". Text for screen readers: "about -300". "k-th" reworded.
- From the notes in the brief: the discount is explained at first use, the opening question is answered in section 5 and again at the end, and the text says what the bars stand for.

### Other causes checked

- "Drives in a circle" for the tables that never arrive was mostly wrong. In 1,000 fresh SARSA runs, 161 never arrive: 105 push against a wall, 54 go to and fro between two cells, 2 drive a longer circle. Text and legend corrected.
- Fading exploration: with the target's epsilon fading and the cart's own kept at 0.1, 152 of 200 expected SARSA tables reach the edge road, against 54 when both fade. Count added to section 6.
- "No maximum in their targets" was wrong for expected SARSA, whose average gives the largest entry most of the weight. Corrected in section 8.
- Section 5, large steps: the comparison with expected SARSA in the same lab states is now given.

### Reruns

`two_scores.py`, `step_noise.py`, `noisy_choice.py`, `guarantees.py`, `largest_guess.py`, `windy_grid.py` and `test_control.py` were run again in a copy of the folder. All seven print the saved output exactly. They were run without `--save`, so the JSON files were not written again.

## Closure, Round 2, 24 December 2026

Verdict: **ACCEPT**. All four blocking points and all round 1 minors are closed on the page (review build 22:39:48; every source is older, and all 38 ledger hashes match).

- **Section 9 and causes.py.** The program does what the page says. Six of its seven parts were rerun with the same seeds and print the saved output exactly: 182, 13, 200, 54, 152, and 161 (105, 54, 2). The unchanged learner (0 of 200, then 91 after 40,000 episodes) was not rerun with the author's seeds, but tested with separate code and fresh seeds: 5 of 200 with return -24.8, then 88 of 200 with -40.0.
- **Chance.** Fisher's exact test, two-sided, author against reviewer: 0 and 4, p = 0.12 (0 and the new 5, 0.06; 0 and the page's own 3, 0.25); 182 and 180, 0.87; 13 and 9, 0.51; 91 of 200 and 19 of 50, 0.43 (and 88 of 200, 0.84). All are compatible with chance, and small beside the effect. Returns of round 1: -23.2 and -49.9 against -23.4 and -49.6. The disclosure that the test followed the review is on the page.
- **New counts.** 161 of 1,000 against 330 of 2,000 in separate code (p = 0.79); kinds 236, 88 and 6 of 330 against 105, 54 and 2 of 161 (p = 0.18 and 0.14 for the first two). Fading: 152 and 150 (0.91), 54 and 63 (0.38). causes.py prints all of these and is shipped.
- **Section 7.** The two conditions agree with assumption 1.1 of Yu and Bertsekas, and the cliff meets them. The theorems cited for SARSA, expected SARSA and double Q-learning are for a discount below 1 (for expected SARSA the proof states it, not the list of assumptions).
- **Section 4** agrees with example 6.6 of the 2020 printing: drawing, text and separate graph. **Section 8** on expected SARSA is right.
- **Drawings.** Full sweeps at 390, 768 and 1280 (32 px) and 1280 (16 px), 5,050 lab states each: no line through a label, overlap, overflow, clipped equation or console error. The sweep still flags the road names, where a patch hides the line, and the box of "average error", whose letters are all visible. Pictures at 32 px looked at: the drop, the road names, the largest-guess lab, the reach drawing, the new table and the "never arrives" legend entry. Largest gap from a control to what it changes: 747, 885 and 747 px.

### Minor

- Section 9 says 3 of 200 double Q-learning tables drive the edge road, and the table below it says 0 for the unchanged learner. Both are right (different runs). A clause such as "a fresh set of runs; 3 in the set above" would prevent doubt.

Code and output: scratchpad/closure/rl-qls/ (arm.py, own2.mjs, r2-*.out).

24 December 2026, after acceptance in round 2 (coordinator): the closing note under the section 9 table now says why its first row shows 0 and the text above 3 (different runs), and names the order of the tests without speaking of the review.

## Edits after the read-through of the whole module (25 December 2026)

Four readers read the 32 lessons in order. Following their reports, the editor changed sentences and links in the lesson text only (terms, pointers to the owning lesson, claims that disagreed with another lesson). No result, program or lab changed. The changed passages were looked at in a browser at 390 and 1280 px; there was no page overflow and no page error.
