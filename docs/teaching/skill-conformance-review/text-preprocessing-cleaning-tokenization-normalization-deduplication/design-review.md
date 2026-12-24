# Text Preprocessing & Cleaning: design review record

## Design review (23 December 2026)

Independent reviewer; the author's files were not edited. **Verdict: CHANGES REQUIRED.** The opening, tone and order suit the module's first lesson, and the honest handling of pending results is right. Nothing in §7, §9 or §10 is approved as a claim yet.

**Opened by the reviewer:** SLP3 ch. 2 section list (author's saved text); UAX #15 §1.4 and its compatibility warning, and the "Mr. Jones" passage in UAX #29 (both reports download as plain pages). **Read:** all probe scripts and logs. **Run:** a multilingual string count with Node's built-in language data. The probes were not rerun.

### Points decided

1. **Length.** Keep ten sections and make these cuts:
   - **Cut:** the skeleton programme and its small letter table. One sentence and a link to UTS #39 remain, plus a mixed-script check that uses `unicodedata.name`. Cut any code for dictionary segmentation; keep drawing D6 and one sentence on greedy choice.
   - **Move to a marked deeper part:** the ordering of two marks on one letter (§2); learned abbreviations (§6); version drift (§10).
   - **Leave to existing lessons:** UTF-8 packing (Byte-Level Tokenization), MinHash (Data Curation), span alignment (NLP Libraries).
   - **Practice:** six tasks, not eight. Merge 1 into 2, and 4 into 8.
   - **Do not cut:** the core of §6. The first-pass route skips it, but sentence splitting is an essential this lesson owns. The core is the period problem, a listed set of abbreviations, precision and recall, and lab L3.
2. **AG News is all ASCII.** Written strings are enough to show the mechanism, but not that it matters outside the page. Add one real multilingual check that needs no download: the names languages and countries use for themselves, from `Intl.DisplayNames` in Node and the browser (Unicode CLDR data; record its licence). Trial with Node 22.18, CLDR 47: 146 language names, 82 not ASCII, 32 that differ between NFC and NFD. Hindi's own name is 6 code points, 18 bytes and 2 graphemes. Cutting 279 country names after 4 code points splits a grapheme in 114 Hindi, 82 Tamil and 45 Thai names, and in 0 French, Vietnamese or Korean ones. Say that these names arrive already in NFC, so they test cutting and not mixed forms.

### What the pending probes must show

Every result is a paired difference with a 95% interval, over at least five training draws **and** over test rows, resampled by duplicate group. If the interval includes zero, the page says "no difference found".

| Probe | Comparison and baseline | Claim allowed only if |
| --- | --- | --- |
| Copies in training (§9) | (a) Stress test: equal-sized sets, all matching rows packed in, against none. (b) Natural dose: full training data less the matching rows, against full data less the same number of random unmatched rows. Matched and unmatched test rows scored separately; logistic regression and nearest neighbour | "Copies flatter the score": the gain on matched rows exceeds the gain on unmatched rows, and the interval excludes zero. Headline (b); label (a) as a stress test, since packing 10,000 rows with copies is not a normal split |
| Train by serve (§10) | Each cell minus **its own row's matched cell**; 25% guessing as the floor | "This mismatch hurts": the interval lies below zero. Keep two questions apart: different code at serving, and changed input (upper case) through the correct code. The probe's upper-case column mixes them. A recipe that lowercases must show no change for upper-case input; that is the null case |
| Entities after lowercasing | Share of the tagger's own spans, same place and type, found again; 300 rows, resampled. The untouched text scores 100% by construction | "This cased model loses X% of the entities it found before". Not accuracy, and not "the task needs case" |

### REQUIRED

1. **Move the tagger to §10.** A cased model given lowercase text is a train and serve mismatch. It cannot show that a task needs case, because no model was trained on lowercase text. For §7 use the US / us pair, counted in AG News, to show what merging loses. D9 moves with it.
2. **Choose on validation, visibly.** §4 promises this, but the programme list, D8 and the ablation table never mention a validation split. `abl_common.py` says "validation carved from train" and then scores the test set. Write the split into §9's programme table: near-duplicate groups kept on one side; recipes, regularisation and the similarity threshold chosen on validation; D8 drawn from validation; the test set opened once for the chosen recipe and the reference.
3. **The case finding.** At 500 rows lowercasing is 1.43 points ahead over ten draws, with no spread recorded. At 40,000 keeping case is 0.33 ahead over **two** draws. Neither is a finding yet. Use ten draws at every size and tune C for each recipe and size, since the fixed C = 10 may favour one. Large draws share rows, so their spread is too small; on 7,600 test rows 0.33 points is about 25 articles, so resample rows too. The page may say "lowercasing helps with little data and hurts with much" only if both intervals exclude zero, on opposite sides. Otherwise say the advantage shrinks as data grows, if that much holds.
4. **Threshold audit.** Two pairs per band is too few. Label at least 20 per band by hand, from training and validation pairs, and give the share that are the same story with an interval. Fix the threshold before running §9.
5. **Residue claim.** Uneven residue by class is an association. The planned test, replacing only residue tokens, must run with the same intervals before any "because".
6. **No article text.** Audit output, splitter errors, duplicate pairs and stored checks must not carry AG News sentences in shipped files or saved output. Ship row numbers, offsets and labels; a reader's own run may show pairs on their machine if the default is off. The 200 labelled periods ship as row number, offset and label. The contract's stored examples are written strings. Fragments such as `#39;` and single-word counts are fine.
7. **Unicode sources.** Reopen the exact passages and quote section numbers: UAX #15 §1.1 to §1.4 and §3, UAX #29 §3 to §5, UTS #39 §4 only if still used, and the normalisation FAQ. Both UAX pages fetch directly. Mu et al. 2024 is abstract only: cite just the abstract's statement or drop it.
8. **Terms.** Use nlpcv-terms.md. This lesson introduces grapheme, code point, token, offset, recipe, match key and near-duplicate group for all the text lessons, so define each once, beside its drawing. Give the tie between "token" here and subword tokens one sentence.

### Checked and sound

Overlap decisions fit the published lessons as described. The match key (decompose, fold, decompose) agrees with Unicode's caseless matching. The equal-size design in §9 is the right idea, and the 100 / 100 split of labelled periods is right. Labs each ask one question, and none imitates a trained model.

### Suggestions

- The Hindi grapheme count depends on the Unicode version. If Python's `regex` and the browser disagree on it, that is a real example for §10's version-drift part.
- Say once that exact-duplicate counts depend on the key: raw text gives 0, this key 289, Word Embeddings' key 401.
