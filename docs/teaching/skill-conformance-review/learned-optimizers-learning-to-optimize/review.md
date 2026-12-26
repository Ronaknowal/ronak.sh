# Learned Optimizers & Learning to Optimize: record

## Author record (26 December 2026)

**Page:** `src/learn/data/topics/learned-opt.jsx`. Nine sections, one part marked "Deeper" (short windows without the bias), eight drawings, three labs, seven practice tasks. Programs, learned rules and all errors: `public/learn-code/learned-opt/`. Design, review, frozen plan and table of outcomes: `research.md`.

**The answer the page gives.** A rule can be learned from past trainings. On its own job, 15 learned numbers beat the free rule, and three tuned dials are level with those 15. Carried to other jobs, the free rule suffers least on four of seven; tuning plain Adam there mostly catches up or wins.

### The thirteen changes of the design review

1. Equal sharpness alone makes greedy best; the noiseless case is printed with greedy's numbers; section 4.
2. One common start for all learned rules, its 960 trainings on the bill, the poor first start told in one sentence.
3. Three dials with a short and a long list, widened at edges; how the ratio is applied to a second hidden layer is said.
4. **Not as asked, because the finals say otherwise.** "First layer faster" is what the 15 numbers and the dial use. The network has it too (1.5 to 2.0), but reduced to its average speeds it loses its whole gain. The page says both, and that the dial was found by reading learned factors.
5. Bill in section 6, trainings in the table. The break-even case uses the eight settings of our short list (2,880 pianos with the common start; the first version said 2,740), in place of 14 settings (1,480); practice task 4 uses 14 with other numbers.
6. The 15 numbers and the three dials stand in opening, sections 6, 7 and 9, closing table and Readiness.
7. Blow up, jump and "ask by trying" on the short route; persistent estimate in the Deeper part with its conditions.
8. History table with five rows.
9. Five outer seeds, two intervals; "level" needs both inside 0.83 to 1.20.
10. Uses as asked; "wavier" and momentum dropped. "None of its longer trainings ran away" is a fact without a reason.
11. No cut was made; see computing.
12. Score is sharpness × error² / 2 everywhere. Practice task 1 has new numbers (0.656).
13. LARS and the initialisation lesson linked in one paragraph.

### Expectations that failed

15% over the schedule in every run (one run 11%); a draw of 137 and 15 numbers; the gain explained by average speeds; tuned Adam ahead at 1,000 turns. All in section 6 or 7 and in the provenance file.

### Computing

About 23 of 25 processor minutes. My own list said "cut louder first if the sum passes 20 before the exams". It stood at 20.8. The remaining runs fitted into the approved 25, so I ran them and cut nothing. `parts.py` was added after the exams, on the exam pianos, and is marked so.

### Checks

- `check_claims.py`: labs against Python, page data against raw exams, intervals, numbers in sentences, saved outputs, words, practice answers in the body, link targets.
- `test_learned_opt.py`: all passed.
- `check_page.mjs` at 390 (root 16 and 32), 768 and 1280 px.
- `npm run check:content` and `npm run check:repository`: passed. The full site build was not run (one-lesson build only).

Last run of all of these on the final text: no fault in `check_claims.py` (with the text of the built page); no overflow, no label outside or on another, no scrolling equation, no console error, and every lab within one screen (844 px) in all 59 states tried at each size. Looked at: all drawings and the opening labs at 390 px, sections 6 and 7 at 1280 px. Of the root 32 pictures only one lab and one drawing were looked at.

### Found and fixed while checking

The second lab gave no number with equal strings and no noise (division 0 / 0 once both strings are in tune). In the first lab the highest label left the drawing for some settings. With no noise the second lab named an arbitrary one of several steps that all end at 0; it now names the quickest.

### For the reviewer to look at

- Section 6 is the longest. Is the step from "15 numbers, one sentence" to "but not what the network lives on" clear for a first reader?
- `parts.py` switches parts off without learning again. The page warns; is that enough?
- The ReLU lead over the long list (ratio 0.84, both intervals below 1) rests on 100 pianos and five runs; one of seven jobs, not predicted.
- The second memory of plain Adam (.99) was never tuned, while the learned rules could change it.
- Rules learned on 25 turns: one learning run each.

### Not done

No published learned optimiser was run. Lv, Harrison, VeLO and PyLO were read through a page reader, not as PDF text. The ledger, the registry and `sm-terms.md` were not edited.

LESSON READY

## Closure (round 1, 26 December 2026, independent reviewer)

**Verdict: NOT ACCEPTED.** Five blocking points. The hand part, the pins, labs, practice, sources and layout hold. The centre of section 6 and one of the main results of section 7 do not survive a short test.

My tests used the shipped rules and programs, chose every setting on the lesson's tuning seeds (701, 703, 707), and scored on fresh pianos (seeds 99101 to 99507), never on the exam pianos. Differences are log10, 95% t intervals over pianos / over the five learning runs. About 3 processor minutes.

### Blocking

1. **Section 6, "But that is *not* what its result rests on" (also opening, closing table, research.md "Centre").** The reduced rule shows that the average speeds alone are not *enough*. It does not show that they are not *needed*, and they are. I multiplied each block of the finished network rule by one constant so that all four mean speeds become equal, with their geometric mean unchanged: .0270 becomes .0347 (+.108 ± .017 / ± .040); on a second set .0285 becomes .0365. That is the level of the learned schedule (.0351): the whole lead is gone. The other way, one extra ratio dial on the finished rule, chosen on the 30 tuning pianos (1, 1.5, 2, 3, 4, 6, 8; best 2), gives .0232 against .0285 (-.089 ± .015 / ± .019), as good as or slightly better than the 15 numbers (.0248).
   *Fix:* score both arms (equal speeds; extra ratio), rewrite: the sentence is needed but not sufficient, the push is needed as well, and the network had learned too little of the sentence. "Whether that costs it the lead ... we did not test" then has an answer. Mark as looked at afterwards, and that parts of a finished rule were changed.
2. **Section 7, "With ReLU the learned rule stays ahead, also of the longest list"; section 9 "even beat plain Adam tuned on the spot"; closing row "behind with ReLU"; Readiness "paid only on some jobs".** The lead comes from the rival's second memory, held at .99. Tuned on the 30 ReLU tuning pianos it goes to .8 (tuning .1006 to .0903; .7 .0916, .6 .0929, so not at an edge). Fresh pianos: network .0597, three dials .0670 (-.050 ± .026), four dials .0605 (-.006 ± .028 / ± .037); a first set of 200: .0580 against .0559 (+.016 ± .035). At home the same dial brings plain Adam from .0265 to .0245 (network +.066 ± .028 / ± .032 behind), at 400 turns from .0063 to .0054 (network +.104 ± .044 / ± .076 behind, where the page says "close, not settled").
   The learned rules did not gain from this freedom themselves (learned second memories .977 to .995), but the rival loses by it.
   *Fix:* add the second memory to the dials for all eight jobs (coarse list, widened at edges), exam once on new pianos, and rewrite every sentence that names ReLU, 400 or 1,000 turns or "level with 15 numbers". If only a test is added, the page may not say the network beats tuned Adam with ReLU.
3. **Closing table, "a few tries possible: tune plain Adam there", and Readiness, "a few tries with plain Adam mostly caught up".** The evidence quoted is the long list, at least 4,800 trainings. The only few-tries column printed (2 dials, 8 tries) loses to the network rule on five of seven jobs, all with both intervals below 0: 25 turns -.147, 400 -.167, 1,000 -.105, 48 units -.261, ReLU -.097. The 24-setting list with three dials (720 trainings), already in `runs/`, does carry the advice: ahead at 25 turns, 48 units, two hidden layers, louder; not settled at 400 and 1,000; behind with ReLU.
   *Fix:* print the 24-setting column (or replace the 8-tries one), name its cost in the advice, and say that eight tries of two dials are mostly not enough.
4. **Section 7, "The best ratio moves with the job ... there the *last* layer should be faster".** Not supported. *Louder:* on the exam pianos the ratio .5 rule (.787) is worse than ratio 1 (.648). On 300 fresh pianos at step .64, memory .5, ratios .25, .5, 1, 2, 4 give 1.11, .735, .543, .529, .791; ratio .5 wins only beside step 1.28. *ReLU:* .5 minus 1 is -.019 ± .021 at step .16; ratios .25 to 4 lie between .0615 and .0647. The tuning scores differ just as little (.1006 against .1058; 1.125 against 1.148).
   *Fix:* "with ReLU and on louder pianos a high ratio did not help; the best was near 1, and 30 pianos do not fix it more closely". Repair the closing row ("its best value changed") and the check in `check_claims.py`. Say in one sentence why the long list ended worse than eight tries on the louder pianos: 30 pianos, 224 settings.
5. **Section 6, the bill: "about 2,740 pianos".** The table and the sentence before put 960 trainings for the common start on the bill. (19,200 + 960) / 7 = 2,880. *Fix:* 2,880, also in the check, research.md and review.md; or say that the start is left out and why.

### Minor

- Section 6 is long, and the step from "one sentence" to "but not" is where a first reader stumbles. Split it: 6 result and bill, 7 "What did the rules find?".
- "On the louder pianos it was the worst of all": against the three dials from home (1.14 and 1.07) not settled (+.026 ± .048). "Among the worst". Also worth a clause: the carried learned schedule is best there (.573), ahead of both tuned rivals (-.053 ± .032, -.138 ± .077).
- "The freedom that brought nothing at home helped here": at home it brought 20% over the schedule. "Nothing beyond the 15 numbers".
- `parts.py`: the page says "Afterwards we looked"; add "on the same exam pianos". The provenance file says it.
- "Plain Adam ... its second memory stays at 0.99, untuned" is said once, in section 6 only; section 7 needs it too, if point 2 is not solved by new runs.
- Second lab: scores under 10⁻⁵ lie on the lower edge of the frame (100 of 1,100 settings, all with little or no noise); the readout is right.
- At 768 px with root 32 the axis title "step" touches the label "2" in the pins drawing; the second lab needs 973 px from drawing to readout. No control is more than one screen from what it changes.
- Three neighbours are named in section 9; the learned geometry of Warped Gradient Descent could be the fourth once that page exists.

### What holds

- All geometric means and intervals recomputed from the raw exams. Network against schedule: .80, also with *unpaired* learning runs (± .046); run by run 28, 23, 19, 16 and 11%. Network against 15 numbers +.057 ± .024 / ± .047, unpaired the same: settled, narrowly over runs. "Level" for 15 numbers and three dials is right under the stated band.
- After the author's widening no best setting for step, memory or ratio lies at the edge of its list in any of the eight jobs, except memory 0, a natural end. The only untried direction is the second memory (point 2).
- Louder pianos and the missed cut: 20.8 minutes, nothing cut, total within 25. The record says so openly; running more instead of less favours no arm. Harmless.
- 25-turn rules at 400: 4.0 and 2.3. Best of the carried rules on four of seven: right, each with both intervals below 0.
- Hand case, products, practices 1 to 5 solved again; no answer leaks in text, labs or outputs.
- Labs: 4,557 states of the first in the page against my own formula, 1,100 of the second and 240 of the third in the model: all right, no clamp in the third, no label outside or on another in the first.
- Sources: Andrychowicz, Lv, Harrison ("almost two orders of magnitude"), Rezk read as text of the official PDF; VeLO and PyLO through a page reader. Numbers and conditions on the page are right, 78.45 / 78.39 as described. No site refused.
- Borders with the neighbouring lessons, M15, M17 and M33: no contradiction. After point 1 the design of M33 should be read again where it says what M32 found.
- 63 hashes right, no source newer than the build start, `check_claims.py` without fault on a plain console, no local paths or names in shipped files.
- Layout at 390, 768 and 1280 px, root 16 and 32: no overflow, no line through a label, tables hold with wider letters.

### Not checked

The second memory on the other five jobs; learning a rule again with a ratio dial or block information; all lab states at 1280 px with root 32 (my call ran out of its slot; opening states looked at, all 59 states pass at 768 px); the outer loop was not run again. VeLO's last sections were not read by me.

## Author's corrections (round 1, 26 December 2026)

The author record above describes the first version. Where it differs, this section holds.

**Blocking**

1. New section 7, "What did the rules find?", with a table of the finished rule with one thing changed, all on the 300 pianos of the second exam and marked as looked at afterwards. Account: the sentence is needed, not sufficient; the push is needed too; the network had learned too little of the sentence. Equal speeds .0410 (schedule .0388), extra ratio .0255 (4 dials .0257, 15 numbers .0268).
2. Second memory tuned on all eight jobs by one rule written down before (`second_memory.py`); every best setting has scored neighbours on both sides in every dial, and a test checks it. One new exam for all arms (`exam_again.py`). ReLU: level. 400 and 1,000 turns: plain Adam ahead, at 400 narrowly. At home it is ahead of the network and *level* with the 15 numbers. The finished learned rules got the same dial; it helped them little.
3. The 24-setting column is printed, each list with its cost. The advice has two rows, about 700 and about 10,000 trainings. The page says that eight tries of two dials are mostly not enough.
4. "The last layer should be faster" is gone. Curves over five ratios on new pianos are saved; the closing row, the check and the sentence on 224 settings against eight tries are repaired.
5. 2,880 on the page, in the check and in the records.

**Minor:** section 6 split; "among the worst" and the learned schedule on louder pianos; "nothing beyond the 15 numbers"; parts scored on the same new pianos as everything else; lab scores now lie above the frame edge, with a line at 10⁻⁵ and a sentence; label "step" moved; Warped Gradient Descent linked as the fourth neighbour.

**Found by myself on the way:** the first exam had not carried the short-list setting from home. It travels well, so "best carried rule on four of seven jobs" is now "ahead of all others on three"; 400 turns is not settled against it. The column stands in the table; the learned schedule left the table for it (its errors are in `results.json`).

**Not done:** no rule was learned again, neither with a ratio nor from a start with a tuned second memory. The second lab still needs more than one screen from drawing to readout at 768 px with root 32.

**Checks:** `check_claims.py` without fault on the final text of the built page; `test_learned_opt.py` passed (two new tests); layout at 390 and 768 px with root 16 and 32 and at 1280 px with root 16: no overflow, no label on another, no console error, only the lab named above. After that sweep one sentence and the number of stored digits changed; 390 px with root 16 was run again. Looked at: sections 6 and 7 at 1280 px, the changed drawings and the second lab. `check:content` and `check:repository` passed.

**Computing:** about 4.2 of 12 processor minutes.

CORRECTIONS DONE

## Closure recheck (round 2, 26 December 2026, independent reviewer)

**Verdict: ACCEPT.** All five blocking points are closed. The new exam was checked as a whole.

- **Exam.** Every mean and both intervals recomputed from `runs/again_*.npz` for all arms on all eight jobs; 22 arms on three jobs run again with the shipped program, equal to the last digit. Each "ahead", "level" and "not settled" on the page follows the rule fixed in the plan.
- **Point 1.** Equal speeds .0410 and average speeds only .0405 are both level with the learned schedule (.0388: +.024 ± .027 / ± .047 and +.018 ± .024 / ± .044), no push .0693, extra ratio .0255, level with four dials (-.002). "Needed, not enough" is what the scores say, for the finished rule. Marked as looked at afterwards, nothing learned again, with the warning about parts learned together.
- **Point 2.** The rule for the second memory stands in the plan, dated before the runs, and is the same for all jobs. Checked with my own code: the best four dials (and the best three with ratio 1) have scored neighbours on both sides in every dial on all eight jobs. No edge is left. The author's test checks the same for the four dials. The finished learned rules had the same freedom at home: .0259 and .0296.
- **Changed results.** Four dials: ahead of the network at home (+.083 ± .029 / ± .037), level with the 15 numbers (+.019 ± .022 / ± .004), ahead on six jobs (400 turns narrowly, +.071 ± .030 / ± .068), level with ReLU (-.017 ± .037 / ± .048). Network ahead of all carried rules on three jobs, 400 turns not settled (-.028 ± .029 / ± .068). Lead over the schedule 20%; by run 27, 29, 13, 18, 11%: the missed line of 15% is told plainly.
- **Point 3.** 24 settings: ahead on four, not settled on two, behind with ReLU; eight tries lose on five. Costs and the two closing rows are right.
- **Points 4 and 5.** Ratio sentences, closing row, check and 2,880 are right.
- **What stays untested** (a rule learned again with a ratio or more rounds) is said where section 7 concludes. Enough.
- **Regressions.** 82 hashes right, no public file without one, no source newer than the build start, `check_claims.py` 0 faults on a plain console, no local paths. 390 and 768 px at root 16, 768 px at root 32, 1280 px at both: no overflow, no line through a label, tables hold with wider letters. All 59 lab states at 1280 px with root 32: no new fault, no console error.

**Second lab at large text:** 973 px (768) and 919 px (1280) from drawing to readout on an 844 px screen. It does not block: the rule counts the gap from a control to the nearest edge of what it changes, and that stays under one screen.

**Minor, no need to act before publishing**
- Section 7 could add that a start with a tuned second memory was not tried either.
- The author's neighbour test covers "4 dials" only; "3 dials, second memory" passes too, and is not printed.

### Not checked in round 2
- 390 px with root 32: both of my runs hit the time limit before giving a result. It passed in round 1, on the older text.
- All lab states were run again at 1280 px with root 32 only; at the other sizes I looked at the opening states.
- That the plan was written before the runs is the author's statement; the files cannot prove it.
- Sources, borders and practices were not read again; they passed in round 1.

**Later the same day: 390 px with root 32 is now checked on the round 2 text, and passes.** No overflow, no line through a label, all 11 tables turn into cards and hold with wider letters, the opening state of all three labs is readable. This replaces the first point under "Not checked in round 2".


## After round 2 (editor)

Both minors are in: section 7 adds that no rule was learned afresh from a start whose second memory had been tuned, and the three-dial list is said to have scored neighbours in every dial as well. Those two sentences came after the copy the reviewer saw at 390/32; they are prose, in a paragraph and a list item that already passed at that size.
