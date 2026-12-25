# On-Policy, Off-Policy & Importance Sampling: review

## Author record

24 December 2026. New lesson, row 5 of the Reinforcement Learning module.

**Scope.** Behaviour and target policy, coverage, ordinary, weighted and per-decision importance sampling, exact bias and spread, effective sample size, infinite variance (deeper), doubly robust estimation (deeper), why one-step Q-learning needs no ratio, a reading list for an off-policy estimate. Left to neighbours: single-draw importance sampling (Monte Carlo Methods & MCMC), propensities and cross-fitting (Causal Inference), logs with one decision (Recommender Systems), control methods (row 6), cut ratios in training (row 19), learning a policy from a log (row 23).

**Built.** Topic entry off-policy.jsx, eleven drawings, three labs, one model file, five programs with outputs, one test file, README and data note, seven practice tasks.

**Independent anchors.** 6.41 and 3.875 come from backward recursion and again from the list of all 16 episodes. The weighted average for two episodes comes from an integral and from all 256 pairs (4.868735 both ways). The second moment comes from a closed form and from summing the series. Simulated means agree with the exact ones within their error. The three sampled targets agree with the exact averages.

**Checks run.**
- test_off_policy.py passes. practice_checks.py (this folder) recomputes the numerical answers of practice 1, 2, 3, 5 and 7 and the quoted chances in sections 3 and 5. The solution of practice 6 was run; its printed output is on the page.
- Browser models against Python: exact averages and spreads at all 8 sizes agree to 2e-9; the effective share at 16 distances and 12 lengths, and the second moments at 11 settings, agree to 3e-15 relative.
- Browser at 390, 768 and 1280 pixels with 16 px and a real 32 px default font: no page overflow, no scrolling formula, no word broken inside, labels at least 12 px, no console errors. Labs swept fully: 24, 192 and 11 states. Controls sit within one screen of the drawing (largest distance 446 of 844 pixels).
- The label check reports one thing: a line through the struck-out chances in the episode drawing. That is intended.
- All drawings and labs were looked at in their starting state at 390 and 1280 pixels, and the whole page at 390. Other lab states were checked by the sweep, not by eye.
- npm run check:content passes.

**Limits.**
- The pump and its log are invented. The log's chances are known exactly and the state is complete, which real logs rarely offer.
- The claim that the weighted estimate is the better bet is made for this pump only.
- The three log sizes in off_policy_estimators.py are cut from one pool of episodes, so the three tables are not independent. The data note says so.
- SCOPE-RL is named from its documentation and was not run.
- Links to rows 3, 6, 10, 15, 19 and 23 are marked as planned.

## Closure (round 1, 24 December 2026)

**Verdict: ACCEPT.** No blocking defect. Independent reviewer; review server 7605, build started 19:57:04, newest topic source 19:52. All 19 hashes in ledger-row-proposal.json match.

**Design review points.** (1) Section 9 builds the one-step target from the equation for q_*, then one sampled next state and the table Q, before it asks about a ratio: met; q_* is not named in the prerequisite line, which says "the values v and q". (2) Symbols: met in every formula and in the text; one lower-case `w` for a ratio is left in the test lines of the practice 6 solution (minor 1). (3) The effective sample size caveat stands directly after the formula, in the drawing and in every state of the lab: met.

**Recomputed with own code (no lesson imports).** Values 6.41 and 3.875; world B 1.46; without coverage 4.156, 3.35, 7.53 and mean ratio 0.445, the same in both worlds; one-episode spreads 13.558 and 8.279; mean squared ratio 3.8631; weighted average, spread and effective sample size at eight log sizes by fresh simulation; share of a long log for all 192 lab states; second moment 306 at 0.9, 2244 at 0.85, divergent from 0.8 down; simulated infinite-variance logs; section 9: 8.75, 5.5, 7.1125, 6.25, 5.356, and the one-step target averages 8.75 with the logging policy running 5%, 50% or 95% of the time. Every practice answer checked. The long-log spreads (5.23 against 4.82) confirm that weighted per-decision falls behind at 100 episodes.

**Programs.** All five rerun here (Python 3.12.8, NumPy 2.4.4): output identical to the shown files. The README's missing-coverage change gives 89/200 and 3.35. test_off_policy.py was read but not rerun (processor queue).

**Page.** 390, 768 and 1280 with a real 32 px default font, 390 and 1280 with 16 px. No page overflow, scrolling formula or table, broken word, small label or console error, also with all answers open. All 211 slider states of the three labs swept at each setting; all 8 states of the first lab and nine each of the second and third looked at. Largest control gap 377 px. The struck-out chances are the only line over text, as intended. No practice answer is given away by the body, drawings, labs or program output.

**Sources opened.** Jiang and Li; Thomas and Brunskill; Hernandez-Garcia and Sutton; Chatterjee and Diaconis; Owen; Machado's slides; CS234 slides; the Sutton and Barto draft (its caption does say the estimates do not converge); SCOPE-RL's README: all support what the page says. Abstracts only: Liu, Bacon and Brunskill; Munos and colleagues; Liu and colleagues; Voloshin and colleagues.

**Minor, not blocking.**
1. Practice 6 solution, last two lines: `w` stands for a ratio. Use `ratio, total`, as in the class.
2. Long-logs drawing (section 7): 100 to 100,000 has no label. Add "episodes".
3. Averages lab: the bar height is not named. Say "number of logs" and "56 logs beyond 20".
4. Section 10, item 3 says that a ratio far from 1 "means" missing actions or a wrong beta. Section 3 and practice 7 rightly allow for luck. Write "far from 1, compared with that error, points to".
5. Section 9: "the best values from there on are 6.5 and 3" comes without its source. Add "with two mornings left".
6. Practice 5: "the average of the other two" is the average with the new policy's weights (5.43, not 5).
7. The opening question is never answered in one sentence. Section 10 could say that 6.41 against 3.875 speaks for a trial of the new policy.
8. Lab readouts: 43873 and 5535 have no comma; 3.9 and 6.4 stand beside values with two decimals.

## Corrections

All 24 December 2026, by the author, for the minors of closure round 1.

1. 24 December 2026: practice 6, the two test lines now use `ratio, total`. The code was rerun; its output is unchanged.
2. 24 December 2026: the long-logs drawing has the word "episodes" above each column of sizes.
3. 24 December 2026: the averages lab names the bar height ("number of logs") and says "56 logs beyond 20".
4. 24 December 2026: section 10, item 3 now reads "An average far from 1, compared with that error, points to missing actions or a wrong beta".
5. 24 December 2026: section 9 says that 6.5 and 3 are the best values with two mornings left, for a good and a worn pump.
6. 24 December 2026: practice 5 says 5.43, the average of the other two with the new policy's weights.
7. 24 December 2026: section 10 answers the opening question: 6.41 against 3.875, so the new policy deserves a trial, and 100 episodes would have shown it (typical error of the weighted estimate about 0.5, from the program output).
8. 24 December 2026: the third lab writes 43,873 and 5,535; averages and spreads in the first lab always have two decimals.

24 December 2026, source: Sutton and Barto is now cited in its 2020 printing instead of the draft, from the text copy of that printing. Checked there: sections 5.5 to 5.7 and 5.9, examples 5.4 and 5.5, figure 5.4, sections 7.3 and 7.5. The statements on the page hold. The printing's caption still says that the estimates "do not converge to this value", so the sentence about it stays, now with the figure number. One new sentence: section 5.9 says that the weighted per-decision estimates known to its authors are not consistent. The version on the page divides once per time step and is consistent (Thomas and Brunskill call it "consistent weighted per-decision importance sampling"), so the reference list says so. The data note cites example 5.5.
