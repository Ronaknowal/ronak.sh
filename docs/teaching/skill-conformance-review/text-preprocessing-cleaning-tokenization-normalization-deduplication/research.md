# Text Preprocessing & Cleaning: research record and design

Topic id `text-preprocessing-cleaning-tokenization-normalization-deduplication`. Module: NLP, Computer
Vision & Multimodal AI; section "Text Foundations & Representations"; level foundation. New lesson,
revision 1, full mode. Sections 1-14 are the stage 1 design; section 15 says what changed in the build and
wins where they differ. Author record, not an independent review. Sources read and
probes run on 23 December 2026.

## 1. Drafted blueprint (the catalogue has a title only)

- **Title:** keep. It names tokenization, normalization and deduplication, all three of which are taught.
- **Summary:** Decide which differences between two strings matter, cut text into words and sentences,
  and judge every cleaning step by what it does to a task, a test score and a deployed model.
- **Prerequisites (exact catalogue titles):**
  - Python Basics: Types, Control Flow, Functions & Modules
  - Linear & Logistic Regression
  - ML Problem Formulation, Baselines & Data Leakage
  - Useful, not required: Naive Bayes & Probabilistic Classifiers (word counts as features); Evaluation
    Metrics (Precision, Recall, F1, AUC-ROC, AP, R², MAE). Precision and recall get a one-line reminder.
- **Outcomes.** The learner can:
  1. say which unit a length, a cut or an offset counts, and predict what a wrong cut damages;
  2. choose a comparison key (normalisation, case folding, neither) and name what it merges wrongly;
  3. write a word tokenizer with offsets and a sentence splitter, and score the splitter on labelled periods;
  4. test a cleaning step with paired runs and report "no difference" when that is the result;
  5. find near-duplicates, audit a threshold, and measure how much a contaminated test split flatters a model;
  6. ship preprocessing as a versioned part of the model, with a check that fails when serving differs.
- **Visual type:** aligned strips of nested text units, plus measured charts.
- **Misconceptions:** len() counts visible characters; NFC makes every visible character one code point;
  NFKC is "NFC, but better"; normalisation catches look-alike letters; lower() is enough for caseless
  matching; whitespace gives words; a full stop ends a sentence; cleaner text always scores higher; no
  exact duplicates means a clean split; using the same library means using the same preprocessing.
- **Depth:** core, with four marked deeper branches (the skeleton in §3, scripts without spaces in §5, learned abbreviations in §6, version drift in §10).

## 2. Scope and overlap decisions

Searched the catalogue and published lessons by title and mechanism, and read the matching sections.

| Match (published) | What it already teaches | Decision |
|---|---|---|
| Byte-Level Tokenization & Token-Free Models, §1–3 | graphemes, scalars, bytes, UTF-8 bit packing, NFC/NFD/NFKC in one paragraph each, a unit explorer | Different goal (model input units). Here: only a reminder strip, then *where a cut lands*. Link §1 and §2 for packing. No unit explorer is rebuilt. |
| Arrays, Strings & Hash Maps, §4 | code point versus byte, café example, casefold note | Link. Not required. |
| NLP Libraries, §1–4 | offsets, span alignment, BIO, spaCy route | Link for alignment and spaCy. Here: offsets only so a key can point back to its source. |
| Vocabulary Design & Multilingual Tokenization, §5 | normaliser and pre-tokenizer as stages before subwords | Link from §10. |
| Byte-Pair Encoding (BPE), WordPiece, SentencePiece, Unigram | subword learning | Link only. One sentence: subwords are cut inside the pieces made here. |
| Data Curation & Deduplication (MinHash, Bloom Filters) | shingles, Jaccard and containment, MinHash, LSH, Bloom, retention at web scale | Shared core, different use. Here: a four-line reminder of shingle and Jaccard (linked §4), then what that lesson does not do: audit a threshold by reading pairs, search exactly with an inverted index, and measure the effect on a test score. No MinHash derivation. |
| ML Problem Formulation, Baselines & Data Leakage | leakage in general, near-duplicate rows named once | Link; this is the text case. |
| Scientific File Formats, Schemas & Reliable Data I/O, §2 | decoding with the wrong encoding | Link; one sentence. |

**Left to others:** stemming/lemmatisation as linguistics (one worked effect here), regular-expression
syntax (each pattern used is read aloud once), HTML extraction (Data Curation §2), language
identification, spelling correction, personal-data removal (Pretraining Corpus Provenance lesson §8).
**Topic note:** none exists for this id, and nothing in UNASSIGNED.md concerns it.
**Ownership table:** no change needed. Lemmatisation has no owner in the module; it gets a sentence here
and in NLP Libraries, which seems enough.

## 3. Coverage check against canonical treatments

Read: Jurafsky & Martin, *Speech and Language Processing* ch. 2 "Words and Tokens" (draft of
19 August 2026), §2.3 Unicode, §2.5 Corpora, §2.7 and §2.8 (rule-based words, sentences); NLTK book ch. 3
(to character 100,000 of 122,825, through a summarising fetch). Tried but unreachable from here: Manning
et al., *Introduction to Information Retrieval* ch. 2 (two timeouts); it will not be cited.

| Idea in those texts | Decision |
|---|---|
| code points, UTF-8, "no text file without an encoding" | core §1, packing linked |
| normal forms, compatibility, look-alikes | absent from SLP3 §2.3; core §2–3 from the Unicode reports |
| Penn Treebank clitics, prices, URLs, hyphens | core §5 as cases the rule must decide |
| scripts without spaces | core §5, with a small dictionary segmenter |
| period ambiguity, abbreviation lists, learned lists | core §6 |
| case folding, stemming, stop words | core §7 as hypotheses, not steps |
| corpus variation, datasheets | one paragraph in §7 (whose text the rule was built on) |
| edit distance, Unix word counts, regex tutorial, simulated-annealing segmentation | left out: other goals |

## 4. Local evidence already gathered

Probe scripts are in the session scratchpad (`textprep/`). They are not published programmes, and stage 2
reruns everything. Python 3.12.8 (Unicode 15.0.0 tables), scikit-learn 1.7.2, regex 2026.4.4.

**Data.** AG News from the local Hugging Face cache (`fancyzhx/ag_news`): 120,000 train and 7,600 test
rows, four balanced classes. Real, dirty and small. The card lists the licence as unknown and says the
corpus is provided for research and other non-commercial activity. So the page ships no rows, quotes no
article, and shows only residue fragments such as `#39;`. Example sentences are our own and say so.
Measured facts:

- 26.1% of training rows contain a broken numeric entity (`#39;` with its `&` lost), 11.0% a backslash,
  4.4% `&lt;`, 4.0% `quot;`. The corpus contains no non-ASCII character at all, so it cannot support the
  Unicode sections; those use strings we write.
- Exact duplicate rows: 0 in train, 0 in test, 0 shared. After repairing entities, NFKC, case folding and
  dropping punctuation: 289 repeats in train and 28 test rows present in train.
- Best Jaccard of each test row against all train rows, word 3-shingles, exact search in 25 s:

| Jaccard at least | .2 | .3 | .4 | .5 | .6 | .7 | .8 | .9 | 1 |
|---|---|---|---|---|---|---|---|---|---|
| test rows | 1992 | 1693 | 1482 | 1224 | 927 | 648 | 406 | 53 | 23 |
| share | 26.2% | 22.3% | 19.5% | 16.1% | 12.2% | 8.5% | 5.3% | 0.7% | 0.3% |

  Reading two sampled pairs per band: pairs from .3 to .5 were the same story retold; .6 and above were the
  same wire copy. The matched training row has the test row's label only about 90% of the time.

**Cleaning ablation** (TF-IDF + logistic regression, C = 10; mean test accuracy over random training
subsets; differences are paired with "lower words"):

| recipe | n = 500 (10 subsets) | n = 5,000 (5) | n = 40,000 (2) |
|---|---|---|---|
| split on whitespace | 75.78 | 86.53 | 90.70 |
| words, case kept | 77.62 | 87.42 | 90.83 |
| lower words (reference) | 79.05 | 87.63 | 90.50 |
| repair + lower | +0.11 ± 0.25 | −0.23 ± 0.04 | −0.32 ± 0.26 |
| repair + lower, no stop words | +1.05 ± 0.45 | +0.01 ± 0.09 | −0.04 ± 0.11 |
| repair + lower, stop words, suffixes and digits removed | +1.49 ± 0.66 | −0.17 ± 0.16 | −0.32 ± 0.18 |

± is the standard deviation of the paired differences. The useful surprise: merging words helps when
examples are scarce and stops helping when they are plentiful. Two subsets at 40,000 are too few to rank
recipes, so stage 2 uses at least five.

**Why repair might lower accuracy.** The residue is not spread evenly. `#39;` appears in 32.2% of Sports
rows, 27.0% of Business, 19.9% of Sci/Tech and 19.8% of World; a backslash in 22.1% of Business and 3.1%
of Sports. So the residue carries information about the class, probably through the source feed. This is an association,
not a tested cause. Stage 2 tests it by replacing only the residue tokens, leaving the rest of the text alone.

**Abbreviation mining** (word types seen at least 50 times with a period, period share above .8): 36 types,
led by u.s, inc, corp, co, st, ltd, sept, u.n, calif. The rule rejects `said` (3,025 with a period, 17,165
without) and weekday names. It also rejects `no` (2,268 and 3,467), which is both a word and an abbreviation, so it makes
a good failure case.

**Not run yet.** Three probes were still waiting for one of the two shared heavy-job slots when this
design was finished. No result is claimed for them, and each section is written to take either outcome:

| Probe | Section | If the effect is small or absent |
|---|---|---|
| Matching rows in or out of an equal-sized training set | §9 | §9 reports the measured size, keeps nearest neighbour as the model that copies most directly, and teaches that contamination can be large while its effect on one model is small |
| Train-by-serve grid over four recipes, plus upper-case input at serving | §10 | §10 shows which mismatches are harmless and which are not; a stored-example check is justified by catching both |
| Entities found by the cased tagger after lowercasing | §7 | replace D9 and the entity case with a word-sense pair (US and us), counted in AG News |

These run first in stage 2, before any prose or drawing for §7, §9 or §10. The result is recorded here whichever way it falls.

**Limits of these probes.** They compared recipes on the test set. The published programme chooses on a
validation split from which near-duplicates of training rows are removed. Because of this trial its later
check on the test rows is not a clean final score, and the page says so.

## 5. Concept ladder, in reading order

Running example: a small news archive that needs a search box, then a topic classifier, then an honest
score. Sections 1–6 use six archive lines we wrote, among them
`Café Zoë opens at 8.30 a.m. Dr. Li said: “It’s 30% cheaper!”`. Section 7 announces the switch to AG News,
because a claim about accuracy needs real text and real labels.

| § | Needs | Adds | Question that leads on |
|---|---|---|---|
| 1. A search that misses its own headline. What a string holds | Python strings | grapheme, code point, byte; every length and cut names its unit | two strings look the same and compare unequal: why? |
| 2. One spelling for the same letter | §1 | canonical equivalence, NFC and NFD, reordering of marks, joining two normalised strings can undo normalisation | what about ﬁ, x², full-width letters? |
| 3. Forms that change meaning, letters that only look alike | §2 | compatibility equivalence, NFKC and what it erases; look-alike letters survive all four forms; skeleton for detection only; invisible characters | Café and CAFÉ still differ |
| 4. Compare without case | §2 | lower() versus casefold(), order fold then normalise again, language limits; the key sits beside the source, with a map back to it | a key matches a whole string, but a search needs words |
| 5. Cut text into words | §1, §4 | whitespace, then a rule built one case at a time, with offsets; prices, contractions, URLs; scripts without spaces | punctuation is now its own piece; which full stops end a sentence? |
| 6. Cut text into sentences | §5 | period ambiguity; abbreviations learned from the corpus; precision and recall on labelled periods | each choice kept or lost something: how do we know if it helped? |
| 7. Cleaning is a guess about the task | §5, logistic regression | entity residue, TF-IDF in one paragraph, paired ablation, effect of training size, and one task that needs case (pending probe) | the score is only as good as the test rows |
| 8. The same story twice | §4, §5 | exact keys miss it; shingle and Jaccard reminder; inverted index; reading pairs to set a threshold; groups | some of those pairs cross the split |
| 9. What duplicates do to a test score | §8 | matched experiment: same size, copies in or out; split by group; which copy to remove | the score is honest; will the deployed model get the same input? |
| 10. The rules ship with the model | §7 | train-by-serve matrix, one function used twice, stored examples and a fingerprint, Unicode version, the pretrained tokenizer's own normaliser | practice |

**First pass:** 1, 2, 4, 5, 7, 8, 9, 10. **Deeper on return:** 3's skeleton, 5's scripts without spaces, 6's
learned abbreviations, 10's version drift.

Order check: TF-IDF is introduced in §7, where it is first used. Jaccard is introduced in §8. "Skeleton"
appears only after NFKC has been seen to fail on a look-alike. No lab shows a quantity from a later section.

## 6. Mechanisms: why, how, when it fails, alternatives

1. **Units.** Cutting at n bytes can split a code point; cutting at n code points can split a grapheme (the
   cook emoji with a skin tone is 1 grapheme, 4 code points, 15 bytes). Regular expression `\X` from the
   `regex` package finds graphemes; the standard library has no equivalent. Grapheme rules also change with the Unicode version.
2. **NFC/NFD.** Decompose fully, sort marks by combining class, then compose for NFC. Show one two-mark
   letter whose marks are typed in either order. Failure: `"e"` and the accent are each NFC, their join is not.
3. **NFKC.** Adds compatibility mappings: ﬁ to fi, ① to 1, x² to x2, ½ to 1⁄2, no-break space to space. It
   does not remove a zero-width space and leaves Cyrillic "ра" in a fake "paypal" untouched (run locally).
   Over all code points in Python 3.12's tables, NFC changes 1,120 single characters and NFKC 4,928.
   The skeleton maps look-alikes to one prototype to *detect* them. The programme uses a table of a few
   letters, labelled as such, because the Unicode data file is not on this machine.
4. **Case.** `lower()` keeps ß while `casefold()` gives ss; the two differ for 297 code points. Case folding
   can leave text un-normalised, so the match key is NFD(casefold(NFD(s))). Turkish dotted and dotless i
   need a language rule, which neither function knows.
5. **Words.** Rule in order: URL or e-mail, number with inner marks, word with inner apostrophe or hyphen, single
   symbol. Each piece keeps [start, end). The Unicode default word rules are the reference; they do not
   handle Thai or Chinese well and say so. Deeper: longest-match dictionary segmentation, with one case
   where greedy choice is wrong.
6. **Sentences.** Baseline: end after `. ! ?` followed by space and a capital. Then learn abbreviations:
   word types that nearly always carry a period. Punkt's criteria are attachment, short length and
   inner periods; ours is a simplified version and is not called Punkt. In 20,000 repaired AG News rows
   there are 35,717 periods: 17,441 end the text, 11,963 precede a capital or other sign, 2,985 sit inside a word, 1,958
   precede a lowercase letter, 1,370 precede a digit. Failure: an abbreviation that also ends its sentence.
7. **Cleaning.** Every step merges strings. Merging shares evidence (helps with few examples) and
   removes distinctions (hurts when the distinction carried the answer). Measured, not asserted.
8. **Duplicates.** Exact search through an inverted index from shingle to rows; cost grows with common
   shingles, which is where MinHash (linked) takes over. Groups are connected components; a chain can
   join two texts that are not alike.
9. **Split effect.** Compare training sets of equal size that either contain or omit the matching rows, and
   score the same test rows. Comparing duplicated with unduplicated test rows alone is confounded, since
   repeated stories may simply be easier.
10. **Contract.** Preprocessing is a function whose output the weights were fitted to.

## 7. Foundational drawings (each before its walk-through)

| # | § | Drawing | Must show |
|---|---|---|---|
| D1 | 1 | Three aligned strips for `Zoë 👩🏽‍🍳`: graphemes, code points, bytes | one hue per grapheme carried through all strips |
| D2 | 2 | Two typings of ë meeting: decompose, order, compose | the same marks moving, not two sentences |
| D3 | 3 | Four forms by six strings, cells showing actual characters and a changed/unchanged mark | NFKC erases ²; look-alike row never changes |
| D4 | 4 | Key strip above source strip with alignment lines (ß to ss) | one source letter owns two key letters |
| D5 | 5 | One sentence, three rulers of cuts: whitespace, first rule, final rule | where each cut falls on the same characters |
| D6 | 5 | A sentence in Thai or Chinese under whitespace and under a small dictionary | one uncut block versus words |
| D7 | 6 | Period sites on a text line, each marked end or not | the period that does both jobs |
| D8 | 7 | Accuracy difference from the reference against training size, one line per recipe, all runs as dots | crossing zero |
| D9 | 7 | Entity spans on one written sentence, before and after lowercasing | which names the tagger keeps and loses (depends on the pending probe) |
| D10 | 8 | Two retold stories, shared shingles joined | overlap and what an edit breaks |
| D11 | 9 | Groups of rows, a random split cutting through them, a group split going around them | why copies cross |
| D12 | 9 | Paired accuracy: copies present or absent, for matched and unmatched test rows | where any effect sits (pending probe) |
| D13 | 10 | Train-by-serve accuracy grid | matched and mismatched cells (pending probe) |

Colour: hue is identity (grapheme, word, group). Amber marks the current choice, a dashed outline marks a
rejected or damaged item. Magnitude in D13 uses one labelled sequential scale. No green or olive.

## 8. Labs

| Lab | Question | Model run in the page | Controls | Check |
|---|---|---|---|---|
| L1 §1 | Where can I cut this text without damaging a character? | real UTF-8 encoding and `Intl.Segmenter`, checked against Python for the listed strings | cut position; unit it counts | byte, code point and grapheme cuts give different damage; plain ASCII shows none |
| L2 §2–4, placed after §4 | Which pairs does this key make equal, and which should it not? | JavaScript `normalize` plus a case-fold table for the shown strings | one key recipe | eight pairs; no recipe gets every pair right for both a search box and a password |
| L3 §6 | How strict should the abbreviation rule be? | counts mined from AG News; decisions on our labelled lines | one threshold | low and high thresholds each break a named line |
| L4 §8 | What does a similarity threshold let through? | exact Jaccard on written pairs; measured test-row histogram | one threshold | retold story, corrected score line and shared template move across it |

§7, §9 and §10 rest on trained models, so they get measured drawings and no imitation lab.
No predictions, scoring or reveal gates. A browser without `Intl.Segmenter` falls back to stored boundaries.

## 9. Programmes (`public/learn-code/text-preprocessing/`)

| File | Shows | Data | Expected time |
|---|---|---|---|
| string_units.py | lengths, safe and unsafe cuts, four forms | written strings | 1 s |
| match_key.py | key with a map back to source; look-alike check | written strings | 1 s |
| segment.py | word rule with offsets, abbreviation mining, sentence splitter, precision and recall | AG News train sample; 200 periods labelled for this lesson (100 to tune, 100 to score, stories not shared) | 30 s |
| cleaning_ablation.py | paired recipes at three training sizes | AG News | 5 min, run once through heavy.sh |
| entity_case.py | entities a cased BERT tagger still finds after lowercasing and after punctuation removal | 300 AG News rows, local dslim/bert-base-NER | 2 min |
| near_duplicates.py | inverted index, Jaccard, groups; the same pairs from datasketch 1.10.0 | AG News | 1 min |
| split_effect.py | copies in or out, equal size; logistic regression and nearest neighbour; at least five seeds | AG News | 4 min |
| preprocessing_contract.py | scikit-learn Pipeline, train-by-serve grid, stored examples, fingerprint check | AG News | 2 min |

Fairness: same rows, model, regularisation and seeds within every comparison; standard deviations of paired
differences are shown; a baseline of always guessing one class (25%) is stated. Period labels are made by the
lesson author, not independent annotators, and the page says so. The entity test has no gold labels: it
measures agreement with the tagger's own output on untouched text, not accuracy.

## 10. Practice (answers live only in their disclosures)

1. Explain: a form reports a different length from the reader's count, for a string and unit mix no lab offers.
2. Choose and defend a key for product codes that contain superscripts and case.
3. Implement: extend the word rule to a token type not shown, keeping offsets exact.
4. Diagnose: a search index and its query service disagree after a library upgrade.
5. Decide: read an ablation table with new numbers and say what can be claimed.
6. Compute a Jaccard value by hand on two new sentences, then place both rows in a split.
7. Repair a deduplication step that ran after the split.
8. Synthesis: write the contract for a review classifier, with acceptance checks and a release rule.

Contexts are new (library catalogue, bus notices, clinic reminders), and strings are kept outside the reach of L1–L4.

## 11. Claim ledger (all read 23 December 2026)

| Claim | Source and place | Status |
|---|---|---|
| Four forms, canonical versus compatibility, ordering of marks, not closed under concatenation, stability for assigned characters, warning against blind use of NFKC | UAX #15, revision 58, Unicode 18.0.0, 12 Aug 2026, §1.1–1.4 (the warning is in §1.2), §3 | read through a summarising fetch; reopen for exact wording |
| Extended grapheme clusters, default word and sentence rules, need for tailoring in Thai, Lao, Chinese, Japanese; "Mr. Jones" limit; pair a grapheme limit with a byte limit | UAX #29, revision 49, 1 Sep 2026, §2–5 | same |
| Skeleton steps; for detection, not for normalisation, display or stable storage | UTS #39, revision 34, 27 Aug 2026, §4, §6.1 | same; last 4,773 characters not read |
| NFC for general text, NFKC for identifiers | Unicode normalisation FAQ | same |
| Caseless match normalises, folds, normalises | Python Unicode HOWTO (3.15.3 docs) | read; behaviour also run on 3.12.8 |
| Rule-based words, clitics, period ambiguity, abbreviation dictionaries | SLP3 ch. 2, draft 19 Aug 2026, §2.8 | text read |
| Abbreviation criteria; abbreviations up to 30% of candidate boundaries; mean accuracy 98.74% on newspaper corpora in eleven languages | Kiss & Strunk 2006, introduction | text read, introduction and parts of the evaluation |
| Simple tokenisation was close to best on 8 of 9 datasets for CNN models, more variation with little data | Camacho-Collados & Pilehvar 2018, §3.2 | text read |
| scikit-learn's stop list did not match its own tokenizer | Nothman et al. 2018, §3, about version 0.19.1 | text read; check the installed list before writing |
| 4.6% of C4 and 14.4% of RealNews validation examples had a near-duplicate in training; perplexity of Transformer-XL 10.11 on those against 23.58 on unique ones | Lee et al. 2021, §5.3, Table 5 | text read |
| Overlap inflates scores in several NLP datasets, though not uniformly | Elangovan et al. 2021, §5, Tables 3–4 | text read; AG News is not in it |
| Duplicates in 20 social-media datasets cause leakage and label conflicts | Mu et al. 2024 (arXiv 2410.03545), abstract | abstract only |
| Training-serving skew, reuse code, compare scores on the same example | Google, Rules of ML, rules 29, 32, 37 | read |
| Pipeline and consistent transforms; stop-list caution | scikit-learn 1.10.0 user guide, Common pitfalls and Feature extraction | read; local version is 1.7.2 |
| Normalisers run before splitting and keep an alignment to the source | Hugging Face tokenizers components page (main) | read; behaviour run on 0.22.1 |

Checked by running, not from memory: bert-base-uncased lowercases and strips accents (résumé becomes
`resume`); the cased BERT tagger and GPT-2 tokenise the two typings of café differently; T5's normaliser
turns x² into x2; `str.split()` splits at a no-break space but not at a zero-width space.
We found no published near-duplicate audit of AG News, so the overlap figures are reported as our own measurement.
Not used: Siino et al. 2024 (only a search summary was available) and HaCohen-Kerner et al. 2020 (blocked page).

## 12. Terms and symbols introduced

grapheme (cluster); code point; byte; canonical and compatibility equivalence; NFC, NFD, NFKC, NFKD; case
folding; **match key** (a derived string used only for comparing); skeleton; token and offset [start, end);
**recipe** (an ordered list of cleaning steps); residue; shingle; J(A, B); τ for the similarity threshold;
near-duplicate group; group split; **preprocessing contract**; train/serve mismatch; n for training rows.

## 13. Opening bridge and ending links

**Opening:** a reader searches the archive for "Café Zoë" and gets nothing, though the headline is on the
screen. The screen shows shapes; the computer compares numbers.

**Ending links.** Published: Byte-Pair Encoding lesson (pieces smaller than words); Byte-Level Tokenization
(models that read bytes); Data Curation & Deduplication (the same search over billions of rows); NLP Libraries (spans).
Planned, id only with "(planned)": Word Embeddings (turns these tokens into vectors); Text Classification,
NER & Sequence Labeling (builds the classifier and tagger used here as measuring tools).

**Links other lessons could gain:** Data Curation §12 to this lesson's §9; Byte-Level §3 to §3; ML Problem
Formulation §6 to §9.

## 14. Risks for the reviewer to judge

1. The page is long. If it must shrink, drop the skeleton details and dictionary segmentation, not §7–10.
2. AG News is ASCII English, so the page cannot measure what Unicode choices do to accuracy. It says so.
3. The NER case borrows a model taught later. It is used only as an instrument, with entities explained in a sentence.
4. The three pending probes above decide the emphasis of §7, §9 and §10, though not their order.

## 15. Stage 2: how each required change was resolved (23 December 2026)

Where this section differs from §§5-10, this section describes the lesson as built.

1. **Entity tagger moved to §10.** §7 uses the pair US / us, counted in the 100,000 pool rows (10,258 and
   248, `corpus_audit.py`). The span drawing moved with the tagger.
2. **Split shown everywhere.** Pool 100,000, tune 4,999, compare 15,001, test 7,600. It is in the docstrings
   of `agnews.py` and `cleaning_ablation.py`, in a table in §7 and in the headings of the chart. Whole
   near-duplicate groups (Jaccard at least 0.5) stay on one side. `cleaning_ablation.py test` checks
   the runner-up and the reference on the test rows. These rows are not untouched; see "The check on the test rows".
3. **Lower case.** Ten draws at both sizes; C tuned per recipe and size on the tune rows; intervals resample
   draws and whole groups of comparison rows. Case kept minus lower case: -1.17 [-1.43, -0.94] at 500 and
   -0.09 [-0.25, +0.07] at 20,000; the change between sizes is +1.08 [+0.80, +1.37]. The page says only that
   the advantage shrinks to nothing we can detect. The sign does change for "all steps": +0.89
   [+0.47, +1.28] at 500, -0.27 [-0.48, -0.04] at 20,000, change -1.16 [-1.55, -0.74].
4. **Threshold audit.** 120 training pairs, 20 in each of six bands, labelled by the author:
   17, 17, 17, 18, 20, 20 of 20 tell the same story. This does not support 0.5 as a natural border: most
   sampled pairs between 0.3 and 0.5 are repeats too. The page says so, calls 0.5 a convention with a simple
   meaning, and says that the count is probably too low. The threshold was fixed before §9 was run.
5. **Residue.** Tested by two probes. A model that sees only the damage reaches 33.59% where guessing gives
   25%. A recipe that deletes only the damage changes accuracy by +0.05 [-0.11, +0.23] at 500 and by
   -0.20 [-0.30, -0.08] at 20,000. Full repair loses 0.38 [-0.52, -0.24] there. The page says that the damage
   is a real clue and accounts for about half of the loss; the rest is unexplained. The 20,000-row probe was
   added after the loss from repair had been seen.
6. **No article text.** Programmes print counts, row numbers, offsets and labels. The sampling scripts that
   showed articles to the labeller are in the scratch folder only. `pt`, `calif` and similar single words
   appear as learned abbreviations.
7. **Unicode sources read directly.** UAX #15 revision 58 (Unicode 18.0.0, 12 August 2026) §1.1-1.4 and §3;
   UAX #29 revision 49 (1 September 2026) §2-5 and its list of changes (rule GB9c changed); the normalization
   FAQ. UTS #39 is linked as the place for look-alike detection, and nothing is claimed from it.
   Mu et al. 2024 is dropped.
8. **Terms.** Grapheme, code point, byte (§1), match key (§4), token and offset (§5), recipe (§7), shingle
   and near-duplicate group (§8) are each defined once beside their drawing or programme. §5 ties "token" to
   subword tokens in one sentence.

**Cuts and moves.** No skeleton programme or letter table; no dictionary segmentation code; "deeper" labels
on the order of two marks, learned abbreviations and version drift; UTF-8 packing, MinHash and span handling
are links; six practice tasks.

**Choices made after seeing results, stated for the reviewer.**

- The "+ both lists" sentence rule was added after both halves had been scored once. The tune half shows the
  same gap (listed and learned lists miss different words). The page compares it with the listed rule in
  one sentence and warns that the intervals overlap.
- C was searched on a grid of 3, 10 and 30 after a pilot showed a flat curve from 3 to 300 on the tune rows.
- Training sizes were first planned as 500, 5,000 and 40,000 for all recipes. The machine was shared and
  short of memory, so all recipes ran at 500 and only four at 20,000. This was decided before `cleaning_ablation.py`
  had given any result above 500 rows. The design trial (section 4) had already printed results at 5,000 and 40,000. The page draws no conclusion about the other four at 20,000.
- After the 500-row runs the word counting was changed to a shared table for speed. Repeating "repair" at 500
  changed 4 of 150,010 answers.

**Multilingual check.** `own_names.mjs`, 264 region names per language from CLDR 47 in Node 22.18 (Unicode
16). The reviewer's trial had 279 names; ours leaves out old alias codes, so the counts differ (Hindi 107 of 241
instead of 146). Python `regex` 2026.4.4 gives the same counts. The counts depend on the Unicode version; the
output names it.

**AG News in this lesson.** Recipe: lower-case words with the signs dropped (`text_rules.py`), unless a
table names another. The 1,245 test rows with a near-copy in training are measured in §9; for §7 and §10
they cannot matter, because groups are kept on one side. The check
on the test rows (item 2) reports the rows without a near-copy in the pool separately.

**Results of the three missing experiments.**

- *Duplicates* (`split_effect.py`, 5 draws, equal training sizes, points of accuracy). Published split:
  matched rows +1.33 [+0.57, +2.26] for logistic regression and +2.96 [+1.04, +4.85] for nearest neighbour;
  unmatched rows no difference found; all rows +0.21 and +0.42. Stress test with 1,762 copies in 10,000
  rows: +2.67 and +6.23 on matched rows. The headline is the published split.
- *Train by serve* (`serve_mismatch.py`, 5 separate draws of 20,000, C = 10). Matched cells 89.36 to 89.89;
  mismatches lose 0.25 to 12.80. Changed input is kept apart: capitals cost the cased model 44.46 points and
  the lower-case model 0.00.
- *Name tagging* (`entity_case.py`, 300 comparison rows, agreement of one model with itself). 1.6%
  [0.9, 2.3] of 1,546 spans are found again in lower case, 6.9% [5.5, 8.4] in capitals. Touching fragments of
  one type are joined first. Without joining the shares are 1.4% and 6.1%.

**Terms file.** nlpcv-terms.md asks every lesson to name its recipe and its treatment of near-copies; see the
paragraph on AG News.

**The check on the test rows.** Not an untouched test: the design trial in section 4 scored nine recipes on these
rows (16:27), `dup.py` compared labels of matched test rows with their training rows and printed 12 sampled pairs,
`split_effect.py` scored on them from 18:55, and the check was started three times (stopped, 20:15 to
20:21, and a repeat in closure round 1 that saves the answers). Chosen on the comparison rows at 20,000: lower-case words (90.19%, case kept 90.10%).
Trained on the pool of 100,000: 91.79% and 92.12% of 7,600 test rows; on the 6,564 rows without a near-copy in the
pool, case kept is +0.34 [-0.05, +0.68] ahead. On all rows it is +0.329 [0.000, +0.657] ahead (94 rows against 69). The page reports this and keeps the choice. A first attempt was
stopped by the 10-minute limit before it printed anything. `near_duplicates.py`
was run a second time at the end and gave the same counts.
