# Safe RL & Constrained MDPs: review record

## Author record

Revision 1, 25 December 2026. This is the author's own check, not an independent review. Plan, sources, run plan and results: `research.md`; the 14 required changes of the design review are resolved one by one in its section 14, the two changes agreed with row 32 as well.

**What was built**

- Page: `src/learn/data/topics/safe-rl.jsx`. Ten teaching sections, 13 drawings, four labs, eight practice tasks. Two marked branches (sections 3 and 7).
- Drawings, labs, styles: `src/learn/components/lesson-labs/safe-rl-reading-flow/`. Lab model: `src/learn/data/safe-rl-model.js`. Results: `src/learn/data/safe-rl-results.js`, written by `make_results.py`.
- Programs, saved output, all 1,020 final runs, README and data note: `public/learn-code/safe-rl/`.

**Checks run** (outputs in `evidence/`)

- `check_numbers.py` with `check_results.py`: printed outputs against the saved ones, and the numbers in the text, tables 2, 4, 6, 8, 9 and 10 included, against the programs and the saved runs.
- `check_labs.py` with `lab_states.mjs`: the lab models against Python in 527 states; the limit plans against the linear program.
- `lab_sentences.mjs`: the readout sentences over 324 states. The six states it lists (limit 0) have their own sentence in the lab.
- `practice_check.py`: tasks 1, 2, 3, 6 by other routes than the printed solution; the program of task 7 is run as printed.
- `test_safe_rl.py`: environment against table, the learner's shifts against the table, the shield, the bill, repeatability, refusal of bad actions.
- `browser_check.cjs`, `check_page.mjs`: see `evidence/browser.txt`, `evidence/page.txt`.

**Limits**

- The main question came out as "no" by the rule written beforehand: 79 of 100, needed 80. The second half of the fixed sentence was dropped because the runs do not support its cause (`research.md`, section 16).
- The arm with the proportional term differs from the plain multiplier in alpha_nu and actor step too. The page gives no cause.
- Exact evaluation is possible only because the world is a table. The learners are tables, not networks. One batch size and one length.
- The 92% was set after pilots on other seeds; the page says so.
- The D term, a learned safety layer, CPO as a learner and chance or CVaR learners are explained, not run.
- The Safety Gym paper was not read (its host refuses the fetch); only the README is used, and no result of the paper is given. Other sources read in part are marked in the references.
- At 32 px on a phone, two code blocks (the masked targets and the solution of task 7) scroll inside their own box.
- Not tested: a full site build, a screen reader, browsers other than Edge.

## Closure review, round 1

25 December 2026, by an independent reviewer who did not write the lesson. Verdict: **NOT ACCEPTED**. The numbers and programs hold; five places in the text need small changes. No lesson file was changed.

**Blocking**

1. Section 9, "Take the limit literally, at most 0.50 ... 64, 65 and 69": these counts use the knocks only, while the 71, 79 and 83 they are set against also ask for 92% of the pallets (with both rules: 62, 62, 67). The paragraph also leaves out that, by knocks alone, the fixed charge passes 78 of 100 as given, 0 with doubled pay, 72 with the wilder load. As given that is more than the multiplier's 64.
2. Section 10, "about half of the time, however many shifts you count": false for small numbers. Exact chance that the mean is above 0.5: 35% with 1 shift, 22% with 2, 38% with 10, 41% with 20, 45% with 50, 46% with 100, 49% with 1,000.
3. Practice 3, second question: section 5 already gives the answer ("It does not say that the *last* policy keeps the limit").
4. Practice 7, "How many coins can there be at most?": section 3 already gives the answer.
5. "Kept the limit" allows 0.55 knocks. The paragraph before the finals says so, but the captions of the finals and of the 20-run table do not, and they are read alone.

**Minor**

- "Without random choices": the final policy may still toss coins of its own. Say "without the 3% of random choices".
- Not told on the page: the actor steps chosen (0.3, 3 and 1 in the programs and data note) and the clip of the scores at 8.
- The 70 to 86% is a Wilson interval; the method and the 95% are not named beside it. The exact interval is 69.7 to 86.5%.
- 1,180 follows from 1.96 and rounding up (1179.006). With 1.959964 it is 1,179. "About 1,180" fits both.
- "Its paper compares 16 algorithms at a limit of 25 with 3 seeds" joins the 16 of the library with the main tables, which show 9 single-agent and 4 multi-agent methods.
- "Projection methods" (section 10) is explained only in the branch, section 7.
- A limit that does not bind (3.14 or more) is an exception to "only if the limit equals a corner's knocks".

**Checked**

- Hashes of 30 files, build time against the topic sources, and every shipped program except the training sweep: output equal to the saved files. The three programs printed in the page equal the shipped ones; the program of task 7 was run as printed.
- Exact table with own code over all 177,147 policies without a coin; four worlds; trial counts 295, 598, 1,180, 2,995; risks for 0.73 knocks.
- All 900 final runs of the three learners (seeds 2000 to 2099) rerun with the lesson's learner and equal to the saved ones; costs and pallets recomputed with an own evaluator. Settings chosen again from the raw tuning runs; none lies at an edge.
- 1,600 fresh runs (seeds 10000 to 10199 and 20000 to 20199). As given, scatter with the proportional term minus without: 0.0214 (95% bootstrap 0.010 to 0.033, 400 runs each), so the page's sentence stands. Doubled pay: -0.009 (-0.020 to 0.002), still not settled. Multiplier with doubled pay: kept 312 of 400, 78% (exact 95%: 73.6 to 82.0).
- Lab models in 432 states of the price lab and 48 of the bill lab, and the shield curve, against own code. The author's browser check at 768 px, 16 px root: 329 lab states, no page error.
- Page at 390, 768 and 1280 px, each at a measured root of 16 and 32 px: no sideways scroll of the page, only code blocks scroll in their box, no console error. Drawings looked at in all six layouts, tables and labs in five (not 768 px at 16), equations at 390 px, 32 px root.
- Internal links from the built page against the catalogue and the served files. The eight tasks.
- Sources opened: CPO, Stooke and co-authors, Dalal and co-authors, the shield paper, Calvo-Fullana, Spoor, abstracts of Eckel and of Chow, Safety Gym README, Safety-Gymnasium. Altman's theorem 3.8 was read in the author's text copy.

**Not checked**

- The Safety Gym paper (2019); the order of values that a step returns in Safety-Gymnasium; the tuning runs were read, not rerun; the no-limit and shield runs were not rerun; a full site build; a screen reader; browsers other than the one used. Rows 7, 12, 14, 17 and 18 were compared through the module's brief and terms only.

## Corrections (author, 25 December 2026, after closure round 1)

No learner was run again. Nothing in the runs, the learners or the labs was changed.

**Blocking**

1. Section 9 has a new part, "The same runs, judged by other rules", with a table of the three learners in three worlds at 0.50, 0.55 and 0.60 knocks, by knocks only and by knocks and pallets. The text says plainly that as given, at 0.50 and by knocks only, the fixed charge does better (78 against 64; 14 points, 95% interval 2 to 26), that the charge aims lower, and that 14 of its 78 runs lift too few pallets (64 against 62 by both rules). It also gives the same comparison for the proportional term with doubled pay. The rules were chosen after the runs, and the page says so. `results.py` prints all counts and intervals; those that the review names agree with it.
2. Section 10: "about half of the time, however many shifts" is replaced by the exact shares 35, 22, 38, 46 and 49% for 1, 2, 10, 100 and 1,000 shifts, now printed by `how_many.py`.
3. Practice 3: the second question now asks for the mean cost in each half of the training and for the moment at which the cost crossed the limit.
4. Practice 7: the last question now asks why the coin has left the last lift.
5. "Kept the limit" is defined in the captions of both tables, under the drawing of the runs and in its text for screen readers.

**Minor**

- "Without the 3% of random choices", in the text and in the table heading.
- The three chosen actor steps, the 0.3 of the other arms and the clip at 8 are on the page.
- Exact (Clopper-Pearson) 95% interval, 69.7 to 86.5%, named; `results.py` now computes exact intervals for all shares in place of Wilson's.
- "About 1,180".
- Safety-Gymnasium: a library of 16 algorithms; main tables with 9 single-agent and 4 multi-agent methods. The limit of 25 and the 3 seeds were taken out.
- Projection methods explained in section 10 in one clause.
- Section 2 names both exceptions: a limit on a corner, and a limit that does not bind.
- "Its advantage showed ..." now says that it rests on a check whose answer was known.
- The scatter as given (interval 0.002 to 0.041) is no longer called settled. The reviewer's fresh runs are in `research.md`, section 17.

**Checks run again on the final files:** `test_safe_rl.py`; `check_numbers.py` with `check_results.py` (the counts of the new table are made there from the raw runs, not with the shipped function); `practice_check.py` (both new questions); `check_labs.py`, `lab_sentences.mjs`; `check:content`; `check_page.mjs` and `browser_check.cjs` on a fresh build (`evidence/`).

## Closure review, round 2

25 December 2026, same independent reviewer. Verdict: **ACCEPT**. All five blocking defects and all minor points of round 1 are fixed.

**Checked**

- The table of other rules: all 27 cells (54 counts) equal my own counts from `runs.json`, which is unchanged since round 1. Intervals with my own bootstrap: 78 against 64, 2 to 26 points; 75 against 62, 0 to 26; 69 against 71, -11 to 15; 73 against 83, -1 to 21; 79 against 83, -7 to 15. For 75 against 62 two other methods put the lower end just above 0 (0.1 and 0.3 points), so "not settled" is the careful reading. The means 0.43, 0.49 and 0.40, and 14 of 78 and 2 of 64, agree. The page says in plain words that the charge does better as given, and that the rules were chosen after the runs. I found no sentence in the closing or the practice that claims more.
- Section 10: 34.95, 22.36, 37.76, 46.08 and 48.76% by my own exact law of one shift; the sentence around them is right.
- Practice 3 played forward: 1.0 and 0.3 knocks give a peak of 5 in round 100 and an end of 3. Practice 7: 0.9 knocks more, 2/0.9 = 2.22, 0.9 x 4.09 = 3.68, 0.42 pallets. Neither answer stands in the body.
- "Kept" is defined in both captions, under the drawing and in its text for screen readers.
- The scatter of 0.021: "we do not call it settled" is right for the 100 runs on the page. My fresh runs are in `research.md` only.
- Exact intervals 69.7 to 86.5% and 74.2 to 89.8% agree; no Wilson interval is left on the page or in the programs.
- `how_many.py`, `results.py` and `test_safe_rl.py` run again: output equal to the saved files. The other programs are unchanged since round 1. 30 hashes, 0 wrong; none of these files is newer than the build.
- Links: the same 37 addresses as in round 1; all internal ones are served.
- Page at 768, 390 and 1280 px, each at a measured root of 16 and 32 px: no sideways scroll of the page, only code blocks scroll in their box, no console error. Looked at: the new table in all six layouts; both "kept" tables at 768/16, 768/32, 1280/16 and 1280/32; the drawing of the runs at 768/16, 768/32, 390/16 and 390/32; all tables and labs at 768/16. In some of my long pictures the drawing of section 10 was empty because the page moved while the picture was taken; seen again in the window at 390 and 768 px, it is drawn.

**Not checked again:** the learners, the lab states and the sources, which did not change except for the sentence on Safety-Gymnasium; it agrees with what I read in round 1.

## Edits after the read-through of the whole module (25 December 2026)

Four readers read the 32 lessons in order. Following their reports, the editor changed sentences and links in the lesson text only (terms, pointers to the owning lesson, claims that disagreed with another lesson). No result, program or lab changed. The changed passages were looked at in a browser at 390 and 1280 px; there was no page overflow and no page error.
