# Sentence Transformers & Dense Retrieval (E5, GTE, BGE): design review record

## Design review (24 December 2026)

Independent review of `research.md`, revision 1. **Verdict: CHANGES REQUIRED** (13 items). There is one coherent lesson here: where the wrong answers come from, when they are right, what E5, GTE and BGE changed, and how to test the result. The source facts I checked are right, and the geometry is right with one condition missing. The filter arm cannot answer its question and should go. Section 1 is too thin for a reader from this module. The lesson carries about a third too many parts.

**Opened.** `research.md`; the pilot, the circle script and their output; the published Embedding Models & Vector Databases lesson (sections 1 to 9) and Hybrid Search (sections 1 to 7), as extracted text; searched passages of Contextual Embeddings, Loss Functions and RAG; the author's saved paper texts (Sentence-BERT, ANCE, RocketQA, E5, GTE, C-Pack, LIMIT v2, BEIR), searched for the cited figures; through a page reader DPR, SimCSE, Margin-MSE, GradCache, NV-Retriever and the model cards of e5-base-v2, bge-base-en-v1.5, gte-base and all-MiniLM-L6-v2; Jurafsky and Martin, chapter 11, searched for training and negatives (canonical treatment).

**Run.** The circle and four-number constructions again, with a dot-product case and lower precision. Counts over all ten packages. MiniLM, BM25 and the cross-encoder on **validation only**, through heavy.sh.

**What this review has seen of the test packages.** Counts of rows, files, repeated summaries and near-copies. No test query was scored and no test text was read. Add this to the page's note on what was seen before the test.

**Not checked.** Any training run, or its time and memory on the card. The gradient cache in the installed library. BM25 with the extended grid. E5's claim on batch size up to 32,000. E5-mistral, BGE-M3, multilingual E5 and Lin, Nogueira and Yates. The successors beyond a licence line. Word Embeddings and CLIP were not opened.

### The author's six questions

1. **Reminders for pooling, metrics and cross-encoder: yes.** Both LLM-module lessons teach them fully, with labs. But section 1 must then carry more (item 1).
2. **Filter arm: no.** Teach the failure from the pilot (item 3).
3. **Shared label primary: yes**, with each distinct summary counted once and near-copies as a second check (item 5).
4. **Budget: 15 runs**, spent differently (item 4).
5. **Four-dimensional construction: one deeper paragraph and the program, no lab.** It is what makes the LIMIT claim honest (items 7 and 8).
6. **Prefix arm instead of BM25: no.** A prefix arm must start at stage one, so it costs six runs, not three. The need for role marks can be shown without training (item 6).

### REQUIRED

1. **Make section 1 enough on its own.** Embedding Models itself asks for RAG, k-NN, k-means and Loss Functions. Hybrid Search asks for RAG, attention and masked language modelling. A reader of this module has not met that chain. List only Contextual Embeddings and Loss Functions as required, and the two LLM lessons as helpful. Give section 1 about 400 words, one drawing and **one worked example that the rest reuses**: three queries and three passages, their cosines, the softmax share of one row at a stated temperature, the push on each wrong passage, and the reciprocal rank of one list. Add one sentence each for BM25 and for a cross-encoder.
2. **Say what the task is.** Finding a docstring's body from its summary is the same task as in Embedding Models section 4, on other packages: say so and link. Both parts have one author and share vocabulary (52% of the query's words are in its own passage). That favours word matching, as BEIR's labels do. The page may compare methods on this task. It may not say how BM25 or dense search serves people's own questions.
3. **Drop arm D and the teacher's filter from the experiment.** On 220 validation queries that have a known right alternative, the cross-encoder scored as follows:

   | Passage | Count | Below 0.1 | Median |
   | --- | --- | --- | --- |
   | own | 220 | 23% | 0.84 |
   | same summary | 90 | 14% | 0.89 |
   | near-copy of the own passage | 203 | 29% | 0.75 |
   | other mined | 440 | 30% | 0.47 |

   "Below 0.1" keeps near-copies as often as other passages, so it cannot do the job the arm would test. The area under the curve, same summary against other, is 0.63. A rule without a teacher would change too little to measure: known right answers are 2.2% of MiniLM's top 20. Print this table in section 4 as the lesson: check a teacher on known right answers before trusting it. RocketQA did so, and found over 90% of its selections correct by hand; its teacher was trained on that collection.
4. **Three arms, fair rates, 15 runs.** Arms: random, BM25, mined by the model. Remove known right answers (same summary, Jaccard 0.5 or more) from **both** BM25 and mined lists, and print how many. Stage one: one fixed rate, three seeds (3 runs). Stage two: both rates for each arm on seed 0 (6 runs), the better one on validation reused for seeds 1 and 2 (6 runs). The design's plan tunes only on stage one and could favour random. BM25 gets its extended grid; that is equal care.
5. **Say what the experiment can show.**
   - *Size.* On validation the paired interval for two close systems is about 0.007 either side, and 0.015 for two different ones. The test is larger, so expect about 0.006 and 0.013. Smaller gaps will read "no difference found".
   - *Packages.* MiniLM scores 0.40 on statsmodels and 0.60 on scikit-image, while MiniLM and BM25 differ by 0.025. The package matters far more than the method. Show the three test packages separately and write "these three libraries" in each result sentence.
   - *Seeds.* Claim a difference only if the interval excludes zero **and** all three seeds agree in sign.
   - *Labels.* Score each distinct summary once (3,452 of 3,770 test rows). Identical queries give identical rankings, so repeats add no evidence. With strict labels a perfect system reaches only about 0.96 on validation. 31% of test rows have a near-copy inside the test set (1,165), which the shared label still calls wrong: add a third scoring that accepts them.
6. **Prefixes: measure the problem, not a cure.** With MiniLM on validation, another *question* scores above the right passage for 87% of queries, and MRR@10 falls from 0.445 to 0.205 when questions are added to the searched set. E5's paper gives this reason itself (paraphrases of the query in the collection). Print it, say that a searched set full of questions is our own construction, and do not claim that a prefix repairs it.
7. **Circle: state the condition.** Exactly n pairs holds for distinct **unit** vectors, or cosine. With dot product and free lengths I found up to 8 pairs for 6 passages and 12 for 9. The reason in one line: a query on the circle has its two nearest points side by side. In three dimensions 3n - 6 needs general position and n of at least 4.
8. **LIMIT: word it from the paper's own evidence.**
   - The four-number proof is correct (identity to 1e-15; all pairs win for n = 12, 46 and 100). It holds in 32-bit numbers too. In 16-bit numbers 869 of 1,035 pairs survive at n = 46. So precision is a limit that grows with n, not an impossibility at 46.
   - The paper's curve is what an **optimiser** reached with free vectors, fitted on small sizes and extended. Its table gives 10 passages at four dimensions, where the construction places 100. So 219,000 at 384 dimensions is not a ceiling: write "their optimiser's curve, extended, gives".
   - Add the authors' own counter-check: training on similar questions hardly helped (recall@10 up to 2.8), while training on the test questions did. They conclude that the failure is not a change of domain. They also say real models do much worse than the bounds. Then our sentence is safe: the failure at 46 passages is not explained by geometry alone, and its cause is open.
   - The paper's abstract does speak of a fundamental limit. Report that as the authors' view.
9. **E5, GTE, BGE table.** Checked and right: 1.3 billion to 270 million; 34.9 to 40.7 and 50.0 to 51.6; the 0.5 gain from a BM25 negative; "not yet"; GTE's 800 million, exact duplicates only, 16,384 and no gain beyond about ten thousand; 128 and 16; BGE's 100 million, 19,200 and one mined negative. Keep the note that BGE's paper is mainly about Chinese models. All three cards give the MIT licence. Every row marked † must be read in the paper, and an abstract-only source supports only its abstract.
10. **Successors: at most four rows, with date, licence and "maker says".** Harrier's model card gives MIT, so that gap can be closed. I could not read EmbeddingGemma's card: write "not confirmed by us" or drop it.
11. **Near-copies between parts.** 29 test rows are near a training passage at Jaccard 0.5, almost all NumPy against SciPy, and 4 are near a validation passage. 31 test summaries also occur in training. The planned removal covers these: print the counts. BERT met no labels from this task. MiniLM may have met these very docstrings, so it stays a reference and is never ranked against the arms.
12. **Licences and credit.** Name package, version and licence beside every docstring shown, on the page. NumPy's metadata lists five licences, and Matplotlib's is its own. SciPy ships copied code under `_lib/array_api_compat` and `array_api_extra`: skip it. Show text only from files whose notice was read.
13. **Shorten: eight sections, two labs, six programmes, six tasks.**
    - Fold section 6 (gradient cache) into section 7 as one deeper paragraph beside batch size. Drop drawing 6 and task 4.
    - Make lab B a drawing with six fixed points and its list of pairs. Drop task 6.
    - Keep lab A and lab C. Lab A shows the teacher's score beside the audit.
    - Programmes: `build_pairs`, `by_hand` (Sentence-BERT's loss, the two teacher targets, the gradient cache check), `mine_negatives`, `train_encoder` (with the library check), `top_two`, `evaluate`.
    - SimCSE: two sentences.

### Overlap

- Embedding Models owns the similarity matrix, temperature, the gradient and a first hard negative. Section 3 here must start where that ends: "which wrong answers, and from where?" It needs no second derivation.
- Embedding Models already names Sentence-BERT, E5, GTE and prefixes in one paragraph. This lesson owns what each changed. No contradiction found.
- Hybrid Search shows a cross-encoder failing outside its domain on product codes. Our teacher table is the same fault met in training: link it.
- Loss Functions owns triplets and semi-hard mining: one line.
- Hybrid Search and RAG keep fusion, reranking depth and diagnosis.
- The canonical chapter gives one paragraph to iterated negatives. The design's wider treatment is justified by ANCE and RocketQA.

### Checked and sound

- Pilot counts: 12,099 and 2,667 rows, 787 near-copies, 12.8% with a twin. My ties rule gives a strict MRR of 0.404 where the author's average rank gives 0.400.
- Splitting by package, removal of near-copies, saved ranks, a test opened once, and sentences written before the result.
- ANCE, RocketQA, DPR, NV-Retriever, SimCSE, Margin-MSE and Sentence-BERT figures as in the ledger. DPR's second BM25 negative scored 76.4 against 77.3. NV-Retriever's miner was a strong 7B model, so its rule would not carry over to a miner trained for 300 steps.

### Suggestions

- Open with one query whose nearest text is another question. It motivates the whole lesson.
- In section 9, state the pattern in one line: labels made with word matching favour word matching (BEIR: ANCE 0.654 to 0.735 after judging, BM25 0.656 to 0.668).
