## Author record

25 December 2026. Design and sources: `research.md`. Section 14 there lists how each of the 14 required changes was resolved, section 15 the plan that was frozen before the final runs, section 16 the results.

### What was built

- Page: `src/learn/data/topics/offline-rl.jsx`
- Drawings, labs, tables: `src/learn/components/lesson-labs/offline-rl-reading-flow/`
- Lab model and results: `src/learn/data/offline-rl-model.js`, `src/learn/data/offline-rl-results.js` (written by `make_results.py` in this folder)
- Programs, output, runs: `public/learn-code/offline-rl/`. `sail_cart.py` and `make_notebooks.py` are shared with row 24 as byte copies and were not changed after they were handed over.

### Experiments on the page

| Experiment | Runs | What was known before |
|---|---|---|
| Yard run, one decision, penalty by hand, twin worlds, endless data | exact | Nothing to choose |
| Tables with counts | 100 notebooks for each row, 20 for 8,000 and 32,000 hours | The limit of five tries was seen in early trials |
| Sampled targets for the bound | 300 notebooks of 3,000 hours | - |
| Five methods on four kinds of notebook | 20 fresh for each (seeds 1000 to 1019) | Settings chosen on seeds 100 to 105 with exact scores; six each and at most one extension |
| Three sizes of the penalty | the same 20 mixed notebooks | 90% agreement fixed as the line for "cloning" |
| More passes | mixed, seeds 1000 to 1009, 500 / 2,000 / 8,000 updates | - |
| Choosing without a trip, 30 policies | 20 careful, 20 mixed, 10 random | Five tries and 5% fixed; found on early trial notebooks by true scores |

Three chosen settings stay at the edge after the one extension (random CQL 0.005, careful plain 0.3, mixed plain 0.003). Page and data note say so.

### Checks

- `test_offline_rl.py`: 11 passed. Practice 4: the three tests fail on the faulty and pass on the repaired program. Practice 7's program was run.
- Labs against Python (`check_labs.mjs`): 3,660 yard states, 112 notebook states with the same sails, 8,379 penalty states, and the picks of every rule on every notebook.
- The result tables on the page are cut from `compare.stdout.txt` by script. The numbers in the prose of sections 8 and 9 were compared with the output files.
- Browser: 390, 768 and 1280 px, each with a root font of 16 and of 32 px (printed in each run), 148 lab states each: no page overflow, no label outside its drawing or on another, no console error. The drawings were looked at at 390/16, 390/32 and 1280/16.
- Text, printed output, KaTeX and links of the built page: `check_page.mjs`.

### Limits

- One small made-up world, one network size, one length of training, updates on the whole notebook. Random minibatches were not tried; the page says that released programs use them.
- TD3+BC was worked by hand only. d3rlpy was not run. BEAR is further reading.
- Settings were chosen with exact scores, which a real user does not have. The page says so in the text, in the caption and in section 9.
- Papers and released code were read through a page reader. Appendices D and E of the CQL paper were not read in full.
- No cause is given for allowed actions scoring above CQL on mixed notebooks; none was tested.

## Closure review, round 1

Independent reviewer, 2026-12-25. Result: **not accepted**. Five blocking points; the lesson files were not changed. Own programs and output: scratchpad `closure/rl-cql/`.

### Blocking

1. **Section 8, mixed notebooks: the verdict on plain Q-learning depends on where the step grid stopped.** The grid had steps 0.001 and 0.003 only. All value methods chose 0.001 on random and mixed notebooks, and this edge is not named. On tuning notebooks 100 to 105 plain Q-learning on mixed ones scores 75.1 at step 0.0001 (slow copy 0.03), against 10.2 at the chosen setting. On the 20 final notebooks that setting gives 74.5 (68.8 to 77.7), 14.7 (9.2 to 18.8) above the clone, with 1 failure in 20. The page says 18.7, -41.1 and 20 of 20. It is not stable: with that step the score is 28.2 after 500 updates, 74.5 after 2,000, 62.9 after 5,000, 21.6 after 10,000 and 8.6 after 20,000. CQL (0.0003, penalty 0.05) rises to 92.5, 5.0 below the best trips instead of 15.8; its gap to allowed actions (0.0003) becomes 3.3 (-0.1 to 6.8) instead of 12.8. On random notebooks the three methods rise to about 74 to 80.
2. **Sections 9 and 10, practice 3: "an alarm can condemn a policy".** CQL with penalty 0.5 on mixed notebooks promises more than 0.25 in 40 of 40 runs, while its policies are about as good as the clone. The alarm condemns the number, not the policy.
3. **Section 8, "did no harm that we could see" on careful notebooks.** At the chosen gate of 0.5 a single sail is allowed in 99.5% of the logged hours, so the method is almost the clone by construction. On the same final notebooks a gate of 0.2 loses 4.9 points to the clone (3 of 20 fail) and 0.05 loses 6.7 (5 of 20 fail). The page does not show the chosen settings.
4. **Section 10, released CQL code:** not "ten from each of two policies" but ten from the current policy at this state and ten from the same policy at the next state.
5. **Section 9, length of the judge's training.** The page says that a shorter training changes the pick, but not that it was mostly better. On the final mixed notebooks the fitted value alone loses 2.8, 11.0, 82.8 and 85.3 points after 500, 1,000, 2,000 and 4,000 updates; after the drop 0.7, 3.3, 7.6 and 7.5. On careful ones (10 notebooks) it stays near 44 at every length.

### Checked

- The three named edges: one more value changes no choice (random CQL 0.00125: 65.2 against 65.5; careful plain 1.0: 11.0 and 6.8 against 15.9; mixed plain 0.001: 8.7 and 4.0 against 10.2).
- Scores of 1,900 saved policies with an own evaluator: same to 6e-14. Tables of section 8 and the failure counts recomputed. Fitted values retrained for the notebooks in point 5: at most 0.04 from the saved ones. `coverage.py`, `penalty.py`, `yard_run.py`, `cql.py` and the report of `compare.py` rerun: same output.
- 11 tests pass; the three printed tests of practice 4 fail on the faulty and pass on the repaired program.
- `sail_cart.py` and `make_notebooks.py` are the same files as in `iql/`; no fault found in them.
- Labs: 689 states at each of 390, 768 and 1280 px with a measured root font of 16 and of 32 px: no page overflow, no page error. All 265 states read from the choosing lab agree with the data, the averages and the edge counts. Drawings looked at in all six sizes, tables at 1280/16 and 390/16.
- Internal links of the built page against the catalogue and the served files; 69 hashes of the ledger proposal.

### Not checked

- The final networks of the page were not trained again from the start by own code. TD3+BC, BEAR and d3rlpy were not run. Appendices D and E of the CQL paper were not read in full.
- That the plan was frozen before the finals rests on the record alone.

## Corrections

By the author, 25 December 2026, after closure round 1.

**Blocking points**
1. Second search with five steps (0.00003 to 0.003, a step further out after an edge), 17 to 22 settings for every method and kind, the slow copy tuned for all value methods. Plan: `research.md` section 17, written before the runs, with what was already known from the review. Results: section 18. Verdicts rest on fresh notebooks 2000 to 2019; the old set stands beside it in the data note. Three choices still stand at an end and are named on the page. The page tells in one paragraph how the first search gave another verdict on mixed notebooks, and shows plain Q-learning after 500 to 20,000 updates on all 20 notebooks. Hole table, penalty table, choosing, rule, labs, drawings, practice and closing were recomputed or reread. No choosing rule changed its place on mixed or careful notebooks: "always the best 30%" loses least on mixed ones, the two clone rules on careful ones; on random ones "highest fitted value" loses least.
2. The alarm condemns the critic's number, not the policy: sections 8 and 9, plan step 5, practice 3, with the counts (plain 124 alarms, 122 of them far below the clone; CQL 40, of which 34 within 10 points of it).
3. The page says that the gate of 0.5 leaves one sail in 99% of the logged careful hours, shows two milder gates, and lists every chosen setting.
4. Released CQL code: ten random amounts, ten from the current policy at this state, ten from it at the next state.
5. The judge's length is a table (500, 1,000, 2,000; 4,000 on ten mixed notebooks), with the sentence that the owner cannot see which length is right.

**Minor points:** exact intervals for counts of runs; the lowest and highest hidden value in the key of the choosing lab; each summary named; the limit of 0.25, the alarm and the lower bound explained on the short route; "four methods in cql.py"; TD3+BC's scaling of states; the best-trips clone in the plan of work and named in section 2; the plain maximum in the Atari program; the guarded table; the number axis of the promise drawing fitted to the new runs.

**Checked:** 11 program tests; the three practice tests on the faulty and the repaired program; every number in sections 8 and 9 against the printed report by script; the choosing lab against the saved runs; 390, 768 and 1280 px with a root font of 16 and 32 px; 148 lab states at 390/16, 1280/16 and 1280/32 (the last before the final change of one drawing and one table).

**Not checked:** TD3+BC, BEAR and d3rlpy were not run. The published papers were not read again, only the sentences named above were changed. The length of training of the value methods was not tuned.

## Closure review, round 2

Same reviewer, 2026-12-25, build of 10:33:52. Result: **accepted**. All five blocking points of round 1 are repaired. Lesson files were not changed. Own programs and output: scratchpad `closure/rl-cql/r2/`.

### Checked

- **Search:** choices recomputed from the tuning files with own code: the same 20 settings, 17 to 22 tried for each, the same five steps and extension rule. The three ends, one or more values further: clone on mixed at steps 0.03 and 0.1 gives 62.9 to 64.1 on the tuning notebooks (chosen: 64.4); allowed actions on mixed with slow copy 0.003 gives 90.7 (chosen: 95.1); on random 0.3 ties with 0.1 (78.4 and 78.2 in my run). No verdict turns.
- **Plain minus clone on mixed, 9.8:** by the plain mean 9.1, by the median 10.8, by the difference of the two scores in the table 10.1. With other well-tuned clone settings (steps 0.003 to 0.1) 9.3 to 11.4. So it stands on the line of 10; "a little better, just under the 10" is fair for the named summary.
- **Scores:** 5,104 saved policies valued with an own evaluator, same to 1e-13. Score tables, differences and failure counts of all four kinds, and the alarm counts (124/122, 40/34), recomputed. Chosen settings trained again for notebooks 2000 to 2004: same on random and careful, up to 0.2 off on master and 2.8 on mixed for a single run (rounding, as the data note says).
- **Best-trips clone on careful notebooks, 69.3:** tested. With the same step and 8,000 instead of 2,000 updates it scores 54.8 and sets no untried sail. "Hardly trained" is right.
- **Programs:** 11 tests pass; the report of `compare.py` and `cql.py cql mixed 0` print the shipped output. The three tests of practice 4 fail on the faulty and pass on the repaired program.
- **Page:** every decimal number in sections 8 and 9 stands in the printed reports, except three constants (0.00003, 0.95, 49.3). No old numbers found. Internal links and served files resolve; 122 hashes match; no source of this lesson is newer than the build.
- **Browser:** 390, 768 and 1280 px with a measured root font of 16 and of 32 px, 689 lab states each: no page overflow, no label fault, no page error. All 265 states read from the choosing lab agree with the data. Looked at: the new and changed drawings at 768/16, 768/32, 390/32 and 1280/16, the tables of sections 8 and 9 at 768/16, 768/32 and 390/16.

### Small points, not blocking

- Plan step 4, "If the best-trips clone still wins, send that one": an owner cannot see who wins before a trial.
- Section 8 could say that 9.8 lies on the line of 10 and that other summaries give 9.1 to 10.8.
- The marks of the length drawing are moved sideways so that they do not cover each other; the key does not say so.

### Not checked

- The full second search was not trained again. The judge was not retrained on the fresh notebooks. TD3+BC, BEAR and d3rlpy were not run. That the plan was written before the runs rests on the record.

## Edits after round 2 (25 December 2026)

By the module editor, for the three small points of round 2: the plan of work no longer tells an owner to send whatever wins; section 8 says that 9.8 lies on the line (9.1 to 10.8 with other averages); the key of the length drawing says that marks at one length stand a little apart. Not looked at as rendered; the module sweep covers it.

## Edits after the read-through of the whole module (25 December 2026)

Four readers read the 32 lessons in order. Following their reports, the editor changed sentences and links in the lesson text only (terms, pointers to the owning lesson, claims that disagreed with another lesson). No result, program or lab changed. The changed passages were looked at in a browser at 390 and 1280 px; there was no page overflow and no page error.
