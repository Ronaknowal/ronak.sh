## Author record

**Lesson:** Sim-to-Real Transfer & Domain Randomization (`sim-to-real-transfer-domain-randomization`), revision 1, written 25 December 2026. This is the author's own record, not an independent review.

**Scope.** Why a policy that is perfect in one simulator fails on another machine, and what can be done before the first real trial. Shared by Reinforcement Learning, Robotics and Frontier Research. Design, sources, the plan written before the final runs, its deviations and the results against the fixed sentences: `research.md`, section 13.

**Files.** `src/learn/data/topics/sim-to-real.jsx`; `src/learn/components/lesson-labs/sim-to-real-reading-flow/` (StrShared, StrFigures, StrLabs, sim-to-real-reader.css); `src/learn/data/sim-to-real-models.js` and `sim-to-real-results.js`; `public/learn-code/sim-to-real/`.

**Runs.** 37.2 processor minutes, tuning included (cap 38).

**Things a reviewer should know first**
- *The final runs of two arms were repeated.* The first search for the step size ended at its largest value (0.002). After the first finals the search went on to 0.008 and the arms C and G were trained again with new seeds (C2, G2), on the same final machines. This departs from a rule written an hour earlier, and the departure was written down before the runs. It changed conclusions: 83.7 to 94.2% (past looks), memory test 2 to 10 of 10 clear runs, fitted against wide range on sticking machines from "better" to "not settled". The page says so; the first runs are shipped and printed. 0.008 is again the largest value tried.
- *The memory test was made stricter before the final runs*, because networks after one update passed the first rule.
- *C2 against the mark:* interval 89.9 to 97.1, so "not settled", although 8 of 10 runs pass.
- *The fixed filter sentence* says "failed too"; the page says "lost ground", because the filter still works on 80 of 100 machines with 10% sticking.

**Checks run**
- *Models.* Browser against Python: 300 trays, 30 largest stable step shares, 60 runs of the sorting rule, all 360 states of the range table, 6 exact intervals. Largest difference 2e-6 (a bisection), otherwise below 1e-10.
- *Programs.* Nine tests pass, among them the scoring path that crashed in the first tuning jobs. All programs were run; outputs on the page are the saved outputs.
- *Numbers.* Both tables of other machines, the range table and the numbers of sections 2 and 4 were compared with the outputs by script (41 comparisons). The remaining numbers of section 8 were compared by hand.
- *Practice.* The numbers of 1 to 5, 7 and 8 were recomputed. The four tests of practice 6 fail on the faulty class and pass on a repaired one.
- *Layout.* 390, 768 and 1280 px at 16 px and at a 32 px browser default (root size printed: 16px, 32px): no page overflow, no label under 12 px or outside its drawing, no colliding labels, no word broken, no raw TeX, no page error. The drawings were looked at in the 390 px / 16 px and 1280 px / 32 px sets.
- *Labs.* 400 random states of each lab at 390 px / 16 px, 390 px / 32 px and 1280 px / 16 px: no overflow, collision, small label or NaN.
- *Links.* All internal addresses were read from the built page and exist in navigation.js; the arXiv addresses are those opened for the design.
- `check:content` and `check:repository` pass. `build` and `check:site-build` were not run.

**Limits**
- No real machine. One small world with three settings; the page says so at the first number.
- Ten runs per arm; six for the control on the true settings. The interval does not cover the choice of world, ranges or network.
- At 390 px with a 32 px font, the last control of the recording lab lies 1,072 px from its first drawing, the sorting lab 908 px (screen 844 px). At 16 px the largest distance is 533 px.
- Several papers were read in part; the page names the parts.

## Closure review, round 1

25 December 2026, by an independent reviewer who did not write the lesson. Review copy: port 7632, build of 08:48:45; no lesson source was newer. **Result: NOT ACCEPTED.**

**Must be corrected**
1. *Section 8, "These policies do find out ... something about how strong the machine is".* The test does not show it. The newest movement also differs between the two pasts (0.97 against 2.91 cm), and a hand rule that knows nothing of strength and only brakes by the last movement passes the test (0.30 to 0.15). With the tray at rest after one or two early pushes, none of the ten C2 runs pushes clearly more gently, while the sorting rule still does (1.0 to 0.64). The "two of ten" sentence draws the same conclusion.
2. *Section 8, unequal search for the learning rate.* Only C and G were searched up to 0.008. By the plan's own rule the arm with the newest look (E) would take 0.008 too (0.756 against 0.739 on the tuning machines), as would the narrow range (B). Neither is said. Ten runs of E at 0.008: 73.2% (67 to 78.8) instead of 70%; own pushes against it +11.5 (7.2 to 16.7) instead of +15 (10 to 21); against the hand-chosen step share -1.8 (-4.8 to 0.8), so "less than one step share" is no longer settled. Ten runs of B at 0.008 were unstable (32.5%), so the published B is not at a disadvantage.
3. *Section 8, sticking.* "A weaker motor in the simulator may stand in for some of the sticking": report.py's own output has the policies fitted without sticking, with the right strength, at 20 of 20 on the same sticking machines. The page leaves that row out.
4. *Section 3, step 7.* The push sent at step 7 is described as for a tray "that has already stopped being where it was seen"; at step 7 the tray is at -3.2 cm and stays there for that step. True of step 8 only.
5. *Section 9, Peng.* 89% of 28 is the recurrent policy; 0 of 10 without randomisation is a feedforward policy (their Table II). The feedforward partner with randomisation is 67% of 12.
6. *Section 10, drawing of the trials.* The short route skips section 9, but the drawing uses the cube and Tobin's grasps from it without explanation.
7. *Control distance, 32 px font.* Over the rule (gap under one window): recording lab, "Load while recording" to the first drawing 930 px at 390 (window 844) and 911 px at 1280 (window 900); "Load at work" to the second drawing 852 px at 390; sorting lab, "Sticking" to the belief map 908 px at 390, 1,067 px at 768 (window 1024) and 1,007 px at 1280.
8. *Section 1 and its drawing.* 12.1 cm seen and a push of 0.6 does not follow from the only rule given there (step share 0.8 gives a full push); it is a step share of 0.2, which is not said.

**Smaller points.** 0.016 was not reported although the page says that a best value at the edge means the search ended early: it does not beat 0.008 on the tuning seeds, and three of ten final runs fail. The page does not say that the second try was tested on the same 200 machines as the first. "How you train mattered as much" is not supported by 10 against 27 points. "Doubling the mass does nothing": the mean distance changes. Practice 7(a) rounds 0.425 to 0.43, which gives 6.02 cm. data-provenance.md says that seeds differ for every arm; C300 uses those of C. The table of other machines has an empty first heading, shown as ":" on narrow screens. The dashed nozzle line runs through the label "0 cm" in section 3.

**Checked**
- Main numbers and intervals recomputed with own code from the saved runs; all agree (runs drawn per arm, machines shared). Five runs each of C2, G2 and E trained again: identical. gaps, delay, fit, ranges, trials, test_slide and memory_test give the shipped outputs.
- Each arm's code read against its sentence. Tuning extended by me: E 0.008 and 0.016, C and G 0.016 and 0.032, B 0.004 and 0.008, one setting 0.004 to 0.016.
- Practice 1 to 5, 7, 8 worked; tests of practice 6 on the faulty class (all fail) and on my repair (all pass).
- Peng, Tan, Xie, Tobin, OpenAI 2018 and 2019, Lee, RMA, Johannink, Smith, SPI-Active and Chen: the quoted numbers against the papers' text.
- 390, 768 and 1280 px at a measured root font of 16 and 32 px: no page overflow, no page error. 344 or 1,952 lab states in each of the six. Opening states agree with the text. Pictures looked at: all drawings at 1280 px / 16 px, 390 px / 16 and 32 px and 768 px / 32 px (four of eleven at 1280 px / 32 px); all labs at 1280 px / 16 and 32 px and 390 px / 16 px (two of four at 390 px / 32 px and at 768 px / 32 px); the tables at 1280 px / 16 px and 390 px / 32 px. At 768 px / 16 px only the measurements.
- All internal addresses exist in navigation.js, all program files are served; 97 of 97 hashes in the ledger proposal agree.

**Not checked.** Cause and robot details of SPI-Active, RMA's number of trainings, Tan's second group, and Chen's condition on the true machine were not verified. Rows 7, 9, 15 and 22 were only searched for contradicting terms. No build, no repository checks, no real phone.

## Corrections

25 December 2026, by the author, after closure round 1. Plan and known outcomes were written into research.md before the extra runs (last section there).

1. **Knowledge of the strength withdrawn.** New program `speed_test.py`: speed equal in both cases. 0 of 10 runs of C2 push clearly more gently (sorting rule 1.00 to 0.64), and a hand rule that only brakes passes the old test (0.20 to 0.11). Section 8 reports both tests and says: the policies react to speed; that they know the strength is not shown. The "two of ten" sentence is gone. README, data-provenance.md, the note in research.md, the closing of section 10 and the readiness list were changed to match.
2. **Equal search.** Every kind now has six learning rates, 0.0005 to 0.016. E trained again at 0.008 with ten new seeds (E2, 15000+): 73.2% (67.1 to 78.9). Own pushes against it +11.5 (7.2 to 16.7); against the hand-chosen step share -1.8 (-4.8 to 0.9), "not settled". Shipped as checks: B2 (narrow range at 0.008, six of ten runs at 0 to 3%) and C16 (past looks at 0.016, three of ten runs at 0). 0.016 is better for none of the wide-range kinds. Table, drawing, output and sentences follow. The page says that the first search ended too early, that the second gave all the same rates, that the final machines had been seen before, and that they decided one thing only: the narrow range keeps its steadier first runs.
3. **Sticking.** Row added: fitted before the machine stuck, 20 of 20. "A weaker motor may stand in" is gone; the text says why.
4. **Section 3, steps 7 and 8** reworded after the printed path.
5. **Peng.** Pairs named: 0 of 10 against 67% of 12 (no memory), 89% of 28 with memory and randomisation.
6. **Trials drawing.** The cube and the picking arm are explained beside it; rows renamed.
7. **Control distances.** Twins lab: recording, its sentence and its controls, then work, its sentence and its control. Sorting lab: path, looks, belief, settings. Measured per control to everything it changes, see below.
8. **Section 1.** The step now uses the opening's rule: 12.1 cm seen, full push, 35 cm/s, 9.7 cm.

Smaller points: 0.016 reported; same 200 machines said; "How you train mattered too", with 27 points beside 10; mass x 2 with its mean distances; practice 7(a) rounds down to 0.42; provenance names the seeds of C300; first heading of the outside table; "0 cm" beside the line; "9 of 10" left the drawing (18 of 20 instead), so practice 8 is not answered there; "likeliest" gone from sections 5 and 6 and from the summary; 0.80 in `ranges.py` as in table and lab. The table guard for hidden boxes was taken from the IQL lesson.

Control distances, largest over the four labs, from a control to the farthest thing it changes, in px (window height in brackets): 390 px wide (844): 397 at 16 px root, 770 at 32 px. 768 px (1024): 397 and 795. 1280 px (900): 288 and 795. All are under one window.

Checked on the final build, at 390, 768 and 1280 px with root 16 and 32 px: every drawing, lab and table was looked at; no page overflow, no page errors, no clashing labels; every table fits its box (overflow 0); 250 random states of each lab at each size were clean. One capture at 768/16 px cut the last slider of the twins lab; measured on the page, the slider lies wholly inside the lab. `check:content`, the nine tests of `test_slide.py`, 41 numbers of the text against the shipped outputs, the practice tests (faulty programs fail, repaired ones pass), Python against JavaScript, and the links were checked.

Not checked: a real phone, `check:repository`, the full build and the site build. The pairing in Peng's table was taken from the reviewer's finding and was not opened again in this round. The speed test finds no evidence that the policies know the strength; it does not prove that they do not.

## Closure review, round 2

25 December 2026, same independent reviewer. Copy on port 7632, build of 10:05:19; no source of this lesson was newer. **Result: NOT ACCEPTED, for one sentence.** All eight defects of round 1 are corrected.

**Must be corrected**
- *Section 8, after the speed-matched test:* "A tray at rest far from the nozzle is something they rarely meet in training." Every tray starts exactly so (at rest, 8 to 30 cm away), and the first question of the same passage uses it. What is rare is a tray that has moved and then rests again short of the nozzle: with the ten C2 networks on 200 machines I saw it in none of the steps from the fifth on (resting for two steps, 3 to 7 cm away). Put it in those words.

**Smaller points.** (a) The plan in research.md says that the extra runs use other final seeds than the reviewer's. E2 (15000 to 15009) and C16 (17000 to 17009) use the same seeds as mine and give identical scores; they are the author's own runs, but not a second sample. Only B2 has other seeds. (b) The page does not name the rate of the narrow range's shown runs, 0.001; data-provenance.md and the results do. (c) The line for 6 of 10 is still in the trials drawing, so half of the look-up in practice 8 can be read off there.

**Checked**
- Recomputed with own code from the shipped runs: E2 73.2 (67.0 to 78.8), G2 - E2 +11.5 (7.2 to 16.6), E2 - hand-chosen share -1.8 (-4.8 to 0.8), C2 - G2 +9.5, C2 - B +27.3, C2 - C +10.4, B 66.8, B2 21.2. Differences of 0.1 at the ends come from the redrawing. Five runs of E2 trained again: identical. All kinds have the six rates.
- Narrow range: shown runs at 0.001 in results, programs and data note. The choice after seeing the final machines is told on the page, was fixed as a rule beforehand and favours the rival of the main arm; the 27 points are therefore not flattered by it.
- speed_test.py read and run again: same output. 0 of 10; the page says "not shown", not "they do not know". No rest of the old claim in page, labs, summary, programs or README.
- Sticking rows, steps 5 to 10 of section 3, section 1 (34.6 cm/s, 9.73 cm), practice 7(a) (0.428; 0.42 gives 5.88 cm) recomputed. Peng's pairs against the paper's Table II: right.
- Ten programs rerun: same outputs; nine tests pass; 118 of 118 hashes; internal links and served files present.
- 390, 768 and 1280 px at a measured root of 16 and 32 px: no overflow, no page error, 344 lab states each. Largest gap from a control to what it changes, at 32 px: 770, 795 and 795 px (windows 844, 1024, 900). Opening states agree with the text.
- Pictures looked at: all drawings and labs at 768/16, 390/32 and 1280/32, all labs at 768/32, all tables at 768/16 and 1280/32, three tables at 390/32. One table was blank in one capture at 768/16 (two pushes, section 7); opened again it is there, so this was the capture.

**Not checked.** Build, site build, repository and content checks, a real phone. In the recording lab the state sweep recorded the first readout only; the second was seen in the opening state.

**Confirmation after the editor's edits (25 December 2026, build of 10:16:15): ACCEPT.** Read on the rendered page: the sentence on the resting tray agrees with my count (C2 networks, 200 machines, steps 5 to 39: none farther than 3 cm away, 0.07% farther than 1 cm; counted on the trained networks, not during training); the narrow runs are named at 0.001; practice 8 is right (5 of 10: 18.7 to 81.3%, p = 0.141) and that count stands nowhere else on the page. The note on seeds in research.md is right.
Nine tests pass, 41 number checks without a miss, practice 6 fails on the faulty and passes on the repaired class, 118 of 118 hashes. Nothing else on the page changed. No new layout sweep was made.

## Edits by the module editor after round 2

The one remaining defect and the three small points: section 8 now speaks of a tray that has moved and then rests again; the page names the rate 0.001 of the narrow runs; practice 8 uses 5 of 10 (19 to 81%, p = 0.14); research.md corrects the statement on seeds.

## Edits after the read-through of the whole module (25 December 2026)

Four readers read the 32 lessons in order. Following their reports, the editor changed sentences and links in the lesson text only (terms, pointers to the owning lesson, claims that disagreed with another lesson). No result, program or lab changed. The changed passages were looked at in a browser at 390 and 1280 px; there was no page overflow and no page error.
