## Author record

**Lesson:** Distributional RL (C51, QR-DQN, IQN), row 11 of the Reinforcement Learning module. New lesson, built 24 December 2026 from `research.md` (design; stage 2 resolutions in its section 13).

**Scope.** Return as a random variable, distributional Bellman equation and contraction, greedy backup, C51, quantile regression, QR-DQN, IQN, worst-share choice and time-inconsistency, why it helps agents that act by the mean. DQN itself, Rainbow's other parts and constrained problems belong to other rows.

**Files.** `src/learn/data/topics/distributional-rl.jsx`; `src/learn/components/lesson-labs/distributional-rl-reading-flow/`; `src/learn/data/distributional-rl-models.js` (labs) and `distributional-rl-results.js` (written by `make_results.py`); `public/learn-code/distributional-rl/`.

### Checks

| Check | How | Result |
|---|---|---|
| Programs | `public/learn-code/distributional-rl/test_all.py` | all pass |
| Labs | `lab_values.mjs`, then `check_labs.py`: 833 fits and 420 plans (share c from 0.05; the lab itself starts at 0.1) against the Python programs | largest difference 3e-11 |
| Practice | `check_practice.py` computes all seven tasks and runs the code printed in tasks 2 and 7 | agrees with the solutions |
| Outputs on the page | `check_outputs.mjs`: each rendered output against the saved file; anchors against the linked lesson's headings | all found; the practice output is checked by `check_practice.py` |
| Layout | `check_layout.mjs`: 390, 768, 1280 px at 16 and at a real 32 px default font; labels, overflow, split words, maths width, lines through labels | nothing found at the six sizes. The last build after that changed one sentence of prose |
| Lab sweep | `check_layout.mjs <size> sweep`: fit lab (all 833 settings) and plan lab (all 399) at 1280 px; level lab at every second level and every 0.5 of the place, with the draw buttons at some; a coarser set at 390 px with 16 and 32 px fonts. `check_reads.py` compares the 1280 px readouts with the programs | no label, overflow or line problem in any state; 833, 310 and 399 readouts, none wrong |
| Text | `check_page.mjs`: KaTeX errors, leftover commands, process words | none |

### Decisions a reviewer should know
- **The mean experiment changed its conclusion** after the design review: see `research.md`, section 13, point 4.
- **The network experiment is not tuned** and does not rank the heads.
- **Two quantile weights.** A slip in the QR-DQN paper stays in `research.md` only.
- **Not verified at the source:** Bäuerle and Ott 2011 (listing only; credited for the budget idea by way of the book and Lim and Malik).
- **Library route** (`sb3-contrib`) is labelled "not run here"; its defaults were read in the documentation.

## Closure (round 1, 24 December 2026)

Independent reviewer; build of 22:19:42, every topic source older. Own code and output: `scratchpad/closure/rl-distrl/`.

**Verdict: NOT ACCEPTED.** Six blocking defects, all in wording or small drawing labels; no experiment needs a new run.

### Blocking
1. **Section 6, sideways average.** The page says "Suppose the laws at the next states are known exactly" and then gives −1.56, −1.56, 6.88, 6.88 at distance 1.01. Those are the settled atoms after the shortcut has been repeated for ever, with a wrong law at raw. From exact next laws the four averages are −1.68, −1.36, 6.63 and 7.28, distance 0.81 (0.6·(−1, −1, 8, 8) + 0.4·(−2.71, −1.9, 4.58, 6.2)). The right-hand panel of the drawing has the same fault: its dashed law is not the average of the two laws drawn beside it. Fix: use the one-step numbers in text, drawing, alt text and program, or say that both rules are repeated until they settle and redraw to match.
2. **Section 8, "Or change the goal": "it is harsher".** False in general, and the cited paper says the opposite can happen (Lim and Malik, section 2.1: the stepwise measure can be overly optimistic in some cases and overly conservative in others). Counterexample, c = 0.5: a fair coin leads to a sure 1, or to 0 with chance 0.1 and 100 with chance 0.9. Whole-return worst half 0.9, stepwise 1. Fix: say it can be harsher or milder.
3. **Section 9.2, one long tail: "there the rare large values carry much of the mean, and 32 levels hardly see them".** A cause without a test, and it does not hold for the error shown. The settled mean at raw with 32 exact quantiles is 2.664 against 2.656, an error of 0.008; the bar shows 0.22. The learned mean is still climbing from its start at 0: median signed error at step size 0.5 is −0.55, −0.17 and −0.04 after 200, 1,000 and 5,000 updates (300 runs). Fix: delete the cause, or give this one.
4. **Section 9.2, "So the bounded step is a real advantage in some problems".** The runs compare two whole methods; nothing separates the bounded step from averaging quantiles. Fix: "So learning quantiles is an advantage in some problems".
5. **Section 7, "C51 and IQN stay a little further away than their exact backups".** IQN's median is 0.380 against 0.174, more than twice as far, and its nearest seed is 0.317. By the page's own check in section 10 ("about as close ... much further means a mistake or too little training") this needs to be said. Fix: give IQN's numbers and say that the cause was not tested.
6. **Unnamed scales.** The seeds drawing has an axis 0 to 0.5 with no name (it is W₁ to the exact law), and the bars of the TD-against-quantiles drawing are not named (median absolute error of the mean at raw). Only the alt text says so. Name both on the page. The return axes of the other plots should be named too.

### Minor
- Gamma is not explained in a sentence at first use (batch rule).
- The cut-off in CVaR is written b, which rl-terms.md keeps for beliefs; use another letter or say so.
- The heads drawing shows 51 places for QR-DQN, the table under it 200: say that 51 is our program's number.
- "A single atom is 4.26 away": the atom at the mean is. The best single atom is 4.22 away.
- "The same 20,000 logged steps": the same for the four heads, but each seed has its own log. The step size also falls to 0; say so.
- Lyle and colleagues: with networks C51 was generally better, their other distributional agent was not. With fixed features (up to 624) neither beat the ordinary one.
- C51 178% and Rainbow 230% here, 164% (distributional DQN) and 223% in row 10: two papers. One sentence would prevent confusion.
- The change of score (from root-mean-square to median error) after a first result was seen is told only in `data-provenance.md`.
- "The three heads" table at 390 px with a 32 px font turns into cards that begin with a bare colon (": Output per action"), because its first heading is empty. Give that column a name.
- Program docstring times in `sampled_updates.py` (2 s, 1 and 2 minutes) differ from the README (20 s, 5 and 5 minutes).

### Checked
- Design review: points 1 to 5 are on the page.
- Own code: exact laws; projection; every settled C51, quantile and Huber number; 4.259, 0.141, 0.248, 0.174; contraction ratios on 400 random pairs (W₁, W₂, W∞ at most 0.9, Cramér at most √0.9; quantile projection never expands W∞ but can expand W₁); near-tie 2.7 and 0.054; Huber gradient by hand against autograd (4e-16); CVaR plans and budgets. The seven practices agree by hand; parcel program identical.
- Reruns: all ten seeds of all four heads, equal to the saved W₁. Mean experiment: all ten saved rows (500 runs each) reproduced, and 1,500 new runs per row keep every conclusion. Matched tables: own learner, 12 new runs per range (0 of 22,570 choices differ; range cut at 8, 39%). `kiln`, `backup_and_project`, `tail_choice` and `quantiles` outputs identical.
- Ranking: none found. The late sale is disclosed beside the claim, and "quantiles for heavy tails" is not claimed.
- Papers (text copies): C51, Rowland 2018, QR-DQN, IQN, Rowland 2023 and 2024, Lyle, Farebrother, Lim and Malik.
- Labs: level lab at all 19 levels by every 0.5 of the place, and both draw buttons at all 19 levels, at 390 and 768 px with 16 and 32 px fonts; every 0.05 of the place at five levels at 1280 px; fit lab (833) and plan lab (399) complete at 390 and 768 px, both fonts. No label, line or overflow fault. Readouts recomputed (every fourth place count in the fit lab): none wrong. The plan lab's plan equals the budget optimum at all 399 settings. Largest gap from a control 650 px.
- Hashes: 24 of 24 match. CSS braces balance.
- Page: direct load at 390, 768 and 1280 px with 16 and real 32 px fonts, script audit clean at all six, drawings looked at in each width and font (a sample of the 768 px sheets). No console errors, clipped mathematics or split words.
- `test_all.py`: all pass.
- Not checked: the MIT Press book and Wang 2023 beyond the abstract; Dopamine and sb3-contrib pages; `matched.txt` and `means.txt` as whole program runs; the level lab at every 0.05 for all levels.

## Corrections (24 December 2026, after closure round 1)

**Blocking**
1. Section 6 now takes one backup from exact next laws everywhere: −1.68, −1.36, 6.63, 7.28 at distance 0.81, against 0.44 for mixing first. `backup_and_project.py` computes and prints both. The second panel of the drawing shows the two laws as four atoms each and their average, level by level; the alt text gives the numbers.
2. Section 8: the stepwise measure "can be harsher" (kiln, always plain: −1.64 against 0.24) and "can also be milder" (the reviewer's coin and lottery: 1 against 0.9). Both are computed in `test_all.py`.
3. Section 9.2: the cause "32 levels hardly see them" is deleted. The page gives the climb from 0 instead, with the output of a new small mode, `sampled_updates.py climb`: 2.664 for 32 settled exact quantiles against 2.656; signed median error −0.51, −0.18 and −0.02 after 200, 1,000 and 5,000 updates (300 new runs, step size 0.5).
4. "So learning quantiles is an advantage in some problems".
5. Section 7 gives the medians (C51 0.23 against 0.14, IQN 0.38 against 0.17), points to the check in section 10, names three candidate causes and says that none was tested.
6. The scales are named on the page: seeds drawing "W₁ to the exact law at raw"; bars "median error of the mean at raw"; every return axis, in the labs too.

**Minor**
- Discount explained at first use. The cut-off is "budget", written bud, never b.
- The drawing's 51 places for QR-DQN are our program's; the paper uses 200.
- "One atom at the mean is 4.26 away, and even the best place for a single atom is 4.22 away."
- Each seed has its own log, shared by the four heads; the step size falls to 0.
- Lyle and colleagues reported as the paper has it.
- The module editor's sentence on differing medians (C51 164% or 178%, Rainbow 223% or 230%) stands directly under the table. The table caption already named the IQN paper and its evaluation.
- The change of score is told on the page.
- The first column of the heads table is named "Property". Program times agree with the README.

`estimate_means` now returns signed errors and its caller takes the size. Two saved rows were recomputed and are identical, so `means.txt` and `means.json` were not run again.

**Checked after the corrections.** Every link on the built page: lesson ids against `navigation.js`, own files served, anchors found in the linked lessons' source. Layout at 390, 768 and 1280 px with 16 and 32 px fonts: nothing found. Sweeps of all three labs at 1280 px, and coarser at 390 px with both fonts: nothing found. Readouts at 1280 px against the programs: none wrong. All changed drawings looked at in 390 and 1280 px. `test_all.py` and `check_practice.py` pass.

### 25 December 2026, after closure round 2

**Blocking.** Section 9.2 no longer gives the climb from 0 as the cause; item 3 above was incomplete, because it used signed errors only. The paragraph now asks how far the learned mean is below the true one and how large the error is, says that the 32 levels themselves cost little (2.664 against 2.656), and adds the median sizes 0.51, 0.22 and 0.19 with the two sentences from the closure note. `climb` prints signed errors and sizes; its docstring, the README row and the row in `data-provenance.md` ask the same question. `climb.txt` was run again: the signed errors are as before, and the page equals the file.

**Minor.** `tail_choice.py` calls the budget `budget` in `main`; its output is identical. Section 10: "a mistake, too little training or unsuitable settings".

**Checked.** `test_all.py` and `check_practice.py` pass. On a new build every saved output shown on the page equals its file. The changed paragraph, output and list item were looked at in 390 and 1280 px: no page overflow, no page errors. Not run again: the other programs, the lab sweeps and the other widths, since nothing there changed. `Table` was left alone as asked.

## Closure, round 2 (25 December 2026)

**NOT ACCEPTED: one blocking defect left, two sentences and one question in a docstring.** Everything else asked for in round 1 is done and checked.

**Blocking**
1. *Section 9.2, one long tail.* "Are 32 levels too few for that tail? No ... The learned mean is still climbing from its start at 0" gives the climb as the reason why quantiles are worse. The docstring of `climb` ("Is it the 32 levels, or the time it takes to rise from 0?", printed on the page) and the row for `climb.txt` in `data-provenance.md` put the same choice between two causes. The numbers are right, but they do not show this. In the author's own 300 runs the typical size of the error is 0.51, 0.22 and 0.19 after 200, 1,000 and 5,000 updates. After 5,000 updates the climb is over (signed −0.02) and the size has hardly fallen since 1,000; TD at its step size 0.01 stands at 0.13. The scatter between runs is about 0.18 at both times. So the climb explains the error after 200 updates at this step size, and little of it after 1,000. My round 1 note offered this cause; it looked at signed errors only and was incomplete.
   *Fix:* after "−0.02 after 5,000" add: "But that is only part of the story. The median size of the error is 0.51, 0.22 and 0.19: after 5,000 updates the climb is over, and single runs still miss by about 0.2." Let `climb` print the sizes too, and change the question in the docstring and in `data-provenance.md` to one that does not offer only two causes, such as "How far is the learned mean still below the true one, and how large is the error?"

**Minor**
- The printed `tail_choice.py` still calls the budget `b` in `main`; the text and the formula use bud.
- Section 10 names "a mistake or too little training" for a distance well beyond the exact backups; section 7 also names drawn levels and step size. "or unsuitable settings" would join the two.

**Checked, own code**
- Section 6: −1.684, −1.36, 6.632, 7.28 at 0.805; mixing first 0.438. Text, drawing, alt text and program agree.
- Section 8: −1.643 against 0.2375; 1 against 0.9; the lottery's worst half 80.
- Section 9.2: 2.664 against 2.656. Own learner, two new seeds of 300 runs: −0.51 / −0.18 / −0.01 and −0.53 / −0.16 / −0.01. "Learning quantiles is an advantage in some problems": yes.
- Section 7: medians, three untested candidates, pointer to section 10: yes. 4.26 at the mean, 4.22 at best (place −1).
- `means`: the whole program run again, all five sales, tuning included: every step size, every single error and every interval identical to `means.json`.
- `climb.txt`, `backup_and_project.txt`, `tail_choice.txt`, `quantiles.txt` rerun: identical. `test_all.py` and `check_practice.py` pass. Hashes 25 of 25. The 18 program files are served as they are in the repository. No source is newer than the build.
- Names on the seeds drawing, the error bars and every return axis, labs included: yes. The sentence on Atari medians is word for word, directly under the table.
- Page and all three labs at 390, 768 and 1280 px, measured root font 16 and 32 px: no fault, no console error. The labs were swept more coarsely than in round 1, and the readouts at the same settings are the same as then.

**Not checked:** drawings at 768 px and at 1280 px with the 32 px font by script only, not looked at; the four heads and `matched` not run again (unchanged since round 1).

## Closure, round 3 (25 December 2026)

**ACCEPT.** Nothing remains open.

- *Section 9.2, as rendered.* The paragraph asks how far the learned mean is below the true one and how large the error is, and answers both. The climb is called "only part of the story". No other place on the page, in the program texts, the README or `data-provenance.md` gives the climb as the cause.
- *`climb.txt`.* Rerun: identical. Signed −0.51, −0.18, −0.02; size 0.51, 0.22, 0.19. The page says the same.
- *Minors.* `tail_choice.py` uses `budget` throughout, and its output is identical on a rerun. Section 10 reads "a mistake, too little training or unsuitable settings".
- *Files.* Hashes 25 of 25; all files in the program folder are served as they are in the repository; no source is newer than the build. `test_all.py` and `check_practice.py` pass; `quantiles.txt` reruns identically.
- *Page.* Compared with the round 2 text, only the passages named above changed. Script audit at 1280 px / 16 px and 390 px / 32 px (measured root font): no fault, no console error. Other widths and the labs were not run again, since nothing there changed.
- *Lab readouts, from round 2.* All 3,324 readouts of the round 2 sweeps (three labs; 390, 768 and 1280 px; 16 and 32 px fonts) were recomputed with own code: none wrong.

## Edits after the read-through of the whole module (25 December 2026)

Four readers read the 32 lessons in order. Following their reports, the editor changed sentences and links in the lesson text only (terms, pointers to the owning lesson, claims that disagreed with another lesson). No result, program or lab changed. The changed passages were looked at in a browser at 390 and 1280 px; there was no page overflow and no page error.
