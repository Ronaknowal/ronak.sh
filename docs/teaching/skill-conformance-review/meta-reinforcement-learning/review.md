## Author record

Topic `meta-reinforcement-learning`, "Meta-Reinforcement Learning", 26 December 2026. Design, its review, the plan frozen before the runs and the results against it: `research.md` (last sections).

### What was built
- Page `src/learn/data/topics/meta-rl.jsx`: eight sections, eight practices. Eight drawings and three labs in `src/learn/components/lesson-labs/meta-rl-reading-flow/`; model `src/learn/data/meta-rl-model.js`; saved results `meta-rl-results.js`, written by `make_page_data.py` from `results.json`.
- Programs, tests, printed output, every run and every search in `public/learn-code/meta-rl/`.

### The review's changes
All eleven applied; numbers first checked with own code (table in `research.md`). Drawing 6 of the design (lines over the pay at the reeds) became a drawing of all 160 reed-bed runs; the third lab shows what an agent does after the reeds.

### Final runs (start seeds from 100, none left out)
| Arm | Result | Beside it |
| --- | --- | --- |
| Lake, 4th morning, 20 runs: MAML with / without credit | 1.467 (1.41 to 1.52) / 1.426 (1.38 to 1.46) | climb 2, in turn 1.667, plain start 1.430 (way learned) and 1.474 (written), one policy + step .987, from nothing .364 |
| the same from start step 3 | with: 19 runs 1.39 to 1.50, one .83 / without: .53 to .88 | |
| Reed bed, 40 runs: without / with / pushed to try / sent | 0 / 33 / 0 / 37 near 1.5 | plans of one line .75, 1.3125, 1.5 |
| Birds in view, 20 runs: with / without / table / hidden / sent | 9 / 0 / 0 / 0 / 0 above 1.9 of 2 | 1.0 without a look |
| 36 mornings, near / far: MAML, own step | 1.64 / 0 | from nothing 1.68 / 1.71; list 2 / 2; MAML with small steps 1.95 / .01 |

### Checks
- `check_claims.py` (page text against results, runs and exact plans; output blocks against the shipped output), `check_practice.py`, `check_leaks.py`, `check_labs.mjs` (browser model against the programs: plans, all 40 runs of three arms), `test_all.py` (14 tests, among them all slopes and drawn mornings against the exact mean).
- `check_page.mjs`: layout and lab states; see the last lines.

### Open points for a reviewer
- The success line of the long stay was missed. The reason now given for the 0 on far lakes rests on rows added afterwards, and the page calls it likely, not proved.
- Rivals were searched over 120 pairs, MAML over 18; the search favours the rivals.
- Lab 3 trains near cliffs: its end differs from the program by up to .003 fish.
- A look without pay, one trained run worked out by hand: `results.json`, `birds.hand`.

### Last browser run (26 December 2026)
Widths 390, 768 and 1280, each at normal and double text size; 135 states each time (labs and drawings); no console errors. At normal text size nothing overlaps, no label is cut and every lab fits one screen. At double text size three drawings had labels cut or touching; two were corrected and looked at again. After the last run two labels of the second drawing were made shorter ("fish in another bay", "there, or from the hill"; before, they reached over the edge at 390 and double size) and one other in the same drawing was reworded; these three were built but not photographed again. At double text size the labs are taller than an 844-pixel screen (up to 1,168 pixels); drawing and buttons still fit together, the sentences run below.

## Closure (round 1, 26 December 2026, independent closure reviewer)

**NOT ACCEPTED.** Four blocking points, all small to repair; the lesson's main findings hold and one of them gets stronger. Served copy: port 7675, build start 13:05:13; every topic source is older. 44 of 44 hashes of `ledger-row-proposal.json` match the files, and no file of the topic is missing from the list.

### Blocking

1. **Reed bed: the best training rate lay at the end of its list, and the list was not made longer.** Rates tried: 0.03, 0.1, 0.3. Best for the arm with credit: 0.03 (tuning mean 1.475 against 1.336 at 0.1); best for the arm without: 0.03 as well. The plan's own rule ("a best setting at an end of a list: the list gets wider for all arms of that part") was applied to lake, birds, rivals and jetty, not here. It matters. With the shipped `reeds.py`, the same 40 final start seeds, arm with credit:

   | Start step, rate | near best after 1,000 steps | after 3,000 steps | runs below 1.3 after 3,000 |
   |---|---|---|---|
   | 1, 0.03 (the page) | 33 | 26 | 8 (seven at 0.75, one at 0.50) |
   | 1, 0.01 | 23 | 32 | 0 |
   | 3, 0.01 | 36 | 38 | 0 |
   | 3, 0.003 | 0 | 37 | 0 |

   So "credit was no guarantee: trained for 3,000 steps instead of 1,000, seven of its good runs fell back" describes a training rate that was too large, not credit. As printed it also understates what happened: the eight runs did not fall back to "stay or change" (1.31) but to "west always" or below, and the mean after 3,000 steps (1.315) was under the arm without credit (1.319). Without credit the result is firm: 0 of 40 near the best at rates 0.003, 0.01 and 0.03, start steps 1 and 3, after 1,000 and 3,000 steps. *Required:* add lower rates (0.003, 0.01) to the search of all four arms on the tuning seeds, run the finals again at 1,000 and 3,000 steps, and carry the result through the page (section 5, answer, Readiness), the reed drawing, lab 3 (it trains with `results.reeds[arm].best`), `reed_run.py` and its output, `check_claims.py` and the provenance file. If runs still fall after 3,000 steps, say how far.
2. **Reed-bed drawing: reference lines run through the row names**, at every width. The 0.75 line crosses all four names ("without credit: 0 of 40" and the three below); at 390 and 768 with double text size the 1.31 line also crosses the "40" of "without, keeps trying: 0 of 40" and of "without, sent to reeds: 37 of 40". Pictures: `1280-16-fig6.png`, `390-32-fig6.png`, `m-768-32-figs.png`. *Required:* draw the lines only in the bands of the dots, or move the names clear of them.
3. **A wrong digit in the main table (section 6).** "MAML with credit 1.47 (1.42 to 1.52)": the lowest run is 1.41498, so 1.41, as `make_results.stdout.txt` and the author record say. `results.json` keeps four digits (1.415) and the page rounds again. *Required:* round once from the full value; let `check_claims.py` test the brackets of every row.
4. **"39 of 40 with credit and 0 of 40 without" (second reed bed) has no raw output in the repository, and its check is empty.** `pilots.txt` holds the first reed bed only; `data-provenance.md` says "Both are in `pilots.txt`". `check_claims.py` tests `'39' in pil`, which passes because of "1.439" in another line. The numbers themselves are right: `reeds.py` with `bite=.5`, start seeds 0 to 39, the page's settings gives 39 of 40 above 0.975 with credit, 0 without, 40 sent. *Required:* ship that run with its output, correct the provenance sentence, and test the printed counts.

### Minor (please repair in the same pass)

- **The rule that was fixed beforehand is not on the page.** Section 7 says the mix "did not pass"; the line itself (above 1.0 fish on far lakes after 36 mornings; reached 0.23) stands only in the provenance file.
- **Step after every morning (section 6):** the 2.996 quoted is the arm *without* credit (all ten runs 2.996). With credit: 2.991 (2.974 to 2.998). Say which arm, and give the other.
- **Long-stay table:** the row "MAML, first choice always even, its own steps" has 2.00 on near lakes from the 12th morning, the best learner row of the table, and the text passes over it. It qualifies "a huge step locks in mistakes": with an even first choice the same step does no harm on near lakes (on far lakes 0.80, runs from 0.18 to 1.88). One sentence.
- **"Look at run 2 without credit … it has learned to read the reeds perfectly":** true (after a morning at the reeds it rows to the right bay with chance 1.00 in both kinds of lake; own calculation from the saved numbers), but lab 3 cannot show it: its bars and sentence average over all first mornings (0.78 and 0.85). Show the choice after the reeds (the model already has `afterReeds`, unused) or print the two numbers.
- **"The hill of section 4 tells the same story":** the saved arm that is *sent* up the hill without credit got 0 of 20 (0.97 to 1.25), unlike the reeds, where sending was enough. The way down must be paid too. Say so, or the comparison promises more than was found.
- **Counts carry no interval on the page** (33 of 40: 68 to 91%; 37 of 40: 80 to 97%; 9 of 20: 26 to 66%), although `results.json` holds them. 33 against 37 cannot be told apart.
- "One policy for all lakes, no step" is 0.67 in the table and 0.66 in section 7 (measured 0.663).
- Closing table: "one tuned number" for the plain start; section 6 tunes three (the power, step size, base).
- Long stay: MAML's later step was chosen at the corner of its 25 settings (100, base 1). The line is flat (1.48 to 1.56), so nothing changes; say it or widen. "Small steps" (step 10, base 0.1) is not defined beside the table. Only 15 of 20 pairs of runs cross within 36 mornings (14.6 to 33.6); at 36 the lead of "from nothing" is 0.04 (0.005 to 0.08).
- Lab 3 against the program: largest gap 0.0032; no run changes sides of 1.4625; in 5 of 120 end states the second decimal differs. Acceptable. The reason stands in the provenance file only; one sentence beside the lab would do.
- Drawing 7 shows only the plain start with the learned way (1.43), not the written one (1.47) that is level with MAML.
- Mandi and colleagues: "had caught up … after 100,000 steps" is read off Figure 8; the text says training from scratch "has competitive performance". The paper's checklist gives 3 seeds for Procgen and RLBench where the captions (cited on the page) give 5.
- `data-provenance.md`: "a reviewer pointed out … `birds.py` was added"; README: "earlier versions of the programs". Plain wording.
- "Base" is never tied to the "baseline" of the linked Policy Gradient lesson.
- `check_claims.py` runs on a plain console and writes nothing; its tolerances are half a unit of the last printed digit. Not tested by it: the brackets of the table, 0.67, "only one policy for all still changed" (true: others move by under 0.001 from step 3,000 on; that one by 0.025).
- Drawing 5 at 768 and 1280 with double text size: "later" and "fish" touch (legible). Code blocks scroll sideways at every size (known, shared).
- For the coordinator: `recurrent-meta.jsx` line 227 still marks the link to this lesson "(planned)".

### What holds (own checks)

- **Plans on paper:** 2.67, 4.67, 6; 1.67 and 2 on the fourth morning; 5 lakes in 9; reed-bed plans 0.75, 1.3125, 1.5 (own code, fractions).
- **Lake table from the raw runs:** climb 2.00; in turn 1.667; written plain start 1.474; MAML with credit 1.467; learned plain start 1.430; MAML without 1.426; one policy and a step 0.987; from nothing 0.364. Differences with t intervals: with − without 0.041 (0.027 to 0.055); with − learned plain 0.037 (0.027 to 0.048); with − written −0.007 (−0.016 to 0.003). `run.py lake` run again: equal to the shipped file in every number. MAML never beats the list and is level with the written start; that is said in the opening (list), section 6, the answer, the closing table and Readiness.
- **Unequal search (120 pairs for rivals, 18 for MAML):** no sentence needs softening. Any start whose three tries are drawn at once gets at most 1.4800 (searched over the whole simplex, not only equal other bays; the best start is even). MAML stands at 1.467, so a wider search could add about 0.01 and cannot reach the list. MAML's own search is flat in the start step (1.451 to 1.462 from 0.01 to 1 at rate 0.03) and peaked in the rate, with lower and higher values on both sides. The rivals' line is flat from step 300 on; only "one policy for all" still rises, by 0.025 to 100,000.
- **Reed bed, counts at the page's settings:** 0, 33, 0, 37 of 40; after 3,000 steps 26, seven fallen, none risen. `run.py reeds` run again: equal. The 33 do go to the reeds first (chance 0.96 to 1.00); the seven others never do (0.00) and sit at exactly 1.3125. Of the 40 runs without credit, 37 read the reeds correctly when they happen to be there, and go there with chance 0.05 on average. So "sent: 37" and "with credit: 33" say the same thing from two sides, and the page's reading is sound. The page also says that the sums are exact and nothing is drawn.
- **Missed line of the long stay:** told as missed, rows marked as added afterwards in the caption, reason called likely.
- **Long stay:** near 1.64 / far 0.00 for MAML; 1.68 / 1.71 from nothing; list 2 / 2 from the fifth and sixth morning; small steps 1.98 after 12 mornings; `run.py long-more` run again: equal.
- **Birds:** 9 of 20 with credit, 0 in the four other arms. Hand work recomputed from the saved numbers of start seed 101: step 1,167, base 1.94, climb 0.991, pushes +17.1, +20.0, +15.7, +19.7, each lake sent to its bay; total 1.978 fish, as saved.
- **Programs:** `plans.py`, `one_step.py`, `reed_run.py`, `test_all.py`, `every_morning.py`, `make_results.py` print exactly the shipped outputs; `results.json` is rebuilt byte for byte. Practices 1, 2, 3, 4 and 6 recomputed; no answer of any practice in the body, the drawings' labels and screen-reader texts, the lab states or the shipped outputs (the author's 11 places are all harmless).
- **Sources, read at arXiv (no site refused):** Finn 2017 sections 3.2, 5.3; Stadie 2018 v2 section 3.1 (first term "precisely the original MAML algorithm", reading as exploration "an open question"); Rothfuss 2019 v4 (formulations I and II, footnote 1, the dropped term); Yu v2 Table 1 and the swapped 35% and 31% in the text; Beck v4 Table 3.3 and its caption; McLean v2 section 5.2; Mandi v2 abstract and section on Atari. Both tables were also looked at as page pictures. Yang 2019 and Liu 2021: abstract page only.
- **Borders:** memory left to Recurrent Meta-Learners, belief and drawn guesses to PEARL/VariBAD (one sentence in section 2, no name); that lesson points back to the lookout correctly. All 13 lesson links exist in the navigation file.
- **Layout:** 390, 768 and 1280, each at 16 and 32, one size a call; 807 lab states each time (lab 1 all 64, lab 2 all 455, lab 3 all 40 runs of three arms at both ends, more steps for runs 1, 2, 3, 40); no console error, no page overflow, no label outside its drawing or on another label apart from the two points above, smallest label 14.4 px. The two labels of drawing 2 that had not been photographed fit at 390 with double size. Tables are styled at 1280 with normal text and turn into cards where the column is narrow. Largest gap from a control to the drawing it changes: 434 px (labs 2 and 3, 768 and 1280 at double size), to the result sentence 257 px, screen 844 px: within the rule. CSS braces balanced (46 and 46). Late fonts (390, double size, eight font files held back for eight seconds): no fault before or after they arrive.

### Not checked

The jetty finals and the two tuning parts of the lake were not run again (read from the saved files). No search was repeated on the tuning seeds: the reed-bed table above uses the final seeds and is a check, not a result for the page. Processor time: about 8 minutes. Evidence: `scratchpad/closure/metarl/` (`shots/`, `out-extra.txt`, `browser-*.log`, `papers/`).

## Corrections (round 1)

26 December 2026, by a second author (the first had left). Every number the review brought was first computed again from the saved runs; all were right. The plan for the wider search was written into `research.md` before any new run, its results after it.

### Blocking points

1. **Reed bed, search made wider.** Rates 0.003 and 0.01 added for all four arms on the tuning start seeds, the old rates run again in the same call (`run.py tune-reeds-wider`). Without credit the best rate was then 0.003, again the lowest, so 0.001 was added for all four arms (`tune-reeds-lower`); it was worse for all. No chosen setting lies at an end now. Chosen (start step, rate): without credit 3 and 0.003; with credit 3 and 0.01; keeps trying 1 and 0.1, weight 0.1; sent 1 and 0.1.

   | Arm, 40 final runs (`run.py reeds-wider`) | near best after 1,000 steps | after 3,000 | fell / rose | lowest after 3,000 |
   |---|---|---|---|---|
   | without credit | 0 | 0 | 0 / 0 | 1.308 |
   | with credit | **36** (77 to 96%) | **38** (83 to 99%) | 0 / 2 | 1.3125 (two runs, never at the reeds) |
   | without, keeps trying | 0 | 0 | 0 / 0 | 0.50; 20 runs below 1.3 |
   | without, sent | 37 (80 to 97%) | 37 | 0 / 0 | 0.75; three runs below 1.3 |

   The result has the direction of the review's check and equals its row for start step 3 and rate 0.01. The page (section 5) now shows this run, and tells the first search under its own heading: that it stopped at an end of its list, what it showed (33, then 26; seven good runs fell, six to 0.75 and one to 0.50, one more run dropped to 0.75; mean 1.315 under 1.319) and that this was the rate, not credit. `runs-reeds.json` is unchanged and `run.py reeds` still writes it. New on the page: the arm that keeps trying goes to the reeds on one morning in three and ends at 1.375 at best; at its rate of 0.1 half of its runs fall when trained to 3,000 steps (its search is level from rate 0.01 to 0.1, and no setting came near the best). Carried through: section 5, answer, Readiness, reed drawing, lab 3 (trains with the new settings), `reed_run.py` (both lengths, and the old rate as a last row) with its output, `make_results.py`, `results.json`, `check_claims.py`, `check_labs.mjs`, `data-provenance.md`, README.
2. **Reed drawing.** The reference lines are drawn only beside the dots of each row, with a short mark under the top labels and over the bottom ones. `check_page.mjs` now walks every line of every drawing in steps of about 2 px and reports a point well inside a label's box (also in the gap of a dashed line), after scrolling the drawing into view: none at 390, 768 and 1280, each at 16 and 32, in 144 lab states each.
3. **Wrong digit.** `results.json` now keeps the digits of the runs files (five); the page rounds once. The table shows "MAML with credit 1.47 (1.41 to 1.52)". `check_claims.py` tests mean and both ends of all seven trained rows against the raw runs, refuses a value that lies too close to a half to be rounded from five digits, and looks the printed row up in the text of the built page. Its `near` no longer accepts both neighbours of a half. One number is printed with three digits for that reason (0.175, lowest run of one long-stay row).
4. **Second reed bed.** New `reeds_second.py` with `reeds_second.stdout.txt`: start seeds 0 to 39, at the settings of the first search 39 of 40 with credit, 0 without, 40 sent; at the wider settings 40 and 0. The page links the program; the provenance sentence is corrected; the check reads the three counts from the output.

### Minor points
All repaired: the frozen line of the long stay (above 1.0; reached 0.23) is on the page; 2.996 is named as the arm without credit, with 2.991 (2.974 to 2.998) beside it; the row with an even first choice and its own steps (2.00 from the twelfth morning) is named as the best learner row and "a huge step locks in mistakes" is qualified; run 2 without credit: the lab now prints the choice after a morning at the reeds (`afterReeds`), 1.00 and 1.00, and the text gives 33 of 40 runs that read as well and go there with chance 0.08; the hill: sent without credit also 0 of 20 (0.97 to 1.25), said with the reason; intervals beside 9 of 20, 36 and 37 of 40, and "cannot be told apart"; 0.66 in the table (from the results file); "three tuned numbers" in answer and closing table; "small" and "its own" steps defined in the caption and the text; the corner of MAML's 25 later settings said with the flat line 1.48 to 1.56 (not made longer); 15 of 20 pairs cross, lead 0.041 (0.005 to 0.077); drawing 7 shows both plain starts; Mandi: the paper's wording, our reading of Figure 8, seeds as captions and checklist have them (read in the reviewer's saved text of the paper); process words taken out of `data-provenance.md`, README and the first line of `pilots.txt`; base tied to baseline; drawing 5: more room between "later" and "fish"; lab against program stated beside the lab and tested (0.019 in run 18 with credit, under 0.005 in the other 119, no run changes sides). `check_claims.py` also tests "only one policy for all still changed" over all fourteen rivals and the search table of the provenance file.

Not done: `recurrent-meta.jsx` still says "(planned)" (the coordinator's). Code blocks still scroll sideways (shared).

### Checks after the corrections
- `check_claims.py` with the built page's text: 106 lines, all hold. `check_labs.mjs`: 11, all agree. `test_all.py`: 15 of 15 (one new: the choice after the reeds). `check_practice.py` as before; `check_leaks.py`: the same 11 harmless places. `plans.py`, `one_step.py`, `make_results.py` print the shipped outputs. `npm run check:content` passed.
- Browser, port 7701, one size a call: 390, 768, 1280 at 16 and 32; 144 states each, lab 3 with runs 1, 2, 7, 18, 20, 40 at steps 0, 200 and 1,000 in all three arms; no console error, no overflow, no label outside or on another, no line through a label. At double text size the labs are taller than the 844-pixel screen as before; lab 3 is about 100 pixels taller than it was (1,271 at 390), because its result sentence is longer.
- Processor time: 2.4 of 8 minutes (search 29 s, rate 0.001 10 s, finals 43 s, second reed bed 8 s, `reed_run.py` 51 s; that last one was started once outside `small.sh` by mistake, one process).

## Closure recheck (round 2)

26 December 2026, independent closure reviewer (a recheck; no earlier round-2 text was on file). **ACCEPTED.** All four blocking points of round 1 are repaired, the minors are repaired, and no regression was found. Three small points below, none blocking. Served copy: port 7675, build start 15:55:21. Every one of the 49 files in `ledger-row-proposal.json` is older than the build, and all 49 hashes match. No file in `public/learn-code/meta-rl/` is missing from the list.

### Round 1 points, checked again

1. **Reed-bed search.** Read from `runs-tune-reeds-wider.json` and `runs-tune-reeds-lower.json`, using tuning seeds 0 to 9 only (`TUNE`, `reed_search`). The rates tried were 0.001, 0.003, 0.01, 0.03, 0.1 and 0.3, and the start steps 0.03 to 30. The best of each arm, with the best tuning mean at each rate:
   - without credit: 3 and 0.003. Means 1.3121, **1.3261**, 1.3244, 1.3214, 1.3137 and 1.2503.
   - with credit: 3 and 0.01. Means 1.3124, 1.3837, **1.4916**, 1.4747, 1.3363 and 1.2563.
   - keeps trying: 1, 0.1 and weight 0.1. Means 1.3096, 1.3529, 1.3749, 1.3750, **1.3750** and 1.2563. The weights were 0.03, 0.1 and 0.3.
   - sent: 1 and 0.1. Means up to 1.5000 at every rate from 0.03 to 0.1.

   No chosen rate, start step or weight lies at an end of its list. Rate 0.1 for keeps trying has 0.3 above it. Its search is level from 0.01 to 0.1 (1.374947 to 1.374995). `data-provenance.md` says so ("level to four digits … the highest with all digits"), but the page does not (minor 1).

   The finals in `runs-reeds-wider.json`, recomputed. "Near" means above 1.4625, and the intervals are Wilson intervals:
   - without credit: 0 and 0 (0 to 8.8%); mean 1.325 and 1.324.
   - with credit: 36 (76.9 to 96.0%) and then 38 (83.5 to 98.6%). None fell and two rose. The two left over are runs 0 and 25, at 1.31249, and they go to the reeds first with chance 0.0003 and 0.0004.
   - keeps trying: 0 and 0. Below 1.3 there are 9 runs after 1,000 steps and 20 after 3,000; the lowest is 0.50.
   - sent: 37 and 37 (80.1 to 97.4%). Three runs are below 1.3: 0.75, 1.25 and 1.25.

   `reed_run.py` and `reeds_second.py` were run again through `small.sh`. Their output equals `reed_run.stdout.txt` and `reeds_second.stdout.txt` character for character, apart from line endings. In `research.md` the plan ("written before any new run") stands before its results.
2. **The first run, under "A search that stopped too early".** Recomputed from `runs-reeds.json`, at start step 1 and rate 0.03. 33 runs were near the best after 1,000 steps and 26 after 3,000. Seven good runs fell: six to about 0.75 (one of them 0.74999) and one to 0.50. One more run dropped to 0.75. The mean was 1.3153, against 1.3190 without credit. The page gives exactly this. "We first read this as 'credit is no guarantee'. It was the rate." is right. Credit is not overstated the other way: section 5, the answer and Readiness say 36 of 40 against none, and "no run fell" is true at 0.01.
3. **New text on keeps trying.** It goes to the reeds first with chance 0.332 on average ("one first morning in three"), and its best run gets 1.375. After 3,000 steps 20 of its 40 runs are below 1.3. All three statements are right.
4. **Carried through.** The new numbers appear in section 5, the answer ("36 of 40 runs with that credit, none without"), Readiness ("none of 40 … against 36 of 40"), the reed drawing labels (0, 0, 36 and 37 of 40), the shipped outputs and `data-provenance.md`. The README names `reed_run.py` and `reeds_second.py`.
   - `check_labs.mjs`: 11 of 11 ok. It compares all 120 lab-3 runs (three arms of 40) with the program. The largest gap is 0.0191, in run 18 with credit; the next are 0.0046 and 0.0019. No run changes sides of 1.4625. The sentence beside the lab gives this.
   - "Run 2 without credit: one first morning in six" checks out (0.170, then 0.9991 and 1.0000). So does "33 read the reeds that well … 0.08" (0.079).
5. **Drawings and tables.**
   - Reed drawing, looked at: 390/32, 768/32, 1280/32 and 1280/16, one size per call (`shots/*-reeds.png`). The dashed lines stand only beside the dots, and no line touches a name.
   - Geometry test, run on the page at each size: sampling every line of the drawing at 1-px steps found no point inside a label box. An `elementFromPoint` scan of every label found nothing covering any of them.
   - Section 6 table: all seven trained rows recomputed from `runs-lake.json` with five digits and rounded once. For example, MAML with credit is 1.46692 (1.41498 to 1.52153), shown as 1.47 (1.41 to 1.52). The others are 1.47 (1.43 to 1.50), 1.43 (1.40 to 1.47), 1.43 (1.38 to 1.46), 1.33 (1.31 to 1.36), 0.99 (0.96 to 1.02) and 0.36 (0.34 to 0.38). Each matches the built page.
   - `reeds_second.py`: rerun, and counts checked exactly from the unrounded values. With credit, 39 of 40 are above 0.975; the only run below is 0.743, and the next lowest is 0.991. Without credit 0 of 40 (highest below 0.79), sent 40 of 40. At the wider settings, 40 (lowest 0.994) and 0.
6. **Round 1 minors**, all seen on the built page:
   - The line fixed beforehand (above 1.0; reached 0.23) is printed.
   - 2.996 is named as the arm without credit, with 2.991 (2.974 to 2.998) beside it.
   - The row "first choice always even, its own steps" is named as the best learner row, and "locks in mistakes" is qualified.
   - Lab 3 prints the choice after a morning at the reeds.
   - On the hill, sent without credit gave 0 of 20 (0.97 to 1.25).
   - Intervals are given, with "cannot be told apart".
   - 0.66 appears in the table and in section 7.
   - "Three tuned numbers" appears in the closing table.
   - "Small" and "its own" steps are defined.
   - The corner setting and the flat line (1.48 to 1.56) are stated.
   - 15 of 20 pairs, 0.041 (0.005 to 0.077).
   - Drawing 7 shows both plain starts.
   - Mandi: the paper's wording and the seeds are given.
   - Base is tied to baseline.
7. **Regressions.**
   - `check_claims.py`, given the built page text: 106 ok and "all claims hold".
   - It can fail. A page text with "1.42 to 1.52" gives 1 FAILED. A copy that moves one run of `runs-reeds-wider.json` gives 2 FAILED: "36 of 40 … 38 after 3,000" and "the two that are left".
   - `test_all.py`: 15 of 15, equal to its shipped output.
   - `check_leaks.py`: the same 11 harmless places.
   - CSS braces: 46 and 46.
   - Simple rivals are unsoftened in the opening ("a list on paper beats the learner"), section 6 ("level with the second"), the answer ("never beat a list … a plain start written by hand, with three tuned numbers, did as well"), the closing table and Readiness.
   - Searched for "Users", "AppData" and the user name: none.
   - No console error and no page overflow at any of the four sizes.
8. **Lab 3 at 390/32** is 1,283 px tall. The largest gap from any of its controls (three buttons, two sliders) to the nearest edge of the drawing, key or result sentence is 319 px. At 768/32 it is 434 of 1,024, and at 1280/32 434 of 900. All are within the rule.

### Minor (do not block)

1. Keeps trying, section 5. After "After 3,000 steps, 20 of its 40 runs are below “stay or change”." add: "Its search was level from rate 0.01 to 0.1 (1.3749 to 1.3750 on the tuning runs), so a lower rate would have scored the same there; whether a lower rate stops the fall, we did not test." `research.md` says "its rate 0.1 is too large for long training", which no run tests. It is not shipped.
2. Process-word leftovers:
   - `reed_run.py` docstring, shown on the page. Replace "The last arm is a record: the rate at which our first search stopped." with "The last arm uses the rate at which our first search stopped, for comparison."
   - `make_results.py` and its stdout. Replace "kept as a record" with "kept for comparison".
   - `data-provenance.md`, line 11. Replace "kept as a record" with "kept unchanged".
   - Page, section 5, already accepted in round 1. Replace "It is our third version." with "It is the third world we built."
3. `src/learn/data/meta-rl-results.js`, line 1: the generated comment names the path `docs/teaching/skill-conformance-review/...`. It is not on the page. Write "Written by make_page_data.py", or leave it if generated-file headers are exempt.

Hashes change if 1 or 2 are done, so the ledger row would need regenerating.

### Not checked

- No search or final run was repeated apart from `reed_run.py` and `reeds_second.py`.
- Labs 1 and 2 were not walked again. They are unchanged except where `check_labs.mjs` covers them.
- The 16 px pass was made at 1280 only. The 390/16 and 768/16 sizes were not reopened.
- Late fonts were not repeated.
- Processor time: about 1.5 minutes beyond the optional rerun.
- Evidence: `scratchpad/closure/metarl-r2/` (`shots/`, `b-*.log`, `claims.out`, `labs.out`, `reed_run.out`, `cc_mut.py`).

## After round 2 (editor)
Applied the round 2 minors 1 and 2 by exact replacement: section 5's level-search sentence for keeps trying; "It is the third world we built."; reed_run.py docstring; "kept for comparison" in make_results.py and its saved output (rerun: identical); "kept unchanged" in data-provenance.md. Minor 3 (generated header comment) left: it is a build-time comment, not page text. check_claims.py, check_labs.mjs, check_practice.py, check_leaks.py rerun: all pass. Accepted.
