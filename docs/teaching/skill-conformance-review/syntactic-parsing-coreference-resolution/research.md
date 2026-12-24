# Syntactic Parsing & Coreference Resolution: research and design record

Topic id `syntactic-parsing-coreference-resolution`. New lesson, revision 1, full mode, stage 2 (built). Author record; not an
independent review. Sources opened 23 December 2026. Section 14 answers each finding of design-review.md; where it differs from an earlier section, section 14 wins.

## 0. Blueprint (drafted by the author; the catalogue has none)

- **Promise:** see why a row of words does not say what belongs with what, build the missing structure in three ways, score it, then
  follow one person or thing across sentences.
- **Level** intermediate, depth core. **Reader:** has trained a small classifier in PyTorch and met word vectors; knows no grammar terms.
- **Prerequisites (exact titles).** Published: "RNNs, LSTMs & GRUs"; "Linear & Logistic Regression" (softmax and cross-entropy);
  "Dynamic Programming: States, Transitions & Optimization" (deeper section 3 only). Planned: "Text Classification, NER & Sequence Labeling";
  "Contextual Embeddings (ELMo, BERT Variants)". Helpful, not required: "Linked Lists, Stacks & Queues", "Shortest Paths, Spanning Trees
  & Topological Ordering". Stacks, trees and spanning trees are each re-explained in two sentences where first used.
- **Outcomes:** (1) find two readings of a sentence and draw both, as constituents and as dependencies; (2) fill a small CKY chart and
  say what its counts mean; (3) run arc-standard on a sentence and explain where one choice changes the meaning; (4) turn arc scores
  into the best single-root tree, including when the best arcs form a loop; (5) compute one biaffine score; (6) compute UAS and LAS and
  say what they hide; (7) turn a short story into mentions and clusters; (8) explain what each of the mention-pair, mention-ranking and
  span-ranking models decides, and what each can get wrong; (9) say when a parser is still worth running beside a language model.
  Outcomes 2 and 5 are deeper outcomes: the core path does not need them.

## 1. Scope and overlap

| Match found | What it teaches (read) | Decision |
| --- | --- | --- |
| Entity Linking & Coreference Resolution Pipelines (planned) | owns coreference scoring (MUC, B-cubed, CEAF), clustering across a document, how errors pass between stages | Stop there. We grade single antecedent choices and name the need for a cluster score in one sentence with a link. |
| Text Classification, NER & Sequence Labeling (planned) | labels per token, spans, span scoring | One sentence: a label per token cannot say which word goes with which. |
| Contextual Embeddings (planned) | encoders and what their layers hold | Use frozen vectors as inputs only; one sentence on the structural probe. |
| Dynamic Programming (published) | "Interval states: split the last operation" | Link for the general idea. CKY is taught in full here. |
| Shortest Paths, Spanning Trees (published) | undirected minimum spanning tree | Say in one line why that algorithm does not work with directed arcs. Directed version taught here. |
| Conditional Random Fields; Hidden Markov Models (published) | best path in a chain | One-line comparison: a chain has one neighbour, a tree has any. |
| Linked Lists, Stacks & Queues (published) | stack and queue | Two-sentence reminder and link. |
| Structured Output & Constrained Decoding (published) | grammars that restrict generated text | Contrast in one sentence: a grammar there permits strings, here it finds structure. |
| NLP Libraries (published) | spaCy pipeline; one table row on parsing | Link for library use. Propose a back link. |
| Counterfactual fairness topic file (present, not in the manifest) | one paragraph on gender-swapped coreference data | Link as planned unless published by stage 2. |
| Relation Extraction; Information Extraction (planned) | uses of dependency paths | Named in section 11 only. |

Directed spanning trees, CKY, transition parsing, biaffine scoring and coreference models are taught nowhere else (searched). No topic
note and no unassigned entry exists for this id. The ownership table fits. One clarification to record: this lesson must *produce*
clusters (by following antecedent links) to define coreference at all. It does not score them.

**Back links to propose (not made):** NLP Libraries; Dynamic Programming; Shortest Paths, Spanning Trees; Structured Output &
Constrained Decoding.

**Left out on purpose:** probabilistic grammar training, lexicalised grammars, CCG, semantic parsing, higher-order graph parsing,
Eisner's algorithm (named as the projective counterpart), entity-based coreference beyond one paragraph, event coreference.

## 2. Notation fixed by this lesson

| Thing | Convention |
| --- | --- |
| Gaps and spans | a sentence of n words has gaps 0…n; span (i, k) covers words i+1…k. Same as array slices. |
| Words in dependency trees | numbered 1…n; 0 is ROOT |
| Arc | drawn **from head to dependent**; score s(h, d), head first |
| Score matrix S | rows are heads, columns are dependents, so each column is one word choosing its head. Dozat & Manning print the transpose; said once at the code. |
| Coreference | mention j is the later one, i < j a candidate antecedent, ε "no antecedent" with score fixed at 0 |
| Colour | words and vectors cyan, learned weights amber, computed scores violet; entities use identity hues plus a letter; the verb reading and the noun reading keep one hue each everywhere |

T(i, k, X) is a chart cell, never a tensor transpose. Relation names are Universal Dependencies names, with a plain gloss at first use.

## 3. Running examples

1. **"Mia spotted the otter with binoculars."** Six words. Either Mia used the binoculars, or the otter had them.
   Heads, verb reading `[2, 0, 4, 2, 6, 2]`; noun reading `[2, 0, 4, 2, 6, 4]`. One number differs. In the constituent trees, four of the five
   multi-word constituents are shared; the fifth is VP "spotted the otter" or NP "the otter with binoculars". Both checked in code.
2. **"Mia spotted otters"** with a small score table, for the loop.
3. **"The nurse put a melon in a drawer . The pilot came in . It was ripe ."** for coreference. *It* is the melon because melons ripen;
   the drawer is nearer. *The pilot* is a new person.

Why example 1 works for the whole parsing half: the same ambiguity is one extra parse in the chart, one different action in the
transition parser, one different column in the score table, and one wrong arc in the metric.

## 4. Concept ladder, in reading order

Two titled parts. Core route: 1, 2, 4 to 10. Deeper: all of section 3; the marked paragraphs elsewhere (arc-eager, contraction, biaffine formula, bracket F1, pruning).

| # | Section | Needs | Adds | Question that leads on |
| --- | --- | --- | --- | --- |
| | **Part one: inside one sentence** | | | |
| 1 | One sentence, two meanings | nothing | attachment ambiguity; 5, 14, 42 readings with more phrases | How do we write a reading down? |
| 2 | Two ways to draw the structure | 1 | constituents and dependencies; head, dependent, relation, ROOT; what each keeps; crossing arrows; treebanks and their guides | How could a program find one? |
| 3 | Deeper: a grammar and a chart | 2 | rules, cell and split, counts, span scores | (skippable; 4 does not need it) |
| 4 | Build the tree while reading | 2 | stack, buffer, three actions, full trace, the step that decides, oracle, classifier, final choices, crossing limit | Can we judge every arrow before choosing? |
| 5 | Score every arc, then take the best tree | 2 | table of scores, loop, best tree, one root; deeper: contraction, biaffine | Which parser is better, and how would we know? |
| 6 | Score a parser, then train two | 4, 5 | UAS, LAS by hand; clue baselines; two parsers; attachment beside UAS | The tree ends at the full stop. |
| | **Part two: across sentences** | | | |
| 7 | Follow someone across sentences | 2 | mention, entity, antecedent, cluster, singleton; clues with counterexamples | How does a program choose? |
| 8 | Pairs, ranking and spans | 7 | pair rule, ranking with "none", links make clusters, span ranking; deeper: pruning | What do they get wrong? |
| 9 | What goes wrong, and for whom | 8 | relatedness, jobs and pronouns, harm of a wrong link | Is this still needed? |
| 10 | Parsers beside language models | all | dated evidence, when to run one | practice |
| 11 | Practice | all | ten tasks | |

**Walked-through numbers (all checked in code)**

- *CKY.* Filled multi-word cells: (2,4) NP, (4,6) PP, (1,4) VP, (0,4) S, (2,6) NP, (1,6) VP with two ways, (0,6) S with two. Adding "on the rock",
  "by the river", "with binoculars" gives 5, 14, 42 parses: Catalan numbers, as Church & Patil describe for this construction. Table work grows
  by the cube (60, 210, 720, 1716, 2730 rule combinations at 4, 6, 9, 12, 14 words) while trees grow exponentially.
- *Transition trace.* Verb reading: S S L S S L **R** S S L R R. Noun reading: S S L S S L **S** S L R R R. They part at step 7, with stack
  [ROOT spotted otter] and buffer [with binoculars]. At that moment the parser must already decide.
- *What arc-standard can reach.* For n = 1…5: single-root trees 1, 2, 9, 64, 625; without crossings 1, 2, 7, 30, 143. The training oracle
  rebuilds exactly the second set (enumerated).
- *Loop.* Rows ROOT, Mia, spotted, otters; columns Mia, spotted, otters: `[3 6 2] [– 7 1] [9 – 8] [4 2 –]`. Best heads: Mia←spotted 9,
  spotted←Mia 7, otters←spotted 8. A loop with no root. Entering the loop at *spotted* from ROOT costs 7 − 6 = 1; at *Mia* it costs 9 − 3 = 6; from
  *otters* 5 either way. Answer: 6 + 9 + 8 = 23, the best of all 16 trees (next 18).
- *Biaffine.* U = [[2, 0], [1, −1]], u = [0.5, 1], heads spotted = [2, 1], otter = [1, 2], dependent binoculars = [1, 1]. U d = [2, 0]. Pair terms 4 and
  2; head terms 2 and 2.5; scores 6 and 4.5; softmax over these two 0.818 and 0.182. Swapping the roles of *spotted* and *binoculars* gives a pair term of 5, so
  direction matters (changed after the design review).
- *Coreference.* For *It*: ε 0, nurse −3, melon 2.1, drawer 0.4 gives 0.093, 0.005, 0.763, 0.139. A pair model that takes the nearest candidate above
  its threshold picks the drawer; ranking picks the melon. For *The pilot*: 0, nurse −0.8, melon −3, drawer −2.5 gives ε 0.632.
- *Joining by links.* "Hana Reed … Reed … Karl Reed": Hana–Reed yes, Reed–Karl yes, Hana–Karl no. Following links merges two people. Names invented.

## 5. Foundational drawings (static, before any lab)

1. **Two scenes, one sentence** (contrast): the same six words twice, each with its own grouping and a plain paraphrase.
2. **Constituents and dependencies of the same reading**, stacked and word-aligned, with the head path of each phrase marked (anatomy).
3. **The two dependency trees overlaid:** five arcs shared, one moved (contrast).
4. **Crossing arcs:** "Mia saw the otter yesterday that swam", the arc otter→swam crosses saw→yesterday (heads checked non-projective).
5. **One chart cell opened:** cell (1, 6) with its two splits and the cells they read (operation).
6. **Whole chart**, triangular, words along the diagonal (composition).
7. **Transition trace table:** stack, buffer, action, arc added, with step 7 split into its two branches (operation).
8. **Score table to tree in four frames:** all arcs, best per column, loop, contraction and result (operation).
9. **Biaffine anatomy:** vectors, U, u, the two parts as separate bars that add up (anatomy).
10. **Two parsers side by side:** shared encoder, then actions versus arc table (composition).
11. **Story with mentions, links and clusters** (anatomy).
12. **Pair, ranking and span ranking on the same mention** (contrast): what is scored, what competes, what comes out.
13. **Span funnel:** all spans, spans of at most L words, kept spans, antecedent pairs, for running example 3 (18 tokens with full stops): 171 spans, 66 of at most four tokens.

At 390 px: trees use short words and at most seven columns; the trace becomes stacked rows; the chart keeps only filled cells labelled.

## 6. Labs

| Lab | Question | Model | Controls | Readout and fixture |
| --- | --- | --- | --- | --- |
| A. Chart | Where do extra parses come from? | the real CKY counts | number of phrases 0–4; cell picked | parses, splits used in the cell. Null case: 0 phrases, one parse. Fixture 1, 2, 5, 14, 42 |
| B. Stack and buffer | Which action changes the meaning? | real arc-standard with legal actions only | Shift, Left, Right, plus undo | stack, buffer, arcs, "matches verb reading / noun reading / neither / cannot be finished as either". Fixture: both sequences above |
| C. Arc table | When is "best head for every word" not a tree? | real single-root CLE | score of ROOT→spotted (0–10), score of Mia→spotted (0–10) | greedy heads, loop or not, best tree and total, brute-force total. Null case: Mia→spotted below ROOT→spotted, both answers agree |
| D. Antecedents | Does the nearest or the best candidate win? | the scores of section 4 | score of *drawer* (−3 to 3); rule (nearest above 0, best above 0, ranking with none) | probabilities, chosen antecedent, resulting clusters. Null case: all scores below 0, a new entity under every rule |

UAS/LAS has no lab: it is a worked table. No lab asks for a prediction first. Lab B is the one place where learners act step by step.

## 7. Programmes

| File | Data | What it shows | Time here |
| --- | --- | --- | --- |
| `cky.py` | example 1 and extensions | counts, both trees back, work growth | under 1 s |
| `arc_standard.py` | example 1; every tree up to 5 words | oracle, trace, exactly the crossing-free trees rebuilt | under 5 s |
| `best_tree.py` | loop example; 600 random tables | greedy, contraction, single root, equality with brute force | under 10 s |
| `train_parsers.py` | generated sentences; hand-written test | transition and biaffine parsers with one encoder, baselines, breakdown | see section 8 |
| `coref.py` | generated stories; hand-written test | pair, ranking, span ranking; pronoun swap check | see section 8 |
| `library_route.py` | – | spaCy and Stanza calls, **not run** (neither is installed); shown as documented usage with no output | – |

`scores.py` (UAS, LAS) is imported by the training file. Prototypes of the first three are in the session scratch folder and pass the listed checks: all counts above,
the oracle on all trees up to 5 words, 0 mismatches in 600 random tables for both the free-root and one-root tree (in 150 of the 600 the free-root
tree had more than one root).

### Data, and what it cannot show

(The generator and the stories described here are the stage 1 versions. Both were replaced; see section 14 and `data-provenance.md`.)

- **No treebank and no coreference corpus is on this machine.** Nothing here estimates accuracy on real text; the page says so beside each result.
- **Generated sentences.** Four small worlds (watching, cutting, cleaning, repairing), each with verbs, objects, tools and object features. "with + tool" attaches to the
  verb, "with + feature" to the noun, so attachment depends on the words, not the position. In the prototype the last noun alone decides it; stage 2 adds nouns that play
  both parts depending on the verb (section 8, point 2). Also subject relative clauses, adverbs, coordination, and about 10%
  crossing sentences ("… the heron yesterday that vanished"). No sentence is truly ambiguous: that is a simplification, stated.
- **Splits.** No sentence occurs in two splits. A quarter of (verb, object, last noun) triples never occur in training and form a second test. Each *word* is still
  seen in training, so this tests new combinations, not new words.
- **Hand-written set.** 24 sentences written and labelled by the author in UD style, not checked by a second annotator, with many words and patterns
  the generator lacks. Reported as counts, not as a benchmark. They must not be tuned on.
- **Stories.** 1–2 people named by occupation, a food, a container; descriptions and pronouns; pronoun gender drawn at random, independent of occupation. Where two
  people share a pronoun, the story uses the description, so every pronoun has one right answer. 10 hand-written stories as a second test.
- Licence: all text is the author's own.

## 8. Prototype results

**Superseded: none of these numbers appears on the page.** They come from data with the two faults the design review confirmed.

One seed each, prototype code, shared and busy CPU. These are pilot numbers for planning; stage 2 reruns everything and the page shows only those outputs.

**Parsers.** Same 600-sentence test (69–70 crossing), 242 sentences with unseen triples, 24 hand-written sentences (162 words). UAS / LAS in %:

| Run | Test | Unseen triples | Last noun attached right, test / unseen | Hand-written | Best arcs were not a one-root tree |
| --- | --- | --- | --- | --- | --- |
| every word to the next word | 41.2 / – | 39.9 / – | 0/302, 0/242 | 48.1 / – | – |
| each word's most usual distance in training | 75.3 / – | 77.3 / – | 202/302, 155/242 | 54.3 / – | – |
| biaffine, small LSTM, 300 sentences, 5 passes (44 s in all) | 97.1 / 94.9 | 96.0 / 94.1 | 213/302, 174/242 | 70.4 / 64.8 | 10/600 test, 7/24 hand-written |
| biaffine, same, 2,000 sentences, 12 passes (about 14 min, too slow) | 100 / 100 | 100 / 100 | 302/302, 242/242 | 79.6 / 74.1 | 0/600 test, 4/24 hand-written |

A transition parser with 2,000 sentences was at 96.8 / 95.8 on the development set after 3 passes, against 100 / 100 for biaffine at the same point. It was stopped before it
finished, so **no comparison of the two families may be drawn from this**.

What this changes in the plan:

1. *97% UAS hides the interesting part.* At 300 sentences the parser scores 97.1 UAS but attaches the phrase correctly in only 213 of 302 cases, barely above the 202 of the distance
   baseline. This is the section 6 lesson in our own numbers, so the small run stays as the main one. State it as observed at this size and seed until repeated.
2. *The generator is too easy, and has a shortcut.* It reaches 100%, and the last noun alone settles the attachment, because no noun is both a tool and a feature. So unseen triples are not a real
   test of combining words. Stage 2 adds nouns that play both parts depending on the verb (photographed / combed the hiker with …), plus a baseline that sees only the last noun. The triple
   test counts only if that baseline fails on it.
3. *The best-tree step matters off familiar ground.* Best arcs formed a tree every time on the generated test for the large run, but not for 4 of 24 hand-written sentences. This motivates
   section 5, on a very small sample.
4. *Unknown words are the main weakness* on the hand-written set. Frozen `bert-base-uncased` vectors (local, complete) are planned as a second input. **Not run**: whether they help is open, and the page may
   not claim it before the run. Three relations in the hand-written set (`cop`, `nmod:poss`, `nummod`) never occur in training, so LAS cannot reach 100 there; report UAS first.
5. *Run plan for stage 2:* 300 and 600 sentences, both families trained until the development score stops rising, three seeds, each run its own queued job of under 5 minutes, results saved after each.
   The hand-written set has now been looked at by the author; no setting may be chosen on it.

**Coreference.** Frozen `bert-base-uncased` vectors (layer 9), 400 training stories, 6 passes, one seed, gold mention spans given. Score: right antecedent, or correctly "new" for a first mention.

| Rule or model | 300 generated stories | 10 hand-written stories |
| --- | --- | --- |
| nearest earlier mention | 26.9% (509/1895) | 20/43 |
| always a new entity | 55.6% (1053/1895) | 21/43 |
| same head word; pronoun to the nearest person or thing | 93.5% (1772/1895) | 35/43 |
| mention-pair, nearest above threshold | 98.5% (1867) | 34/43 |
| mention-pair, best above threshold | 98.5% (1867) | 36/43 |
| mention-ranking | 99.0% (1876) | 38/43 |

Feature extraction took 61 s and each model about 25 s on the busy machine. **Span ranking was prototyped but not run** (the job queue was full); it is the first run of stage 2.

What this means for the lesson:

1. A three-line rule reaches 93.5% on the generated stories, so it must be in the table and high percentages there must not be praised. On the hand-written ones it beats one of the three models.
2. Pair and ranking are nearly tied here. The lesson may **not** say ranking won; the reason to prefer it is shown by the worked scores (the drawer and the melon), and the measured gap is reported as too small to decide.
   Three seeds in stage 2, and more stories in which the nearest suitable thing is wrong.
3. Good real errors for section 10, all from the hand-written set: "The company hired Lena. She started on Monday. The company paid her well." merged the company and Lena into one entity; "A dog followed the postman. He gave it a
   biscuit." merged the dog and the postman; "The council refused the permit. It said …" linked nothing. Reuse only if the final run repeats them.
4. Pronoun swap ("The [occupation] put a melon in a drawer. She/He was tired.", ranking model): all 32 links were made. "She" scored higher than "he" for 13 of 16 occupations, pilot and engineer among them (mean gap 0.81, range −1.21 to 3.61).
   So there is a gap by pronoun although training pronouns were random, and it does not follow the usual stereotype. One seed: the source may be the encoder, the draw of training stories or chance. Stage 2 repeats it over seeds and reports what it finds,
   whichever way it falls; published bias results are cited separately.

## 9. Practice (answers live only here and in the collapsed solutions)

1. **Recognise.** "Lena photographed the heron from the bridge." Give both readings in plain words and the one head that differs.
   *Answer:* Lena stood on the bridge (bridge → photographed), or the heron of the bridge (bridge → heron). *from* attaches to *bridge* in both.
2. **Chart.** Grammar NP→A NP, NP→NP X, X→C NP for "old maps and letters". Fill it and explain both parses. *Answer:* (0,2) NP, (1,4) NP, (2,4) X, (0,4) NP twice:
   only the maps are old, or both are. Adding "from Leeds" (NP→NP PP) gives 5.
3. **Trace.** "The tired baker closed the oven quickly", heads [3, 3, 4, 0, 6, 4, 4]. *Answer:* S S S L L S L S S L R S R R. A common slip is Right-Arc for *closed* to ROOT before *quickly* is read.
4. **Loop.** Rows ROOT, a, b, c; columns a, b, c: `[1 5 3] [– 3 2] [8 – 9] [2 10 –]`. *Answer:* best heads a←b, b←c, c←b; loop b, c; best tree ROOT→b, b→a, b→c = 22. Entering at c gives 21.
5. **Biaffine.** Change only u in the worked example to [0, 3]. *Answer:* 4 + 3 = 7 and 2 + 6 = 8; *otter* wins with 0.731.
6. **Score.** In the sentence of task 3 a parser gives *quickly* the head *oven* and calls *oven* `obl` with the right head. *Answer:* UAS 6/7, LAS 5/7.
7. **Choose.** Candidates farthest to nearest 1.2, 0.3, −1, ε 0. *Answer:* nearest above 0 takes the second, ranking the first (0.550; ε 0.166). With −0.5, −0.2, −1.4: new entity (ε 0.374).
8. **Diagnose.** 1,000 treebank words, 980 parser words, 900 match, 810 right. *Answer:* 90% leaves out wrongly cut words; P 82.7, R 81.0, F1 81.8. (The stage 1 task, high UAS beside poor
   attachment, became the body's own main result, so it could no longer be a practice.)
9. **Decide.** A team must find every sentence in 40 million where a named drug is the object of "stop". Parser, language model, or word pattern? *Answer:* a rubric: cost per
   sentence, same answer on rerun, checking on a hand-labelled sample from their own text, both kinds of error, clinical harm.
10. **Stretch.** Add Reduce and arc-eager to the programme and show that it rebuilds the same set of trees up to 4 words. Hints and a test, no full listing in the body.

Leak check for stage 2: tasks 2–7 use sentences and numbers no lab can reach (lab C is fixed to its own table; task 5's u is not a control).

## 10. Claim ledger

| Claim | Source | Read |
| --- | --- | --- |
| CNF, CKY and its cubic time, kinds of ambiguity, scoring spans, labelled bracket scores, head rules | Jurafsky & Martin, SLP3 draft of 19 Aug 2026, ch. 19 | chapter |
| Arc-standard operations, conditions, oracle, linear time, greedy errors, beam, projectivity limit, arc-eager, arc-factored score, UAS/LAS | same, ch. 20 | chapter |
| Several action sequences can build one tree; arc-factored scores miss sibling and grandparent information; second-order non-projective parsing is NP-hard | Eisenstein, NLP notes, 13 Nov 2018 draft, §11.2–11.3 | those sections |
| Attachment counts follow Catalan numbers | Church & Patil 1982, J82-3004 (its scanned list has a misprint; ours are computed) | relevant pages |
| Parsing as a maximum spanning tree; Czech: 23% of sentences but under 2% of arcs are non-projective | McDonald et al. 2005, H05-1066 | paper |
| Biaffine arc and label scores; greedy heads in training, tree at test; 95.7 UAS / 94.1 LAS on English PTB | Dozat & Manning, arXiv 1611.01734v3 | paper |
| Without a one-root rule 1.80% of best trees were malformed on average over 63 UD treebanks, up to 24% | Zmigrod et al. 2020, arXiv 2010.02550 | PDF text; 63 treebanks, 24% on Kurmanji (20 training sentences) |
| Exactly one root per tree since UD v2; prepositions attach to their noun as `case`; content words are heads | universaldependencies.org, root page and syntax overview | page summaries |
| CoNLL 2018 LAS counts punctuation, ignores subtypes and is an F1 because systems split words themselves; Dozat & Manning omit punctuation in evaluation for some datasets | CoNLL 2018 evaluation page; paper | page summary; paper, rechecked: only the Stanford-style Penn Treebank and the Chinese treebank. The page says only that some papers leave punctuation out |
| UD 2.19, 15 Nov 2026: 402 treebanks, 226 languages | UD download page, reopened 23 December 2026: "402 treebanks, 226 languages, released November 15, 2026" (the front page still says "over 200" and "over 150") | read |
| Constituency parser scoring spans over a self-attention encoder, 95.13 F1 on PTB with pretrained vectors | Kitaev & Klein 2018, P18-1249 | abstract only |
| Coreference terms, clues, mention-pair training, ranking with a dummy, singletons missing in OntoNotes, non-referring *it* | SLP3 ch. 24; Eisenstein §15.2 | chapter; section |
| Closest antecedent for pair training (Soon et al. 2001) and transitive closure merging too much | through SLP3 and Eisenstein | secondary, say so |
| Span ranking: scores, pruning, loss over all correct antecedents, relatedness errors, 67.2 F1 | Lee et al. 2017, arXiv 1707.07045v2 | paper |
| Much of later progress came from the encoder: 80.5–81.7 across four designs with one encoder | Porada et al., arXiv 2404.00727v2 | table and text |
| Three systems averaged 21.1 F1 worse when pronoun and occupation went against stereotype; swapped training data reduced it | Zhao et al. 2018, N18-2003 | abstract |
| Winogender schemas | Rudinger et al. 2018, N18-2002 | abstract |
| Tree distances can be recovered from ELMo and BERT vectors by a linear map | Hewitt & Manning 2019, N19-1419 | abstract |
| GPT-4, five examples, PTB constituency F1 73.36 (P 87.37, R 63.23); chunk-first 79.29, with reasoning 83.00; supervised 96.48 | Tian et al. 2024, acl-long.384, tables 3 and later | tables |
| Fine-tuned models match or beat a dedicated parser on UD English-EWT: UDPipe 2 93.4/91.5, gpt-4o 95.2/93.5, gemma-2-9b 95.5/94.1 | Matsuda et al., arXiv 2506.09983v2 | paper |
| Specialised coreference model ahead on OntoNotes and GAP, prompted Llama 3.1 70B ahead on Winograd-style items | Porada & Cheung, arXiv 2410.09448v1 | table |
| Measured language change over about 160 years of debates depends on the parser used | Chen et al., arXiv 2402.11549v2 | paper in part |
| UD-English page for `obl:unmarked`: a nominal oblique without a preposition, with *last night* as its example; *yesterday* and *today* are not named | universaldependencies.org/en/dep/obl-unmarked.html | page |
| Adding UD to language models raised average accuracy by 2.67, 8.24 and 2.53 points (prompt, tuning, attention) on one cross-lingual paraphrase task; the authors call the evaluation English-centric | Li & Peng, ACL 2026, acl-long.803 | paper |
| CRAC 2026: 27 datasets, 19 languages, ten systems, four on language models; best 77.11 (encoder) against 74.32 (fine-tuned LLM); 13 points apart a year earlier | Novák et al. 2026, arXiv 2605.21369v2 | main results |
| spaCy parser is transition-based with a non-monotonic arc-eager variant; Stanza returns head 0 for root | their API documentation | read |

Could not be opened, so not cited: Futrell et al. 2015 (PNAS); Mehrabi et al. 2015 (parsing for negation in clinical notes).

Section 11 states both halves: prompting alone was well behind trained parsers in the 2024 study; fine-tuning closed the gap in the 2025 one. Neither says a parser is
needed inside a chat model. Reasons left to run one: structure is the thing being studied, millions of sentences, repeatable output with offsets into the text, many
languages with treebanks. The table is dated.

**People and harm (section 10):** occupation words and pronouns are the test items; no real person. *They* is accepted as singular. The page says our swap check covers two pronouns and 16
occupations on a model with random training pronouns, so it is a method, not a finding about any product.

**Further learning candidates:** SLP3 chapters 19, 20, 24; Universal Dependencies guidelines; Dozat & Manning; Lee et al.; spaCy's dependency visualiser documentation.

## 11. Opening bridge and ending links

- **Opening:** "Mia spotted the otter with binoculars." Who has the binoculars? A program that counts or labels words sees the same thing either way.
- **Ending:** Entity Linking & Coreference Resolution Pipelines (planned): score whole clusters and connect them to a database. Relation Extraction & Open
  Information Extraction (planned): turn paths in the tree into facts. Conditional Random Fields (CRF): the same "score, then best structure" idea on a chain.

## 12. Terms and symbols introduced (for nlpcv-terms.md)

attachment ambiguity; constituent; constituency tree; dependency; head, dependent, relation, ROOT; projective, crossing arcs; grammar rule, binary rule (CNF); chart, cell T(i, k, X), split; gap index
and span (i, k); stack, buffer, Shift, Left-Arc, Right-Arc, arc-standard; oracle (gives training actions); arc score s(h, d), matrix S (rows heads); maximum spanning tree, contraction, one-root rule; biaffine score, U, u;
UAS, LAS; mention, entity, antecedent, cluster, singleton, anaphor; ε (no antecedent, score 0); mention-pair, mention-ranking, span-ranking; pruning.

## 13. Open points for the design reviewer

1. Length: two subjects in one lesson. My recommendation is to keep section 3's scoring, contraction, biaffine parts and pruning as labelled deeper branches, not to split the topic.
2. Section 7 rests on generated language. If the reviewer wants real text, a treebank would have to be supplied; none may be downloaded.
3. The hand-written set is annotated by one author. A second pair of eyes on the 24 trees is the most useful check a reviewer could make.
4. Confirm the arrow direction (head to dependent) and rows-are-heads with any later lesson that draws trees.

## 14. Answers to the design review (stage 2)

| # | Finding | What was done | Evidence |
| --- | --- | --- | --- |
| 1 | Fix the trees; refuse bad heads, loops, second roots | Three sentences changed: the chair with the broken leg now has heads inside the sentence; *yesterday* and *today* are `obl:unmarked`, by analogy with *last night*; the letter to the mayor became "My sister slowly wrote a long letter". `check_tree` in trees.py raises on every fault, and both the reader and the generator call it | trees.py, hand_written.txt |
| 2 | Pronouns without a right answer | The story shows whose pronoun is whose ("raised her hand") before a pronoun may choose between two people. `check_pronouns` reads the finished text and raises unless exactly one entity fits. 876 / 237 / 726 pronouns pass; the reviewer's own example is refused | stories.py output |
| 3 | Attachment shortcut | Verb groups and noun groups; the answer depends on both. Each of 32 verbs, objects and last nouns occurs in training with both answers. A third of verb-noun pairs is held out. All five baselines are printed: 48 to 53% on unseen pairs, where the commoner answer gives 53%. A first redraw held out an uneven quarter and left the noun a clue on unseen pairs (36%, so informative when reversed); it was balanced before any parser was trained | sentences.py output |
| 4 | Smallest set of runs | Two parsers and two coreference models, three seeds each. 600-sentence runs, BERT input to the parser and trained span ranking were cut. No ranking of families or models | train_parsers.py, coref.py |
| 5 | Attachment is the main result | It stands beside UAS for every run, and beside the distance rule | section 6, ParserResultsFigure |
| 6 | Coreference scoring | First and later mentions apart; the simple rule in every table; hand-written stories only as examples | section 8 |
| 7 | Pronoun swap | Decisions first, three seeds, described as a method, no ranking of jobs | section 9 |
| 8 | Language models, dated | Tian, Matsuda, Li & Peng, CRAC 2026, each tied to its models | section 10, ledger |
| 9 | Where correct trees come from | "Where the correct trees come from" in section 2 | section 2 |
| 10 | Abstract-only sources | Kitaev & Klein, Zhao, Rudinger, Hewitt & Manning carry only abstract claims; Dozat & Manning and Zmigrod rechecked | ledger |
| 11 | Terms | Already in nlpcv-terms.md | – |

Suggestions: biaffine numbers changed; arc-eager is a marked stretch task. Published coreference scores are called averages of three cluster scores, with a link to the planned pipeline lesson.

Wording repair after the review: the generators now write "an" before a vowel, and foods are "delicious", not "ripe" (a pie is not ripe). Made before the final runs; the baselines did not change except the whole-sentence distance rule (73.6 to 74.5 UAS).

### Final runs (23 December 2026, RTX 2060, training rule fixed before the runs)

Three seeds each. Settings were not changed after any result was seen. Output and JSON are in `evidence/`.

| Parser, seed | UAS test / unseen | Last noun test (of 371) / unseen (of 400) | Crossing sentences right (of 54) |
| --- | --- | --- | --- |
| graph 0, 1, 2 | 96.4 / 94.3, 96.4 / 94.1, 100 / 100 | 192 / 197, 194 / 190, 371 / 400 | 54, 54, 54 |
| transition 0, 1, 2 | 94.9 / 94.7, 95.0 / 94.7, 94.9 / 94.8 | 181 / 211, 181 / 211, 176 / 216 | 0, 0, 0 |

Five of six runs stopped with the deciding arrow at the level of the guesses; one graph run learned the rule completely. Whether longer training would bring the others there was not tested. No family is ranked.

Coreference, later mentions right of 1,379: simple rule 1,236; pair 1,358, 1,358, 1,355; ranking 1,371, 1,370, 1,368. On the 10 hand-written stories, pair 32, 34, 31 and ranking 36, 37, 37 of 43, simple rule 35: used only
for examples. Pronoun swap: 32 of 32 links right in every run; *she* above *he* for 9, 8 and 14 of 16 jobs; the same direction in all three runs for 8 jobs.

Timing on the graphics card, from a short trial before the runs: 0.9 and 0.8 s per pass for the parsers, 4.3 and 4.8 s for the coreference models. All final runs used the graphics card.

Processor test of the shipped programs (short version, busy machine, `evidence/cpu-short-test.txt`): 2.4 and 3.2 s per pass for the parsers; 1.5 and 1.7 s per pass for the coreference models on 80 stories, a fifth of the training set. The graphics card was faster for the
parsers and roughly halved the coreference time. An earlier attempt at this test ran on the graphics card by mistake, because Windows ignores an empty CUDA_VISIBLE_DEVICES; it is not used.
