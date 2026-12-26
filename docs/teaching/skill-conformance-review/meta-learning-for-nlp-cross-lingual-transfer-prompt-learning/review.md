# Meta-Learning for NLP (Cross-Lingual Transfer, Prompt Learning): review record

## Author record (26 December 2026; stage 2, author who took over after the app restart)

Not an independent review. The design (stage 1), its independent design review, the frozen plan (section 19) and the finals against the success lines (section 20) are in `research.md`.

**What was on disk when I took over.** Every final world (4501 to 4508), both controls ("one style only", "false friends removed", three worlds each), the analysis and its output, the programs and runs copied into `public/learn-code/nlp-meta/`, the results file, the page, its drawings and labs, and `make_results.py` and `check_page.mjs`. One browser run at 390 px had found three layout faults. Nothing was run twice: `check_claims.py` reproduces `runs/results.json` and `analyse.stdout.txt` exactly from the saved runs.

**Scope.** Lesson `meta-learning-for-nlp-cross-lingual-transfer-prompt-learning` (row M45), page `src/learn/data/topics/nlp-meta.jsx`, drawings and labs in `src/learn/components/lesson-labs/nlp-meta-reading-flow/`, results in `src/learn/data/nlp-meta-results.js` (written by `make_results.py`), programs and saved runs in `public/learn-code/nlp-meta/`. Already registered in `src/learn/data/lesson-manifest.json` before I took over. No other lesson, ledger, registry or shared component was edited by me. No commit.

**What I changed.**
- Page: the opening now states the set-N result (table from all past behind the best trained reader with no bag, level at 2, ahead from 5) and that practising's lead is already there at zero bags; section 3 names the top rung and its limit; section 5 names the top rung's limit and qualifies "ahead at every number of bags" (against the arm chosen on tuning worlds; at 100 bags the close-writing table is level with it, +.0002, interval −.0002 to +.0005); section 5 says the three plans with rate .0003 are the same readers at both settings; a closing table "The answer, in one table" in section 8 with every comparison, the simple rival or limit beside each row; practice 4's numbers changed because two of its answers (0.013, 0.033) also occur as measured differences before the practice section.
- Labs (further changes for the window-height rule are under the browser sizes below): Lab A's value labels move right of the guessing line when it would cross them; Lab B's footnote shortened and the drawing made 8 px taller (it ran outside the drawing); its readout now says the trained readers shown do not use the unsorted notes; Lab C's last x-axis label moved inside the drawing.
- Shipped files: process words removed from `first_check.py`, `shops.py` and `data-provenance.md`; the computing line in `data-provenance.md` gives the sum.
- New: `check_claims.py`, `make_ledger_row.py`, `ledger-row-proposal.json`, this file, sections 20 and 21 of `research.md`.

**Rulings applied (coordinator's M45 section).** Controls run and printed with three-world intervals; code-length run and E5's trained rotation dropped and said so; S3 "practising leads, settled, already at zero bags", beside the Transfer vs. Meta-Learning line with no reason offered, set N at the common setting not settled; S4 "the code adapts almost nothing", random ways as good as code each on set B; S2 as ruled; S6 "sorted tradition bags matter, the first reading did not hold"; the top rung (.999) and its limit (.238 on scrambled shops) in the opening, sections 3, 5, 6, 8, the closing table and Readiness; "widened three times"; 552 MB in the provenance; "code" (z_i) throughout, "soft prompt" only for the published method.

**Computing.** About 27.3 of 32 processor minutes (ask line 30): 21.9 before the finals (section 19), finals 267.5 s, controls 42.8 s, analysis and checks a few seconds each. Peak memory 552 MB (world 4501), 177 to 257 MB elsewhere. All numeric jobs through `small.sh`, one thread.

**Checks and how to repeat them** (repository root; PLAYWRIGHT_PACKAGE = folder of that package)

| Check | Command | Result |
|---|---|---|
| claims | `python -B docs/teaching/skill-conformance-review/meta-learning-for-nlp-cross-lingual-transfer-prompt-learning/check_claims.py [page-text.txt]` | 99 checks, all passed on the final page text: results.json and analyse.stdout.txt reproduced from the saved runs, the data file equal to make_results.py, 22 rows of paired differences recomputed from the final worlds (gap below 1e-6), every verdict word against the unrounded interval, hand calculations, practice solutions, published arithmetic, computing and memory, forbidden words in 32 shipped files, practice-answer leaks, and all 194 three-decimal numbers of the rendered page |
| layout, labs, keyboard, page text and links | `node check_page.mjs http://localhost:7688 <width> <16/32> <folder> [text]`, one size a call through the browser queue | see below |
| links | every `/learn/topic/` link of the rendered page against `src/learn/data/generated/navigation.js` by node import | 15 ids, all present |
| content | `npm run check:content` | passed |
| repository | `node scripts/verify-repository-files.mjs` | passed |
| comma text in JSX | `node scripts/find-jsx-comma-text.mjs` on the page and three component files | nothing found |

`check_claims.py` can fail and did: on its first runs it failed on a tolerance, on "the self-labelled table is highest at every K" (false at K = 100, which led to the qualified sentence above), on "prompt" in JSX attributes, and on the two practice answers that collided with measured numbers.

Browser sizes on the last build (Edge through Playwright, real default font size in a persistent profile, one size a call through the queue): 390, 768 and 1280 wide, each with 16 and 32 px. At every size: page as wide as the window; no label under 12 px, outside its drawing, on another label or crossed by a stroke, in the 5 drawings and in 46 lab states (Lab A every new shop; Lab B every number of bags for both kinds of shop; Lab C every corner of its three settings for both kinds); no equation box scrolls; canvas, controls and readout of each lab fit one window; slider by arrow, End and Home, choice by Enter; no lab control outside the tab order. Page errors: none, except one failed web-font request at 390/32 and 768/32 while the network was down. Faults found and fixed on the way: Lab B's footnote ran outside its drawing (390); Lab C's last axis label ran outside (390); a value label in Lab A was crossed by the guessing line (390); all three labs were taller than the window at 390 and 768 with 32 px text (readouts shortened, choice labels shortened to "known style" and "own style", lab text capped at 18 px through a new `cap` setting of the lesson's own Canvas); in Lab B a row name touched the value below it at 768/32 (rows 24 units apart). I looked at screenshots of all five drawings and of the labs at 390/32 and at Lab B at 768/32.

**Leak checks.** Practice answers 125, 4,500, 0.019, 0.137, 0.066, 0.040, 1.575, +0.29, +0.07 searched in the rendered text before section 9 and in drawing labels by `check_claims.py`.

**Known limits, for the reviewer.**
- Controls on three worlds only (as frozen); they can only show large effects, and the page says so.
- The X-MAML averages 66.31 and 69.87 are means of a printed row read from a page image; the fifteen values are not on disk, so `check_claims.py` checks only the differences to the baselines.
- Page images of the five papers were rendered in stage 1 by an author who is gone; route not recorded; content checked against the official Anthology pages (ledger, research.md section 14 and section 18). Not reopened by me.
- Practice 1, 3, 5 and 6 solutions were not run on data; the page says so in each.
- The "stray TeX words" line of `check_page.mjs` reads the KaTeX annotation and is noise; the visible page text has no TeX words.
- Wanted inbound links (shared files, not edited): Multilingual & Cross-Lingual NLP, Transfer Learning vs. Meta-Learning, Foundation Models as Few-Shot Learners (research.md section 13).

## Closure (round 1)

Independent closure reviewer, 26 December 2026, 18:31 to 19:20 IST. Review copy http://localhost:7735 (build started 18:31:55). Every topic source is older than the build start: page 16:28:59, labs and shared component 17:58:04, figures 15:27, CSS 15:23, results file 15:33, bundle 16:23 at the latest. Nothing but this section was edited.

**Verdict: NOT ACCEPTED. Two blocking defects (B1, B2), then minors.**

### Blocking

**B1. A simple rival beats every trained reader everywhere, and the page never says so.** I recomputed it from the saved runs. Ridge on words, all past pooled and refitted, minus the best trained reader fixed on the tuning worlds is settled ahead at all seven K in both sets: set B +.014 to +.032 (8 of 8 worlds positive at every K), set N +.008 to +.020 (7 or 8 of 8). Against the best trained reader chosen on the finals it is still +.008 to +.027 on B and +.008 to +.020 on N, each settled. The page only compares ridge with the counted table. Section 5's third bullet implies the result ("+0.012 … where the best trained reader's is +0.026") but does not state it. The opening even says that for a style of its own "the table … is behind the best trained reader with no sorted bag", while the closed-form ridge is ahead of that trained reader there (+.009, interval +.003 to +.014). Under the shared rule (simple rivals unsoftened in the opening, each comparing section, the answer, the closing table and Readiness) this blocks.
Fix: add a `ridgeMinusNet` row to `analyse.py` / results (ridge minus `best_network[K]`, both sets), a verdict line in `check_claims.py`, and these sentences, built from the data:
- Opening, end of item 3: "And a plain rival beats every trained reader of either plan: ridge on words from all past, the same reader without its squeeze of 16 numbers per word, solved in one step, is ahead of the best trained reader at all seven numbers of sorted bags for both kinds of shop ({span('ridgeMinusNet','B',K)} and {span('ridgeMinusNet','N',K)}, each settled)."
- Section 5, after the third bullet: "Ridge on words is also ahead of the best trained reader at every number of bags for these shops ({span('ridgeMinusNet','B',K)}, each settled): the squeeze costs more than practising gains."
- Section 6, second bullet, after "We did not test why.": "Ridge on words stays ahead of the best trained reader at every number of bags here too ({span('ridgeMinusNet','N',K)}, each settled)."
- Closing table, new row: ['Ridge on words (all past) minus the best trained reader', 'Ahead at all seven (…)', 'Ahead at all seven (…)', 'The trained plans lose to the same reader without the squeeze, solved exactly'].
- Readiness, after "…behind the best trained reader with no bag for a style of its own": "; ridge on words, solved in one step, ahead of every trained reader at every number of bags in both kinds of shop".

**B2. Practice 4's answers occur in lab states and in the linked programme output.** Practice 4 asks for 0.019, 0.137, 0.066 and 0.040. Lab A shows "0.040" (shops 2 and 4, Anchor 0.70 and Cedar 0.53: readout and canvas label) and "0.066" (shop 6, Cedar 0.92: canvas label). `analyse.stdout.txt`, linked from the page, prints +0.040 (eight times, e.g. line 61) and +0.019. The author's leak check searched only the page text before section 9 and the drawings' aria labels. It did not search lab states after a click or the programme outputs. The same coincidence led to the earlier change of practice 4. The bar treats it as a leak.
Fix: give practice 4 new numbers again, for example past shares 0.07 and 0.03, 6 tickets with 25 words on the cold counter (none "plain") and 15 on the grill (3 "plain"), worth 9 and 110. Check all four answers, rounded to three decimals, against the rendered text, all 110 lab states (Lab A ×6; Lab B ×7 ×2 kinds; Lab C 5×3×3 ×2 kinds), every aria label, and every `*.stdout.txt` and `data-provenance.md` in the bundle. Extend `check_claims.py` to search them (`analyse.stdout.txt`, `by_hand.stdout.txt`, and a lab-state dump written by `check_page.mjs`).

### Minors (exact replacement text)

1. Section 5 FlowCheck: "Here the first row equals the fitted code to the third digit" is not what the tables show (code each .933 looked up, .934 fitted at 5 bags; practise code .941 at 0 bags, .943 at 5). Replace with: "Here the code left where it starts is within 0.001 of the fitted code on average (not settled), and the second does as well for shops with a known style."
2. Section 6, third bullet: "point in opposite directions ({…})" becomes "point in opposite directions, each settled: {gapOf('practiseLayerOwn','N',20)} at own best rates and {gapOf('practiseLayerCommon','N',20)} at the common rate." (−.013, interval −.022 to −.004; +.024, interval +.015 to +.033.)
3. First use of an interval (section 3, "the difference is …"): add "(mean over the eight worlds with its 95% t interval; we call a difference settled only when that interval excludes 0)". At present the term is first explained in section 8, and "settled" stands in the opening.
4. "Ridge on words" first appears in the section 5 table and Lab B before it is explained (third bullet below them). Add after "Only two readers on this page share nothing…" in section 4: "Ridge on words is the plain linear rival: one weight per written word and destination, fitted to all past books in one solve and refitted with a pull on the new shop's bags."
5. Practice 2 solution: "read better from 5 bags on" holds only for a style of its own (for a known style the table is ahead of the code at every K). Replace with "read better from 5 bags on for a style of its own, and at every number of bags for a known style."
6. Lab A: the "closest by standing together" diamond touches the end of the row label ("A1 s1◆", "C2 s1◆") at 390/32, 768/32 and 1280/32 (screenshots `t390/390-32-labA-open.png`, `s768/768-32-labA-5.png`). Move the marks clear, e.g. `x0 = 58` and marks at `x0 - 5` and `x0 - 12`, or put the marks after the value label.
7. Lab C and its readout print "2000 bags" / "2000 past bags"; the page writes 2,000. Format with a thousands separator.
8. `data-provenance.md`: "after the settings were frozen (26 December 2026, 14:58)" disagrees with `research.md` (15:00) and with `fit_settings_FROZEN.json` (15:00:12). Write 15:00. Also: "opened once" does not hold for world 4501. Reader files of 4501 were written at 15:00:28 to 15:00:44 by a run that left no result. The saved run (stdout "readers 0.2 s") loaded them and finished at 15:01:44, and the program was changed at 15:02:11. Say so, and add that run's processor time (not in the 27.3) as an estimate. It stays under the ask line of 30.
9. `data-provenance.md`, "Left at an end": add the ends the choosers printed but the file omits: practise code, code fitted at K = 100 (pull .0001, gain .00007); self-labelled table rounds 10 at K = 20 (gain .00007) and 1 at K = 100 (tie); counted tables at K = 0 with smoothing 3 (only the ratio to n_0 matters, reached inside the lists).
10. Sources ledger: I opened all five papers once each as the official ACL Anthology PDFs (aclanthology.org/2020.emnlp-main.368.pdf, 2020.emnlp-main.363.pdf, 2021.emnlp-main.243.pdf, 2022.coling-1.287.pdf, P19-1301.pdf) and read the cited pages as text and as page images. Every quoted figure matches. The means of the two printed X-MAML AVG rows are 66.314 and 69.867, so 66.31 and 69.87 hold. The ledger can now name the route instead of "route not recorded". One note: X-MAML says "2.5k instances" for the few-shot development set (p. 4552, left column) and "2k development examples" in the right column. The page's "2,500" follows the first; "about 2,000 to 2,500" would be safer.
11. Optional: MetaPrompting's Table 1 also lists its rivals (for example ContrastNet 71.84 / 81.85, ridge regression 52.93 / 74.13 on average). One clause naming the best of them would follow the batch note "give the paper's own rivals beside its method".
12. `check_page.mjs` never visits the "own style" states of Labs B and C: `hasText: 'own style'` also matches "known style", and `.first()` takes that button. Its "46 lab states" therefore repeat the known-style states. Use an exact match (`filter({ hasText: /^own style$/ })`) and assert `aria-pressed`. I swept the own-style states myself (below). They are clean.

### What holds (checked by me)

- **Recomputation** (own program, `closure/nlpmeta/recompute.py`, independent of `analyse.py`; t with 7 df). S1: self-labelled .9993 (B) and .9992 (N) at K = 0, best possible .9997; ahead of every arm without notes at all K in both sets, except B at K = 100 against the close-writing table: +.0002 (−.0002 to +.0005), 3 of 8 positive, level as the page says. Scrambled shops .238. S2: B ahead of the tuning-fixed best reader +.026 to +.050 and of ridge +.004 to +.024, all settled; N −.047 (−.061 to −.034) at 0, −.001 at 2 (level), ahead from 5; behind ridge at 0 and 2. S3: practise code +.007 to +.011, all settled, both sets, present at K = 0; layer: B own best settled to 10 and not from 20, common settled to 20; N common not settled at 0 to 10. S4: practised-code reader .941 to .945 (B); layer minus code level to 20, ahead from 50; ceiling rule met on N (gain .0022, layer +.039 settled); random ways settled ahead of code each at 0, 2 and 100 on B, otherwise level; on N code each ahead at all K. S6: notes +.036 and +.129; past bags +.229, +.149, +.055, each settled; the page says the stage-1 reading did not hold. Controls: one style +.005/+.015/+.006 at K = 0 (−.004 to +.021) and so on, no false friends +.003/+.020/+.008. Not settled, with "three worlds can only show a large effect" and "of the same size as with three styles" stated. Every printed comparison I checked equals the saved runs.
- **Freezing:** `fit_settings_FROZEN.json` 15:00:12 is earlier than every final file (first reader file of 4501 at 15:00:28; final_4501.json at 15:01:44; 4508 at 15:11:15). The page states the three widenings of the rate list; the training search table shows no best value at an end.
- **"Code"** (z_i) throughout; "soft prompt" only for the published method; "not prompt tuning of a language model" in section 4 and under the main table. The dropped runs are named at the end of section 5 and in the provenance.
- **check_claims.py:** 99 checks pass on the rendered text (1280/16). It can fail: with one practice answer put in the opening it exits 1. `analyse.stdout.txt` and `results.json` reproduce. Ledger: all 94 SHA-256 hashes recomputed and equal, with no bundle file missing from the ledger.
- **Shipped files:** no local paths, user names or process words (grep over the page, labs, results file and bundle); "frozen" occurs only for the frozen model and the frozen settings. 27.3 of 32 minutes and the 552 MB peak are stated in the provenance.
- **Browser** (Edge, real default font in a persistent profile, one size per call via browser.sh): 390/32, 768/32, 1280/32 and 1280/16. Page overflow 0, no console errors, no table or drawing scrolls sideways. All 110 lab states (Lab C full grid, both kinds; own-style states visited after fixing my selector), with no label hidden at its centre by another element of the lesson (elementFromPoint). The author's `check_page.mjs` at 1280/16 is clean in all its states. I looked at the five drawings and the labs at the ends of their controls at every size (`closure/nlpmeta/t390`, `s768`/`t768`, `s1280`/`t1280`, `s1280n`/`t1280n`). CSS braces balanced (46/46). `find-jsx-comma-text.mjs` on the four files finds nothing.
- **Practices** 1 to 6 recomputed (125, 4,500, 40; +0.07, +0.29; 0.019, 0.137, 0.066, 0.040; 1.575). Only B2's collisions were found.

### Not checked

M5's "0.029" was not traced to its results file. I did not rerun world 4501 with the shipped program, so the claim that the program change after 4501 affected memory only rests on the record. The 1280/16 pass is a look plus the scripts, without a separate control-distance measurement (the author's lab-span check passed there).

## Corrections (round 1)

Author, 26 December 2026, after the closure review. Each item as worded; no training run. Recomputation only: `analyse.py` once (0.4 processor seconds), `make_results.py`, `check_claims.py`. Processor time now about 27.3 minutes plus the estimated 20 s of the unfinished 4501 run (27.6 of 32).

- **B1.** New row S2c in `analyse.py` (ridge on words, all past pooled and refitted, minus the best trained reader fixed on the tuning worlds), exported as `ridgeMinusNet` by `make_results.py`; `analyse.stdout.txt`, `runs/results.json` and `src/learn/data/nlp-meta-results.js` regenerated. Set B +.013 to +.032, set N +.008 to +.020, settled at all seven K. The five given sentences are on the page (opening item 3, section 5 after the third bullet, section 6 second bullet, a new closing-table row, Readiness); the opening's set-N clause now names the table "behind the best trained reader" only as the table, with the ridge sentence beside it. `check_claims.py` recomputes the row from the final worlds and checks "ahead" at every K in both sets.
- **B2.** Practice 4 has new numbers (past shares 0.40 and 0.10; 25 cold-counter words without "plain", 15 grill words with 9; worth 10 and 150). Answers 0.114, 0.400, 0.343, 0.145. `check_page.mjs` now writes every lab state (110: readout and drawing label) to `lab-states-<size>.txt`; `check_claims.py` searches the page before section 9, the drawing labels, the lab-state dump and every `*.stdout.txt` and `data-provenance.md` of the bundle for all practice answers, and requires 110 states. None found.
- **Minor 1.** FlowCheck replaced as worded; `check_claims.py` checks it (code each at 5 bags minus at its start +.0006, interval −.0007 to +.0018).
- **Minor 2.** Section 6 third bullet as worded, both intervals printed; both verdicts checked.
- **Minor 3.** The interval and "settled" are explained at first use in section 3.
- **Minor 4.** Ridge on words is introduced in section 4.
- **Minor 5.** Practice 2's solution as worded.
- **Minor 6.** Lab A: `x0 = 58`, marks at `x0 - 5` and `x0 - 12`; clear of the row labels at 390/32 (screenshot looked at).
- **Minor 7.** Lab C labels, slider value, readout, drawing label and the section 7 table write 2,000; Lab C's grid moved right to make room.
- **Minor 8.** `data-provenance.md`: frozen 15:00; 4501 started twice, as the reviewer found, said in full; that run's processor time (about 20 s, estimated) not in the 27.3 minutes, stated.
- **Minor 9.** All ends the choosers printed are listed in `data-provenance.md`.
- **Minor 10.** `research.md` section 22 records the route (official Anthology PDFs, read by the closure reviewer) and the X-MAML means; the page says "about 2,000 to 2,500 examples".
- **Minor 11.** Section 8 names ContrastNet (71.84 / 81.85), the strongest rival with a four-collection average in MetaPrompting's Table 1, read from the page image.
- **Minor 12.** `check_page.mjs` presses choices by exact text and fails if `aria-pressed` is not true; Lab C runs its full grid (5 × 3 × 3 per kind). The own-style states are now visited (e.g. 10 bags: best trained, no notes, 0.931).

**Checks on the corrected build (port 7688).** `check_claims.py` with the 1280/16 page text and lab dump: 105 checks, all passed. Browser, one call each through `browser.sh`: 1280/16 and 390/32, all 110 lab states, no layout fault, keyboard and tab order fine, no page error. `npm run check:content` passed; `find-jsx-comma-text.mjs` finds nothing. Server stopped by pid, `dist-nlpmeta` deleted, `ledger-row-proposal.json` regenerated.

## Closure recheck (round 2)

Closure reviewer, 26 December 2026, 19:25 to 19:45 IST. Review copy http://localhost:7735, build started 19:25:22. Every topic source is older: page 19:13:53, labs 19:13:45, results file 19:11:26, provenance 19:14:54. Scope: my round-1 items, regressions, and new text tested as new. Nothing but this section was edited.

**Verdict: ACCEPT.**

- **B1 closed.** The S2c row in `nlp-meta-results.js` (ridge on words minus the best trained reader fixed on tuning) equals my own recomputation to the last digit at every K. Set B: +.0137, +.0136, +.0140, +.0253, +.0323, +.0159, +.0127. Set N: +.0088 to +.0196. All settled. So the page's "+0.013 to +0.032" is right; my round-1 "+.014" lower end misread K = 100. The five sentences are on the page: opening item 3, section 5 after the third bullet, section 6 second bullet, the closing-table row and Readiness. The opening's set-N clause is now honest. It is about the table only ("the table counted from all past is behind the best trained reader … level at 2 and ahead from 5"), and the next sentence says that ridge on words beats every trained reader at all seven K in both kinds of shop.
- **B2 closed.** Practice 4 recomputed: worth 10 gives 4/35 = 0.114 and 10/25 = 0.400, pointing to the grill. Worth 150 gives 60/175 = 0.343 and 24/165 = 0.145, pointing to the cold counter. None of the four answers occurs in the rendered page before section 9, in the drawing labels, in my own 110-state sweep (390/32), in the author's 110-state dump, or in any `*.stdout.txt` or `data-provenance.md` of the bundle. The old values 0.040 and 0.066 still show in Lab A, but they are no longer practice answers.
- **Minors 1 to 12 closed.**
  - FlowCheck reworded.
  - Section 6: both 20-bag readings now carry their intervals and "each settled".
  - Interval and "settled" defined in section 3.
  - Ridge introduced in section 4.
  - Practice 2's solution reworded.
  - Lab A: marks clear of the row labels at 390/32 (looked at).
  - "2,000" in Lab C and in the table.
  - Provenance: 15:00; 4501 started twice, in full; the 20 s estimate is consistent with the reader files written over 16 s, giving 27.6 of 32.
  - All list ends listed.
  - Route recorded in `research.md`; "about 2,000 to 2,500".
  - ContrastNet 71.84 / 81.85 equals Table 1 of the Anthology PDF, which I read myself in round 1. It is the best four-collection average among the rivals, and both MetaPrompting rows are above it.
  - `check_page.mjs` presses by exact text (keyboard and tab order fine).
- **Checks.**
  - `check_claims.py` with the 390/32 page text and lab dump: 105 checks, all passed. With 0.343 planted in the opening it exits 1.
  - Ledger: 94 hashes recomputed, all equal; no bundle file missing.
  - No local paths, user names or process words in shipped files.
  - Browser, one call at 390/32 (author's `check_page.mjs` in text mode, then my sweep): page overflow 0, no page errors, 110 lab states with no new layout fault, no label hidden at its centre by an element of the lesson, own-style states reached.
- **Not checked this round:** 768 and 1280 widths (only the one call at 390/32 was allowed).
