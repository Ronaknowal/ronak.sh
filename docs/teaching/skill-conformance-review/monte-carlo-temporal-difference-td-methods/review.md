## Author record

**Lesson:** Monte Carlo & Temporal Difference (TD) Methods, row 3 of the Reinforcement Learning module. New lesson, built 24 December 2026 from `research.md` (design, design review, stage 2 resolutions in its section 12).

**Scope.** Prediction for one fixed policy: first- and every-visit Monte Carlo, TD(0), target bias, n-step returns, batch answers, lambda-returns, traces, when the two views agree, step sizes, cut-off episodes, measured learning. No control, no action values, no importance ratios.

**Files.** `src/learn/data/topics/mc-td.jsx`; `src/learn/components/lesson-labs/monte-carlo-td-reading-flow/`; `src/learn/data/mc-td-model.js` (labs) and `mc-td-results.js` (written by `make_results.py`); `public/learn-code/mc-td/`.

### Checks

| Check | How | Result |
|---|---|---|
| Update rules | `public/learn-code/mc-td/test_predict.py`: offline views, no repeats, lambda 0 and 1, true online against the literal online forward view, batch TD against the counted model, ends and cuts, unseen states, plain against fast learners | all pass |
| Courier grid | same file as `public/learn-code/mdp/courier_grid.py`; the test compares the text and the arrays, and the process of this lesson with `step()` | equal |
| Labs | `lab_values.mjs`, then `check_labs.py`: 1,275 piles, 396 looks, 220 sheets against the Python programs | largest difference 3e-13 |
| Practice | `check_practice.py` computes tasks 1 to 4 and 6(c), and runs the code printed in tasks 3 and 5 | agrees with the solutions |
| Outputs on the page | `check_outputs.mjs`: each rendered block is part of the saved output | all found |
| Layout | `check_layout.mjs`: 390, 768, 1280 px at 16 and at a real 32 px default font; labels, overflow, split words, maths width, lines through labels | see "Layout results" |
| Text | `check_page.mjs`: KaTeX errors, leftover commands, process words | none |

### Decisions a reviewer should know
- **Short walk added.** It was added before the final runs and not piloted. It changes only the number of states, and turned the result around: n = 1 is best there. The page therefore gives no rule for n.
- **Courier grid file replaced.** The shared file changed its sampling after it was first copied. The learning runs draw from this lesson's own process, built from the arrays, not from `step()`. They were run again after the replacement.
- **Sutton and Barto.** Only the draft of 2014 to 2015 could be opened. The page cites it as a draft, with no section numbers of the published book.
- **RLax route** is labelled "not run here".

### Honest limits
- All data is simulated. The repair desk is invented.
- Step sizes were tried on a grid with a factor of 1.52 between neighbours; a finer one could move the medians a little.
- The reason given for the difference between the two walks is offered as likely. Only the number of states was varied.
- Singh and Sutton (1996) was seen as an abstract only and is not cited on the page.

### Layout results
- All six width and text-size pairs: no fault found (`evidence/layout.txt`).
- Lab states, 390 px at 16 and 32, 1280 px at 16, and 768 px at 32 for the look and views labs: 396 looks, 1,280 piles, 216 steps, no fault (`evidence/lab-sweeps.txt`). At 390-32 the pile lab first drew "no visits" over the line of the true value; fixed and swept again.
- Largest distance from a control to the drawing it changes: 727 px at 390-32 (screen 844), 965 px at 768-32 (screen 1024), 587 px at 390-16. To achieve this the controls inside the labs stop growing at 0.92rem or 4.8% of the lab width; the result sentence keeps the reader's full size.
- Not swept: 768 px at 16, 1280 px at 32, and the pile lab at 768-32. Their starting states are covered by the first line.
- Contact sheets of the drawings, tables and labs: `evidence/figures-390-32.png`, `evidence/figures-1280-16.png`.
- The link into the RLHF lesson was checked against its heading, not in the browser, because that lesson was not in the test build.

## Closure, round 1 (24 December 2026)

**Verdict: NOT YET. Seven blocking points, all small text, drawing or code changes. No experiment has to be rerun unless the author wants the first-visit arm of point 1 on the page.** All sources are older than the build start (21:23:02). All 27 hashes match.

### Blocking
1. **Section 8, a cause that a test does not support.** "about 0.02, because a noisy target allows only small steps" and "the full return drowns it in noise". The full-return arm updates every visit, so on the long walk one return is applied to the same state many times. Own test (own code, 60 tuning and 200 scoring seeds, same twelve steps, same full return but first visit only): best step 0.19 instead of 0.02, median error 0.375 instead of 0.486, close to n = 1 (0.356). Noise is unchanged per return, so repeated visits explain a large part. Fix: name repeated visits, drop "because a noisy target..." and "drowns", and say that "to the end" means every-visit; or add the first-visit arm.
2. **Section 8, `CurveFigure`.** Each world is drawn on its own scale (the dashed lines for 0.55, 0.47 and 3.28 fall on one vertical line) with no number on the axis and no warning. Fix: print a number at the axis end of each world, or the medians beside the bars, and say that the scales differ.
3. **What the axes show.** `ArrivalFigure` and `StepSweepFigure` have no name for the vertical axis (hours of typical error at Post; mean error over the first 10 episodes, defined only after the drawing). `LookFigure` and its lab do not name the bar height (squared error), `MixFigure` not the bar length (weight). Fix: a label or key line in each.
4. **Definitions that later lessons use are incomplete.** (a) The n-step return says only what happens when the job ends within n steps; say also that at a cut after k rewards the target is those rewards plus gamma^k V(last state), and that a lambda-return starts from that V. (b) The trace never says that all marks are 0 at the start of each episode. (c) gamma is used without the one plain sentence the module requires (a reward k steps later counts gamma^k).
5. **Practice 5 solution breaks the cut rule.** `forward` starts from G = 0 and has no case for a cut. One-step cut sheet, reward 1, V(next) = 20, lambda 0.5: forward 11, backward 21, `predict.py` 21. The tests use only finished sheets, so they pass. Fix: start G from `next_value` of the last row, as `lambda_returns` does, and include cut sheets in the test.
6. **Three sentences that are wrong or too wide.** Section 5, "When do the two agree? When a state has nothing to learn from the other sheets": at Test every sheet is already used, yet the table shows 3.14 and 3.25; restrict it to first-visit averages, or add that no state comes back. Section 5, "for any size of pile": four sizes were tried. Section 8, "try a few values between the two ends": on the short walk the best was an end, n = 1; say "including both ends".
7. **The opening question is not answered at the end.** Add one plain sentence for the customer at the counter (about 4 hours; the eight sheets say 3.25 by TD, 3.57 by Monte Carlo) and how the drawer gives it.

### Minor
- Sources: replace the 2014 to 2015 draft by the second edition, 2020 printing. Checked there: 5.1 (first and every visit); 2.5, equation 2.7 (step conditions); 6.1 (TD(0), Monte Carlo and DP targets); 6.3 with Examples 6.3 and 6.4 (batch answers, certainty equivalence); 7.1, equation 7.3 (error reduction), Example 7.1 and Figure 7.2 (the 19-state walk, first 10 episodes: our long walk is this experiment, so credit it beside the walk and in data-provenance.md); Exercise 7.3 (would a smaller walk change the best n: our short walk answers it); Figure 8.11 (depth and width); 12.1 (lambda-return); 12.2 with Exercises 12.3 and 12.4 (TD errors, offline equality, bound largest at lambda 0); 12.4 and 12.5 (online forward view, true online TD, dutch trace). No statement of the page contradicts these.
- "Practice runs" (section 8, `StepSweepFigure` label, learning_curves.py, data-provenance.md): the module keeps "practice" for exercises. Use "tuning runs".
- "every value becomes too low" at a cut: true here because hours are positive. Say "here".
- "Only after 8 is it larger": the every-visit error is already larger with 7 jobs (2.67 against 2.57).
- "Steps that fall more slowly ... did best here": from 100 jobs on; with 10 jobs, 10/(9 + k) is behind 1/k.
- "there is a best step": best of the twelve tried; for the full return 0.015 and 0.023 are level.
- "(planned)" stands on two links only; the coordinator settles this for all neighbours.

### Checked
- Design review points 1 to 5: all met on the page.
- Own code, no imports from the lesson: true values, variance 18, first and every visit, bias and variance tables, eight sheets with all sums, both shops of the arrival drawing, TD(0) pass, lambda-return, traces, 35.7 / 6.2 / 0.6%, cut-off values 2.5, 2.0 and 1.75, practices 1 to 4 and 6. Learning on fresh seeds: long walk n = 4 0.258, n = 1 0.356, full return 0.486; short walk n = 1 0.215, best of the n tried. The grid world was only rerun with the author's program.
- All programs rerun: printed output equal, learning_curves.json and batch_answers.json byte for byte. `tune` was not rerun.
- No practice answer found in the body, labels, lab states or outputs.
- Drawings and tables at 390, 768 and 1280 px, 16 and real 32 px: no overflow, clipping, overlap, split words or console errors.
- Lab readouts: all 2,996 states recomputed with own code, none wrong.
- Labs: every state at 1280-32 and 390-32 (2,996 each), pile at 768-32 (1,280), 1,892 states at 768-16: no fault. Largest gap from control to what it changes: 457 px at 1280-32, 450 at 390-32, 329 at 768-32, 316 at 768-16.
- Lab controls at 390-32: 16.8 px text, buttons 40 px high. Readable and usable; accepted.
- Reading as a beginner: terms come before use apart from point 4, the sections follow on, the story opens before section 1 and is carried through apart from point 7.

Evidence: scratchpad/closure/rl-mctd/ (recompute.py, learn.py, p5.py, reads.py, sweep.mjs, shots/).

## Corrections (author, 24 December 2026, after closure round 1)

| Point | What was changed |
|---|---|
| 1. Small step of the full return | "To end" is now named as one update for every visit; both sentences about noise are gone. New program `first_visit.py` (own code; tuning seeds 5000 to 5049, scoring seeds 6000 to 6199, same twelve steps) and a new part of section 8 with a table. Long walk: step 0.02 and error 0.477 with every visit, 0.28 and 0.372 with the first only, TD(0) 0.356. Short walk 0.400, 0.341, 0.218. Grid: the interval of the difference holds 0. The page says that the test was added after the results were known, and that the rest of the gap was not tested |
| 2. `CurveFigure` | Medians beside the bars, 0 and the value of the starting guess under each axis, "each world has its own scale" |
| 3. Axes | Named in the arrival, step-size, look-ahead (drawing and lab) and mixture drawings. The search also found the pile lab ("value, in hours") and the depth drawing (its key now says one step or until the end) |
| 4. Definitions | Discount in one sentence at first use; n-step target at a cut after k rewards; starting number of the lambda-return at an end and at a cut; marks 0 at the start of every episode; the proof says that its last bracket is 0 in both cases |
| 5. Practice 5 | The forward scan starts from `next_value` of the last row; the test runs on 250 finished and 250 cut sheets; the solution says what goes wrong otherwise. `check_practice.py` runs the printed code |
| 6. Three sentences | At Test: first-visit average against every-visit average, with the reason. "At all four sizes that we tried". "Including both ends" |
| 7. Opening question | Answered in section 9: about four hours, both ways to get it, what the eight sheets say, and that it is a mean |

**Minors.** Sources now name the 2020 printing by section; each place was looked up in the text of the book. Example 7.1 is credited beside the long walk and in `data-provenance.md`, with Exercise 7.3. "Tuning runs" instead of "practice runs". "Here all hours are positive". The visits table shows 1, 2, 6 and 7 jobs, where the errors cross. The step schedules are compared from 100 jobs on. The best step is "of the twelve we tried", and 0.015 is named as equally good. The "(planned)" labels were left to the coordinator.

**Other causes named without a test.** The slow start of n = 1 on the long walk is still called likely, not shown. The remark that a long look "still brings its noise" on the short walk was removed.

**Reruns.** `look_ahead.py` (new rows), `first_visit.py` (new), `test_predict.py` (13 checks, one new). `learning_curves.py` changed in its comment only; its printed output is the same. All drawings, tables and labs were looked at again at 390 and 1280 px (16 px text) and at 390 px with 32 px text. The changed paragraphs were read in the source and checked by the layout script at all six sizes, not looked at one by one in the browser. The look-ahead and pile labs were swept again at 390-32 only. Results: `evidence/layout-corrections.txt`.

## Closure, round 2 (24 December 2026)

**Verdict: NOT YET, for one sentence. Six of the seven points are closed, and point 1 is closed except for its last claim.** All sources are older than the build start (23:10:01); all 30 hashes match.

### Blocking
1. **Section 8, "So the repeated visits explain a large part of what holds the full return back on the walks, but not all of it."** True on the long walk, not on the short one. Share of the gap between every-visit full return and TD(0) that first-visit updating closes, from first_visit.json: long walk 87% of the medians (80% of the means); short walk 33% (32%). On the short walk about two thirds remain. Fix, for example: "On the long walk the repeated visits explain most of the gap to TD(0). On the short walk they explain about a third. TD(0) stays ahead on both, by a little on the long walk and clearly on the short one."

### Minor
- data-provenance.md, "and a review of this lesson": a process word in a file readers open. "Added after the runs above" is enough.

### Closed and checked
- Point 1: small step no longer blamed on noise; order of the test stated; the grid's null result stated plainly; the rest named as not tested. `first_visit.py run` gives a byte-identical first_visit.json and the same output. My own learners in round 1 gave the same picture.
- Point 2: medians, 0 and the starting guess printed for each world, "each world has its own scale". Point 3: every axis or bar named. Both looked at at 390-32, 768-32 and 1280-16.
- Point 4: discount, n-step target at a cut, start of the lambda-return and traces of 0 agree with rl-terms.md. The bracket in the proof is 0 at an end and at a cut: correct.
- Point 5: printed code run on 4,000 own sheets (half cut), discount and lambda per state random, against a brute-force mixture of n-step targets: none wrong. The one-step cut sheet gives 21.
- Points 6 and 7: correct. Half of the radios over the counter need one hour; both answers tend to 4 because this shop's state is enough.
- `look_ahead.py`, `learning_curves.py print` and `test_predict.py` rerun: equal output, all checks pass. The visits table (1, 2, 6, 7 jobs) agrees with my exact and sampled values.
- Whole page at six sizes: no overflow, overlap, split words or console errors. Look-ahead and pile labs, all 1,676 states at each of 768-32, 1280-32, 768-16, 1280-16 and 390-16: no fault; largest gap 329 px.

24 December 2026, after round 2 (coordinator): the concluding sentence of section 8 now gives the two walks separately, as the reviewer asked (gap closed: 87% long, about a third short, from the medians in first_visit.json); process wording removed from data-provenance.md; hashes refreshed.

## Closure, round 3 (24 December 2026)

ACCEPT. Source check only: the new sentence in section 8 fits `first_visit.json` (gap to TD(0) closed: 87% on the long walk, 33% on the short one; TD(0) ahead by +0.016 to +0.035 and +0.113 to +0.125). The text of `mc-td.jsx` differs from the round 2 build in that paragraph only, `data-provenance.md` differs in the one removed phrase, and all 30 hashes match. The edited paragraph was not viewed in a browser.

## Edits after the read-through of the whole module (25 December 2026)

Four readers read the 32 lessons in order. Following their reports, the editor changed sentences and links in the lesson text only (terms, pointers to the owning lesson, claims that disagreed with another lesson). No result, program or lab changed. The changed passages were looked at in a browser at 390 and 1280 px; there was no page overflow and no page error.
