# Word Embeddings (Word2Vec, GloVe, FastText): design and research record

Stage 1 design, 23 December 2026. Topic id `word-embeddings-word2vec-glove-fasttext`; short name `word-embeddings`; module NLP, Computer Vision & Multimodal AI, section Text Foundations & Representations. The catalogue entry has no blueprint and there is no topic note, so the plan below was drafted here. The unassigned inbox was read; its one entry (bit manipulation) is not relevant.

Nothing is built. Trial scripts and logs are in the session scratchpad folder `wordemb/`. Numbers marked **trial** come from those runs. They guided the design and are rerun by the published programmes before any of them reaches the page.

## 1. Plan (drafted blueprint)

- **Summary.** Give each word a vector learned from the words around it, understand exactly what each training objective asks for, and test what the vectors do and do not contain.
- **Level / depth.** foundation / core, with marked deeper parts.
- **Prerequisites (exact catalogue titles, all published).** Vectors, Matrices & Tensor Operations (dot product, length); Linear & Logistic Regression (sigmoid, log loss, gradient step); Matrix Decompositions (SVD, QR, Cholesky, LU) (used once, for truncated SVD). Cosine is recalled in place. PMI is taught in place, with a link to Mutual Information & Information Bottleneck.
- **Helpful, not required.** Text Preprocessing & Cleaning (Tokenization, Normalization, Deduplication) (planned), for how the token list was made.
- **Outcomes.** The learner can:
  1. build a co-occurrence row by hand and say why two words that never meet can still have similar rows;
  2. compute PMI and explain what the window size changes;
  3. carry out one skip-gram negative-sampling update and derive the score it pushes each pair towards;
  4. state what GloVe fits, and why log counts turn ratios into vector differences;
  5. build a vector for an unseen word from its character pieces and say when that misleads;
  6. test similarity and analogy claims against baselines, including the baseline that ignores the relation;
  7. compute a WEAT score, then check it against frequency-matched words;
  8. decide when a static table is still enough.
- **Title.** Keep. PPMI with SVD and CBOW are included as support and need no title change.

## 2. Scope and overlap decisions

Searched topic sources, labs and curriculum for word2vec, GloVe, fastText, skip-gram, negative sampling, PMI, co-occurrence, WEAT and distributional.

| Match | What it covers | Decision |
| --- | --- | --- |
| Embedding Models & Vector Databases | sentence encoders, pooling, cosine versus dot, InfoNCE, vector search | Different goal. Link for sentence vectors and search. Only a one-line cosine recall here. |
| Loss Functions (CE, MSE, Focal, Contrastive, Triplet) | InfoNCE as choosing one candidate | Link in one sentence: InfoNCE compares candidates with each other; negative sampling makes separate yes/no decisions. |
| Mutual Information & Information Bottleneck | pointwise information, in bits | Link. Teach only the word-pair form here, in nats, and say so. |
| Matrix Decompositions | SVD | Link; use truncated SVD without re-deriving it. |
| Recommender Systems; Link Prediction, Knowledge-Graph Embeddings & Heterogeneous GNNs | sampled negatives and factor models for other data | Link in the ending as the same trick on other data. |
| Dynamic Tokenization | PMI as a pair-selection statistic | No overlap in goal. |
| Byte-Pair Encoding (BPE), WordPiece, SentencePiece, Unigram | learned subword pieces | Link. Contrast in one paragraph: FastText uses all overlapping pieces and still outputs one vector per word. |
| Algorithmic Fairness Definitions & Impossibility Results | fairness of decisions | Link. This lesson measures associations in vectors, not decisions. |
| Contextual Embeddings; Sentence Transformers & Dense Retrieval; Text Classification, NER & Sequence Labeling (all planned) | next representations and tasks | Teach only the limit that motivates them (one vector for "bank"). No section anchors. |

The ownership table fits. PPMI and SVD are needed because the negative-sampling result is a statement about PMI; no other row owns them.

**Not covered, with reason.** Hierarchical softmax (named in one sentence as the other shortcut); NCE theory (one sentence, with source); phrase detection; retrofitting; cross-lingual alignment (belongs to Multilingual & Cross-Lingual NLP); debiasing algorithms in detail (one paragraph on projection and its known failure); historical change of meaning.

## 3. Data

**Hand-worked corpus.** Seven short sentences written for this lesson (window 2 on each side, no words removed, 19 word types, 138 ordered counts):

1. we drink hot tea at breakfast
2. we drink hot coffee at work
3. they drink cold tea at lunch
4. they drink cold coffee at lunch
5. we drive the red car to work
6. they drive the red van to lunch
7. we wash the old car at work

Checked values: tea and coffee co-occur 0 times. Cosine of count rows: tea/coffee 0.917, car/van 0.577, tea/car 0.167. PMI(tea, at) = ln(2·138/(8·15)) = 0.833.

**Real corpus.** AG News training split, local HF cache revision `eb185aa…`: 120,000 news texts, 119,599 after removing exact duplicates of the cleaned text, 4,386,010 kept tokens, 26,783 words seen at least 5 times. Cleaning keeps lower-case letter runs only, so digits and case are lost; the page says so. The dataset card (read 23 December 2026) lists the licence as unknown and describes research and other non-commercial use. Therefore no article text is republished. The page and `public/` carry only counts, small derived tables and short word lists, and `data-provenance.md` states this.

**Why this corpus.** It is real, already on the machine and small enough to train on a CPU. It is news from around 2004, which shows plainly in the neighbours. That is a teaching point: vectors describe their corpus.

**Large-corpus reference.** The input embedding table of the cached `bert-base-uncased`. It is a static table, but trained as the first layer of a transformer, not by word2vec. It is shown once as "a table trained on far more text", never as a word2vec result.

**Test sets.** WordSim-353, SimLex-999 and the Google analogy set are not on this machine. The lesson explains them from their papers and does not report scores on them. The analogy lists (30 country–capital, 25 singular–plural, 11 gender pairs) were written for this lesson and are described that way.

## 4. Trial results that shaped the lesson

Common settings: 100 dimensions, minimum count 5; window 5 for skip-gram and PPMI. **Correction (stage 2): the saved GloVe trial used window 10 with 1/distance weights, not window 5.** Skip-gram with k = 5, noise exponent 0.75, subsampling 1e-4, 3 passes. The PPMI model uses the same window and exponent, then SVD to 100 dimensions. One seed unless stated.

1. **Window size changes the kind of similarity** (PPMI + SVD). Window 1: baghdad → falluja, gaza, fallujah, najaf, jerusalem; microsoft → novell, aol, sun, oracle, google. Window 10: baghdad → iraqis, guardsmen, iraqi, insurgents; microsoft → msft, windows, ziff, redmond. Same kind of thing versus same topic.
2. **Analogies: the offset often adds nothing here.** Accuracy over all ordered pairs of pairs, full vocabulary:

   | Model | Relation | Offset, inputs excluded | Offset, inputs allowed | Nearest neighbour of b only |
   | --- | --- | --- | --- | --- |
   | Skip-gram, window 5 | capitals (870) | 0.439 | 0.031 | 0.467 |
   | PPMI + SVD, window 5 | capitals (870) | 0.525 | 0.055 | 0.533 |
   | PPMI + SVD, window 1 | capitals (870) | 0.377 | 0.097 | 0.136 |
   | Skip-gram, window 5 | plurals (600) | 0.210 | 0.010 | 0.160 |
   | BERT input table | capitals (812) | 0.526 | 0.000 | 0.105 |

   The honest lesson is the middle one: a score near 0.5 looks impressive until the last column is added. The offset does carry information at window 1 and in the large-corpus table. The questions share 30 country pairs, so they are not 870 independent trials; intervals must resample country pairs. The BERT row searches a smaller candidate list (15,831 words) and must say so.
3. **Rare words are unreliable.** "nurse" occurs 16 times; its skip-gram neighbours are lieut, frail, appendectomy, sagan at cosine 0.97. A high cosine is not evidence of a good vector.
4. **Opposites are close.** rose → fell; good → bad. Shared contexts, not shared meaning.
5. **What negative sampling fits.** Correlation between the learned dot product and the derived target, by pair count: below 2, 0.28; 2–10, 0.53; 10–50, 0.78; 50 and over, 0.91. The dot products also sit below the target on average (count ≥ 50: −1.26 against −0.91). The result holds best where data is plentiful. The page must say this is a fit in 100 dimensions after three passes, not the exact optimum.
6. **Unseen words.** 300 words with 20–200 occurrences were removed from training. The test asks whether the pieced-together vector scores the word's real context words above random context words (AUC). FastText pieces 0.650; the average input vector 0.511; a random word's vector 0.513. Paired difference from the average vector 0.12–0.15 (95% bootstrap over words); better for 87% of words. Good case: assassinate → assassinated, assassin. Bad cases: cameroon → camera, cameras, cameron (AUC 0.42); allied → tallied, rallied (0.50). The build adds an upper reference: the same test for the same words when they were in training.
7. **Bias score and word frequency.** WEAT, male/female names against career/family, using the published word lists:

   | Vectors | Effect size d | Average d for random words of matching frequency (sd) |
   | --- | --- | --- |
   | Skip-gram | 1.70 | 0.39 (0.48) |
   | PPMI + SVD | 1.57 | 0.30 (0.48) |
   | GloVe | 1.36 | 1.32 (0.26) |

   In this corpus the female names are far rarer (donna 6, amy 10; john 2,020, bill 1,285). For GloVe, frequency alone gives the same score, so its 1.36 is not evidence of a gender association. For the other two, frequency does not explain the score. With pronouns and nouns (he, man, son / she, woman, daughter) d is 0.70–0.90 and the evidence is weak. This is the strongest finding of the lesson: the same number can mean two different things. The names double as public figures ("bill" is also a law), which is a stated limit.
8. **Useful downstream.** AG News topic classification, frequency-weighted average of word vectors plus logistic regression, test articles that duplicate a training text removed, five label draws:

   | Labels | Skip-gram | PPMI + SVD | GloVe | TF-IDF | Random vectors |
   | --- | --- | --- | --- | --- | --- |
   | 40 | 0.813 | 0.799 | 0.738 | 0.463 | 0.301 |
   | 200 | 0.854 | 0.847 | 0.799 | 0.724 | 0.335 |
   | 1,000 | 0.865 | 0.862 | 0.823 | 0.835 | 0.405 |

   The gain is large with few labels and shrinks with more. The vectors saw all training texts without labels; TF-IDF saw only the labelled ones. In the build every method gets the same unlabelled text where it can use it, and regularisation is chosen by cross-validation inside the labelled set. A first try with a sentence encoder (all-MiniLM-L6-v2) used stripped text and an untuned classifier, so it is not a fair comparison and is not used; the build repeats it on raw text.
9. **GloVe trailed on this corpus.** One setting, one seed, no tuning. The page says that and does not rank the methods. Levy, Goldberg and Dagan (2015) is the source for why such rankings depend on settings.

**Not measured yet.** Agreement between seeds, CBOW, and FastText trained on the full vocabulary. The seed runs were stopped to free the shared computer. Sections 7 and 11 wait for these runs in the build; if seeds turn out to agree well, §11 will say so.

## 5. Concept ladder (reading order)

Each row: what it needs → what it adds → the question that leads on. Deeper parts are marked D and stay visible.

| § | Needs | Adds | Leads to |
| --- | --- | --- | --- |
| 1. A word number says nothing about the word | vectors | One-hot vector; every pair has dot product 0; an embedding table row is the one-hot vector times a matrix | Where could useful numbers come from? |
| 2. Describe a word by its neighbours | §1 | Window, co-occurrence row, cosine recall; tea and coffee never meet but share neighbours (first- versus second-order); window size | Common words such as "at" dominate the counts |
| 3. Count surprise, not frequency | §2, log | PMI, positive PMI, why rare pairs inflate it; truncated SVD gives short dense vectors | The table grows with the square of the vocabulary. Can we learn short vectors directly from text? |
| 4. Predict the neighbours: skip-gram | §1–3, logistic regression | Centre and context tables; softmax over the vocabulary and its cost; turn it into "real pair or noise?"; one update by hand | Which noise words, and how many? |
| 5. Noise words and practical settings | §4 | k, the 0.75 exponent, dropping frequent words, random window size, min count | What score is this training actually aiming for? |
| 6. What negative sampling optimises (D for the derivation) | §3, §5 | Per-pair loss, its minimum x* = log[#(w,c) / (k·#(w)·Pn(c))]; with Pn equal to context frequency this is PMI − log k; conditions; not a softmax probability | Skip-gram predicts neighbours from the word. Turn it round? |
| 7. CBOW: predict the word from its neighbours | §4 | Average the context vectors, one prediction per position; speed and smoothing trade-off | Both revisit the same pairs again and again. Why not fit the counts once? |
| 8. GloVe: fit log counts | §2, §6 | Ratio idea (ice/steam); differences of dot products as log ratios; biases; weight f(X); AdaGrad on nonzero cells; link to PMI through the biases | All of these fail on a word they never saw |
| 9. FastText: build words from pieces | §4 | Boundary marks, 3–6 letter pieces, hashing, sum versus average, unseen words, false friends | We now have several tables. Is any of them good? |
| 10. Test the vectors | §2, §9 | Similarity ratings, similarity versus relatedness; analogy arithmetic; excluded inputs; the "ignore the relation" baseline | How much of this is the small corpus? |
| 11. What a small corpus can and cannot show | §10 | Rare words, seed stability, corpus-size curve, comparison with a large-corpus table | Vectors copy their text. What else do they copy? |
| 12. Bias in vectors | §10–11 | Representational and allocational harm; WEAT by hand; permutation p-value; frequency-matched check; choice of words; why projection hides rather than removes | Knowing all this, when would I use one? |
| 13. When a static table is still sensible | all | Downstream result; decision table; library routes; the "bank" problem | Contextual Embeddings (planned) |

## 6. Drawings (static, in the flow)

1. **One-hot to row lookup** (§1): a word strip, a one-hot row, the table as a grid with the chosen row outlined, the resulting short vector.
2. **Window sliding over a sentence** (§2): centre "tea", two neighbours each side, arrows into the count row. Below it, tea and coffee rows as aligned cells; shared columns line up; the tea×coffee cell shows 0.
3. **Counts to dense vectors** (§3): count grid → PMI grid (diverging scale at 0) → thin word matrix from SVD, sizes drawn in proportion.
4. **Skip-gram anatomy** (§4): two tables side by side, one centre row, one real context row, k noise rows, dot products, sigmoid, targets 1 and 0. This is the lesson's canonical picture.
5. **One update** (§4): the centre vector and two context vectors in the plane before and after the hand-worked step; equal axis scales.
6. **Skip-gram and CBOW side by side** (§7): same sentence, arrow direction reversed, the averaging node visible.
7. **GloVe ratios** (§8): published ice/steam ratios on a log axis with 1 marked, for solid, gas, water and fashion; then f(X) with x_max = 100.
8. **FastText pieces** (§9): `<where>` cut into its 3-letter pieces on a letter grid, the whole-word row added, hash arrows into shared buckets, combined vector. "her" and `<her>` contrasted.
9. **Analogy parallelogram, and the case where it fails** (§10): the textbook figure next to the real situation, where the landing point is nearest to b itself. Drawn from actual cosines, not projected positions presented as exact.
10. **Measured charts:** fit of dot product against target by pair count (§6); stability by word frequency (§11); WEAT effect beside its frequency-matched spread (§12); accuracy against number of labels (§13).

Colour: a word keeps its hue across strip, row and vector (tokenization visual vocabulary). Real pair and noise pair use solid and dashed outlines as well as labels. PMI uses a diverging scale at zero. At 390 px and with a 32 px default font, grids show fewer columns and stages stack; long notes stay in HTML.

## 7. Labs

| Lab | Question | Model | Controls | Check and null case |
| --- | --- | --- | --- | --- |
| A. Neighbour counts (§2) | What makes two words similar if they never meet? | Live counts on the seven sentences | choose two words; window 1–3 | tea/coffee high with 0 co-occurrence; tea/car low. Sweep all word pairs and windows. |
| B. Pull and push (§4) | What does one training step do to the vectors? | Live SGNS in two dimensions, exact gradients | step; reset; learning rate | Real-pair score rises and noise score falls at small rates; a large rate can overshoot, and the text explains it. |
| C. Where the score settles (§6) | Which score balances real and noise pairs? | Exact per-pair loss curve with its minimum | times seen together; k | Minimum moves by exactly log 2 when the pair count doubles and the noise count is held fixed. Count 0 has no finite minimum, shown as such. |
| D. Pieces of an unseen word (§9) | Where does the vector of an unseen word come from? | Splitter runs live on typed text; neighbours only for a listed set of held-out words, saved from training | type a word, or pick a held-out word | Good and misleading cases both present. For typed words outside the list the lab shows pieces only and says so. |
| E. Is it the relation or the neighbour? (§10) | Does the offset do any work? | Saved full-vocabulary results for all capital questions | choose the pair and the query country; allow input words; ignore the relation | The three rules differ on most questions; also show questions where all agree. |
| F. A bias score and its background (§12) | Would ordinary words of the same frequency score this high? | WEAT recomputed live from saved cosines; saved background values | vector set; target word set | GloVe sits inside its background, skip-gram outside. |

No lab asks for a prediction. Labs D–F load small JSON files only when near the screen.

## 8. Programmes

Folder `public/learn-code/word-embeddings/`, with `README.md` and `data-provenance.md`. CPU only, `torch.set_num_threads(4)`, seeds set before each network and each sampler.

| File | Does | Data | Expected time |
| --- | --- | --- | --- |
| `counts_pmi_svd.py` | counts, PMI, SVD by hand corpus, then the news corpus; window 1 against 10 | both | about 1 min |
| `one_step.py` | the hand-worked update, checked against autograd; the per-pair minimum checked numerically | constants | seconds |
| `skipgram.py` | complete skip-gram and CBOW trainer with negative sampling; three seeds behind a flag | news | about 4 min a seed on a quiet machine |
| `glove.py` | GloVe with AdaGrad | news | target under 5 min: the trial's 13 million cells took 16 min on a busy machine, so window 5 and words seen 20 times or more, restated on the page |
| `fasttext_pieces.py` | piece splitter, FNV-1a hash, training with 300 held-out words, AUC test with lower and upper references | news | 5–7 min |
| `evaluate.py` | neighbours, analogies with both baselines and intervals over country pairs, seed stability, corpus-size curve | saved vectors | about 2 min |
| `bias_check.py` | WEAT, permutation p-value, frequency-matched background | saved vectors | under 1 min |
| `classify.py` | few-label topic classification against TF-IDF, random vectors and a sentence encoder on raw text | news | about 4 min |
| `library_route.py` | gensim and fastText calls | news | **Not run:** neither package is installed. Labelled so, no output shown. |

The bridge to libraries is a table of settings (sg, negative, ns_exponent, sample, window, minn, maxn, bucket) mapped to this lesson's symbols, with documented defaults. Matched-value checks use PyTorch autograd, since the libraries cannot be run here. Trained weights stay in the scratch folder.

Fairness rules for every comparison: same tokens, vocabulary, dimension and number of passes; differences that remain are stated beside the numbers; no method is ranked from one seed.

## 9. Practice (setups only; answers stay in the solutions)

1. Build two rows for a different four-sentence corpus and decide which words are second-order neighbours.
2. Compute the target score for given counts, a different k and a smoothed noise distribution; explain what a very rare context does.
3. Do one update with other vectors and two noise words, one of which equals the true context; diagnose what that does.
4. A colleague reports 58% on an analogy test. List the checks to run first and judge a supplied baseline table.
5. Implement a change: CBOW with a sum in place of the average, or fixed windows; say what to measure and what would count as a difference.
6. A WEAT result on hospital notes with unequal group frequencies: say what can be concluded and design the missing control.
7. Choose between a static table, FastText and a contextual model for three situations (offline spelling-heavy search box, legal sentence meaning, 50-label triage) and justify it.

Each has a hint and a reasoned solution. None reuses a value, word pair or setup from the body, a lab state or programme output; `leak_check.py` compares them.

## 10. Terms and symbols introduced

- **static word vector / word embedding:** one learned vector per word type, the same in every sentence.
- **one-hot vector; embedding table.**
- **window m:** words counted on each side. **Co-occurrence count X_ij, or #(w,c)** for a centre w and context c; both notations are tied together once.
- **first-order / second-order association.**
- **PMI, PPMI:** in nats here.
- **centre vector v_w, context vector u_c;** score x = v_w · u_c. σ is the sigmoid.
- **k:** noise words per real pair. **P_n:** noise distribution, U(w)^0.75 normalised.
- **subsampling threshold t.**
- **skip-gram, SGNS, CBOW.**
- **GloVe:** P_ik = X_ik / X_i, biases b_i and b̃_k, weight f(X), x_max, α. (α is only GloVe's exponent; the learning rate is η.)
- **character n-gram, piece, bucket, out-of-vocabulary word.**
- **analogy a : a* :: b : b\*;** query v(a*) − v(a) + v(b); **3CosAdd; nearest-neighbour baseline** ("Only-b" in Linzen).
- **WEAT effect size d; frequency-matched background.**
- **representational harm, allocational harm.**

`V` is vocabulary size and `d` is dimension elsewhere in the module. To keep one meaning per symbol, the WEAT effect is written `d_WEAT`.

## 11. Claim ledger

PDF text was extracted and the named parts read on 23 December 2026, unless marked otherwise.

| Claim | Source and locator | Status |
| --- | --- | --- |
| CBOW and skip-gram; question words are discarded when answering; 8,869 semantic and 10,675 syntactic questions | Mikolov et al. 2013, arXiv 1301.3781, §3–4 | read |
| Negative-sampling objective; NCE approximately maximises the softmax log probability while this property is not kept by negative sampling; U(w)^3/4 did better than unigram and uniform; subsampling with t around 1e-5 | Mikolov et al. 2013, arXiv 1310.4546, §2.2–2.3, eq. 4 | read |
| The published subsampling formula differs from the released code, which keeps a word with (√(f/t)+1)·t/f and defaults to 1e-3 | same paper §2.3; `word2vec.c`, tmikolov/word2vec master | code read through a page summary; recheck the line before quoting |
| Optimum is PMI − log k with unigram noise, if the dimension is large enough for each score to move freely; smoothing changes p(c) to its 0.75 form; frequent pairs weigh more | Levy & Goldberg 2014, NeurIPS, §3.1–3.2, eq. 1–7, footnote 1 | read |
| SVD on shifted PPMI is competitive on similarity; SGNS remains better on analogies | same paper, abstract | read |
| Settings matter as much as the method; context smoothing helps consistently; SGNS beat GloVe in their tests | Levy, Goldberg & Dagan 2015, TACL (Q15-1016), §5.3, §6, §8 | read; their data and settings only |
| ice/steam probabilities and ratios 8.9, 0.085, 1.36, 0.96, from a 6-billion-token corpus | Pennington et al. 2014 (D14-1162), Table 1 | read |
| Derivation, bias terms, f(X), x_max = 100, α = 3/4, 1/d weighting, AdaGrad at 0.05, W + W̃ | same paper, eq. 1–9, §4.2 | read |
| Pieces with < and >, n from 3 to 6, whole word included, FNV-1a into 2 million buckets, sum of pieces; helps syntactic questions, not semantic; about 1.5 times slower | Bojanowski et al. 2017, arXiv 1607.04606, §3.2, §4.3, §5 | read |
| The paper samples noise by the square root of frequency | same paper, §4.3 | read; differs from word2vec, so say so |
| The library averages the pieces, and does not rescale the gradient outside supervised mode | fastText `fasttext.cc`, `model.cc`, main | page summaries with quoted code |
| fastText defaults: lr 0.05, dim 100, epoch 5, minn 3, maxn 6 for word vectors | fasttext.cc unsupervised tutorial | page summary. The options page shows other defaults because it lists the supervised mode. |
| gensim defaults and one-worker reproducibility | gensim 4.3.3 Word2Vec page | page summary; not run |
| Offset method nearly always returns b or a* when inputs are allowed; "Only-b" reaches 0.70 on plurals; capitals 0.90 against 0.13 | Linzen 2016, arXiv 1606.07736, §2–5, Figure 4 | read |
| Google set accuracy 0.74 with inputs excluded, 0.21 allowed; famous biased analogies depend on the exclusion | Nissim et al. 2020, arXiv 1905.09866, §4.1, Tables 1–2 | read |
| SimLex-999 separates similarity from association | Hill et al. 2015 (J15-4004), abstract, §1–2 | read |
| Neighbours vary with documents and seeds, more so for small corpora; average over bootstrap samples | Antoniak & Mimno 2018 (Q18-1008), abstract, conclusion | read |
| WEAT statistic, permutation test, effect size; career/family d = 1.81 | Caliskan et al. 2017, arXiv 1608.07187, Methods | read; the arXiv copy calls itself an outdated draft, so check the published version before quoting 1.81 |
| WEAT can report bias where a pair is unbiased; with one word on each side the effect is always ±2; outcome depends on attribute words | Ethayarajh et al. 2019, arXiv 1908.06361, §4, Table 1 | read |
| Gender direction and projection; that removal leaves the bias recoverable | Bolukbasi et al. 2016, arXiv 1607.06520, abstract; Gonen & Goldberg 2019, arXiv 1903.03862, abstract | abstracts read |
| Static or random vectors come close to BERT with plentiful data and simple language; context matters more for complex, ambiguous text | Arora et al. 2020, arXiv 2005.09117, abstract, §5 | read |
| Current static use: vectors distilled from a sentence model, PCA, frequency weighting, mean at inference; makers say it is uncontextualised | Model2Vec, blog of 14 October 2024 and repository | page summaries; speed claims are the makers' and are not repeated as fact |
| Canonical chapter: window effects, SGNS, analogy caveats, harms, instability | Jurafsky & Martin, SLP3 ch. 5, draft of 19 August 2026 | read |

**Coverage check against SLP3 chapter 5.** Included: lexical similarity versus relatedness, counts, cosine, word2vec, other static vectors, semantic properties, bias, evaluation. Left out: lexical semantics as a subject, visualisation methods (one warning that a 2-D plot distorts neighbours, linking to t-SNE & UMAP), historical semantics (named only). Added beyond the chapter: the PMI derivation, the frequency check for WEAT, unseen-word test, few-label use.

**Conditions the page must state.** PMI − log k needs free scores, unigram noise and full convergence; with P_n smoothed the target changes. Dynamic windows and subsampling change the effective counts, so they enter the target too. A cell with zero count has no finite optimum. WEAT p-values treat words, not people, as the sample. A cosine is not a probability.

## 12. Misconceptions and where each is met

Similar vectors mean synonyms (§2, §10: rose/fell). Negative samples are wrong pairs (§5: a noise word can be a true neighbour). Negative sampling gives softmax probabilities (§6). GloVe and skip-gram learn unrelated things (§8). FastText understands spelling (§9: cameroon/camera). king − man + woman = queen shows reasoning (§10). A high cosine means a reliable vector (§11: nurse). A large WEAT score proves bias, or a small one proves its absence (§12). Static vectors are obsolete (§13).

## 13. Opening and ending

**Opening bridge.** A search for "coffee" finds nothing about "tea", because to a program each word is only a different number. The lesson builds numbers that know the two are used alike, then asks how far to trust them. First pass: §1–5, §7, §9–10, §12–13. Return for §6, §8 and §11.

**Ending links, by name and what each adds.** Contextual Embeddings (ELMo, BERT Variants) (planned): a different vector in each sentence. Text Classification, NER & Sequence Labeling (planned): using vectors in tasks. Sentence Transformers & Dense Retrieval (planned) and Embedding Models & Vector Databases: vectors for whole texts. Byte-Pair Encoding: learned pieces. Multilingual & Cross-Lingual NLP (planned). Recommender Systems and Link Prediction: the same factor idea on other data. Algorithmic Fairness: from associations to decisions.

**Links other lessons could gain.** Embedding Models & Vector Databases, Loss Functions and Mutual Information could link here for negative sampling and word-pair PMI.

## 14. Open points for the design reviewer

1. Thirteen sections is long. The first-pass route skips §6, §8 and §11. Should §7 (CBOW) be a short part of §4 instead?
2. The analogy result says the offset adds little in the main model. It is honest and unusual; the textbook result is shown from Linzen's published numbers beside it.
3. The bias section uses gender terms only, with published word lists, because the corpus has too few examples for other groups. The page says that this is a limit of the data, not a judgement of importance.
4. Trial runs shared a busy computer, so the times above are estimates and are measured again in the build.
5. AG News has no clear licence. Publishing derived numbers and short word lists only is my reading of what is reasonable, not legal advice.


## 15. Stage 2: how each required change was resolved

Written 23 December 2026, before the published programmes were scored.

1. **Evidence.** Skip-gram: seeds 0 to 4. GloVe: seed 0 only (see section 16). Counts + SVD has no seed, so its spread comes from drawing texts or countries again. Analogy gaps: interval over the country pairs (or plural pairs), not over questions. Window effect: the shown neighbours are labelled as chosen words, and one count over all 30 countries is added: the share of the ten nearest words that are country names, from a fixed list of one-word country names. PMI fit: every seed. Unseen words: three runs, each with its own hidden set and its own seed (seed and set change together, so the range covers both), plus one run trained on every word, which scores the same 900 words as an upper reference. A crossed 3 x 3 design would have taken about an hour of a shared computer. The filter (5 letters or more, seen 20 to 200 times) is stated. Corpus size: 5 subsets per size. Neighbour lists name their seed.
2. **Bias.** (a) Test words, and all names of both name sets, are kept out of the random pool. (b) Name rule, fixed before this set was scored (**corrected after closure round 1:** the published names had been scored in the author's trials at 16:56 and 17:12, and the design review's ten hand-picked pairs, 1.35, 1.37 and GloVe -0.21, were known when the rule was written; the exclusion list is the author's judgement): take the 100 most common female and the 100 most common male first names of the 1990 US census (census.gov lists, read 23 December 2026); drop names that in these texts are often a place, company, storm, surname or everyday word (the list is in `word_lists.py`); keep those seen at least 50 times; give each female name the unused male name with the closest count. The published lists of Caliskan et al. were tried first, by count only: they leave three usable female names (ann, katie, lauren), too few. The rule gives ten pairs. (c) The claim is limited to these vectors and this corpus. (d) The raw difference is reported beside d_WEAT. No hits is written as "fewer than 1 in 2,000".
3. **Few labels.** Baselines: tuned TF-IDF on the labelled texts, complement naive Bayes, TF-IDF with word weights from all texts, and TF-IDF + SVD to 100 numbers fitted on all texts. Ten balanced label draws; draw i uses vector seed i mod 5. Every score is also given for the test texts without a near-copy in training (word 3-shingle Jaccard at least 0.5).
4. **GloVe.** Window 5, minimum count 5, 1/distance weights, 12 passes over the non-empty cells. The page says that skip-gram uses its centre table and GloVe the sum of its two tables, and that a GloVe pass is a pass over cells, not over text.
5. **Route.** The rare-word example ("nurse") moves to the section on testing vectors, which is on the first pass.
6. **CBOW.** Closing part of the negative-sampling section. The page says that common code hands every neighbour the whole slope; `one_step.py` checks that the exact slope is that slope divided by the number of neighbours.
7. **Symbols** follow `nlpcv-terms.md`: d_WEAT, f(X) always with its argument, X_wc = #(w,c), row and column sums.
8. **No article text** anywhere. Programmes print counts, scores and single words. BERT's neighbours are not shown. `leak_check.py` also searches the page and the public files for any run of six words from the news texts.
9. **Sources.** Read for this build: `word2vec.c`, fastText `args.cc`, `model.cc`, `fasttext.cc`, the fastText options page, the gensim Word2Vec and FastText pages, the Model2Vec repository, Gonen and Goldberg's conclusion and Bolukbasi et al. on the gender direction. WEAT is cited to the published Science paper.

**Renumbered ladder.** 1 one-hot; 2 neighbour counts; 3 surprise (PMI) and SVD; 4 skip-gram; 5 noise words, settings, and CBOW as its closing part; 6 what negative sampling optimises; 7 GloVe; 8 FastText; 9 testing the vectors, with the rare-word example; 10 what a small corpus can show; 11 bias; 12 when a static table is sensible; 13 practice. First pass: 1 to 5, 8, 9, 11, 12.

## 16. Stage 2: what changed while building

Written after the results were seen, unless marked otherwise.

- **GloVe has one run.** Five were planned. The machine was shared by about eight authors with a queue of up to 60 jobs, and the design review asks for no GloVe seeds. The page therefore gives no spread for GloVe, does not rank it, and calls it one run each time.
- **All runs on the processor.** The graphics card became available when most seeds were finished. Runs of one comparison stay on one device, so nothing was moved.
- **Learning-rate lab.** The plan said that a rate of 10 overshoots. The model shows that it does not: with one real and one noise word on three separate vectors, the loss falls at every step for every rate up to 10 (540 steps tried). The page now says so and shows the real conflict, one word taken in turn as neighbour and as noise (`one_step.py`): the score stays near 0.2 at rate 0.1 and jumps to 6 and 471 at rate 10.
- **GloVe and the bias test.** With the published names the GloVe run gives d_WEAT 1.43, split p below 0.001. Random words with the same frequencies give 1.34 on average, and with names of equal frequency the effect is 0.10. This was not expected and became the main example of a frequency effect in section 11. The claim about names is limited to skip-gram and counts + SVD.
- **Rare words.** The average cosine of two random words was added to `small_corpus.py` after the neighbours of "nurse" had been seen, to say why they look so sure of themselves.
- **"Tea".** The seven sentences use tea and coffee. In the news vectors tea sits among cricket words. That was found after training; it is reported in section 10 because it shows that the vectors describe this corpus.
- **Graphics.** The two-word header of the lookup drawing, the height of the neighbour lab and the label width of the analogy lab were corrected after measuring them in the browser.
- **Memory.** Two programs were made lighter after the final results: `target_fit.py` keeps word numbers in 32 bits, and `classify.py` builds text vectors only for the labelled texts that are drawn. `news_corpus.py` keeps one copy of each word. Every changed program was run again and compared with the first output.

### Final results that the page states

| Question | Result | What was varied |
| --- | --- | --- |
| Do trained scores reach the target? | correlation 0.66 for pairs drawn 25 times or more per pass, 0.26 below one; frequent pairs average 2.49 (target) and 1.36 (score) | 5 seeds |
| Offset against neighbour, 870 capital questions | skip-gram 44% to 49% against 40% to 47%, every interval includes zero; counts with window 1 38% against 14%; BERT input table 53% against 10% | 5 seeds; pairs drawn again |
| Same, 600 plural questions | skip-gram: every interval includes zero | as above |
| Hidden words from pieces | 0.64 to 0.65 against 0.51 for the average word; 0.80 when trained with the word | 3 runs, 300 words each; the 0.80 row is one training |
| Agreement of two seeds, ten nearest words | 1.5 for words seen 5 to 19 times, 5.9 from 100 times on | 10 pairs of seeds, 200 words per band |
| Few labels, 40 texts | skip-gram 82%, counts + SVD 80%, GloVe 71%, TF-IDF + SVD 64%, naive Bayes 55% | 10 draws of labels, seed varies with the draw |
| Few labels, 1,000 texts | skip-gram 86.5%, naive Bayes 85.3% | as above |
| Association test, equal-frequency names | skip-gram 1.54 to 1.65, counts 1.34, no random set of 2,000 as large; GloVe 0.10, 796 of 2,000 as large | 5 seeds; random words of equal frequency |

### Trials that were run and not shown at first

Added after closure round 1.

- **Pronouns and family nouns in the association test.** Scored in the trials (skip-gram 0.79, counts 0.90, GloVe 0.70), noted in section 4 as weak evidence, then left out of the page. That was a mistake: it is the weaker result beside a strong one. `bias_words.py` now runs it on the final vectors and section 11 reports it: skip-gram 0.60 to 0.84 (split p 0.048 to 0.119; 116 to 309 of 2,000 random sets as large, by raw gap 289 to 452), counts 0.95 (0.027; 88 and 92), GloVe 0.37 (0.24; 1,355 and 1,626).
- **Gender analogies** (11 pairs such as man and woman). Trial results, offset against neighbour: counts window 1 0.455 against 0.464, window 10 0.282 against 0.282, BERT's table 0.982 against 0.909. Dropped because eleven pairs say little and the section already has two relations. They show the same pattern as the relations kept.
- **Fifteen occupation words** (nurse, doctor, engineer and so on) placed on a direction from female to male words. Printed in the trials for three tables, never tested against chance, not used.
- **Sentence encoder.** One trial of all-MiniLM-L6-v2 on stripped text with an untuned classifier: 0.721 against 0.809 for averaged skip-gram vectors at 40 labels, 0.824 against 0.843 at 200, on 2,000 test texts and three draws. The build was meant to repeat it on raw text. That was not done, so the page makes no comparison with sentence encoders.
- **Test texts.** The 7,599 test texts were scored in the trials and in the design review before naive Bayes, TF-IDF with SVD and the counting vectors' final form were fixed. Section 12 and `data-provenance.md` now say so.

### Results sentences read again against the saved answers

- Analogies: the offset is ahead in 4 of 5 skip-gram seeds for capitals and in 5 of 5 for plurals (+1 to +12 points). `evaluate.py` now also prints the interval for the average of the five seeds; both include zero. The page states both facts.
- Target of negative sampling: the correlation does not rise steadily. It is 0.26, 0.22, 0.56 and 0.66 for the four bands; the page now gives the 0.22.
- Association test: raw gaps are reported beside effect sizes everywhere in section 11.
- Few labels: skip-gram against counts is given as 9, 5 and 1 of 10 draws; the lead over naive Bayes at 1,000 labels as a range.
- GloVe: "lower on most tests" replaced by the tests it means.
