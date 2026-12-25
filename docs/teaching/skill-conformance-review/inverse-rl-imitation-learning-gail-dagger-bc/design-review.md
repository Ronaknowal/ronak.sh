# Design review: row 26, Inverse RL & Imitation Learning (GAIL, DAgger, BC)

## Design review (25 December 2026)

**Verdict: APPROVED with 14 required changes.** The four methods are told apart by what they need, which is the right spine. The exact part holds. The run plan has two tests that cannot pass whatever happens, and the open question about the "difference of logs" has an answer.

### What I recomputed with my own code

| Claim | Mine |
|---|---|
| Porter 0.33, 0.9926, 0.0074, 13.0 steps, 23 places; random -37.25, 0.016, 0.905 | the same |
| Growth table: all five rows, among them 100, 37.24, 8.36, 1.94 at T = 100; practice 1 | the same |
| Gap = own visits x losses | holds in 40 sets of my own notes. The author's set, run again with the author's program: 2.476 and 1.507 |
| Worst single move 48.2 | the same |
| Calm-day notes: 11 places; 0.526, 0.722, 0.717 | the same |
| Mud at 2, 3, 4, 6 fits; new path -11.78, -10.98, -5.12, -5.01; clone there -14.60, -19.63; random -39.32 | the same |
| Constants: -1 alone jumps, +1 alone never arrives; +5 a step wanders; harmless with c/(1 - gamma) at the end | the same. Adding -1 keeps the porter's walk here even without the end rule |
| Routes: -0.834; 0.616, 0.268, 0.116; 0.901 against 0.802 | the same |
| Cue table, all twelve numbers; 23% | the same |
| Noisy porter 0.873; commonest right 0.45 and 0.84 | the same |
| Exact GAIL, three pays, with and without the end as a place | the same in all six cells |

Read, not rerun: the learning pilots, the entropy fit on the path, the fine of 1 (-27.74), matching with a few noted walks, the clone that takes the commonest move.
**One error:** the changed path has **48** places, not 45 (one rock instead of three).

### Decisions

1. **Names.** `eps_c` and `Judge(s, a)` stay. `w_r` becomes **`psi`** (weights of a learned reward), because a lower-case w is a value weight in this module. The counted features are **x(s, a)**, as row 4's x_t; **not** c(s, a), which row 7 uses for the share of visits before a cut. *Slide* and *label* stay. *Notes* and row 23's *notebook* may both stay: say once, "The notes hold places and moves. They hold no rewards, unlike the notebook of the offline lesson."
2. **No network arm.** A table is enough for the mechanism. The page must say in section 4: "Our copy is a table, and we choose what it does at places without notes. A network also does something there, but nobody chose it. So the size of our numbers says nothing about networks." One published case with a learned function stands beside it (the racing game of Ross and others, with its learner named).
3. **Both rules side by side: yes.** That a simple rule closes most of the gap is a finding, not a flaw.
4. **Success number.** See change 1.
5. **GAIL in table form: yes**, with the additions in change 3.
6. **Main route.** Section 5 stays there. From section 6, the most even explanation by hand (three routes, the update "porter's average minus mine") moves to the main route. The causal form and the fit on the path stay deeper. Section 8 stays deeper, but its two traps get two sentences and drawing 9's curves in section 7, because a reader who runs GAIL will meet them first.
7. **The unexplained difference has a cause you can show.** See change 4.
8. **Sources.** See changes 11 to 13.

### Required changes

1. **Two of the tests cannot pass.** With the nearest-place rule the clone already arrives in 0.952 at 100 labels and the porter in 0.9926, so at most 4 points are left and the success number is 5. For GAIL at 100 labels the better clone has 0.991, so 0.2 points are left. Write before the runs: the 5-point test applies to E1 with the commonest-move rule, to E2, and to GAIL at 25 labels. For the other two, report the interval of the difference and the share of failed walks removed, and say "there was almost no room left". They may not be listed as failures of DAgger or GAIL. The page says that the number was chosen after the pilots, as you plan.
2. **The rule "commonest move in the notes" was never piloted.** The pilot used "go ahead". Check on 20 spent seeds that both rules give the same table; if not, say what differs before the final runs.
3. **GAIL's finals must show its price.** Beside labels: own steps, own walks, and **falls** during practice, for each run, up to the last policy. In the summary table one row per method: labels, own steps, falls, arrival. DAgger's row counts its own steps too. Compare GAIL also at a fixed number of own steps (5,000), since the runs differ in length.
4. **"Difference of logs, end worth 0".** The exact version arrives (0.993), the pilot's sampled one does not (0.194). I looked for the cause: 
   - few notes and a larger floor are not enough: with exact visits of the learner and 100 noted steps it still reaches 0.89 to 0.98;
   - the number of walks per round is: with the author's program, 60 rounds, 10 walks a round end at 0 in five of six seeds and at 0.78 in one; 100 walks give 0.83 to 0.93 (four seeds); 600 walks give 0.94 and 0.97 (two seeds, 40 rounds).
   So with few walks the judge sees chance differences, and the learner is lost early. Add this as a small planned check (10, 100, 600 walks, ten seeds, 40 rounds) and one sentence: "It worked with exact visits and with many walks a round, and mostly failed with ten." Do not show the mean 0.194 alone: it is an average of runs near 0 and one run near 0.8. Show every run.
5. **Correct "DAgger is ahead in every column".** With the nearest rule and 800 labels both have 0.993.
6. **The example for own visits.** 2.476 against 1.507 is a mild case. In my 40 sets of five walks with "go ahead" the means are 7.7 and 1.1. Show the author's set as the worked example, and give the mean of many sets beside it.
7. **Agreement and arrival.** Section 1 says "agrees in 97 of 100 steps". Take the number from a shown set of notes, with its visits named.
8. **The bound.** Print that eps_c is measured on the **expert's** visits in the T-squared statement and on the **learner's** in the u T statement. This is the whole difference between them and may not be hidden in a caption.
9. **Foster and others.** Their abstract makes two claims: with log loss, total reward in a fixed range and a class of learners under control, cloning's need for data need not grow with the length of the task; and without further assumptions on the class of learners, asking again cannot do better in general. State both, with "if the class contains the expert". Add why E1 does not contradict them: our small sets of notes and our rule for empty places are another setting.
10. **A learned reward carries over "better than a copy": only sometimes.** The fitted reward of the *best* porter gives -11.78 on the changed path, the copy -14.60 or -19.63, the true reward -5.01. Say that all three numbers are for one change of one map.
11. **Must be read properly before a sentence rests on it:** Orsini and others (the ending rule and simulated experts), Ziebart and others 2010 (the causal form), de Haan and others beyond section 3 for the size of the effect. If not read, one sentence with "report" at most.
12. **Only further reading:** Cao and others 2021, Rajaraman, Spencer, Xu, DART, Implicit BC. No claim may use them. Averaged ways need no source, because the example is exact.
13. **Osa and others 2018:** open its contents list and compare, or remove the word "canonical". The `imitation` package: read its files at a pinned version for the error on varying lengths.
14. **Correct 45 to 48 places** wherever it stands, and add the number to a test.

### Overlap

- Row 23: cloning there is a baseline, here the subject. Its best-trips clone is linked in one sentence. Offline RL may improve on the driver, since its notebook holds rewards; cloning copies.
- Row 18 owns shaping and the end rule for Phi. Row 17 owns the soft backup. Row 12 owns the policy step. GAN Fundamentals owns the best discriminator. Logistic regression and classification: links.
- Row 24 is to own advantage-weighted cloning, row 25 return-conditioned copying: one sentence each. No design exists yet.
- Row 32 owns the privileged teacher; one sentence, as planned.

### Order

Good. A beginner meets the failure before the bound and the bound before the remedy. With decision 6 the title's inverse RL is on the main route.

### Optional

- Drawing 3 could leave out heal 0.1; four curves are enough.
- E2 could start from one calm walk, as the pilot did, and say that further calm walks add no new place.
- Practice 9 is large for a last task; allow 20 sets of notes.
