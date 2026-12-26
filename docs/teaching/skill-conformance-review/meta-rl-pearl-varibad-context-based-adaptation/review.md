## Author record

Topic `meta-rl-pearl-varibad-context-based-adaptation`, "Meta-RL: PEARL, VariBAD & Context-Based Adaptation", 26 December 2026. Design, its review, the plan frozen before the runs and the results against it: `research.md`.

### What was built
- Page `src/learn/data/topics/belief-rl.jsx`: nine sections, eight practices. Eight drawings and three labs in `src/learn/components/lesson-labs/belief-rl-reading-flow/`; model `src/learn/data/belief-rl-model.js`; saved results `belief-rl-results.js`, written by `make_results.py`.
- Programs, tests, printed output, every run and every search in `public/learn-code/belief-rl/`.

### Main numbers
| What | Result | Beside it |
| --- | --- | --- |
| Week of five breaks, exact, of 30 | guess drawn and held 22.24, dropped when it fails 27.41 | list by share 28, map first = best 29, map every break 25, likeliest one a break 24, same round 20 |
| One door a break, even shares, no map | all 3.5 of 5 | past shares: 3.707 against 4 |
| Belief by foretelling, 20 runs | largest error .019 to .044 | trained late only: door 1 at .30 to .36; whole week asked: .27 to .29; right .40 |
| Learners, best plan found, bonus .3 / .03, of 20 | reward only 19 / 0, foretold belief 20 / 3, exact belief 20 / 13 | no memory 0 / 0 (15.0 = its limit) |

### Checks
- `check_claims.py` (52: page text against results, raw runs and exact plans), `check_practice.py`, `check_leaks.py`, `check_labs.mjs` (browser model against the programs), `test_all.py` (13).
- `check_page.mjs`: layout and lab states; see the last lines.

### Open points for a reviewer
- One success line was missed by one run (17 of 20, late moments); the page prints the range instead of the word.
- At little pushing only one training rate was looked at, so the counts carry no order; the page says so.
- PEARL and VariBAD were not run. Every sentence about them rests on the papers.

### Page checks, 26 December 2026
390, 768 and 1280 pixels at a real default font of 16 and 32 pixels: no overflow, no scrolling equation, no small or overlapping label, 252 lab states each, every lab within 844 pixels, no console error; the same at 390 with fonts nine seconds late. All drawings and labs looked at as pictures (390 and 768). `npm run check:content` passed. To repeat: build and serve the lesson, then `node check_page.mjs <base url> <width> <16|32> <folder> [shots|text]` with `PLAYWRIGHT_PACKAGE` set.

## Closure (26 December 2026, independent closure reviewer, round 1)

**ACCEPT.** No blocking defect. Everything below was recomputed or looked at by me; I did not
reuse the author's programs for any number I state as checked, except where I say so.

Build `dist-review-beliefrl` on port 7669, started 09:23:32. Every one of the 41 files in
`ledger-row-proposal.json` is older than that (newest topic source `belief-rl-reader.css`,
08:53:46); all 41 raw-byte SHA-256 hashes recomputed and all match; no file of the lesson is
missing from the ledger. The three programs and the two documents served by the page return 200
with exactly the byte counts on disk.

### Recomputed with my own code

My own solver (`scratchpad/closure/brl/mine.py`, written from the world description, not from
`plans.py`) reproduces the whole table to the last digit: known 30, best 29, wall map first 29,
list 28, guess dropped 1919/70 = 27.4143, map every break 25, likeliest = past plans in turn 24,
guess held 1557/70 = 22.2429, same round 20; also the 1, 2 and 3 break columns, the lengths
(4 min 7.414/8.6/9; 12 min 37.071/48/49), the detour sweep (map 30/29/28/27/26 against list 28)
and both three-minute worlds. An independent simulation of 200,000 weeks gives 22.270 and 27.423,
inside three standard errors of the exact values.

- **The trap.** My own minimiser of the foretelling score, with the weeks played by the list and
  every door of the week asked about, puts the lowest point at **0.2777, 0.2905, 0.2679, 0.1639**:
  door 1 starts at .28, not .40. With the next door only, or with every door and the answer looked
  up later, the lowest point is exactly .4 .3 .2 .1. So the page's "lowest at 0.28, 0.29, 0.27,
  0.16" is right. The page tells it as a fault of **the target** ("which door do you ask about?",
  "the door asked about must be chosen from the record so far"), not of belief methods, and the
  Deeper box says in as many words that what it means for a decoder that also sees the later part
  of the record was not worked out. **The small belief network did not have the fault**, for two
  independent reasons I checked in `foretell.py`: it is scored on the next door only
  (`score="next"`), and the order of the doors is drawn before the school matters
  (`doors="drawn"`); moments after the tea was found are dropped (`still = tried <= place`).
  Either reason alone is enough, by the computation above.
- **PEARL wording.** The page nowhere calls "one guess a break" PEARL. The table row is "guess
  drawn, held"; section 5 says "A guess held for a break is the rule that PEARL follows *if its
  policy trusts the draw*. But PEARL's policy is a trained network that also sees the state … We
  did not run PEARL, and 22.24 is a number about our rule, not about PEARL." The methods table
  also gives PEARL's policy "one draw of z, **and the state**", and the closing table's PEARL row
  says "not run here".
- **The four learners.** Recounted from the eight `runs-*-seed100.json` files: strong push
  19 / 20 / 20 / 0 of 20; weak push recurrent **0**, foretelling **3**, exact **13**, no memory
  **0**; the exact arm misses 7 and **6 of those 7 sit at exactly 16.0**, the list. My own Wilson
  intervals agree to the printed percentages. The page states no order at weak push and says why
  ("settings we did not search for each learner, so do not read an order into them"). Nothing
  about VariBAD or PEARL rests on these counts: the only two learner numbers in the closing table
  are the strong-push counts, labelled "(three breaks)" and "(three breaks, our small version)".
- **The missed line.** Door 1 below .35 at the start was met in **17 of 20** runs (range .3032 to
  .3616), one short of the 18 fixed beforehand. The page drops the word and prints the range
  (0.30 to 0.36) for all 20 runs, which is the remedy the frozen plan named; `data-provenance.md`,
  linked from the page, states the line and the miss. No sentence on the page rests on it.
- **The failed first version.** `pilots.txt` line 79: `none 0.03 0.3 mean 16.90`, two of five runs
  at 17.0. The page says this in section 7. No final number rests on that version: every
  `runs-*.json` comes from the present `learners.py`, and the settings (rate .03, bonus .3) were
  best or level for every arm in the **second** version's search as well, with the corrected
  foretelling arm checked again at bonus .03/.1/.3 (17.00 in all five runs at .3). Both chosen
  values lie inside their lists, not at an edge.
- **Both flips, and when holding on is free.** Detour: map 30/29/28/27/26 against list 28, so a
  **tie at two minutes** and the list from three on — the page says exactly this. Three-minute
  breaks with even shares: one break left, map 0 against list 0.25; two breaks, 1 against 0.75 —
  as printed. Holding a guess is free at three-minute breaks with even shares and no map (held =
  dropped = list = 3.5); with the past shares instead, 3.707 against 4.0, so the page's three
  conditions are all needed.
- **Section 8** recomputed from scratch (`scratchpad/closure/brl/stuck2.py`): 2.784/2.784,
  1.810/1.776, 3.165/3.088, 2.202/1.992, the honest belief .118/.441/.294/.147, the fifth door
  free at 1/20 and at exactly 1/11 (usual schools 4.0, fifth door found in break 5) and overtaken
  at 1/10 (usual schools 3.9), and 0 teas in 5 or 50 breaks with no share kept back.
- **Practice.** All eight solved by hand or with my own code: 0.714/0.286 and 2.28/3/4.6; 27/29/29;
  3.2 minutes, 4.8 and the 1.2-minute limit; the four switch cases including (d) one evening lost
  either way; 0.154/0.115/0.692/0.038 then 0.024/0.018/0.953/0.006; 3/13 = 0.23. All correct.
  My own leak scan of the page body with the practice cut out, every lab and figure source, every
  program, every saved output, and **every one of the 712 reachable lab states** found no answer:
  the 152 regex hits are all coincidental digit strings.
- **Exact labs.** I dumped every reachable state of the three labs straight from the model (712:
  WeekLab 104, LookLab 500, LearnLab 108) and compared all 500 LookLab states with my own exact
  solver: every value of held, dropped, list, map, best and known agrees, the "look first / tie /
  do not look" readout agrees in all 500, "best" is never below the best drawn rule and never
  above the limit. All 104 played weeks of WeekLab are consistent with their own rule, and their
  printed tea minutes equal what the walks earn.
- `check_claims.py` run on a plain Windows console at code page 437 and 1252: 52 checked, all
  right, exit 0, writes nothing. `check_practice.py` and `check_leaks.py` run. `test_all.py`,
  `plans.py`, `target.py` and `wrong_belief.py` re-run here: stdout identical to the shipped
  `.stdout.txt` files (line endings aside).

### Sources, each opened and read

VariBAD Figure 4 and Figure 5 looked at as pictures (ar5iv): Figure 5 shows Bayes-optimal at the
oracle from episode 2, VariBAD from episode 3, posterior sampling reaching it at about six; the
text gives "4 out of 20 seeds, RL2 zero times. Both otherwise find solutions that are very close",
H+ = 4 x H = 60, online return. Ni et al. Figure 2 (ar5iv images): their learner ~4,250 on
Cheetah-Dir against on-policy VariBAD ~3,800, and ~1,900 on Ant-Dir against ~2,700, with their
curves stopping at 20 and 30 million steps and VariBAD's running to 100 million; caption confirms
the curves were copied from VariBAD's repository; 4 seeds (Appendix C and Table 7). HyperX Table 1
read: (a) VariBAD -1.1, RL2 -0.7, PEARL -0.1, HyperX 819.6; (b) -3.0, -3.6, 639, 824 — the page's
four rows exactly; footnote 1 confirms "posterior sampling (PEARL) after half an episode". Survey
Table 3.2 read: Cheetah-Dir RL2 1,200, VariBAD 2,000, with hypernetwork 2,400 and 2,200, "rounded
to the nearest hundred", "evaluated after a single episode" — the page's row exactly. PEARL 6.1
confirms "20-100x fewer samples … improving final asymptotic performance by 50-100% in five of the
six domains", "three random seeds", "after two trajectories have been aggregated into the
context"; 6.3 confirms "Sampling context off-policy significantly hurts performance". No site
refused and no bot check appeared; nothing was read from a mirror.

### Borders

Linked ids all exist in `navigation.js`; the lesson is registered as published, section "Agents
That Adapt", order 860, directly after Meta-Reinforcement Learning (858) and Recurrent
Meta-Learners (859), with the same empty `prerequisiteIds` as its neighbours. M24 defers learned
beliefs to this lesson and its ML10 table is not repeated here; M25 is named once for the plain
recurrent learner; the published Exploration lesson's Thompson sampling is the single-choice case
and this lesson says so; Partial Observability keeps the update and the belief as state, reminded
in one sentence. No contradiction and no second telling found.

### Page as built

Direct loads of the topic URL at 1280/32, 390/32, 768/32, 1280/16, 390/16 and 768/16, one browser
at a time, each closed. 712 lab states swept at 1280/32 and at 390/32, 30 corner states at the
other four: **no page overflow, no scrolling equation, no drawing or table scrolling sideways, no
label under 12 CSS px, no label outside its drawing, no overlapping labels, no undefined / NaN /
null / "-0.00", no console error, and every control gap under one full viewport height.** Figures,
labs and tables looked at as pictures at 390 and at 1280; the eight-row tables become labelled
cards at 390 with every field named. Readouts at the ends of the sliders match my exact solver,
including both flips. CSS braces balanced (47/47), no `@container` block; `find-jsx-comma-text.mjs`
clean; no JSX line-break run-on; no process or revision word; no local path or user name in any
shipped file.

### Minors (none blocking)

1. Section 9, the VariBAD Figure 4 row: "VariBAD and RL2 are good in their first episode". The
   paper says only that both *adapt within* a single episode; its Figure 4 puts RL2 far below
   VariBAD on Cheetah-Dir (~1,100 against ~2,000), Cheetah-Vel and Walker. "Adapt within their
   first episode (RL2 at a lower level on three of the four)" would match the picture. The survey
   row below does print 1,200 against 2,000, so the page is not misleading taken whole.
2. Section 6: "with three seeds" for PEARL's context ablation. The paper gives three seeds in 6.1
   for the method comparison; neither 6.3 nor Figure 6's caption restates it for the ablation.
3. Section 4, first bullet: under "The map is further away", "With one minute extra, look" means
   our own map, not one minute further than it. "At one minute out of the way — our school —
   look; at two, both ways get 28" removes the ambiguity.
4. The three program source blocks (`plans.py`, `foretell.py`, `learners.py`) scroll sideways
   inside their own box at every width (2,867 px of content in 348 px at 390/32). This is the
   known shared code-block follow-up; the page itself does not overflow.
5. The page does not say that a line fixed before the runs was missed; it prints the range and
   drops the word, which is what the frozen plan called for, and the linked provenance states it.
   One clause on the page would close it even under a strict reading.
6. Not this lesson: `src/learn/data/topics/recurrent-meta.jsx` still links this topic as
   "(planned)". With M26 closing that marker is stale — for the coordinator.
7. The record above says "252 lab states each"; that is the number the author's sweep visits. The
   reachable space is 712. I swept all 712 and found nothing, so nothing follows from it.

### What I did not check

PEARL's Figures 6 and 7 as rendered pictures: ar5iv serves them as SVG and this machine has no
PDF or SVG rasteriser, so I read the figures' own embedded text (titles, legends, axes) and
captions instead, plus the paper's sentence in 6.3. No page sentence claims more than those, and
Figure 7 carries no claim on the page. Humplik et al. and Osband et al. were not re-read by me.
`npm run check:content`, the production build and the site build were not run (builds are
forbidden to this reviewer). The late-font pass was not repeated. Evidence:
`scratchpad/closure/brl/` (mine.py, runs.py, cmp.py, stuck2.py, labgrid.mjs, labgrid.csv,
look.mjs, out-1280-32.log, out/).


## After round 1 (editor)

Minors 1, 2, 3 and 6 are done: the VariBAD row now says both adapt within their first episode with RL2 lower on three of four tasks, the seed count is tied to PEARL main comparison rather than the ablation, the map bullet says "one minute further than our own map", and recurrent-meta.jsx no longer calls this lesson planned. Minor 5 (the page itself does not state the missed threshold) is left: the range is printed for all twenty runs and the provenance states the line, which the frozen plan named as the remedy.

## Re-review on Opus 5.5 (round 1)

26 December 2026, a full fresh closure review of the copy on port 7740 (`dist-rr-pearl`, build started 19:41:05). Every topic source is older than the build: the newest is `belief-rl.jsx`, 10:14:00. The ledger row's 41 content hashes were recomputed from the raw bytes, and all of them match the files and `ledger-row-proposal.json`. Evidence: `scratchpad/closure/rr-pearl/` (exact.py, grid.mjs/cmpgrid.py, runs.py, trap.py, leak.py, rr.mjs, out/, out390h/, b390.log, b1280.log, claims.txt).

**Verdict: two blocking defects. Everything else holds.**

### Blocking
1. **Green on the page.** `BrlShared.jsx` sets `ink.tea: '#86c98f'`. Where it appears: the tea blocks in the break drawing and in WeekLab, the "list by share" bar in LookLab, the triangles in the length drawing, the policy boxes in the methods drawing, and the answer boxes in the choice drawing, whose caption reads "In the green boxes". The closure bar says no green or olive, and the portfolio adapter says to avoid green/olive. Fix: give `tea` a colour from the theme that is not green, for example a warm cream `#efe3c2`. Keep the shapes and words. Change the choice caption to "In the outlined boxes on the right:", and update the comment in BrlShared.jsx line 10.
2. **Process word "version" on the page and in shipped files** (shared rulings). Fix:
   - belief-rl.jsx l.106: "In a first version of section 7 we scored a learner's belief in another way" becomes "Suppose we score a learner's belief in another way".
   - l.158: "In our first version the learner without memory got 16.9 minutes" becomes "When we first built the learners, the one without memory got 16.9 minutes".
   - data-provenance.md l.15, 19, 20: "first version / second version" becomes "first build / second build".
   - pilots.txt headers l.28, 34, 82: the same.
   - The arXiv "first version"/"second version" in Technical references become "v1"/"v2".
   - Afterwards, refresh the ledger hashes.

### Minor (exact replacement text)
- Section 7 Deeper: "With 0.03 and 0.3 every learner did as well as with any other pair." becomes "With 0.03 and 0.3 every learner did as well as with any other setting tried (bonus 0.03, 0.1, 0.3 and 1 at rate 0.03; rate 0.01 and 0.1 at bonus 0.3)." Also, "0.3 was again best." becomes "0.3 was again best, with 17.0 in all five runs, the most there is, so no larger bonus was needed." (0.3 is the end of that list; only the ceiling justifies it.)
- Section 7: "The other differences in the weak columns come from settings we did not search for each learner" becomes "The other differences in the weak columns were measured at one setting that was not searched for each learner". As written, the sentence states a cause that was never tested. My paired intervals at weak push: exact minus recurrent in the share that found the plan +.65 [+.42, +.88], settled. Exact minus foretelling +.50 [+.26, +.74], settled. Foretelling minus recurrent +.15 [−.02, +.32], not settled. At strong push all three are not settled.
- Section 9, VariBAD robot row: "PEARL becomes good from the 3rd" becomes "PEARL jumps in its 3rd episode but stays below VariBAD on Cheetah-Dir and Walker". This is from Figure 4, looked at as a picture.
- Section 6: "with three seeds for their main comparison, a count the ablation itself does not restate" becomes "with three seeds in their main comparison (the ablation does not say how many)".
- Section 9: "Cheetah-Dir" and "Ant-Dir" are used before they are explained. Add at the first use (Ni row): "(simulated cheetah or ant that must find out which way to run)".

### Recomputed with my own programs
- My own exact solver over sets of empty doors, which also allows a walk from a door back to the map, reproduces every value: 30, 29, 28, 27.4143 (1919/70), 25, 24, 22.2429 (1557/70), 20. It also reproduces the break lengths 4/6/12, the three-minute worlds (3.5 even, without map; 3.707 against 4.0), detours 0 to 4 (map 30/29/28/27/26 against list 28, so a tie at 2), and both short-break flips (0 against .25, 1 against .75). All 500 LookLab states agree with the page model for held, dropped, list, map, best and known, and for the readout. Allowing door then map never beats the model's best plan anywhere on the grid.
- Trap minimum: .2777 .2905 .2679 .1639. Stuck door: 2.784/2.784, 1.8096/1.776, 3.1648/3.088, 2.2022/1.992. Honest belief .118/.441/.294/.147. Limits 1/11 and 3/13.
- From the saved runs: counts 19/20/20/0 at strong push and 0/3/13/0 at weak push. The Wilson percentages match the page. The single strong-push miss is 16.8. Six of the seven exact-belief misses sit at 16.0. The no-memory arm is 15.0 in all 20 runs.
- Beliefs: worst .0190 to .0437, so below .05 in 20 of 20. Late moments: door 1 from .3032 to .3616 (17 of 20 below .35; the page drops the word and prints the range), worst .058 to .110. List with the next door: .390 to .417. Whole week: .269 to .291. Paired: all moments minus late, door 1 +.073 [+.064, +.083], settled. Next door minus whole week +.123 [+.122, +.124], settled.
- `foretell.py` rerun for seeds 100 to 102 reproduces the saved values exactly.
- `check_claims.py`: 52 checks, exit 0. On a copy with "27.41" and "0.36" changed it fails both and exits 1, so it can fail and it ties numbers to their sentences.

### Practice
I solved all eight myself. Every answer is right. My leak scan covered the rendered page without the practice, all 715 swept lab states at 390/32 and 1280/16, every bundle file including the JSON and the results file, the labs and the model. The only hits were digit strings that match by chance, plus "Wednesday" and "bell" in other senses.

### Sources (opened at ar5iv)
- HyperX Table 1 (a) and (b), and the survey's Table 3.2: looked at as page pictures. Every printed figure matches.
- VariBAD Figure 4: looked at. RL² is lower on Cheetah-Dir, Cheetah-Vel and Walker. Text checked: 4 of 20 seeds, RL² zero times, posterior sampling needs six, 20 and 5 seeds.
- PEARL text checked: 20-100X; three random seeds; 50-100% in five of six; two trajectories; "significantly hurts".

### Page as built
- 390/32 and 1280/16: no overflow, nothing scrolling sideways, no label under 12 px, no label outside its drawing, overlapping another, or crossed by a line or path. No label is covered at elementFromPoint, no undefined/NaN/−0.00, no console error, and every lab span is under 844 px. Each lab was swept through every reachable state.
- Drawings and labs looked at at both sizes, including the slider ends. The CSS braces balance (47/47). `find-jsx-comma-text.mjs` is clean. No local path or user name in any shipped file.

### Not checked
- 768 px and the late-font pass.
- Ni et al., the PEARL README, Humplik and Osband: not opened again by me.
- VariBAD Figure 5 picture.
- The control-distance tool `ctrl2.cjs` was not run (my sweep measured the canvas-to-readout span only).
- No build or `check:content`.

## Corrections (re-review round 1)

26 December 2026, repair author. No new runs (0 processor minutes through `small.sh`; only the checkers ran). Every number below was read from the saved files.

### Blocking
1. **Green.** `BrlShared.jsx`: `ink.tea` is now cream `#efe3c2` (in the site's amber/charcoal family; cream and pale tones are used by other lessons for data and signals, e.g. `#ece6da`, `#e9e4d8`). The palette comment now says "tea (seen for certain) is cream". The shapes and words are the same. The choice caption now reads "In the outlined boxes on the right:". A grep of the page, all three lab/figure files, the CSS, the model and the results file for hex and rgb values finds no other green or olive (the rest are the shared greys, blue `#8ab4f8`, amber `#e4b752` and violet `#c3a6f5`). I looked at every tea mark at 390/32 and 1280/16: break drawing, WeekLab, the LookLab "list by share" bar, the length triangles, the methods drawing's policy boxes and the choice boxes. The cream fill at 0.35 over the ground is about `#5a564a`, and the white labels on it have a contrast of about 6:1. It stays distinct from the amber outlines and the violet map, and the bars and triangles are distinct from amber at both sizes.
2. **"version".** Page: l.106 is now "Suppose we score a learner's belief in another way, …". l.158 is now "When we first built the learners, the one without memory got 16.9 minutes …". The references now say "v1" (PEARL) and "v2" (VariBAD, Humplik). Two more uses on the page were changed too: "its recurrent version of the summary" became "recurrent variant", and "(three breaks, our small version)" became "(three breaks, our small world)". `data-provenance.md`: "first build only", "First build of the learners", "Second build", "in the final runs" and "the wrong build". `pilots.txt`: only the hand-written lines were changed (line 1 "earlier builds", and the headers "first build, one try", "FIRST BUILD: failed its control" and "second build"). No program output line was changed. `README.md`: "failed builds too". A case-insensitive grep for "version", "green" and "olive" over every topic file, all bundle files (the JSON included) and the rendered text at 1280/16 finds nothing.

### Minors
- Section 7 Deeper: the text is now as written in the review, "… as well as with any other setting tried (bonus 0.03, 0.1, 0.3 and 1 at rate 0.03; rate 0.01 and 0.1 at bonus 0.3)." and "0.3 was again best, with 17.0 in all five runs, the most there is, so no larger bonus was needed." Checked against `pilots.txt`. In the second build the grid is exactly those six pairs, and 0.03/0.3 is best or level for rl, foretell, exact and none (17.00, 17.00, 17.00 and 15.00). With the corrected target, 0.03, 0.1 and 0.3 give 16.28, 16.28 and 17.00, and 0.3 is [17.0 × 5]. That equals the best plan's 17 of the three-break world.
- Section 7: the text is now "… were measured at one setting that was not searched for each learner, so do not read an order into them."
- Section 9 VariBAD row: "PEARL jumps in its 3rd episode but stays below VariBAD on Cheetah-Dir (a simulated cheetah that must find out which way to run) and Walker, and needs far fewer training steps". With the new wording, Cheetah-Dir is first used in this row, so the explanation moved here, one row earlier than the review placed it. The Ni row now explains Ant-Dir at its own first use: "(the same task for a simulated ant)".
- Section 6: the text is now "with three seeds in their main comparison (the ablation does not say how many)."

### Checks
- `check_claims.py`: 55 checks (was 52), exit 0. The 16.9 check now reads the "FIRST BUILD" block of `pilots.txt`. Three new checks tie the new sentences to the saved data. The first parses the second-build grid and every arm's means. The second parses the corrected-target block, its five runs, and the best plan's value from `plans.week('best', 3)`. The third checks that all four weak-push run files share push 0.03. On a copied tree, I changed the page sentence "rate 0.01 and 0.1" to "0.01 and 0.3" and "larger" to "smaller", and in `pilots.txt` I changed the corrected-target 0.3 line to 16.80 and the first-build none 0.03/0.3 mean to 16.70. The checker then fails all three of those checks and exits 1 (55 checked, 3 failed). `check_leaks.py` shows the same four chance hits as before and nothing new. `node scripts/find-jsx-comma-text.mjs` is clean on the three changed .jsx files.
- Build `node scripts/build-one-lesson.mjs dist-pearl-fix 7745 …`. `check_page.mjs` at 390/32 and at 1280/16 (shots), plus 1280/16 (text): no overflow, no label under 12 px, no label outside its drawing or overlapping another, no undefined/NaN, every lab span under 844 px, 252 lab states each, no console error. The server was stopped by its pid, port 7745 is free, and `dist-pearl-fix` was deleted. `npm run check:content` passed.
- Evidence: `scratchpad/belief-rl/rr1-fix/` (b390.log, b1280.log, the 390-32-* and 1280-16-* pictures, text/page.txt).
- `ledger-row-proposal.json` was regenerated by `make_ledger_row.py`. It is now revision 2, with the ledger's revision-1 row kept unchanged in previousRevisions. Exactly six file hashes changed: belief-rl.jsx, BrlShared.jsx, BrlFigures.jsx, README.md, data-provenance.md and pilots.txt.

### Not done
- 768 px and the late-font pass were not run (not asked for this round).

## Re-review recheck (round 2)

26 December 2026. Review copy on port 7751: build started 20:16:48, and the newest topic source is 20:04:35. All 41 hashes in `ledger-row-proposal.json` (revision 2, with revision 1 kept) match the raw bytes. Evidence: `scratchpad/closure/rr-pearl/r2/`, `r2-390.log`, `r2-1280.log`.

**ACCEPT.**

- **B1 closed.** `ink.tea` is now `#efe3c2`. I looked at every place tea is drawn, at 390/32 and at 1280/16:
  - break drawing and WeekLab blocks;
  - LookLab "list by share" bar;
  - length-drawing triangles and key;
  - methods drawing's policy boxes;
  - choice drawing's boxes.

  The warm-grey fill is legible under white text and plainly distinct from the amber outlines/bars and the violet map. The caption "In the outlined boxes on the right" matches the two outlined boxes on the right at both sizes. No green or olive is left: a grep of the topic, lab and bundle files finds no `#86c98f` and no "green".
- **B2 closed.** "version" is gone from the page, labs, model, results and every bundle file (grep, plus the rendered text at both sizes). The replacements read well: "recurrent variant", "our small world", "v1/v2". In `pilots.txt` only the hand-written header lines changed.
- **Minors closed as given.**
  - The settings sentence, with the ceiling reason.
  - "were measured at one setting…".
  - The PEARL row. The departure is right: Cheetah-Dir is explained at its first use in the VariBAD row, and Ant-Dir in the Ni row.
  - The section-6 seeds sentence.

  I read the new figures against `pilots.txt`. The second-build grid is exactly those six pairs, and the corrected target gives 16.28/16.28/17.00 at bonus 0.03/0.1/0.3.
- **No regression.**
  - `check_claims.py`: 55 checks, exit 0.
  - My sweep at 390/32 and 1280/16 covered all 715 lab states. It found no overflow, no label under 12 px, outside its drawing, overlapping another, crossed by a line or covered, no undefined/NaN, no lab span over 844 px, and no console error.
  - No new minors.
