# Multilingual & Cross-Lingual NLP: lesson record

## Author record (24 December 2026)

New lesson, revision 1. Design: `research.md` (section 0A holds the build decisions). Design review: `design-review.md`, 12 changes, all carried out. This is the author's own check, not an independent review.

**Learner files.** Page `src/learn/data/topics/multilingual-nlp.jsx`; drawings, labs and styles in `src/learn/components/lesson-labs/multilingual-nlp-reading-flow/`; `src/learn/data/multilingual-nlp-model.js` and `-results.js`; programs and saved answers in `public/learn-code/multilingual-nlp/`.

**The 12 items.** 1 counting experiment, `plan.md`, `known_words.py`. 2 fresh rows, 6,399 left after copies were removed. 3 rivals in one table, leads with intervals. 4 the built-in part is a paragraph of its own. 5 section 4 in two steps, both Dufter and Schütze figures. 6 labels figure in section 7. 7 rotation by hand in section 3, Lab A with three repairs and the one-topic sample. 8 Lab B. 9 own curve first in section 5. 10 three warnings in section 6. 11 section 7 opens with the people. 12 two German words checked in Wiktionary; no whole foreign sentence is shown, FLORES is only counted.

**Order of events.** Plan written; giveaway check found two test texts in the pool, copy rule made stricter; settings chosen inside A; frequent and telling word lists added to the plan; plan, programs and settings hashed (`freeze.txt`, 05:21 UTC); one scoring run (ended 05:28 UTC). `settings.json` was made by the version of `known_words.py` before the two lists were added; `--choose` was not changed by that. `result-sentences.md` was written before scoring. The reviewer's development numbers and two development scores of mine were known before the plan.

**Differences from the plan.** None in the scored conditions. The rows for the most frequent words are in the printed output but not in the table on the page.

**Checks.** `giveaway_checks.py` with `checks-and-choice.log` (no shared text, renaming B's symbols changes nothing, 0 pairs no use); `check_lab.py` (702 states of the first lab equal a NumPy version); `check_numbers.py` (result numbers on the page against the saved table; shown outputs are parts of the file); `--table` reprinted from the shipped `answers.npz` gives the same text; `check_page.mjs`, `check_layout.mjs`: no formula errors, no leftover TeX, no overflow or colliding text at 390/16, 390/32, 768/32 and 1280/16, and in 919 lab states at 390/32 and 1280/16 and 211 at 390/16 and 768/32. The largest control-to-picture distance at 390/32 is 858 px (move lab) and 875 px (average lab), above one 844 px screen; it is measured to the far edge and includes the control, so it is an upper limit.

**Fault found late.** The first export for the page multiplied 8-bit counts and overflowed, so the pairs lab and the wrong-partner and label drawings showed values near 40 instead of 82.5. The scored file, the table and the numbers in the text were right. Neither the layout checks nor the first version of `check_numbers.py` could see it; it was found by looking at the pictures. `make_results.py` is corrected, and `check_numbers.py` now compares every value these drawings and the lab show with the saved table. `evidence/round1-changed-drawings.png` shows the corrected plots. In section 7 the sentence on 500 labels compared the wrong two conditions and was rewritten (both together lead by 0.9, interval 0.8 to 1.1)

**Evidence limits.** No multilingual model was run. One data set, one kind of twin, best case by construction. Splits overlap. No second scoring run to test reproducibility on another computer. Papers read only as far as stated in the claim ledger.


**Coordinator, 24 December, before closure round 1:** numbered lists got 2.2em and plain bullet lists 1.2em of left padding (stylesheet only).

## Closure (round 1)

Verdict: **NOT ACCEPTED**. Independent reviewer, 24 December 2026; own fast build, own scripts (`scratchpad/closure/xl/`), papers opened by me.
Line numbers without a file name are in `src/learn/data/topics/multilingual-nlp.jsx`.

The experiment is sound and the 8-bit fault is repaired. Seven defects block. All are local; no new scoring run is needed.

### Blocking

1. **Wrong fact about a published test (line 201).** "Conneau, Wu and colleagues gave each language its own first six layers out of twelve." Their model has 8 layers and 12 heads
   (section 3.1: "a Transformer with 8 layers, 12 heads"; row "Sep L1-6": XNLI -22.6, names -38.7). Fix: "its own first six layers out of eight". Only two shared layers were left, which is worth saying. Correct research.md too if it says twelve.
2. **The second lab and two sentences beside it show different numbers.** `multilingual-nlp-results.js` stores two decimals and the page rounds again to one. Seven displayed values differ from the table and the text:
   0 pairs 30.1 (text 30.2) with lowest split 18.6 (text 18.5, line 132); 600 pairs 83.7 (text and table 83.6); 50 pairs highest split 80.3 (80.4); 5,000 texts with 300 pairs 81.3 (81.4); 1,000 texts with 50 pairs 57.1 (57.2);
   and "both" at 500 labels 83.7 in the label of the drawing in section 7 (text 83.6). Fix: keep at least four decimals in `make_results.py` and write the file again; let `check_numbers.py` compare the displayed one-decimal text, not the stored number.
3. **The heading of practice 5 is its answer (line 284).** "Sixty-four times"; the question asks how many times as often the smaller text is read, and the answer is 64. Fix: a neutral heading, such as "A large and a small collection".
4. **The short route does not carry core practice 5 (lines 27, 253, 284).** The route leaves section 5 for later, but practice 5 is "core" and needs the sampling exponent and rereading, taught only there. Line 253, in section 7, also uses "sampling exponent" without a meaning.
   Fix: mark practice 5 "after section 5" and say so in the route note; at line 253 write "the power that evens out how often each language is drawn (section 5)".
5. **Three facts about the experiment stand only in data-provenance.md (lines 128 and 134).** (a) The chosen word list (4,000, largest), vector length (50, smallest) and penalty (0.1, smallest) of the rotation lie at the end of their grids, and so does the penalty of the frequency-place rival (0.01, smallest; the data note leaves this one out).
   A wider search could help these two, not the listed words, whose 0.3 lies inside its grid. (b) The lists of frequent and telling words were added after the settings had been chosen and after trial scores had been seen, before the test. (c) The five splits deal out the same articles, so they overlap, and the interval covers only another draw of test articles.
   Fix: two or three plain sentences beside line 128, one at line 134, and the frequency-place penalty in the data note.
6. **Two labs change text more than one screen away (390 px, 32 px font; limit 844).** Third lab: a Model button changes the line "average of the chosen ones: 66.3" in the key, 1,417 px away. First lab: "None" changes the last key line, 933 px away. At 768/32 all distances are under 1,024 (largest 972).
   The author's 858 and 875 px were to the far edge of the drawing. By the one rule (gap to the nearest edge) the drawings pass, 778 and 795 px, but narrowly: from the last buttons drawing and control are not in view together (1,153 and 1,320 px from end to end). The readout does stay close enough.
   Fix: make both keys fixed text (`XlLabs.jsx`: "what you need" and "average of the chosen ones" without numbers, which the slider and the readout already show; "filled, blue: B; two larger marks: the known pairs, when the turn is on"). Better still, put the readout directly below the drawing, above the controls, in the first and third lab.
7. **Section 5 leaves out the best-case note, gives an untested cause and carries the twin over (lines 207 and 208).** The three results stand without "constructed". "Each word has been seen in little company, and its place on the map is partly chance" was not measured for 1,000 and 5,000 texts. "mBERT and XLM-R have the same trouble on a larger scale" makes our twin evidence for real models.
   Fix: "With 30,000 articles in the constructed language B …"; "A likely reason, which we did not test, is …"; and "Published tests of mBERT and XLM-R show a gap for languages with little text as well, though many things differ there at once."

### Minor

- Line 147: "they pull in all directions and partly cancel" is also a reason that was not tested. Write "may partly cancel".
- Line 141: "The rotation earns its place when …" needs "in this test". In the same paragraph, say why no difference is claimed at 600: the lead is 0.65 points, the interval over test articles is 0.06 to 1.27, but one of the five splits points the other way (-0.17); with the splits drawn again as well, the interval is -0.13 to 1.38.
- The paragraph on mBERT's 104 languages in section 5: Wu and Dredze tested names in 99 languages and sentence structure in 54.
- Lines 248 and 249: "parsing" is never explained; write "finding the sentence structure (parsing)". The Uyghur row could say that these are gains.
- XLM-R against translation: "an English model of about the same strength" was 2.2 points better in English; "of the same size and kind" would be safer.
- Shuffled words (Karthikeyan and colleagues): both languages were shuffled, by swapping pairs of pieces, which the authors say is not a fully random order.
- First lab, sentence after it: centring does not repair a small turn; the turn just does no harm.
- data-provenance.md: the hub page gives the licence as "unknown", but also says that the texts are provided for research and other non-commercial activity. Add that.
- Labels drawing, section 7: at 500 and 2,000 labels the grey square covers the blue circle, and only the text or the label for screen readers gives 82.9 for "both" at 100. A small table would help.
- The word "praised" just fits its box in the twin drawing at 390 px.
- xl-reader.css: `.xlng-caption-note` and `.xlng-whole` are not used.
- Practice 4, choices (b) and (c), repeats the published tests of section 4 with other languages. Its value lies in the predictions, so it may stay.

### Checked and found sound

- **8-bit fault.** All 112 stored plot and lab values equal my own means from `answers.npz` to two decimals. The corrected plots looked at in 390/16, 390/32, 768/32 and 1280/16.
- **500 labels.** Together minus alone +0.94, interval 0.76 to 1.12, every split positive (0.58 to 1.25), and 0.64 to 1.22 with splits drawn again: settled. Pairs without labels against 500 labels alone: -0.21 (-0.44 to 0.02), so "about as well" holds. At 2,000 labels +0.08 (-0.13 to 0.27).
- **Experiment.** All 87 conditions, all leads and intervals of the table, partner rates and the topic table recomputed. Drawing the splits again as well widens the main lead only to 43.3 to 45.1. Random order 27.0 against 27.2: difference -0.23 (-1.01 to 0.56), none.
- **The rival is fair.** I scored the listed words again with my own program, five splits, seven penalties. 0.3 is best or within 0.2 points of the best on the development texts for random and telling lists of 20, 100, 300 and 600 words. My test scores for telling words: 51.8, 73.1, 80.8, 83.0, as on the page.
  A naive Bayes reader of the same 600 telling words gets 84.3 on development texts and 83.6 on the test, level with the rotation: the advice to read the words is right. (My run scored the test articles again; nothing was chosen from it.)
- **Floors and giveaways.** Most common topic, length and frequency place are there. No word is spelled alike in the twin, so that floor does not apply. Random order keeps words, lengths and frequencies and falls to the floor. Near copies are removed over the whole order before the parts are cut.
- **Best case.** Said plainly after the lab in section 4 and again in section 7; only section 5 lacks it.
- **Published figures**, read by me in the originals: XLM-R Tables 1, 6 and 7 and the 7 to 100 languages series; Karthikeyan Tables 1 to 3; Conneau, Wu Table 1; Dufter and Schütze Tables 1 and 2; Keung Table 2; Lauscher Table 4; Muller Tables 4 and 5 (text); Chau Table 2; Pfeiffer Table 2; SIB-200 averages; Wu and Dredze and AfriBERTa abstracts; mmBERT (1,833 languages, 0.7 to 0.5 to 0.3). Correct except item 1. German "Gift" and the book's draft date confirmed.
- **Texts and licence.** No news text, word list or vectors in the shipped files: `answers.npz` holds only numbers (263 arrays, no text type). Page words such as "coach" and "keeper" are the author's own sentence.
- **First lab:** 702 states equal my own version with a singular value decomposition; no point leaves the frame. Third lab: averages 66.3 / 65.2, 76.2 / 75.5, 80.9 / 80.3, and the scale 45 to 95 holds every score. Hand numbers (2, 4, 0 of 4; -8 and -2; 4.8 and 39) right.
- **Practices** solved by me: 5 rows; 2 of 4, 2 of 4, 4 of 4 (a mirror also fits the single pair and also gets 4, as the solution hints); 4, 64; 81.0, 79.0, 87.25, 81.3; 0.85 and 0.65. No other answer found in the body, tables or labs.
- **Programs:** `overlap.py`, `shared_space.py`, `library_route.py` and `--table` run again; all five outputs on the page are exact parts, line breaks kept.
- **Page:** no sideways scrolling, split words, formula errors, console errors or labels under 12 px at the four sizes. Every drawing and table looked at in all four. Tables show all rows, no empty heading; list numbers and bullets whole. Every control works from the keyboard. No green; hue always has a shape, dash or word beside it. Opening story is plain text.
- **Links and hashes:** all eight linked lessons are in the manifest and have no anchors; the three evaluation lessons are not, and are named as planned. All 17 ledger hashes match the files (several must be renewed after the fixes).

### Not checked

`--choose` and `--score` were not run in full. Averages in the smaller cited sections (Pires, Artetxe) are not on the page and were not read. Chapter 9 of Jurafsky and Martin was checked only for "accent". No speaker checked any language. No test on a real phone or with a screen reader. The full site build and `check:content` were not run.
My build was started at 1.9 GB of free memory, under the 2 GB asked for; it finished normally.

## Corrections

Author, 24 December 2026, after closure round 1. No new scoring run; the programs, `settings.json` and `plan.md` still have the frozen hashes. Each finding was checked before the change. All seven blocking findings are right.

**Blocking**

1. Layers: confirmed in the paper (section 3.1, 8 layers). The page now says "six layers out of eight, so that only the last two were shared"; `research.md` too.
2. Double rounding: confirmed. `make_results.py` keeps six decimals, so the page rounds once. `check_displayed.mjs` saves what the browser shows (24 states of the second lab with readout and spoken label, both drawings, the new table, the key lines) and `check_numbers.py` compares that text with `known_words-table.txt`: 407 values, none different.
3. Heading of practice 5: now "A large and a small collection". All other headings were read; practice 7 "A score that is too kind" also gave part of its answer and is now "The average over languages".
4. Route: practice 5 is marked "after section 5" in its heading, the route note says so, and section 7 no longer uses "sampling exponent".
5. Limits on the page: a paragraph before the second lab (settings at the ends of their grids, overlapping splits, what the interval covers), a sentence on the lists added late, one on the frequency rival; its penalty is in the data note.
6. Distances: both keys are fixed text and stand at the top. The readout is directly below the drawing in the first and third lab. With all controls below the readout the last button would have been too far from the drawing, so the first controls stand above it. Labels, readouts and language buttons were shortened. Greatest gap to the nearest edge over all swept states: 390/32 (limit 844) 795, 690 and 793 px; 768/32 (limit 1,024) 755, 446 and 899 px. `check_distance.mjs` also works every control and measures it to each part that changes; no key line changes any more. End to end, control and drawing still do not fit one screen at 390/32.
7. Section 5: "constructed" stands with the results, the cause is marked as untested, and real models rest on Wu and Dredze and on the XNLI table, with the note that many things differ there at once.

**Minor**

All done. For the 600-word lead the page gives the rule of the plan (interval without 0 and the same sign in five splits) and the numbers of the saved table, 0.0 to 1.3. The reviewer's 0.06 to 1.27 and my own redraw, 0.03 to 1.26, differ only by the random draw. "An English model of the same family" replaces "about the same strength". In the line drawings circles now lie on top of larger squares, and the labels drawing has a table. One more untested reason was marked, on single words and topics. Practice 4 stays as it is, as the reviewer allows.

**Checks on the final build.** Layout clean at 390/16, 390/32, 768/32, 1280/16; 919 lab states at 390/32 and 1280/16, 211 at the other two, no collision or overflow; first lab equal to NumPy in 702 states; `check:content` passed (articles only). Changed passages, tables and drawings looked at in 390/32 and 1280/16. Not done: full site build, a real phone, a screen reader.

## Closure (round 2)

Independent closure reviewer, 24 December 2026. Fresh one-lesson build (started with 4.8 GB free). All 17 ledger hashes match. **Verdict: ACCEPT.** All seven blocking findings of round 1 are closed; no new blocking one.

| Finding of round 1 | Now |
| --- | --- |
| 1 layers | Page says six own layers of eight, last two shared, as the paper does. |
| 2 double rounding | 112 plotted values equal my exact means to six decimals. Every value in the readout and spoken label of the second lab (24 states, four sizes), both line drawings and the new table equals my mean rounded once. |
| 3, 4 practices and route | Headings of 5 and 7 give nothing away; the route note and the heading of 5 say when to do it. Solved again: 5 gives 4 and 64 times, reading time but not content of 32 GB; 7 returns 0.85, should return 0.65. No new passage gives an answer away. |
| 5 limits | Settings at the ends of their grids, late lists, overlapping splits and what the intervals cover are on the page, before the results, in eight short sentences. Correct against the settings and the plan. |
| 6 distances | Own measurement, 192 states of the three labs, nearest edge: 390/32 (limit 844) 795, 690, 793; 768/32 (limit 1,024) 755, 446, 899. Each control was also worked by keyboard; no key line changes. |
| 7 section 5 | "Constructed" beside the results, cause marked as untested. The sentence on real models says no more than Wu and Dredze (bottom 30% by Wikipedia size, 99 and 54 languages) and the XLM-R paper, which itself calls Swahili and Urdu low-resource (1.6 and 5.7 GiB; lowest two XNLI scores). |

**The lead at 600 words.** Mine: +0.65, interval 0.06 to 1.27, splits 0.77, −0.17, 1.11, 0.41, 1.14. The page's rule is the plan's, and "no difference" follows from it.

**Also checked.** First lab: 702 states in the browser at 390/32 against my own NumPy version, no difference; 54 at the other sizes for agreement of readout and label. Third lab: 270 states at 390/32, 135 at the others, recomputed. No sideways scroll, broken word, label under 12 px, KaTeX or console error at 390/16, 390/32, 768/32, 1280/16. Tables have all rows and no empty heading; list markers whole; program outputs equal the files. Labs 1 and 3 read well in the new order. In the line drawings the circle lies inside the larger square and both can be seen without colour.

**Minor, no change needed.** At 390/32 control, drawing and whole readout still do not fit one screen together (up to 1,115 px in the third lab, control to far edge of the readout); the rule used is the nearest edge. The two overlapping lines from 500 labels on can hardly be told apart in the drawing; the new table answers this.

**Not checked.** Full site build, `check:content`, a real phone, a screen reader; `known_words.py --score` was not run again. Published figures that did not change were not opened again.
