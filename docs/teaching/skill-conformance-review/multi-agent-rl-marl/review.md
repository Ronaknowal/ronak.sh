# Multi-Agent RL (MARL): review record

## Author record

Revision 1, 25 December 2026. This is the author's own check, not an independent review. Design, sources, plan and results: `research.md`. The 13 required changes of `design-review.md` are resolved one by one in its section 13, the plan fixed before the runs is section 14, the results are section 15.

**What was built**

- Page: `src/learn/data/topics/marl.jsx`. Twelve teaching sections, twelve drawings, four labs, seven practice tasks, two marked branches (end of section 3, second half of section 6). Section 9 is the program section and is named as such in the route note.
- Drawings, labs, styles: `src/learn/components/lesson-labs/marl-reading-flow/`. Lab model: `src/learn/data/marl-model.js`. Results and printed outputs: `src/learn/data/marl-results.js`, written by `make_results.py`.
- Programs, printed outputs, every tuning and final run, README and data note: `public/learn-code/marl/`.

**Checks run** (outputs in `evidence/`)

- `test_marl.py`: 32 checks (exact games, two solvers for the monotone fit, ties, critics, exit and cut, the environment, what each network reads, a run alone against the same run in a batch).
- `lab_states.mjs` with `check_labs.py`: every state of the rope lab (2,020), the habit lab (448) and the usher lab (1,681), and 183 tables of the mix lab, against the Python programs.
- `check_numbers.py`: numbers in the text and in the practice solutions against the programs. It also runs the snippets of task 4 as printed: the test fails, and passes after the repair.
- `browser_check.cjs` at 390, 768 and 1280 px with a real 32 px default font, and at 390 and 1280 px with 16 px: labels, strokes through labels, overflow, broken words, distance from controls, 727 lab states each time.
- `mix_distance.cjs`: in the mix lab with a 32 px font, every typed cell and control stands less than one window from every table and text it changes.
- `check_page.mjs`, `check_links.mjs`, `npm run check:content`.

**Limits**

- The four-team comparison is one stage of 15 cells with two hands. The critic effect of the first batch (0.18, 0.02 to 0.30) did not hold up; see Corrections. All four step sizes lie at an edge of the grid of three.
- The faster start of the shared programs mixes sharing and amount of data. The part of the step size is read from four tuning runs each; see Corrections.
- No VDN, QMIX, COMA, MADDPG or MAPPO network was trained. The page says so for the first two, and calls the program a small PPO, not MAPPO.
- Several papers were read in part. The reference list says which; `research.md` section 11 has the passages.
- Not tested: a full site build, a screen reader, browsers other than Edge.

## Closure review, round 1

25 December 2026, independent reviewer. **Verdict: NOT ACCEPTED.** Four blocking defects. The exact parts, the labs and the layout hold. Scripts and output: scratchpad `closure/rl-marl/`.

### Blocking

**B1. The main result does not repeat (section 10; `RunsFigure`, table, first bullet; section 12 untouched).** The page says that the all-seeing critic "raised the return by 0.18 (0.02 to 0.30)".
- On the shipped runs I get the same numbers (0.176; 0.02 to 0.30). But two main questions were asked: with 97.5% intervals it is -0.004 to 0.32. With the plain mean it is 0.12 (-0.005 to 0.25).
- I trained 80 fresh runs with the shipped program, the same four arms and step sizes, seeds 2000 to 2019, fixed before the first result (batches of 10):

| Effect (interquartile means, 95%) | shipped 80 | fresh 80 | all 160 |
|---|---|---|---|
| all-seeing minus own view | +0.18 (0.02 to 0.30) | +0.02 (-0.12 to 0.16) | +0.10 (-0.00 to 0.20) |
| shared minus separate | -0.02 (-0.18 to 0.10) | -0.20 (-0.35 to -0.08) | -0.13 (-0.23 to -0.03) |
| interaction | +0.16 (-0.13 to 0.44) | -0.06 (-0.35 to 0.19) | +0.05 (-0.16 to 0.24) |

- One fresh run (shared, own view) scores 3.517 and passes the hand rule (3.507; 3.510 on the runs' own test nights). "None of the 80" is true of the shipped runs and false as a general picture.
- Smallest fix: train seeds 2000 to 2019 per arm with the shipped program (about 20 processor minutes), ship them, and report both batches and all 160. Say that the second batch was added after the first result had been seen and why. The critic's effect is then "not settled". Sharing is lower over all 160, each program at its own step size, so sharing alone may not be named as the cause. "One of 160 runs reaches the hand rule". Correct `summary.py`, `marl-results.js`, the drawing, the counts, the data note ("Nothing was changed after them") and README in step.

**B2. "We cannot say which of the three did it" (section 10, speed) is contradicted by the lesson's own tuning runs.** `results.json` holds all four programs at equal step sizes. Return after 25 updates, mean of four runs, own-view / all-seeing:

| step | separate | shared |
|---|---|---|
| 0.001 | -0.37 / -0.29 | -0.03 / -0.10 |
| 0.003 | 0.96 / 0.97 | 1.59 / 1.74 |
| 0.01 | 1.61 / 1.86 | 2.44 / 2.60 |

Most of the gap of 2.4 to 2.7 goes with the step size: raising it from 0.001 to 0.01 brings about 2 for separate networks too. At equal step sizes 0.2 to 0.8 is left for sharing with its doubled data. Fix: say this, "in four tuning runs each". What stays open is only sharing against amount of data.

**B3. The main route is not complete (route note; sections 9 and 10).** The note tells a first reader to skip section 9. The stage, the two pieces, their pay, the clock, the hand rule, the floor and the ceiling are described only there. Section 10 starts with "150 updates of 128 nights", "clear both pieces" and "the hand rule", and section 11 uses the same stage. Fix: move the first two paragraphs of section 9, the floor/rule/ceiling numbers and one sentence on "shared weights and a label" to the start of section 10, or let the route include that part of section 9. Mark the rest of section 9 as a deeper branch like the other two.

**B4. Practice 4 is answered in the body (section 12, table, row 2).** "Good in training, poor alone / the actor reads something it will not have / change the hidden part of the state and check that the act stays the same" is the fault and the test that the task asks for. Section 9 also names this test. Fix: change the task (for example a fault that the table does not name), or take the row's cause and test out of the table.

### Minor

1. Practice 5(b) is told in the body: section 8 says that with separate rewards "her exit is an ending for her". Move that sentence or change (b).
2. Same seed, other batch size, other result: seed 1001 (shared, all-seeing) gives 3.497 among 20 runs and 3.092 among 3. The exact command with 20 runs repeats all 20 results to the last digit. The test "a run is the same alone and beside another" covers 3 updates only. README and the test's name should say so.
3. Page and pseudocode leave out two steps of `team_ppo.py`: advantages are centred and divided by their spread over both hands, and each network's gradient is limited to length 0.5. The list of differences from the released code leaves out tanh against ReLU, the gradient limit (0.5 against 10) and one step size for actor and critic.
4. Step sizes: page says "a wider search could change the comparison". I tried the next step beyond each edge (table below): no choice changes. The author can add these 16 runs and say so.
5. References: MAPPO, de Witt and others, SMACv2 and Papoudakis and others were read in part, but the list does not say so while it does for others. Add it. Littman and Claus too.
6. De Witt and others also report that replacing own critics by all-seeing ones did substantially *worse* on hard SMAC maps (their section 5.2). This is the question of section 10 and belongs in that row.
7. Papoudakis: 31.82 and 49.42 are *maximum* returns over training, 95% intervals 10.71 and 1.22, Tiny 4p, table 3. Name the summary.
8. "Separate choices" for discrete acts (tables in sections 7 and 10) cannot be understood. Say "a finite list of acts".
9. `RunsFigure`: the axis has numbers and no ticks, and "1.5" stands right of its value. `LoopFigure`: the frame's right edge touches Joss's circle, and its description says "a view and a reward" where only the reward is drawn. `OrderFigure` in narrow windows: "dark" instead of "dark change".
10. The closing text does not repeat that the trained teams stayed below the hand rule. It claims no win either, so nothing is false. One sentence would help.
11. JaxMARL's address now leads to bold-lab-ai/JaxMARL. EPyMARL's December 2026 update stopped treating time limits as terminations by default, which fits section 8.
12. "MARL Market Simulation" is named "(planned)" as text only: fine.

### The 13 design changes and the plan

All 13 are on the page or in the programs (3, 5, 6, 7 and 8 checked in text and code; 1 and 2 also recomputed). The plan in section 14 has a sentence for each outcome and the page follows it. The plan's rule for the grid ("if an edge wins, it is reported; no further runs") goes against the module's rule. The check beyond the edges makes good for it.

### Step sizes beyond the edges (seeds 100 to 103, 150 updates, mean of the last evaluation return)

| Program | beyond the edge | chosen |
|---|---|---|
| separate, own view | 0.0003: 1.37 | 0.001: 2.99 |
| separate, all-seeing | 0.0003: 1.34 | 0.001: 2.95 |
| shared, own view | 0.03: 2.75 | 0.01: 3.13 |
| shared, all-seeing | 0.03: 2.74 | 0.01: 3.13 |

No finals need to be rerun because of the grid.

### Recomputed with my own code, all as on the page

- Rope values and both borders (0.2028, 0.3519); steady pairs and their borders; the 448 habit states; contest values by linear program; circling 0.177, 0.154, 0.242, 0.400 and averages 0.376, 0.629; sum and monotone fits with another solver, ties included (four best fits for "do the same"); four signals, means and variances; practice 1, 2, 3, 5, 6 and 7.
- The single mind that stops at 7: one try of the backdrop pair moves its value to 1.1, about ten tries are needed to pass 7, and 3,000 rounds bring about three. The page's reason is right.
- Exploitability here and the gap in row 29 (built page, section 1) are the same quantity.
- Cross-play 0.64: the interval resamples runs (0.60 to 0.68, mine 0.595 to 0.683; standard error by leaving out one run 0.022). Resampling pairs would give another interval (0.57 to 0.70). 6 of 80 confirmed.
- All nine programs print the shipped output again; 32 tests pass; hashes in the ledger proposal are right; no lesson file is newer than the build.

### Page

- Fonts measured in the page: 16 px and 32 px at 390, 768 and 1280 px (768 with 16 px included). No sideways page scroll, no small, cut or overlapping label, no cut table cell, no console error. Only code blocks scroll. I looked at every drawing and lab, at 390 with 32 px, 768 with both, 1280 with 16 px.
- Lab models against my own: rope 2,020 states, habit 448, mix 135 tables and weights: no difference. In the browser I looked at the starting state of each lab only. The distances from controls are the author's measurements.
- Links: every internal lesson is in the catalogue, every program file is served, every external address answers.
- Sources opened: Littman, Claus and Boutilier, Lyu, MAPPO, de Witt, Papoudakis, the textbook (figure 9.15 and its even exploration) in the author's text copies; SMACv2, Tessera, PettingZoo (page and releases), EPyMARL on the web.

### Not checked

COMA, MADDPG, VDN, Weighted QMIX, Tan, Gorsane and Other-Play passages against their texts; QMIX beyond its 6.51 and 8.00; the released MAPPO code; the date of EPyMARL's last change (its page gives only "December 2026"); JaxMARL's `__all__`; lab states in the browser beyond the starting ones and control distances; 1280 px with a 32 px font by eye (script only). Of the neighbours only row 29 and GAN Fundamentals section 8 were read against this page.

## Corrections

25 December 2026, by the author, after closure round 1. New results: `research.md`, section 16 (plan written before the runs were started here, with the outcome already known from the review).

**B1, done.** Seeds 2000 to 2019 trained with the unchanged program, 20 seeds in one command per arm, and shipped. Page, drawing, tables, `summary.py`, `marl-results.js`, README and data note now have both batches and all 160 runs, say why the second was added, and give 95% and 97.5% intervals beside the statement that two questions were asked.
- All-seeing minus own view: first batch +0.18 (0.02 to 0.30), second +0.05 (-0.07 to 0.15), all 160 +0.11 (0.02 to 0.20; 97.5%: 0.005 to 0.209). The page says "not settled", by the rule written before the runs (nearer end within 0.02 of 0), and says openly that the interval only just misses 0.
- Shared minus separate: -0.02 (-0.18 to 0.10), -0.20 (-0.31 to -0.09), all 160 -0.13 (-0.22 to -0.04). "Came out lower, each program at its own step size"; no cause is named.
- **These are not the reviewer's numbers.** The same seeds in groups of ten and of twenty end differently (44 of 80 runs, by up to 0.50). With the reviewer's runs the critic's interval over all 160 is -0.00 to 0.20. The page tells this.
- 1 of 160 runs reaches the hand rule: seed 2007, shared, own view, 3.536 (3.517 in the review's grouping). Nights cleared: 1,236 to 2,000. Cross-play stays on the first batch, and the page says so.

**B2, done.** Table of the tuning runs after 25 updates at equal step sizes; most of the gap goes with the step size; 0.2 to 0.8 remains for sharing with its doubled data, and only that pair stays open.

**B3, done.** Stage, pieces, pay, clock, notes, hand rule, floor, ceiling, the two switches and the label stand at the start of section 10. Section 9 is a marked deeper branch as a whole; route note changed.

**B4, done.** New task 4: a counterfactual credit that averages over the wrong agent's acts, so every act gets 0 on average. `check_numbers.py` runs the printed snippet and test: fails as printed (1.5), passes after the repair, and the numbers of the solution are recomputed.

**Minor.** 1: the sentence in section 8 is gone; it now says only that the three masks are written for one shared reward. 2: README tells it with the commands to use; the test is named "after 3 updates a run is the same alone and beside another, but for rounding". 3: in text, pseudocode and list of differences. 4: the 16 runs beyond the edges are shipped and on the page; no choice changes. 5: marked in the list. 6: in the row of de Witt and others, and the first lesson after the table. 7: named as highest return during training, with table and intervals. 8: "a finite list of acts". 9: ticks and centred numbers; Joss's circle moved off the frame; description corrected; "dark change" in full at every width. 10: one sentence with 159 of 160 at the end of section 12. 11: address changed; EPyMARL's update is named in section 9 (its page: value-based methods and MADDPG). 12: nothing to do.

**Also.** `Table` replaced by the newer shared version with its own class names. A sentence that all four programs averaged more in the choice of step sizes than in the final runs no longer held for all and was rewritten for the two shared ones.

**Checks after the corrections** (outputs in `evidence/`): 32 program checks; `check_numbers.py`, 30 texts, none missing; links; `check:content`; browser at 390, 768 and 1280 px, each with a 16 and a 32 px root font.

### Round 2 (recheck, 25 December 2026): ACCEPT

All four blocking defects of round 1 are closed. No regression found.

- **B1, numbers.** Recomputed from the shipped `results.json` with my own code (40,000 draws). Seeing: +0.176, +0.046, all 160 +0.109 (0.018 to 0.196; 97.5%: 0.004 to 0.208). Sharing: -0.024, -0.198, all 160 -0.130 (-0.219 to -0.040; 97.5%: -0.233 to -0.026). 1 of 160 reaches the hand rule. First batch, its tuning runs and cross-play are unchanged. With my groups of ten the critic has +0.100 (-0.005 to 0.198) over all 160. With plain means the shipped runs give +0.081 (-0.002 to 0.163). "Not settled" is fair, and the page gives the reasons beside it. "Came out lower", each at its own step size, no cause named: right.
- **Grouping: rounding only.** 44 of 80 runs differ, as stated (34 shared, 10 separate, largest 0.50). Test 1: in each arm I trained seeds 2000 to 2009 again, 150 updates, with every second seed replaced by another. The five kept seeds ended with bit-identical actor weights and returns in all four arms, so nothing passes between runs. Test 2: seed 2000 alone, among 10 and among 20. Equal start; 32 bit, shared, own view: distance 1e-7 after 1 update, 4e-7 after 10, 4e-4 after 15, 0.17 after 20. In 64 bit the start of the drift is 2e-16, it is 6e-13 after 20 updates, and 10 and 20 agree exactly through 40. Runs are independent, so the intervals stand.
- **B2.** The table and "about 2" and "0.2 to 0.8" agree with the tuning runs. The cause is left open.
- **B3.** Section 10 can be read without section 9; route note and branch frame agree.
- **B4.** Worked by hand and by program. The printed code fails the printed test with 1.5, the repaired one passes; credits 0, 0 and -0.25, +0.25. The body gives the right formula but not the fault.
- **Minors.** Done. My 16 runs beyond the grid equal the shipped ones exactly. "Substantially worse" on hard maps is in section 5.2 of de Witt and others.
- **Regressions.** Nine programs reprint the shipped output, 32 checks pass, 30 hashes agree, no lesson source is newer than the build, all links answer or are in the catalogue. 390, 768 and 1280 px, measured root font 16 and 32 px: no page overflow, cut cell, overlapping label or console error. I looked at the three changed drawings and the three result tables at all six sizes, and at the table of studies at 768 and 1280 px with 16 px.

**Minor, not blocking.** (a) The page says that the interval "only just misses 0" but not that a rule (nearer end within 0.02) was written down before these runs; half a sentence would show why 0.02 is "not settled" and 0.04 is not. (b) When the table of step sizes turns into cards (390 px, 32 px font), two labels are only "0.003" and "0.01"; "step size 0.003" would be clearer.

**Not checked in round 2:** the paper texts not read in round 1, EPyMARL's update note, the lab states (their code was not part of the corrections), the other drawings by eye.

## Edits after acceptance

Two changes by the module editor, both suggested in round 2: section 10 names the rule for "not settled" that was written before the second batch was trained, and all three step-size headings say "step size". The changed text was not looked at as rendered.

## Edits after the read-through of the whole module (25 December 2026)

Four readers read the 32 lessons in order. Following their reports, the editor changed sentences and links in the lesson text only (terms, pointers to the owning lesson, claims that disagreed with another lesson). No result, program or lab changed. The changed passages were looked at in a browser at 390 and 1280 px; there was no page overflow and no page error.
