# Self-Play & Population-Based Training: review record

## Author record

Revision 1, 25 December 2026. This is the author's own check, not an independent review. Design and sources: `research.md` sections 1 to 12. Plan fixed before the final runs: section 13. The 14 required changes of `design-review.md` one by one: section 14. Results: section 15.

**What was built**

- Page: `src/learn/data/topics/self-play.jsx`. Ten teaching sections, 13 drawings, four labs, seven practice tasks. Sections 6 and 8 and one part each of 4 and 9 are marked as deeper branches.
- Drawings, labs, styles: `src/learn/components/lesson-labs/self-play-reading-flow/`. Lab model: `src/learn/data/self-play-model.js`. Results and printed outputs: `src/learn/data/self-play-results.js`, written by `make_results.py`.
- Programs, printed outputs, all runs, README and data note: `public/learn-code/self-play/`.

**Checks run** (outputs in `evidence/`)

- `test_self_play.py`: 10 checks (world, one-scout moves, the hand table, ratings, end of PSRO, the sampled gradient against the exact slope, equal starts, independence of runs in a batch, measures, copying).
- `lab_states.mjs` with `check_labs.py`: all 12 runs of the evenings lab, all 42 states of the rating lab and all 441 of the exploiter lab equal the Python programs. For the copy lab, medians of 400 draws lie beside those of `pbt.py`; the random numbers differ, so they are not equal.
- `check_numbers.py`: 49 texts with numbers from the page and the practice solutions against programs and saved runs.
- `browser_check.cjs` at 390, 768 and 1280 px, each with 16 and 32 px root size: labels, strokes, overflow, broken words, distance from controls, 1,043 lab states each time.
- `check_page.mjs`, `check_links.mjs`, `npm run check:content`.

**One sentence of the review was not used as written**

The review allowed, if the final runs agree: "... with an even start and smaller steps the effect was gone." They agree only in part. All 300 runs with carried weights reach 0.15, but among them old opponents are still behind the present self (0.140 against 0.079). The page says that the ruin was gone and that a smaller difference remains.

**Limits**

- One game with 21 plans, no network. The step sizes lie about a factor of three apart; fresh and carried learners differ in start and in chosen step, and the page names no cause.
- The success line of 0.15 runs just below all 100 runs of one arm (0.151 to 0.157). The page says so.
- The bowls are toys. The fixed step of two arms was chosen with extra steps that are not counted; said on the page.
- Total processor time was not measured in full: the timer missed the first runs. Measured: three final arms 24 to 29 seconds each, `pbt.py` 14 seconds. From these the total is estimated at about 7 to 10 minutes, under the cap of 15.
- Several papers were read in part; the reference list says which. The sentence on AlphaZero comes from the module editor, who checked it against the paper; the author did not read it.
- Not tested: a full site build, a screen reader, browsers other than Edge.

## Closure review, round 1 (25 December 2026)

Independent reviewer; did not write the lesson. **Verdict: NOT ACCEPTED.** Two blocking defects, both short text fixes.

**Blocking**

1. *Sections 2 and 5: the evenings lab contradicts the table of section 5.* In the lab, "all 21" with "yesterday" gives the average self a gap of 0.667 at evening 60, far worse than the even draw (0.286). The table gives 0.110 for the same way of choosing, and the text says "All three averages are below it" and "the later half is behind the present self". Cause: the lab gives ties to the first plan in the list, the table draws them at random. With ties to the first plan, the lesson's own `play` gives medians over the 21 starts of 0.66 (present), 0.16 (half) and 0.07 (all) after 100 rounds, so the order of present and half turns round. Fix: name the tie rule in the lab, and say in section 5 that the present self's 0.110 rests on random choice among equal answers (0.66 with a fixed rule), while answering everyone stays near 0.08 under both.
2. *Section 9: the control that switches off only "change" is in the table and the lab, but not in the text.* "Copy weights and steps, no change" ends at 0.0019 against 0.0011 for population-based training. From the saved runs, 95% intervals of the difference: A 0.0004 to 0.0013, B 0.0007 to 0.0016, C 0.00005 to 0.00024, D 0.00002 to 0.00005; ahead in all four bowls. The text reports only the comparisons that go against the method. Fix: add one sentence with the interval: once settings are copied, changing them helps; what is not shown is a gain over leaving each learner its own.

**Minor**

- Section 9: the range of the first step sizes (0.001 to 1) and "falling schedules" are not explained, although the text speaks of "a poorer range".
- "copying without any change is ahead" (last bowl) can be read as the row "copy weights and steps, no change", which is behind there. Name the arm.
- Intervals added to `pbt.py` after the final runs are disclosed in research.md only; add a line to `data-provenance.md`.
- Counts carry no exact intervals (97 of 100: 91.5 to 99.4%; 0 of 100: 0 to 3.6%; 100 of 100: 96.4 to 100%; league 54.7%: 52.6 to 56.9%; 98.5%: 97.9 to 99.0%).
- The table of section 8 does not say that the last self's gap is also the mean of the middle half.
- The runs drawing has no line at 0.15, though the text speaks of "our line".
- The evenings drawing says "day 1" on narrow columns; "day" means the Saturday contest.
- "Balanced mix" is used in section 2 without a definition.
- AlphaStar: the lowest win rate is averaged over training (caption of its figure 3); its 15% also goes to past main exploiters.
- The programs import `posts.py`, which the page does not link; only the README names it.
- The league drawing has no arrow for the main player playing itself.

**Checked**

- Own code: 21 plans, no unbeaten plan (so the last self always has gap 1: a proof), even draw 0.286, medians 0.11, 0.15, 0.08. Double win after 3,000 rounds: 0.009 with ties to the first plan from any of the three starts, 0.016 with ties to the last, median 0.013 with random ties. Both earlier numbers are right; the tie rule explains them, the start does not. The page's point does not depend on it.
- Own learner, 12 new runs an arm: medians 0.091, 0.153, 0.087, 0.079, 0.132, 0.138; same order of the carried arms. First 25 final seeds of four arms rerun; for fresh with all old selves the saved values were compared and are identical.
- Own bowl A, new seeds: 0.0108, 0.0009, 0.0004, one fresh run 0.0243, best of 8 0.0031. Own league seeds: 51% (420 runs), 100% and 99.5% (210 each). Five solver settings for PSRO: 8, 11, 11, 8 and 8 plans; 10 plans seen in the author's pilot output, 9 in the design review.
- Reruns of all nine programs with a saved output: byte-identical. All 32 hashes match. Topic sources older than the build.
- No chosen step lies at an edge of the grid. Start, updates and days are equal; fresh and carried arms differ in start and step, as the page says. "The ruin was gone, a smaller difference remains" is right. The success line was fixed before the final runs, and the page says that one arm lies just above it.
- All 14 design changes found, change 2 with the stated deviation.
- Sources, in the text copies already on this computer: AlphaStar figure 3 and league text, population-based training 4.4, Bansal, OpenAI Five, Capture the Flag; passages found by search in Daskalakis and Pan, Lanctot, Balduzzi 2018, Heinrich, Czarnecki. AlphaZero sentence stands word for word and agrees with the 2018 text.
- Practice tasks 1 to 6 recomputed; task 7 by rerunning its program. No task has printed tests to run.
- Links from the built page; the linked program files equal the served ones.
- Browser at 390, 768 and 1280 px with measured root sizes 16 and 32 px: 1,043 lab states each with the author's checker, no page errors, no page overflow. All 13 drawings and four labs looked at in 390/16, 390/32 and 1280/16; nine drawings and the labs in 768/32 and 1280/32; none in 768/16. Tables looked at only at 1280/16.

**Not checked:** agreement with rows 12, 15 and the tuning lesson beyond links and terms, Robinson's paper, Tesauro (not cited on the page), Balduzzi 2019, a screen reader, other browsers, the full 100 seeds of each arm.

## Corrections (25 December 2026, by the author, after closure review, round 1)

No learning run was added or changed. `pbt.json` and `league.json` were written again by reruns and are byte-identical.

**Blocking**

1. *Rule for ties.* `fictitious_play.py` now prints both fixed rules and random ties. Medians after 100 rounds for present, half, all: random 0.110, 0.150, 0.080; ties to the first plan 0.660, 0.160, 0.070; ties to the last plan 0.660, 0.160, 0.090. The table of section 5 shows all three rules. The text claims for all three only that every old self is lowest; the order of present self and later half names its rule. The rule is named before the evenings lab and in its readout, with a pointer to section 5 when "all 21" and "yesterday" are chosen. Section 5 sends the reader to that state of the lab. Section 8 says which part of the exact order depends on the rule; the marks in its drawing are named "with random ties". Sections 9 and 10, the closing and the practice tasks rank neither of the two in the exact game. Double win: 0.009 (first), 0.016 (last), 0.013 (random, median of 100), all named.
2. *Copying without change.* Section 9 now says: 0.0019 against 0.0011, difference 0.0009 (0.0004 to 0.0013), the full method ahead in all four bowls; once settings are copied, changing them helps; what is not shown is a gain over copying weights alone.

**Minor, all ten**

- First step sizes (0.001 to 1, equal chances for equal factors) and falling schedules explained, the latter with its interval.
- "The learners that copy weights and keep their own step sizes are ahead" names the arm.
- Later intervals, tie rules and solver settings listed in `data-provenance.md`.
- Exact 95% intervals (Clopper-Pearson, in `posts.py`) for the counts of sections 6, 7 and 8, printed by `psro.py`, `league.py` and `summary.py`.
- Section 8's caption: both gaps are means of the middle half.
- Line at 0.15 in the drawing of the runs.
- The narrow evenings drawing says "evening 1", then 2, 3, 4.
- "Balanced" defined in section 2.
- AlphaStar: average over training in the heading; the 15% share also goes to past main exploiters.
- `posts.py` linked in section 2. The league drawing has an arrow for the main player playing itself.

*PSRO solvers.* `psro.py` now prints the path for four more settings: 8, 11, 11 and 10 plans; in three of them the gap returns to 1. The page quotes these instead of the pilot and the design review.

*Also.* `Table` taken over from `iql-reading-flow/IqlShared.jsx` (ignores a box of width 0). While looking at the new table at 768 px the author found a wrong cell: "every old self", ties to the first plan, said 0.009 (a line about the double win had been read by mistake). It says 0.070 now, and `check_numbers.py` compares every cell of that table with values it computes itself. Plan names in the table of section 6 no longer break at their hyphens.

Checks after the corrections: ten program checks, lab states equal to the programs, 49 texts with numbers, links, `check:content`, page check, and the browser check at 390, 768 and 1280 px with a root font of 16 and 32 px (`evidence/`).

## Closure review, round 2 (25 December 2026)

**ACCEPT.** Both blocking defects of round 1 are fixed, and no regression was found.

- *Rule for ties.* Own code, 100 rounds: ties to the first plan 0.66, 0.16, 0.07 and to the last plan 0.66, 0.16, 0.09 (present, half, all), as on the page. Random ties: 0.110, 0.150, 0.080 in 1,500 runs of the lesson's own function with a new seed. A sample of 210 runs with own code gave 0.11, 0.16, 0.08; values lie on a grid of 0.01. With a fixed rule, the present self ends in a circle of three plans from every one of the 21 starts. The sentences found by a word search of the page that rank the two name the rule. The lab state "all 21" with "yesterday" was looked at in three sizes: gap 0.667, rule and pointer to section 5 shown. The double win (0.009, 0.013, 0.016) agrees with round 1 and the program output.
- *Section 9.* Difference 0.00085, own interval 0.0004 to 0.0013; the program's intervals lie above 0 in all four bowls. The conclusion is fair both ways.
- *PSRO.* 8, 11, 11, 10 and round 1's 8, 11, 11, 8, 8 do not conflict: three settings are the same (simplex 8, interior point 11, reverse order 11). The page's fourth is interior point in reverse order (10). The other two in round 1 were the default solver (8) and a mix of largest entropy (8). "Three of these four" is right.
- *Minors.* All ten seen on the page or in the record. The exact intervals of sections 6, 7 and 8 recomputed.
- *Generated values.* A separate script compared the table rows, the curves, the run values and the seven embedded outputs of `self-play-results.js` with the raw files or with own values. No wrong cell. It flagged only 0.150 against the 0.16 of the small sample above.
- *Regressions.* Eight programs rerun from a fresh copy: output and three JSON files identical. Ten checks pass. 31 hashes agree. No lesson source is newer than the build start. One new link (`posts.py`), served as in the repository. The author's browser check at 390, 768 and 1280 px with a measured root font of 16 and 32 px: no page overflow, no page errors, 1,043 lab states each. Six tables, three drawings and two labs (evenings, population) looked at in 390/16, 768/32 and 1280/16, all four labs at 390/16.
- *Minor, optional.* Section 9 says that population-based training beats random search and gives the first bowl's numbers. In the fourth bowl, falling schedules are level or slightly ahead (difference -0.00001). Only the printed output shows this; half a sentence would do.
- *Not done.* `learn_from_days.py` was not run again in round 2, sources were not opened again, and the pictures of the other three sizes were not looked at.

## Edit after acceptance

One sentence by the module editor, suggested in round 2: section 9 says that in the last of the four bowls random search with falling schedules was level with population-based training or very slightly ahead (pbt.stdout.txt, bowl D). Not looked at as rendered.

## Edits after the read-through of the whole module (25 December 2026)

Four readers read the 32 lessons in order. Following their reports, the editor changed sentences and links in the lesson text only (terms, pointers to the owning lesson, claims that disagreed with another lesson). No result, program or lab changed. The changed passages were looked at in a browser at 390 and 1280 px; there was no page overflow and no page error.
