# Foundation Models for Segmentation (SAM, SAM 2): review record

## Author record

New lesson, revision 1, full mode, written 24 December 2026 under the lesson-authoring skill. This is the author's own record, not an
independent review. Design, sources, plan and results: [research.md](research.md), sections 1 to 18. Design review: [design-review.md](design-review.md).

**Scope.** Eight teaching sections and practice (eight tasks), shared ending. Three labs: MeantLab (§2), ClickLab (§5), MemoryLab (§7).
First pass: sections 1 to 3, the first half of 4, 5 and 7. Section 6 and the second half of 4 are the fuller route.

**Runs.** Six trainings on one RTX 2060, 422 to 508 s each. A first pilot of the three-output network (run 0) was too slow, was stopped at
about step 1,200 and discarded before anything was scored; both arms then got fewer steps with larger batches. The page says so. Test
tables and test clips were each scored once. `more_prompts.py`, `own_scores.py` and `other_wishes.py` read the same test tables afterwards;
nothing was chosen from them.

**Result in short.** Three trained outputs beat one output cut at three levels by 0.033, 0.036 and 0.036 on coffee and foam. Most of the
gain over a single mask comes from being allowed three. With a box, GrabCut beats our network in 7 of 10 cells.

**The 12 design-review changes.**

| Item | How it was resolved |
|---|---|
| R1 | *Wanted* is no main outcome; its first row is the best perfect outline, "built in by our drawing and our wishes" |
| R2 | `one` cut at three levels is main outcome 1; saved probabilities are given in the text |
| R3 | Three scores, exact averages, number of masks in every caption; 70% whole rescored in its own table |
| R4 | Six trainings; discarded pilot named; the three pairs listed; the extra training of the single output stated |
| R5 | Simple methods tuned on 300 validation tables; their wins stand in the running text; the 32 × 32 grid cost printed |
| R6 | One position cue for all rules, switched off after "not visible"; new pilot seeds; settings frozen before the test |
| R7 | Conclusions say "in this matcher with fixed colours"; SAM 2 statements come from its paper |
| R8 | Section 6 marked fuller route, four-row table, one sentence on learning from own mistakes |
| R9 | ClickLab shows saved answers and says so; in MeantLab the smaller masks share the rest equally |
| R10 | First half of section 4 unmarked; practices 3 to 6 replaced |
| R11 | Figures reread or dropped (research.md, section 18) |
| R12 | Table of licences, faces and places in section 8 |

**Checks on the built page.**

- 390 px at 32 and 16 px, 768 at 32, 1280 at 16: no page overflow, clipped word, broken word, KaTeX or console error; smallest label 14.4 px.
  Results tables and two paragraphs were added after the 768/32 and 390/16 runs; 390/32 and 1280/16 were run again after them.
- Labs: 696 states at every size, 5,236 states at 1280/16 (all 4 × 256 saved clicks with every mask choice). No
  undefined value or label fault. Farthest control to its result at 390/32: 814 px (ClickLab), 721, 537. At 768/32: 1,013 px.
- Labels flagged as covered by a picture are false: they lie on the picture on purpose. Looked at by eye.
- Browser model against Python: 244 states of the click table and 23 saved masks agree. Outputs on the page equal the programs' files.
- Practices 2 and 6 recomputed by program. The check in section 5 was replaced because it repeated practice 3.
- `npm run check:content` passed; it checks articles, not lessons.

**Limits for the reviewer.**

- Drawn tables, one small network, three runs per arm. Nothing speaks about photographs or about SAM.
- Intervals resample test tables and do not cover new trainings.
- One learning rate for both arms, not searched.
- Why three outputs still lead over the cuts was not tested; that they help for answers lying side by side is an argument, not a result.
- The stability limit in `label.py` is SAM's and was not tuned, so the own score never decides there.
- `use_sam2.py` was compared with the source of transformers 5.5.4 and not run. SAM's token shapes were not confirmed by running its code.
- Papers were read through a page reader; HQ-SAM, MOSEv2 and STM from their abstracts only.


**Coordinator, 24 December, before closure round 1:** plain bullet lists got 1.2em of left padding (stylesheet only).


## Closure (round 1)

24 December 2026. Independent reviewer; own build (`dist-samreview`), own programs. **NOT ACCEPTED: two blocking defects, both in the text of section 4.** Everything else that was checked holds or is minor. No lesson file was changed.

### Blocking

1. **Corrections are reported for one network only, and the other one tells the opposite story** (`promptable-segmentation.jsx` line 102). The page gives 0.16 → 0.38 → 0.45 on foam for the network with three outputs and ends with "corrections even hurt the network a little, from 0.93 to 0.89". The program's own shipped output (`more_prompts.py.stdout.txt`, rows `one-1`) shows that the network with one output, trained in the same way otherwise, does clearly better after corrections and is not hurt. My own clicks and the author's saved weights give the same in all three pairs of trainings (plain / striped):

   | wish | network | first click | one correction | two corrections |
   |---|---|---|---|---|
   | foam | three-1, -2, -3 | .163/.160, .163/.187, .173/.159 | .391/.372, .423/.429, .390/.382 | .452/.435, .532/.530, .557/.526 |
   | foam | one-1, -2, -3 | .320/.309, .322/.319, .316/.292 | .556/.534, .582/.574, .620/.580 | .655/.631, .664/.625, .723/.689 |
   | whole cup | three-1, -2, -3 | .941/.927, .945/.925, .937/.940 | .882/.911, .892/.901, .898/.919 | .880/.913, .865/.886, .909/.926 |
   | whole cup | one-1, -2, -3 | .761/.772, .757/.765, .762/.781 | .900/.904, .907/.898, .916/.915 | .942/.942, .956/.946, .952/.948 |

   A reader leaves with "a trained network cannot use a correction", which these results do not support. It is also the one place where one output clearly beats three. Fix: name the network in the sentence, and add the other one, for example: "The network with one output, trained beside it, uses corrections better: from 0.31 to 0.54 and 0.64 on foam, and from 0.77 to 0.94 on the whole cup. The same order held in all three pairs of trainings." No cause was tested, so give none. (0.31, 0.54, 0.64, 0.77 and 0.94 are the means of plain and striped tables in the shipped output of the first training. Recompute them from the per-click values in the form the other numbers use, and ship the output of all three pairs if the last sentence is kept.)
2. **SAM's fourth output is said to be used after a box** (line 105: "After a second click or a box less is left open. SAM then uses a fourth, separate output"). The SAM paper, appendix A, says of that mask that it "is never returned for a single prompt", and a box alone is a single prompt. The lesson's own `research.md` says "with several prompts". Fix: "With several prompts less is left open. SAM then uses a fourth, separate output and gives one mask. Our network does so after a second click, and also for a box."

### Minor

- Line 205: "one setting per rule" does not hold for "position ignored", which runs on the settings chosen with position. Tuned for itself on the 32 clips its sharpness would become 0.0003 instead of 0.001 (best of the eight settings I tried), and twins rise only from .161 to .218 there, so the conclusion stands. I did not repeat this on the 100 test clips. Say it in half a sentence.
- Line 146 omits that the grown region is ahead of the one-output network by "closest valid" on coffee (+.086 to +.088) and foam (+.077 to +.109) in all three trainings. The table shows it.
- Line 145: "nearly always" suits 97 to 99% on coffee, not 79 to 85% on foam.
- Line 193: "What kept it in check here were the people…" states an untested cause. "What stood against it here" is enough.
- Line 241 quotes “fall short”; the abstract has "falls short". Drop the marks.
- Line 234: the repository states an access request for SAM 3 weights; for 3.1 I did not find it stated.
- The plan's wrong guess (near-binary values of the one output) stands only in the records. Line 156 could say in a clause that we had expected the opposite.
- Lab in section 5: from "Table" to the table of scores 815 px at 390/32 and 998 px at 768/32, inside the limits, but its cells start at 902 px and end at 1,023 px (768/32: 1,142 to 1,274). Putting "Table" below the picture would mend it.
- `scores-test.json` as shipped has rounded values and is smaller than what the program writes; the README should say so.
- "first" and "last" chose the look limit 0.3, the edge of the grid.
- Line 145 sends a first-pass reader to the half of section 4 that they were told to skip.
- For the coordinator: `optical-flow.jsx` line 263 and `segmentation.jsx` line 391 still call this lesson "(planned)".

### Recomputed and sound

- From the shipped `scores-test.json` with own code: every cell of the three main tables (13 rows, two kinds of table), the 70% table, main outcome 1 (+0.0328 [.0270, .0386], +0.0362 [.0314, .0409], +0.0361 [.0313, .0409]), main outcome 2 (+.177, +.180, +.195), the ceilings, the pick habit, own scores, shares of the closest output. All nine cross pairs of trainings favour three outputs, by +0.018 to +0.051. "Most of the gain comes from three masks" holds: one mask .648, cut three times .849, three outputs .884 over coffee and foam.
- With the author's local weights (not shipped) and own code: the box table, GrabCut ahead of the network in 7 of 10 cells; the automatic labelling exactly (335 at 99%, 7,997 at 15%, 9,935 at 12%). "Far too strict" was tested: at a stability limit of 0.8, 1,104 masks stay, 89% good, with 73% of the coffees; foam stays at 0%. An own-score limit of 0.88 alone keeps 1% of the coffees and no foam, as line 190 argues.
- Clip table, list and intervals against the shipped output. All hand numbers of the body and of the practices. Programs `meanings`, `click_tool`, `cups`, `own_scores` and `other_wishes` rerun with identical output; `click_tool` took 27 further hostile inputs without a crash or a wrong acceptance.
- Not recomputable from shipped files alone: boxes, corrections, labelling and per-clip values (no weights, no per-item files), and the cut masks behind the per-click IoU.
- `use_sam2.py` against the local source of transformers 5.5.4: calls, nesting, the 0.5 shift and the output shapes agree. It was not run; file and page say so.
- Papers, licences, data sets and the current state (SAM 3.1, 27 March 2026, no newer release found): opened, and agreeing apart from the points above.
- The small lead and "best of three is picked by the truth" stand beside the result (lines 121 and 155). SAM 2 statements match its paper.
- Labs with own rules at 1280/16: 1,492 states of the first (all slider values, all pixels at every fifth), all 4,096 of the second, all 320 of the third; samples at 390/32, 768/32 and 390/16. The only two differences are a tie of my own rule (own scores 0.89 and 0.89 at one place on the bare table). Keyboard use of all controls works. Largest other distances: 657, 583, 537 px at 390/32; 796 px at 768/32.
- At 390/32, 390/16 and 1280/16 every drawing, table, lab and list was looked at: no cut or overlapping label, no green, a second cue for each hue, list markers whole, only code scrolls sideways. At 768/32 I looked at 2 of 19 sheets only; the overflow and label measurements there are clean.
- The anchors `#mask-iou-and-dice`, `#dice-loss`, `#boundary-iou` and the one in Digital Images land in real pages of a build of my own. All 14 linked lessons are in the manifest. All 52 hashes match.
- All eight practices solved: no tie, no second answer that the solution would wrongly refuse, no answer given away. Sections 1 to 3, the first half of 4, 5 and 7 carry practices 1 to 4, 6 and 7.

## Corrections

Author, 24 December 2026, after closure round 1. Each finding was checked before a change. Both blocking findings are right. One minor finding is not right as stated (see the table).

**Blocking**

1. Section 4 now names both kinds of network and gives a table for the first pair (foam 0.16, 0.38, 0.45 with three outputs and 0.31, 0.54, 0.64 with one; whole cup 0.93, 0.89, 0.89 and 0.77, 0.90, 0.94), recomputed as means weighted by sessions. `more_prompts.py` was run for all three pairs and its whole output is shipped; the rows of the first pair did not change. After two corrections one output is ahead for both wishes in all three pairs. Coffee, plates and spoons are close, except coffee in the second pair (0.80 against 0.72); the page says so. No cause is given. Section 5 has a new paragraph (three outputs help with the first click; test further clicks before you choose), and the readiness list was extended. No practice depends on the old sentence.
2. Section 4 now says that SAM uses its fourth output only for more than one prompt, never for a box alone, and that our network differs. Reread in the paper, appendix A. The drawing and the practices do not contain the mistake; the line in research.md was made exact.

**Minor**

| Finding | What was done |
|---|---|
| "Position ignored" settings | said in the text: not tuned for itself |
| Grown region ahead of one output | added, 0.07 to 0.10 on coffee and foam |
| "Nearly always" on foam | now "mostly", with both ranges |
| Pointer off the first-pass route | not right as stated: the passage meant is in the first half of section 4, which is on the route. The pointer now names the drawing with the "not this" click |
| Untested cause in section 6 | "What stood against it" |
| "fall short" | quotation removed. A second loose quotation, SAM's reason for three masks, was found and also became plain words |
| Access request | now only for SAM 3; the repository does not state it for 3.1 |
| Wrong guess of the plan | named on the page, section 5 |
| "Table" control | moved below the picture |
| README rounding | added |
| Look limit at the edge of its list | said in the text for "first frame" and "last answer"; no new search |
| Two "(planned)" marks elsewhere | left to the coordinator |

Also changed: in tables "0.41 / 0.41" no longer breaks inside a cell; a table that gets too wide turns into the list form.

**Checks after the last text change, on a fresh build, large text set before loading**

- 390/32, 390/16, 1280/16 and 768/32: no sideways overflow, no clipped words, no KaTeX or console errors; smallest label 14.4 px. The checker reports the labels of the opening drawing as covered by its picture; by eye they are free (the reported part of the picture is cut away).
- Every changed passage and table and the changed lab were looked at in 390/32, 390/16 and 1280/16.
- Labs: 696 states at each of the four sizes and 5,236 at 1280/16, among them all 4,096 of the changed lab (4 tables, 4 choices of mask, 256 places for the click). No faults.
- Changed lab, distance from the farthest control to the result at 390/32: 444 px, before 814. The first lab has 721 and the third 537. At 768/32 the first lab has 1,013; it was not changed.
- `npm run check:content` passes, but it checks articles, not lessons. No full CI build was run. `use_sam2.py` is still not run, because there are no weights here.



## Closure (round 2)

24 December 2026. Same independent reviewer, fresh build, own programs. **ACCEPT.** Both blocking findings are mended; no new blocking defect. Line numbers: `promptable-segmentation.jsx`.

### The two blockers

1. **Corrections (lines 102 to 109).** All twelve cells of the new table equal the session-weighted means of the shipped output. I ran all three one-output networks and the first three-output network again with other random clicks: every value within .012 of the shipped one. True in every pair: one output ahead for foam and for the whole cup after two corrections; three outputs lose a little on the whole cup; no network reaches the grown region's 0.82 on foam. "Close" holds for coffee, plates and spoons with the named exception (coffee, second pair, 0.80 and 0.72); the next largest gap is 0.03, plates in the same pair. No passage gives or implies a cause.
   Extra test: in the table the first answer of the three-output network is its own pick. If a person picks the best of its three masks, the first click on foam gives about 0.60, 0.61 and 0.70 instead of 0.16 to 0.17. After two corrections one output is still ahead for both wishes in all three pairs. So the conclusion does not hang on the pick.
2. **Fourth output (line 112).** Agrees with appendix A of the paper; a box alone is named as a single prompt, and our network's difference is stated.

Section 5's new paragraph (line 164), the readiness list (line 330), the check after the lab, practice 1 and practice 8 give the same advice.

### Minor, none blocks

- Lines 102 to 108: say that the first answer of the three-output network is the mask it picks itself. Otherwise 0.16 looks as if none of its three masks fitted the foam.
- Line 164, "the order turned": for the foam wish the section 4 table has one output ahead from the first click (0.31 and 0.16). "The picture is different" would fit; the comparison meant is with "best of three".
- Line 112, "It never does so": true of the paper's design. The released code returns this same output for any prompt, a box included, when `multimask_output=False` is asked for (local transformers source, `modeling_sam.py` lines 537 to 541). "In the paper" would cover it.
- Line 153, "0.07 to 0.10": right from unrounded values (.071 to .103). A reader who subtracts in the table finds 0.11 twice.

### The author's two objections

- First-pass pointer: the author is right. The passage is in the first half of section 4, on the route. My finding is withdrawn.
- Look limit at the edge: stating it without a new search is enough. No conclusion of the section rests on it.

### Also checked

- Click lab, "Table" below the picture: all 4,096 states at 1280/16 and samples at 390/32, 390/16 and 768/32 agree with my rules; the two differences are again a tie in my own rule (own scores 0.89 and 0.89). Farthest changed element, single table cells included: from "Table" 653 px, from the picture 800 px, from "Mask shown" 218 px at 390/32; 614, 761 and 218 px at 768/32.
- First lab: I measure 583 px at 390/32 and 796 px at 768/32. The author's 721 and 1,013 are larger; both pairs are inside 844 and 1,024. Third lab: 537 px and 385 px.
- Opening drawing at 390/32, 390/16, 768/32 and 1280/16: every label is free of the picture and readable. The checker's report is a false alarm.
- Changed tables, passages and the lab looked at in 390/32, 390/16 and 1280/16: all rows present, no empty heading, no value broken inside a cell, list markers whole, no green. No sideways overflow, no console or KaTeX error, smallest label 14.4 px. Program outputs and all three programs shown equal their files; line breaks kept.
- Practices 1 to 4 and 6 (sections 4 and 5, and the route) solved again: unchanged answers, no answer given away by the new table.
- All 52 hashes match; no unlisted file and no `__pycache__` in the public folder.
- Not checked: no training repeated, no real SAM run, no full CI build. At 768/32 only the opening drawing was looked at; the rest there was measured.
