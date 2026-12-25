# Value Iteration & Policy Iteration: review record

## Author record

24 December 2026. New lesson, revision 1, written after the design review; this is not an independent review. How the design points and the section 8 verdict were resolved: `research.md`, sections 15 and 16.

**Scope.** Evaluate and improve; proof that improving is safe; value iteration and the contraction; what a stopping rule promises about the policy; no discount and ties; the price of a solve against the price of sweeps; backups in any order. The equations themselves stay in MDPs, Bellman Equations & Dynamic Programming.

**Built.** 10 sections, 12 drawings, three labs, 13 program files, 8 practice tasks (core: 1, 3, 4, 6, 7). Files and hashes: `ledger-row-proposal.json`.

**Numbers.** `check_programs.py` runs 239 checks: all practice answers with separate code (200 of the checks are random worlds for the proof in practice 8), the statements of section 8 from the raw result files, nine programs rerun against their saved outputs, and saved outputs against the text of the page. `compare_work.py` was not rerun. The output of `traps.py` was compared with the page but not rerun in this script, because its loop depends on the last digits of the solver.

**Labs.** `check_labs.py` compares every readout of 224 states, and all nine map values where there is a map, with Python: 36 (map: two starts, 27 turned arrows), 88 (three jobs, eight discounts), 100 (stopping, all settings). No disagreement. The map check uses `solvers.py`; the other two labs are recomputed separately. Curves and markers were looked at, not compared by script.

**Browser.** 390, 768 and 1280 px, each with a 16 px and a real 32 px default font, all solutions opened: no console error, page overflow, scrolling equation or table, small label, overlapping label, or line through a label. After these six views the drawing of the three-jobs lab was made 8 px lower, and only 390/32 was repeated, with the full lab sweep. Longest distance from a control to anything it changes at 390/32: see the last line of this record.

**Looked at.** All drawings and labs at 390/16, 390/32 and 1280/16; all 13 equations at 390/32.

**Leaks.** The settings and answers of the practice tasks were searched for in the body and figure code. Nothing found.

**Novice reading.** An author's reading in page order, not a test with a learner.

**Limits.**
- Section 8 covers four worlds of one size, one solver and one tolerance. The picture was expected from trial runs. Seconds come from a shared machine.
- "In between" is the better of 5 and 20 sweeps, chosen after the fact; the page says so.
- The reason given for the gap between work and seconds is marked "not tested".
- Puterman and Shin (1978), Bellman (1957) and Howard (1960) were not read. Only the first is named on the page, through Littman and others. Singh and Yee was read as a damaged preprint text; the formula was checked on a course page.
- pymdptoolbox was read, not run.
- Links marked "(planned)" and links from other lessons are for integration. Links to other lessons do not open in the one-lesson build.

Longest control distances at 390/32 (screen 844 px): map 764, stopping 820, three jobs 834.

## Closure (round 1, 24 December 2026)

**Verdict: NOT ACCEPTED. Three blocking defects, all small. The proofs, the numbers, the programs and the comparison of section 8 are correct.**

### Blocking
1. **Every link to another lesson is broken** (13 links to 8 lessons). `value-iteration.jsx`, line 19: the address template holds a piece of formula markup, `<M>{"{id}?module="}</M>{module}`, where `${id}?module=${module}` belongs. On the served page the address reads `/learn/path/full-curriculum/<M>{"{id}?module="}</M>{module}#6-the-courier-grid`, and links without an anchor all share one address. *Required:* restore the template as in `mdp.jsx`, line 19; rebuild; print every address from the built page and compare it with the lesson ids. The targets themselves are right: `#4`, `#6`, `#7` and `#8` of row 1 exist and say what the links promise, and the three published lessons exist.
2. **pymdptoolbox is cited for something the linked page does not say.** Section 6 says that its documentation describes a span rule, and the references say "so does the documentation", linked to `api/mdp.html`. That page says "The maximum change in the value function at each iteration is compared against epsilon" and names the span only for relative value iteration. The span test stands in the package's source listing (`_modules/mdptoolbox/mdp.html`: `getSpan(...) < epsilon (1 - gamma) / gamma`). *Required:* cite and link the source listing, and write "the source code ... uses".
3. **The drawing of the stopping lab has unnamed axes and a base line that changes its meaning.** No name or number stands on either axis. With "cash or contract" the base line is 0. With "courier grid" it is the lowest point of the curve (below -3), so the curve starts in mid-air, falls to the line and rises, without a number to read it by. *Required:* name both axes (sweep; value) and print the value of the base line, or draw 0, in both worlds; check at 390 px with 32 px.

### Minor
1. Work drawing: the triangle is explained as "the panels disagree about who wins". In the slow random world at 0.9999 the in-between method wins in both panels, 10 of 10; only value iteration and exact policy iteration change places. In the slow tank at 0.9, exact wins on work 10 of 10 while in between is fastest in 7 of 10, and there is no mark. The five marked rows are exactly those in which two methods change places in at least 9 of 10 seeds. Say that in the key and in "In the marked rows the two panels disagree".
2. Section 9: the queue "ends less exact, because it looks at the same states again and again". Repeated looking explains the work (median 147 looks per state against 60 sweeps), not the error. With a ten times smaller threshold it looks more (94,817 backups) and its error falls to 0.00007. Give the reason for the work only.
3. "Sparse factorisation" links to a lesson that says it covers dense matrices only. Put the link on "a solve" or "factorisation" (section 2 there, LU).
4. Three-jobs lab with a small discount: the slider runs to 8 sweeps while the run ends earlier (4 at 0.5). Positions 5 to 8 show the value of sweep 4 (5.55; sweep 8 is 5.56), and the drawing's description says "after 8 sweeps". Limit the slider to the length of the run.
5. Section 1: "slips to either side with chance 0.1" can be read as 0.1 in all. Write "to each side", as row 1 does.
6. Contraction drawing: the gap "3" almost touches the heading "two guesses" at every width. "exit" (390 px; 768 px with 32 px) and "drop-off" fill their boxes to the frame.
7. Violet means "best" in this lesson, but it is also job 2 in the three-jobs lab and "in between" in the work drawing. All have names and other shapes, so nothing is misread.
8. `data-provenance.md`: "before the plan was frozen" is a process word; "before the plan was fixed". It also says that the plan changed "once", while research.md lists a second change (counting with the clock stopped).

### Checked
- **Files.** All sources are older than the build start (22:25:03). All 42 hashes match and no public file is missing from the list. CSS braces balance.
- **Design review.** All five points and all five points for section 8 are on the page, including that the tank was built so that policy iteration could win. No sentence of section 8 goes beyond the four worlds; the reason for the gap between work and seconds is marked as not tested.
- **Own code, without the lesson's files.** Grid values, arrows, six and one changes, the staircase, evaluation errors, value iteration with both bounds and losses, 11/10 and 16/15 sweeps, the gap 0.71; 3,000 random starting policies all reach the same arrows and no value falls; gamma = 1 from up and right (5 and 4 evaluations, 3.09), singular for down and left; the contract table, 309, and sweep 21 at 0.995; the three jobs; field and market. Contraction, both bounds and the bound for any guess on 300 other random worlds: none broken. All practice answers.
- **Section 8 from the raw files.** Work medians, 160 of 160, wins, largest loss 0.0002, prices 1.2 and 10,687, the break-even table, the exchange (10 and 0 of 10 in every row), 4.6 times, 23 against 12,138, and every number in the drawing's data.
- **Programs.** Ten rerun here (Python 3.12.8, NumPy 2.4.4, SciPy 1.16.2), `traps.py` and `report_work.py` among them: all outputs identical, and the eight shown on the page equal the files. `compare_work.py`: the span-rule part once for one seed in each world, 64 runs, every count equal to the saved one. Its count of a full factorisation agrees with a count by hand.
- **Conditions.** Finite states and actions, exact values and gamma below 1 for improvement, contraction and any order; proper policies for gamma = 1. They agree with Sutton and Barto, sections 4.1 to 4.6, exercise 4.4, exercise 4.7, example 4.3 and section 8.4. Puterman and Shin, and Bertsekas and Tsitsiklis, are cited through others and the page says so.
- **Labs.** 635 states at 1280/16 with every discount of the three-jobs lab; 223 each at 768/32 and 390/16. Curves, lines, paths, markers, arrows, dots, frames, stop line and readouts compared with own mathematics by script: no disagreement. No overlap or overflow in any state.
- **Control distance.** Largest gap 575 px at 768/32 (limit 1,024) and 326 px at 1280/16. The author's 834 px at 390/32 is the full height from a control to the far edge of what it changes, so control, drawing and readout fit on one phone screen together, apart from the fixed page header. Cause and effect are seen together.
- **Pages.** 390, 768 and 1280 px, each with 16 and 32 px, solutions open: no console error, page overflow, scrolling table or equation, small or overlapping label. The drawing that was moved is in order at all widths. Code listings scroll sideways (shared follow-up).
- **Reading.** Order, terms before use, the thread of the story and the plain answer in section 10 are in order. Symbols agree with rl-terms.md; row 1 is recalled, not taught again. No practice answer in the body, labels, lab states or outputs before the practice section.

### Not checked
- `compare_work.py` in full, its seconds, and its runs with the largest-change rule.
- The full text of Littman, Hansen, Scherrer, Feinberg and Huang, Fearnley, Grand-Clément, and Singh and Yee: only abstracts or listing pages were opened (none contradicts the page).
- Lab geometry by script at 390/32 (the author swept the readouts there); 768/16 and 1280/32 labs only in their opening state.
- Whether the repaired links open: this is a one-lesson build.

Evidence: `<scratchpad>/closure/rl-vipi/` (`own.py`, `work.py`, `rerun.py`, `labs.cjs`, `geo.py`, `shots.cjs`, `run/`).

## Corrections (24 December 2026, author, after closure round 1)

**Blocking**
1. **Links.** Cause: the author's script that turns `$...$` into formulas also matched the two `${` in the address template. The script now leaves `${` alone. Regenerating the lesson from its source and comparing it with the published file changed line 19 and nothing else, so no other template, code string or label was damaged. All addresses were then read from the built page, and all 13 lesson links were opened in a build that also held the four linked lessons outside this batch or already closed (MDPs, matrix decompositions, shortest paths, heaps): each opens the page with the right title, and the five section anchors (#4, #6, #7, #8 of the MDP lesson, #2 of matrix decompositions) land on the right heading. The Monte Carlo, Q-learning, DQN and model-based addresses open the right title; their text was not in the build.
2. **pymdptoolbox.** Section 6 and the references now say that its source code uses a span test, and link the source listing.
3. **Stopping lab.** Axes named "value" and "sweep"; the base line is 0 in both worlds, with a second number on the axis (10 or -2). Seen at 390/32 and 1280/16 in both worlds.

**Minor**
1. The key, the description and the sentence in section 8 now give the rule: two methods change places between the panels in at least 9 of 10 seeds.
2. Section 9: repeated looking explains the work only; the larger error is stated without a cause.
3. The link stands on "factorisation" and leads to section 2 (LU); the sparse case is explained without a link.
4. The slider ends with the run (4 at a discount of 0.5).
5. "to each side with chance 0.1".
6. More room under the headings of the contraction drawing; "exit" has no frame; "drop-off" stands on two lines.
7. Violet no longer marks job 2, "in between" or value iteration in the two-lines sketch; the best value in the three-jobs lab is now violet.
8. `data-provenance.md`: "fixed", and both changes of the plan.

**Checked again.** Six views (390, 768, 1280 px; 16 and 32 px): no console error, overflow, small or overlapping label, or line through a label. 203 lab states at 390/32 equal Python (fewer than before because the slider is shorter). Largest control distances unchanged: 764, 834, 820 px. The programs were not changed and not rerun.

## Closure, Round 2 (25 December 2026)

**Verdict: ACCEPT.** All three blocking defects and all eight minors are repaired. No regression found.

1. **Links.** The 13 lesson addresses were read from the built page. Each lesson id and its module agree with the site catalogue, and each link text fits the title. The five anchors (#4, #6, #7, #8 of row 1; #2 of matrix decompositions) equal the headings in the sources.
2. **pymdptoolbox.** The linked source listing was read again: value iteration stops when the span of the change is below `epsilon * (1 - discount) / discount`. The page now says this and links that listing.
3. **Stopping lab.** Checked by script in both worlds, all discounts and thresholds (101 states each at 390/32 and 1280/16): axes named, base line at 0, second number (10 or -2) at its right height, curve, levels, marker and stop line correct. Also seen by eye at both sizes.
4. **The rule "at least 9 of 10 seeds".** Counted from the raw files for all three pairs of methods in all 16 rows: exactly the five marked rows reach 9 or 10. The highest unmarked rows have 7 (slow tank at 0.9) and 6 (fast random at 0.99).
5. **Section 9.** Repeated looking explains the work only; the larger error is stated for this threshold, without a cause.
6. **Three-jobs lab.** The slider ends with the run (4 at a discount of 0.5). Readout, path and description agree at eight discounts and every step. No text refers to the old range.
7. **Regressions.** The text of the whole page was compared with round 1: only the reported changes. All 42 hashes match, no public file is missing from the list, no source is newer than the build. Six views (390, 768, 1280 px; 16 and 32 px): no console error, page overflow, or small or overlapping label. 211 lab states at each of 390/32 and 1280/16 agree with own mathematics. Control distances are unchanged.

**Not checked:** the links were not opened (one-lesson build); programs not rerun, since their hashes are those of files unchanged since round 1; labs at 768 px only in the opening state this round.

Evidence: `<scratchpad>/closure/rl-vipi/` (`rule.py`, `geo2.py`, `hash.py`, `r2-*`, `r2lab-*`).

## Edits after the read-through of the whole module (25 December 2026)

Four readers read the 32 lessons in order. Following their reports, the editor changed sentences and links in the lesson text only (terms, pointers to the owning lesson, claims that disagreed with another lesson). No result, program or lab changed. The changed passages were looked at in a browser at 390 and 1280 px; there was no page overflow and no page error.
