# Entity Linking & Coreference Resolution Pipelines: design review record

## Design review (24 December 2026)

Verdict: **CHANGES REQUIRED** (13 items). The subject, the section order, the scoring table and the honesty of the plan are sound. The main faults: two of the text scores as designed cannot tell the names of one document apart, the title's coreference is missing from everything the reader sees, and several measured results would follow from how the material is written.

**Opened.** The published Syntactic Parsing lesson (sections 7 to 9 and the ending) and its programme folder; GraphRAG's alias passages; the prerequisites of Embedding Models; the no-answer passages of Question Answering in the author's extract. SLP3 chapter 24 (August 2026 draft), Moosavi & Strube 2016, Hachey 2014, Bast 2023, Wu 2020, Zaporojets 2022 and TAC 2015 in the author's saved texts, at the cited numbers only. LELA, 2404.11061 and BookCoref as raw page text at the cited numbers. Through a page reader only: Supreme Court No. 20-297, Zhu 2023, GENRE's abstract. The Relation Extraction author's pilot programme (no design is filed yet).

**Run (processor, small).** (1) A cluster scorer written from the definitions, on every row of section 6 and on missing and invented mentions. (2) A simulation of paired intervals for 40 documents of six names from 16 families; no lesson text in it. (3) The name finder, the MiniLM encoder and the cross-encoder on the running document, which is dev, with three entry descriptions I wrote. (4) The arithmetic of a four-stage chain. The test documents do not exist yet, so nothing has read them.

**Not checked.** Any knowledge base entry or document (none is written); Bagga & Baldwin 1998; the papers beyond the passages named; the lower part of the court page; full overlap reading of Hybrid Search and Data Curation (searched only).

### REQUIRED

1. **Put the name into the text that is scored.** The two windows are "the sentence" and "the whole document". Neither says which name is asked about. Measured on the running document: with the whole document, all four names get identical scores (cosine .36 / .58 / .41 for Orrin, Orla, the firm), so the firm is sent to Orla. With the sentence, "Tasker & Daughters" and "Ned Tasker" get identical scores, because they share a sentence. Use "name. window" for every text arm, word overlap included. With "name. sentence" the cross-encoder got the three listed names right here. One document proves only that the input form matters. Add a test: two names in one document must not receive the same input.

2. **Show coreference, by hand, and say what is measured.** A title with "Coreference" needs a pronoun and a description tied to a name.
   - Add a pronoun to the running document ("She sold it in May" or similar) and carry the link from Orla to it on the page, with the wrong version beside it: one wrong group gives a pronoun's sentence to another person.
   - Give the eight scoring mentions words: {Orla Tasker, she, Tasker, the captain}, {Tasker & Daughters, the yard, it}, {Ned Tasker}. The table then scores real coreference clusters, and no number changes.
   - State once, before the first result, that the programmes group names only.
   - Do not run Syntactic Parsing's scorer (see answer 1).

3. **The short route must contain grouping.** Section 6 scores groupings, section 7 switches G, and the route skips section 5, where groups are introduced. Put the core of 5 on the route; only the long-document part is a deeper branch.

4. **Keep the long-document part and give it a worked case.** Syntactic Parsing's page promises that this lesson explains "how to handle long documents". One hand case is enough: two windows with an overlap, a cluster in each, joined through a shared mention, and one join that fails because no mention is shared. Correct the BookCoref claim: for its Maverick system trained on their data, 61.0 on whole books against 82.2 on split books, but **73.4 when the whole-book output is scored in windows**. So a good part of the fall comes from the length being scored. "Far below the same system in windows" alone misleads.

5. **State what the mix decides, and keep it out of the conclusions.** Two of the four clue classes (paraphrase without a shared word; shared word with the wrong entry) are written so that word overlap must fail. Half the listed short names are written against the commonest entry. So "the encoder beats word overlap" and "commonness gets about half" are partly settled before any run. H1 is reported by class, with counts. The page may say which kind of clue each chooser can use. It may not say that encoders are better, by how much in general, or that a stage is usually the costliest. The total appears only next to the mix.

6. **Give the list stage something to lose.** Families have three entries, k is 8, and the alias table holds the short names, so the right entry will almost always be listed. "The list costs little" would then be built in. Fix a quota before writing (I suggest 15% of listed names) in which the document uses a form that the table lacks: an abbreviation, an old name, a misspelling. Report candidate recall for that quota alone as well.

7. **Power: say what the data can show, and resample families too.** In my simulation 40 documents of six names give a 95% half-width of about 5.5 points when documents are resampled and about 7 when the 16 families are. A true gain of 8 points was found in 73% of trials, 4 points in 27%. For one clue class (about 40 names) the half-width is about 13 points, and a true gain of 13 was found in under half. The spreads I assumed are guesses, so repeat this with the dev spread. Therefore: intervals by document and by family, both printed, conclusions from the wider; clue classes as counts with no interval claim; no ranking of the 16 combinations. If more effort is available, spend it on more families, not on more names per document.

8. **Name the comparisons and handle H3 honestly.** The three planned comparisons stay. "The top two" in H3 are picked after seeing the results. Compare all six pairs of stages inside the same resamples, and call one stage first only if it leads in at least 95% of them. Otherwise "no single stage stands out".

9. **Define the replacements so that nothing leaks or shifts.**
   - Right D supplies spans and also types. G uses types, so say that types belong to D.
   - Right L "adds the entry in last place". That lengthens the list, and the list length is in the commonness formula, so every other candidate's score moves too. Replace the last candidate when the list is full, and compute commonness with a fixed constant that does not depend on the list. The place in the list must never enter a score or a tie. Test: shuffle the list, same answer.
   - Right C hides two different repairs, choosing among entries and deciding NIL. Beside its gain, print the remaining errors of the real C as three counts: wrong entry, link that should be NIL, NIL that should be a link.
   - Right C with a real L answers NIL when the entry is not listed. That charges the loss to L, which is right; say so on the page.
   - Keep the test that all four right give exactly 1.

10. **Show why gains do not add, with small numbers first.** A chain in which the stages are right .90, .95, .90 and .70 of the time gives .539. Repairing one stage at a time adds .060, .028, .060 and .231, together .379, although .461 is missing. Counting instead what each stage costs when the others are right gives .10, .05, .10 and .30, together .55. So the gains can add to less or more than the gap. This assumes independent stages; ours are not. Then show each stage's gain as the first repair and as the last. The full grid of 16 stays in lab C. "Do not add" is a property to demonstrate with our numbers, not to announce before them.

11. **Same care for every arm, in both modes.** Group-first averages several scores, so its best scores spread differently from single names. Choose its cut-off and weight on dev separately from the name-by-name arm, or H2 compares a tuned with an untuned rule. Give the simple arm the same two windows. Use the cross-encoder's raw score, not a squashed one, and record it. The page says that this model was trained to match short web questions with passages, that a name with its sentence is not such a question, and that a weak result is about this use. Print the ten settings per arm on dev.

12. **Scoring section: add the two cases that practice 5 needs, and settle undefined values.** From my scorer (recall / precision / F1), against the same key:

    | Response | MUC | B-cubed | CEAF-m | CEAF-e |
    |---|---|---|---|---|
    | single mention 8 is missing | 1 / 1 / 1 | .875 / 1 / .933 | .875 / 1 / .933 | .667 / 1 / .800 |
    | mention 4 is missing | .800 / 1 / .889 | .781 / 1 / .877 | .875 / 1 / .933 | .952 / .952 / .952 |
    | an invented mention stands alone | 1 / 1 / 1 | 1 / .889 / .941 | 1 / .889 / .941 | 1 / .750 / .857 |
    | an invented mention joins the four | 1 / .833 / .909 | 1 / .800 / .889 | 1 / .889 / .941 | .963 / .963 / .963 |

    Show the first and the last in the body: MUC sees neither a lost nor an invented single mention. For "everyone alone", MUC precision is undefined, but its F1 is 0 by the pooled formula that Text Classification teaches. Say that no convention is needed there, and that F1 is undefined only when neither side has a link. Name the CEAF version each time (m by shared mentions, e by 2 x shared / sum of sizes). State that clusters are aligned inside each document and the counts then added up. Say that some well-known coreference data does not label single mentions, so scores with and without them are not comparable.

13. **Correct or finish the sources.**
    - 2404.11061: "systems lose most of their score" is too broad. Systems absent from its second table fell to near 0. Of the ones that still ran, one lost about 2%, one about 5% and one 20 to 30%. Write it by system.
    - LELA: confirmed in the text. Always "unknown" 44.57; its best setting 39.36 +/- 2.24. Say that 813 of 1,824 test names are unknown there, which is why.
    - Hachey 67.5 to 79.7: the filter keeps names that another system's table can link. Do not call it "the right entry is on this system's list".
    - Zhu: say "a large drop", no number; the values are in a figure.
    - Court case: see answer 6.
    - Bagga & Baldwin: credit B-cubed to them "as given in Pradhan et al. 2014".

### Answers to the author's questions

1. **Names only by rule: enough?** For the measurement, yes. For the page, no: item 2. The scorer from Syntactic Parsing is not the remedy. Its programme saves no weights, it was trained on 400 generated stories, and on ten hand-written stories several runs did worse than a simple rule. A failure here would teach nothing new and cost a training.
2. **Zero trainings?** Right. A chooser trained on about 120 dev names would test the writing style of one author. The two-pass systems are taught in Sentence Transformers and dated here in section 8.
3. **Quarter classes?** Enough with items 5 and 7.
4. **Three scores together?** Keep them together; the contrast is the lesson. Order: MUC, B-cubed, one line comparing them on the two joins, then CEAF-m, then CEAF-e in a sentence and the table. The reader computes CEAF-e in practice only.
5. **60 documents, 72 entries?** Enough for large differences and for reading documents one by one, not for differences below about 8 points.
6. **The court case?** Right, and correctly described: a 2021 decision, No. 20-297; the product compared first and last names only; 8,185 people in the class; reports on 1,853 went to possible lenders. Three conditions. Say that only first and last names were compared although, as a lesson, one more field would separate many people. Do not write that 8,185 (or 1,853) counts all wrong matches. If the outcome is mentioned, say that the Court let the 1,853 seek damages for the reports and not the others; do not turn it into "only 1,853 were harmed". Link text is court, year and number, because the page behind it carries the name.

### The other points asked

- **Would the texts give answers away?** The planned checks are good. Add: NIL share by position, by number of names in the document and by type of name; and the number of names whose sentence shares a content word with exactly one listed entry. The running text is written by the same model that writes the descriptions, and the "blind" pass is that model too. Say both. It checks for ambiguity, not for agreement.
- **Dev revision.** If dev is outside 30 to 95%, the writing guide changes for both parts and the test documents are rewritten unscored. Revising only dev would make it unlike the test.
- **Nine sections:** right. Section 9's resources stay short.
- **Order:** sound with item 3. One gap: in the running document "Tasker had commanded it" already contains the clue, so the opening does not show why grouping is needed; the cross-encoder resolved that name without any grouping. Use a sentence without a clue ("Tasker left at noon") in section 5.
- **Agreement with Syntactic Parsing:** the words mention, entity, antecedent, cluster and singleton match. Use "singleton" as it does. Its page says links decide clusters and that one wrong link joins two people: recall that at the first join in section 6.

### Overlap

- Question Answering teaches the cut-off, coverage, risk, and a practice task with costs per wrong and refused answer. Practice 3 repeats that task. Change it: one cut-off for two causes of NIL, where the empty-list names are refused at any cut-off.
- GraphRAG names the alias problem in one bullet and merges by exact title: no conflict. Hybrid Search and Data Curation: no conflict found by search.
- Relation Extraction starts from two given spans with types; its pilot masks the names and links nothing. The border holds: this lesson hands over (span, entry or NIL, cluster). Merging facts about one entry belongs to the planned knowledge graph lesson.
- Embedding Models lists RAG and more among its own prerequisites. Make it "helpful", explain cosine in one line, and require Word Embeddings instead.

### Checked and sound

- All seven rows of the scoring table and Pradhan's worked example agree with my own scorer to three decimals. Eight objects have 4,140 partitions. MUC gives both joins .909. MUC and B-cubed prefer the split to the moved mention; both CEAF versions prefer the reverse.
- 87.91 (Moosavi & Strube), 82.06 and 69.13 (Wu), 0 and 57.6 (Zaporojets), 63.8 and 89.2 (Bast) stand in the sources as stated.
- The name finder marks all four names in the running document with the right types, also with another surname; the vessel comes out as MISC and is dropped, as planned.

### Suggestions

- "Three entries' worth of thought" is hard to parse. "Three of the four names have an entry."
- The grouping rule joins a later "Tasker" to the nearest earlier name containing it. After "Ned Tasker" that is Ned. Use this in lab C as the wrong group that spreads.
- Say "link if the best score is above tau", as Question Answering does.
