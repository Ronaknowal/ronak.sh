## Author record

**Lesson:** Simulation Environments (`simulation-environments`), revision 1, written 24 December 2026. This is the author's own record, not an independent review.

**Scope.** What a simulator computes between two actions, what it leaves out, how to choose or write one. Design, sources and the answers to the design review: `research.md` (section 16 for the build).

**Files.** `src/learn/data/topics/sim-envs.jsx`; `src/learn/components/lesson-labs/sim-envs-reading-flow/` (SimShared, SimFigures, SimLabs, sim-envs-reader.css); `src/learn/data/sim-envs-models.js` and `sim-envs-results.js`; `public/learn-code/sim-envs/`.

**Checks run**
- *Models.* The browser models were compared with the Python programs on 875 cases: 13 contact times, 538 drops (all 363 states of the drop lab, all 54 of the contact lab, and the once-per-step rule), 216 piles (all states of the pile lab), 108 episodes (18 lab states among them). Largest relative difference 3e-15.
- *Programs.* All were run here except `gymnasium_route.py`, which the page and README label as not run. Outputs on the page are the saved outputs. `tuned_in_simulation.py`, `clocks.py`: the experiment ran once, the printed table was recomputed from the CSV with `--report`.
- *Tests.* Ten tests pass. The energy test fails for "move first" at 1 ms, as the page shows.
- *Practice.* Numbers in 1, 2, 3, 5 and 6 were computed. In practice 5 the stated effect of gravity on the ceiling bounce was tested: 0.799 at the paddle, 0.804 without gravity, 0.808 at the ceiling. The settings of practices 2 and 3 (7 ms contact; 1.2 m drop with 15 and 120 ms contacts) cannot be reached in the labs.
- *Layout.* 390, 768 and 1280 px at 16 px and at a real 32 px browser default: no page overflow, no label under 12 px or outside its drawing, no colliding labels, no word broken across lines, no raw TeX, no page error. Every drawing was looked at in the 390 px / 16 px and 1280 px / 32 px sets.
- *Labs.* All 651 states at 390 px / 32 px and at 1280 px / 16 px: no overflow, no collision, no label under 12 px, no NaN; largest gap between a control and what it changes 663 px of an 844 px screen.
- `npm run check:content` ran without error.

**Limits**
- Timings come from a shared, busy laptop and vary by up to a factor of five between repeats.
- The tuning result is one world, one policy with three numbers, 20 seeds.
- Statements about other simulators come from their own pages, read on 24 December 2026; three papers were read as abstracts only, of which the page uses one (Tallec and others).
- Erez and others (2015) could not be opened and is not used.

## Closure (round 1, 24 December 2026, independent reviewer)

**Verdict: NOT ACCEPTED. Six blocking defects, all in the text; no experiment has to be repeated.**

### Blocking
1. **Section 6, paragraph after the clock lab: wrong cause.** The page says the policy goes wrong "with 2.5 ms physics", and that "no choice of the control interval repairs physics that is wrong". The lab contradicts both. At 12.5 ms it shows 0.526 with 2.5 ms physics but 0.319 with the finer 0.5 ms. With 2.5 ms physics it shows 0.954 at 200 ms and 0.942 at 400 ms. Own code, mean of 60 starts, intervals 12.5 to 400 ms: h = 2.5 ms 0.44, 0.63, 0.76, 0.85, 0.88, 0.94; h = 0.5 ms 0.41, 0.68, 0.89, 0.82, 0.92, 0.98; h = 0.1 ms 0.39, 0.72, 0.90, 0.81, 0.93, 0.98. The step hardly matters at 12.5 ms; the soft contact does (section 4: a new action arrives during the contact). Counting only steps with the ball off the paddle changes little. Fix: name the soft contact, say that the finer step does not cure it, drop the last sentence, and warn that one start jumps about.
2. **Section 7 and `data-provenance.md`: change of summary not disclosed.** The summary changed from median to interquartile mean after the results were seen (research.md, section 16). The page says the trial "fixed the method", and "What changed after the trial" names only the damping. Fix: say it in both places, with the finding that the conclusions are the same (checked here with medians: true).
3. **Section 5: "about four times the work for twice the height" is false.** The number of sweeps grows fourfold, but each sweep visits twice as many contacts: 235, 1,920 and 15,520 visits for 5, 10 and 20 boxes, about eight times. Fix: "four times the sweeps, and about eight times the work".
4. **Section 9: claims that the timings do not carry.** Under "large enough to trust" and after "read factors of ten": (a) the card's 31 million is "more than anything else in the figure", but its range 22 to 37 million covers JAX's 22 to 28, and the card was timed in a separate run; (b) 32-bit NumPy "about three times faster", with overlapping ranges (1.8 to 4.8 against 0.8 to 1.9 million) and a factor of 1.6 at 4,096 balls. Fix: "about as fast as the best JAX result", and "faster here, by an amount we cannot fix" or drop it.
5. **Sections 6 and 7: conclusions stronger than the runs.** (a) "50 actions in ten seconds do as well as 800": an interval containing 0 is "not settled". The runs support "within about 0.01" (200 against 12.5 ms: -0.001, interval -0.011 to +0.006). (b) "The tuning worked perfectly every time. It found the best policy for the world it was given": it found the best of 300 random settings on 16 starts. Say that.
6. **Section 6: the discount is used without explanation.** It is not in the listed prerequisites, and gamma appears with no meaning. Fix: one sentence before the formula (a reward k steps later counts gamma^k), or add it to the prerequisites with a link.

### Minor
- Section 3: the dotted y in the push formula is never named (the paddle's speed).
- Section 7: "spring, move first, 5 ms" is in the figure and table (0.316, 9 of 20 failed) but never discussed; it does better than 1 ms, which a reader will ask about.
- Section 7: "teaches nothing" at 10 ms: 5 of 20 beat random actions slightly. "Teaches almost nothing" is safe.
- Section 9: NumPy "overtakes between 16 and 64": the ranges overlap at both sizes; say "around".
- Section 4: the misses depend on the starts. With 60 other starts: 3.5, 0.9, 2.0 cm (page 4.2, 0.6, 1.3). The order and all three conclusions hold; say the numbers are for 100 starts.
- Soft lab: "change either slider a little and the height jumps" also shows at 8 steps per contact, where the height moves by 0.02 m.
- Practice 5 solution: `PaddleBallInARoom.step` no longer refuses an action that is not a number, which section 8 calls important.
- The tuned-policy equation scrolls sideways at 390 px, and at 768 and 1280 px with a 32 px font (known shared follow-up).

### Design review points
1 met: 0.640 is delivered, three causes tested. 2 met. 3 met: section 6 gives only a general hint. 4 met. 5 met: one sentence in section 1 with the link.

### Checked and agreeing (own code, nothing imported from the lesson)
Opening 1.085, 1.131, 1.214, 1.281, 1.340 (page 1.085 to 1.373; later bounces react to the fourth digit of the damping). Thresholds 0.957, 1.003, 1.060. Speed-first spreads at 1, 5 and 10 ms. Textbook damping 0.647, 0.651, 0.652. Exact miss 0.21 cm; holding the action 0.70, 0.20, 0.24 cm. Section 1's step. Sweeps 7, 47, 192, 776. Tuning and interval tables recomputed from the CSV files with another bootstrap. Practice 1, 2, 4 and 6; practice 3, all three faults and first bounces. Extra run: tuning with 0.2 ms steps on seeds 100 to 106 loses 0.004 to 0.097 on every seed, so "a soft contact costs something even with small steps" holds.
Sources opened: MuJoCo (modeling, computation, XML reference, changelog, MJX), Gymnasium (CartPole, HalfCheetah, custom environments), Farama autoreset, ALE, Procgen, PettingZoo, gymnax, Brax, MuJoCo Warp, Newton, Isaac Lab, Isaac Gym, Tallec (abstract), Lehman, Le Lidec, Tedrake: they support the page. gymnax's page speaks of compiling whole rollouts, not literally "the whole training loop".
Layout: six width and font settings, every drawing looked at; all 651 lab states at 390 px / 32 px; no overflow, overlap, small label or page error; largest control gap 663 of 844 px. Opening story visible before section 1 and taken up in sections 3, 7 and 8. No practice leak found. All 32 hashes match; sources are older than the build.
**Not covered:** the full state sweep at 1280 px, and reruns of the test, stack, practice 5, `soft_and_hard`, tuning and throughput programs (the shared queue was full). `free_fall.py` and `bounce.py` reproduce their shown output. Practice 5's program was read, not rerun.

Evidence: scratchpad `closure/rl-sims/` (own.py, own2.py, csvs.py, extra.py, states-390.json, s-*).

## Corrections (author, after closure round 1, 24 December 2026)

**Blocking**
1. Section 6: the paragraph after the clock lab now names the soft contact, says a finer step does not cure it, and says that one start jumps about; the last sentence is gone. The cause was tested: with 0.5 ms steps at 12.5 ms, 100 starts, the score rises from 0.403 to 0.957 when the old action is held until the ball has left. New table, new program `two_checks.py` with its output.
2. The change from median to interquartile mean is told in section 7 and `data-provenance.md`. Recomputed with medians: the same conclusions, with one exception that both places name. The loss at "corrected, 2 ms" becomes 0.005 and its interval reaches zero.
3. Section 5: four times the sweeps, twice the contacts per sweep, about eight times the work.
4. Section 9: the card is "about as fast as the best JAX result", ranges overlap, separate run. The sentence with a factor for 32-bit NumPy is deleted.
5. Section 6: "within about 0.01", with the interval. Section 7: "the best of 300 random settings, on 16 starts".
6. Section 6: gamma to the power k is explained before the formula.

**Minor**
- Section 3 names the paddle's speed in the push formula.
- Section 7 discusses "move first, 5 ms": no setting of 1,500 scores above 0.033 there, so tuning has nothing to go by; winners 0.316, average random setting 0.42 (`two_checks.py`).
- "Teaches almost nothing" at 10 ms. "Somewhere around 16 to 64 balls".
- Section 4 gives the reviewer's misses for 60 other starts beside ours.
- Soft lab readout: "the height now depends on where in a step the ball touches".
- Practice 5: `step` refuses actions that are not finite numbers again, with a fourth test; output saved again.
- The tuned-policy equation is now one short line with the condition in the text; at 390 and 1280 px (16 px font) no equation scrolls. At 32 px this was not measured.

**Other sentences of the same kind, found in the search**
- Section 6 said the lab's single start "happens to suit" 400 ms. Wrong: that policy scores 0.969 over 100 starts. The page now says the drop to 0.85 belongs to the 300 random tries, not to the task.
- Section 7: "about the same" loss at 5 ms became "these runs cannot say whether the larger step adds anything"; "Good simulators" became "An accurate simulator".
- Section 9: "large enough to trust" became "clear enough to use"; the network is compared by its fastest timing against the environment's slowest, not by a factor.

**Programs rerun, output equal to the saved file:** `test_paddle_ball.py`, `stack_and_slide.py`, `soft_and_hard.py`; `tuned_in_simulation.py --report` and `clocks.py --report` (tables from the CSV files). `drag_and_ceiling.py` was changed and rerun: old lines equal, one new. `two_checks.py` is new; an earlier version gave the same numbers. **Not rerun:** the tuning searches themselves, `throughput.py` in either form.

**Layout:** 390 and 1280 px at 16 and 32 px: no fault. All 651 lab states at 1280 px / 16 px and at 390 px / 32 px: no fault, largest gap 121 of 900 px and 663 of 844 px. Every changed text on the page was looked at at 390 and 1280 px. After those runs one sentence in section 4 moved and the output of `two_checks.py` was added; the page was rebuilt, loaded at both widths without error or overflow, and both places were looked at. 768 px was not repeated.

## Closure, Round 2 (24 December 2026, same independent reviewer)

**Verdict: ACCEPT.** All six blocking points and all minors are fixed on the page (build start 22:28:10; newest lesson source 21:51, newest program file 22:23). All 34 hashes match.

**Section 6, the new test.** `two_checks.py` rerun: output identical. Own code with 100 other starts and 0.5 ms steps: 0.365 at 12.5 ms, 0.959 when the old action is held. The only thing the test changes is the action chosen while the ball is in the paddle, so it isolates the cause the page names. A second test here shows how it works: if the policy may still act during the contact, but without using z_top, it scores 0.926. So most of the harm comes from reading a misleading z_top. Holding also helps with 2.5 ms steps (0.931).
**400 ms.** The lab's policy scores 0.968 on 100 other starts and 0.968 on the 400 test starts. For tuning seeds 100 to 107 the best of the 300 settings, judged on the test starts themselves, reaches 0.80 to 0.90, never 0.97. With 6,000 settings the chosen policy reaches 0.92 to 0.97. The page's statement holds.
**Section 7.** Medians recomputed: the 2 ms correction loses 0.005, interval -0.012 to 0.000; the other conclusions are unchanged. Best of 1,500 settings 0.033, exact-world mean 0.419: rerun, identical.
**Practice 5.** `drag_and_ceiling.py` rerun: identical output, four tests pass, nonsense actions refused.
**Layout.** 768 px at 16 and 32 px, 390 and 1280 px at 32 px: no overflow, nothing scrolls, no page error. The tuned-policy equation fits at 32 px at all three widths. Every drawing at 768 px / 32 px, the new table and the new soft-lab sentence were looked at.
**New sentences.** Read against their runs; none claims more than its run. The speed claims in section 9 were checked against the saved ranges.

**Minor, not blocking**
- Section 6 could add that during the contact the ball is slow, so the policy reads z_top as too low and hits harder (section 7 already explains the low z_top).
- `data-provenance.md`: "was added after a review of the page" is a process note; "is an extra check" would do.
- Section 10: "the whole training loop can be compiled together" (gymnax): its page speaks of compiling whole episode rollouts and Anakin-style training.

**Not repeated:** the tuning searches, `throughput.py`, the full lab sweep (the author reports it clean at 1280 px / 16 px and 390 px / 32 px).

Evidence: scratchpad `closure/rl-sims/` (own3.py, run2/tries.py, look-*.png, s-768-32).

24 December 2026, after acceptance in round 2: two wording minors applied (section 10, gymnax: "whole episodes can be compiled together"; data-provenance.md: two_checks.py is "an extra check"). The optional reason for the harm of a new action during the contact was not added, because no shipped program tests it.

## Edits after the read-through of the whole module (25 December 2026)

Four readers read the 32 lessons in order. Following their reports, the editor changed sentences and links in the lesson text only (terms, pointers to the owning lesson, claims that disagreed with another lesson). No result, program or lab changed. The changed passages were looked at in a browser at 390 and 1280 px; there was no page overflow and no page error.
