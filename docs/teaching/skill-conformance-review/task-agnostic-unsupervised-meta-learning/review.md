# Task-Agnostic & Unsupervised Meta-Learning (M40): review record

## Author record (26 December 2026, second author; stage 2 after the design review "APPROVED WITH CHANGES")

Not an independent review. The design and its review are in `research.md`; the stage-2 pilot, the frozen plan, the search and the finals are in its sections S2.1 to S2.3.

### What was built
- Page `src/learn/data/topics/unsup-meta.jsx` (12 sections, 7 practice tasks, shared endings); drawings `UnsmFigures.jsx` (heap, two ways to deal, curve of wrong practice, two questions with a mark for each garden, ladder, named pots), labs `UnsmLabs.jsx` (make up the answer sheet; what may differ; where should the start stand), primitives `UnsmShared.jsx` and `unsm-reader.css` (copies of the META lessons' primitives under this lesson's prefix; no shared file was edited); small model `src/learn/data/unsup-meta-model.js`; page data `src/learn/data/unsup-meta-results.js`.
- Programs in `public/learn-code/unsup-meta/` with README and data-provenance; raw scores of every search setting and of the twelve final gardens in `runs/`.
- Manifest line added with the shared helper (`manifest-add.py`). No other shared file, ledger or lesson was touched. No git writes.

### The nine changes of the design review, and what the twelve gardens said
1. **Two exams in every table**: done (pile's patches, new patches; third column which patch). The opening says that next week's pieces may come from other corners of the garden. The size of the fall on new patches in the reviewer's one garden was **not confirmed**: over twelve gardens the whitened start loses .074, the directions of the pile .105, five named pots .031 (largest .091), 300 names .012; copies lose nothing. Five named pots beat the stain copies on **both** exams in all twelve gardens (+.197, +.160). The page says that one early trial garden made the fall look much larger.
2. **Groups as what to ignore**: in the hand case, lab 1, section 6 with the sharper sentence, the answer, the decision table and the ladder. Result: level with the copies in the median (.678 / .671 for six groups, .718 / .710 for thirty), but unsteady over gardens (.44 to .90), intervals hold zero; level in the strict sense only when the patch of each piece is known.
3. **Curve from the whitened start** at 6 groups and a constant rate; the tuned arm is a separate sentence with its own start.
4. **One more dial for every formula** (keep the directions with least unwanted spread), searched alike: with it the formula from 300 names equals the cards (−.001, −.002), so "not from practising" now holds for names too. For copies the formula is .01 to .02 ahead of the cards.
5. **The copies are told the strength**: said in section 7 with two rows for a strength of .5.
6. **Names with knowledge**: scored alone and together, mean and worst draw; the answer says "name a few pots, and put what you know into the same description".
7. **Control world without a part effect** printed in section 8, with the sentence that the gap was built.
8. **List ends**: "strongest 2 dropped" is in the family of pile directions and printed as its own row; rate .03 for every practised arm; groups to 1,600 (2,400 cannot deal a card: stated in the plan); "three strongest, unscaled" and its neighbours for patches. Three rounds of widening by the rule, before any final garden (S2.3).
9. **Sources**: UMTRA Tables 1 and 4 read on page images; CACTUs' own tables could not be scrolled to, so no figure is taken from them and the page says so; 98.7 and 94.46 are both left out and named in the references; no figures from ProtoTransfer or Ye; Ni and Antoniou by abstract; the link between random names and an even start is marked as ours.

### Differences from the design that a reviewer should know
- The design's third headline ("naming five pots beat every invented task") stands on both exams, against the reviewer's expectation; the advice is still "names and knowledge together", which was better than either alone at one pot (+.11 to +.13) and at five (+.02, +.05).
- "Practising added nothing" is stated; by the plan's strict rule (whole interval within ±.02) "the same" holds for names only; for copies the cards are behind the formula (intervals printed on the page).
- The chosen pile directions scored below their neighbour in the finals; both rows are in the table of section 7.
- TAML by hand: 7.55 instead of the design's 7.56 (finer grid); table and lab agree with `hand.py`.
- Each section of the published-numbers part is thinner than designed (no ProtoTransfer / Ye figures).
- Section order: the heap and the exams are section 4, after the hand case; the two meanings of the title are in section 1 and TAML in section 11.
- K = 5 results appear only in the decision table (card alone .810 / .808 against the pile's directions .823 / .714 and others); fitting the card on top of a description was not run and the table says so.

### Checks run by the author
- `python -B check_claims.py`: 141 checks, among them every table cell against the raw runs, every sentence with a number of sections 5 to 9 and 12, the registered bounds on unrounded values, the page's data file against a fresh copy written to a temporary folder, `hand.stdout.txt` against `hand.py`, the labs' JavaScript model against `hand.py` (`check_model.mjs`), lab 2 against the table of section 8, and a search for every practice answer in the page body, the program outputs, the labs and drawings. It writes nothing into the repository.
- `python -B test_unsup_meta.py`: gradient by finite differences, dealing, formula, hand case, the test that practice 4 proposes (run on the shipped and on the faulty dealer), saved runs.
- Links: every topic id on the page is in `navigation.js` (node import); every linked program file exists.
- `node scripts/find-jsx-comma-text.mjs` on the three source files: nothing. `npm run check:content`: passed.
- Browser: `check_page.mjs`, one size per call through the queue, at 390, 768 and 1280 px with root 16 and 32 (persistent profile, reduced motion): page overflow, labels inside their drawing, label on label, **a stroked line through a label** (every path sampled), marks outside the drawing, scrolling equations, raw TeX words, lab height; every lab state (lab 1: 4 namings x 11 slider values; lab 2: all 8 switch states; lab 3: 6 weights x 4 shares), and every control by keyboard (Home, End, arrow; Enter on every button). Results are listed below.
- A first run at 390 px found and led to fixes of: labels on pieces in lab 1 (removed; group shown by hollow marks), a label outside the heap drawing, guide lines through row labels in two drawings, two equations wider than the column, and one false sentence about lab 1's slider (rewritten from the model's actual answers and now checked).

## Author record, continued (26 December 2026, third author, after the app restart)

The second author stopped after the first browser pass and before writing its results, the ledger row and the hand-back. Nothing was run again except the checks below; no computing on the lesson's numbers.

### Two success lines not met, and the wording that follows
- **F2b, second clause:** six groups read as what to ignore against the copies' formula, +.016 (−.032 to +.064) and −.022 (−.097 to +.054). That is not "level" by the ±.03 rule. Section 6 now says "not settled either way": the medians are close, but gardens range from .44 to above .90, and the two are level only when each piece's patch is known (+.008, −.005). The answer says the same. The sentence "a grouping is information; the question decides whether it is the answer sheet or the thing to forget" stays; no claim of equality rests on it.
- **F4, copies:** "the same within .02" holds only for 300 names (−.001, −.002). For copies the formula is about .01 ahead of the cards (−.011, −.014; with stain and part −.022, −.014); practising is nowhere ahead. Section 7 and the answer say exactly this. The opening now says "as much or a little more".
- **F8:** the caption of section 7's table now says that the stain told as .5 falls below the directions of the pile in the pile's patches and is level with them in new ones.
- The coordinator was told before these changes and ruled on the wording.
- `check_claims.py` gained a check for each new sentence (148 checks, all passing). One of them failed first, on ".44 to .90": the highest garden is .905 on new patches. The page now says "above .90".

### Fixes from this browser pass
- Lab 1 at 768 px with root 32 ran 21 px taller than the window (865 of 844). Its drawing now takes at most .45 of the window's height instead of .5. This uses a new `share` setting on the lesson's own `Canvas`; the other labs are unchanged.
- In lab 1 the trust and distance bars began under the end of their row names ("trust in stain" ran 14 monospace characters to x = 86, and the bar began at 84). This showed in a screenshot, not in `check_page.mjs`, which does not test filled rectangles against text. The bars now start at 92; lab 3's names are 13 characters at most and end before its bars.

### Browser results (final build, `check_page.mjs`, one size per call through the queue)
| Size | Root | Problems in opening state | Lab states checked | Problems in any state | Console errors |
|---|---|---|---|---|---|
| 390 | 16 | none | 95 | none | none |
| 390 | 32 | none | 95 | none | none |
| 768 | 16 | none | 95 | none | none |
| 768 | 32 | none | 95 | none | none |
| 1280 | 16 | none | 95 | none | none |
| 1280 | 32 | none | 95 | none | none |

Links: all 14 topic ids are in `navigation.js` and all 12 program links exist. The rendered text has no user names or local paths, and none of the words coordinator, reviewer or first author. "Version" appears only for paper versions in the references. Screenshots of lab 1 at 390 px (root 16 and 32) and at 768 px with root 32 were looked at.

### Computing
14.2 of 20 processor minutes (first author 4.5). The stop line of 16 was not reached. No card, no PyTorch, no installs, no downloads.

### Open
- CACTUs' tables unread on a page image (viewer stopped scrolling after a network drop).
- Not run: names with knowledge at three pots; ridge on the card on top of a description; any network; TAML training.
- The search used named exam cards of two gardens for every arm (said on the page).

## Closure (round 1)

26 December 2026, independent closure reviewer. Review build on port 7734 (build start 18:27:03); every topic source (page, labs, model, results file, programs, runs, record) is older than the build start. Rendered text contains the third author's latest wording.

**Verdict: NOT ACCEPTED. Six blocking items, then minors.**

### Blocking
- **B1 Section 12, answer, second bullet; closing table row "know nothing at all".** "clearly above every description that knows nothing (.611 and .519 at best)" is false: "strongest 2 directions dropped, next 8 whitened", a description that knows nothing and is printed in section 7's table, reached .638 and .536 (raw medians .6379, .5355). The conclusion survives (stain copies by cards minus that row: +.039, interval +.024 to +.054, and +.153, +.113 to +.194; formula +.050 and +.167, all twelve or eleven gardens ahead). Replace with: "reached .664 and .670, clearly above every description that knows nothing (the best of them, the strongest two directions dropped and the next eight whitened, reached .638 and .536)". Closing table, "Rests on": "directions of the pile .611 and .519 as chosen in the search; strongest two dropped, next eight whitened .638 and .536". Update check_claims.py lines 185 and 198 to test "at best" against every no-knowledge row.
- **B2 Square drawing (section 6), "Which patch?" strip "no knowledge: directions of the pile".** It plots the setting chosen for pots (.390); for the patch question the same family, chosen for patches, reaches .730 (and raw readings .730), as section 6's table and prose say. The simple rival is drawn below its best form. Use `directions of the pile, chosen for patches` in the patch strip (label "no knowledge: directions of the pile, chosen for patches"); keep the pot strip.
- **B3 Opening (second paragraph).** It names the formula and the five named pots but neither the groups-as-what-to-ignore rival nor the pile's directions, as the shared ruling requires. Add after "…without any practising.": "The same natural groups, read as what to forget instead of as the answer sheet, came near the copies without any knowledge of soil (.678 against .687 in the median), but swung from .44 to above .90 over the gardens, so which of the two is better is not settled; the pile's own directions, rescaled with no knowledge at all, stayed clearly behind the copies."
- **B4 Practice answers in a shipped, linked program.** `public/learn-code/unsup-meta/test_unsup_meta.py` test 4 is headed "practice 4 of the lesson" and contains the fault (`x[j]`) and the identity-change test; test 6 asserts `all_different(60, 5, 6) ≈ .812` and `all_different(30, 10, 6) ≈ .617`, practice 3's answers. Move the practice-3 asserts and the practice-4 test into the unshipped record checks (or drop the practice wording and values), rerun the tests, rehash the ledger row, and change practice 4's last solution sentence (see m3).
- **B5 Process words and a review path in shipped files.** `run.py` docstring line 2 names `docs/teaching/skill-conformance-review/…/research.md, "Frozen plan"`; `choose.py` line 2 "research.md, 'Frozen plan'"; `data-provenance.md` "first pilots (not shipped)" and "research record of the lesson, 'Frozen plan'". Replace with "the plan written before the search (lists, choosing rule and success lines), summarised in data-provenance.md" and "not published"; rehash (outputs unchanged).
- **B6 Twice-rounded numbers on the page.** `unsup-meta-results.js` stores medians, lowest and highest gardens to 4 decimals and the page rounds again to 3: 22 cells differ from the raw runs. Visible clashes: square drawing ".670" for six groups ignored in new patches where the prose says .671; section 7 table ".521" for the stain told as .5 (formula, new patches) where the prose says .522; section 7 ".535" for "strongest 2 dropped" (true .536); section 8/9 tables ".920" for 300 named pots by formula (true .921), ".838" for 3 named pots (true .837); also several lowest/highest cells (.889 → .890, .617 → .616, .875 → .876 …). Write full digits in `make_results.py`, regenerate, round once on the page; add a check of every rendered cell against the raw runs (check_claims tests prose only).

### Minors (exact text)
- m1 F4, pile's patches: the interval −.026 to +.004 holds zero. Section 7: "and it is a little ahead of them, not behind" → "and it is a little ahead of them in new patches; in the pile's patches the difference is not settled"; "the formula leads by about .01" → "the formula leads by about .01 where the difference is settled, in new patches". Section 12: "so for copies the formula led by about .01" → "so for copies the formula led by about .01 (settled in new patches only)".
- m2 Equality wording. Section 7 "the copies lose nothing" → "the copies show no loss that twelve gardens can detect (−.002, interval −.013 to +.009)"; section 9 "The copies, which know soil in general, lose nothing." → "The copies, which know soil in general, show no such loss."; "the fall in new patches is gone (.000, interval −.008 to +.008)" → "no fall in new patches is left that the gardens can detect (.000, interval −.008 to +.008)".
- m3 Practice 4 solution: "This test was run on the shipped function in <code>test_unsup_meta.py</code>; the faulty version was run there too and gives a loss above 1." → "This test was run on the function of cards.py and on the faulty body; the faulty body gives a loss above 1." ("shipped", "version").
- m4 Lab 2 note: the dotted upright line is not explained. Append to the note: "The dotted upright line marks guessing, .2."
- m5 Section 10: "the practice with all names stays 6 to 11 points ahead of both inventions, in every column" — MAML with names minus CACTUs-MAML at 50 examples is 5.90, minus UMTRA at 5 examples 11.40, and ProtoNets with names is only 2.40 above CACTUs-MAML at 50. → "Second, MAML with all names stays about 6 to 11 points ahead of both inventions in every column (5.90 to 11.40)."
- m6 Readiness gives practice 5's answer nearly verbatim ("put beside every invented task the descriptions that saw the same pile, the formula that was told the same, and a few names, on an exam … new conditions"). → "judge a claim about invented tasks by the rivals and the two exams of this lesson".
- Noted, not a defect: canvas top to readout bottom exceeds one screen in labs (944/844 at 390, 1108/1024 at 768, 998/900 at 1280, root 32), but every control gap is under the rule (largest 661, 923, 814; 443 at 1280/16). F8 and the twelfth garden use "level" where intervals hold zero: ruled by the coordinator.

### What holds (checked)
- Own recomputation (`rc.py`, `rc2.py`, NumPy-free, 12 final gardens, t = 2.201): every prose number of sections 5 to 9 and 12 and every quoted interval and count match, including F1 (−.343, −.269, +.313; 0 of 12), tuned −.038/−.010, F2 (+.577; +.449/+.452), F2b (+.016 [−.032, +.064], −.022 [−.097, +.054]; 30 groups +.024/−.024; patch known +.008 [−.005, +.022], −.005 [−.020, +.010]; 9 gardens under .005, largest .076; gardens .437 to .905), F3, F4 (stain −.011/−.014, stain+part −.022/−.014, 300 names −.001/−.002), F5 (1.00/1.02, lowest .847; glaze −.191/−.169, −.438/−.436), F6 (+.197/+.160, 12 of 12; together +.108/+.129, +.019/+.050; worst draw .855/.811), F7, F8 (−.073 [−.097, −.050], +.029 [−.009, +.067]; cards −.154, −.021 [−.047, +.005]), F9 (−.006, +.001), falls on new patches (.105, .031, worst .091), purity .3 % / 77 % (52 % to 99 %). No sentence claims equality from the grouping sentence; section 6 says "not settled either way" with both intervals.
- Search lists: no chosen best value at a list end beats its inner neighbour by more than .005 (dial 3 and k = 1,600 / rate .0003 reported as ends; card alone flat at the ends). Same named exam cards of two gardens for every arm; said on the page (section 4).
- Plan freeze: **not confirmable from file times**. research.md was last written 17:01 and no earlier copy exists; only the lists in run.py (14:08:09) and settings.json (14:09:46) predate the first final garden (14:11:07).
- Sources, each opened once at arXiv: UMTRA v2 Table 1 (52.50, 52.93, 56.23, 67.00, 83.80, 98.7) and Table 4 (all seven miniImageNet rows) match on page images; 99.21 % and 85.23 % in the running text, and the formula gives .99210 and .85233. TAML v1 Table 3 rows match; the 5-shot ranges do not overlap. CACTUs v6: the quotation is in section 4.2; no table figure from it is used.
- Hand case, collision counts (.4, .971, .567, 9.22 of 3,160, .870), TAML case (6.00, 7.55, 8.87; Theil .832; 35 %), practices 2, 3 and 6 recomputed; practice 4 correct.
- Ledger row: 40 raw-byte SHA-256 hashes recomputed, all match; no public file unlisted. check_claims.py: 148 checks pass, and it FAILS when a sentence is changed (text-tied) and when one garden's raw value is changed (tested on a scratch copy).
- Browser (own script, one size per call through the queue): 390/32, 768/32, 1280/32, 1280/16, direct load, reduced motion. Root 32 px confirmed. No page overflow; only the two long code blocks scroll sideways (shared follow-up). 178 lab states each (lab 1: 4 namings × 11; lab 2: 8; lab 3: 6 × 21), elementFromPoint on every SVG label and a filled-shape test (bars against row names included): no hit at any size or state; smallest SVG label 14.8 px at 390. No NaN/undefined, no console errors. Drawings and labs LOOKED AT at all four sizes (heap, deal, curve, square, names, ladder, three labs at their ends); tables looked at as tables and cards. CSS braces 46/46. find-jsx-comma-text: nothing.
- Borders: links to SSL Augmentations, Contrastive Learning, Meta-Overfitting, Transfer vs Meta, Meta-Train/Test Split, Semi-Supervised; nothing of M41 or M42 is taught here.

### Not checked
Programs not rerun (search and finals; the checker reruns the small cases). Practices 1, 5, 7 judged by reading only. Keyboard operation not repeated (the author's run covers it). Evidence: reviewer scratchpad `cl/o`, `cl/o16`, `rc.out`.

## Corrections (round 1)

26 December 2026, by the author. Each item of "Closure (round 1)" was applied as worded, except where noted. No new runs: the only computing was regenerating the data file and running the tests and checks, a few seconds through `small.sh`.

### Blocking
- **B1.** Section 12 now reads "(the best of them, the strongest two directions dropped and the next eight whitened, reached .638 and .536)", and the closing table's "Rests on" cell gives both rows. `check_claims.py` tests "every description that knows nothing" against every no-knowledge row in the runs: raw readings, card alone, whitened start, the pile's directions chosen for pots and for patches, three strongest unscaled, strongest 2 dropped, groups as classes (formula, and cards chosen for pots and for patches) and 300 random groups. The best row must be "strongest 2 dropped" on both pot exams, and the copies by cards must be above every row with the whole interval. Groups read as what to ignore are left out of that set: the next bullet of the answer gives them, and section 6 says their comparison with the copies is not settled.
- **B2.** The patch strip of the square drawing uses `directions of the pile, chosen for patches` (.730). Its screen-reader label says "no knowledge: directions of the pile, chosen for patches". The visible label is shortened to "no knowledge: directions, for patches", because the full label (55 monospace characters) does not fit the drawing's 236-unit width at 390 px. The pot strip is unchanged. `make_results.py` now also saves that arm's gardens, which the strip plots.
- **B3.** The opening sentence was added as worded and is checked, both its numbers and that its "not settled" and "clearly behind" hold.
- **B4.** The shipped `test_unsup_meta.py` no longer holds the practice-4 test or practice 3's two values, and no longer mentions practices. Those checks moved to `check_practices.py` in this folder, which is not published. Both were rerun and pass (the faulty body gives a loss of 60.9). Practice 4's solution now says what m3 asks.
- **B5.** `run.py` and `choose.py` now say "the plan written before the search (lists, choosing rule and success lines), summarised in data-provenance.md". `data-provenance.md` says "not published" and gained a section, "The plan written before the search", with the lists, the choosing and widening rule and the success lines F1 to F9 in short. No program output changed.
- **B6.** `make_results.py` writes full digits and `unsup-meta-results.js` was regenerated. The page rounds once, and `check_claims.py`'s check of the data file against the raw runs now uses a tolerance of 1e-12. The new `dump_cells.mjs` saves every rendered table row and every drawing's labels from the built page, and the new `check_cells.py` compares them with the raw runs (|raw − printed| ≤ .0005):
  - each "median (lowest to highest)" cell of a row must match one arm in consecutive exams;
  - each "median (worst)" cell must match the worst draw of one arm;
  - the square, curve, names and ladder drawings are tied to their arms by name.
  
  208 values pass. The check fails when one cell is replaced by a twice-rounded value (tested on a copy). The clashes the review listed are gone: square .671, section 7 .522 and .536, 300 named pots .921, 3 named pots .837. The published-numbers table and the TAML table are not runs. The TAML table is checked against `hand.py` by `check_claims.py`.

### Minors
- **m1**: applied as worded, and checked against the interval signs.
- **m2**: applied, with one change. Section 7 reads "show no loss that twelve gardens can detect (new patches minus the pile's, +.002, interval −.009 to +.013)". The review's "(−.002, interval −.013 to +.009)" is the same number with the opposite sign: pile's patches minus new. Next to the word "loss" that sign is easy to misread, so the page states the direction. Section 9's two sentences are as worded.
- **m3, m5, m6**: as worded.
- **m4**: the note of lab 2 ends with "The dotted upright line marks guessing, .2."

### Plan freeze
Added to research.md (S2.5). The plan cannot be dated by file times: research.md was last written at 17:01 and has no earlier copy. Only `run.py`'s lists (14:08:09; its docstring was changed in this round, code unchanged), `settings.json` (14:09:46) and the search files predate the first final garden (14:11:07).

### Checks after the corrections
- `check_claims.py`: 153 checks pass. It now prints its own count after the corrections block.
- `check_cells.py` on the rebuilt page: 208 values pass.
- `test_unsup_meta.py` and `check_practices.py`: pass.
- `find-jsx-comma-text`: nothing. `npm run check:content`: passes.
- Browser, `check_page.mjs`, one size per call through `browser.sh`: 390 px root 32 had no problems in the opening state or any of 95 lab states, and no console errors. 1280 px root 16 had no problems in any of 95 states, no console errors, and all page links resolve. The square drawing was looked at at 390 px root 32: the patch strip shows .730 and its label fits.
- Ledger row regenerated.

## Closure recheck (round 2)

26 December 2026, same reviewer. Review build on port 7734, build start 19:17:35; every topic source is older, and the corrected wording renders.

**Verdict: NOT ACCEPTED. One blocking item (B1 still overreaches); everything else closed.**

### Blocking
- **B1, section 12, second bullet.** "clearly above every description that knows nothing (the best of them, … .638 and .536)". By the lesson's own column "What it was given" and the ladder ("Given: the pile"), six groups read as what to ignore know nothing either. Their median .678 is above the practised copies' .664 in the pile's patches, and section 6 calls the comparison not settled. The next bullet gives these groups, but it never says that they were left out of "every description that knows nothing". So a reader meets a claim that the next sentence contradicts. Replace with: "reached .664 and .670, clearly above every description that knows nothing and does not use the pile's groups (the best of them, the strongest two directions dropped and the next eight whitened, reached .638 and .536); the groups read as what to ignore are the exception, below." The check in check_claims.py may keep its set; let the sentence it tests carry the qualifier.

### Minors
- Section 7's lead "Copies beat everything that knows nothing." has the same overreach (noticed now, on an accepted part). → "Copies beat every description that knows nothing, apart from the groups read as what to ignore (section 6: not settled)."
- Square drawing: the patch strip's shortened label "no knowledge: directions, for patches" is acceptable; its screen-reader label is full. For symmetry the pot strip could read "no knowledge: directions, for pots".
- data-provenance.md: "check_claims.py in the lesson's record folder" → "check_claims.py, kept with the lesson's sources (not published)". The sentence "after the plan with its lists and success lines had been written down" cannot be shown by file times (research.md S2.5). → "after the plan with its lists and success lines had been written down (by the authors' account; the lists in run.py and settings.json predate the first final garden)".

### Closed (checked)
- B2: the patch strip shows .730 (directions chosen for patches). I looked at it at 390/32: the label fits and nothing overlaps.
- B3: the opening sentence renders. .678 against .687, ".44 to above .90" and "not settled" match the runs, and "clearly behind" holds for both rows of the pile's directions.
- B4: test_unsup_meta.py no longer holds practice values or wording. check_practices.py sits in the record folder, not in public/, and is not in the ledger's file list.
- B5: no review, research, frozen or shipped words, and no repo paths, in the shipped programs or docs. "first pilots (not published)".
- B6: results.js has full digits. The rendered values .671 (square and table), .522, .536, .921 and .837 are correct. check_cells.py passes 208 values on the author's dump, and it FAILS (205 checked, one BAD) when the square/table cell .671 is replaced by .670 in a copy of the dump. I did not make a fresh dump from this build; I took only the 390 text and screenshots.
- m1, m3, m4, m5, m6: as worded and rendered.
- m2: "new patches minus the pile's, +.002, interval −.009 to +.013" is the same raw value with its direction stated (my recomputation: pile minus new −.0023, −.0134 to +.0089). Accepted. Section 9's sentences are as worded.
- Plan freeze: S2.5 states honestly that file times cannot date the plan.
- check_claims.py: 153 checks pass. On a scratch copy it FAILS when one garden's "strongest 2 dropped" value is raised.
- Ledger: 40 hashes recomputed, all match; no public file unlisted.
- Browser at 390/32 (one call): no page overflow; only the two code blocks scroll sideways. 178 lab states, all with elementFromPoint and filled-shape tests: no hits. Smallest label 14.8 px. No console errors. Largest control gap 661 px, under the 844 px rule.

## Closure recheck (round 3)

26 December 2026, same reviewer, from the sources only (no browser). Since the round-2 build, only `unsup-meta.jsx` and `data-provenance.md` changed. The ledger hashes differ for exactly these two files and are to be refreshed.

- The section 12 bullet (line 203) and the section 7 lead (line 138) read correctly in place. check_claims.py line 192 tests the new bullet sentence word for word, with the qualifier. The checker passes (total 153).
- **One defect, in the text I proposed myself.** `data-provenance.md` line 5 now reads "written down (by the authors' account; the lists in run.py and settings.json predate the first final garden) (the plan written before the search, summarised below)." "authors'" is a process word in a shipped file, and the two brackets in a row read badly. Replace that passage with: "written down (the plan written before the search, summarised below; file times show only that the lists in run.py and settings.json predate the first final garden)." Then refresh the ledger hashes. Line 15 ("kept with the lesson's sources (not published)") is fine.

Verdict: ACCEPT once this one replacement is made and the hashes are refreshed. Nothing else needs to be checked again.

## After round 3 (editor)
data-provenance.md line 5 replaced with the round 3 text. check_claims.py: 153 pass. Accepted per round 3.
