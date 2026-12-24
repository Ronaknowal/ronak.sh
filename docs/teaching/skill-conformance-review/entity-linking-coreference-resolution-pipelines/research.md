# Entity Linking & Coreference Resolution Pipelines: design (stage 1)

Status: **DESIGN READY, 24 December 2026.** Nothing built and no model run. The only code run was a throwaway check of the cluster scores (section 6). Topic id `entity-linking-coreference-resolution-pipelines`. The curriculum entry is a title only, so scope comes from the module's ownership map.

## 1. Learner, outcome, scope

Learner: can find name spans in text and has met mentions and clusters, but has never tied a span to a record.

By the end the learner can:
1. turn a name in a document into a list of possible entries, and measure what that list loses;
2. choose an entry or say that none fits, with a cut-off chosen on other documents;
3. compute MUC, B-cubed and CEAF by hand and say what each one overlooks;
4. find which stage of a pipeline costs most by putting right answers in, without adding up gains that do not add.

First-pass route: sections 1, 2, 3, 4, 6, 7. Deeper branches, marked on the page: chains over long documents (end of 5), current systems (8).

### Overlap decisions

| Part | Where it is taught | What this lesson does |
|---|---|---|
| Finding name spans, exact match, pooled counts, F1 | Text Classification, NER & Sequence Labeling | Uses its span form (end excluded) and match rule; one recall line |
| Mention, antecedent, cluster, pair and ranking models, links making clusters | Syntactic Parsing & Coreference Resolution | Recalls the merge in one sentence. Trains no coreference model. Owns the three scores that lesson hands over |
| No-answer threshold, coverage and risk | Question Answering & Reading Comprehension | Reuses the threshold; new here: the two causes of NIL, and grouping unlisted people |
| Match key, casefold, character pieces, Jaccard | Text Preprocessing | Uses them to look up names |
| Matching near-copies of documents | Data Curation & Deduplication | Not taught; contrast in one line: near-copies share text, two people can share a whole name |
| BM25, dense search, rerankers, recall at k in search | Hybrid Search; Embedding Models & Vector Databases; Sentence Transformers (planned) | Uses encoder and reranker as finished tools; candidate recall defined for entries |
| Comparing two partitions by pair counts (ARI) | Clustering Evaluation & Validation | One bridge: there both sides hold the same objects; here a side can miss or invent mentions |
| Best one-to-one assignment | Object Detection | CEAF uses it; shown on a 3-by-3 case, then the SciPy call |
| Merging linked groups in code | Disjoint Sets & Union-Find | Link only |
| Alias merging in a graph index | GraphRAG & Agentic RAG | Its one bullet names the problem; no scoring or NIL there |
| Relations between linked entities | Relation Extraction (planned) | Stop at (mention, entry or NIL, cluster) |
| Merging facts and records into a graph | Information Extraction & Knowledge Graphs (planned) | Stop at the same place; no fact merging, no graph |

Search of all topic files found no published lesson that teaches candidate generation, NIL, MUC, B-cubed or CEAF.

## 2. Prerequisites (exact catalogue titles)

1. Text Classification, NER & Sequence Labeling
2. Syntactic Parsing & Coreference Resolution
3. Evaluation Metrics (Precision, Recall, F1, AUC-ROC, AP, R², MAE)
4. Embedding Models & Vector Databases (what a sentence vector and a cosine are)

Helpful, not required: Text Preprocessing & Cleaning (Tokenization, Normalization, Deduplication); Question Answering & Reading Comprehension; Hybrid Search (Dense + Sparse + Reranking). Sentence Transformers & Dense Retrieval (E5, GTE, BGE) is not in the manifest today: mention as "(planned)" with no link, or replace item 4 with it if it is published by build time.

Text Classification and Question Answering: plain topic links, no anchors, until their reviews say ACCEPT.

## 3. Running example (invented; written by a language model, and the page says so)

The archive of an invented harbour county, Harrow Vale. One document runs through every section:

> **Orla Tasker** brought the Linnet in on Friday. **Tasker** had commanded it for nine years. The hull went to **Tasker & Daughters**, and a pupil, **Ned Tasker**, painted the rail.

Entries: Orrin Tasker (bridge engineer, the most often linked), Orla Tasker (ferry captain), Tasker & Daughters (boatyard). Ned has no entry. So the four names need three entries' worth of thought: a full name; a surname whose commonest entry is wrong; a firm; and a person nobody has listed. Right clusters: {1, 2}, {3}, {4}. The Linnet is a vessel and outside the annotated types (person, organisation, place); the guideline says so.

## 4. Concept ladder and sections (nine)

| # | Section and main idea | Needs | Adds | Leads to |
|---|---|---|---|---|
| 1 | **Four names, three kinds of answer.** A span is text; an entry is one particular thing. Walk the document from spans to answers once, by eye | spans | knowledge base, entry, link, NIL; the two jobs (same as each other? same as which entry?) | Where do the possible entries come from? |
| 2 | **Make a short list.** Look names up in a table of titles and other names, then by shared character pieces. If the right entry is not on the list, no later stage can choose it | 1, match key | alias table, candidate list, candidate recall at k as a ceiling | Three Taskers are listed. Which one? |
| 3 | **Choose with the commonest entry and with the text.** Count-based commonness works until the rare one is meant; context compares the document with each description | 2, cosine | commonness, context score, a weighted sum worked by hand, two-pass encoder idea; results by clue type | A best score always exists. What about Ned? |
| 4 | **Nothing fits.** Same surname in the table but another person, or no candidate at all. A cut-off trades wrong links for missed links | 3 | NIL cut-off on dev, the two NIL cases, NIL precision and recall, always-NIL baseline | "Tasker" alone is hard; the full name was one sentence earlier |
| 5 | **Let the document help.** Group the names first, then link the group. One right group lends evidence; one wrong group spreads an error to every member. NIL names need groups too | 3, 4, clusters | group-then-link, pooled evidence, NIL cluster; deeper: windows over long documents | How good is a grouping? |
| 6 | **Score a grouping three ways.** Count missing links (MUC), look from each mention (B-cubed), pair whole clusters one to one (CEAF) | 5, precision, recall | key and response, the three scores by hand on eight mentions, their average, one blind spot each | Which stage should be fixed? |
| 7 | **Put the right answers in.** Replace one stage at a time and in combination; read documents before totals | 2 to 6 | right answers put in ("oracle" in papers), both-ends reading, gains that do not add | What do real systems do, and what do errors cost people? |
| 8 | **Systems in use.** Bi-encoder then cross-encoder; writing the entry's name; joint models; a language model choosing from the list. Dated table; name-only matching and its harm; what to store so that a link can be undone | 1 to 7 | how published numbers differ in what they leave out (NIL, given mentions, given lists) | Practice |
| 9 | **Practice**, then resources, references, readiness | all | | Relation Extraction |

Opening bridge: "The earlier lessons marked a name and tied a pronoun to it. Neither says which Tasker in the archive this is."

Ending links: Relation Extraction & Open Information Extraction (planned), Information Extraction & Knowledge Graphs (planned), GraphRAG & Agentic RAG, Question Answering & Reading Comprehension.

## 5. Drawings

1. The document with four marked names, lines to three entry cards, one line ending at an empty slot (section 1).
2. A name dropping through the table into a short list, with the right entry shown inside one list and outside another (2).
3. Two bars per candidate, commonness and context, stacked by weight: Orrin leads on the first, Orla on the sum (3). Illustrative numbers, labelled as such.
4. Best scores as dots on a line, listed and unlisted names, with a movable-looking cut (4). Dev results, not illustration.
5. Same document linked name by name and group first; beside it a wrong group passing one wrong entry to three names (5).
6. The scoring triptych on one set of eight mentions: a spanning set of links with one missing; one mention's two circles overlapping; clusters joined one to one with a cluster left over (6). This is the lesson's main drawing.
7. Pipeline with one stage replaced, and a grid of the 16 combinations (7).

Rules: hues that remain distinct for colour-blind readers, no green, shape or line style as well as hue, legible at 390 px with a 32 px font. Explanation follows each picture.

## 6. Scoring worked example (checked)

Mentions 1 to 8; key {1,2,3,4}, {5,6,7}, {8}. Values below come from a small from-scratch scorer using exact fractions and trying every assignment. It gives the published worked example of Pradhan et al. 2014: MUC 0.40, B-cubed 0.42 / 0.50, CEAF-m 0.57 / 0.50, CEAF-e 0.65 / 0.43 (recall / precision).

| Response | MUC F1 | B-cubed F1 | CEAF-m F1 | CEAF-e F1 |
|---|---:|---:|---:|---:|
| exactly the key | 1.000 | 1.000 | 1.000 | 1.000 |
| joins the four with the three | 0.909 | 0.727 | 0.625 | 0.691 |
| joins the three with the single | 0.909 | 0.897 | 0.875 | 0.743 |
| splits the four into two pairs | 0.889 | 0.857 | 0.750 | 0.762 |
| moves mention 4 to the second cluster | 0.800 | 0.812 | 0.875 | 0.905 |
| everything together | 0.833 | 0.578 | 0.500 | 0.333 |
| everyone alone | undefined precision, recall 0 | 0.545 | 0.375 | 0.345 |

The teaching point needs no opinion: MUC gives the first two joins the same score, and the others do not. MUC and B-cubed put the split above the moved mention; both CEAF scores put them the other way round. "Which response is better" has no answer until the use is named.

Definitions to state exactly: MUC recall = sum(size − parts) / sum(size − 1), parts counted against the other side, absent mentions each a part of their own; precision swaps the sides. B-cubed averages over the key's mentions for recall and the response's for precision; an absent mention scores 0. CEAF-m uses shared mentions; CEAF-e uses 2·shared / (sum of sizes); each cluster is used at most once. The usual average is of the F1 of MUC, B-cubed and CEAF-e.

Undefined values: print "undefined" when MUC has no links on a side, rather than a silent 0. When averaging, follow a stated convention (0) and say so.

## 7. Labs (three; no predictions asked)

| Lab | Question | Model | Controls (under the visual) |
|---|---|---|---|
| A. List and cut-off (after 4) | What does a longer list or a stricter cut-off change for one name and for all dev names? | Saved dev scores from programme 2; list and decision recomputed in the browser | name; list length k; cut-off |
| B. Move a mention (after 6) | Which score notices which mistake? | Eight mentions; three scores computed live, with the counts behind each | tap a mention then a cluster; preset responses; reset |
| C. Put right answers in (after 7) | Where did this error start? | Saved results for all combinations on the running document, with the test total beside it | three switches: names, groups, list. What remains after all three is choice |

Lab B's JavaScript is compared with the Python scorer on all 4,140 partitions of eight mentions. A and C are compared with saved Python results in every state.

## 8. Data

- **Knowledge base:** 72 entries: 24 name families of three that share a short name. Each has a title, type, other names, a description of 15 to 25 words and an invented count of earlier links. The counts are ours, so the commonest-entry result describes our mix, not the world; published figures sit beside it.
- **Documents:** 60, of 60 to 100 words, about six names each: 20 dev (8 families) and 40 test (the other 16). No family crosses the split. The running document is a dev document and counts in no test number.
- **Guideline:** person, organisation and place names; longest name span; every name annotated with span, entry or NIL, and cluster. Pronouns and descriptions such as "the captain" are not in the key: Syntactic Parsing teaches them, and no pretrained coreference model is on this machine. The page says that the measured grouping is of names only.
- **Test quotas, set before writing:** 30% of names NIL, half of these sharing a listed short name and half with no candidate that looks right; of the listed short names, half mean the commonest entry. Each short name has one clue class: shared word with the right description; paraphrase with no shared content word; only another name in the document decides; shared word with a wrong entry. A quarter each.
- **Grouping traps:** in 12 test documents two people or firms share a surname.
- **One right answer:** a second blind pass answers every name from document and knowledge base alone, without the key. The author does this in a fresh, shuffled listing. Disagreements are reworded or removed before the freeze. This is not independent annotation, and the page does not call it agreement.
- **Giveaway checks before the freeze (no encoder):** title spelling only; commonest entry; first listed; entry type only; document position; always NIL; descriptions with the document replaced by another one. Entry order is shuffled with seed 7. The swapped-document arm must stay within 10 points of commonest-entry accuracy on names with two or more candidates. Print them all.
- **Freeze:** SHA-256 of every data file goes into `data-provenance.md` before any encoder scores anything.
- **Dev floor and ceiling:** if the best dev arm is above 95% or below 30%, revise documents once, on dev evidence only, and freeze again. Disclose it. Test is never opened for that decision.
- No real people, firms or places are intended. At build, change any name that is plainly a known person or firm.

Why not real data: no entity-linking set is on this machine and downloads are not allowed. Published results in section 8 of the lesson supply the outside view.

## 9. Programmes and fixed settings

No training. Processor only (`CUDA_VISIBLE_DEVICES=-1`), four threads, offline. Outputs save every name's answer.

**P1 `cluster_scores.py`** (seconds). From-scratch MUC, B-cubed and CEAF; SciPy `linear_sum_assignment` as the library route for the matching. Tests: Pradhan's example, the table in section 6, brute-force matching on 500 random cases, absent and invented mentions, empty sides, a mention in two clusters (refused), non-list input (refused).

**P2 `choose_entry.py`** (estimate: under 3 minutes). Right spans given, each name alone.
- Lists: alias table after match key first, then titles by Jaccard of character 3-grams, up to k. Main k = 8. Candidate recall reported at 1, 2, 3, 5, 8 for exact title, alias table, 3-grams, and both together, on listed names only.
- Four choosers: (a) commonest entry; (b) weighted word overlap (tf-idf from the 72 descriptions); (c) all-MiniLM-L6-v2 cosine; (d) ms-marco-MiniLM-L-6-v2 cross-encoder.
- Equal care for b, c and d: the same two text windows (the sentence; the whole document), the same commonness weights 0, 0.25, 0.5, 1, 2, and the same NIL rule. Each text score is standardised by its dev mean and spread; commonness is log((count + 1) / (list total + list size)), standardised the same way. Arm (a) gets the NIL rule too.
- NIL when the best score is below the cut-off or the list is empty. Cut-offs tried: midpoints between dev best scores, plus both ends. Selection: dev accuracy with NIL as an answer; ties go to the sentence, then the smaller weight, then the lower cut-off.
- Main measure: accuracy over all right-span names, NIL included. Also: accuracy when the right entry is listed; NIL precision and recall; each clue class with counts.

**P3 `link_document.py`** (estimate: under 4 minutes). Four stages in order: D detect (dslim/bert-base-NER, first-token label, legal BIO decoding, MISC dropped), G group, L list, C choose.
- G: a later shorter name joins the nearest earlier name that contains all its words and does not clash in predicted type; identical names join; otherwise it starts a group. No threshold to tune.
- Group linking: list from the group's longest name; each member's text score averaged; the group shares one answer. Compared with linking each name alone and then grouping equal entries.
- C uses the encoder arm (c or d) with the higher dev accuracy; ties go to c. The simple arm (b) is run through the whole pipeline as well.
- Right answers put in: all 16 combinations of D, G, L, C. Right D: key spans. Right G: key clusters restricted to the spans present. Right L: the right entry is added in the last place if absent. Right C: the right entry if listed, else NIL; for a mixed group, the answer of most members, ties to the earliest. An invented span answers NIL. All four right must score exactly 1; tested.
- Main measure: F1 over (document, start, end, entry), links to entries only. Beside it: NIL precision and recall, and the three cluster scores over names. Clusters are counted per document and pooled.
- Read from both ends: gain when only one stage is right, and loss when only that stage is real.

**Intervals:** paired, 10,000 resamples of the 40 test documents, seed 7, 95%. They describe these documents and this knowledge base only. Because names of a family recur, also print the range when each family is left out in turn. If the interval includes 0 the page says "no difference found".

### Comparisons fixed before scoring, and what the page says

| Question | If as expected | If not |
|---|---|---|
| H1. Better encoder arm against word overlap, right spans, each name alone | It wins, chiefly on paraphrase clues; show that class and the wrong-word class | "On these documents counting shared words did as well." Keep it as the default and show where each fails |
| H2. Group first against each name alone, same chooser | It helps short names | If it hurts: count names rescued and names dragged down, and show the documents with two people of one surname |
| H3. Which single right stage lifts link F1 most | We expect choice | Name the stage that did. If intervals of the top two overlap in the paired difference, say no single stage stands out |

Before each total, print the per-document table: improved, worse, unchanged, with the three largest changes in each direction read in full. Any cause offered is labelled untested unless a replacement run tests it.

**Ordinary route shown on the page:** `transformers` token-classification pipeline and `sentence_transformers` encode, matching the from-scratch route's answers on the running document.

## 10. Practice (eight; answers kept with the questions at build)

1. Trace: a short table and a name; write the list and say which stage lost the right entry.
2. Compute: combine commonness and context for three candidates; find the weight at which the answer changes.
3. Choose a cut-off from ten dev scores for a stated cost of wrong and missed links.
4. Diagnose: four unlisted names; which are "listed name, other person" and which have no candidate?
5. Compute all three scores for a new response with one absent and one invented mention.
6. Judge: two responses with opposite rankings; choose for a search index and for a payments check, with reasons.
7. Debug: a replacement study adds up its gains to over 100%; explain and repair the claim.
8. Transfer: design linking for a small clinic's supplier list: data split, NIL, baseline, what is stored, who can undo a link.

New names and numbers in every item; none reuses a table in the body.

## 11. Terms and symbols introduced

knowledge base (KB); entry; other name / alias table; candidate, candidate list; candidate recall at k; commonness (papers: prior); context score; link; NIL; NIL cluster; key and response; MUC; B-cubed; CEAF-m, CEAF-e; CoNLL average; right answers put in (papers: oracle). Symbols: k for list length, with "list length" repeated beside it; w for the commonness weight; τ for the cut-off as in Question Answering; K and R only inside the scoring section for one key and one response cluster (K means classes elsewhere, so it is redefined there).

## 12. Claim ledger (all accessed 24 December 2026)

"Text" = the paper's text was read directly for the parts used. "Tool" = answer from a page-reading tool, not checked against raw text; recheck before a number goes on the page.

| Claim | Source | Read |
|---|---|---|
| Two rough stages; commonness from link counts; it fails when context points to a rarer entry; MUC ignores singletons and favours large chains; the average of MUC, B-cubed, CEAF-e | Jurafsky & Martin, SLP3 ch. 24, https://web.stanford.edu/~jurafsky/slp3/24.pdf | Text, §24.7, 24.8 and part of 24.2 |
| MUC defined by the fewest links needed; absent mentions become parts of their own | Vilain et al. 1995, https://aclanthology.org/M95-1005.pdf | Text, through the start of the precision part |
| CEAF: best one-to-one alignment, solved by Kuhn-Munkres; MUC favours fewer entities; B-cubed can use an entity more than once | Luo 2005, https://aclanthology.org/H05-1004.pdf | Text, §1 to 2.1; formulas garbled in extraction, checked through Pradhan |
| Worked example and all four scores; variants and bugs changed published values | Pradhan et al. 2014, https://aclanthology.org/P14-2006.pdf | Text |
| One cluster for everything gave MUC F1 87.91 on CoNLL 2012 key mentions, above the best system then; CEAF ignores right decisions in unaligned clusters | Moosavi & Strube 2016, https://aclanthology.org/P16-1060.pdf | Text, §1 to 6 |
| Bi-encoder list, cross-encoder choice; recall at 64: 82.06 against BM25 69.13; TACKBP-2010 score covers listed entities only; larger k raised recall while ranking tended to fall | Wu et al. 2020, https://aclanthology.org/2020.emnlp-main.519.pdf | Text, §4 to 7 |
| Split of errors into wrong link, link as NIL, NIL as link, missing, extra; links scored without NIL; keeping only names whose right entry is listed raised one system's precision from 67.5 to 79.7; paired tests permute whole documents; coreference helps short names | Hachey et al. 2014, https://aclanthology.org/P14-2076.pdf | Text, §2 to 7 |
| Joint linking and coreference: about +2 mention F1 and +5.5 cluster-level F1 on DWIE; on names whose right entry was missing from their own list but on the list of another name in the group, 0 alone and 57.6% with the joint global model; NIL links not evaluated | Zaporojets et al. 2022, https://arxiv.org/pdf/2108.13530 | Text, main paper |
| TAC 2015 scored listed and NIL entities as clusters with mention CEAF; a system is rewarded only for the best cluster of a split entity | Ji et al. 2015 overview, https://tac.nist.gov/publications/2015/additional.papers/TAC2015.KBP_Trilingual_Entity_Discovery_and_Linking_overview.proceedings.pdf | Text, scoring passages only |
| Commonest-entry baseline: 63.8 disambiguation accuracy against 89.2 for the best system, average of five sets; 100% error on rare entries, by definition; on AIDA-CoNLL many links counted as wrong, because the key said NIL, were right: the key was incomplete or out of date (corrected after closure round 1; first noted the wrong way round) | Bast et al. 2023, https://arxiv.org/pdf/2305.14937 | Text, §1 to 6.2 |
| NIL has two kinds, missing entity and phrase that is no entity; training without NIL examples harms NIL accuracy | Zhu et al. 2023, https://arxiv.org/abs/2305.15725 | Tool |
| On whole books cluster scores fall far below the same system in windows | Martinelli et al. 2025, https://arxiv.org/abs/2507.12075 | Tool |
| Language model chooses from a list with a "none" option; list recall caps it; on ESCO always answering unknown (44.57) beat the system's best (39.36) | LELA, January 2026, https://arxiv.org/abs/2601.05192 | Tool, first part only |
| Systems lose most of their score when a ready-made candidate set is removed | https://arxiv.org/abs/2404.11061 | Tool |
| An entry can be found by generating its name | De Cao et al. 2021, https://arxiv.org/abs/2010.00904 | Abstract only |
| A credit bureau compared only first and last names with a sanctions list; 8,185 people in the class, 1,853 had reports sent to creditors | US Supreme Court, No. 20-297 (2021), https://www.law.cornell.edu/supremecourt/text/20-297 | Tool |

The court case is captioned with a private person's name. The page describes it by court, year and number and does not name the person.

Our two NIL cases (same name, other person; no candidate) are both the "missing entity" kind. Phrases that name nothing appear only through wrong spans from D. The page says this.

## 13. Not read, or read in part

- Bagga & Baldwin 1998 (B-cubed): not opened. The definition is from Pradhan and SLP3, and it reproduces the published example.
- Search snippets only, so not cited: TAC 2016 overview, arborescence-based clustering (2109.01242), NASTyLinker, ELEVANT, GRASP.
- GENRE beyond the abstract; LELA's later part.
- Text Classification: section 11, the endings and part of 10. Question Answering: sections 1 to 4 and 12 on. Text Preprocessing: sections 5 to 7. RAG, RAG ingestion, link prediction and Data Curation: searched for the topic's terms, not read in full. Clustering Evaluation, Hybrid Search, Embedding Models, Disjoint Sets, Network Flow: headings; Object Detection: headings and the assignment paragraph.
- Relation Extraction's design: no design file was in its scratch folder, so that border rests on the ownership map.
- Skill references `review.md`, `workflow.md` and `portfolio-adapter.md`: to be read before the build.

## 14. Questions for the reviewer

1. The measured grouping covers names only, by rule, because no pretrained coreference model is here and Syntactic Parsing's scorer was trained on generated stories. Is that enough for the title, or should that scorer be run as a transfer test?
2. Is zero training right, or does a small trained chooser teach something the four arms do not?
3. Clue classes at a quarter each make every total a property of our mix. The design reports classes first and total second. Enough?
4. Three scores by hand in one section: keep them together (the contrast is the point), or split CEAF off?
5. 60 documents and 72 entries: enough for paired intervals, or should effort go to more documents with fewer names?
6. Is the unnamed court case the right harm example?

## 15. Build notes

Port 7362, folder `dist-entlink`. Files: `src/learn/data/topics/entity-linking.jsx`, labs under `src/learn/components/lesson-labs/`, programmes in `public/learn-code/entity-linking/` with README and `data-provenance.md`. Installed already: transformers 5.5.4, sentence-transformers 6.0.0, SciPy 1.16.2. All four local models present; P2 and P3 need three of them.

## 16. Stage 2: answers to the design review (24 December 2026)

Where this section and an earlier one differ, this one holds.

1. **Name in the scored text.** Every text arm, shared words included, scores "name. window". `linking.py` checks for all 64 documents and both windows that two different names never ask the same question.
2. **Coreference by hand.** The running document now has "She was tired" and "The captain", "The yard", "it". The eight scoring mentions are its words. A wrong group and what it does to "She" is drawn in section 5. "Names only" is said once, before the first result. No scorer from another lesson is run.
3. **Route.** Section 5 is on the shorter route; long documents are its only deeper branch.
4. **Long documents.** One worked case with overlapping windows, one join and one failure. Whole-book figures read at the source by the author before they go on the page.
5. **Mix.** Results by kind of clue, as counts; the total stands beside the mix; no general claim about encoders or costliest stages.
6. **List stage can fail.** Families of four, list of three. 11 of 120 listed test names are forms that the table lacks (9%; the review suggested 15%); with the entries that fall off the list, 16 of 120 cannot be reached.
7. **Power.** 18 test families, 46 documents, 193 names. Intervals over documents and over families, conclusion from the wider. Differences under about 8 points are not claimed. The 16 combinations are not ranked.
8. **Stage comparison.** All six pairs in the same resamples. A stage is called first only if it leads each of the others in at least 95% under both ways of resampling.
9. **Replacements.** Types belong to D. Right L takes the last place of a full list. Commonness is log(links + 1), without any list term. Order of the list never counts; equal scores go to the lower id. Mistakes of the real choice are printed as three counts. All four right must give exactly 1 (asserted).
10. **Gains.** The small chain (.90, .95, .90, .70) comes first, then our stages repaired first and last.
11. **Equal care.** Window, weight and cut-off are chosen separately for name by name and for groups. Raw cross-encoder output. Ten settings per arm printed.
12. **Scoring section.** Missing and invented mentions, undefined cases, version named, aligned inside documents.
13. **Sources.** Corrected as listed in the review; see the page's table and references.

Also taken: practice 3 changed, Word Embeddings instead of Embedding Models as a prerequisite, court case by court, year and number.

### Changes of the plan made while writing the material, before any model saw it

- 100 entries (25 families of four), 64 documents (18 dev, 46 test) instead of 72 and 60.
- A fifth kind of clue, C: no clue near the short name, but the full name came earlier in the document. It is the case that grouping is meant for.
- Test names: 44 full titles; 65 short listed names (W 8, P 14, N 16, X 13, C 14), of which 20 mean the commonest entry (31%, not the planned half); 11 forms that the table lacks; 73 without an entry (38%, not 30%; 20 share a listed short name, 53 do not). So commonness is worth less here than in most real text.
- The table is used first; pieces of titles only when the table has nothing (Jaccard at least 0.3).
- First names in a document are always listed. No arm uses the position.
- Second reading: the short, altered and unlisted names were answered from a shuffled listing printed without the answers. The reader was the same language model that wrote the texts, and it had written the key earlier in the same session, so this was not blind. It can only show ambiguity. The 62 full titles were not answered one by one. Compared with the key by script: no short, altered or unlisted name differs. **Correction:** the first version of this line said that no answer had changed before the comparison had been run. The comparison was run after the freeze and before any model had scored anything (`evidence/second-reading.txt`); it led to no change of the texts.
- Checks without a model: `evidence/checks-before-models.txt`. Shared words with another family's document: 10.5 right of 37 (dev), 15.8 of 87 (test), against 7 and 20 for the commonest entry. Within the 10 points allowed.
- Hashes and time: `evidence/freeze.txt`, taken before any model ran.

### What the page will say, written before scoring

- **H1, better model arm minus shared words, each name alone.** If the wider interval is above 0 and the lead is at least 8 points: "ahead on this mix", followed by the counts by kind. If it includes 0: "no difference found", shared words stay the default, and the page shows where each fails. If it is below 0: "counting shared words did better here", and a note that the models were trained for other questions.
- **H2, group first minus name by name.** Above 0: grouping rescued n and lost m names. Includes 0: "no difference found", with n and m. Below 0: "grouping did harm here", with the documents in which it did.
- **H3, first repair.** A stage is named first only by rule 8; otherwise "no single stage stands out".
- **Dev outside 30 to 95%** for the best arm: rewrite the guide and all documents, before test is scored.
- No cause is given for a result unless a replacement run tested it.

## 17. Results (24 December 2026)

Order kept: material, checks, hashes (`evidence/freeze.txt`), plan and outcome texts (section 16), practice texts (`*.dev.txt`), power with the practice spread (`power.txt`), hashes of programmes, settings' inputs and saved scores (`before-test.txt`), then the test part once (`*.test.txt`). `score_pairs.py` had already computed the raw model scores for the test texts together with the practice texts; they were neither compared with the key nor looked at before the test run.

- Practice: best chooser 58 of 70 (83%); inside 30 to 95%, so no text was rewritten.
- H1: 147 against 136 of 193, +5.7 points; by texts -1.6 to 13.2 (the wider), by families 0.5 to 11.7. Outcome text "no difference found". The two networks are level at 147.
- H2: 158 against 147, +5.7 points; 2.1 to 9.2 and 2.3 to 9.0. Outcome text "rescued 13, lost 2". The effect is under the 8 points this test can settle, so the page claims a direction and no size, and says that 10 of the net 11 come from the kind C names.
- H3: choice leads all others in more than 99% of draws both ways. The page adds that the texts were made hard for the choice.
- Unplanned: right names lower the score when the choice is right (0.933 to 0.924). Read in the texts: two wrong types had kept two names of t26 out of a wrong group; t39 is of the same kind.
- After the results, no programme, setting or text was changed.

## 18. Second test: plan, written before its texts exist (24 December 2026)

Reason: closure round 1. In the first test an unlisted person never bears a name of the table, so a rule that reads no text gets 137 of 193.

**Who does what.** The author of the lesson writes the guide, the quotas, the programs and nine more practice texts (`practice_2.txt`, 34 names). A separate agent writes 24 texts with the key. A third links them blind. All three are instances of the same language model; the page says so. The writer is not told how any method works or did. Families of entries are the 18 of the first test, with new subjects; the seven practice families are kept out. The archive is therefore not new to the author, but no setting was ever chosen on these 18 families.

**Settings.** `compare_ways.py`. Seven ways: commonest entry; shared words, two vectors and reading together, each on the sentence and on the whole report. Each way chooses for itself, on the 70 + 34 practice names only: list from the table, or table and then pieces of titles; weight (0, 0.25, 0.5, 1, 2); cut-off (every midpoint, and both infinities). Ties: table only, smaller weight, lower cut-off. The same again for groups. Beside them a rule that reads no text: look the name up, commonest entry, found nothing means no entry. It has nothing to set. The chosen settings are in `evidence/compare_ways.practice.txt`.

**Measures.** Right answers of all names; by kind; "no entry": said and right. Four comparisons, in this order:

1. the way with the most right answers in practice (first named if equal) minus the rule;
2. reading together minus shared words, on the same text: on the report and on the sentence;
3. reading together, report minus sentence;
4. the way of comparison 1, grouped first minus each name alone.

**Judge.** 95% intervals from 10,000 redrawings of texts and of families; the wider of the two judges. With 24 texts an interval of about 10 points to each side must be expected (first test: about 7 with 46 texts), so only large differences can be settled. Counts by kind are described, not tested.

**What the page will say.**

- Judge above 0: "ahead", with the names. Judge includes 0: "ahead here (or behind here), but this test cannot settle it; that does not show the two are equal". Judge below 0: the other one is ahead.
- Comparison 1 not above 0: the page says that reading the text did not pay for itself here against a table and a count, and gives the kinds in which the rule must fail (other-near, other-far, other-full, and most near and far names).
- Whether the cut-offs chosen in practice refuse the unlisted people under listed names is told in counts, whatever they are. If few are refused, the page says that no way tried here knows when to refuse.
- If the first and the second test disagree about an order, both are printed, and the page says what differs in the texts.
- Names on which the blind reader and the key differ: read again by the author before any scoring. A name whose text allows two answers is left out for every way and counted on the page. The key is changed only if it contradicts the text. Every change is listed in the evidence.
- The texts are scored once. No program, setting or text changes afterwards. The writer's texts are sent back only for a fault of form or an unfair clue found before scoring.

**Settings chosen on the 104 practice names** (each name alone; list, weight, cut-off; right in practice): shared words, sentence: table, 0, -0.35, 71; report: table, 0.25, -0.64, 77. Two vectors, sentence: table then pieces, 0.25, 0.08, 77; report: table, 0.25, -0.34, 76. Reading together, sentence: table then pieces, 0, 0.31, 81; report: table, 0.25, none, 75. Commonest: table, 62. So comparison 1 is reading together on the sentence minus the rule. Groups and full digits: `evidence/compare_ways.practice.txt`. Program, settings, plan and the two sealed folders are hashed in `evidence/freeze-second.txt`, before the writer started.

## 19. Second test: steps before scoring (24 December 2026)

The texts have arrived and are form-checked; the blind reader agrees with the key on all 104 names. The author has not opened the texts when writing this paragraph. The writer reported that many unlisted people are ruled out by being children. **Extra check, fixed now:** `age_words.py`, with its list of words written before reading the texts. A simple rule says "no entry" when the sentence (or the report) holds a word for youth or age, and otherwise goes by the look-up rule. It is reported beside the other simple rules. The results of all ways are also counted without the unlisted people whose sentence, or whose report, holds such a word, whatever the rule reaches; the page prints them if this rule beats the plain look-up rule by five names or more. The word list is not changed after reading.

**Reading before scoring.** The author read all 104 names against the archive, with the key in sight. No method had been run on them. Key and blind reader do not differ anywhere. The six names that the reader called least tightly fixed:

| Name | Decision | Reason |
|---|---|---|
| f04, 3, Dorothea Windlestraw | keep, win2 | full title; hands novels to stranded passengers, as a librarian would; nothing speaks against her |
| f06, 4, Bexhollow | keep, unlisted | "she", "as she had promised": the woman of 88 named two sentences before; nothing points to the violin maker |
| f08, 5, Thornquay | keep, unlisted | "his boot", and he gives back a tooth of the whale: the docker who carried its tail; a photographer is not in the story |
| f15, 4, Agnes Kettlebrook | keep, ket2 | full title; ties the cord at a birth, and the entry is a midwife |
| f24, 1, Larkspire | keep, unlisted | she cannot swim or write: neither the diver nor the poet |
| f24, 2, Larkspire | keep, unlisted | 81, her goats: the woman of the sentence before |

No name dropped, no key changed. All 104 are scored, once.

## 20. Second test: results (24 December 2026)

Scored once; no program, setting or text changed afterwards. Outputs: `evidence/compare_ways.second.txt`, `evidence/age_words.txt`.

- Right of 104: look-up rule 38; shared words 50 (sentence), 53 (report); two vectors 57, 46; reading together 64, 41.
- Comparison 1: reading together on the sentence minus the rule +26 names, 16.8 to 34.4 (judge): ahead.
- Comparison 2: against shared words on the sentence +14, 4.9 to 22.4: ahead; on the report -12, -18.4 to -4.8: behind. The first test had +21 and +12. On the report the two tests disagree, and the page prints both.
- Comparison 3: report minus sentence -23, -30.4 to -14.3.
- Comparison 4: grouped minus alone -1, -5.0 to 3.3: not settled. First test +11. Six groups of two names; two mix two people.
- "No entry", reading together on the sentence: 40 said, 27 right, of 45. Strangers with a listed name: 15 of 30 refused. 13 listed names refused.
- Extra check: with age words the rule gets 49 (sentence) or 43 (report), 5 or more above 38, so it is on the page. Without the unlisted people whose sentence has such a word: 56 against 34 of 87; whose report has one: 44 against 28 of 69.
- `compare_ways.py first` was run while the program was being written, so before the freeze. Its first-test numbers, table-only lists included, are looked at after the first test and marked so.

## 21. After closure round 2 (24 December 2026)

No new test, no model run. Computed after the second test (`simple_rules.py`, `evidence/simple_rules.txt`):

- Always "no entry": 73 of 193 and 45 of 104. Reading together leads by 19 in the second test, 7.1 to 28.8.
- Look-up rule, spelling step of this lesson, age words in the sentence: 53. Lead 11 names, -0.8 to 21.9: not settled. (The reviewer has 54 with a spelling comparison of their own; lead 10, -1.0 to 20.6. Same conclusion.)
- The 38 follows from the quotas: 104 - 30 strangers with a listed name - 12 forms the table lacks - 24 short names that do not mean the commonest entry. This should have been said in section 18. The planned comparison holds against the look-up rule, for this mixture.
- Grouping: with the cut-off of the single names (0.31) for both, 64 against 64. With the cut-off chosen for groups (0.21): 63. In the two groups that mix two people, no answer changed between right and wrong.
