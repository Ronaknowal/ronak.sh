# MAML (Model-Agnostic Meta-Learning): review record

## Author record (25 December 2026)

**Scope.** Row M13: inner and outer step, the gradient through a gradient, the first-order version, a step too large to repeat, the shared sine tasks. Design, claim ledger, design review, frozen plan and the answers to each review point: `research.md`.

**Story as built.** Two cafes and one dial: the best start is judged after the correction (1); its slope passes back through the step (2); it serves the cafe that a correction repairs slowly (3); the same in a network (4); the first-order version has another resting place (5, deeper); sine tasks and rivals, also two without a network (6); results, one curve in a lab, all tasks, rivals, one push (7; deeper: one side, repeated steps); when to use it, a second family, the answer (8); practice (9).

**Files.** `src/learn/data/topics/maml.jsx`; `src/learn/components/lesson-labs/maml-reading-flow/`; `src/learn/data/maml-model.js`, `maml-results.js`, `maml-weights.js`; `public/learn-code/maml/`.

**Checks and how to repeat them** (from this folder unless said otherwise)
| Check | Command |
|---|---|
| shared program frozen, page numbers against saved results | `python -B check_claims.py` |
| both labs against Python: 300 random states of the curve lab, all 1,845 states of the dial | `node check_model.mjs <file>`, `python -B check_model.py <file>` |
| data modules of the page from the saved results | `python -B make_data.py results.json <folder with the final runs>` from the repository root |
| layout, labels, word breaks, lab states | `node browser_check.cjs <url> <width> <root font> <folder>` |
| text, links, formula leftovers | `node check_page.mjs <url> <file>` |
| practice 4 | the printed tests, run on the faulty code, the repaired code and each fault alone |

**Results of the checks.** 27 groups of numbers on the page agree with the saved results. Largest difference between the labs and Python: 2.1e-14 (curve lab), 2.9e-14 relative (dial). Layout at 390, 768 and 1280 px, root 16 and 32 px: 7 drawings, 177 lab states, no page errors, no clipped or overlapping labels, controls and drawing within one screen. Drawings and extreme lab states were also looked at. All link targets on the site exist; the web sources answered. `npm run check:content` passed. Practice 4: the faulty code fails both tests, the repaired code passes both, each fault alone fails only its own test.

**Results.** Test list opened once, after the plan in `research.md`. 5 points, 10 steps, ten runs, 600 tasks: MAML 0.344, joint training 2.122 (difference −1.778, over runs [−1.834, −1.722], over tasks [−1.946, −1.610]); first-order 0.386 (MAML minus it −0.042, over runs [−0.082, −0.002]); smooth curve 0.692; learned curves from 1,000 past tasks 0.025. 10 points: 0.111, 1.269, 0.126, 0.033, 0.020. Second family: MAML beats joint training, loses to the learned curves.

**What changed on the way.** The learned curves turned the conclusion round: the sine tasks show what MAML changes and are no argument for using it. After the final runs two sentences written on trial data were corrected: joint training's push lifts nearly the whole range, not the neighbourhood; its curve in the lab moves less, and stays off in the gaps.

**Not checked.** No published benchmark was rerun; image scores are quoted. No other network, noise level or number of inner steps in training. Only one further family. Fallah, Collins, Gao and Sener were read in part. No screen reader or real phone was used, and no real learner has tried the lesson.

## Closure (round 1, 25 December 2026, independent reviewer)

**Verdict: ACCEPT.** No blocking defect. Eight minors below; the first two are worth doing before publishing.

**Checked, with separate code** (`<scratchpad>/closure/maml1/`)
- Freshness: no topic source is newer than the build start. All 26 hashes of the ledger proposal agree. `sine_tasks.py` and its test have the frozen checksums.
- Gradient through the gradient: own NumPy network of 1,761 weights, Hessian by differences of slopes, three tasks. (I − αH)v against the shared program: relative gap at most 4e-10; first-order version against v: 3e-16; finite differences in nine directions agree to about seven digits. The page's `one_outer_step` moves the cafes to 4.448.
- Main results from the saved networks, own forward and backward pass, 600 test tasks: MAML, first-order and joint at 1, 5, 10 and 100 steps, both numbers of points, agree with the page's saved means within 0.0002; so do the intervals against joint training and the first-order version over runs and tasks, the 393 and 1 run-aways, and the one-sided scores 0.912 and 3.810.
- Rivals with own code: average curve 2.980, smooth curve 0.692 and 0.033, learned curves 0.256, 0.025 (5 points) and 0.196, 0.020 (10 points). Second family: MAML 1.559 and 0.840, joint 2.983 and 2.377, smooth 1.616 and 0.370, with their intervals.
- MAML minus first-order at 5 points, 10 steps: nine of ten runs favour MAML, one reverses (+0.08). The page's wording is not oversold.
- The rule for "worth it" in the second family stands in `research.md` as fixed beforehand and was applied as fixed (not here, for 5 and 10 points).
- Published numbers against the saved text of the papers: Finn et al. (table 1, 33%, appendix C.1), Nichol et al. (Omniglot), Antoniou et al. (91.27, 97.65, two of three runs), Gao and Sener. All agree.
- All required page changes of the design review are on the page. Practices 1 to 4 recomputed; practice 4's tests run on the faulty and the repaired code. No leak found in body, drawings, labs, programs or results.
- Layout at 390, 768 and 1280 px with a 32 px font, and 1280 px with 16 px: 177 lab states each, no page errors, no sideways page overflow, controls within the distance rule. Only code blocks scroll. Drawings looked at. Every topic link exists.
- Teaching: the cafes are consistent and the opening question is answered in an unmarked part (end of section 8). The deeper parts can be skipped: the first-order version is named in section 4 before section 7 uses it.

**Minors**
1. Section 8, second family: the page says that "what would count as a win" was fixed beforehand but never gives the rule. Add it: lower error than every rival, with the intervals over runs and over tasks both below 0. This also explains "not settled" for the smooth curve at 5 points (runs −0.125 to 0.012, tasks −0.108 to −0.004).
2. Section 7, main table: on narrow screens it becomes cards, and "10 steps" and "1,000 steps" each appear twice without the number of points. Put the points into every heading.
3. Section 1 drawing, start 6.8: Hill's arrow is shorter than its own head, so the head sticks out behind the triangle and no arrow to the right is seen, although the text asks to look where the arrows end. Use a smaller head for short arrows.
4. That simpler rivals win is first said in the middle of section 7. One sentence in section 6 (or the introduction) would prepare the reader: the sine tasks show what MAML changes, not that it is the best learner.
5. "miniImageNet" is met unexplained in section 7 by a reader who skips section 5; "5-way" and "20-way" are not explained in section 5 or section 7's branch. Say "a set of small photographs" and "five classes to choose from", or link the N-way lesson.
6. First-order version: with 5 points the interval over runs contains 0 after 100 and 1,000 steps (−0.085 to 0.007 at 1,000). Say so, since the table shows 0.292 and 0.332.
7. Section 7: the gaps to the rivals are called "far from 0, over runs and over tasks" without a number. Give one, for example MAML minus learned curves +0.318, runs 0.294 to 0.343, tasks 0.284 to 0.353.
8. Downloads: the docstring of `second_world.py` says that no short list of shared curves describes the family, but eight curves hold 99%; `train_sine.py` calls it section 7, and it is section 8.

**Not checked.** Nothing was retrained. The 1,000-step scores, the learned curves from 10,000 past tasks and those of the second family, the 99%, and the movement shares were compared with the saved results only. Fallah et al. and Collins et al. were only searched for the quoted statements. External links were not opened. No screen reader or phone.

## Corrections (author, 25 December 2026)

No experiment was rerun. All eight minors are done.
1. Section 8 states the rule for a win (below every rival, both intervals of each difference below 0), says that MAML does not win by it, and explains "not settled" at 5 points with the two intervals.
2. Section 7, main table: every heading names points and steps.
3. Section 1 drawing: the short correction of Hill at start 6.8 is drawn above its mark with a small head and the label "to 7.04"; the key says so.
4. Section 6 says in advance that a simple rival wins in these worlds.
5. miniImageNet and Omniglot are described, and 5-way and 20-way explained with a link to Few-Shot Learning & N-Way K-Shot Setup, in section 5 and in section 7.
6. Section 7 gives the intervals over runs for MAML minus the first-order version after 100 and 1,000 steps at 5 points; both contain 0.
7. A table with the four gaps to the learned curves and the smooth curve, with both intervals, replaces "far from 0".
8. Docstrings of `second_world.py` and `train_sine.py` corrected.

`check_claims.py` covers the new numbers (33 groups agree). Layout measured again at 390, 768 and 1280 px, root 16 and 32 px. Hashes in the ledger proposal refreshed.

## Closure recheck (round 2, 25 December 2026, same reviewer)

**Verdict: ACCEPT.** All eight minors of round 1 are closed; no regression found in the changed parts. Only these parts were checked.
- Numbers, by a separate script against `results.json` and `second_world.json`: the four gaps with both intervals, MAML minus first-order after 100 and 1,000 steps, the two intervals of the win rule, and all 24 cells of the main table agree. By the stated rule only joint training is beaten, so "does not win" is right for 5 and 10 points.
- Rendered at 390, 768 and 1280 px with root 16 and 32 px: no page overflow or page errors. The main table's cards name points and steps on every line; the gap table reads well as cards. In the first drawing Hill's short arrow points right, with the label "to 7.04" free of other labels.
- The early sentence in section 6, the explanations of miniImageNet, Omniglot, 5-way and 20-way with their links, and both docstrings are in place.
- No topic source is newer than the build start; all 26 hashes agree; the sine program and its test keep the frozen checksums.
