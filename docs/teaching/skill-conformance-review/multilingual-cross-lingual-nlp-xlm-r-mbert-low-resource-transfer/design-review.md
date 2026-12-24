# Multilingual & Cross-Lingual NLP (XLM-R, mBERT, Low-Resource Transfer): design review record

## Design review (24 December 2026)

**CHANGES REQUIRED**, 12 items. The scope, the published evidence and sections 1, 3, 4 and 7 are sound. The trained-encoder experiment and its gate are **not approved**. A counting experiment on the same twins takes their place: it needs no pretraining, runs in seconds on the processor, and already gives a clear result in my check.

**Opened.** The design in full. XLM-R (Table 1), Dufter & Schütze 2020 (setup, Tables 1 and 2) and K et al., as text. The author's extracted texts of Conneau, Wu et al., Keung et al., SIB-200, MAD-X and Chau et al. at the cited numbers. The endings of Machine Translation, Contextual Embeddings and Word Embeddings; the manifest and the shared terms.

**Run (processor only, AG News training rows, one split).** The counting experiment below; the hand numbers. Scripts: `nlpcv-rev/ml/` in the scratchpad (`prep.py`, `prepb.py`, `r1.py` to `r4.py`).

**Not checked.** No encoder was trained. The other papers of the claim ledger were not opened.

### Why the gate should not be run

- The design cites Dufter & Schütze for the small twin (.70), but that score comes from a corpus in which **the same sentences occur in both languages**. Their Table 2 has the case planned here, different sentences for each language: the overall score falls to **.25**. The design leaves this out.
- Their model has 12 layers and trained for 100 epochs. The planned one has 3 blocks. Our corpus is larger, so failure is not certain, but nothing cited makes success likely.
- If the gate fails, six more trainings only document our own small model. If it passes, the result repeats K et al. and Dufter & Schütze under easier conditions. Neither is worth up to 14 graphics-card runs with a queue waiting.

### What the counting experiment shows (my check)

30,000 articles for A and 30,000 others for B, 2,000 words each; counts of neighbours within 4 words; 100 numbers per word. Each language gets its own word vectors. A rotation is learned from a list of known word pairs. A topic classifier is trained on 4,000 A labels and scored on 2,000 B articles. The most common topic gives .27; the classifier reaches .84 on A.

| Known word pairs | Rotation | Using only the listed words |
|---|---|---|
| 0 (no rotation) | .29 | - |
| 20 | .41 (.27 to .52) | .30 |
| 50 | .64 | .35 |
| 100 | .76 | .43 |
| 300 | .82 | .59 |
| 600 | .83 | .71 |

(Means of five draws of the pairs. With every word translated correctly, a bag-of-words classifier gets .83.)

- B's words in random order: .27 with 100 pairs, .29 with 600. The pairs alone do not carry the task; the likeness of the neighbourhoods does.
- 200 pairs, of which a share is wrong: 25% .76, 50% .62, 75% .48, all wrong .29. This is the "misleading spelling" question.
- Less text in B: 1,000 articles .54 (100 pairs) and .65 (600 pairs); 5,000 articles .66 and .79.
- Matching words by frequency rank: .25, .28, .34, .33 for groups of 1, 5, 20, 50. Starting the rotation from ranks and refining it 25 times gave .19 and .39. The frequency trick does not decode the twin here.
- B labels alone, bag of words: about .34 with 20, .52 with 100, .73 with 500.

### REQUIRED

1. **Replace E1.** Drop the 12 trainings, the gate and the retry. Run the counting experiment with: 0, 20, 50, 100, 300, 600 pairs; real against random order in B; share of wrong pairs; 1,000, 5,000 and 30,000 articles in B. Five splits into A and B, five draws of pairs in each. Write `plan.md` first. Choose vocabulary size, window, vector length and penalty **inside A only** (one half of A plays the twin).
2. **Use fresh test rows.** Take 8,000 training rows no one has scored: positions 112,000 to 119,999 of the seed-9 order in `prep.py`. Leave the AG News test file closed, since Word Embeddings used it. Remove repeats and near copies first. My numbers above come from rows 110,000 to 111,999: use those for development only and do not print them as results.
3. **Rivals in the same table:** only the listed words; frequency ranks with the group width chosen inside A; length only; most common topic; every word translated correctly (upper reference). The listed-words rival matters most, because the pairs are a dictionary. State the lead over it.
4. **Say what the twin shows and what is built in.** Beside the table: "The twin has the same grammar, word frequencies and subjects as English. It shows what is enough when all of these match. It does not show that real languages match." Never write that a real language needs a certain number of pairs.
5. **Section 5: two steps, clearly divided.** First our experiment: likeness of neighbourhoods plus a few fixed points carries a task. Then: "mBERT and XLM-R are given no word pairs. What fixes the points there?" Answer from published tests only: K et al.; Conneau, Wu et al. (own symbols cost little, separate layers cost much, single-language models can be rotated onto each other); Dufter & Schütze with **both** figures, .70 with the same sentences and .25 without. Say that our method is not a small XLM-R.
6. **Replace E2.** Use the same rows: 0 B labels with 100 pairs against 20, 100, 500 and 2,000 B labels alone, and both together. Lauscher et al. stay beside it for real languages. No saved encoder is needed.
7. **Section 4: bring in the repair.** The turn is now needed for section 5, so it belongs to the first route. After centring fails on the 180-degree turn, show the rotation learned from two known pairs of points, by hand. Lab A gets one more setting: no repair, centre, centre and turn. State the warning case (a sample of one topic) in the lab too.
8. **Lab B: new question, "How many known words does it take?"** Controls: number of pairs; amount of text in B; real or random order. Saved results of item 1, with the listed-words rival drawn as a grey line. Every state must agree with the sentence beside it.
9. **Section 6: use our own small-text curve** (1,000, 5,000, 30,000 articles) before the published figures. Say that rereading does not appear in it, since counts are not resampled. The 39-fold rereading stays as arithmetic, marked "assumes that file size stands for text".
10. **Section 7: three warnings with numbers.** (a) The average: mBERT 66.3 with English, 65.2 without, 50.4 for Swahili. (b) Labels of the target language that chose the model are not zero-shot: Keung et al., runs within 0.9 points on English differ by 15.0 on French topics. (c) XNLI's test texts were translated from English, so they may be easier or odder than texts written in the language. Give the first figure as "accuracy, three possible answers, 33.3 by guessing".
11. **People and wording (section 8).** Open the plan with questions to the people concerned: who speaks and writes the language, in which script and variety, what they want from the tool, who checks its answers, who agreed to the use of the texts, what a wrong answer costs them. Write "language with little text available to us", "the language this model serves worst". Not "weak", "small", "exotic" or "simple" for a language. Replace "family model": AfriBERTa's languages are from one region and several families. Write "a model for a group of related or neighbouring languages".
12. **Foreign example lines.** Write no Spanish or German sentences yourself. Two single words are enough, *hotel* and *Gift*, checked in a dictionary and named as such. For whole sentences use the FLORES sample, which was translated by professionals. The note "not checked by a speaker" is then not needed.

### Answers to the seven questions

1. **Twin as main experiment:** yes, but with counted word vectors, not a trained encoder (items 1 and 4).
2. **Shared letters:** keep the question as "wrong pairs"; it costs nothing now. No reversed-order twin. The four twins become settings of one experiment, so none has to earn trainings.
3. **E2:** worth its place in the cheap form (item 6).
4. **Rotation:** yes, it lives here, in the main text and not optional. I found no published lesson that teaches it.
5. **Lab B:** saved results are enough, with the new question (item 8).
6. **Test rows:** fresh training rows, not disclosure (item 2).
7. **Gate:** not acceptable. The 40% line and the stop rule were fixed before scoring, which is right. But the retry changes the vocabulary and the length of training together, so after it the question is "does some setting work". One seed also cannot tell a late start from none.

**AG News:** the plan is right: counts and scores only, no text, word list or weights. The vectors of our experiment stay unshipped too. The programs read the reader's own copy and carry a small made-up demo. Apply the shared rule for "#39;" before counting.

**Time and memory.** My check took 17 to 27 seconds to prepare one split and under 30 seconds for each group of scores, on a busy processor. Five splits: a few minutes, below 2 GB by estimate. No graphics card.

### Load and prerequisites

Join sections 2 and 3 ("One table of pieces, one training"), so eight sections. Three labs are fine. Prerequisites: keep the three; add "Word Embeddings (Word2Vec, GloVe, FastText)" as helpful and recall in two sentences how neighbours become vectors. Programs: `twins.py` and `transfer.py` become one processor program; drop `few_labels.py`.

### Overlap

- **Machine Translation** and **Contextual Embeddings** are published now: link them. Both name this lesson as "(planned)"; their links need updating when it is published. So does Word Embeddings, which promises "one space between languages": item 5 keeps that promise.
- **Vocabulary Design, Masked Language Modeling, Transfer Learning:** borders clean.
- **The three evaluation topics:** still planned; names without links.

### Checked and sound

- Averages 66.3 / 65.2 and 188^0.3 = 4.8, 188^0.7 = 39. mBERT's row read in the original: Swahili 50.4 is the lowest, average 66.3. That row is marked N models, so a model was chosen for each language on its own development labels, as the design says. The XLM-R rows (80.9, worst 73.8) also match, and so do the gains over translating the test: Swahili +7.2, Urdu +7.0, English −2.2. The eight-point case: 2 of 4, 4 of 4, 0 of 4.
- Found as cited: Dufter .70 and .01; Conneau, Wu −22.6 and −38.7; Keung 0.9 and 15.0; SIB-200 69.1 and 48.7; MAD-X 32.6; Chau 76.7 and 82.8.
- The table of outcomes written before the run is good practice. Rewrite it for the new experiment, with "the listed words do as well as the rotation" as one row.

### Suggestions

- In section 5 show one B word with its five nearest A words before and after the rotation, as symbols and made-up glosses, not as an AG News list.
- Print accuracy by topic once: a rotation may confuse business with science more than sport.
