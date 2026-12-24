# Contextual Embeddings (ELMo, BERT Variants): Stage 1 design

Author's design, 23 December 2026. Nothing is built. No model has been run for this lesson yet: the model jobs waited behind a long queue, and the reviewer should check the sentence set before anything is scored on it. What has been run is listed in section 5.

- Topic id: `contextual-embeddings-elmo-bert-variants`. Short name: contextual-embeddings. Level: intermediate. Port 7318, build directory dist-contextual.
- **Title: keep it.** ELMo starts the story and the variants end it, so the bracket is accurate.
- Short names below: WE = Word Embeddings, TC = Text Classification & NER, MLM = Masked Language Modeling, TL = Transfer Learning, ST = Sentence Transformers.
- Published on 23 December (`lesson-manifest.json`): MLM, WE, TL, Self-Attention, Transformer Block, Positional Encodings, RNNs/LSTMs/GRUs, Causal Language Modeling, BPE, Sparse & Linear Attention, Hypothesis Testing, PCA (`pca-dimensionality-reduction`), CRF. Planned: TC, ST, BERT & T5 landmarks, Attention Visualization & Probing. Check again before writing links.

## 1. Scope and overlap decisions

| Subject | Owner | What this lesson does |
| --- | --- | --- |
| One vector per word, cosine, static neighbours | WE | Starts at its last sentence: "bank" has one row for both meanings |
| Masked-token training: 80/10/10, dynamic masks, whole-word masks, next-sentence prediction, scoring sentences | MLM §1-9 | One recap sentence and a link. RoBERTa here is about training budget, not masks |
| ELECTRA | MLM has one paragraph | Adds the worked labels, the loss, and why the generator is thrown away |
| Attention formula, blocks, RoPE, sliding windows | Self-Attention; Transformer Block; Positional Encodings; Sparse & Linear Attention | Uses them. Works out only what is new: DeBERTa's three-part score, and ModernBERT's mix of local and global layers |
| Frozen or fine-tuned, what a probe head is | TL §1-2; TC (its own experiment) | A short decision section with links. No new training comparison |
| First piece for labels, document head | TC | Reading a **vector** for a word; TC covers giving it a label |
| Pooling to a sentence vector, trained similarity | ST | Stops with: raw word vectors are not made for comparing sentences |
| Option markers and calibrated decisions | Typed Decision Models | One link |
| mBERT, XLM-R, transfer between languages | Machine Translation & Cross-Lingual Transfer | One dated paragraph on mmBERT |
| Attention maps, causal tests of what a model uses | Attention Visualization & Probing (planned) | Probing with a control only. Says that a probe does not show use |

**Topic-note entries**
1. *22 September, ModernBERT and mmBERT as backbones: adapt.* Include the mechanism, the readout contract (mask, padding, no `token_type_ids`, model limit against configured limit) and mmBERT as a dated paragraph. Test padding locally on BERT. Reroute the option-marker head to Typed Decision Models and the changed-language test to the cross-lingual lesson. Neither model's weights are here, so say that neither was run.
2. *23 December, scope: include.* MLM §1-9 were read; masked-token training is not taught again.

## 2. Drafted blueprint

- **Learner result.** Given a word in a sentence, extract its vector correctly from a named layer, compare it with others in a way that means something, test what the layer holds with a control, and choose between the encoder families for a stated reason.
- **Prerequisites (exact titles).** Word Embeddings (Word2Vec, GloVe, FastText); Self-Attention & Multi-Head Attention; Masked Language Modeling (BERT-style). Helpful: RNNs, LSTMs & GRUs (recap given in place); Byte-Pair Encoding (BPE), WordPiece, SentencePiece, Unigram; Hypothesis Testing & Confidence Intervals.
- **First route:** sections 1, 2, 4, 5, 6. Then 3, 7, 8, 9, 10. Deeper parts, marked: the layer mix's regularisation, DeBERTa's score, the ModernBERT pair count.
- **Must not claim.** That a cosine is a probability or percentage of shared meaning; that a layer "is" syntax or meaning; that BERT stores a list of senses; that a probe shows what the model uses; that one variant is best; that encoders always beat language models; any accuracy for general word-sense disambiguation from our 128 sentences.

## 3. Concept ladder

| # | Section | Needs | Adds | Question that leads on |
| --- | --- | --- | --- | --- |
| 1 | One word, two meanings | WE | "She asked the **bank** for a loan" and "We sat on the **bank**". The table gives the same row twice, so cosine is exactly 1. The encoder gives two vectors. Word type against word in place. A small grid of real cosines | Where did the difference come from? |
| 2 | Reading from the left, reading from the right | 1; RNN recap | ELMo: one reader predicts the next word, another the previous word. At "bank" each holds only its own side. Joining the two at the end is not the same as reading both sides together in every layer | ELMo has three layers. Which one do we take? |
| 3 | A learned mix of layers | 2 | Softmax shares r_j, scale gamma, worked with three layers of two numbers. Frozen reader, small trained task model. What the paper found, in one table | Can one reader see both sides at every layer? |
| 4 | Both sides at once | 2; MLM | Encoder against GPT-2 on the same words. GPT-2 gives identical vectors for identical beginnings, whatever comes after. Lab 2 | We have 13 sets of vectors and some odd tokens. Which vector is "the word"? |
| 5 | Take the right vector | 4; BPE | Input table is entry 0, block k is entry k. Finding the word by character offsets. First, last or mean piece. `[CLS]`, `[SEP]`, padding and the mask. Layer choice is made on validation data. Programme 1 | Two unrelated words score high. Are they alike? |
| 6 | Why a high cosine can mean little | 5 | A shared direction, or one large coordinate, lifts every score. Four vectors worked by hand: raw, centred, standardised. A background score, same-word and other-word pairs, ranks. Repairs help some uses, not all. Lab 1, Programme 2 | Scores differ by layer. What does each layer hold? |
| 7 | Asking a layer a question | 5 | A probe: small classifier, frozen vectors. Four comparisons: input table, most frequent label per word, untrained network, control task. Selectivity. A probe that memorises. Programme 3 | We know what is in there. Should we train it? |
| 8 | Keep it frozen, or train it | 7; TL | Short table: few labels, many tasks on one text, or top score. BERT's own figures. Links to TL and TC | Which encoder should we start from? |
| 9 | Later encoders, one problem each | 4; MLM | RoBERTa (too little training), ALBERT (too many stored numbers), ELECTRA (too little signal per sentence), DeBERTa (position mixed into meaning), ModernBERT (short and slow). Problem, change, worked piece, cost | Do we still need encoders? |
| 10 | An encoder beside a large language model | 8, 9 | Dated evidence in both directions; a decision table with labels, volume, output kind, privacy, cost | practice |
| 11 | Practice, further learning, where next | all | | |

## 4. Terms and symbols introduced

- **contextual vector** (named in WE, taught here); **word in place** (one occurrence of a word); **sense**, the meaning used in one sentence.
- ELMo: **forward reader**, **backward reader**; r_j raw weight of layer j; a_j = softmax(r)_j its share; gamma scale; h_j(t) vector at layer j, position t. The paper writes s_j for the share; `s` starts a span in TC, so we use a_j and say so once.
- **layer entry**: index in `hidden_states`; 0 is the input to the first block, k the output of block k. **readout**: the rule that turns model output into one vector for a word.
- **crowding** (papers: anisotropy): the mean cosine between vectors of randomly paired words. **background score**: that mean, printed beside any cosine. **centring**; **standardising**: z = (x - mu) / sd, per coordinate, with mu and sd from a separate background text. **dominant coordinate** (papers: rogue dimension).
- **probe**; **control task**: each word type gets one random label, kept in training and test; **selectivity** = task accuracy - control accuracy, in points.
- **replaced-token detection**; generator, discriminator (link: not an adversarial game). **factorised embedding**; **shared layers**. delta(i, j) relative-position bucket, k its limit (DeBERTa section only). **local layer / global layer**; **unpadding**.
- V, d as in WE. E is ALBERT's small embedding width, used only there.

## 5. Checked so far

### 5a. The sentence set and its giveaway check (run, no model)

128 sentences **written by the author**, 8 words (bank, bat, spring, seal, plant, match, letter, mouse), 2 senses each, 8 sentences per sense. Five are *plain*. Three are *crossed*: they contain words that belong with the other sense ("The baseball team found a bat asleep in the roof of the stadium"). The target occurs once and is one piece in BERT's tokenizer.

Rules that do not read the sentence as a whole, scored by leaving the sentence out, with only plain sentences as examples. Chance is 40/80 and 24/48. Ties count half.

| Rule | Plain, /80 | Crossed, /48 |
| --- | --- | --- |
| Same previous word | 42 | 27 |
| Same next word | 39.5 | 26.5 |
| Shared words within two places | 42.5 | 26.5 |
| Shared content words anywhere | 40 | 20 |
| Nearest sentence length | 31.5 | 25 |
| Nearest position of the word | 42 | 25 |
| Mean input-table vector of neighbours, 2 / 3 / all places, content words | 41 / 47 / 50 | 31 / 33 / 22 |
| The same, all words | 41 / 46 / 46 | 30 / 33 / 25 |

- No rule is far above chance, but 33 of 48 is not nothing. **The page prints the strongest rule beside the model's count.** Twelve numbers per column were looked at, so the largest is partly luck.
- One revision was made before any model score. In the first version the articles gave the sense away ("in spring" against "the spring"; "a mouse" for the animal), and the all-words rule reached 34. Nine sentences were changed. No further changes after the first model score.
- In 15 plain and 2 crossed sentences no content word comes before the target. These show what GPT-2 cannot know. For a clean test use pairs with the same beginning (run R3).
- Limits: one writer, clear-cut senses, common nouns. The result is a demonstration, not a benchmark. The interval resamples sentences within word and sense; eight words are too few to claim anything about English words in general.

### 5b. Other facts computed

- **Input table of bert-base-uncased:** mean cosine of 20,000 random pairs of rows (seed 0, ids from 1996 up) is **0.431**. Crowding is there before any context.
- **Part-of-speech extract** (UD English EWT r2.16, shipped with the CRF lesson): 1,188 / 341 / 370 tokens in train, development and test. Most frequent tag per word, seen words from training, others the commonest tag: 246/341 (72.1%) and 259/370 (70.0%). Only 229 of 341 development tokens are words seen in training, so a control task can be learnt for at most **67.2%** of them, plus lucky guesses on the rest.
- **ModernBERT in the installed Transformers 5.5.4 code:** layer i is global when i mod 3 = 0, so 8 of 22 layers in the base model; the local window is 64 places each side.

### 5c. Worked numbers for the page

**Mix of layers.** r = (0.2, 1.1, -0.1) gives a = (0.238, 0.586, 0.176). With h_0 = (1, 0), h_1 = (0, 2), h_2 = (3, 1) the mix is (0.767, 1.347); gamma = 2 doubles it.

**Crowding.** Four vectors, first coordinate large:

| | A = (10, 3, 0) | B = (3, 3, 0) | C = (10, 0, 3) | D = (3, 0, 3) |
| --- | --- | --- | --- | --- |
| Standardised | (1, 1, -1) | (-1, 1, -1) | (1, -1, 1) | (-1, -1, 1) |

| Cosine | Raw | Centred | Standardised |
| --- | --- | --- | --- |
| A with B (same small coordinates) | 0.880 | -0.463 | 0.333 |
| A with C (same large coordinate) | 0.917 | 0.463 | -0.333 |

Raw cosine puts C nearer to A, only because of the first coordinate. **Centring alone does not repair it**, because that coordinate still varies most. Standardising does. This is the case the literature reports for GPT-2's last layer. The mean is (6.5, 1.5, 1.5), the spreads 3.5, 1.5, 1.5. Say that four vectors stand in for a large background sample.

**ALBERT.** Table 30,000 x 768 = 23,040,000 numbers. Split into 30,000 x 128 + 128 x 768 = 3,938,304. One block has 7,087,872; twelve have 85,054,464, or one shared set 7,087,872. Totals of these parts: 108.1M against 11.0M (paper: 108M and 12M, which include smaller parts). The twelve blocks still run, so the work hardly falls.

**ELECTRA.** "the chef cooked the meal" becomes "the chef ate the meal". Labels: original, original, replaced, original, original. In a 20-piece text with 15% masked, MLM is scored at 3 places and ELECTRA at 20. If the generator writes "cooked", the label is *original*.

**DeBERTa.** Content query (1, 2), content key (2, 1), position key (1, 0), position query (0, 1): 4 + 1 + 1 = 6, divided by sqrt(3 x 2) = 2.449. Buckets for i = 5, k = 3, j = 0..10: 5 5 5 5 4 3 2 1 0 0 0. Far words share a bucket.

**ModernBERT.** With a window of one place each side, position 0 reaches 1, 2, then 3 places after three local layers; one global layer reaches all. Scored pairs against 22 global layers: 51.4% at 512 tokens, 44.1% at 1,024, 37.4% at 8,192. This counts pairs, not time. Unpadding: texts of 12, 40, 9 and 200 tokens fill 261 of 800 padded places, 32.6%.

## 6. Drawings (static, beside the step they explain)

1. Two sentences, one table row with two arrows into it; below, the encoder with two separate vectors.
2. ELMo: two rows of arrows, left to right and right to left, over one sentence; at "bank" the two coloured halves of the vector.
3. Three layer strips flowing through shares 0.238, 0.586, 0.176 into one strip.
4. Who can read whom: three grids of cells (left-only, two separate readers, encoder).
5. Readout map: words, pieces, `[CLS]`/`[SEP]`/padding, then the stack of 13 entries, numbered from 0.
6. Crowding: arrows in a narrow cone, then the same arrows after standardising; the four worked vectors as bars.
7. Probe with its control: same frozen vectors, true labels above, random label per word below, gap marked.
8. Variants: one BERT outline drawn five times, with only the changed part coloured.
9. Local and global layers as mask grids, and the padded batch against the unpadded strip.

## 7. Labs

**Lab 1: Compare two uses of a word.** *Question: does a cosine of this size mean the same sense?* The learner picks a word, two sentences and a layer, and guesses same or different before the score appears. Shown: raw cosine, the background score at that layer, the standardised cosine, and where both fall among same-sense and other-sense pairs. Data: saved scores from R1 and R2, never recomputed in the browser. Controls: word, sentence A, sentence B, layer, raw/standardised. The input-table layer must show exactly 1. Text fallback: the full table for one word.

**Lab 2: What can this position read?** *Question: which words can have changed this vector?* Choose a reader (left only, two separate readers, encoder, local window with a global layer every third), the number of layers and a target word. Cells that can reach it light up, and one toggle replaces a word and says whether the target's vector can change. It is exact reachability, computed from the masks; it does not say how strong an influence is. Tests: brute-force path search against the matrix product.

If two labs are too many, keep Lab 1 and turn Lab 2 into drawing 4. No lab for the variants.

## 8. Programmes and runs

**Programmes** (all choose the device, run on CPU, and print it; pinned bert-base-uncased `86b5e093`, gpt2 `607a30d7`):
1. `read_vectors.py`: about 40 lines; finds a word by offsets, returns a named layer and piece rule, and checks that the padded batch equals the single text when the mask is passed.
2. `compare_vectors.py`: background sample, mean and spread, raw against standardised. A NumPy version first on the four worked vectors, then the model.
3. `probe_with_control.py`: features saved once; linear probe, control labels, selectivity.
A short library example for the layer mix (15 lines of torch) goes in section 3.

Expected times below are guesses, not measurements: time a small slice first. All model runs on one device, seeds fixed, features cached once and shared by R1 to R5.

| Run | Question | Set-up and controls | Expected | May claim |
| --- | --- | --- | --- | --- |
| R1 senses | Is the nearest sense mean right, by layer? | BERT entries 0-12, 128 sentences, leave one out, plain sentences as examples. Beside the section 5a rules; entry 0 differs only by position, so it should sit near chance. No best layer is announced from the same sentences: show the whole curve | features about 2 min, scoring seconds | counts on these sentences |
| R2 crowding | How high is the background, and which coordinates cause it? | BERT and GPT-2, every layer; 20,000 pairs from the public-domain *Alice* excerpt (125 sentences), special tokens and position 0 reported apart; share of the top one and top three coordinates; then centred and standardised. Background text is not the scored text | about 2 min | figures for these two models and this text |
| R3 one side only | Can GPT-2's vector use a later clue? | 12 author-written pairs with the same beginning ("The bat ... "), clue only after the target. GPT-2's two vectors must be equal within rounding; BERT's differ. Then R1's sentences with GPT-2 | 1 min | exact behaviour; counts |
| R4 probe | What does each layer add for part of speech? | Extract above, train 120 sentences. Linear probe and one hidden layer; strength of weight decay chosen by cross-validation inside training; three control labelings; entry 0; the same network with random weights; most frequent tag per word. Development set for the curve; the test set has been used by the CRF lesson, so report it once and say so | about 10 min in short jobs | this extract only; paired interval over sentences |
| R5 readout mistakes | How much do small errors change the vector? | Layer off by one; first, last, mean piece on multi-piece words; padding without a mask | 1 min | cosines and counts on named examples |
| R6 mix | Does a learned mix beat the last layer? | R4's features, shares learnt on training only | 3 min | only if the interval excludes zero |

Order: R1 with R2, R3, R5, R4, R6. **R6 is the first to drop.** Prepared code: `scratchpad/ctxemb/senses.txt`, `checks.py`, `light.py`, `feats.py`, `ana.py` (the last two have not run).

**If a result goes the other way.** R1: if BERT is not above the strongest rule on crossed sentences, show the plain ones and say so. R2: if BERT-uncased is hardly crowded, GPT-2 and the worked vectors carry section 6. R4: with 1,188 training tokens and 768 numbers each, even a linear probe may memorise the control; that would be a good lesson about small samples, not a failure.

**Real data:** the UD EWT extract (CC BY-SA 4.0; carry the notices of the CRF lesson) and the *Alice* excerpt already shipped with MLM. AG News is not needed.

## 9. Practice (set-ups only)

1. Given two ELMo halves and three sentences, say which half changes.
2. Compute a mix from new raw weights and layers; then say what happens when one raw weight is very large.
3. A colleague reads `hidden_states[11]` for "the last layer" of a 12-block model. Find the error.
4. Two words score 0.82 at a layer whose background score is given. Decide what may be said, and what to compute next.
5. A probe table with task and control scores for two probes: choose one and defend it.
6. Find the parameters of a factorised, shared encoder with new sizes; then say what it does to the time per text.
7. Mark the labels for a replaced-token example in which the generator guesses one word correctly.
8. Three jobs (tag 5 million short notes, summarise 50 contracts, classify with 20 labels in total): choose a model family and name the measurement that could change your mind.

## 10. Opening and ending

**Opening.** From WE: "bank" has one row for good, a blend led by the commoner sense. Show the two sentences and the exact cosine of 1, and ask what a vector would need to read to tell them apart.

**Ending.** You can now read a word's vector and test it. For one vector per sentence that is trained to be compared: Sentence Transformers & Dense Retrieval (planned). To train heads on these vectors: Text Classification, NER & Sequence Labeling (planned unless published by then). For what the model actually uses: Attention Visualization & Probing (planned). For the training objective: MLM.

## 11. Claim ledger

All opened 23 December 2026; papers read in the passages named, not from end to end.

| Claim | Source and passage |
| --- | --- |
| ELMo: two directions, two LSTM layers, character input, three layers mixed as gamma times a softmax-weighted sum; reader frozen in the task model | Peters et al. 2018, arXiv 1802.05365, §3 |
| Mix against last layer only (development): SQuAD 85.2 / 84.7, SNLI 89.5 / 89.1, SRL 84.8 / 84.1. Senses: 67.4 layer 1, 69.0 layer 2, first-sense baseline 65.9. Part of speech: 97.3 layer 1, 96.8 layer 2 | same, Tables 2, 5, 6 |
| Contextual vectors crowd in every layer above the input; under 5% of the variance is explained by one static vector; variation follows variety of contexts, not only number of meanings | Ethayarajh 2019, arXiv 1909.00512 (BERT base cased, ELMo, GPT-2) |
| One to five coordinates dominate cosine in several models; they do not dominate behaviour; standardising improves agreement with human ratings, and centring is not enough in the last layers of GPT-2 and XLNet | Timkey & van Schijndel 2021, arXiv 2109.04404, §3-5 |
| Less crowding is not always better: little effect on clustering; even use of all directions conflicts with clusters | Ait-Saada & Nadif 2023, ACL short 103; Mickus et al. 2024, arXiv 2402.03191 (abstract only) |
| Cosine underestimates similarity for very frequent words | Zhou et al. 2022, as reported in SLP3 §10.1; original not opened |
| Control tasks: linear probe 97.2 task, 71.2 control, selectivity 26.0; one hidden layer 97.3, 92.8, 4.5 | Hewitt & Liang 2019, arXiv 1909.03368 |
| Compare with simple and random-weight baselines; a probe does not show use | Belinkov 2022, arXiv 2102.12452, §4.1-4.2; Tenney et al. 2019, arXiv 1905.05950 |
| Averages of contextual vectors per sense work with three examples per sense | Loureiro et al. 2021, arXiv 2008.11608, abstract, introduction, settings |
| Piece choice depends on the task: first piece worst for word forms, small effect for names | Ács et al. 2021, arXiv 2102.10864, abstract and conclusion (mBERT, XLM-R, 9 languages) |
| BERT on CoNLL-2003 development: fine-tuned base 96.4 F1; best frozen readout 0.3 behind, with a two-layer BiLSTM on top | Devlin et al. 2018, arXiv 1810.04805, §5.3, Table 7 |
| `hidden_states` holds the embedding output plus one entry per layer | Transformers 5.x BERT documentation; count confirmed when R1 runs |
| RoBERTa: same design, more data (16 GB to 160 GB), bigger batches, longer training, no next-sentence task | Liu et al. 2019, arXiv 1907.11692 |
| ALBERT: base 12M against 108M parameters, average score 80.1 against 82.3, speed 5.6x against 4.7x | Lan et al. 2019, arXiv 1909.11942, Tables 1-4 |
| ELECTRA: labels at every place, generator discarded, not adversarial | Clark et al. 2020, arXiv 2003.10555 |
| DeBERTa: three-part score; V3 swaps in replaced-token detection with separated gradients, MNLI 86.3 to 89.3 | He et al., arXiv 2006.03654; arXiv 2111.09543, Table 2 |
| ModernBERT: RoPE, 128-token local window, global every third layer, unpadding, 8,192 tokens, 2T training tokens; trained with masked tokens only, which the authors name as a limit | Warner et al. 2024, arXiv 2412.13663; model card |
| mmBERT: over 1,800 languages, 3T tokens, quality differs by language | arXiv 2509.06888 |

**Encoders beside language models (section 10): results point both ways, so show both.**

| Evidence | Result | Caution |
| --- | --- | --- |
| Ettin, arXiv 2507.11412v2 (ICLR 2026) | Same data and recipe: encoders better at classification and retrieval, decoders at generation | up to 1B parameters |
| Nepali names, arXiv 2612.16916v1 (10 Dec 2026) | XLM-R 90.01 strict F1; best prompted model 69.01 | preprint; prompted, not fine-tuned |
| Cost study, arXiv 2602.06370v1 (6 Feb 2026) | IMDB F1: BERT 93.43, RoBERTa 94.84, prompted models up to 96.48. SST-2: BERT 94.42, prompted 87.00 to 94.41. IMDB cost per million requests: $25 against $843 and $2,120 | one author, preprint, January 2026 prices. **Its abstract promises far lower latency, but its IMDB table shows BERT 480 ms on two CPUs against GPT-4o 345 ms.** Do not repeat the abstract's claim |
| Zhao et al., arXiv 2412.08587v2 | Fully fine-tuned Llama3-70B beats RoBERTa-large: 91.9 / 88.1 on 20 Newsgroups, 90.8 / 90.1 on MASSIVE intent | read through a page summary; confirm in the tables before publishing. No speed or cost measured |

Reading for the section: with enough labels, high volume and a fixed set of outputs, start from an encoder; with few labels, or free text to write, start from a language model; measure both on your own data.

**Canonical reference:** Jurafsky & Martin, *Speech and Language Processing*, 3rd ed. draft (August 2026), chapter 10, §10.1-10.2.

| It covers | Here |
| --- | --- |
| Type against instance; the bank and mouse senses; nearest sense mean | Sections 1, 5; R1 |
| Pooling the last four layers | Section 5, as one option among others |
| Crowding, dominant coordinates, standardising | Section 6 |
| Probes and controls | Section 7 |
| WordNet, sense inventories, full disambiguation | Named with a link; not taught |
| *Not in the chapter as read:* ELMo's mix, later encoders | Sections 2, 3, 9 |

Its text says to divide by the "variance" in one place; its equation and the paper use the standard deviation. We use the standard deviation.

**Not read:** the ALBERT, RoBERTa, DeBERTa and ModernBERT appendices; WiC beyond its abstract, so no human ceiling is quoted.

## 12. Open points for the reviewer

1. **Please audit the 128 sentences before scoring.** Is the strongest rule, 33 of 48, low enough to print beside the model, or should more crossed sentences be changed first?
2. Is one worked piece per variant right for section 9, or should DeBERTa's score move to a deeper part? I recommend the deeper part.
3. Two labs or one? I recommend two; Lab 2 is the first to become a drawing.
4. The probe uses only 120 training sentences, and its test part has been used before. I think that is enough to teach controls and too little for any claim about layers in general.
5. Terms to add to the shared list: section 4. "Crowding" is our plain word for anisotropy; ST will need it too.

## 13. Decisions after the design review (recorded 23 December 2026, before any model run)

The eight sentence changes were read one by one and accepted; no objection.

1. **Sentences frozen.** Copied to `public/learn-code/contextual-embeddings/senses.txt`, SHA-256 `e98d4683aa07eec640189fb8e77ee933e26265dc5f4175673b6ba98958ebc2d6`. No change after this line. Section 5a's table describes the earlier list; the page prints the scores recomputed on the final one. The page says who wrote them, that the 48 were written to mislead, that 17 were edited after rule scores had been seen (nine by the author, eight in review), and that they are longer than the plain ones.
2. **Outcomes fixed for R1.** Measure: raw cosine to each sense's mean vector, made from plain sentences, leaving the scored sentence out. Comparison: BERT at one entry against the fixed rule (mean input-table vector of all words within three places, 33 of 48) on the same 48 sentences, paired. The interval resamples sentences within word and sense.
   - Higher, interval excludes zero: "On these 48 sentences BERT's vector followed the meaning more often than nearby words did."
   - Higher, interval includes zero: "BERT got more right, but on 48 sentences we cannot tell this from chance."
   - Equal or lower: "BERT's vectors did not separate these senses better than nearby words." Show both sets and the misses; keep the exact fact that the vectors differ.
   - Counts per word are printed in every case.
3. **Entry chosen on the 80 plain sentences**, leaving one out. Ties: widest mean gap between the cosine to the right and the wrong sense, then the lowest entry. The full curve is description only.
4. **Direction.** Three tests: GPT-2's equality on 12 same-beginning pairs (exact); GPT-2 on those pairs must score one right per pair by construction; BERT whole against BERT cut after the target, at the same entry, with the plain examples cut in the same way. GPT-2's R1 count is labelled "a different model". The 1-of-48 group is too small to show.
5. **Table, entry 0, entries 1-12 kept apart** in text, drawing 5 and the lab. 0.431 is used only as a remark about random table rows, or left out.
6. **R6 dropped.** ELMo's table carries the mix.
7. **Probe:** seen and unseen words reported apart; selectivity and the most-frequent-tag baseline on seen words only. Weight decay from five folds of training sentences. The control uses the strength that the real task chose. Test part: nothing chosen from it (every time it was scored is listed in section 16).
8. **Sources:** wording limits adopted; tables reopened before use (see section 14).
9. **Corrections:** "limit" replaces k in DeBERTa's bucket rule; both ALBERT totals are printed.
- One lab; no guessing step; drawing 4 replaces Lab 2 and shows *when* the two sides meet. DeBERTa's score goes in a deeper part. ELECTRA's labels take one line with a link to MLM. mmBERT links the multilingual lesson. One sentence on DistilBERT. Section 9 names the BERT & T5 lesson as owner of the original models.

## 14. Source tables reopened before use (23 December 2026)

Read in the papers' own text unless a row says otherwise. "Page" is the wording used in the lesson.

| Number on the page | Passage | Result |
| --- | --- | --- |
| ELMo: senses 67.4 and 69.0 F1; parts of speech 97.3 and 96.8 | Tables 5 and 6 | confirmed |
| ELMo: mix 85.2 / 89.5 / 84.8 against last layer 84.7 / 89.1 / 84.1; penalty 1 against 0.001 | Table 2 | confirmed. "About half a point" covers 0.5, 0.4 and 0.7 |
| Hewitt & Liang: linear 97.2 / 71.2 / 26.0; one hidden layer 97.3 / 92.8 / 4.5 | table of default hyperparameters | confirmed |
| BERT frozen against fine-tuned: 96.4, best frozen 0.3 behind, two-layer BiLSTM of width 768 | §5.3, Table 7 | confirmed |
| ALBERT 12M, 80.1 against 82.3, about 1.2 times as fast to train (5.6x against 4.7x) | Tables 1 to 3 | confirmed. 108.1M and 11.0M are our own counts of table and blocks |
| RoBERTa 16 to 160 GB, up to 500,000 steps, same design and task | Table 4 and text | confirmed |
| ELECTRA under a quarter of the compute, 15%, generator thrown away, not adversarial | §1, §2, §3 | confirmed |
| DeBERTaV3 base MNLI 86.3 to 89.3 | V3, Table 2 | confirmed |
| ModernBERT 8,192, window 128 (64 each side), every third block global | §2; installed library code | confirmed. Pair shares are our own count |
| DistilBERT 40% smaller, 60% faster, 97% | abstract, read through a page summary | confirmed |
| Llama 3 / RoBERTa large: 91.9 / 88.1 and 90.8 / 90.1 | Table 3 of v2, read twice through a page summary | confirmed; page says "ahead on one, about level on the other" |
| Cost study: F1, dollars per million, times | Tables 2 and 3 of v1 | confirmed; abstract's latency claim not repeated |
| Ettin: same data and recipe; Nepali names 90.0 / 69.0 | v2 §§1, 4; v1 table | confirmed |
| Loureiro: three sentences per sense, less sense bias when frozen | abstract; Figure 5 text | confirmed |

## 15. Results of the runs (23 December 2026, evening; one RTX 2060 for all, one job after the other)

Complete outputs: `public/learn-code/contextual-embeddings/*.stdout.txt`. No program was changed after its run, except that `sense_test.py` now counts its sentences instead of having 80 and 48 typed into the labels.

| Run | Result | Reading on the page |
| --- | --- | --- |
| R1, entry chosen on plain sentences: 12 | plain 78/80 against 47/80 (+31, +23 to +39); crossed 34/48 against 33/48 (+1, -6 to +8) | second fixed wording: more right, not distinguishable from chance |
| Right side cut off, entry 12 | plain 78 to 68 (+5 to +15); crossed 34 to 22 (+7 to +18) | BERT uses what comes after; cut texts are unusual for it |
| R3, same beginnings | GPT-2 changes by exactly 0, 12/24 by construction; BERT up to 3.5, 23/24 | about direction only |
| R1 for GPT-2, entry 3 | 71/80, 24/48 | shown in the output as "a different model", no comparison drawn |
| R2, background | BERT 0.08 to 0.31; GPT-2 0.49 to 0.96, one number supplies 75% at entry 12 | standardising brings it to 0; no clear gain in sentences placed (34 and 34; 28 and 31; 67 and 65) |
| R4, probe, entry 3 chosen inside training | development, seen words 93.9 against 87.8 for the table; control 94.5, so selectivity -0.6; unseen 88.4 against 75.9. Test: 97.9 against 91.8; 87.6 against 75.2 (+7.5 to +17.3) | seen words cannot exclude memory; unseen words can. Selectivity is negative at the table |
| R5, readout | mask left out 0.889; first against last piece 0.45 to 0.75; one entry early 0.909 | three silent mistakes |

Departures from what the design expected: the model does not beat the nearby-word rule on the crossed sentences; the linear probe has no large selectivity at low entries and behaves like the one with a hidden layer, unlike in Hewitt and Liang, probably because 1,188 training words are few for 768 numbers (not tested). The page says both. Later entries that score higher on the crossed sentences (11: 36) are shown and not used.

## 16. Additions after closure round 1 (23 December 2026)

**Reach of the nearby-word rule**, recomputed on the final sentences with the published functions and saved vectors (processor). BERT at entry 12 is 78/80 and 34/48.

| Reach | Plain /80 | Crossed /48 | BERT minus rule, crossed |
| --- | --- | --- | --- |
| 1 | 39 | 29 | -1 to +11 |
| 2 | 40 | 30 | -2 to +10 |
| 3 (used) | 47 | 33 | -6 to +8 |
| 4 | 53 | 35 | -8 to +6 |
| 5 | 51 | 30 | -3 to +11 |
| 6 | 49 | 29 | -2 to +12 |
| whole sentence | 48 | 25 | +3 to +15 |

Three was kept in planning because it did best on the crossed sentences among the reaches tried then (2, 3, whole sentence), so the comparison was chosen with those answers in view. The page says so and shows four reaches. "Crossed" means only that the sentence contains words of the other sense somewhere; the rule often never meets them.

**Every time the probe's test sentences were scored:** the most-frequent-tag rule during planning (section 5b); the main run of `probe.py`; a trial on the processor with three training steps, after the main run; the repeat below. The Conditional Random Fields lesson also reports on these sentences. Nothing was chosen or changed from any of these scores.

**Cut-off test, repeated on the processor.** The published counts, rows and saved results came out the same (no difference in `sense-results.json`). With a full stop put back after the cut word: plain 78 to 71 (+2 to +12), crossed 34 to 23 (+5 to +17); without it 78 to 68 and 34 to 22. Both are on the page. The published output is now this run (`device: cpu`), and `sense-results.json` holds one digit per sentence for BERT, four reaches and both cuts.

**Probe repeat** (graphics card, same settings and seed): every number in the output and in `probe-results.json` came out the same; only the label "test, scored once" became "test". `probe-results.json` now holds one digit per development and test word with its sentence number. The two test intervals against the input table, recomputed from these digits with another seed and 20,000 draws: seen +3.4 to +8.8, unseen +7.5 to +17.6 (the page: +3.4 to +8.7, +7.5 to +17.3).
