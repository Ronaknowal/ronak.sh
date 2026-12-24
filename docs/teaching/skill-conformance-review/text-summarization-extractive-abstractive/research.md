# Text Summarization (Extractive & Abstractive): research record

Topic id `text-summarization-extractive-abstractive`, short name `text-summarization`. New lesson, revision 1, full mode.
**Stages 1 and 2.** Author record, not an independent review. The design review is in `design-review.md`; section 17 says how each of its 10 required changes was resolved. Sources read and experiments run on 23 December 2026.

## 1. Drafted blueprint (none existed in the catalogue)

- **Title / level:** catalogue title kept; intermediate. Section "Language Tasks".
- **Summary:** Shorten one notice for two readers, by choosing its sentences and by writing new ones; then score the results by hand, find what the score cannot see, and check every claim against the source.
- **Prerequisites (exact titles):** Attention Mechanism (Bahdanau, Luong); Sequence-to-Sequence & Encoder-Decoder; Evaluation Metrics (Precision, Recall, F1, AUC-ROC, AP, R², MAE).
- **Helpful, linked where used:** Stochastic Processes (Markov Chains, Brownian Motion, Poisson), section 3; Eigenvalues & Eigenvectors, section 7; Decoding Strategies (Greedy, Beam, Top-k, Top-p, Temperature), sections 9 and 11; Embedding Models & Vector Databases, section 2. Cosine and precision/recall each get a one-line reminder. TextRank, MMR, ROUGE and coverage loss are taught here from nothing.
- **Outcomes:** (1) state a summary's reader, length and must-keep facts before choosing a method; (2) build the lead baseline and say when it should be strong or weak; (3) compute two TextRank steps by hand and in code, and say what a high score means; (4) use MMR to drop near copies; (5) compute ROUGE-1, ROUGE-2 and ROUGE-L by hand and report the settings; (6) carry out one pointer step and one overlap penalty, and say from a count why a pointer is needed; (7) describe what BART and PEGASUS learn before they see a summary; (8) name the kind of a faithfulness error and pick a check that can catch it; (9) choose a plan for a document longer than the model's input.
- **Finish line:** given a document, a reader and a length, the learner ships a summary with a baseline beside it, a score with its settings, and a claim-by-claim check against the source.
- **First-pass route:** sections 1-7, 9, 11. **Deeper:** log-normalised weights and convergence in 4, union LCS in 6, two-phase coverage training in 7, book-length studies in 10.
- **Misconceptions:** listed after the ladder.
- **Depth and review focus:** arithmetic in 4-6; the vocabulary count in 7; every claim about a current system dated; no summary called faithful because it scores well.

## 2. Scope and overlap

| Related lesson | Status | Decision |
| --- | --- | --- |
| Attention Mechanism (Bahdanau, Luong), section 8 | published, read | **Already teaches** the pointer mixture on `Ada met Ada` and the coverage tally with its overlap penalty, and says it is not a trained system. That section is optional there, so this lesson works one complete step on the notice with its own hand-set numbers, uses the same symbols (p_gen, attention α, coverage u), and links. New here: how often a vocabulary lacks a headline word, and the published effect |
| Sequence-to-Sequence & Encoder-Decoder | published, headings and search read | owns encoder, decoder, teacher forcing; link, no re-derivation |
| Decoding Strategies | published, read in part | owns beam search and repeat blocking. Here one sentence: trigram blocking is a decode-time alternative to coverage |
| Reference-Free vs Reference-Based Evaluation | **planned** (an old source file exists, but it is not in the manifest) | This lesson owns ROUGE-1/2/L by hand, clipping, settings and blind spots, and depends on nothing there. Linked as "(planned)", no anchor |
| Bootstrap Confidence Intervals (BCa); Significance Testing for LLM Outputs | **planned** | not used; the one mention of intervals links Hypothesis Testing & Confidence Intervals, which is published |
| Retrieval-Augmented Generation (RAG), section 7 | published, lines read | defines a faithful answer as one whose claims are supported by its sources. Same meaning here; link |
| Context Window Extension; Long-Context Sequence Models; GraphRAG & Agentic RAG | published | own long inputs, "lost in the middle" and corpus-level summaries; link from 10 |
| Machine Translation (planned) | table row | owns BLEU, chrF, COMET and beam search for translation |
| Question Answering (planned) | table row | owns exact match and F1 |
| Text Preprocessing & Cleaning | published since the design | owns sentence splitting; here sentences arrive split, with one warning about a split at "Dr." |
| Sentence Transformers (planned) | table row | owns pooling; here a sentence vector is a ready-made input |
| Dialogue Systems (planned); prompting lessons | table row | not taught here |

**PageRank:** a search of every published lesson found no PageRank, random surfer or teleport teaching. The random-reader reading and damping are therefore taught here. The lesson links the stationary-distribution section of Stochastic Processes and the power-iteration section of Eigenvalues & Eigenvectors.

No destination note and no blueprint exist for this topic. The one unassigned note shown (bit manipulation) is unrelated.

## 3. Running example (written for this lesson; every place and name invented)

> **S1** The Tarn Island ferry will stop running on Monday for nine days of engine repairs. **S2** Engineers found a cracked engine mount on the ferry during a safety check on Thursday. **S3** The cracked mount must be replaced before the ferry can run again, the council said. **S4** A smaller boat, the Skerrawick, will carry passengers but no cars. **S5** Island residents who need hospital visits can book free seats on the smaller boat. **S6** The ferry has served the island since 1987.

Two readers: a **driver** needs S1 and S4; a **resident with a hospital visit** needs S1 and S5. The same six sentences serve sections 1-9. S6 is background. "Skerrawick" is a word no fixed vocabulary holds.

Second text (section 3): six sentences of allotment-committee minutes whose decision comes last. Third text (section 9 only): six sentences on the Pellworth tidal pool, used to test the checkers on a text their thresholds were not chosen on.

## 4. Concept ladder, in reading order

| # | Section and need | Adds | Question that leads on | Core |
| --- | --- | --- | --- | --- |
| 1 | **One notice, two readers.** Needs nothing | reader, length, must-keep facts; generic against query-focused; indicative against informative | where do the words of the summary come from? | yes |
| 2 | **Choose sentences, or write new ones.** Needs 1 | extractive and abstractive on the same notice; what each risks (dangling "it", length; invented facts) | what is the least work that could do? | yes |
| 3 | **The first sentences are hard to beat.** Needs 2 | lead baseline; news puts the main facts first; measured position curves for news and forum posts; minutes where the lead fails | how to find important sentences without trusting position? | yes |
| 4 | **Let sentences vote.** Needs 3 | shared content words as links; weight matrix; two hand-computed rounds; random reader and damping d; the settled scores; S6 third and S4 last: central is not the same as needed | two notices about one event: the top two sentences say the same thing | yes |
| 5 | **Do not say it twice.** Needs 4, cosine reminder | MMR = relevance minus closeness to what is chosen; λ; the query term, which returns to the driver of section 1 | we now have several summaries. Which is better? | yes |
| 6 | **Count shared words: ROUGE.** Needs precision, recall | clipped overlap; ROUGE-1, 2, L by hand; F1; best possible extract (oracle); settings that change the number; three things it cannot see | the best paraphrase scored worst and copies nothing. Who can write one? | yes |
| 7 | **Write the summary word by word.** Needs 2, 6, attention, encoder-decoder | how often a vocabulary lacks a headline word (count); one worked pointer step; one overlap penalty; See et al.'s published scores beside the lead | even hundreds of thousands of pairs mostly teach copying. Where can more practice come from? | yes |
| 8 | **Practise on text without summaries.** Needs 7 | BART: repair damaged text; PEGASUS: write back the removed key sentences; T5 prefix; GPT-2 with "TL;DR:" as it ran; a full request for a current assistant; dated studies of 2023, 2025 and 2026; published scores beside the lead | fluent output is easier to believe. Is it true? | yes |
| 9 | **Check every claim against the source.** Needs 6, 8 | contradicts the source / not in the source; error kinds; name-and-number, similarity and entailment checks; what each can and cannot see, shown on written claims; the reader checks an assistant they already use; faithful is not the same as true | all this assumed the source fits | yes |
| 10 | **Longer than the input.** Needs 3, 5, 9 | cut, choose then write, summarise in pieces and merge, running summary, long-input model; which errors each adds | | yes; studies deeper |
| 11 | **Ship one.** Needs all | a short order of work: reader and length, lead baseline, method, score with settings, claim check, sample read by people | | yes |
| 12 | Practice, further learning, references, recap | | | |

ROUGE comes before the neural models so that published results can be read when they appear. MMR comes before ROUGE because the duplicate-notice problem is raised by the TextRank result.

**Misconceptions, each met once:** a summary is good in itself, without a reader (1); extractive summaries cannot mislead (2: a sentence cut from its context can); a weak-looking baseline need not be run (3); the most connected sentence is the most important (4); damping only makes the sum converge (4); a higher ROUGE means a truer summary (6); two papers' ROUGE scores compare directly (6); coverage guarantees no repeats (7); an entailment or similarity score proves a claim (9); a longer input window removes the need to check for omissions (10).

## 5. Foundational drawings (figure before walk-through; stacked at narrow widths)

1. **Two readers:** the notice as six numbered lines, two short summaries, and lines from each kept fact to its source sentence.
2. **Choose against write:** the same source; whole lines lifted on one side, word-level links with one new word on the other.
3. **Position curves (computed, E2):** share of title words in each tenth of the text, news and forum posts, with the shuffled-title floor.
4. **Sentence graph:** six nodes, nine links, thickness = shared content words, node area = score, S4's single link visible.
5. **One vote step:** S1's four incoming shares, 2/6 + 1/5 + 1/4 + 2/5, then the 0.15 + 0.85 step.
6. **Near copies (drawn in the lab):** seven sentences, S7 beside S1, with the penalty drawn as a length taken off each candidate.
7. **ROUGE alignment:** candidate and reference as two word rows with matched words, matched pairs and the longest common subsequence in three passes.
8. **One output step of the pointer model:** vocabulary bars and source attention joining into one distribution, "skerrawick" reachable only from the source. From hand-set numbers, labelled so.
9. **Two kinds of practice before summaries:** damaged text and repaired text (BART); removed key sentence and written-back sentence (PEGASUS).
10. **What a name check sees:** two false claims, one flagged and one passed. Which check catches what is a table.
11. **Four plans for a long document:** cut, choose then write, merge tree, running summary; where a late fact can be lost is marked on each.

Colour contract: source text cyan, summary text amber, unsupported or wrong words pink with a wavy underline, selected sentence by a solid side mark as well as colour. No green.

## 6. Labs (models run in the page)

| Lab | Question | Model | Controls (directly under the drawing) | Check already run |
| --- | --- | --- | --- | --- |
| **Vote rounds** (4) | Which sentences rise, and does the starting point matter? | exact TextRank on the notice | round (0-20); damping d; link weight (count / log-normalised / cosine) | E1: order 1,2,6,3,5,4 with counts, 1,6,2,3,5,4 with log weights, 6,1,2,3,5,4 with cosine; all equal at d = 0 |
| **Near copies** (5) | How much should repeating cost? | MMR on seven sentences | λ; summary length | E3: 7,1,2 for λ from 0.7 to 1; 7,5,2 from 0.4 to 0.6; 7,4,2 at 0.3 |
| **Score a summary** (6) | Can a false summary outscore a true one? | ROUGE-1/2/L from scratch on an editable summary | text box; three starting summaries (true, one word wrong, true paraphrase); which score is drawn | E4 |

No lab for the checkers: a table of what each caught answers that question better. No control asks for a prediction first.

## 7. Experiments run now (scratch; Python 3.12.8)

**E1. TextRank on the notice.** Shared content words: S1-S2 2, S1-S3 1, S1-S5 1, S1-S6 2, S2-S3 3, S2-S6 1, S3-S6 1, S4-S5 2, S5-S6 1. d = 0.85, start at 1, scores sum to 6. Round 1: 1.156, 1.113, 0.887, 0.575, 1.312, 0.958. Round 2: 1.220, 1.092, 0.950, 0.707, 0.965, 1.065. Settled: 1.219, 1.185, 1.003, 0.568, 0.982, 1.043. The background sentence S6 is third. S4, which tells the driver there are no cars, is last under all three weights. S5 leads after one round and falls to fifth, so stopping early gives another answer. With d = 0.5 the order is 1,5,2,6,3,4. The stop-word list was written by hand and is printed in the lesson.

**E2. Where title words fall.** Share of body tokens, by tenth of the text, that are content words of the title:

| Tenth | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| News items (19,052; average about 30 words) | 19.3 | 11.1 | 10.3 | 9.3 | 8.0 | 6.8 | 5.7 | 4.9 | 5.0 | 3.8 |
| Forum posts, first posts only (3,857; 60-600 words) | 5.9 | 4.0 | 2.9 | 2.5 | 2.2 | 2.0 | 1.9 | 1.9 | 1.7 | 1.4 |

Titles shuffled between texts give at most 0.31 and 0.09. Both genres are front-loaded. The two rows are **not** comparable in height, because the texts differ in length; only the shape within a row is. The news items are short openings of articles, so this is evidence about the first paragraph, not about whole articles; whole-article evidence is cited (XSum, CNN/Daily Mail, NYT). Forum posts were expected to be flat and were not: the page reports that, and uses the minutes and XSum for "where the lead fails".

**Minutes.** Against a summary of the decision (written by the author, so an illustration and not a test), ROUGE-1/2/L F1: first two sentences .213/.000/.213; last two .714/.593/.571, which is also the best pair of the fifteen.

**E3. Near copies.** Added S7 "Engine repairs will stop the Tarn Island ferry for nine days, the council said." Scores 1.487, .896, .896, .417, .786, .834, 1.684; TextRank's top two are S7 and S1, cosine 0.80. MMR result in section 6.

**E4. ROUGE by hand.** Reference (19 words): "The Tarn Island ferry stops on Monday for nine days. A smaller boat will carry passengers but no cars." F1:

| Summary | R-1 | R-2 | R-L | True? |
| --- | --- | --- | --- | --- |
| S1 + S2 (the lead) | .449 | .298 | .408 | yes |
| S1 + S4 | .800 | .651 | .800 | yes |
| "... will carry passengers **and** cars" | .919 | .857 | .919 | **no** |
| boat and ferry swapped | .947 | .778 | .684 | **no** |
| "Tarn Island loses its car ferry for just over a week from Monday, though foot travellers can still cross on a replacement vessel." | .333 | .050 | .238 | yes |

Both false summaries beat the true paraphrase on all three.

**A larger test of the judge.** On the 1,382 test headlines, the first 15 tokens of the item score 22.78/6.14/20.98. The same 15 tokens in random order score 22.78/0.71/15.12: ROUGE-1 cannot see order at all. A random 15-token window scores 16.11/4.08/14.68, and another item's headline 1.95/0.14/1.88. Tokens here include punctuation; stage 2 removes it before scoring, for every system alike (first 15 words then give 23.41/6.45/21.52).

**E5. Trained headline writers: dropped.** The design planned to train three small models. A pilot was stopped after 3 epochs and never scored; all queued runs were withdrawn. The reviewer judged that the likely result was three weak models below the lead, and the author agrees. No number from it is used anywhere.

**E5b. The count that replaces it** (`news_counts.py`; vocabulary from 18,410 training pairs, 1,381 test headlines). Headlines with a word the vocabulary lacks: 75.4% / 51.9% / 26.3% at 4,000 / 8,000 / 20,000 words. Headlines where such a word stands in the text: 46.1% / 28.1% / 11.7%. Headline words that stand in the text: 53.4%. The reviewer's figures (75.5, 52.5, 26.8; 46.0, 28.1, 11.7; 53%) used 17,399 training pairs, because 1,000 were held out for the model that is no longer trained, so the small differences are expected. 58 of the 1,381 test texts share at least half of their word triples with a training text; without them all figures move by less than one point.

**E6. Can simple checks catch false claims?** 36 one-sentence claims written for two texts: 12 supported, and 4 each of wrong number, wrong name or date, swapped roles, reversed negation, added fact, wrong cause or time. The claims and labels were written before any checker was run.

Rerun after the wording changes asked for in the review. The name-and-number check flagged 4 of 4 wrong numbers, 4 of 4 wrong names or days, 1 of 4 added facts, 0 of 12 swapped, reversed or wrong-cause claims and 0 of 12 supported claims. All of this follows from how the check works and from which words the claims were built from; it is not a success rate. MiniLM cosine with the closest source sentence: highest of all 36 for the reversed "need not be replaced" (.95); .20 for the true "The vote was not unanimous" and for the invented payment. The word-overlap check of the design was dropped from the page.

Written by the author, and only a demonstration of blind spots. No entailment model is on this machine, so entailment is described from papers and marked not run.

**E7. Can a small general model summarise?** GPT-2 (124 million parameters, cached; never trained to follow instructions) was given two own texts followed by "TL;DR:" or "In one sentence:", with greedy choice and three samples from the top two tokens (45 new tokens). **It does not summarise usefully.** With "TL;DR:" on the notice, greedy choice returned S1, S2 and the start of S3 word for word: the lead baseline. Samples wrote "The Tarn island ferry is running on Monday", the opposite of the notice, or broke into web-page debris. On the pool text, samples invented a second council building and a National Trust grant. Sixteen outputs, read by the author, not scored. Use: one short example in section 8 of what a plain language model does, and the real "running on Monday" output as the first contradiction in section 9. It is labelled GPT-2, 2019, and is not used as evidence about current systems.

## 8. Programmes (public/learn-code/text-summarization)

`notice.py` (texts), `textrank_mmr.py`, `rouge_from_scratch.py`, `pointer_step.py`, `news_pairs.py` with `news_counts.py`, `claim_checks.py`, `gpt2_tldr.py`; `library_route.py` is shown and labelled not run. Every other program has its complete output beside it. The README gives needs and times.

## 9. Data, models and rights

- **T5 premise corrected.** The `t5-small` cache holds only configuration and tokenizer files, and the `flan-t5-small` cache is empty. Neither can be run, so no claim rests on them. No BART or PEGASUS weights were found in the model cache.
- **AG News:** its licence is not stated in the local copy (tag "unknown"); its readme limits use to research and non-commercial purposes. It is used for totals only. **No headline or article text from it is shown, printed or stored.** Pairs are recovered from items that carry an agency marker, then duplicates are removed within and across the splits: 18,410 training pairs and 1,381 test pairs with the shipped reader (18,399 and 1,382 with the scratch one).
- **20 Newsgroups:** totals only.
- Every text the learner reads was written for this lesson.

## 10. Practice (answers are not stored here)

1. Pick the must-keep facts for a third reader of the notice. 2. One TextRank round on a new four-sentence graph. 3. Damping: say what d = 0 returns, and why. 4. MMR: two picks with given similarities. 5. ROUGE-1, 2, L for a new pair with a repeated word, so that clipping matters. 6. Write a false summary that scores above a given true one. 7. Pointer: probability of a word that is both in the vocabulary and in the source twice. 8. Sort six claims by error kind, and name a check that would miss each. 9. Plan for a 90-page report whose last section reverses an earlier finding. 10. Code change: add a lead bias to TextRank and test it on the notice and the minutes. 11. Critique: "our model beats another paper by 0.6 ROUGE". Final open task: summarise a document of the learner's own for a named reader, with a baseline and a claim check. Numbers must avoid all lab states, text and programme output.

## 11. Terms and symbols introduced

Extractive, abstractive, lead baseline, query-focused, centrality, damping, MMR, clipped overlap, ROUGE-1/2/L, oracle extract, coverage loss, faithfulness, contradicting (intrinsic) and unsupported (extrinsic) error, entailment.
S1...S7 sentences; w_ij link weight; r_i TextRank score; d damping; λ MMR trade-off **only**; q query; P, R, F1; p_gen, α, u as in the Attention lesson; κ weight of the coverage loss (the paper calls it λ, and calls coverage c). TextRank's scores here sum to the number of sentences, as in its paper, not to 1; the page says so beside the random-reader reading.

## 12. Opening bridge and endings

- **Bridge:** the reader has seen attention pick out source words and an encoder-decoder write a sequence. The opening starts from the notice and needs neither until section 7.
- **Endings:** Retrieval-Augmented Generation (RAG) for claims checked against retrieved sources; Reference-Free vs Reference-Based Evaluation (planned) for judges, linked in 6; Context Window Extension for long inputs; Machine Translation & Cross-Lingual Transfer (planned); Question Answering & Reading Comprehension (planned); Dialogue Systems & Conversational AI (planned). Planned lessons are linked without anchors and no lesson is called "next".

## 13. Coverage against canonical treatments

Eisenstein's NLP notes (16.3.4, 19.2) and Nenkova and McKeown's 2011 survey: extractive and abstractive, coverage and redundancy, compression, multi-document input, query focus, evaluation. Taken: all of these except discourse trees and integer programming (named with a link) and sentence compression (one sentence in 2). Added beyond them: pointer and coverage systems, pretraining, faithfulness, long inputs. Trained extractive models (BERTSum) get a short paragraph in 5's close: score each sentence with an encoder, then block repeated trigrams. Human evaluation (Pyramid) gets one sentence in 6.

## 14. Claim ledger (all accessed 23 December 2026)

| Claim | Source, part read | Status |
| --- | --- | --- |
| TextRank update, (1-d) not divided by N; d usually 0.85; overlap divided by the sum of log lengths; settled values do not depend on the start; threshold 0.0001 | Mihalcea & Tarau 2004, sections 2-4 | read. **Corrected:** with d below 1 no condition is needed. Each round shrinks the summed difference between any two starts to at most d times itself, so all starts agree. The Markov condition matters only at d = 1. Checked with a start of 9 points on S1 and against a direct solve (gap 5e-10) |
| DUC 2002, 567 articles: TextRank ROUGE-1 .4708, lead baseline .4599 | same, table read as an image | read |
| MMR formula; λ = 1 relevance only, 0 maximal diversity | Carbonell & Goldstein 1998 | read |
| ROUGE-N is recall over references; ROUGE-L from longest common subsequence | Lin 2004, sections 2-5 | read |
| the `rouge-score` package reports P, R, F1, clips counts, offers stemming; `rougeLsum` splits on newlines | google-research source | read, not run |
| Generic single-document news summarisation was dropped from DUC after two years because no system beat the article's opening in manual evaluation | Nenkova & McKeown 2011, section 1 | read |
| CNN/Daily Mail ROUGE-1/2/L: attention model 31.33/11.81/28.83, pointer 36.44/15.66/33.42, with coverage 39.53/17.28/36.38, lead-3 40.34/17.70/36.57; coverage added after training, with loss weight 1; training with it from the start hurt | See et al. 2017, sections 2-7 | read |
| BART: spans replaced by one mask, sentences shuffled; CNN/DM 44.16/21.28/40.90; XSum 45.14/22.27/37.25 against lead 16.30/1.60/11.95 | Lewis et al. 2019 | read |
| PEGASUS removes sentences chosen by ROUGE-1 F1 against the rest and writes them back; strong with 1,000 examples on six datasets | Zhang et al. 2019 | read |
| Lead scores by outlet; XSum lead 16.30/1.61/11.95 and best extract 29.79/8.81/22.65 | Narayan et al. 2018 | read |
| 500 XSum articles: 73.1% of the BERT-based model's summaries and 76.9% of the human reference summaries had unsupported or contradicting content; entailment tracked human faithfulness better than ROUGE | Maynez et al. 2020, table 2 | read |
| 30% of 200 model summaries had factual inconsistencies; one reference underconstrains the task | Kryściński et al. 2019 | read |
| Error kinds (predicate, entity, circumstance, coreference, link, outside, grammar) | Pagnoni et al. 2021 (FRANK) | read |
| Entailment must be run sentence by sentence; 74.4% balanced accuracy | Laban et al. 2021 (SummaC) | read |
| GPT-2 with "TL;DR:" scored 29.34/8.27/26.58 on CNN/DM against 28.78/8.63/25.52 for three random sentences (so below them on ROUGE-2), and confused details | Radford et al. 2019, section 3.6, table 4 | read |
| Instruction tuning, not size, was the key to zero-shot summaries; judged on par with freelance writers | Zhang et al. 2023 | read; date it, news only |
| Of 2,834 papers reporting ROUGE, 568 (20%) met basic reproducibility criteria: citing the package with its settings, or releasing complete evaluation code | Grusky 2023 ("Rogue Scores"), sections 1-2 | read |
| Score each sentence with BERT, then skip a candidate that shares a trigram | Liu & Lapata 2019 | read in part |
| 1,820 samples for human rating, each with six summaries (one by a person, five by models of 2026; table 1, section 4, appendix B.1); people ahead by 0.17 to 0.51 on informativeness and faithfulness, behind GPT and Claude on coherence | Liu et al., EMNLP 2026, pp. 9231-9262 | read |
| 750 deliberately hard samples, 10 models of 8 families, best detector 62.31% balanced accuracy | Bao et al., FaithBench, NAACL 2025, published version (the first preprint says 58%) | read |
| Unsupported statements gather late in long summaries | Yang et al., AACL-IJCNLP 2026 | abstract and introduction read |
| Merge tree gave more coherent, less detailed summaries than a running summary | Chang et al. 2024 (BooookScore) | abstract, sections 1-3 read |
| 26 books, 3,158 claims: the best system had 90% of claims rated faithful, others 70-78%; automatic raters did not track people closely; omissions common | Kim et al. 2024 (FABLES) | abstract and results read; systems of 2024, must be dated |
| Recursive summaries of books | Wu et al. 2021 | read |
| `summarization` pipeline is not in Transformers v5; use the model class and `generate` | Hugging Face `bart-large-cnn` card and task guide | read; confirmed locally with 5.5.4 by the reviewer |
| What current commercial assistants do inside when asked for a summary | not published in the sources read | page says so |

**Not studied, and said so on the page:** entailment checkers on our claims; BART and PEGASUS on our notice; any commercial system; summaries in languages other than English.

## 15. Further learning (checked by reading the page or paper)

See's pointer-generator paper; Lin's ROUGE paper; Hugging Face's summarisation guide; Nenkova and McKeown's survey (link the publisher's DOI page, 10.1561/1500000015, since the copy read was on a course site). No video is listed, because none was watched.

## 16. Limits

One notice carries sections 1 to 9. No BART, PEGASUS, entailment model or current assistant was run; the page says so. The news counts use openings, not whole articles. The 36 claims were written and labelled by the author.

## 17. Design review: what was done

1. *Section 7.* Training, `headline-writer.py`, the pointer lab and all "measured comparison" wording are gone. The count is `news_counts.py`; See et al. is cited with coverage below lead-3.
2. *Worked pointer step.* On S4 of the notice: 0.476 for "skerrawick", 0.129 for "boat"; drawing 8; overlap penalty 0.65 against 0.10; link to the Attention lesson.
3. *TextRank facts.* Start independence corrected in the ledger and on the page; the sum of links stands beside the scores; the no-link case is in the code notes and in practice task 3.
4. *Current practice.* A full request for the driver; the 2023 study dated and limited to news; FaithBench read; a 2026 study found and read; GPT-2 output unchanged and labelled; the reader's task is in section 9; "we ran no such model" is on the page.
5. *ROUGE example.* Called a constructed example, no rate, all three written to make the point.
6. *Claim checks.* Labels reworded, the double claim is one claim, rerun; counts only; the page says the misses follow from how the check works.
7. *AG News.* No text in page, files or output. The sample printer is not in the shipped reader.
8. *Library route.* Model class and `generate`, labelled not run.
9. *Sources.* The long-input T5 paper and the video are dropped; published copies are linked.
10. *Terms.* The shared block is used; coverage u is defined at first use as a running total per source place.
*Later correction.* Three lessons called published are planned; every other lesson called published was checked against the manifest on 23 December 2026 and is in it. Text Preprocessing has been added there since.

## 18. Closure round 1: what changed in the design

- **Practice task 3** (section 10 and design change 3) is now about two sentences that are linked only with each other. The no-link case stays in the notes on `vote` in section 5.
- **ROUGE-L** has two versions. The lesson uses one list of words for the whole text. The version of the first ROUGE paper for whole summaries (section 3.2, union of the longest common lists, sentence by sentence) is in `rouge_l_by_sentence`: lead 0.449 against 0.408, boats swapped 0.947 against 0.684.
- **Link weights** are explained before the voting lab. S1-S2 and S1-S6 both share 2 words; content words are 10, 9 and 4. Log length 0.444 and 0.542; cosine 0.211 and 0.316.
- **Vocabulary counts.** 46.1 / 28.1 / 11.7% are shares of all 1,381 headlines; of the headlines with a missing word they are 61 / 54 / 44%.
- **Liu et al. 2026.** 1,820 samples were rated by people, each with six summaries.
