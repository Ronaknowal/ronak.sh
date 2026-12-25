# IQL (Implicit Q-Learning): review record

## Author record

Revision 1, 25 December 2026. This is the author's own check, not an independent review. Plan, sources, run plan: `research.md`; the 14 required changes of the design review are resolved one by one in its section 14; outcomes in section 15.

**What was built**

- Page: `src/learn/data/topics/iql.jsx`. Eleven teaching sections and practice, eleven drawings, four labs, seven tasks.
- Drawings, labs, styles: `src/learn/components/lesson-labs/iql-reading-flow/`. Lab model: `src/learn/data/iql-model.js`. Results: `src/learn/data/iql-results.js`, written by `make_results.py`.
- Programs, saved output, results, README and data note: `public/learn-code/iql/`. `sail_cart.py` and `make_notebooks.py` are byte-equal copies from `public/learn-code/offline-rl/`.

**Checks run** (browser outputs in `evidence/`)

- `check_numbers.py`: printed outputs against the saved ones; numbers of sections 1 to 6; the main numbers and claims of section 9 against the saved results. The large tables of section 9 are generated.
- `check_model.mjs`: lab model against Python, 11,833 comparisons, 0 differences.
- `check_practice_code.py`: the four faulty pieces fail their tests, the repaired ones pass; `practice_check.py`: numbers of the tasks.
- `test_iql.py`: 12 tests.
- `browser_check.cjs` at 390, 768 and 1280 px with 16 and 32 px root font; `check_page.mjs`: formulas, links.
- `npm run check:content`.

**Limits**

- Both measured worlds are small, invented and have short lists of actions. Amounts as actions and going online were not run.
- Settings were chosen with true values, on lists narrowed by pilots. Intervals cover fresh notebooks only.
- IQL beat the gate in no comparison; at 100 and 200 barrels the order is not settled.
- Networks: 20 notebooks, tables as reference, not a comparison of methods.
- The odds rule for one state is quoted through a second paper; Bellini and others (2014) was not opened. Several papers were read in part, as the page says.
- Not tested: a full site build, a screen reader, browsers other than Edge.

## Closure review, round 1

25 December 2026, independent reviewer. Page read from the build on port 7624 (build start 03:49:41; every lesson source is older). **Verdict: NOT ACCEPTED.** Four small blocking defects; the experiments and their main conclusions hold.

### Blocking
1. **Wrong number, section 9.** "in 49 of the 100 notebooks the clone goes to a fair in month 0" (best trips, 1,000 barrels). The saved policies give 44. 49 is the number of notebooks worth less than 1; five of them store first and go wrong later. `check_numbers.py` compares the sentence with the second count, so it passes. Fix: "in 44"; or "49 earn less than selling at once, 44 of them because they go to a fair in month 0". Correct the check too.
2. **The short route leaves out what it needs.** It lists "sections 1 to 3, 5 to 7, 9 and 11", so all of section 4 is skipped, though only its proof is a branch. "Implied policy" (section 6) and "odds rule" (section 7) are defined only there, and task 6(b) needs it. Task 4 is marked "core" but needs section 8 (where slopes flow, the network losses). Fix: "sections 1 to 7 without the proof in section 4", and mark task 4 as needing section 8.
3. **Task 6 is answered in the body.** (a) is the bold sentence that ends section 6, with the same kind of example; (b) is section 4 ("It is not the policy that IQL sends out ... V does not say what that one earns"); (c) follows from section 10 ("says little about joining") and item 1 of section 11. Fix: a new case that has to be worked out, for example a small table of claims, tries and scores to judge.
4. **The first lab starts where it shows the opposite of the text.** The text says that the quantile ignores how far the top value lies, and the tip says to watch which mark follows it. At the starting level 0.80 the quantile is the top value and follows it exactly (5, 10, 20), more closely than the expectile (3.50, 6.83, 13.50). The same holds from level 0.70 up. Fix: start at 0.60, or name in the tip a level of 0.65 or less.

### Minor
- 100 barrels: IQL's setting won the tuning by one notebook (55 against 54). On the fresh notebooks sharpness 1 joined 67, the same count as the gate (`dial-100.json`). So the gap of 10 comes with the choice of setting. Worth one sentence; the chosen settings are not on the page at all.
- The odd "best trips" line is explained for 1,000 only, but the table also shows 0.86 at 300 (share 0.1 as well, chosen for 2 joined practice notebooks). Say "at 300 and 1,000".
- IQL against CQL is left without a comparison, though a reader will make it: IQL joined 29 more at 200 barrels (19 to 40) and 18 more at 300 (10 to 27); at 100, 3 more (-1 to 8). On the cart, mixed 2,000 hours, CQL has the higher median. Likewise the best-trips clone is 15.3 points above IQL there (9.5 to 20.9).
- Sail cart: on mixed 8,000 hours IQL's chosen level is 0.55, the extra value beyond the edge and nearly one step of improvement; on both random notebooks the choice is also the extra value. Not said on the page.
- "With real notebooks the picture is the same" (section 7): they are simulated. "With sampled notebooks".
- Section 11 never says in one positive sentence when IQL is worth trying (joining needed, no list of actions possible; evidence: the published AntMaze sums, not our runs).
- Task 5, last question: section 6 on the cap comes close to the answer.
- The four-version table prints a fall that is a median of paired differences; it is not the difference of the medians beside it (98.5 - 81.2 = 17.3 against 14.6). Say so in the caption.

### Checked
- **Design changes:** all 14 found on the page or in the programs. "In none of our comparisons did IQL beat a simple gate" is justified, and every version of it on the page is true for the five barrel sizes and six cart cases. The gate's result stands plainly in section 9. File times fit "grids before tuning, tuning before finals"; they cannot prove when the plan was written.
- **Barrel, own solver** (backwards, closed-form expectile, SciPy for CQL), sizes 100 to 1,000, seeds 1000 to 1099: gate, IQL, CQL and clone gave the saved policy in every notebook. Counts and paired intervals agree. 300 further notebooks per size (seeds 20000 to 20299), sharpness 1: gate minus IQL 1.7 (-5.0 to 8.3), 14.7 (9.3 to 20.0), 5.7 (2.3 to 9.0) at 100, 200, 300.
- **Sharpness:** 89 and 59, true averages 95 and 100. On 200 further notebooks 178 and 120, then 196 and 200.
- **Named cause, tested further:** lowering only the averages that are too high removes the harm (barrel 91 and 100; cart fall -2.5 and 0.0). Raising only those that are too low does not (89 and 59; falls 46.6 and 47.1). So "high by chance" is supported, not only "wrong by chance".
- **Cart, own solver,** seeds 3000 to 3019, mixed and random: gate, IQL and one step equal the saved scores; the quoted differences and intervals agree. Falls 41.0, 46.5, 0.0 recomputed; the versions with lines taken out were read from the saved results only.
- **Choice with true values:** told at the results, same number of settings and same edge rule for all arms. No sign that it favours IQL; at 100 barrels it went against it.
- **Programs:** nine programs and tests and both reports print the shipped output, including one network training (seed 1000). The other networks: saved results only. `sail_cart.py` and `make_notebooks.py` equal those of the offline RL lesson byte for byte. Arms read line by line: no hidden step, divisions guarded.
- **Practice:** all seven worked. Printed tests: four fail on the faulty code, four pass on the repaired one. Task 7 rerun: 0.99, 1.00, 0.18, 0.01, claim 1.71, 4.30 from month 3.
- **Sources opened:** IQL (Tables 1 and 2, 10 seeds, settings, cap), its code (`learner.py`, `actor.py`), d3rlpy 2.8.1, CORL Table 3, Park and others, Cal-QL's appendix on IQL: the quoted numbers and statements agree. Abstracts only: one-step RL, IDQL, 1911.03245.
- **Page:** 390, 768 and 1280 px, root font measured 16 and 32 px at each: no page overflow, no label faults, no broken words, no page errors, 173 lab states each; only code blocks scroll. All drawings looked at. Lab sentences checked over all states of the third lab and all method and size pairs of the fourth. Internal lessons are in the catalogue, linked files are served, no "next lesson" wording. File hashes of the ledger proposal agree.

### Not checked
- Tables were tested for overflow by script, not looked at one by one: the command for their pictures was refused by a safety check and was not sent again. The same command held a rerun of `compare.py checks` and of one tuning run; both are left out. So "one fit or two" on sampled notebooks and the cut-line table rest on the saved output.
- AWR, AWAC, the original of Bellini and others (the page says it was not opened), the quotation of it in 1911.03245, the full text of one-step RL, the date and commit of the authors' code.
- Nineteen of 20 network notebooks, a screen reader, browsers other than Edge.

## Corrections

25 December 2026, by the author, after closure round 1. Not an independent review.

**Blocking**
1. Section 9, best trips at 1,000 barrels: "49 of the 100 clones earn less than selling at once, 44 of them because they go to a fair in month 0". `check_numbers.py` now counts the fairs from the saved policies and the poor results from the values, as two numbers.
2. Short route: sections 1 to 7 without the proof in section 4, section 9 without its part on networks, section 10 up to its deeper branch, section 11; tasks 1, 2, 3, 5, 6. Task 4 is marked as needing section 8. Found in the same check: the network part of section 9 needs section 8 (it now says so), "states nobody left" in section 11 (now explained, with the section), TD3+BC in section 10 (now named).
3. Task 6 is a new case to be worked out (a hill station with one lucky pair of lines); numbers in `practice_check.py`.
4. First lab starts at 0.60; the tip names that level and says what changes at 0.80. Checked at all 19 levels with top values 1 to 20: the quantile follows the top value from 0.70 up, the expectile always rises with it.

**Minor:** all eight done. Chosen settings in a table; the one-notebook win of sharpness 3 at 100 barrels; best trips at 300 and 1,000; IQL against CQL, CQL and best trips against IQL on the cart, from `tables.py` and `cart.py report`; extra values beyond the edge; "sampled notebooks"; section 11 says when IQL is worth trying, with the AntMaze v0 sums of Table 1; last question of task 5 replaced; caption of the four-version table.

**Added after the review:** `more_notebooks.py`, three batches of 300 notebooks per size at fixed settings. How three batches came about, although one was planned: `research.md`, section 16. The closing sentence now adds that with 200 barrels the gate did better.

**Tables:** the `Table` of the SAC lesson, plus a guard against measuring a hidden box of width 0 (seen when the picture tool resized the page: narrow tables stayed lists). The long comparison table became two of six rows. All 15 tables looked at in pictures at 390, 768 and 1280 px, 16 and 32 px. One picture (768 px, 16 px, the second table) was spoilt by a moving page.

**Not checked:** a rerun of `compare.py checks` and of the tuning; a full site build; a screen reader; browsers other than Edge.

## Closure review, round 2

By the reviewer of round 1. Result: **ACCEPT**. The four blocking points and the eight minor points of round 1 are closed.

### Minor, left open

- Section 9, "we added three batches": one was planned; the other two came after its result was seen (`research.md`, section 16). The page should say so, for example: "One batch was planned; its count at 200 looked high, so we drew two more to check it. All three are shown."

### Checked

- Best trips at 1,000 barrels, from the saved policies with my own count: 44 go to a fair in month 0, 49 earn less than selling at once. `check_numbers.py` now counts the two separately; 34 checks, 0 bad.
- `more_notebooks.py` read. Five of its nine size-and-batch pairs solved again with my own solver from the seeds (100 and 200 at 20000, 300 at 20000, 100 at 40000, 200 at 30000): no policy differs, same differences and intervals. The other four were only read from the saved file. All 900 notebooks together, which the page does not show: gate ahead by 4.6 (1.1 to 8.0), 14.8 (11.9 to 17.7), 10.3 (8.1 to 12.7) points at 100, 200, 300. This does not contradict the page. The page names the fixed settings before the table.
- Task 6 worked with my own code: V 4.74, Q 4.26, V in the valley 3.57, policy 0.5/4.9/94.6%, earns 0.72 and 0.65; sharpness 0.3 gives 1.49, without the short cut 4.20. All agree with the solution. `practice_check.py` and `check_practice_code.py` rerun: the four printed tests fail on the faulty code and pass on the repaired one.
- First lab at all 19 levels and top values 1 to 20: the quantile equals the top value from 0.70 up; below that only when the top value is 1. The expectile always rises. The tip is right.
- Short route read in the source: the parts that need section 8 are marked, TD3+BC is explained under its table, tasks 4 and 7 are named as outside it.
- Section 11: the AntMaze sums 378.0, 303.6 and 125.3 and the version v0 agree with Table 1 of the paper.
- `test_iql.py` 12 passed; `more_notebooks.py report`, `tables.py`, `cart.py report` and the tests equal their stored output. 74 file hashes agree. The two files from the offline RL lesson are byte-equal. No lesson source is newer than the start of the build.
- Built page at 390, 768 and 1280 px, root font measured as 16 and 32 px each: no sideways page scroll, 173 lab states per size, no page errors. All 15 tables photographed at the six sizes and looked at: none is cut off or too wide. In some long pictures the fixed page header lies over a row; that comes from taking the picture. Of the drawings, only the changed first lab was looked at again.
- Ten internal lesson links found in the lesson data; nine linked program files answer 200.

### Not checked in round 2

- The tuning, `compare.py checks` and the network runs were not run again. Outside links were not opened again. No screen reader, and no browser other than Edge.

## Edit after acceptance

One change by the module editor, suggested in round 2: section 9 now says that only the second of the three added batches was planned, and why the other two were run. The changed sentence was not looked at as rendered.

## Edit after acceptance (25 December 2026)

By the module editor, after the offline RL lesson was corrected: the second world uses three of its four kinds of notebook, and the remark on careful notebooks is limited to tables. Not looked at as rendered.

## Edits after the read-through of the whole module (25 December 2026)

Four readers read the 32 lessons in order. Following their reports, the editor changed sentences and links in the lesson text only (terms, pointers to the owning lesson, claims that disagreed with another lesson). No result, program or lab changed. The changed passages were looked at in a browser at 390 and 1280 px; there was no page overflow and no page error.
