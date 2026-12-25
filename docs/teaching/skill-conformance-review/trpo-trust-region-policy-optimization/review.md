# TRPO (Trust Region Policy Optimization)

## Author record

24 December 2026. Design and sources: `research.md` (section 12: how each design-review point was resolved, and the results).

### What was built

- Page: `src/learn/data/topics/trpo.jsx`
- Drawings and labs: `src/learn/components/lesson-labs/trpo-reading-flow/`
- Lab model: `src/learn/data/trpo-model.js`
- Programs, output and runs: `public/learn-code/trpo/`

### Checks

- `test_trpo.py`: 9 checks pass. `cartpole.py` is byte-equal to the file in `public/learn-code/rl-contracts/`.
- The seven deterministic programs were run again and gave the saved output. `compare.py report` and `final` were run on the 150 saved runs.
- Lab model against Python: see lab 1 1,313 pairs, differences up to 2e-14; lab 2 all 28 states, within 1e-9; lab 3 all 97 old chances x 6 limits x 2 directions, same number of tries and same result.
- Numbers in the prose and in the practice solutions recomputed. The faulty search of practice 4 was run and stops at the first or second try, as the text says.

### Page checks

At 390 x 844 and 768 x 1024 (32 px default font) and 1280 x 900 (16 px): no sideways scrolling (page, formulas, tables), no label below 12 px, no overlapping, crossed or cut labels, no console errors. The same without the lab sweep at 390 and 768 with 16 px and at 1280 with 32 px, before a last change to the budget lab. Lab states opened at each of the three sizes: 338 (old data; the new chance in steps of 0.04), 28 (budget; all), 396 (search; the old chance in steps of 0.03). Largest empty distance from a control to a drawing or readout it changes: 835 px at 390 x 844, 991 px at 768 x 1024, 143 px at 1280 x 900 (budget lab, last buttons to the first drawing; the second drawing and the readout are nearer). `npm run check:content` passes; it covers articles only.

### Limits

- The SB3-Contrib call was not run (not installed); the page says so. Its settings were read in the source of version 2.7.0.
- The comparison is one easy task, 20 updates, one coarse grid. The arms differ in direction, length rule and check, so the page names no single cause.
- 8 of 10 runs is a rough measure; the plain setting that passed it had 7 of 20 on fresh seeds. The page says so.
- Single trial runs with an earlier version of the program had been seen before the grid was fixed.

## Closure, round 1 (24 December 2026)

**Verdict: NOT ACCEPTED.** Three small blocking defects. The mathematics, the runs and the sources hold.

### Blocking

1. **Budget lab: control too far from a drawing it changes.** At 390 x 844 with a 32 px default font the buttons "right" and "wrong" sit 884 px below the bottom of the first drawing. The limit is one viewport, 844 px. The author record says 835; the screenshot confirms 884. The buttons move the chosen point in that drawing. *Fix:* shorten the stack by at least 60 px, better by 250 or more, for example by placing the two button rows between the two drawings when they stack. Measure again at 390 and 768 px.
2. **Bars and axes without a name.** (a) `trp-chain`: neither the drawing nor the text says what a bar shows (how far the surrogate may be above the true return) or that each line is ten times the one before; only the hidden label does. Its grid lines also run through four captions and "63.1". (b) `trp-runs`: the vertical axis (evaluation return after the last update) has no name. (c) `trp-kl`: the vertical axis (actual KL of one update) has no name. *Fix:* one visible line for each; stop the grid lines at the captions.
3. **Section 9, hand rule.** "Push towards the side the pole is falling to, earns 500 in every one of 1,000 episodes" does not describe the program. `hand_rule` uses lean + 0.3 x turning speed + 0.02 x position + 0.05 x speed. On the same 1,000 starts the sign of the turning speed alone earns 197 on average, the sign of the lean alone 42. *Fix:* name what the rule adds up. Lean + 0.3 x turning speed, without the cart terms, also earns 500 every time.

### Minor

- Section 6 writes the Lagrange multiplier as lambda. rl-terms.md keeps lambda for traces and GAE and gives nu to a multiplier.
- The discount is used at first without the one-sentence explanation the brief asks for.
- Section 6: g adds up visits (total 10) while F averages over them. The step is unaffected, but a reader who recomputes g needs to be told.
- Section 11, second row of the table, gives much of the answer to line D of practice 6 (wrong advantages, places without data, measure the KL on the next batch).
- `trp-floor`: true change and surrogate lie on each other, so the dashed line cannot be seen. Say so in the text.
- Section 9: the score 475.1 stands close to the threshold 475. Say that they are different measures.

### Checked

- All five required points of the design review are met on the page.
- Own code, all agreeing: world, visits, returns, surrogate, four step sizes, c_pen 1,121, floor top 0.2020, 242 updates, chain of caps, budget table, F, g, natural step, conjugate gradient, line search, dart, coordinate example, 6 and 8 updates. Practices 1, 2 and 3 by hand.
- All 150 run files with an own interquartile mean and bootstrap: every row of both tables; 19 of 20 and 7 of 20; 475.1 and 268.5; difference 206.6, own interval 148.0 to 250.0. The KL and training-return sentences of section 9 agree.
- Six runs trained again (plain 1 seeds 0 and 104; TRPO 0.01 seeds 3 and 112; TRPO 1 seed 4; damping 0.001 seed 2): identical to the saved files. Seven programs run again: output identical. `cartpole.py` equals row 7's file.
- Fairness: the extension rule applies to both arms, and both ends of the plain grid fail. Limits and untested causes are stated. "Probably luck" is hedged and fits the fresh runs.
- Order of the KL, average against maximum KL, theory against algorithm: correct. Rows 12 and 13 and the second-order lesson agree, apart from lambda.
- Sources: local text of the TRPO, CPO, Engstrom and Shani papers. Sutton and Barto are not cited on the page.
- Labs: every state (1,313 / 28 / 1,164) at 390, 768 px with 32 px, 1280 px with 16 px, and 390 px with 16 px: no label faults, no errors. Every readout of the first and third labs recomputed. Budget lab: all 28 readouts are the same at these sizes; the four at limit 0.05 recomputed.
- 176 hashes agree. No topic file is newer than the build.

### Not checked

- All labs at 1280 px with 32 px, and at 768 px with 16 px: the browser queue was too long. The layout check at 768 px with 16 px passed.
- Kakade and Langford's text and the current library source were not opened again; practice 4's faulty code was read, not run.

Scripts and pictures: scratchpad/closure/rl-trpo/.

## Corrections (24–25 December 2026, author, after closure round 1)

**Blocking**

1. *Budget lab.* On a narrow page the controls and the result now stand between the two drawings, on a wide page below both. The author record's 835 px was measured from the edge of the whole button row, label included; the distances here are measured from each button. Largest empty distance to a drawing or the result: 765 px at 390 x 844 with a 32 px font (slider to the second drawing; the last buttons are at most 441 px from the first), 236 at 390/16, 471 at 768/32, 209 at 768/16, 150 at 1280/16.
2. *Names.* `trp-chain` says what a bar is and that each vertical line is ten times the one before; its lines stop at captions and values. `trp-runs`: "evaluation return after the last update". `trp-kl`: "actual KL of one update". `trp-floor` got a name too.
3. *Hand rule.* Section 9 says what the rule adds up. `floors.py` (new, with output) runs 1,000 episodes each: random 22.1; lean alone 42.3; turning speed alone 197.0; lean + 0.3 turning speed 500 in every episode; `hand_rule` 500 in every episode. It also gives the control asked for in the module's newer notes: the 30 networks of the ten grid seeds and the twenty fresh seeds, before their first update, 22.8 on average, 162 at most.

**Minor**

- nu for the multiplier; gamma explained at first use; g adds up visits while F averages, said in section 6; the table row in section 11 that answered practice 6 D is gone; the lines that coincide in `trp-floor` are mentioned; the score 475.1 and the threshold 475 are told apart.
- "Best setting" is now "the best of the settings we tried"; "needs far less searching" is now "works over a wider range of the settings we tried".
- "(planned)" removed for rows 2 and 7, which are now in the manifest.

**Checks after the changes**

- Every link of the built page: lesson ids and modules found in the generated navigation, all program files exist. Outside addresses were listed, not opened again.
- Page at 390, 768 and 1280 px, each with a 16 and a 32 px default font: no sideways scrolling, no small, overlapping, crossed or cut labels, no console errors. Lab states (338 / 28 / 396; the budget lab in full) at 390/32, 768/32, 768/16 and 1280/16. The changed drawings were looked at.
- After the last wording changes: built again, page check at 390/32 and all distances repeated. `test_trpo.py`: 9 checks pass.

## Closure, round 2 (25 December 2026)

**Verdict: ACCEPT.** The three blocking defects and all six minors of round 1 are closed.

1. **Budget lab.** Largest gap from a control to anything it changes: 765 px at 390/32, 236 at 390/16, 471 at 768/32, 209 at 768/16, 150 at 1280/16, 418 at 1280/32. All are under one screen. At 390/32 the slider is 99 px below the first drawing; with the slider at 60% or 85% of the screen height that drawing is wholly visible, so its effect is seen without scrolling. The second drawing is not visible then. "Right" and "wrong" show the result 16 px below them.
2. **Names.** Seen in `trp-chain` (with its powers of ten), `trp-runs`, `trp-kl` and `trp-floor`. No line crosses a caption or value at any of the six sizes.
3. **Hand rule.** `floors.py` run again: output identical. The text claims no more than it shows.
4. **Minors.** nu is used for the multiplier; labs and programs print neither letter. Sums and averages, gamma, the overlapping lines, 475.1 against 475, section 11 and the two softened claims are in order.
5. **Regressions.** `test_trpo.py` (9 checks), `budget.py`, `step_and_check.py`, `compare.py final`: output identical. 178 hashes agree; no source is newer than the build. All lab states at 1280/32 and 768/16 (1,313 / 28 / 1,164; measured root 32px and 16px): no label fault, no error; every readout of labs 1 and 3 recomputed, and the budget readouts equal those of the other sizes.
6. Changed paragraphs read as rendered at 390 and 1280 px.

**Minor, open, does not block.** On a few loads a table did not turn into cards and ran past its column: 15 px at 390/32 (advantages) and 26 px at 768/16 (settings). It stayed inside the page margin, so nothing was cut. Six further loads at each size were correct. `Table` in `TrpoShared.jsx`, unchanged since round 1, measures again only when the width changes; a font that arrives late is the likely cause, not tested. *Fix:* measure again after `document.fonts.ready`.

**Not checked:** the first and third labs were not swept again at 390/32, 390/16, 768/32 and 1280/16, because their code did not change in the parts read. Sources were not opened again.

## Edits after the read-through of the whole module (25 December 2026)

Four readers read the 32 lessons in order. Following their reports, the editor changed sentences and links in the lesson text only (terms, pointers to the owning lesson, claims that disagreed with another lesson). No result, program or lab changed. The changed passages were looked at in a browser at 390 and 1280 px; there was no page overflow and no page error.
