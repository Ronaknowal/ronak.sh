# Meta-Learning for Continual Learning: review record

## Author record (26 December 2026; second author, stage 2)

Not an independent review. The design (stage 1, another author), its independent design review and the frozen plan are in `research.md`; sections S1 to S7 there are mine.

**Scope.** New lesson `meta-learning-for-continual-learning` (row M41), page `src/learn/data/topics/meta-continual.jsx`, drawings and labs in `src/learn/components/lesson-labs/meta-continual-reading-flow/`, model and results in `src/learn/data/meta-continual-model.js` and `meta-continual-results.js`, programs and saved runs in `public/learn-code/meta-continual/`. Registered in `src/learn/data/lesson-manifest.json` with the shared script. No other lesson, ledger, registry or shared component was edited. No commit.

**Reading order.** Opening story (the cellar and its rules: one pass, name told at delivery, ten names at the exam); 1 one step for the new honey; 2 when the warning is silent; 3 practise on past seasons (dial, OML, the two loops; deeper branch: the slope through a season); 4 how a stream is marked; 5 seeing times learning (part A); 6 keep sums (two looks as control); 7 deeper branch: abroad, replay, small MER (part B); 8 papers and choosing, with the opening answered; practice; endings. Core: 1 to 6 and 8. Section 8 opens with what a reader who skipped 7 needs.

**The fifteen changes of the design review:** table in `research.md` S2. All applied. Deviations from the review's plan, each decided before any final run and written down first (S5, S6): settings from one tuning world (4190), no widening run, no run at three times the length, tuning abroad on 10 seasons, replay on the last layer in part A for two ways of seeing only. Each is stated on the page where the result it limits appears (notes in sections 5 and 7, last paragraph of section 8) and in `data-provenance.md`.

**Results against the frozen success lines:** `research.md` S7. One line failed (5: replay against fixed averages abroad, not settled, sign against the pilot); reported to the coordinator before writing; stated in the opening, section 7 and the answer. Lines b and 6 are "not settled" on the page. OML is "the best way to learn in no cell" in the introduction, sections 5/6, the closing table, the answer and the readiness paragraph.

**Computing.** 18.64 of 19 processor minutes (limit raised from "ask at 17" by the coordinator at 14.53). Overruns: tuning of part A 2.82 against 0.4, networks of the final worlds 1.93 against 1.0. Log: scratchpad `metacontinual/minutes.log` (not in the repository; the sums are in `data-provenance.md` and checked by `check_claims.py`). Peak memory of any job: 80 MB. All numeric jobs through `small.sh`, NumPy, one thread.

**Checks and how to repeat them** (repository root; PLAYWRIGHT = folder of that package; scripts in this folder)

| Check | Command | Result |
|---|---|---|
| slopes, order-freeness, tiny steps are sums | `python -B public/learn-code/meta-continual/test_slopes.py` | all passed; output saved and printed on the page |
| claims | `python -B check_claims.py <page text>` | 64 checks, all passed: data file against the saved seasons (gap below 1e-6), every interval recomputed, the verdict the page gives to each of 22 lines against the unrounded interval, the lab's numbers against the table of section 7 (below 5e-4), hand calculations in fractions, storage counts, practice solutions, the cost, and every three-decimal number of the rendered page (114 different ones) |
| page text | `node check_page.mjs http://localhost:7646 <file>` | 0 KaTeX errors, no TeX leftovers, 12 headings, about 7,400 words |
| programs, outputs, links | `node check_rendered.mjs http://localhost:7646` | 4 programs and 2 outputs equal to the files; 14 topic links found in the navigation; 9 files exist; section ids agree |
| layout and labs | `node browser_check.cjs http://localhost:7646 <width> <font> <folder>`, one size a call | see below |
| repository | `node scripts/verify-repository-files.mjs`, `node scripts/verify-articles.mjs` | both passed |
| comma text in JSX | `node scripts/find-jsx-comma-text.mjs` on the page and the three component files | nothing found |

Browser sizes on the last build (Edge through Playwright, real default font size in a persistent profile): 390, 768 and 1280 wide, each with 16 and 32 px. At every size: page as wide as the window; no label under 12 px, outside its drawing, on another label or crossed by a stroke, in the 6 drawings and in 127 lab states (first lab: the dial from 0 to 1 in sixteen positions including both ends; second lab: every learner and region with the delivery slider at each of its ten positions); no word broken; no equation box scrolls; controls and what they change fit one window. Program listings scroll sideways at 16 px, as in the other lessons. One earlier run reported a failed network request while the machine was offline (web font); the runs on the last build had 0 page errors. I looked at the pictures of all six drawings and both labs at 390 px with 32 px text and at the warning drawing at 1280. Builds and sizes, as they happened: all six sizes passed on the build before the last two small changes (practice 1's numbers; the second lab made lower). After practice 1's change, 390, 768 at both text sizes and 1280 with 16 px passed again; 1280 with 32 px then showed the second lab 11 px taller than the window (911 of 900), so its cells were made lower. On the last build 1280 with 32 px passed (815 of 900); the other sizes were not all run again on it, see the hand-back for which were.

**Leak checks.** For every practice answer (0.3125, 0.0625, the plastic sorters' six numbers, 0.096, 0.040, 0.149, 0.31, 0.001) the rendered text before the practice section was searched: none occurs (one hit for 0.040 is two table cells printed side by side). Lab readouts and screen-reader labels hold only run results and the dial's numbers. Practice 1's numbers were changed once because 0.75 and −0.25 also stand in the dial table.

**Sources.** Ledger in `research.md` section 12, with the stage 2 note in S7: the browser pane did not draw the pages of the La-MAML PDF, so its table figures are not printed and its running text is quoted; no site refused; no second route to any document. Not checked by me: the arXiv abstract pages themselves were not reopened in stage 2; quotations rest on the first author's text copies, which I searched for each sentence I use.

**Known limits, for the reviewer.**
- Settings from one world; several best values at an end of their list (listed in `data-provenance.md`); "everything together" and "all at once" are references that are below the sums in several cells.
- No check at three times the training length; OML's inner step not searched; OML's exam loss still falling at 1,200 steps.
- The look-ahead rule (La-MAML) has no result of ours.
- Practice 3's effect on a real stream and practice 5 were not run; the page says so.
- The first lab's extreme positions were checked by the script, not by eye.
- Wanted inbound links (shared files, not edited): Reptile at the pull back, ANIL at learned steps, Prototypical Networks at running averages. Border for the planned "Continual / Lifelong Learning" and "Catastrophic Forgetting": `research.md` section 3.

## Author record, completion (26 December 2026; third author, after the app restart)

The second author was lost when the app restarted, with the page built and the last browser size and the hand-back left. I took over at that point and redid nothing that was saved: no run, no setting, no number.

**Rulings checked on the page.** Line 5 failed, stated in the opening (replay with 22 jars against the fixed averages abroad, not settled, and that an earlier trial on one world had pointed the other way), in section 7 (difference, interval, replay ahead in 3 of 8 worlds, clearly behind at home, the pilot named as an earlier trial) and in the answer. What the winning arm is given that replay is not: section 7 ("Both learners see the same 50 jars once ... The sums keep something of every jar") and the answer ("a part of every jar, not 22 whole ones"). Lines b and 6: "not settled" in sections 6 and 7. OML "best way to learn in no cell": introduction, section 6, the closing table, the answer, Readiness. Budget 18.64 of 19 with both overruns in the answer's last paragraph; the cuts are stated where their results appear (notes in sections 5 and 7) and, after this pass, named one by one in the answer.

**Changes in this pass (text only).**
- Process words removed from shipped files: the section 7 care table said a learner was added "on a reviewer’s advice" (now "added before the final runs as a further check"); "our small version" (three times) is now "small form"; `data-provenance.md` said "on the design reviewer's advice" (now "after a check of the design").
- The answer's limits paragraph named "those three checks" without saying which; it now names them (a second world for choosing settings, a wider search at the end of a list, a run three times as long).
- Readiness named OML but not replay; it now says that replay stayed behind the sums with the same storage and did not beat the fixed averages abroad (not settled).

**Checks on the last build** (`dist-metacontinual`, port 7646): `check_claims.py` with the rendered text, all passed; `check_page.mjs` 0 KaTeX errors, no leftovers, 12 headings, 7,458 words; `check_rendered.mjs` programs, files, links and section ids agree; `npm run check:content` and `verify-repository-files.mjs` passed; comma-text check found nothing. Browser, all six sizes on this build, one per call: 390, 768 and 1280 wide with 16 and 32 px; page as wide as the window, 6 drawings and 127 lab states, 0 page errors at each; with 32 px text the first lab spans 828 px from the top of its drawing to its last control and the second 815 at 1280 (window 900), 828 and 770 at 768 (window 1024). Server stopped by its process id and the dist folder deleted afterwards. `ledger-row-proposal.json` regenerated from the files on disk after the last change.

## Closure (round 1)

26 December 2026, independent closure reviewer, round 1. Review copy `dist-review-metacont` on port 7715, build started 17:08:33; every topic source (page, three component files, CSS, model and data files, `public/learn-code/meta-continual/` with `runs/`, record folder) is older than that. Nothing in the repository was edited except this section; no runs, builds, git writes or agents. Processor time used: well under 1 minute (all numeric jobs through `small.sh`). Scratch: `scratchpad/closure/metacont/` (`recompute.py`, `cmpdata.mjs`, `look.cjs`, `pdfgrep.py`, logs `b-*.log`, pictures in `out/`).

**Verdict: NOT ACCEPTED. One blocking item (B1), then minors.**

### Blocking

**B1. Replay's best number of rounds lies at the end of its list and is still climbing; the page does not say so where its losses are stated.** In `settings.json` every whole-network replay arm (random and dealt evenly, 10 and 22 jars; also last layer only abroad) was chosen at 40 rounds, the larger of the two values tried (15, 40), at home and abroad. `choose.py` marks list ends only for step sizes and only for lists longer than two, so this end was never flagged, and `data-provenance.md` ("Ends of lists") and the section 7 note do not name it. The climb is large: on the tuning world replay with 22 jars abroad went from .683 (15 rounds) to .781 (40); in the finals from 0.557 to 0.647 (10 jars: 0.500 to 0.622; random: 0.431 to 0.531). Replay is the arm that the failed line 5 ("did not beat the fixed averages abroad", -.059, not settled) and line c call beaten, and Chaudhry and colleagues (printed in section 8) report that going over a tiny memory again and again helps. The answer's generic sentence ("a best value at the end of a list was not searched further") does not tell the reader that this end sits under replay. Fix, text only (the budget is spent; no run):
- Section 7 note: replace "Replay on the last layer abroad and “all at once” at home ended at the largest step size tried." with "Every replay learner, with 10 or 22 jars, random or dealt evenly, did best with the most rounds tried (40, that is 400 slopes), at home and abroad, and was still rising there: with 22 jars abroad it went from 0.557 with 15 rounds to 0.647 with 40. More rounds were not tried, so replay may do better than shown here. Replay on the last layer abroad and “all at once” at home also ended at the largest step size tried."
- Section 7, after "The eight worlds did not bear it out." add: "Replay was still gaining from more passes over its memory at 40 rounds, the most we tried, so this is not its best possible score."
- Answer ("Should it keep a jar of each honey?"), after "…had pointed the other way." add: "Replay did best with the most passes we tried and was still rising there."
- `data-provenance.md`, "Ends of lists", add: "- every whole-network replay learner (random and dealt evenly, 10 and 22 jars; last layer only abroad): 40 rounds, the larger of the two tried, at home and abroad; on world 4190 replay with 22 jars abroad rose from .683 with 15 rounds to .781 with 40."
- `check_claims.py`: a check that every replay arm's rounds is 40 and that the note sentence stands on the page; then regenerate `ledger-row-proposal.json`.

### Minors (exact replacement text)

1. Section 5, the centred-steps paragraph: "Two operations that need no practice on streams do at least as well here." is softer than the result (+0.079, interval 0.028 to 0.131, settled). Replace with "Two operations that need no practice on streams do better here."
2. Answer ("Is that better than the simple things?"): replace "Centring and scaling the ordinary network, with the step divided by the size of the delivery, did as well or better with plain steps." with "Centring and scaling the ordinary network, with the step divided by the size of the delivery, beat OML’s plain steps with equal and with unequal deliveries (both settled)."
3. Closing table, last row ("old examples may be kept and the network must change"): the simple rivals that beat replay abroad are not named there. Replace its "Here" cell with `abroad ${b('even10 best', 'abroad')} against ${b('random10 best', 'abroad')} with a random memory; fixed averages on the ordinary network ${b('pre averages', 'abroad')}, averages with spread on raw bands ${b('raw spread', 'abroad')}`.
4. Section 8, Hayes and Kanan row: their own stronger rival is left out. Seen on the page image of their Table 1 (ImageNet): End-to-End 0.780, above SLDA's 0.752. Append to the Result cell: "; End-to-End, which keeps examples and trains the whole network in batches, 0.780".
5. `choose.py` docstring: "freeze it in settings.json" is a process word; replace with "save it in settings.json" (then regenerate the ledger row).
6. Drawing 6 (storage) leaves out the fixed averages on the ordinary network (650 numbers), the very rival of line 5. Optional: add it as one more mark with its number in the key.
7. `check_claims.py`'s page check accepts any three-decimal number that is some recomputed value, not the value of that sentence. It does fail (I changed 0.647 to 0.657 in a copy of the page text: FAIL), and the sentences are built from the data file, so this is low risk; tie the hand-typed numbers of sections 5 and 7 (0.752, 0.750, 0.732) to their sentences as already done for 0.752/0.750.

### What holds (checked)

- **Results recomputed** from the saved season files with my own program (`recompute.py`, paired 95% t intervals, t = 2.3646): lines 1, 2, 3a, 3b, a1, a2, 4, b (equal, two), c (home, abroad), d (pre, raw), e, 5 (home, abroad), 6 (home, abroad), head, two oml2 all agree with `research.md` S7 and the page to the last printed digit. Line 5: replay with 22 jars .647 against fixed averages .706 abroad, -.059 (-.165 to +.047), replay ahead in 3 of 8: failed, not settled; at home -.084 (-.115 to -.052), settled behind. Lines b and 6 not settled. The data file equals the runs (247 cells, largest gap 2.5e-7).
- **OML best in no cell**, in both readings: OML with plain steps is never the best stream learner, and the OML network is never the best way of seeing (the network for averages tops every case: .935, .927, .865). Averages with spread best for five of six ways of seeing (equal) confirmed.
- **Equal storage**: replay with 22 jars stores 22 x 25 = 550 numbers; averages with spread on raw bands 240 + 10 + 300 = 550. The page says what else differs (replay also changes 6,400 network weights; the sums keep a part of every jar; past spread table weighed like 100 jars at home, not at all abroad). Settings: the past-table weight 0 abroad is a natural bound, not a list end.
- **Disclosures**: 18.64 of 19 minutes and both overruns (2.82 vs 0.4, 1.93 vs 1.0) in the answer; settings from one world, no longer run, OML's inner step not searched (section 5 notes, answer); no La-MAML result of ours, and nothing about La-MAML rests on our runs; the early trial pointing the other way, in opening, section 7 and answer.
- **Rivals in the opening, section 7, answer, Readiness**: named, apart from minors 1 to 3.
- **Sources** (each opened once on arxiv.org, PDF text extracted locally; no refusals; no second route): ANML 63.8% of held-out test instances after 600 classes, in running text; La-MAML "a very strong baseline", "more than 10 and 18%" over ER, MER "prohibitively slow", CIFAR/TinyImageNet task-aware and multi-headed, 5-way tasks; OML: learning only an initialisation "insufficient", Table 2 caption "Performance of all methods is considerably improved"; Chaudhry: MER among the compared methods. Table figures on page images rendered from the same PDFs: MER Table 6 (77.42, 73.46 for algorithm 1; 70.72, 69.52 for ER with SGD, buffer 200) and Hayes and Kanan Table 1 (0.752, 0.748, 0.692) correct.
- **Practices** recomputed: 1 (0.25, error 1.25, -0.3125, -0.0625, (2, -1)), 2 (P 0.7, 0.9, -0.27; Q 0.55, 0.5, +0.07), 3 (0.096, 0.040, 0.149), 4 (0.3106, 0.00095). Leak check against the body source before section 9, outputs and all 100 readout states of the second lab: no answer or setup appears (0.04 in the dial table and 0.313 in a lab state are unrelated values).
- **Browser**, one size per call through `browser.sh`, Edge with a real default font in a persistent profile: 1280/16, 390/32, 768/32, 1280/32. Root font as set; page width equals the window on direct load at every size; no drawing or table scrolls (program listings scroll at 16 px only); 0 page errors; 6 drawings and 131 lab states at each size (first lab all 31 slider steps, second lab 5 learners x 2 regions x 10 deliveries); smallest label 14.4 px (390/32: 14.8); no label outside, overlapping or crossed by a stroke; elementFromPoint at three points of every label found only the sticky site header (scroll position), never a drawing element; control gaps at most 233 px (390/32) against an 844 px window. Word splits only at hyphens of titles. I looked at all six drawings at 1280/16, 390/32 and 768/32 or 1280/32 and at both labs at their ends (r = 0, 1/30, 1; deliveries 1 and 10, home and abroad): correct, readable, both good places of the dial reachable.
- `check_claims.py` passes on its own and fails on a changed number; ledger: 53 raw-byte SHA-256 hashes recomputed, all equal, no file missing; no local paths or user names in shipped files; process-word scan clean except minor 5; CSS braces balanced (46/46); comma-text check clean; no JSX line-break run-ons.

### Not checked

Programs were not rerun (no training); `honey.py`, `learners.py` and `whole.py` were read only where a sentence depends on them. The two-sentence EWC, van de Ven and Tolias and Lopez-Paz and Ranzato attributions were not reopened. No library implementation route is offered (scratch code only); I did not judge whether the skill's "both implementation routes" applies to this frontier lesson. Screen-reader labels were read in the source only.

## Corrections (round 1)

26 December 2026, author. Text only; no runs, no git writes, no agents.

- **B1.** The rounds of replay's best setting and the 15-round scores are read from data, not typed: `make_data.py` now also writes `REPLAY_R15` (December for each world with 15 rounds, from the final season files, for random10, even10, even22 at home and abroad and head10 abroad); the number of rounds comes from `B[...].settings`. Section 7 note: the reviewer's sentence, with one precision: "Every replay learner on the whole network, with 10 or 22 jars, random or dealt evenly, did best with the most rounds tried (40, that is 400 slopes), at home and abroad, and was still rising there: with 22 jars abroad it went from 0.557 with 15 rounds to 0.647 with 40. Replay on the last layer did the same abroad. More rounds were not tried, so replay may do better than shown here. Replay on the last layer abroad and “all at once” at home also ended at the largest step size tried." ("on the whole network" because replay on the last layer chose 15 rounds at home.) Section 7 paragraph and the answer: the reviewer's sentences, as given. `data-provenance.md`, "Ends of lists": the reviewer's line. `check_claims.py`: every whole-network replay arm and the last layer abroad chose 40 of (15, 40); each scored higher with 40 than with 15 in the finals; the last layer at home chose 15; the note, section 7 and answer sentences stand in the page source; the tuning-world .683 and .781 recomputed from `b_tune_4190_abroad.json` and found in `data-provenance.md`; `REPLAY_R15` compared with the season files and its values admitted in the page-number check. A changed copy of the page ("still flat") makes the check FAIL.
- **Minor 1.** "do better here".
- **Minor 2.** "beat OML’s plain steps with equal and with unequal deliveries (both settled)" (lines 2 and a1, intervals above 0; a2 too).
- **Minor 3.** Closing table, last row: fixed averages on the ordinary network and averages with spread on raw bands abroad, from the data file.
- **Minor 4.** Hayes and Kanan row: "; End-to-End, which keeps examples and trains the whole network in batches, 0.780"; 0.780 added to the hand-checked set and the whole Result cell tied to its row in `check_claims.py`.
- **Minor 5.** `choose.py` docstring: "save it in settings.json".
- **Minor 6.** Drawing 6: the fixed averages on the ordinary network added as a hollow square at 650 numbers (count from `B['pre averages'].stored`), named with its count in the key; screen-reader label lists it.
- **Minor 7.** 0.732 tied to its sentence ("(0.732 and 0.732 at home)"), as 0.752/0.750 already were; Hayes and Kanan's 0.752, 0.748, 0.692, 0.780 tied to their row.

Checks: `check_claims.py` ALL CHECKS PASSED. Build `dist-metacontinual` on port 7728; one browser pass at 390/32 through `browser.sh` with `browser_check.cjs`: root 32 px, page 390 of 390, 6 drawings, 127 lab states, no label findings; the one page error was a resource that failed while the network was down (ERR_INTERNET_DISCONNECTED), not the lesson. Drawing 6 looked at: the new mark sits clear of the others at home and abroad. `npm run check:content` passed. Server stopped by its pid; `dist-metacontinual` and the old `dist-review-metacont` deleted. `ledger-row-proposal.json` regenerated (53 files).

## Closure recheck (round 2)

26 December 2026, the same independent reviewer. Review copy `dist-review-metacont` on port 7715, build started 18:21:36; every topic source is older than that. Nothing edited but this section; no runs, builds, git writes or agents; under 0.1 processor minute.

**Verdict: ACCEPT.**

- **B1 closed.** The section 7 note, the section 7 paragraph, the answer and `data-provenance.md` ("Ends of lists") now state that replay did best at the most rounds tried and was still rising. All the numbers come from the data file. The author's one departure is right: replay on the last layer chose 15 rounds at home (`[15, 0.3]` in the season files, with no separate 15-round entry) and 40 abroad (`[40, 1]`). So "on the whole network", plus a separate sentence for the last layer abroad, is accurate.
- **`REPLAY_R15`** checked against the season files with my own reader: largest gap 1e-16. In the finals, 15 rounds against 40 rounds:
  - random, 10 jars: home .641 to .642; abroad .431 to .531.
  - dealt evenly, 10 jars: home .729 to .732; abroad .500 to .622.
  - dealt evenly, 22 jars: home .780 to .795; abroad .557 to .647.
  - last layer, abroad: .529 to .591.
  
  Every arm is higher with 40, so "still rising" holds. At home the random memory rises by only .001.
- **Minors 1 to 7 closed.** "do better here"; "beat OML’s plain steps with equal and with unequal deliveries (both settled)" (lines 2 and a1, both intervals above 0); the closing table's last row now names the fixed averages and the averages with spread abroad; End-to-End 0.780 is in the Hayes and Kanan row (seen on the Table 1 page image in round 1); `choose.py` says "save it"; the storage drawing has a hollow sums-coloured square at 650 numbers, named in the key; 0.732 is tied to its sentence.
- **Storage drawing, looked at at 390/32:** the new square sits clear of the diamond and the other marks at home and abroad.
- **`check_claims.py`:** all checks pass. It FAILS when the page copy reads 0.567 instead of 0.557. The three other numbers it flags in my copy are scope artefacts (my copy includes program output and drawing text), as in round 1.
- **Ledger:** all 53 raw-byte SHA-256 hashes equal; no file missing.
- **Browser, one call at 390/32** (`scratchpad/closure/metacont/r2-390-32.log`, pictures in `out2/`): root 32 px; page 390 of 390 on direct load; 6 drawings and 131 lab states; smallest label 14.8 px; no label outside, overlapping or crossed by a line; elementFromPoint hits only the sticky site header; largest control gap 232 px of 844; 0 page errors. The new text renders.
- **Regressions:** none found.

Not rechecked: the sizes other than 390/32 (no layout code changed except one mark and one key entry in drawing 6).
