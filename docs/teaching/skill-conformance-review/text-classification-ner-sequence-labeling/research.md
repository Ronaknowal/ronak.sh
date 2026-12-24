# Text Classification, NER & Sequence Labeling: Stage 1 design

Author design, 23 December 2026. Status: ready for design review. Nothing is built and no model run has finished, so no measured number appears below. The worked numbers in section 5 were computed with small scripts.

- Topic id `text-classification-ner-sequence-labeling`, port 7315, build dir `dist-textcls`, short name `text-classification`.
- Catalogue entry has a title only; there is no topic note. Drafted blueprint in section 2.
- AG = AG News, TP = text preprocessing lesson, WE = word embeddings lesson, NL = NLP Libraries, CRF = Conditional Random Fields.

## 1. Scope and overlap decisions

| Subject | Owner | What this lesson does |
| --- | --- | --- |
| Cleaning recipes, duplicate groups, the AG split, a cased tagger on lower-cased text | TP | Reuses the split and one named recipe. Reports near-copies separately. Does not rerun recipes. |
| Averaged word vectors with few labels | WE | Cites the result as a baseline and links. |
| Character offsets to tokens, first look at BIO, `word_ids`, −100, spaCy | NL | Links. Adds the variants, reading invalid tags, repair rules, full scoring and training. |
| Viterbi, −∞ transitions, learned transitions, neural CRF | CRF §6, §8; HMM | Uses a legal/illegal table over a tagger's scores. Names the CRF and says what it adds. Does not derive it. |
| Precision, recall, F1, averaging, threshold curves | Evaluation Metrics; Multi-Label | One-line recap, then what changes when the unit is a span. |
| Sampling, weighting, SMOTE | Imbalanced Learning | One worked table and one run; links for remedies. |
| Kappa, majority vote, adjudication | Data Annotation | Works the part that lesson leaves open: agreement on spans. |
| What a backbone, probe and fine-tuning are | Transfer Learning; Masked Language Modeling | One sentence each; here the two heads on one encoder. |
| Forcing a language model to emit valid structure | Structured Output & Constrained Decoding | Link. Valid format is not a correct label. |
| Relations, linking to a knowledge base, nested and overlapping mentions in depth, page layout | Relation Extraction; Entity Linking; IE & KG; Document AI (all planned) | Names them, shows why flat BIO cannot hold two overlapping spans, and stops. |

**Contract that later lessons can reuse**

- Tokens are numbered from 0. A span is `(s, e, type)` with `s < e`, start included, end excluded. Its length is `e − s`.
- This is the same half-open interval as Syntactic Parsing's gap notation (i, k). Character spans use the same rule on code points, as in TP and NL. A token table `(char_start, char_end)` maps one to the other: a token span becomes `(char_start[s], char_end[e−1])`. Going back requires both edges to fall on token edges; otherwise report it, never move it silently.
- The comparison key is `(document id, s, e, type)`. Gold spans are flat: no two overlap. Duplicated predictions are removed before scoring.
- Exact match is equality of the whole key. TP is the size of the set intersection, FP the predictions left over, FN the gold spans left over. Pool the counts over documents, then divide.
- P is undefined with no predictions and R with no gold spans: print "undefined" and the counts. F1 = 2TP / (2TP + FP + FN), undefined only if all three are zero.
- Partial matching pairs each gold span with at most one prediction, so one long guess cannot earn credit twice. The overlap rule and whether the type must agree are always printed with the score.
- Gold tags are validated and rejected if invalid. Model tags may be repaired, and the rule used is printed.

## 2. Drafted blueprint

- **Learner result.** Given a text problem, choose document labels, token labels or both; build an honest baseline; convert tags and spans exactly; train or reuse an encoder; and report a score another person can reproduce.
- **Prerequisites (exact catalogue titles).** Linear & Logistic Regression; Evaluation Metrics (Precision, Recall, F1, AUC-ROC, AP, R², MAE); Text Preprocessing & Cleaning (Tokenization, Normalization, Deduplication); Masked Language Modeling (BERT-style) for sections 8 and 9 only. Helpful: Word Embeddings (Word2Vec, GloVe, FastText); Byte-Pair Encoding (BPE), WordPiece, SentencePiece, Unigram; Conditional Random Fields (CRF). Checked against the catalogue files.
- **Level.** Foundation. Route for a first reading: 1, 2, 5, 6, 7, 8. Sections 3, 4 and 9 to 12 follow. Deeper parts are marked: tag variants, best legal path, partial matching.
- **Must not claim.** A general accuracy for the tagger, "transformers beat TF-IDF", a language model as gold, or two annotators where one person used two guidelines.

## 3. Concept ladder

One invented sentence carries the lesson: *Maya Chen left Cedar Labs in Porto for a job at Northwind Bank .* (14 tokens, 0 to 13).

| # | Section | Needs | Adds | Question that leads on |
| --- | --- | --- | --- | --- |
| 1 | One sentence, two kinds of label | nothing | One label for the document (*people move*) against one label per token, drawn on the same words. Which question each can answer: "send this note to whom?" against "which company?" | How well can we sort documents with no network at all? |
| 2 | A baseline that is hard to beat | 1, logistic regression | Always the commonest class; words weighted by TF-IDF; a linear score per class, added up word by word on the page; softmax; naive Bayes as a second cheap check. Fit the vocabulary on training rows only | What if a note belongs to two classes, or none? |
| 3 | One class, several, or none | 2 | Multi-class (scores compete) against multi-label (one yes/no per label). Threshold per label chosen on validation. "None" needs its own rule | One label is rare. Is 98% right good? |
| 4 | What accuracy hides | 3 | 1,000 notes, 20 complaints: three classifiers, one table. The threshold follows from what a miss and a false alarm cost | We can sort notes. How do we mark the names inside them? |
| 5 | Labels on tokens | 1 | Entity types; why "inside/outside" alone loses a border; B, I, O; spans to tags and tags to spans, both directions by hand. Variants: IO, IOB1, IOB2 (called BIO here), BIOES = BILOU | The model picks each tag alone. What if the tags make no sense? |
| 6 | When the tags do not fit together | 5 | The illegal moves; three ways to read broken tags (start a span, drop it, choose the best legal sequence), giving different answers for the same scores. What a CRF adds: learned preferences between neighbours, trained with the tagger | We have spans. How many are right? |
| 7 | Scoring spans by hand | 5 | TP, FP, FN on spans; a wrong border costs twice; token accuracy beside it; per type; micro and macro; exact, border only, type only, partial. The recipe that must be printed with a score | Where do good token scores come from? |
| 8 | One encoder, two heads | 5, MLM | One vector per piece. Document head reads one vector (`[CLS]` or a mean); token head reads every vector. A word cut into pieces needs one label: first piece, others ignored in the loss; what all-pieces labelling changes; map back to words before scoring. Truncated documents lose entities | Train the whole encoder or only the head? |
| 9 | Frozen encoder or fine-tuning | 8, 2 | Same rows, same split, three choices beside the TF-IDF baseline; time as well as score. Then a tagger trained on human token labels | The score has a ceiling. Who made the gold labels? |
| 10 | When people disagree | 7 | "Cedar Labs in Porto": one span or two? A guideline decides. Token agreement flatters, because most tokens are O; span F1 between two annotators. Fix the guide, relabel, then train | Does the score hold on other text? |
| 11 | When the text changes | 7, 10 | Same facts written as news, message and headline; which spans survive. New types are a different problem from new style. Label a small sample from the real source | Could we skip labelling and ask a model? |
| 12 | Labels from a description | 3, 7, 11 | Zero-shot by similarity or a filled blank; the wording of the label moves the result. Language models as labellers, dated December 2026. Check with a random human-labelled sample, per class; validate returned offsets against the text | practice |
| 13 | Practice, further learning, where next | all | | |

## 4. Terms and symbols introduced

| Term or symbol | Meaning here | Conflict handled |
| --- | --- | --- |
| document label, token label | one per text; one per token | |
| entity, mention, type | thing; its words in the text; its category | *mention* agrees with Syntactic Parsing |
| `(s, e, type)` | token span, end excluded | equals (i, k) there |
| BIO | IOB2, every entity starts with B | NL's use agrees; IOB1 named as the older CoNLL form |
| legal / illegal tag move | allowed by BIO or not | CRF's mask, linked |
| begin repair, discard repair, legal decoding | the three reading rules | first two names from SeqScore |
| T tokens, K tags | sequence length, tag count (2 × types + 1 for BIO) | as in CRF |
| e_t(k) | score of tag k at token t | as in CRF; here from the head |
| z_c, p_c, τ_c | score, probability and threshold of class c | n stays "training rows" as in WE |
| h_t | encoder vector at piece t, length d | |
| exact, border, type, partial match | four matching rules | border = "exact boundary" in SemEval-2013 |
| silver label | made by a model, not a person | |

## 5. Worked numbers (computed)

**Spans and tags.** Gold: `(0,2,PER) (3,5,ORG) (6,7,LOC) (11,13,ORG)`. Tags: B-PER I-PER O B-ORG I-ORG O B-LOC O O O O B-ORG I-ORG O.

**Adjacent entities.** *Take the Porto Lisbon train .* with two LOC spans `(2,3)` and `(3,4)`. IO gives one span `(2,4)`; BIO keeps two.

**Scoring.** Prediction: `(0,2,PER) (3,4,ORG) (6,7,LOC) (11,13,LOC)`: one short border, one wrong type.

| Rule | TP | FP | FN | P | R | F1 |
| --- | --- | --- | --- | --- | --- | --- |
| Exact, with type | 2 | 2 | 2 | 0.50 | 0.50 | 0.50 |
| Exact border, type ignored | 3 | 1 | 1 | 0.75 | 0.75 | 0.75 |

Per type, exact: PER 1/0/0, F1 1.00; ORG 0/1/2, F1 0; LOC 1/1/0, F1 0.67. Macro F1 0.56, micro F1 0.50. Token accuracy is 11/14 = 0.79, and tagging every token O already gives 7/14.

**One set of scores, three readings.** *Halden Steel rose*, tags O, B-ORG, I-ORG, B-LOC, I-LOC.

| Token | O | B-ORG | I-ORG | B-LOC | I-LOC |
| --- | --- | --- | --- | --- | --- |
| Halden | 0.48 | 0.42 | 0.02 | 0.06 | 0.02 |
| Steel | 0.10 | 0.08 | 0.70 | 0.02 | 0.10 |
| rose | 0.95 | 0.01 | 0.02 | 0.01 | 0.01 |

The best tag at each token gives O I-ORG O. Begin repair reads *Steel*; discard repair reads nothing; the best legal sequence is B-ORG I-ORG O, *Halden Steel*. Products: 0.3192 for the illegal sequence, 0.2793 for the legal winner, 0.0456 for the runner-up O O O (all legal sequences enumerated). Choosing left to right among legal tags gives O O O: the first choice cannot be undone.

**Broken tags with a type change.** O I-ORG I-ORG O B-PER I-ORG O. Illegal at tokens 1 and 5. Begin: `(1,3,ORG) (4,5,PER) (5,6,ORG)`. Discard: `(4,5,PER)` only.

**Several labels.** Scores 2.0, 1.4, −1.5, −2.0 for people move, funding, product, research. Softmax: 0.626, 0.344, 0.019, 0.011. Separate sigmoids: 0.881, 0.802, 0.182, 0.119. At 0.5 the second reading keeps two labels. The page says the same scores are used only to show the arithmetic; the two heads are trained with different losses.

**A rare class.** 1,000 notes, 20 complaints.

| Classifier | Accuracy | Precision | Recall | F1 | Cost if a miss costs 20 false alarms |
| --- | --- | --- | --- | --- | --- |
| Never says complaint | 0.980 | undefined | 0 | 0 | 400 |
| A: finds 12, 18 false alarms | 0.974 | 0.40 | 0.60 | 0.48 | 178 |
| B: finds 18, 72 false alarms | 0.926 | 0.20 | 0.90 | 0.33 | 112 |

The most accurate is useless, the best F1 is not the cheapest.

**Agreement.** 20 tokens. Annotator 1: `(0,3,ORG) (5,6,PER) (8,9,LOC)`; annotator 2: `(1,3,ORG) (5,6,PER) (8,9,ORG)`. Tokens agree on 17/20 = 0.85, token kappa 0.61, exact span F1 1/3. Swapping who is "gold" swaps P and R and leaves F1 unchanged. Token kappa also treats dependent neighbours as separate items.

**Pieces (cached tokenizers).** *Northwind* → North ##wind (cased) and north ##wind (uncased). *Ngozi* → Ng ##oz ##i (cased) and ngo ##zi (uncased). Labels attach to words, so changing the tokenizer changes the pieces and not the gold.

## 6. Foundational drawings (static)

| # | § | Drawing | Job |
| --- | --- | --- | --- |
| F1 | 1 | The sentence once. Above it one bracket over everything with the document label; below it one label under each token, with entity words coloured by type | The two tasks on the same words |
| F2 | 2 | A short text; under each word a signed bar for one class; the bars stack to the class score; the class scores become probabilities | A linear text classifier in one view |
| F3 | 3 | Four label scores read two ways: one shared bar that must sum to 1, and four separate gauges with a threshold mark | Compete or decide separately |
| F4 | 4 | 1,000 dots with 20 marked; what each classifier flags, same dots three times | Why 98% can be worthless |
| F5 | 5 | Ruler: token cells with numbered gaps, the span bracket, the BIO row, the character offsets below | The reusable notation |
| F6 | 5 | The Porto Lisbon pair in IO, IOB1, BIO, BIOES, one row each, borders visible | What each variant keeps |
| F7 | 6 | Grid of the three-token scores; the per-token winners, then the best legal path; illegal steps crossed | Why legal decoding recovers the full name |
| F8 | 7 | Gold brackets above the words and predictions below, joined where they match; each unmatched bracket marked FP or FN | Counting by eye |
| F9 | 8 | Anatomy: words → pieces → encoder block → one vector per piece; `[CLS]` vector to the document head; first-piece vectors to the token head, continuation pieces greyed | The two heads and the piece rule |
| F10 | 10 | *Cedar Labs in Porto* bracketed under two written guidelines | Disagreement caused by the guide |
| F11 | 12 | Loop: unlabelled text → model labels → random sample → human check → per-class counts → use, narrow or stop | How silver labels are checked |

## 7. Labs

Shown result first, no guess gate, full explanation without interaction, fixed scales, keyboard use, wide drawings adapted to a phone rather than shrunk.

1. **Read the tags (§6).** *Question: what name does the system return when the scores disagree with the tag rules?* Model: exact enumeration of legal paths over the F7 table. Controls: score of B-ORG on *Halden* (the rest of the row rescales); reading rule (begin, discard, legal). Shown together: the score grid, the chosen path, the returned span. Checks: 0.42 reproduces section 5. The value at which the legal reading changes is computed in the build and tested, not drawn by eye.
2. **Move a border (§7).** *Question: what does one wrong border or type cost under each rule?* Model: the span scorer in the shipped file. Controls: end of the second predicted span; its type; matching rule. Shown: brackets, TP/FP/FN, P, R, F1, and token accuracy on the same scale. Checks: both tables above; a correct prediction gives 1.
3. **Choose a threshold (§4).** *Question: which threshold suits this cost?* Data: saved counts from run R4 at a grid of thresholds, no AG text. Controls: threshold; cost of a miss. Shown: flagged and missed counts, precision, recall, cost curve with its minimum on validation. If R4 gives a flat or uninformative curve, use a labelled synthetic score distribution or drop the lab.

## 8. Programmes and runs worth doing

Every AG run uses TP's `agnews.py` split and names its recipe. Vocabulary, thresholds and settings are chosen on *tune*; *compare* gives paired intervals; the test file is opened once, with the 16% near-copies (3-shingle Jaccard ≥ 0.5) reported separately. AG rows never appear on the page, in files or in output. Times are estimates; a pilot sets the real size before each heavy run. Each heavy run is one `heavy.sh` call under 10 minutes, four threads, saving after each fit.

| Run | Question | Data and comparison | Estimate | Priority |
| --- | --- | --- | --- | --- |
| R1 `baseline.py` | How far does a linear model get, and does it need word pairs or characters? | AG pool: commonest class, naive Bayes, logistic regression on words, words + pairs, character n-grams | 3–8 min, split by feature set | must |
| R2 `one_encoder.py` | Head on frozen features or full fine-tuning, against R1 with the same rows? | bert-base-uncased, 200 and 800 AG rows, 3 paired draws; feature layer and epochs chosen on tune; subset of *compare* | features 5 min; fine-tuning about 4 min per fit, one job each | must |
| R3 `several_labels.py` | What do one top label, 0.5 and chosen thresholds each lose? | Two AG stories joined, labels = union. Constructed, said on the page; partners drawn inside one split | 1–3 min | must |
| R4 `rare_label.py` | What does accuracy hide when a class falls to 2%? | One AG class thinned in every split; score, threshold and cost; weighted loss as one comparison | 1–3 min | must |
| R5 `spans.py`, `score_spans.py` | Do conversion, repair, decoding and scoring behave exactly? | Hand cases plus random round trips; Viterbi against enumeration; partial pairing against brute force | seconds, light | must, first |
| R6 `tag_sentences.py` | What does dslim/bert-base-NER get right on sentences we wrote? | 46 author-written sentences in four groups (news-like 16, messages 10, other fields 10, ambiguous names 10), invented names. Counts and named examples, no general rate | 2 min | must |
| R7 `illegal_tags.py` | How often are independent tags illegal on real text, and does the reading rule matter? | 480 AG rows, dslim; counts only. No gold, so differences between rules, not accuracy | 3 min | must |
| R8 `token_head.py` | Does a pretrained encoder help on human token labels with 120 training sentences? | The CRF lesson's UD English EWT extract (120/40/40), same three classes. Frozen head and fine-tuning beside its independent model and chain: dev 269/341 and 281/341, chain test 293/370. Intervals resample sentences | 3–6 min | must |
| R9 `rewritten.py` | Which spans survive a change of style when the facts do not change? | 12 author-written sets × news, message, headline, same gold entities; paired counts. Goes beyond TP's case-only test, which had no gold | 1 min | should |
| R10 `zero_shot.py` | How much does the label's wording matter? | MiniLM similarity to class descriptions and BERT's filled blank; five wordings each; wording chosen on 100 labelled rows and tested elsewhere | 3–5 min | should |
| R11 `two_guides.py` | What does a rule change do to agreement? | R6 sentences labelled by the author under two written guides; token agreement and span F1. Two guides, not two people | seconds | should |
| R12 | Can an uncased student learn from dslim's silver labels? | Agreement with the teacher only | 10 min or more | drop unless a reviewer wants it |

**Already queued:** a pilot of R6 and R7 (`textcls/probe.py`, output `textcls/probe.txt`), still waiting at the time of writing.

**Stopping rules.** The page reports whatever R2 and R8 find, including the cheap model winning. If R7 finds almost no illegal sequences, say so and keep section 6 on the hand example, SeqScore and Lester et al. If R6's groups are too small to compare, show the individual cases and draw no ranking.

**Page code.** Three short blocks: tags to spans with a named repair rule (§6), the exact scorer (§7), piece alignment and the two heads (§8). The rest is downloadable, with one plain script per run and a data-provenance note. EWT material carries its CC BY-SA 4.0 notice. seqeval is not installed here; the page names it and its modes and shows no output from it.

## 9. Practice (setups only; answers go in the lesson)

1. Choose the task: four requests from a clinic's front desk; document label, several labels, token labels, or none.
2. Write BIO and BIOES tags for a new sentence with two touching entities, then convert back.
3. Given seven tags with two illegal moves, give the spans under begin and discard repair.
4. Score a new gold/prediction pair by exact and border rules, with per-type counts.
5. A colleague reports 0.97 for a tagger. Which number is it likely to be, and what do you ask for?
6. Pick a threshold from a small table when a miss costs 15 false alarms.
7. Two published F1 values differ by 0.5. List what must match before they can be compared.
8. Code: extend the scorer with one-to-one partial matching and test a prediction that covers two gold spans.
9. Design: a hospital wants medicines and doses from notes with 300 labelled examples. Plan the guide, split, baseline, scoring and check for new wards. Split by patient, not by sentence.
10. A language model labels 10,000 notes. Design the check on 200, and say what the check cannot show about a class with four examples.

## 10. Opening and ending

- **Opening.** Straight to a mailbox: the same note must be sent to the right desk *and* have its people and companies marked. The bridge says only that the text is already clean and split into tokens, with links to TP and WE.
- **Ending links.** Published: Conditional Random Fields; Data Annotation & Labeling; Calibration & Conformal Prediction; Active Learning; Structured Output & Constrained Decoding. Marked "(planned)" without section anchors: Relation Extraction & Open Information Extraction, Entity Linking & Coreference Resolution Pipelines, Information Extraction & Knowledge Graphs, Document AI. The builder checks titles and the manifest again on the day.

## 11. Claim ledger

All opened 23 December 2026. "Read" means the passage used was read, not the whole paper.

| Claim | Source and passage | Limits |
| --- | --- | --- |
| Four types; an entity counts only on exact match; flat entities; B only between touching entities of one type in the original files; 14,987 / 3,466 / 3,684 English sentences; bootstrap over sentences | Tjong Kim Sang & De Meulder 2003, [W03-0419](https://aclanthology.org/W03-0419/), data and evaluation sections | Reuters news |
| IOB1, IOB2, IOE1, IOE2 and brackets defined and compared | Tjong Kim Sang & Veenstra 1999, [E99-1023](https://aclanthology.org/E99-1023/), Table 1 | Noun phrase chunking |
| BILOU over BIO: CoNLL-2003 test F1 89.15 → 90.57 | Ratinov & Roth 2009, [W09-1119](https://aclanthology.org/W09-1119/), Table 2 | Feature-based tagger |
| IOBES gave no significant improvement over IOB | Lample et al. 2016, [N16-1030](https://aclanthology.org/N16-1030/), tagging scheme section | LSTM-CRF. Pair with the row above: the gain depends on the model |
| Current textbook treatment of IO, BIO, BIOES, 2n + 1 tags, entity as the unit of scoring | Jurafsky & Martin, SLP3 draft of 19 August 2026, [ch. 18](https://web.stanford.edu/~jurafsky/slp3/18.pdf) §18.3, §18.6; [ch. 4](https://web.stanford.edu/~jurafsky/slp3/4.pdf) §4.9 for micro and macro | Draft; chapter numbers move |
| BERT NER: first piece as the word's representation, case kept, no CRF; feature use close to fine-tuning | Devlin et al. 2019, [N19-1423](https://aclanthology.org/N19-1423/) §5.3, Table 7 (last four layers joined 96.1 dev F1) | The feature version adds a two-layer BiLSTM, so it is not a linear probe |
| Forbidding illegal moves with plain cross-entropy trained about twice as fast as a CRF, F1 differences not significant in most cases | Lester et al. 2020, [Findings of EMNLP](https://aclanthology.org/2020.findings-emnlp.166/) | Their datasets. OntoNotes is the exception (CRF 87.43, legal decoding 86.13, reported significant); the page must state it |
| Repair rule changes scores: discard above begin by 0.61 F1 on average; encoding, scorer and repair must be reported; some published gold files hold illegal moves | Palen-Michel et al. 2021, [SeqScore](https://aclanthology.org/2021.eval4nlp-1.5/) | Low-resource MasakhaNER experiments |
| seqeval's default follows conlleval; strict needs `mode='strict'` and a scheme | [seqeval README](https://github.com/chakki-works/seqeval) | Recheck at build |
| Four matching rules: strict, exact boundary, partial boundary, type | Segura-Bedmar et al. 2013, [S13-2056](https://aclanthology.org/S13-2056/), evaluation section | The half-credit weight was not in the passage read. State our own formula or read the MUC source first |
| First piece labelled, others −100; pipeline `aggregation_strategy` none, simple, first, average, max | Hugging Face Transformers 5.27.0 docs, [token classification](https://huggingface.co/docs/transformers/en/tasks/token_classification), [pipelines](https://huggingface.co/docs/transformers/en/main_classes/pipelines) | Version-bound; installed version may differ |
| dslim/bert-base-NER: trained on CoNLL-2003, MIT, reported test F1 91.3 | [Model card](https://huggingface.co/dslim/bert-base-NER) | The Hub widget shows a different figure. News only |
| Linear models as a needed baseline, far faster | Lin et al. 2023, [acl-short.160](https://aclanthology.org/2023.acl-short.160/) | CPU against GPU timing |
| Word pairs help sentiment consistently, topics less clearly | Wang & Manning 2012, [P12-2018](https://aclanthology.org/P12-2018/) | |
| Never choose a threshold on training rows | [scikit-learn 1.10.0 guide, §3.3](https://scikit-learn.org/stable/modules/classification_threshold.html) | |
| Over 1,300 wrong labels out of 35,089 in CoNLL-2003; wrong test labels comparable in number to the best models' errors | Reiss et al. 2020, [conll-1.16](https://aclanthology.org/2020.conll-1.16/), abstract | |
| 7.0% of labels changed; one guideline choice moves the count from about 15% to 7% | Rücker & Akbik 2023, [CleanCoNLL](https://arxiv.org/abs/2310.16225) | Their 94.9% agreement is on type mapping, not spans |
| Kappa 76.44% reported for a large NER dataset | Ding et al. 2021, [Few-NERD](https://aclanthology.org/2021.acl-long.248/) | Passage does not say what the unit is: a good example of a figure that needs its unit |
| CoNLL-era models on newer news: no general decline; where scores fall, the age of pretraining text explains most | Liu & Ritter 2023, [acl-long.459](https://aclanthology.org/2023.acl-long.459/) | News to news, not news to messages |
| Zero-shot classification as entailment | Yin et al. 2019, [D19-1404](https://aclanthology.org/D19-1404/) | |
| Tagger given type names at run time | Zaratiana et al. 2023, [GLiNER](https://arxiv.org/abs/2311.08526) | Not run here |
| Fine-tuned open language models with bracket or XML output compete with encoder taggers | Zhan et al., [arXiv 2601.17898v3](https://arxiv.org/abs/2601.17898), 9 October 2026 | Preprint; fine-tuned, not prompted |
| A small expert sample can correct estimates made from model labels; behaviour in small samples varies | Audinet de Pieuchon et al., [arXiv 2506.09627v2](https://arxiv.org/abs/2506.09627), 2025 | About estimates, not training labels |

**Not used:** NERdME, NER-D and "LLM Hacking" (search results only); Hripcsak & Rothschild 2005 on F-measure as agreement (page not reachable). The swap argument in section 5 is shown directly and needs no citation.

**Coverage check against SLP3 ch. 18 and ch. 4.** Their document classification, multinomial regression, tag schemes, entity scoring and paired bootstrap are covered or linked. HMM and CRF mechanics are linked. Part-of-speech tagging appears through R8. Rule-based tagging gets one sentence in section 2 of the lesson (a keyword or name list as a legitimate first system).

## 12. Open points for the reviewer

1. Should the module fix legal decoding as the default for predictions, with begin repair allowed if named? Proposed: yes.
2. Is R8 on part-of-speech classes acceptable as the only human-labelled token experiment? It is real gold but not NER. Proposed: yes, said plainly.
3. Partial matching: use one-to-one pairs that share at least one token and the type, count each as a match, and mention half credit by name only. Proposed: yes.

## Resolution of design review (Stage 2, 23 December 2026)

Where this section and the design above differ, this section holds. "Old" numbers are those of the 13-section design.

New order: 1 Two kinds of label; 2 A baseline without a network; 3 Several labels, and rare ones (old 3 and 4); 4 Labels on words (old 5); 5 Tags that do not fit together (old 6); 6 Scoring spans (old 7); 7 One encoder, two heads (old 8); 8 Frozen or fine-tuned (old 9); 9 When people disagree (old 10); 10 New text, and no labels (old 11 and 12); 11 Practice (old 13).

| # | Required change | What was done |
|---|---|---|
| 1 | Tag scheme of the tagger; broken tags | Section 5 says the model card describes IOB1 while the output starts every name with B, so BIO is used. The case is taught from the Halden Steel example. The page does not suggest that the tagger broke tags on our own sentences: it did not on the 46 sentences of the pilot. |
| 2 | One rule for undefined cases | One table in section 6. `spans.py` follows it, `score_spans.py` tests the four cases and the type that is only predicted, and the matching lab prints "undefined" for the same cases. |
| 3 | Overlap pairing | One to one, most pairs, then most shared words. `score_spans.py` compares 2,000 random pairings with brute force and tests one long guess across two gold spans. |
| 4 | Runs and claims | Kept: R1, R2, R5 to R10. Dropped: R3, R4, R11 (stays a drawing), R12. Limits are stated beside each result: R6 and R9 give counts on named examples and no rate; R7 gives how often readings differ and not which is right; R8 is part of speech, has no spans, and reuses test sentences used before; R10 is about wording and not about which method is best. |
| 5 | Labs | Lab 3 dropped. The table of the rare class stays and links to the threshold lab in Evaluation Metrics. |
| 6 | Giveaways | Sentences rewritten (52 now). `simple_rules.py` output is on the page beside the tagger. See the correction below. |
| 7 | Guide first; invented names | Guide stands at the top of `sentences.py`. The page does not claim that all names are invented. |
| 8 | Eleven sections, eight practices | Done. The review names the core path 1, 2, 5, 6, 7, 8. Read as old numbers this is two kinds of label, baseline, labels on words, broken tags, scoring, encoder; read as new numbers it would leave out spans and BIO, which later sections need. So it is 1, 2, 4, 5, 6, 7 in the new order. Marked deeper: other tag schemes, the search for the best legal path, softer matching rules. |
| 9 | Dated study of prompted models | NER-D was read and holds up within limits (below). The page says no language model was run. |
| 10 | AG News | Counts only. Recipe named, near-copies kept on one side, licence unknown stated. |
| 11 | Terms | As in nlpcv-terms.md: legal reading by default, begin repair when only tags exist, overlap match, partial boundary match. |

**Correction.** The design said the rule "first token is a person" scored 0. That was an artefact: person and organisation tied in the leave-one-out vote. With the type fixed to person, the rule found 4 of the 84 names of the first set, and it finds 1 of 76 in the present one.

**The sentences changed after the pilot had been seen.** The tagger had been run on the first set (61 found, 10 false, 23 missed), and the giveaways were then weakened. So the present set was not written blind to the tagger, and the page says so.

**Sources read for this stage**

| Claim | Source | Limit |
|---|---|---|
| Half credit: recall (C + 0.5 H)/possible, precision (C + 0.5 H)/actual | MUC-5, M93-1007, table 5 | Built for template slots, not for name spans |
| Prompted without examples: average exact F1 0.430, 0.481, 0.507, 0.504; looser rule 0.607 to 0.663; after fine-tuning, open models 0.732, 0.747, 0.731 | NER-D, arXiv 2611.18257v1, tables 2 and 3 | Preprint, German, compares strings and not positions, looser rule is token similarity of at least 0.90, no encoder tagger as a baseline |
| Linear classifiers are an often forgotten baseline | Yu-Chen Lin, Si-An Chen, Jie-Jyun Liu, Chih-Jen Lin 2023, acl-short.160 | Opinion paper. A draft of the page named a wrong author from memory; corrected against the Anthology page |

**Who marked the sentences.** They were written and marked by the lesson's author, a language model, and no person has marked them independently. The page, README and data note say so. By the lesson's own terms these are silver labels. The same holds for the "second annotator" in section 9: it is a made-up case that shows the arithmetic, not a measured agreement.

## Plan for the simple rivals of section 8 (written 24 December 2026, 14:11, before they were scored by me)

Why: closure round 1, defect 4. Section 2 tells the reader to try naive Bayes first; section 8 compared the encoders with one linear classifier only. The other
results of section 8 were known when this was planned, and the reviewer's record, which holds scores of some rivals on the same texts, had been read. So nothing here is a free choice
where an existing rule applies.

- Methods: the six of section 2 (naive Bayes and logistic regression, each on words, words and pairs, letter runs), with its ranges: alpha 0.01, 0.1, 1 and C 3, 10, 30.
- One departure from section 2: columns seen in only one text are kept (min_df 1, not 2), as the word classifier of section 8 already does. With 200 texts most words occur once.
- Same draws 0, 1, 2 of 200 and 800 texts, same 1,000 texts for choosing, same 3,000 for comparing.
- Setting: per draw, the best on the choosing texts (first one on a tie). Method: per number of labels, the best mean over the three draws on the choosing texts. This is the rule that chose the frozen vector.
- Printed: all six on both sets of texts; differences of the encoders against the chosen one, with the same interval function; the earlier word classifier (C from 0.001 to 100) stays as a row with its earlier differences.
- No complement naive Bayes: section 2 does not have it. No encoder is trained again. Whatever is chosen is reported, also if it is not the best on the comparison texts.

**Outcome (run through the processor queue, 24 December 2026, done 14:21).** Naive Bayes on letter runs was chosen for both sizes (74.3% and 84.1% on the choosing texts). On the 3,000 texts it gets 74.2% and 83.4%. With 800 labels naive Bayes on words gets 83.5% there, a hair more; the choice stands, and the page says that the two are equally good. Encoder minus best simple method: +11.2 and +12.6 points with 200 labels, +4.8 and +5.3 with 800, all intervals above zero. Settings at the end of a range: alpha 0.01 (200 labels), C 30 for most linear classifiers with 200, C 100 in the wide-range word classifier with 200; for the frozen head C 0.001; for fine-tuning the larger number of passes and the higher rate at both sizes.

The averaged word vectors of Word Embeddings (84.9% with 200 labels) are linked and not put in the drawing: other test texts, other draws, settings by cross-validation inside the labelled texts, vectors learned from the unlabelled texts of the same collection.
