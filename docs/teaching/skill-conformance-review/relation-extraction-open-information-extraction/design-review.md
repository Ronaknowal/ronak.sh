# Relation Extraction & Open Information Extraction: design review record

## Design review (24 December 2026)

Verdict: **CHANGES REQUIRED** (14 items). The ladder, the running note, the overlap table, the plain account of what the pilots do not show, and the order "by relation, then total" are good. The main fault: several planned results follow from the settings of the generated worlds, and one of them would look like a finding against a published method.

**Opened.** research.md in full; the pilot scripts and both saved outputs; Text Classification's opening and its sentences about this lesson; Syntactic Parsing's hand-over sentence. In the author's saved paper texts, at the cited numbers only: Peng 2020, Zhou & Chen, Gao 2021, Riedel 2010, Hoffmann 2011, PURE, BenchIE, the DocRED table of 2607.24312, SLP3 chapter 21.

**Run (processor, seconds, no model and no lesson wording).** (1) A simulation of the designed worlds for the two person-city relations, counting which label each kind of sentence gets under the three label rules. (2) A perfect reader scored on distant test labels. (3) The spread of F1 for the planned test sizes. (4) Precision at three shares of "none".

**Not checked.** The 410 patterns, 36 notes and the country list (not written); the other cited papers and any PDF against its extracted text; AG News rows (I read none); whether an encoder behaves as the label shares suggest.

### What the worlds decide before any model runs

Share of sentences that carry the label r, by what the sentence says:

| World and rule | sentence states r | companion of r (says something else) |
|---|---:|---:|
| companions as designed, distant | .71 | .45 |
| same, unrelated pairs use companions 1 time in 20 | .70 | .55 |
| same, 1 time in 4 | .70 | .30 |
| scattered, distant | .70 | .08 |
| companions, best sentence kept by a perfect ranking | .57 | .15 |
| companions, one random sentence kept | .49 | .25 |

A learner that hides the names can do no better than these shares. So whether companions are mistaken for r depends on one setting of ours, how often unrelated pairs use them, and on the cut-off. A second effect is hidden in the at-least-once rule: a listed pair keeps one sentence, but all sentences of unlisted true pairs stay as "none". Sentences that do state r therefore carry the label less often (.57 instead of .71), even with perfect ranking. Lower recall is partly made by the rule.

A perfect reader scored on distant test labels gets precision .71, recall .57, F1 .63. The list probability .7 fixes that precision. H5's expected direction is arithmetic for any good reader.

### REQUIRED

1. **Label every number in sections 5 and 6 as one of three kinds.** *Set by us:* wrong share, missed share, precision of a perfect reader on the distant test. *Follows from the settings:* the table above. *Measured:* D3's shares; what a learner does on unseen wordings. Print the label-share table beside H3, H4 and H5, and compute it in P3 for all relations.

2. **Turn "companions or scattered" into a dial.** Run the frozen and words arms at three rates for unrelated pairs (1 in 20, 1 in 10, 1 in 4) besides the scattered world. Say: "these mistakes hurt when they pile up on one wording". Do not say which case is real; Riedel gives a reason, not a rate. The scattered world and the random-keep control do not settle the matter alone: they are two more settings.

3. **Repair the at-least-once arm before judging it.** Add a variant in which a listed pair's kept sentence has the weight of all the sentences dropped. Print the label shares of both. Whatever comes out, write "our simplified rule in our worlds". Do not name it as a result about Riedel's or Lin's systems. Quote Gao for the published result.

4. **Have the 150 test patterns written by somebody else.** A separate agent writes them from the relation list and the guide only. It sees no train or dev pattern, no pilot script and no design. They replace the author's 150; nothing is added. The author then labels them blind, and disagreements are counted and settled. I should not write them, because I have read the pilot wordings. A pattern that shares a run of three words with training is marked "familiar" and reported apart, not removed. The coordinator has to start that agent. The page says that both writers are language models: this guards against one writer's memory of the training list, not against a shared style.

5. **Test on contradictions.** In "pair seen, wording unseen", give each seen pair both a sentence that agrees with its known fact and one that states something else. Report the two apart. Only the second can show that the model answers from the names. Use the same 150 patterns in the unseen-pair and seen-pair cells, with the same count of each relation and of none, so that the cells differ in one thing. Define "unseen": new names, or known names in a new pair.

6. **Say that H2 is built in.** Names are drawn independently of relations, so names cannot help on new pairs, and they must help on seen pairs whose fact never changes. Our run shows only whether this encoder uses the opening. The claim about real data rests on Peng (names only .466, sentence only .570, both .683).

7. **Fourteen trainings become eight at most.** Two for the learning rate, three with right labels and names shown, three with distant labels and names shown. The fine-tuned names-hidden arm and the fine-tuned at-least-once arm go; both are answered by frozen marker vectors in all worlds. For the fine-tuned models, ask the names question without training: replace the names at test time, and use item 5.

8. **Giveaways: more quantities, and a threshold the data can carry.** Add: words between the names, distance to the start and end, which type comes first, number of other names, commas, character length; and one logistic model on all of them together. Balance slot order in the none patterns too: a third of the relation patterns put the second name first, so a third of none must. "Not more than 5 points above types on dev" cannot be read from 52 patterns. Judge on train plus dev, 260 patterns, cross-validated with whole patterns left out. Types-only and names-only get the same dev-chosen cut-off as the other arms.

9. **State the unit and the reach of the test.** Each test pattern counts once: fill it with several name pairs and average. With 70 relation and 80 none patterns, pooled F1 of one arm has a 95% half-width of about 7 points. One relation has ten patterns: a true F1 near .82 can come out anywhere from .59 to .95. Give results by relation as counts (8 of 10 found, 1 wrong), without ranking relations. Ten generated worlds share the same wordings, so their dots show the draw, not new language; say so.

10. **Explain the score as published scores use it.** none is the absence of a predicted fact: a right none earns nothing, a wrong relation counts as one false and one missed. Pool over the seven relations (micro) and give the macro beside it, naming the number of relations. One cut-off per arm, chosen for pooled dev F1, serves all seven. Add that precision depends on how much is none: with recall .75 and one false alarm per ten none, precision is .87 at our 53% none, .65 at 80% (TACRED's share) and .19 at 97% (DocRED's). Before writing "as for TACRED" or "as in SemEval", open the scorer or task paper; neither is in the ledger.

11. **Sections: nine become eight.** Move "two scores for the same predictions" and one worked round of keeping the best into section 5. The rest of section 6 is a marked branch at its end, with the label-share table and the frozen results. The short route is then 1, 2, 3, 4, 5, the core of 7 and the first half of 8: without 8 the route has no open extraction, which is half the title. Check that every core practice needs only those parts; practice 5 becomes a deeper one if the worked round stays in the branch.

12. **News sample (D3).** Row number, pair index and our two labels may be shipped; no text, no offsets, no matched words. Name the dataset version, so that a reader who has it can look. Three corrections. (a) The sample is capped at eight per country: the shares describe the capped sample. Print the uncapped share weighted by country, and get the interval by resampling countries, not Wilson. (b) "capital_of" is wrong for almost every sentence because news seldom states it, and located_in depends on our rule for "CITY, Country". Print located_in with and without the 1,391-type dateline form. (c) Call it "one model's marking, done twice", never "measured noise of real data".

13. **Notes (D4, P5, P6).** Say what happens to a fact whose names stand in different sentences: our encoder saw single sentences only, so either the notes contain none or they are a fourth reason for loss. State the map from the tagger's PER, ORG, LOC to person, company, city, and what becomes of a place that is no city. For open triples add one tree with a wrong attachment, by hand, and show the wrong triple it gives. Right trees elsewhere are enough. The 24 trees and accepted forms get a second blind pass.

14. **Sources.** Do not use before reading: Dietterich 1997, Hearst 1992, Zeng 2015, Surdeanu 2012, OIE2016, TACREV, Re-TACRED. Zhou & Chen's tables quote the last two; leave those columns out or read the papers. Needed for item 10: the TACRED paper or its scorer, and SemEval-2010 Task 8. Read before use because only parts were read: Lin (results), 2607.24312 (its setup for the .298). ReVerb figure 1 against the PDF. If "multiple-instance learning" is explained by its history, Dietterich must be read; one plain sentence without a date needs no source.

### Answers to the seven questions

1. **News marking.** Acceptable as a demonstration on one list, not as a noise rate (item 12). Row numbers with labels are allowed.
2. **Worlds.** Not fair as planned; fair with items 1 to 3. The direction of H5 and part of H4 are arithmetic.
3. **Trainings.** Yes, the names-hidden arm drops to frozen vectors, and so does at-least-once: eight runs.
4. **Joint extraction.** Enough. One worked choice, one published comparison (72.6 with right names, 64.2 with predicted ones, and separate encoders ahead of one shared by .4 on relations). The page says that no joint model was trained.
5. **Open triples on right trees.** Enough, plus one wrong tree by hand (item 13).
6. **One writer.** Not enough. Another agent writes the test patterns (item 4). It is worth its price: 150 short patterns, no computing time, and every total on the page rests on them.
7. **Two scores in section 5.** Yes (item 11).

### Scope, story and overlap

- One lesson: every part answers "what does this text state, and how sure are we?" After item 11 the load is right. Data Annotation, Structured Output, Clustering of names (Entity Linking) and graphs stay links, as planned.
- The running note is word for word Text Classification's. That lesson's page promises "she left one company for another", which section 1 delivers. "Invented" is planned; put it beside the first use. The guide must say why "left ... for a job at" states works_for although "possible" relations are none: decide it once and repeat it in the test guide.
- Entity Linking hands over (span, entry or NIL, cluster). This lesson does not need it and links nothing. No conflict.
- Syntactic Parsing's page promises paths through a tree here: section 2 does it.
- Text Classification's prerequisites are published today. Entity Linking and Information Extraction & Knowledge Graphs are planned: no links.

### Checked and sound

- 208, 52 and 150 patterns add up from the stated counts. Riedel's 38, 35 and 20%; Hoffmann's 18.3%; Gao's 53% of pairs; Peng's five values; PURE's 72.6 and 64.2; hidden 75.2 against typed 75.8; BenchIE's 0.24 and 0.03; .674 for the supervised system; SLP3's 106,264 and 80% stand in the texts.
- Four names give 12 ordered pairs. The missed-label mechanism and the correction for two facts on one pair are right.
- The pilots are described as they happened, including the failed script.

### Suggestions

- Lab B is the lesson's best tool: show the label share of each wording live in it.
- Practice 7 ("precision is only 40% on our distant test") is answered by section 5 after item 11. Turn it round: a high score on a distant test that hides copied mistakes.
- Pilot numbers (.73 against .25) come from 18 facts and are not for the page.
