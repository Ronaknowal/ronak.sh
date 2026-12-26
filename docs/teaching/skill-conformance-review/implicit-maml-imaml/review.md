# Implicit MAML: review record

## Author record (26 December 2026)

**Scope.** Row M16: a learner held to its start by a pull; the slope from its balance point (small implicit function theorem, owned here); solving by Hessian products; two mistakes against two targets; memory and time against backpropagation and against recomputing; failures; resting places and published scores. Design, review, answers and claim ledger: `research.md`. The catalogue title is unchanged.

**Files.** `src/learn/data/topics/imaml.jsx`; `src/learn/components/lesson-labs/imaml-reading-flow/`; `src/learn/data/imaml-model.js`, `imaml-results.js`; `public/learn-code/implicit-maml/`.

**Checks and how to repeat them** (from the repository root; PLAYWRIGHT = folder of that package)
| Check | Command |
|---|---|
| numbers of the page against saved outputs | `python -B .../check_claims.py` |
| data of the drawings | `python -B .../make_data.py --check` |
| both labs, all states, against the programs | `node .../check_model.mjs <file>`, `python -B .../check_model.py <file>` |
| practice 4 (faulty, repaired, each fault alone), numbers of 1, 2, 5 | `python -B .../practice/check_practice.py` |
| hand-written network against autograd | `python -B test_sine_net.py` in the public folder |
| programs and outputs as rendered, links, section ids | `node .../check_rendered.mjs <url>` |
| text and formula leftovers | `node .../check_page.mjs <url> <file>` |
| layout, labels, word breaks, lab states | `node .../browser_check.cjs <url> <width> <root font> <folder>` |

**Limits.** No start was trained with these slopes. Creases were looked at in one small network with plain steps. Trained starts were not moved, so no count of wrong formulas is given for them. Time comes from one shared computer. The authors' code was read, not run. Mishchenko and others were read in part.
**Results of the checks on the final files (26 December 2026).**

- `check_claims.py`: 38 statements agree. `make_data.py --check`: agrees with the outputs.
- `check_model`: 798 states of the peg lab and 155 of the meadow lab; largest difference 1.7e-11.
- `practice/check_practice.py`: the faulty function fails both tests, the repaired one passes both, each single fault fails only its own test.
- `check_rendered.mjs`: programs and outputs on the page equal the files, all internal links open a topic or file, section ids agree. External links were listed, not requested.
- `check_page.mjs`: no formula errors or leftovers.
- `browser_check.cjs` at 390, 768 and 1280 pixels with root font 16 and 32: no page overflow, no label faults, 153 lab states, no page errors. Long code lines scroll inside their boxes.
- `npm run check:repository`: exit 0. `npm run check:content`: exit 0, but it reads only articles and says nothing about this lesson. The full site build was not run.
- Drawings were looked at in pictures (390 and 1280). Found and repaired: cut-off axis numbers, "metres" touching a number, a dashed line over axis numbers, curves flattened at the top of the ditch drawing, and two lines ending without explanation.
- Practice answers were searched for in the text before the practices: none found.

## Closure (round 1, 26 December 2026, independent closure reviewer)

**NOT ACCEPTED.** Four blocking points, all in the text, one table and three practices. The mathematics, the labs, the sources and the layout hold.

### Blocking
1. **Section 5, direction table and the text after it; section 7, row "ReLU network, untrained start or weak pull".** The poor result of the end point from untrained starts belongs to *five rounds after a 20-step walk*, not to the method. Cosine with the exact slope of the walk, five untrained starts, same programs and tasks:

   | Pull, steps | first-order | 2 rounds | 5 rounds (page) | 10 rounds |
   |---|---|---|---|---|
   | 1, 20 | .78 .75 .70 .68 .66 | .54 .58 .78 .83 .85 | .58 .69 .46 .76 .44 | as 5 |
   | 3, 20 | .79 .80 .74 .73 .67 | .94 .87 .94 .94 .92 | .62 .60 .69 .31 .30 | .62 .59 .68 .31 .30 |
   | 10, 20 | .86 .90 .84 .86 .77 | .99 .99 .98 .99 .98 | .93 .81 .90 .92 .76 | .92 .77 .36 .92 .71 |
   | 30, 20 | .97 .98 .94 .98 .95 | all 1.00 | all 1.00 | all 1.00 |
   | 1, 100 | .35 .36 .21 .37 .26 | .63 .63 .49 .66 .74 | .70 .79 .90 .30 .57 | .69 .79 .90 .30 .57 |
   | 3, 100 | .54 .49 .39 .52 .41 | .82 .78 .74 .84 .82 | .91 .62 .89 .81 .79 | .36 .66 .89 .29 .30 |

   The 2-round and 5-round rows for pulls 3 and 10 at 20 steps were repeated with separate autograd code: the same to two decimals. So with two rounds the end point beats the first-order version in 5 of 5 starts at pulls 3 and 10; and after 100 steps, the long walks for which the lesson recommends the method, five rounds beat it in 9 of 10. "There the simple first-order version points better in most cases" and the table's advice do not survive. The 10-round rows are in the shipped `direction.stdout.txt` and are not mentioned, although at pull 10 they are worse than the first-order version in 3 of 5 (one .36), against "more rounds remove the second mistake".
   The closing row also says "untrained start **or** weak pull", while the page's own table has .98 to .99 against .88 to .95 for trained starts at the weakest pull.
   *Fix:* ship and print 2 rounds beside 5 (and 100 steps, or say 20 steps only); say that more rounds can hurt where the solver meets downward bends; rewrite the paragraph and the closing row ("untrained start **and** weak pull: few rounds, a stronger pull, and check against recomputing").
2. **Practices 1 and 2.** The second boat (place 0, strength 1, wanted at 4, line 1, mooring 4) is Lotte unchanged. Place 2, share 0.5, slope −2 and −1 felt at the start stand in section 1, the drawing of section 2, the output of `goats.py` and the first lab. *Fix:* other numbers for the second boat, and the solutions and `check_practice.py` with them.
3. **Practice 6.** "One pass weighs 200 copies" and 250 steps give about 250 · 200 = 50,000 copies for backpropagation by the lesson's own rule (72 · 100 = 7,200 against the measured 7,126). The report says 9,000, which is 36 for each step. A learner who applies the rule finds a contradiction the solution does not mention. *Fix:* 50,000, or name it as a fault in the solution.
4. **Section 5, two patches.** "so there are two balance points" is wrong by the lesson's own definition. With the soft rope and the peg at 3.9 the pulls cancel at 1.12, 4.10 and 6.78, and with the peg at 2 only at 0.46. *Fix:* "so for pegs near the middle there are two places where she can come to rest" (and, if wanted, a third on the ridge that she leaves at the slightest push).

### Minor
- Time "beyond the walk": 0.05 s is three ticks of a 16 ms clock. My repeat gave .08 at 100 steps and less than the walk alone at 400. Say "under a tenth of a second" and name the clock beside the table. What survives a repeat is the order and roughly half the time of backpropagation (.39 / .84 / 1.42 s here).
- "For a handful of steps the end point has nothing to offer": right against backpropagation, but from the page's own data at 5 steps its error to the walk's slope is .170 (5 rounds .146) against .411 for the first-order version. Say against whom.
- "It would with walks of many thousand steps": with places spaced wider than ten the rival grows only like the square root (10,000 steps: about 72 + 200). One half-sentence.
- First lab: "The goats have arrived" is decided by the gap of the slopes. In 4 of 798 states it shows while a goat is still 3 to 6 cm away (peg 5, rope 4, 5 steps; 6, 2, 10; 6, 8, 2; 8, 1, 20). Test the places.
- Practice 3 (a), (b) and (d) can be read off the closing table row by row.

### What holds
- Own derivation and code: ends, shares, −0.4, practice 1 (6.4; .8), practice 2 (−1.375), practice 5, conjugate gradient trace, Neumann sum, ditch range −4 to 2, .2 from formula and chain rule against 0. The three conditions are complete: the box asks for a smooth place, an exact balance and an invertible matrix, and keeps "pull larger than every downward bend" apart; positive definiteness is treated beside the solver.
- Labs: 798 and 155 states against own calculation, largest difference 2e-15 in the first, none wrong in the second.
- Linear world with own code and other draws: .311/.713 and .422/.263 at one step, .025/.041 at 20.
- `cost.py` again: every count of copies identical. The other seven programs reproduce their outputs exactly. `check_claims.py` passes in PowerShell.
- 4, 5 and 2 of 5 for five rounds is right as counted; intervals right. The tanh control with two starts is stated.
- No training of a start: said in section 6 and Readiness. The simple rival stands in opening, section 4, answer, closing table and Readiness. The opening question is answered in the first line of section 7.
- Sources at the papers: tables 2 and 3, settings, theorem 1 of Rajeswaran and others; theorems 1 and 2 of Mishchenko and others and of Lorraine and others; Grazzi and others; the matrix in the authors' code (2I + H/(λ + 10) by default). All five outside links answer.
- Borders: the pull has the same symbol and form in Meta-Learning Problem Formulation; Bayesian Meta-Learning, Reptile, MAML and Learned Optimizers point here with fitting words.
- 31 hashes agree, every shipped file is listed, newest source 07:00, build 07:32. No user name or local path in shipped files.
- Looked at all drawings, labs and tables at 390, 768 and 1280 px, with fonts delayed by 2.5 seconds: nothing cut off, no sideways scrolling of page, drawing, table or equation. At 390/32, 768/16, 768/32 and 1280/32 the label, word-break and control checks are clean in 153 lab states each.

### Not checked
`creases.py run` was not computed again (only its report from the saved answers); no other network, tasks or optimiser; the authors' code was not run.

## Corrections (round 1)

26 December 2026, by a second author (the first was no longer available). Every number the review brought was first computed again with the shipped programs.

### Blocking
1. **Directions (section 5, closing row of section 7).** The review's table was reproduced exactly: all 30 cells for 2 rounds and all 100-step cells, and the old 5- and 10-round rows came out unchanged.
   - `direction.py` now runs 2, 5 and 10 rounds, walks of 20 and 100 steps and pulls 1, 3, 10 and 30, for the same five untrained and five trained starts and the same 25 tasks. It prints for each line in how many starts it is ahead of the first-order version (from unrounded values) and, for every number of rounds, in how many tasks the solve failed. `direction.stdout.txt` is its output.
   - The page has two tables (trained, untrained) with all 16 conditions and all three numbers of rounds; the 10-round rows are printed.
   - Untrained, 20 steps, ahead of the first-order version in so many of 5 starts (2 / 5 / 10 rounds): pull 1: 3 / 1 / 1; pull 3: 5 / 0 / 0; pull 10: 5 / 3 / 2; pull 30: 5 / 5 / 5. 100 steps: pull 1: 5 / 4 / 4; pull 3: 5 / 5 / 2; pull 10 and 30: 5 / 5 / 5.
   - Trained: 5 and 10 rounds ahead in 5 of 5 everywhere. **New, not in the review:** 2 rounds are too few there with the pull 1 (ahead in 3 of 5 after 20 steps, 4 of 5 after 100; lengths about .3 of the exact slope). So the page does not say "few rounds" in general.
   - The text says that more rounds are not always better, why that can be (a stop at a downward bend, or a very long step where the pull only just wins; "we did not separate the two"), and gives the lengths: up to 42 times the exact slope with 5 rounds, 200 times with 10.
   - **One control, added by me:** 5 rounds in which every failed task hands on its first-order slope ("guarded" in the output). It did not repair the direction (pull 3, 20 steps: ahead in 2 of 5), so the page says that the failed solves are not the whole cause and that we did not look further.
   - Closing row: "ReLU network, untrained start **and** weak pull: end point with a stronger pull, or with only 2 rounds; check against recomputing", with the counts.
   - The note under the table says that 2 rounds, the pull 30 and 100 steps were added after a review, and what the first version had read into its rows. Wilson intervals for 5 of 5 and 3 of 5 stand beside it.
2. **Practices 1 and 2.** Both boats are new: mooring at 5, line 1, currents to 11 and to 2 with strengths 5 and 2, wanted at 6 and 7. Places 10 and 3, shares 1/6 and 1/3, slopes 4 and −4, mean −1/3, rest at 9.8 with boats at 10.8 and 4.6 (miss 7.2, from 8); for the line −5/6 and 2/3, mean −3. `check_practice.py` computes all of them and compares them with the goats' numbers: the only shared value is 8 (the boats' miss, Berta's place). The page before the practices and all saved outputs were searched for every answer: none.
3. **Practice 6.** "Backpropagation needs 50,000 copies" (250 steps of 200). The solution's 450 and 235 follow the same rule; `check_practice.py` asserts the three counts.
4. **Two patches.** "so for pegs near the middle there are two places where she can come to rest (and a third on the ridge between them, which she leaves at the slightest push)". Checked: three places where the pulls cancel for pegs from 2.92 to 5.08 (1.12, 4.10 and 6.78 at 3.9), one at peg 2 (0.46) and one with the stiff rope. `check_claims.py` counts them.

### Minor
- **Time beyond the walk:** "less than a tenth of a second here, about half a second, about one second. Rely on the order and the rough sizes, not on the digits"; the note under the table names the clock of 16 ms. The checker tests the unrounded values (47, 531 and 1,062 ms) against these words. `cost.py` was not run again.
- **"Nothing to offer":** now "against backpropagation, which is exact for the walk and still cheap", followed by the comparison with the first-order version at five steps (.170 solved exactly, .146 with 5 rounds, against .411).
- **Many thousand steps:** replaced by "where one pass is small beside the weights", and one sentence on wider spacing (square root; about 72 + 200 copies at 10,000 steps, by counting, not measured).
- **First lab:** "arrived" now needs both goats within half a centimetre of their balance points **and** equal printed slopes (`farthest` in `imaml-model.js`). Otherwise the sentence gives the distance of the farther goat, and says so when the slopes agree all the same. `check_model.py` tests the new value in all 798 states and lists the states where the slopes agree while a goat is still away: the review's four with the old test, and now (5, 4, 5), (6, 8, 3), (7.5, 1, 20), (8, 1, 20), each with the "still on their way" sentence.
- **Practice 3:** (a) is now a count of copies with a walk that has not arrived (12,000 / 260 / 90 against a card of 150), (b) adds a solver line to read (a warning: bend −0.3 λ), (d) is a closed program without a pull, where the table's row would give the wrong answer. The closing row for closed solvers now says that the solver has to minimise loss plus pull.
- Also changed: section 4 says beside "more rounds remove the second" that this holds where the loss bends upward everywhere, and points to section 5.

### Checks on the final files
| Check | Result |
|---|---|
| `check_claims.py` | 67 statements agree (38 before); every cell of both direction tables, every count in the new text, the lengths, the control, the Wilson intervals, the balance points, the time words |
| `make_data.py --check` | agrees |
| `check_model.mjs`, `check_model.py` | 798 and 155 states, largest difference 1.7e-11; lab sentence: 181 arrived, 4 on the way with equal slopes, 613 on the way |
| `practice/check_practice.py` | practice 4 as before; practices 1, 2, 3, 5 and 6 agree |
| `check_rendered.mjs` | programs and outputs equal the files, 20 links open, section ids agree |
| `check_page.mjs` | no formula errors or leftovers |
| `browser_check.cjs`, one size for each call, on the final build | 390, 768 and 1280 px with root font 16 and 32: no page overflow, no label faults, 153 lab states each, no page errors |
| Looked at | both new tables as cards (390 px) and as tables (1280 px), the closing table, the first lab's sentence in six states |
| `make_ledger_row.py` | 31 files, all hashes agree with the disk |

Build: `node scripts/build-one-lesson.mjs dist-imaml 7618 implicit-maml-imaml`; the server was stopped by its process id and `dist-imaml` deleted. `npm run check:repository`, `check:content` and the full site build were not run in this round.

### Computing
Two runs of `direction.py` through `heavy.sh`, 41 and 60 seconds of slot time including the wait, one thread: under 2 processor minutes of the 5 allowed. The first run lacked the counts of starts; its numbers are identical to the second.

### Limits
- Five starts of each kind, one small network, plain steps, 25 tasks. "Ahead in 3 of 5" decides nothing; the page says so.
- Why more rounds hurt was not separated into its two possible causes. The one control that was run speaks against failed solves as the whole cause.
- The reviewer's repeat of the times (.39, .84 and 1.42 s) is not on the page, because I did not run it.
- Practice 3 is a reasoning task; its arithmetic is checked, its advice in (d) was not carried out on a program.
- `research.md` has a short note on these changes at its end; its older sections are history.

## Closure recheck (round 2)

26 December 2026, independent closure reviewer (not the reviewer of round 1). Review copy on port 7676 (`dist-review-imaml`, built 13:58:51; every topic source is older).

**NOT ACCEPTED.** Two blocking points, both small and both in text that round 1's repair wrote. The numbers of the repair hold.

### Blocking
1. **Process words on the page and in the shipped provenance file.** Note under the table of untrained starts (section 5): "were added after a review of the first version of this page. That version had 5 and 10 rounds after 20 steps only, and read their poor result as a weakness of the method." `public/learn-code/implicit-maml/data-provenance.md`: heading "Added after the first review (26 December 2026)", "The first version of `direction.py`", "A reviewer found that", "the rows added after the review". That these settings were chosen after results were seen must stay; the review and the versions must go.
   *Fix, page:* "The columns with 2 rounds, the rows with the pull 30 and the walks of 100 steps were added after the first results had been seen: 5 and 10 rounds after 20 steps alone look like a weakness of the method."
   *Fix, provenance:* heading "Settings added after the first results"; "The first runs had pulls 1, 3 and 10, walks of 20 steps and 5 and 10 rounds. Because 5 rounds pointed poorly from untrained starts, 2 rounds, walks of 100 steps and the pull 30 were added, for the same starts and tasks, and one more line ... Nothing else was tried. The rows of the first runs came out unchanged."; "under 2 minutes for the added rows". Hashes and the ledger after that.
2. **First lab, readout (the repaired "arrived" test).** In 50 of the 798 states both goats are within half a centimetre of their balance points while the printed slopes differ; in 24 of them the page reads "The goats are still on their way: the farther one is 0.000 m from her balance point". Worst: peg 0 (the end of the slider), rope 0.25, 20 steps: "... 0.000 m from her balance point, and the two slopes are 0.111 apart" (walk −0.467, formula −0.357). Read on the review copy, pictures `lab0-peg0-1280-16.png`. The cause is real and worth saying: with the peg at 0 Lotte starts at her balance point and never moves, but a move of the peg would not yet have arrived (her share for the walk is 0.26, by the formula 0.20).
   *Fix:* a third sentence for "places arrived, slopes differ", for example "Both goats stand within half a centimetre of their balance points, but the day is still too short for a move of the peg to arrive in full: the two slopes are 0.111 apart." (or "differ only in the last decimal shown"), and let `check_model.py` count that case (181 / 4 / 50 / 563).

### Round 1 items
| Item | Result |
|---|---|
| 1. Directions | Closed, apart from blocking point 1. `direction.py` logic run again once through `heavy.sh` (50 s of slot time, my own copy that also saves unrounded values): output identical to `direction.stdout.txt` byte for byte. All 16 rows of both tables agree cell by cell with it (ranges, counts in brackets, failed solves). Every count in the text recomputed: trained 5 rounds 5 of 5 in all 8 conditions and no failed solve; trained 2 rounds, pull 1: 3 of 5 and 4 of 5; untrained 20 steps 2 / 5 / 10 rounds: pull 3: 5 / 0 / 0, pull 10: 5 / 3 / 2, pull 1: 3 / 1 / 1; 100 steps, pulls 1 and 3: 10 of 10, 9 of 10, and 2 of 5 with ten rounds and pull 3; closing row 9 of 10 for 5 and for 10 rounds. Guarded control: 2 of 5 at pull 3, 20 steps. One task with a failed solve in all runs of 2 rounds. Wilson: 5 of 5 gives 56.6% to 100%, 3 of 5 gives 23.1% to 88.2%: as printed. The closing row says "and", and names only the pulls 3 and 10 for 2 rounds. The text says "no number of rounds is reliable" for pull 1 at 20 steps and does not recommend few rounds in general. The solver in `sine_net.py` does stop and keep what it had, as the text says. |
| 2. Practices 1 and 2 | Closed. Own fractions: places 10 and 3, shares 1/6 and 1/3, slopes 4 and −4, mean −1/3; rest at 49/5 = 9.8, boats at 10.8 and 4.6, miss 7.2 from 8, slope 0 there; line: −5/6 and 2/3, mean −3. Searched the rendered text before the practices, all drawing texts and screen-reader labels, all 798 + 155 lab readouts and the saved outputs: no boat, no 9.8, 10.8, 4.6, 1/6, 1/3, −1/3, −3. "7.2" stands in section 5 and in `meadows.stdout.txt` as Berta's place in the open field, another quantity; lab states show single values 0.33 or −0.333 for the goats, never the boats' setting. No leak. |
| 3. Practice 6 | Closed: 250 · 200 = 50,000; 450; 235. |
| 4. Two patches | Closed. Own roots of the cubic: 1.123, 4.100, 6.777 at peg 3.9 (the middle one on a downward bend, −0.249 with the rope), one at peg 2 (0.461), one with the stiff rope everywhere. Three places for pegs from 2.912 to 5.088 on a grid of 0.001 (the record's "2.92 to 5.08" is a coarser grid; nothing on the page depends on it). |
| 5. Minors | Times in words, clock named: closed. "Nothing to offer" names backpropagation, 0.170 / 0.146 / 0.411 agree with `linear_world.stdout.txt`: closed. Square root "by counting, not measured", 72 + 100 + 100: closed. Practice 3 (a) 12,000 / 260 / 90, (b) −0.3 λ, (d): no longer read off the closing table; none of these numbers stands in the body. Closed solvers "minimise loss plus pull": correct, the formula is the balance of both. "More rounds remove the second mistake" limited to a loss that bends upward everywhere: correct. First lab: round 1's four states now read "still on their way" with 0.031, 0.056, 0.040 and 0.046 m; all 798 readouts read on the page (181 arrived, 4 equal slopes on the way); both ends of every control looked at. **Not closed: blocking point 2.** |
| 6. Regressions | `check_claims.py` in PowerShell: 67 statements agree, writes nothing. It can fail: with one number changed in memory (a table cell, the 200, a Wilson bound, the 50,000) it stops at the right statement each time. `check_practice.py` agrees. 31 of 31 hashes agree. CSS braces 49 / 49. Comma-text scan clean. Browser, one size for each call: 1280/16 (all 798 + 155 lab states), 390/32, 768/32, 1280/32 (198 lab states each): page as wide as the window, nothing scrolls outside code blocks, no label fault in any drawing or lab state, no page error; both new tables are tables at 1280/16 and cards at 390/32, 768/32 and 1280/32, nothing sticks out, smallest text 32 px; looked at both and at the closing table. The simple rival stands unsoftened in the opening, section 4, the first paragraph of section 7, the closing table and Readiness. |

### Minor (do with the two fixes)
- **Two bounds are passed by the unrounded values.** "200 times with ten rounds": 200.75. "never more than 2.2 times as long": 2.210. Write "about 200 times" and "never more than 2.3 times" (or "about 2.2 at most"). `check_claims.py` tests both against the rounded print, so its tolerance is wider than the bound. "down to a tenth" is 0.13: "an eighth".
- **The guarded control is quoted by its worst cell only.** Ahead of the first-order version, untrained starts, 20 steps: 4, 2, 4 and 5 of 5 (pulls 1, 3, 10, 30), against 1, 0, 3 and 5 without the guard; 100 steps: 4, 5, 5, 5. So it took away much of the damage and brought the end point to about the first-order version (which most tasks then are), but not ahead of it: at pull 3 one start stays at 0.45 with a slope 2.6 times too long. "So the failed solves are not the whole cause" holds. Add the other counts in half a sentence.
- Closing row: "or with only 2 rounds" is backed at the pulls 3 and 10; at the pull 1 after 20 steps 2 rounds were ahead in 3 of 5. The body says so; the row could add "not at the pull 1".
- Two of the counts hang on a hair: trained, pull 1, 20 steps, 2 rounds, one start 0.8865 against 0.8861; guarded, pull 3, one start 0.735 against 0.729. The page gives them as counts only, which is right.
- Meadow lab, two patches, peg at 0.1: the mark sits on the corner of the axes beside the "0" (unchanged since round 1; no line through a label).

### Not checked
390 and 768 px with the 16 px root font (the browser queue held eight waiting jobs and one pass took nearly six minutes of waiting; I stopped at the budget). `cost.py` and `creases.py run` not run again. No autograd repeat of the direction numbers (round 1 did one). Outside links not opened again. The advice of practice 3 (d) was not carried out on a program.

Evidence: `scratchpad/closure/imaml-r2/` (`chk.py`, `dir2.py`, `dir2.json`, `dir2.stdout.txt`, `look*.cjs`, `out/readouts.txt`, `out/page.txt`, pictures).

## Corrections (round 2)

26 December 2026, second author. No new computing: every number comes from the saved outputs.

### Blocking
1. **Process words.** The note under the table of untrained starts now reads "... were added after the first results had been seen: 5 and 10 rounds after 20 steps alone look like a weakness of the method." `data-provenance.md` has the heading "Settings added after the first results" with the proposed text, and "under 2 minutes for the added rows". The page source, the model file and every `.py`, `.md` and `.txt` of the public folder were searched for "review", "reviewer" and "first version": none. `check_claims.py` now makes that search itself. The rendered text has none either.
2. **First lab, readout.** The sentence is now made in `imaml-model.js` (`pegSentence`), so that the checker reads the very text the page shows. Four cases: arrived and equal slopes (181 states); places within half a centimetre but slopes differ (50): "Both goats stand within half a centimetre of their balance points, but the day is still too short for a move of the peg to arrive in full: the two slopes are 0.111 apart." (or "differ only in the last decimal shown"); on the way with equal slopes (4); on the way (563). `check_model.py` computes the case from its own numbers, compares it with the page's for all 798 states, asserts 181 / 4 / 50 / 563, and fails if a "still on their way" sentence prints 0.000 m.

### Minor
- **Bounds.** "about 200 times with ten rounds", "never more than 2.3 times as long", "down to less than a sixth of it" (in place of "a tenth"; the review's unrounded 0.13 fits). The saved output prints one decimal, so `check_claims.py` tests each bound at the far edge of what the print allows (print + 0.05), also "up to 42 times" (41.6). The unrounded values themselves are in the round 2 reviewer's `dir2.json`, not in the repository; I did not compute them again.
- **Guarded control.** All counts are printed: 20 steps 4, 2, 4, 5 against 1, 0, 3, 5 without the guard; 100 steps 4, 5, 5, 5 for both. The text says that it removed much of the damage, to about the level of the first-order version, and that one start stays at 0.45 with a slope 2.6 times too long; "not the whole cause" stays. The checker tests the four lists and the worst start.
- **Closing row.** "or with only 2 rounds at the pulls 3 and 10 (not at the pull 1)".
- **Meadow lab.** The plot now begins 6 units to the right of the upright axis, so a mark at the lowest peg stands clear of the corner and its "0". Curves, the dashed line and the numbers under the axis use the same scale. Not looked at in a picture of that state; the label checks of all lab states are clean.

### Checks on the final files
| Check | Result |
|---|---|
| `check_claims.py` | 69 statements agree |
| `check_model.mjs`, `check_model.py` | 798 and 155 states, largest difference 1.7e-11; readout 181 / 4 / 50 / 563 |
| `practice/check_practice.py` | agrees |
| `check_rendered.mjs` | programs and outputs equal the files, 20 links open, section ids agree |
| `check_page.mjs` | no formula errors or leftovers |
| `browser_check.cjs`, one size for each call | 390/16, 768/16, 390/32: no page overflow, no label faults, 153 lab states each. At 390/16 and 768/16 the browser reported one "Failed to load resource: net::ERR_INTERNET_DISCONNECTED" (an outside resource while the machine was offline); none at 390/32 on the same build |
| `npm run check:content` | exit 0 (it reads articles only) |
| `make_ledger_row.py` | 31 files, all hashes agree with the disk |

The browser queue held about thirty waiting jobs. A first set of calls ended at their time limit while still waiting and did nothing; the second set waited in the queue without a limit, each job itself limited to 400 seconds. The server was stopped by its process id and `dist-imaml` deleted. Not run: 768/32 and 1280 px again, `check:repository`, the full site build.

## Closure recheck (round 3)

26 December 2026, independent closure reviewer (not the reviewer of rounds 1 or 2). Review copy on port 7676 (`dist-review-imaml`, build start 15:21:18; the newest topic source is from 14:41:42, so every source is older). Scope: the round 2 items and regressions only.

**ACCEPT.** Both blocking points of round 2 are closed, no regression found. Three minors, none blocking.

### Round 2 items
| Item | Result |
|---|---|
| 1. Process words | Closed. No "review", "reviewer" or "first version" (any case) in `imaml.jsx`, `imaml-model.js`, the four files of `lesson-labs/imaml-reading-flow/` (searched by me; the author's checker does not cover them), any file under `public/learn-code/implicit-maml/`, the built chunk, or the rendered page (body text, labels, drawing texts) at all four sizes. The fact stays: the note under the table of untrained starts says the settings "were added after the first results had been seen", and `data-provenance.md` has "Settings added after the first results". |
| 2. First lab, readout | Closed. Own script, walking each goat and her share step by step instead of using the page's closed form, against `pegSentence` for all 798 states: the page gives 181 / 4 / 50 / 563; no "still on their way" sentence prints 0.000 m (smallest distance printed there is 0.005 or more); every printed distance and gap agrees with mine to the last digit. In the 50 states both goats are within half a centimetre and the printed slopes differ. Read on the served page at all four sizes: peg 0, rope 0.25, 20 steps gives −0.467 and −0.357, "... the two slopes are 0.111 apart" (unrounded gap 0.1107). See the first minor for 2 of the 50. |
| 3. Bounds | Closed, against the unrounded values of `dir2.json`: "up to 42 times" 41.58; "about 200 times" 200.75; "never more than 2.3 times" 2.210 (largest of all 80 values with two rounds); "mostly shorter" 78 of 80; "down to less than a sixth of it with the pull 1" 0.130 (pull 1, 100 steps); "a single task" with a failed solve in all runs of two rounds: 1. No sentence of the page is contradicted by the unrounded values. |
| 4. Guarded control | Closed. From `direction.stdout.txt` and from `dir2.json`: guarded 4, 2, 4, 5 against 1, 0, 3, 5 after 20 steps; 4, 5, 5, 5 for both after 100 steps; the start at 0.45 with length 2.6. The text reads "It removed much of the damage ... only to about the level of the first-order version, not reliably ahead of it"; "So the failed solves are not the whole cause" is kept. Closing row: "or with only 2 rounds at the pulls 3 and 10 (not at the pull 1)", on the rendered page. |
| 5. Meadow lab | Closed. Looked at two patches (soft and stiff rope) with the peg at 0.1 at 1280/16, 390/16, 768/32 and 1280/32: the mark stands right of the upright axis, about 10 px (20 px at the large font) clear of the "0", and above the "0.1" under the axis without touching it. |
| 6. Regressions | `check_claims.py` in PowerShell: 69 statements agree. It can fail: with "1, 0, 3 and 5" changed to "1, 1, 3 and 5" in memory it stops at "guarded, counts". `check_model.mjs` and `check_model.py`: 798 and 155 states, largest difference 1.7e-11, 181 / 4 / 50 / 563. `check_practice.py` agrees. 31 of 31 hashes of `ledger-row-proposal.json` agree with the disk. CSS braces 49 / 49. Browser, one size for each call, on this build: 1280/16, 390/16, 768/32, 1280/32, 210 lab states each: page as wide as the window, nothing scrolls sideways outside code blocks, no broken word, no label fault in a drawing or lab state, tables inside their column (smallest text 16 or 32 px), no page error, no console error, no failed request. |

**Outside resources.** The page asks two outside hosts, both from the site's own `index.html` and so the same on every page: the stylesheet of `fonts.googleapis.com` (Space Grotesk, JetBrains Mono) and its font files from `fonts.gstatic.com`. That is the request that failed for the author while the machine was offline. The lesson itself loads nothing from outside; its only outside addresses are links (arXiv, GitHub).

### Minor
- **Two of the 50 states are a rounding tie, not a short day.** Peg 0.5 and peg 2.5, rope 4, 50 steps: the goats are 1e-16 m from their balance points and the two slopes are the same number (−2.0025 and −1.1125), but they sit exactly on a rounding edge and floating-point puts them on different sides: the page prints −2.003 and −2.002 (−1.113 and −1.112) and says "the day is still too short for a move of the peg to arrive in full: the two slopes differ only in the last decimal shown". Fix in `imaml-model.js`, function `slopes`: put `const snap = v => Math.round(v * 1e9) / 1e9;` before the `return` and return `walk: snap(mean(g => walkShare(g, rope, steps))), formula: snap(mean(g => share(g, rope)))`. Tried on a copy: both states then print the same number twice and read "The goats have arrived, and both agree."; the counts become 183 / 4 / 48 / 563, so the assertion in `check_model.py` has to read `[183, 4, 48, 563]`, and the hashes change.
- In 114 states the gap in the sentence differs by 0.001 from the difference of the two printed slopes (worst case above: −0.467 and −0.357, "0.111 apart"; the unrounded gap is 0.1107). Ordinary rounding; round 2 asked for this figure. Leave it, or write "about 0.111 apart".
- `check_claims.py` still tests the bounds at print + 0.05 only; with the unrounded values checked here that is enough.

### Not checked
`direction.py`, `cost.py`, `creases.py` not run again (round 2 ran the first). Lab states: 210 for each size on this build (all controls' ends, the states named above, every peg of the meadow lab), not all 798 in the browser; all 798 sentences were checked through the model file the page imports. 390/32 and 768/16 not run on this build (the author ran 390/32, 390/16 and 768/16 on the build before). `check_rendered.mjs`, `check_page.mjs`, `check:repository` and the full site build not run. Outside links not opened.

Evidence: `scratchpad/closure/imaml-r3/` (`r3.cjs`, `out/log-*.txt`, pictures).


## After round 3 (editor)

Round 3 accepted the lesson. Its two small points are applied: two slopes that agree to nine decimals now print alike (two of the 798 lab states had read as "slopes differ" through a rounding tie; the counts are 183 / 4 / 48 / 563 and `check_model.py` expects them), and the lab sentence says the slopes are "about" so far apart, since the stated gap and the difference of the two printed slopes can differ by 0.001.
