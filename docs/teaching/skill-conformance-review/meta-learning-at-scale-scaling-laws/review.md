# Meta-Learning at Scale & Scaling Laws — review record

## Author record (26 December 2026)

**Status: stage 2 in progress, stopped at the processor-time line.** The design is frozen
and the final measurements are complete; the page itself is not written, not built and not
verified in a browser.

### Scope

Row M31, topic id `meta-learning-at-scale-scaling-laws`, title "Meta-Learning at Scale &
Scaling Laws", section "Learning Inside the Context", level frontier. The design, the
independent design review, my answers to it and the frozen plan are in `research.md`; the
final results are the last part of that file.

The lesson asks which of three purchases buys the most — more past tasks, more readings in
each, or a bigger program — and whether there is a number of *kinds* of task below which
learning across tasks cannot work. The world is the table fitter: one snooker table is one
task, a bolt of cloth is a kind.

### What was done

| Step | State |
| --- | --- |
| Design, overlaps, claim ledger, experiment plan | complete, `research.md` sections 1 to 16 |
| Independent design review (14 changes, 2 headline sentences) | received; every point answered in "Answers to the design review, and the frozen plan" |
| My own check of the review's numbers, with my own code and seeds | complete (`metascale/v1.py`); the review's direction confirmed on every point |
| Du et al. Theorem 4.1 checked on the page image | complete; two extraction faults corrected (ρ⁴, and log(κ n₁) with κ inside the logarithm) |
| Shipped programs | `tables.py`, `reader.py`, `run_scaling.py`, `fit_power_law.py`, `README.md`, `data-provenance.md` written and run |
| Gradient check of the reader | passes: largest relative gap to a central difference 1.12 × 10⁻⁷ |
| Setting search on tuning notebooks | complete; the first rate list had its best at the edge and was widened for every arm |
| Final measurements | complete, 350 processor seconds; `runs/results.json` and `runs/report.txt` |
| `fit_power_law.py` and `make_results.py` | run (6 processor seconds), so that every import in the tree resolves: `src/learn/data/meta-scale-results.js` now exists |
| The page, its three labs and ten drawings | written: `src/learn/data/topics/meta-scale.jsx`, `MscaleFigures.jsx`, `MscaleLabs.jsx` |
| Manifest entry | added with `manifest-add.py` |
| Build | `node scripts/build-one-lesson.mjs dist-metascale 7674 meta-learning-at-scale-scaling-laws`, 5 to 7 s, peak 422 to 434 MB |
| Browser passes at 1280/16, 768/32 and 390/32, with a real 32 px profile font | run; findings below |
| `check_claims.py` | **1,892 checks, 0 failed** |
| Link check against `navigation.js` | 15 topic links, 0 broken |
| `npm run check:content` | run by the coordinator; passes |
| `ledger-row-proposal.json` | written by `make_ledger_row.py`: revision 1, no previous revisions, content complete, 16 content files with their SHA-256, implementation in progress. Every hash re-verified against the bytes on disk |

### Browser checks: what was run and what it found

The checker is `check_page.mjs` in this folder: it opens every disclosure, sweeps every
lab control to both ends, and at each state looks for page overflow, labels outside their
drawing, labels on top of each other, **strokes drawn through a label**, labels under
12 CSS px, elements wider than the column, KaTeX errors, and the literal words
*undefined*, *NaN*, *Infinity* and *null*. It also records every console error.

| width / root font | lab states swept | console errors | findings |
| --- | --- | --- | --- |
| 1280 / 16 | 60 | none | none |
| 768 / 32 (200 % text) | 48 | none | two labs taller than one screen |
| 390 / 32 | 48 | none | three labs taller than one screen |

Twelve layout defects were found and fixed on the way, in four passes: labels running off
the left and right edges of the bill and the notch drawing, a y-axis tick above the top of
the ceiling drawing, seven labels with a line drawn through them, a tick colliding with a
column name, and axis names too long for a narrow column at 200 % text. The one remaining
finding is honest and unfixed: at a 32 px root font a lab and its controls are taller than
an 844 px window — **one table 1,097, kinds 857, money 872 at 390 px; one table 1,015 and
money 894 at 768 px** — so a reader at 200 % text scrolls once between a lab's drawing and
its readout. Nothing is cut off or unreadable; the drawing shrinks and the readout follows
it. Fixing it properly means shortening the controls further, and I ran out of budget.

### What the finished measurements say, read off the data module

- **The cause of the failures at few kinds is confirmed, not asserted.** At four kinds the
  pull and the careful pull are worse than ignoring the past in **6 of the 6 notebooks
  whose bolts were all laid the same way, and in 0 of the other 34**; the share of one-sort
  notebooks was .15 against the 2^(1−V) = .125 the review predicted.
- **Size.** Straight-line reader 14.05 [13.93, 14.17]; width 2 11.74 [11.58, 11.91];
  width 8 11.58; width 64 11.54 [11.38, 11.70]. The whole gain, 2.3 cm, is bought by the
  first step away from a straight line.
- **The simple rivals, worded exactly.** At 256 kinds the reader beats the pull and the
  careful pull by 2.15 cm [1.96, 2.34], is level with the list rule (+0.10 [−0.05, +0.25],
  not settled) and **loses to the ten-number "two pulls" by 0.50 cm [0.42, 0.58]**. At
  eight kinds the reader is worse than every rule with a formula by 1.7 to 2.6 cm.
- **The fit.** On the medians at 8, 12, 16 and 32 kinds the power law fits to about 0.04 cm
  and then reads 64 and 256 kinds too high by +0.17 and +0.22 cm (list rule), +0.16 and
  +0.18 (two pulls) — and, carried backwards, it says 122 cm at two kinds where the
  measurement is 30.

### Checks that have an artifact behind them

- `public/learn-code/meta-scale/runs/report.txt` — the whole final run as printed.
- `public/learn-code/meta-scale/runs/results.json` — every score, one per notebook.
- `python reader.py` — the gradient check, printed.
- `python tables.py` — the closed-form floor agreeing with its simulation.
- `<scratchpad>/metascale/v1.py` — my independent check of the review's table A, the
  notches, the two pulls and the three corrected numbers.
- `<scratchpad>/papers/du-p8.png`, `raventos-p5.png`, `cioba-p5.png` — the three page
  images read for the ledger.

### Open, for whoever resumes

1. **Processor time.** 22.2 of the 24 minutes are used. Everything left —
   `check_claims.py` (about 20 s), one
   `build-one-lesson.mjs` build, and the browser checks at 390, 768 and 1280 px with a real
   32 px font — needs a decision about the remaining budget.
2. **Not yet written:** `src/learn/data/topics/meta-scale.jsx`, the manifest entry, the
   ledger row proposal. Written and ready: the two component files
   (`MscaleShared.jsx`, `MscaleFigures.jsx`, `MscaleLabs.jsx`), the JavaScript model
   (`src/learn/data/meta-scale-model.js`) and `make_results.py`, whose output
   `src/learn/data/meta-scale-results.js` now exists, so every import in the tree
   resolves and no other agent's build is broken. Nothing is registered in the manifest,
   so nothing of this lesson is served yet.
3. **Section 4** now has its own measured curve: the closed-rule tables axis was run
   (10 processor seconds), at full variety and with the kinds held at eight. It shows the
   point exactly — from 8 to 256 past tables the list rule goes 23.86 to 11.72 when every
   table is a new kind, and only 23.86 to 15.40 when eight kinds stand behind them, with
   64 to 256 tables worth 0.48 cm against the 3.55 cm that going from 8 to 64 kinds buys.
4. **Practice 2, 3, 5 and 8** were rewritten and their solutions worked against the final
   numbers: 2 is the photocopiers with its own arithmetic (no snooker figure appears in
   it), 3 is an exam drawn from seen kinds, 5 uses invented darts thresholds, 8 asks about
   the 150 per task. `check_claims.py` includes a pass that every `R.<name>` the page reads
   exists in the data module; the practice answers were checked by hand against the shipped
   scores, and no practice answer is printed anywhere else on the page.
5. **The one remaining layout finding** above (labs taller than one screen at 200 % text)
   stands as a recorded limit, by the coordinator's decision: the drawing shrinks and the
   readout follows it, and the closure reviewer judges whether drawing, control and
   readout stay close enough together.

### What counts as content in the ledger row

The 16 files are the page, the four files of its reading-flow folder, the two data modules
it imports, and everything it serves from `public/learn-code/meta-scale/` (the four
programs, the README, the data note, and the three files under `runs/`). The scripts in
this folder — `make_results.py`, `make_ledger_row.py`, `check_claims.py`, `check_page.mjs`
— are evidence, not content, and are deliberately not listed.

### Nothing was taken that belongs to someone else

No shared file was edited: `sm-terms.md`, the delivery ledger, the deep-research registry
and the handoffs are untouched. No git command that writes was run. No agent was started.
No command was refused. The files added are the topic's own folder here, the topic's own
program folder under `public/learn-code/meta-scale/`, the topic's own component folder
under `src/learn/components/lesson-labs/meta-scale-reading-flow/`, and
`src/learn/data/meta-scale-model.js`.

## Closure (round 1, 26 December 2026, independent reviewer)

**Verdict: NOT ACCEPTED.** The measurements are sound and every printed score I recomputed
from `runs/results.json` matches. The page says several things the saved scores do not
support, one lab is broken, and one drawing shows a world the program does not make.

Served copy: `http://localhost:7673`, build start 13:06:44; the newest source is 11:43.
16 of 16 ledger hashes match. Evidence: `<scratchpad>/closure/metascale/` (`recompute.py`,
`k1.py`, `labcheck.py`, `attack.py`, `page.cjs`, `out/`).

### Blocking

1. **A reader that wins is left out, and Readiness says none did.** Arm D, one reading a
   table and 768 past tables: reader 19.03 cm against the best rule with a formula (list
   rule) 20.31 on the same five notebooks, paired +1.27 [+0.54, +2.00]; ceiling 18.06. The
   page never shows arm D, section 8's row for one reading shows formula rules only, and
   Readiness says the better of the three formula rules "was as good as or better than
   every reader we trained". This is the row the page's own advice lands on ("with many,
   buy the notebook and push once"). Print arms B, C and D and reword Readiness, answer and
   section 8.
2. **Readings alone is not in its best form.** The program scores readings alone with a
   small penalty (0.1, the same in every notebook) and saves it: 18.82 cm at three
   readings against the printed 21.32, 28.88 against 42.86 at two. It is on no page.
   Against it the careful pull loses in 68% of notebooks at two kinds (printed 30%) and 75%
   at three (10%), is settled as worse at two and three kinds (+4.4 [1.8, 7.0], +1.4
   [0.4, 2.4]), its crossing at three readings moves from 3 to 5, "the whole prize" is 7.9
   not 10.4, and the 29.1 cm of section 8 becomes 15.1. Four kinds stands (17.88 against
   18.82, the same 6 notebooks lose). The penalty was picked on the exam, so label it as a
   limit, but print it and give the shares against it.
3. **"Lost exactly when a whole sort is missing"** (answer; recap "lost when"). True at
   four kinds (6 of 6, 0 of 34). At two kinds the careful pull lost in 12 of 18 one-sort
   notebooks, at three in 4 of 11. What holds at every size is the other direction: it
   never lost in a mixed notebook (0 of 162 over 2 to 6 kinds). Write "only when".
4. **Section 10, "At eight it bought nothing".** The table beside it has two pulls at
   −1.36 [−2.62, −0.11], whole interval below 0.
5. **Section 8, "the picture goes flat ... hardly matters".** The page prints the list rule
   at 11.54 to 14.56 cm across the splits. The 14.56 is the one-reading split; from two
   readings up it is 11.54 to 12.20. Say so.
6. **Section 4 text against its drawing.** "The upper pair ... different bolts; the lower
   pair holds the bolts at eight." In the drawing the eight-kind curves are the upper ones.
   Practice 1's solution repeats it.
7. **Section 9.** "Residuals ... are under 0.0 cm" (largest is 0.040). The block titled
   "fit_power_law.py output" is assembled by the page, not a run: it lacks the sum of
   squares, the SciPy line, rows 3, 5, 6, 12, 32 (two of the four fitted sizes) and the
   held-out line.
8. **Lab "One table, three pushes".** Dragging the second or third reading moves the first
   one (the outer group's pointer handler always uses index 0 and overwrites). Seen in
   screenshots and in the readout at all four cloths. At the bottom of its range a reading
   covers its notch number.
9. **One-cloud drawing (section 11).** Bolts are drawn within a few centimetres of set 0
   with tomorrow's table at −57, and the key still says nap up / nap down. The program's
   one cloud has a spread of about 60 cm, which is what the text says.
10. **Lab "Spend the evening".** In 9 of 30 states the readings alone cost 2,000 to 12,000,
    more than the bill, and the readout says they "leave nothing of the 1536 for a
    notebook".
11. **Best buy at the edge of the list.** 12 readings each at 20 and 100 tables is the
    largest number tried; with 20 tables to come 38 each are affordable. Say it is the
    list's end, or extend the list.
12. **Data note and shipped files.** The page sends the reader to the data note for the
    cell trained four times as long; the note does not hold it (11.66 and 11.77 against
    11.65 and 11.76, two notebooks, no gain). The note also omits the rate list, that it
    was widened, that 256 kinds preferred 0.1, and the cuts (arm L to 2, F and G readers).
    `runs/report.txt` has a local path on lines 71 and 86. The note and a comment in
    `run_scaling.py` speak of the "design record" and "design reviewer".
13. **390 px, 32 px font, lab "Turn the bolts down":** column names run together
    ("list ruletwo pulls").

### Minor

- `check_claims.py`: 1,200 of its 1,892 checks are the lab's four rules on 300 random
  tables and 594 are the variety cells. 18 of my 25 changes passed unseen: the reader
  comparisons, size, invented kinds, tables axis, crossings, both money tables, the 6 / 34
  counts, notch ceilings, fit medians, every literal and expression in the page file, an
  added "never more than" bound, the published numbers. A share may move by .004. The three
  reader means are checked against the data module's own list.
- Crossings table is in alphabetical order (12 before 2) and its lists differ by row; K and
  V are used without being introduced.
- "loses to two pulls by −0.50 cm"; "1536" beside "1,536"; practice 4 says "three
  well-behaved points" for two; practices 3 and 7 propose checks that were not run and do
  not say so; practice 8's main idea is in section 8.
- Lab 2 shows 3% at five kinds where `report.txt` shows 2% (1 of 40), and draws scores
  above 80 at 80 without a mark. Lab 1's list is a 12-table notebook and its pull is told
  the true trade; neither is said. Readings can only be dragged with a pointer.
- "No correction" and "one answer for all" are the same number at three readings by
  construction.
- "Look at your own past tasks" needs the knowledge that two sorts exist; the flag is read
  from the generator, not from the notebook.
- The frozen plan had 60 notebooks and exams of 4,000; the finals used 40 and 1,500, not
  listed under cuts. This record's status line and "not yet written" list are out of date.
- Du's ρ, κ, c and δ are not explained.

### What holds

Threshold at four kinds, crossings 2 to 64, the five best buys (1,008, 1,392, 1,384, 1,384,
1,384 of 1,536), fixed-exam pull 13.75 to 14.18, tables axis (11.72, 15.40, .48, 3.55),
rivals at 256 and at eight kinds, size, invention at four kinds and the 13 cm, the fit. No
conclusion rests on a cut arm; rate minima are interior (0.05 and 0.1). Du's theorem on the
page image. Practices 1 to 8 solved, no leak. Labs 2 and 3 match my own calculation in all
41 states; lab 1 in its four opening states. 390, 768, 1280 at root 32 and 1280 at 16: no
overflow but code blocks, no console error, fonts loaded, largest control gap 465 px at
390, so the recorded lab heights do not block. Plain-console checker run, 15 links, CSS
braces, `tables.py`, `reader.py`, `fit_power_law.py` (same `fit.json`), `--quick`.

### Not checked

`--tune` and `--finals` were not rerun. Sources: Du on the author's page render, Cioba and
Raventós on their arXiv abstract pages only; Al-Shedivat, Kirsch and the figures 2^6,
2^13, 7, 10, 150 and 300,000 only in the author's saved text. No site refused. Borders:
links and M6's typical miss only; M1, M2, M4, M38, M39 and the scaling-laws lesson were not
read. Keyboard and screen-reader use.

## Corrections (round 1)

The author who began these repairs was lost when the app restarted; a second author finished
them. Most of the thirteen points had already been repaired on disk when the second author
took over, and every one was checked again against the files, the saved scores and the
rendered page before this record was written. No training was run and no setting was
chosen. The one recomputation from saved notebooks, `run_scaling.py --extras` (61 processor
seconds), had already been made and merged into `runs/results.json`; the checker confirms
that it reproduces the first run's intervals, crossings and bill grid exactly and computes
arm D's rules again itself. Processor time for this round, all of it checking: about
2½ minutes of the 4 allowed (the extras above, eleven runs of `check_claims.py` at about
4 processor seconds of Python each plus the page render, and five fault-injection runs).

### The thirteen blocking points

1. **Arm D.** The reader table in section 7 now lists every cell in which a width-8
   reader was trained, arms A, B, C and D, each beside the four rules with a formula
   scored on the same notebooks (`reader arm rules` in `runs/results.json`). Section 7
   gives the cell the reader wins: one reading and 768 past tables, 19.03 cm against the
   list rule's 20.30, +1.27 cm [+0.54, +2.00] on 5 notebooks, ceiling 18.05, with "a
   result to repeat". The opening, section 8, the answer and Readiness now say "ahead in
   11 of the 12 cells, the reader ahead in 1"; section 8 says that the 1,000-tables bill
   pays for 64 past tables, not 768, so whether the reader wins there is untested.
   (The list rule's 20.31 in the closure record is 20.30 on the five notebooks of arm D;
   the reader's figure and the interval agree.)
2. **Readings alone in its best form.** Printed everywhere a rule is set against readings
   alone: section 2's table (18.82 cm, penalty 0.1, labelled a limit picked with the exam
   in hand), the lines of the drawings in sections 4 and 5 and the kinds lab, section 5's
   table (losses to each form, and the interval against the limit: +4.38 [+1.79, +6.98] at
   two kinds, +1.38 [+0.42, +2.35] at three, not settled at four, settled better from
   five), section 6's crossings (four columns; the careful pull's crossing at three
   readings moves from 3 to 5), section 8's table (best rule 29.1 cm ahead of plain and
   15.1 ahead of the limit at two readings), the gap of section 2 and the recap (10.4 and
   7.9 cm), section 11's one-cloud world (the careful pull lost to the limit in 24 and 31
   of 40 at two and three kinds, against 1 and 0 to plain readings alone), the answer, the
   closing table and the recap.
3. **"Only when".** Section 5, the answer and the recap now say the careful pull lost to
   plain readings alone *only* in notebooks missing a sort (0 of 162 mixed notebooks from
   two to six kinds), that a missing sort does not always lose (12 of 18 at two kinds, 4
   of 11 at three), and that against the limit mixed notebooks lose too (11 of 22, 21 of
   29). The FlowCheck keeps "lost when a whole sort is missing" for four kinds only, where
   it is 6 of 6 and 0 of 34.
4. **Section 10.** Now: at eight kinds inventing still bought two pulls 1.36 cm, whole
   interval below zero; the list rule's gain not settled; the pull and careful pull moved
   by less than 0.1 cm.
5. **Section 8.** The list rule runs 11.54 to 12.20 cm from two readings a past table up,
   and 14.56 at one reading, with the reason.
6. **Section 4.** The text now says the dashed (eight-kind) curves flatten high, as drawn;
   practice 1's solution says the same.
7. **Section 9.** "Under 0.05 cm" (largest 0.040, checked unrounded). The output block is
   the list-rule block of `runs/fit_report.txt` exactly, which the checker regenerates by
   running `fit_power_law.py` in memory.
8. **The three-pushes lab.** Each reading has its own pointer and key handlers, indexed by
   the mark touched. The browser check drags each of the three readings to both ends of
   its range on all four cloths and confirms that only that reading moves; arrow, Page,
   Home and End keys were checked the same way. No reading covers a notch number at the
   bottom of its range (no "mark over" finding at any size).
9. **One-cloud drawing.** Bolts are drawn by `tables.py` in the one-cloud world; their
   sets spread from −128 to +91 cm (spread 59), tomorrow's bolt at +42; the key reads "one
   cloud, no two sorts". The checker tests that the spread drawn is the spread named.
10. **Spend the evening.** A notebook never costs more than the bill (256 tables are the
    whole 1,536); the readout says "nothing is left" or "less than one reading each is
    left" and never claims leftover readings it does not have. All 35 states are derived
    again by the checker.
11. **Best buy at the list's end.** The bill was recomputed on a longer list of readings a
    table (up to 76, the most the bill affords with no notebook at 20 tables to come). The
    best buys are now: 20 to come, 76 readings each and no notebook (3.24 cm); 100, 15 each
    and no notebook (7.33, with a notebook 7.45: a tie); 250, 500 and 1,000, a 64-table
    notebook. Each best split spends what the bill allows; none sits at an arbitrary end of
    the list. The opening now says that with 20 tasks to come the best buy keeps no past
    tasks, and that at 100 a notebook was no better.
12. **Data note and shipped files.** `data-provenance.md` now holds the longer-training
    cell (11.66 and 11.77 against 11.65 and 11.76), the rate list, its widening, 256 kinds'
    preference for 0.1, the decay search, the penalty, every cut (40 notebooks and exams of
    1,500 against the planned 60 and 4,000; arm L on 2; arms F and G not trained) and what
    `--extras` added. `runs/report.txt` carries no local path. Every process word is gone
    from the shipped files and the page, including "version" (README, `run_scaling.py`,
    the data note, two sentences of the page) and "scratch" in `fit_power_law.py`.
13. **Column names at 390 px and 32 px.** The kinds lab's four rule names alternate
    between two rows; no overlap finding at 390/32 or 768/32.

### The minors

- `check_claims.py` was rebuilt: every printed sentence that carries a number is written in
  the checker with its numbers derived from `runs/results.json`, and its conditions
  (settled, not settled, which rule is best, counts) are tested; every table is rebuilt
  cell by cell; every bound word is registered with its sentence and tested unrounded with
  no tolerance; every digit of the prose must lie inside a checked sentence; every lab
  state is derived again; the lab's JavaScript rules are compared with the Python ones on
  328 tables; the fit output, report tail and data module are regenerated and compared;
  shipped files and page are scanned for local paths and process words; the 15 links are
  checked against `navigation.js`. It fails when it should: five injected faults (a mixed
  notebook made to lose, arm D's first reader moved by 0.3 cm, one printed figure changed
  by 0.01, a process word added to the page, one lab readout altered) each stopped it.
  Result now: **556 checks, all passed**.
- The crossings table is ordered by world and then readings (2, 3, 6, 12); its headings
  use words, not K or V; V is defined where section 9 uses it.
- "Loses to two pulls" now prints the interval of the rule minus the reader, whose sign
  is explained beside it; numbers in lab readouts use "1,536".
- Practice 4 says "two well-behaved points"; practices 3, 7 and 8 say their checks were
  not run. Practice 8 was kept: it applies section 8's published condition to a new
  budget and adds section 5's kinds; neither its count of tasks nor its plan of three
  splits stands in the body.
- The kinds lab prints counts ("1 of 40"), not rounded shares; notebooks above 80 cm are
  drawn as triangles at the top edge, with a key entry. The three-pushes lab says that its
  list rule holds a 12-table notebook and its pull is told the true trade; readings move
  by keys as well as by pointer.
- "No correction" and "one answer for all" are said in section 4 to be the same rule here,
  by construction.
- Section 5 says that the one-sort crosses are marked from the generator and that
  Dervla cannot see a missing sort from her notebook.
- Du's ρ, κ, c and δ are explained beside the bound.

### Checks run for this round

- `python -B check_claims.py`: 556 checks, all passed.
- Build: `node scripts/build-one-lesson.mjs dist-metascale 7695 meta-learning-at-scale-scaling-laws`
  (old folder deleted first), 17.2 s, peak 416 MB.
- Browser (`check_page.mjs`, one size per call, real root font): 1280/16, 768/32 and 390/32, 86 lab states each, every reading dragged to both ends and keyed on every cloth, every kinds and money state; no console error, no overflow, no label outside its drawing, no label on a label, no line through a label, no mark on a label, no literal undefined/NaN. The only finding is the recorded one: at a 32 px root font the kinds lab is a little taller than an 844 px window in its longest states (848 px at 768 px wide, two kinds; 919 and 866 px at 390 px wide, two and three kinds), because the two-kinds readout is the longest sentence. The drawing and readout stay one short scroll apart.
- `npm run check:content` and `npm run check:repository`: both pass.
- The server was stopped by its process id and `dist-metascale` deleted.
- `ledger-row-proposal.json` regenerated by `make_ledger_row.py` from the files on disk: revision 1, 17 content files (now including `runs/fit_report.txt`), every hash verified against the bytes.

Not done in this round: keyboard and screen-reader use beyond the slider keys; `--tune` and
`--finals` were not rerun; the sources were not read again.

## Closure recheck (round 2, 26 December 2026, independent reviewer)

**Verdict: ACCEPTED.** All thirteen blocking points of round 1 are closed on the files, the
saved scores and the rendered page. No regression found. The new text is correct. Minors are
listed below; none blocks.

Served copy: `http://localhost:7673`, build start 16:47:27; the newest topic source is 16:09:55.
17 of 17 ledger hashes match the bytes. Evidence: `<scratchpad>/closure/metascale-r2/`
(`rc.py`, `armA.py`, `bill_limit.py`, `pair.py`, `fault.py`, `size.cjs`, `shots-*/`).
Processor time: well under one minute of the four allowed (my recomputations take about 2 s
each, the checker about 5 s, plus the static render).

### The thirteen points

1. **Arm D.** Section 7's table holds arms A to D, 12 cells. I recomputed every row from
   `runs/results.json` (readers paired with the rules on their own notebooks): arm D is 19.03
   against the list rule's 20.30, +1.27 [+0.54, +2.00]. B and C rows, the 1.7 to 2.2 and 1.7 to
   2.6 ranges and the +2.15 [+1.96, +2.34] match. Opening, section 8, answer and Readiness say
   11 of 12 and 1. Closed.
2. **Readings alone at its best.** 18.82 at penalty 0.1, labelled as picked with the exam in hand
   in section 2's table, the closing table, and the keys of sections 4 and 5 and the kinds lab.
   Section 5's table matches my recomputation: 27 and 30 losses, +4.38 [+1.79, +6.98] and
   +1.38 [+0.42, +2.35], 4 kinds not settled, settled better from 5. The four crossing columns
   match, as do 29.1 and 15.1 cm at two readings and 10.4 and 7.9 cm. Closed. The money table
   still compares with plain readings alone only (minor 1).
3. **"Only when".** Mixed notebooks lost 0 of 162 (22+29+34+39+38). One-sort notebooks lost 12 of
   18 at two kinds and 4 of 11 at three. "Lost when" stays only in the four-kinds check (6 of 6,
   0 of 34). Closed.
4. **Section 10.** Two pulls −1.36 [−2.62, −0.11] is said to be bought. Closed.
5. **Section 8.** List rule 11.54 to 12.20 from two readings up, and 14.56 at one. Pull 13.75 to
   14.18. Closed.
6. **Section 4.** Looked at: the dashed (eight-kind) curves lie above the solid ones, and the text
   and practice 1 say so. Closed.
7. **Section 9.** "Under 0.05" (largest residual 0.040). The output block is identical to the
   list-rule block of `runs/fit_report.txt`, with the sum of squares, the SciPy line, all eleven
   rows and the held-out line. Closed.
8. **Three-pushes lab.** At 390/32, 768/32, 1280/32 and 1280/16 I dragged each reading to both
   ends on all four cloths: 96 drags, and only the dragged reading moved. One drag at 1280/32 did
   not register: the pointer landed under the sticky header. The same drag worked at the other
   three sizes. At the bottom of its range no reading covers a notch number. Closed.
9. **One-cloud drawing.** The drawn sets run from −128.5 to +90.7, standard deviation 58.9.
   Tomorrow's bolt is at about +42, and the key says "one cloud, no two sorts". Looked at:
   −128.5 sits inside the plot. Closed.
10. **Spend the evening.** In all 35 states no notebook costs more than the bill. The readout says
    "nothing is left" or "less than one reading each". Closed.
11. **Best buys.** Recomputed from the longer grid with the rule that readings times tables to
    come, plus 6 per past table, is at most 1,536. The best buys are 76 each with no notebook at
    20, 15 each with no notebook at 100, and a 64-table notebook from 250. 76 is the most the
    bill affords at 20. I reran the 12 bill notebooks with `tables.py` and paired them. At 20 the
    no-notebook split is ahead in 12 of 12 (+0.13 [+0.03, +0.23]). At 100 the two are level
    (+0.12 [−0.08, +0.33]), so the "tie" holds. Closed.
12. **Data note.** It states the cuts (40/1,500 against 60/4,000, arm L on 2, F and G not trained),
    the rate list and its widening, 256 kinds' preference for 0.1, decay, the penalty, the
    longer-training cell and `--extras`. `runs/report.txt` holds no local path. Closed.
13. **Column names at 390/32.** Looked at: they alternate between two rows and do not touch.
    Closed.

### New text, tested as new

- The opening's simple-rival sentence ("11 of the 12 … 1"; "with only 20 tasks still to come …
  no past tasks"; "at 100 … no better") agrees with the scores and with the paired check above.
- Section 11: the careful pull lost to the limit in 24 and 31 of 40 at two and three kinds,
  against 1 and 0 to plain readings alone. Recomputed; correct.
- Recap: 11 of 22 and 21 of 29. Recomputed; correct.

### Regressions

- `check_claims.py`: 556 checks pass. Two faults I injected in memory each stopped it, files
  untouched: the one-cloud careful pull raised by 0.6 cm (failed on the section 11 sentence),
  and one mixed notebook at three kinds made to beat the limit (failed on section 5's table).
- Shipped files and page: no "Users", "AppData", "scratch", review, coordinator or version words.
  `src/learn/data/meta-scale-results.js` line 1 is a source comment that names the review folder
  (minor 5).
- Drawings and labs looked at, at 390/32, 768/32, 1280/32 and 1280/16, one size per call:
  - no console error, fonts loaded, no side scroll, no block wider than its column;
  - elementFromPoint at the centre of every drawing label found the label on top at 768/32 and
    1280/32 (0 hidden). At 390/32 and 1280/16 the test was void, because smooth scrolling
    returned no element; the screenshots show the labels clear;
  - CSS braces 55/55.
- Kinds lab height: at the longest states it is taller than the window, but the largest gap from
  a control to the nearest edge of what it changes is 654 px at 390/32 (window 844), 627 at
  768/32 (1,024) and 627 at 1280/32 (900). This is within the control-distance rule.

### Minors (do not block)

1. **The money table has no limit.** Section 2 promises every rule that uses the past is compared
   with both forms of readings alone. I computed the limit on the bill's 12 no-notebook cells
   (`bill_limit.py`, `pair.py`): 3.24, 7.25, 11.24 and 18.74 cm at 20, 100, 250 and 500 tables to
   come. Against it the notebook's lead at 250 is 0.26 cm [0.01, 0.50], not 0.5, and still
   settled. After "by 0.5 cm at 250 and by 7.0 cm at 500" add: "Against readings alone in its best
   form, a penalty picked with the exam in hand, the lead is 0.26 cm [0.01, 0.50] at 250 and
   4.5 cm at 500." Save these figures from the program into `runs/results.json`; no training is
   needed. In the caption, "averages only, so read a difference of a few tenths of a centimetre as
   a tie" would also make 20 a tie (0.13 cm), which the paired test does not. Replace it with
   "paired on the same notebooks: at 20 the split without a notebook is ahead in 12 of 12, +0.13 cm
   [+0.03, +0.23]; at 100 the two are level, +0.12 cm [−0.08, +0.33]."
2. **"1 readings"** in the money-lab readouts (100/128 is fine; 500/128 and 1,000 with 8 to 64
   tables are not). Write "1 reading on each of …".
3. **The kinds lab names only rules worse than plain readings alone on average.** At three kinds
   the careful pull (20.2), and at four the pull (19.1), are worse than the limit (18.8) on
   average. Add a second clause: "Worse than the limit on average: …".
4. **Process word "frozen".** "at one frozen setting" (section 7) becomes "at one fixed setting".
   In the data note, "One rate, 0.05, was frozen for every arm" becomes "One rate, 0.05, was used
   for every arm".
5. **The source comment** at the top of `meta-scale-results.js` names the review folder. It is not
   on the page; reword it to "Generated by make_results.py from runs/results.json" if source
   comments count as shipped.
6. Section 8's caption says "the best of nine penalties in each notebook" but not "picked with the
   exam in hand". Add the five words. The drawing of the two prices writes "1000" where the page
   writes "1,000".

### Not checked

- `--tune`, `--finals` and `--extras` were not rerun.
- The sources were not read again.
- Keyboard and screen-reader use beyond the drag and slider checks.
- Arm A's readers (rows 1 to 7 of section 7's table) were recomputed from saved scores only.

## After round 2 (editor)

All six minors applied. Processor time: about 1 s for the new recomputation, plus about 5 s for each run of the checker.

1. **Limit in the money comparison.** `run_scaling.py` has a new mode, `--bill-limit`, that trains nothing. At 20, 100, 250 and 500 tables to come it saves for each of the 12 bill notebooks plain readings alone and readings alone at its best penalty (the most readings the bill affords with no notebook), next to the best split that keeps a notebook. That split is taken from the saved grid. Everything goes into `runs/results.json` under `money["bill notebook by notebook"]`, and the output is appended to `runs/report.txt`. `make_results.py` turns these scores into `money.bill.paired`: means, paired intervals against both forms of readings alone, and counts. `meta-scale-results.js` was regenerated. The figures match the closure recheck: limits 3.24, 7.25, 11.24 and 18.74 cm. Notebook minus limit at 250 is −0.26 [−0.50, −0.01], so the lead is 0.26 cm [0.01, 0.50]. At 500 the lead is 4.5 cm. Notebook minus plain is +0.13 [+0.03, +0.23] at 20 (12 of 12) and +0.12 [−0.08, +0.33] at 100. Page changes, with every number read from the data:
   - After "by 0.5 cm at 250 and by 7.0 cm at 500" comes the sentence "Against readings alone in its best form, a penalty picked with the exam in hand, the lead is 0.26 cm [0.01, 0.50] at 250 and 4.5 cm at 500."
   - The money table's caption now reads "paired on the same notebooks: at 20 the split without a notebook is ahead in 12 of 12, +0.13 cm [+0.03, +0.23]; at 100 the two are level, not settled, +0.12 cm [−0.08, +0.33]." I added "not settled" to follow the settled rule.
   - The caption also names the limit, and the no-notebook column now prints it ("76 each, 3.24 cm; the limit 3.24 cm").
   - `README.md` and `data-provenance.md` describe the new mode.
2. **"1 reading".** The money-lab readout now says "1 reading on each of …" when there is one reading. I looked at it at 500/128 and at 1,000 with 8 to 64 past tables.
3. **Kinds lab.** A second clause was added: "Worse than the limit on average: …". At 3 kinds it now names the careful pull, and at 4 kinds the pull.
4. **"frozen".** Section 7 now says "at one fixed setting". The data note says "One rate, 0.05, was used for every arm". The code comment in `run_scaling.py` also lost the word.
5. **Source comment.** `make_results.py` now writes the header "Generated by make_results.py from runs/results.json.  Do not edit by hand."
6. **Section 8 caption.** It now reads "… in each notebook, picked with the exam in hand: …". The two-prices drawing writes "1,000".

**Checks:**
- `check_claims.py` passes 559 checks (556 before). New checks:
  - every saved bill-limit score is computed again and must match;
  - the no-notebook and notebook cells must agree with the best buys, and the means with the grid;
  - the new sentence and the caption are checked with their conditions: the 250 and 500 intervals must exclude 0, it must be 12 of 12 at 20 with an interval above 0, and the 100 interval must straddle 0;
  - the table's limit column, the new lab clauses and the singular are checked;
  - the drawing must print "1,000" and no "1000";
  - the report's new lines, the generated header, and "fixed" in place of "frozen" on the page are checked.
- Two faults injected in memory were caught: a limit score raised by 0.3, and a notebook score lowered by 0.5.
- Browser at 390/32, one call: root font 32 px, fonts loaded, no side scroll, no console error. I read all 12 kinds-lab readouts and all 35 money-lab readouts and looked at screenshots of both labs and of the two-prices drawing.
- `npm run check:content` passed. The server was stopped by its process id, the port is closed, and `dist-metascale` was deleted. `ledger-row-proposal.json` was regenerated (17 files).
