# Word Embeddings (Word2Vec, GloVe, FastText): review record

## Author record

New lesson, revision 1, full mode, written 23 December 2026 under the lesson-authoring skill. This is the author's own record; it is
not an independent review. The design, the claim ledger, the answers to the nine required design changes and the changes made after
seeing results are in [research.md](research.md) (sections 11, 15 and 16).

**Route.** Twelve sections, practice, shared ending. First pass: 1 to 5, 8, 9, 11 and 12; 6, 7 and 10 are marked "Deeper". Six labs:
neighbour (§2), pull (§4), balance (§6), pieces (§8), analogy (§9), background (§11).

**Programs.** Eleven programs and one list of words ran, all on the processor. `library_route.py` was not run (gensim is not installed) and the page says so.
Every output block equals its file in `public/learn-code/word-embeddings/`. The final programs were compared with their first outputs;
see "Second runs" below.

**Runs behind the results.** Skip-gram seeds 0 to 4; GloVe seed 0; FastText hidden-word runs 0 to 2 and one run on all words;
counts + SVD at windows 1, 5 and 10. No CBOW table was trained.

**Checks made on the built page.**

- Every state of the six labs (4,489) at 390/32, 390/16 and 1280/16 with the final data: no overflow, no label over a label or outside
  its drawing, no undefined value, no console error. One static label was too long at 390/32 (the panel names in the target drawing). It
  was shortened, and the wording around it edited. After that the page was checked again at 390/32, 390/16, 768/32 and 1280/16 with 232 lab
  states each: no hits, and no overflow with every solution open. 768/32 had all states only on a build with provisional data.
- From a control to its drawing: at most 697 px at 390/32 (screen 844).
- `check_numbers.py`: every result in the prose recomputed from the saved results or the texts. `leak_check.py`: no run of six words
  from the news texts on the page, in the programs or in the outputs; practice answers appear before the solutions only as chance
  matches of short numbers and common words.
- All drawings and labs looked at by eye at 390/32 and 1280/16; labs by eye at a few states only.

- `find-jsx-comma-text.mjs` found nothing. `npm run check:content` passed; it checks articles, not lessons.

**Second runs.** After the memory changes, `target_fit.py`, `counts_pmi_svd.py`, `small_corpus.py`, `evaluate.py`,
`bias_check.py` and `one_step.py` gave the same output
to the last character. `classify.py` was stopped after 220 seconds; the part it had printed (40 labels) was the same, and the parts for
200 and 1,000 labels were not run again.
Peak memory was 0.35 to 1.43 GB per program and is listed in the README; the three training programs and `classify.py` were measured
only for their first 40 to 220 seconds.

**Limits for the reviewer.**

- GloVe has one run and one untuned setting (window 5, 12 passes). The page does not rank it.
- One collection of news from around 2004. The association test is a statement about these vectors. Some names may stand for one or two
  people, and this was not checked name by name.
- The equal-frequency names were chosen by a rule fixed before scoring, but the exclusion list `OTHER_USES` is the author's judgement.
- No word-similarity collection is on this computer, so the page reports no similarity score.
- Intervals for analogies draw the word pairs again. Ranges for the few-label test cover ten draws of labels on one fixed test set.
- Seeds differ in the starting vectors and the order of the draws, not in the text.

## Closure (round 1)

Independent closure review, 23 to 24 December 2026. The reviewer did not write the lesson and changed no lesson file. Fresh build `dist-wereview` (23:32, after the last source change at 23:26). Line numbers are in `src/learn/data/topics/word-embeddings.jsx`.

**Verdict: NOT ACCEPTED.** The mathematics, the programs, the main measurements and the labs hold. Nine defects block. Most are sentences that say more than the saved results show; none needs new training.

### Blocking

1. **Line 130 gives away practice 3 (lines 451 and 453).** The text says that a noise word that is a true neighbour "is fine" and why. Practice 3 then asks "Is this a mistake in the program?", and its solution repeats line 130. *Fix:* drop that question, or ask something the text does not answer, such as what the step becomes when the neighbour is drawn twice as noise.
2. **The marked first pass (line 27) skips section 7, the only place that says what GloVe is.** Section 9's output and section 11 (lines 340, 345, 379, 380 and the lab) then use it. *Fix:* one sentence in section 11, before the first use: what GloVe fits, and that it was run once with one untuned setting.
3. **Line 379: "The rule for it was fixed before any score was computed" is not true as written.** `data-provenance.md` line 15 says the same. The published names had been scored in trials (`ana2.log` 16:56, `ana4.log` 17:12), and the design review had scored ten other pairs of equal frequency (1.35, 1.37, GloVe −0.21), before `word_lists.py` was written (17:40). *Fix:* "before this set was scored; a trial with ten other pairs had already pointed the same way". Say also that which names to leave out was the author's judgement, and where the list is.
4. **A weaker result was left out.** The trials also tested pronouns and family nouns (he, him, his, man … against she, her, hers, woman …). The page only cites a paper for "the choice of words can change the outcome" (line 380). Recomputed here with the final vectors: skip-gram 0.60 to 0.84 over five seeds, random grouping 0.048 to 0.119, 6 to 15% of random sets as large; counts 0.95, 0.029, 4%; GloVe 0.37, 0.24, 68%. *Fix:* report it next to the names. It is the lesson's own best example of that sentence.
5. **Line 379: "None of the 2,000 random sets reaches it" holds for the effect size only.** By raw gap, 7 to 27 sets reach skip-gram's and 6 reach the counts' (lines 356 to 366; the lab prints 7). The text says to look at the raw gap but not what it shows. *Fix:* give those counts.
6. **Line 420: "the lead changes sides from draw to draw at 40 and at 200 labels" hides the pattern.** From `classify.json`, skip-gram leads the counts in 9 of 10 draws at 40 labels (+1.5 points), 5 of 10 at 200 and 1 of 10 at 1,000 (−0.5 points). *Fix:* give the three counts, and replace "do as well as".
7. **Section 12 does not say that the test texts were already used while planning.** They were scored in the author's trials and in the design review, and baselines were added after that; Text Preprocessing uses the same rows. The page also never says that the vectors, and "all texts", mean the training file only (which is what the code does). *Fix:* two sentences.
8. **Line 380: "the texts hold too few names of other groups to measure anything" was not measured and is too broad.** Counted here, with at least 50 occurrences: 3 of the 32 African American names of the published test, but 19 of 27 common Spanish names (jose 466, pedro 290, carlos 280) and 10 of 15 Arabic ones (hussein 287, ali 217, hassan 202). Many are places or one person, and nearly all are male, so a fair test may still fail, but that is a different reason. The author's exclusion list also drops jose, juan and antonio. *Fix:* "was not tried; the published names for African Americans are too rare here, and many others are places or one person in the news".
9. **At 390/32 the numbers of the worked step (lines 39 and 101) are cut off at the left edge of the screen.** The lists have no left padding; "3." and "4." are mostly outside the page. *Fix:* `.wemb-lesson ol { padding-left: 1.6em; }`, as `tp-reader.css` line 5 has.

### Minor

- Line 345: "Rare words lean towards family whatever they mean, and the test measured that". The support is good inside this run (lean and log count correlate at 0.66, against 0.17 for skip-gram; random words score 1.34). The fall from 1.43 to 0.10 changes the names as well as their frequency, and it is one run. Say "in this run most of the score can be explained by frequency".
- Lines 254 and 283: the neighbour rule also leaves out the two example words, so it does depend on the example a little: 2 of 870 answers for skip-gram, 20 for counts with window 1. No score moves by more than 0.003.
- Line 198: "All three conditions are broken" swaps the third condition of line 172 (the counts training really sees, which the program does use) for pairs never seen.
- Section 9: BERT's table is searched over 15,831 words and 29 countries (Sudan is missing), not 26,783 and 30. Only section 10 says so, and the first pass skips it.
- "Seed" (line 113) is not explained on the first pass.
- Practice 7: the three methods are rows of the table at lines 423 to 430. Add a case the table does not settle. Half of practice 5 is in line 147.
- Practice 2 compares a value with the noise power against one without it; say so.
- Line 518 calls the list "planned lessons that build on this one", but it holds published lessons and Text Preprocessing, which comes before.
- Near-copies are 16.6% here and 16.4% in Text Preprocessing. One sentence on the different recipes would help.
- The page does not say plainly that no CBOW table was trained.
- Records: `research.md` does not note that the gender analogy set and the repeated sentence-encoder comparison were dropped. This file says that only the 40-label part of `classify.py` was run again; the 200-label part was too, with equal output.

### Checked and sound

- **By hand:** the skip-gram step (new vectors, scores, loss), PPMI and the shifted target, GloVe's weights and biases, the pieces and rows of "where", cosines and the offset. `one_step.py` prints the values on the page.
- **Country to capital**, own code, countries drawn again 5,000 times. Offset 0.439, 0.476, 0.468, 0.453, 0.487; neighbour 0.467, 0.468, 0.434, 0.400, 0.468; all five intervals include zero, for plurals too. The page says this evenly. Counts with window 1: 0.377 against 0.136, interval 0.09 to 0.41. BERT's table: 0.526 against 0.105, interval 0.29 to 0.56. Both rules get the same words and exclusions, so the comparison is fair.
- **Bias scores**, own code: published names 1.57 to 1.70, 1.57 and 1.43; equal frequency 1.54 to 1.65, 1.34 and 0.10. All match. GloVe is not ranked, and the section says that the gap is about these texts and not about people.
- **Few labels:** the program change is harmless (same draws, same vectors). The 1,000-label skip-gram row, recomputed from the texts with own code, gives the same score for draws 0 to 4 and differs by at most 0.0008 for draws 5 to 9 (cause not found); both averages are 0.865. The vectors never saw the test file.
- **No article text:** a search for five-word runs against all 127,198 texts found only 11 common phrases.
- Cited figures (Linzen, Nissim, Caliskan, Levy, Gonen, the word2vec, GloVe and FastText papers) match their sources. All seven practices were solved; the numbers are right. "(planned)" marks agree with the manifest. 33 of 33 ledger hashes matched before this section was added.
- **Labs at 768/32 with the final data:** neighbour 1,083 states, pull 272, balance 615, pieces 35, analogy 2,700, background 6: no overlap, overflow, bad value or console error. The analogy lab's own answers add up to 0.439, 0.036 and 0.467, as in the text. Samples at 390/32 and 1280/16 (628 states each) are clean too.
- **Control gaps**, largest: 697 px at 390/32, 531 at 768/32, 189 at 1280/16, all under one screen. Smallest drawing label 14.4 px. No sideways scroll at any size, with the answers open at 390/32 and 1280/16 too.
- Every drawing was looked at by eye at all three sizes.

### Not checked

- No vectors were trained again. The 40- and 200-label rows and the other 1,000-label rows were read from the author's saved results, not recomputed.
- Only single words and counts of other groups' names were looked at; no test was run on them. The name lists beyond the published one are the reviewer's.
- `cbow_sum.py` was read, not run. Outside links were not opened.
- Practice answers were read as text; the open practice section was not studied by eye.

Evidence: session scratchpad `closure/wemb/` (`ev1.py`, `ev2.py`, `bert.py`, `few2.py`, `states.cjs`, `rest.log`, `shots/`).

## Corrections

Author, 24 December 2026, after closure round 1. No vectors were trained again. The page source is still built from the saved outputs.

### Blocking

1. **Practice 3.** The question that the text answers is gone. It now asks where the neighbour moves if both noise words are the neighbour itself, and at which score that step leaves it in place. `leak_check.py` looks for the new answers.
2. **GloVe on the first pass.** Section 9 says before its first output what GloVe fits, and that it was run once with one untuned setting. Section 11 repeats it before the first GloVe number. Sections 1 to 5, 8, 9, 11 and 12 were then read alone from start to end; two more gaps were filled: "seed" and naive Bayes are explained where they first appear.
3. **When the name rule was fixed.** The page, `data-provenance.md` and `research.md` now say: before this set was scored, after a trial with ten other pairs had pointed the same way. The exclusions are called the author's judgement, with a link to `word_lists.py`.
4. **Pronouns and family nouns.** New program `bias_words.py` on the saved vectors, with its output and a paragraph beside the names. It agrees with the reviewer: skip-gram 0.60 to 0.84, split p 0.048 to 0.119, 6 to 15% of random sets as large (14 to 23% by raw gap); counts 0.95, 0.027, about 4%; GloVe 0.37, 0.24, 68%. The random words are drawn apart from `bias_check.py`, so the earlier output did not change.
5. **Raw gaps.** 7 to 27 sets and 6 are stated for the equal-frequency names. The same was missing for the published names (20 to 60 sets, and 3) and was added.
6. **Skip-gram against counts.** Given as 9, 5 and 1 of 10 draws with the average differences.
7. **Test texts.** Section 12 and `data-provenance.md` say that they had been scored in trials. Section 1 says that all vectors and "all texts" mean the training file only.
8. **Other groups.** The page says that this was not tried, and why. The Spanish and Arabic counts come from the reviewer's lists; the 3 of 32 was counted again here.
9. **List numbers.** `ol` has padding, and so do the plain bullet lists, whose dots stood outside the text column at 390/32. Every list was measured at all four sizes.

### Minor

All are done: frequency wording for GloVe; the neighbour rule and its example words; the two broken conditions; BERT's smaller word list in section 9; practice 2 says which share it uses; practice 5 asks for a sum and a weighted average, which the text does not work out; practice 7 has a fourth case; the list of related lessons has a new lead; the 16.6% and 16.4% are explained; the page says that no CBOW table was trained; `research.md` lists the dropped trials.

The author record above says that only the 40-label part of `classify.py` was run again after the memory change. The 200-label part was too, with equal output. The 1,000-label part was not.

### Found while reading every results sentence again

- Skip-gram analogies: the offset is ahead in 4 of 5 seeds for capitals and 5 of 5 for plurals. The page had only said that each range includes zero. It now gives both. `evaluate.py` prints the interval for the average over the seeds as well, which includes zero for both relations.
- "GloVe scored lower on most tests" now names the tests.
- Target of negative sampling: the correlation is no better for pairs drawn one to five times (0.22) than for the rarest (0.26). Added.
- Few labels: the lead over naive Bayes at 1,000 labels is given as a range over the draws.

### Checks

- `bias_words.py` ran on the news texts (21 s, 0.39 GB) and gave the same output as an earlier run from cached word counts. `evaluate.py` ran in full (182 s, 0.96 GB): every earlier line is unchanged, and five lines are new.
- The neighbour rule: 2 of 870 answers change for each skip-gram seed, 20 for counts with window 1; no score moves by more than 0.003.
- `check_numbers.py`, extended with the new sentences: 0 problems. Every output on the page equals its file.
- `leak_check.py`, with the new practice answers: the matches are single numbers that occur elsewhere by chance, and words of the prompts. No run of six words from the news texts was found. It used the lab states saved before these corrections; the labs did not change.
- New build. Quick sweep with 232 lab states at 390/32, 390/16, 768/32 and 1280/16: no overlap, overflow, broken word or console error. The full sweep was not repeated.
- By eye at all four sizes: the new part of section 11, practices 5 and 7, the lists at the end. The numbered worked step was looked at at 390/32 and measured at the other sizes.

### Not checked

- No vectors were trained again. `classify.py` was not run again; the draw counts come from its saved scores.
- The Spanish and Arabic name counts were taken from the reviewer's record. No association test was run on names of other groups.
- `library_route.py` was not run, because gensim is not installed. Outside links were not opened again.

## Closure (round 2)

Same independent reviewer, 24 December 2026, on a fresh build (`dist-wordembreview`, 01:14, after the last source change at 01:03). No lesson file was changed.

**Verdict: ACCEPT.** All nine blocking defects and all minors of round 1 are answered. No new blocking defect was found.

### Checked

1. **Practice 3.** Solved by hand: (0.212, −0.492), then (0.068, −0.588), and rest at ln(1/2) = −0.69. The wording allows no second fair answer. No text, program or output before the solution gives it.
2. **First pass** (sections 1 to 5, 8, 9, 11, 12) read alone: GloVe is explained before its first output, "seed" and naive Bayes where they first appear. Nothing depends on a skipped section.
3. **`bias_words.py`**, own code with 5,000 random sets per table: 0.79, 0.60, 0.63, 0.83, 0.84 for skip-gram, 0.95 for counts, 0.37 for GloVe. Sets as large: 6 to 15%, 4% and 68%; by raw gap 15 to 22%, 4% and 81%. The program gives the same picture. The raw-gap counts for the equal-frequency names (7 to 27, and 6) and the published names (20 to 60, and 3) are in the printed output; own draws give similar shares. The page calls the pronoun result much weaker and claims no more than that about names.
4. **History.** The page, `data-provenance.md` and `research.md` agree with each other and with the times of the trial logs.
5. **Skip-gram against counts**, from `classify.json`: 9, 5 and 1 of 10 draws; +1.5, 0.0 and −0.5 points.
6. **Added sentences.** Analogies: ahead in 4 of 5 and 5 of 5 seeds; own intervals for the five-seed average are −0.07 to +0.10 and −0.02 to +0.14, both with zero. GloVe is below skip-gram and the counts in every test named. The 0.22 is printed for all five seeds. The lead over naive Bayes at 1,000 labels is 0.4 to 2.1 points.
7. **Lists and minors.** Numbers and bullets stand inside the column at all four sizes. Every round 1 minor was found corrected.
8. **Regression.** No sideways scroll, no text past the edge and no console error at 390/32, 390/16, 768/32 and 1280/16. The new part of section 11, practices 3, 5 and 7, the worked step and the further-learning list were looked at in all four. Ten page outputs equal their files, and the short program of practice 5 was run and prints what the page shows. 35 of 35 ledger hashes matched before this section was added.
9. **News text.** Own search for five-word runs in 55 places (page, shipped files, records, saved results, own lab states) against all 127,600 texts: 15 common phrases, no article text. The lab, figure, model and result files still have their times from before round 1, so the states saved in round 1 are current.

### Optional, not blocking

- The note above calls the leak-check matches chance. One is not: the balance lab of section 6 shows −0.69 when a pair is seen 5 times against 10 noise draws. That is the same balance as in practice 3, but the reader still has to make the link, so it is not a leak.
- The page could say that the pronoun list had also been scored in a trial. `data-provenance.md` says so.

### Not checked

- The full lab sweep was not repeated, because the lab files did not change. The style file did change, but only for lists.
- No vectors were trained again. `classify.py`, `evaluate.py` and `bias_words.py` were not run; their numbers were recomputed from the saved vectors and scores.
- That the name rule was fixed before its set was scored rests on the author's record and file times.
- Outside links were not opened.

## After acceptance (coordinator, 24 December 2026)

Section 11 now also says on the page that the pronouns and family nouns had been scored once in an early trial, as `data-provenance.md` already did. One sentence; no number, program, drawing or lab changed.
