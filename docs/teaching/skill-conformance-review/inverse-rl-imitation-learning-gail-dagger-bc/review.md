## Author record

Row 26, revision 1, 25 December 2026. Written by the author; not an independent review.

**Story.** A porter's notes from a wet mountain path. Copying them (cloning) agrees in 96 of 100 of the porter's steps and still fails more often, since the copy's own mistakes lead to places without notes. The four methods are told apart by what they take from the expert and what else they need.

**Design changes.** All 14 required changes of `design-review.md` are resolved; the table is in `research.md`, section 14. The run plan was frozen in section 15 before any final run, the results are in section 16.

**Checks (scripts beside this file).**

| Check | Result |
|---|---|
| `public/learn-code/imitation/test_imitation.py` | 15 tests pass |
| `check_labs.mjs` with `check_labs.py` | the labs' arithmetic equals the programs: 4,840 growth settings, 120 copies, all 286 rewards, all 30 pay settings; largest difference 4e-14 |
| `check_numbers.py` | six outputs and all listed numbers: 39 checked, 0 bad |
| `practice_check.py` | answers of tasks 1, 4 and 5; the faulty function fails all four tests, the repaired one passes |
| `check_page.mjs` | no formula error; headings and word search read |
| `check_links.mjs` | 31 links, 0 bad; lesson ids against `navigation.js` |
| `browser_check.cjs` at 390, 768 and 1280 px, with 16 and 32 px root font | 14 drawings and 296 lab states at each of the six sizes: no overlap, no label under 12 px, no sideways overflow, no page error; root font size printed in each run. At 390 px with 32 px one word breaks, inside the code name `allow_variable_horizon` |
| `npm run check:content` | passes (it checks articles only) |

**Limits.**
- One invented path, table policies. The size of the numbers says nothing about networks; the page says so.
- The number to reach, 5 points, was chosen after the pilots. GAIL's step 0.03 is the smallest tried; it was tuned for one kind of pay and for 200 rounds.
- Maximum entropy on the path uses exact visits. A few noted walks were not tested.
- The sentence planned for E5 did not fit the final setting and was not used.
- Read in part: Pomerleau, Ng and Russell, de Haan and others, Fu and others, Foster and others (no proofs), Ziebart and others 2010 (sections 1, 2, 3.1), Orsini and others (findings, rewards, conclusions), Kostrikov and others (to 5.2). Osa and others: contents only. The `imitation` package was read, not run.
- Two short summaries of saved runs (a mean per setting; one call of `compare.py tables`) ran outside the job queue.
- Three comparisons were made after the results were seen (research.md, end of section 16). Two of them are named as unplanned on the page.

## Closure review, round 1

25 December 2026. Independent reviewer. Build start 08:44:37; every topic source is older. **Verdict: NOT ACCEPTED.** Six blocking points; all need text changes, one also a changed task number.

### Blocking

1. **Section 7, "With 100 answers GAIL ended 0.7 points below GAIL with 25. We do not know why."** The cause is in the lesson's own data. In 7 of the 50 sets with 100 answers the porter fell once; those 7 are exactly the 7 lowest runs (0.896 to 0.967). The other 43 have mean 0.9884, against 0.9883 with 25 answers, where no set holds a fall. Same seeds with the falling walk taken out of the notes: 0.986 to 0.990 in all seven, and 86 to 119 own falls in place of 181 to 301. On 39 fresh sets without a fall: 0.9882 and 0.9884. In these notes the ravine holds 0.063 to 0.101 of the porter's time, against a true 0.005, and GAIL matches it. Fix: replace the sentence by this cause, named as found afterwards.
2. **Section 4, 8.7 points (8.0 to 9.3) and 1.4 points (0.2 to 2.7):** compared after the results were seen, and not said on the page. Fix: say it there.
3. **Practice 1 is answered by the growth lab.** Mistake chance 0.005, T = 40 and 80, evenly, no way back can be set, and show 8 and 3.85, 32 and 14.26. Fix: numbers that the sliders cannot reach (for example 45 and 90 windows), solution recomputed.
4. **Section 7, what our GAIL does.** The code cuts improvements on both sides, at -10 and 10; the page says only "above 10". It adds the MEAN improvement of each tried move to its score, however often the move was tried, while the page speaks of policy gradient steps, which weigh by visits. Fix: two sentences.
5. **Section 7, "With the best judge the learner makes the Jensen-Shannon divergence smaller."** This belongs to the pay -log(1 - Judge) (Ho and Ermon's game). The difference of logs, which our main runs use, is log(d_E/d_pi) and lowers the Kullback-Leibler divergence from the learner's visits to the expert's. Fix: name the pay.
6. **Section 9, de Haan and others "found the same pattern with learned policies in simulated driving and in games".** Their own tests are MountainCar, Hopper and Atari games. The driving table is quoted there from Wang and others. Fix: name the tasks, or say that the driving result is reported from others.

### Minor

- GAIL at 100 answers, 2.9 points (0.5 to 5.5): the lower end is near 0. It repeated on 39 fresh sets, 3.1 (1.0 to 5.6). Worth saying.
- `allow_variable_horizon` breaks as "horiz/on" at 390 px with 32 px. Break points after the underscores.
- The walk of the porter that is stopped when the labels run out is a cut, so its later time is not counted. The page does not say it.
- Practice 5, last question: the key of the pay drawing already says "both signs". Practice 6: both explanations stand in section 7.
- The tip for the fourth lab does not say that the lab is in the deeper branch.
- Ask lab: "Falls so far" also counts the porter's falls. The rock crosses have no key there.
- Drawing after the rockfall: the key says "mud, -6 a step" beside a walk for mud at 2. "True price" would be clearer.
- Falls 0.52 and 0.96 in the table, 0.53 and 0.95 in `compare.stdout.txt` (rounding of 0.525 and 0.955).

### Checked

- **Own code, written afresh** (400 sets per arm): porter 0.9926; commonest 0.857 and 0.927; nearest 0.951 and 0.954, not in pairs; calm notes 0.526 and 0.722; with questions 0.932 and 0.953.
- **Lesson's code on 400 fresh seeds, in pairs:** commonest 6.7 points (5.5 to 7.8), nearest 1.1 (0.3 to 1.8).
- **GAIL on 39 fresh sets:** 25 answers 18.5 points (14.9 to 22.1), 32,774 own steps, 96 falls; at 5,000 own steps 2.9 (-1.2 to 7.1), again not settled.
- **Step 0.01 on the tuning seeds 200 to 209:** 0.9805 and 0.9767, mean 0.979, below 0.9863 for 0.03; step 0.02 gives 0.986. The choice stands. With the end worth 0 (nine of these seeds) the two traps also appear at 0.01; the difference of logs falls to 0.637, still under 50 points. Few walks: 0.03 with 10 and 0.31 with 100, same order, lower level.
- All ten shipped outputs reproduced exactly, tables included. The unplanned intervals recomputed. 50 hashes agree.
- Practice 1, 5 and 8 recomputed; the printed tests of task 8 all fail on the faulty and all pass on the repaired function. The other tasks read.
- The author's lab check run again: 4,840, 120, 286 and 30 states agree.
- The author's browser check run again with own profiles, 296 lab states and 14 drawings at each of six sizes; root size read as 16 or 32 px each time. No overlap, small label, sideways overflow or page error, one broken word (above). Tables fit at all six sizes. Contact sheets of all drawings and labs looked at for 390/16 and 390/32, and in part for 768/32 and 1280/16; tables in part.
- 20 lesson and file addresses good; outside addresses not all opened.
- Sources opened: DAgger, Ross and Bagnell, GAIL, Kostrikov, Orsini, de Haan, Fu, Pomerleau, Ng and Russell, Abbeel and Ng (passages), Foster (abstract), `imitation` 1.0.1 (`gail.py`, `bc.py`, `base.py`). Apart from point 6 no wrong statement found. No statement rests on Osa and others beyond the list of what is left out.

### Not checked

Ziebart 2008 and 2010 and Osa were not opened; Orsini's "where longer was better" was not traced. Of the neighbours, only passages of rows 23, 27 and 32 were read. Step 0.01 was not tried on the final seeds. Fresh runs of E4 and E5 used nine tuning seeds only.

### Round 2

**ACCEPT.** The six blocking defects and the minor points of round 1 are fixed; no regression found. Build of 2026-12-25 09:48:23, with no lesson source newer than it.

- **GAIL and accidents.** The printed table agrees in every row with the test I wrote in round 1 (0.896 to 0.967 becomes 0.986 to 0.990; falls 181 to 301 become 86 to 119). From the saved runs: the nearest-place copies of these seven sets have a mean of 0.990, and the same seven sets are the seven lowest under all three pays with the end as a place. The page says that the whole walk was removed and that 85 to 97 answers remain, and that 25 answers without a fall do as well, so fewer answers do not explain the gain. I did not run the new `nofall` command itself.
- **Section 7** was read against `gail.py`: mean improvement, cut at 10, scores within 12 of the best, walks that are cut. It agrees. Each divergence is named with its pay.
- **Practice.** Tasks 1 and 5 were recomputed and are right. The three cases of task 6 were worked by hand: one fault each, answers right. Minor: case (b) is close to the new part on accidents; it is still a transfer to a new setting.
- **Section 8.** The ten sets with the end counted have a median of 0.861 after 4,886 own steps on average (at most 4,930), against about 4,800 for the runs with the end worth 0. The comparison is fair.
- **De Haan and others.** The sentence agrees with the text of the paper on the tasks, on Pong and on the driving result of Wang and others.
- **Labs.** 120 walks in the ask lab: the readout agreed with my own count each time. The copy fell twice or three times in each half and the porter never, so a fall of the porter was not seen. Lab values recomputed with the author's `check_labs`: 4,840, 120, 286 and 30 states agree. The "true price" key was read before and after the rockfall.
- **Intervals.** Recomputed for four table entries, all agree. I did not establish which four ends had moved.
- **Regressions.** 16 tests pass, `compare.py tables` prints the shipped output, 51 hashes agree, internal links and program files are good. The author's browser check at 390, 768 and 1280 px, root font measured as 16 and 32 px: 14 drawings, 5 tables, 296 lab states, no page error, no sideways overflow.
- **Control distance.** Largest gap from a control to the nearest edge of the drawing or readout, by my own script at 32 px: 0.79 of a window at 390 px, 0.69 at 768 px, 0.68 at 1280 px. This passes the gap rule, although some labs are taller than a window.
- **Looked at,** with the fixed site header hidden: all 14 drawings, 4 labs (opening state) and 5 tables at 768 and 1280 px, each at 16 and 32 px, on scaled contact sheets. Nothing cut off or overlapping.

**Not checked in round 2:** the external link addresses, and the lab pictures in other states except the reward lab after the rockfall.

## Corrections

25 December 2026, by the author, after closure review, round 1. Not an independent review.

**Blocking**

1. Section 7 has a new part, "GAIL copies the accidents too". The cause is named as found after the results were known, and what was changed is named: the whole walk with the fall was taken out of the notes of the seven sets. `compare.py run nofall 1000 1050` makes the seven runs, `compare.py tables` prints them (0.986 to 0.990 in place of 0.896 to 0.967; 86 to 119 own falls in place of 181 to 301). Section 8 names the same seven sets as the lowest dots of the first three rows; the method table in section 10 names the weakness.
2. Section 4 says that both comparisons were made after the results had been seen.
3. Practice 1 uses 45 and 90 windows and a mistake chance of 0.004, which the slider cannot reach. Solution recomputed: 8.1, 3.91, 0.66; 32.4, 14.60, 1.37.
4. Section 7 now gives the update as the code has it: improvements cut to the range from -10 to 10, the mean improvement added however often a move was tried, scores kept within 12 of the best.
5. The Jensen-Shannon statement is tied to the pay -log(1 - Judge); for the difference of logs the page gives KL(learner's visits || expert's).
6. De Haan and others: MountainCar, Hopper and three Atari games; the lower error on held-out notes only for Pong; the driving result is reported as quoted from Wang and others, in a simulation.

**Minor.** All eight done.

- The repeat of the 2.9 points on 39 fresh sets (3.1) is in `research.md`, section 17, not on the page, since those runs are not shipped.
- Break points after the underscores of `allow_variable_horizon`; no broken word is left at any of the six sizes.
- The porter's last walk is named as a cut, with what that means for the shares. New test: an end counts for ever, a cut adds nothing.
- Practice 5 asks for a computation in place of the sign; practice 6 is a new task with three cases.
- The tip for the fourth lab says that it is in the deeper branch.
- The ask lab counts falls of the copy and of the porter apart; its key, and that of the pay lab, name the crosses.
- Keys beside a guessed price say "true price".
- Results were rounded twice; `make_results.py` now rounds once. Falls 0.53, 0.83 and 0.95 now agree with `compare.stdout.txt`; four ends of intervals moved by 0.001.

**Also changed.** Section 8 compared 40 rounds with 200 when it said that no run came close to the remedy. It now gives the same ten sets with the end counted: median 0.86 after at most 5,000 own steps. The table takes the guard for a box of width 0 from `IqlShared.jsx`. Orsini and others, "where longer was better": traced to their section on variable episode lengths.

**Neighbours.** Read for the same terms and claims, by search and not in full: MDPs, environment contracts, policy gradients, SAC, reward shaping, offline RL, IQL, Decision Transformer, hierarchical RL, sim-to-real, GAN fundamentals, RLHF. No contradiction found. The GAN lesson ties the Jensen-Shannon divergence to the minimax loss and another quantity to the non-saturating one, which agrees with correction 5.

**Checks**

| Check | Result |
|---|---|
| `test_imitation.py` | 16 tests pass |
| `check_numbers.py` | six outputs and all listed numbers, the new ones included: 46 checked, 0 bad |
| `practice_check.py` | tasks 1, 4, 5 and 8; the faulty function fails all four tests, the repaired one passes |
| `check_labs.mjs`, `check_labs.py` | 4,840, 120, 286 and 30 states agree, largest difference 4e-14 |
| `check_links.mjs`, `check_page.mjs` | 31 links, 0 bad; no formula error |
| `browser_check.cjs`, 390, 768 and 1280 px, root font printed as 16 or 32 px each time | 14 drawings, 5 tables and 296 lab states at each size: no overlap, small label, sideways overflow, table wider than its box, broken word or page error |
| Looked at by eye | every drawing, lab (opening state) and table at 768 and 1280 px, with 16 and 32 px |
| `npm run check:content` | passes (articles only) |

**Not checked.** In the pictures at 32 px the site's fixed header covers a strip of the tall drawings, labs and tables; those strips were seen only at 16 px. Practice 2, 3, 6, 7 and 9 have no program. At 768 and 1280 px with 32 px the first two labs (and at 1280 px the third) are taller than one window from the top of the drawing to the last control. The lab states were checked by script and only the opening states by eye. Repository, build and site-build checks were not run.
