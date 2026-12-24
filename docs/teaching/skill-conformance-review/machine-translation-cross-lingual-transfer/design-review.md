# Machine Translation & Cross-Lingual Transfer: design review record

## Design review (23 December 2026)

Independent reviewer; the author's files were not edited. **Verdict: CHANGES REQUIRED.** The ladder, the hand-traced alignment and the refusal to publish half-finished runs are strong. The data rights, the experiment plan and the metric sections must change before building.

**Opened by the reviewer:** the section list of Jurafsky and Martin ch. 13 (it has sentence alignment but no word alignment, as the author says); the anthology page of the WMT26 general-task findings. **Read:** `data.py`, `mt.py`, `pilot.py`, `pilot2.py`, `arm.py`, `beam.py`, `ibm1.py`, `probe.py`, `ctx2.py`, all run logs. **Found in the author's saved papers:** the Zoph, Khayrallah, Stahlberg, Johnson, Kocmi 2021, Sennrich, Voita and Post figures. **Run:** `prac.py` (all fractions and α = 0.371 are right) and `mt_chk.py` in the scratchpad's `nlpcv-rev` folder. **Checked by hand:** BLEU for *Do not remove…* and *Remove the unselected…*. **Not checked:** the noise audit, Model 1 on real data, the MiniLM column and the context counts were read in code, not rerun. No translator was trained by the reviewer.

### Points decided

1. **Interface text is a sound corpus, with its limits stated.** Its great strength is the same English message in several languages, all translated by people. That allows a fair test of one parent language against another, which most corpora do not. Its limits belong beside the first table:
   - Fragments and commands. My count: 20.5% of test messages have three words, and 18% are too short to contain any four-word sequence. Training messages most often begin with *Use*, *The*, *Show*, *Add*, *No*, *Select*.
   - One domain, little connected text, few people or pronouns, almost no dialogue.
   - Everything was written in English first. For Catalan → English, the "source" is itself a translation, so scores can flatter the system.
   - One reference each. Results rank systems on this data only.
2. **Transfer is measured here; back-translation is sourced.** See item 3.
3. **BLEU and chrF merge** into section 5, "Count the shared pieces". They are one idea with two units. Section 6 becomes "What the counts miss": the edit table and COMET. The total stays at ten sections, better balanced.
4. **Lab D goes.** The paired-row drawing, plus one still histogram of resampled differences, answers its question. Labs A, B and C stay.
5. **Order.** Approved, with that merge. Alignment before the neural model is right although the current textbook drops it: it shows what "learning from sentence pairs" means with arithmetic a reader can do.

### REQUIRED

1. **Blender rights (coordinator's decision).** Ship no extract of the translation files, and no `data-provenance.md` extract. The page shows no catalogue sentence, so replace every one used as an example, including the opening's four-language message and *Selecciona només les cares…*. Counts, scores, and single-word probabilities are allowed. Also:
   - no saved model outputs or n-best lists for catalogue messages, since they closely follow the text. Lab B's candidates come from author-written messages passed through the trained model;
   - no trained weights;
   - the opening's Slovak and Catalan lines are now the author's. Have each checked by a second source or a speaker, or use only languages the author can verify, and say who wrote them.
2. **The lesson must work without Blender.**
   - Ship a small author-written sample, about 40 to 60 English–Spanish pairs, with a few marked faults planted for the audit. `prepare_data.py`, `align.py` and `metrics.py` run on it by default.
   - `--blender <folder>` switches to the reader's own copy. If it is missing, print what was looked for, that Blender is optional, how to give the folder, and that the sample is being used instead.
   - `translate.py` and `low_resource.py` cannot learn from 60 pairs. Without Blender they must say so and point to the saved scores, not train a useless model.
   - State the version measured (4.5). Another version gives other counts.
3. **The experiment set.** Keep two experiments:
   - **One readable model for sections 3 and 4:** Spanish → English, all 17,040 messages of at most 10 words, saved and resumed across slots. One seed is enough, because it illustrates and ranks nothing. Beam widths 1, 4 and 32 and the length exponents are decoded from it, with the exponent chosen on development data.
   - **One transfer experiment for section 9:** four arms, three seeds, twelve runs of at most 10 minutes.

     | Arm | Tests |
     | --- | --- |
     | Catalan alone (1,667 pairs) | the baseline |
     | + Spanish | a close parent (shares 16% of word forms with Catalan on the test messages) |
     | + Slovak, same English | a distant parent (2%) |
     | + blank source, same English | whether the gain is only from reading more English |

     The current plan omits the last arm from the transfer comparison. Without it, "transfer helped" could mean "15,000 more English sentences helped". If time runs short, drop Slovak, not the blank arm, and make no claim about relatedness.
   - **Rules fixed before running:** chrF is the main score, BLEU is reported beside it; same steps, seeds and vocabulary; best checkpoint by development chrF; differences paired and resampled over seeds and over the 504 test messages. State an ordering only when the interval excludes zero. Otherwise write "no difference found".
   - Call it joint training (many-to-one), not parent-to-child fine-tuning, which is what Zoph et al. did.
4. **Back-translation: teach it by mechanism, and cite the effect.** Drop its local arms. The reverse model reached only 34 chrF, so a loss would say more about that model than about the method. Use the drawing, one author-written example, and three findings: Sennrich's gain over a blank source; Edunov's reversal at 80,000 pairs, where beam output beat sampling; and that quality of the reverse model matters, if a source read by the author says so.
5. **BLEU 8.6 may appear, as a warning.** Say "2,000 pairs were not enough", show an output only for an author-written message, and do not compare 8.6 with published scores. If the all-pairs model is still unreadable, say so and shorten the messages further.
6. **"Do not remove".** The arithmetic holds: 63.9 on BLEU, above every paraphrase. Head the table "Constructed edits: these show that a blind spot exists, not how often it matters". The script tried eight edits and the record shows six: show all eight or say how six were chosen. Note that BLEU 0 comes from having no four-word match and no smoothing on one sentence, which is why BLEU is added up over a corpus. State that matching is case-sensitive.
7. **Model 1 direction.** The toy uses t(y|x), English given Spanish. The real run is Spanish given English. Rerun it in the page's direction, as the author plans, and use one direction throughout. Separating true pairs from pairs shifted by one row (.995) is an easy test: call it that.
8. **Current practice must be current.** WMT25 is no longer the latest. The WMT26 findings appeared in October 2026 (aclanthology.org/2026.wmt-main.48): 23 language pairs and 46 systems, 16 of them language models or commercial services. That is from its abstract page only. Open the paper, then write the dated paragraph on what language models changed in translation: document-level input, instructions about tone and terms, and human evaluation as the standard. State that none was run here.
9. **Abstract-only sources** (Amrhein, Freitag, NLLB, Aharoni, Nădejde, both WMT25 papers) may carry only what the abstract says. Read Voita's course page before listing it.
10. **Terms.** Added to nlpcv-terms.md. Say at first use that t(y|x) is a probability and not a time or threshold.

### Who teaches what

| Idea | Owner |
| --- | --- |
| ROUGE; a score cannot see whether a summary is true | Text Summarization |
| BLEU, chrF, COMET; a score punishes a valid rewording and can reward a reversed meaning | this lesson |
| Paired resampling for a corpus score | this lesson, linking Hypothesis Testing & Confidence Intervals |
| One model translating many languages into one; language tags; zero-shot **translation** | this lesson |
| One encoder carrying a **task** across languages (mBERT, XLM-R); zero-shot classification; language imbalance; scores per language | Multilingual & Cross-Lingual NLP |
| Joint subword vocabulary | one sentence here; the published vocabulary lessons own it |

### Checked and sound

- No test message's English appears in training, and near-duplicates are grouped before splitting.
- The planned status given to Reference-Free vs Reference-Based Evaluation is right.
- Zoph et al.'s table does show most of the gain without the closest parent.
- The context ceiling is a good closing idea: counts may be shown, and single words such as *Nueva* and *Nuevo* are fine.

### Suggestions

- Eight practice tasks are enough: 6 and 9 can absorb 5.
- In the transfer table, give each arm's number of English words beside its score.
