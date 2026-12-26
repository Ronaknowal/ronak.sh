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
