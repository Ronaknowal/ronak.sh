# Multilingual & Cross-Lingual NLP (XLM-R, mBERT, Low-Resource Transfer): research record and design

Topic id `multilingual-cross-lingual-nlp-xlm-r-mbert-low-resource-transfer`, module "NLP, Computer Vision & Multimodal AI",
section "Language Tasks", level intermediate. New lesson, revision 1, full mode. Author record, not an independent review.
**Status: stage 2 (build). The design was approved with 12 changes (`design-review.md`), all accepted. Section 0A replaces sections 2, 3, 4, 5 and 10 wherever they differ.** Sources read 24 December 2026.
No blueprint, topic note or preset prerequisite exists (`build-curriculum-inventory.mjs --topic`).

## 0A. Stage 2 decisions (24 December 2026)

No encoder is trained and nothing runs on the graphics card. The gate, E1 and E2 of section 3 are dropped; they stay below as a record of what was planned.

| Review item | Decision |
|---|---|
| 1 New main experiment | Word vectors from neighbour counts, one set per language. A rotation learned from known word pairs. A topic classifier trained on 4,000 A labels and scored on B. 0, 20, 50, 100, 300, 600 pairs; 1,000, 5,000, 30,000 articles in B; real against random word order in B; 300 pairs with 0, 25, 50, 75, 100% wrong. Five splits, five draws of pairs in each. Settings chosen inside A only. Details and readings: `plan.md` |
| 2 Fresh test rows | Positions 112,000 to 119,999 of the seed-9 order of the training file, after repeats and near copies are removed. AG News test file stays closed. Positions 110,000 to 111,999 are for development |
| 3 Rivals | Listed words only; frequency ranks with tuned group width; length only; most common topic; every word translated correctly. The lead over the listed words is stated |
| 4 What is built in | The four sentences of the review stand beside the result. No number of pairs is recommended for a real language |
| 5 Section on what must be shared | Two steps under two sub-headings: our experiment; then what fixes the points in mBERT and XLM-R, from published tests only, with both Dufter and Schütze figures (.70 and .25) |
| 6 A few labels | Same rows: 100 pairs and no B label; 20, 100, 500, 2,000 B labels alone; both together. Lauscher et al. beside it |
| 7 Rotation in the main route | Worked by hand from two known pairs of points; Lab A gets "no repair / centre / centre and turn" and the one-topic sample |
| 8 Lab B | "How many known words does it take?" Controls: pairs, amount of text in B, real or random order |
| 9 Little text | Our curve first, then the published figures. Rereading is marked as arithmetic that assumes file size stands for text |
| 10 Three warnings | Average, choosing by target labels, translated tests, each with numbers |
| 11 People first | The plan opens with questions to the people concerned. "The language this model serves worst", "a model for a group of related or neighbouring languages" |
| 12 Foreign lines | Two single words, *hotel* and *Gift*, checked in a dictionary. Whole sentences only from the FLORES sample in this repository |

**Sections (eight).** 1 One labelled language, many without labels. 2 One table of pieces, one training (joins old 2 and 3). 3 Carry the classifier across (shift, turn, repair from two pairs; Lab A).
4 What must the languages share? (our experiment, Lab B; then mBERT and XLM-R). 5 When one language has little text. 6 Measure every language by itself (Lab C). 7 A plan for a language with little data. 8 Practice.

**Prerequisites.** Required as in section 1; "Word Embeddings (Word2Vec, GloVe, FastText)" is added as helpful, and two sentences recall how neighbours become vectors.

**Programs.** `overlap.py`, `shared_space.py`, `news_twin.py` with `known_words.py` (one experiment in two files: data, method), `library_route.py`. `twins.py`, `transfer.py` and `few_labels.py` are dropped.

**Suggestion on one B word:** instead of words from AG News, the page gives a score: how often the nearest A word of an unlisted B word is its true partner. The drawing of one word before and after the turn uses made-up symbols.

## 0. Facts that shaped the design

1. **No multilingual model is on this machine.** The Hugging Face cache holds only English encoders and task models. No output of
   mBERT or XLM-R can be shown. The page says so. Their results are quoted from papers whose tables were read.
2. **The three multilingual evaluation lessons are planned, not published**: "MMLU-ProX: Multilingual Advanced Evaluation",
   "M-IFEval: Multilingual Instruction Following", "Multilingual Consistency (MLC) & Mother-Tongue Effect (MTE)". None is in
   `lesson-manifest.json`. They get "(planned)" links and own benchmarks for language models that follow instructions.
3. **AG News has no stated licence** (its hub page says unknown; see the provenance file of Word Embeddings). It may be read here.
   No article text, vocabulary list, model weight or relabelled article is shipped. The page shows counts, scores and sentences I wrote.
4. **Our second language is made up.** It is English with every word replaced by another symbol. It isolates causes that real
   languages mix together. It is easier than any real language, because word frequencies, grammar and subject matter match exactly.
   Every result sentence must keep the words "constructed twin".

## 1. Scope and overlap

| Subject | Owner | Here |
|---|---|---|
| Sampling exponent, token cost per language, coverage, adding pieces to a vocabulary | "Vocabulary Design & Multilingual Tokenization" (published; taught well) | One reminder and link. New here: what the exponent does to *how often a small text is reread* and to results by language |
| Masked-word training: masking, labels, loss, heads | "Masked Language Modeling (BERT-style)" (published; taught well) | One-line reminder. New here: the same loss on mixed batches |
| Vectors by layer, background cosine, centring, standardising, later encoders | "Contextual Embeddings (ELMo, BERT Variants)" (in the manifest, being rechecked) | Link. Centring *per language* is new. It sends mmBERT here |
| Translating, zero-shot translation, back-translation, many-to-one transfer | "Machine Translation & Cross-Lingual Transfer" (in the manifest, being built) | Translation appears only as a rival route with published scores. That lesson transfers a translator; this one a task |
| Fine-tuning, freezing, learning rates | "Transfer Learning & Fine-Tuning Strategies" (published) | Link |
| Adapter design | "Adapters, Prefix Tuning, Prompt Tuning & IA3" (planned) | One row: language part swapped, task part kept |
| Topic classification, span F1 | "Text Classification, NER & Sequence Labeling" | Link |
| Static word vectors | "Word Embeddings (Word2Vec, GloVe, FastText)" (published). It does not teach mapping two spaces | One paragraph: a rotation learned from word pairs. No further owner found; ask reviewer |
| Clean splits, scripts, look-alike letters | "Text Preprocessing & Cleaning (Tokenization, Normalization, Deduplication)" (published) | Link |
| Intervals | "Hypothesis Testing & Confidence Intervals" (published) | Link |

**Owned here:** one encoder for many languages; mBERT and XLM-R as designs; zero-shot transfer of a task; what the languages must
share; crowding out of small languages; choosing a route for a language with little data; reporting by language.

**Title:** keep. Correct spelling on the page: mBERT, XLM-R. "Low-resource" is defined at first use as *little usable text or few labels
for this task*, a property of the available data, not of the language or its speakers.

**Prerequisites (exact catalogue titles):** "Masked Language Modeling (BERT-style)"; "Vocabulary Design & Multilingual Tokenization";
"Text Classification, NER & Sequence Labeling". Helpful, not required: "Transfer Learning & Fine-Tuning Strategies";
"Contextual Embeddings (ELMo, BERT Variants)".

## 2. Outline and concept ladder

Opening: a help desk has 4,000 sorted messages in English and none in Swahili. Can the English labels sort Swahili messages?

| Section | Needs | Main idea it adds | Question that leads on |
|---|---|---|---|
| 1. One labelled language, many without labels | classifier | Source and target language. Three routes: translate the test message, translate the training messages, or carry the classifier over (**zero-shot**: no labelled target example in training *or in choosing the model*). First baseline: use only words both languages spell alike | What do two languages have in common for a model to see? |
| 2. One table of pieces for every language | 1 | One vocabulary, one vector per piece. Same spelling gets the same vector, whether or not it means the same: *hotel/hotel* helps, German *Gift* (poison) misleads. English and Hindi share almost nothing but digits and names | If spelling joins so little, what else can join them? |
| 3. mBERT and XLM-R: fill the gaps in many languages | 2, masked words | Same loss, batches from many languages, no translated pairs, no language marker. Design table. Shared weights must explain both languages | Why would a classifier trained on one language read another? |
| 4. Carry the classifier across | 3 | The classifier draws a boundary. It moves over only if same-meaning texts land on the same side. Eight points by hand: a shift between languages, its repair by centring each language, and a turn that centring cannot repair | Does training on gaps really put meanings together, and why? |
| 5. What must the languages share? | 4 | Controlled test with a constructed twin: words, spelling, or sentence structure. Then published tests on real languages | What if one language has far less text? |
| 6. When one language has little text | 5, exponent | The exponent rereads a small text many times but adds no new sentence. More languages in one fixed model help the weakest at first, then cost everybody | How would we notice a language that is doing badly? |
| 7. Measure every language by itself | 6 | An average hides the weakest. Report each language, the worst, the gap to a model with labels *in that language*, and the average without the source. Which labels chose the model? Were the test texts translated? | It does badly. What now? |
| 8. A plan for a language with little data | 5-7 | Ordered checks and actions: script and pieces, a small test set, a few labels, more reading in the language, new pieces or adapters, a family model, translation. Each with evidence and with a case where it failed | - |
| 9. Practice and where to go next | all | Transfer | - |

**First-pass route:** 1, 2, 3, 4 (shift only), 5 (first result figure), 7 (table and lab), 8 (order of actions). Optional, marked: the turn and
word-pair rotation, false-friend result in detail, repeat arithmetic, dated paragraph. Every term in the short route is defined inside it.

### Worked numbers (checked by hand)

- **Shift and turn (section 4).** Source: sport (2,1), (2,-1); business (-2,1), (-2,-1); rule: sport if x > 0, 4 of 4. Target with the same meanings
  shifted by (3,0): x = 5, 5, 1, 1, so business is wrong: 2 of 4. Subtract the target mean (3,0): 4 of 4. Turned by 180 degrees: 0 of 4, and centring
  changes nothing. Warning case: if the unlabelled target sample is all sport, its mean is (5,0) and centring puts every point on the line.
- **Rereading (section 6).** XLM-R Table 6: English 300.8 GiB, Swahili 1.6 GiB, ratio 188. With exponent 0.3 English is drawn 188^0.3 = 4.8 times as often.
  So each piece of Swahili text is read 188^0.7 = 39 times as often as a piece of English. Assumes size in GiB stands for size in text; the token column has
  visible slips (Ukrainian 6.5 million tokens for 84.6 GiB), so it is not used.
- **Averages (section 7), recomputed from XLM-R Table 1.** With English / without / worst: mBERT 66.3 / 65.2 / 50.4 (Swahili); XLM-R Base 76.2 / 75.5 / 66.5;
  XLM-R 80.9 / 80.3 / 73.8 (Urdu). XLM-R minus "translate the test, read it with an English RoBERTa": English -2.2, but Swahili +7.2, Urdu +7.0, Thai +4.0, Hindi +6.0.

### Foundational drawings

1. Two languages, one labelled: where labels exist and where the answer is needed. 2. Three routes side by side. 3. One vocabulary table, with two sentences pointing to
rows: shared row, separate rows, misleading shared row. 4. Mixed batch through one encoder to one gap-filling head. 5. **Shared space** (the basic object): eight points,
boundary, shift, turn. 6. The four twins, one sentence each, in the reader's view and in the model's numbers. 7. Results by twin and language, dots per seed.
8. Two text piles and how often each is reread. 9. Fifteen languages as dots with the average as a line. 10. Order of actions with stop points.

**Colour contract:** source language amber; target language blue; meaning class by *shape*, never by colour; baselines grey; no green. Labels on every mark.

## 3. Experiments, fixed before scoring

### E1. What does transfer need? (section 5)

**Languages.** A is lower-cased AG News words. B is a twin: other articles, each word replaced by a symbol. Positions and the gap symbol are shared; the
"rare word" symbol is separate, except in *Shared words*.

| Twin | Word symbols | B's training sentences | What A and B share |
|---|---|---|---|
| Structure only | all different | real order | which words go together, order, word frequency |
| Shared words | a random 30% of word types keep A's symbol | real order | the above, plus words |
| Shared letters | A's own symbols, shuffled so that none keeps its meaning | real order | structure, plus misleading spelling |
| Frequency only (control) | all different | words drawn at random by frequency | no sentence structure and no words |

The control's *test* sentences are ordinary B sentences. One symbol per word stands in for pieces; the page says that this is a simplification.

- **Data.** AG News training rows, exact repeats removed. 50,000 articles for A, 50,000 others for B, so no article exists in both. 4,000 A labels to fit the classifier,
  2,000 A articles for development. Near copies between A and B would be hidden translations: count them by shared word 5-grams and drop them first.
- **Test.** The 7,600 AG News test rows without near copies of training rows, encoded in A and in B. Opened once, after the settings file is dated. Disclose that Word Embeddings scored
  the same rows with other methods.
- **Model.** 2,997 most frequent A words, 32 positions, width 128, 3 blocks, 4 heads, tied output, no dropout, no language marker. 15% of words hidden, always by the gap symbol
  (simpler than BERT's 80-10-10). Half of each batch per language. AdamW, peak 2e-3, 200 warm-up steps, linear decay. **Steps: 6,000, subject to the gate below.**
- **Classifier.** Mean over positions, one linear layer, all weights tuned, 250 steps of 64, 3e-4. The last step is used, so no target label chooses anything.
- **Runs.** 4 twins x 3 seeds = **12 trainings**. The seed changes the split into A and B, the symbol table, the start and the batches.
- **References on the same rows.** (a) Untrained start, then A labels: must be near 25% on B. (b) Same encoder tuned on 4,000 B labels: ceiling. (c) Always one class, 25%.
  (d) Length only: a giveaway check, since length survives relabelling.
- **Simple methods, same care.** (e) *Shared words*: logistic regression on the symbols A and B have in common (none in two twins; actively wrong in *Shared letters*).
  (f) *Frequency dictionary*: match the k-th most frequent B word to the k-th A word, then use A's bag-of-words classifier. Group width of ranks (1, 5, 20, 50) and penalty are chosen by
  playing the game inside A: half of A poses as a twin. No B label is used. This rival is strong here only because a twin has equal frequencies; the page says so.
- **Measures.** Accuracy on A and on B, per seed, for each twin and method. Differences between twins and from rival (f) on B, paired by test article, resampling seeds and articles together.
  Three seeds make a rough interval; print all three. An order is claimed only if the interval excludes zero and all three seeds agree. Every answer is saved.
- **Second view.** For the 500 most frequent words, how often is the nearest B vector the true twin (chance 1 in 2,997)? Measured during training, because Dufter and Schütze found alignment comes late.

**What the page would say for each outcome (written before the run)**

| Outcome | Sentence |
|---|---|
| Structure only well above the control and 25% | Without one word in common, sentence structure was enough here |
| Shared words no better than Structure only | No difference found for shared words in this test; matches the small effects in K et al. and Conneau et al. |
| Shared words much better | Shared words mattered at this small size, unlike in the larger published models; size is a possible reason, not tested |
| Structure only near 25% | Our small model kept the languages apart. This shows a limit of our run, not of XLM-R. Show the alignment curve |
| Frequency dictionary beats the encoder | A counting trick did better on an artificial twin. Say why real languages take it away |
| Control clearly above 25% | Something else leaks. Find it before publishing any claim |

### E2. How far do a few labels go? (section 8)

No new pretraining. Start from the three *Structure only* encoders already tuned on A. Add 0, 20, 100, 500 or 2,000 B labels (100 more steps; five label draws).
Rivals: bag-of-words logistic regression on the same B labels alone, penalty chosen by cross-validation inside them; and the same encoder tuned on those B labels *without* A labels.
Report the first label count at which the encoder is no longer ahead. It may lose at 2,000; then the page says that simple counting wins once labels exist.

### Cost and pilot

**Pilots so far: none finished, so no accuracy exists and transfer at this size is UNTESTED.** All used seed 9, *Structure only*, AG News training rows, processor only, through `heavy.sh`.

| Try | Setting | Result |
|---|---|---|
| 1 | Planned model, 256 articles per step, 4 threads | 98 steps in 200 s, stopped by its time limit before any score |
| 2 | Width 64, 2 blocks, 1,000 words, 64 articles per step, 4 threads | 65 steps in 191 s, stopped before any score |
| 3 | As 2, one thread | cancelled in the queue at the coordinator's request |

Cause of the slowness: with the processor fully loaded, one step of a bare encoder of the size in try 2 took about 2.0 s on four threads and 0.08 s on one. Programmes should therefore set one thread when the machine is busy.
A queued job named `baselines.py` was in fact try 1; the real script is `rank_baseline.py`, never run. Scripts are in `scratchpad/multiling/code/`.

**Proposed gate, for the reviewer to approve (first step of the build, graphics card, through `gpu.sh`).** One *Structure only* training, seed 9, training rows only, planned model, 6,000 steps, scored on the 2,000 B development articles every 1,000 steps.
1. If B accuracy passes 40% (chance 25%) by step 6,000, fix 6,000 steps for all 12 trainings.
2. If not, one second pilot: 1,000 words, 12,000 steps. If it passes, all 12 use that setting.
3. If neither passes, do not search further. Run *Structure only* and the control with 3 seeds each (6 trainings), report the null result as planned, drop E2, and let published tests carry section 5.

So at most 14 trainings. Expected time is not known until the gate runs. Both pilots, and what they scored, are disclosed on the page. The rule looks only at whether transfer appears in one twin, never at the order of the twins.

**Not run, and why.** No training on imbalance: one or two seeds could not support a claim and the published evidence is large. No reversed-order twin: Dufter and Schütze, and K et al., measured it.
No real second language: the only licensed parallel sample here has 120 sentences per language.

## 4. Labs

| Lab | Question | Model | Controls | Start | Fixture and null case |
|---|---|---|---|---|---|
| A. Move the second language (section 4) | When does a boundary learned in one language work in another? | 24 points per language, boundary fitted live on A only; accuracy computed live | shift; turn; centre each language (on/off) | shift 0, turn 0 | The eight worked points give 4/4, 2/4, 4/4, 0/4. Null: shift 0 and turn 0 give equal accuracy, and centring changes nothing |
| B. Four twins (section 5) | Which kind of likeness carried the task? | Saved answers of E1; one sentence I wrote, relabelled live under the chosen twin | twin; seed | Structure only, seed 1 | Every readout equals the saved table. Null: the control twin. States that results are saved, not trained in the browser |
| C. What does the average hide? (section 7) | Is this model good enough for the languages I need? | XLM-R Table 1, 15 languages, 3 systems | system; languages to include | mBERT, all 15 | Published averages reproduced: 66.3, 76.2, 80.9. Null: one language, where average = worst |

Each has a prediction before the control and a table view. Controls work by keyboard and at 390 px.

## 5. Programmes

| File | Does | Data | Expected time |
|---|---|---|---|
| `overlap.py` | Share of word types and of letters that two languages have in common | FLORES sample already shipped by the vocabulary lesson, CC BY-SA 4.0, attributed | seconds, standard library |
| `shared_space.py` | Boundary, shift, centring, turn | points in the file | seconds, numpy |
| `twins.py` | Builds the twins and trains one encoder; `--demo` uses sentences from a small generator in the file | reader's own AG News copy; demo needs none | set by the gate; demo target under 1 min on one thread, not measured |
| `transfer.py` | Classifier, rivals, answers, intervals; can recompute the page's table from saved answers | as above, `results.json` | not measured; table in seconds |
| `few_labels.py` | E2 | saved encoders | not measured |

**Implementation ownership.** By hand: twin tables, mixed batch, gap loss, transfer score, frequency dictionary. Library: PyTorch encoder layers, scikit-learn logistic regression.
Library route: a tiny randomly started `XLMRobertaForSequenceClassification` built from a config, to show the call and shapes; it runs here and predicts nothing useful. The line that loads
`xlm-roberta-base` is shown separately and marked as not run here.

**Real-data candidate for the reader:** SIB-200 (topics, 205 languages, CC BY-SA 4.0). Not on this machine; not run.

## 6. Practice (answers stay out of this file)

1. Trace two sentences through a shared vocabulary; mark helpful and misleading rows. 2. Move a boundary to a second language with new numbers and pick the repair. 3. Find the leak: a "zero-shot" report that used target labels
somewhere. 4. Choose the control that separates two explanations. 5. Rereading: compute for new sizes and exponent, and say what the number does not promise. 6. Read a by-language table with a good average and advise a health service.
7. Debug a scoring function that averages over texts, not languages. 8. Open task: plan for a named language with 30 MB of text and 200 labels, with a stop rule. Tasks 3, 6 and 8 have several valid answers; the solutions give a marking list.

## 7. Terms, symbols, misconceptions

**New terms:** source language, target language; zero-shot transfer (of a task); constructed twin; shared space; language shift (the mean difference between languages, not change over time); frequency dictionary;
in-language ceiling; low-resource; family model. "Curse of multilinguality" is given once as the papers' name for crowding out.
**Symbols:** n for a language's text size and q for its share, as in the vocabulary lesson; exponent written "sampling exponent", with α named once (α is the length exponent in Machine Translation). No other letters.
"Zero-shot" also names a kind of translation and a kind of prompting: one sentence separates them.

**Misconceptions to meet:** the model translates inside; it needs parallel text; it needs shared words; covering 100 languages means serving 100 equally; oversampling creates data; a high average is safe; English development scores choose well;
a language missing from the training list always fails.

**Opening bridge:** masked-word training and shared vocabularies are known; neither says why a *task* would move. **Endings:** "Machine Translation & Cross-Lingual Transfer" (write the message in another language), "Contextual Embeddings (ELMo, BERT Variants)"
(look inside the vectors), "Transfer Learning & Fine-Tuning Strategies" (how much to retrain), and the three planned evaluation lessons (language models that answer in many languages).

## 8. Claim ledger (all opened 24 December 2026)

| Claim | Source and place | Read |
|---|---|---|
| Canonical coverage: size, exponent, practical use, crowding out, "accent" of large languages | Jurafsky & Martin, *SLP3*, draft of 19 August 2026, ch. 9, §9.1-9.3 | those parts |
| XLM-R: 100 languages, single-language text only, 250k pieces, exponent 0.3, no language marker; Base 270M, large 550M parameters; mBERT 104 languages, 110k, 172M | Conneau et al. 2020, arXiv 1911.02116, §3, Table 7 (read as an image) | paper |
| XNLI by language, all systems; averages include English; the mBERT row chose a model per language with that language's development labels | same, Table 1 | yes |
| NER: trained on English only, mBERT 78.5 and XLM-R 80.9 average F1; trained in each language 88.3 and 90.2 | same, Table 2 | yes |
| 7 to 100 languages on Wikipedia, fixed size: average XNLI 71.8 to 67.7; 7 to 15 first helps the low group (Swahili, Urdu) | same, §5.1 and figure | yes |
| mBERT transfers between Hindi and Urdu tagging without shared script (85.9, 91.1); English to Japanese 49.4; romanised mixed text 50.4 against 86.6 | Pires et al. 2019, P19-1493, Tables 4, 6 | paper |
| Mean difference between languages works as a rough translator above the lowest layers | same, §5 | yes |
| Small twin experiment; own vocabulary; alignment rises late; reversed order destroys it (.70 to .01) | Dufter & Schütze 2020, emnlp-main.358, Table 1, figures | paper; other Table 1 rows garbled in the text copy, recheck in the PDF before quoting |
| Removing word overlap costs little: XNLI 0.5 to 1.4 points; frequency-only text falls to 34-36 (chance 33); shuffling costs much | K et al. 2020, arXiv 1912.07840, Tables 1-3 | §§1-3 |
| Without shared pieces: XNLI -1.1, NER -2.4. Separate first six layers of eight: -22.6, -38.7. Single-language models can be rotated onto each other | Conneau, Wu et al. 2020, acl-main.536 | to §5.1 |
| In-language NER falls sharply for the smallest 30% of mBERT's languages, below a non-BERT model; single-language BERTs trained on the same small text do worse still | Wu & Dredze 2020, repl4nlp, abstract, §4-5 | to §5.2 |
| Ten mBERT runs within 0.9 points on English development differ by 15.0 on French topics (MLDoc) and 4.3 on Thai XNLI; English development tracks targets poorly | Keung et al. 2020, EMNLP, Tables 2, 3 | paper |
| Machine-translating the training text helps on translated test sets, not clearly on original ones | Artetxe et al. 2020, EMNLP, Tables 1, 2 | to §4.5 |
| 10 target sentences: tagging +13 to +15 points. XNLI with 10 pairs: mBERT 0.0, XLM-R +0.4; 1,000 pairs +2.2 and +2.5 | Lauscher et al. 2020, EMNLP, Table 4 | main text |
| Unseen languages split into easy, middle, hard; rewriting Uyghur in Latin letters +16 parsing, +20 NER; it hurt Mingrelian, Arabic, Russian and Japanese | Muller et al. 2021, NAACL, §4-5, Tables 1-5 | main text |
| More reading in the language, then 99 new pieces: Maltese parsing 76.7 to 82.8 to 83.5; Irish 72.7 to 75.5 to 76.2 | Chau et al. 2020, Findings, Table 2 (fine-tuned rows) | main text |
| 0.94 GB of text in 11 African languages, exponent 0.3 for the vocabulary: competitive with XLM-R, better on some | Ogueji et al. 2021, MRL, abstract, §3 | to §4.1; result tables not checked, quote no score |
| Swapping language adapters: average NER F1 over 16 targets 32.6 to 38.2 (XLM-R Base; mean over source languages). More reading in the target alone: 35.2 | Pfeiffer et al. 2020 (MAD-X), Table 2 | to Table 2 |
| 205 languages, topics: XLM-R tuned on English 92.1 on English, 69.1 on average; GPT-4 (2023 model) prompted 48.7; counting model beats XLM-R for some families | Adelani et al. 2024 (SIB-200), arXiv 2309.07445v3, Table 3 | to §4.4 |
| mmBERT (September 2025): 1,833 languages added in stages, exponent 0.7 to 0.5 to 0.3; XTREME XNLI 77.1 against 74.6 for XLM-R Base | Marone et al. 2025, arXiv 2509.06888, §3, Table 3 | main text |
| Zero-shot definition and mBERT over 39 languages | Wu & Dredze 2019, EMNLP | to Table 3 |

**Dated paragraph (December 2026):** mmBERT is the newest multilingual encoder I found. I searched the web once; the page says "newest found", not "newest".
**Correction to carry:** SIB-200's prompted scores are for 2023 models and are not evidence about current ones.

**Example sentences.** English, Spanish and German lines will be written by me, very short, words checked in Wiktionary, and marked "not checked by a speaker". Hindi appears only in the FLORES sample, translated professionally.

**Could not read or verify:** mBERT has no paper; facts come from papers that describe it, not from its own README. The 2026 published version of mmBERT. Figures in Wu & Dredze 2020 have no number table, so no value is quoted from them.
XLM-R training code was not compared with our simplified model; the build must say "simplified". No licence statement for AG News exists to read.

## 9. Questions for the design reviewer

1. Is a relabelled English twin the right main experiment, given that it is easier than any real language? I think yes, with real-language tables beside it.
2. Keep *Shared letters*, or use its three trainings for a reversed-order twin? I kept it because the brief asks about a shared alphabet and no paper I read tests misleading spelling directly.
3. Is E2 worth its place, or do Lauscher's figures carry section 8 alone?
4. May the rotation learned from word pairs live here, optional, since no published lesson teaches it?
5. Lab B replays saved results. Is that enough, or should it be a figure?
6. The test rows were scored by other methods in Word Embeddings. Accept with disclosure, or hold out fresh training rows?

7. Is the gate below E1 acceptable, including its 40% line and its stop rule?

## 10. Build notes

Port 7365, folder `dist-multiling`. Graphics card only through `gpu.sh`, processor work through `heavy.sh`, browser through `browser.sh`. Write checkpoints to a temporary name, then rename. Pilot seed 9 is not used again.
