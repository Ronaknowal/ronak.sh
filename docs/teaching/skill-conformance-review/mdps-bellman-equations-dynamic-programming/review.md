# MDPs, Bellman Equations & Dynamic Programming: review record

## Author record

24 December 2026. New lesson, revision 1, written after the design review; this is not an independent review. The five required design points are resolved in `research.md`, section 12.

**Scope.** A choice worth its reward plus the value of where it leads; the agent and environment loop; the Markov property and information order; the finite-horizon recursion; returns and discount; the courier grid; both Bellman equations; how the reward changes behaviour. Iterative solution, improvement and the proof of uniqueness are left to Value Iteration & Policy Iteration.

**Built.** 10 sections, 12 drawings, four labs, 7 programs (one is a practice solution), 6 practice tasks. Files and hashes: `ledger-row-proposal.json`.

**Numbers.** `check_programs.py` runs 223 checks (200 of them random cases of practice 5): the grid by hand, the module's shared values, three routes to the same best values together with `best_policy.py`, refusal of bad calls, a wrong ending value that must be noticed, numbers quoted in the text, and practice 2 to 5. Practice 6 is the output of `bicycle.py`. All passed.

**Labs.** Every state was opened at 390 px with a real 32 px default font: 54 (hours left), 99 (discount), 90 (one arrow changed, from both starts), 84 (pay and discount), 327 in all. `check_labs.py` compares the readouts, and for the arrow lab all nine values, with the Python programs and exact solves: no disagreement. The bars and arrows of the drawings were not compared by script; they use the same model, and selected states were looked at. Tie order: up, down, left, right; the bold arrow is the one followed.

**Browser.** The page was loaded at 390, 768 and 1280 px, each with a 16 px and a real 32 px default font. None of the six final views had a console error, page overflow, scrolling equation, or a label that was too small, cut or overlapping. The script reports the time line in the "before or after" drawing as running through A₀ and A₁: it is painted behind their filled boxes. A 243-state sweep at 1280 px and 16 px was made before the last changes to arrow placement and cell names. The seven programs and seven outputs on the page equal the files. The longest distance from a control to anything it changes is 729 px at 390/32, under the 844 px screen. Cells of the map can be chosen with the keyboard.

**Looked at.** All drawings at 390/16 and 390/32, eight of them at 1280/16; the four labs at 390 and at their extremes (pay +2 and -8, discount 0 and 0.98, random moves, a tie).

**Leaks.** Each practice answer and its setting were searched for in the body, the figure code, the outputs and all saved lab states. The never-ending half of the "add a constant" question is not on the page outside practice 5. Isolated equal numbers (1.75, 4.72 and 7.8 as lab readouts) do not reproduce a task.

**Novice reading.** An author's reading in page order, not a test with a learner.

**Limits.** No learner has used the lesson. The transplant paper was read as an abstract only. Sutton and Barto has no link. Links marked "(planned)" and links from other lessons are for integration.

## Closure (round 1, 24 December 2026)

**Verdict: NOT YET. One blocking defect, in the layout of the arrow lab. The teaching, the mathematics and every number checked are correct.**

### Blocking
1. **Arrow lab (section 7), control distance.** A click on a map cell rewrites the second readout ("Cell (r, c): … = value"), which stands below all the buttons. Measured with a real 32 px default font, from the clicked cell to that readout: 914 to 1,078 px at 390 px on opening, and 1,074 to 1,238 px after one change (limit 844); from the top row 949 px at 1280 px after one change (limit 900). The cell list is 889 px from it at 390 px after one change. The author's 729 px leaves out the map cells and the longer readout after a change. *Required:* bring the readout of the selected cell within one screen of every map cell and of the list, for instance as a short sum directly under the map with its explanation moved to the text. The added height must not push "All: random moves" (now 694 px from the map) over the limit; dropping the list, whose job the keyboard-operable map already does, or shortening its label would make room. Measure again at 390, 768 and 1280 px with 32 px, on opening and after a change of (0, 2) and of an "even chances" cell.

### Minor
1. All maps: at 390 px, and at 768 px with 32 px, the thin inner frame of the drop-off touches the first and last letters of "drop-off". Move the inner frame outwards or drop it.
2. `data-provenance.md`: "was set to 0.4 after a first version … gave a best plan that no discount could change" tells the lesson's drafting history. Say why 0.4 is used instead.
3. Section 7: "both follow the same arrows in the other eight cells", but the page shows those arrows only later, in the program and the lab. Point to the lab, or name the arrows.
4. Section 2 calls a policy with coin tosses "random". Later lessons say *stochastic policy*; add the word here.
5. The drawings and lab 1 say "act" ("better act", "best act") where the text and the module say *action*.
6. Best-value map: the caption speaks of "the rose one", but at −0.59 the tint is too faint to tell from the amber of 0.57. The minus sign carries it; strengthen the tint or drop the remark.
7. Section 9, "not neutral here, because episodes can end", hints at the direction of practice 5(a). The amount and the proof are not on the page, so this is not a leak.
8. `bicycle.py` prints "1 days left".

### Checked
- **Freshness and files.** All topic sources are older than the build start (20:01:52). All 22 hashes match and no public file is missing from the list. The seven outputs on the page equal the saved files. CSS braces balance.
- **Own code, written from the lesson text.** Nine best values and their moves; no ties, so one best policy; both routes, q at the start, random moves; pit chances and mean lengths (2.72%, 6.36; 12.18%, 6.20); the shorter mean of the bottom route does come mainly from the short pit episodes (5.23 moves; deliveries 6.34 against 6.37); modal return 2.47 at 36.9%; gaps 0.052 and 0.0000076 with 10 and 20 moves left; the pay table; 5.25 / 6.67, 21.56 / 21.10 and the tie at 20/23; 13.80 of 15 for the larger reward now. By hand: 7.0, 6.5, 6.8, 7.9, 1/3, plan counts, practice 1 to 6.
- **Labs.** 278 states opened at 390 px with 32 px (54, 50, 90, 84). Every readout, map value, bar height, arrow direction, tied arrow and bold arrow compared with the independent solver: no disagreement. Selected states of all four labs looked at.
- **Pages.** 390, 768 and 1280 px, each with 16 and 32 px: no console error, page overflow, scrolling table or equation, small label, or overlapping label. The time line in the "before or after" drawing lies behind its boxes.
- **Design review.** All five required points are met on the page.
- **Shared terms.** Symbols, reward index, T, belief, backup, Markov reward process, terminated and truncated agree with rl-terms.md. The claims about best policies are limited to finite MDPs with a discount below 1; gamma = 1 is limited to policies that end with probability 1. Nothing found that a later lesson must take back.
- **Beginner's reading.** The opening is a visible paragraph, section 1 answers it, and its sentence returns in sections 4, 5, 7 and 8. Terms are explained before use, apart from minor 3.
- **Practice.** No answer in the body, labels, lab states or outputs before the practice section.
- **Sources opened.** Agarwal and others (31 January 2022, theorems 1.7 to 1.9, section 1.3.4), Bowling and others (version 3, theorem 4.1), the CS 188 page, Silver's course page. All support the text. Links to the three published lessons have valid section anchors.

### Not checked
- The transplant paper: search results confirm the model, the reward and "control-limit policy" as a keyword; "typically a control limit" was not read in the abstract. Sutton and Barto, and Russell and Norvig, were not opened.
- Programs rerun here: `two_hours.py`, `hours_left.py` and `blank_light.py`, output identical. `courier_grid.py`, `bicycle.py`, `best_policy.py` and `value_of_a_policy.py` were read but not rerun: the shared processor queue did not reach them in the time allowed. Their exact values were recomputed with other code; the simulated averages, the step() shares, the count of 262,144 solves and the rounding gaps were not. Rerun these four at the recheck.
- Links to unpublished lessons do not open in this one-lesson build.

Evidence: `<scratchpad>/closure/rl-mdp/` (`own.py`, `gap.cjs`, `sweep.cjs`, `verify.py`, `paycompare.py`, `shots.out`).

## Corrections (24 December 2026, after closure round 1)

**Blocking 1, arrow lab: fixed.** The backup of the chosen cell stands directly under the map as one sum; its explanation is in the text before the lab. The cell list is gone. A cell is chosen on the map by click, touch, or Tab with Enter or Space, and each cell's spoken name gives its move and value. A cell click changes only the map, this sum and the pressed move button. Distances in px with a 32 px font, largest over: opening, (0, 2) changed to "up", then a click on (0, 0), "even chances" in (0, 2), (2, 0), (2, 3) and (1, 0), and "All: random moves" with three cells.

| Width (screen height) | Any cell to the sum | Top-row cell to the end of the sum | Any cell to the last move button | "All: random moves" to the map |
| --- | --- | --- | --- | --- |
| 390 (844) | 182 | 478 | 702 | 744 |
| 768 (1024) | 344 | 613 | 572 | 347 |
| 1280 (900) | 379 | 665 | 606 | 347 |

**Minor**
1. The inner frame of the drop-off and the pit is removed from all maps.
2. `data-provenance.md` gives the reason for 0.4: with it the discount decides, with a tie at 20/23.
3. Section 7 names the moves of the eight shared cells.
4. Section 2 says *stochastic* policy.
5. "Action" replaces "act" in the drawings and lab 1.
6. The remark about the rose cell is replaced by what the strength of the tint means.
7. Section 9 no longer says "because episodes can end".
8. `bicycle.py` prints "days left 1"; `hours_left.py` had the same slip and prints "hours left 1".

**Sources**
- Sutton and Barto (printing of 2020) was searched in its text and is linked with sections 1.7 and 3.1 to 3.6. It credits "Richard Bellman and others", and the lesson now says so.
- The transplant abstract, read on the IDEAS page, says "typically of control-limit type". The statement stays; the definition of the term is now given as a general one, because the abstract does not define it. The abstract is linked.
- Russell and Norvig was not opened. The map and slips were checked in a copy of the book's companion code, and the lesson says this.

**Sentences that claimed too much**
- Section 7: pushing against an edge does not always sink to -10, since a slip can lead away. Replaced by a case that does: (0, 0) set to "left", with (0, 0) and (1, 0) both at -10 (computed).
- Section 7: "The falls cost more than one point" named a cause; now only the difference is stated.
- Section 4: the statement about quick charging is limited to the settings and hours of the lab.
- Introduction and section 1: "most of reinforcement learning" and "the whole lesson" are toned down.
- Checked and kept: the same arrows for any pay from -0.5 to -5 (steps of 0.05), and no delivery at pay +1 with gamma 0.99.
- The ending now answers the opening question in one sentence.

**Reruns through small.sh.** `best_policy.py`, `value_of_a_policy.py`, `courier_grid.py`, `two_hours.py` and `blank_light.py`: output identical to the shown text. `bicycle.py` and `hours_left.py`: only the changed wording differs, every number is the same. `courier_grid.py` was not edited; the copies in the five other folders are identical to it. `check_programs.py`: 223 checks passed.

**Page checks.** All 327 lab states at 390 px with 32 px: no layout finding, no disagreement with Python (`check_labs.py`). Final build at 390, 768 and 1280 px, each with 16 and 32 px: no console error, page overflow or overlapping label. All 7 programs and 7 outputs on the page equal the files. The changed drawings and the arrow lab were looked at, and the map was worked by keyboard. The server is stopped and `dist-mdp` deleted.

### Round 2 (24 December 2026)

**Verdict: ACCEPT. Nothing blocking or minor remains.** Sources are older than the build start (22:22:36), and all 22 hashes match.

- **Blocking defect closed.** Own measurement with a 32 px default font, on opening, after (0, 2) set to "up", after (0, 0) set to "left", with "even chances" in four cells and with random moves in seven. Largest gap from a map cell to its sum: 182, 344 and 379 px at 390, 768 and 1280 px; to the farthest move button: 702, 572 and 606; from "All: random moves" to the map: 744, 347 and 347. Limits: 844, 1024 and 900. A cell click does not change the last sentence. Cells were chosen by click, Enter and Space.
- **Minors 1 to 8 closed**, checked on the page or in the file, the maps by eye.
- **Changed sentences.** (0, 0) set to "left" gives exactly −10 in (0, 0) and (1, 0): from these two cells the courier can reach only these two, so the value solves v = −1 + 0.9 v; the lab shows −10.00. The eight shared moves match the program. The quick-charging sentence holds for 0.7 to 0.9 and three to six hours. The closing answer, 7.0 against 6.5 and not 3 against 5, is right and answers the opening. A comparison of the page text before and after shows only the listed changes, and the story keeps its order.
- **Citations.** The text of the 2020 printing supports each section named: 1.7 (Bellman "and others", mid-1950s), 3.1 with example 3.3, 3.2, 3.3, 3.4, 3.5, 3.6 (one solution for finite MDPs). The linked address answers. The transplant abstract on IDEAS says "typically of control-limit type". The companion code linked for the map was opened; its 0.8 move was seen.
- **Programs.** All seven rerun; every output equals the file shown, the four left over from round 1 included.
- **Labs and pages.** 278 states reopened at 390 px with 32 px: no layout finding, and numbers, bars and arrows equal those that round 1 matched with an independent solver (the only drawing change is the removed inner frames). Each of the 90 sums in the arrow lab was evaluated and gives the value printed. 390, 768 and 1280 px with 16 and 32 px: no console error, overflow or overlapping label.

Not checked: links to unpublished lessons, which this one-lesson build cannot open; Russell and Norvig's book, as the lesson itself says.

## Edits after the read-through of the whole module (25 December 2026)

Four readers read the 32 lessons in order. Following their reports, the editor changed sentences and links in the lesson text only (terms, pointers to the owning lesson, claims that disagreed with another lesson). No result, program or lab changed. The changed passages were looked at in a browser at 390 and 1280 px; there was no page overflow and no page error.
