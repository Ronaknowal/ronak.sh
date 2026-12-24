# Information Extraction & Knowledge Graphs: design (stage 1)

Status: **design reviewed, all 13 required changes accepted and worked in; texts, rules and builds FROZEN on 24 December 2026, 05:33** (section 18). No training, no language-model run. Where section 18 and an earlier passage differ, section 18 holds. Topic id `information-extraction-knowledge-graphs`, level advanced. The curriculum entry is a title only, with no prerequisites, so scope comes from the module's ownership map. Title unchanged: the lesson takes extracted facts and makes a graph of them. No topic note exists for it; the one unassigned note (bit manipulation) is unrelated.

## 1. Learner, outcome, scope

Learner: can mark names, link them to entries and read a relation from a sentence, but has never combined what several texts say.

By the end the learner can:
1. write a schema that says which facts may be stored and which facts exclude each other;
2. turn "last week" and "since 2019" into date ranges, and answer "what was true on that day" separately from "what did we know on that day";
3. merge reports of one fact, and tell a repeat, a copy, a change and a real conflict apart;
4. follow a wrong link to the answers it damages, and undo it;
5. query the graph so that each answer carries its evidence, and score both;
6. estimate how much of a graph is right within a given reading time, and say why what is missing is harder to measure;
7. say what a graph about people owes to those people.

First-pass route: sections 1, 2 (first half), 3, 4, 5, 6, 7 (first half), and practice 1 to 5. Deeper and marked on the page: grouping phrases without a list (end of 2), choosing a value over many worlds (end of 4), reading by entry (end of 7).

### Overlap decisions

| Part | Where it is taught | What this lesson does |
|---|---|---|
| Spans, span scoring | Text Classification, NER & Sequence Labeling | Taken as given |
| Which entry a name means, NIL, cluster scores | Entity Linking & Coreference Resolution Pipelines | Taken as given: (span, entry or NIL, cluster). That lesson measures link errors; this one shows what one link error does to later answers. It already says "store with each link the text, the list, the scores and the date": recalled in one line |
| Relations in a sentence, direction, distant labels, open triples and their scoring | Relation Extraction & Open Information Extraction | Taken as given: (first span, relation, second span, evidence sentence). It stops at open phrases; mapping them to a relation list is ours |
| Extraction into a graph with a language model, exact-title merging, communities, local and global search, multi-hop search | GraphRAG & Agentic RAG | Link. It has one bullet on merging names and one on stale indexes; no time, conflict or audit |
| Head, relation, tail; predicting missing links; vectors for entries | Link Prediction, Knowledge-Graph Embeddings & Heterogeneous GNNs | Link. A predicted link is a guess and must not be stored as a stated fact |
| Tables, keys, joins, NULL, transactions; "a sensor's current room loses history" | SQL, Relational Data & Transactions for ML | Its SQL is used, not retaught. Its remark on history is where our section 3 starts |
| Valid JSON and schemas | Structured Output & Constrained Decoding | Link. A record can fit the schema and be false |
| Weighing unequal voters; copied evidence; weighting an audit by stratum | Data Annotation & Labeling (Extended) | Link for all three. Here only: a copy counts once |
| Merging linked groups in code | Disjoint Sets & Union-Find | Link: union cannot be undone, so links are kept and groups rebuilt |
| Sampling, unequal inclusion, design effect | Sampling, Measurement & Experimental Design | Uses the design effect; new: reading cost per entry |
| Interval for a share | Hypothesis Testing & Confidence Intervals | Uses Wilson; no derivation |
| Reading a graph by time order, no future edges | Temporal & Dynamic Graph Networks | One link: events there are given, here they must be read from text |

Searched all topic files for: bitemporal, valid time, valid_from, ontology, record linkage, entity resolution, SPARQL, point-in-time. No published lesson teaches facts with a start and an end, conflict handling, or how to audit a graph.

## 2. Prerequisites (exact catalogue titles)

1. Entity Linking & Coreference Resolution Pipelines
2. Relation Extraction & Open Information Extraction
3. SQL, Relational Data & Transactions for ML

Helpful: Sampling, Measurement & Experimental Design (section 7); GraphRAG & Agentic RAG; Data Annotation & Labeling (Extended).

In the manifest on 24 December: 1 and 3, not 2. Mark 2 "(planned)" if that is still so at build. No anchors into 1 or 2.

## 3. Opening and running example (all invented; the page says so, and that a language model wrote it)

Bridge: "Maya Chen left Cedar Labs in Porto for a job at Northwind Bank. The earlier lessons turned this sentence into linked names and facts. Six more texts name a Maya Chen. When did she start at the bank, and where does she work now?"

| Text | Date | Source | Words |
|---|---|---|---|
| d1 | 10 June 2023 (Sat) | Cedar Labs staff page | Maya Chen joined Cedar Labs in 2019. |
| d2 | Tue 5 March 2024 | Harbour Post | Maya Chen left Cedar Labs in Porto for a job at Northwind Bank. |
| d3 | Wed 13 March 2024 | Trade Letter | Maya Chen started at Northwind Bank last week. |
| d4 | Thu 14 March 2024 | City Digest | Maya Chen started at Northwind Bank last week, the Trade Letter reports. |
| d5 | Sat 20 April 2024 | Northwind staff page | Maya Chen, our head of data, has been with Northwind Bank since 1 April 2024. |
| d6 | Sat 18 May 2024 | concert programme | Maya Chen, violin, has played with the Porto Quartet since 2016. |
| d7 | Tue 2 September 2025 | Harbour Post | Maya Chen, formerly of Northwind Bank, now works at Tidal Works. |

It returns in every section: d3, d4 and d5 give two start dates from three texts, one of them a copy; d7 ends a fact without saying when; d6 is another person. A reader of the texts cannot know the true start date. The timeline from which the texts were written has one (1 April), and the page shows it once, in section 6, as the gap between what the texts support and what was true. The weekdays and "last week" (Monday 4 to Sunday 10 March 2024) were checked with Python.

## 4. Concept ladder: seven teaching sections and practice

| # | Section and main idea | Needs | Adds | Leads to |
|---|---|---|---|---|
| 1 | **A claim is what one text says.** The graph stores claims with their source, and builds facts from them. Walk d2 from sentence to two arrows by hand | entries, relations | claim, fact, graph, source; three different things: a text states it, our graph holds it, it is true | "started at", "joined", "has been with": the same arrow or three? |
| 2 | **Decide what may be stored.** A schema lists types, relations, which types each may join, whether it can change, and how many values can hold at once. Then each phrase is mapped to a relation, or set aside | 1 | schema, one or several at a time, phrase map, "set aside" pile; a conflict exists only because of a rule. Deeper: grouping phrases with no list, and what it joins by mistake | Two employers in one graph. Did she move, or is one wrong? |
| 3 | **Give each fact a start and an end.** A job is a state; joining is an event that starts it. Write dates as ranges. Keep two clocks: when it was true, and when we knew | 2 | event with roles, state, text date, earliest and latest start, open end, "last stated on"; true-on day and known-by day; overwriting against ending | Three texts report one start and do not agree |
| 4 | **Several texts, one fact.** First decide whether reports are the same, more exact, copied, later in time, or in conflict. Only the last needs a choice, and the choice can be "disputed" | 3 | fact key, five cases, copy counted once, rules for choosing (newest, most reported, most reported near the day), disputed. Deeper: no rule is best everywhere | All this assumed that every "Maya Chen" is one person |
| 5 | **One wrong link, many wrong answers.** Attach the violinist to the data manager and follow the answers. Then leave one link out instead. Undo works only if claims were kept | 4 | wrong link against missing link, damage counted by answers, split and rebuild | How do we notice this from an answer? |
| 6 | **Ask, and show the evidence.** A question is a small pattern with gaps. An answer names the claims it rests on. Not found is not "no" | 3 to 5, SQL joins | pattern query, two steps, true / not stated / excluded by the schema; right answer with wrong support | The answers we checked are fine. What about the rest? |
| 7 | **Check the graph, and answer to the people in it.** Read a random sample to estimate what share is right. For what is missing, read whole texts instead. Wrong facts must be corrected everywhere; some facts should never be derived | 6, samples | claim check against text, true check against world, share right with interval, share found; deeper: reading by entry. Correction, withdrawal, derived facts, consent | Practice |
| 8 | **Practice**, resources, references, readiness | all | | |

Ending links: GraphRAG & Agentic RAG; Link Prediction; Temporal & Dynamic Graph Networks; Structured Output.

## 5. Drawings

1. **d2 becomes two arrows** (1). The sentence below, entries above, two labelled arrows, and a thin line from each arrow down to the words that state it. Main drawing; its form returns in 2 to 6.
2. **Schema as a small map of types** (2): person, organisation, city; allowed arrows; a single or double tail mark for "one at a time" and "several". Three phrases feed one arrow; "is linked with" lands on the set-aside pile.
3. **Time bars** (3). One row per fact. Solid where every reading agrees, open outline where it is possible only, arrow where no end is stated. Cedar Labs 2019 start is an outlined year. Under it the seven texts as ticks on their dates.
4. **Overwritten or ended** (3): the same three texts stored in both ways, asked about April 2024.
5. **Five cases** (4): two bars each for same, more exact, copied, one after the other, in conflict.
6. **One wrong link** (5): d6's claims slide onto the other Maya Chen; four questions beside it, each marked unchanged, extra answer or lost answer.
7. **Two ways to read a sample** (7): the same reading hour spent on single facts and on small groups from one entry; shown when errors are scattered and when they sit together.

Rules: no green, never meaning by hue alone, legible at 390 px with a 32 px font, explanation after the picture.

## 6. Mechanisms to state exactly

- **Claim:** (claim number, first entry, relation, second entry or value, start range, end range, text, sentence, text date). Direction and names as in Relation Extraction. The name's link is stored beside the claim, so it can be changed later.
- **Schema (five relations):** works_for (person → organisation, several at a time); leads (person → organisation, one person for each organisation at a time); based_in (organisation → city, one city at a time); plays_with (person → organisation, several); born_in (person → city, one, never changes). Two employers are therefore no conflict. Two birthplaces are.
- **A domain rule can do two jobs.** A checking schema refuses (Porto, works_for, Cedar Labs). A meaning schema (RDFS style) would conclude from it that Porto is a person. One sentence with this example; ours only checks.
- **Date ranges:** half-open days; the full phrase table with its rules is `phrases.json`. "last week", text of 13 March 2024: start in [2024-03-04, 2024-03-11). "in" or "since 2019": start in [2019-01-01, 2020-01-01). "since 1 April 2024": that day and not before; this reading is what makes d3 and d5 conflict. "until March 2024": end in [2024-03-02, 2024-04-02). "until 1 March": both readings allowed. "left", "formerly": end on or before the text's day, start unknown. A relative phrase or a plain present in a text without a date is not read.
- **What d2 says of the bank:** a job there, start not stated. Relation Extraction labels the same sentence works_for; there the question was which relation is stated, here from which day. "Cedar Labs in Porto" gives no based_in, as in that lesson.
- **Holding on the text's day:** "joined", "started", "took over" with no end count as holding on the text's day (Relation Extraction reads "has taken one up" as works_for in the same way).
- **Certain and possible:** certain from the latest start up to and including the last text that states the fact as holding, or up to the day before the earliest end that a text gives. Possible outside that, between the earliest start and the latest end. No longer being mentioned ends nothing. So d5 makes the bank job certain from 1 to 20 April 2024, then "last stated on 20 April 2024", and d7 ends it by 2 September 2025.
- **Two clocks:** known-by day k uses only claims from texts dated k or earlier; true-on day is asked of those. In our data the text date stands for the day we read it; real systems store both.
- **Sameness:** two claims are candidates for one fact when first entry, relation and second entry agree and their possible times overlap or touch. A second stay at the same firm after a stated end is a second fact.
- **Conflict:** ranges that share no day, or two certain holders where the schema allows one. Each side is a reading. Readings that lead to different answers for the day asked: "disputed" ("yes" against "cannot tell" also counts). On 20 March 2024 the bank job is disputed. On 20 April both sides say yes, so the conflict does not matter.
- **Copy:** a text that names or repeats another counts once with it. d4 names its source. Finding unmarked copies: Text Preprocessing (link).
- **Choosing rules:** newest; newest up to the day asked (SQL's "as of" join: what most systems do); most reported; most reported within w days. A vote that fades with distance did as well as the window in the reviewer's trial: one line.
- **Answer support:** run the query again on only the claims the answer cites, with the right links. If it gives the same answer, the answer is supported. Mechanical, so no judge is needed.
- **Three outcomes of a question:** answer; not stated; excluded (the schema allows one value and another is certain that day).
- **Reading cost** (Gao et al. 2019): time = entries × 45 s + facts × 25 s. A single fact costs 70 s. Three facts from one entry cost 120 s, 40 s each. Draw entries with chance proportional to their number of facts, read up to m, average the entry shares.
- **When reading by entry pays:** design effect 1 + (m − 1)ρ below 70 / 40 = 1.75, so for m = 3 when ρ is below 0.375. ρ says how alike the facts of one entry are in being right. For m = 5 the limit is ρ = 0.26. This treats every entry as having m facts; the simulation does not.

## 7. Labs (three; no predictions asked)

| Lab | Question | Model | Controls (under the visual) |
|---|---|---|---|
| A. Two clocks (after 3) | What was true on this day, as far as we knew on that day? | The seven texts with right links; bars and answer computed live | day asked about; texts read up to (starts at the last text, visible from the start); overwrite or keep |
| B. Move one link (after 5) | Which answers change when one name is linked wrongly or left alone? | The same texts, six questions; claims regrouped live, each answer with its evidence | choose one text; its Maya Chen is: the data manager, the violinist, somebody new; reset |
| C. One hour of reading (after 7) | How close does the estimate come, by single facts or by entry? | A drawn graph with known right and wrong facts; repeated draws, fixed seed | errors scattered or together; facts per entry m; new draw |

A and B are compared with the Python answers on every pair of dates that changes anything and on all link settings (3 to the power of 7). Lab C states that the graph's true share is known only because we made it. In lab A, "disputed" is a possible answer: it is taught in 4, so in A the answer line says "texts differ" and lists them.

## 8. Data

**D1. The dossier.** 30 texts, 53 hand-marked claims, 9 people, 7 organisations, 3 cities; built and frozen, counts in section 18.
**Questions.** 32, by a separate writer who sees the texts, the schema, the phrase table and a guide, and never the builds. Two right answers each: what the texts support (the writer's key, settled with a blind reader) and what was true (computed by a program from the timeline, which the writer is told nothing about).
**D2** (phrase pairs) is dropped.
**D3. Streams of claims** and **D4. a drawn graph**, both generated; settings in section 10.

SHA-256 of D1 goes into `data-provenance.md` before any scoring. No real person or firm is intended; names that belong to a known one are changed at build. No AG News text is used.

**Why no real graph:** none is on this machine and nothing may be downloaded. A small country graph exists in the Link Prediction lesson, but it has no sources, dates or conflicts. The outside view comes from the published studies in section 13.

## 9. What was run for this design

Throwaway scripts in the scratch folder `iekg/code`, processor, standard library only. They have been seen, so nothing below may be called a fresh result later; the build uses new seeds and says so.

1. **Dates and costs** (`hand.py`): weekdays, week ranges, and the limits 0.375 and 0.26.
2. **Choosing a value** (`merge.py`, 8 s; 1,500 people, ten texts each, one seed). Share right:

| Job changes per 1,000 days | Wrong texts | Asked about | Newest | Most reported | Near the day (w tuned on other people) |
|---:|---:|---|---:|---:|---:|
| 0 | 30% | last day | .68 | 1.00 | 1.00 |
| 1 | 10% | last day | .83 | .68 | .83 |
| 1 | 30% | last day | .64 | .64 | .73 |
| 3 | 10% | last day | .72 | .39 | .72 |
| 1 | 10% | past day | .64 | .81 | .90 |
| 3 | 10% | past day | .39 | .58 | .79 |

   Half of the wrong texts name the previous employer. With half of the texts copied, counting copies once gave .68 against .66 for the last day: small. Stated start dates helped for past days (.79 to .83 with 30% stated, .86 with 80%) and not for the last day.
3. **Reading by entry** (`audit.py`, 700 repeats, 200 entries, 854 facts, 90% right, one hour). Spread of the estimate, one fact against up to three per entry: errors scattered .042 against .032; 60% of a hit entry wrong .040 against .044; whole entries wrong .043 against .053. All means within .003 of the truth. A first version ran into its 30-second limit without output; repeats were cut from 4,000 to 700.

So in our drawn graph reading by entry pays when errors are scattered and costs a little when they sit together, as section 5's wrong links would make them. One graph per layout and one seed: a reason to test it in the build, not yet a result.

**Not run at design time:** the dossier and the questions. No model has been opened.

## 10. Programmes and fixed settings (no training)

**P1 `build_graph.py`** (seconds): phrase table, schema check, readings, SQLite store. Tests in `test_graph.py`. PostgreSQL's `WITHOUT OVERLAPS` is shown as documented and marked "not run here".

**P2 `ask.py`** (seconds): the 32 questions on six builds (`builds.py`), counts only, with and without the disputed questions, every question listed; four single faults traced through to an answer.

**P3 `one_link.py`** (seconds): arithmetic, not an experiment. A wrong link takes a claim from the right person and gives it to another, so it holds all the damage of a missing link, unless the misplaced claim makes an answer right by luck. Split counts: lost at the right person, false at the wrong person, right with wrong support. Main case: the two pairs of one name. All other persons apart.

**P4 `which_value.py`** (deeper branch): six worlds, job changes 0, 1, 3 per 1,000 days and wrong texts 10%, 30%; no stated starts, no copies; ten texts, eight firms; 500 people to choose w, 1,500 to score, ten draws. Rules: newest, newest up to the day, most reported, near the day. Directions follow from the settings. One extra line with copies 50%, counted once or twice.

**P5 `audit.py`** (under a minute): 200 entries, 90% right, three layouts of errors, m = 1, 2, 3, 5, one hour of reading, 5,000 repeats, ten graphs. Spread, coverage of the interval that ignores entries and of the one by entries, and how often every sampled entry is clean (then the interval by entries has no width; the rule for that case is printed). "Share found" is a worked check, not a result. The reversal with clumped errors follows from the formula: likeness about .56, limit .375.

### What the page says for each outcome

| Question | If as expected | If not |
|---|---|---|
| H1. Ranges with "disputed" against the other builds | It answers the disputed questions. **Built in**: no other build can say it, and its rules are the rules of the guide. Ranges against near-the-day, without the disputed questions, shows the worth of ranges | If a simple build answers as many of the other questions: say so, and list the questions that differ |
| H2. Newest on the questions "by the latest the texts say" | As good as ranges: "if you only ask about today, the newest report did as well here" | If it fails some: list them and say why |
| H3. How much a wrong link adds to a missing one (P3) | Direction is arithmetic; only the counts are of interest | If a misplaced claim makes an answer right by luck: show that question |
| H4. The best window changes with the speed of change (P4) | Follows from the settings; said so | If one window does for all six worlds: say that |
| H5. Reading by entry (P5) | As the formula says; the pilot had been seen | If a new seed differs from the formula, find the fault first |

Every number carries one of three labels, as Relation Extraction does: **set by us**, **follows from the settings**, **measured**. For the 32 questions: counts only, no rate, no ranking of builds, no general claim. Allowed: "on these texts, these questions changed, for this reason".

## 11. Practice (eight; answers written with the questions at build)

1. Trace: two short notices; write the claims, their ranges and their sources. (core)
2. Judge five pairs of claims: same, more exact, copied, one after the other, or in conflict, given a schema. (core)
3. Two clocks: a changed set of four texts; answer for three pairs of days, one of them "not stated". (core)
4. Repair a schema that makes a true second job look like an error and lets two heads of one firm through. (core)
5. Diagnose: an answer that is right with evidence about somebody else; find the fault, list what to rebuild. (core)
6. Write the two-step query for a new question, with a day and evidence; say what an empty result means. (deeper)
7. Plan an audit: 90 minutes, two layouts of errors, a cost table with other seconds; choose single facts or groups, and say what the audit cannot tell. (deeper)
8. Transfer: a graph of a school's volunteers from newsletters: relations to leave out, what is stored as derived, how a person asks for a correction and what must then change. More than one good design is described. (stretch)

New names and numbers in each; each solved by the build programs where a computation exists.

## 12. Terms and symbols introduced

claim (what one text says); fact (what the graph concludes from claims); schema; one at a time / several at a time; phrase map; set aside; event, role; state; text date; start range, end range; certain / possible on a day; last stated on; true-on day, known-by day (papers: valid time, transaction time); fact key; copy; disputed; wrong link, missing link; supported answer; not stated / excluded; share right (papers: accuracy or precision of the graph); share found (recall against the texts read); derived fact.
Symbols: w (days either side), m (facts read per entry), ρ (likeness within an entry). In Word Embeddings m is a window and in Entity Linking w is a commonness weight: said once here. "first" and "second" entry instead of head and tail, as in Relation Extraction. In Text Summarization "claim" is a statement in a summary, supported or not by its source: the same sense, seen from the other side.

## 13. Claim ledger (all accessed 24 December 2026)

"Text" = the paper's own text was read for the parts used, extracted from the PDF. "Tool" = answer of a page-reading tool; recheck before a number or wording goes on the page.

| Claim | Source | Read |
|---|---|---|
| Events are mentions of something that can be placed in time; states against events; 13 interval relations (Allen); text date as anchor; "last week" in ISO weeks; full ordering of events beyond current systems; templates; no direct way to measure recall on huge text | Jurafsky & Martin, SLP3 ch. 21 (draft of 19 August 2026), 21.2.6 to 21.8, https://web.stanford.edu/~jurafsky/slp3/21.pdf | Text |
| Meaning schema against checking schema; identity; context of a fact (time, source) and ways to store it; quality: accuracy, timeliness, completeness, consistency; completeness needs an ideal graph nobody has | Hogan et al., Knowledge Graphs, §3, 7, 8, https://arxiv.org/abs/2003.02320 | Text, those sections in part |
| 1.6 billion triples from 12 extractors, over 1 billion pages; about 30% right by comparison with Freebase, extractors from .09 to .78; of 25 false triples checked, 44% wrong triple, 44% wrong entry, 20% wrong relation, 4% wrong in the source (several causes possible); 100 supporting page-extractor pairs still only .6 right; 72% of relations can hold several values; of 20 confident "errors" 10 were in fact right and only missing from Freebase | Dong et al. 2014, From Data Fusion to Knowledge Fusion, §3.2, 4, 5, https://www.vldb.org/pvldb/vol7/p881-dong.pdf | Text |
| Grouping verb phrases by shared pairs: pairwise precision .997 with types and cut-off .8, .946 without types; at .5, .779 and .337; phrases with several meanings chain unlike ones together; only a small part of phrases grouped | Galárraga et al. 2014, §5.2, table 6 (Linked KB), https://suchanek.name/work/publications/cikm2014.pdf | Text; table 6 rows and columns matched in the extracted text |
| Extract, define, then map phrases with a language model: human-judged precision .956 / .867 / .898 with 200 / 225 / 106 relations, against .982 / .903 / .909 with 529 / 667 / 204 before grouping (WebNLG, REBEL, Wiki-NRE); an older method (CESI) put place and date of birth and death, and cause of death, in one group | Zhang & Soh 2024 (EDC), table 2, §4.2.2, https://arxiv.org/abs/2404.03868 | Text |
| 45 s to identify an entry, 25 s to check a fact (their annotators, MOVIE graph); on most of their settings reading by entry saved time (up to 60% by the abstract, up to 20% in the main comparison); on a graph that is 99% right it saved almost nothing and once cost a little; best m from 3 to 5; the gain is larger when entries are alike in how right they are; checked shares 91% (NELL sample) and 99% (YAGO sample) | Gao et al. 2019, §3, 7, https://arxiv.org/abs/1907.09657 | Text |
| Outdated but once right values get start and end, not "deprecated"; deprecated is for wrong ones; keeping them stops others adding them again | Wikidata, Help:Ranking (edited 26 October 2026), https://www.wikidata.org/wiki/Help:Ranking | Tool |
| A triple can be written about without being asserted (triple term, `rdf:reifies`); Candidate Recommendation Draft, 16 November 2026 | RDF 1.2 Concepts, §1.5, https://www.w3.org/TR/rdf12-concepts/ | Tool, first part |
| SPARQL 1.2 is a draft at the end of 2026; 1.1 (2013) is the Recommendation | https://www.w3.org/TR/sparql12-query/ | Tool, first part |
| Words for where data came from: entity, activity, agent, derived from, quoted from (Recommendation, 30 April 2013) | PROV-O, https://www.w3.org/TR/prov-o/ | Tool, first part |
| `WITHOUT OVERLAPS` and `PERIOD` keys on range columns; needs GiST, and `btree_gist` for ordinary columns | PostgreSQL 19, CREATE TABLE, https://www.postgresql.org/docs/current/sql-createtable.html | Tool |
| `UNION` in a recursive query stops at rows already seen, so cycles end | SQLite, https://www.sqlite.org/lang_with.html | Tool |
| First find out whether and where a graph is incomplete | Razniewski et al. 2023, https://arxiv.org/abs/2305.05403 | Abstract |
| Language models as graph builders: mean accuracy 3.79 to 4.74 of 5, judged by GPT-4.1 on 3,216 sentences from 17 articles; the authors found the judge sometimes too generous; no gold facts | arXiv 2510.11297, https://arxiv.org/html/2510.11297v1 | Tool |
| Facts with dates from text: extraction F1 fell by 2.8 points (strict, one fact per text, EDC) when the facts were invented future ones, so test facts the model may already know flatter it | arXiv 2601.13658, https://arxiv.org/html/2601.13658v1 | Tool |
| EU data protection: keep personal data right and up to date (Art. 5(1)(d)); correction (16); tell recipients about it (19) | Regulation (EU) 2016/679, https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:32016R0679 | Read by the author on EUR-Lex, 24 December 2026: Art. 5, 6, 9, 14, 16 to 19, 21 |

The last four rows are used only after the build has read the source text itself. The two language-model rows appear in one dated paragraph (section 2) with their conditions, and the page says that no language model was run here.

Left out from the canonical treatments: Reichenbach's tenses, the four aspect classes (state against event is enough), training of event and time taggers (one sentence and a link to the span lesson), the 13 interval names, finite-state templates, rules and reasoning over ontologies, graph embeddings.

## 14. Care for people (section 7; one place, not repeated)

- A wrong link gives a person somebody else's life. Section 5 shows it with two people of one name; Entity Linking's court case is linked, not retold.
- Correcting means: withdraw or relink the claim, rebuild every fact and derived fact on it, tell whoever received the graph, and stop the next import from bringing it back. Keeping a "known wrong" mark does the last job but is itself data about a person, so a request to erase and a wish to block can pull in opposite directions. The page names the tension and does not give legal advice.
- Derived facts: from "sings in a kidney clinic's patients' choir" a query can conclude an illness that nobody stated. No name of the dossier is attached to it. Two harmless facts, one sensitive conclusion. Rules: leave such relations out of the schema; mark derived facts as derived, with their claims; never present one as stated.
- Public in one place is not consent to be collected in another. A page listed by name and a profile joined from thirty texts are different things.

## 15. Not read, or read in part

- EUR-Lex returned an empty page and the court's site nothing usable. Judgment C-184/20 (data that reveal sensitive facts indirectly) was found only through search summaries. It is **not used** unless somebody can open the text; the choir example carries the point alone.
- ISO's page for GQL refused access: GQL is named without a date or not at all.
- "Temporal features in SQL:2011" did not load. Allen 1983 and the temporal database glossary were not opened; credited through SLP3, or not at all.
- Dong et al.: §4 in part. Gao et al.: §4 to 6 skimmed. EDC: appendix not read. Hogan: sections 2, 4 to 6 not read.
- GraphRAG: sections 1, 2, 7 and 10; SQL: sections 1 to 8; Link Prediction: sections 1 and 2; Entity Linking: headings and part of section 8; the other neighbours: headings and searches only. To be read before the build where linked.
- Skill references `review.md`, `workflow.md` and `portfolio-adapter.md`: before the build.

## 16. Questions for the reviewer

Answered in design-review.md: separate writer and blind reader; six worlds as a deeper branch; two day controls from the start; phrase pairs dropped; events as a format, with one event that is no job, and the page says that finding events is not shown; reading by entry as a condition their formula contains; the choir example stays, once.

## 17. Build notes

Port 7369, folder `dist-iekg`. Files: `src/learn/data/topics/information-extraction-knowledge-graphs.jsx`, labs and drawings under `src/learn/components/lesson-labs/`, programs in `public/learn-code/knowledge-graphs/` with README and `data-provenance.md`. Installed and enough: Python's sqlite3 (3.45.3), NumPy, networkx 3.3 (drawing checks only), sentence-transformers with all-MiniLM-L6-v2. rdflib is not installed: a SPARQL query, if shown, is marked "not run here". Order: section 18, then programs, labs from the same rules, page.

## 18. Frozen side (24 December 2026, 05:33 local time)

Folder `public/learn-code/knowledge-graphs/`. SHA-256:

| File | SHA-256 |
|---|---|
| texts.jsonl | c8cbfd44d0c932c392a711bd73ddb7d817e93a2e4511faf163503e5779b441ba |
| schema.json | 7ade7b861116d1f2e66229220289603cee37e12651ca38589f2e8d4178bee753 |
| phrases.json | 5baec34579c9b2c6246749207b6316fbe1caa7638a48a90a5964673d25294c8f |
| claims.jsonl | 802131b904aa9c7701966d4be228bc12060a52bba0c3d37128164557ac501440 |
| timeline.json | d172814bcbf3d40fc4d3a7e25b76cdaebd27eafc0635994dabb217a9f03accea |
| build_graph.py | 5c01cfb4e3c79c336ad389f20f7a7e96d691795fdca6765ece9173fc65cb6761 |
| builds.py | 2fd217d4a64523198fc17b56ecf74444bd5b8636305fc409a33c52faf221e135 |
| test_graph.py | 40871f3eb58a6f1c4c8b581475d8fb1c23bce280a29603d7bb1d6a654218f6c4 |
| which_value.py | b531e92212e2b7ebf10a85863d4693b0f8f1df70ee619b5d82d3bbd6c04ebc50 |
| choose_window.py | f30328c981fe71e868c364dbfb94aa6316dfc572e05cec5cea87f061f6f8c457 |

**What the dossier holds against its quotas.** 30 texts, 53 claims (planned about 55), 25 facts. Conflicting starts: 4 of 4 (the data manager at the bank; Juniper Press's move to Turku; the heads of Juniper Press and of Cedar Labs). In the timeline the later text is right in two of the four and the earlier text in the other two. Copies: 5 (d4, d16, d29 name their source; d23 and d30 repeat word for word without naming it, and no build is told so). Told more exactly by another text: 4 (d14, d24, d27, d28). Real changes: 7. One name for two people: 2 pairs. Set aside: 3 phrases without a relation and 1 plan. Claims wrong in the text that no other text contradicts: 3 (d10's "until June 2023", d11's "since 2018", d26's "last month"). Added to the plan: every conflict needs one more wrong side, so 7 separate statements differ from the timeline, copies not counted.

**Builds, six:** newest; newest up to the day asked; most reported; near the day (240 days); ranges with the nearest text where texts differ; ranges with "disputed". All use stated starts and ends, may say "not stated", respect "one at a time", and count a text that names its source together with it. The window was chosen on 2,000 drawn people (1 change per 1,000 days, 10% wrong, past day, seed 77001): 0 .865, 30 .867, 60 .875, 120 .892, **240 .907**, 480 .867, 1,000 .797.

**Changed before freezing, no scored question existed.** While trying the builds on about 30 trial queries of my own I repaired four things: (1) a plain "works at" had counted for every earlier day in the simple builds, which made them needlessly bad; it now speaks from the text's day on, in "near the day" also 240 days back; (2) "near the day" now stays silent about a pair when other reports on the same entry are near enough; (3) "yes" against "cannot tell" is disputed, not "not stated"; (4) a dispute is carried through both steps of a question. The trial queries included the opening case. The writer is not told of them.

**Tests pass:** phrase table and 29 refusals; the day rule against trying every start and end (up to 400 drawn ranges); the opening case on seven days; second stays; text order, loading twice, removing each text, relinking and back; hostile text stored as text and set aside; 7,630 questions answered by all six builds without failure, 14 of them disputed. Names and links agree with the texts.

**What is built in.** The guide's rules for certain days and disputes are the rules of the last build. If it matches the key, that shows that the program follows the rules, not that the rules are best.

**Writer's folder:** scratchpad `iekg-questions/`: texts.jsonl, schema.json, phrases.json (same hashes), guide.md `c1f97e5d36273a8c214ebe91e2ada202a97d780d2ba27056bb9453c78790d764`, check.py `112ed1936edc4906b91988e19484a79563f35446392bc3b637ecff7aae0a3a61`. Before handing it over I ran the last build over all days only to see that the quotas can be met.

**Settling, written before any question exists.**
1. Question faults first: a question that breaks the guide's form, or that cannot be read in one way only, is sent back to the writer without a hint at the answer, and answered blind again.
2. Writer and blind reader agree on word and entries: that is the key. Texts and reasons may differ.
3. They differ: I go through the guide's rules in order, using the texts alone, before running any build on the question. If a rule decides, that answer is the key, and the rule's number is recorded.
4. No rule decides: the question is dropped and counted as dropped. It is not replaced.
5. Agreement before settling is printed on the page. The key gets a hash before the first build answers.
6. If a build and the settled key then differ, the key stays. A key that turns out to break a written rule is reported as such with both answers; it is not silently changed.
7. Score: word and entries both right. For a disputed question the entries must match too. For "supported", the build's cited texts must give the same answer alone.

**Who made it.** Texts, claims and timeline were written by a language model (the author of this lesson). The questions and the blind answers come from two more runs of language models. No person has checked them. The page says so.

**Blind reader's folder:** scratchpad `iekg-answers/`: the same three files and a guide with the same rules, without the quotas (they would give answers away), SHA-256 `522de42a2b2f5cf45f4e4e8a6adc6c29ec42ad4ade20fb7d5867eb385a401b7e`. The coordinator adds `questions.jsonl` only.

## 19. The 32 questions: agreement and settling (24 December 2026, 05:48, before any build was scored)

Files received: questions `3c3b3391…fe42b`, writer's key `4c0903c0…31e23`, blind reader's answers `26291df5…46ad1` (full hashes in data-provenance.md).

**Agreement before settling:** answer word 32 of 32; word and entries 32 of 32; the same texts 30 of 32. The two others (q02: d17 with d26 or with d27; q23: d7 or d28) are two smallest sets of equal size. Both are accepted. Writer and reader are two runs of language models with the same guide, so this shows that the guide can be followed in one way, not that a person would agree.

**Rules for the five places both found unclear, applied to all 32.** No answer changes.
1. Taking one side of a dispute rejects only the start or end that conflicts. What the other text states about its own day stays. Reason: a text can be wrong about a date and right that somebody works there.
2. In a disputed move from A to B, the later date for B does not make A last longer. A counts only where a text states it. Reason: rules 1 and 4 of the guide; silence states nothing. So q05 is disputed between Turku and "not stated".
3. Two statements in the plain present, with no end between them: certain on all days from the first to the last. Reason: the certain rule of the phrase table; the first statement is itself a latest possible start.
4. Teaching at a school is a job there (works_for). Leading an organisation is its own relation and is not also counted as a job. Reason: the schema says what each relation means and derives nothing.
5. The texts for "latest" need not show that nothing later exists. That is read from the whole set.

**Settled key:** `key.jsonl`, SHA-256 `fcce7a396bdda5eaffdc51ac90df6fe03e79e7772f017bd56573b88910741190`: the writer's key with the second text sets added. Scoring follows, once.

## 20. Results and changes during the build (24 December 2026)

**Questions, scored once** (`ask.py`, `answers.json`): right (right and supported), in the order newest, newest up to the day, most reported, most reported near, ranges with a count, ranges with "disputed". Latest 8: 8(8) 8(8) 7(7) 8(8) 8(8) 8(8). Day 6: 6(4) 6(4) 6(4) 6(5) 6(6) 6(6). Two steps 6: 5(3) 5(2) 4(3) 5(4) 6(6) 6(6). Yes or no 8: 7(7) 6(6) 6(6) 5(5) 8(8) 8(8). Disputed 4: 0 0 0 0 0 4(4).
No build decided one of the five clarified points differently in a way that these questions show, except that only the last can say "disputed".
Of the nine questions whose key is "not stated" or "disputed", the build "newest up to the day" gave a definite answer to six; four agree with the timeline, two do not.

**Changed after a first run, said here because the design planned otherwise**
- `one_link.py` first asked for the first day of each month and showed zero damage for d3, d4 and d7. The lab showed damage for the same links. The monthly grid had missed stays of a few days. It now asks for every day and for the latest state. No setting was chosen by the result. The comparison with persons of other names was dropped.
- `audit.py` was rewritten to draw all repeats at once, because the first version did not finish in 170 s. Same seed base, 5,000 repeats, ten graphs. Its random stream differs from the pilot's.
- `one_day.py`, `query_graph.py`, `ask.py`, `copies.py` are new and were not part of the frozen files.
- The drawing "overwritten or ended" became the third control of lab A.
- The two question files of the other agents are published as `key.writer.jsonl` and `answers.reader.jsonl`.

**Not according to the rules of the machine:** `one_link.py` ran 48 s outside `heavy.sh`; it had been expected to take about 15 s.

**Six worlds:** `which_value.output.txt`, run once with the frozen settings. The windowed count is never clearly behind; it contains two of its rivals as settings (0 days and 1,000 days), and the page says so.

**After the closure review (round 1).** The reviewer answered the 32 questions without the key and differed in q09 (Turku), q22 (Karin Holt) and q31 (yes). These answers are fair in everyday speech. The frozen key and the scoring stand. `everyday.jsonl` holds the three, and `ask.py` counts both ways: 26, 25, 23, 24, 28, 32 by the rules; 29, 28, 26, 27, 27, 29 with the everyday answers. The table therefore does not show that the last build is the better method.
Dong et al., §4.4 on 20 false positives, reopened: 10 not errors (5 further right values that Freebase lacked, 3 more specific, 2 more general); 8 extraction errors, 1 wrong value in Freebase, 1 undecided.
