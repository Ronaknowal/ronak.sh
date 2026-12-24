# Machine Translation & Cross-Lingual Transfer: research record and design

Topic id `machine-translation-cross-lingual-transfer`, module "NLP, Computer Vision & Multimodal AI",
section "Language Tasks", level intermediate. New lesson, revision 1, full mode. Author record, not an
independent review. **Status: stage 2 (build). The section "Stage 2 decisions" overrides anything below that differs.** Sources read 23 December 2026.

No catalogue blueprint, topic note or relevant routing-inbox item exists for this topic (checked with
`build-curriculum-inventory.mjs --topic`). I drafted the plan below.

## Stage 2 decisions: the ten required design-review changes

1. **Blender rights.** Resolved. No catalogue sentence, extract, model output for a catalogue message, vocabulary or weight is shipped. The page and files hold counts, scores and single words only, naming version 4.5. This replaces the extract planned in section 0. The opening uses English, Spanish and German only. All three lines were written for the lesson. The meaning and word order of the German and Spanish lines were checked against German and Spanish help pages that describe a folder that cannot be opened, and the words against Wiktionary. No native speaker checked them; the page says so.
2. **Works without Blender.** Resolved. `sample-pairs.tsv` holds 57 Spanish-English pairs written for the lesson, six with planted faults. `prepare_data.py`, `align.py` and `metrics.py` use it by default; `--blender FOLDER` adds the reader's own copy. `translate.py`, `low_resource.py` and `context.py` explain what they need and stop. No sample sentence equals a catalogue string (compared in lower case with the es, ca, fr and sk catalogues; early matches were rewritten; the final check in review.md finds none).
3. **Experiments.** Rules fixed before the runs: one Spanish-English model, 17,040 messages of at most ten words, 6,000 steps, one seed; beams 1, 4, 32 and six exponents, chosen by development chrF. Transfer: Catalan alone, + Spanish, + Slovak, + blank source, three seeds, 1,800 steps each, same vocabulary, best checkpoint by development chrF, paired resampling over seeds and 504 test messages. An order is stated only if its interval excludes zero. Called joint training.
4. **Back-translation** is taught by mechanism with cited findings: Sennrich (against a blank source), Edunov (reversal at 80,000 pairs), Hoang et al. 2018 (quality of the reverse model matters).
5. **BLEU 8.6** is a warning only, never set beside published scores.
6. **Edit table** headed as required, with all eight edits; unsmoothed zero and case sensitivity explained.
7. **Model 1** uses t(y | x), English given Spanish, throughout; the shifted-pair test is called easy.
8. **WMT26 findings** (Kocmi et al. 2026, 2026.wmt-main.48) read; the dated paragraph rests on them and says none was run here.
9. **Abstract-only sources** carry only what the abstract says. Voita's course page has been read.
10. **Terms:** t(y | x) is introduced as a probability, "not a time".

Also: BLEU and chrF are one section (5), section 6 is "What the counts miss", ten teaching sections in all; lab D is replaced by the paired-row drawing and one still histogram; practice has eight tasks.

**Sources read in stage 2.** Kocmi et al. 2026 (WMT26 general task, aclanthology.org/2026.wmt-main.48, read); Hoang et al. 2018 (W18-2703, read: a reverse system stopped at 10,000 iterations gave no gain, at 100,000 +1.5 BLEU, converged +2.9 for German-English); Voita, NLP course, seq2seq page (read: encoder-decoder, beam search, attention, Transformer, BPE; no BLEU and no back-translation).

**Graphics card (coordinator, 23 December 2026).** The RTX 2060 may be used. No processor run had started, so nothing is mixed. Two pilots on development data chose the size, once: Spanish-English, seed 9, chrF 41.2 at 1,500 and 52.8 at 6,000 steps for width 160 with 2+2 blocks (513 s); 51.4 at 1,500 and 56.3 at 3,000 for width 256 with 3+3 blocks and batches of 1,400 positions (492 s). The larger model is used everywhere. Steps fixed before the comparison: 3,000 for the Spanish-English model, 1,500 for every arm and seed of the transfer test. This replaces the 6,000 and 1,800 steps above. A third pilot (Spanish mixture, seed 9, larger model, 3,000-step schedule: 42.7 at 1,500, 45.5 at 3,000) informed the 1,500. Seed 9 is not part of the comparison; no test score was looked at.

**Measured in stage 2 (the transfer part is replaced by correction round 1 below).** Spanish-English, seed 0, 3,000 steps, 504 test messages: greedy BLEU 28.0, chrF 57.7; width 32 with exponent 2.0 (chosen on development chrF) 29.1 and 59.3; differences +1.1 [-0.1, +2.1] and +1.6 [+0.7, +2.4]. Transfer, 1,500 steps, three seeds, mean chrF: Catalan alone 30.7, + blank source 27.3, + Slovak 38.3, + Spanish 42.5. Differences: Spanish - alone +11.8 [+10.2, +13.5]; Slovak - alone +7.6 [+5.9, +9.5]; blank - alone -3.3 [-4.4, -2.3]; Slovak - Spanish -4.2 [-5.4, -3.1]. The full output is `public/learn-code/machine-translation/results-low-resource.txt`.

## Correction round 1: plan of the second transfer comparison (written 24 December 2026, 04:43, before any run)

**Why.** The first comparison gave every arm a size chosen on 17,040 Spanish pairs. The reviewer showed, with test scores, that an older small Catalan model does better than that baseline (chrF 35.6 against 30.7). So this repair was started because of test results, and the old 504 test messages cannot judge it. The older model had also been scored on the 600 final messages in the design stage.

**Fresh test set.** 1,000 messages of 3 to 10 words are taken from the old *training* part, one per near-duplicate group (seed 1). No model has been scored on them and no person has read them as a test. Their whole groups leave the training part, and so does every message that equals a test or development message, differs from one in a single word (changed, added or left out), or has the same Catalan, Spanish or Slovak text. All transfer models are trained anew without them, with a new vocabulary. The old models trained on these messages and are not scored on them. The development set stays: the old 244 messages. The old test messages are not used at all.

**Arms.** Catalan alone: 1,667 pairs per pass. Mixtures: the same 1,667 pairs and 1,667 others per pass, a ratio of 1 to 1, the next 1,667 of the list each time, so all get their turn (the scheme of Sennrich, Haddow and Birch 2016, section 3.1, except that they froze the encoder for the blank pairs). The others are Spanish, Slovak or blank sources with the same English. This changes the old mixtures too (they were 3.4 to 1), so that the three mixtures differ in the source side only.

**Trials, on development messages only, seed 9, the same four for each arm:**
1. small (width 160, 2+2 blocks, 4 heads, hidden 480), dropout 0.2, 2,000 steps
2. large (width 256, 3+3 blocks, 8 heads, hidden 768), dropout 0.2, 2,000 steps
3. the better size of 1 and 2, dropout 0.4, 2,000 steps
4. the best of 1 to 3 with 4,000 steps

Rule: highest development chrF, each run judged at its best of eight checkpoints. Ties go to the smaller model, then the shorter run. The setting is then fixed.

**Final runs.** Seeds 0, 1 and 2 for each arm, scored once on the fresh test set with greedy decoding. 16 trials and 12 final runs: 28 trainings. All on the RTX 2060.

**Floors.** Copy the Catalan source; English side of the nearest Catalan training message (four similarity settings, chosen on development chrF).

**Main score** chrF; paired resampling over seeds and messages, 2,000 draws; the three differences by seed are printed too.

**Added 24 December 2026, 06:23, still before any run.** The split gives 15,037 training messages, 1,667 of them with Catalan, 244 development and 1,000 test messages; none of 120 sampled test messages is within one word of a training message. The floors have been computed: copy 25.0 chrF, nearest message 28.4.

**Outcome of the 16 trials, fixed 24 December 2026, 15:26, before any final run.** Development chrF:

| Arm | small, 0.2, 2,000 | large, 0.2, 2,000 | large, 0.4, 2,000 | best at 4,000 | chosen |
|---|---|---|---|---|---|
| Catalan alone | 29.8 | 30.6 | 32.7 | 33.2 (0.4) | large, 0.4, 4,000 |
| + blank source | 28.9 | 29.8 | 31.0 | 33.9 (0.4) | large, 0.4, 4,000 |
| + Slovak | 35.2 | 38.4 | 37.3 | 41.5 (0.2) | large, 0.2, 4,000 |
| + Spanish | 36.7 | 41.5 | 39.8 | 44.5 (0.2) | large, 0.2, 4,000 |

4,000 is the largest number of steps tried and won in every arm, so none of them is shown to be finished; Catalan alone changed little after step 2,500.

**Final runs, finished 24 December 2026, 16:25.** 1,000 fresh test messages, chrF by seed: Catalan alone 34.1, 34.0, 33.7; + blank source 34.5, 33.6, 34.4; + Slovak 41.1, 41.1, 40.8; + Spanish 44.9, 44.3, 44.8. Floors: copy 25.0, nearest 28.4. Differences: blank - alone +0.2 [-0.5, +1.0], sign changes between seeds; Slovak - alone +7.0 [+6.3, +7.8]; Spanish - alone +10.8 [+9.8, +11.7]; Slovak - blank +6.8 [+5.9, +7.8]; Spanish - Slovak +3.7 [+2.8, +4.6]. The BLEU intervals were added to the report after the chrF result was seen, because the mean BLEU of the blank source stood out: +1.4 [+0.6, +2.2]. The page gives it beside the chrF result.

**How each outcome will be read.**
- A difference whose interval contains zero, or whose sign changes between seeds: no difference found.
- Blank above alone: extra English helps by itself here. Not above: at this ratio extra English alone gave no gain found; nothing is said about other ratios.
- Slovak above blank: the source side of a distant language carries something, beyond the English. Slovak above alone but not above blank: no evidence for that.
- Spanish above Slovak: the close language did better than the distant one, one language each.
- An arm that does not beat the nearest-message floor has not been shown to translate better than looking up.
- If a trial with the largest steps wins, the page says that longer training was not tried.
- No share of the gain ("two thirds") is stated unless the order and both intervals support it.

## 0. Two facts that shaped the design

1. **`t5-small` cannot translate on this machine.** The cache folder is 2.2 MB: `config.json`, the
   tokenizer files and no weights. `google/flan-t5-small` holds no files at all. Its config does list the
   prefixes "translate English to German / French / Romanian", but no output can be produced. The lesson
   does not use T5 output, and says nothing about its quality.
2. **Real parallel text is on this machine.** Blender 4.5 ships its interface message catalogues
   (`4.5/datafiles/locale/<lang>/LC_MESSAGES/blender.mo`): human translations of the same English
   messages by volunteer teams. Catalan, Spanish, French and Slovak each cover 36,559 entries. Python's
   standard `gettext` module reads them. So every translator in the lesson is a small Transformer trained
   here on real text, and the page says so.

**Licence.** The installed `copyright.txt` places Blender under GPL-2.0-or-later; `license/license.md`
says Blender itself is released under GPL-3.0-or-later. The project's translation pages returned HTTP 403, so
no separate translation licence was confirmed. Plan: publish a small extract with the GPL notice,
source, version and changes in `data-provenance.md`; never publish the translator names and e-mail
addresses found in the catalogue headers. **For the reviewer or owner to confirm:** that a GPL extract
under `public/learn-code/` is acceptable. Fallback: the programme reads the learner's own Blender
folder, and the page shows only short quoted examples and saved numbers.

**Limits to state once on the page.** One narrow domain (software messages, about 7 English words
each); translated by volunteers from English, so the "source" side of a Catalan→English system is
itself a translation; one reference per message; models of about 2 million parameters. The rankings
are about this data, not about languages in general.

## 1. Scope and overlap

| Idea | Where it is taught | Decision |
|---|---|---|
| Encoder–decoder, teacher forcing, sequence loss, beam frontier, the GNMT length formula on two fixed answers | "Sequence-to-Sequence & Encoder-Decoder" §§1–5, §9 (published; read) | Link. One reminder sentence each |
| Attention as a read over source states; attention pictures | "Attention Mechanism (Bahdanau, Luong)" §§2, 7 (published; read) | Link. Add only: attention weights are not a word alignment |
| Transformer block, cross-attention | "Transformer Block Architecture" (published) | Link |
| Beam contract, stopping certificate, utility against probability | "Decoding Strategies" §§11, 12, 16 (published; read). It cites the empty-translation result without measuring it | Link. Here: what width and length do to **translations**, measured |
| Subword units; cost per language | "Byte-Pair Encoding…", "Vocabulary Design & Multilingual Tokenization" (published) | Link. One sentence on a joint vocabulary |
| EM in general | "Gaussian Mixture Models & EM" (published) | Link. Model 1 is traced in full here, because nobody else owns it |
| Near-duplicate detection | "Text Preprocessing & Cleaning" (planned), "Data Curation & Deduplication" (published) | Link. Here only: group near-duplicates before splitting |
| Confidence intervals, tests | "Hypothesis Testing & Confidence Intervals" (published); the LLM significance lesson is planned | Link. Teach the paired bootstrap for a corpus metric in place |
| Fine-tuning a parent model | "Transfer Learning & Fine-Tuning" (published) | Link |
| Shared encoders, zero-shot classification across languages | "Multilingual & Cross-Lingual NLP" (planned) | Leave out. End with the boundary: that lesson transfers a *task*, this one a *translator* |
| BLEU as one of many reference metrics | "Reference-Free vs Reference-Based Evaluation" (file exists, not in the manifest) | This lesson owns BLEU, chrF and COMET. Link as planned |
| ROUGE, faithfulness | "Text Summarization" (planned) | Leave out |

Out of scope, with a sentence at most: phrase-based systems, unsupervised translation, speech
translation, prompting a large language model to translate (one dated paragraph in §10).

**Prerequisites (exact catalogue titles):** "Sequence-to-Sequence & Encoder-Decoder", "Attention
Mechanism (Bahdanau, Luong)", "Transformer Block Architecture". **Helpful:** "Decoding Strategies
(Greedy, Beam, Top-k, Top-p, Temperature)", "Byte-Pair Encoding (BPE), WordPiece, SentencePiece,
Unigram", "Gaussian Mixture Models & EM", "Hypothesis Testing & Confidence Intervals", "Transfer
Learning & Fine-Tuning: Reuse, Adapt, and Verify".

**Outcomes.** The learner can: (1) audit parallel data and separate damaged pairs from free
translations; (2) run Model 1 by hand and explain why shared words settle an alignment; (3) train and
decode a small translator, and choose a length exponent on development data; (4) compute BLEU and
chrF, and construct an error each one misses; (5) say what COMET adds and what it still misses;
(6) decide whether two systems differ; (7) back-translate in the right direction; (8) design a fair
transfer experiment for a low-resource pair; (9) find errors that no single-sentence score can see.

## 2. Concept ladder (reading order)

Running objects: the pair *la casa / the house* for hand work; real Spanish, Catalan and Slovak
messages with one English side for everything measured. Notation follows the seq2seq lesson: `x` is
the source, `y` the target.

| § | Needs | Adds | Question that leads on |
|---|---|---|---|
| Opening. One message, four languages | nothing | The task: same meaning, different words, order and word count. *Cannot* is *no es posible* in Spanish | Where would a machine learn this? |
| 1. Parallel data and its noise | opening | Parallel corpus; sentence alignment (1–1, 2–1, 1–0) drawn; kinds of damage: copied source, extra text, misaligned pair, lost placeholder or number. Real audit table. Real case: 5,011 of 31,600 Catalan messages begin with an English title in brackets. Damage against free translation. Splitting: the same English message in another language is a leak | The pairs match sentences. Which *words* match? |
| 2. Word alignment | §1 | Alignment as links; Model 1: each target word is generated by one source word or NULL. Counts → shares → new counts by hand (1/2, then 7/11). Formula after the trace. Then: why it works (each round cannot lower the likelihood; the Model 1 log-likelihood is concave), why it fails (ignores order; one source word per target word), direction matters, a score that finds mismatched pairs | Word links do not produce a fluent sentence. What does? |
| 3. An encoder–decoder translator | §2, prerequisites | The whole pipeline drawn once: message → joint subwords → encoder → decoder → message. What replaced alignment: cross-attention is trained for the next word, not for links. Real model, real outputs, its mistakes | The model scores sentences. Which one should we output? |
| 4. Beam search and length for translation | §3 | Real n-best list with log probability and length; the empty translation as a candidate; the length exponent; choosing it on development data; library convention differs from GNMT's | We changed the output. Is it better? |
| 5. BLEU | §4 | Clipped n-gram counts → precision → geometric mean → brevity penalty; added over the corpus, never averaged over sentences; tokenisation changes the number | One changed word breaks four n-grams. Can we be less brittle? |
| 6. chrF and learned metrics | §5 | Character n-grams, recall weighted by β = 2; COMET: source, output and reference → encoder → regression on human scores. Blind-spot table on edits with known meaning | Two systems differ by one point. Is that real? |
| 7. Is the difference real? | §§5–6 | Paired bootstrap over sentences; recompute the corpus score each time; what it covers (test sentences) and does not (training seeds, bad metric, bad references) | Now we can compare. What helps when pairs are few? |
| 8. Back-translation | §§3, 7 | Reverse model translates monolingual **target** text; the human side stays the target. Controls: blank source, real pairs | What if there is little target text, but a related language has plenty of pairs? |
| 9. Many-to-one and transfer | §8 | One model, several sources, one target; no language tag needed for one target; tag needed for several. Related and distant parents carrying the *same* English sentences; zero-shot | Every test so far scored one sentence alone. What does that hide? |
| 10. Context, gender and formality | §9 | *New* has three Spanish forms in this corpus, set by a noun that is not in the message. A ceiling for any context-free translator. Pronouns, gender of people, formal and informal *you*; contrastive tests; harm. Current practice, dated | Recap, practice |

First-pass route: opening, 1, 2 (to the hand trace), 3, 5, 6, 9, 10. Deeper: the Model 1 derivation,
§4 search errors, §7 theory, §8 controls.

**Misconceptions met:** "parallel means word for word"; "attention weights are the alignment"; "a
wider beam gives a better translation"; "BLEU is a percentage of correct words"; "a learned metric
understands meaning"; "back-translate the source side"; "transfer works because the languages are
related" (tested, not assumed); "a sentence has one correct translation"; "the translator chose the
masculine because the source said so".

## 3. Foundational drawings

1. **One message, four languages** (opening): English, Spanish, Catalan, Slovak as word strips with
   link lines, same hue for the same meaning; three Spanish words link to *cannot*.
2. **Sentence alignment** (§1): two document columns with 1–1, 2–1 and 1–0 links.
3. **Damaged pairs** (§1): five real or marked-as-constructed pairs with the damaged span outlined.
4. **Alignment grid** (§2, the field's canonical picture): source across, target down, filled cells;
   *casa azul / blue house* crosses. Beside it, the reverse direction, where three words may share one.
5. **One round of counting** (§2): the three pairs, link thickness = share, then the table of new shares.
6. **The translator** (§3): encoder, decoder, cross-attention, with one real message's subwords; the
   Transformer block is drawn small and linked.
7. **N-gram windows** (§5): output over reference, matched windows bracketed for n = 1 to 4, clipped
   repeats crossed out.
8. **COMET** (§6): three inputs, one shared encoder, pooled vectors, combined features, one number.
9. **Paired resampling** (§7): sentence rows with two scores each; whole rows are drawn, not single scores.
10. **Back-translation** (§8): which side is human and which is machine, for both training steps.
11. **Many-to-one** (§9): two source streams into one encoder and one English decoder; the shared parts marked.
12. **Missing noun** (§10): *New* with arrows from image, object and particle settings to *Nueva*,
    *Nuevo*, *Nuevas*; the noun sits outside the box that the translator sees.

## 4. Labs

| Lab | Question | Model | Controls | Null case | Checked |
|---|---|---|---|---|---|
| A. Counting rounds (§2) | How do sentences that share a word settle which words match? | Model 1 in exact arithmetic on the three toy pairs | round 0–12; include or leave out pairs 2 and 3 | With only *la casa / the house*, every share stays 1/2 in every round | Yes: 7/11 after two rounds; 1/2 forever with one pair |
| B. Which candidate wins? (§4) | What does the length exponent choose among real candidates? | Saved beam candidates of the trained model, with log probability and length; dev-set length ratio and chrF curve | message; exponent 0–2 | Candidates of equal length never change order | Build stage: pick messages whose winner changes, and one that does not |
| C. Edit the output (§§5–6) | Which edits does each score notice? | BLEU and chrF computed live | editable output; reset | Output = reference gives 100 for both | Yes, table in §6 below |
| D. Resample the test set (§7) | How often would another test set reverse this result? | 600 saved per-message counts for two real systems | number of messages; paired or separate draws; new draw | A system against itself: every difference is 0 when paired | Build stage |

No lab for §§8–10: measured tables and drawings answer those questions. Lab B differs from the
seq2seq length lab, which ranks two invented answers and has no translations.

## 5. Programmes

Folder `public/learn-code/machine-translation/`; one thread, seeds set before each network is built.

| File | Does | Data | Run time |
|---|---|---|---|
| `prepare_data.py` | reads catalogues, audits, groups near-duplicates, splits | catalogue extract | under 1 min |
| `align.py` | Model 1 from scratch; toy check in fractions; real Spanish–English; finds shifted pairs | extract | about 75 s measured |
| `metrics.py` | BLEU, chrF, paired bootstrap from scratch; edit table | outputs saved by `translate.py` | seconds |
| `translate.py` | trains one small Transformer; greedy and beam; length exponent | extract | measured below |
| `low_resource.py` | the §§8–9 comparison, three seeds | extract | long; saved results shown, one arm runnable alone |
| `library_routes.py` | sacreBLEU, `comet-score` / `comet-compare`, Transformers `generate` | – | **not run**: packages or weights absent; labelled so |

Library bridge that can run: SentencePiece for the vocabulary, PyTorch Transformer layers, and the
all-MiniLM-L6-v2 sentence encoder as a *stand-in* for "compare meanings with embeddings". It is not
COMET and was not trained on translation judgements; the page says so beside every number.

**Data preparation already tested.** 21,515 English messages of 3–25 words with all of ca, es, fr, sk
present and not copied. Near-duplicates (word 1–2-gram TF-IDF cosine ≥ 0.6, linked transitively) form
16,989 groups. Test 600 and dev 300 messages, one per group, whole group removed from training:
20,355 training messages. No English test message appears in training under any language.
The bracketed English titles are stripped from Catalan in the clean version.

## 6. Evidence already measured (pilots, 23 December 2026)

**Noise audit**, 21,663 messages of 3–25 words:

| Check | Catalan | Spanish | French | Slovak |
|---|---|---|---|---|
| Copied English | 57 | 62 | 62 | 58 |
| Numbers differ | 97 | 31 | 57 | 93 |
| Character-length ratio outside 0.4–2.5 | 104 | 77 | 21 | 8 |
| Placeholders differ | 5 | 1 | 1 | 3 |

A flag is a reason to look, not proof of an error. Separately, 5,011 of Catalan's 31,600 context-free
entries carry the English title prefix; Spanish, French and Slovak have none.

**Model 1.** Toy pairs in exact fractions: share of *the* given *la* is 1/2, then 7/11, then .896 after
round 5. On 20,000 real pairs, eight rounds took 74 s. These real shares are for a **Spanish word given
an English word**: bone → *hueso* .60, *huesos* .34; curve → *curva* .77; cannot → *no* .38, *posible*
.32, *es* .30. The page's formula is y given x with Spanish as source, so the build must rerun the table
in that direction and show both. The average log score separates true pairs from shifted pairs with area
under the ROC curve .995. Shifting is an easy, artificial fault: do not claim this for subtle errors.

**Metric probe.** Reference *Remove the selected bones from the active collection*. MiniLM cosine is a
stand-in, not COMET.

| Output | Meaning | BLEU | chrF | MiniLM |
|---|---|---|---|---|
| identical | same | 100 | 100 | 1.000 |
| *Delete the chosen bones from…* | same | 54.1 | 69.6 | .943 |
| *Take the selected bones out of…* | same | 0 | 74.2 | .949 |
| *From the active collection remove the selected bones* | same | 0 | 89.2 | .980 |
| *Remove the unselected bones…* | wrong | 59.5 | 93.1 | .964 |
| *Do not remove the selected bones…* | opposite | 63.9 | 95.4 | .984 |

The opposite instruction beats every paraphrase on all three scores. This is one constructed
example: it shows a blind spot exists, not how often it occurs. Sentence BLEU here is unsmoothed.

**Context ceiling.** 1,012 messages occur in more than one interface context, 2,503 uses. A translator
that sees only the message can match the human wording in at most 2,220 uses for Spanish (2,243 French, 2,219
Slovak). *New* is *Nueva* 20 times, *Nuevo* 15, *Nuevas* 1. Some differences are only inconsistent
wording, so the gap is not all caused by context. Formal and informal *you* are too rare to measure
(50 messages): §10 uses published evidence for that.

**Translation runs, single seed, Catalan → English.** Two-layer Transformer, width 160, one CPU thread.

| Arm | Status | Development chrF at 1,000 / 1,500 steps | Test (600) |
|---|---|---|---|
| 2,000 Catalan pairs | finished, 2,400 steps, 1,839 s | 27.8 / 31.2 | BLEU 8.6, chrF 33.7 |
| + 20,355 Spanish pairs | **stopped** after 1,500 to free memory | 29.1 / 36.1 | none |
| + 20,355 Slovak pairs, same English | **stopped** after 1,500 | 24.7 / 32.4 | none |
| Reverse model for back-translation | reached 1,500; back-translation arm **stopped** | – | none |

The mixtures repeated the Catalan pairs three times. At the last shared checkpoint Spanish was ahead
of Slovak, and Slovak slightly ahead of no parent. That is one seed at an unfinished point on development
data: a reason to run the experiment, **not a result to publish**.

**What the finished run warns.** The 2,000-pair translator is poor: it repeats words and drops half of the meaning. §3 needs a better
model, trained on all pairs of one language and on shorter messages. (The example that stood here was a catalogue sentence with a model output; removed in correction round 1.)

## 7. Practice (hint and solution in disclosures; new setups, none reachable in a lab)

1. **Model 1 by hand.** *vino tinto / red wine*, *vino blanco / white wine*: shares after two rounds.
   (wine from *vino* 3/5; red from *tinto* 4/7.) Then say what a third pair must contain to separate
   *tinto* from *blanco* faster.
2. **Classify six pairs** as clean, free translation, copied source, extra text, misaligned or damaged
   number, and say which to repair rather than delete.
3. **BLEU-2 and chrF by hand** on a new five-word pair with a repeated word and a short output.
   Tempting error: counting the repeat twice; averaging sentence scores.
4. **Length exponent.** Log probabilities −4.2 (5 tokens) and −5.0 (8 tokens), score divided by
   length^α: find where the winner changes (α ≈ 0.371), and say why it must be chosen on development data.
5. **Find the leak.** A many-to-one experiment is split separately for each source language.
6. **Read a paired bootstrap report** in which the interval crosses zero, and a second in which it does
   not but each system was trained once. What may be claimed?
7. **Choose the direction.** English→Catalan with few pairs, much Catalan text and much English text:
   which text to back-translate, with which model, and what control to add.
8. **Build a contrastive test** for formal and informal *you* across two sentences; explain why corpus
   BLEU would hardly move.
9. **Open task.** Plan a system for a new low-resource pair: data audit, split, baselines, parent
   choice with a distant control, metric, native-speaker check, stopping rule. Marking criteria given.

Leak rule for the build: scan every answer and setup phrase against text, captions, programme output and
all states of labs A–D. Lab C accepts free text, so practice 3 must ask for steps, not only a score.

## 8. Terms and symbols introduced

Parallel corpus (bitext); sentence alignment; word alignment; NULL word; Model 1; translation share
t(y|x) (one target word given one source word); monolingual text; reference; output (called
"hypothesis" in the literature, named once); n-gram precision pₙ; clipping; brevity penalty BP; BLEU;
chrF, chrP, chrR, β (recall weight); COMET; quality estimation (no reference); length ratio; length
exponent α (as in the seq2seq lesson, with the denominator stated each time); paired bootstrap;
back-translation; synthetic pair; parent and child model; many-to-one; target-language tag; zero-shot
translation; register (formal or informal); contrastive test.
Clash to avoid: α is an attention weight in the attention lesson, so attention weights are not given a
symbol here; β here is only the chrF weight.

## 9. Bridges

**Opening.** The seq2seq lesson trained one model to inflect English verbs, where each input had one
right answer. A message for a program used in many countries has several right answers, in languages
that order and split ideas differently. How do we learn, choose and judge a translation?
**Endings (named, with what each adds, never by position).** "Multilingual & Cross-Lingual NLP"
(planned): one encoder that carries a *task* across languages. "Text Summarization" (planned): the same
encoder–decoder with a much shorter output, where faithfulness is the hard part. "Decoding Strategies":
other ways to choose an output. "Transfer Learning & Fine-Tuning": what to freeze and how to verify it.
**Links others should gain.** Seq2seq §5 and §9 → this §4 and §5; attention §7 → this §2; vocabulary
design → this §9; Gaussian mixtures → this §2 (EM on words).

## 10. Claim ledger (all read 23 December 2026)

"Read" = text of the cited part; "abstract" = abstract page only.

| Claim | Source and place | Read | Note |
|---|---|---|---|
| Canonical chapter: divergences, encoder–decoder, decoding, low-resource, evaluation, bias | Jurafsky & Martin, *SLP3* ch. 13, web.stanford.edu/~jurafsky/slp3/13.pdf | read, §§13.2–13.8 in part | The current chapter has **no word-alignment section** and leads with chrF, then BLEU. We add Model 1 because the brief asks and because it explains alignment |
| Alignment as connections; empty cept e₀; Model 1 makes every connection equally likely, so word order has no effect; Model 1 log-likelihood is concave | Brown et al. 1993, aclanthology.org/J93-2003 | read in part | Model 2 onward add position and fertility. Say "no local maximum that is not global"; the maximiser need not be unique |
| Untranslated target copies are the most harmful noise studied: neural 27.2 → 17.6 BLEU at 5% (−9.6), → 3.2 at 100%; they learn to copy | Khayrallah & Koehn 2018, W18-2709, Table | read | Abstract's −9.9 and +1.2 concern raw crawl. German–English, 2018 recurrent model |
| Attention is trained for prediction and can differ from alignment; wide beams can lower quality | Koehn & Knowles 2017, W17-3204, §§3.5–3.6 | read | 2017 recurrent systems |
| Beam 10 misses the model's best output for 73.6% of sentences; the best is the empty string for 51.8% | Stahlberg & Byrne 2019, D19-1331, Table 1 and §3 | read | Transformer, WMT news. So search errors hide a model error |
| BLEU definition | Papineni et al. 2002, P02-1040 | read | Clipping, corpus sums, closest reference length |
| Tokenisation and similar choices move BLEU by up to 1.8 between common settings; report a signature | Post 2018, W18-6319 | read | |
| chrF formula; precisions and recalls averaged over n; space excluded in the reported setting | Popović 2015, W15-3049 | read | Paper tested β = 1 and 3. sacreBLEU's default is β = 2, order 6 |
| COMET: XLM-R encoder, pooled vectors, products and absolute differences, regression with MSE to DA, HTER or MQM | Rei et al. 2020, 2020.emnlp-main.213, §2 | read | The raw source vector is left out of the concatenation |
| Pairwise agreement with humans over 3,344 system pairs: COMET 83.4%, chrF 75.6%, BLEU 74.6%; use a pretrained metric, a string metric as second, and a paired test | Kocmi et al. 2021, 2021.wmt-1.57, Table 2 | read | Pretrained metrics need language support |
| COMET is not sensitive enough to numbers and names | Amrhein & Sennrich 2022, 2022.aacl-main.83 | abstract | A specific COMET model, en–de |
| Paired bootstrap for corpus BLEU | Koehn 2004, W04-3250, §§5–7 | read | Resamples test sentences only |
| Expert error annotation in document context changed the WMT 2020 ranking | Freitag et al. 2021, 2021.tacl-1.87 | abstract | |
| Back-translation: synthetic source, human target; beats blank source | Sennrich et al. 2016, P16-1009, §3 | read | English→German +2.8 to +3.7 BLEU; Turkish→English +2.1 to +3.4 |
| Sampling beats beam for large settings; **the opposite with 80K pairs** | Edunov et al. 2018, D18-1045, §§5.1, 5.3 | read | So our small setting uses greedy output |
| Target tag; many-to-one needs none; zero-shot | Johnson et al. 2017, arXiv 1611.04558, §§3–4 | read | Many-to-one gains were small: +0.05 to +1.27 BLEU |
| Parent→child transfer +5.6 BLEU on average; Spanish child: no parent 16.4, French 31.0, German 29.8 | Zoph et al. 2016, D16-1163, Table 5 | read | **Most of that gain did not need the closer parent.** This motivates our distant-parent control |
| 200 languages; 44% relative BLEU gain over earlier work | NLLB Team 2022, arXiv 2207.04672 | abstract | Relative, not points |
| Up to 103 languages in one model, useful for low-resource pairs | Aharoni et al. 2019, N19-1388 | abstract | |
| Four commercial and two academic systems made gender-biased errors in all eight tested target languages | Stanovsky et al. 2019, P19-1164 | read in part | 2019 systems; do not name current ones |
| Of sentence pairs judged in context, 82% were good, 11% had a sentence bad by itself, and 7% were good alone but wrong together. Of the last group, 37% were deixis, 29% ellipsis, 14% lexical cohesion; formal/informal *you* made up 67% of the deixis cases; BLEU did not register the improvement in consistency | Voita et al. 2019, P19-1116, §2, Tables 1–3, 6 | read | English→Russian subtitles, consecutive sentences judged by annotators |
| Formality control from few contrastive examples, 82% in domain, 73% out | Nădejde et al. 2022, arXiv 2205.04022 | abstract | |
| WMT25 general task: 30 pairs, 60 systems (24 of them language models or online services), document-level sources, human ESA or MQM | Kocmi et al. 2025, 2025.wmt-1.22 | abstract | For the dated "current practice" paragraph. No ranking quoted |
| WMT25 evaluation task: reference-based baselines beat language models per segment, language models strong per system; language robustness open | 2025.wmt-1.24 | abstract | |
| sacreBLEU 2 options and signature; COMET commands; Transformers `length_penalty`: exponent on length, positive favours longer output | GitHub mjpost/sacrebleu; unbabel.github.io/COMET; huggingface.co/docs/transformers v5.27 | read | Installed Transformers is 5.5; recheck against it in stage 2 |

**Disagreements recorded.** SLP3 calls chrF "simple, robust"; WMT25 organisers warn that chrF++
agrees poorly with people (arXiv 2508.14909). Both are given: fine as a second score, not a verdict.
SLP3 calls BLEU "purely precision-based"; the brevity penalty is why that alone would not work.

**Further learning (to annotate in stage 2, after opening each):** SLP3 chapter 13; Brown et al. for
the original argument; the sacreBLEU README; Voita's NLP course page on seq2seq (not yet read).

## 11. Coverage decisions

Core: every ladder row. Deeper: Model 1 convergence, search error, bootstrap assumptions, blank-source
control. Left out with a reason: Models 2–5 and phrase tables (history, one sentence); minimum Bayes risk
decoding (belongs in "Decoding Strategies"; one-sentence link); TER, METEOR (named only);
unsupervised translation (no owner in the module; one sentence).

Harm and consent: the lesson handles no personal data once headers are removed. §10 says plainly that a
fluent wrong translation can hurt someone in medical, legal or police settings, that a masculine default
is a claim the source never made, and that speakers of a low-resource language should judge its output.

## 12. Stage 2 experiment plan and open items

Each arm and seed is a separate `heavy.sh` call of at most 10 minutes, one at a time, saving its scores
and outputs. All arms share steps, seeds, batch budget, vocabulary, development set and test set.
Messages are cut to at most 10 English words for every arm (22,041 training pairs with Spanish;
1,667 Catalan; 244 development; 504 test).

| Question | Arms | Decides |
|---|---|---|
| Is a readable translator possible? | Spanish → English, all pairs | §3, lab B |
| Does a parent help, and does relatedness matter? | Catalan alone; + Spanish; + Slovak | §9 |
| Does back-translation add more than extra English? | Catalan alone; + back-translated; + blank source; + real pairs | §8 |
| Width and length | the §3 model at beams 1, 4, 32 and several exponents | §4, lab B |

Three seeds before any ordering is stated. Total cost is far over 30 minutes for the full set, so the order
above is the priority order; if time runs out, §8 teaches the method with published results and no
local ranking. **Fallbacks, fixed now:** if back-translation loses, show it and connect it to
Edunov's 80K result; if Slovak equals Spanish, say relatedness did not matter here; if no empty candidate wins,
report that and cite Stahlberg & Byrne; if §3's outputs stay unreadable, shorten messages further before
enlarging the model.

**Hypotheses, not findings:** everything in the table above. The lesson text must be written after the runs.

Open for the reviewer: (1) the GPL extract; (2) whether ten sections fit one lesson, since §§5 and 6
could merge; (3) lab D may be unnecessary if the paired-row drawing suffices; (4) seeds against queue time.

## 13. Blueprint (drafted here; the catalogue has none)

- **summary:** Learn translation from paired sentences, choose an output, judge it honestly, and
  extend it to a language with few pairs.
- **outcomes:** the nine in §1. **prerequisites:** the three in §1. **sequence:** the ladder in §2.
- **visual:** type: word-alignment grid with stepped counting; question: how do shared words settle
  which words match?; interaction: step the rounds, include or leave out pairs.
- **practice:** task: plan and defend a system for a new low-resource pair; success: grouped split,
  controls, right synthetic side, paired comparison, named blind spots.
- **misconceptions:** the nine in §2. **sources:** ledger in §10.
- **depth:** intermediate; full hand trace, scratch code, library route, limits.
- **reviewFocus:** Model 1 arithmetic and direction; BLEU and chrF definitions; no leakage across
  languages; no causal claim without its control; MiniLM never presented as COMET; licence.
