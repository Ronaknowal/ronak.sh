# SAC (Soft Actor-Critic) & Maximum Entropy RL

## Author record

24 December 2026. Design and sources: `research.md`; section 8 lists how each design-review point was resolved, section 14 the results and what changed while building.

### What was built

- Page: `src/learn/data/topics/sac.jsx`
- Drawings and labs: `src/learn/components/lesson-labs/sac-reading-flow/`
- Lab model and results: `src/learn/data/sac-model.js`, `src/learn/data/sac-results.js` (written by `make_results.py` in this folder)
- Programs, output and runs: `public/learn-code/sac/`

### Experiments on the page

| Experiment | Runs | What was known before |
|---|---|---|
| Supper, pot, two states, squashed bell curve | exact, or 2,000,000 draws | Nothing to choose |
| Two critics on noisy tastings | 2,000 sets for each row | The same table in the design, same program settings |
| Pendulum, rewards made ten times smaller, held and learned temperature | 10 fresh (1000 to 1009) for each of 5 rows | Settings chosen on seeds 100 to 105. Pilots with a faulty program (runs shared one random stream) had shown the held temperature losing far more |
| SAC in the four rooms, blur 1 | 10 fresh | Step size chosen on seeds 100 to 105. TD3 and DDPG are row 16's saved fresh runs, used after the coordinator said that they are final. Row 16 is still in review: if its numbers change, section 11 and `sac-results.js` must follow |

The step size in Pendulum was tuned for the learned temperature and used for the held one too; the held temperature had its own tuning over four values. Both grids that were extended once ended at the new edge (0.01 and 0.0001). They were not widened again. The page says so.

Dropped: the pair at rewards times 1 and the question about the actor's critic (design review); a held temperature in the rooms (computing time, 48 of 45 minutes used without it).

### Checks

- `test_sac.py` (8 tests), `test_rooms.py`, `test_pendulum.py` pass. One test shows that a run does not depend on the runs beside it, one that the side-by-side program repeats the readable one.
- Lab model against independent Python (`check_labs.mjs`): 224 states of the supper to 2e-13, the pot to 2e-10, the squashed bell curve to 4e-4, the temperature to 1e-15.
- Practice: the four faults of practice 4 each fail their test before the repair and pass after it; practice 7's program was run; the numbers of 1, 2, 3 and 5 were computed.
- The printed output on the page equals the files that the programs wrote.
- Browser: 390, 768 and 1280 px at 16 px, and 390 and 1280 px with a real 32 px default font. No page overflow, no broken words, no equation wider than its box, no label under 12 px, outside its drawing or on another label, no KaTeX or console errors. The lab states set by script (16 for each of three settings) kept every label inside. All drawings were looked at at 390 px.

### Limits

- Two small worlds, one network size, one budget. Atari, MuJoCo and Gymnasium were not run. Stable-Baselines3 was not run; its snippet says so.
- In the rooms, SAC's temperature had not settled when the runs stopped (0.61; entropy 1.99, target -4). The result there is about the centre action. Drawn actions score -12.2. The page says both.
- Levels and added errors of SAC use a drawn action and a soft truth; those of TD3 and DDPG do not. The page says so and draws no verdict from them.
- Papers and programs were read through a page reader. Ziebart (2010) was not read; it is named only through the second SAC paper.
- Reasons for a difference between methods are not given, since none was tested.

## Closure (round 1, 25 December 2026)

Independent closure reviewer. **Verdict: NOT ACCEPTED.** The mathematics, programs, runs and quoted numbers are correct. Five defects block, all small to fix without a new run.

### Blocking

1. **Rooms result: the drawn-action score is not beside it** (section 11, "SAC beside TD3"). The table's "Return" and the sentence "SAC learned to control these rooms ... in 10 of 10 runs" hold for the centre action only, and neither says so. The -12.2 comes two paragraphs later. The Pendulum table, where drawing hardly matters, does have that column. Fix: a column "Return with drawn actions" (SAC -12.2; TD3 and DDPG "—", they name one action), and "with the centre action" in the sentence, with the -12.2 against -6.43 in the same paragraph.
2. **Practice 6 (c) is answered by the body.** Section 8: "Now multiply all rewards by 10. The learned temperature becomes ten times larger, and the behaviour does not change at all." The claim to judge is the same with 2 for 10. Fix: another claim that section 8 does not state.
3. **Lines through labels in both run drawings** (`DotRows` in SacRuns.jsx), at 390 px with 16 px and 768 px with 32 px. The hand-rule line crosses "rewards × 0.1, held at 0.01" and "rewards × 0.01, held at 0.01"; the doing-nothing line crosses "DDPG". Fix: break the reference lines at the label rows, or draw them only beside the dot rows.
4. **The section 7 table ("Value used minus truth") overflows at 390 px with 16 px when the web font arrives late.** Table 390 in 350 px, page 20 px wider than the screen, last column cut. Seen on 1 of 5 ordinary loads and on 2 of 2 loads with the font delayed by 2.5 s; a resize repairs it. Cause: `Table` in SacShared.jsx decides on cards from the first width and does not measure again when the font changes. Fix: measure again after `document.fonts.ready` (or observe the table itself).
5. **Axes and bars without a name.** Correction drawing: no name for the vertical axis (log(1 - tanh² u)). Two humps: none for the horizontal axis (the amount a) or the height (density). Cook lab: nothing says that a bar's length is a chance. Squash lab: no name under -1, 0, 1. Temperature lab: the two bells have neither a scale nor a name for the amount. Cost drawing: vertical axis unnamed, only the key says return. Fix: a few words in each drawing.

### Minor

- The learned temperature's slow start stands directly after its advantage and is as visible. But the held arm at rewards × 0.01 was still improving at the last check (-161, -158, -153); the design review gave that as the reason for "by 8,000 steps". Say it.
- Table heading "Beat doing nothing", 7 of 10 for TD3, stands under a drawing where all ten TD3 dots lie above doing nothing. Use "-5.43 or better".
- "Six practice runs", "the practice runs included": in this module "practice" names only the exercise section. Use "tuning runs".
- Key of the run drawings: "one run" is blue, but SAC and the learned rows are violet. The axis has no tick marks, and its end labels are shifted inwards.
- A repeated run alone can differ from the saved one through rounding (Pendulum run 1005 after 5,000 steps: -975 alone, -1,016 saved; final -144.6 and -143.9). The docstring of many_sac.py says so; README.md and data-provenance.md should too.
- "Haarnoja and colleagues trace the maximum entropy goal to Ziebart (2010)": the second paper cites Ziebart for the objective and gives no history. "cite Ziebart (2010) for" is safer; add "which we have not read".
- "with networks nobody has proved that": use "we know of no proof".
- "batch not looked up" in the comparison table reads like a work note. Use "—" or "set outside this file".
- The dropped test: the record in research.md is honest (48.3 minutes confirmed; it says that the rooms tuning had been seen). The page gives only the computing time; half a sentence could add the rest.
- Temperature lab prints 0.0396, 0.004 and 0.000073: use one rule for the digits. Cook lab at temperature 0.05, one stew move, better by 2: "100.0%" where the other near-certain states say "over 99.9%".
- `prerequisiteIds` is still empty in the generated catalogue (coordinator's step, design review answer 9).

### Checked

- Hashes: 48 of 48 in ledger-row-proposal.json agree; every source is older than the build start. rooms.py and test_rooms.py equal row 16's; pendulum.py and test_pendulum.py equal row 7's.
- The eleven design changes: all on the page or resolved as the review allowed (question 4 fell to the agreed first cut), except the reason noted in the first minor.
- Own code: all supper and pot numbers, soft policy iteration, names, bound, crossing, one state, the backup by hand; the log-probability against a difference of the distribution function; entropy and its maximum; three middles; 32-bit slopes; the actor's step; the temperature's rest points and both step forms; practices 1, 2, 3 and 5. Practice 4: my own four tests fail before and pass after the repair. Practice 7's program gives the stated numbers.
- Saved runs, own middle-half mean and bootstrap: all section 11 table values, the 5,000-step scores, and 12.2, 3.7, 8.5, 0.2, 1.1, 2.5, 2.0, 0.6, with intervals equal to within 0.1; 10, 7 and 9 of 10.
- Final runs repeated: rooms 1007 alone, rooms 1002 and 1000 in reversed order, Pendulum (rewards × 0.01, learned) 1005 alone. The rooms runs agree with the saved ones to about 0.001 at every evaluation check, Pendulum as in the minor above. Every run draws from its own seeds; order and neighbours do not matter beyond rounding.
- All three test files pass; supper, squashed_gaussian, temperature, floors, one_decision and `sac.py 1000` print the saved output again.
- Fairness: both edges and the missing 0.0001 for TD3 are stated where the comparison is made. Four step sizes each; TD3's tuning worsened towards small steps (-3.89, -4.02, -4.34 at 0.003, 0.001, 0.0003), so the comparison is fair. No cause is named for SAC's lead.
- End and cut in the target: page, both programs and rl-terms.md agree.
- Sources through a page reader: second SAC paper, haarnoja/sac, softlearning and Stable-Baselines3 at the pinned versions, Yu and colleagues, Xu and colleagues (8 of 24). They support the page apart from the Ziebart wording. Sutton and Barto is not cited.
- Rows 12 and 16 agree in numbers and wording; the correction agrees with the normalizing flows lesson.
- Links: every address printed from the built page; all lesson ids are in the catalogue and published, all program files exist, the three planned lessons are marked and not linked.
- Browser, 1280/16, 768/32, 390/16: every drawing and table looked at; no broken words, KaTeX or console errors. Labs against my own model: cook lab 160 states at all three sizes; squash lab 80 and temperature lab 42 at 1280 and 768; no label faults; largest gap from a control 372 px. Code blocks scroll sideways (known shared matter).

### Not checked

Squash and temperature labs over all states at 390/16 (start state only, clean). 390/32 and 1280/32 were not opened. Tuning runs were not repeated. The first SAC paper, Geist, Eysenbach, Levine, Christodoulou, soft Q-learning, Spinning Up and TensorFlow Probability were not reopened. The TanhTransform failure without the cache was not repeated.

## Corrections (closure round 1, 25 December 2026, by the author)

No run was made again and no result changed.

**Blocking**

1. Section 11: the rooms table has the column "Return with drawn actions" (SAC -12.2, all others "—"), the row is named "SAC, centre action", and the 10-of-10 sentence says "with the centre action", with -12.2 against -6.43 in the same paragraph. The later paragraph keeps the temperature, the entropy and the target. The closing answer and "In one line" name no rooms result.
2. Practice 6 (c) has a new claim: six motors, entropy exactly at -6, "so each motor is as random as an even draw over 0.37". The answer (only the sum over the motors is seen; 5 × 0.5 - 8.5 = -6) stands nowhere in the body. Section 8 said "for each action number" about the target, which was not exact; it now speaks of one action number.
3. DotRows: reference lines are drawn only beside the dots of each row. Tick marks stand at the true values, and the key names both colours.
4. Table: it measures again at `loadingdone` and after `document.fonts.ready`, guarded for unmounting. This alone was not enough: with the fonts delayed, one of ten loads was still cut while other fonts were loading, and the new rooms table was cut too. The table is now also watched itself while it is a table. Then twelve loads at 390/16 with every font file delayed by 2.5 s: in eleven the fonts arrived within the 22 s watched, and all eleven ended uncut, page 390 wide (a cut state was seen for one reading, at most 0.4 s, in eight). In the twelfth the fonts did not arrive; it stayed uncut in the substitute font.
5. Names added: log(1 - tanh² u); return; "across: amount a, up: density"; "length: chance at the menu"; "action a" and "density"; for the two bells a scale from -1 to 1 and the amount a.

**Minor:** the held arm still improving at the last checks (-161, -158, -153); "-5.43 or better" in table, sentence and report.stdout.txt (a label in compare.py; no number changed); "tuning runs"; README.md and data-provenance.md on rounding (the reviewer's repeat of run 1005); Ziebart cited, not read; "we know of no proof"; "batch set outside this file"; the rooms tuning had been seen when the held-temperature test was dropped; temperatures in the lab with three significant digits; "over 99.9%" for every near-certain state above temperature 0; the three "(planned)" labels removed, as the coordinator asked (the names stay, without links). `prerequisiteIds` is the coordinator's step.

**Checks.** Browser at 1280/16, 768/16, 768/32, 390/16, 390/32 and 1280/32, root font size printed each time (16 or 32 px): no small, clipped or crossing labels after one repair (the squash lab's "density" stood 1 px too high), no overflow, no KaTeX or console errors; the drawings and tables looked at, 390/32 and 1280/32 included. Labs at 390/16: 490 states (squash 130, temperature 216, cook 144), no label faults, and every sentence agrees with a separate Python model. test_sac.py passes; check_labs.mjs agrees. Every lesson link of the built page is in the navigation data, and every program file exists.

## Closure (round 2, 25 December 2026)

**ACCEPT.** The five blocking defects are repaired. Three small text points are left; none blocks.

**Checked with my own scripts on the fresh build**

1. Section 11: column, "with the centre action" and -12.2 against -6.43 stand together. The closing answer and "In one line" make no claim about the rooms.
2. Practice 6 (c): 5 × 0.5 - 8.5 = -6, and both entropies can be reached by squashed bell curves (σ 0.500 and 0.00005 at centre 0). Not answered in the body. Section 8: e^-1 = 0.368, 18% of the range, true for one action number, as it now says.
3. Run drawings at six sizes: no line through a label, ticks at the true values, both colours in the key, all runs inside the axis.
4. Late fonts, fresh profile for each load, state of every table read at each frame. As shipped, 20 loads (390/16, 390/32, 768/32; all fonts 2.5 s late, or each with its own delay of 0.3 to 6 s): all end uncut, page not too wide, no table changes state more than twice; a cut state lasts at most 0.05 s, once 0.2 s. With the same page patched to use font events only (the reward shaping version), 390/16: a table stays cut for 1.3 to 5.5 s in 9 of 10 loads, until the last font has arrived; with the KaTeX fonts never arriving, 1 of 2 loads stays cut to the end (page 20 px too wide), and none of 2 as shipped. Leaving the page inside the app while fonts are on their way: no error. No loop: the watcher can only turn a table into cards, and it is removed then.
5. Names stand in all six drawings and labs.
6. Minors done. `compare.py report 1000` gives report.stdout.txt exactly; 10, 7 and 9 of 10 at -5.43 or better.
7. 48 of 48 hashes; newest source 01:06:57, build start 02:02:28. test_sac.py passes; the other two test files and their programs are byte for byte those that passed in round 1. Layout at 390, 768 and 1280 px with a measured root font of 16 and 32 px: no overflow, small, clipped or crossed labels, no KaTeX or console errors. Labs at 390/16 against my own model: squash 80, temperature 42, cook 160 states, no difference. All links good.

**Minor, left**

- The rooms table does not say why TD3 and DDPG have a dash under "Return with drawn actions". Add: "TD3 and DDPG name one action, so they have no drawn one."
- "the held runs with small rewards were still improving": so were the learned ones (-164, -147, -144). Say it of both.
- The row "SAC, centre action" also holds the drawn-action score. "SAC" as row name and "Return, centre action" as column name would be cleaner.

**Table for the module:** use the version of this lesson (font events and watching the table, with the guard for leaving the page), not the reward shaping version.

After round 2 the coordinator fixed the three open minors: the rooms table (row "SAC", columns "Return, centre action" and "Return, drawn actions"), why TD3 and DDPG have no drawn score, and that with small rewards both kinds of run were still improving (numbers from report.stdout.txt). Checked on a rebuilt page at 390 and 1280 px.

## Corrections after the settings audit (25 December 2026, by the author)

Plan and results: research.md, section 15. The audit's results were known before the plan was written.

1. **Rooms, blur 1.** TD3 now stands at the step size that row 16 chose with the wider grid, 0.0001: -3.80 [-4.58, -3.13], 10 of 10 at -5.43 or better, added error 1.19, level -0.01. The first choice, 0.003 (-4.47, 7 of 10, 0.45, -2.71), stays beside it, labelled, in table and drawing. SAC minus TD3 is 1.8 [1.2, 2.6] (was 2.5 [1.3, 3.7]); SAC minus DDPG stays 2.0 [1.3, 2.8]; TD3 minus DDPG is 0.1 [-0.9, 1.1], not settled (was -0.6 [-2.0, 0.9]). All recomputed from the saved runs; they agree with row 16's final file. The page says that the smaller step sizes were added after the new runs had been seen.
2. **SAC at 0.00003**, new, tuning seeds: -7.78 (0.0001 -1.91, 0.0003 -1.92). The choice stays and is no longer at the edge.
3. **Held temperature, Pendulum.** 0.003 -142.9 and 0.001 -143.2 beside 0.01 -142.3: no better, almost flat. The 0.003 arm was repeated and equals the audit's file in every number; the 0.001 arm was taken over without a repeat.
4. compare.py names the step sizes of the other lesson's files and prints TD3 minus DDPG; both reports, sac-results.js and data-provenance.md are new. No other passage, lab or practice used the old numbers.

**Checks.** The three test files and check:content pass. Browser at 390, 768 and 1280 px, root 16 and 32 px (measured): no small, clipped or crossing labels, no overflow, no KaTeX or console errors; the rooms drawing and table looked at in all six. The lesson has no notebook. Not checked again: the labs over all states and the loads with late fonts. The labs were not edited in this round; the Table in SacShared.jsx was changed by the coordinator (hidden boxes) and kept as it is.

## Closure (round 3, only the changes after the settings audit, 25 December 2026)

**ACCEPT.** One sentence could be clearer (below); it does not block.

- **Numbers**, with my own middle-half mean and bootstrap from the saved runs: SAC -1.95, TD3 at 0.0001 -3.80 [-4.57, -3.13], TD3 at 0.003 -4.47, DDPG -3.90; 10, 10, 7 and 9 of 10; added error 0.10, 1.19, 0.45, 0.22; level -0.52, -0.01, -2.71, 0.05. SAC minus TD3 1.84 [1.18, 2.62], minus DDPG 1.95 [1.30, 2.83], minus TD3 at 0.003 2.51 [1.29, 3.72]; TD3 minus DDPG 0.11 [-0.91, 1.17]. The page agrees; ends of intervals differ by at most 0.06 through the bootstrap draws. sac-results.js agrees with the run files.
- **Tuning**, blur 1: all three methods have 0.00003, 0.0001, 0.0003, 0.001 and 0.003 (TD3 also 0.01), and each choice lies inside. SAC -1.913 at 0.0001, -1.920 at 0.0003. Held temperature -143.16, -142.91, -142.29 at 0.001, 0.003, 0.01, as the page says.
- **Repeats** with copies of the shipped programs: SAC at 0.00003 in the rooms, held 0.001 and 0.003 in Pendulum (six runs each), TD3 at 0.0001 (ten runs). All four equal the saved files in every number.
- **Told plainly:** the smaller values were added after the 10 new runs had been seen. No leftover of the old comparison: 7 of 10 and 2.5 stand only with the first choice. No sentence gives a cause for TD3's result.
- **Table with the width-0 change:** 7 loads at 390/16 and 4 at 1280/16 with late fonts: all end uncut, longest cut state 0.13 s. Hidden and shown again at 390: the same tables are cards as before, no overflow.
- **Regressions:** three test files pass; both reports equal the program's output; 51 of 51 hashes; newest source 10:31:54, build start 10:35:33; links unchanged; six sizes (390, 768, 1280 px; measured root 16 and 32 px) without overflow, label faults, KaTeX or console errors; rooms drawing looked at in all six, rooms table in five (not 390/32). The rendered text differs from the version accepted in round 2 only in section 11.
- **Minor:** the page says that TD3's first choice "stays in the table", but not why. For example: "so that you can see what the later values changed".
- **Not checked again:** the labs over all states, the other sections, the sources, the other tuning runs.

## Edit after round 3 (25 December 2026)

By the module editor: the reviewer's suggested reason why the older TD3 row stays in the table. Not looked at as rendered.

## Edits after the read-through of the whole module (25 December 2026)

Four readers read the 32 lessons in order. Following their reports, the editor changed sentences and links in the lesson text only (terms, pointers to the owning lesson, claims that disagreed with another lesson). No result, program or lab changed. The changed passages were looked at in a browser at 390 and 1280 px; there was no page overflow and no page error.
