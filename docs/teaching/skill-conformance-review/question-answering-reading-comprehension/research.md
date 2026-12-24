# Question Answering & Reading Comprehension: design record (stage 1)

Author design record, 23 December 2026. Nothing is built yet. Topic id `question-answering-reading-comprehension`, short name `question-answering`, module `nlp-cv-multimodal`, section Language Tasks. "Run" means executed on this machine (Python 3.12, transformers 5.5.4, torch 2.6, CPU). Sources were read on 23 December 2026; most papers were read through ar5iv with a reading tool that returns extracts, so every figure marked † must be re-read in the paper itself before it is printed on the page.

## Blueprint (drafted here; the catalogue has none)

- **Summary:** build a system that answers a question from text, by pointing at a span or by writing an answer; know when it should say nothing; and measure it without being fooled by the metric or the data set.
- **Level:** intermediate. **Depth:** core.
- **Prerequisites (exact catalogue titles):** Self-Attention & Multi-Head Attention; Masked Language Modeling (BERT-style); Evaluation Metrics (Precision, Recall, F1, AUC-ROC, AP, R², MAE); Retrieval-Augmented Generation (RAG). Text Classification, NER & Sequence Labeling and Sentence Transformers & Dense Retrieval are related and unpublished: link as "(planned)", teach the needed sentence here.
- **Outcomes:** (1) write a QA example with offsets and check it; (2) turn start and end scores into the best valid span; (3) train a span reader and explain its loss; (4) compute EM and token F1 and say when each misleads; (5) set a no-answer threshold on separate data and read a risk-coverage curve; (6) split a long passage into windows and merge the answers; (7) separate retriever errors from reader errors; (8) check a generated answer against its passage; (9) run question-only, passage-only and single-hop baselines before believing a score.
- **Visual:** grid of start x end scores with the invalid half shaded. **Practice task:** audit a reader's results. **Success:** exact spans, scores, threshold and diagnosis reproduced.
- **Misconceptions:** the best start and the best end make the best span; the answer string being in the retrieved text means the evidence was retrieved; a high softmax probability means the passage contains the answer; F1 measures truth; a question about two facts needs two steps of reasoning; copied text is always a correct answer.
- **Review focus:** library calls in transformers 5; dated claims about language models; paper figures.

## Overlap decisions

| Neighbour | Owner of | Here |
| --- | --- | --- |
| Retrieval-Augmented Generation (published, read in full) | chunking, BM25, dense retrieval, fusion, recall@k, prompt assembly, citation precision, groundedness, stage triage | One sentence and link. This lesson adds the reader's side: comparing spans across passages, gold-passage recall against answer-string recall, and the reader's own score |
| Hybrid Search; Embedding Models & Vector Databases (published) | rerankers, indexes | Link only |
| GraphRAG & Agentic RAG (published) | iterative retrieval, query decomposition systems | Link. Here: what a multi-hop question is and how to test whether a data set needs both hops |
| Calibration & Conformal Prediction (published) | calibration theory | Link. Here: a threshold on one score, risk and coverage |
| LLM-as-Judge Paradigm & Core Methodology; Hallucination Detection & Mitigation (both planned) | judge design and bias; finding invented claims | Link id with "(planned)", no anchor. Taught in place here: why string metrics fail on free-form answers, one paragraph on asking a second model whether an answer matches or is supported, and why such a checker must itself be scored on labelled right and wrong answers |
| Text Classification, NER & Sequence Labeling (planned) | BIO spans, span F1 | Contrast: a tagger labels every span of known types; a reader returns one span chosen by the question |
| Contextual Embeddings (planned) | encoder variants | Encoder is a component |
| Text Summarization; Dialogue Systems (planned) | faithfulness, conversational context | Link |
| Structured Prediction & Document AI (planned) | questions about document images | Link |

No existing lesson teaches span prediction, no-answer thresholds, EM/token F1 or partial-input baselines (searched topics, catalogue and topic notes for question answering, extractive, SQuAD, reader). There is no topic note to consume. The row in the brief's ownership table is right.

## Data

1. **Port Ellery archive (invented for this lesson, about 610 words).** Twelve short passages about an invented harbour town: lighthouse, engineer, library, shipowner, ferry, storm, museum, market, theatre, railway, hospital, regatta. 46 questions with an answer in the passage, 24 plausible questions the archive does not answer (two per passage), 11 two-passage questions. The passages share people and places on purpose, so 20 of the 46 answer strings occur in more than one passage. Names, dates and organisations are invented, so no model can know them from training: this makes closed-book answers interpretable. All passages and questions were written before any reader was run. It is the running example, supplies all text shown on the page, and is a test set only.
2. **AG News (local cache), used as real training data.** Its headline and description are treated like the bullet and article of Hermann et al. (2015): an entity in the headline that also occurs in the description is replaced with a question word chosen by entity type (Lewis et al. 2019 call this identity cloze translation), and the description is the passage. Entities come from the cached `dslim/bert-base-NER`. The card restricts the corpus to non-commercial research, so **no AG text is shown on the page or placed in public/**: only counts, scores and the builder programme. A run on 24,000 training and all 7,600 test rows gave 3,764 and 1,331 questions.
   - Needed in stage 2: strip datelines left at the ends of headlines and the "- " left at the start of descriptions; remove test descriptions that resemble training ones (42 of the 1,331 test questions had a description sharing its first 60 letters with a training one, run); split train / dev / test by description, not by question.
   - Unanswerable training pairs: the question with another description that shares a capitalised word but not the answer. About a third of questions get one. The page must say these are machine-made negatives, which are easier than human-written ones (the point of SQuAD 2.0).
3. **RAG lesson's help centre:** not used for scoring (many answers are yes/no or whole clauses, not spans). Mentioned once as an example of questions with no span answer.

Why not SQuAD: it is not on this machine and downloads are not allowed. The page says so and shows the SQuAD-format fields so a reader can swap it in.

## Models

Local and complete: bert-base-uncased, dslim/bert-base-NER, gpt2, all-MiniLM-L6-v2, ms-marco-MiniLM-L-6-v2. **t5-small has a tokenizer but no weights and flan-t5-small is empty, so no text-to-text model can be run**; T5-style readers are described from papers and labelled as not run. No cached model has a trained QA head, so the lesson trains its own.

- Reader: a new two-output linear layer on `ms-marco-MiniLM-L-6-v2` (6 layers, 22M parameters), which already reads a question and passage together. `bert-base-uncased` is the fallback if transfer is too weak.
- Generative reader: GPT-2 with three worked examples in the prompt, greedy.

## Experiments run for this design

See the table at the end of this file, with status for each.

## Reading order (concept ladder)

Each step: needs → adds → question that leads on.

0. **Opening.** Port Ellery's archive wants a box that answers visitors. "Who designed Tern Point Lighthouse?" has an answer in the passage; "Who paid for Tern Point Lighthouse?" sounds just as good and has none. Return to both in section 5 and at the end.
1. **Question, passage, answer: the contract.** Needs nothing. Adds the triple (q, c, a), character offsets with `context[start:end] == answer`, the token span they map to, several accepted answers, and what the label promises (the answer follows *from this passage*). Short table of answer forms: span, no answer, yes/no, multiple choice, free text. → *How can a network return a place in a text?*
2. **Pointing at a start and an end.** Needs contextual vectors h_i from self-attention. Adds input `[CLS] question [SEP] passage [SEP]`, scores s_i = w_s·h_i and e_i = w_e·h_i, span score s_i + e_j, valid spans (i ≤ j, length ≤ L, inside the passage). Shows that the best start and best end can disagree. Decoding costs O(nL), or O(n) with a sliding maximum (deeper). Why adding scores is right: the softmax normalisers do not depend on the span, so argmax of p_s(i)p_e(j) = argmax s_i + e_j; the model assumes start and end are independent given the text, which is what permits impossible pairs. → *Where do w_s and w_e come from?*
3. **Training a reader.** Adds the loss −log p_s(i*) − log p_e(j*), the sum over repeated occurrences of the answer (distant labels) and its risk, building questions from headlines, and the run. One hand-worked loss on a five-token passage. → *It returns strings. How good are they?*
4. **Scoring answers.** Adds normalisation, EM, token F1, maximum over accepted answers, averaging over questions, human agreement as a ceiling. Then misleading cases, each computed: a correct answer in other words scores 0; a wrong number shares most tokens and scores well; "not" is one token; lists; the metric's blindness to where the string was found (20 of 46 archive answers occur elsewhere). → *What does it return when there is no answer?*
5. **Unanswerable questions.** Adds the null score s_0 + e_0 at `[CLS]`, margin m = best span − null, threshold τ chosen on dev and reported on test, coverage, risk, and the SQuAD 2.0 convention (empty against empty scores 1, otherwise 0), so a system that never answers scores the share of unanswerable questions. Deeper: why softmax over positions forces an answer without a null option; confidence breaks under shift (Kamath et al. 2020). → *And when the passage does not fit?*
6. **Long passages.** Adds windows of W tokens with stride S. Convention pitfall: in Hugging Face `stride` is the **overlap**, in the BERT-for-NQ paper it is the **step**; the lesson uses step S and overlap O = W − S. An answer of at most O + 1 tokens always lies whole in some window (the same argument as chunk overlap in the RAG lesson, linked). Windows without the answer are trained as null. Merging: compare raw sums or margins, not per-window softmax probabilities; a two-window worked example where the softmax picks the wrong window. → *And when nobody hands you the passage?*
7. **Open-domain QA: retriever plus reader.** RAG recap in one sentence. Adds the reader over k passages, the same cross-passage comparison (global normalisation), answer-string recall against gold-passage recall, and an error split (not retrieved / retrieved but another passage won / right passage, wrong span). Deeper: DrQA, DPR and Fusion-in-Decoder as dated landmarks; closed-book. → *Must the answer be copied?*
8. **Writing the answer.** Adds the generative reader, what it can do that a span cannot (yes/no, combining, rephrasing), and its new failure: fluent text that is not in the passage. Checks in order of strength: string support, re-asking the extractive reader, entailment or a second model as judge (explained here in a paragraph), human reading. Each check is tested on right and wrong answers before it is trusted. SimpleQA's correct / incorrect / not attempted as the scoring form for language models (2024). → *Did it read at all?*
9. **Shortcuts: what a score proves.** Adds question-only and passage-only baselines (trained, not only tested, on the damaged input), the shuffled-question test, a nearest-training-question check for test-train overlap, and an added distracting sentence (Jia and Liang). → *Surely questions over two passages need reasoning?*
10. **Multi-hop questions.** Adds bridge and comparison questions, supporting passages, retrieving the second passage through the bridge entity, and the single-hop baseline (Min et al. 2019). "Where was the designer of Tern Point Lighthouse born?" is drawn as two linked passages. What MuSiQue changed. Link GraphRAG & Agentic RAG for systems.
11. Practice, further learning, references, readiness.

First-pass route: 1, 2, 4, 5, 7, 9. Sections 3, 6, 8 and 10 follow. Deeper branches are marked where they begin.

## Foundational drawings

| # | Section | Drawing | Job |
| --- | --- | --- | --- |
| F1 | 1 | The lighthouse passage as a line of words with a character ruler; the answer span coloured; question above; second accepted answer as a nested bracket | Anatomy of an example |
| F2 | 2 | The canonical reader: one row of tokens (question, separator, passage) → encoder drawn as a block with connections between all tokens → vectors h_i → two rows of bars for s_i and e_i | Anatomy and wiring; own version of the BERT paper's QA figure |
| F3 | 2 | Lab A grid (below), first state discussed as a static figure | One traced operation |
| F4 | 3 | Headline and description of an *invented* news item, entity lifted out into the question, its two occurrences marked in the passage | How training data is made |
| F5 | 4 | Two bags of words overlapping, with counts for precision and recall | Token F1 |
| F6 | 5 | The same bars as F2 with the `[CLS]` position included; one answerable and one unanswerable question at the same scale | Null option |
| F7 | 6 | Long text as a strip with stacked windows, answer cut by one and whole in the next | Windows |
| F8 | 7 | Many passages → k passages → spans with scores on one common axis → one answer; error points marked at each stage | Composition |
| F9 | 9 | The same example with the question hidden, then the passage hidden | What each baseline sees |
| F10 | 10 | Two passages with the bridge entity joined by a line, and the one-hop short cut dashed | Multi-hop structure |

Colour meanings: question one hue, answer span one hue, bridge entity one hue, null option neutral with a dashed outline; start and end are told apart by bar direction and label. Selection is an outline.

## Labs

All show results at once, have no prediction entry, and keep controls directly under the drawing.

- **A. Span grid (section 2).** *Question: which span wins, and what do the validity rules remove?* Saved start and end scores from the trained reader on one archive sentence; the page computes the grid, best start, best end and best valid span. Controls: question (4), longest span L (1–12). Null case: a question where independent argmax already gives a valid span.
- **B. Score an answer (section 4).** *Question: which edits does each metric notice?* Two text fields (accepted answer, given answer) with a few starting pairs; the page runs normalisation, EM and F1 and draws the token bags. Null case: identical strings.
- **C. Threshold (section 5).** *Question: what does each extra refusal cost?* Dots for every held-out question at its margin, marked right / wrong / no answer exists; risk-coverage curve beside. Control: τ. Readout: coverage, risk, overall score, and the τ chosen on dev shown as a tick.
- **D. Windows (section 6).** *Question: when is the answer lost, and which window wins?* Archive joined into one long text; saved reader outputs for a small grid of W and overlap. Controls: W, overlap, question (3).

Multi-hop and the baselines stay static: their question is a comparison, not a parameter.

## Programmes (public/learn-code/question-answering/)

| File | Does | Data | Expected time |
| --- | --- | --- | --- |
| `qa_contract.py` | offsets, accepted answers, contract checks | archive | seconds |
| `span_decoding.py` | grid, O(nL) and O(n) decoding, agreement on random scores, independent-argmax failures | generated scores | seconds |
| `build_questions.py` | cloze questions from AG News, de-duplication, splits, counts | AG News, NER model | 5–7 min for 25k rows |
| `train_reader.py` | span head from scratch in PyTorch, training, saves local weights | the above | target under 10 min |
| `library_bridge.py` | `AutoModelForQuestionAnswering` with the same weights: same scores and loss; `squad_metrics` against own EM/F1; offsets with `return_overflowing_tokens` | archive | under 1 min |
| `score_answers.py` | normalise, EM, F1, misleading cases | archive | seconds |
| `no_answer.py` | margins, dev threshold, test risk-coverage, always-refuse baseline | AG dev/test, archive | 1–2 min |
| `long_passages.py` | windows, merging by margin against softmax | archive joined | under 1 min |
| `open_domain.py` | BM25 reused from the RAG lesson's formula, reader over k, error split | AG test, archive | 2–4 min |
| `generate_and_check.py` | GPT-2 with, without and with the wrong passage; three checks scored on labelled answers | archive | 2–3 min |
| `shortcuts.py` | question-only and passage-only readers, shuffled questions, single-hop test | AG, archive | two runs like `train_reader.py`, submitted separately |

Scratch route: decoding, head, loss, metrics, threshold, windows. Library route: transformers classes and `transformers.data.metrics.squad_metrics` (both present and checked, run). **transformers 5.5.4 has no `question-answering` pipeline** (run: `KeyError: Unknown task question-answering`; its migration guide lists it as removed), so most tutorials' two-line example no longer works; the lesson decodes for itself and says why. Outputs are saved verbatim. Reader weights stay out of public/.

## Practice (contexts only; answers are not recorded here)

1. Contract audit of a museum-label data set with broken offsets. 2. Decode by hand from given scores with a length limit. 3. Loss and gradient direction for one example with a repeated answer. 4. EM and F1 for a set of recipe answers, then say which score a reader would dispute. 5. Choose a threshold from a table and defend it for a pharmacy leaflet service. 6. Window arithmetic for a contract. 7. Classify errors in an open-domain log. 8. Audit a published-looking result whose passage-only baseline is high. 9. Code: add a passage-score term to the span score and find when it helps.
None may reuse the archive's sentences or any reachable lab value; a leak script will compare them.

## Terms and symbols introduced

q question, c passage (context), a answer; n passage tokens; h_i token vector; w_s, w_e learned score vectors; s_i, e_j start and end scores (position 0 is `[CLS]`); (i, j) span with both ends included; L longest span; m margin; τ threshold; W window, S step, O = W − S overlap; k retrieved passages. EM, token F1, coverage, risk. Terms: extractive, abstractive, reader, span, null score, open-domain, closed-book, gold passage, distant label, cloze, bridge entity, hop, partial-input baseline. In code, character ends are excluded (`text[start:end]`) while token ends are included; the lesson states this once where both appear.
For the shared list: s_i here is a start score, unrelated to s = scale in the image lessons; S is a step only in this lesson.

## Endings

Opens by linking Self-Attention, Masked Language Modeling, Evaluation Metrics and RAG for what is needed from each. Ends by linking the published GraphRAG & Agentic RAG (systems that search twice) and Calibration & Conformal Prediction (confidence), and as "(planned)", without anchors, LLM-as-Judge and Hallucination Detection & Mitigation (checking free text), Text Summarization, Dialogue Systems, Entity Linking and Document AI. Section 8 must read completely without the planned ones. Every lesson called published here was checked in lesson-manifest.json on 23 December 2026. No position wording.

Harm note (once, section 5): a wrong confident answer about medicine, law or safety costs more than a refusal, so τ is a decision about costs. News-derived questions name real people; none are shown.

## Claim ledger

| Claim | Source | Where |
| --- | --- | --- |
| SQuAD 1: 107,785 questions, 536 articles; EM and F1 ignore punctuation and articles, take the maximum over accepted answers, then average; human test EM 77.0, F1 86.8, disagreement mostly about extra phrases† | Rajpurkar et al. 2016, arXiv 1606.05250 | dataset, metric, human sections |
| SQuAD 2.0 adds over 50,000 unanswerable questions written to look answerable; one strong system falls from 86 to 66 F1 | Rajpurkar, Jia, Liang 2018, arXiv 1806.03822 | abstract |
| SQuAD 2.0 human EM 86.831, F1 89.452; CC BY-SA 4.0 | SQuAD explorer page | leaderboard |
| Official scorer: lower-case, strip punctuation, drop a/an/the; empty against empty is 1, otherwise 0; threshold search starts from the all-refuse score | evaluation script v2.0, read; behaviour of the copy in transformers run | normalize_answer, compute_f1, find_best_thresh |
| BERT reader: softmax of S·T_i and E·T_j, score is their sum with j ≥ i, loss is the sum of log-likelihoods; null score at `[CLS]`, answer when best > null + τ, τ from dev | Devlin et al. 2019, arXiv 1810.04805 | §4.2, §4.3 |
| BERT for Natural Questions: 512-token windows, 128-token step, about 98% null windows, null windows downsampled 50×, score relative to `[CLS]`† | Alberti et al. 2019, arXiv 1901.08634 | §2–3 |
| Per-passage normalisation makes scores incomparable; one softmax over all passages; 100-word passages with a 50-word step best among those tried† | Wang et al. 2019, arXiv 1908.08167 | §3–4 |
| DrQA: retrieve then read over Wikipedia; spans up to 15 tokens; unnormalised scores across paragraphs; answer string in top 5 for 77.8% of SQuAD questions† | Chen et al. 2017, arXiv 1704.00051 | §3, tables |
| DPR: 100-word passages, in-batch plus BM25 negatives, top-20 78.4 against 59.1 on Natural Questions but 63.2 against 68.8 on SQuAD, because SQuAD questions were written while looking at the passage† | Karpukhin et al. 2020, arXiv 2004.04906 | table 2, §5 |
| CNN/Daily Mail clozes, entity anonymisation; most-frequent-entity baseline 33.2% on CNN test† | Hermann et al. 2015, arXiv 1506.03340 | §2, table 5 |
| 25 of 100 sampled CNN questions had coreference errors or were ambiguous† | Chen, Bolton, Manning 2016, arXiv 1606.02858 | table 5 |
| Unsupervised QA by cloze translation: 56.4 F1 on SQuAD for the ensemble, 54.7 single model† | Lewis, Denoyer, Riedel 2019, arXiv 1906.04980 | results |
| Partial-input baselines: CNN 38.3 passage-only against 77.8 full; bAbI passage-only above 50% on 14 of 20 tasks; SQuAD 10.9 EM passage-only against 70.7† | Kaushik and Lipton 2018, arXiv 1808.04926 | tables |
| Adversarial sentence lowers mean F1 of sixteen models from 75.4 to 36.4† | Jia and Liang 2017, arXiv 1707.07328 | table |
| HotpotQA: about 113k questions, bridge and comparison, supporting facts, distractor and full-wiki settings | Yang et al. 2018, arXiv 1809.09600 | §2–4 |
| A single-paragraph BERT reaches 67.08 F1 on HotpotQA's distractor setting, comparable with multi-hop systems of the time; first five question words keep 52.13† | Min et al. 2019, arXiv 1906.02900 | tables, §4 |
| MuSiQue composes single-hop questions so each step needs the last; single-hop model about 30 F1 lower than on earlier sets† | Trivedi et al. 2022, arXiv 2108.00573 | abstract, §3 |
| 58–71% of test answers and 28–34% of test questions overlap training data in three open-domain sets; models score far lower without overlap† | Lewis, Stenetorp, Riedel 2021, arXiv 2008.02637 | tables 1, 4 |
| Answer equivalence depends on the question and is one-directional; raters accept about 55% of the pairs EM rejects† | Bulian et al. 2022, arXiv 2202.07654 | §2–4 |
| On 301 Natural Questions items, zero-shot InstructGPT scores 12.6% by EM and 71.4% by human judges; automatic judges accept some invented answers† | Kamalloo et al. 2023, arXiv 2305.06984 | tables |
| Confidence from SQuAD training is too high on other data; 48.2% coverage at 80% accuracy with the top probability, 56.1% with a trained calibrator† | Kamath, Jia, Liang 2020, arXiv 2006.09462 | abstract, results |
| SimpleQA: 4,326 questions graded correct, incorrect or not attempted (2024) | Wei et al. 2024, arXiv 2411.04368 | §2–3 |
| transformers 5 removed the question-answering pipeline | migration guide v5, plus local run | pipelines |
| Offset and overflow handling; the documentation's own inference example takes the two argmaxes separately and prints an over-long answer | Hugging Face task guide, course chapter 7.7 | inference, post-processing |

Coverage check against canonical treatments: Jurafsky and Martin's 2019 draft chapter on question answering (section list read: IR-based factoid QA, answer types, span extraction with LSTM and BERT, knowledge-based QA, Watson, evaluation of factoid answers), their August 2026 chapter 11 as consulted for the RAG lesson, and Weng's 2020 survey of open-domain QA. Decisions: knowledge-base QA and semantic parsing get one sentence and a link to Information Extraction & Knowledge Graphs (planned); rule-based answer typing and Watson are omitted as history; BiDAF-style matching layers get one sentence, since self-attention over the joined input replaced them; mean reciprocal rank belongs to RAG.

## Results so far

Superseded by stage 2: the counts below come from the data before look-alikes were removed and from the archive before its repair.

Scripts and logs are in the author's scratch folder `qa-work/`. The computer was heavily shared; no timing here is a fair speed measurement.

| Question | Result | Status |
| --- | --- | --- |
| Can headlines supply real reading questions here? | 24,000 training rows: 4,738 usable articles, 3,764 questions (ORG 1,243, LOC 1,139, PER 790, MISC 592). All 7,600 test rows: 1,533 articles, 1,331 questions | run |
| Does BM25 find the right description among 943 test descriptions with a question? | Right description in the top 1 / 5 / 20: 0.736 / 0.875 / 0.935. Answer string somewhere in the top 1 / 5 / 20: 0.778 / 0.902 / 0.950 | run. The gap between the two measures is the point of section 7 |
| Is the archive hard to search? | Top 1 for 43 of 46, top 2 for all 46 | run. Too easy to compare retrievers, so section 7 measures on AG News and uses the archive only for the drawing |
| Do the two-passage questions need a second search? | Both passages are in the top 2 for 7 of 11. For the other four, the second passage is at rank 4, 4, 5 or 7 | run. Section 10 must report this mixture and not say one search always fails |
| How far do trivial rules get on AG News? | First capitalised phrase 10.5%; first one absent from the question 14.7% (1,331 questions, normalised match) | run |
| How does GPT-2 answer the 46 archive questions? | Without the passage: 0 exact, mean F1 0.049, "not stated" 20 times. With it: 6 exact, F1 0.228, "not stated" 15 times, and 11 answers whose string is in the passage | run, before the 10-minute limit stopped it. The wrong-passage and unanswerable runs did not finish |
| Does the library scorer behave as described? | `squad_metrics`: article ignored (F1 1.0), "7 years" against "seven years" EM 0, empty against empty 1, "31 metres" against "31 m" F1 0.5 | run |
| Can a span reader be trained here, and does it transfer from headline clozes to the archive's plain questions? | **Not established.** Two attempts were stopped by the author after 25 steps (mean loss 6.87 at batch 32, 7.03 at batch 16) because the shared machine was too slow. A shorter third run was withdrawn from the queue so the review can decide its priority | open |

What the GPT-2 run gives section 4 and 8 (its real answers): "it is 31 metres tall" is right and scores EM 0; "in Port Ellery" is a string from the passage and is wrong as Ada Morcom's birthplace; "the Marigold" is right. Many refusals fall on "Who" questions, and the third worked example in the prompt is a "Who" question answered "not stated". Whether that example causes the refusals was not tested; stage 2 either tests it by changing the example or does not claim it.

## Unproven, and what each run would decide

Superseded by the stage 2 table at the end of this file.

1. **Reader pilot (needed before the build is safe).** One run of at most 10 minutes: span head on ms-marco-MiniLM-L-6-v2 with frozen word embeddings, fixed-length padding, batch 16. Go if archive EM is clearly above the best trivial rule and the margin separates answerable from unanswerable archive questions better than chance. If AG News works but the archive does not, sections 2, 5 and 6 use held-out AG scores without text, and the archive's failures are taught as distribution shift. If neither works, try bert-base-uncased once; if that fails too, scores in the drawings are worked by hand and labelled so, and the lesson says no trained reader was available.
2. (Superseded, see stage 2.) **Question-only and passage-only readers.** Two runs of the same size, needed for section 9's measured table. Without them section 9 rests on the trivial rules above and published figures.
3. **GPT-2 with the wrong passage and on unanswerable questions.** One run under 10 minutes, needed for section 8. The archive set has 46 and 24 questions, so results are examples and not rates to generalise.
4. **Thresholds, windows and error split.** Inference only, once the reader exists; minutes in total.
5. **Seeds.** One seed is planned for the reader. Differences between readers will be reported with a bootstrap interval over questions, and no ranking will be claimed from training noise that was not measured. A second seed is worth queue time only if section 9's gap turns out small.
6. **Paper figures marked †** came through a reading tool's extracts and must be checked in the papers in stage 2.

## Reader pilot: tests fixed before the run (23 December 2026, 18:45)

"Clearly above the best trivial rule" and "better than chance" in item 1 now mean the following. They were written after the trivial rules were scored and before any reader was scored.

- **Trivial rules, exact match:** four model-free rules were scored. The strongest on both sets takes the first capitalised phrase not in the question from the passage sentence that shares most words with it: 17 of 46 on the archive. On 400 AG News test questions it gets 85 of 400 (data now cleaned and de-duplicated against training).
- **G1, transfer:** archive exact match minus that rule, resampling questions in pairs 10,000 times: the lower end of the 95% interval is above 0.
- **G2, abstaining:** the chance that an answerable archive question has a larger margin than an unanswerable one (AUC): lower end of the 95% interval above 0.5.
- **G3, learning:** same test as G1 on the 400 AG News questions.
- Go means G1 and G2 both hold. The checkpoint judged is the last one reached at the time limit, never the best one. One seed.

# Stage 2: how each required change was resolved (23 December 2026)

The clock-based pilot described above was withdrawn from the queue before it started, so it produced no result. Nobody had seen any reader score, on any set, when the archive was rewritten and the rules below were set.

**Fixed before the first run.** 600 steps of 16 (about two passes over 4,067 rows), encoder rate 5e-5 and new-layer rate 1e-3, 30 warm-up steps then linear decay to zero, word table frozen, 96 tokens, longest span 12 tokens. Seeds 0, 1, 2 for the full reader and for the passage-only reader, all on the RTX 2060. Seed 0 supplies every worked example, whatever the other seeds do. Training prints development scores only. If development scores are poor, the same model is trained for longer; no setting is changed because of test or archive scores.

| # | Resolution |
| --- | --- |
| 1 | Unanswerable set rewritten with the answerable set's first words (who 14/7, which 14/6, where 9/5, what 5/3, how 3/2, when 1/1) and marked "missing" (20) or "assumes" (4). `archive.py` prints the check. The old draft's AUC of 0.72 becomes a worked example in section 9. **New finding:** another giveaway remains. The share of question words that occur in the passage separates the two groups with AUC 0.77. It needs the passage, so it is a crude reading rule and not a question-only leak, but the margin must be compared with it |
| 2 | Two-passage set repaired. For every question `archive.py` asserts that no accepted answer is in the first passage, that the bridge name is in both, and that the clue is missing from the second. "Who founded" became "Which actor helped found" |
| 3 | Review's criteria adopted (against the 3-of-46 rule; margin on who/which questions). **Evidence for a stricter bar beside it:** a rule with no model, "from the passage sentence sharing most words with the question, take the first capitalised phrase not in the question", gets 17 of 46 on the archive. The page therefore compares the reader with both rules, and claims reading only if it beats the stronger one |
| 4 | Steps, batches, schedule and seeds fixed. Split by passage. Look-alikes removed at three-word Jaccard 0.5: 7 of 627 development and 63 of 1,302 test questions |
| 5 | Question-only span reader dropped. Three seeds of the passage-only reader instead of one, because the graphics card made them cheap |
| 6 | Wrong-passage run dropped; the repaired unanswerable questions are run instead |
| 8, 9 | Lab D cut. Eight programmes, plus `archive.py`, which holds the archive and its checks |
| 7 | Section 7 explains the two recalls with "Iraq" as the example and says "not the one the question came from". Figures rerun after de-duplication |
| 10 | Section 1 says why pointing is still worth learning; section 8 has the dated paragraph. Each paper was read in its text. **Two corrections to the finding:** the 24% average drop in AbstentionBench is for two reasoning models against the instruct models they were built from, not for reasoning models in general; and Ling et al. measured the effect on true-or-false questions, with little effect on multiple choice, so the page does not say that it explains our prompt |
| 11 | `build_questions.py` prints counts only. No AG News text, question file, prediction or weight is in public/. The cloze drawing uses an invented item |
| 12 | Every figure on the page was read in the paper's text (list below). Dropped: CNN coreference errors, DPR's SQuAD figure, the calibrator's 56.1%, the SQuAD 2.0 human score |
| 13 | LLM-as-Judge, Entity Linking and Hallucination Detection are marked "(planned)" |

**Figures read in the papers' text:** SQuAD test human 77.0 / 86.8; SQuAD 2.0 more than 50,000 questions, 86 to 66 F1 (abstract); Kaushik and Lipton 77.8 and 38.3 on CNN, 70.7 and 10.9 on SQuAD (tables 2 and 4); Jia and Liang 75.4 to 36.4; Min et al. 67.08; Kamath et al. 48% coverage at 80% accuracy; Lewis et al. 58–71%; Kamalloo et al. 12.6% and 71.4% on 301 answers; Alberti et al. 128-token step and about 98% null windows, downsampled 50 times; SimpleQA 4,326 questions; AbstentionBench 20 models and 20 collections.

**Ninth programme.** The review asked for `shortcuts.py` to become an option of `train_reader.py`. It stays separate: `train_reader.py` never touches the test set or the archive, which is what guarantees that no training choice saw them. Mixing the two would lose that.

## Reader results and the outcome taken (24 December 2026)

Settings were fixed before the first run and never changed. Six runs on the RTX 2060, 2 to 3 minutes each.

| Set | Rule, first new name | Rule, closest sentence | Passage only (3 seeds) | Swapped question | Full reader |
| --- | --- | --- | --- | --- | --- |
| Headline test, 1,239 | 237 | 237 | 598, 602, 600 | 524, 503, 498 | 955, 957, 998 |
| Archive, 46 | 3 | 17 | 3, 3, 4 | 0, 2, 2 | 6, 6, 10 |

- **Reads (review's test):** seed 0 minus the 3-of-46 rule is +0.065, 95% interval −0.043 to +0.174. **Not met.** Against the 17-of-46 rule it is −0.239, interval −0.370 to −0.109.
- **Knows when to stop:** margin AUC on who/which questions 0.896, interval 0.786 to 0.981. **Met**, and above the shared-words baseline by 0.135 (0.041 to 0.244) on all questions. The development cut-off does not transfer: 14 of 24 unanswerable questions are answered.
- **Outcome:** the review's row "Works on AG News only". Scores come from headline questions, without text; the archive teaches a change of data. The page says that the reader did not meet the test. (Round 1 of the closure showed two causes in our preparation; see "Repairs" at the end.)
- **GPT-2:** changing the third worked example moves refusals from 15 of 46 to 0. With the refused "who" example it refuses 12 of 14 answerable "who" questions. This tests the cause that the design left open. Its 49 unrefused answers were graded once, by the author, against the passages (10 right).
- **Not claimed:** why many archive answers are bare surnames (the page calls the one-word training answers a likely, untested reason).
- **Reproduction:** a full rerun of `build_questions.py` on the processor (111 s) gave a byte-identical question file. `train_reader.py` was started, paused and saved on the processor (64 steps in 2 minutes). `open_domain.py`, `library_bridge.py` and the GPT-2 checks ran on the processor; the training, `no_answer.py`, `span_decoding.py`, `shortcuts.py` and GPT-2's writing on the graphics card.
- **`library_bridge.py`** first failed because this checkpoint's configuration asks for one output; `num_labels=2` fixes it.

## Second archive: fixed before scoring (24 December 2026, 02:08)

Plan: `public/learn-code/question-answering/second_test_plan.md`, SHA-256 `84e154b4b6cc4a6f411374d159825b11ae93f562fdbebb9e906bffeb20adfef8`.
Archive: `archive_two.json`, SHA-256 `ab11149a5c6abeb8b51d91524c2a204a72925dd6d61bf27521d2dbbf02d3feab`.
Both were written before any reader or rule was run on the second archive. The author knew both repairs. An earlier draft of the archive (never run on anything) had four unanswerable questions reworded, because question length alone told the groups apart with AUC 0.636 and one question used wording from the first archive.

`repairs.py` was changed once after the plan was hashed: a cut-off per seed from development data was added to its first-archive path. Those cut-offs belong to the first archive only; the repairs and the `--second` path did not change (file hash when the second archive was scored: `8a28c61065235cab3483021c02431de067888c3e64f5da4d517d5faa32c66341`).

**The four rules tried on the first archive before any reader** (of 46): first capitalised phrase 0; first one not in the question 3; most frequent one not in the question 3; first one not in the question from the closest sentence 17. The last was kept as the strongest.


## Repairs and second archive: results

Second archive, scored once at about 02:53 on 24 December 2026 on the processor. By the plan's wording the repairs hold for all three seeds, and the repaired readers beat the rule for all three. The full table is in `review.md` under Corrections; outputs are `repairs.py.stdout.txt` and `repairs.second.stdout.txt`, single answers `first_answers.json` and `second_answers.json`. Not part of the plan: the margin's order of answerable against unanswerable questions was much weaker than on the first archive.
