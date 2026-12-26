# AutoML as Meta-Learning: record

## Author record (26 December 2026)

**Page:** `src/learn/data/topics/automl-meta.jsx`. Nine sections, two parts marked "Deeper" (units of a dial; proof of the 63%), seven drawings, three labs, seven practice tasks. Programs and all filled logbooks: `public/learn-code/automl-meta/`. Design, review, frozen plan and the table of outcomes: `research.md`.

**The answer the page gives.** Past tuning should change which settings are tried first, mostly by avoiding bad ones; the first tries should tell whether to believe it.

### The twelve changes of the design review

1. Both fairer rivals are in every main table. Section 5, the opening, the closing table and Readiness say that most of the gain is avoiding bad settings. In the final run the lead over random picks among the 12 best is not settled: −0.29 [−0.61, 0.03].
2. Search from scratch: mean of ten starts per dataset. On real data the lead over it is not settled (−0.94 [−1.95, 0.06]) and the page says so.
3. Control with a smooth covariance added. At home the measured one is better after four tries (−0.36 [−0.65, −0.07]). On wavier datasets the review's 1.93 points did **not** repeat (−0.25 [−1.46, 0.97]); the page states both.
4. Both billed comparisons, for datasets like the past and for wavier ones, in one table. Measured bill: 3.7 tries.
5. The yardstick, once, in section 1.
6. The guarantee with its four conditions in the order asked for; 26% by my own count, with its definition.
7. "We made" stands at the result, in the caption and under the drawing. The straight datasets are reported.
8. Interval over 17 sources, 17 dots, no best method, no gain claimed for the single default.
9. Final numbers from groups 41 to 44. "The same sources, only the splits are new." Ten nearest, 10% and 1.2 are said to come from other datasets.
10. Past sizes with the warning.
11. RGPE and ranks to bell scores: one sentence.
12. Both papers read at the original.

### Expectations that failed

Three of the lines set beforehand were not met (see `research.md`). Two are told in section 7 and in the provenance, the third in section 5. The coordinator's sentence "equal at home, better abroad" therefore does not stand; the page says "level at home, quicker off a wrong track here, and not a winner across the board". The look at the second try came after the results and is marked so.

### Computing

About 16 of the 20.4 processor minutes allowed: tables 786 s, report about 120 s, small programs under 60 s.

### Checks

- `check_claims.py` with the text of the built page: no fault. It compares the three labs with the Python programs (all averages, both list orders, every try count of the four Mondays), the page data with `results.json`, the saved output of three quick programs with a new run, each measured number written into a sentence, the practice sums, words to avoid, answers of the practice in the body, and every link target.
- `test_automl_meta.py`: all checks passed (library default equals `SVC()` on the same rows; the 63% statement on 200 random tables; one update by hand; sizes of the logbooks).
- `check_page.mjs` at 390, 768 and 1280 px, root 16 and 32 px: no overflow, no label outside or on another, no scrolling equation, no console error; every lab fits one screen (844 px) in every state tried. After three later changes of wording only 390 and 1280 px with root 16 were repeated.
- Looked at: all drawings and opening labs at 390 px (root 16), and the whole page at 390 px up to the closing table. Root 32 pictures were looked at before the last lab changes, then checked by script only.
- `npm run check:content` and `npm run check:repository`: passed. The full site build was not run (one-lesson build only).

### For the reviewer to look at

- Section 7 is the longest; is the correction plain enough for a first reader?
- In the second small logbook (section 4) the settings are called A to D and one of them C, next to the dial C. A remark stands in section 3.
- Real questions: rows are split at random, also in time series; and where one person fills several rows (modechoice, randhie); the page says so.
- `real_questions.py` and parts of the other programs are written densely.
- Drawings of the labs' twelve settings and four Mondays are the first ones of each group, not chosen; that the lab opens on the second wavier one is a choice.

### Not done

auto-sklearn, AutoGluon and Optuna were not run. The AutoGluon release notes were read through a page reader. The topic note, the ledger, the registry and `sm-terms.md` were not edited.

LESSON READY


## Closure (round 1, 26 December 2026, independent reviewer)

**Verdict: NOT ACCEPTED. Eight blocking defects, all repairable without new logbooks.** The tables, intervals, hand sums, guarantee and quotations are right, with one exception (B7). The faults lie in what section 7, its lab and the advice make of the numbers.

### Blocking

**B1. The tries lab uses another covering list than section 7.** `make_results.py` builds the orders of all four Mondays from 128 datasets (`fold != 4`). The table, the drawing and the text of section 7 use all 160 for the wavier datasets. The page says just above the lab that the third setting of the list has a gamma of 3; in the lab the third try has gamma 0.01 and gamma 3.2 comes fourth. With the list of section 7 the two examples change:

| Wavier Monday, points after 1, 2, 3, 4 tries | lab now (128) | list and past table of section 7 (160) |
|---|---|---|
| 2 (opening), covering list | 17.9, 10.5, 10.5, **10.5** | 17.9, 17.9, 2.6, **2.6** |
| 2, past table | 17.9, 4.5, 0.0, 0.0 | 17.9, 4.5, 0.0, 0.0 |
| 1, covering list | 4.1, 4.1, 4.1, **4.1** | 4.1, 4.1, 0.0, **0.0** |
| 1, past table | 4.1, 4.1, 4.1, 4.1 | 4.1, 4.1, 4.1, 3.7 |

So the opening gap of 10.5 points is 2.6 with the list the reader has just studied, and on the other wavier Monday the list wins by 3.7. *Fix:* build the two wavier Mondays from all 160 datasets; rewrite "10.5 points", the paragraph after the lab and the checks in `check_claims.py`. Say that you chose which Monday the lab opens on.

**B2. The advice after bad first tries goes further than the results.** Section 7 (last paragraph), section 9 step 4, the closing table (row 3) and the solution of practice 7 ("do not simply go down the list", with two of four tries left) tell the reader to leave the list. No switching rule was scored. I scored one on the saved logbooks: first k settings of the list, then either the rest of the list or the past table. Past table minus list, points:

| When | at 3 tries | at 4 | at 8 |
|---|---|---|---|
| wavier, first try over 1.96 spreads (16 datasets) | −0.14 [−2.02, 1.74] | −0.79 [−2.61, 1.04] | −1.80 [−3.52, −0.09] |
| wavier, first two tries both over 1 spread (43) | 0.81 [−0.35, 1.98] | −0.95 [−1.98, 0.09] | −1.47 [−2.65, −0.29] |
| like the past, first two tries both over 1 spread (23) | 0.25 [−0.86, 1.35] | 0.21 [−0.49, 0.91] | 0.43 [−0.51, 1.38] |

Within four tries leaving the list is not settled as better; the third setting of the list is what repairs the wavier datasets (11.4 to 3.3 points). It pays only by about eight tries. On the straight datasets, where the distance warning fired on 64%, the plain list was at 1.6 after two and four tries and the search from scratch at 4.6 and 3.8: "or a plain search" is bad advice there. *Fix:* limit the advice in all four places (switch if there is time for about eight tries; up to four, list and past table were level), say that the rule itself was not tested or print a test marked as made after the results, and say that the distance warning alone is no reason to drop the list.

**B3. "Quicker off a wrong track here" is too strong and not marked everywhere.** Section 7 marks it; the closing table ("left the wrong track one try earlier") does not. The page gives neither the numbers after three tries (list 3.3, past table 4.1; 0.79 [−0.21, 1.80]) nor the fact that all 50 datasets share one logbook, so one single list. That list decides the finding. List after two tries with each fifth of the past left out: 11.4, 12.0, 7.1, 5.1, 7.5; past table 5.6, 5.8, 5.2, 5.1, 5.6. In one of five the lead is zero. *Fix:* mark the row in the closing table; say in section 7 that it lasted one try, give the third-try numbers, and say that it is one logbook and another list can have the local setting second. As a headline: "level after three and four tries, better after eight".

**B4. The third failed line is not told as one.** The plan required the list to beat random picks among the 12 best (interval below 0). Section 5 says only that it "is not settled". *Fix:* one sentence in section 5 that this was expected beforehand and did not come out, with the development number (−0.31 [−0.59, −0.02]) beside −0.29 [−0.61, 0.03].

**B5. Raw scores of printed development numbers are missing.** "1.7 and 1.9 points" in section 7 rest on tables that lie only in the scratchpad: `dev_0_100.npz`, `dev_100_200.npz`, `wavy_0.npz` (copies in `devrun/tables`). The timings of the 12 datasets behind "3.7 tries" were not saved either. *Fix:* copy the development tables beside the others with the small program and output that give −1.65 [−2.45, −0.86], −1.93 [−2.73, −1.13] and the number of B4; save the timings per dataset.

**B6. Simple rivals are missing where the page concludes.** (a) The opening does not say that random picks among settings good on average were level with the list on data like the past and on real data, nor that a search from scratch has caught up by about sixteen tries. Readiness names neither. (b) Section 8 does not say that on real data four tries of the list (2.74) were no better than one try of the best single default (2.56; difference 0.18 [−0.97, 1.33]) or than the best singles in order (2.42). Section 9 step 3 and the closing table still recommend the list for four to eight tries without it. (c) The closing table says "covering adds little that is settled", but on the wavier datasets it added 6.4 points [5.1, 7.7]. *Fix:* one sentence each in opening, section 8 and Readiness; in row 2 give all three kinds of data.

**B7. AutoGluon.** "The default of its two best presets since version 1.0" is out of date: the current documentation (1.6.1) lists `extreme` and `noncommercial`, with tabular foundation models, above `best`. The 1.0 notes do support `best_quality` and `high_quality`. *Fix:* name the two presets and the version, and drop "two best".

**B8. RealDotsFigure: the zero line runs through row names.** Through three of four at 390 and 768 px and at 1280 px with root 32; through "minus random among the best 12" at 1280 px with root 16. *Fix:* interrupt the line at the names.

### Minor

1. Lab: "the first two of each kind" is not right for the usual Mondays; they are datasets 4 and 9, the first two of the last fifth.
2. Section 4: settings called C beside the dial C. The remark stands in section 3 only, and A, B, C return in section 6. Other letters would remove the problem.
3. `real_questions.py` is too dense for a learner (one-letter names, several statements in a line). Reformat it and check that `tasks()` returns identical arrays.
4. The billed look on real data was computed and is not on the page: 0.07 [−0.79, 0.94] for look plus four against eight. The closing row says only "not on ordinary ones".
5. "Look not billed" stands in a table before the bill is explained.
6. The drawings with lines: library default, best single default and random choice are three dotted lines; the first two differ from the third only by shade.
7. OneTryFigure: the upward axis has no name.
8. "Random among the best 12" in the drawing, "12 best on average" in the text.
9. The page does not say that the AutoGluon notes were read through a page reader, nor that the five logbooks share rows (the provenance page does say the second).
10. The random row of the real table carries noise of up to 0.3 points at one try; use the exact expectation or more draws.
11. `check_claims.py` compares the lab only with its own recipe; it did not see B1.

### Design review: the twelve changes

1 on the page, but not in opening, section 8 and Readiness (B6). 2, 3, 5, 6, 7, 8, 10, 11, 12 on the page. 4 on the page for both made-up kinds. 9 on the page; the raw development tables are missing (B5).

### What I checked

- **Own code on the raw logbooks** (`scratchpad/closure/automl/`: `rev.py`, `a.py`, `b.py`, `c.py`, `d.py`, `e.py`, `f.py`, `r.py`): greedy list, best single, update and expected gain, smooth double, cheap look; random arms by exact expectation. The arms without chance agree to two digits. Arms with chance agree within 0.1 points, except on real data: one random try is 8.2 exactly and 8.5 on the page, two are 4.9 and 5.0 (200 draws leave that much noise). Printed intervals that I recomputed agree within 0.07. Search from scratch and the sizes table were not rewritten, only rerun.
- **Rerun** of `compare_starts.py` in a copy: output and `results.json` identical.
- **Hand tables**, update, practices 1 to 3 and 6, the 26% (mine 26.5%), 3% / 32% / 0%, leave one source out (0.70 to 1.05 with exact random; the page's 0.70 to 1.03 follows from 200 draws).
- **Units.** Datasets have their own seeds, no row occurs twice; the interval over datasets holds for the given logbooks. Sources: 17 values. No exam source or its splits in the past table. The 72 settings were fixed beforehand and are the same in past and exam.
- **One run.** File times agree with one report run (03:31); between the trial run and the final one the report program changed only in a type conversion and an index. Files cannot prove more.
- **"Leaves the neighbourhood after a bad result"** holds: the second try has a gamma of 3 or more in 0 of 86 usual datasets whose first try was better than average, and in all with a first try over one spread worse.
- **Sources** in the author's paper texts: Feurer 2015, Auto-sklearn 2.0 (5.98, 5.29, 3.70; 39; 208; reasons), Pfisterer, Gijsbers. AutoGluon notes and current documentation through a page reader.
- **Browser**, build of 05:19, all sources older: 390, 768 and 1280 px, each at root 16 and 32. 114 lab states each, readouts against my own calculation: no difference. No overflow, no label on another, no console error, every lab within one screen.
- **Practices** solved: 1 to 6 right, no answer in body, outputs, labs or labels. 7 see B2.
- **Files:** 35 hashes agree; braces of the style file balanced; `check_claims.py` without the page text: no fault.
- **Reading.** One story, answer plain and unmarked. Section 7 is heavy; B1 to B3 would shorten it. I would have stopped at the paragraph after the lab, because lab and text show different lists.

### Not checked

Salinas, RGPE, Wang, Probst, HPO-B and the landmarking paper were not read again. No logbook was made anew. The cost timing was not repeated. No screen reader was used.

## Corrections (26 December 2026, author)

All eight blocking points and all eleven minor ones are done. No logbook was made anew. I disagree with none of them.

**B1.** `make_results.py` builds the two wavier Mondays from all 160 datasets. Opening Monday: list 17.9, 17.9, 2.6, 2.6; past table 17.9, 4.5, 0.0, 0.0. The lab opens at two tries. Lead sentence and the paragraph after the lab are new: on the other wavier Monday the list wins by 3.7. The page says that we chose the opening Monday. `check_claims.py` compares the lab with the list printed for section 7 in `afterwards.stdout.txt`, and checks that its third setting has a gamma of 3.
**B2.** Own test in `afterwards.py`, marked on the page as made after the results, with a small table in section 7. My numbers agree with the reviewer's; for "first two tries over one spread" I count 42 datasets, not 43, and get 0.83, -0.93 [-1.99, 0.14], -1.47 [-2.68, -0.26]. Advice limited in section 7, section 9 step 4, closing table row 3 and practice 7: leave the list only with time for about eight tries, with three or four finish it, distance alone is no reason, no plain search.
**B3.** Section 7 gives the third-try numbers, that the lead lasts one try, and what it hangs on (each fifth of the logbook left out: list 5.1 to 12.0, past table 5.1 to 5.8). Headline "level after three and four tries, better after eight". The closing row says that it was looked at only after the results.
**B4.** Section 5 calls the missed expectation a miss. The trial number printed is 0.30 [0.01, 0.58], from the program now shipped; the plan had 0.31 [0.02, 0.59] with other random draws.
**B5.** Tables `trial-like` and `trial-wavy`, program `trial_runs.py` and its output. The look was timed again, every dataset saved: median 4.0 tries (2.0 to 5.1), in place of 3.7. The provenance page says that the single values of the first timing were not saved.
**B6.** Opening, section 5, section 8 (2.74 against 2.56 and 2.42), section 9 step 3, closing row 2 with all three kinds of data, Readiness.
**B7.** Release notes 1.0.0 and the documentation of 1.6.1 opened directly. The page names `best_quality`, `high_quality`, version 1.0 and the date, and says that two newer presets stand above them.
**B8.** The zero line is drawn only beside the dots and the interval of each row.

**Minor.** 1 wording. 2 settings are now P, Q, R, T, U in sections 3, 4 and 6, both labs, drawing, program and practice 6. 3 `real_questions.py` rewritten; `tasks()` returns identical arrays for all 41 questions, and one question scored anew equals the saved table. 4 in section 8 and closing row 4. 5 explained before the table. 6 the two defaults are thin solid lines with a square and a cross. 7 both axes named. 8 same words in drawing and text. 9 the shared rows are named in section 5; the page reader no longer applies. 10 exact mean over all orders on real data (`exact_random`, tested); `compare_starts.py` ran a second time for it, and only the lines with random settings on real data changed: -0.85 [-1.52, -0.18]. 11 see B1.

**Checks after the corrections.** Build of the one lesson; layout at 390, 768 and 1280 px, each at root 16 and 32, all lab states: no overflow, no label on another, every lab within one screen, no console error. The same six again with every font delayed by 6 seconds (`LATE_FONTS=1` in `check_page.mjs`): same number of tables and cards, no fault. `check_claims.py` with the page text: no fault. `test_automl_meta.py`, `check:content` and `check:repository` pass. The changed drawings were looked at in pictures at 390 px, root 16.

## Closure recheck (round 2, 26 December 2026)

**ACCEPT.** All eight blocking points of round 1 are repaired and no regression was found. Page checked at `http://localhost:7655/learn/topic/automl-as-meta-learning`, build started 07:18:09. No file of this topic is newer than that, and all 39 hashes of the ledger row match.

**B1, tries lab.** Own calculation from all 160 datasets gives the printed values: opening Monday, list 17.9, 17.9, 2.6, 2.6 and past table 17.9, 4.5, 0.0, 0.0; other wavier Monday, list 0.0 and past table 3.7 after four tries. The lab opens at two tries with 17.9, and the text around it agrees and says that the Monday was chosen.

**B2, the advice.** Own calculation gives 0.83 [-0.36, 2.03], -0.93 [-1.99, 0.14], -1.47 [-2.68, -0.26]. The 42 against my 43: the page divides by n-1 in the spread, I had divided by n. One dataset lies at 1.0005 spreads with my version and just under 1 with theirs. The conclusion is the same either way. Section 7, section 9 step 4, closing row 3 and practice 7 now give the same limited advice, and the test is marked as made after the results.

**B3, third try.** Difference 0.79 [-0.21, 1.80], recomputed. "This lead lasts one try", the dependence on one logbook, the headline and the closing row are consistent.

**B4, missed expectations.** From the shipped tables, by own code: 0.30 [0.02, 0.58] with the exact mean over random picks (page [0.01, 0.58] from draws), 1.65 [0.86, 2.45] and 1.93 [1.13, 2.73] with a logbook of 160. Section 5 calls it a miss and puts both numbers side by side. That the plan had 0.31 from other draws is in the provenance page, which is enough.

**B5, raw scores.** The shipped `trial-like` cross-validation table equals the author's development tables cell by cell; none of its datasets is in the logbook. `trial_runs.py`, `afterwards.py`, `hand_tables.py`, `practice_list.py`, `test_automl_meta.py` and `compare_starts.py` were run again on a copy: every output is identical to the stored one. The stored timings give 4.0 tries (2.0 to 5.1).

**B6, simple rivals.** Named in the opening, section 5, section 8, section 9 step 3, closing row 2 and Readiness.

**B7, AutoGluon.** The official documentation page, read again today, shows version 1.6.1 with `extreme` and `noncommercial` above `best`. The 1.0 release notes were read in round 1 and support the sentence about the two presets.

**B8 and the settings.** The zero line crosses no label. No setting called A to E is left in the page, labs, screen-reader labels, programs or outputs.

**Exact random row.** 8.21, 4.87, 3.59, 3.15, 2.94 and list minus random -0.85 [-1.52, -0.18], 14 of 17, 0.70 to 1.05 with one source left out: equal to my values of round 1. No sentence with an old number is left. `real_questions.tasks()` returns the same arrays as before the rewrite, for all 41 questions.

**Browser.** 390, 768 and 1280 px, each at root 16 and 32: 114 lab states per pass against own values, none wrong; no overflow, no line through a label, no console error. Drawings looked at for 768/16, 1280/16, 390/32, 768/32 and 1280/32: in order. No answer to a practice task was found before the practice section. `check_claims.py`: no fault.

**Minor, optional.**
1. Tries lab, opening Monday: the past table is on the best setting after three tries but 1.8 points above it after eight, because a later try has a lower cross-validated error. A reader who moves the slider to the end may take it for a fault. One sentence would explain it.
2. Section 8 and closing row 2: random picks among the 12 best on real data still come from draws (0.21 [-0.78, 1.21]; exact 0.21 [-0.77, 1.19]). Likewise the library default followed by random ones (-0.82 [-1.64, 0.00]; exact -0.79 [-1.60, 0.01]). No conclusion changes.
3. Section 7 and the solution of practice 7 use nearly the same sentence on what the next settings of the list are for. The task is open, so this gives little away.

**Not checked.** The logbooks were not filled again and the timing was not run again. Late fonts and the papers cited were not repeated in this round. The 1.0 release notes were not opened a second time.


## After round 2 (editor)

Minor 1 is done: section 7 now says why the past table slips back to 1.8 points with eight tries on the opening Monday. Minors 2 (two rivals on real data use random draws; no conclusion changes) and 3 (section 7 and practice 7 use nearly the same sentence; the task is open) are left as they are.
