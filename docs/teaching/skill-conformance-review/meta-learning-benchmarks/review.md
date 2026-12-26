# Meta-Learning Benchmarks

## Author record

25 December 2026. Design, sources, design review, frozen plan and departures from it: `research.md`.

### What was built

- Page: `src/learn/data/topics/meta-bench.jsx`
- Drawings and labs: `src/learn/components/lesson-labs/meta-bench-reading-flow/`
- Lab model: `src/learn/data/meta-bench-model.js`; results and drawings of signs: `meta-bench-results.js`, `meta-bench-signs.js`, written by `make_results.py` here
- Programs, output and runs: `public/learn-code/meta-bench/`

### Final results (worlds 710 to 719, 5 ways, 1 shot, 95% t interval over ten worlds)

| Experiment | Result | Bar fixed before |
|---|---|---|
| A. Lead of 8 passes over 1 pass, habits of strength .25, .5, 1, 1.5 | 0.10 +/- 0.05, 4.4 +/- 1.0, 21.4 +/- 2.0, 15.3 +/- 1.1 points; at .25 it is 455 against 11 mistakes in 450,000 answers | at least 20 times larger at 1 than at .25: met |
| B. Close pair (one recipe, two starts) | spread of the gap 0.76 points on 20 signs, 0.22 on 160, ratio 3.7 (2.5 to 5.4); reversed on 130 of 400 and 8 of 50 charts | ratio at least 2, reversed on at least 15%: met |
| B. Far pair (linear map, network), 3.1 points apart | spread 1.37 and 0.38, ratio 3.7 (3.1 to 4.6); reversed on 5 of 400 and 0 of 50 | under 2%: met (1.25%) |
| C. Linear map minus stroke directions | ordinary +10.1 +/- 1.9, specks -5.0 +/- 1.5, negative -9.9 +/- 0.9, pale -7.4 +/- 1.3 | ahead in at least 9 of 10 on ordinary, behind in at least 9 of 10 on specks and negative: met, 10 of 10 each |
| C. Network minus stroke directions | +7.0 +/- 1.9, -8.6 +/- 2.4, -6.3 +/- 1.6, -0.7 +/- 1.4 (ahead in 3 of 10) | none |

### What changed after the design

- The linear map joins sections 4, 5 and 6. It leads on ordinary paper by 3.1 +/- 0.5 points over the network.
- On pale paper the network and the rule that learned nothing are not told apart. The page says so; the sentence "wins on most of the others" was replaced by what holds for each paper.
- Counts of reversed charts carry the range by world and no Wilson interval: 400 charts rest on ten pairs of networks and are not 400 independent trials. The page's main measure is the spread.
- The choosing path became a numbered list in the text; the drawing shows the step that needs a picture, where known methods land on three candidates (invented scores, marked as such).
- Computing: 112 processor minutes instead of 57, see `research.md`.

### Checks

- `test_glyphs.py`, `test_linear_map.py` (shared) and `test_meta_bench.py` pass; copies compared by SHA-256.
- `check_claims.py`: line lab against Python (54 states), every saved result worked out again from the runs without the report program, the four printed outputs run again and compared, only worlds 710 to 719 in `runs/`, no user name or stand-in in any file.
- `check_practice.py`: the paper answers of tasks 2, 3, 5 and 8, the answers needed for 98 to 99% and 98.7 to 98.8%, the expected ratio 3.1.
- `check_page.mjs`: 390, 768 and 1280 px, each with a measured root of 16 and 32 px, fonts loaded, opening state and 17 other lab states: no overflow, no label outside its drawing or on another, none under 12 px, no equation that scrolls, no KaTeX or console error, each lab from drawing to result within one window of 844 px. Both labs start by themselves when they come into view (looked at with a script at 390 px).
- All drawings looked at at 390 px with both roots and part of them at 768 and 1280 px; lab states looked at: ten, far ends included.
- All topic ids exist in the navigation data, all program links exist as files. `npm run check:content` and `npm run check:repository` pass. The full site build was not run.

### Limits

- One made-up family of drawings; its difficulty and the three papers were our choice. Nothing here measures how strong the effects are in photographs.
- One small network, one training for each world. Why the learned readers lose on other paper was not tested.
- Numbers from papers are quoted, none was run again. How each was read is listed at the end of `research.md`; Snell, Vinyals, Ren, Triantafillou and McLean were read as extracted text and not as page images.

## Closure, round 1 (25 December 2026, independent reviewer)

**Verdict: not accepted yet. One blocking defect, a leaked practice answer.** Numbers, programs, drawings and labs hold.

### Blocking

1. **Practice 2 is answered in section 3.** The printed output of `chart_line.py` ends with "20 ways, best score 0.546; ... 50%: 1.0 ... 98%: 11.6". The task asks how many times more answers 20 ways need near 98% than near 55%; its solution is 11.6. The line lab at 20 ways gives it too. Fix: ask for a number of ways that neither the program nor the lab prints. With 10 ways: 0.88^2 x 0.02/0.98 = 0.0158, 0.45^2 x 0.45/0.55 = 0.1657, ratio 10.5. Change `check_practice.py` with it; the program and its output can stay.

### Minor (the first five are worth doing in the same round)

1. Section 5, "130 of 400 charts": nothing there says that the 400 are not 400 independent trials, although this record does. Add for example: "The 40 charts of a world are read by the same two networks, so these are ten worlds, not 400 separate trials." No sentence claims more than it should.
2. Section 6, pale ink: "With five examples instead of one, every mean lies on the same side as here" leaves out that five examples do settle it: network minus stroke directions -2.7 +/- 1.0, behind in 10 of 10 worlds (one example: -0.7 +/- 1.4, ahead in 3). Say so.
3. "What we have not settled": "why the learned readers lose on other paper" is too wide for the network on pale ink with one example. Write "on specks and on the negative".
4. The choosing drawing does not say that its scores are invented; only the sentence above it and the text for screen readers do. Put "invented scores" into the drawing, for example in the axis label.
5. README: "about six minutes each" for `eye_charts.py` is the old estimate. The runs took 588 to 810 s of processor time: write "about eleven".
6. `data-provenance.md` says that the plan was written before the worlds were made, but not that one step of it was not followed. Add one sentence (time limit passed, the 160-sign scores kept, why).
7. Meta-Dataset "prints a column for each. Read the columns": in its Table 1 the sources are rows, the methods columns, and the summary is an average rank, not a mean. Write "a score for each source" in section 6 and in the closing table.
8. The two last lines of the `chart_line.py` output ("best score", "answers needed, best line = 1") stand on the short route but are explained only in the deeper part below. One sentence before the output is enough.
9. README places `two_readers.py` in section 3; it is used in practice 8.

### The departure from the plan

It could not have favoured a conclusion. The kept scores concern the far pair only. If they are dropped and the mean over the forty small charts serves as the reference, the count is the same: 5 of 400. Keeping them kept an arm and a bar that were frozen, and the decision came after one world of ten. `research.md` tells it honestly; the page needs nothing; the provenance file needs the sentence in minor 6.

### Checked with my own code (scratchpad/closure/metabench)

- From `runs/`: all scores at 1 and 5 shots with t intervals; the lead 0.10, 4.4, 21.4, 15.3; 455 against 11 mistakes; spreads and ratios 3.7 (2.5 to 5.4) and 3.8 (3.0 to 4.6); reversed 130, 8, 5, 0; both paper tables. All agree. World 718 made again without the networks: stroke directions and linear map equal in every one of 600 episodes on ordinary, easy and the three other papers; past and new signs separate. The exact chart score agrees with 600,000 dealt episodes on each of four charts (z from -1.1 to 0.9).
- Exact chances for 750 answers, best scores .653, .546, .500, all multiples, 1,133 and 94,838 answers, expected ratio 3.1, average ranks. The programs do what the text says. The four printed outputs are reproduced; `test_meta_bench.py` passes; 39 hashes agree; every source is older than the build start.
- Labs: 189 states of the line lab and all 40 of the charts lab at 390 px, 45 and 40 at 1280 px, each against my own calculation: none wrong.
- Browser at 390, 768 and 1280 px with a 32 px font, and 390 and 1280 px with 16 px: fonts held back 2.5 s, no overflow, split word, label fault, scrolling equation or console error; largest gap from a control to what it changes 235 px. Links exist.
- On page pictures: Setlur Figure 3 (20% and 0% with 64 classes, 9% and 0% with 351, of 552), both halves of Chen (Tables 3, A5) and A3, Hu Table 2 and its note on overlap, Huang Table 1, Ren Table 4, Meta-Dataset Table 1. As text: Snell Table 2 (49.42, own row, 64/16/20), Vinyals (80 and 20), McLean ("not comparable"), Lake 13.7%, VTAB row (30.6 to 95.9, mean 67.5), Bennequin. Issue 54 read through a page summary: a contributor, 6 November 2020, runs of 30, no accuracy given, warning about older data and copied code.
- All eight practices solved; only task 2 leaks. The points of the design review are on the page. 49.4 and 93.1: the text says at once that they are not ranked and the tags name the differences rightly. The remark on the negative is made about the network only. No contradiction with the split lesson or the exam lesson.
- As a learner: one story from eye chart to beetles, the plain answer is unmarked, the deeper parts can be skipped apart from minor 8.

### Not checked

- The networks were not trained again; their scores rest on the saved runs.
- Snell, Vinyals and McLean's sentence on comparability not as page pictures (no PDF here, none downloaded); the 4.5% of people in Lake not looked up again.
- 768 px with a 16 px font; the page of the task-shift lesson (M6), which does not exist yet.

## Corrections

25 December 2026, author, answering closure round 1. Every point is accepted.

1. **Blocking, practice 2:** the task now asks at 10 ways. My own calculation: 0.0158 near 98%, 0.1657 near 55%, ratio 10.5. `chart_line.py` prints 5 and 20 ways only and the line lab offers 5, 20 and endless ways, so neither gives the answer. `check_practice.py` changed with it.
2. Section 5: the 40 charts of a world are read by the same two networks, so there are ten worlds and not 400 separate trials.
3. Section 6: with five examples pale ink is decided against the network, 2.7 +/- 1.0 points behind, in 10 of 10 worlds. The numbers come from the runs (`palePaper5` in the results file).
4. "What we have not settled" speaks of specks and the negative only.
5. The choosing drawing says "invented scores, 10 ways" in its axis label.
6. README: about eleven minutes of processor time for a world (measured 588 to 810 s, mean 675); `two_readers.py` stands with practice 8.
7. `data-provenance.md` names the step of the plan that was not followed, when that was decided and why.
8. Meta-Dataset: a score for each source and an average rank as summary, in section 6 and in the closing table.
9. Section 3 explains "settled" and the last two lines of the program's output before the program.
10. `check_claims.py` writes the results to a temporary folder and compares them; it changes no file of the repository (hashes of the data files before and after compared).

Checked again after the changes: `test_meta_bench.py`, `check_claims.py` and `check_practice.py` pass; layout at 390, 768 and 1280 px, each with a measured root of 16 and 32 px (768 px with 16 px included), opening state and 17 lab states each: no fault. The changed drawing was looked at at 390 px with root 32 and at 768 px with root 16. Hashes in `ledger-row-proposal.json` written anew. Built only with `build-one-lesson.mjs`; the build folder is deleted and the server stopped.

## Closure recheck, round 2 (25 December 2026, independent reviewer)

**Verdict: ACCEPT.** The blocker and all nine minors are closed; no regression found.

Copy built from 23:38:14; the newest source is from 23:18:48; all 39 hashes agree.

- **Practice 2** at 10 ways: 0.0158 and 0.1657, ratio 10.5 by my own calculation. The program prints 5 and 20 ways, the lab offers 5, 20 and endless; the ratio stands nowhere outside the solution. Hint and solution fit the question.
- **130 of 400:** "these are 10 worlds, not 400 separate trials" stands beside the count.
- **Pale ink:** not decided with one example, 2.7 +/- 1.0 behind in 10 of 10 worlds with five; both agree with my figures from the runs. The answer and the closing table claim nothing against it. "Not settled" names specks and the negative only.
- **Choosing drawing:** "invented scores, 10 ways" is readable at 390 px with 16 and with 32 px.
- **README and provenance:** about eleven minutes (runs 588 to 810 s); the step not followed, when and why, in three plain sentences.
- **Meta-Dataset:** a score for each source and an average rank, as in its Table 1, in section 6 and in the closing table.
- **Program output:** "settled" and the last two lines are explained before the program, without the deeper part.
- **`check_claims.py`** passes and left the two data files untouched (time and hash the same before and after).
- **Browser** at 390, 768 and 1280 px, each with 16 and 32 px (768 with 16 now included), fonts held back: no overflow, split word, label fault, scrolling equation or console error. Lab states at 390 px (32) and 768 px (16) against my own calculation: none wrong.

Not checked, as in round 1: the networks were not trained again; Snell, Vinyals and one sentence of McLean were read as text only; the 4.5% for people in Lake; the task-shift lesson.
