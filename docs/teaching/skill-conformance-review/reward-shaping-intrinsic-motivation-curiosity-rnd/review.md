# Reward Shaping & Intrinsic Motivation (Curiosity, RND): review record

## Author record

Revision 1, 24 December 2026. This is the author's own check, not an independent review. Plan, sources, stage 2 run plan and results: `research.md`; the 12 required changes of the design review are resolved one by one in its section 12.3.

**What was built**

- Page: `src/learn/data/topics/reward-shaping.jsx`. Eleven teaching sections, seven drawings, four labs, seven practice tasks. Three marked branches (sections 4, 9, 10).
- Drawings, labs, styles: `src/learn/components/lesson-labs/reward-shaping-reading-flow/`. Lab model: `src/learn/data/reward-shaping-model.js`. Results: `src/learn/data/reward-shaping-results.js`, written by `make_results.py`.
- Programs, saved output, results, README and data note: `public/learn-code/reward-shaping/`.

The design had eight drawings. The one of the fading bonus (section 8) is lab 4 itself.

**Checks run** (outputs in `evidence/`)

- `check_numbers.py`: printed outputs against the saved ones, and the numbers in the text against programs and saved runs. The tables of sections 3, 5 and 7 are generated from the results.
- `check_labs.py` with `lab_states.mjs`: all four lab models against Python in 114 states (62 payments, 21 hall scores, 16 targets, 15 television curves).
- `practice_check.py`: the numbers of tasks 1, 2, 3 and 6; the wrapper of task 4 is run as printed: it fails the printed tests, the repaired line passes.
- `test_reward_shaping.py`: environment contract, any potential keeps the values, cut rule, the televisions, RND's frozen network, frozen ICM features, repeatability.
- `browser_check.cjs`, `check_page.mjs`: see `evidence/browser.txt`, `evidence/page.txt`.

**Limits**

- ICM is outcome (c) of the plan: more training of the features lowered the share of time by 42 points, yet the agent did not escape by the rule fixed beforehand. The cause of the rest is unknown.
- One bonus size (0.1) and one share of random actions (30%) for all networks, both set after failed pilots. Rates from 10 runs per setting. The fallback rule by cells seen came after a look at the ICM pilots.
- The small ICM and the forward guess are weak explorers without a television; they are judged by share of time only.
- `scaling.py` is the pilot with its own seeds, not a fresh confirmation.
- The split of Grzes's rule into "ends" and "is cut" is our own reading with a numerical test.
- Tang, Machado and Forbes were read in the abstract only, and the page says so.
- Not tested: a full site build, a screen reader, browsers other than Edge.

## Closure (round 1, 25 December 2026, independent reviewer)

**Verdict: NOT ACCEPTED.** Four blocking defects, all of wording. No run, drawing, lab or program needs to change. Checked on port 7618, build started 25 December 00:11:01; every source of the topic is older. All 54 hashes in the ledger proposal match the files.

### Blocking
1. **Section 7, "So it matters less how surprise is measured than what it is measured on."** The page's own table contradicts it. On the same observations with few pictures, RND stands at 40% and the forward guess at 91%, a difference of 51 points (50 to 54) that comes from how surprise is measured. No run compares the two influences. Fix, for example: "So both matter: how surprise is measured, and what it is measured on. The second was the reason for learned features."
2. **Section 7, "Our small ICM did not ignore the pictures, even with features trained beforehand."** This holds for fresh pictures only. With few pictures the same arm stands at 16% against 15% without a television (my interval of the difference: -10 to 7 points). Fix: "did not ignore the fresh pictures", and one sentence on the few-pictures row: no difference from no television was shown.
3. **Two disclosures are missing beside the results they affect.** They stand only in `data-provenance.md`. (a) Section 10: the scaling test is the first trial itself, 10 runs, not repeated on other seeds. (b) Section 7, "Some care": the rule that chose the rates of ICM and of the forward guess (most cells seen, when fewer than 5 of 10 runs find the ring) was added after a look at the ICM trials.
4. **"Hopeful start" against row 4's "optimistic start".** The prerequisites say "hopeful starts, as in Exploration vs Exploitation". That lesson never uses the word; it teaches the *optimistic start*. Section 5 then introduces the idea as if it were nameless. Fix: use "optimistic start" throughout, or say at the first use and in the prerequisites that it is the optimistic start of that lesson.

### Minor
- Differences do not match the rounded numbers beside them: 78 and 35 give 43, printed 42; 69 and 35 give 34, printed 33; 1,392 and 990 give 402, printed 401. All are right before rounding. Say so once.
- Payment lab at size 0.11 (steps nearer): "taking it is worth 1.11 and stepping away 1.11", yet it takes the ring. Print three decimals.
- "Later" is used in the shaping table of section 3 and explained only in the caption of the table in section 5.
- "Straight-line distance" is rows plus columns with the walls ignored (`count_bonus.py`), not a straight line.
- The sofa and the ladder: 8.10 cannot be derived from the text. Say that after the loft, and in the next evening, the robot is back at the sofa.
- RND's own settings (discounts 0.999 and 0.99, weights 2 and 1; research.md 3.9) are not on the page. Row 20 builds on the two heads; one sentence would help.
- Taiga and colleagues: ICM beat the baselines on Montezuma's Revenge only by a little. "All bonuses helped" hides this, and ICM is a subject here.
- Section 5 does not say that the tables had been tried with several bonus sizes. My runs at 0.03, 0.3 and 1 gave the same first steps as each other, since the size only rescales the table before the first ring.
- Many arms are compared and each interval stands alone. One sentence would do.
- Steady bonus in lab 4: the axis has a mark at 10 but none at 20, where the true value lies.
- Practice 4: the faulty wrapper's `reset()` takes no seed, unlike the module's contract. A reader may count it as a third fault.

### Verified
- **Design changes 1 to 12:** all on the page. Outcome (c) carries its fixed sentences, subject to blocking item 2. Changes 4 and 12 are met except for blocking item 3.
- **Own code** (`scratchpad/closure/rl-shape/own.py`, `tv.py`, `labs.mjs`, `extra.py`): waiting time 1,736.5, 0.3635%, 275.1 evenings, 27,491 steps, 68.0% and 12.1%; limit 0.1144; a fine of equal size stops the pacing for payments up to 10; three random potentials leave q less Phi to 1e-14, and a potential kept at the ring breaks it; a wrapper without gamma never reaches the ring; hall limit 0.95; sofa, ladder, prizes; step-size table; 1.97 billion frames and 379 days.
- **Practice 1:** race 1 against c 0.9/0.19, so c = 0.19/0.9 = 0.211; value iteration agrees. The design's 0.268 belongs to a trainer who also pays on race day. Practices 2 to 6 agree, and the wrapper test fails and passes as stated.
- **Television table:** all medians and intervals from the 25 saved network result files with my own resampling, within a point. 42 (30 to 55), 20 (8 to 31), 33 (22 to 45), 51 (50 to 54). First ring 401 (159 to 522); solved 250 (0 to 375).
- **Reruns:** RND few, RND fresh, forward guess few and ICM 12,000 fresh, 20 runs each, equal to the saved files. Three arms of `count_bonus.py` equal. Five short programs print the shipped output; the test program passes. `scaling.py` on five other seeds: 0.51, 0.51, 0.99, so its result holds.
- **Causes:** none is named for RND's 40%, nor for the rest of ICM's share.
- **Sources,** in the author's saved texts at the places cited: RND, ICM, large-scale study, pseudo-counts, Taiga, Grzes, Randlov, Go-Explore. Ng, Harada and Russell was not reread; the theorem was checked by calculation.
- **Links:** all lesson ids exist in the catalogue; all section anchors resolve, 6 and 11 included.
- **Page:** 1280 px with 32 px and 16 px, 768 px with 16 px and 32 px, and 390 px with 32 px: no overflow, no split words, no small, crossed or overlapping labels, no errors; 135 lab states at each. Payment and hall sentences are right in all 104 states. Largest gap from a control 422 px of 844. Drawings looked at in 1280/32, 768/16 and 390/32.

### Not checked
Screen reader, browsers other than Edge, the remaining 21 network arms by rerun, a full rerun of `count_bonus.py`, the pilots, and the papers beyond the cited places.

## Corrections (author, 25 December 2026, after closure round 1)

**Blocking**
1. Section 7 now says that both matter: how surprise is measured (few pictures) and what it is measured on (the count of cells).
2. "Did not ignore the *fresh* pictures"; a new paragraph gives the few-pictures arm: 16% against 15%, difference 1 point (-10 to 7), no pull shown.
3. Section 7, "Some care", says that the rule by cells seen was added after a look at the ICM trials. Section 10 says that its output is the first trial itself. We then ran `scaling.py` once on 10 other seeds (300 to 309), unchanged: 0.51, 0.50, 0.98. Shipped as `scaling-new-seeds.stdout.txt` and printed on the page.
4. "Optimistic start" everywhere: prerequisites, sections 5 and 11, tables, `count_bonus.py` and its output. The first use names row 4's lesson. `count_bonus.py` was run again after the renaming: every run is identical to the earlier file.

**Minor**
- Section 5, once for the whole lesson: differences are taken before rounding; many versions are compared and each interval stands alone.
- Payment lab: three decimals. Lab 4: axis marks at 10 and 20.
- "Later" explained in the caption of the first table that uses it. "Rows plus columns" in text, table and program.
- Section 5: several bonus sizes were tried (0.01 to 1), the table shows 0.1. Section 9: after the loft and in the next evening the robot is back at the sofa; RND's discounts, weights and end rule in one sentence. Section 11: ICM only by a little in Taiga and colleagues.
- Practice 4: both `reset()` methods take a seed.

**Found on rereading against all runs**
- "Fresh pictures would fool the count just as well" had no run in the house behind it. It now points to the lab, where a count of pictures stays near 1.
- The "still a great help" of the rough score now carries its comparison: without any score 54 of 100 such runs never found the ring.
- "(planned)" removed from the link to R2D2, Agent57, a lesson of this module. It stays at Specification Gaming, which belongs to another module.

**Checks:** `check_numbers.py` (45, extended to the new numbers), `check_labs.py`, `practice_check.py`, and in the browser `check_changes.cjs` (links, anchors, 62 payment sentences at each width, pictures of every changed place at 390 and 1280) and `browser_check.cjs` at 390/32 and 1280/16. Outputs in `evidence/`.

**Found by the last browser run.** At 390 px with 16 px font, on a first visit with no font in the cache, one table was 4 px too wide and the page with it. `Table` in `RshShared.jsx` was measured before the web font arrived and not again. It now measures again when fonts have loaded. All widths were then checked anew on the final build: 390/16, 390/32, 768/32, 1280/16 (root font measured: 32 px in the 32 px runs), 109 lab states each, no overflow, no label faults, no errors. All 124 payment sentences agree with their two numbers.

## Closure recheck (Round 2, 25 December 2026, same independent reviewer)

**Verdict: ACCEPT.** Build started 25 December 01:26:04; no topic source is newer. All 55 hashes match.

- **Blocking 1 and 2: closed.** Both causes are named, each with the result that shows it. "Did not ignore the fresh pictures." Few pictures, recomputed from the saved runs: 16.0% against 15.1%, difference 0.9 points (-9.6 to 7.4). "No pull was shown there", with the interval beside it, does not claim that there is none.
- **Blocking 3: closed.** Both disclosures stand beside their results. My own run of `scaling.py 300` gives the shipped file exactly: medians 0.51, 0.50, 0.98. The page says that the shown output is the first trial and the other seeds came later, unchanged. No plan for this second run was written down beforehand; the provenance file says why it was made.
- **Blocking 4: closed.** No "hopeful" is left on the page, in its data, the programs or their output, and the first use names and links the exploration lesson, which uses the same term. A full rerun of `count_bonus.py` gives the same text and the same saved runs.
- **Count and fresh pictures:** the lab shows it. Count of the picture with "no end": 1.00 for the first 20 looks, 0.99 for the last 20.
- **Table fix: works.** 18 loads, each with a new profile and the web fonts held back 0 to 4 seconds: 11 at 390/16, 2 at 390/32, 2 at 768/32, and 3 in which the page was left before the fonts came. The old fault appeared before the fonts arrived (page 4 px too wide, table 24 px) and was gone after them. Each table changed its layout at most once, when the fonts arrived, and then stayed. No error, also when the page was left early. In the code, both effects run before painting, a repeat needs a new font to load, and the listener is removed; it is fit for the other lessons.
- **Final build, root font measured:** 768/16, 1280/32, 390/16, 1280/16: no overflow, split words or label faults, no errors, 135 lab states each. Drawings, tables and changed paragraphs looked at in 1280/32 and 390/16. All 62 payment sentences agree with their numbers; 0.11 now reads 1.110 and 1.106. All section links resolve.
- **Regressions:** none. Test program, practice check and number check (45) pass.

**Minor, not blocking**
- Section 5 says the trial sizes of the bonus went "from 0.01 to 1"; `data-provenance.md` says 0.001 to 3. The trials support the wider range (0.001 to 1 paid, 0.01 to 3 at the choice).
- `data-provenance.md` speaks of "a reviewer". Plain "we repeated it" is enough for a learner.

After round 2 the coordinator fixed both open minors: the range of trial bonus sizes in section 5 (0.001 to 3) and one sentence in data-provenance.md.
