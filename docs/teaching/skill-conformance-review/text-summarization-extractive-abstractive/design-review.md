# Text Summarization (Extractive & Abstractive): design review record

## Design review (23 December 2026)

Independent reviewer; the author's files were not edited. **Verdict: CHANGES REQUIRED.** Sections 1 to 6 are sound and well ordered: one notice, two readers, and each method raised by the last one's failure. Section 7 changes shape, section 8 needs more on current models.

**Run by the reviewer:** `ferry.py` (all TextRank, MMR and ROUGE figures reproduce); `faith.py` over the 36 claims (all three checks reproduce); `sum_chk.py` in the scratchpad's `nlpcv-rev` folder. **Read:** all 36 claims and labels; `faith.py`, `pg_small.py`, `pg_run.py`, `own_real.py`, `data.py`, `pos.py`, `marg.py`, `gpt.py`; the Attention lesson's copy and coverage passages; the published lesson sources by search. **Found in the author's saved papers:** the See, BART, XSum, Maynez, SummaC, FABLES, Rogue Scores, TextRank and DUC figures in the ledger. **Not checked:** the GPT-2 outputs and the position curves were not rerun.

### Points decided

1. **Drop the trained headline writer (E5).** Stop its queued runs. After three epochs the pilot's validation loss was still 4.92 nats per word. The likely result is three weak models far below the first 12 words, and a null result for coverage, because headlines average 7 words and only 2.5% of human ones repeat a word. Cutting the vocabulary to 4,000 would also make the pointer's gain partly our own doing. See et al. measured the real question at full scale.
   *If it were ever run, the smallest version that supports a claim is:* fixed vocabulary against pointer only, no coverage; three seeds; the same batches; the vocabulary size chosen in advance; scored on all 1,382 test items beside the lead; differences paired and resampled over items and seeds. The claim would be only "the pointer writes more words that the vocabulary lacks". That is about an hour of machine time for a known result.
2. **Replace it with a count, which needs no training.** This is the reason a pointer exists, measured on the same data (vocabulary from 17,399 training pairs; 1,382 test headlines):

   | Vocabulary | Headlines with a word it lacks | Headlines where such a word can be copied from the source |
   | --- | --- | --- |
   | 4,000 | 75.5% | 46.0% |
   | 8,000 | 52.5% | 28.1% |
   | 20,000 | 26.8% | 11.7% |

   Also: 53% of headline words occur in the source, so copying alone cannot write a headline. Then cite See et al. for the effect, including the uncomfortable part: with coverage 39.53, still below the first three sentences at 40.34.
3. **PageRank belongs here.** No published lesson teaches it. The search found only a mention in `knowledge-map.html`, unrelated quantum teleportation entries, and a removed GraphRAG passage. How much: the vote step, damping as a random reader, "repeat until settled", one drawing and the lab. No eigenvector derivation; link Stochastic Processes for the stationary law. Two additions in item 3.
4. **Attention lesson.** Section 8 there does teach the mixture (`Ada met Ada`, p_gen = 0.4), the running tally and the overlap penalty, correctly and with the same symbols. But its reading guide marks that section as an optional deeper branch, so many readers will not have seen it. A two-sentence recap is not enough (item 2).
5. **Order.** Approved as written.

### REQUIRED

1. **Section 7.** Remove E5, `headline-writer.py`, the "Follow the pointer" lab and any "measured comparison" wording in the summary, outcome 6 and the ladder. Add the count above as a small programme.
2. **One complete worked pointer step on the notice,** readable without the Attention lesson: a few vocabulary words, attention over S4, and "skerrawick" with zero vocabulary probability. Use new numbers, label them hand-set, and draw them as drawing 8. Then one line of coverage arithmetic for a repeated word, and the link.
3. **TextRank facts.**
   - *Start independence.* The ledger says it needs the Markov condition. With d below 1 it does not: each round shrinks any difference by at least the factor d, so every start reaches the same scores. I started from a total of 9 and got the same six values. The condition matters only at d = 1. Correct the text.
   - *Compare with simply adding up link weights.* On this notice the sums are 6, 6, 5, 2, 4, 5, almost the TextRank order. In an undirected graph, d = 1 gives exactly the sums. Show this baseline beside the scores and say what the extra rounds add here: they mostly break ties.
   - *A sentence with no links* gets 1 − d and passes nothing on, so the scores then no longer add up to the number of sentences. Say so in the code notes.
4. **Section 8 must give a real sense of current practice.** With no runnable model, use four parts:
   - What an instruction-following model is given: reader, length, must-keep facts and source. Show one full prompt for the notice.
   - Dated evidence. Zhang et al. is from January 2023 and covers GPT-3-era models on news; it cannot stand for "today". Add FaithBench (NAACL, April 2025): hallucinated summaries from 10 models in 8 families, on which most leading detectors score near 50%. Read the paper before citing more than its abstract. Search once for a 2026 study; if none is good enough, say the newest evidence read is from 2025.
   - The GPT-2 outputs, kept as they are: greedy choice copies the lead, and a sample reverses the notice. Label them "2019, never trained to follow instructions".
   - A task: the reader runs that prompt in any assistant they already use, then fills in the claim table from section 9. State that we did not run one.
5. **ROUGE example.** "Two false summaries beat a true paraphrase" holds; I reproduced it (.919 and .947 against .333 on ROUGE-1). Call it "a constructed example that shows it can happen". Give no rate. Say that all three were written to make the point.
6. **Claim checks.** Present the table as a demonstration, not a test result:
   - The name-and-number check flags only words absent from the source. The 12 swapped, reversed and wrong-cause claims were written almost wholly with source words, so missing them **follows from how the check works**. Say that, and drop any wording such as "missed 12 of 12" that reads as a rate. Its 8 out of 8 on wrong names and numbers follows in the same way.
   - Balanced accuracy to three decimals on 18 claims suggests precision that is not there. Give counts.
   - Labels: I agree with 34 of 36 as written. Fix two "supported" ones. "People with hospital visits can travel free" is too wide: the source says island residents, who can book free seats. "The ferry **is** out of service" should be "will be", since the repairs have not begun. Also split "The council will pay for half and the Osprey Trust first proposed the pool" into one claim, since it holds two. Rerun after the edits.
   - Entailment stays described from papers and marked not run.
7. **AG News.** The design obeys the rule. Keep three things true in the build: no headline or article text in saved programme output, no single-item example, and `data.py`'s sample printer removed. The counts above are allowed.
8. **Library route.** Confirmed locally: Transformers 5.5.4 has no `summarization` pipeline. Show the model class and `generate`, labelled not run.
9. **Sources.** LongT5 is abstract only: cite only what the abstract says, or drop it. The video must be watched through its transcript or left out. Link the published copies.
10. **Terms.** Use the summarisation block in nlpcv-terms.md. S1 to S7 are sentence names, and u is coverage here but a context vector in Word Embeddings, so say what u is at first use.

### Overlap

- **Status corrections.** The design calls three lessons published that the catalogue lists as planned: Reference-Free vs Reference-Based Evaluation, Bootstrap Confidence Intervals (BCa), and Significance Testing for LLM Outputs. Old source files exist for some, but readers cannot open them. Mark each "(planned)" and depend on none. For intervals, link Hypothesis Testing & Confidence Intervals, which is published.
- This lesson owns ROUGE-1, ROUGE-2 and ROUGE-L by hand, clipping and settings.
- Machine Translation owns BLEU, chrF and COMET. "Metric limits" are split: summarisation shows that a metric cannot see truth; translation shows what a metric does with a valid rewording.

### Checked and sound

The round-by-round scores; the three weightings; S5 leading after one round and then falling to fifth; the MMR idea of two notices about one event; the shuffled-words test of ROUGE-1; the honest note that forum posts were front-loaded against expectation; all shown texts are the author's own.

### Suggestions

- Three labs are enough once the pointer lab goes.
- In section 3, say that the news items are openings, so the curve is a lead within a lead.
