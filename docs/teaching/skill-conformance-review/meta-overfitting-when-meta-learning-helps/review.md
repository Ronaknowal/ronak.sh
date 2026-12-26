# Meta-Overfitting & When Meta-Learning Helps

## Author record

26 December 2026. Design, sources, design review with its changes, the answers to it, the frozen plan, the second round of settings and the final results: `research.md`. The runs up to the finals were made by a first author; a second author scored the choice of form, wrote the page and made all checks below.

### What was built

- Page: `src/learn/data/topics/meta-overfit.jsx` (12 sections, 8 practice tasks)
- Drawings and labs: `src/learn/components/lesson-labs/meta-overfit-reading-flow/` (6 drawings, 3 labs)
- Lab model `src/learn/data/meta-overfit-model.js`; results `meta-overfit-results.js`, written by `make_results.py` here
- Programs, outputs, raw, tuning and side scores: `public/learn-code/meta-overfit/`
- Manifest line added with `manifest-add.py`

### Final results (worlds 601 to 612, 400 new scales each, typical miss in grams, 95% t interval over worlds)

| Line written down before the finals | Result | Verdict |
|---|---|---|
| 1 by heart: reader without care, 10 scales, look tells nothing | past 18.3, new 69.4, difference 51.1 ± 4.2; reaction -.01 and -.17 against .84 and .78 called for | shown |
| 2 too few: reader without the look, 10 against 200 scales | 33.7 against 22.7, 11.0 ± 1.4; reaction .77 and .51 of the trust called for | shown on the means; not settled against the mark of one half (world by world the stretch ratio is .53 ± .17) |
| 3 plain is enough: tuned reader, 200 scales, look tells everything | new minus past .23 ± .27; reaction .04 and .04; .67 ± .28 behind the plain network | shown |
| 4 held-out scales inside start and step, 10 scales | 24.2 against 26.4, -2.2 ± 1.6 | shown; imagined scales (22.8) and the plain pull (21.5) are better |
| 5 price of imagined scales as chosen for ten scales | 19.7 against 5.6, 14.1 ± .9 | shown |
| 6 no network beats look + trust by more than 1 g | shown in six of seven straight cells (rule ahead in five, network ahead by .17 ± .07 at (0, 200)); **not settled at (1, 10)**: .66 ± 1.11; **false for the straight rule in the curved cell**: network ahead by 5.31 ± .91, the rule with squares and products ahead of that network by 5.17 ± .97 | as stated |
| 7 advice, 100 worlds per cell | at most .45 g behind the best simple rule from 20 scales on; trust below .2 in no world where the look tells nothing; in 1%, 6%, 64%, 100% of worlds where it tells everything, with 10, 20, 40, 200 scales | shown in all four parts |

**Added after the finals: the choice of form** (`form.py`, the same 96 worlds, nothing trained, about 2 processor seconds). Each world picks the straight form or the form with squares by its held-out miss; a tie goes to the straight form.

| Cell | straight | squares | chosen | took squares | chosen minus the network of line 6 |
|---|---|---|---|---|---|
| 0, 10 | 22.16 | 22.21 | 22.30 | 6 of 12 | -.49 ± .99 |
| 0, 40 | 21.82 | 21.81 | 21.98 | 4 | +.20 ± .39 |
| 0, 200 | 21.79 | 21.84 | 21.83 | 3 | +.28 ± .14 |
| .5, 40 | 20.57 | 21.70 | 20.84 | 2 | +.58 ± .44 |
| 1, 10 | 21.02 | 22.44 | 21.21 | 1 | **+1.94 ± 1.16** |
| 1, 40 | 8.83 | 20.32 | 8.83 | 0 | -3.04 ± .94 |
| 1, 200 | 3.42 | 11.22 | 3.42 | 0 | -1.43 ± .34 |
| curved 1, 200 | 21.76 | 11.52 | 11.52 | 12 | -4.87 ± .77 |

The choice supports the closing: on average it is never more than .27 g behind the better form, and it is right in all 12 worlds wherever the forms differ by more than 2 g. It does not contradict the approved closing. It does sharpen one caveat: with settings chosen inside the world, the rule is behind the network in three cells, and at (1, 10) by more than 1 g. That comparison is uneven, because the network's settings come from two other worlds scored on true errors. The page says all of this in section 10, in the answer and in Readiness.

**Simple rivals.** The pull to the average and look + trust win or draw nearly everywhere. They stand in the opening paragraph and its drawing, in sections 2, 5, 6 (third reading), 7, 8 (table of cures), 9, 10, in the answer, the closing table and Readiness. The one cell where a network leads by more than 1 g, and the curved cell where a network beats the straight rule, stand in the opening, section 10, the closing table and Readiness.

### What the page discloses

- Line 6 not settled at (1, 10) and false for the straight rule in the curved cell; line 2 narrow (sections 5, 10, 12).
- Four ways to judge the settings, 23.2 / 43.5 / 74.6 / 98.1, with "new photos do not cure it, new scales do", and the reviewer's own sizes (section 8).
- The advice needs about 20 past scales; with ten the trust says nothing about the look (section 9).
- The simple rule is told that the look works along a straight line (table in section 10).
- Second round of settings, written down before the finals; eleven different settings for four arms and ten for start and step with held-out scales (section 10, provenance).
- Start and step begins at a sensible rule (26.6 g untrained); its tuned form at ten scales stopped after 10 steps (section 8).
- Imagined scales were drawn with the true spreads (section 8).
- Noise raised from 20 to 30 g after the first pilot, with the control at 20 g (section 12).
- The choice of form was scored after the finals (section 10).
- The lab's list of ten was picked from 14 to lie at the mean over lists (provenance; section 5 gives the pick and the range 25.6 to 30.8 g, and the paragraph under the lab in section 4 points there).
- The first author crossed their own line of 16.5 processor minutes during the last final cell without asking; the limit of 18 was kept (provenance, "Computing").

### Departures from the design

- Twelve sections instead of eleven: "where the trust is judged" and the cures share section 8, the networks have their own section 10.
- The square of four cases is a table (it becomes cards on a phone) with the lazy learner in the text below it. The drawing with two arrows for the signed test is replaced by the lab at the same place.
- Lab "exchange the examples": learners answer with a line (zero and stretch) and the picture shows the zero, so that its numbers agree with the tables (by heart 18.3 and 90.3 g, measured 18.9 and 87.2).
- Lab "where is the trust judged": the design wanted stored numbers of E1, which hold no curves. `judge.py` computes curves in the same 100 worlds; its two summary numbers per cell equal those of `rules.json`.
- Lab "imagined scales" uses (T - V/4)/(T + 3V/4); its two bars are the closed case, and the page gives measured networks beside them.
- Practice 2 asks for five photos (the design: three), because with three the answer equals a number of the body. Practice 3 has its own spreads.
- `advice.py` takes the pull below 20 past scales. With ten scales the pull is up to .8 g ahead and up to 1.9 g behind look + trust depending on a share nobody knows; the page says so.

### Limits

- One invented family of worlds, small networks, at most 200 tasks, two candidate forms. The curved look was run with 200 scales only; fewer is marked untested.
- Papers: I did not read them again in full. I searched the first author's text copies for every number printed on the page and found each (Yin: 5.39, 2.26, 8.48, 2.89, 7.33, 99.2, 7.8, 83.3, 26.3, 28.9, 41.1, 43.6; Rajendran: seed sentence, 98%, difficulty reproducing; Miranda: .103, -.107; Yao: fewer tasks). Miranda's .778 and -.717 and the statement of Theorem 1 rest on the first author's and the design reviewer's reading.
- No lint run: eslint is not installed in the repository and npx is not allowed. Imports and unused names were checked by hand.
- Practice 7: the repaired program prints 22.2 g, which also stands in the opening drawing, because it is the same rule in the same worlds. The task asks for the faulty line and the trust.
- The preview server stopped by itself once during the work (exit code 1, cause not found); it was started again and all checks below ran on the last build.

### Checks

| Check | Command | Result |
|---|---|---|
| Formulas and slopes | `test_scales.py` | all checks passed |
| Claims, results file, outputs, one final world trained again, settings, lab model | `check_claims.py` (uses `check_labs.mjs`) | 69 checks, all hold; every "at most" tested unrounded |
| Practice 2, 3, 5, 7 and leaks | `check_practice.py` | all hold |
| Browser, one size per call | `check_page.mjs` | see the table below |
| Repository, content | `node scripts/verify-repository-files.mjs`, `node scripts/verify-articles.mjs` | passed |
| Links | printed from the built page, compared with `navigation.js` by node import | 13 lesson links, all published |

Browser, last build, Edge headless with a real default font size (profile setting), window 844 high. Every run opens all practice disclosures, waits until the three labs have played once (they end at their opening state), then drives every control: the photos' slider at all 41 places for each of five learners, 18 combinations of the three choices of the judge lab, the size slider at all 61 places.

| Width | Root size | Opening state | Lab states | Faults | Console errors |
|---|---|---|---|---|---|
| 390 | 16 px | clean | 284 | none | none |
| 390 | 32 px | clean | 284 | none | none |
| 768 | 16 px | clean | 284 | none | none |
| 768 | 32 px | clean | 284 | none | none |
| 1280 | 16 px | clean | 284 | none | none |
| 1280 | 32 px | clean | 284 | none | none |

Tested in every state: label size at least 12 px, text on text, text outside its drawing, a stroked line through a label, page overflow, scrolling equations, text wider than the column, KaTeX errors, each lab from drawing to result within one window, readouts without NaN or undefined. Both ends of every control are among the states.

Found and fixed in the browser: at 390 px with 32 px text two equations scrolled (now two short lines and symbols with a sentence), and two labs were taller than the window (readouts and button names shortened); at 768 px with 32 px text the axis title of the last drawing reached below its frame (frame made taller); a trust of zero printed as ".00". Pictures were looked at for all six drawings and for the three labs at their ends (1280/16 and 390/32, and 390/16 after the last build).

Computing: 16.8 processor minutes by the first author; then `form.py` .04, `judge.py` .26, two runs of `check_claims.py` of at most .8 each. About 18.7 of the 21 agreed.

## Closure (round 1)

26 December 2026, independent closure reviewer. Review copy on port 7677; build started 15:51:50; every topic source is older (latest: ledger proposal 15:21, MoverFigures.jsx 14:26). No earlier closure section was found.

**Verdict: not accepted. Seven blocking items.**

### Blocking
1. **Process words on the page.** Section 8: "The design reviewer of this lesson ran the same four ways…". Replace with: "A second program, with other draws of photos and lists, gave the same order with other sizes (23, 35, 59 and 96 g with ten scales)." Section 10: "the design review of this lesson asked for one more world before any final run" becomes "we added one more world before any final run". Keep the string `(23, 35, 59 and 96 g`, because check_claims.py tests for it.
2. **Process words in the shipped `public/learn-code/meta-overfit/data-provenance.md`** ("Computing"): "raised to 21 by the coordinator" becomes "raised to 21 before form.py and judge.py were run". "The first author of the runs had set a line of their own at 16.5 minutes" becomes "A line had been set at 16.5 minutes". Also give the total including the two runs of check_claims.py (about 18.7 of 21) instead of 17.1 alone. Then rehash the ledger.
3. **Rajendran's Theorem 1 is misstated** (section 11). Page: "the change can be undone by whoever knows it, and it is drawn independently of the question". The local copy (raj.txt, lines 202–204) says the noise is independent of X and Y, and (ε, x, y) ↦ (x, y′) is one-to-one. Replace with: "the change is drawn independently of question and answer, and the question together with the changed answer still fixes both the change and the true answer".
4. **Yin and colleagues: figures that stand only in tables, with no page image in the record.** These are 5.39, 8.48, 2.89 and 7.33 (Table 2) and 7.8, 83.3, 26.3, 28.9, 41.1 and 43.6 (Table 4). The text copy agrees with every one of them, but the record holds no page image. Either look at page images of Tables 2 and 4 and record that in research.md, or drop those figures and keep 99.2 (running text, appendix) and 2.26 (also in Rajendran's appendix C running text).
5. **"Eleven settings" is incomplete.** In tune.py, start and step with held-out scales repeats two round-1 settings in round 2: share .3 and share .5, each with decay 1. That arm had ten different settings, not twelve. Section 10: replace "(for four arms one of them repeats a setting of the first round, so they had eleven different ones)" with "(for four arms one of them repeats a setting of the first round, and for start and step with held-out scales two do, so these had eleven and ten different ones)". Make the same change in data-provenance.md "What was tried".
6. **The exchange lab's list was picked, and the page does not say so where the reader meets the lab.** Provenance: seed 6 was picked from 14 because its list of ten lies at the mean. Section 5 says only "close to the mean over many lists". Replace with: "Its list of ten misses new scales by 28.6 g; we picked it from 14 lists because it lies at the mean over many lists (other lists of ten gave 25.6 to 30.8 g)". Add "the lists were picked; see section 5" to the paragraph under the lab in section 4.
7. **The network's lead at (look tells all, 10 scales) is stated without its caveat** in the opening and in Readiness. The 1.94 ± 1.16 is uneven: the network's settings came from two other worlds, scored on true errors. With settings from the same place the lead is .66 ± 1.11 (not settled). Opening: replace "where a network led by about 2 g" with "where a network led by about 2 g against the rule as the stallholder could set it herself (a comparison tilted towards the network, whose settings came from two other worlds scored on true errors; with settings from the same place its lead was 0.7 g and not settled)". Readiness: replace "and about 2 g in the one unsettled case, ten tasks whose look tells everything" with "and, with ten tasks whose look tells everything, about 2 g against the rule as she could set it herself, 0.7 g and not settled when both took their settings from the same place".

### Minor (exact text)
- Section 5, line 2: after "the stretch passes that mark only just" add ", and over 12 worlds it could as well lie below it". World by world, the stretch reaction divided by the trust is .53 ± .17. The record's "shown" for line 2 should read "shown on the means; not settled against the mark of one half".
- Closing table, "Who chooses the form?": "Held-out scales. In the three rows where the two forms differed by more than 2 g on average, they chose the better one in all 12 worlds; in single worlds of other rows they sometimes chose the worse, by up to 2.3 g." (At (1, 10), world 604, the forms differ by 2.34 g and the worse one was chosen.)
- Closing table, "Where is it not settled?": add "(the second comparison is tilted towards the network, as the caption in section 10 says)".
- Section 10, table "What each learner sees": add to the reader and start and step rows "(with imagined scales: also the true spreads, 40 and 30 g)".
- Cures table caption: "twelve settings" becomes "eleven or twelve different settings".
- Practice 7 solution: "The faulty version had found" becomes "The faulty program had found".
- Miranda: "single benchmarks ranged from 0.778 to −0.717" becomes "single effects, as the paper reports them, ranged from 0.778 to −0.717". In the paper's appendix both numbers are summary effects of a table.

### What holds (checked by me)
- My own program read the 96 final worlds. Four ways to judge the settings: 23.23 / 43.46 / 74.59 / 98.10 (40 scales: spread 2.54; 200 scales: .22). Line 1: 51.07 ± 4.24, reactions −.01 and −.17 against .84 and .78. Line 2: 11.02 ± 1.39, ratio of means .774 and .512. Line 3: .23 ± .27, .67 ± .28. Line 4: −2.21 ± 1.56. Line 5: 14.11 ± .90. Line 6: shown in six straight cells; (1, 10) +.66 ± 1.11; curved: network 16.39, straight rule 21.70, +5.31 ± .91; squares 11.21, −5.17 ± .97. Line 7: worst .4494 ≤ .45; 1 %, 6 %, 64 %, 100 %.
- form.py was rescored from form.json by my own rule. Every cell of its table agrees, including +1.94 ± 1.16 at (1, 10), the mean loss of at most .269 and the worst single world at 2.34. It is marked as added after the finals in section 10, in provenance and in the record. No "always/never loses" wording.
- Second round of settings: tune2 runs 08:02–08:07; settings.json frozen 08:07:44, and its SHA-256 equals the one saved at 08:07 in the scratch settings.sha; first final world 08:08:36. research.md has a single modification time (08:14), so the time the paragraph was written cannot be fixed from file times. Its "6.9 processor minutes used" fits the state after round 1 only.
- Sources, read in the local copies: Miranda .103, −.107, .778, −.717 and 21 benchmarks with the same architecture; Rajendran: seed (Figure 4, miniImageNet), 98 % with early stopping, appendix C (difficulty reproducing 2.26; more noise values make it worse); Raventós summary; Yao (largest gains with few tasks). All agree, apart from items 3 and 4 and the Miranda minor.
- Practices 1–8 recomputed (15.0 g; 2.32 / 4.37 / 2.18 / 0.14, 13 readings; 20 %; wrong_trust.py gives 92.7 g and 0.00, repaired 22.2 g and 0.86). No leak in body, outputs, drawings or any of the 284 lab states (no state prints 15.0). Ruling on practice 7: the 22.2 g in the opening drawing is the same rule in the same worlds. The task asks for the faulty line and the expected trust, and the program prints 22.2 when run, so this is not a leak.
- Labs: the imagined-scales formula (T − V/4)/(T + 3V/4) is the n = 4 case of (T − V/n)/(T + (n−1)V/n). Derivation: covariance T − V/n, variance T + (n−1)V/n. Model misses (1−a)²S + a²V and a²V. All 61 sizes tabulated; zero crossings at .22 and .35. The judge lab's seen/10/nothing state gives 43.5 and held-out gives 23.2, the same as the table. Each lab's initial state is the state it returns to after playing.
- check_claims.py: 69 checks, all hold (a real rerun, about 50 s), and it is able to fail. check_practice.py: all hold. 57 ledger hashes match the files on disk. No local paths or user names in shipped files. CSS braces balanced. find-jsx-comma-text: clean. No JSX run-ons.
- Browser (own script; one size per call through browser.sh; Edge with a real profile root size): 390/32, 768/32, 1280/32 and 1280/16, 284 lab states each (every exchange slider step for all five learners, 18 judge combinations, 61 sizes). No page overflow on direct load. Smallest label 14.4 px. No text outside its drawing, no text on text, no stroke or fill over a label (sampled points with an elementFromPoint test), every control gap under one viewport, no NaN, undefined or console errors. Only the two Python code blocks scroll (shared follow-up, not blocking). I looked at all six drawings, the three labs at both ends and the tables, at 390/32, 768/32 and 1280/16.

### Not checked
I did not look at page images of any paper, and I did not open the site's arXiv pages. I did not rerun finals or tuning (only check_claims' one retrained world). I did not look at every one of the 111 screenshots. Processor time used: about 1.5 minutes.

## Corrections (round 1)

26 December 2026, author. Every item of the closure was fixed as worded. Nothing was rerun except `check_claims.py`.

### Blocking
1. Section 8 now says: "A second program, with other draws of photos and lists, gave the same order with other sizes (23, 35, 59 and 96 g with ten scales)." Section 10 now says "we added one more world before any final run". The string `(23, 35, 59 and 96 g` is still there.
2. `data-provenance.md`, "Computing": "raised to 21 before `form.py` and `judge.py` were run" and "A line had been set at 16.5 minutes". The list now has "two runs of the claim checks of at most .8 each. Together about 18.7 minutes." The ledger was hashed again.
3. Section 11, Theorem 1: "the change is drawn independently of question and answer, and the question together with the changed answer still fixes both the change and the true answer".
4. Yin and colleagues: 5.39, 8.48, 2.89, 7.33, 7.8, 83.3, 26.3, 28.9, 41.1 and 43.6 are gone. The paragraph keeps 99.2% and gives the source sentence's reading, "only 0.8 points of its training accuracy came from the examples". It keeps 2.26 as "the figure that Rajendran and colleagues quote in their appendix". The comparisons come from the running text of sections 6.2 and 6.3: fine-tuning and a CNP in the pose task, fine-tuning and a nearest-neighbour rule in classification, and "beat all the others by a large margin". How close the simple rivals came "is given only in the paper's tables, so we do not quote it here". The old claim "the simple rival is close behind the cure there" rested on the dropped table figures and was removed. One more fix while doing this: the reference had said "appendix A.4" for the accuracy before adaptation, but in the text copy A.4 is the PAC-Bayes proof and the 99.2% stands in A.7. The reference now says "sections 6.2 and 6.3 for the comparisons; appendix A.7 for the accuracy before adaptation on Omniglot with fixed names".
5. Section 10: "(for four arms one of them repeats a setting of the first round, and for start and step with held-out scales two do, so these had eleven and ten different ones)". `data-provenance.md`, "What was tried", now says the four arms of the first row have eleven, and that start and step with held-out scales has ten (share .3 and .5 with decay 1 repeated).
6. Section 5: "Its list of ten misses new scales by 28.6 g; we picked it from 14 lists because it lies at the mean over many lists (other lists of ten gave 25.6 to 30.8 g)". The 28.6 is computed from the lab model. Under the lab in section 4: "The two lists belong to section 5, and the lists were picked; see section 5."
7. Opening: "…where a network led by about 2 g against the rule as the stallholder could set it herself (a comparison tilted towards the network, whose settings came from two other worlds scored on true errors; with settings from the same place its lead was 0.7 g and not settled)". Readiness: "and, with ten tasks whose look tells everything, about 2 g against the rule as she could set it herself, 0.7 g and not settled when both took their settings from the same place". In both places the 0.7 is computed from `results.final['1|10'].gap.straight`.

### Minor
- Section 5, line 2: ", and over 12 worlds it could as well lie below it". The record's verdict for line 2 now reads "shown on the means; not settled against the mark of one half (world by world the stretch ratio is .53 ± .17)".
- Closing "Who chooses the form?": the exact text of the closure.
- Closing "Where is it not settled?": "(the second comparison is tilted towards the network, as the caption in section 10 says)".
- Table "What each learner sees": "(with imagined scales: also the true spreads, 40 and 30 g)" in the reader and start and step rows.
- Cures caption: "eleven or twelve different settings".
- Practice 7: "The faulty program had found".
- Miranda: "single effects, as the paper reports them, ranged from 0.778 to −0.717".
- In the record: the disclosure lines on settings and on the lab's list now match the page.

### Checks after the corrections
| Check | Result |
|---|---|
| `check_claims.py` (through small.sh, about 37 s; one retrained world) | 80 checks, all hold. The 11 new checks: line 2 world by world (.53 ± .17, interval holds .5) and its sentence; the 0.7 g (unrounded .66, interval holds 0), the tilted clause twice and the 2 g against the rule set in place; distinct settings counted from `finals.settings_of` (11 for four arms, 10 for held-out scales, 12 for the rest) with the page and provenance sentences; the lab's list miss inside 25.6 to 30.8 g, with the sentences in sections 4 and 5 and in provenance; the worst single-world wrong choice (2.344 g, outside the three rows that differ by more than 2 g) and the closing sentences; true spreads 40 and 30 g; Theorem 1 sentence, old sentence absent; the ten Yin table figures absent, 99.2 and 2.26 with sources present; Miranda and practice 7 wording; no process words or local paths on the page or in provenance; provenance total 18.7. Each new check is a test of text or numbers that the page before this repair fails. |
| Built text | All new sentences are in the built lesson bundle; "design review" is absent; 5.39 and 43.6 appear only as digits inside data values (15.3955, 43.667). |
| Browser 390/32, own build on port 7721, through browser.sh | direct load without overflow; 284 lab states; smallest label 14.8 px; no console errors. The only items reported are the two Python code blocks that scroll, as before. |
| Browser 1280/16 | the same; 284 states; smallest label 14.4 px; no console errors; only the two code blocks scroll. |
| `npm run check:content` | passed |
| Ledger | `ledger-row-proposal.json` regenerated, 57 files; only the hashes of the page and of `data-provenance.md` changed |

Server stopped by its pid; `dist-metaoverfit` deleted (the old `dist-review-metaoverfit` was deleted before the build). Processor time: about .6 minutes for `check_claims.py`. With this run the lesson's total is about 19.3 of 21. The shipped provenance keeps "about 18.7" as instructed, because it counts the runs up to the closure. Not done: page images of the papers (the table figures were dropped instead); 768 px and 1280/32 not rerun (text-only changes; both were clean at closure).

## Closure recheck (round 2)

26 December 2026, independent closure reviewer. Fresh review copy on port 7677; build started 18:24:31. The changed sources are older: page and provenance 17:31, ledger proposal 18:21. The served page text contains every corrected sentence and none of the removed ones ("design review", 5.39, 43.6, "close behind").

**Verdict: ACCEPT.**

- **Items 1–7 of round 1 are closed as worded on the served page.** Item 2 also holds in the shipped data-provenance.md: no process words, no local paths, and "eleven" and "ten" in "What was tried" match tune.py (share .3 and .5 with decay 1 are repeated).
- **New Yin paragraph, checked against the local text copy:**
  - "penalised learners beat all the others by a large margin": section 6.2 says "outperforms all competing methods by a large margin".
  - Fine-tuning as a rival in the pose task and in classification, and nearest neighbour in classification: sections 6.2 and 6.3 say so.
  - 99.2 % and "only 0.8 points": appendix A.7 says so.
  - A.7 is the right appendix ("Additional results"); A.4 is the PAC-Bayes proof.
  - 2.26 is sourced to Rajendran's appendix C running text, which holds it.
  - The removed "close behind" claim is absent.
- **check_claims.py**, run by me through small.sh: 80 checks, all hold. Its checks are real comparisons, and the script exits 1 on any bad check.
- **Ledger:** all 57 hashes match the files on disk.
- **Provenance total:** the shipped "about 18.7" covers the production runs and the two claim checks up to closure. The later .6 minutes for check_claims, and my own reruns, are checks, not production, and are stated in this record. The shipped figure needs no update.
- **Browser, 390/32** (one call through browser.sh):
  - Direct load without overflow; 284 lab states.
  - Smallest label 14.8 px; no label overlaps, nothing over a label, no console errors.
  - Only the two Python code blocks scroll, as before (shared follow-up).

Not rechecked: 768 and 1280 (the changes are text only). About .7 processor minutes used.
