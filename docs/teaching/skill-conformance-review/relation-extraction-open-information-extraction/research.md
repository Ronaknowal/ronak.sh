# Relation Extraction & Open Information Extraction: design and plan

Status: **TRAINING SIDE FROZEN, 24 December 2026** (section 17). The design was reviewed on the same day (`design-review.md`); all 14 changes are accepted and worked in here. Test wordings come from another writer and have not been seen. Nothing has been trained. Sections 9 and 15 are the record of stage 1. In the stage 1 record: No lesson file and no training. Small checks were run for the design (section 9); one did not finish. Topic id `relation-extraction-open-information-extraction`, level intermediate. The curriculum entry is a title only, with no prerequisites, so scope comes from the module's ownership map. Title unchanged: "relation extraction" and "open information extraction" are the two halves taught. No topic note is addressed to this lesson.

## 1. Learner, outcome, scope

Learner: can mark name spans and score them, and can read a dependency tree, but has never turned a sentence into a fact.

By the end the learner can:
1. write what a sentence states as (first span, relation, second span), with the right direction, or "none";
2. test whether a relation model reads the sentence or only the names and their types;
3. label sentences from a list of known facts, count both kinds of wrong label, and say what a score on such labels means;
4. trace a lost fact to the names, the types or the relation, and state which match rule a score used;
5. pull open triples from a tree, and score them when several wordings are right;
6. choose between fixed relations and open triples for a job.

First-pass route: sections 1, 2, 3, 4, 5, the core of 6, the first half of 7. Deeper, marked on the page: the branch at the end of 5 (what noisy labels do to a learner), the joint part of 6, the scoring part of 7.

### Overlap decisions

| Part | Where it is taught | What this lesson does |
|---|---|---|
| Spans, types, exact match, pooled counts, macro, undefined scores | Text Classification, NER & Sequence Labeling | Uses the span form and rules unchanged; adds the relation and the second span to the match key |
| Several yes-or-no labels per item, thresholds, frozen or fine-tuned encoder | same | One recall sentence each |
| Trees, relation names, tree scores, how a parser works | Syntactic Parsing & Coreference Resolution | Takes a finished tree and uses the path between two words. That lesson hands us this use |
| Vectors that depend on context, layers | Contextual Embeddings | Uses the vector of a marker token |
| Annotators, kappa, adjudication, hand-written labelling rules, Dawid-Skene | Data Annotation & Labeling and Data Annotation & Labeling (Extended) | Links. Distant supervision is taught nowhere: the Extended lesson has one paragraph on labelling rules, Question Answering uses the words "distant label" for a passage that merely contains the answer. Owned here |
| Multiple-instance pooling | Audio Classification & Sound Event Detection cites it for clips | One link: a pair's sentences here are what a clip's frames are there |
| Valid JSON, schemas, constrained decoding | Structured Output & Constrained Decoding | Link. A valid record can still be a wrong fact |
| Two names, one person; which entry | Entity Linking & Coreference Resolution Pipelines (in design) | Its design stops at (mention, entry or NIL, cluster). Ours takes marked spans as given and does not resolve pronouns. Its right-answers-put-in study covers its four stages; ours covers only span, type, relation |
| (head, relation, tail) triples, predicting missing links in a graph | Link Prediction, Knowledge-Graph Embeddings & Heterogeneous GNNs | Same order of three. We say "first" and "second" because "head" already means tree head |
| Schema design, events, time, merging facts from many documents, conflicts, provenance, querying | Information Extraction & Knowledge Graphs (planned) | Not taught. We stop at a list of facts, each tied to its sentence |

## 2. Prerequisites (exact catalogue titles)

1. Text Classification, NER & Sequence Labeling
2. Syntactic Parsing & Coreference Resolution
3. Contextual Embeddings (ELMo, BERT Variants)

Helpful, not required: Data Annotation & Labeling; Data Annotation & Labeling (Extended); Structured Output & Constrained Decoding (Outlines, XGrammar). Plain topic links, no anchors, for 1 and 3 until their reviews say ACCEPT.

## 3. Opening and running example (invented; written by a language model, and the page says so)

Bridge: "The tagger in Text Classification marked four names in this note. It did not say who left what."

> Maya Chen left Cedar Labs in Porto for a job at Northwind Bank.

Four spans give 12 ordered pairs. Two state a relation in our list: (Maya Chen, left, Cedar Labs) and (Maya Chen, works_for, Northwind Bank). The other ten are "none". "Cedar Labs in Porto" is the unclear case: our guide says that a place after "in" is not enough for based_in. The page shows the rule and says that another guide could decide otherwise.

The note returns in every section: its pair is marked, its path traced, a fact list mislabels it (the list still says works_for for Cedar Labs), a missed span loses a fact, and an open triple keeps "left … for a job at".

## 4. Concept ladder and sections (eight)

| # | Section and main idea | Needs | Adds | Leads to |
|---|---|---|---|---|
| 1 | **Four names, two facts.** A fact is an ordered pair and a relation, stated by this sentence. Most pairs state nothing | spans | first and second span, direction, relation list with allowed types, none, two relations for one pair, "stated" against "true" | How would you find it with no model? |
| 2 | **Read what connects them.** Word patterns between the names are often right and miss much; the path through the tree skips an inserted clause | 1, trees | word pattern, dependency path, passive and swapped order; a path loses "not" unless side branches are kept | A pattern reads words. Does a learned model? |
| 3 | **What the names give away.** Types alone, and names seen before, already answer some pairs. Hide parts of the input and split the test by pair and by wording | 1, 2 | types-only and names-only baselines, hidden names, the four-cell test | Which pair is meant when a sentence has several? |
| 4 | **Mark the pair.** The same sentence gives different answers when the marks move. Two marker vectors, one yes-or-no per relation | 3, context vectors | typed markers, marker vector, results by relation then total | Hundreds of marked sentences were needed. Who marks them? |
| 5 | **Labels from a list of facts.** If the list says it, every sentence with both names gets the label. Two errors follow: the sentence says something else, or the list lacks the fact. The same predictions get two scores from two kinds of test label. One worked round of keeping a pair's best sentence. *Branch at the end:* the label-share table, and what such labels do to a learner | 1, 4 | distant supervision, wrong and missed label by relation, right against distant test labels, at-least-once | All this took the names as given |
| 6 | **When the names are predicted too.** A fact needs two spans, two types and a relation. One missed name loses every fact it takes part in | 4, span scoring | relation match key, boundaries and strict, loss by stage; *deeper:* joint extraction by a worked choice; shared names and shared pairs | What if nobody has a list of relations? |
| 7 | **Facts without a list.** Take the relation's words from the sentence. *Deeper:* many right forms of one fact; then which approach for which job, with a dated view of language models | 2, 6 | open triple, verb-phrase rule, tree rule, fact set, matching loosely and strictly | Practice |
| 8 | **Practice**, then resources, references, readiness | all | | |

Ending links: Link Prediction, Structured Output. Entity Linking & Coreference Resolution Pipelines and Information Extraction & Knowledge Graphs are named without a link until they are published.

## 5. Drawings

1. The note with four marked spans and two labelled arrows, ten pairs left empty in a 4 × 4 grid beside it (1). Main drawing.
2. The same pair joined twice: along the line of words, across an inserted clause, and along three arrows of the tree (2).
3. One sentence three ways: names hidden, words hidden, both shown (3).
4. The note marked for two different pairs, each going through the encoder to two marker vectors and seven yes-or-no outputs (4).
5. A fact list on the left, sentences on the right, a line for each shared pair; wrong and missed labels differ in line style as well as hue (5).
6. One pair's three sentences with scores, one kept, two set aside (5).
7. Spans, types, relation as three gates, with one fact stopping at each (6).
8. Joint choice: a small table of type scores and relation scores in which the best legal combination changes one type (6). Illustrative numbers, labelled.
9. One sentence, a tree, the open triple, and its other right forms in one box (7).

Rules: no green, no meaning by colour alone, legible at 390 px with a 32 px font, explanation after the picture.

## 6. Mechanisms to state exactly

- **Relation list (7):** founded, works_for, left (person → company); born_in, lives_in (person → city); acquired (company → company); based_in (company → city). Allowed types are applied to every arm alike.
- **Guide:** the sentence must state it as true when written. A denied, planned, possible or past-only relation is none, except that `left` is itself a past event. founded and works_for may both hold. Taking up a new job states works_for with the new employer and `left` with the old, hence the two facts of the opening note. A place after "in" is not enough for based_in.
- **Input:** `@ * person * Maya Chen @ left # ^ company ^ Cedar Labs #`, the punctuation form of typed markers, so no new token is needed. The vector is the first `@` joined with the first `#`. Each relation has a sigmoid; none means that no relation passes the cut-off.
- **Distant label:** y(pair, r) = 1 on every sentence of the pair when (pair, r) is in the list. Wrong share = labelled sentences that do not state r / labelled sentences. Missed share = sentences that state r and lack the label / sentences that state r.
- **At-least-once round:** for each listed (pair, r), keep only the sentence with the highest score for r. The pair's other sentences drop out of the loss for r. They are not turned into negatives. Sentences of unlisted pairs stay negatives. Dropping them makes labelled rows fewer against unlabelled ones, so a second form gives the kept sentence the weight of all the pair's sentences. This is our simplified form, named as such, not a published system.
- **Worked round:** scores 0.2, 0.7, 0.4 for one listed pair: keep the second. A pair with one sentence always keeps it, even when wrong. That limit is stated.
- **How a relation score counts:** none is never a class. A wrong relation is one false and one missed answer. Micro over seven relations, macro beside it with the number of relations. Precision depends on the share of none: with recall .75 and one false alarm per ten none items it is .87 at 53% none (ours), .65 at 80%, .19 at 97% (DocRED).
- **Relation key:** (document, first s, first e, relation, second s, second e); strict adds both types. Duplicates are removed before counting, counts are pooled, and undefined values follow Text Classification.
- **Open triple score:** a predicted triple is right if it equals any listed form of a fact; two forms of one fact count once; precision over predictions, recall over facts.

## 7. Labs (three; no predictions asked)

| Lab | Question | Model | Controls (under the visual) |
|---|---|---|---|
| A. What is it reading? (after 4) | Does the answer change when the pair, the names or the words change? | Saved scores of types-only, names-only, words and the marked encoder for 12 sentences | sentence; first span; second span; hide names. All legal choices are precomputed |
| B. Label from a list (after 5) | What do a missing fact and an extra fact do to the labels? | Eight pairs, 20 sentences, labels, both error shares by relation, and the label share of each wording, computed live | tick facts in the list; every sentence or one kept per pair; reset. When every sentence is labelled, no score is shown |
| C. Which rule matched? (after 6) | Which mistake does each rule notice? | One note, four right facts; counts and F1 under three rules, computed live | pick a predicted fact, then change an end, a type, the relation or the direction; add; remove; reset |

Lab C's JavaScript is compared with the Python scorer on every reachable single edit and 500 random edit sequences. Lab B is compared with the labelling program on all list states.

## 8. Data

Where this section and section 17 differ, section 17 holds: it describes the files as they are.

**D1. Wordings** (ours, invented names). Sentence patterns with two slots. Train and dev are written by the author, test by another agent; both are language models, and the page says so.
- Per relation 16 train, 4 dev, 10 test. Per type pair for none 24 train, 6 dev, 20 test. Totals: 208, 52, 150 patterns.
- Half of the none patterns contain a main word of a relation with the same types ("turned down a job at", "bought a lamp from"). A third of all relation patterns put the second name first.
- Test patterns are written by a separate agent that has seen no training wording. The author labels them without seeing the writer's labels. A test pattern that shares a run of three words with a training pattern is marked "familiar" and reported apart, not removed.
- 192 person, 80 company and 40 city names, dealt into train, dev and test. Combinations that name a known person or firm are removed at build.

**D2. Three small worlds** (train 900 pairs, dev 150, test 300), generated from D1 with fixed seeds.
- 40% of pairs have a fact, and 15% of those with a second legal relation have two. Each fact enters the list with probability 0.7. Each pair has 1 to 4 sentences.
- A related pair's sentence states something else with probability 0.35 (person relations) or 0.20 (company relations). These shares are **our choice**, set near the published New York Times counts of 38%, 35% and 20%. The page says that finding them again checks the program, not the world. What the worlds measure is what such labels do to a model. The measured share comes out a little higher than the setting, because a pair with two facts gets both labels on a sentence that states one.
- **Which wrong sentences.** Main worlds, *companions*: a quarter of the none patterns are companions of one relation, such as "returned to T" beside born_in. A related pair's wrong sentences come from its companions four times in five; unrelated pairs use companions one time in ten. Contrast worlds, *scattered*: the same shares, with wrong sentences drawn evenly from all none patterns. Real wrong labels are not evenly scattered: Riedel et al. explain theirs by news that names a person's country for another reason. The page says that the companion setting is ours.
- The contrast exists because our patterns repeat with new names. Scattered mistakes on a repeated pattern average out, so a design with only those would make noise look harmless for a reason that is ours.
- For each company pair the swapped order is added as its own item.

**D3. Real news.** AG News training rows already on this machine, and a fixed list of about 60 capital–country facts. Counts only: no text on the page, in files or in output; a shipped file holds row number, pair index and two labels, and no text, offsets or matched words. The dataset version is named.
- The count is feasible: 6,081 (sentence, country) matches in 68 countries, 1,391 of them in the form "CITY, Country" and 260 with the word "capital". Iraq alone gives 900, hence the limit per country.
- Every sentence naming both gets two distant labels: `capital_of` and `located_in`.
- The splitter used for the count joins headline and report into one sentence. The build splits at the agency mark or dash that opens a report, drops headline matches, and tests the splitter by hand on 50 rows that are not in the sample. The final list drops cities that are not the capital and shared names (Amsterdam is kept, Georgia is dropped).
- 150 sentences are drawn at random (seed 7), at most one per near-copy group and at most eight per country. The author marks what each states, twice, a shuffled second pass without seeing the first; disagreements are settled and counted. "CITY, Country" at the start of a report counts as located_in and not capital_of. The page says that a language model did the marking.
- Shares are given for the capped sample, and again weighted by each country's number of matches. Intervals resample countries. located_in is given with and without the "CITY, Country" form.
- This is one model's marking of one list, done twice. It is not called the noise rate of real data.

**D4. Notes.** 36 invented notes of one to three sentences with three to five names each, every span and relation marked. 12 are for writing rules, 24 for scoring. The 24 also have trees by hand in the `word/head/relation` format of Syntactic Parsing, and a set of all accepted forms for each open fact.

Giveaway checks and freeze: section 17.

**Why no standard relation set:** TACRED, SemEval-2010 Task 8 and NYT10 are not on this machine and downloads are not allowed. Their published numbers are quoted in sections 3 to 7 of the lesson with what each counts.

## 9. What the design checks showed

Processor only, through `heavy.sh`, except the one-world test of the second script (48 seconds, run directly). Throwaway wordings, 5 train and 3 test for each relation and each kind of none. The first script reached its 290-second limit before its last arms. They choose the design and support no sentence on the page.

1. **Is there room between counting words and an encoder on unseen wordings?** Yes. Right labels, names hidden, five generated worlds, 18 test facts: frozen marker vectors F1 0.73 in all five, words 0.25 to 0.27. With 16 train wordings per relation the words arm should improve, so the gap in the lesson may be smaller.
2. **Does the setting for wrong labels come back?** Set to 0.35 and 0.20, counted 0.41 to 0.46 for the person relations and 0.19 to 0.21 for the company relations in one world. Two facts on one pair explain the excess. The missed facts are 11% of the sentences with no label.
3. **Cut-offs.** In the one-world test, the words arm trained on distant labels scored F1 0 at a cut-off of 0.5, and 0.47 at the best cut-off for those same test wordings (a ceiling, not a result). So a fixed cut-off can look like damage from the labels. Hence one cut-off per arm, chosen on dev.
4. **Giveaways in the throwaway wordings:** types only 0; first word with type 0.19; length with type 0.23. Names alone, on pairs already seen, 0.47.
5. **News:** the capital-country count in section 8.

**Not checked:** whether companion patterns hurt a model more than scattered ones, and whether keeping one sentence per pair helps. That check failed once on a coding slip after a long wait in the queue, and I withdrew the rerun because the design no longer depends on it: both worlds are run in the build and H3 and H4 state both outcomes. The script is `relex/pilot2.py` in the scratch folder. Its only completed output is the one-world test, with random vectors in place of the encoder. Points 3 and 4 use its words and giveaway lines; its encoder lines mean nothing.


## 10. Programmes, settings, comparisons

Written with the dates in section 17.4, before any run. The stage 1 list (14 trainings) is withdrawn.

## 11. Practice (eight; answers written with the questions at build)

1. Trace: a new sentence with three names; list all ordered pairs and label them, with one pair holding two relations.
2. Find the path in a given tree and say which word the path drops that reverses the meaning.
3. Diagnose: a results table by type pair in which the total hides a types-only model.
4. Compute: a fact list and nine sentences; both error shares for two relations.
5. *Deeper.* Compute one at-least-once round, then say which pair it cannot repair and why.
6. Score: right and predicted facts with a duplicate, a swap and a short span; boundaries and strict.
7. Repair a claim: "F1 is .81 on our distant test, so the model reads well". Say which copied mistakes such a test rewards, what to check and how many answers to read.
8. Transfer: choose fixed relations, open triples or both for a repair-shop log; give the relation list, the split, the baseline, the score and what a person checks. More than one good answer is described.

New names and numbers in each. None matches a table, output or reachable lab state.

## 12. Terms and symbols introduced

relation, first span, second span, direction, none, stated, relation list, allowed types, word pattern, dependency path, typed marker, marker vector, names-only and types-only baseline, distant supervision, distant label (one sentence notes that Question Answering uses it for a passage), wrong share, missed share, at-least-once, bag (papers' word for a pair's sentences, given once), boundaries and strict match, joint extraction, open triple, fact set. Symbols: r for a relation, y for a label. No others.

## 13. Claim ledger (all accessed 24 December 2026)

"Text" = the paper's own text was read for the parts used, from the PDF.

| Claim | Source | Read |
|---|---|---|
| Five families of methods: patterns, supervised, bootstrapping, distant, open; hiding names behind types reduces overfitting to names; no direct recall on huge text; for TACRED it gives 106,264 examples and about 80% none, where the TACRED paper gives 119,474 and 78.7%; the page quotes the paper | Jurafsky & Martin, SLP3 ch. 21 (draft of 19 August 2026), https://web.stanford.edu/~jurafsky/slp3/21.pdf | Text, 21.1 to 21.2 |
| The distant assumption; features from all of a pair's sentences joined; tree features help when many words separate the names but the path is short; precision by human check about 0.66 to 0.69 at 100 and 1,000 | Mintz et al. 2009, https://aclanthology.org/P09-1113/ | Text |
| At-least-once; sentences that do not state the listed relation: NYT 38% nationality, 35% place of birth, 20% contains; Wikipedia 20%, 20%, 10%; 100 per relation | Riedel et al. 2010, ECML PKDD, table 1 | Text |
| 18.3% of listed facts matching NYT 2007 sentences share a pair with another relation; the top ten "errors" checked were true facts missing from the list | Hoffmann et al. 2011, https://aclanthology.org/P11-1055/ | Text |
| Weighting a pair's sentences by learned attention. Precision of the top 100/200/300 answers, all sentences, mean: attention .722, one kept sentence .687, plain average .676 (piecewise CNN). The test labels are distant too | Lin et al. 2016, https://aclanthology.org/P16-1200/ | Text, §1 to 4, table 2 |
| TACRED: 119,474 examples, 41 relations and no_relation, 78.7% no_relation, labelled by crowd workers; F1 micro-averaged over instances; the median of five runs by dev is reported | Zhang et al. 2017, https://aclanthology.org/D17-1004/ | Text, §3, §4.3, tables 2 and 3 |
| TACRED scorer: no_relation earns nothing when right; a relation given to a no_relation item is a false answer; a wrong relation counts in both totals | https://github.com/yuhaozhang/tacred-relation, `utils/scorer.py` | Read through a fetch tool's summary of the file, not line by line |
| SemEval-2010 Task 8: 10,717 sentences, nine relations and Other (17.4%); official score is macro F1 with direction counted and Other ignored; sentences were chosen by patterns for each relation, and pairs in separate clauses left out | Hendrickx et al. 2010, https://aclanthology.org/S10-1006/ | Text, §2 to 4 |
| Up to 53% wrong labels per pair in the NYT10 automatic test; checked labels reverse some system rankings; BERT predicts listed facts that the text does not support; training by pair did not help, or hurt, with BERT; scores by relation advised | Gao et al. 2021, https://aclanthology.org/2021.findings-acl.112/ | Text |
| Markers around both spans; joining the two first-marker vectors was the best of six designs on most sets | Baldini Soares et al. 2019, https://arxiv.org/abs/1906.03158 | Text, §3 and table 1 |
| TACRED F1, BERT-base: hidden names 69.6, plain markers 68.4, typed markers 71.5, typed punctuation 70.9; unseen names, hidden 75.2 against typed 75.8 | Zhou & Chen, https://arxiv.org/abs/2102.01373 | Text, tables 1, 4, 5 |
| TACRED F1, BERT: sentence and names 0.683, sentence and types 0.686, sentence only 0.570, names only 0.466, types only 0.277 | Peng et al. 2020, https://arxiv.org/abs/2010.01923 | Text, table 1 |
| Two separate encoders beat one shared (ACE05 dev: relation F1 64.8 against 64.4, span F1 88.8 against 87.7); right names 72.6 against predicted 64.2; training on predicted names did not help; the authors do not claim that error passing is solved | Zhong & Chen 2021 (PURE), https://arxiv.org/abs/2010.12812 | Text, tables 4 to 6, §5 |
| Strict, boundaries and relaxed are mixed up in published comparisons; about 5% overestimate on ACE05 | Taillé et al. 2020, https://aclanthology.org/2020.emnlp-main.301/ | Text, §3 to 5 |
| Sentences whose facts share a pair or share one name need a design that allows several answers | Wei et al. 2020 (CasRel), https://aclanthology.org/2020.acl-main.136/ | Text, §1 to 3 |
| Verb-phrase pattern V, V P, V W* P with V = verb, optional particle, optional adverb; W = noun, adjective, adverb, pronoun, determiner; P = preposition, particle, infinitive marker (figure 1, read as an image from the PDF); incoherent phrases about 13% of TextRunner's output and 30% of WOE-parse's; uninformative 4 to 7%; 85% of 327 verb phrases in 300 web sentences fit; path features raise recall and cost time | Fader et al. 2011 (ReVerb), https://aclanthology.org/D11-1142/ | Text, §1 to 4 |
| Shortest path shows that a relation exists but drops "not"; adding side branches restores it | Wu & Weld 2010, https://aclanthology.org/P10-1013/ | Text, §3 |
| Split a long sentence into short clauses, then take triples | Angeli et al. 2015, https://aclanthology.org/P15-1034/ | Abstract and §1 |
| A new answer key together with a new scoring rule turned round the order of two systems; people agreed with the new order. The paper does not separate key from rule | Bhardwaj et al. 2019 (CaRB), https://aclanthology.org/D19-1651/ | Text, §1 to 3 |
| Fact sets: 300 sentences, 1,350 facts; a trivial extractor gets precision 0.24 by shared words and 0.03 by facts | Gashteovski et al. 2022 (BenchIE), https://aclanthology.org/2022.acl-long.307/ | Text, §2 to 4, table 5 |
| Few-shot GPT-3 near supervised scores of the time; exact matching undercounts written answers; outputs with invented relations | Wadhwa et al. 2023, https://aclanthology.org/2023.acl-long.868/ | Text, §2 to 4 |
| Document-level sets: over 97% of DocRED pairs state nothing | Baek et al. 2026 (GLINT), EMNLP Findings | Text, abstract and §1 |
| DocRED dev F1: 0.674 for a supervised RoBERTa-large given the spans; 0.298 for GPT-5.2 with five examples, writing facts from text. The prompt lists the document's names and the relation set, facts are written as JSON, and answers that match no name count as wrong; the supervised system scores given pairs after training on the full set. The authors make no claim of comparability. The gold lacks facts: rescored on completed labels the same answers get 0.286, while other prompts change rank | https://arxiv.org/abs/2607.24312, table 25 | Text, §5 to 6.1, tables 2 and 25, app. B.1 and G |

The last row is shown only with both conditions beside each number. One preprint is not a general verdict on language models, and the page says so.

Omitted from SLP3 21: bootstrapping (two sentences and the word "drift"), noisy-or and RlogF confidence (link), events and time (Information Extraction & Knowledge Graphs), ReVerb's confidence model (one sentence).

## 14. Not read, or read in part

- No released code was opened. Our at-least-once and verb-phrase arms are simplified forms and are named so. Before the page reports that either does badly, compare with the authors' code, or keep the name off the result.
- Dietterich et al. 1997, Hearst 1992, Zeng et al. 2015, Surdeanu et al. 2012, OIE2016, TACREV, Re-TACRED: known only through the papers above. The page does not cite, date or describe them. The TACREV and Re-TACRED columns of Zhou & Chen are left out.
- GLINT, Lin, Angeli, CasRel, Wadhwa and arXiv 2607.24312 were read in the parts named.
- Skill references `workflow.md` and `portfolio-adapter.md`: first half of each. The rest, and `handoffs-and-cleanup.md`, are to be read before the build.

## 15. Questions for the reviewer (answered in `design-review.md`)

1. **Real news (D3):** counts on a language model's marking of 150 AG News sentences. Is that acceptable as the measured noise, and are row numbers with labels allowed in a shipped file, or only the totals?
2. **Our worlds:** we choose how many wrong labels there are and that they cluster on companion patterns. Is the plan (real shares from D3 and Riedel, effect on a model from D2, scattered worlds as contrast) fair, or does it build in its own answer?
3. **Fourteen trainings:** can the names-hidden arm drop to frozen vectors, saving three? We keep it because H2 is the lesson's central warning.
4. **Joint extraction** is taught by one worked choice and published results, with no trained joint model. Enough for the title?
5. **Open triples on right trees:** no parser is installed, so the page shows an upper view on 24 notes. Enough, or should a parser's mistakes be added by hand?
6. **Seven relations, 410 patterns** written by one author: is the wording split enough to guard against one writer's habits, or should a reviewer write the 150 test patterns?
7. Section 6 is marked as deeper. Should the "two scores for the same predictions" result move into section 5, so that the short route keeps it?

## 16. Build notes

Port 7363, folder `dist-relex`. Files: `src/learn/data/topics/relation-extraction.jsx`, three labs under `src/learn/components/lesson-labs/`, programs in `public/learn-code/relation-extraction/` with README and `data-provenance.md`. Local models used: bert-base-uncased, dslim/bert-base-NER. gpt2 and all-MiniLM-L6-v2 are not needed. Order of work: section 17.

The design check's wordings are in the scratch file `relex/pilot.py`. They count as seen: none may enter D1's test patterns, and the page's "opened once" sentence must match that.

## 17. Stage 2: the frozen training side and the plan

### 17.1 Three kinds of number

Every number in section 5 of the lesson carries one of these words.
- **Set by us:** share of related pairs (.40), of facts in the list (.70), of a related pair's sentences that say something else (.35 person relations, .20 company relations), of those drawn from companions (.80), of unrelated pairs' sentences that use a companion wording (the dial: .05, .10, .25).
- **Follows from the settings:** the label-share table, wrong and missed shares, and a perfect reader's score on a distant test.
- **Measured:** the news shares, and what a learner does on wordings it has not seen.

### 17.2 Files and checks

All in `public/learn-code/relation-extraction/`.

- `wordings.txt`: 208 training and 52 development wordings, each cell with a third of its wordings (rounded to 5 of 16, 1 of 4, 8 of 24, 2 of 6) naming the second name first. Half of the none wordings resemble a relation. Companions: training 2 for each person–company relation, 3 for each person–city relation, 6 for acquired and 6 for based_in; development 1, 1, 2 and 2. So a quarter to a third of the none wordings are companions, not a quarter exactly.
- `worlds.py`: names (no first name, last name, company word or city shared between train, dev and test) and the generator. Every company pair is also asked in swapped order.
- `pairs.json`: the name pairs every test wording gets: 5 with new names, 5 of known names never seen together, 3 seen pairs for each known fact and 3 with no fact.
- `notes.txt`: 6 notes for writing rules and 24 for scoring (35 sentences, 99 names, 39 relations, 59 open facts), each with a tree. The design said 12 for writing rules; 6 cover the forms the rules need. No fact needs two sentences, and the file and the page say so. One tree has a second version with a wrong attachment: it yields (Kasimir Bloom, lives in, Braga). Types map PER to person, ORG to company, LOC to city; a year is no name.
- `countries.txt`: 65 capital–country facts. The design said about 60.

**Notes are not a test of new wordings.** 32 of the 35 scored sentences share a run of three words, slots counted as words, with a training wording. They test where facts are lost when names are predicted.

**Not done: a second blind marking of the notes.** The same writer made the sentences, names, facts, trees and accepted forms, so a second look by that writer is not blind. Someone else has to mark them from the sentences alone. Changes that follow are made before any run on the notes, are listed, and give `notes.txt` a new hash.

**Giveaway checks** (`giveaways.py`, ten folds, whole wordings left out, 260 wordings; best cut-off for each rule, chosen on the same rows, so generous to all). A rule is flagged when it beats types only by more than 5 points and the interval excludes 0.

| Rule | F1 | Against types only, points | Mean ranking over relations |
|---|---|---|---|
| types only | .43 | | .50 |
| first word | .43 | 0.0 [0.0, 0.0] | .33 |
| last word | .44 | +0.7 [-1.9, +3.1] | .48 |
| number of words | .43 | 0.0 [0.0, 0.0] | .45 |
| characters | .44 | +0.6 [-0.9, +1.9] | .42 |
| words between the names | .44 | +1.3 [+0.5, +2.0] | .47 |
| words before the first name | .43 | 0.0 [0.0, 0.0] | .42 |
| words after the last name | .44 | +1.3 [-0.4, +2.8] | .50 |
| second name first | .43 | 0.0 [0.0, 0.0] | .30 |
| number of other names | .43 | 0.0 [-0.3, +0.4] | .48 |
| commas | .43 | 0.0 [0.0, 0.0] | .42 |
| digits | .44 | +0.9 [-1.8, +3.4] | .48 |
| all together | .43 | -0.4 [-1.8, +0.8] | .48 |

None is flagged. Ranking is the chance that a wording that states the relation gets the higher number; .50 is no use. It is printed because F1 at the best cut-off hides weak clues: .43 is what "always yes where the types allow" earns. Values below .50 come from leaving rows out of small balanced cells, which tilts the rest the other way. The highest single value is .65 (founded, all rules together); with 12 rules and 7 relations one such value is not evidence of a clue. Nothing was rewritten because of these checks.

**Names** (`names_check.py`, first training world, five folds). With whole pairs left out, names only .28 against types only .31: no help. With only sentences left out, .63 against .31: names seen before do tempt. Both follow from the generator, which deals names without regard to relations and gives a pair the same facts throughout. They are checks, not findings.

### 17.3 Label shares: what follows from the settings

Share of rows that carry the label r, average of 40 generated worlds of 900 pairs (`shares.py`): rows that *say r* / rows whose wording *travels with r*. When these two are close, no learner can tell the wordings apart by their labels. For the last three columns, rows dropped for r are not counted.

| Relation | dial 1 in 20 | 1 in 10 | 1 in 4 | scattered | best kept, perfect choice | same, full weight | one kept at random |
|---|---|---|---|---|---|---|---|
| founded | .71 / .58 | .71 / .49 | .70 / .33 | .73 / .05 | .59 / .15 | .79 / .23 | .49 / .28 |
| works_for | .70 / .54 | .70 / .45 | .69 / .29 | .70 / .04 | .58 / .12 | .78 / .15 | .50 / .24 |
| left | .69 / .55 | .70 / .45 | .69 / .30 | .70 / .04 | .57 / .09 | .77 / .13 | .48 / .25 |
| born_in | .70 / .55 | .70 / .47 | .71 / .32 | .68 / .08 | .58 / .13 | .78 / .20 | .49 / .26 |
| lives_in | .71 / .56 | .70 / .45 | .71 / .30 | .71 / .08 | .58 / .12 | .78 / .17 | .49 / .26 |
| acquired | .70 / .47 | .69 / .34 | .70 / .21 | .70 / .09 | .51 / .07 | .72 / .08 | .47 / .18 |
| based_in | .68 / .47 | .69 / .35 | .69 / .21 | .69 / .09 | .51 / .06 | .73 / .07 | .48 / .18 |

Wrong share .40 to .48 for person relations and .19 to .20 for company relations in every setting; missed share .27 to .32. The wrong share is above the setting because a pair with two facts gets both labels on a sentence that states one.

### 17.4 Plan, written before any run

**Models.** bert-base-uncased, dslim/bert-base-NER, scikit-learn logistic regression, all as already installed.

**Training data.** World 0 (seed 1000, dial 1 in 10) for every fine-tuned model and for the arms compared with them. Worlds 0 to 9 (seeds 1000 to 1009) in all four settings for the frozen and words arms. Dev worlds have seeds 2000 to 2009. Runs 0, 1, 2 differ in the training seed only.

**Test.** 150 wordings by the other writer, settled labels. Each wording is filled with the pairs of `pairs.json`; its answer is the average over its pairs, so that a wording counts once. *Main cell:* new names, 5 pairs. Also: known names in a new pair (5), and seen pairs (3 for each known fact and 3 for none).

| Arm | Input | Learner | Labels |
|---|---|---|---|
| types only; names only | types; names, name words and types | logistic | right |
| word patterns | words between the names, and the tree path in the notes only | rules written from training wordings | |
| words | names replaced by types; 1–2 or 1–3 word runs, TF-IDF | logistic | right, distant, keep-best (two forms), random-keep |
| frozen, names hidden | typed markers, layer 12 of the untrained-for-this-task encoder, standardised with training means | logistic | the same five |
| frozen, names shown | same | logistic | right, world 0 only |
| fine-tuned, names shown | typed markers, seven sigmoids | whole encoder | right (3 runs), distant (3 runs) |

- Fine-tuning: 400 steps, batch 32, AdamW, weight decay .01, 10% warm-up then a linear fall, dropout .1, length 64, no early stop. Learning rate 2e-5 or 5e-5: the higher pooled dev F1 on right labels with seed 0, ties to 2e-5. The better of the two is run 0 of the right-label arm, so 7 fine-tunings, never more than 8.
- Logistic: C from .1, 1, 10, 100 on dev. The type rule holds in every arm.
- One cut-off per trained model, .1 to .9 in steps of .05, best pooled dev F1, ties to the value nearest .5. Arms with distant labels use distant dev labels, since nobody would have others; the score at the right-label dev cut-off is printed beside it.
- Keep-best: fit on all distant labels, keep the best sentence of each listed (pair, relation), fit again; three rounds; the last fit is scored. Ties go to the first sentence. Its second form gives the kept sentence the weight of the dropped ones. Random-keep keeps one at random. This is our simplified rule in our worlds and says nothing about the systems of Riedel or Lin.

**Measures.** By relation first, as counts out of 10 with false answers, no ranking of relations. Then pooled F1 with precision and recall, macro over 7 relations, and the none share. Apart: look-alike and plain none wordings; wordings marked familiar (a run of three words, none of them a slot, shared with a training wording) and not; company pairs asked in the wrong order.

**Intervals.** 95%, 10,000 paired resamples of test wordings within cells, averaged over runs or worlds, seed 7. With 150 wordings the half-width of a pooled F1 is about 7 points; a relation with 10 wordings and a true F1 of .82 can come out anywhere from .59 to .95. Ten worlds share the same wordings, so their spread shows the draw of the world, not new language. An interval that includes 0 reads "no difference found". No correction for several comparisons; the four marked * are the main ones, the rest is description.

| Comparison | Expected | What the page says if so | What it says if not |
|---|---|---|---|
| *H1. Fine-tuned against words, right labels, main cell | Fine-tuned higher | How much, and on which wordings, familiar apart | "Counting words did as well on these sentences": words first in the recommendation |
| H1b. Fine-tuned against frozen, and words against types only | Fine-tuned a little higher; words higher | Say what the extra training bought | Recommend the cheaper one |
| H2. Names shown against hidden (frozen), main cell and seen pairs | No difference on new names, a gain on seen pairs | "Built in: our generator gives names no link to relations." The claim about real text rests on Peng et al. | A gain on new names means a clue in our names: find it before publishing the number. No gain on seen pairs: this model was not tempted |
| *H2b. Seen pairs, fine-tuned: wording that agrees with the known fact against wording that states something else | Known fact is answered more often than the wording allows | Count how often the known fact is given when the sentence states something else, against the same wording on a new pair | "It read the sentence even here", with the counts |
| H2c. Fine-tuned, names replaced by new ones at test time | Falls only on seen pairs | A test anyone can run without training | Say so |
| *H3. Distant against right labels, right test labels (fine-tuned) | Lower. Label shares predict most false answers on wordings like the companions, more for person than for company relations | Show it beside the label-share table; "these mistakes hurt when they pile up on one wording" | No loss: "this much noise did not hurt here", with all four settings |
| H3b. The dial, frozen and words | Loss shrinks from 1 in 20 to 1 in 4 to scattered | "How the mistakes fall matters, not only how many there are"; we do not know which setting is real. Riedel gives a reason, not a rate | If flat or reversed: the label-share table did not predict the learner; say so |
| *H4. Keep-best against distant (frozen, 1 in 10) | Precision up, recall perhaps down; the full-weight form keeps more recall; random-keep no better than distant | "Our simplified rule helped in worlds where a pair's sentences differ" | If it does no better than random-keep: any gain came from fewer labels, not from choosing. If worse: say so. Gao et al. is quoted either way |
| H5. The same answers on right and on distant test labels | A perfect reader scores about .71 precision and .57 recall on the distant test: arithmetic (the reviewer's figure for person–city relations; computed for all seven before any training) | Say it is arithmetic, then give the models' two scores. The point is a model that gains on the distant test by copying mistakes | If no model gains, say so |
| H6. Where facts are lost in the notes | Relation step first, spans second | Counts for each stage | Name the stage that lost most. 24 notes cannot rank close stages |

**Distant test world for H5.** Test wordings and test names, 300 pairs, seed 3000, dial 1 in 10. Companions among the test's none wordings: of those the settled labels call look-alikes of r, every second one in file order.

**Before the first training:** the test file with settled labels gets a hash; the number of disagreements between my blind labels and the writer's is recorded; `giveaways.py` is run on the test wordings too. A flagged rule is reported with the results. Test wordings are not rewritten for a score.

**Notes, relations (P5).** Every legal ordered pair in one sentence, three runs of the fine-tuned right-label model with their dev cut-offs. Three conditions: right spans and types put in; right spans with predicted types; nothing put in. Boundaries and strict. Every lost fact goes to the first of: span, type, relation. A name found by the tagger as MISC is a type error. Intervals resample notes.

**Notes, open triples (P6).** Right trees, so an upper view. Word classes are read from the tree's relation labels: aux, aux:pass, cop and the non-name words under root, conj, acl, advcl, xcomp, ccomp are verbs; case is a preposition; mark is the infinitive "to"; compound:prt a particle; advmod an adverb; amod an adjective; det and nmod:poss determiners; the rest nouns.
- Verb-phrase rule: the longest V, V P or V W* P from each verb, where W may not be a marked name; nearest noun phrase on each side. It follows ReVerb's pattern without its word-list filter or confidence model.
- Tree rule: subject, verb with "not", auxiliaries and preposition, object or oblique; a joined verb takes the first verb's subject. The wrong tree is shown once with its wrong triple.
- Trivial arm: the sentence split at its first verb.
- Score: precision over triples, recall over facts, against all accepted forms; then against the first form only; then by shared words. Case and underscores are ignored.
- The rules are written with the six D notes. The same writer wrote the N notes, so their forms were known, and the page says so.

**News (P8).** `fancyzhx/ag_news`, training file as on this machine, hash in `data-provenance.md`. Rows whose report sentence names a country and its capital from `countries.txt`; cut at the agency mark or dash; headline matches dropped; the cutter tried by hand on 50 rows outside the sample; one row per near-copy group; at most eight per country; 150 by seed 7. Marked twice for capital_of and located_in, the second time shuffled and without the first marks. "CITY, Country" at the start states located_in only. No outcome is expected beyond this: the two relations will have different wrong shares. If they do not, the page says so and drops the sentence that one list can suit one relation and not another.

**The test is scored once.** Anything repeated afterwards is listed here with its reason.

### 17.5 Freeze

24 December 2026: data at 04:57, last program at 04:58, this plan at 05:02 (UTC+05:30). Files use line feeds; a checkout that changes line ends changes the hashes. `python freeze.py` prints these again. World hashes cover the marked sentence, right labels, listed facts and pair of every row.

```text
b9a748ad2271a7b800cb45661ddee96c03efd17ecd4e5fec7b39aea88db0c809 wordings.txt
dd108cb1986f2cf7117119091185c1f944ebd0f922b26f40117564446d45710f notes.txt
015715883c50fb7636732e1c11f01bcf28cfdec2f5811e32800ee82ffca692a7 countries.txt
64c5ee553449ac0e3ea8142c4e55f5aaa55f7d48aff2acd567b52539f1aaf0fd pairs.json
fd5aedabc535f03a09e9821d7204f180d0583c6f08e738b41ce37e34a59515e2 worlds.py
88ca228982f64e59a53aca3f37e856900ed1b350d40af9aa1d213d1138289517 notes.py
d67738b1a1c0347a1237f489149e69084e42590d2c8127512cd6ca3f921441b3 pairs.py
6b8357ad5224c1c66af1a579560ae5d5e8bcb9a59daf7a641c68e3a749568a4a giveaways.py
b3015edcd6d2741871c7f16ab941827bbf98dc2e278177f0aed68a8da7314363 names_check.py
ef70a3f8b78b3ad05bccb6446b98097ba09a3429ac8daf4c57ea262a5005600d shares.py
2eeb2aa1298733063d39d0983a6a1e98acedaf1d6815b01019df4c3e3ba82e22 check_data.py
8510daa9269fec8a2954bf05c487d1134845ce6384e42a453651e6f953204913 ten train worlds, 1 in 20, seeds 1000 to 1009
4235ffebb5fc641933ed7d6315d45266edd2d55d8dbdd449b37453464d2f322d ten dev worlds, 1 in 20, seeds 2000 to 2009
c841fb26533dc4a2a1c1c88574bd51f95756ac34313565b974c5221995d23704 ten train worlds, 1 in 10, seeds 1000 to 1009
3b0516babeda8db45f5b4a2c52d3d16963538e94cbc8d94d084adfc42c6a2c11 ten dev worlds, 1 in 10, seeds 2000 to 2009
d0b00444e1e7b6598c440cebffa47ccb5574688c8ae9da260d281194ec6166c2 ten train worlds, 1 in 4, seeds 1000 to 1009
f0f5d3104d687d4572f2b7765850777968d9e26365af6bf1b92db21291c5ed38 ten dev worlds, 1 in 4, seeds 2000 to 2009
987baa52419725d06bf8b9bfb8e25decf76167fc936ec150a1cee76309a1e9f8 ten train worlds, scattered, seeds 1000 to 1009
c8f825238b941f883ba08b5da96c2a0fddcbda0214eb922e30cc787e2e452681 ten dev worlds, scattered, seeds 2000 to 2009
4ae8ecd037543ee401aa0cc9b3fcc0c8f3d75141261deeaf86487648e8bef9f3 freeze.py
```

### 17.6 Log after the freeze

- 24 December 2026, 05:04: the 150 test wordings (`patterns.jsonl`, SHA-256 `7db0bd04ebe8568c7a71b39eaca6606191fb6b70a4d0862baf5febd39ff353c5`) labelled by the author without the writer's labels: `047147f88555887dd4eb9c5c44b7a0bd3589dd902724beb263f01a0b72f46a4c`. The author wrote the writer's guide, so the intended counts for each relation were known while labelling.
- A second reader gets the 24 scored notes as sentences and names only, with the relation rules and a rule for open facts, and never sees the author's marks. The reader does not mark trees.
- The page says in both places, wordings and notes, that writer, author and reader are language models and that no person marked anything.
- 24 December 2026, 05:06: writer's labels opened. 150 of 150 agree with the author's blind labels; nothing to settle. Settled set `test_wordings.jsonl`, SHA-256 `6d90a66b0a6d4b6300a3a11bba60adda3cc0873d7b7cc28be288357a886c4cc8`. 54 of the 150 are familiar (29 of 70 with a relation, 25 of 80 none), so the unfamiliar 96 are printed beside every total.
- 24 December 2026, 05:09: giveaway checks with the test wordings (`check_test.py`). **One rule is flagged: the number of words between the two names.**

| Test of the rule "words between the names" | Types only | With the rule | Difference, points |
|---|---|---|---|
| 150 test wordings alone, ten folds | .40 | .46 | +6.0 [+1.4, +10.1] |
| all 410, ten folds | .42 | .48 | +5.8 [+2.0, +9.5] |
| learned on the 260, asked on the 150 | .40 | .47 | +7.2 [+0.2, +14.0] |

  No other rule is flagged; all rules together, learned on the 260 and asked on the 150: .47, +6.8 [-2.8, +15.8]. The clue: names one to three words apart state a relation more often than names five to eight apart. Forty shuffles of the gaps within types gave at most +1.9 points on the 410, so it is not chance. **Training is on hold** until the coordinator decides. No wording was changed.
- Proposal: keep the wordings, since short gaps go with stated relations in ordinary text too (not measured here). Add the arm "types and words between" to every table as the floor, with C and cut-off chosen on dev like the others; compare every learner with it as well as with types only; print every learner's F1 for gaps up to 4 words and from 5 words. The page says what the rule earns. A learner that leads only on short gaps gets no credit for reading.
- 24 December 2026, 05:14: notes settled by the rules in `data-provenance.md`. Before settling: relations 39 of the author's 39 and of the reader's 40 the same; none across sentences; open facts 56 matched of 59 and 60. After: 39 relations, 62 open facts. `notes.txt` is now `d7a16aeb15fe82a147eea3abed05f07cb33f217c030be0b2b4f633092e58b6b5`. The trees go to the same reader for a check that is not blind: the reader sees them.
- The other data files, the older programs and all generated worlds keep the hashes of 17.5. `freeze.py` now also lists `test_wordings.jsonl` and `check_test.py`.
- The page tells the reader that the author knew the intended counts for each relation while labelling.

### 17.7 The plan as changed before the first run

24 December 2026, 05:18 (UTC+05:30). Section 17.4 holds except where this says otherwise. No model has been trained and no arm has been scored on the test.

1. **Floor arm, "types and words between".** The number of words and punctuation marks between the two names (the measure of `giveaways.py`), in four ranges cut at the quarters of the training rows, one logistic model for each relation within its types. Training rows, C and cut-off as for the other logistic arms. It stands in every table under "types only", which stays.
2. **Comparisons.** H1, H1b, H3, H3b and H4 are each also given as the learner minus the floor, paired over wordings. "Better than reading nothing" means better than the floor with an interval above 0.
3. **Splits, fixed now and final:** gap up to 4 against 5 or more; familiar (54) against unfamiliar (96); look-alike against plain none wordings; by relation. Each with counts. No other split is added after scoring.
4. **What the page says about the check:** its rule (more than 5 points, interval without 0), that the gap rule passed on our 260 and failed with the test wordings, and that the wordings were kept and the floor added before any training. Reason given: in a short stretch a verb often joins the names directly. Whether that holds in other text is stated only with a source.
5. **Test cells as data:** 150 wordings × 5 new pairs, × 5 known names in new pairs, × 3 seen pairs for each known fact of the types and for no fact; the 30 company–company wordings also in swapped order with the 5 new pairs (right answer: none).
6. **Notes** wait for the tree check. Agreement before settling is printed on the page.

### 17.8 Log

- 05:23: tree check in: no link changed, five second readings, each a place phrase on the verb (as drawn) or on the noun before it. Rule stated before scoring: the drawn tree is the main one; the open-triple rules also run on the second reading; the output says whether a score changes. N20 checked on the Universal Dependencies page for ccomp: reported speech is ccomp also when the speech verb comes last, parataxis when it interrupts. `notes.txt` is now `4868c18de5d4e78bc78b988f4e7fa2d7d43570c0bcf496dd4cfbb87269310c9d`, `notes.py` `bdd0a6fb92f1edce19c1dc10200c901d587d43ed19b79c023eccc1863f3ec320`. The notes are settled.
- Addition to the fine-tuning settings, before the first run: gradient norm clipped at 1.
- 05:28, before any arm was scored on the test: the word-pattern arm is made by program, not by hand, because the author has read the test wordings while labelling them. A pattern is the exact words between the names, with the order of the two names, taken from a training wording that states a relation and from no training none wording. It answers when a sentence has the same words between the names in the same order. Logistic arms standardise and count word runs over the distinct training wordings, which are the same in every world.
- 05:34: open_triples.py written with the six rule notes only, then run once on the 24 notes. SHA-256 before that run: `3d68c4f3a580c8bcc3082967cb96be6d05770e1d5aed32822400cf8a8a112f89`.
- 05:36: while testing `tables.py` with random vectors in place of the encoder's, the arms that use no encoder were scored on the test with their final settings: types only .38, floor .42, names only .38, word patterns .39, words .72 (pooled F1, new names). Their settings were fixed before and do not change.
- 05:43: news sample drawn (`news_sample.py`): 34,667 of 120,000 rows have an opening mark, 2,821 sentences name a country and its capital, 2,574 after near-copies, 150 drawn from 61 countries. The cutter was read on 50 other rows: the report starts at the agency name or the place in all 50, no headline left. First marking pass saved. Rule: "CITY, Country" states located_in; a city used only as a place mark or as a name for a government states neither; "the country's capital" with the city only in the place mark does not state capital_of and is counted apart. The second pass follows after other work; the marker is the same language model, so it is not independent.
- The plan's sentence that a "CITY, Country" opening states located_in was written before the sample was read.
- 05:57: news marked. The 73 "CITY, Country" sentences are decided by the rule written beforehand; the other 77 were read twice, the second time in another order without the first marks in view. capital_of: 2 in both passes. located_in beyond the rule: 5 in pass 1, 7 in pass 2; the two extra ones place an event in the city and speak of the country beside it, and were settled as not stated. The marker could remember the first pass.

- 24 December, 06:33 to 06:40. `vectors.py` and the two learning-rate runs finished on the graphics card. Right labels, run 0, pooled dev F1: 2e-5 .7782, 5e-5 .9636. By the rule of the plan 5e-5 is used for the other five runs. 5e-5 is the larger of only two values; no other was tried.
- 06:55. A change after the encoder-free arms had been scored once on the test. The logistic learner stopped at scikit-learn's default tolerance 1e-4. On one world (C = 100) two exact rewritings of the same model then differed by up to .46 in a single answer, so results hung on where the solver stopped. Now the tolerance is 1e-8 and word features are rotated into the space of the training wordings, which is the same model with fewer numbers; largest difference between the two forms 2e-5. This can change the words arm. Its earlier test numbers: P .72, R .73, F1 .72 [.65, .79], macro .72. Both versions are to be reported if they differ. No frozen or fine-tuned arm had been scored.
- 08:55. Same reason, same learner: the frozen vectors came in single precision, too coarse for that tolerance. They are now turned into double precision and the solver is newton-cholesky. Against the lbfgs run of `read_pair.py`, the largest difference in an answer is 6e-6 and the chosen settings are the same. World 0 of each setting timed out once with the slower solver and was run again; nothing of it had been saved.
- Dev, right labels, right + false answers for founded, works_for, left, born_in, lives_in, acquired, based_in (stated 9, 9, 7, 13, 20, 33, 21): run 0 9+0 6+0 4+0 13+0 20+0 33+0 21+2; run 1 5+0 6+0 7+0 13+0 11+0 32+15 20+22; run 2 9+0 6+0 7+0 13+0 20+0 28+0 21+3. Pooled .96, .77, .95. So one training seed moves dev F1 by 19 points, as much as the two learning rates differ. The rate was still chosen by the rule fixed before.
- 08:25 to 10:52. Right runs 1 and 2, distant runs 0, 1 and 2 at 5e-5: seven fine-tunings in all, 83 to 126 s each. Forty worlds with the cheap learners. Notes scored once with the three right-label models.
- 10:54. All arms scored on the test, once for every arm that uses the encoder. For the arms without it this is the second time; their numbers are the same as before to two decimals. `freeze.py` gives the hashes of 17.5 for all data files and worlds. The hash of `check_test.py` had not been written down (`1663c130...`).

### 17.9 Results against the plan

| | Expected | Found |
|---|---|---|
| H1 | fine-tuned above words | Yes: +11.7 [5.6, 18.4], runs +13 +10 +12. Unfamiliar wordings .86 against .68, familiar .81 against .77 |
| H1b | fine-tuned a little above frozen, words above types only | Fine-tuned .84, frozen with names hidden .73, words .72, floor .42 |
| H2 | no difference on new names between names shown and hidden (frozen) | Not so: shown is 10.5 points lower [3.7, 17.5], although dev had it higher (.76 against .68). No gain on seen pairs beyond that (+.5 [-.9, 2.0] for the known fact) |
| H2b | the known fact is given more often than the sentence allows | No: fine-tuned 8.2% on seen pairs, 7.9% on new names; names only 91% |
| H2c | swapping names lowers seen pairs only | .84 on new and on known names in a new pair |
| H3 | distant labels lower F1, mostly for person relations | Lower by 8.0 [3.9, 11.9]. But the false answers rose for company relations as well (based_in 5.2 to 9.2, acquired 1.6 to 3.8; born_in 4.8 to 8.9). The part about persons did not come out |
| H3b | loss shrinks from 1 in 20 to scattered | Hardly: words 11.1, 11.3, 10.8, 8.1; frozen 15.1, 11.8, 13.7, 11.7. Computed after seeing the table: first minus last 2.9 [-.8, 6.8] and 3.3 [.2, 6.6], 6 of 10 worlds each. The label-share table did not predict the learner, and the page says so |
| H4 | keep-best: precision up, recall down; random no better than distant | Frozen: P .55 to .61, R .67 to .55, F1 -2.8 [-6.3, .4], better in 2 of 10 worlds; random -9.6. Words: best -14.8, below random. The repair did not help |
| H5 | perhaps a model gains on the distant test by copying | None did. Right labels .81 and .62, distant labels .70 and .57 |
| H6 | relation step loses most, then spans | Spans 0, types 1, relation 5, 1, 2. The larger error was not in the plan: about 26 false facts of 61, all in sentences with three or more names |

After scoring, the false facts in the notes were counted by sentence length and by relation (`evidence/false_facts.py`), and the loss by kind of world was compared (`evidence/dial.py`). Both are descriptions made after the results were seen.

### 17.10 After closure round 1

A cue-word list by a writer who had read `wordings.txt` but not the test was added after all results had been seen and scored once: F1 .76 [.68, .83]. The trained encoder leads it by 7.7 points [0.0, 16.1]. The plan had no such arm; without it the page let hand-made rules look weaker than they are. Hash, harness check and the changes that follow: `review.md`, "Corrections (after closure round 1)".
