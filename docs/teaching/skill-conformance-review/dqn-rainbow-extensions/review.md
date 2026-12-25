# DQN & Rainbow Extensions

## Author record

24 December 2026. Design and sources: `research.md` (its section "Stage 2 resolutions" lists how each design-review point was resolved).

### What was built

- Page: `src/learn/data/topics/dqn.jsx`
- Drawings and labs: `src/learn/components/lesson-labs/dqn-reading-flow/`
- Lab model: `src/learn/data/dqn-models.js`
- Programs, output and data: `public/learn-code/dqn/`

### Experiments on the page

| Experiment | Runs | What was known before |
|---|---|---|
| Replay x target network on Catch, and a buffer of 300 | 20 fresh seeds (2000 to 2019) an arm | Settings chosen on seeds 1000 to 1005, 5 step sizes; arms with a target network also chose C from 25 and 100. Pilots with other seeds had shown a large gain from replay and none from the target network |
| The same arms at one step size, 0.003, for the largest value | 20 an arm, same seeds | Added after tuning and before the final runs, because the largest value depends on the step size. The reviewer's 10-seed pilot had suggested lower values with the target network |
| Seven arms on Catch with 15 buttons, C = 100 | 20 fresh seeds an arm | Same tuning; pilots had suggested a gain from n = 3 |
| Chain of choices | 20 seeds a line | 5-seed pilot |
| Noisy choices | 10 fresh runs (3000 to 3009) | 8-run pilot |

The step-size grid was widened once, for all arms, because some arms chose an edge. The arm with neither device then chose the new lower edge, 0.0003. The grid was not widened again.

Results as printed on the page: replay gives a clear gain in speed. The target network gives no visible gain in score. It lowers the largest value a little with replay and a lot without it. Of the five extensions only n = 3 is clearly faster than DQN. All five together end clearly worse.

### Checks

- `test_dqn.py`: all checks passed (output saved beside it). `courier_grid.py` is byte-equal to the file in `public/learn-code/mdp/`.
- Lab model against Python: 76 states of lab A and 456 of lab B agree to a relative 1e-12. 242 states of lab D agree with the closed form to 3e-4 (the small constant in the priority). All 18 states of lab C were read as numbers before the sentences about them were written.
- Program and output blocks load from the files that the programs wrote.

### Limits

- Runs trained side by side share matrix products. Rounding depends on how many share a call, so a run repeated alone can end with another score. The README says so.
- Atari was not run. Stable-Baselines3 and Dopamine are not installed; the snippet is marked as not run.
- The largest |Q| is the largest value of a *trained batch entry* during a run, not of all pictures.
- Tsitsiklis and Van Roy (1997) was not read. The page credits it through van Hasselt and others (2018).
- The released DQN code and Dopamine were read through a page reader.
- Rainbow's ablation is described in words. The paper gives curves, and we did not read numbers off them.

### Page checks, 24 December 2026

Final build at 390 and 768 px with a real 32 px default font, and at 390 and 1280 px with 16 px: no sideways scrolling, no label below 12 px, no overlapping or cut labels, display formulas fit, no console errors, no raw TeX or missing values, all program and data links load. In each lab every combination of buttons was opened with one slider at a time at its lowest, middle and highest value: 54 states per size. Every drawing was looked at at 390 px (both fonts) and 1280 px. Largest distance from a drawing to its last control: 364 px at 390 px with 16 px, 230 px at 1280, 607 px at 768 with 32 px, 872 px at 390 with 32 px; the result sentence lies between the two.
`npm run check:content` passes; it covers articles only. The full site build was not run.
One wording change in the references was made after the last browser sweep; the page was built again.

## Closure (round 1), 25 December 2026

Independent reviewer, review copy on port 7610 (built after the last source change; the 40 hashes of the ledger proposal match).

**Verdict: NOT ACCEPTED.** Four blocking defects.

- **B1. Unequal tuning is not said beside the results, and one sentence is false.** Section 3 says "only the mixing differs", but its arms use different step sizes (replay and target 0.01, target only 0.001, neither 0.0003). "Neither" chose 0.0003, the smallest value of the widened grid, so it may be under-tuned; only data-provenance.md says so. Section 11 says each arm got its best step size, but not that n, the priority exponents, the noise scale and the copy period were fixed in advance and never tuned, alone or for all five together. Fix: correct the sentence and state both limits beside the results. At one shared step size (0.003, C = 100) the average evaluation scores are 0.805 with replay and 0.02 without, so the replay conclusion stands.
- **B2. Lab readouts are wrong in reachable states.** Copy lab, two weights: C=30 f=0.75, C=75 f=0.9 and C=150 f=0.95 say "it runs away"; the factor per copy is 0.996, 0.9945 and 0.979, so they shrink. Cause: `grows = end > 2.05` in DqnLabs.jsx. Fix: decide by the growth factor. Legs lab, table, f=0.85, 0.9, 0.95: 2 has fallen to 0.67, 0.97, 1.39, but the text says "has hardly moved". Fix: "is falling slowly".
- **B3. Practice 4(d) is answered in section 4**, which already gives values above 1 as soft divergence beside perfect scores and explains why the choice survives. Replace (d). 4(a) repeats the ablation argument that section 11 makes for double; change it too.
- **B4. Target lab, n = 3:** the pointer from the last circle runs through "goes on", "terminated" and "truncated", at 390 and 1280 px. Fix: move the label or start the pointer below it.

**Minor.** Explain gamma in one sentence at first use. Return to the opening learner (1 and 2 become 11 trillion) in the closing summary. Name the test starts of the medians in sections 6, 7 (no-op) and 8 (human): 128% and 151.5% are not comparable. Link 164/223 with row 11's 178/230 in one sentence, and mark DQN "as published". Practice 6: with exponent 0.03 the values do run away, by a factor of 1.0005 per update. Section 9: say that a cut also stops the sum but keeps the value. Name the vertical axes or bars of the loss, gap, copies, two-network and dueling drawings and of the plots in labs A, B and D. Grid and dashed lines pass behind arm names in the three run plots (readable, dark halo). "Comes out right either way" is stronger than 19 of 20 runs. 5(b) is partly given by the fault table.

**Checked.** The five design-review points are on the page. All saved-run numbers and intervals, hand updates and lab states recomputed with own code. 80 runs repeated in their grouping of 20 (seeds 2000 to 2019: all five, DQN with 15 buttons, neither, replay with target at C = 100, all at 0.003): identical. Nine small programs rerun with identical output, and `summary.py compare` with the same output apart from one empty first line. Paper figures compared with the papers' text; 79/164/223 are no-op starts, best snapshot, median of 57 games, and the page names this. Termination and truncation in code and lab are right. All lesson ids exist. Layout at 390, 768 and 1280 px, 16 and 32 px. Largest gap from control to drawing at 390 px and 32 px is 792 px of an 844 px screen, with the result sentence between: acceptable.

**Not checked.** surprises.py, dqn.py and the other training arms were not rerun; web links and the released code were not opened.

## Corrections, 25 December 2026

Author's answer to closure round 1. No experiment was rerun.

- **B1.** Section 3 no longer says that only the mixing differs. It names the four step sizes, gives the comparison at one step size (0.003, C = 100: 0.80 with replay, 0.02 without, from `summary.py.stdout.txt`), and says that "neither" chose the smallest step size tried. Section 11 says before the drawing which settings were fixed in advance and never tuned, for single parts and for all five, and the reading of the result repeats this limit. `data-provenance.md` says the same.
- **B2.** `pairGrowth` in `dqn-models.js` computes the growth factor per copy period as the largest eigenvalue. Both labs choose their sentence by it. The legs lab says "is falling slowly" where the value is above 0.3 and shrinking.
- **B3.** Practice 4(a) is now about what a median of 57 games says, 4(d) about updates per agent step and cost.
- **B4.** The label of the last picture stands above the path, so the pointer crosses no text. When the task has terminated, the sentence says that nothing is added.
- **Minor.** Gamma explained at first use. The closing summary returns to the opening learner. Test starts named in sections 6, 7 and 8, with a warning not to compare 128% with 151.5%. The module's sentence on differing medians stands under the table, and DQN is marked "as published". Practice 6: 0.03 runs away, factor 1.0005 per update (computed: 1.000508). Section 9: a cut stops the sum and keeps the value. Axes and bars named in the loss, gap, copies, two-network and dueling drawings and in labs A, B and D. Arm names stand on their own ground in the three run plots. "Comes out right either way" replaced by the counts, 19 of 20 for both arms. Practice 5(b) is a new case that the fault table does not answer.
- Labels "(planned)" were neither added nor removed.

Checks on the corrected build:

- Every reachable lab state (76 + 456 + 242 + 18 = 792) was opened in the browser and its sentence compared by script with numbers and growth factors computed in Python: no disagreement.
- Links on the built page: all lesson ids exist in `navigation.js`, all program and data files load, all outside pages answer 200 except nature.com, which answered the script with 503.
- Layout at 390 and 1280 px (16 px) and at 390 px (32 px): no cut, small or overlapping labels, no console errors. Every changed drawing was looked at at 390 and 1280 px, the target lab also at n = 3 with all three endings. Of the changed text, sections 3, 4 and 11 and the practice questions were looked at on the page; the other changed paragraphs were covered by the automatic checks only.
- Lab readouts and axes now use thousands commas, as the prose does.

### Round 2, 25 December 2026

Same reviewer, build of 00:45:30. All 40 hashes match and no lesson file is newer than the build.

**Verdict: ACCEPT.** B1 to B4 are closed.

- **B1.** The four step sizes, the comparison at one step size (0.805 with replay, 0.02 without, interval of the difference 0.73 to 0.88; both arms with a target network, C = 100) and "all seven arms chose 0.003" agree with the saved runs. Both limits stand beside the results in sections 3 and 11.
- **B2.** All 532 states of the legs and copy labs, read from the page, agree in number and sentence with my own model and its growth factor. The three states that were wrong now say that the value rose at first and settles in the long run; continued for 40,000 updates they do.
- **B3.** Practice 4(a), 4(d) and 5(b) are right and the page does not answer them.
- **B4.** At n = 3 no line crosses a label, with all three endings, at 390, 768 and 1280 px.
- **Minors of round 1** are fixed: test starts and the warning about 128% and 151.5%, the cut in the n-step sum, gamma, the closing summary, axis and bar names, C51 and Rainbow medians, factor 1.0005 (1.000508 computed). Arm names now stand on their own ground.
- **Page.** The changed parts were read as rendered at 768 px. Sweep of 792 states at a measured 32 px root font at 390 and 768 px, and the layout at 1280 px with 16 px: no sideways scrolling of the page, no overlapping, cut or small labels, no console errors. Lesson ids on the page exist.

**Left, minor, not blocking.** (1) Section 3 uses "copy period, C = 100" before section 4 explains it, and does not say that both arms of that comparison have a target network. (2) At 768 px with a 32 px font the first two tables are 11 and 23 px wider than their box; this is about the empty padding of the last column, and the text can be read.

**When.** Before the interruption: hashes, saved runs, growth factors of the Polyak copy, browser sweeps, target lab, reading of the opening and sections 1 to 9. After it: comparison of the lab sentences, sections 10 to 12, practice and closing summary, tables, lesson ids, hashes again. Outside links were not opened and no training run was repeated in this round.

After round 2 the coordinator reworded one sentence in section 3 (first open minor: which arms were compared, and what is renewed every 100 updates). No number changed.

## Edit after acceptance: settings audit (25 December 2026)

By the module editor. A later audit widened the step-size search downwards. The chosen settings stand; the page and the data note now say what was tried and what came out. The table component also got the late-font fix. The edited sentences have not been looked at as rendered; the module read-through does that.

## Edits after the read-through of the whole module (25 December 2026)

Four readers read the 32 lessons in order. Following their reports, the editor changed sentences and links in the lesson text only (terms, pointers to the owning lesson, claims that disagreed with another lesson). No result, program or lab changed. The changed passages were looked at in a browser at 390 and 1280 px; there was no page overflow and no page error.
