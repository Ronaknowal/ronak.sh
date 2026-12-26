# Meta-Learning Problem Formulation

## Author record

25 December 2026. Design, sources and the answers to the ten points of the design review: `research.md`.

### What was built

- Page: `src/learn/data/topics/meta-problem.jsx`
- Drawings and labs: `src/learn/components/lesson-labs/meta-problem-reading-flow/`
- Lab model and results: `src/learn/data/meta-problem-model.js`; `src/learn/data/meta-problem-results.js`, written by `make_results.py` here
- Programs, output and runs: `public/learn-code/meta-problem/`

### Experiments on the page

| Experiment | Runs | Outcome |
|---|---|---|
| Two loops, 1,000 past people | 20 fresh, seeds 9000 to 9019 | avoidable error 1.502 to 1.522, median 1.505, best possible 1.5; within 0.05 in 20 of 20 (asked: 18) |
| Outer score on support walks | the same 20 | trust 1.0000 and error 4.500 in all. With the trust held at 1/3: difference -0.0015 [-0.0050, 0.0029] |
| Number of past people | 4,000 sets for each of 8 sizes | "better than both simple rules in 95%" from 50 people (free line) and from 10 (two spreads) |
| Runners join | 20 fresh, seeds 9300 to 9319, four settings | at 1,000 people line minus network 0.227 [0.168, 0.246], so by the rule written beforehand "below the best line in these runs"; line minus look-up 0.248 [0.245, 0.263] |
| Sea, 21 new years, scored once | all years | believe fully minus learned -0.07 [-0.54, 0.29]: not settled; month's average minus learned 0.85 [0.08, 2.24] |

Intervals are percentile bootstraps over the 20 runs or 21 years. For the network the t interval of the mean difference is 0.176 to 0.232 and leads to the same sentence.

### What changed after the design

- All ten required changes. The optional one too: the switch between the two scores is in one lab, and section 5 uses a drawing.
- Drawing F9 (who gains) became lab 3 itself. F11 is lab 4 with a drawing of all runs below it.
- Lab 4 has no curve for the look-up rival; it is in the drawing of the runs only.
- The arm "line with its slope held between 0 and 1" was left out: it added a row and no idea.
- After the sea was scored, the past years were looked at again to explain 1997. The year behind 61% of the gain in the past is 1983, very warm in June and July and cooling fast; 1997 went the other way. The page says so as an explanation found afterwards, not as a test.
- A first network in the pilots (fixed step size and steps, larger starting weights) did much worse with 100 people. The final one chooses both on a fifth of its past people. `data-provenance.md` says so.

### Checks

- `test_meta_problem.py`: 10 tests pass (formulas against simulation, slopes against automatic differentiation through a real gradient step, the end of the outer loop against least squares, best curve against 2 million people).
- `check_claims.py`: lab model against Python on the whole control grid (612, 3,864 and 71 settings; both outer loops for 600 steps), largest difference 2e-9; printed results found on the page.
- `check_practice.py`: every practice answer recomputed, task 7 also by training.
- `check_page.mjs`: 390, 768 and 1280 px with a measured root of 16 and 32 px, late fonts included, opening state and nine other lab states: no overflow, no label outside its drawing or on another, no label under 12 px, no equation that scrolls, no KaTeX or console error, and each lab from drawing to result within one window of 844 px. All drawings and lab states were looked at at 390 px with root 16; the drawings and opening labs also with root 32.
- All topic links exist in the navigation data.

### Sources

Read as text from the papers: Hospedales, Grant, Franceschi (in part), Baxter, Efron and Morris. Finn et al. 2.1 and 2.2, the passages of Vinyals et al. on attention and on matching conditions, and Yin et al.'s account of memorised tasks were reread as text in stage 2; the page agrees with them. Bai et al., Theorems 1, 2 and 4: read by the design reviewer. Finn and Levine: conditions as decided in the design review.

### Limits

- One unknown number for each task. The result about form says nothing about MAML with networks; the page says so.
- One network size for the memory. Its settings were searched over three step sizes.
- No library for meta-learning was run.
- `npm run build` was not run, only the build of this one lesson.

## Closure, round 1 (25 December 2026, independent reviewer)

**Verdict: NOT YET. Six blocking defects, all in wording or one drawing label. No experiment needs a rerun.**

### Blocking
1. **Section 4, inner step and hand table: Mara is used as a past person.** Section 2 says that Mara is the new task. Section 4 then says "We use two past people" and gives Mara a later walk of 11, which is also the answer of section 3. This undoes the split between past and new tasks. Use Cleo of the five-people drawing: same first walks (8, 10), mean of the later walks 11, so no number changes. Places: `InnerStepFigure` (name and label), the table "One outer step by hand", and "Mara's later walk says".
2. **The task distribution is missing and "family" is never defined.** Row M1 owns it and sm-terms.md fixes the symbol; the page has neither. "Knowing the family is worth four extra walks" and "4 from the family" can be read as Mara's relatives, and section 8 uses "families" for methods. Add to section 2 (text and word table): tasks are draws T_i ~ p(T) from one family (distribution) of tasks, and new tasks are assumed to come from the same one. In section 3 say that here the family is all people the app could meet. In section 7, "Another family" can then say which assumption breaks.
3. **Section 8, "Compare": the task changes without a word.** Until then a task is one person. Here it is one household with two classes, Mara and Ben. Say so before "Inside the task", and say that K = 3 counts walks per person here.
4. **Section 5: "Only the trust was ruined" does not match the page's own lab and program.** With support scoring the start also stops early: 8.60 in the lab, 9.25 to 9.30 in all 20 runs. At trust 1 the start no longer has any effect, so its slope disappears. Say this in a sentence or two, then go on to the control with the trust held at 1/3.
5. **The opening question is answered in a part that the reader is told to skip.** "Which do you believe, then, Mara or the thousand others?" stands at the end of section 10, "Deeper". Move that paragraph out of the deeper section, to an unmarked short ending or to the readiness section.
6. **Section 9, two sentences.** (a) The 1983 and 1997 explanation stands in the same voice as what was "said beforehand". Mark it, for example "Looking back after the score:". The author record says that the page does this; it does not. (b) "The learned line does beat the month's average, with and without 1997" is too strong. With all 21 years the t interval, the module's rule, is -0.54 to 2.24; without 1997 it is 0.02 to 0.36. Say that 1997 alone makes up most of the lead, and that without it the lead is small but its interval stays above 0.

### Answers to the questions asked
- Words: only the gaps in 1 to 3. The dinner question has a one-sentence answer, in the wrong place (5).
- Compare: taught against the support examples of its own task, and the look-up is clearly named as none of the three families. Only the unit of the task is missing (3).
- Length: about 4,800 words before the programs and practice, about 3,150 on the first-pass route. Bearable. The deeper parts can be skipped except for 5. Walkers carry the lesson; runners earn their place, because they show that form matters; the sea earns its place as the one case where the formula's assumption fails on real data.
- 1983: the page already prints its 61% share and that it went the other way. Only the mark "found afterwards" is missing. The page should **not** say that the new years behave differently: the best trust in the new years is 0.86 with 1997 and 0.55 without it, close to the learned 0.60. It is one year.
- Statistics: medians lead and no mean is printed for small numbers of people. The sentence about the network is the one fixed beforehand, and it is used correctly.

### The ten design changes
All ten are on the page, not only in this record, with gap 3 inside change 1. Change 9 (sources reread as text) cannot be seen from the page and rests on the author's record.

### Recomputed with separate code, fresh seeds
- Two loops, 20 runs: 1.500 to 1.514, median 1.504. Support scoring: trust 1, error 4.5. Trust held at 1/3: difference 0.0014 +/- 0.0024.
- Past people, 4,000 sets for each size: medians 4.17, 2.68, 2.01, 1.74, 1.59, 1.55 for the free line. It beats both simple rules together in 99.7% at 50 people and 92.8% at 20; the two spreads do so in 95.9% at 10.
- Runners: 2.930 and 3.214 by a separate integral; line minus look-up 0.250.
- Network, author's program with 20 new seeds: 0.217 ahead of the line at 1,000 people, 20 of 20; at 20 people 5.49 against 3.47. From the saved runs, t interval of the mean gain 0.176 to 0.232.
- Sea: 0.597; 0.42, 0.67, 1.01; 1983 share 61.2%; 0.69, 0.62, 1.54; both main intervals agree. Without 1983 the learned trust would be 0.70.
- All seven practice answers, except the trained trusts quoted in task 7. No practice answer was found in the body, labs, programs or notes.
- Programs run in a scratch copy: all seven outputs equal to the files shown (the network report from its saved runs). The last four lines of the test run show passes.

### Checked in the browser
390, 768 and 1280 px with a real 32 px font, and 1280 px with 16 px: no page overflow, no scrolling table, no console error, no label outside its drawing or on another, control gaps at most 192 px. Every step of the five sliders, one slider at a time: no broken value. All drawings looked at in the three 32 px passes; the whole page looked at once at 1280 px with 16 px. 29 hashes match. All topic sources are older than the build. All topic links exist.

### Minor
- "each time with 1,000 new past people" (section 4): write "1,000 freshly drawn past people".
- The network chose its settings on a fifth of its past people. The design promised to say this on the page; it is only in the provenance note.
- Section 5: "equally good" from an interval that contains 0; write "differed by less than 0.005 on average".
- Stein paragraph: add that the measurements have normal errors.
- "The program below" is followed by two programs.

### Not checked
The papers were not reopened. The trained trusts of practice 7 were not retrained. Combinations of slider values were checked only at the author's test settings. The normal font was looked at only at 1280 px.
Evidence: scratchpad `closure/mprob/` (`own.py`, `full.mjs`, pictures).

## Corrections

### Round 1 (25 December 2026, author)

No training run or number of past people was rerun. All six blocking points and the five minor ones are accepted.

1. **Past person in section 4.** Cleo replaces Mara in the drawing, its label, the hand table and the text. Cleo's and Ben's scores now use the means of their five later walks, 11 and 13, from the drawing in section 2. The page says that the falling number, 0.8125 to 0.6348, is half of e squared; the scatter of the later walks is not in it. `walkers.py` prints the same words.
2. **Task distribution and family.** Defined in section 2, in text and word table, with the draw T_i from p(T) and the assumption about new tasks. "Another family" in section 7 names the broken assumption. Methods are now "kinds"; the page says once that papers call them families.
3. **Compare.** One task is now one household with a class for each person; K = 3 counts walks per person.
4. **Support scoring.** The page says that the start stops as well, between 9.2 and 9.3 in all 20 runs, and why. The control with the trust held follows.
5. **Opening question.** Answered in section 11, "Back to dinner", which is unmarked and on the first-pass route.
6. **Sea.** "Looking back after the score:" stands before the 1983 passage, which is called an explanation and not a test. The claim about the month's average is limited: 1997 makes up most of the lead, and the t interval over all years includes 0. `sea.py` now prints t intervals too. It gives -0.53 to 2.24 where the review has -0.54; the unrounded limit is -0.534. The table keeps the intervals planned before the score.
7. **Minor.** Freshly drawn people; the fifth of past people that the network keeps back; "differed by less than 0.005 on average"; normal errors in the paragraph on Stein; two programs, not one.

`check_claims.py` also checks the t intervals, the 20 stuck starts, the place of the answer and that Mara does not appear in section 4.

## Closure recheck (round 2) (25 December 2026, independent reviewer)

**Verdict: ACCEPT.** All six blocking defects and the five minors are closed, and no regression was found.

1. **Past person.** Cleo has the same first walks (8, 10) and mean of later walks (11) as in the five-people drawing; Ben has 13, 15 and 13. Drawing, label, table and text agree. The loss of 0.8125, falling to 0.6348, is correctly described as leaving out the scatter of the later walks.
2. **Task distribution.** p(T), the draw T_i, the family and the assumption about new tasks are defined in section 2 before "family" is used, and section 7 names the assumption it breaks. "Kinds" of methods reads naturally in section 8, its table, the references and the readiness text; the papers' word is given once.
3. **Compare.** One task is one household, with a class for each person; K = 3 is per person; the other households are named as the past tasks.
4. **Stuck start.** 9.245 to 9.297 in the 20 printed runs, so "between 9.2 and 9.3" holds. The slope for the start is e(1 - trust), which is 0 at trust 1.
5. **Back to dinner.** Section 11 is unmarked, named in the route, and answers the opening question.
6. **Sea.** The author's -0.53 is right (-0.53397 recomputed); the -0.54 in round 1 came from rounded parts. Without 1997: 0.025 to 0.361. 1997 supplies 78% of the lead over the month's average, so "most" holds. The explanation is marked as found afterwards.

`walkers.py` and `sea.py` rerun in a scratch copy: output equal to the files shown. 29 hashes match, and all sources are older than the build of 17:26:32.
Layout: 390, 768 and 1280 px at 32 px, and 1280 px at 16 px, in the opening state and the author's lab test states: no overflow, label collision, scrolling equation or console error. The changed passages were looked at at 390 px with 32 px, and most of them also at 1280 px with 16 px.

Minor, does not block: at 390 px with a 32 px font the full stop after "α = 0.5" (section 4, "Try it by hand") falls alone on the next line.

Not repeated: the checks of round 1 on unchanged parts.
