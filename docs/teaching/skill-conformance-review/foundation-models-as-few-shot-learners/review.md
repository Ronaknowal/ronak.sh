# Foundation Models as Few-Shot Learners: author record (stage 2)

Row M30, topic id `foundation-models-as-few-shot-learners`, short name
`fm-fewshot`. 26 December 2026. **Author record, not an independent review.**
The design, both design reviews, both reworks and the stage-2 log of the
measurements are in `research.md` beside this file.

Two authors wrote this lesson. The first designed it, ran every experiment and
drafted the page, the drawings and the labs, and was stopped by a network
outage after `npm run check:content`. The second (this record) took the lesson
over, checked every number against the saved runs, rebuilt the drawings and
labs after looking at them in a browser, corrected the sentences listed below,
and wrote the checks and records. No experiment was run again.

## What is in the lesson

| Part | File |
| --- | --- |
| page | `src/learn/data/topics/fm-fewshot.jsx` (11 numbered sections, practice with 8 tasks, three endings) |
| nine drawings | `src/learn/components/lesson-labs/fm-fewshot-reading-flow/FmfFigures.jsx` |
| four labs | `.../FmfLabs.jsx` (write a rule; how many labels; where you read the description; the answer page) |
| primitives, styles | `.../FmfShared.jsx`, `.../fmf-reader.css` |
| saved results as a module | `src/learn/data/fm-fewshot-results.js` (made by `make_results.py`, never by hand) |
| the world as closed arithmetic | `src/learn/data/fm-fewshot-model.js` (strip drawing and lab 1) |
| programs and saved runs | `public/learn-code/fm-fewshot/` |
| manifest | `src/learn/data/lesson-manifest.json` already held the entry |

## The plan's success lines, and what the page says about each

Paired differences over the three final worlds, 95% t interval with 2 degrees
of freedom; "settled" means the interval leaves out 0.

| # | Claim fixed beforehand | Result | On the page |
| --- | --- | --- | --- |
| 1 | A at 20: the rule door leads plain words | **shown**: .954 against .673, +.281 (+.259 to +.303) | section 7 |
| 2 | B: plain words level with or ahead of the best-read description (interval above −.05), both far ahead of the rule door | **not settled at twenty labels, shown at sixty.** At 20: +.004, interval −.050 to +.059; the lower end computed from the saved four-decimal scores is −.04998, and moving those scores by their rounding moves it between −.0503 and −.0497, so it cannot be placed. At 60: +.006 (.000 to +.011). Both lead the rule door by .25 at 20 and .48 at 60 | section 8, which leads with the door as it is run (place searched on the labels) |
| 3 | at 4 labels the tie rule decides | **shown**: nearest-to-believed beats first-of-the-tied by +.113 (+.085 to +.141); first-of-the-tied is −.107 below the believed rule alone (−.142 to −.071). **With candour:** nearest-to-believed, .840, only just beats writing the rule and stopping, .833: +.006 (−.014 to +.026), not settled, negative in world 3 | section 5 |
| 4 | the whole machine never leads the added part at 4 or 20 labels | **FAILED.** The whole machine has the higher mean in all four cells run (A at 4: .585/.578; A at 20: .760/.740; C at 20: .668/.643; B at 20: .548/.508). No difference is settled. Per world it is ahead in 10 of 12 comparisons; the added part is ahead in world 2 on A at 4 and at 20 | section 7, as a failed prediction: neither door that trains earns its cost at these label counts, neither leads the other |
| 5 | the two leaks differ | **shown.** Rule-following page, worlds 1 and 2, asked with no labels: fresh notes gain .475 and .460 where printed notes gain .486 and .458. Tossed page, tuning world only, one machine: .852 of the tossed answers repeated on the 54 printed notes against .481 for the clean machine; fresh notes fall from .555 to .370 | section 9 |
| 6 | an untrained description is behind the trained one, A at 20 | **shown**: +.205 (+.038 to +.373) | section 7 |
| 7 | choosing the door by leaving one label out picks one within .05 of the best | **not computed.** The finals keep means over draws, not each draw, and no budget was left to run them again | section 11 says the procedure is untested |
| 8a | spread over orders within a draw at least the spread between draws | **shown**: .133 mean range within a draw (.06, .23, .07, .17) against .043 between the four draw means | section 4 |
| 8b | that range beside the gap between doors (described only) | .133 and .23 beside .281, with the note on 100 notes | section 4 |
| 9 | the place changes B at 20 by more than .15 | **shown**: +.227 (+.193 to +.262) | section 8 |

## What the second author changed, and why

Every item below was found by opening the saved runs, the programs or a
browser, not by reading the first draft alone.

1. **The drawings and labs had never been looked at.** In the first draft names
   ran over bars (the five doors, lab 2), six drawings held labels longer than
   the narrowest column, the dashed chance and floor lines crossed value labels
   whenever a score fell just below them, the decision drawing had cells seven
   characters wide, and **the strip of "96 rules" was drawn from an invented
   formula**, not from the rules. All nine drawings and four labs were rebuilt:
   every label at most 36 characters, values in a fixed column, reference lines
   only across bars, and the strip computed from the 96 rules themselves
   (`fm-fewshot-model.js`, compared with `exact_facts.py` by the checker).
2. **The decision drawing claimed cells nobody measured** (question C at 4 and
   60 labels, question B at 4). They now read "not measured".
3. **"Plain words win by a settled .071" is not settled.** Plain words are ahead
   of the searched line on B at 20 labels in each world (+.118, +.050, +.045),
   but the interval over three worlds is −.030 to +.172. The page says ahead in
   every world and not settled. This differs from the wording agreed with the
   first author, and is reported to the coordinator.
4. **Success line 4** was recorded as failing "on all three worlds and in every
   cell". It fails on the means in every cell; in world 2 the added part is
   ahead on question A. The page gives both.
5. **The program did not average equally near rules**, although the second
   design review asked for it and the first draft's section 6 said it did:
   `choose_rule` takes the first of the equally near. That happened in 10, 14
   and 13 of the draws at four labels. `side_checks.py` replays the same draws
   (it reproduces the finals' three tie rules exactly) and adds the averaged
   version: .865, +.032 over the believed rule (+.016 to +.047), settled. The
   page prints both and names the fault.
6. **The tossed page was compared with the wrong baseline**: .852 (tossed
   answers, 54 notes) against .560 (the clean machine on the true answers of 216
   notes). `side_checks.py` scores the clean machine against the same tossed
   answers on the same 54 notes: .481. The page uses that. It also found that
   the 54 printed notes are all body faults (the first 54 of the judge list)
   and that the fall on fresh notes sits mostly there (.792 to .444) and on the
   20 electrical notes (.250 to .000); the page says this is an observation made
   after the run. The tossed page was planned for worlds 1 and 2 as well and was
   trained for the tuning world only; the page says so.
7. **The settings sentence printed round one's winners** (rate .003 for the
   added part) and called them interior. The finals used round two's (.001, 60
   steps, rank 4; .0001, 60 steps). The page now says what was used, that the
   second round was not a full grid, and that the settings were tuned on
   question A at 20 labels and used unchanged elsewhere.
8. **The untrained machine's ".250 and .264"** were pilot numbers of another
   world. For the four worlds used, untrained machines score .185 to .556 on
   the shelf and .134 to .292 on the kind of fault (`side_checks.py`); the
   trained machines are right on every judge note in all four.
9. **"108 readings between .19 and .60"** cannot be recomputed: one pilot file
   was kept (27 readings, .458 to .565), now shipped in `runs/pilots/`. The page
   gives the 27 and says the other 81 are not shipped.
10. **The wording difference "about .03"**: the two means differ by .0325
    exactly, which prints as .032 or .033 depending on rounding; the page prints
    two decimals. The second wording ran on other draws of examples than the
    first, which the page now says.
11. **"Four examples are worse than none"** (.523 against .530) is said as
    "did not help": the difference is far inside what 100 notes resolve.
12. The world, question A's policy, the pool, the judge set, a world, "settled",
    the record, the description and the answer page were used without being
    defined; they are defined at first use now. Practice 4 was answered by the
    policy once the policy was stated, so it now uses a second library with
    another policy; its counts are checked by the checker.
13. `doors.py` and `exact_facts.py` called the rule door's rules "prompts";
    renamed (`apply_rule`). `exact_facts.py` now prints the 96 different rules,
    the line that reproduces the policy and both limits of questions B and C,
    and writes `runs/exact.json`.
14. `run_prompt_door.py` runs the line on GPT-2's states only on request, so
    that the shipped program writes what `runs/prompt.json` holds.
15. The GPT-3 paper's DROP figures (the share flagged, the drop on the clean
    part) were taken off the page: it could not be established that they stand
    in running text. That makes seven figures left out, six of them table-only.

## Disclosed deviations from the written plan

1. For the tossed page the line and the added part were fitted on the true
   labels, not tossed ones. Those rows are not used.
2. The ridge on GPT-2's own states was not run.
3. Equally near rules were not averaged in the finals (item 5 above).
4. The tossed page exists for one world, not three.
5. Success line 7 was not computed.
6. The two doors that train were not run at sixty labels (cut before the first
   final run).

## Computing

36.6 of 39 processor minutes were used by the first author. The second author
added `side_checks.py`, forward passes on saved machines, 11.6 processor
seconds, and `exact_facts.py`, under a second, NumPy only: **36.8 of 39.**
Nothing was trained and no experiment was repeated.

## Checks run by the author

- `python -B check_claims.py`: see the last section for the count. It makes the
  results module again in a temporary folder and compares it with the shipped
  one; compares saved scores with the logs of the runs; compares the replayed
  rule door with the finals in every cell; compares the page's own arithmetic
  with `exact_facts.py`; builds every sentence that carries a measured number
  from the raw runs and looks for it in the rendered page; checks bounds
  unrounded; and lists any decimal left on the page that it did not build.
  Numbers that are not measurements stand in a short list with their reasons.
  A copy of the rendered page with one score changed fails it.
- `node check_page.mjs <url> <width> <16|32> <folder>`: one size per call,
  through the shared browser queue, at 390, 768 and 1280 px with default fonts
  of 16 and 32 px (a real 32 px root: the script prints the computed sizes).
  It checks page overflow, labels under 12 px, labels outside a drawing, labels
  on labels, any line through a label, any label across the edge of a bar or
  mark, wide paragraphs and buttons, sideways scrolling of output, and for
  every lab state the distance from the top of the drawing to the bottom of the
  result sentence against the height of the screen. Every lab control is taken
  to both ends: both label counts and seven rules with every slider at 0 and at
  3 in lab 1; every question and label count in lab 2; all five cells in lab 3;
  every record, door and world in lab 4.
- Links: every `/learn/topic/` id of the built page is in
  `src/learn/data/generated/navigation.js` (26 ids). The six lessons planned in
  other modules are marked "(planned)"; the two unpublished lessons of this
  module are linked without a mark, as the batch brief asks.
- `npm run check:content` and `npm run check:repository` pass.

## Limits

- One invented world family, three final worlds, a 33,088-weight machine. The
  sizes of the gaps do not carry over to large models, and the page says so.
- Intervals have 2 degrees of freedom. Several comparisons the page would like
  to make are therefore "not settled", and the page says which.
- The prompt door is GPT-2 small on 100 judge notes of the tuning world, four
  draws of examples (two for four examples, for question B and for the second
  wording), three orders each. Its scores are never differenced against the
  phrase machine's doors. The earlier disagreement between the first author's
  and the design reviewer's prompt numbers was not reconciled draw for draw;
  the page prints only the stage-2 run.
- The tossed answer page: one machine, one world, 54 printed notes that all
  describe body faults. "Below chance on fresh notes" (.370 on 200 notes) is
  one training run.
- The two doors that train were tuned on question A at 20 labels and used
  unchanged elsewhere; "neither earns its cost" is a statement about these
  settings, 4 and 20 labels, and this machine.
- The nearest-note rule on the description (.777 on B at 20 labels, the highest
  mean there) reads at a place fixed after the design pilots; it is printed and
  not used as a door.
- Published figures: read by the first author in the papers' running text on
  ar5iv; none was opened again by the second author. Bommasani and others and
  the `peft` documentation were never read and are not cited.
- Not done: no screen reader was used, only the text given to one; no person
  other than the authors has read the page.

## Results of the checks

On the final build, 26 December 2026:

- `python -B check_claims.py`: **345 checks, 0 problems** (on the text rendered
  at 1280 px, saved beside this file as `rendered-page.txt`,
  `rendered-labels.txt`, `rendered-links.json`).
- `check_page.mjs`, one size per call, a real root font each time, no console
  error at any size, **no problem at any size or lab state**:

| Width | Root font | Column | Drawing label | Tallest drawing-to-sentence over all lab states (rule / labels / place / answer page), screen 844 px |
| --- | --- | --- | --- | --- |
| 390 | 16 px | 350 px | 14.4 px | 515 / 571 / 476 / 540 |
| 390 | 32 px | 350 px | 14.77 px | 804 / 830 / 681 / 796 |
| 768 | 16 px | 411 px | 14.4 px | 515 / 571 / 449 / 540 |
| 768 | 32 px | 691 px | 24 px | 752 / 837 / 713 / 720 |
| 1280 | 16 px | 760 px | 14.4 px | 377 / 497 / 376 / 420 |
| 1280 | 32 px | 760 px | 24 px | 752 / 837 / 660 / 720 |

  The farthest control sits 100 to 347 px below its drawing at 390 px with a
  32 px font, and the result sentence ends 282 to 336 px below the last
  control; a drawing, its controls and its sentence fit one screen in every
  state. The tightest case is lab 2 at 32 px: 837 of 844 px.
- Links: 27 lesson ids on the page, all in the generated navigation.
- `npm run check:content`: passed. `npm run check:repository`: passed.

## Closure (round 1)

26 December 2026, independent closure reviewer. No earlier closure section was found. Build `dist-review-fmfewshot` started 15:53; every topic source is older (latest: `FmfFigures.jsx` 14:13, `ledger-row-proposal.json` 15:23). Processor time used: under 0.1 minute through small.sh.

**Verdict: NOT ACCEPTED. Six blocking items.**

### Blocking

- **B1. Section 7, bold sentence.** "neither door that trains earns its cost, and neither leads the other" contradicts the line just above it: the whole model has the higher mean in all four cells and in 10 of 12 per-world comparisons. None is settled, so the rule is "not settled", never "no difference". Replace it with: "at these label counts neither door that trains earns its cost, and neither is settled ahead of the other, although the whole model has the higher mean in every cell."
- **B2. Process words on the page and in a shipped file.** Section 9: "that trial was the design reviewer's". Section 4: "An earlier version of this lesson claimed the opposite". Section 2: "the design record counts 108". `data-provenance.md` lines 118 and 129 ("design reviewer", "design record"). Replacements:
  - Section 9: "that trial was a design pilot and its files are not shipped".
  - Section 4: "We first measured the opposite, that wording mattered as much as order."
  - Provenance 118: "was run as a design pilot and not learned".
  - Section 2 and provenance 129: see B4.
- **B3. Results from `side_checks.py` are not marked as computed after the finals.** This covers section 5's ".865 … settled (+.016 to +.047)" and section 9's ".481" baseline. It also covers the program's docstring and its README row. Replacements:
  - Section 5: "Replaying the same draws after the finals, with the equally near rules averaged and nothing chosen on the result, gives .865: …".
  - Section 9: "where the clean machine of the same world, scored after the finals against the same tossed answers, agrees with .481".
  - `side_checks.py` docstring and README: add "Written and run after the finals; nothing in the finals was chosen or changed on its results."
- **B4. "the files of the other 81 were overwritten" is false.** The 1,000-step design pilot `scratchpad/fm-fewshot/pilot1_seed0.json` still exists. It holds 36 more readings with 4 or 8 examples in the input (`prompt4_*`, `prompt8_*`):
  - 18 on the clean machine, .190 to .505;
  - 18 on the leaked machine, .500 to .819 (that machine scores .894 with no examples, so these are not example-reading).

  The "108 between .19 and .60" cannot be recomputed from shipped files. Fix:
  - Ship `pilot1_seed0.json` in `runs/pilots/`.
  - Rewrite section 2 as: "In the two design pilots whose scores were kept, 45 readings of a clean machine with 4, 8 or 14 examples in its input lay between .190 and .565, where guessing gives .500; the files of the other pilots were not kept."
  - Apply the same change in provenance.
  - Let `check_claims.py` build the numbers.
  - Drop 108.
- **B5. Published figures with no local copy.** The figures were read online in ar5iv HTML by the first author only and never reopened (claim ledger, research.md section 17). The only local text copies are:
  - `scratchpad/closure/fmf-c1/papers/` (zhao, lu, lora, tfew, setfit, kornblith). These were made by the closure reviewer lost at 15:33–15:35; their origin is not in any ledger.
  - `scratchpad/icl/papers/2005.14165.txt`, from the M28 work.

  In those copies I found: Zhao (54.3% to 93.4% over permutations, SST-2 4-shot GPT-3 2.7B, 16 training examples), Lu (over 85%, near chance, 13% relative, eleven), LoRA (10,000 times, no added inference latency), T-Few ("dramatically lower computational costs", 6% absolute), SetFit (no prompts or verbalizers, 110M, 10 random splits), Kornblith (47–800 total examples) and GPT-3 (13-gram, "overestimated contamination", "relatively insensitive").

  **No local copy exists** for Kumar and others 2022 (about 2% and 7%, about 1% and 10%, training sets of 20,000 upwards, "about 30 examples per class"), Oren and others 2023 (the quoted phrase, exchangeability) or Li and Flanigan 2024 (192 pairs, 1 of 51, high recall and low precision). Unverifiable, so blocking: save local copies and check each figure, or drop it.
- **B6. Section 10, T-Few row: wrong conditions.** The row puts "20 to 70 labelled examples per task; T0-3B as the ready model" beside the RAFT 6%. The paper designs the recipe on T0-3B and then applies it to T0 with 11 billion weights for its RAFT result. RAFT has only 50 training examples per task; "20 to 70" is the count for the held-out T0 tasks, matched to Brown and others. Replace the conditions cell with: "T0 with 11 billion weights (the recipe was designed on T0-3B); RAFT gives 50 labelled examples per task, the other held-out tasks 20 to 70". Correct the ledger row too.

### Minor (exact replacements)

- **M1. Section 8.** The interval at sixty labels is printed ".000 to +.011"; the raw lower end is −.00012. Use: "with an interval of −.0001 to +.011, well above the −.05 margin".
- **M2. Section 4, wording.** The comparison sets a difference of means taken on other draws (.0325) against a range of single prompts (.133/.23), which is not like with like.
  - Heading: "A second wording showed no effect we could separate from the draws."
  - Replace "What can be said is that wording did not show an effect anywhere near the size of the order's." with: "Because the two wordings were asked on different draws, that difference cannot be told apart from the draws, and it is a difference of means, not a range of single prompts like the order's; no wording effect large enough to show through the draws was seen."
- **M3. `run_finals.py` lines 36–37.** The comment "Both winners are now interior in every dial." is false for the added part. Replace it with: "The second round was not a full grid: for the added part, 120 steps and rank 2 were not scored at rate .001."
- **M4. Section 7, after "Both were tuned on question A at twenty labels only".** Add: ", and the added part's 60 steps were the most tried at its chosen rate."
- **M5. Closing answer.** "a line on plain words would have done as well as the machine's description read at its best place" becomes: "a line on plain words would have been level with the machine's description read at its best place at sixty labels (at twenty, +.004, not settled), and ahead, in every world but not settled, of the description as a reader can run it."
- **M6. Order drawing.** The second wording's rows are labelled "draw 1" and "draw 2" but are different draws. Label them "draw 5" and "draw 6".
- **M7. Border with M45.** The page never links Meta-Learning for NLP: Cross-Lingual Transfer & Prompt Learning, and research.md records no border with it. Add to "What this page does not decide": "Learning prompts from many past tasks is Meta-Learning for NLP: Cross-Lingual Transfer & Prompt Learning."
- **M8. Section 8.** On B at sixty labels the nearest-note rule on the description scored .965, above plain words at .960. Add "(.965 at sixty)" after ".777 at twenty labels".

### What holds (checked independently)

- **Recomputation.** My own program on `runs/finals_*.json` with t(2) = 4.3027 reproduces:
  - Line 1: +.281 (+.259 to +.303).
  - Plain words against the searched line, B at 20: +.118, +.050, +.045; mean +.071 (−.030 to +.172).
  - Line 2: +.004 (−.04998 to +.059); at 60, +.0055 (−.00012 to +.011).
  - Line 3: +.113 and −.107; .840 against .833 is +.006 (−.014 to +.026), negative in world 3.
  - Averaged ties: .865, +.032 (+.016 to +.047).
  - Line 4: means as printed, 10 of 12, world 2 reversed on A, widest interval −.073 to +.112.
  - Line 6: +.205 (+.038 to +.373). Line 9: +.227 (+.193 to +.262).
  - Rule door against the trained doors: settled at A 20, A 4 and C 20. Plain words against the trained doors on B: settled. The line against the trained doors: not settled, ahead in world 2.
  - Rule door against the line on two answers: +.047 (+.021 to +.072).
  - "Neither earns its cost" holds against the cheapest rival in every cell run.
- **GPT-2 numbers.** From `prompt.json`, which matches `prompt.log`: .649, ranges .06/.23/.07/.17 (mean .133), .043, .523 against .530 (5 of 6 orders answering one word), .617, .0325, .497.
- **Other figures.** Tossed page .852/.481, .555 to .370, the by-kind figures, tuning world only, the harm marked as after the run. Untrained ranges .185–.556 and .134–.292. 27 pilot readings, .458–.565. Settings as printed. Line 7 "untested". "Not measured" cells.
- **`check_claims.py`.** 345 checks, 0 problems. A patched copy fails on altered numbers (.072, +.171, .866, +.073, .371), on "not settled" changed to "settled" in two sentences, and on a changed bound. It does not catch "Four examples hurt".
- **`exact_facts.py`.** Rerun in a scratch copy: `exact.json` and the log are byte-identical to the shipped ones.
- **45 ledger hashes.** All match the raw bytes.
- **Practices.** 2: 49, 1,080, 1.8%, about 22 times. 4: counts checked by the checker. No practice answer appears in the body, the drawing labels or the lab readouts I drove.
- **Links.** 27 lesson ids, all in the generated navigation. The Build vs. Fine-Tune vs. Prompt vs. API border is not contradicted.
- **Browser, one size per call.** Sizes: 390/32, 768/32, 1280/32 (real 32 px root) and 1280/16.
  - No overflow and no console error at any size.
  - elementFromPoint test: no label covered in any drawing or lab, all labels at least 12 px.
  - All 9 drawings were looked at at every size: legible, no line through a label.
  - Lab 2 driven through all 6 states at each size.
  - Lab 2's canvas top to readout bottom: 830 px at 390/32, 837 px at 768/32 and 1280/32, 497 px at 1280/16 (screen 844 px). The largest gap from a control to the nearest thing it changes is 349 px (lab 1).
- **CSS and JSX.** CSS braces balance (46/46). `find-jsx-comma-text` is clean. No local paths or user names in shipped files.

### Not checked

- The GPT-2 door was not rerun: it needs pretrained weights, and PyTorch belongs in the heavy queue.
- `side_checks.py` and `run_finals.py` were not rerun (PyTorch).
- Labs 1, 3 and 4 were looked at in their opening states only. I did not drive every state myself and relied on the author's `check_page.mjs` log and the lost reviewer's 390/32 log (no lab problems).
- No screen reader was used.

Evidence: `C:/Users/ronak/AppData/Local/Temp/claude/s/641851259041/scratchpad/fm/` (`recomp.py`, `mycheck.mjs`, `out/*.png`, `out/sheet-*.png`, `mut/`, `rerun/`).

## Corrections (round 1)

26 December 2026, author. Every blocking and minor item of the closure above is
fixed. Nothing was trained and no PyTorch program was run; the only numeric
work is `check_claims.py` reading the saved runs (a few processor seconds, one
thread).

### Blocking

- **B1.** Section 7's bold sentence now reads as the closure words it. The
  checker builds it only when the whole model has the higher mean in all four
  cells and no difference is settled, and fails on "neither leads the other",
  "no difference" and similar phrases anywhere on the page.
- **B2.** Section 9: "that trial was a design pilot and its files are not
  shipped". Section 4: "We first measured the opposite, that wording mattered as
  much as order." Provenance: "was run as a design pilot and not learned".
  Section 2 and the provenance pilot paragraph: see B4. The section 7 phrase "a
  small version of theirs" became "a scaled-down copy of theirs", so that no
  process word stands on the page. The checker now searches the rendered page
  and its labels for the process words and local-path words, and every shipped
  `.py`, `.md`, `.json` and `.log` file for them.
- **B3.** Section 5 and section 9 carry the closure's wording; the
  `side_checks.py` docstring and its README row say "Written and run after the
  finals; nothing in the finals was chosen or changed on its results."
- **B4.** `pilot1_seed0.json` is shipped in `runs/pilots/`. Section 2 and
  provenance: "In the two design pilots whose scores were kept, 45 readings of a
  clean machine with 4, 8 or 14 examples in its input lay between .189 and
  .565, where guessing gives .500; the files of the other pilots were not
  kept." **One change from the closure's wording:** the lowest reading is
  .1898, so ".190" as a lower bound is false unrounded; the page prints .189.
  The checker reads both files, counts 27 + 18 clean readings, builds the
  sentence and the bounds from them (bounds checked unrounded), checks that no
  other example-reading field is left out, checks that the 18 leaked-machine
  readings are all below that machine's score with no examples (so they are not
  example-reading), and fails on "108 readings", "other 81" or "overwritten".
  The provenance names the 18 leaked readings and why they are not used.
- **B5.** Kumar and others 2022 (2202.10054v1), Oren and others 2023
  (2310.17623v2) and Li and Flanigan 2024 (2312.16337v1) were each opened once
  at `https://arxiv.org/html/<id>`, 26 December 2026, 11:10 UTC. No refusal or
  bot check. The passages relied on are kept verbatim, with line numbers, in
  `sources/` beside this file (whole papers are not stored). Checking against
  them found **four wordings on the page that the papers do not support**, all
  corrected:
  - Kumar: "fine-tuning gains about 2% … loses about 7%" is now "on average 2%
    higher in distribution and 7% lower out of it than fitting the head only";
    "head first, then everything, gains about 1% and 10%" now says 1% and 10%
    better than fine-tuning, as the paper does.
  - Kumar: "about 30 examples per class" is not their wording. The reading list
    now quotes "once we have more than just 30 examples per class".
  - Oren: "no evidence of pervasive verbatim test set contamination" is not in
    the text read. The page now quotes "little evidence for pervasive
    contamination". "Cannot see paraphrased contamination" becomes "tests
    verbatim contamination only, and cannot rule out partial forms such as a
    model that read a benchmark's sources" (their section 6).
  - Li and Flanigan: "of 51 later pairs … one did [beat the baseline]" is now
    "one showed a significant gain over that baseline" ("only 1 out of 51",
    statistically significant).
  Confirmed as written: Kumar's training sets of 20K upwards and its two
  conditions; Oren's exchangeability requirement; Li and Flanigan's 192 pairs,
  Mann-Whitney at 99%, and high recall with low precision. Kumar's three
  averages, dropped as table figures, turned out to stand in running text as
  well. The page and the provenance now say so, and they stay dropped. The
  claim ledger (`research.md` section 17) records the origin and date of every
  local copy: L1, the closure check's copies of Kornblith, LoRA, Lu, SetFit,
  T-Few and Zhao (arXiv PDF text, 15:33–15:35 IST, fetch method not recorded)
  and the GPT-3 copy from the in-context learning work (07:11 IST), all outside
  the repository; L2, the three new copies. The checker confirms each quoted
  figure in the `sources/` files and fails if an uncorrected wording comes back.
- **B6.** The T-Few conditions cell now reads "T0 with 11 billion weights (the
  recipe was designed on T0-3B); RAFT gives 50 labelled examples per task, the
  other held-out tasks 20 to 70", rechecked in the local `tfew.txt` (sections
  3.1, 4, 4.3). The ledger row is corrected and the checker fails on the old
  cell.

### Minor

- **M1.** "with an interval of −.0001 to +.011, well above the −.05 margin",
  printed from the raw lower end (−.00012) at four decimals.
- **M2.** The new heading and sentence, both checked; the old comparison
  phrases fail the checker.
- **M3.** `run_finals.py` comment replaced as worded.
- **M4.** Added. The checker confirms 60 is the largest step count scored at
  rate .001.
- **M5.** The closing answer now reads as the closure words it, with +.004
  built from the runs. The checker requires the line on plain words to lead the
  searched line in every world, unsettled.
- **M6.** The second wording's rows are labelled draw 5 and draw 6 (seen in the
  390/32 screenshot).
- **M7.** Added. The catalogue title is "Meta-Learning for NLP (Cross-Lingual
  Transfer, Prompt Learning)", so the page uses that title, not the closure's
  paraphrase. Linked to `meta-learning-for-nlp-cross-lingual-transfer-prompt-learning`,
  which is in the generated navigation and published.
- **M8.** "(.965 at sixty)" added. The checker confirms the nearest note on the
  description has the highest mean of all arms at both twenty and sixty labels,
  so "the highest of all" holds for both.

### Checks after the corrections

- `python -B check_claims.py`: **589 checks, 0 problems** on the text rendered
  at 1280/16 (the `rendered-*` files are refreshed). Altered copies of the
  rendered page fail it:
  - "Four examples hurt.": 2 problems.
  - B1's old wording: 2 problems.
  - the old ".000 to" interval: 1 problem.
  - "108 readings": 2 problems.
  - the old T-Few cell: 2 problems.
- Build `dist-fmfewshot` on port 7711. `check_page.mjs`, one size per call
  through the shared queue, no problem and no console error at any size:

| Width / root | Column | Drawing label | Tallest drawing-to-sentence (rule / labels / place / answer page), screen 844 |
| --- | --- | --- | --- |
| 390 / 32 | 350 | 14.77 px | 804 / 830 / 681 / 796 |
| 768 / 32 | 691 | 24 px | 752 / 837 / 713 / 720 |
| 1280 / 16 | — | — | 377 / 497 / 376 / 420 |

- `npm run check:content`: passed.
- Server stopped by its pid, port 7711 free, `dist-fmfewshot` and the old
  `dist-review-fmfewshot` deleted. `ledger-row-proposal.json` regenerated (46
  files, now including `runs/pilots/pilot1_seed0.json`).

## Closure recheck (round 2)

26 December 2026, independent closure reviewer. The recheck scope applies. Build `dist-review-fmfewshot` on port 7723 started 17:32:57. Every topic source is older than that: the latest are `ledger-row-proposal.json` (17:07) and `check_claims.py` (17:00). Processor time used: under 0.1 minute through small.sh.

**Verdict: ACCEPTED.** All six blocking items and all eight minors are closed. I found no regression. Two new minors are listed below; neither appears on the page.

### Round 1 items

- **B1.** Section 7 now reads "neither is settled ahead of the other, although the whole model has the higher mean in every cell". "Neither leads the other" and "no difference" appear nowhere on the page.
- **B2.** The process words named in round 1 are gone from the rendered page, the drawing labels, `data-provenance.md` and every shipped `.py`, `.md`, `.json` and `.log` file. I searched for review, reviewer, coordinator, version, first author, design record, and the longer list in the addendum.
  - "a scaled-down copy of theirs" is plain wording and not a process word.
  - "frozen" occurs only for frozen weights, which is the subject itself.
  - "design pilot" stays, as round 1 proposed.
- **B3.** Section 5 carries "Replaying the same draws after the finals". Section 9 carries "scored after the finals against the same tossed answers". The `side_checks.py` docstring and its README row both say "Written and run after the finals".
- **B4.** The shipped `runs/pilots/pilot1_seed0.json` is byte-identical to the design-pilot file in the scratch folder.
  - Recomputed from the two kept files: 27 readings in `reads_examples_pilot.json` (.4583 to .5648) and 18 clean readings in `pilot1_seed0.json` (.1898 to .5046). That makes 45, from .1898 to .5648.
  - The 18 leaked-machine readings (.500 to .8194) all lie below that machine's no-example score of .8935.
  - My judgement on ".189": .1898 rounds to .190, but ".190" as a lower bound is false unrounded. ".189 and .565" are both true bounds, so the author's departure is correct.
  - "108", "other 81" and "overwritten" are gone from the page and from provenance.
- **B5.** I opened each paper once at arxiv.org/html. None refused or showed a bot check.
  - Kumar 2202.10054v1: "on average 2% higher accuracy ID but 7% lower accuracy OOD than linear probing", "1% better ID, 10% better OOD than full fine-tuning", "once we have more than just 30 examples per class", "from 20K examples to over a million" and the two conditions are all present.
  - Oren 2310.17623v2: "find little evidence for pervasive contamination" (abstract), the exchangeability sentence, and the verbatim-only limit with "cannot rule out … partial contamination" (limitations) are all present.
  - Li & Flanigan 2312.16337v1: 192 combinations, 99% by Mann-Whitney U, "only 1 out of 51" with a statistically significant improvement, and "high recall, but low precision" are all present.
  - The page's four corrected wordings match.
  - The three passages kept in `sources/` match the papers.
  - Ledger rows L1 and L2 (research.md section 17) state where each copy came from and when it was made.
  - The page's Kumar row prints the running-text averages (2%/7%, 1%/10%). The dropped "three averages" are the 66.2/59.3/68.9 table figures. Page, provenance and ledger agree on this.
- **B6.** The T-Few conditions cell is on the page as worded in round 1. I rechecked it against `tfew.txt`:
  - line 469: the recipe was designed on T0-3B and then applied to T0 with 11 billion weights;
  - section 4.3: RAFT has "only 50 training examples";
  - line 242: "varies from 20 to 70".
- **M1.** "−.0001 to +.011" is on the page.
- **M2.** The new heading and the replacement sentence are on the page.
- **M3.** The `run_finals.py` comment is replaced.
- **M4.** The added sentence is on the page.
- **M5.** The closing answer on the live page reads as worded: "would have been level with the machine's description read at its best place at sixty labels (at twenty, +.004, not settled), and ahead, in every world but not settled, of the description as a reader can run it".
- **M6.** At 390/32, 768/32 and 1280/16 I looked at the order drawing: the second wording's rows read "draw 5" and "draw 6".
- **M7.** The page has "Learning prompts from many past tasks is Meta-Learning for NLP (Cross-Lingual Transfer, Prompt Learning)". The link goes to `meta-learning-for-nlp-cross-lingual-transfer-prompt-learning`, whose catalogue title in `navigation.js` is exactly that.
- **M8.** Recomputed from `finals_1..3.json`. The nearest note on the description has the highest mean of every arm on B:
  - at 20 labels: .7766, against plain words .7431 and the tool's word .7387;
  - at 60 labels: .9648, against plain words .9601.
  - "the highest of all" therefore holds at both label counts.

### Regressions

- **`check_claims.py`.** The shipped checker gives 589 checks and 0 problems. A scratch copy with only ROOT pinned also passes. I injected faults into that copy, and it fails on each:
  - ".189" changed to ".190": 2 problems.
  - "more than just 30" removed from the Kumar source: 1 problem.
  - B1's old wording plus Li & Flanigan's old "one beat": 3 problems.
  - With the files restored it passes again.
- **The checked text matches the live page.** The shipped `rendered-page.txt` agrees word for word with the live page's text. The only differences are lab states I drove myself, closed hints and drawing text.
- **Ledger.** All 46 hashes match the raw bytes. Every shipped file is hashed.
- **Local paths and user names.** None in any shipped file, `.pt` files included.
- **CSS.** Braces balance, 46/46.
- **Browser, one size per call through the queue.** Sizes run: 390/32, 1280/16 and 768/32.
  - Overflow is 0 at every size.
  - The elementFromPoint test is clean at every size: no covered label, no label under 12 px, no label outside its drawing.
  - I looked at all 9 drawings at 390/32 and 1280/16: legible and styled at the normal font size.
  - All four labs were driven through every choice button and every slider at both ends, with elementFromPoint run after each state. Nothing was covered.
  - The largest gap from a control to what it changes: 317 px at 390/32, 337 px at 768/32 and 168 px at 1280/16, against a 844 px screen.
  - A separate 390/32 check found every lab readout inside its lab box, 56 px clear of the next element. An element screenshot had suggested clipping; it was a screenshot artifact.
  - No console error at 390/32 or 1280/16. The one 768/32 entry, `ERR_NETWORK_CHANGED`, came from the network drop during the run; every drawing and lab rendered.

### Minor (new; neither appears on the page)

- **m1. research.md, section 17, Oren row.** The row says the earlier wording "is not in the text read". In my single opening of 2310.17623v2, section 4.3 has "we do not find evidence of pervasive verbatim test set contamination". The page's present quote is correct; only the ledger's reason is wrong. Replace "(the page had "no evidence of pervasive verbatim test set contamination", which is not in the text read; corrected)" with: "(the page had "no evidence of pervasive verbatim test set contamination", close to but not the words of section 4.3, "we do not find evidence of pervasive verbatim test set contamination"; the abstract's phrase is quoted instead)". The same reason stands in the B5 paragraph of "Corrections (round 1)". The coordinator may add a note there; this record is not edited.
- **m2. Section 10, Li and Flanigan row (optional).** "with no extractable examples" is a paraphrase of the paper's "no extracted task examples". Plainer: "of 51 later pairs from which no task examples could be extracted, one showed a significant gain over that baseline".

### Not checked

- No program that loads PyTorch or GPT-2 weights was rerun.
- No screen reader was used.
- At 1280/32 I relied on round 1; this round ran 390/32, 768/32 and 1280/16.

Evidence: `C:/Users/ronak/AppData/Local/Temp/claude/s/641851259041/scratchpad/fm2/` (`check2.mjs`, `ovf.mjs`, `*.log`, `out/`, `cc/` with the fault-injected checker copy).

## After recheck (editor)
Applied the recheck minor(s) by exact replacement; check_claims.py rerun and passing. Accepted.
