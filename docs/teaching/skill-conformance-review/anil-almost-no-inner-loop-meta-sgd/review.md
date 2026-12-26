# ANIL & Meta-SGD: review record

## Author record (26 December 2026)

**Scope.** Row M15: which part of a network moves in the inner loop, who sets the steps, and what later papers found. Design, claim ledger, design review, frozen plan, settings, results and the answer to each of the 15 points: `research.md`.

**Story as built.** A holiday region's pools; five counts, a whole day wanted (opening). Two numbers by hand: more swimmers, or a later opening (1). ANIL and the published freezing test with its conditions (2). Who sets the step: three past pools whose step for h must turn round, with two controls; Meta-SGD and its price (3). Two regions, one exam, the gap in two parts (4). Moved, used, needed, with swapped moves and an untrained network (5). Later findings, choosing, the answer (6). Practice (7).

**Files.** `src/learn/data/topics/anil.jsx`; `src/learn/components/lesson-labs/anil-reading-flow/`; `src/learn/data/anil-model.js`, `anil-results.js`; `public/learn-code/anil/`; one line in `lesson-manifest.json`.

**Checks and how to repeat them** (repository root; PLAYWRIGHT = folder of that package; all under this folder)
| Check | Command |
|---|---|
| page numbers, drawings and labs against saved results | `python -B check_claims.py` |
| step lab against Python, 561 states | `node check_model.mjs <file>`, `python -B check_model.py <file>` |
| answers of practices 1, 2, 3, 5 | `python -B check_practice.py` |
| data module of the page | `python -B make_data.py` |
| programs and outputs as rendered, links, section ids | `node check_rendered.mjs <url>` |
| text | `node check_page.mjs <url> <file>` |
| layout, labels, lab states | `node browser_check.cjs <url> <width> <root font> <folder>` |
| slopes against autograd, ties, zeros, signs | `python test_train_pools.py` in `public/learn-code/anil` |
| all numbers with intervals | `python results.py` there |

**Results of the checks.** 46 statements about numbers agree with the saved results. Lab and Python: largest difference 5e-14. Slopes against autograd at most 1.3e-14. Layout at 390 px (root 16 and 32 px), 768 px (32 px) and 1280 px (16 px): 7 drawings, 150 lab states, no label outside, overlapping or crossed, no page errors; only the code block scrolls. All drawings and both labs were looked at at 390 px in both sizes and at 1280 px. No answer of a practice was found in the body, the drawings, the labs or the printed outputs.

**Computing.** About 18 of the 23 minutes: settings 4.3 and 3.7, final runs 4.4, longer training 4.2, least squares 1.0, timing and tests about 0.4.

**Results.** `public/learn-code/anil/results.stdout.txt`; summary in `research.md`, section 17. In short: on the own clock the gap between ANIL and one learned step per block is 0.124, of which 0.095 is the choice of steps and 0.030 the moving body (0.069 and 0.098 if all start from 0.03). A head solved exactly has 0.286 with a still body, learned curves without a network 0.220.

**Changed after the plan.** (1) Both regions were trained in one stack, for time, before any run. (2) The list of first steps was widened for all arms before the finals. (3) The check with longer training has 8,000 steps instead of 12,000, cut before it ran. (4) Meta-SGD by hand moved in front of the exam.

**Limits.** One small network and two invented regions. Outer step not searched. Three choosing runs were too few for one step per block; the page says what that did. Training had not finished after 4,000 steps.

**Not checked.** No published benchmark was rerun. Papers were read through a reading tool at the tables named in the references; the exact rows of BOIL's tables come from an earlier reading of the same day. Practices 4 and 6 have no numbers and were only read again. No screen reader, real phone or real learner.

## Closure (round 1, 26 December 2026, independent reviewer)

**NOT ACCEPTED.** Five blocking points, all in the wording or in a table of the page. No new training is needed: every number below is in the saved scores or in the papers' own tables.

### Blocking

1. **"After ten steps the body is no longer needed" is not what the saved scores say.** Section 4 prints the ten-step part only at the best settings: head with learned steps minus per block -.018 (-.037 to .000). With all arms from first step .03, the same difference after ten steps is **+.041 (.015 to .068), 9 of 10 runs**; it is printed nowhere, although the one-step column has its common-setting twin. At best settings Meta-SGD, which moves the body, is also ahead of the head after ten steps, by .018 (.003 to .033), 9 of 10. In the check with 8,000 outer steps per block is ahead after ten steps (.344 against .362; at 4,000 it was .389 against .391; three runs). Per block kept .01 by the rule of choice; from .03 it has .373 after ten steps, so the advice in the closing table (.378 against .396) turns round.
   *Places:* the gap table and the paragraph after it; closing table, row "several steps to spend"; the answer ("With learned steps, and more of them, that need mostly goes away").
   *Fix:* add a fourth column "10 steps, all from first step 0.03" (choice of steps .086 (.076 to .097); moving the body .041 (.015 to .068)). Say that after ten steps the body's part lies between -.02 and +.04 and depends on the setting. Name .373 and Meta-SGD's .360 in the closing table. In the answer let only the exactly solved head carry "nothing in the body has to move". Correct "gone after ten" in research.md, section 17.
   *With it:* the gap is counted in one order only. The other order gives moving the body first (ANIL minus MAML) .069 (.055 to .083), then learned steps (MAML minus per block) .055 (.033 to .077); from .03: .069 and .098. One sentence: the split depends on the order, and in either order both parts are above zero after one step.
2. **"Not needed" on the same clock is stated for one step, where the scores do not show it.** After one step ANIL is .030 (.025 to .035) behind Meta-SGD, 10 of 10 runs, and the exactly solved head .016 (.005 to .026), 9 of 10. That .030 is as large as the .030 which the page calls "real" on the own clock. After ten steps ANIL is .010 (.006 to .015) *ahead* of Meta-SGD: this is the evidence for "not needed".
   *Places:* table "Three questions", last cell; the paragraph above it ("it is not needed"); the answer ("With the same clock, the last layer"); "Moving the head is enough".
   *Fix:* give the ten-step figures there (.191 against .200 to .205) and say that after one step 1,761 learned steps are still .03 better.
   *With it:* on the same clock the exactly solved head (.263) loses to every step-taking arm after ten steps, by .059 to .072. The page never says so, while the introduction calls this rival "hard to beat" and the closing table recommends it for this region. One sentence in "Same clock" and a word in the closing table.
3. **Two sentences contradict the table beside them.** "Own clock. Here ANIL is clearly worst of those that step": ordinary training followed by steps has .748. "Same clock. All networks lie close together": ordinary training has .437 (.362 after ten). *Fix:* "of those trained for the step", in both places.
4. **BOIL, "with MAML's original settings on miniImageNet it is 64.8 against 64.4" reads the wrong way round.** The sentence before it puts BOIL first; in the paper 64.83 is MAML and 64.40 BOIL (table 12, ten adaptation steps). *Fix:* "MAML has 64.8 and BOIL 64.4". The same footnote that says the setting suits BOIL also says that with the best settings for each method BOIL stays ahead: add it, or the row is one-sided.
5. **Miranda and others 2022: "on invented curves with more varied tasks".** Their invented tasks are not curves. The learner sorts points by the Gaussian they came from, 5 classes, 10 examples (section 4.5, figure 4). *Fix:* "on invented sorting tasks".

### Minor

- The labels "head, 2 steps" (two drawings) and "two steps" (the plane) can be read as two *inner* steps on a page that compares one and ten. "head, 2 sizes" and "two step sizes" would be clear.
- After ten steps on the own clock, forbidding negative steps is *better* by .021 (.005 to .036), 8 of 10. "We cannot settle it" stays true; one clause would complete it.
- Longer training: the page says rightly that training was not finished and claims the order for one step only. The overshooting run deserves half a sentence: same clock, per block after ten steps, one of three runs 1.06, mean .192 to .493. It is a practical warning about learned steps.
- The "learned curves" chose the smallest pull of their list (1e-5) in all ten draws on the same clock and nine of ten on the own clock, and 15 curves, the end of that list, in three draws on the same clock. The provenance file reports widened lists for the networks only. A wider list can only help the rival that already wins; say it there.
- The note under the main table says that every method chose a first step; the solved head chose a first pull (.001 to 1000), and the joint start only a stretch.
- Not tried and not said: moving the body *and then* solving the head exactly. "Needed" is therefore tested against step-taking arms only.
- Miranda, Wang and Koyejo 2021: the differences sit in all layers before the last (three of four), not in "the first layers".
- Step lab: arrows that leave the frame are cut in each direction separately, so they turn by up to 16 degrees (step for p .03, for h -.065, pool (3, 1)). Cutting along the arrow would keep its direction. The readout is right.
- Another lesson: small-codes.jsx still marks its two links here "(planned)".

### The twelve questions
1 and 2: blocking points 1 and 2. The last paragraphs of section 6 do give one plain answer; it is the right place, only its ten-step part is not carried. 3: no first step or first pull of a network lies at an edge now; the kept .01 is told under the gap table, but the ten-step advice hangs on it. 4: said, see minors. 5: the wording on Meta-SGD against six steps and on the sign stays within the scores in text, drawings and practice. 6: controls recomputed; "a high value does not show that a move is unimportant" is worded correctly. 7: curves stand in opening, section 4, answer, closing table and Readiness; the page says that the first region was built from two fixed curves and the second was not. 8: below. 9: read at the passages about ANIL in M13, M14, M16, M5, M17, M18, M32: no contradiction, no repeated teaching. 10 to 12: below.

### What holds
- All main tables recomputed from `final_*.json`, `rivals.json`, `longer_*.json`; `results.py` and `two_dials.py` print the saved outputs exactly. `check_claims.py` runs on a plain Windows console (46 statements); it cannot see points 1 to 3, because it compares printed numbers only.
- Step lab: all 3,069 slider states read from the page against my own calculation, none wrong; `check_model` 561 states, 5e-14. Start state matches its controls.
- Six practices solved: 1, 2, 3, 5 right; 4 and 6 sound. No answer found in the body, drawings, labs or outputs.
- Sources, read in the PDFs from arxiv.org: Raghu tables 1, 2, 4, 5, times 1.7 and 4.1, 5 and 10 inner steps, three runs; Meta-SGD 50.47 / 48.70, step .01 fixed, "update direction and learning rate"; Antoniou 91.27 to 95.77 and "doubles"; BOIL on cars 75.18, **ANIL 61.95 (so 62.0 is confirmed)**, MAML 53.23, tieredImageNet 49.35 / 48.58; Miranda .36 +- .12 and 59.7, 60.1, 62.4.
- Layout at 390, 768 and 1280 px, root 16 and 32: 7 drawings and 150 lab states each, no label outside, overlapping or crossed, no page error; only the code block scrolls. With fonts held back 2.5 s no table overflows (390/16, 390/32, 1280/16). The drawing from line to bell is clear.
- 33 hashes agree; no source is newer than the build start; no local path or user name in shipped files; program and output on the page equal the files; all links and section ids resolve.

### Not checked
No network was trained or scored again (weights are not in the repository; `test_train_pools.py` was read, not run). `least_squares.py` was read, not run. Raghu's Omniglot test conditions beyond table 2, screen reader, real phone. The part lab was checked for layout in all states, its curves only as saved data. One command (writing two scripts and starting them) was refused by a safety check; it deleted nothing, and I sent it again in plain form as the check allows.

## Author's corrections after round 1 (26 December 2026)

No network was trained; every figure comes from the saved scores or was read again in the papers' PDFs.

**Blocking.** 1. Gap table has the column "10 steps, all from first step 0.03"; the text gives −.02 to .04, Meta-SGD ahead of the head after ten steps, and the other order of counting; closing table, answer, Readiness and `research.md` section 17 follow. Only the exactly solved head carries "nothing in the body has to move". 2. Same clock: ten-step figures carry "not needed", the one-step gap to Meta-SGD stands beside them, and the exactly solved head's loss after ten steps (.059 to .072) is said in the introduction, section 4, closing table and Readiness. 3. "Trained for the step" in both places. 4. BOIL: 64.83 is MAML, 64.40 BOIL; the authors' footnote on best settings is added; 61.95 used. Added from their table 3: with a smaller step for the head, moving both reaches 68.86 on cars, which bears on this lesson's question. 5. Miranda and others 2022: sorting points by the cloud they come from.

**Minor.** Labels say "sizes"; negative steps after ten steps; the overshooting run; what each method searched; moving the body and then solving the head was not tried; the ends of the learned curves' lists in the provenance; Miranda 2021 "all layers before the last"; arrows of the step lab are cut along their own direction. `check_claims.py` now also tests the order of the arms behind the corrected sentences.

**One figure differs from the review.** The second part of the other order from first step .03 (MAML minus per block) is .097 (.073 to .122), not .098. It stands in `research.md` only.

**Not mine to change:** `small-codes.jsx` still marks its links to this lesson "(planned)".

## Closure recheck (round 2, 26 December 2026, same independent reviewer)

**NOT ACCEPTED, for one clause only.** All five blocking points of round 1 are closed.

### Still blocking
**BOIL row, the added clause** ("if the head gets a fifth of that step, moving both reaches 68.86"). The figure is right: read on the page image of table 3 (page 5), cars 68.86 +- .30 at head step .10, 53.23 +- .26 at .5. But the column beside it says the opposite: on miniImageNet the same smaller head step takes moving both from **61.75 down to 49.49** (38.81 at .05). Quoted alone, the cars figure teaches that a smaller head step helps; the paper's own conclusion from the table is that freezing the head is crucial.
*Fix, either:* delete the clause; *or* finish it: "with a fifth of that step for the head, moving both rises to 68.86 on cars and falls from 61.75 to 49.49 on miniImageNet".
The clause does not overturn the lesson's conclusion: BOIL stays ahead in both columns, and a result that hangs on the head's step size agrees with "how well the head is moved". After either change I need to see only that sentence.

### Closed, recomputed
- Ten steps: column .086 (.076 to .097) and .041 (.015 to .068); "between -.02 and .04, so even its sign depends on the setting"; Meta-SGD .018 (.003 to .033) ahead; the other order .069 and .055; closing table .378, .396, .373, .360; the answer lets only the exactly solved head carry "nothing has to move". `research.md`, section 17 agrees.
- Same clock: ANIL .191 against .200 to .205 after ten steps, .030 behind Meta-SGD after one, in section 4, section 5, its table and the answer. The solved head's loss (.059 to .072) is told; introduction and Readiness no longer call it hard to beat.
- "Trained for the step" in both places. BOIL: MAML 64.83, BOIL 64.40, the authors' remark, 61.95. Miranda 2021 "all layers before the last"; Miranda 2022 "invented sorting tasks".
- **MAML minus per block from .03: the author is right.** It is .09746 (.0731 to .1218), so .097. My .098 was rounded twice.
- Minors: "sizes" in labels; negative steps after ten steps; the overshooting run; what each method searched; "move the body, then solve the head" named as untried; list ends in the provenance file; lab arrows now keep their direction (all states calculated, none reaches the frame).

### Regressions: none
Copy built 08:40:40, no source newer. 33 hashes agree. `check_claims.py`: 55 statements on a plain Windows console. Step lab: 3,069 states read from the page, none wrong. Layout at 390/16, 390/32, 768/16, 1280/16, 1280/32: 7 drawings and 150 lab states each, no label fault, no page error, only the code block scrolls; no table overflows with fonts held back 2.5 s (390/16, 390/32, 1280/16). The five-column gap table and the longer BOIL row were looked at.

### Minor
`research.md`, section 18, last paragraph, still says "The page does not print this case" of the overshooting run; the page now prints it.

No command was refused in this round.


## After round 2 (editor)

The BOIL clause now gives both columns of table 3: moving both rises to 68.86 on cars but falls from 61.75 to 49.49 on miniImageNet, with the authors own conclusion that freezing the head is crucial. research.md section 18 no longer says the overshooting case is unprinted.

## Closure recheck (round 3, 26 December 2026, same independent reviewer)

**ACCEPT.** Only the BOIL sentence was looked at. Both columns agree with the page image of table 3: cars 53.23 to 68.86, miniImageNet 61.75 to 49.49, head step .5 against .10; the authors' "freezing head is crucial" follows that table. In the copy built from 08:56:06 (no lesson source newer) the row reads as one sentence at 390 px with root 32 and at 1280 px with root 16; nothing overflows or breaks inside a word. `check_claims.py`: 55 statements agree. `research.md`, section 18, is corrected.

**To do before the ledger is written:** `ledger-row-proposal.json` still holds the hash of `anil.jsx` from before this sentence; the other 32 hashes agree. Run `python -B make_ledger_row.py` once.
