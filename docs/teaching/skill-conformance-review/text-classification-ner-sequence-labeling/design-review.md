# Text Classification, NER & Sequence Labeling: design review record

## Design review (23 December 2026)

Independent reviewer; the author's files were not edited. **Verdict: CHANGES REQUIRED.** The span contract is exact and fit for four later lessons, and the one-sentence thread works. The changes are fewer runs, fewer sections, and three scoring rules completed.

**Read:** `spans.py`, `sents.py`, the two rule checks and their output, both model scripts, the hand-calculation scripts; the CRF lesson's data note and results; the evaluation passage of SemEval-2013 task 9; the formulas in the MUC-5 metrics paper. **Opened:** the tagger's model card. **Opened, canonical:** Jurafsky & Martin's sequence-labelling chapter (the author's saved text): tagging variants and section 18.6 on entity scoring. **Run:** the author's hand-calculation script (span table, agreement, decoding and repair all agree with the design); `tc_chk.py` (giveaways); `tc_iob.py` (the cached tagger on the 46 sentences, tags counted only). **Not checked:** the planned runs have no output, since both logs were empty; the softmax and rare-class arithmetic was read, not rerun; the author's other paper readings were not reopened.

### The author's three questions

1. **Legal decoding as the module default: yes**, whenever the tagger's scores are available. It reads the best legal sequence, not a repaired guess. When only tags are available, use begin repair and name it. Always print the rule, and also the begin-repair score when comparing with published figures, because the usual scorer reads broken tags that way. Never apply either to gold tags.
   **One condition:** legal means legal in the scheme the model was trained on. I checked this for the chosen tagger: see item 1.
2. **The part-of-speech extract as the only human-labelled token data: yes, said plainly.** It is CC BY-SA 4.0, from UD English EWT r2.16: 120, 40 and 40 short sentences. The licence covers the annotations, and the original web authors keep their rights, so carry the same notices. What the published CRF lesson already shows: independent model 269 of 341 on development, chain 281 of 341, chain 293 of 370 on test, with a confusion table. New here: only whether a pretrained encoder helps with 120 sentences. It has no spans and no BIO, so it supports nothing about NER. Its test sentences have been used before; say so.
3. **Partial match: keep the author's rule under another name, and also teach half credit.** The source exists. MUC-5 (Chinchor & Sundheim 1993, M93-1007, Table 5) gives:
   recall = (correct + 0.5 × partial) / possible; precision = (correct + 0.5 × partial) / actual.
   Possible = correct + partial + incorrect + missing. Actual = correct + partial + incorrect + spurious.
   SemEval-2013 lists partial boundary matching **regardless of type**, and refers to that paper for its measures. So:
   - **overlap match** (ours): same type, at least one shared token, one-to-one, full credit;
   - **partial boundary match** (SemEval-2013): type ignored, exact border 1, overlap 0.5.
   On the worked example the second gives 3.5 of 4 for both precision and recall, 0.875. Never print "partial F1" without naming which.

### REQUIRED

1. **State the tagger's scheme, and do not expect broken tags in R6.** Its model card describes B- tags as the start of an entity *right after another of the same type*. That is IOB1, a different scheme. Its output does not behave that way: on the 46 sentences all 71 entity starts carried B-, none after an entity of the same type. So it follows BIO, and the lesson's rule applies. Say that the card's wording does not match the output.
   The same run found **no broken tag at all** in the 46 sentences. Broken tags must therefore be taught from the worked example, and only R7 can say how often they happen.
2. **One rule for undefined cases, everywhere:**
   - no predicted spans: precision undefined; no gold spans: recall undefined; print the counts;
   - F1 = 2TP / (2TP + FP + FN), so it is 0 if either side has spans and nothing matches, and undefined only when gold and predictions are both empty;
   - macro F1 averages over types that occur in gold or predictions. A type with predictions and no gold counts as 0. A type absent from both is left out, and the page says how many types were averaged;
   - documents with no gold spans stay in the pooled counts, so their false spans count.
   State it once in section 7, test all four cases in the scorer, and note that libraries may print 0 or 1 instead.
3. **Pairing rule.** For one-to-one overlap, choose the pairing with the most pairs; break ties by the most shared tokens. Say so, or two readers get different scores. The brute-force test must cover one long guess across two gold spans.
4. **Runs: keep eight, in this order.**

   | Run | May claim |
   | --- | --- |
   | R5 rules and scorer | exact behaviour |
   | R6 tagger on our sentences, with R9 (three styles) in the same job | named examples and paired counts; no rate for messages, news or science |
   | R7 broken tags on AG News | how often, and how often the reading rule changes the spans; no accuracy |
   | R1 linear baselines | a comparison on AG News, paired |
   | R2 frozen or fine-tuned, 200 and 800 rows, three draws | per size, on AG News only; an order only where the interval excludes zero |
   | R8 token head | whether the encoder beats the chain on this small extract |
   | R10 label wording | that wording moves the result here, not which method is best |

   Drop R3 and R4: the worked tables teach both ideas, joined AG stories are artificial, and Imbalanced Learning owns the remedies. Drop R11 as a run; keep its idea as the drawing. Drop R12: agreement with a teacher model is not correctness.
5. **Drop Lab 3.** The published Evaluation Metrics lesson already has a threshold lab. Keep the rare-class table and link the lab. Labs 1 and 2 are excellent and stay.
6. **Giveaways in the 46 sentences.** The author's own check is good; use it on the page.
   - **Position:** 25 of 46 sentences start with an entity, 11 of them a person. The design's "first token" rule scores 0 only because PER and ORG tie at 27 each, so leaving a sentence out always tips the guess the wrong way. With the type fixed to PER it finds 4 of 84. Still weak, but print the fixed-type rule.
   - **Neighbouring word:** *in* comes before nine entities and all nine are places. Guessing the type from the previous word is right for 30 of 84. Add a few such as "in *Cedar Labs*' report" or "in *May Chen*'s view".
   - **Length:** most people have two tokens and most places one (20 of 22). Length alone gets 42 of 84 types right. Add some one-word people and longer place names.
   - **Capitals:** runs of capitals find 59 of 84 borders overall, and 35 of 38 in the news group. So that group is easy, and lower-case messages remove the clue.
   - **Repeated names:** 36 of 84 names occur in another sentence, and copying labels from the others gets 35 of 84 exactly right. The tagger never saw our sentences, so this is no leak for R6. It would be one for anything trained or tuned on them: do neither.
   Put a rule (capital runs, all PER: 20 of 84) beside the tagger's count. The last word (*Bank*, *Labs*) gives the type for 40 of 84, mostly because names repeat. All the type counts above assume the borders are already known.
7. **Labels to settle in the written guide first:** *Escherichia coli* as MISC, *GitHub* as ORG, genes left unlabelled. These follow no published guide exactly. *Bank of Ghana* and *European Commission* are real, so do not say that all names are invented.
8. **Eleven sections, not thirteen.** Merge 3 and 4 ("Several labels, and rare ones"); merge 11 and 12 ("New text, and no labels").
   - **Core path:** 1 two kinds of label → 2 baseline → 5 labels on tokens → 6 broken tags → 7 scoring spans → 8 one encoder, two heads. The author's first route is right.
   - **Deeper:** tag variants beyond BIO, the search for the best legal path, overlap and half-credit scoring.
   - **Practice:** eight. Drop 3 (Lab 1 answers it) and 6 (the metrics lesson's lab does).
9. **Modern practice, dated.** The October 2026 preprint covers fine-tuned language models. Add one study of **prompted** models. NER-D (arXiv 2611.18257, November 2026) reports zero-shot exact scores of about 0.43 to 0.51 on German text and a gap between exact and loose matching; I saw only a search summary, so read it first. It would show why the matching rule matters. State that no language model was run here.
10. **Module data rules.** AG News: counts only. `agnews.py`'s split and recipe named, near-copies reported separately, as planned. Never tune on *compare*.
11. **Terms, spans and scoring** are in nlpcv-terms.md.

### Overlap

- **CRF and HMM:** own the search and learned transitions. Here: a legal/illegal table and one worked path. Good.
- **Text Preprocessing and Word Embeddings:** same split, new question. Link their results; do not reprint the tables.
- **NLP Libraries:** introduces BIO and offsets. One reminder is enough.
- **Data Annotation:** owns kappa. Agreement on spans belongs here.

### Checked and sound

- Half-open token spans match the parsing lesson's gap notation and the character-offset rule.
- The three readings of *Halden Steel rose*: products 0.3192, 0.2793 and 0.0456.
- The repair code: a dropped broken run does not swallow the next entity.

### Suggestions

- In section 7, show the token score 11 of 14 beside the span score 0.50 in the first drawing. It is the lesson's most useful surprise.
