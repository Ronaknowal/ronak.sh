# Self-Distillation (BYOL, DINO, DINOv2): review record

## Author record

**Question.** A student learns only from a slightly older copy of itself, with no labels and no strangers to compare with. Why does it not end by giving everyone the same answer?

**Story as built.** Ines keeps the house book of an old town and checks herself against what she would have written some weeks ago. Section 1 measures the empty book. Section 2 gives her a forecast, a one-sided correction and a slow copy. Section 3 follows one yes/no question with two numbers. Section 4 takes the parts away in ten towns, asks whether learning from oneself beats learning from chance, and whether a network was needed. Section 5 is the quarrel about batch normalisation. Section 6 lets her sort into drawers (DINO) and shows both collapses. Section 7 is one table on iBOT, DINOv2 and DINOv3 with a closed part on Gram anchoring. Section 8 answers.

**Numbers.** Ten towns (11 to 20), means with 95% t intervals. `check_claims.py` works out the measured numbers again from `measured.json`, looks for them in the page source, and compares the labs with the programs. It writes nothing.

**Frozen predictions.** All with their outcomes in `data-provenance.md` and at the end of `research.md`. One part missed: "sharp only" has H_all below .1 in 9 of 10 towns; the page says "nine of ten".

**Where simple rivals win.** 16 labels: linear CCA .913 and the hand rule .886, all parts .866. 1,500 labels: all parts .978, but raw pixels .969. Named in sections 1, 4, 6, 7, 8 and Readiness.

**Mistakes made and told**
1. The sorting experiment ran first with the rescaled start instead of the planned plain start. Planned run made afterwards, both kept, difference on the page (section 6) and in the provenance file.
2. The entropies read from the test photographs were wrong for the two arms without centring (running mean taken away although the training did not). Now read from the training log for all arms; the function has a test.

**The design review's 13 changes**
1. Three conditions of the small case: section 3, with a lab that lets the reader choose the start. 2. All of experiment A at 4,800 steps. 3. Same search for the three starts; rows with a part missing use the settings of all parts, said on the page. 4. Card budget kept (19:34 of 20 minutes, 5 of them asked for later). 5. The ten arms. 6. Experiment R with its success fixed beforehand: +.029 (.016 to .042). The third round and the 7,200-step control were dropped. 7. "Both sides corrected" is compared with "no slow copy"; the page gives plain counts, their Wilson intervals are in `tables.stdout.txt`. 8. Eight sections, one table, one closed part. 9. BYOL's 1.4, 18.8 and 72.5 open section 4. 10. Drawers in all ten towns. 11. Practices 2, 4 and 6 replaced. 12. Sign condition with k in practice 6. 13. Every spread says whether it is the older self's or the student's.

**Limits**
- Drawn houses, one small encoder. BYOL's step from 18.8 to 72.5 is not reproduced: here the moving copy is .036 ahead of the fixed one.
- Rows with a part missing were not tuned for themselves.
- "No forecast" with m .99 is narrow, not empty, after 4,800 steps; a longer run was not made.
- The rescaled start was chosen after seeing pilot results, said on the page.
- Training on the labels alone with eight photographs of each house was measured only in the two choosing towns (.839, .870).
- Why "centred only" leaves h above the untrained network was not tested.

**Checks**
- `test_self_distillation.py`: all pass, the new test of the running mean included. `two_numbers.py`, `tables.py` and `score.py choose` print their saved outputs again. `your_copy.py` was run for three towns, one call for each town after the first call reached its time limit.
- `check_claims.py`: 54 numbers found; the lab of section 3 equals `two_numbers.py` in 144 settings.
- Practices 1, 2, 6 and 7 by program, 3, 4 and 5 by hand.
- Browser: 390, 768 and 1280 px at 16 and 32 px, 174 lab states each, late fonts at 390 and 1280 px, lab states at the ends of their ranges. No page errors, no sideways scrolling of the page, no cut table, no overlapping label. The command line of practice 7 scrolls inside its own box on narrow screens. All drawings and labs looked at.
- `check:content` and `check:repository` pass. The full site build was not run (one-lesson build only).

## Closure (round 1, independent reviewer, 26 December 2026)

**Verdict: NOT ACCEPTED.** The measurements are sound and every printed number was found again in the raw scores. Seven things block; all are small edits, none needs new training.

Checked on the copy served at port 7674 (build start 13:04:28; newest topic source 07:35:14, none newer). Scripts and pictures: scratchpad `closure/sdst/`.

### Blocking

1. **Section 8 and Readiness: "the slow copy alone ... only makes the end come later" is stated of Ines (the network), and the runs do not show it.** With no forecast and m .99 the older self's spread falls in the first 120 steps and then stays: mean change from step 2,400 to 4,799 is -.005 (-.011 to +.000), from 3,600 to 4,799 +.001 (-.009 to +.012) (`curves.json`, ten towns). No book is empty (0 of 10), the rows are narrow (4.6 directions against 16.1). With m .9 five are empty and the other five level off (town 16: .436 at step 1,320, .431 at the end). The step size also falls to 0 along a cosine, which the page never says, so a late flat line cannot show an end either way. The design review asked for exactly this limit (points 1 and 4). Fix: in section 8 and Readiness say "in the small case the slow copy only delays; in our towns the book with a slow copy and no forecast was narrow and not empty after 4,800 steps, and its spread was no longer falling; a longer run was not made". Name the falling step size once in section 4. Practice 7's solution is already worded correctly.
2. **`public/learn-code/self-distillation/data-provenance.md`, lines 34 and 37: unfilled marks `@P_A2@` and `@P_R@`** in the table "Written down before towns 11 to 20 were opened". The page sends the reader to this file for exactly these outcomes. Fix: +.268 (.258 to .277) over untrained and +.181 (.175 to .187) over pixels; +.029 (.016 to .042). Then new hash.
3. **Lab of section 3: the strength curve is cut at 1.15.** From the opening state, "Strength at the start" at its right end (1.00) ends at 1.277 by the formula and in the key, but the curve is drawn flat at 1.15; with agreement 1 and trust -0.3 it is 1.38 against 1.15 (pictures `s/n-w1-390-32.png`, `sheetB.png`). Fix: let the axis reach 1.5 (largest end is 1.41), or scale it.
4. **Practice 7 gives its own answer away.** The task says "pick one value that you expect to leave the book empty and one ... open", and the command printed in the task is `--m 0.5 0.999`, the pair that does exactly that; they are also the program's defaults. Fix: print the command with a place holder for the two values and make `--m` required (output file unchanged).
5. **The opening does not say that simple rivals win.** Intro and story paragraph are silent; the first mention is the fourth paragraph of section 1. Batch rule (S3, M13, the four closures of one night). Fix: one sentence in the intro or after the story. Sections 1, 4, 6, 7, 8, the closing table and Readiness have it, with numbers, unsoftened.
6. **Link to an unpublished lesson without "(planned)".** `knowledge-distillation` (section 7) is not in `lesson-manifest.json`; navigation gives it "planned". All other nine ids are published.
7. **Raw underscores on the page:** `H_own`, `H_all` in the headings and caption of the sorting table, in three rows of "What a log says", in the key of the sorting lab and in the labels of the drawers figure, while the text beside them sets the same symbols as mathematics.

### Minor

- "Rows with a part missing were not tuned" and "the rescaled start was chosen after seeing results" stand only inside the closed part of section 4. One visible sentence under the table would be better, since "three of ten" rests on an untuned row.
- Published numbers without their network: DINOv2 85.8 / 83.3 and 86.5 / 88.5 (ViT-g/14; the second at 224 px), DINO's 0.1% (nearest neighbours, figure 6).
- Lab of section 4: with batch normalisation the square of the hand rule lies over two or three rings of the student. The readout gives the spread of the older self, the table that of the student (the caption says so; for the fixed copy .99 to 1.00 against .88).
- Drawing of section 3 (paths of w and p): the paths have visible corners, because few points are kept at the fast start.
- Lab readout for a start with far too much trust says "too far on the wrong side".
- The lab of section 3 can be set to the values of practices 1 and 2 and then prints their answers (0.624 "by the formula"). It is a calculator, not a preset; I do not block on it.
- Tells drawing numbers the towns 1 to 10; the text speaks of towns 11 to 20.
- `check_claims.py` runs on a plain console and writes nothing, but it cannot fail: lab gaps are only printed and the exit code is 0 whatever the list of missing numbers holds. No tolerance is wider than a printed bound (it has none; "never pass 22%" is asserted against 21.09).
- Section 6: the entropy mistake is told only in the provenance file. No number on the page comes from the old reading, so this is enough.

### What holds

- **All numbers.** Own program on `measured.json` (not `tables.py`, own t interval): every cell of the three measured tables, all nine intervals in the text, the counts (empty 10, 10, 3, 5 of 10; spread above .3 in three of the seven), the second round (+.0295, .0165 to .0425), +.036 (.025 to .047), drawers 81 to 100, 18 to 100, 28 to 91, others at most 21.09. Linear CCA and the hand rule beat all parts in 10 of 10 towns with 16 labels.
- **Sorting.** Sharp only: H_all below .1 in 9 of 10 (town 19: .494). Centred only: H_own above 4 in 10 of 10. The entropies are read from the log of the last training step for all five arms; `networks.py` takes the centre away only where training did, and the test for it passes. The rescaled-start run is kept and named (told .66 to 1.54).
- **Programs.** `test_self_distillation.py` passes; `two_numbers.py` and `tables.py` print their saved files byte for byte; `check_claims.py`: 54 numbers found, lab equals `two_numbers.py` in 144 settings. `your_copy.py` for town 1 (about four minutes on one processor) gives the two saved lines exactly.
- **Practices** 1 to 6 solved by myself (two by a run of the equations): .624 and lost; .843, .530, lost, .107 and dead; 1.386 and .168; 2.5; k = 4 lost, k = 16 .164. No answer stands in the body, a drawing label, a screen-reader label or a saved output.
- **Papers, read at arxiv.org (HTML):** BYOL 1.4, 18.8, 72.5, 0.3, 0.2, 66.6 and 66.9 (table 5 on a page image); DINO section 5.3 and figure 6 (page image); DINOv2 tables 2 and 5 (page image of table 2); DINOv3 figure 9b and the 1 million and 10,000 steps. No site refused.
- **Borders.** S7 quotes the fixed copy and "in the small case ... only delays" correctly; S3, S5, S6 link here in one sentence each and agree.
- **Layout.** 390, 768 and 1280 px at 16 and 32 px, one size per call, 174 lab states each: no page overflow, no label outside, overlapping or crossed, none below 12 px, no page error; control gaps at most 618 px of 1,024. Late fonts at 390, 768 and 1280: no cut table. Tables are styled at 1280 with 16 px; cards carry full headings. Only the command line of practice 7 scrolls in its own box.
- **Hashes:** 36 of 36 agree; no local path or user name in a shipped file; CSS braces balanced; no process words.

### Not checked

- iBOT table 9, Fetterman and Albrecht, Richemond, SimSiam, Tian, Wang, Halvagal, Zhang, Li: not opened by me.
- The trainings were not repeated (card). `score.py choose` was not run, because it writes into the repository.
- Looked at by eye: 390 with 32 px, 768 and 1280 with 16 px; the other three sizes by script only.

## Corrections (round 1)

By a second author who took the lesson over, 26 December 2026. No training was run; every number below was worked out again from `measured.json`, `curves.json`, `tried_rivals.json` and `your_copy.stdout.txt` before it was written.

### The seven blocking points

1. **The slow copy alone.** The reviewer's figures hold in `curves.json`: with no forecast and m .99 the older self's spread falls by .245 in the first 120 steps and by .025 after them; from step 2,400 to 4,799 it changes by -.005 (-.011 to +.000), from 3,600 to 4,799 by +.001 (-.009 to +.012); 0 of 10 books are empty; 4.6 directions against 16.1. With m .9 five are empty and the other five move by -.004 to +.010 over the last 1,200 steps (town 16: .436 at step 1,320, .431 at the end). Section 8 and Readiness now say: in the small case it only delays; in our towns the book was narrow and not empty after 4,800 steps, its spread was no longer falling, and a longer run was not made. Section 4 names the cosine step size once, where the trainings are introduced, and says in the bullet on "no forecast" that a flat line late in such a training cannot show an end either way. The answer to the check question of section 3 now says "in this small case" and gives two numbers of the lab (below .02 after 14 units of time without the slow copy, after 262 with it). **S7's two border sentences were read again and still agree** ("In the small case of Self-Distillation a slow copy alone only delays the end"; "a network learned from a fixed random copy, too ... the answers were about another photograph of the same house"). S7 was not edited.
2. **`data-provenance.md`.** Both marks filled after recomputing: +.268 (.258 to .277) over untrained and +.181 (.175 to .187) over pixels; +.029 (.016 to .042). All shipped files of the lesson (the 29 files of the public folder, the page, the four lab files, the model and the data file) were searched for `@...@`: none left. The checker now does this search and also works out every "Found" cell of that table.
3. **Lab of section 3.** The axis reaches 1.5 with a tick there. Looking for the largest curve showed more than the reviewer's point, and I repaired it, since it is the same fault (a cut hides the curve):
   - With "one-sided correction" off and "slow copy" on, the two equations swing (strength up to 2.6 and down to -3.7 at slider ends), and the old cut at 0 and 1.15 hid it. Both sides corrected has no slow copy in the trainings either (SSL round 6). The lab now takes the slow copy out in that state, shows its button disabled, and says so in the readout.
   - With all parts and a slow copy, a bad start lets the strength dip below 0 (lowest -.230 over the whole grid, at agreement 1, strength .25, trust -.3). The cut at 0 is gone; the dip is drawn and the readout explains it in one sentence.
   - At agreement 1, strength .45, trust 1.1 the readout said "Kept" for a start that the formula calls lost (it creeps to 0 too slowly for the lab's long run). With all parts and no decay the readout now follows the formula.
   - No cut binds any more: over 5,890 states (every control at both ends, in the middle and on every fourth step, all choices of parts) strength lies between -.230 and 1.411 and trust between -.301 and 1.100, inside the frame -.32 to 1.5. The checker fails if a curve reaches the frame.
4. **Practice 7.** The command reads `--m FIRST SECOND`, with one sentence under it; `your_copy.py` has `--m` required and no default; its saved output is unchanged and is quoted only in the solution.
5. **Simple rivals in the opening.** One sentence in the intro: 86.6% for the network, 88.6% for nine measurements written by a person, 91.3% for a linear calculation on the same pairs, in every one of ten towns (10 of 10 each, recomputed). Section 6 now names both rivals with their numbers (.886 and .913 against .762, each in all ten towns).
6. **"(planned)"** after the link to Knowledge Distillation. The checker now compares every link with `lesson-manifest.json`.
7. **Symbols.** H_own and H_all are set as mathematics in the caption and headings of the sorting table, in the three rows of "What a log says" and in the key of the sorting lab; in the drawers figure the name is set low inside the label, never below 12 px. The table and key components take such headings now (keys by position).

### Minor points

- Visible under the table of section 4: rows with a part missing were not tuned for themselves; the rescaled start was chosen after first trials.
- Networks of published numbers: DINOv2 85.8 / 83.3 (ViT-g/14) and 86.5 / 88.5 (the same, 224 px); DINO's 0.1% (figure 6: ViT-S, 300 passes, nearest neighbours). Read by me at arxiv.org (HTML of 2304.07193v2 and 2104.14294v2).
- Lab of section 4: the rings stand on two lines of their own below the marks of the rivals; nothing lies over them. The readout names the older self's rows and points to the table for the student's; a visible sentence under the table gives the example (.99 to 1.00 against .88).
- Paths of w and p: points are kept by the way travelled (every 0.8 units), not by time; no corners.
- Readout for too much trust: "the trust begins too far above the agreement for this strength"; "wrong side" only for a negative start.
- Towns are numbered 11 to 20 in the drawing of what the drawers tell, and the text says "(11 to 20)".
- **DINOv3, "about 200,000 steps": found.** arxiv.org/html/2508.10104v1, section 4.1: "segmentation performance declines in both cases after approximately 200k iterations" (ViT-g and ViT-7B, linear layer on frozen patches, Pascal VOC). The sentence stays and now carries these conditions.
- Practices 1 and 2 use values the lab cannot be set to: agreement .62 (answer .644); decay .085 with agreements .92, .68 and .55 (answers .816, .515, lost; smaller solution .104). All were run with `two_numbers.py`: the runs end at .644, .816 and .515, the start at .1 dies, .55 dies. Each answer stands once on the page, in its solution, and in no lab, drawing or saved output.
- The key of the sorting lab sets its symbols at the size of the words beside them.

### The checker

`check_claims.py` was rewritten after the model named in the task. It stops with exit code 1 at the first thing that does not hold (seen several times while writing it). It reads the raw scores itself, with its own t interval, and compares that reading with `tables.py` once. 107 sentences and table rows, each found in its sentence and tested; three bounds registered with their sentences and checked unrounded with no tolerance ("at most 1", "never pass 22%" against 21.09, "is not above 0"); every other "at most / within / less than / up to / never pass / at least / not above" followed by a number on the page or in a lab makes it fail. Further: the lab's model against `two_numbers.py` (144 settings, gap 0), the lab's frame, the data file against `make_results.py` (written to a temporary folder and compared byte for byte) and against the raw scores, the notes on the data, the marks, the symbols, 12 links, and that `two_numbers.py` and `tables.py` still print their saved outputs. It writes nothing into the repository.
Weak spot, stated: the ten pilot numbers of the closed part of section 5 are only looked for in the pilot logs (each is there); which line belongs to which repair is not checked. Published numbers are not checked by the program.

### Checks run
- `check_claims.py` through `small.sh`: exit code 0, "107 sentences and table rows checked against the raw scores, all true; 3 bounds checked unrounded; 12 links; 36 shipped files without an unfilled mark".
- Build: `node scripts/build-one-lesson.mjs dist-selfdistill 7699 self-distillation-byol-dino-dinov2`, twice (the second after the last style line). Server stopped by its process id, `dist-selfdistill` deleted.
- Browser, one size per call through `browser.sh`, `browser_check.cjs`: 390, 768 and 1280 px at root 16 and 32 px, 6 figures and 174 lab states each: no label outside, overlapping, crossed by a line or below 12 px; no sideways scrolling of the page; only the command line of practice 7 scrolls in its own box at 32 px and at 390 px. Page errors 0, except one "Failed to load resource: net::ERR_INTERNET_DISCONNECTED" at 768 px with 16 px, when the machine's network dropped during that call; that size was not run again.
- Looked at by eye (own script, 390 px with 32 px and 1280 px with 16 px): the lab of section 3 with every slider at both ends from the opening state, with and without forecast, the largest curve (1.41), the deepest dip, the creeping start, both sides corrected at three corners (no drawn line leaves the drawing in any of 26 states); all ten choices of the lab of section 4 and all five of section 6; all six drawings; the sorting table as table and as cards; the opening; practice 7.
- `npm run check:content` passes. `check:repository`, the late-font script and the full site build were not run in this round.
- `test_self_distillation.py` was not run again: none of the files it tests changed (`your_copy.py` is not among them; its new argument line was tried once without `--m` and stops with "the following arguments are required: --m").
- `ledger-row-proposal.json` written again from the files on disk.

### Computing

No training. NumPy work through `small.sh`: two short recomputations and six runs of the checker, a few seconds of processor time each. The lab sweeps in node (not NumPy, outside the queue) took more: about 15 s in each of the first three checker runs, 7 s in the later ones, and two exploring sweeps of 13 s each. Together roughly three processor minutes, at or slightly over the limit set for this round; the checker as shipped needs about 20 s.

### Still open

- A longer run of "no forecast" was not made (no training in this round); the page says so.
- Rows with a part missing remain untuned; the page says so, now visibly.
- The pairing of the pilot numbers of section 5 with their log lines is unchecked.

## Closure recheck (round 2)

Independent reviewer, 26 December 2026. Copy served at port 7674 (build start 15:56:30). Every topic source is older: page 14:10, labs 14:15, CSS 14:34, model 14:04, provenance and `your_copy.py` 14:00, `jepa.jsx` 09:29. Scripts and pictures: scratchpad `closure/sdst/r2b/`. No earlier round 2 section was found.

**Verdict: ACCEPT.** All seven blocking points are closed. No regression found. The lab of section 3 was tested as new.

### The seven points
1. **The slow copy alone.** Recomputed from `curves.json`. From step 2,400 to 4,799 the change is −.0054 (−.0111 to +.0003). From 3,600 it is +.0014 (−.0090 to +.0118). The first 120 steps take .2448 off, and the rest of the run .0251. No book of 10 is empty, at 4.57 directions against 16.10. With m .9, five books are empty. The other five move by −.004 to +.010 over the last 1,200 steps (town 16: .436 at step 1,320, .431 at the end). Section 8 and Readiness say only what the runs show. Section 4 names the cosine step size once and says that a flat line late in a run cannot show an end. The cosine is in `networks.py`. S7's two border sentences still agree: "only delays the end" is said of the small case, and the fixed random copy (same photograph .622 against .598).
2. **Provenance.** The marks are filled and recomputed at full precision: +.2676 (.2585 to .2767), +.1810 (.1745 to .1874), and +.0295 (.0165 to .0425) against the 4,800-step fixed copy. I searched for `@…@` in the public folder, the page, the labs, the model, the data file and the served build. None are left.
3. **Lab of section 3.** I checked the model against the mathematics:
   - The gradients of (p²w² − 2ρpwt + t²)/2 are right. The term for the answer side, ρpw − t, is right.
   - w² − p² is conserved with any t, so the formula also holds with the slow copy.
   - `endOf` equals `two_numbers.end`.
   - `LAB` and `labRun` are imported by both the lab and `check_labs.mjs`.
   - The trainings have no slow copy when both sides are corrected (`trainings.py`: one_sided=0, m=0). The readout says why: "the answer is then today's network itself".

   My own sweep covered 47,680 states: decay 0 on the full grid of every slider with every choice of parts, and decay .01/.05/.1/.25 on every second step. Strength lies between −.2303 and 1.4112 and trust between −.3034 and 1.100, all inside the frame (−.32 to 1.5). With all parts and no decay the label follows the formula in every state. No state kept by the formula ends below 0. No state lost by the formula is above .3 at time 400. The dip below 0 happens only in lost states, and its sentence is right: w < 0 while the slow copy still holds t > 0. I looked at the axis to 1.5 with the curve at 1.28 and 1.41 matching the key, at the dip, and at the disabled slow copy at 390/32 and 1280/16.
4. **Practices.**
   - Practice 7 prints `--m FIRST SECOND`, and `your_copy.py` has `--m` required.
   - Practices 1 and 2 recomputed: .6437 and lost; roots .8158/.1042 and .5149, .55 lost; a run from w=p=.1 dies. `two_numbers.run` ends at .6437, .8158 and .5149.
   - ρ .62 and η .085 are not on the lab grid.
   - The answers stand only in their solutions. In the shipped files they appear only as coincidental raw scores in the data and curves files, never as displayed answers.
5. **Opening and section 6.**
   - CCA .9130, hand rule .8858, all parts .8658: each rival leads in 10 of 10 towns. Section 6 gives .762 against .886 and .913, each in 10 of 10.
   - Knowledge Distillation is marked "(planned)" and is not in the manifest.
   - H_own and H_all are set as mathematics everywhere. In the drawers figure the subscript is at least 12 px, and none below 11.95 px at any size.
6. **DINOv3.** Read at arxiv.org/html/2508.10104v1, section 4.1: segmentation declines "after approximately 200k iterations" for ViT-g and ViT-7B. The test is a linear layer on frozen patches on Pascal VOC, while classification keeps improving. The page states these conditions.
7. **Checker.** On the repository it gives exit 0, with 107 sentences and table rows, 3 bounds, 12 links and 37 files. In copies it fails with exit 1 three times:
   - a changed number ("not on the page"),
   - an added "at most 0.9" (a bound without a check),
   - `@P_X@` in a README.

   By hand I paired the ten pilot numbers of section 5 with their log lines:
   - as drawn: .15 (p6, 902, .1461; 903 has .1243 in p6, which the page does not use);
   - layer normalisation: .23 and .13 (p3 "own full", r .001, 2400 steps: 901 .2348, 902 .1311);
   - head and predictor scaled: .38 and .28 (p3 "once full", r .001, 2400 steps: .3828, .2757);
   - all hidden layers: .38 and .40 (p4 lift1, r .001: .3794, .3957);
   - hidden layers and z: .60 and .61 (p4 lift2, r .001: .5976, .6074);
   - batch normalisation: .95 and .97 (p3 batch full, r .001, 2400 steps: 901 .9477, 902 .9735).

### Regressions
- The 36 hashes all agree. CSS braces balance (47/47). No "Users", "AppData" or local path in a shipped file.
- Browser, one size per call through `browser.sh`, at 390/32, 768/32, 1280/32, 1280/16 and 768/16. In every size:
  - no sideways scrolling, no element sticking out, no broken word;
  - no label below 12 px or outside its drawing;
  - no page error.

  elementFromPoint finds every drawing label on top, except where the site's sticky header or section switcher lies over the top of a centred tall lab or figure. That is an artefact of the test, not of the lesson. I looked at the sorting table as cards (390) and as a table (1280/32), and at the drawers figure (390/32, 768/32).
- I briefly created a `__pycache__` in the public folder myself (an import of `two_numbers.py`). I found it and deleted it, so the file count is 29 again.

### Minor (do not block)
- `data-provenance.md`, line 45, uses "version", one of the process words. Replace "The first version of `score.py` read" with "At first, `score.py` read".
- Readout "Too small a start: the decay is stronger than the growth from here." In 283 swept states with decay above 0 and a negative starting trust (and 239 with trust far above ρ), the reason is the sign or size of the trust, not only the small strength. This happens only for starting strengths of .2 or less. Suggested change in `SdstLabs.jsx`: `const small = whole && s.decay > 0 && rest && doomed && s.p >= 0 && s.p <= s.rho;` so that the "start is bad" sentences, which already name the trust, take these cases.
- With the slow copy at small ρ (233 swept states, ρ ≤ .3), the key at time 400 can still differ from "By the formula w ends at …" by more than .01, because the run has not converged. The readout could say: "By the formula w ends at X; at this agreement it gets there slowly."
- The disabled "slow copy" button is very dim at 1280/16. Its text is still legible.

### Not checked
- iBOT, SimSiam and the other papers beyond the DINOv3 sentence.
- The trainings, `test_self_distillation.py` and `score.py choose` were not run.
- The full set of 174 lab states per size (I checked six key states of the changed lab per size).
- Processor time: the lab sweep in node took about 9.5 minutes of wall time in `small.sh`, where only wall time is visible on this machine, and the checker runs took about 26 s each. The 5-minute processor budget was probably exceeded.

## After round 2 (editor)
Applied: "At first, `score.py` read" in data-provenance.md; in SdstLabs.jsx the "too small a start" and "no start would do" sentences now apply only when the trust lies in 0 to ρ, so a bad trust gets the "start is bad" sentences. Not applied: the slow-convergence readout and the dim disabled button (legible; left as is). check_labs.mjs and check_claims.py rerun: all hold. Accepted.
