## Author record

**Lesson:** Baselines, Advantage Estimation & GAE, row 13 of the Reinforcement Learning module. New lesson, built 24 December 2026 from `research.md` (design; design review resolutions in its section 11). This is the author's record, not an independent review.

**Scope.** Proof that a baseline leaves the average gradient alone, and where it fails; baseline of least variance against the value; n-step advantages and GAE; bias against exact advantages; lambda against gamma; ends, cuts and pieces that run out; normalising; learning with two critics. The policy gradient theorem and REINFORCE are recalled in one sentence with a link (topic note of 23 December 2026).

**Files.** `src/learn/data/topics/gae.jsx`; `src/learn/components/lesson-labs/gae-reading-flow/`; `src/learn/data/gae-model.js` (labs) and `gae-results.js` (written by `make_results.py`); `public/learn-code/gae/`.

### Checks

| Check | How | Result |
|---|---|---|
| GAE | `public/learn-code/gae/test_gae.py`: backward pass, literal mixture and one-flag library form on 500 random rollouts; lambda 0 and 1; both flags true; many environments; four wrong versions must fail | all pass |
| Exact tables | `baseline_table.py`, `lambda_error.py`, `normalise.py` list every walk or batch; the 20-day formula is checked against the list on 3 days | pass |
| Labs | `lab_values.mjs`, then `check_labs.py`: 2,299 baseline states, 231 lambda states, 8,019 rollouts against the programs | largest difference 2e-14 |
| Numbers in the text | A script looked up every decimal of sections 1 to 12 in the program outputs. The 13 it did not find were recomputed by hand or come from a cited paper | agree |
| Practice | `check_practice.py`: tasks 1 to 3 and 6, the test of task 4, and the code printed in task 5 | agrees with the solutions |
| Outputs on the page | `check_outputs.mjs` | the three printed outputs are found word for word in `baseline_table.txt`, `gae.txt` and `train_trail.txt` |
| Layout | `check_layout.mjs`: 390, 768, 1280 px at 16 and at a real 32 px default font: labels, overflow, split words, maths width, lines through labels | no findings at all six, repeated after the last text edits (in that repeat the browser crashed at 1280 px, 32 px while taking screenshots, after the audit had finished) |
| Lab states | `check_layout.mjs <size> sweep a/b/c` | 390 px at 16 and 32 px, 1280 px at 16 px: 475 states of lab A, 1,386 of lab B (594 at 32 px), 160 of lab C, no findings. The first sweep of lab B found a dotted line through a number; repaired and swept again. Lab C is a sample of its states |
| Text and console | `check_page.mjs`: KaTeX errors, leftovers, process words; console errors and warnings on load; undefined or NaN in every lab reading | none |
| Repository | `npm run check:content` | pass |

### Decisions a reviewer should know
- **Grid of step sizes extended before scoring.** Seven steps from 0.05 to 3.2 were tried first. Three arms chose the largest and one the smallest, so 0.0125, 0.025 and 6.4 were added for all arms. No choice changed. The 200 scored runs were made once, afterwards.
- **Warm-up.** It was added after pilots gave confusing results. The page tells this and shows the group without it, scored in the same way.
- **The interquartile mean hides about one run in five** of the best arm. The page says so and draws every run.
- **Mixture and backward pass agree only on rows that fit together** (the value after a row is the value before the next, inside a walk).
- **Library code** is labelled "not run here". Sources were read through a page reader on the main branches, not at a pinned release.
- **Causes.** The page says that its reason for the results without warm-up was not tested separately, that the policy also learns longer there, and that the grid of step sizes was extended.
- Practice 6(b) was changed at the end, because section 9 already answered the first version.
- Dropped from the design as separate drawings: the parabola and the rollout strip; both are in labs A and C.

### Honest limits
- All data is simulated and the trail is invented. The critic that knows only the day is blind on purpose.
- Tables only, no network. The page says that the runs show a mechanism and no setting for other tasks.
- "The critic is blind at first" as the reason for the results without warm-up is offered as likely. The runs with and without warm-up also differ in the number of policy updates (150 and 190).
- Sutton and Barto: only section 13.4 was read, in the shared text copy of the 2020 printing. The page cites that section.
- The one build made with 2.3 GB of free memory was below the agreed 2.5 GB; later builds waited.
- Lab sweeps were not run at 768 px. The static page was.
- No learner was observed.

## Closure, round 1 (25 December 2026)

**Verdict: NOT ACCEPTED.** Two small blocking defects; the mathematics, the runs and the sources hold.

### Blocking
1. **Practice 3, last question, is answered in the body.** Section 12, first table row: "Show the critic what the action changed. If you cannot, a larger λ". That is the repair the task asks for ("tell the critic that the deposit was paid"). Fix: change the last question to one the body does not answer (for example, how large the credit is at lambda 0.5 before and after the critic sees the deposit, and in which step it arrives), or reword the table row.
2. **Baseline lab: the round handle covers an axis number.** With baseline 0 the handle touches or covers the "0" of "60" (chance 0.40 to 0.55) and of "30" (0.15, 0.80, 0.85). Found at 768 px (16 and 32 px font) and at 1280 px (32 px). Fix: more room between the axis numbers and the left end of the axis (labels at about x0 − 8 units, x0 moved to match).

### Minor
- Boundary lab: the columns carry no step numbers, although text and slider speak of steps 0 to 5 and "cut after step 1" counts from 0. Print 0 to 5 above the columns.
- Section 11: "λ = 0.9 is now ahead of both 0 and 1" (no warm-up) has no interval on the page. It is +0.40 to +1.17 against 0 and +0.55 to +1.21 against 1. "No clear gain from seeing the rope" at lambda 1 has none either; own bootstrap: −0.13 to +0.27.
- Section 11 says the warm-up followed confusing trials, but not that the walks per update went from 4 to 8 at the same time. Only data-provenance.md says so.
- Lambda lab: the bars are rescaled to the tallest one in every state, and the amber frame (the chosen lambda) is not in the key. Say both.
- Chung and colleagues: research.md records that only the abstract and introduction were read. Say so in the reference. Also, "section 3" and "section 12" in the references mean sections of this lesson; write "of this lesson".
- Section 7, "This also settles the opening question": it explains the −1 of the one-step look; the question itself was answered in section 1. Reword.
- Section 12, "The batch mean hides it" stands close to practice 6(c); the last row could drop it.
- Drawing of the runs: the dotted lines (start 55.75, best without rope 65, best 68) are explained only in the text above. Name them in the key.
- Williams is not cited; nothing on the page claims anything from that paper, so this is optional.

### Checked
- Hashes: all 27 agree. Every source is older than the build start (23:27:37).
- Design review: all five required points are on the page.
- Own code (`scratchpad/closure/rl-gae/own.py`): 81 walks, all baseline averages and variances, best baseline 14.75, bias and variance for three critics, n-step looks, gamma table, explained variance, normalising table, practices 1, 2, 3 and 6(b); GAE against an independent mixture on 3,000 random rollouts with ended, cut and both flags, and hat A^lambda + V = G^lambda (largest difference 2e-15).
- Learning table from the saved scores: every mean, share and interval agrees within bootstrap noise. 260 runs trained again (seeds 2000 to 2009 of all 26 arms): equal to the saved scores to their 5 decimals. Tuning was not repeated.
- All seven shown outputs reproduce byte for byte; the program of practice 5 runs.
- Sources: titles of the seven arXiv papers and the JMLR address; the code of TorchRL, RLax, Stable-Baselines3 and CleanRL agrees with the text. The figures quoted from the papers were compared with research.md, not with the papers.
- Links of the built page: all lesson ids are in the catalogue, all files exist.
- Layout by script at 390, 768 and 1280 px (32 px font) and 1280 px (16 px); solutions opened at all three widths; drawings looked at for 1280/16, 390/32 and 768/32. No console errors.
- Lab sweeps: 768/16: 1,159 states of lab A, 1,386 of B, 399 of C; 768/32 and 1280/32: 1,108 states each over A, B and C. Every reading agrees with own formulas. Largest gap from a control to what it changes: 361 px.

### Not checked
- Lab sweeps at 390 px (done by the author), all 8,019 states of lab C, 768/16 as a static page by eye, 1280/32 by eye.

## Corrections (25 December 2026, author, after closure round 1)

**Blocking**
1. *Practice 3.* The last question no longer asks for the repair. It asks for the average credit at gamma 1 and lambda 0.5 before the critic sees the deposit (−1) and after (+5), and in which steps it arrives. `check_practice.py` computes both with the shipped `gae`.
2. *Baseline lab.* The axis starts at 34 units instead of 24, and its numbers end 9 units left of it. `check_layout.mjs` now also reports a round handle on or against a label. Sweeps: lab A, 475 states (baseline in steps of 1.25, chance in steps of 0.05), at 390, 768 and 1280 px in 16 and 32 px fonts: no findings.

**Minor**
- Boundary lab: a row "step" with 0 to 5 above the columns.
- Section 11: intervals for lambda 0.9 without warm-up; the interval at lambda 1 between the two critics (−0.13 to +0.28), printed by `train_trail.py print` as a new last line of each table. The reviewer's own bootstrap gave +0.27 for the upper end. The runs were not repeated.
- Section 11: walks per update went from 4 to 8 at the same time as the warm-up; both versions shown use 8.
- Lambda lab: the text says that the tallest bar always fills the height, its size is printed in the drawing, and the amber frame is in the key.
- References: "of this lesson"; Chung and colleagues marked as read in abstract and introduction only.
- Section 7: the sentence about the opening question reworded. Section 12: "The batch mean hides it" dropped.
- Drawing of the runs: the three dotted lines are named in the key.
- Williams: not added, because nothing on the page rests on that paper.

**Found while rereading every summary against all 26 arms**
- Section 12 said that better sight removes "bias and noise together". The table in section 7 shows more variance with the better critic at the same lambda. It now says that better sight removes bias, and that a smaller lambda can then remove noise.
- Without warm-up the critic that knows only the day no longer separates lambda 0 and 1 in points (−0.14 to +0.48). The page now says so beside the shares.
- Two arms can also differ in their chosen step size: said on the page.
- "The policy has given up the rope" is now "may give up", as part of the reason that was not tested.

**Checks after the edits:** KaTeX, leftovers, `npm run check:content` and `check_practice.py`: clean; the three outputs on the page match their files. Static layout at 390, 768 and 1280 px in both fonts: no findings (the root font size printed in every run was 16 or 32 px). The first run also reported the numbers 1 to 3 inside the circles of the trail; they stand there on purpose, so the new test covers the labs only. Lab B: 1,386 states at 390 and 1280 px (16 px), 594 at 390 and 768 px (32 px). Lab C: 160 states at 390 px (both fonts) and 1280 px (16 px). No findings, and no undefined or NaN in any reading. All changed places were looked at in screenshots at 390 and 1280 px.

The sweeps of lab A at 768 px and at 1280 px with 32 px ran one build earlier. After it only two sentences changed, and in lab B the height and the axis labels. Labs B and C were not swept again at every size.

## Closure, Round 2 (25 December 2026)

**Verdict: ACCEPT.** Both blocking defects and all minors of round 1 are closed. No regression found. No new defects.

- **Practice 3.** By hand and with the shipped `gae`: at gamma 1 and lambda 0.5 the credit is −3 + 8/4 = −1 with the blind critic (TD errors differ by −3 now and +8 two steps later) and +5 with the exact one, all of it in the present step, for lambda 0, 0.5 and 1. The question names gamma, lambda and an exact critic, so it has one answer. The body gives the method on the trail, not this answer.
- **Baseline lab.** No handle touches a label at any swept chance (all 19 values, 17 baselines, close steps near 0) at 768 px (both fonts) and 1280 px with 32 px.
- **Intervals**, own code, two bootstrap seeds: lambda 0.9 without warm-up +0.40 to +1.17 and +0.55 to +1.21; rope minus day at lambda 1 −0.13 to +0.28.
- **The four sentences the author changed** agree with the runs, the tables and the closing. Day only without warm-up, 0 minus 1: −0.14 to +0.48, with 0% and 70.5% carrying. Chosen steps differ between arms (0.0125 to 6.4 tried, 0.05 to 3.2 chosen). In the table of section 7 the exact critic has more variance than the blind one at every lambda below 1; the new wording of section 12 claims bias first and noise through a smaller lambda, which the table supports.
- **Minors:** step row 0 to 5, walks 4 to 8 beside the warm-up, "tallest" printed and equal to the largest computed bar in every swept state, amber frame in the key, dotted lines named, reference wording: all read as rendered.
- **Sweeps on this build:** 768/16 and 1280/32: 1,184 states each over labs A, B and C; 768/32: 722 states over A and C. No findings; every reading equals own formulas. Largest control gap 361 px.
- **Regressions:** all 27 hashes agree; newest source 01:32:55, build 02:08:49; seven program outputs reproduce byte for byte; `check_practice.py` runs clean; the three outputs on the page equal their files; 16 internal links resolve. Static layout with solutions open at 390, 768 and 1280 px, measured root 16 and 32 px: no findings, no console errors.

Not checked: `check_outputs.mjs` did not start here (it needs an environment variable for the browser package); the same comparison was made with own code. Lab B at 768/32 was not swept again (the author did). No training was repeated in this round. Lab C was sampled.
