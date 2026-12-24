# Syntactic Parsing & Coreference Resolution: design review record

## Design review (23 December 2026)

Independent reviewer; the author's files were not edited. **Verdict: CHANGES REQUIRED.** One ambiguous sentence carried through four methods is an excellent spine, and every worked number I checked holds. The test data has two faults, one in each half of the lesson.

**Opened:** Universal Dependencies pages for `obl`, `obl:unmarked`, `obl:tmod`, `advmod`, the syntax overview and English; the headings of Jurafsky and Martin ch. 20 (same order as sections 2, 4, 5, 6); abstract pages of two 2026 papers. **Read:** all trial code and logs except `train.py`, `coref.py`, `edit.py` and `fin.py`. **Run:** `worked.py`, `prac.py`, and my `par_chk.py` and `cor_chk.py` in the scratchpad's `nlpcv-rev` folder. **Not checked:** no model was retrained; the author's paper quotations were not re-read; SLP3 ch. 19 and 24 were not reopened.

### Points decided

1. **One lesson, two parts, eleven sections.** Do not split it. Merge sections 6 and 7 ("Score a parser, then train two"). Title the halves "Inside one sentence" and "Across sentences".
   - **Core path for a beginner:** 1 two meanings → 2 two drawings → 4 stack and buffer → 5 score every arc, up to the loop and the answer → 6 UAS and LAS, with short training results → 8 mentions and clusters → 9 pair and ranking → 10 what goes wrong → 11 beside language models.
   - **Marked deeper branches:** all of section 3 (grammar, chart, span scores, Lab A); contraction step by step; the biaffine calculation; labelled bracket F1; the span funnel and pruning.
   - The core must stand without them. In section 5 say "a small network scores each pair of words". Outcomes 2 and 5 become deeper outcomes.
2. **Conventions confirmed and recorded:** arrows run from head to dependent; s(h, d) is head first; score tables have heads as rows and dependents as columns, so each column chooses one head. UD's own notation, label(head, dependent), and SLP3 agree on direction.
3. **Coreference teaches mechanisms.** The generated scores cannot rank the models, and a small set by the same author could not either. Cite published comparisons for ranking.
4. **Hand-off to Entity Linking.** No gap if both sides keep to this: this lesson defines clusters and shows one wrong link merging two people. Entity Linking teaches MUC, B-cubed and CEAF, their average, and clustering over long documents. Wherever a published F1 appears here (67.2; 80.5 to 81.7), say it is the average of three cluster scores taught there "(planned)".

### The 24 hand-labelled trees

All have one root, and 21 raise no objection. Three need work:

| Sentence | Problem | Change |
| --- | --- | --- |
| He fixed the chair with the broken leg | **Wrong.** *with*, *the* and *broken* point to word 9; the sentence has eight words | Head 8 for all three |
| I saw a film **yesterday** that surprised me; A storm hit the coast **today** | Labelled `advmod`. English UD labels bare time nominals `obl:unmarked` (*last night*), and its EWT treebank treats *tonight* as a noun. No page I found names *yesterday* or *today*, so this is by analogy | `obl:unmarked` here and in the generator's TIME words; *again* stays `advmod` |

Also: *wrote a long letter to the mayor* has two fair readings (`obl` of *wrote*, `nmod` of *letter*). Replace it, or a correct parser is marked wrong. State that full stops are left out although UD labels them. Heads change only for the first row, so earlier hand-written scores move by at most 3 of 162 words.

### REQUIRED

1. **Fix those trees**, and make the loader refuse any head outside 0…n, any loop and any second root.
2. **Coreference stories: some pronouns have no right answer.** Section 7 says every pronoun has one. It does not hold. Pronouns are drawn at random, and nothing tells the reader which person is *she*. "A student put a cake in a locker. A pilot was watching. She sat down." In the 300 test stories, 40 of 127 *she*/*he* mentions come when two people are present and nothing earlier links that pronoun to either. That touches 38 stories. Every coreference score in section 8 is affected. The generator must introduce evidence first, or use the description whenever two people are present. Test this by rule, not by eye.
3. **The attachment shortcut.** I confirm it on 20,000 generated sentences: the last noun alone predicts attachment 100% of the time; the verb or the object alone 51%. The new generator must guarantee:
   - every last noun in the test appears in training with **both** attachments, about equally often, and so does every verb and every object;
   - the answer depends on verb and last noun together: *scrubbed the painter with a brush* (tool) against *photographed the painter with a brush* (feature);
   - test pairs of verb and last noun are **unseen**. Holding out only triples is not enough, because a table of verb–noun pairs would then answer them;
   - verbs come in groups that behave alike, so an unseen pair can be worked out.

   **Baselines that prove it:** last noun alone, verb alone, object alone and distance alone must each be near the majority rate. A verb–noun lookup must be near that rate on unseen pairs. Print all five in the programme. If any succeeds, the test does not count.
4. **Smallest set of runs.** The 300-sentence parser took 44 seconds in all, so this fits in two queue slots:

   | Run | Seeds | May support |
   | --- | --- | --- |
   | Biaffine and transition parser, small LSTM, 300 sentences | 3 each | Both learn from trees; overall score against attachment score. **No ranking of the two families** |
   | Mention-pair and ranking, frozen vectors, repaired stories | 3 each | Beating or not beating the simple rule; real error examples |

   Train both parsers until the development score stops rising, within the same limit. Cut the 600-sentence runs, BERT input to the parser, and trained span ranking. Nothing here could test them well.
   **From papers instead:** parser families and accuracy (Dozat & Manning); gains from pretrained encoders (Kitaev & Klein); span ranking (Lee et al.); encoder against design (Porada et al.).
5. **The main result is attachment, not UAS.** 97.1 UAS beside 213 of 302 attachments, with 202 for a distance rule, is the lesson in one row. Repeat it on the new data, and report whatever appears.
6. **Coreference scoring.** Report first mentions and later mentions separately. "Always new" gets 55.6% because over half the mentions are first ones. Put the simple rule in every table. The 10 hand-written stories supply examples, not percentages.
7. **Pronoun swap check.** Lead with the decisions: all 32 links were made, so no answer changed. Run it over the three seeds on repaired stories. Describe it as a method. If the direction varies by seed, say so and show no occupation ranking.
8. **Language models, dated.** Keep Tian 2024 (few-shot prompting far behind) and Matsuda 2025 (fine-tuning level or ahead), each tied to its models. Add, reading each paper before going beyond its abstract:
   - Li & Peng, ACL, July 2026 (2026.acl-long.803): adding UD information raised average accuracy on one cross-lingual paraphrase task by 2.5 to 8.2 points. One task, not a general need for parsers.
   - CRAC 2026 shared-task findings (arXiv 2605.21369): ten systems, four built on language models; traditional systems still led. This updates the 2024 coreference comparison.
9. **Say where correct trees come from.** Add two sentences on treebanks to section 2: people label sentences by a written guide, and choices in that guide change the "right" answer. The table above is a ready example.
10. **Abstract-only sources** (Kitaev & Klein; Zhao; Rudinger; Hewitt & Manning) carry only what the abstract says. Recheck which datasets Dozat & Manning score without punctuation, or drop it. Zmigrod's 1.80% was read through a converted copy: check it against the PDF.
11. **Terms.** Added to nlpcv-terms.md.

### Checked and sound

- Chart counts 1, 2, 5, 14, 42; both action sequences; tree counts to five words; the crossing example.
- The loop table: best tree 23, next 18. Practice 2, 3, 4 and 7. Practice 4's best tree, 22, is unique in the record; `prac.py` still holds an older table with a tie.
- Biaffine 6.5 against 5.5; the coreference probabilities.
- Published and planned labels for the linked lessons I looked up are right.

### Suggestions

- In the biaffine example, swapping head and dependent gives the same pair term (4.5). Other numbers would show that direction matters.
- Arc-eager (task 10) suits a marked stretch task.
