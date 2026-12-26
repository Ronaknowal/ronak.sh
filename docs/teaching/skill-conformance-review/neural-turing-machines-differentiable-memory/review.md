# Neural Turing Machines & Differentiable Memory

## Author record

25 December 2026. Design, sources, frozen plan and the answers to the ten points of the design review: `research.md`.

### What was built

- Page: `src/learn/data/topics/ntm.jsx`
- Drawings (9) and labs (5): `src/learn/components/lesson-labs/ntm-reading-flow/`
- Lab model and results: `src/learn/data/ntm-model.js`; `src/learn/data/ntm-results.js`, written by `make_results.py` here from `arms.json` and the saved runs
- Programs, output, all 220 runs: `public/learn-code/ntm/`

### Experiments on the page

Final runs, seeds from 200. Solved: 198 of 200 nights at 10 slips; carries over: 190 of 200. 95% Wilson intervals.

| Task | Machine | Weights | 10 | 20 | 40 |
|---|---|---|---|---|---|
| copy | NTM | 6,026 | 17 of 20 [.64, .95] | 18 of 20 [.70, .97] | 17 of 20 [.64, .95] |
| copy, no line | NTM | 6,026 | 9 of 20 [.26, .66] | 8 of 20 [.22, .61] | 5 of 20 [.11, .47] |
| copy | LSTM | 159,366 | 0 of 10 [0, .28] | 0 of 10 | 0 of 10 |
| copy | LSTM, 7,500 steps | 159,366 | 8 of 10 [.49, .94] | 0 of 10 [0, .28] | 0 of 10 |
| copy | attention, ordinary; rotary | 38,502 | 6 of 6 each [.61, 1] | 0 of 6 each [0, .39] | 0 of 6 each |
| copy | plain tape | 4,856 | 10 of 10 [.72, 1] | 8 of 10 [.49, .94] | 8 of 10 [.49, .94] |
| copy | attention, restarted count | 17,478 | 10 of 10 [.72, 1] | 10 of 10 [.72, 1] | 9 of 10 [.60, .98] |
| lookup | NTM | 6,026 | 0 of 10 [0, .28] | 0 of 10 | 0 of 10 |
| lookup | NTM, both starts | 6,026 | 3 of 10 [.11, .60] | 2 of 10 [.06, .51] | 0 of 10 [0, .28] |
| lookup | plain tape, reading start | 4,856 | 1 of 6 [.03, .56] | 2 of 6 [.10, .70] | 0 of 6 [0, .39] |
| lookup | DNC | 5,766 | 3 of 6 [.19, .81] | 3 of 6 | 3 of 6 |
| lookup | attention without positions | 38,502 | 6 of 6 [.61, 1] | 6 of 6 | 6 of 6 |

Fisher, two-sided: line against no line .019; tape against NTM .53; both starts against old start .21; on lookup: DNC against NTM .036, DNC against NTM with both starts .61, attention without positions against NTM with both starts .011. Weights are those that work (Corrections, point 5). No correction for several comparisons.

### Checks

- `test_ntm.py`: 9 tests pass (slope against differences and automatic differentiation; both programs and the machine agree; shares sum to one; free list and links; ring formula against play; nights; no machine sees the future; Wilson and Fisher).
- The shipped machines gave the same weights, nights and outputs as the pilot models for all ten kinds before the runs started.
- `check_claims.py`: lab model against Python on a grid of all controls (largest difference below 1e-14); every row of the three tables, all p values, the "loss still falling", the "8 of 20" and both program outputs recomputed from the saved runs and found on the page.
- `check_practice.py`: all numbers of the practice answers.
- `check_page.mjs`: 390, 768 and 1280 px, each at root 16 and 32 px (measured on the page): opening state and 28 lab states without overflow, colliding or small labels, wide text, scrolling equations or a lab taller than 844 px; no console errors. After a last change (less space between lab controls) 390/16, 768/32 and 1280/32 were run again; the other three sizes were clean before it. With every font file held back 4 seconds (`LATE=4000`): 390/16, 390/32 and 1280/32 clean. All nine drawings were looked at in 390/16, 390/32 and 1280/16, the labs in opening and far states.
- Topic links against the navigation data; `npm run check:content` passes.

### Limits

- Table numbers of the DNC paper were read from a picture of its Extended Data Table 1; the other paper facts from the papers' text. The Distill article was seen only through a page reader. No published result was reproduced.
- One size of NTM, one of DNC. The causes of the loss jumps were not looked for, and "a saved copy from step 1,400 would probably have been good" was not tried.
- What failed runs do was found by looking afterwards, in a few runs.
- The LSTM with three times the steps keeps the setting tuned at 2,500 steps.
- Only the build of this one lesson was made.

## Closure (round 1, 26 December 2026)

**Not accepted yet: seven blocking defects, all small.** The mathematics, counts and labs are right. What is open is how some results are told, and one drawing.

### Blocking
1. **Opening and section 11 do not say that simple rivals do at least as well.** The two machines with a built-in rule cannot be told apart from the NTM on copying. On lookup, attention without positions solves 6 of 6, against 0 of 10 and 3 of 10 for the NTM (p < .001 and .011). *Fix:* one plain sentence near the start and one in section 11, with the honest reason to learn the machine. That reason (the soft read lasted) now stands only in section 10, which the short route skips.
2. **Section 9, DNC against NTM: "That is more than luck … (p = 0.04)" claims too much.** It is one of several uncorrected tests with 6 runs (p = .036). Against the NTM with the better start (3 of 10) the difference is nothing (p = .61), and the page does not say so. *Fix:* call it a hint, give both comparisons, and say that several were made.
3. **Section 9, "There is a reason why this is hard to learn" states an untested cause as fact.** Design review point 1 asked for "likely". *Fix:* "A likely reason", also for the role of the free list.
4. **`RunsFigure` hides failed runs.** At 10 slips the NTM run with 197 nights lies under blue dots, so a reader counts two failures where the text says three. The run with 188 (NTM, 40 slips) and the one with 185 (restarted count, 40 slips) are also partly covered. Seen at 390/32, 768/16 and 1280/16. *Fix:* no failed dot may touch or lie under a solved one.
5. **Weights in the tables.** The plain tape has 6,026 stored weights, but its 1,170 writing dials are never used: 4,856 work. In the DNC 780 of 6,546 are never used: 5,766 work. Confirmed by slopes that are exactly 0. *Fix:* print the working numbers or say it beside both tables. Also say why the attention machines differ (17,478 against 38,502: width 32 won the tie by the smaller-size rule).
6. **"DNC" is not defined on the short route.** Section 9 uses it in table and text, and section 7 may be skipped. *Fix:* one clause in section 9.
7. **Section 10, "So the memory helped".** The same table of the DNC paper gives the NTM 28.5 ± 2.9, no better than the LSTM's 27.3 ± 0.8. The lesson is about the NTM and leaves this out, although `research.md` has it. *Fix:* add the number and limit the sentence to the DNC.

### Minor
- 18 of 20 at 20 slips against 17 of 20 at 10 is not explained: the run with 197 nights misses the mark of 198 but passes the mark of 190.
- All three nights lost by that run (seed 202, with the line) hold an empty slip. The line did not remove the fault completely; one sentence.
- "Below is every run that we started" is not true of the 90 settings runs and the trials: "every final run".
- Practice 4: B is close to the trace lab's "The rack has only 24 holes", A to the empty-slip story and to the last line of the `finding_holes.py` output. The numbers differ. A less similar case would test more.
- Practices 3 and 6 and the Readiness line use section 7; say so for readers of the short route.
- "Moving pictures" (Distill) could not be confirmed; "drawings" is safe.
- Practice 7: "only 2 of the 12" holds for the shown seed; seeds 0 to 11 give 2 to 6.
- "A saved copy from step 1,400 would probably have been a good machine" was not tried; say so on the page.

### Checked
- Own code: write, read, slopes, key trap, blur, free list, links, all practice numbers. Order and formulas of the addressing and of the DNC agree with the papers. An own forward pass of five saved NTM runs gives the described behaviour.
- Runs: 90 + 130 rows, no seed twice, same marks for all machines. All counts, Wilson intervals and p values agree. Loss still falling in all ten short LSTM runs. Seed 204 trained again from the start: same nights and identical loss curve. Failed lookup runs give the majority tick wherever there is no tie.
- `one_slip.py`, `finding_holes.py` and the reverse machine give the printed output. All 28 hashes agree; all topic sources are older than the build.
- Papers as pictures: DNC Extended Data Table 1, NTM Table 1. As text: recall task, Collier and Beel, Rae, the three drawbacks.
- Browser: the author's script at 390/32, 768/16 and 1280/16 (the sizes left open) clean. Own script at 390/32 and 1280/16: 260 states of the first three labs against own calculation, none wrong; full rack for 1, 3, 5, 6, 7 and 8 slips; no line through a label, nothing outside or scrolling. Fonts held back 5 s at 390/32, 768/16 and 1280/32: clean. Largest gap from a control to its drawing 250 px.
- Ten design points: nine are met; point 1 except for the word "likely" (blocking 3).
- Borders with M1 and M21: no contradiction. The missing line is told fairly, as a fault of the game.

### Not checked
Other seeds were not trained again. Csordás, Zaremba, Delétang and Ruoss were not read again. The MANN lesson does not exist yet. 768/32 was not looked at by eye. Keyboard use was not tested. `test_ntm.py`, `check_claims.py` and `check_practice.py` were not run; own calculations stood in for them.

Evidence: scratchpad `closure/ntm/` (`a.py`, `b.py`, `prog/d.py`, `mine.mjs`, `mine.log`, `shots/`).

## Corrections

26 December 2026, by the author, after closure round 1. No point is disputed; no new training. Each figure was first recomputed with own code.

### Blocking
1. A paragraph after the opening story says that simpler machines do as well on copying and a small attention model is clearly better on lookup, and why the machine is worth learning. Section 11 has a closing table (both jobs, a row for each machine) and the honest reason, in words of the short route.
2. Section 9 calls DNC against NTM a hint (p = .04), says that several comparisons with few runs were made, and gives p = .61 against the NTM with the better start. The rival's own comparison (6 of 6 against 3 of 10, p = .01) stands there too.
3. "A likely reason ...; we did not test it", and the free list "may help".
4. `RunsFigure`: solved runs stand above the line, the others below it, and no two dots touch in either group. The key says it.
5. Tables print the working weights: 4,856 (plain tape) and 5,766 (DNC), with a sentence beside each table. The slopes of 1,170 and 780 stored weights are exactly 0 (new test in `test_ntm.py`); the other machines have none. Why 17,478 against 38,502 is said in section 8. The saved runs keep the stored number; README and provenance say so.
6. The DNC is described in one sentence where it joins in section 9; the reference to section 7 has left the table.
7. Section 10 gives the NTM's 28.5 with a spread of 2.9 and limits the sentence to the DNC.

### Minor
- 18 of 20 at 20 slips explained by the two marks; so is the 17 at 40 (the run with 188).
- The line did not remove the empty-slip trouble completely: said in section 9.
- "Every final run".
- Practice 4 is new: spread shares against a machine that never rubs out. The figures come from `check_practice.py` (1,000 nights).
- Practices 3 and 6 and the Readiness line name section 7.
- Distill: "Drawings".
- Practice 7: "these 12 slips", and 2 to 6 with other random slips.
- The copy from step 1,400: "we did not try it".
- `check_claims.py` writes nothing into the repository, bytecode included.

### Checks after the corrections
- `test_ntm.py`: 9 tests pass. `check_practice.py` run again. `check_claims.py` on the built page: all rows, seven p values and outputs found, nothing missing.
- `check_page.mjs` at 390, 768 and 1280 px, root 16 and 32 px (measured), on the final build: opening state and 28 lab states clean, no console errors. The late-font runs were not repeated.
- Looked at: both drawings of runs at 390/32, 768/32 and 1280/16; the two new tables at 390/16 and 1280/16.
- `npm run check:content` passes. Hashes written again. `dist-ntm` deleted.

## Closure recheck (round 2, 26 December 2026)

**ACCEPT.** All seven blocking defects are closed, and all minors of round 1 are done. No regression found.

- **Rivals:** the paragraph after the story, section 11, its table and Readiness agree. All six rows of the table agree with the raw runs.
- **Section 9:** hint, several comparisons, "a likely reason … we did not test it". Own Fisher values .036, .61 and .011 match p = 0.04, 0.61 and 0.01. The DNC is described where it joins, in words of the short route. 18 against 17 of 20 is explained by the two marks.
- **`RunsFigure`:** 216 and 114 dots, of which 89 and 79 are failed. These are the numbers the raw runs give. No two dots touch and none lies on a label at 390, 768 and 1280 px, root 16 and 32. The key matches. Looked at in five sizes for copying and one for lookup.
- **Weights:** 4,856 and 5,766 agree with the zero slopes found in round 1; a sentence stands beside each table, and the smaller restarted-count model is explained.
- **Section 10:** 28.5 and 2.9 as in the paper's table; the conclusion is limited to the DNC.
- **Practice 4:** solved and simulated with own code (1,000 nights). A: 1.00, .68, .33, .17, and all right with sharpening 2. B: 1.0, then .17 to .18, no tick missing; .75^6 = .178. The two causes are taught in sections 3 and 5, but the case, its numbers and the 0.178 stand in no text, output or lab state. **Practice 7** is right.
- **Files:** 28 hashes agree; the newest source (01:30) is older than the build start (01:48:01).
- **Late fonts:** held back 5 s at all six sizes: no overflow, no label on another, no line through a label, no console error. At 1280/32 three fonts were already loaded at the first look; at the other five sizes none.

Minor, does not block: dots are moved sideways so that they do not touch, and the key does not say so.

Not checked: `test_ntm.py`, `check_claims.py` and `check_practice.py` were not run; the labs were not driven again, because their file has not changed.

Evidence: scratchpad `closure/ntm/` (`p4.py`, `r2.mjs`, `r2.log`, `r2-*.png`).

### After acceptance

One sentence was added before the first drawing of runs in section 8: dots that would cover each other are moved a little to the side. Hashes were renewed.
