# Syntactic Parsing & Coreference Resolution: review record

## Author record

Revision 1, 23 December 2026. This is the author's own check, not an independent review. The answers to the design review are in research.md, section 14.

**What was built**

- Page: `src/learn/data/topics/syntactic-parsing.jsx`. Two titled parts, eleven sections, 15 drawings, four labs, ten practice tasks. Section 3 and the marked paragraphs are deeper branches.
- Drawings, labs, styles: `src/learn/components/lesson-labs/syntactic-parsing-reading-flow/`. Models of the labs: `src/learn/data/syntactic-parsing-model.js`. Results of the runs: `src/learn/data/syntactic-parsing-results.js`, written by `make_results.py`.
- Programs, hand-written trees, README and data note: `public/learn-code/syntactic-parsing/`.
- Saved output of the trained runs: `evidence/`.

**Checks run**

- `check_numbers.py`: the shown output of four programs equals a fresh run; every number from the trained runs equals the saved files; practice 3, 4, 5, 7 and 8 recomputed; practice sentences do not occur in the programs. No problems.
- Page models against exhaustive search or Python: parse counts 1, 2, 5, 14, 42; 728 reachable trees at the start of the stack lab, which is the number of crossing-free one-root trees for six words; all 121 states of the arc lab against every tree.
- `check_layout.mjs`: 390, 768 and 1280 px, with a 16 px and a real 32 px default font. Page overflow, equations that scroll, words split across lines, labels under 12 px, labels touching labels or lines, page errors; then every reachable setting of the chart and arc labs, 50 settings of the antecedent lab and four full action sequences of the stack lab.
- `check_page.mjs`: rendered equations, wording, headings, links. All four section anchors exist. Every lesson linked without "(planned)" is in `lesson-manifest.json`.
- Every drawing and lab was looked at; the whole page was read at 1280 px.
- `npm run check:content` passed.
- The training programs ran on a processor in a short version (`evidence/cpu-short-test.txt`); the shown results come from full runs on an RTX 2060.

**Found and corrected while building**

- The generators wrote "a engineer" and "a old", and called a pie ripe. Corrected before the final runs.
- The arc lab named Mia in a loop that was between *spotted* and *otters*. The readout now names the words of the loop.
- The opening story sat in a part of the page that is folded away. It now opens section 1.

**Limits**

- All sentences and stories were made for this lesson. Nothing here measures accuracy on real text, and the page says so.
- Three seeds per model. No parser family and no coreference model is ranked. Longer training was not tried.
- The generated "with" rule is strict; real attachment is not.
- *yesterday* and *today* are labelled `obl:unmarked` by analogy with the guide's *last night*.
- The spaCy example was not run. Trained span ranking was not run.
- Kitaev & Klein, Zhao, Rudinger, and Hewitt & Manning are cited from their abstracts only.

## Closure (round 1)

23 December 2026. Independent reviewer; no lesson file was edited. Own build `dist-parsereview`, 20:25, newer than every source file (last edit 20:16). **Verdict: NOT ACCEPTED (6 blocking).** Line numbers without a file name are in `src/learn/data/topics/syntactic-parsing.jsx`.

### Blocking

1. **Line 279, pronoun swap: "So this check found no steady preference" goes against the numbers beside it.** For 8 of 16 jobs the sign is the same in all three runs. Independent draws with the same 9, 8 and 14 would give about 4.4, and 8 or more about 5% of the time. Six of the eight lean to "she" (nurse, secretary, receptionist, engineer, student, driver), two to "he" (baker, carpenter); baker is −2.49, −2.50, −2.93. "Only 8" plays this down. Fix: the total leaned either way depending on the seed, but half the jobs kept their direction, more than chance alone would be expected to give; the three runs share the same BERT vectors and training stories, and where the lean comes from was not studied. No ranking of jobs is needed.
2. **Line 195, "179 of 4,984 arrows are wrong, and every one of the 179 is this arrow" is not shown by the saved runs.** They hold UAS 96.4 (rounded) and 192/371. 96.4 fits 177 to 181 wrong arrows, so up to two others could be wrong. `check_numbers.py` tests 4,984 × 0.036, rounded, which cannot tell. Fix: save the unrounded count of wrong arrows and how many are this one, or write "179 of the roughly 180 wrong arrows". A script that counts both is in scratchpad/closure/parse/rerun0.py. It waited in the graphics-card queue behind 21 jobs and was withdrawn unrun.
3. **Line 195, "no better than the guesses in the table before" is false for one row.** That table's last row, the verb-noun lookup, has 91% on the same test. Five of six runs are far below it, so they had not even learned the pairs they were trained on, which a reader should be told. Fix: "no better than the single-clue guesses, and far below the 91% of looking up the pair".
4. **The marked shorter route does not stand on its own.**
   - Lines 160 to 166: only the first biaffine paragraph is marked "Deeper branch". The formula, U, u, the worked numbers and the drawing follow unmarked, and use h and d as vectors, which only the skipped paragraph says. Up to there h and d were words.
   - Lines 252 to 254: "pruning" is explained in a marked paragraph; the funnel drawing and "A mention that is pruned cannot be linked" follow unmarked.
   - F1 is used on the route in line 175, sections 8 to 10 and core practice 8, which asks for it. It is explained only in the marked paragraph of line 176, and is not a prerequisite.
   
   Fix: put each deeper block under one marked heading that says where the route resumes; explain precision, recall and F1 in the core text before line 175; say that h and d now stand for vectors.
5. **Practice 3 (lines 312 to 314) has three right answers and gives one.** I listed every legal sequence for these heads: Left-Arc for "baker" can wait until the oven is attached, or until "quickly" is too. The solution reads as the only answer. Line 104 ("the whole path") has the same gap: the first meaning also has three sequences. Fix: say in section 4 that several orders can build one tree and that the oracle takes an arrow as soon as it can; in practice 3 ask for the oracle's sequence, or accept the others.
6. **Chart lab, control distance (`SpLabs.jsx` lines 17 to 22).** At 390 px with a 32 px font the buttons under "Open the span that starts at" are up to 2,233 px below the list they open (limit 844): 995 with two phrases for "Mia", 1,088 to 1,424 with three, 1,699 to 2,233 with four. At 768/32 it is 1,107 and 1,035 with four (limit 1,024). The author's tool measured to the whole list, not to the opened item. Fix: make each row its own button, or show the opened span directly above the buttons.

### Minor

- Line 291 and the CRAC row use "encoder" without explaining it; `bert-base-uncased` (line 258) has no word on what it is.
- Section 6 does not say that 371 of the 600 test sentences have a "with" phrase, so "last noun, 192/371" is unexplained.
- Line 149 says "the plain algorithm", which the shorter route has not met.
- Line 260: say that any earlier mention of the same entity counts as right, and that a later mention is one whose entity has appeared before.
- `hand_written.txt` line 22, "discussed the problem in class", can also mean a problem in class. "at noon" would remove the second reading.
- "Arc" and "arrow" are used for the same thing; say so once.
- `stories.py` and `hand_written.txt` say "by the author of the lesson"; "for this lesson" is enough.

### Checked and sound

- **Trained results.** Every table figure equals the saved JSON. All six runs are at 94% or more on both tests; the last noun is 47 to 54% in five and 100% in graph seed 2. Guessing is near 50%: answers split 191 to 180 on the test and 187 to 213 on unseen pairs. The page says that the overall score hides this, ranks no parser family, and says that longer training was not tried.
- **Clues.** All shown baselines rerun. Twelve more of my own (articles, sentence length, first and last word, subject, adverb, relative clause, object with verb, object with noun) give 47 to 56% on the test and 48 to 54% on unseen pairs. 48 of 144 pairs are held out, none is in training, and no sentence repeats across sets.
- **Trees.** All 24 read as second reader, the replacement included: heads, labels, one root, no loop. `obl:unmarked` for "yesterday" and "today" is a sound choice by analogy: the guide page names "last night" and neither word, and the data note says so.
- **Worked examples.** Trace, arc table (23, next 18), loop losses, contraction, biaffine, UAS 5/6 and LAS 4/6, shares, 171/66/7/21 spans. The rules on punctuation and full stops are stated. Practices 1, 2 and 4 to 10 solved with the same answers; my own arc-eager oracle rebuilds 1, 2, 7 and 30 trees. No practice answer found in the body, labs or output.
- **Stories.** 876, 237 and 726 pronouns pass the rerun check. I read 50 scored pronouns, 30 of them with two people present: the text settles each one, some by elimination.
- **Coreference.** Counts, the two repeated errors and 32 of 32 links match the saved file. Pair and ranking are not ranked.
- **Programs.** `cky`, `arc_standard`, `best_tree`, `sentences` and `stories` rerun; shown output is verbatim.
- **Labs.** 7,245 states at 1280/16 and 1,667 at each of 390/32 and 768/32: no overlap, line through a label, overflow or error. At 1280, 121 arc-lab, 2,562 antecedent-lab and 4,547 stack-lab readouts (random actions with undo; 123 finishes, 103 different trees) agree with my own code. The stack lab has no dead end and cannot finish early.
- **Drawings and tables** looked at by eye at 390/32 and 1280/16, drawings also at 768/32. Long sentences and their arrows are clear.
- **Sources opened.** Matsuda, Novák, Porada and Tian tables match; Li and Peng, Zhao, and Zmigrod abstracts match; the Universal Dependencies page and the date of 2.19 match. Kitaev and Klein, Zhao, Rudinger, and Hewitt and Manning carry no detailed claim beyond their abstracts as recorded.
- **Links.** Four planned lessons are marked "(planned)" without an anchor and are not in the manifest; the four anchors used exist. All 19 ledger hashes match. CSS braces balance.

### Not checked

No model was retrained. The abstracts of Kitaev and Klein, Rudinger, and Hewitt and Manning were not reopened, nor Dozat and Manning, Lee, McDonald, Church and Patil, Chen, the SLP3 chapters, the spaCy and Stanza pages, or the counts of 402 treebanks and 226 languages. `npm run check:content` was not rerun. Tables at 768/32 were checked by script only.

Evidence: scratchpad/closure/parse (scripts, logs, screenshots).

## Corrections (closure round 1)

23 December 2026, by the lesson's author. Each finding was checked against the files first. All six blocking findings and all seven minors were right and are fixed; none was rejected.

### Blocking

1. **Pronoun swap.** The page now says that the total depends on the seed (9, 8, 14), that 8 of 16 jobs kept their direction in all three runs, and that chance alone would be expected to give about 4 with these totals. Recomputed: 16 x (9 x 8 x 14 + 7 x 8 x 2)/16^3 = 4.375. Eight or more has probability 4.5% if jobs are drawn independently at these rates, and 1.7% with the totals held fixed; neither figure is on the page. The page adds that the runs share the BERT vectors and stories, so are not independent, and that the cause was not studied. No job is named.
2. **Exact counts.** `train_parsers.py` now also counts wrong arrows, and all six runs were repeated once through gpu.sh. This replaced the reviewer's three-run script, because hand-written sentence 20 changed (see minors) and all six scores on that set had to be made again. Every score, count and number of passes equals the saved run. First graph run: 179 wrong arrows, and 371 - 192 = 179, so all are the last-noun arrow. The sentence stays. `check_numbers.py` compares the exact counts. Only the times changed: 12 to 43 s (was 16 to 34), updated on the page and in the README.
3. **Guesses.** Single-clue guesses and the 91% of the lookup are now named separately, with the consequence that five runs had not learned the pairs they were trained on.
4. **Short route.** Four branches (arc-eager, larger graphs, biaffine formula, too many spans) are whole blocks with a heading, the place where the route goes on, a line above and below, and an end line. Precision, recall and F1 are explained in section 6 with a small example before their first use on the route; section 3 points there. The biaffine branch opens by saying that h and d now stand for vectors. How the graph parser is trained moved out of the branch. The Penn Treebank is introduced in section 2. The route was then read with the branches and section 3 removed: no missing term found.
5. **Several orders.** Confirmed by listing: three orders each for practice 3 and for the first meaning, four for the second. Section 4 says so after the table and at the oracle; the stack lab's introduction says so; practice 3 asks for the oracle's order and its solution names the other two. The lab's readout counts trees, not orders, and was already right.
6. **Chart lab.** Every row is its own button and opens its list directly below itself; the slider and its sentence stand above the rows. The list is shorter: it names the word before each cut and shows the multiplication. All 38 states (each row at 0 to 4 phrases): from the top of the pressed button to the end of its list at most 888 px at 390/32, 473 at 768/32 and 188 at 1280/16; the list starts right under the button.

### Minor

"Encoder" and `bert-base-uncased` explained in section 8. Section 6 says that 371 of 600 test sentences and all 400 with unseen pairs have a "with" phrase. "The plain algorithm" is gone. "Later mention" and "right" defined before the coreference table. "In class" is now "at noon". "Arc" is explained as another word for arrow. "By the author of the lesson" is gone from `stories.py` and `hand_written.txt`, and the data note was reworded in the same way.

The counts of 402 treebanks and 226 languages were confirmed on the Universal Dependencies download page, which the page now links.

### Checks after the changes

`check_numbers.py`: no problems. Layout sweep at 390/32, 768/32 and 1280/16 with all lab states of the script: no findings; the branches and the chart lab were looked at in all three sizes. `check:content` passed. Not run: the full site build and the coreference models (their code and data are unchanged apart from one comment).


## Closure (round 2)

23 December 2026. Same independent reviewer; no lesson file was edited. Fresh own build `dist-parsereview`, made after the last source edit (23:18). **Verdict: ACCEPT.** No blocking defect is open.

### Round 1 blocking findings

1. **Pronoun swap: closed.** Recomputed from `coref_results.json`: "she" higher for 9, 8 and 14 of 16; eight jobs keep their sign; 4.375 expected by chance; 32 of 32 links right in each run. The page says this, says the runs share vectors and stories, leaves the cause open and names no job.
2. **Exact counts: closed.** All six repeated runs equal the round 1 values in every score, count and number of passes. The saved wrong-arrow counts reproduce every UAS. First graph run: 179 wrong, 371 − 192 = 179, so no other arrow is wrong. Wrong arrows on the hand-written set were recounted from the saved heads against the corrected file and agree in all six runs (32, 34, 34, 32, 26, 31 of 160). Table and times on the page match.
3. **Guesses: closed.** Single-clue guesses and the 91% lookup are separate. "Had not even learned the pairs they were trained on" is a fair reading of about half right where the lookup has 91%.
4. **Short route: closed.** Read from the introduction to practice, without section 3 and the four branches. Each branch has a heading, a place to go on that exists, and an end line. h and d, F1, encoder, treebank, arc and later mention are explained before they are needed. No missing term found.
5. **Several orders: closed.** My own search finds exactly three orders for practice 3, three for the first meaning and four for the second. The two extra orders are described correctly.
6. **Chart lab: closed.** All 33 rows at 0 to 4 phrases: the list opens 6 to 11 px under its button. Button plus list is at most 888 px at 390/32, 473 at 768/32, 188 at 1280/16. All products are right. At 390/32 real presses show the change without scrolling.

The seven minors are fixed. The download page of Universal Dependencies gives 402 treebanks, 226 languages, 15 November 2026.

### Minor

1. **Stale "(planned)", lines 39 and 390.** Text Classification, NER & Sequence Labeling and Contextual Embeddings are now in `lesson-manifest.json`. Remove "(planned)" from both, and take Contextual Embeddings out of the sentence that begins "Planned lessons". Keep the links without an anchor until those lessons are accepted. The other two are still planned.
2. **Chart lab at 390/32, four phrases.** Opening a row closes the one above, so the page moves up. With the second row open, pressing the third at 200 px from the top moved that button to −372 px; its list ran from −86 to 354 px, so its first line was out of sight. At 1280/16 the same press moves 152 px and all stays visible. Optional fix: keep the pressed button in place, or let several rows stay open.

### Regression checks

7,263 lab states at 1280/16 and 1,685 each at 390/32 and 768/32: no layout finding, no console error. At 1280/16, 121 arc, 2,562 antecedent and 4,547 stack readouts agree with my own calculation. Drawings and tables keep their round 1 size within 1 px, except the chart lab, which was rebuilt. The branches were looked at at 390/32 and the chart lab at 390/32 and 1280/16. All 19 ledger hashes match.

### Not checked

No model was trained again by me. The full site build and `check:content` were not run. Papers were not reopened in this round.

## Coordinator corrections after closure round 2

- Minor 1: "(planned)" removed from the links to Text Classification, NER & Sequence Labeling and Contextual Embeddings, and Contextual Embeddings taken out of the list of coming lessons. Both links stay without an anchor.
- Minor 2: opening a row in the chart lab now keeps the pressed button in place. All 100 from/to pairs of rows with four phrases were tried at 390/32, 390/16 and 1280/16: the button moved at most 0.4 px, no wrong open state, no overflow, no console error.
- Links to this lesson added in Dynamic Programming, Shortest Paths and NLP Libraries; each opens at its heading.
