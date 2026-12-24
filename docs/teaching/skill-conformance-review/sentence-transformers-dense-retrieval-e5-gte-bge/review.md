# Sentence Transformers & Dense Retrieval (E5, GTE, BGE)

## Author record

Written 24 December 2026. The design, its thirteen resolved changes and the test plan are in `research.md`; the reviewer's design notes in `design-review.md`.

**Main experiment.** 15 trainings of bert-base-uncased (3 of stage one, 12 of stage two), RTX 2060. Settings, seeds, measures, comparisons and sentences were fixed in `research.md` before the first run. The three test packages were scored once, on 24 December, after `evaluate.py --choose` had fixed the BM25 setting and the rates. Per-question ranks for every method and seed: `test_ranks.csv`; printed output: `public/learn-code/sentence-transformers/evaluate.test.stdout.txt`.

| MRR@10, shared label | test |
|---|---|
| BM25 search (k1 0.6, b 1.0) | 0.490 |
| random / BM25 list / own list (mean of 3 seeds) | 0.462 / 0.455 / 0.485 |
| own list minus random | +0.024 [0.018, 0.030], 3 of 3 seeds |
| BM25 list minus random | -0.007 [-0.012, -0.001], 3 of 3 seeds |
| own list minus BM25 list | +0.031 [0.025, 0.036], 3 of 3 seeds |
| own list minus BM25 search | -0.004 [-0.018, +0.009], no difference by the rule |

The three labels agree in order and sign for all of these. The interval is over source files, for the average of three seeds; it does not contain the variation between seeds. The interval counts 542 files, not 544, because every distinct summary is scored once, at its first row.

**What went wrong and was changed.**

- First training attempts ran out of memory at a 4.5 GB limit. Layers are now computed again in the backward pass; the gradient was compared and is the same. Peak 2.6 GB. Several queue entries were stopped by the ten-minute limit and went on from checkpoints.
- The size test first asked different questions at each collection size. It now asks about the first 200 passages at every size, and was rerun.
- The teacher check was run twice. Version one took questions and their second right passages from the whole collection. Below 0.1: 34.1% of the marked passages, 36.4% with the same summary, 49.8% of the near-copies, 33.4% of the other mined ones; 0.54. Version two, whose output the page prints, takes only second right passages from the encoder's top 20, because a filter sees that list: 20.9, 12.9, 24.7, 26.6%; 0.69. The conclusion is the same: the rule does not separate near-copies from other mined passages. The page gives both.
- Messages of the model loader were left out of `top_two.py.stdout.txt`.
- The first lab's three questions come from validation only, picked by the rule in `make_page_data.py`.

**Seen of the test before scoring.** Counts of rows, files, repeated summaries and near-copies only, by author and design reviewer.

**Limits.** One task (summary to docstring body, about half of the words shared, one author for both), three libraries, one base model, 600 steps, batch of 32, two learning rates (the higher won for every source, so the best rate may lie above). The explanation for BM25's weak list is marked untested. MiniLM's card lists code documentation, so it is shown for orientation only. E5, GTE and BGE were not run; prefixes were not tested; makers' claims are given as theirs.

**Trap for reviewers.** The first lab quotes statsmodels and scikit-image docstrings; both licences are in `data-provenance.md`.

**Page checks.** `page-check.cjs` on a one-lesson build: first round at 16 and 32 px root font, 390, 768 and 1280 wide; faults found and fixed (a label across the circle, a cut option, an empty heading in card tables, one table on another scale). Second round after the fixes at 16/390, 32/390 and 16/1280: no overflow, no cut text, no equation or console error, all lab states run. All drawings were looked at in screenshots of the first round, the changed ones again. The first lab's arithmetic was compared with Python on its 54 page inputs and 300 random ones (largest difference 8e-16); the second lab gives the values that `evaluate.py --change` prints.


**Coordinator, 24 December, before closure round 1:** the opening story was in a closed panel (`opening="exploration"`) and is now plain text; numbered lists got 2.2em of left padding.

## Closure (round 1)

Independent reviewer, 24 December 2026, on a fresh one-lesson build. **Verdict: NOT ACCEPTED.** The experiment, its arithmetic, the programs and the drawings are sound. What blocks is wording about other people's results, one overclaim of our own, two rounding faults, one missing disclosure, the first-pass route, and the distances in the first lab. Line numbers are in `src/learn/data/topics/sentence-transformers.jsx` unless another file is named.

### Blocking

1. **Line 167, a false fact about LIMIT.** "The dense encoders tested reached less than half of that." In the paper's Table 4 (arXiv 2508.21038v2, the 46-passage test) Promptriever at 4,096 dimensions has recall@2 54.3, which is 56% of BM25's 97.8. The others have 38.4, 33.7, 29.5, 19.4 and 19.0. *Fix:* "The best dense encoder tested reached 54.3%, the others 19% to 38%."
2. **Lines 115 to 121, a false picture of dense retrieval.** The page's main result is that no trained encoder beat BM25, on a task that favours word matching. The page says that the task suits word matching, but gives no published result on typed questions beside it. *Fix, from papers already in the references:* DPR's Table 2, right passage in the top 20: on Google questions (Natural Questions) DPR 78.4%, BM25 59.1%; on SQuAD, whose question writers had the passage in front of them, DPR 63.2%, BM25 68.8%. The second case resembles ours, and the DPR authors give that shared wording as a reason. One or two sentences directly after "That suits word matching" are enough.
3. **Line 118, the DPR result is misreported.** "That is the opposite of the Dense Passage Retrieval result in section 3." The result in section 3 (line 72 onward: 70.8% to 77.3%) compares one BM25 passage with *no* extra passage. Ours compares BM25 passages with *random* extra ones. DPR's like-for-like rows (7 wrong answers each, none from the batch) are close: random 64.3, BM25 63.3 in the top 20; 47.0 and 50.0 in the top 5. The result that ours does contradict is ANCE's (random 0.261, BM25 0.299), already in section 3. *Fix:* "ANCE found the opposite (section 3)", and at most a clause that DPR found little difference in the top 20.
4. **Line 118, "Wrong answers from BM25 were slightly worse than random ones … on these three libraries" is stronger than the data.** From `test_ranks.csv`: NetworkX −0.014 (seeds −0.022, +0.003, −0.023), NumPy −0.015, but scikit-learn **+0.003, all three seeds positive**. By seed over all libraries: −0.007, −0.0025, −0.012. The interval −0.013 to −0.001 draws files again but not trainings; if seeds are drawn too, mine is −0.0145 to +0.0006. The author's record knows this limit, the page does not state it. *Fix:* say that it held on two of the three libraries, that it is small, and that the intervals cover the choice of files, not the variation between trainings. The gain of the encoder's own list over both others is solid: every seed and every library.
5. **Numbers rounded twice.** Line 117: own list minus BM25 search is −0.004488, so −0.004, not −0.005; the lower end for BM25 list minus random is −0.012462, so −0.012, not −0.013. Line 189: BM25 with 500 passages is 0.5847, so 0.58, not 0.59. `sentence-transformers-results.js` line 4: MiniLM Q2–P2 is 0.48537 and is stored as 0.485, so the drawing shows 0.48 instead of 0.49. *Fix:* round once from the full values (or print three decimals where three are stored); check the review table above and any sentence that repeats these.
6. **Lines 95 to 99, the teacher check was run twice and the page does not say so.** The brief asks for this whenever a method changes after a first result. Version one (alternatives drawn from all passages): below 0.1 were 34.1% of the marked passages, 36.4% with the same summary, 49.8% of near-copies, 33.4% of other mined ones; 0.54. Version two, shown: 20.9, 12.9, 24.7, 26.6%; 0.69. The conclusion stands, but the figures depend strongly on how the questions were drawn. *Fix:* one sentence with both sets. The author record above also gives version one's figures the wrong names ("own 36.4%, same summary 49.8%, near-copy 33.4%"); correct it.
7. **Line 38, the first-pass route.** It leaves out section 6, the section on E5, GTE and BGE, which is the title of the lesson. Practice 4 (line 214) cannot be solved without it: prefix, `[CLS]`, range of scores. The note then says that the parts marked "deeper" in section 6 can wait. *Fix:* put section 6 into the route without its deeper part, and leave section 7 out as a whole (line 158 says so already).
8. **First lab, distances from a control to what it changes** (`StLabs.jsx` lines 13 to 26, nearest edge). At 390 wide and 32 px (screen 844): question menu to question text 1,014, right passage 1,182, extra passage 1,720, credit 2,310; source buttons to extra passage 1,381 to 1,567, and "its own list" to the drawing 855; slider to extra passage 1,240, credit 1,830, drawing 1,004. At 768/32 (1,024): menu to credit 1,216, buttons to credit up to 1,112. At 1280/32 (800): menu to extra passage 889 and credit 1,163, buttons to credit 966 to 1,059, slider to credit 824. In the second lab the slider is 862 from the upper row at 390/32. *Fix:* controls between drawing and passages with the key below them, the extra passage and its credit first after the readout, the question and right passage directly under the menu or shortened; in the second lab, the key below the controls, which brings all three controls nearer.
9. **Line 75, "two libraries that it had not seen".** The reader is still in the story of a lending library; Python packages appear only in section 4 (line 89) and the names in section 5. *Fix:* "from two Python packages that it had not seen (section 4 describes these texts)", and one plain sentence that a package is also called a library.

### Minor

- Line 100 uses "teacher" before line 103 introduces it; "student" (line 104) is never explained.
- Line 115, "about half of a summary's words": 51% on validation, 58% on the three test libraries, which are the ones discussed.
- Line 93, "four of the five values" fits the first passage; the second lists four keywords in all.
- Line 207, "only two words show that it is for staff": the text says "members of staff".
- Practice 5: for question 2, A moves from rank 2 to rank 1, although the curator had read A's results. So the two judges disagreed; the solution should say so.
- One method has several names: "then its own list" (drawing), "own list", "encoder, own list" (tables), "mined" (section 3). The results drawing carries no "MRR@10".
- "69 of 100" compares passages across questions, not within one question; say so.
- No practice uses pooling, Spearman or section 7. Six are enough for the lesson's aims, so this is a wish.
- `sentence-transformers-results.js` header names statsmodels but not scikit-image.
- For the coordinator: `contextual-embeddings.jsx` line 448 still says "(planned)" for this lesson.

### Checked and sound

- **Numbers.** Own code on `test_ranks.csv` gives every MRR@10 (shared, strict, near-copy), every library and seed value and all signs; differences and intervals agree except for the rounding in 5. Own BM25 and the saved vectors give 0.490 on test and 0.420 on validation, and the search over 42 settings. 3,452 questions, 542 files. No near-copy or shared summary between training and test; no known right answer in the mined lists. Push shares recomputed with fresh draws: 3%, 30%, 63% (page 3, 32, 63).
- **Fairness and dates.** Plan 02:33, first training 02:35, rates chosen 11:00, last training 12:02, test scored once at 12:15. Two rates for every source, the higher won for all. All 22 ledger hashes match.
- **Arithmetic.** Cosines, shares, loss, pushes and equation by hand; own softmax equals the loss of sentence-transformers 6.0.0 (0.961463 both). JavaScript against own Python: first lab 54 page inputs and 300 random ones, largest difference 1e-16; second lab all six combinations.
- **Sources opened.** Sentence-BERT, SimCSE, DPR, ANCE, RocketQA, NV-Retriever, E5, GTE, BGE, BEIR, GradCache, LIMIT and the model cards: figures, dates and licences agree except in 1 and 3. The December 2026 table is acceptable. Docstring pieces are credited with version and licence; the statsmodels licence text is complete word for word, the scikit-image text was read.
- **Programs.** `by_hand.py`, `top_two.py` and `mine_negatives.py --check-teacher` run again here print the shipped outputs (the first without one leading blank line).
- **Practices.** All six solved. No tie or second fair answer beyond the note on practice 5; no answer given away.
- **Links.** Every linked topic exists; the neighbours are linked, not taught again. The remark on Hybrid Search and product codes is true.
- **Page.** All states of both labs at 1280/16, samples at 390/16, 390/32, 768/32 and 1280/32: values follow my own rules, no overflow, cut or crossed label, no error, no green, a second cue for every hue, a visible focus on every control. Program outputs keep their line breaks. Every drawing and table looked at at 390/32, 390/16 and 1280/16; list markers whole, no lone ":". The opening story is visible outside the panels and reads well; the panels do not repeat it.

### Not checked

- No training or encoding of the main experiment was repeated; saved vectors and ranks were used.
- Other browsers, a screen reader, and touch.
- The leaderboard link's current ranking.

## Corrections

Author, 24 December 2026, after closure round 1. Every finding was checked before anything was changed; none was wrong. The author record above was corrected in three places (two rounded numbers, the names in the teacher check).

**Blocking**

1. LIMIT, table 4 reread in the PDF (version 2): at their full sizes Promptriever 54.3, GritLM 38.4, Gemini 33.7, E5-Mistral 29.5, Snowflake 19.4, Qwen3 19.0; BM25 97.8. The page now says "the best encoder tested with one vector per text"; GTE-ModernColBERT (83.5) keeps many vectors per text.
2. DPR, table 2 reread: Natural Questions 78.4 against 59.1, SQuAD 63.2 against 68.8 (trained on the single data set, top 20). Both stand directly after our result, with the plain sentence that our summaries resemble SQuAD.
3. "Opposite of DPR" is gone. The page names ANCE as the other order and gives DPR's like-for-like rows (table 3: random 64.3, BM25 63.3 in the top 20).
4. BM25 list against random: called small, on two of three libraries, with the scikit-learn value. `later_checks.py` (new, no model) draws the trainings again as well: -0.0147 to +0.0007; own list minus random 0.0152 to 0.0323; own list minus BM25 list 0.0225 to 0.0386. The page says that this was done later.
5. One rounding from full values. `make_page_data.py` stores six decimals and computes the two grids itself. Changed on screen: MiniLM Q2-P2 0.49. Table values -0.004 and -0.012; collection sizes and push shares are printed with the program's decimals.
6. Both versions of the teacher check, with the reason, stand under the table of the check.
7. Route: sections 1 to 6 and 8 without the parts marked "deeper"; section 7 left out as a whole. Each practice was read against it: 1 needs sections 1 and 3, 2 and 3 section 4, 4 section 6, 5 section 8, 6 sections 4 to 6 and 8.
8. First lab: key, question and right passage, drawing, controls, result, extra passage. The credit no longer changes; a scikit-image passage is named in its label. Quoted pieces are 17 and 20 words long instead of 26, the result is shorter, and the cross-encoder's score is no longer shown there. Second lab: key above the drawing. `control-distance.cjs` (new) works every control and measures to every paragraph and drawing part that changes. Longest at 390/32: 801 in the first lab, 679 in the second (screen 844); at 768/32: 704 and 620 (1,024); at 1280/32: 687 and 620 (800); at 390/16: 352 and 310 (844).
9. Section 3 says "Python packages", points to section 4 and explains once that a package is also called a library.

**Minor.** Teacher and student are introduced at first use. 58% on the test libraries (`later_checks.py`: 58.4%, validation 50.9%). "All values but one". "Its last words show that it is not for patients". Practice 5 names the disagreement of the two judges. One name per source ("random", "BM25 list", "own list"); the page says that the programs call the last one "mined"; the results drawing carries "MRR@10". The 69 of 100 is said to compare across questions. The header of the results file names scikit-image. Not done: a practice on pooling, Spearman or section 7, because the reviewer calls it a wish and six cover the aims. `contextual-embeddings.jsx` is left to the coordinator.

**Checked again** on a fresh one-lesson build, large text set before loading. `page-check.cjs` at 390/32, 390/16 and 1280/16: both labs swept, no overflow, no cut or crossed label, no equation or console error. The changed drawings, tables, labs and most of the changed passages were looked at in pictures at the three sizes; the changed solutions of practices 2 and 5 were read in the source only. The stored numbers differ from the earlier ones by less than 0.0005; the first lab's shares in whole percent are the same in all 54 states, and its arithmetic agrees with Python. `check:content` passes (it reads articles, not lessons).

## Closure (round 2)

Same reviewer, 24 December 2026, fresh one-lesson build, large text set before loading. **Verdict: NOT ACCEPTED**, for one defect. It was already there in round 1 and I missed it then: I had checked the lab's arithmetic, not where its batch values came from. All nine round 1 blockers are closed.

### Blocking

1. **The first lab compares each question with the batch cosines of another question.** `make_page_data.py` line 67 reads `i, item = p["i"], dict(... batch=[... own[i, j] ...])`. Python evaluates the right side first, so `own[i, j]` still uses the `i` left over from the step before. In `src/learn/data/sentence-transformers-results.js` (lines 13, 183, 353) all 31 values for "Set the filtering method" are the cosines of the regression question, those for the F-test question belong to "Set the filtering method", and those for the regression question to the F-test question. Each set matches the wrong row of the saved vectors of `one-0` to 1e-6; at most 2 of 31 match the right row. The right and extra passages have correct values. So the grey marks, the bar, the percentage, the spoken label and two sentences are wrong:

   | Extra passage | Shown | With the right batch values |
   |---|---|---|
   | filtering method, top of both lists | 76% | 98% |
   | filtering method, own list, places 2 to 6 | 21, 19, 14, 13, 13% | 76, 74, 67, 66, 64% |
   | F-test, own list, places 1 to 6 | 98, 98, 98, 98, 96, 96% | 73, 72, 71, 70, 56, 55% |
   | F-test, BM25 list, places 1 to 6 | 95, 98, 98, 80, 88, 98% | 46, 70, 72, 16, 25, 73% |
   | regression, own list, places 1 to 6 | 99, 98, 98, 97, 97, 96% | 81, 76, 76, 62, 61, 57% |

   `sentence-transformers.jsx` line 92 ("about three quarters of the push") and line 93 ("Each would take over 95% of the push") rest on the wrong values. *Fix:* `own[p["i"], j]` in line 67, write the data file again, line 92 "almost all of the push", line 93 "Each would take more than half of the push". For the F-test one passage of the batch (cosine 0.56, "Calculate power of a normal distributed test statistic") then stands above the right one (0.42); a clause may say so. Check the drawing and the spoken labels again. The table of push shares in section 3 comes from `evaluate.py`, does not have the fault, and agrees with my own computation.

### Minor

- Quoted pieces keep the raw marks of the docstring and are cut inside one ("given by ``nobs …"). Dropping the double backticks would read better.

### Checked and sound

- **Round 1 blockers.** LIMIT 54.3 and 19 to 38 with "one vector per text"; DPR 78.4 / 59.1 and 63.2 / 68.8 directly after our result; ANCE as the other order, DPR 64.3 / 63.3 as close; all as in the papers. A learner now sees when each side wins: typed questions, or questions written from the passage. The explanation is marked as untested.
- **BM25 list against random.** By library +0.003, −0.014, −0.015; my interval with trainings drawn again is −0.0145 to +0.0006, the page's −0.015 to +0.001, said to be later. The own list's gains keep 0.015 to 0.032 and 0.023 to 0.039, and are positive in all 18 combinations of source, library and seed, as the page now says.
- **Rounding.** Every value of the four score tables, the results drawing, the grids and both labs, against six decimals by my own code: rounded once. Grid Q2–P2 is 0.49. (The lab's percentages are correctly rounded from the wrong inputs above.)
- **Teacher check.** Both versions with the right names and the reason; equal to the two saved outputs.
- **Route.** Sections 1 to 6 and 8 carry all six practices. "Library", "teacher" and "student" are explained at first use; one name per source, and the outputs' "mined" is explained.
- **Labs.** The new order reads well at all five sizes; the reader is told that only first words are quoted. Own measurement of every control to every changed text and shape, widest: 390/32 807 and 691 (844); 768/32 704 and 643 (1,024); 1280/32 687 and 643 (800); 390/16 352 and 321; 1280/16 299 and 229. At 390/32 all 54 states of the first and all 600 of the second lab, 51 states at each other size: text, bars, cells and spoken labels follow my rules from the stored data. Visible focus on every control.
- **Page, five sizes.** No overflow, cut or crossed label, error, green or empty heading; tables have all rows; outputs equal their files; list markers whole. Changed passages, tables, drawings and practices 2 and 5 looked at in pictures at 390/32, 390/16 and 1280/16; both practices solved again, no second fair answer, nothing given away. All 22 ledger hashes match.

### Not checked

- `make_page_data.py` was not run (it loads the cross-encoder); the right batch values come from the saved vectors, with each passage identified by its stored cosine.
- Other browsers, screen reader, touch.

## Corrections, round 2

**What was wrong.** The reviewer is right. Line 67 of `make_page_data.py` set `i` and used it in the same statement, so each question of the first lab got the batch cosines of the question before it, and the first question got those of the last one. The grey marks, bars, percentages and spoken labels of that lab and two sentences were wrong. The fault stood in the data file from its first real version (24 December, about 12:17) until about 14:42: through my first LESSON READY, closure round 1 and my round 1 corrections. My checks compared the lab's arithmetic with Python from the same stored inputs; none asked where the inputs came from. My sentence above, that the shares "are the same in all 54 states", was true only of the wrong inputs.

**Fix.** `i` is now set in its own statement, before use. The data file was written again by the script; only the batch cosines and the quoted texts changed. The scores, the other tables and the second lab do not use these values.

**Search for the same mistake.** `make_page_data.py` was read whole, and it is the only script that writes page data. A scan of the syntax tree of every Python file in this folder and in `public/learn-code/sentence-transformers/` listed each name set and read in one statement and each loop variable read after its loop. Line 67 was the only fault; the others set a variable from its own old value on purpose.

**New check.** `check_page_data.py` (`python -B check_page_data.py <work folder>`) shares no code with the writer. It compares the right cosine, the 31 batch cosines and the 18 extra cosines of each question with the saved vectors of that question, and asks that no question with another text fits as well. New file: all agree. Old file: it fails on all three questions.

**Sentences.** Filtering method: "almost all of the push" (98%). F-test: "more than half" (55 to 73%), with two sentences on the batch passage at 0.56 against 0.42. Regression: a new sentence, because eight of the 31 batch passages now stand to the right of the right one.

**Starting state.** Kept: first question, own list, place 1. The rule: start where a passage known to be right takes the largest share. That is 98%, a stronger example than with the wrong values.

**Minor.** The double backticks are dropped from all quoted pieces, by the script; the credit line says "without code marks".

**Checked** on a fresh one-lesson build, large text set before loading. 198 states of the first lab (all 54 at 390/32, 390/16 and 1280/16; 18 each at 768/32 and 1280/32): readout, spoken label, bar and texts agree with a separate computation from the stored data. All 54 drawings at the three full sizes, the whole lab for each question, and the three changed paragraphs were looked at in pictures. Every control is within one screen of what it changes; widest for the first and second lab: 390/32 801 and 679 (844); 390/16 352 and 310 (844); 768/32 704 and 620 (1,024); 1280/32 687 and 620 (800). `page-check.cjs` at 390/32, 390/16 and 1280/16 reports nothing. `check:content` passes (it reads articles, not lessons). Not done: no training was repeated, and no full site build was run.

## Closure (round 3)

Same reviewer, 24 December 2026, narrow recheck on a fresh one-lesson build, large text set before loading. **Verdict: ACCEPT.** No blocking defect is left.

### Minor

- Credit line of the first lab (`StLabs.jsx`): "without code marks" is not quite true. Only double backticks were removed; five extra passages keep single ones, for example `` `1 - alpha` ``. Remove those as well, or write "without double code marks".

### Checked and sound

- **Data.** By my own code, the right cosine, all 31 batch cosines and all 18 extra cosines of each question agree with the saved vectors of that question (largest difference 5e-7). They belong to the same passages as before, in the same order. Otherwise only the double backticks changed in the lab's data; the second lab's data, the grids and the result values are the same.
- **Sentences, lines 92 to 94.** 98%; own list for the F-test 73, 72, 71, 70, 56, 55%; one batch passage at 0.56 against 0.42; eight of 31 batch passages above the right one (0.36). All right, and "grey mark" is explained by the key and in the sentence itself.
- **Lab.** All 54 states at 390/32 and 27 at each of 390/16, 768/32, 1280/32 and 1280/16: readout, bar, spoken label, quoted texts and the place of every grey mark follow my rules. All 54 drawings looked at: right and extra passage always stand out, the grey marks stay readable as a group, and the single one at 0.56 is clear in the state that the text describes. Widest distance of a control: 807 of 844 at 390/32, 704 of 1,024 at 768/32, 687 of 800 at 1280/32.
- **Rest of the lesson.** Every sentence, table, practice and solution that mentions the push was read; none rests on the old shares.
- All 22 ledger hashes match. No page error or overflow at the five sizes.

### Not checked

- `make_page_data.py` was read in part and not run; `check_page_data.py` was neither read nor run. The second lab was not swept again, since its data are unchanged.
- Other browsers, screen reader, touch.
