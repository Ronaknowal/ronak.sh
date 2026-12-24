# Information Extraction & Knowledge Graphs: design review record

## Design review (24 December 2026)

Verdict: **CHANGES REQUIRED** (13 items). The best thing in this design is the line from one sentence to one answer with its evidence, and the split between "a text says it", "our graph holds it" and "it is true". What needs work: the date logic contradicts itself in one place, two results follow from how things are counted, and the "right answers" mix truth with what the texts allow.

**Opened.** research.md in full; the author's scripts `merge.py` and `audit.py`; Entity Linking as built, SQL, GraphRAG, Data Annotation (Extended) and Link Prediction, searched for the overlapping passages; my own block of terms for this lesson. In the author's paper texts: the cost, abstract and section 7.2.2 passages of Gao, table rows of EDC, and Dong in part. The General Data Protection Regulation on EUR-Lex, through a page reader.

**Run (processor, seconds, no model).** The author's worlds again (one seed, no copies, no stated starts), with three more rules; the spread of the audit by formula; intervals for 8 of 10 and 24 of 32. All these are design checks and not for the page.

**Not checked.** The dossier, questions and phrase pairs (not written); the W3C, Wikidata, PostgreSQL and SQLite pages; the language-model papers; Hogan and SLP3.

### REQUIRED

1. **Repair "certain" when no end is stated.** The design says a state is certain from its latest start to its earliest end, and also that with no end the answer is "last stated on". With no end, the first rule makes the state certain for ever. Define: the earliest end is the day after the last text that states it as present; the latest end is open. Then d5 makes the bank job certain from 1 to 20 April 2024 and possible after that, "last stated on 20 April 2024", until d7. "Ended" needs a text that says so. "No longer reported" never ends a fact, it only stops the certain part.

2. **Write the phrase table and decide the unclear forms.** Half-open days throughout:
   - "in 2019" and "since 2019": start in [2019-01-01, 2020-01-01).
   - "since 1 April 2024": start on that day, *not before*. This reading is what makes d3 and d5 conflict; say it.
   - "until March 2024": last day inside March, so the end lies in [2024-03-02, 2024-04-02) in half-open form. "Until 1 March" leaves open whether that day counts: allow both.
   - "former", "left": the end is on or before the text's day. The start side stays unknown: write "unknown", not an early date.
   - A text without a date: no relative phrase can be read from it.
   P1's tests take exactly these. The week in the worked case is right: 4 to 10 March, written [2024-03-04, 2024-03-11).

3. **Say what d2 states about the new job.** "Left ... for a job at Northwind Bank" on 5 March 2024. If this is works_for on that day, as in Relation Extraction, d2 conflicts with d5 as well. I suggest: d2 gives the end of the Cedar Labs job and a job at the bank with *start not stated*. Name the difference from Relation Extraction's label in one sentence: there the question was which relation the sentence states, here from which day. Also keep that lesson's rule that "in Porto" alone is no based_in, or explain the change.

4. **Two right answers for every question.** "Right answers come from the timeline" and "disputed where the texts cannot settle it" are two standards. Three claims are planned to be wrong in the text: no build can answer those from the texts. Keep two columns: *what the texts support* (the score of a build) and *what was true* (the timeline). The gap between them is the lesson's own first idea and belongs on the page.

5. **A separate writer for the questions.** Follow Relation Extraction's pattern: another agent writes the 32 questions and their text-supported answers. It sees the texts, the schema, the phrase table and the wanted number per type. It does not see the builds or their rules. Then a third pass answers them blind from the texts; count and settle the differences. The mix of questions decides which build wins, so its author must not know the builds. The coordinator has to start both agents.

6. **What 32 questions can carry.** Counts only. 8 of 10 has an interval from .49 to .94, 24 of 32 from .58 to .87, and the questions share texts, so even these are too narrow. Allowed: "on this dossier, these questions changed, for this reason", with the questions listed. Not allowed: a rate, or a ranking of builds.

7. **Separate dates from "disputed" in the comparison.** Only the last build can say "disputed", so its lead is partly built in. The page plans to say this; also show it. Add a fifth build: keep all with ranges, but when texts differ take the claim nearest the day. Fourth against fifth is the worth of saying "disputed"; fifth against near-the-day is the worth of ranges. Score each build with and without the disputed questions. All builds may use start dates that a text states, or the ranges win by reading more.

8. **A better simple rival exists, but not by much.** In the author's worlds I added: newest claim up to the day asked; a vote that fades with distance from the day; and one whole story per person with the fewest contradicted texts and a price per job change. Past day, 1 change and 30% wrong texts: nearest text .66, newest up to the day .63, window .82, fading vote .83, whole story .84. The last day: .64, .64, .73, .72, .74. So the tuned window is a fair choice. Use the window; name the fading vote as an equal in one line; include "newest up to the day", because that is what most systems do (SQL's lesson calls it an "as of" join).

9. **Wrong link against missing link: the direction is arithmetic.** A wrong link takes a claim from the right person *and* gives it to another. The first half is exactly the missing link. So a wrong link does at least as much damage, except when the misplaced claim makes an answer right by luck. H2 can only find how much is added. Say so, and split the counts: lost at the right person, false at the wrong person, right with wrong support. Do not average over all eight wrong persons: a link to someone with an unlike name is no real mistake. Report the same-name persons (the two pairs) as the main case and the rest apart.

10. **Fewer programmes: seven become five.** P1 and P2 become one (`build_graph.py`, with the date table). P3 goes: 36 pairs written by us with a stock encoder add little, Word Embeddings already shows that opposites lie close, and the same-pairs test needs more than 55 claims. Teach phrase grouping by one hand case (two phrases, the pairs they share, one phrase with two meanings that chains them) and Galarraga's and EDC's figures. P6 stays as a deeper branch with six worlds instead of 36: changes 0, 1, 3 and wrong texts 10%, 30%, no copies. State the copy result as one line of the pilot kind, rerun. P7 stays: lab C needs it.

11. **The audit: right, with three additions.** By formula I get .042 for single facts in all layouts; up to three per entry gives .033 scattered, .046 with 60% of a hit entry wrong, .054 with whole entries wrong. That agrees with the author's .032, .044 and .053. Limits .375 and .26 are right; the clumped layout has a likeness of about .56, above the limit, so its reversal *follows from the formula*. Label it so.
    - With whole-entry errors about 31 entries are read, and in roughly 4% of audits all are clean: the interval by entries is then zero wide. Print how often, and prescribe a rule for it.
    - "Share found" after dropping one relation is set by us. Show it as a worked check, not as a result, and say what it cannot see: facts in texts nobody collected.
    - Give the reader the rule: read a few entries fully first, look at how alike their facts are, then choose m.

12. **Gao et al.: correct one sentence.** The design says that reading by entry won on all their graphs, and also that there was once a small loss. The text reports a negative saving for YAGO at the 90% level. Write: "on most of their settings reading by entry saved time; on a graph that is 99% right it saved almost nothing and once cost a little." Then: "their own formula says when it stops paying; in our drawn graph with clumped errors it stopped." Nothing stronger.

13. **Law from the official text.** EUR-Lex does open under `https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:32016R0679` (Articles 5 to 23 stand after about 145,000 characters in my reader). It confirms Art. 5(1)(d) accuracy, 16 rectification, 17 erasure with its grounds, 19 telling recipients unless impossible or out of proportion, and 9(1) health data among the special categories. Cite this page and drop the private reprint. Paraphrase, name the articles and the date, and say that it is no legal advice. C-184/20 stays out.

### Answers to the seven questions

1. **Who writes the questions.** Another agent, and a blind answering by a third (item 5). The rules may not depend on wording, but the score depends on the mix.
2. **P6.** Keep as a deeper branch, six worlds (item 10). It teaches that the best window depends on how fast the facts change; the hand case cannot show that. The page calls its directions "follows from the settings".
3. **Two clocks in one lab.** Yes, but start with "texts read up to" at the last text and only the day asked free. The second control stands beside it from the start, not hidden. "Texts differ" as the answer before section 4 is right.
4. **Phrase pairs.** Drop (item 10).
5. **Events.** Enough, if the page says in section 3 that finding events in text is not shown, and gives the event its roles in one filled table (who, from where, to where, when, text). Name templates in one line. Add one event that is not a job, so that the format does not look like a relation with a date.
6. **Reading by entry.** Yes, as a condition their own formula contains (item 12).
7. **The choir example.** Right strength. It is invented, names no illness, and shows the point: two harmless facts, one sensitive conclusion. Say "a kidney clinic's patients' choir" only once, attach no name of the dossier to it, and let the rule follow at once.

### Size and order

One lesson: each section asks what the previous one leaves open. Eight sections stay. Section 4 is on the short route and needs "copy counts once" by hand only. Three labs are right. The page must place the schema's cardinality before conflicts, as planned.

### Overlap

- **Entity Linking (built):** its page says "Store with each link the text, the list, the scores and the date, so that it can be explained and undone" and points here for merging. Section 5 delivers the undoing. Its court case stays there.
- **Relation Extraction:** item 3. Its three labels for numbers are used here too: good.
- **SQL:** already names the lost history, the "as of" join and "when data became available, not only when an event says it happened". That is the two clocks in one sentence. Recall it and link; do not present the idea as new.
- **GraphRAG:** has exact-title merging, source sentences kept with each relationship, and one bullet on entity resolution. It also says to measure extraction recall on a labelled sample: link this at "share found".
- **Data Annotation (Extended):** copied evidence is taught there with its arithmetic: one line here.
- **Link Prediction, Hypothesis Testing, Sampling:** links as planned; no conflict found by search.
- **Prerequisites:** three are right. Relation Extraction "(planned)" until it is in the manifest. Move Sampling, Measurement & Experimental Design into section 7 as a recalled line, so that the short route does not need it.
- No published lesson has to change.

### Sources to finish

The last four rows of the ledger, as the author says. Galarraga's table 6 is confirmed: pairwise precision .997 with types and .946 without at cut-off .8, .779 and .337 at .5. Still to check: all rows marked "Tool" for standards that carry a date. "Working Draft of 22 December 2026" will age within weeks: write "a draft at the end of 2026".

### Suggestions

- d6 dates from May 2024, and "violin" is the clue. Ask the reader in section 5 what would have to be in the text to be sure.
- "Is linked with" on the set-aside pile is a fine case; count the pile, because a growing pile means the schema is too small.
- In lab B, 3 to the power of 7 states are fine to test, but show the reader one text at a time.
