# Meta-Learning for Drug Discovery & Molecular Properties: review record

## Author record

Stage 2, 26 December 2026. Author record, not an independent review. The design, the design review and the frozen plan are in `research.md` of this folder.

**Scope.** Row M46: assays as tasks; a split by frame inside the new task, measured against a random split; the fingerprint and its simple rivals; cliffs; units. One made-up world (the fly box). Nothing chemical was simulated; the page says so directly under the opening. Section 9 quotes model accuracy on one benchmark with its conditions and is on the first-pass route. No real compound, target, dose or procedure appears.

**Files.** Page `src/learn/data/topics/molecule-meta.jsx`; drawings and labs `src/learn/components/lesson-labs/molecule-meta-reading-flow/` (`MmoFigures.jsx`, `MmoShared.jsx`, `mmo-reader.css`; the last two are copies of the Meta-Train / Meta-Test Split primitives under their own names, no shared file was changed); generated data `src/learn/data/molecule-meta-results.js` and `molecule-meta-page-data.js`; programs and saved outputs `public/learn-code/molecule-meta/`; raw scores of every world `raw/final/` and of every tuning run `raw/tuning/` in this folder. Manifest line added with `manifest-add.py`.

**Experiment.** Frozen plan written into `research.md` before world 4601 was drawn. Ten main worlds (4601 to 4610), five each of unrelated waters, far cliffs and shared average only, 30 exam waters each; sizes 8 and 32 and 10 or 30 past waters on worlds 4601 to 4605; support dial on 4601 to 4603; units on 4601 to 4603. No cut was needed. Medians over worlds; 95% t intervals of paired differences.

**The thirteen frozen lines** (`public/learn-code/molecule-meta/make_results.stdout.txt`): twelve passed, **line 8 failed** and is reported as failed in section 7 with the expectation stated. What is said in its place (fingerprint rules miss far cliffs by more; the network on the parts list does not) is marked on the page as seen after the runs and is not in the opening or the answer.

**Main results as printed** (16 readings, 24 exam flies, with / without siblings; a shuffled list is expected to score +.062): line .348 / .172; directions plus fingerprint .392 / .294; similar past waters .359 / .307; past average with readings unused .184; network on the parts list .405 / .324. Best book rule minus best plain rule +.060 [.037, .083] with siblings, +.117 [.092, .143] without, growth +.057 [.024, .090]. Similar past waters minus directions plus fingerprint -.034 [-.050, -.019] with siblings, +.007 [-.018, +.032] without. Network on parts minus directions plus fingerprint +.001 [-.023, +.026] and +.028 [.004, .052].

**Where the simple rivals stand on the page.** Shuffled list: every table and drawing with a score. Past average with readings unused and the look-up of similar past waters: opening (look-up), sections 6, 9 and 10, closing table, readiness line. Both halves of line 4 (directions lead with siblings, tie without) are in the opening, section 6, the answer, the closing table and the readiness line.

**Checks run.**
- `python -B public/learn-code/molecule-meta/test_flies.py`: all tests passed (`test_flies.stdout.txt`).
- `python -B check_claims.py` (this folder): all checks passed. It runs `make_results.py` into a temporary folder and compares with the shipped module and the saved output, recomputes medians and one interval by other code, checks every registered sentence against unrounded values, and recomputes the fixed numbers of worked examples and practice. `--selftest` changes one raw number in a temporary copy and the check fails, as it must. It writes nothing into the repository.
- Every practice solution was computed (practice 1, 2 in `check_claims.py`; practice 4 by `one_body.py`, output saved). Practice 3 and 5 are answers in words.
- Build: `node scripts/build-one-lesson.mjs dist-moleculemeta 7689 meta-learning-for-drug-discovery-molecular-properties`, built in 17.6 s, no console error on load.
- Browser checks with `check_page.mjs` (this folder), one size per call: see the list at the end of this record.

**Computing.** 337 s in stage 1; stage 2 about 1,350 processor seconds of 1,800 (sum of `cpu_seconds` in `raw/`, plus 13 s of runs without a file), 134 s of it for a full-batch network trainer that was replaced before any comparison was read. The 1,440 s line was not passed.

**Sources.** As in the claim ledger of `research.md`. Not opened and not quoted: the FS-Mol paper (OpenReview browser check), five papers at pubs.acs.org (403), one at nature.com (503). Every FS-Mol statement on the page is marked as Schimunek and colleagues' description; the table was read from the rendered arXiv page.

**Known limits, said on the page.** The truth of the main world is a line in the fingerprint and waters come in three kinds: "learned directions" is the generator's own form. The network rows rest on one start per world; three starts on one tuning world differed by up to .03. The lab on siblings shows means of three worlds. The library route (RDKit) was not run here.

## Author record, resumed after the app restart (26 December 2026, evening)

The author who wrote the page was lost in the restart after the finals and the browser checks at 390 px; this part is by the author who took over. Rulings applied: the coordinator's M46 section of `resume-rulings.md` and META round 39.

**Runs.** The sizes and past-waters runs on worlds 4604 and 4605 had finished (`raw/final/main_460[45]_K{8,32}_n100.json`, `_K16_n{10,30}.json`, all parse). Processor seconds summed first: 1,336.0 s in the 71 result files of `raw/` plus 13 s without a file, so 1,349 s of 1,800; the 1,440 s line was not passed. Nothing was run again and nothing new was trained.

**Page changes against the rulings.**
- Opening names the fourth simple rival: past average with readings unused, behind the line with siblings (-.138 [-.181, -.095]) and level without (+.023 [-.011, +.056]). Readiness line names it too. The bold sentence under the opening now begins "Nothing chemical was simulated".
- Section 6: the paragraph "The highest medians in all our tables belong to a small network" was false (network on the fingerprint has the higher median without siblings, .337 against .324) and led by medians; replaced by "Whether it leads is read from paired differences": tie with siblings (+.001 [-.023, +.026]), lead without (+.028 [.004, .052]) over directions plus fingerprint, lead over the look-up not secured without (+.021 [-.003, +.046]); one start per world and 9,600 past readings said there and in section 10's answer (C9).
- "With ten past waters the book rules already lead the line" rested on medians only; now "the medians lie above", no paired interval computed. The 10 and 30 past-waters network rows marked as medians of five worlds with no interval.
- The shuffled list added as first row to the four-worlds table and the sizes table (every score beside the shuffled score).
- Section 3 states the two world changes made on tuning worlds, with the first form's numbers; the change lowered nearest (.375 to .341) and the line (.390 to .373) a little in that trial, which `data-provenance.md` had called "no simple rival was weakened": both corrected. The two pilot logs were copied into `raw/pilots/` and `check_claims.py` recomputes the printed numbers from them.
- Readiness: "the plain rules had looked twice as good as they were" contradicted section 5 (neither split is "the right one"); now "scored about twice as high when siblings were among the readings".
- Process words removed from shipped files: "version" (page twice, provenance), "design review", "Stage 2", and the docs path containing a process word in the programs' README.
- Figures: four SVG labels ran outside their figure at 390 px (fingerprint, similarity, two in the cliff lab); shortened and moved to the left edge. The pull-to-the-average equation scrolled at 390 px; now two aligned lines.

**Checks after the changes.** `check_claims.py`: all checks passed (registered sentences updated: three new, one removed, two reworded; one new check on the pilot numbers). `--selftest`: 2 checks failed on the changed copy, as they must. `test_flies.py`: all tests passed. Build `node scripts/build-one-lesson.mjs dist-moleculemeta 7689 ...`: 16.7 s, 481 MB. `npm run check:content`: passed. All 22 lesson links exist in `navigation.js`.

**Browser checks** (`check_page.mjs`, one size per call through `browser.sh`, own output folder per size; the earlier 1280 and 768-32 runs had crashed because two runs shared one browser profile). Every lab control at both ends, keyboard slider and choice, no console error, no "undefined/NaN" in the text, in every run.
- 390 px, 16 px type: nothing flagged.
- 390 px, 32 px type: only that the book lab (972 to 1,025 px) and the cliff lab (876 to 982 px) are taller than an 844 px screen, so the result line sits below the fold while a control is touched. Not fixed; a limit at 32 px type on a phone.
- 768 px, 16 px type: nothing flagged.
- 768 px, 32 px type: first run flagged the axis titles of the five score drawings and both score labs as running below the drawing (descenders at large type); each drawing got 6 units more height, rebuilt, re-run: only the two tall labs (937 and 857 px) remain.
- 1280 px, 16 px type: nothing flagged; page text scanned: no process words, no "above guessing", opening and the "Nothing chemical" sentence render.
- 1280 px, 32 px type: only the two tall labs (937, 857 px).
- The 390 px runs were made before the 6-unit height change, which only adds room under the axis titles.
Server (pid 36248) stopped by pid, port 7689 free, `dist-moleculemeta` deleted. `ledger-row-proposal.json` written by `make_ledger_row.py` (20 files hashed) after the last change.

**Shared files that should change (not edited by me).** `sm-terms.md`: nothing beyond round 39. Meta-Train / Meta-Test Split could link here in one sentence (its owner's decision). Data Curation & Deduplication is linked for Jaccard and the Bloom filter; no change asked.

## Closure (round 1)

Independent closure review, 26 December 2026. Review copy on port 7726 (build started 17:37:41); every topic source is older than the build start (newest: `ledger-row-proposal.json` 17:35, `MmoFigures.jsx` 16:50). Verdict: **NOT ACCEPTED: five blocking items, nine minors.**

### Blocking

- **B1. The look-up in its best form is not named (section 6, opening, answer, readiness).** Similar past waters plus fingerprint minus directions plus fingerprint: +.011 [+.001, +.021] with siblings, +.006 [-.017, +.030] without (recomputed from `raw/final`). It is the book rule chosen in 6 of 10 worlds with siblings. The frozen plan (C2) puts it in the opening, section 6, the answer and the readiness line "as the finals decide". Section 6 prints the two intervals but gives no verdict. Opening, answer and readiness say only that the directions lead the bare look-up. Keep line 4's sentences, and add:
  - section 6, after "…the differences are {…} and {…}.": "So the look-up given the same fingerprint leads directions plus fingerprint with siblings, by a small margin that the interval secures, and is tied with them without. Compared in the same form, the look-up is not behind."
  - opening, after "…level with it in the second.": "Given the same fingerprint as the program, the look-up is a little ahead of it in the first test and level with it in the second."
  - answer, after "…the two are tied ({…}).": "Given the fingerprint too, the look-up leads directions plus fingerprint with siblings ({ci(D['similar+fp minus directions+fp, with'])}) and is tied with them without."
  - readiness: "with siblings the learned directions led a bare look-up of similar past waters and trailed the look-up given the same fingerprint; without siblings these were tied, and a small network on the parts list led the directions;"
  - Register these sentences in `check_claims.py`.
- **B2. The book lab shows no shuffled-list score** (ruling: every score beside the shuffled list's). Add the dashed floor tick on every row and a key entry "shuffled list: +0.0x" for the chosen book. For main100 use `results.floors.all.mean`, for the three control worlds `results.controls[key].floors.all.mean`, and for 10 and 30 past waters the expectation over worlds 4601 to 4605. Add "A shuffled list: +0.0x." to the readout.
- **B3. The 10-past-waters sentence is false for one book rule** (section 6, after the book lab). The past average with readings unused has a median of .142, against the line's .167. Replace with: "With ten past waters the medians of the book rules that read the sixteen readings already lie above the line’s without siblings; the past average with the readings unused does not (.14 against .17). No paired interval was computed for this dial, so read it as a direction, not a settled lead." Update the checker condition to cover pull, learned directions and both look-ups.
- **B4. The published-table caption names the wrong rows** (section 9). I read Schimunek et al. Table 1 from a page image (arxiv.org/html/2305.09481, 26 Dec). Similarity Search carries no "a" mark. The marked rows the page uses are GNN-ST, Random Forest, GNN-MT, GNN-MAML and ProtoNet (MAT is also marked). Replace "the first five and the prototypical network are marked in that table as taken from Stanley and colleagues" with "the rows GNN-ST, Random Forest, GNN-MT, GNN-MAML and ProtoNet are marked in that table as taken from Stanley and colleagues".
- **B5. Practice 5 leaks.** Its solution (shared frames, the shuffled score for the list length, settings chosen on separate tasks, the rows "rule that ignores the support set" and "look-up of similar tasks") is the section 10 checklist printed just above it. Replace it with a task whose answer is not on the page. For example: a table of 157 tasks with 32 scored molecules each, half of them active, scored as above a random classifier, reports method X +0.07 and method Y +0.09. (a) What does a list in random order score? (+0.05 by the page's formula for n = 32, w = 16; run it before printing). (b) Which row would show whether either method uses its support set, and which change of test would show how they do on new frames?

### Minors (exact text)

1. Unrelated waters: "Both intervals include 0, the second only just" → "Both intervals include 0, both only just". With siblings [-.001, +.018] is the nearer one.
2. Section 9: "and, in the world where waters share only an average, level with directions plus fingerprint" → "and, in the world where waters share only an average, level with directions plus fingerprint, also without siblings".
3. Answer: "and with a book of ten waters it fell behind" → "and with a book of ten waters its median fell behind (five worlds, no interval computed)". Deeper part: "with a thin book the learned description is behind the hand-made one, and with siblings behind the line" → "with a thin book the medians put the learned description behind the hand-made one, and with siblings behind the line".
4. Terms used before they are taught: section 3's world-change paragraph and the sibling lab (section 5) use "directions plus fingerprint", "similar past waters", "the line" and "nearest-flies rule" before sections 4 and 6 define them. Before `<SiblingLab />`, add: "The two diamond rows are rules that also studied the book of past waters; section 6 explains them." In section 3, after "the line from .390 to .373", add "(rules explained in sections 4 and 6)".
5. Process word "freeze": page "and then frozen" → "and then kept fixed". In data-provenance.md, "Frozen:" (twice) → "Fixed:" and "trunk frozen" → "trunk fixed".
6. Cliff lab title "One bead, a factor of a hundred": the six pairs' readings differ by factors of 10, 19, 57, 68, 89 and 57 in minutes (pair 2: 25 minutes against about 4 hours). Retitle it "One bead, a large jump". After the lab, add: "In these six pairs the readings differ by a factor of 10 to 90 in minutes: the changed bead brings its own value and each reading its noise; the cliff rule alone is a factor of 100."
7. The book lab readout "Best here" goes by median. In the default state it names similar past waters (.307 against .294), which the text calls tied. Use "Highest median here".
8. World change (section 3): add "Without siblings the nearest-flies rule rose slightly (.244 to .252) and the line fell (.295 to .281); with siblings the lead of directions plus fingerprint over the line grew from .063 to .086. The first form was not run on the final worlds." (recomputed from `raw/pilots/`). `research.md` section 3 still says "The change did not weaken a simple rival": add a dated correction line there.
9. Drawings: in the fly drawing, "tail" floats below and to the right of the tail bead at every width; put it beside bead 1 (y ≈ 29). In the sibling lab at 1280/32, the tick numbers' boxes touch the axis title (base+14 / base+25): give the title 3 more units, as was done for the score drawings.

### What holds (checked by me)

- My own program (`recompute.py`, reads only `raw/`, scipy t quantiles) reproduces every median, every paired interval, the line 2 and line 3 picks and gains (+.060 [.037, .083], +.117 [.092, .143], growth +.057 [.024, .090]), both halves of line 4 (-.034 [-.050, -.019]; +.007 [-.018, +.032]), and the network on parts (+.001 [-.023, +.026], +.028 [.004, .052], against the look-up +.021 [-.003, +.046]).
- Also reproduced: the past average with readings unused (-.138 [-.181, -.095] with siblings; +.023 [-.011, +.056] without), the controls, line 8 (-.213 and -.211; far-cliff misses 1.45/1.02, 1.19/.78, .75/.74), and the sizes and past-waters medians.
- Line 8 is printed as failed. What replaced it is marked as seen afterwards and is absent from the opening and the answer. One training run per world and 9,600 past readings are stated. "The medians lie above" is used for the 10-past dial (apart from B3).
- Every page table and drawing with a score shows the shuffled list, except the book lab (B2).
- World change: .375→.341 and .390→.373 recomputed from `raw/pilots/`. `data-provenance.md` now says the change lowered them.
- List ends: line, smooth and pull hit their low end in 3/3+3/6 of 20 choices. The final choosing curves are flat there (≤ .0005 for line and smooth, ≤ .0022 for pull), not climbing. The network ridge is inside its list in 20/20 choices. The only climbing end is the arm "nearest by learned directions" (k = 16, r = 32; +.018 to +.026), which is not on the page.
- Processor time: 1,336.0 s in 71 result files, plus 13 s, = 1,349 of 1,800.
- `check_claims.py` passes and writes nothing to the repository. `--selftest` fails 2 checks. A mirror copy with two page sentences changed failed on both sentences.
- Ledger: all 20 SHA-256 hashes match, and no shipped program file is missing from it.
- Reruns: `test_flies.py` and `one_body.py` stdout identical; `units.py 4601` identical apart from the processor-seconds line.
- Sources, each opened once at its venue:
  - Schimunek: section 5.1 and Table 1 (page image).
  - Yang v5: p. 4 and p. 18, from the arXiv PDF.
  - Dablander: abstract.
  - Formont: section 5 sentence, and section 4.1 for FS-Mol.
  - Kalliokoski: the three quotes.
  - ChEMBL FAQ: both quotes.
  - RDKit 2026.09.3: ECFP phrase, 2048, "Murcko-type".
  - FS-Mol README: baselines; archived 21 Oct 2026.
  - Every quoted figure agrees, except the caption mark in B4.
- The page stays on model accuracy: "Nothing chemical was simulated" stands under the opening, a ranking is said only to choose what to measure next, and nothing operational appears.
- No local paths or user names in shipped files or in `raw/`.
- Practices 1, 2 and 4 recomputed; no leaks in body, labels, outputs or aria labels, apart from B5.
- Browser, one size per call through `browser.sh`, real 32 px root (`pagecheck.mjs`): 390, 768 and 1280 at 32 px, and 1280 at 16 px.
  - All 34 lab states reached: sibling 4, book 12, cliff 18.
  - No page overflow; only the shared code blocks scroll sideways.
  - Labels are at least 14.8 px at 390/32. No label is outside its drawing, overlapped (apart from minor 9), crossed by a stroke, or covered (elementFromPoint).
  - No undefined/NaN, no console errors.
  - I looked at the figures and labs at every size.
- Control distance: largest gap 605 of 844 at 390/32, 797 of 1024 at 768/32, 756 of 900 at 1280/32, 423 at 1280/16. The two tall labs (book and cliff, 1,049 to 1,156 px at 390/32 including key and controls) are within the gap rule.

### Not checked

- The FS-Mol paper itself (refused earlier; not retried).
- The section 9 sentence "A task is one assay": not found in what I read.
- Builds and full-site checks.
- The library-route code: not run (no RDKit).

Evidence: `<scratchpad>/closure/molmeta/` (recompute.out, claims.out, selftest.out, mutant.out, w390-32/, w768-32/, w1280-32/, w1280-16/).

## Corrections (round 1)

Author, 26 December 2026. Every item of "Closure (round 1)" applied as worded. Numbers on the page come from the data modules; nothing new was run except the practice arithmetic.

**Blocking.**
- B1. The four sentences were added as given: opening, section 6 (after the two intervals of the look-up given the fingerprint), answer (with `ci(D['similar+fp minus directions+fp, with'])`) and readiness. Line 4's two halves stay. All are registered in `check_claims.py`: similar+fp minus directions+fp with siblings has its interval above 0 and a mean below .03; without siblings the interval holds 0. The old readiness registration was removed.
- B2. Book lab: dashed shuffled-list tick on every row, a key entry "shuffled list: +0.0x" and "A shuffled list: +0.0x." in the readout.
  - Floor for the main book: `results.floors.all.mean`.
  - Floor for the three control worlds: `results.controls[key].floors.all.mean`.
  - Floor for 10 and 30 past waters: the mean of `floors.all.worlds` over 4601 to 4605. These books keep the exams of those worlds.
- B3. The ten-past-waters sentence was replaced as given; .14 and .17 are computed from `results.past['10']`. The checker now requires pull, learned directions, directions plus fingerprint and both look-ups to lie above the line, and the past average with the readings unused to lie below it.
- B4. The section 9 caption now names GNN-ST, Random Forest, GNN-MT, GNN-MAML and ProtoNet as the marked rows.
- B5. Practice 5 was replaced with the 157 tasks / 32 molecules / 16 active / X +0.07, Y +0.09 task.
  - (a) asks for three decimals. `flies.shuffled_expectation(32, 16)` = 0.04933 was run through `small.sh`, under 1 s.
  - Three decimals because the page prints the shuffled list for 24-fly exams as "+0.05" in the sizes table; the answer "+0.049" stands only in the solution. The checker confirms it occurs once and nowhere before practice 5.
  - (b) answers with the row of a rule that ignores the support set and a split by frame inside each task. That is the closure review's own proposal, which partly overlaps the checklist.

**Minors.**
1. "both only just" (checker: both lower ends within .02 of 0).
2. "…, also without siblings" in section 9.
3. "its median fell behind (five worlds, no interval computed)" in the answer; "the medians put the learned description behind" in the deeper part.
4. The sentence about the diamond rows was added before the sibling lab, and "(rules explained in sections 4 and 6)" in section 3.
5. "kept fixed" on the page. In data-provenance.md, "Fixed:" twice and "trunk fixed". Two program comments (arms.py, run_world.py) said "frozen" as well; changed to "fixed", with no change to the code.
6. Lab title "One bead, a large jump"; the sentence after the lab was added as given. The checker computes the six factors from the page data (19.2, 9.9, 57.3, 67.8, 89.4, 56.8) and checks that "10 to 90" holds.
7. "Highest median here".
8. The section 3 sentence was added as given. The checker recomputes .244 to .252, .295 to .281 and .063 to .086 from `raw/pilots/`. A dated correction line was added under section 3 of research.md.
9. Fly drawing: "tail" now sits beside bead 1 (y = 29). Sibling lab: axis title 3 units lower and the drawing 3 units taller.

**Not changed.** "A task is one assay" (section 9, flagged as not found by the closure review, not a listed item) stays as written.

**Checks.**
- `check_claims.py`: all checks passed. `--selftest`: 2 checks failed on the changed copy, as they must. `test_flies.py`: all tests passed.
- `dist-review-molmeta` deleted first. Build on 7689: 16.5 s, 481 MB. `npm run check:content`: passed.
- Browser, one call at a time through `browser.sh`:
  - 390/32: nothing new. Only the two tall labs: book 1,087 px with the extra key line, cliff up to 982 px. The book-lab readout shows the shuffled list in all states, and the fly drawing has "tail" beside the bead.
  - 1280/32: only the two tall labs (book 990 px, cliff 857 px). The sibling lab's tick numbers stand clear of the axis title (looked at).
  - No console errors and no undefined/NaN at either size.
- Server pid 60672 stopped by pid, port 7689 free, `dist-moleculemeta` deleted. `ledger-row-proposal.json` regenerated (20 files). Old screenshot folders and browser profiles removed from the scratchpad.

## Closure recheck (round 2)

Independent closure reviewer, 26 December 2026. Review copy on port 7726, build started 18:54:11; every topic source is older (newest: `ledger-row-proposal.json` 18:52, `molecule-meta.jsx` 18:33, `MmoFigures.jsx` 18:31). Verdict: **ACCEPT.** One minor remains; it does not block.

**Round 1 blocking items: all closed.**
- **B1.** All four sentences stand: opening, section 6, answer and readiness. Their verdicts match the intervals I recomputed in round 1:
  - similar past waters plus fingerprint minus directions plus fingerprint: +.011 [+.001, +.021] with siblings, a lead;
  - without siblings: +.006 [-.017, +.030], a tie.
  - Line 4's two halves are kept everywhere.
- **B2.** The book lab shows a dashed shuffled-list tick on every row, a key entry and "A shuffled list: +0.06" in the readout, in all 12 states (390/32).
  - For 10 and 30 past waters the author used the mean of the per-world floors of 4601 to 4605. I accept this: those books keep the exams of those worlds, and the expected shuffled score depends only on the exam.
- **B3.** The new sentence holds. Medians without siblings at 10 past waters:
  - past average with readings unused .142 against the line's .167 (printed .14 / .17);
  - pull .206, learned directions .222, directions plus fingerprint .240, similar past waters .245 and similar past waters plus fingerprint .254 all lie above the line.
- **B4.** The caption now names GNN-ST, Random Forest, GNN-MT, GNN-MAML and ProtoNet. This matches the Table 1 page image I read in round 1.
- **B5.** The new practice 5 does not leak, in my judgement.
  - (a): +0.049 (n = 32, w = 16 in the section 2 formula; I computed 0.04933) occurs once, in the solution. The page prints the 24-fly shuffled list only as +0.05/+0.06. X and Y stand +0.021 and +0.041 above it, as the solution says.
  - (b) overlaps the section 10 checklist in topic only. The checklist names the rival and the frame question. The practice asks which row would show whether a method uses its support set, and how to test new frames. That is an application, not a copy.

**Minors 1 to 9: all applied as worded.**
- Checked in the source: "both only just"; "also without siblings"; both median wordings; the diamond-rows sentence; "(rules explained in sections 4 and 6)"; "kept fixed".
- No "frozen" or "freeze" remains on the page, in `data-provenance.md` or in the programs.
- Cliff lab: title "One bead, a large jump" and the sentence after the lab. The factors are 9.9 to 89.4, and "10 to 90" holds.
- Book lab: "Highest median here".
- World change: the section 3 sentences, with the numbers from `raw/pilots/` that I recomputed in round 1, and the dated correction in `research.md`.
- Fly drawing: "tail" now sits beside the tail bead (looked at, 390/32).
- Sibling lab at 1280/32: not re-measured. Only one browser size was allowed this round, so the author's 1280/32 look stands.

**Remaining minor: the unsupported sentence "A task is one assay" (section 9).**
- No source I read states it. I checked Schimunek et al. at arxiv.org/html/2305.09481 again: it links tasks to targets only ("per task – i.e., drug target –", about ChEMBL models), and it does not say FS-Mol tasks are assays.
- The FS-Mol README does not define a task either. It shows only that every data point carries an "Assay_ID".
- Replace "A task is one assay." with: "In the benchmark's repository every data point carries the identifier of the ChEMBL assay it comes from (its field “Assay_ID”), so a task here plays the part of one outing."

**Checks.**
- `check_claims.py`: 137 checks, all passed. `--selftest`: 2 checks failed, as they must.
- On a mirror copy I changed two new sentences ("a little ahead" → "a little behind"; "does not (" → "does too ("). The checker failed on both.
- Ledger: 20 SHA-256 hashes, all match.
- Browser, one call at 390/32 through `browser.sh` (`pagecheck.mjs`):
  - all 34 lab states reached;
  - no page overflow (only the shared code block scrolls);
  - labels at least 14.8 px;
  - no label outside its drawing, overlapped, crossed by a stroke or covered (elementFromPoint);
  - no undefined/NaN and no console errors;
  - largest control gap 637 of 844.
- Processor time: about 40 s.

Evidence: `<scratchpad>/closure/molmeta/` (claims2.out, self2.out, mutant2.out, r2-390-32/).

## After round 2 (editor)
Section 9: "A task is one assay." replaced with the recheck's exact sentence. check_claims.py rerun: all checks passed. Accepted.
