## Author record

**Lesson:** Decision Transformer & Sequence Modeling for RL, row 25 of the Reinforcement Learning module. New lesson, built 25 December 2026 from `research.md` (design; stage 2 in its sections 15 to 17).

**Scope.** Return-conditioned policy by counts and by Bayes; luck; joining halves; numbers nobody reached; tokens, mask, loss, acting loop; torn pages; number against sequence in crossed networks; published comparisons. Value backups inside the data belong to row 24, cloning in full to row 26, goals to row 27.

**Files.** `src/learn/data/topics/decision-transformer.jsx`; `src/learn/components/lesson-labs/decision-transformer-reading-flow/`; `src/learn/data/decision-transformer-model.js` (labs, exact) and `decision-transformer-results.js` (written by `make_results.py`); `public/learn-code/decision-transformer/` (programs, saved runs).

### Checks

| Check | How | Result |
|---|---|---|
| Programs | `test_decision_transformer.py`, 12 tests | all pass |
| Sentences of section 8 | `check_claims.py`: against all 60 shipped notebooks | all hold |
| Exact lab | `lab_values.mjs`, `check_labs.py`: 168 states against `ask_table.py` | no difference |
| Practice | `check_practice.py`: numbers of 1, 2, 3; the tests of 5 on the faulty and the repaired lines; the program of 8 run as printed | agrees |
| Outputs on the page | `check_outputs.mjs` | each found in its saved file; the output of practice 8 is covered by `check_practice.py` |
| Links | `check_page.mjs` prints them; ids looked up in `navigation.js` by import | all exist |
| Layout | `check_layout.mjs all`: 390, 768, 1280 px at default fonts of 16 and 32 px (measured root size printed in each run), final build | nothing found |
| Lab sweep | `check_layout.mjs <size> sweep`: 406 states at 1280 px, 161 each at 390/16, 390/32 and 768/32; `check_reads.py`: the 406 sentences against the programs | no layout fault; none wrong. Run before the last build, which changed prose and the table component, not the labs |

### Decisions a reviewer should know
- **The poster table.** With everything seen, the exact sequence clone gets 15. A rule that keeps only the poster and forgets its own actions would get 21 without a number. The page says so.
- **The best-trips clone resisted luck** in 9 of 10 runs at the fixed share of 0.1, against the pilot. Reported with the other shares.
- **The transformer's interval on the lucky street reaches above 0** (−6.1 to 1.5): the page says "common, not certain".
- **The settings grid is 2 x 2**, so each choice lies at its edge, and most networks chose the longer training. Kept as planned under the time cap; said on the page.
- **Best-trips clone against transformer on the lucky street** (13.5, 4.5 to 15.1) was compared after the runs, not planned.
- **Read in part only:** ESPER, Trajectory Transformer, Online DT, the diffusion planners, Bhargava and others. Marked in the references. Brandfonbrener's proofs were not checked.
- **`library_model.py`** ran with random weights: shapes and mask only.

## Closure review, round 1 (25 December 2026, independent reviewer)

**Verdict: NOT ACCEPTED.** The exact tables, the shipped numbers and the layout hold. But extending the 2 x 2 settings grid, as the module's rule asks, moves the choice of several networks, and with it the sentences about the lucky street, few lucky pages and *halves*.

### Blocking
1. **Settings grid ends too early, and the verdicts depend on it.** Own runs, step {3e-4, 1e-3, 3e-3, 1e-2} x {300, 600, 1200, 2400} updates, seeds 200 to 202, the lesson's own rule (lowest prediction loss on fresh pages):

   | Network | Shipped choice, loss | Lowest loss in the wider grid |
   |---|---|---|
   | transformer | 1e-3, 600: 0.2556 | 3e-4, 1200: 0.2501 |
   | number network | 3e-3, 600: 0.3306 | 1e-2, 2400: 0.3118 (3e-3, 2400: 0.3140) |
   | sequence clone | 1e-3, 600: 0.4121 | the same |
   | best-trips clone | 3e-3, 300: 0.3885 | 1e-2, 300: 0.3871 |
   | clone; best-trips sequence clone | 0.5706; 0.0699 | 0.5698 (1e-3, 2400); 0.0679 (3e-3, 2400) |

   On the lesson's fresh notebooks:

   | Case | Page | Wider grid |
   |---|---|---|
   | lucky *whole*, asked 30, transformer | Opera in 8 of 10, two runs at 21, -6.0 (-6.1 to 1.5) | 3e-4, 1200: Opera in 10 of 10; minus clone -6.0 in every run |
   | lucky *whole*, number network | Opera in 10 of 10 | 3e-3, 2400: 9 of 10, one run at 21 |
   | *halves*, asked 21, transformer | below 12 in 7 of 10 | 3e-4, 1200: 4 of 10 |
   | *halves*, asked 21, number network | below 12 in 10 of 10, never above 12 | 3e-3, 2400: 9 of 10 below, one run at 18 |
   | few lucky pages, transformer | Opera in 2 of 20 | 3e-4, 1200: 0 of 20 |
   | few lucky pages, number network | Opera in 7 of 20 | 3e-3, 2400: 9 of 20 |
   | poster, number network | 15 in 10 of 10 | 3e-3, 2400: the same |
   | best-trips clone, lucky | 21 in 9 of 10 | 1e-2, 300: the same |

   So "common, not certain", the interval -6.1 to 1.5, 13.5 (4.5 to 15.1), "No network received more than 12, whatever we asked for" and "neither joined two halves" depend on the short grid. Fix: extend the grid, choose again by the same rule, rerun all finals whose setting changes, rewrite the sentences.
2. **An unplanned comparison is not disclosed.** Section 8 gives 13.5 coins, 4.5 to 15.1, without saying that it was added after the results.
3. **"Past steps alone did not help" (section 8, poster).** Sequence clone minus clone: -0.75, interval -6.3 to 1.8. The plan's own sentence is "not settled".
4. **Practice 5 (a) and (c) are answered in the body**: the checks after sections 5 and 6 name both faults, and step 6 of the plan of work gives both tests.
5. **The fourth lab opens on the wrong notebook.** The text beside it is about *halves* asked for 21; the lab opens on steady *whole*, run 1.

### Minor
- Few lucky pages: only 11 of 20 notebooks hold a page with 30. Among those the counts are 7 of 11 and 2 of 11.
- The page does not say on which notebooks settings were chosen, nor that they serve the lucky street and *halves* unchanged. It does not say that the best-trips networks were judged on the best tenth of the fresh pages.
- Number network and transformer differ also in kind, size and step size. Own control, a transformer that sees only the present: 15 in 10 of 10 at the poster, so the claim about past steps stands.
- "In the offline lesson the clones were tables": its section 8 also has clones that are networks.
- Token lab: always shows the best evening, also when asked for 3 (the number falls to -15). Not said.
- Table of Atari scores: unit missing (100 is a professional gamer) and the best-two-fifths column left out without a word. RvS: its CQL is the authors' own rerun; in the mazes the clone of the best episodes has 41.4, above both networks with a return.
- "Readiness" lists torn pages, which the short route skips.

### Checked
- Own code: all exact values, clone and writers' means, poster 15/15/15/21, the rule that keeps only the poster (21), ceilings 17 and 19.5; all means, IQMs, bootstrap and exact intervals. All agree.
- Reruns: six final notebooks identical to the saved files; report, `street`, `ask_table`, `torn_pages`, `decision_transformer` print the shown output.
- Practice 1, 3, 5 and 8 by code (the faults of 5 fail, the repairs pass; 8 as printed), the others by hand.
- Labs: every state at 1280/16 against own code; layout at 390, 768 and 1280 px, measured root 16 and 32 px. Drawings and tables looked at. No layout fault.
- Links: internal ids in the catalogue. 92 hashes agree.
- Sources: text of the PDFs of Decision Transformer, RvS (table 1 also as a picture), CORL v4, ESPER, Brandfonbrener, Bhargava, Omori, Online DT; the authors' experiment file. Quoted numbers agree.

### Not checked
- Fresh runs of the number network at step 1e-2. Proofs. Diffuser, Decision Diffuser and Trajectory Transformer beyond their abstract pages. The text of rows 9, 22 and 27 beyond a word search.

## Corrections (25 December 2026, author, after closure review round 1)

**Blocking**
1. *Settings grid.* Every network now has steps 3e-4 to 1e-2 with 300 to 2400 updates. Looks beyond: 3e-2 (number network, best-trips clone), 4800 updates (clone, number network, best-trips sequence clone), 1e-4 (transformer). None was better; 1e-4 was still falling at 2400 updates, and fewer than 300 updates were not tried for the best-trips clone. Both are on the page. The reviewer's 432 tuning values are shipped with their name on them; 155 of them equal my own runs to the last digit. Finals on new notebooks (seeds 2000 to 2019); the old ones are in `runs/first-search/`. Plan, known outcomes and sentences were written first (`research.md`, sections 18 and 18a); results in section 19. The page tells of the narrower search and what it got wrong.
2. *Unplanned comparison.* The page says it was added after the first results. New value: 15 (7.5 to 15.1).
3. *Sequence clone minus clone.* "Not settled": -1.95 (-7.5 to 1.05).
4. *Practice 5 (a) and (c).* New faults: a return-to-go computed inside a cut piece, and time vectors that start at 0 in every piece. Tests run on the faulty and the repaired lines.
5. *Fourth lab.* Opens on *halves*; its sentence there is about 21.

**Minor.** Few lucky pages: counts among the 15 of 20 notebooks that hold a 30, in a table. The page says where settings were chosen, that they serve the other streets unchanged, and how the best-trips networks were judged. The present-only transformer is shipped as a seventh network, with a test: 15 in 10 of 10 at the poster. The sentence about tables in the offline lesson is gone. Token lab: a note says that it always shows the best evening. Atari: unit and best-two-fifths column. RvS: own rerun of CQL, and 41.4 in the mazes. "Readiness" names torn pages only for readers of section 7. The table component is the guarded one.

**Also changed.** The program of section 6 uses the chosen settings of the transformer; its output and the text about 60 changed. The closing answer says "do not rely on it" in place of "it fails", because one number network received the full 21 in *halves*. Counting rule "went to the Opera": see `research.md`, section 19.

**Checked again.** 13 tests; `check_claims.py` (every number of section 8 against the shipped runs); practice code; 168 lab states and 567 lab sentences; `check:content`; layout at 390, 768 and 1280 px with measured root fonts of 16 and 32 px, no fault; changed drawings, tables and the two changed labs looked at. **Not checked:** the reviewer's other 277 tuning values by a run of my own; steps below 1e-4 or longer training at 1e-4; fewer than 300 updates.

## Closure review, round 2 (25 December 2026, the same independent reviewer)

**Verdict: NOT ACCEPTED.** Four of the five blocking defects of round 1 are fixed. The wider grid of defect 1 is done correctly, but one of its open edges changes a sentence on the page. Both repairs below are text only.

**Remaining**
1. *Section 8, "This was our second search" and the lucky street.* The transformer stands at the smallest step, 3e-4. I trained 1e-4 further on the tuning seeds: loss 0.2499 at 3000 updates, 0.2507 at 3600, 0.2510 at 4200, 0.2520 at 4800, against 0.2501 for the shipped setting. So 1e-4 with 3000 updates foretells as well. On the page's own notebooks (seeds 2000 to 2019):

| Transformer | Loss | Lucky, asked 30: Opera | Minus clone | Halves, asked 21: below 12 | Few lucky pages: Opera |
|---|---|---|---|---|---|
| shipped, 3e-4, 1200 | 0.2501 | 10 of 10 | -6.0 (-6.1 to -6.0) | 4 of 10 | 0 of 15 |
| 1e-4, 2400 | 0.2519 | 8 of 10, two received 21 | -6.0 (-6.0 to 1.5) | 7 of 10 | 0 of 15 |
| 1e-4, 3000 | 0.2499 | 8 of 10, two received 21 | -6.0 (-6.0 to 1.5) | 9 of 10 | 0 of 15 |
| 1e-4, 4800 | 0.2520 | 10 of 10 | -6.0 (-6.0 to -6.0) | 9 of 10 | 3 of 15 |

   The page tells the reader that "a transformer sometimes resists luck" would have been a wrong report caused by a search that was too narrow. With an equally good setting it happens again. The chosen setting may stay, because the range was fixed before the finals. The moral and the certainty may not. Also unchanged at 2400 and 4800: poster 21 in 10 of 10. No transformer above 12 in *halves* at 2400, 3000 or 4800.
2. *Counting rule.* "Went to the Opera" was changed after the results. Only `research.md` says so. The page and `data-provenance.md` do not, and the data note says that the plan came before the runs. It is harmless: 14 against 13 of 15 for the number network, 0 for the transformer, 10 of 10 on lucky *whole* by both rules.

**Minor.** The best-trips clone also chose the largest step (0.01); the page says this of the number network only. With 200 updates and step 3e-3 it has a lower loss (0.3845 against 0.3871) and received 21 in 7 of 10 on the lucky street, so nothing turns there. "The transformer's caution" reads like a trait; "do not count on a transformer to pass over lucky pages" would not.

**Checked**
- 432 of 432 tuning values are mine, unchanged, in 24 files with `ran_by`; 155 also in the author's runs, difference 0. Choices recomputed.
- All finals recomputed with own code: IQM, means, intervals, counts. They agree with the page. 213 of 213 hashes agree.
- Rerun and equal: 13 tests; outputs of `street`, `ask_table`, `torn_pages`, `decision_transformer`; `report`, `choose`; six finals (steady 2003, lucky 2005 and 2009, few-lucky 2017, halves 2006, poster 2005); one look beyond the grid. The text around section 6's output is right (asked for 60: six 21, one 18, three 9).
- Present-only transformer: code read, its test passes, it differs from the transformer only in what attention can reach. In round 1 my own version with other settings also received 15 in 10 of 10.
- Practice 5: (a), (b), (c) fail on the printed lines and pass on the repaired ones, for the stated reasons. Practice 8 runs as printed.
- "Do not rely on it" agrees in section 8, closing, section 4, section 9 and practice. No sentence names a cause for the gap at few lucky pages.
- Labs: ask, count, token and curve readouts against own calculations, no difference; the fourth opens on *halves*; the token note is there.
- Layout at 390, 768 and 1280 px, root measured as 16 and 32 px at each: 592 states at 1280/16, 464 at each other size, no fault, no console error. Looked at by eye: the seven-network table and the token lab at 32 px at all three widths, and the changed tables and drawings of section 8 at several sizes.
- Internal links are in the catalogue and answer; no lesson file is newer than the build.

**Not checked:** sources again (only the changed sentences against round 1), a step below 1e-4, 1e-4 with 3000 updates at the poster, `library_model.py` again.

## Corrections after round 2 (25 December 2026, author)

1. *Moral of the second search withdrawn.* Section 8 has a new part, "How much hangs on the setting?", with the reviewer's looks at step 1e-4 beside the chosen setting. It says that the counts on the lucky street and in *halves* depend on settings that the prediction loss cannot tell apart, that the looks came after the finals and from the reviewer, why the setting stays, and what did not turn (poster at 2400 and 4800 updates, not tried at 3000; nothing above 12 in *halves*). Texts, captions and the note of the fourth lab say "with this setting" or "chosen setting".
2. *Rows shipped:* `runs/after-the-finals/other-settings.json`, origin named; `compare.py others` prints them (`others.stdout.txt`), `compare.py look` makes any row again. Two rows made again by me: equal.
3. *Data note:* the changed counting rule is named, with both counts.
4. *Minor:* the best-trips clone also chose the largest step; the reviewer's 200 updates for it are on the page; "caution" is gone.

Checked: 13 tests, `check_claims.py` (34 statements), practice code, `check:content`, layout at 390, 768 and 1280 px with root 16 and 32 px. After the last rewording (one caption, two sentences) again at 390 and 1280 px with root 16.

## Closure review, round 3 (25 December 2026, the same independent reviewer)

**Verdict: NOT ACCEPTED, for one sentence.** Everything else asked for in this round is in order.

**Remaining.** Section 8, "How much hangs on the setting?", the sentence in bold: how often a transformer follows a lucky number, or falls below 12, "depends on settings that the prediction loss cannot tell apart". I had proposed nearly this wording in round 2, and it is stronger than the runs allow. The missing control: the shipped setting on the same notebooks with another training seed (seed + 500 and seed + 900, for the first weights and the draw of batches).

| Transformer, same 10 notebooks | Lucky, asked 30: Opera | Halves, asked 21: below 12 |
|---|---|---|
| 3e-4, 1200, as shipped | 10 | 4 |
| the same setting, training seed + 500 | 9 | 6 |
| the same setting, training seed + 900 | 9 | 6 |
| 1e-4, 3000 | 8 | 9 |

So the counts move without any change of setting. On the lucky street 8 against 9, 9 and 10 shows no effect of the setting; in *halves* there may be one. Repair: say that the counts changed with another setting and also with another draw of the training alone, that these runs do not separate the two, and that the counts belong to one setting and one draw of training. In "What these runs say", "other settings, which can change the counts as we saw" needs the same care. The two results that did not turn hold in the control too: nothing above 12 in *halves* for any number (the poster was not in the control).

**Checked**
- `other-settings.json`: all 308 rows and 24 loss rows equal mine, none left out, origin told truthfully. All counts, losses and intervals of the page agree.
- "With this setting" or "chosen setting" at the lucky street, few lucky pages, *halves*, both captions and the lab note. The list, summary, practice and closing give no transformer count as a trait.
- Data note on "went to the Opera": right (14 and 13 of 15, 0 and 0, 10 and 10). Best-trips clone: 0.3845, 0.3871, 7 and 8 of 10, right. Ends of the ranges: right.
- `compare.py look` for lucky 2009 (1e-4, 3000) and for the best-trips clone, lucky 2004 (3e-3, 200): equal to my rows. `others`, `choose`, `report` and the 13 tests equal the shipped outputs; `check_claims.py` passes; 215 of 215 hashes agree.
- Layout at 390, 768 and 1280 px, root measured as 16 and 32 px at each, all lab states: no fault, no console error. The lucky street table and the new table looked at in all six sizes: readable, nothing cut.
- The new part stands in the right place, after the lab on *halves*, and is short enough. No lesson file is newer than the build.

**Not checked:** few lucky pages and the poster with other training seeds.

## Edits after round 3 (25 December 2026, editor)

- The bold conclusion of "How much hangs on the setting?" is replaced. The page now says that these runs do not settle how much comes from the setting and how much from luck, and gives the reviewer's control (shipped setting, two new draws of the training).
- The control's 40 rows are shipped in `runs/after-the-finals/other-draws.json`; `compare.py others` prints the counts and `compare.py look ... transformer <training seed>` makes a row again. Two rows were made again and agree.
- Count: round 3 gives 9 of 10 on the lucky street for both draws. By the page's own rule (the evening reaches the Opera at some time) it is 10 of 10; one run each time gets there late (`pppooppp`, received 12). The page and the data note use the page's rule and mention the late run. In *halves* it is 6 of 10, as the reviewer says.
- "These runs do not cover other settings" no longer says that settings can change the counts.
- `check_claims.py` has two new statements; all pass.

## Closure review, round 4 (25 December 2026, the same independent reviewer)

**Verdict: ACCEPT.**

- *My count in round 3 was wrong.* By the page's rule (the evening reaches the Opera at some time) the control gives 10 of 10 on the lucky street for both draws, not 9. I had counted evenings worth less than 10 coins. Seeds 2002 (+500) and 2009 (+900) did `pppooppp`, reached the Opera late and received 12. With that, my remark that the lucky street shows no effect of the setting falls too. The text of the page is right: only the smaller step left some away, and two of ten are too few to be sure of the reason.
- *Text.* The new passage in "How much hangs on the setting?", the bracket in the paragraph on the second search, "What these runs say" and the new paragraph of the data note are true and no stronger than the runs, in either direction.
- *Rows.* All 40 rows of `other-draws.json` equal my logs. `compare.py look lucky-whole 2002 0.0003 1200 transformer 2502` gives the same row again.
- *Files.* `others`, `choose`, `report` and the 13 tests equal the shipped outputs; `check_claims.py` passes; 216 of 216 hashes agree; the server serves the new text; no lesson file is newer than the build.
- *Look.* The passage at 390 and 1280 px, root measured as 16 px: readable, nothing cut, no overflow, no console error. Not looked at again: other widths and the 32 px root, since only running text changed.
