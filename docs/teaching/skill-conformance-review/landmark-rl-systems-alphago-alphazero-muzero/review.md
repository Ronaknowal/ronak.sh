# Landmark RL Systems (AlphaGo, AlphaZero & MuZero): review record

## Author record

**Scope.** `src/learn/data/topics/alphazero.jsx`, `src/learn/components/lesson-labs/alphazero-reading-flow/`, `src/learn/data/alphazero-model.js`, `src/learn/data/alphazero-results.js` (made by `make_results.py`), `public/learn-code/alphazero/`. Design, plan, results and the 15 changes: `research.md`, sections 13 to 16.

**Checks and how to repeat them** (from the repository root)
- `python -B public/learn-code/alphazero/test_slot_board.py`: five tests pass.
- `check_labs.py`: page search against Python on all 4,707 positions, 1, 8 and 32 simulations, two starts: 0 differ; future numbers and true results: 0 differ. Prints the verdict of FutureLab in every state.
- `check_numbers.py`: lists every number of the page that no output contains. All that remain are dates, sources, settings or arithmetic shown on the page, and were read one by one.
- `check_links.mjs`: every linked lesson id exists and is published here.
- `check_page.mjs`, `browser_check.cjs`: see "Browser" below.
- Practice 9: the printed test was run on both printed versions; it fails on the first and passes on the second.

**Processor time.** Tuning 12.0 minutes, final runs 15.9, together 27.9 of 35.

**Known limits, for the reviewer**
- Step sizes rest on two runs each. A and E, and A and B, ended with different step sizes. A second comparison with equal sizes was not run.
- Why E's network harms a search of 16 simulations was not tested. The page says so.
- In the tables of sections 4 to 7 nothing is random, except the noise test, the playouts and the wrong arrows, where the number of repeats is given.
- Gumbel MuZero was read as a text extracted by a third party, AlphaTensor and AlphaDev only in DeepMind's articles (the journal's site answered with an error each time). The criticism of the first Stockfish match rests on one ChessBase article, read through a page reader.
- The mctx sketch was not run. That its `discount` must be -1 for games with turns is our reading of the formula.

**Browser** (Edge, lesson served alone on port 7530; the measured root size was 16 px or 32 px as asked in each run)
- 390, 768 and 1280 px at 16 and 32 px: no sideways overflow, no broken words, no label under 12 px, no overlapping or crossed labels, no page errors. 12 drawings and 404 lab states in each run. The sweep moves one slider at a time for every choice of the buttons. It does not cover all combinations of two sliders.
- 390 and 768 px at 16 px ran on the final build. 390 and 768 px at 32 px and both 1280 runs ran one build earlier; the only difference is a character that keeps two scores of the table of matches on one line.
- From the change of a control to every changed part of its lab at most 513 px on a phone at 32 px, under one screen.
- Four code blocks scroll sideways on a phone, like code elsewhere on the site. No table and no equation scrolls; on a phone 8 of 14 tables become cards.
- Found and fixed: a number outside its drawing, a line through three labels, close label rows at 768 px with 32 px type, an unlabelled abbreviation in the loop drawing.

## Closure review, round 1 (25 December 2026)

**Verdict: NOT ACCEPTED.** Eight defects block, all with small fixes. No training has to be repeated.

**Blocking**
1. **Section 8, search with the finished networks: one measure only, and the other one says the opposite.** "Learning can hurt a search ... E's trained network did worse than the untrained network, in ten of ten runs" holds for the share of right choices (0.867 against 0.918). In the same saved runs with 16 simulations, E loses less after two discs in 10 of 10 (IQM 0.266 against 0.897) and loses nothing from the empty board in 10 of 10, the untrained network in 0 of 10. Likewise "no network alone comes near that" and "looking is cheaper than learning": A alone loses 0.019 after two discs and nothing from the empty board in 10 of 10; the search with random games and 64 simulations loses 0.062 to 0.281 and gave something away from the empty board in 5 of 10 repeats; the untrained network with 64 did so in 9 of 10. Section 1 says "two measures, always together". Fix: add the second measure to the table and word both paragraphs, the 99% sentence of section 1 and the last row of the section 11 table by both.
2. **Section 6, claims that depend on the tie rule.** Own search, all positions. With the highest slot taken in ties, four rounds of 16 end at 0.9996 and lose 1 point; round 5 reaches 1.000. With random ties 6 of 6 further repeats were perfect after round 4. From even chances with 4 simulations "loses nothing from the empty board" becomes a loss of 1 with the highest slot and in 5 of 7 random repeats; the loop from the hunch then loses 1, not 2. What holds under all rules tried: the even start ends with the higher share, and four rounds of 16 beat one search of 64. Fix: name the tie rule there and claim only that.
3. **RunsFigure.** At most three rings are stacked, so runs are hidden: five runs of A at 0 show as three rings, seven untrained networks at 1.00 as three. Two untrained networks (0.258, 0.294) are drawn left of the start of the axis at 0.3. Nothing says that a ring is one run. Fix: stack all, start the axis at 0.2, add a key.
4. **Drawing of the slot board.** Slot 3 is two places high but stands between the walls of slots 2 and 4, so it looks four high. In position P the text says "slot 3 is full" and the drawing shows free room above it (board, third move, visits, future, two labs). Fix: a lid or hatching above slot 3.
5. **Practices answered in the body.** Practice 7 ("What can be refreshed?"): the deeper branch of section 7 asks the same question in the same words and gives the answer. Practice 8: the section 11 table says "This tree gives one player knowledge that they would not have", the first half of the solution. Fix: change the body sentences or the tasks. Task 7 also needs a mark if it keeps depending on the branch.
6. **Counts without intervals.** Exact 95% intervals: 5 of 10 is 19% to 81%, 0 of 10 is 0% to 31%, 8 of 10 is 44% to 97%, 10 of 10 is 69% to 100%. Fix: one sentence under the table.
7. **Section 6, "AlphaZero stopped very long games and scored them as draws".** True for chess and shogi. Long Go games were scored by the board (final paper and preprint, training details). Fix: "in chess and shogi".
8. **MuZero's Atari median.** The page prints 2,041% and sends the reader to the R2D2 lesson, which prints 2,381.51 (from the Agent57 paper). Fix: "by the table of MuZero's own paper", and one clause that another paper lists another number.

**Minor**
- E was right in 66.9% of the met and 66.3% of the never met positions, so having met a position did not go with a better answer at the end. "Mostly it never saw it" and "both causes" should say this.
- With 64 simulations B, D and E are each below their own untrained start in 10 of 10 runs by the share. The page mentions only E at 16.
- "3 hours a game and 15 seconds a move": the 15 seconds are added for each move.
- "Simulation 187" is 206 with the highest slot in ties; "simulation 100" is 97.
- Practice 5 names Gumbel MuZero, which only the skipped branch explains.
- On a phone the first column of "One stored step" has no name, so each card starts with ": places in the tree".

**What was checked**
- Own board, solver, hunch and search (nothing imported): counts of positions, all rows of the first tables, the ten simulations at P, third move, hidden move, table loops from both starts, one long search, only chances, only value, practice 1 and 10. All equal to the page under its tie rule.
- Final runs recomputed from the 50 files with own code: all table entries, differences and intervals agree. First networks are the same for one seed. Chosen step sizes lie inside the grid.
- **Equal step sizes**, seeds 1000 to 1009, 30 new runs: A-B +0.068 [0.048, 0.082] at 0.001 and +0.057 [0.046, 0.070] at 0.003; A-E +0.234 [0.199, 0.279] and +0.270 [0.234, 0.296]. The result lost agrees. No verdict changes.
- Programs rerun: look_ahead, repeat, future_numbers, practice_ten, test_slot_board, compare_runs (both uses) give the shown output. Printed test of practice 9: fails on the first function, passes on the repaired one.
- Labs: 540 states at each of six settings, pairs and triples of controls at six points each; texts of PriorLab and FutureLab checked against a second computation in 297 states, 0 wrong. Measured root 16 and 32 px at 390, 768 and 1280: no overflow of the page, no broken word, smallest label 14.4 px, no crossed label. Every drawing and table looked at. Four code blocks scroll.
- Links of the built page: all lesson ids exist, all files are served.
- Opened: AlphaGo, AlphaGo Zero, both AlphaZero texts, MuZero, Wang and others, the abstract of Tseng and others, DeepMind's AlphaGo page, ChessBase, the mctx page. Apart from 7 every match entry that was looked up agrees. The mctx page does not discuss a discount of -1, as the lesson says. The ChessBase article carries the two quoted critics; it quotes them from other sites.

**Not checked:** the texts on Gumbel MuZero, Grill, EfficientZero, MuZero Unplugged, Expert Iteration, AlphaTensor and AlphaDev; the noise, blind-spot, playout and wrong-arrow numbers with own code (only rerun); the mctx sketch was not run.

Also: A seed 1000, D seed 1004 and E seed 1003 trained again give the same saved results apart from the time. The 115 hashes in `ledger-row-proposal.json` agree. All topic sources are older than the build. One command of this review that contained a file removal was refused by a safety check; it was not repeated, and the removal was not needed.

## Corrections (25 December 2026, after closure review, round 1; by the author)

**Blocking**
1. Section 8: the table of networks with a search shows both measures in every cell. The two paragraphs now say that the measures disagree, and which one says what. The same in section 1 (search without learning), section 4 (result lost added to the table), section 7 (wrong arrows, `future_numbers.py` prints both), the planned comparisons, the check question, the "already good enough" row and the test order in section 11. `compare_runs.py` prints both measures and the runs in which training made a search worse or better.
2. Section 6 names the rule for equal scores and says what changes under other rules. New program `ties.py` with its output (lowest, highest, ten random repeats), part of it on the page. Claims kept: four rounds of 16 beat one search of 64, the even start ends with the higher share, only the value beats only the chances by the share. Section 5: 187 or 206; "about simulation 100".
3. RunsFigure: every ring visible, axis from 0.2, key.
4. The closed part above slots 1 and 3 is hatched in every board drawing and in both labs with a board; caption, text for screen readers and notes say so.
5. Practice 7 is a new task (old results as targets for a stronger player) and does not need the skipped branch. The section 11 row that answered practice 8 was reworded.
6. Exact 95% intervals of the counts are under the results table.
7. Long games: draws in chess and shogi, counting in Go.
8. Atari median: named as the number of MuZero's own paper, with 2,381.51% from the Agent57 paper.

**Minor**: all six done. The reviewer's 30 runs at equal step sizes are in research.md, section 17, not on the page.

**Table**: a hidden box of width 0 no longer switches a table to cards.

**Checks after the corrections**: `look_ahead.py`, `repeat.py`, `practice_ten.py` and the tests give the shown output again; `future_numbers.py`, `ties.py` and `compare_runs.py` were run anew for theirs. Numbers in the changed passages compared by hand with the outputs. Edge at 390, 768 and 1280 px, measured root 16 and 32 px: 12 figures, 404 lab states in each setting, no page errors, only code blocks scroll. After that the headings "16" and "64" of one table became "16 simulations" and "64 simulations"; the page was built again and checked at 390 px and 16 px only. Looked at: every board drawing, both labs with a board, both run drawings and the changed tables, at some of the settings (drawings mostly at 390 px; tables at 390 and 1280 px with root 16 px).


## Closure review, round 2 (25 December 2026)

Verdict: **ACCEPT**. The eight blocking defects of round 1 are closed. One new minor point is left.

Minor: section 8 says "By the result lost, learning wins." That holds for A only. Alone, B (0.397), E (0.487) and E-all (0.294) lose more after two discs than the search with random games at 64 (0.062 to 0.281), and D (0.209) lies inside that range. The next sentence names A, and section 11 says it correctly. Smallest change: "By the result lost, A wins; the other four networks alone do not."

What was done:

- Section 8: `compare_runs.py` run again on the 50 saved runs, output equal to the one shown; both measures agree with my own recomputation of round 1. The counts for trained against untrained networks (ten of ten; seven, seven and three of ten) counted again from the run files.
- Rule for equal scores, own board and search, highest slot and ten random seeds: four rounds of 16 lost 1 point in one of ten; one search of 64 stayed at 0.988 to 0.990 and always lost 2; replacing only the values gave a higher share than replacing only the chances in every case, with 4 and with 16 simulations; the even start with 4 simulations always had the higher share than the hunch and lost 1 in six of ten (the author's other random draws: nine of ten; the page says "in most cases"). The third-move position turned for good between simulations 178 and 208 under random choice.
- Wrong arrows: own future numbers (2,074) and own faults with other draws. Without faults the page's numbers; with faults the same picture in both measures.
- Fresh copies of `ties.py`, `future_numbers.py`, `look_ahead.py`, `repeat.py` and `practice_ten.py` printed the shown outputs. The tests passed. The three training runs of round 1 were not repeated.
- Practice 7 and 8 worked by hand; the test of practice 9 fails on the first version and passes on the repaired one.
- 117 hashes agree; no source is newer than the build; internal links are in the catalogue or are served; no cache folder in the program directory.
- Browser at 390, 768 and 1280 px with measured root 16 and 32 px: 540 lab states in each setting, no page errors, no page overflow; only code blocks scroll. 297 texts of two labs compared with own calculations: no fault.
- Looked at: all drawings at 390 px (both roots), 768 px (root 32) and 1280 px (root 16); the labs at 390 px (both roots) and 1280 px (root 16); the section 8 search table at all six settings; most other tables at 1280 and 390 px with root 32. Not looked at by eye: drawings at 768 px with root 16 and at 1280 px with root 32; there only the program's checks ran.
- History sources were not opened again. The changed sentences on long Go games and the Atari median were compared with the texts extracted in round 1 and with the R2D2 and Agent57 lesson.

## Edit after acceptance

By the module editor, for the minor point of round 2: section 8 no longer says that "learning wins" by the result lost; it names A and says that none of the other four networks alone does clearly better than the search with random games (B 0.397, E 0.487, E-all 0.294; D 0.209 lies inside 0.062 to 0.281). Not looked at as rendered.

## Edits after the read-through of the whole module (25 December 2026)

Four readers read the 32 lessons in order. Following their reports, the editor changed sentences and links in the lesson text only (terms, pointers to the owning lesson, claims that disagreed with another lesson). No result, program or lab changed. The changed passages were looked at in a browser at 390 and 1280 px; there was no page overflow and no page error.
