# Word Embeddings: design review record

## Design review (23 December 2026)

Independent reviewer; the author's files were not edited. **Verdict: CHANGES REQUIRED.** The teaching plan is good: the hand corpus, the PMI target, the ignore-the-relation baseline and the frequency check are all worth keeping. The changes are mostly about evidence.

**Opened by the reviewer:** SLP3 ch. 5 (section list and passages, from the author's saved text); Linzen's setup and results table; the published Science paper by Caliskan et al. (table). **Run** on the author's saved vectors: `nlpcv-rev/we_hand.py`, `we_check.py`, `we_down.py` in the scratchpad.

### Questions decided

1. **CBOW:** fold it in, but after §5, not inside §4. It uses the noise words §5 explains, and it now interrupts the step from §6 (the PMI target) to §8 (fit the counts directly). Make it a short closing part of §5 with drawing 6: same trick, arrows turned round, neighbours averaged. Make no speed or quality claim unless `skipgram.py` measures one.
2. **The small analogy result is acceptable** beside Linzen's figures, on three conditions. Say that his vectors come from English Wikipedia. Say that the direction differs: his "common capitals" goes from capital to country (Athens to Greece), ours from country to capital, so the cells are not comparable. Word our result as "with 30 countries we cannot tell the offset from the plain neighbour", never "the offset adds nothing". Show the published result first, then ours as the same check on a small corpus.

### What the evidence can and cannot carry

| Result | Reviewer's check | Needed before the page states it |
| --- | --- | --- |
| Offset 0.439 against neighbour 0.467 | Resampling countries: difference between -0.14 and +0.08. The other saved skip-gram run (300 words removed) gives 0.443 and 0.433, the opposite order. PPMI + SVD difference -0.10 to +0.09 | 5 seeds, interval over countries. State "no detectable difference". The 870 questions rest on 30 countries |
| Window 1 (0.377 / 0.136), BERT table (0.526 / 0.105) | Not rerun; large gaps | interval over countries; the fits are fixed, so no seeds |
| Window 1 and 10 neighbours | A few chosen words | say they were chosen, and add one count over all listed countries, such as the share of neighbours that are places |
| Fit of the dot product, 0.28 to 0.91 | Code read; target is right | 3 seeds, show the range |
| Unseen words, 0.650 against 0.511 | Not rerun; interval is over words only | 3 seeds and 3 held-out draws, plus the planned upper reference. State the "5 letters or more" filter |
| Corpus-size curve | One random subset per size | 5 subsets per size |
| Neighbour lists and "nurse" | One seed | name the seed; say which neighbours recur in other seeds |
| WEAT | See change 2 | 5 seeds |
| Few labels | See change 3 | 5 vector seeds, 10 label draws |

### REQUIRED

1. **Apply the table above.** Report spread as a range over seeds or an interval, and name the thing resampled. SVD gives the same answer each time, so its spread comes from data, not seeds.
2. **Bias section.** 2,000 random sets are enough; report zero hits as "fewer than 1 in 2,000", not 0. Four repairs are needed.
   - (a) The random pool may draw the test's own words ("executive", "office" and "management" are near "bill" in count). Exclude them. The result barely moves: skip-gram 1.70 against 0.41 (sd 0.48), GloVe 1.36 against 1.31 (0.26).
   - (b) Six of the eight female names occur fewer than 40 times and none more than 59, and §11 teaches that such vectors are unreliable. Add names matched in frequency on both sides, all seen at least 50 times. The reviewer's trial with ten pairs gives skip-gram 1.35 and PPMI + SVD 1.37 (permutation p about 0.0004), but **GloVe -0.21** (p 0.69). This supports the section's point better than the background alone. Those pairs were hand-picked, so choose names by a stated rule, for example the other name lists in Caliskan et al., before looking at scores.
   - (c) State the claim as: in these vectors, from this news corpus, male names sit nearer career words than female names of similar frequency. Many names belong to a few public figures, so this may reflect who was in the news. It is not a measure of society, of news in general or of GloVe as a method.
   - (d) Report the raw difference beside d_WEAT, because d divides by the spread within the chosen words. By raw difference the skip-gram background is reached about 1 time in 90, not never.
3. **Few-label comparison.** Tuned TF-IDF whose word weights come from all the text is fair but not sufficient: it still cannot share evidence between words. Add TF-IDF reduced by SVD to 100 dimensions, fitted on the same unlabelled text. Reviewer's trial, regularisation tuned inside the labels, 10 balanced draws:

   | Labels | TF-IDF, labels only | TF-IDF, all-text weights | TF-IDF + SVD on all text | PPMI + SVD words | Skip-gram |
   | --- | --- | --- | --- | --- | --- |
   | 40 | 0.528 | 0.544 | 0.629 | 0.791 | 0.803 |
   | 200 | 0.736 | 0.740 | 0.788 | 0.851 | 0.852 |
   | 1,000 | 0.833 | 0.835 | 0.832 | 0.869 | 0.864 |

   Add naive Bayes on label-only TF-IDF as well (complement version, default settings): 0.542, 0.757 and 0.854. At 1,000 labels it is within about 0.01 to 0.015 of the vectors, so the advantage is nearly gone there.

   The gain survives but is smaller than the draft's 0.813 against 0.463, which came mainly from an untuned baseline. Skip-gram and PPMI + SVD do not differ here. Also score the test articles with no near-duplicate in the training text: Text Preprocessing finds that 16% have one, and the vectors have read those copies.
4. **GloVe settings.** The saved run used window 10 with 1/distance weights, while skip-gram and SVD used window 5; "common settings" says otherwise. The planned cut to words seen 20 times would remove amy, joan and donna and break the bias section, and it saves little: 7.1 million cells against 8.5 million at window 5 with the common vocabulary. Use window 5 and minimum count 5. Skip-gram uses only its centre table; GloVe adds both. State this. "Same number of passes" does not apply to GloVe; say so.
5. **Route.** The first pass skips §11, but §12 needs its rare-word point. Move the "nurse" example into §10, or put the first half of §11 on the first pass.
6. **CBOW update.** The trainer gives every neighbour the whole gradient, although the neighbours were averaged. The exact gradient divides by their number. This follows common word2vec code, but it will not match autograd. Teach the difference, as already planned for FastText, and make the check test the version the page states.
7. **Symbols.** Use nlpcv-terms.md. The bias effect stays d_WEAT, and GloVe's weight is f(X) with its argument always shown.
8. **Licence.** No planned figure, lab or programme prints article text: labs A to C use the hand corpus or formulas, D to F use word lists and numbers. Keep it so. Programmes print counts, scores and single words only, never a sentence, a context window or a misclassified row; `leak_check.py` or the provenance note should state this. Leave BERT's neighbours of "nurse" off the page, since the list holds a demeaning association that would need its own discussion.
9. **Sources.** WEAT's 1.81 is confirmed in the published Science table (8 x 2 target names, 8 x 2 attributes, p 10^-3). Cite the Science paper, not the arXiv draft. Read before citing: the `word2vec.c` line, `fasttext.cc` and `model.cc`, the fastText and gensim option pages, and Model2Vec. Bolukbasi and Gonen were read as abstracts only, so read the parts that support "removal hides the bias" or cite just that sentence.

### Checked and sound

The hand corpus reproduces: 19 words, 138 counts, tea/coffee 0.917 with 0 meetings, car/van 0.577, tea/car 0.167, PMI 0.833. The target log[#(w,c) / (k #(w) P_n(c))] and its conditions are right. The rest of the ladder is in a workable order.

### Suggestions

- Lab A: at window 1 tea and coffee have identical rows (cosine 1.0), and at window 3 "old" is nearer to car than "van" is. Mention both; they show what so small a corpus does.
- Name the cleaning step a "recipe" and link Text Preprocessing & Cleaning. This lesson drops 401 repeats and that one counts 289, because their keys differ (here digits are removed). One sentence avoids confusion.
