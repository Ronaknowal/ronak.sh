# Sentence Transformers & Dense Retrieval (E5, GTE, BGE): design record (stage 1)

Author design record, 24 December 2026. Nothing is built. Topic id `sentence-transformers-dense-retrieval-e5-gte-bge`, short name `sentence-transformers`, module `nlp-cv-multimodal`, section Text Foundations & Representations. "Run" means executed on this machine (Python 3.12, sentence-transformers 6.0.0, torch 2.6). Sources were read on 24 December 2026. Figures marked † were seen through a page reader or an abstract, not in the paper's own table: reread them in the paper before printing.

## Blueprint (drafted here; the catalogue has none, and there is no topic note)

- **Summary:** train a text encoder so that a question lands near its answer; choose the wrong answers it learns from; read what E5, GTE and BGE really changed; and test a retriever without being fooled by its labels.
- **Level:** intermediate. **Depth:** core, with three deeper sections.
- **Prerequisites (exact catalogue titles):** Contextual Embeddings (ELMo, BERT Variants); Loss Functions (CE, MSE, Focal, Contrastive, Triplet); Embedding Models & Vector Databases; Hybrid Search (Dense + Sparse + Reranking).
- **Related, linked but not required:** Word Embeddings (Word2Vec, GloVe, FastText); Text Preprocessing & Cleaning (Tokenization, Normalization, Deduplication); Retrieval-Augmented Generation (RAG); CLIP & Language-Supervised Visual Learning; Knowledge Distillation; Hypothesis Testing & Confidence Intervals.
- **Outcomes:** (1) explain how labelled sentence pairs turned BERT into a sentence encoder; (2) build a training row and list every candidate its query is compared with; (3) mine hard negatives and audit how many are really right answers; (4) say what a cross-encoder can contribute during training; (5) tell E5, GTE and BGE apart by data, negatives and input format, and use each one's required format; (6) show an answer set that a small vector cannot rank; (7) recompute a retrieval score under different labels and corpus sizes and say which conclusion survives.
- **Visual:** a query with its candidates sorted by source, each showing its share of the push. **Practice task:** audit a retriever's training rows and evaluation. **Success:** the faulty rows, the score under each labelling and the supported conclusion are reproduced.
- **Misconceptions:** the hardest negative is the best negative; unlabelled means wrong; a cross-encoder is only for reranking; cosine 0.8 means similar; prefixes are decoration; a bigger vector fixes any failure; a benchmark win transfers to your corpus.
- **Sources:** the ledger below. **Review focus:** the LIMIT interpretation, the fairness of the training arms, dated model facts.

## Overlap decisions

Read in full: Embedding Models & Vector Databases, Hybrid Search. Read nearly in full: Contextual Embeddings, RAG, CLIP. Word Embeddings and Loss Functions: headings plus every passage on this subject, **not word for word**. Contextual Embeddings and CLIP are linked without anchors.

| Neighbour | Already teaches (so this lesson does not) | What this lesson adds |
| --- | --- | --- |
| Embedding Models & Vector Databases | tokens to pooled vector, cosine/dot/distance, InfoNCE with in-batch negatives and its gradient, temperature, one hard negative in a lab, Matryoshka, MTEB, recall, indexes; one short paragraph on Sentence-BERT, E5 and GTE | where negatives come from and when they are wrong; the training stages behind the names; BGE, which it never covers |
| Hybrid Search | BM25 built from scratch, recall@k, MRR and nDCG by hand, bi-encoder / cross-encoder / late interaction drawn, reranking depth, fusion | the cross-encoder as **filter and teacher during training** |
| Loss Functions | triplets, semi-hard mining, InfoNCE derived, a false negative's effect on the loss, why accumulation makes no cross-batch pairs | the two-pass gradient cache that does; mining from a whole corpus |
| Contextual Embeddings | layers and readouts, background cosine (crowding), standardising | training so that plain cosine works; the background score is reused |
| RAG | chunking, stage-by-stage diagnosis, intervals | link only |
| Word Embeddings | averaged word vectors | one-sentence baseline and link |
| CLIP | the symmetric two-encoder loss, near-miss negatives in images | link only |
| Text Preprocessing | shingles, Jaccard, near-duplicate groups, group splits | reused for auditing negatives and splits |

**Changes to the ownership row, for the reviewer.** Pooling, retrieval metrics and bi- versus cross-encoder are already taught well. They become short reminders. In their place: cross-encoders as teachers, negative sources and audits, what one vector cannot do, and labels that are missing or biased. A search of all topics for ANCE, RocketQA, Margin-MSE, SimCSE and gradient caching found no lesson teaching them.

**Reader order.** Two prerequisites sit in the LLM module. Section 1 therefore restates what is needed (one vector per text, cosine, in-batch softmax, the three metrics) in about 200 words and one drawing.

## Reading order (concept ladder)

| § | Main idea | Needs | Leads to |
| --- | --- | --- | --- |
| 1. A question, and thousands of passages | The finished encoder must put a question near its answer. Untrained BERT, averaged, does this badly: its rank for one question beside a trained model's | prerequisites | What training fixes this? |
| 2. From sentence pairs to a sentence encoder | Sentence-BERT runs one encoder twice, feeds u, v and \|u − v\| to a three-way classifier, then throws the classifier away and keeps cosine. Checked by rank agreement with human similarity scores (Spearman, worked on six pairs). *Deeper:* SimCSE uses two dropout masks of one sentence as the pair | §1 | Similar is not the same as "answers it"; retrieval needs question–passage pairs and wrong answers |
| 3. Where the wrong answers come from | Four sources: random, other rows of the batch, BM25's top results, the model's own top results. Easy ones soon carry almost no push; a small batch rarely contains a hard one; the model's own mistakes change, so mining is repeated (ANCE) | softmax share | The hardest candidates look right. Are they? |
| 4. When the wrong answer is right | Unlabelled is not wrong. Filters: known duplicates, a score gap to the positive, a cross-encoder. The cross-encoder can also hand over its scores as targets (KL in E5, score differences in Margin-MSE). The teacher must itself be checked | §3 | Does any of this help here? |
| 5. Four ways to choose negatives, measured | Our own trainings, BM25 tuned with equal care, result stated by the rules fixed below | §§3–4 | Published models used far larger batches |
| 6. *Deeper:* a large batch on a small card | Embed without a graph, take gradients at the vectors, then embed again in pieces and push those gradients through. Same gradient as the full batch; accumulation is not | chain rule, §3 | What did the famous models do with these parts? |
| 7. E5, GTE and BGE | One pipeline (web pairs → contrast → labelled fine-tuning), three sets of choices. Prefixes tell one encoder which role a text plays. How to read a model card; dated successors | §§2–6 | They share one limit |
| 8. *Deeper:* what one vector cannot do | In two dimensions n passages on a circle allow only n of the n(n−1)/2 pairs as a top two. More dimensions allow more, with shrinking gaps. LIMIT, and what it does and does not show | cosine | How would we notice such a failure? |
| 9. Testing a retriever honestly | A score is a property of model, labels and corpus together: unjudged right answers, labels gathered by a lexical system, corpus size, overlap with training data, paired intervals | §5 | practice |

First-pass route: 1, 2 (without SimCSE), 3, 4, 5, 7, 9.

## Foundational drawings

1. **One encoder, two texts** (§1): question and passages as token strips, one shared encoder, vectors on a circle; labels q, d, cosine.
2. **Training and use of Sentence-BERT** (§2): u, v, |u − v| stacked to scale into a 3-way classifier; beside it the same encoder with the classifier removed.
3. **Everything one query is compared with** (§3): batch grid, B rows, 2B passage columns (positives, then extra negatives); row i outlined, its positive marked, each cell shaded by share of push. Extends the grid of the Embedding Models lesson.
4. **The mining loop** (§3): model → index of the training passages → top list → training rows → model, with the refresh arrow.
5. **A filter on a ranked list** (§4): the same top list with teacher score beside miner score, kept and dropped.
6. **Two passes** (§6): three layers of boxes showing which activations are held in memory at each step.
7. **Three pipelines** (§7): stages as aligned tracks; bar lengths for pair counts on a log scale; input format written at each entry. Fields a source does not state say "not stated".
8. **Circle** (§8): lab B's starting view.

Colours: black, charcoal, amber, plus blue for judged; no green. Shape repeats every colour distinction.

## Labs (all show results at once, no prediction step)

- **A. Pick the wrong answer (§3–4).** *Question: which candidate teaches, and which one misleads?* Eight saved validation queries (open-source docstrings), with candidates from the four sources and saved cosines from the stage-one model. Controls: query, source, rank. Readout: the candidate's share of the push at τ = 0.05, and what an audit says (own answer / same summary / near-duplicate / none known). Null case: a random candidate with almost no push. Boundary: scores are frozen; nothing trains.
- **B. Which two can win? (§8).** *Question: which pairs can be the top two for some query?* Points on a circle; the query is dragged or moved by keyboard; reachable pairs fill a triangular grid. Controls: query angle, number of passages (3–8), drag a passage. Null case: three passages, where every pair is reachable. True top-two calculation from cosines, compared with Python on every start and 300 random layouts.
- **C. Who was judged? (§9).** *Question: does the winner change when unjudged results are treated differently?* Two systems' saved top tens for 20 validation queries. Controls: unjudged counts as wrong / is skipped / takes the audited label; judging pool = BM25 top 10 or both systems. Readout: recall@10 and MRR@10 of each, and number of unjudged results in the top ten. Null case: a query where both lists are fully judged.

## Data

Docstrings of installed open-source Python packages: query = first paragraph; passage = the next 90 words at most, section underlines removed. Kept if the summary has 4–30 words, the rest at least 20 words, the summary is not a call signature and does not occur whole in the passage. Exact duplicate pairs removed. Tests, vendored code and externals skipped. Package versions, licences and required notices are shipped with any text: torch 2.6.0, scipy 1.16.2, pandas 2.3.3, sympy 1.13.1, matplotlib 3.10.7, statsmodels 0.14.6, scikit-image 0.25.2, scikit-learn 1.7.2, networkx 3.3, numpy 2.4.4. **Licences are read file by file before any text ships**; the matplotlib and scikit-image metadata point to longer files.

**Split by package, so the test asks about libraries never trained on:**

| Part | Packages | Pairs |
| --- | --- | --- |
| Training | sympy, torch, scipy, pandas, matplotlib | 12,099 before removals |
| Validation | statsmodels, scikit-image | 2,667 |
| Test | scikit-learn, networkx, numpy | about 3,800, unopened |

Each part is searched against its own passages. Training rows with a passage of word-3-shingle Jaccard ≥ 0.5 to a validation or test passage, or an identical query, are dropped. This is not the corpus of the Embedding Models lesson, whose test set has already been scored.

**What has been seen of the test packages:** an early count run printed pair counts and the number of repeated summaries for every package, including these three. No text was read and nothing was scored.

**Labels.** *Strict:* the passage from the same docstring. *Shared:* any passage whose docstring has the same summary. Both are always reported; shared is primary, because strict calls some known right answers wrong. Neither is complete. That is the subject of §9, not a footnote.

**Giveaway checks, run on validation now and on test once after scoring:** query words found in the own passage, function name in the passage, passage length, first word, near-duplicate passages. Baselines that see only passage length, or return the same ranking for every query, are scored.

## Pilot (run once, validation and training packages only, processor, through heavy.sh)

*Why it was needed:* to decide whether the corpus leaves room for improvement, and whether the local cross-encoder is a usable filter on this text. Script and output are in the scratchpad, `sbert/pilot/`. The script took 193 s to the end of the BM25 part, and scoring then took 36 s; model loading was not timed and peak memory was not measured.

| Check | Result |
| --- | --- |
| BM25 grid, 20 settings, chosen on strict MRR@10 | best k₁ 0.6, b 1.0 (both at the grid's edge): recall@10 0.611, MRR@10 0.400; shared recall@10 0.628 |
| BM25 at k₁ 1.2, b 0.75 | recall@10 0.608, MRR@10 0.398; worst MRR in the grid 0.378 |
| Queries with at least one same-summary twin | 12.8% |
| BM25's best candidate other than the own passage is a known twin | 2.7% of queries |
| Rows in a near-duplicate passage pair | 787 of 2,667 |
| Training rows near a validation passage / sharing a query | 20 / 26 |
| Share of query words found in the own passage | mean 0.52; none for 2.8% |
| Cross-encoder (ms-marco-MiniLM), 120 queries, own passage + 8 BM25 candidates | own passage scored below 0.1 for 30.8%; own passage first for 36.7%; candidates below 0.1: 47.8%, above 0.9: 21.3% |

**Decisions taken from it.** (1) There is room above BM25 and the task is not solved by copying. (2) The cross-encoder, trained on web search, is a doubtful judge of this text: it rejects almost a third of the true answers. RocketQA's thresholds cannot be assumed to work here. The filter arm stays, because this is what a practitioner would meet, but the page shows the teacher's own check first and must not blame denoising in general if the arm fails. (3) The BM25 grid is extended (k₁ 0.2–2.0, b up to 1.0).

## Main experiment: four ways to choose the extra negative

**Fixed for every arm.** Start `bert-base-uncased`, one shared encoder, mean pooling, cosine, τ = 0.05, query-to-passage InfoNCE. Batch 32 queries, each bringing its positive and one extra negative, so every query sees 64 candidates. Query length 48, passage 160 tokens. AdamW, weight decay 0.01, 10% warm-up then linear decay within each stage. 300 steps per stage. No batch holds two rows with the same summary. Same batch order across arms within a seed. No prefixes.

**Stage one (shared by the arms):** in-batch negatives plus one random passage. **Stage two:** 300 further steps from that checkpoint, changing only the source of the extra negative.

| Arm | Extra negative in stage two |
| --- | --- |
| A random | uniform from the training passages |
| B BM25 | uniform from BM25 ranks 1–20, own passage removed |
| C mined | uniform from the stage-one model's ranks 1–20, own passage removed, otherwise unfiltered |
| D mined, filtered | C's list without same-summary passages, passages of Jaccard ≥ 0.5 to the positive, and passages the cross-encoder scores 0.1 or more; a random passage if none is left (counted) |

B against C isolates the source; C against D isolates the filter. BM25 for mining uses its default settings; BM25 as the baseline is tuned.

**Budget:** learning rate 2e-5 or 5e-5, chosen by validation shared MRR@10 after stage one with seed 0; the winner is reused. Seeds 0, 1, 2. That is 2 + 2 stage-one runs and 12 stage-two runs: **16 runs of 300 steps**. Only the stage-one rate is tuned, so it could suit arm A; the page says so. Time on the card is **untested**; expected a few minutes a run. Cross-encoder filtering covers about 190,000 pairs per seed; on the processor the pilot managed about 30 a second, so this needs the card. All arms run on the same device; each job stays under 10 minutes in gpu.sh with resumable state. Programmes also run on a processor in a short version.

**Baselines:** BM25 (tuned on validation), raw BERT mean and `[CLS]`, stage-one checkpoint, random order. **Reference, not a competitor:** all-MiniLM-L6-v2, whose card lists 1.17 billion training pairs including 1.15 million from CodeSearchNet, so it may have met these very docstrings.

**Scoring, fixed now.** Primary: shared-label MRR@10 on test, reciprocal rank averaged over three seeds per query. Also recall@10, nDCG@10 and the strict versions. Ties count at their average rank. Primary comparisons: C − A, D − C, and best arm on validation − BM25. Paired bootstrap, 10,000 draws, resampling source files (queries in one file are related); 95% intervals describe new files from these three packages, not new packages or new trainings. Seeds ahead are counted, "n of 3", and each package is shown separately. Every query's rank is saved. Test is scored once, after all arms are finished.

**What the page will say:**

- *C above A and D above C:* mining helped here and filtering added to it; both effects with intervals.
- *C below A:* on this data unfiltered mining hurt; show the audit beside it. RocketQA saw the same direction on MS MARCO.
- *D not above C:* filtering with this teacher showed no gain; show the teacher's rejection of true answers. No claim about RocketQA's own trained teacher.
- *An interval includes zero:* "no difference found", with the seed count.
- *BM25 beats every arm:* say it in the section's first sentence. A few thousand rows and minutes of training did not beat a tuned word matcher on new libraries.
- *Strict and shared labels disagree:* report both; that becomes §9's opening example.

**Audit of mined negatives.** 100 negatives sampled from arm C (seed 0) before any test scoring, read by the author against a written rule (does this passage answer the summary as well as its own?). Reported as one reader's judgement, with counts by rank, beside the twin rule and the teacher's verdict.

## Programmes (public/learn-code/sentence-transformers/)

| File | Does | Expected time (estimates) |
| --- | --- | --- |
| `build_pairs.py` | corpus, filters, split, near-duplicates, giveaways | 1–3 min |
| `sbert_objective.py` | u, v, \|u − v\| and the classifier's loss and gradient on one pair; Spearman on six constructed pairs; raw BERT scores with background score | under 1 min |
| `mine_negatives.py` | BM25 and dense mining from scratch, filters, audit table; same lists from `mine_hard_negatives` | minutes on the card |
| `train_encoder.py` | loss from scratch, arms A–D, resumable | 16 runs |
| `library_bridge.py` | own loss against `MultipleNegativesRankingLoss(scale=20)` on the same batch: value and gradient; prompts through `encode_query` / `encode_document` | under 1 min |
| `gradient_cache.py` | full batch, plain accumulation and two passes on one small encoder: largest gradient difference; repeated with dropout, with and without restored random state | under 1 min |
| `teacher_targets.py` | KL and Margin-MSE on one query's list by hand and in torch | seconds |
| `top_two.py` | reachable top-two sets in 2, 3 and 4 dimensions; the four-number construction; "who likes what" with 46 invented documents: MiniLM, BM25, cross-encoder | 1–2 min |
| `evaluate.py` | metrics under each label set, pools, corpus sizes 100/300/1,000/all (20 draws), intervals from saved ranks | 1–2 min |

Scratch route: loss, mining, filters, gradient cache, metrics. Library route: `SentenceTransformerTrainer`, `mine_hard_negatives`, `CachedMultipleNegativesRankingLoss`. The installed 6.0.0 source was read for the ranking loss (default scale 20, query-to-passage only), the cached loss and the miner (rank range, score caps, absolute and relative margins, optional cross-encoder). **The library versions have not been run yet.** Model weights stay out of public/.

## Section 8: the claim that needs most care

- **Run (numpy):** unit vectors, top two by cosine. In 2-D the number of reachable pairs was exactly n for n = 4, 6, 8, 12. In 3-D it was 6, 12, 18, 30, which equals 3n − 6. In random 4-D layouts most but not all pairs were found by sampling queries.
- **Four numbers are enough in exact arithmetic.** Place passage t at (cos t, sin t, cos 2t, sin 2t)/√2. For any pair a, b a query exists whose score is a constant minus (1 − cos(t − a))(1 − cos(t − b)), largest exactly at a and b. Checked for all 1,035 pairs at n = 46: every pair won, with a smallest cosine gap of 3 × 10⁻⁵; for n = 12 the gap was 7 × 10⁻³ and for n = 100 it was 1.3 × 10⁻⁶. The derivation is ours; the paper's appendix D.3 gives a construction of the same kind and also says it needs unlimited precision.
- **So the honest statement is about gaps, not about impossibility.** The paper's Theorem 1 (v2) bounds the dimension needed for a given gap. Version 1 argued from sign rank; cite v2.
- **LIMIT's own numbers forbid the popular reading.** Its fitted curve for freely optimised vectors allows about 219,000 passages at 384 dimensions (our evaluation of the published polynomial, an extrapolation). Real models fail with 46. That failure is therefore not the geometric limit; it shows what trained encoders do with such questions. BM25 scores 97.8 recall@2 on the small set and loses nearly 90% of that when synonyms replace the words (§5, Fig. 6; take the exact value from the page image).

## Section 7: what each family changed

| | E5 (Dec 2022) | GTE (Aug 2023) | BGE (C-Pack, Sep 2023) |
| --- | --- | --- | --- |
| Pairs for the first stage | 1.3 billion cut to 270 million by a consistency filter | about 800 million, 33 data sets, no cleaning beyond exact duplicates | 100 million Chinese pairs after filtering by another model's score; English set released with it |
| Before it | public BERT-type checkpoints | public BERT-type checkpoints | own pre-training that rebuilds text from its vector |
| Negatives, first stage | in batch, batch 32,768 | in batch, 16,384, also query–query and passage–passage | in batch, up to 19,200 |
| Second stage | MS MARCO, NQ, NLI; 7 hard negatives; cross-encoder targets | about 3 million triples; batch 128, 16 passages a query | labelled tasks; one mined negative per pair |
| Pooling | average | average | `[CLS]` (model card) |
| Input format | `query: ` / `passage: ` always | none | instruction on the query only; optional from v1.5 |

Points to teach: consistency filtering is false-**positive** removal, the mirror of §4 (E5, 1M pairs: 34.9 → 40.7; all pairs: 50.0 → 51.6, though the unfiltered set is about four times larger). E5's authors gained 0.5 from one BM25 negative on 15M pairs and dropped it for cost. Batch size keeps helping E5 up to 32k and BGE retrieval up to 19,200, while GTE saw no gain beyond about ten thousand. BGE's paper reports mainly Chinese models: say so. The BGE and E5 cards both say scores crowd high (about 0.6–1 and 0.7–1) because of τ = 0.01, so order matters, not the value; this links to background score.

**Prefixes.** Without a role mark, one shared encoder gives a text one vector, whether it asks or answers, and another question can outrank the answer. `evaluate.py` measures this by adding the validation queries to the searched passages (MiniLM, BM25, our arms). We cannot test E5's prefixes: its weights are not here. That is stated once, and the card's rule is labelled "maker says".

**Successors (short, dated table, "as of December 2026"):** E5-mistral (2401.00368, abstract), BGE-M3 (2402.03216, abstract), gte-modernbert-base, Qwen3-Embedding-0.6B, EmbeddingGemma-300m (cards), Harrier (Microsoft blog, 7 April 2026). All maker claims. No ranking is given.

## Practice (contexts only; answers are not recorded here)

1. *(after §3)* List all candidates for one row of a small recipe batch and find the one carrying most of the push. 2. *(after §4)* Audit mined negatives for a hospital-forms search: keep, drop or relabel, with reasons. 3. *(after §4)* Compute score-difference targets when teacher and student use different scales. 4. *(after §6)* Find the fault in a two-pass training loop. 5. *(after §7)* A team swaps one model for another and retrieval collapses: diagnose from the configuration alone. 6. *(after §8)* Decide which sets of three passages a given layout can return. 7. *(after §9)* Rescore two systems on a museum archive under two labelings and write the sentence the evidence supports. 8. *(end)* Plan a retriever for 5,000 repair manuals with 300 labelled questions: data, negatives, baseline, test.

Hints and solutions in disclosures. None may reuse a lab state; a leak script compares them.

## Terms and symbols introduced

q query vector, d⁺ positive, d⁻ negative; B batch size, τ temperature, p share (all as in Embedding Models & Vector Databases); u, v the two sentence vectors in §2 only, as in Sentence-BERT. Note for the shared list: CLIP writes u, v for image and text vectors and s = 1/τ. The number of dimensions is written "dimensions", since d is a passage. Terms: siamese (shared) encoder, mined negative, miner, refresh, false negative, denoising, teacher score, gradient cache, role prefix, instruction, judged / unjudged, pool, strict / shared label, reachable pair.

## Opening bridge and endings

Opens from Contextual Embeddings (a vector per token, and cosines that are high for everything) and Embedding Models & Vector Databases (how a trained encoder is used). Ends with Hybrid Search (combine with BM25 and rerank), RAG (put it in a system), CLIP (the same training across images and text), and "(planned)" links only for lessons outside the manifest at build time. Shared Further learning, References and Readiness blocks. No position language.

## Claim ledger (all read 24 December 2026)

| Claim | Source and place |
| --- | --- |
| Classifier on (u, v, \|u−v\|); SNLI 570,000 + MultiNLI 430,000 pairs; one epoch, batch 16. Average Spearman ×100: BERT CLS 29.19, BERT average 54.81, GloVe average 61.32, SBERT-NLI-base 74.89 | Reimers & Gurevych 2019, arXiv 1908.10084, §3, Table 1. In Table 6 the extracted rows are misaligned: read the page image before quoting |
| Unsupervised pairs from dropout; STS 76.3 unsupervised, 81.6 supervised (BERT-base)†; no dropout 71.1, same mask 43.6, against 82.5 on STS-B dev† | SimCSE, 2104.08821, abstract, Table 3 |
| One BM25 negative added to in-batch lifts top-20 from 70.8 (31 negatives) to 77.3; a second did not help† | DPR, 2004.04906, Table 3 |
| Chance of an informative negative in a batch; index refreshed every 10,000 batches, one negative from the top 200; MRR@10: random 0.261, BM25 negatives 0.299, BM25 + random 0.311, ANCE 0.330. The probability is the paper's formula, taught in words and with our own counted batches | ANCE, 2007.00808, §§3–5, Table 1 |
| MRR@10: in-batch 32.39, cross-batch 33.32, hard negatives undenoised 26.03, denoised 36.38, + augmentation 37.02; about 70% of unlabelled top results for 100 questions were right or highly relevant; thresholds 0.1 and 0.9 | RocketQA, 2010.08191, §4.2.2, Table 3 |
| Positive-aware mining: keep negatives below 95% of the positive's score; average nDCG@10 0.541 → 0.586 in one ablation† | NV-Retriever, 2407.15831, Table 3 |
| Margin-MSE matches score differences, since architectures score on different scales† | Hofstätter et al., 2010.02666 |
| Two passes give the full-batch gradient at about 20% more time† | GradCache, 2101.06983, §3.3 |
| E5 facts in §7; BEIR average nDCG@10: BM25 41.7, unsupervised base 42.9, fine-tuned base 48.7; authors' answer on replacing BM25 is in effect "not yet" | E5, 2212.03533v2, §§3–5, Tables 1–8, Appendix C |
| GTE facts in §7; enlarged negatives 57.3 → 57.8 and 61.8 → 62.4 (MTEB average) | GTE, 2308.03281, §§3–5, Table 11 |
| BGE facts in §7; retrieval 57.25 / 60.96 / 63.90 at batch 256 / 2,048 / 19,200 (row labels misaligned in the extract: check the page image) | C-Pack, 2309.07597, §§3–4, Table 4 |
| Prefix, instruction, pooling and score-range statements | cards for e5-base-v2, bge-base-en-v1.5, gte-base, all-MiniLM-L6-v2† |
| Theorem 1, fitted curve, small-set and synonym results, one language model solving the small set | LIMIT, 2508.21038v2 (ICLR 2026), §§3–5, Figs 4–6, App. D.3 |
| Unjudged top-ten results and TREC-COVID nDCG@10 before and after judging: ANCE 0.654 → 0.735, BM25 0.656 → 0.668; lexical selection bias | BEIR, 2104.08663v4, §6, Table 4 |

**Canonical treatments compared.** Jurafsky & Martin, draft of 19 August 2026, chapter 11: section list and the start of 11.3 (dense vectors) read. It covers the two encoder types, ColBERT and indexes; it also describes, in one paragraph, training on query, right passage and wrong passage triples, taking wrong passages from an earlier retriever's results and repeating. The first group is owned by Hybrid Search and Embedding Models here; the one paragraph is what this lesson expands (§§3–5). sentence-transformers documentation: read through the installed source, since the web pages were cut off. Lin, Nogueira & Yates, *Pretrained Transformers for Text Ranking* (2010.06467): abstract only; read its dense retrieval chapter before writing.

## Not read or not checked

E5, GTE and BGE weights (not on this machine). Harrier's own report or licence. The full text of BGE-M3, E5-mistral, multilingual-E5 and SimCSE. sbert.net's loss and mining pages beyond the part returned. Word Embeddings and Loss Functions word for word. Whether the installed gradient-cached loss restores dropout state (the programme will test it). Memory and time of a training run on this card.

## Questions for the reviewer

1. Is turning pooling, metrics and cross-encoder architecture into reminders right, given that their owners sit in the LLM module?
2. Is the filter arm worth its three runs with a teacher that rejects 31% of true answers? The alternative is NV-Retriever's score-gap rule, which needs no teacher, but its miner is only 300 steps old.
3. Is shared label primary acceptable, with strict always beside it?
4. Are 16 runs of 300 steps within the budget? Without the second learning rate it is 15.
5. Section 8: is the four-dimensional construction worth a deeper paragraph, or does the circle plus LIMIT suffice?
6. Should a prefix arm replace arm B? It would test prefixes first-hand; BM25 negatives would then rest on DPR and ANCE alone.

---

# Stage 2: how each required change was resolved (24 December 2026)

Where this part differs from stage 1, this part holds.

1. **Section 1 enough on its own.** Required: Contextual Embeddings (ELMo, BERT Variants); Loss Functions (CE, MSE, Focal, Contrastive, Triplet). Helpful: Embedding Models & Vector Databases; Hybrid Search (Dense + Sparse + Reranking). Section 1 carries one worked example of three queries and three passages that sections 3 and 4 reuse, and one sentence each for BM25 and the cross-encoder.
2. **What the task is.** Stated in section 5 with the link to Embedding Models, the 52% shared words, and the limit on what may be concluded.
3. **Filter arm dropped.** The teacher table replaces it, produced by `mine_negatives.py --check-teacher`.
4. **Three arms, 15 runs**, as fixed below.
5. **What the experiment can show.** Interval plus three seeds; three packages apart; each distinct summary once; three labels.
6. **Prefixes.** `evaluate.py` measures the problem on validation. No cure is claimed.
7. **Circle.** Unit vectors stated; the dot-product exception and the one-line reason included.
8. **LIMIT.** Worded from the paper's own evidence, precision included.
9. **E5, GTE, BGE.** Table kept; every printed figure reread in the paper.
10. **Successors.** At most four rows, dated, "maker says".
11. **Near-copies between parts.** Removed and counted by `build_pairs.py`.
12. **Licences.** Shown beside every docstring; copied code skipped.
13. **Shorter.** Eight sections, two labs, six programmes, six tasks.

## Test plan, fixed before any scoring of the test packages (24 December 2026, before the first training run)

- **Data after removals:** training 11,970 rows; validation 2,661 rows, 2,469 distinct summaries; test 3,770 rows, 3,452 distinct summaries, 544 files.
- **Model and loss:** bert-base-uncased, mean pooling, unit vectors, tau 0.05, query to passage; 32 queries, 64 candidates; 48 and 160 tokens; AdamW, weight decay 0.01, clipping at 1, 10% warm-up, linear decay within each stage; half precision on the card.
- **Stage one:** 300 steps, extra answer random, rate 2e-5, seeds 0, 1, 2 (3 runs). Each encoder then mines its own top 20.
- **Stage two:** 300 steps from there. Arms: random; BM25 (k1 1.2, b 0.75) top 20; mined top 20. Known right answers (same summary, near-copy of the right passage) are removed from both lists. Rates 2e-5 and 5e-5 for every arm on seed 0 (6 runs); the rate with the higher validation MRR@10 (shared) is used for seeds 1 and 2 (6 runs).
- **BM25 baseline:** k1 in 0.2, 0.4, 0.6, 0.9, 1.2, 1.6, 2.0 and b in 0, 0.25, 0.5, 0.75, 0.9, 1.0, by validation MRR@10 (shared).
- **Primary measure:** MRR@10, shared label, one entry per distinct summary, averaged over three seeds. Beside it: strict label, near-copy label, and found in the top 10.
- **Primary comparisons:** BM25 arm minus random; mined minus random; mined minus BM25 arm; best arm on validation minus tuned BM25 search.
- **Interval:** 10,000 paired draws of source files. A difference is claimed only if the 95% interval excludes zero and all three seeds agree in sign. Otherwise "no difference found", with the count of seeds.
- **Per package:** the same numbers for scikit-learn, networkx and numpy apart.
- **Sentences.** Harder answers ahead: "On these three libraries, extra wrong answers from ... raised MRR@10 by ...". Behind: "lowered". BM25 search ahead of every arm: said first. Labels disagree: all three reported.
- **Seen of the test packages before this:** counts of rows, files, repeated summaries and near-copies, by the author and by the design reviewer. No test query scored, no test text read.
