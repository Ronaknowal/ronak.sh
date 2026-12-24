## Author record

**Lesson:** OCR & Document Understanding, `ocr-document-understanding`. Author record, 24 December 2026. Not independently reviewed yet.

**Design changes.** All 12 are resolved in `research.md` section 14. One finding of the review was not confirmed: at 300 dpi Tesseract still turned altered words back into common ones, 12 of 248 with its lists and 3 of 248 without. The page prints this and names both resolutions.

**Runs.** Two pilots and six trainings (`plan.md`). The number of steps, 1,200, was fixed after the pilots and before the six trainings; the page says so. Test lines were scored once. The amount tables were read again at 100 dpi after 75 dpi made errors in every table; both results are recorded. Results: `research.md` section 15. `compare.py` recomputes the main table from `readings.json`.

**Checks.** Chrome, 390, 768 and 1280 pixels, each with a 16 and a 32 pixel default font, 240 lab states per run: no page overflow, script error, small or colliding label, broken word or control gap above 502 pixels. After those runs only the left padding of lists changed (`ocr-reader.css`); 390 pixels was checked again. Process words and the answers of practices 1 to 3 and 6 were searched for in the text of the page and all lab states. `find-jsx-comma-text` and `check:content` pass.

**Limits.**
- Small readers, drawn lines of 8 to 28 characters, Latin letters only. The failure of attention on long lines is a result about these readers; longer training lines were not tried.
- Two of the four test fonts resemble a training font (overlap 0.81).
- Finished programs: Tesseract 5.4.0 and EasyOCR 1.7.1 on pages drawn by a program. No photographs, real scans, handwriting or non-Latin pages were measured. Statements about these, and about page-reading models, rest on cited sources.
- `skips` and empty-picture results come from the evaluation run; the page's `compare.py` recomputes only the error rates.
- The trained weights are not shipped.


**Coordinator, 24 December, before closure round 1:** the first lines of the opening story were in a closed panel (`opening="exploration"`), so the page began in the middle of it; they are now plain text.

## Closure (round 1)

Verdict: **NOT ACCEPTED**. Independent reviewer, 24 December 2026, own build of the current files (all sources older than the build). Five defects block; each needs a sentence or two, none a new training. Line numbers are those of `src/learn/data/topics/ocr.jsx`.

### Blocking

1. **"With a shadow over one corner, no single limit works" is false on the lesson's own pages (line 87).** The reason given, that shaded paper is darker than sunlit ink, is also false here: with the program's shadow of 0.7 the darkest paper is 77 and the ink is about 20.
   A limit of 60 keeps 93.7% of the notice's ink pixels and turns 0.00% of its paper into ink. Tesseract 5.4.0 on the shadowed pages of four fonts (Source Sans, Noto Serif, STIX, Roboto; 12 pages, 5,792 characters) gives 0.17%, **0.14%** and 0.16% at limits 50, 60 and 70. The page prints 23.1% and 10.8% for the two limits it tried.
   *Fix:* say that the two usual choices, Otsu's method and the middle grey, fail; that a much lower limit does read these pages (run 60 on all eight fonts and print it); that it has to be found for each page; and that a deeper shadow, where paper really becomes as dark as ink, leaves none. Call the lab's option "one limit (Otsu)", and name the method in the readout or text.
2. **The comparison of the two readers hides two of its results (line 188).** "On lines like those in training we found no clear difference" quotes only the first row. The second row, lines of 14 to 24 characters with a pair of equal digits, is as much like training: attention is better by 0.9 points, interval 0.1 to 1.7, and in all three pairs of readers.
   In the blurred row attention is worse by 7.7 points, interval 2.4 to 15.2, again in all three pairs, but the page gives no interval and says the row "ranks nobody". A learner who runs `compare.py` sees both. *Fix:* give the three intervals and the counts of pairs, then say that the signs differ from row to row and that three readers of each kind are few.
3. **The spread between readers is missing from the word-list result (lines 201 to 203, `OcrLabs.jsx` ListLab).** 16% and 29% are means of three very unequal readers: 28.5, 5.6 and 13.3% right without the list, 48.5, 11.2 and 25.7% with penalty 8 (my count); turned back 2.6, 1.8, 1.5% and 10.2, 4.9, 6.1%. The six lines in the lab come from seed 0, the best of the three by far (28.9% character error on blurred lines, the others 49.2 and 41.6%), and nothing says so.
   *Fix:* print the range, say that both changes go the same way in all three, and that the lab shows the best reader. In the same place tie the numbers together for the learner: the 4.9% of section 6 is for clear lines; on blurred ones the same readers have 39.9%, so few whole words survive.
4. **The changed step count is only half told (line 186).** The plan had a rule fixed beforehand (at most 6,000 steps, by time). The trials showed that it allowed no steps at all, and it was replaced by 1,200, chosen from the time available, while the attention trial still had 18.6% validation error after 600 steps against 4.1% for CTC. The page says only that the number was fixed "after one short trial of each kind".
   *Fix:* say so in one sentence, and add what makes the comparison fair: after 1,200 steps the validation error was 1.1 to 2.7% for attention and 2.1 to 3.2% for CTC.
5. **The opening reading is presented as a program's output but was made up (lines 26 to 31).** "A program returns this" is followed by "Kale Marsh" and "403.50". No run gave that; section 8 and `library.py` report that Tesseract reads all 104 words right. The route note calls only the library, members and amounts invented. *Fix:* add to the route note or below the zoomed picture that the two mistakes were put in by us, of kinds that sections 7 and 10 measure.

### Minor

- Line 278: the 11.61 points of PureDocBench are for its "Real" track against its clean one. That track holds phone pictures of prints and photocopies, pictures of screens and compressed screenshots, not only "real photographs". Same in the reference list.
- Line 26 announces what the program returns, and the page itself comes first. "Below the notice are two places from the reading" would keep the order.
- Line 190 and its table: "They leave out four or more characters in a row; the CTC readers do so in none" holds for long lines. On blurred lines it is the other way round (CTC 231 of 1,200 readings by my alignment, attention 0). Worth a clause.
- Line 186: "the same network in front" is right, but the attention reader has 1.41 million weights and the CTC reader 0.82 million.
- Line 201: the word list holds every ordinary word of the test, so the repair is a best case. Say so.
- Line 193: "Without a graphics card a full training takes hours" has no measurement behind it in the records.
- The caption of the comparison table could carry "trained on 8 to 28 characters"; the text above and below the table says it.
- The word-list shares, the skips and the floors cannot be recomputed from the shipped files, only from the author's saved runs.

### Checked and found sound

- **Readers, own code from the saved readings:** all 12,000 edit counts equal `readings.json`; all ten error rates, the six rates per row, my intervals (10,000 draws) within 0.1 of the printed ones; pairs against twins +0.34 (0.11 to 0.60) and +0.10 (−0.09 to 0.28); by font 0.5 to 8.4%, same order for both kinds; skips on long lines 1,178 of 1,200 with my alignment (1,179 printed; an alignment tie) and 0 for CTC; "Tovle" 14 times. Floors 85, 50 and 95% and the empty pictures agree with the saved run.
- **The 37%:** the training lengths, "not about attention in general" and the untested cause stand directly beside the table and drawing; the number appears in no summary, practice or readiness text. The two related test fonts are named beside the result.
- **Word list:** 15.8 to 28.5% and 2.0 to 7.1% with a stricter count of mine; altered words read as they stand 11.1 to 8.6%; all lab lines rescored.
- **Tesseract:** every cell of the four tables of sections 3, 7, 8 and 10; 58 and 28 of 248 at 75 dpi, 12 and 3 at 300; 30 and 0 one-sided cases; 548 and 58 wrong amounts, 46 tables, 7 well formed, 71 of 74; the change to 100 dpi is told in place.
- **CTC and edit distance:** paths, sums, forward table, beam, 207, 98 and 305 edits, all by own Python; the page's JavaScript against it for 5,841 text sums at all 297 settings of the lab.
- **Practices:** 1 to 3 and 6 solved by calculation or program, no tie and no second answer. 4, 5, 7 and 8 are open questions: I read them with their solutions and found them fair, but did not write out answers of my own. I noticed no answer given away while reading, but made no separate search of headings, tables and lab readouts. The first-pass route carries the six core and main tasks.
- **Programs:** five outputs repeat byte for byte, `library.py` without its EasyOCR part; all outputs on the page equal their files; the audit program runs as printed. All 38 hashes match and no shipped file is missing from the list.
- **Sources opened:** GlotOCR Bench and Levchenko (full text), PureDocBench, PaddleOCR-VL-1.6, reading order (abstracts, first also in part), Microsoft's page, Tesseract's guide and `lstmrecognizer.cpp`, Kriesel; the rewriting paper, the attention-drift paper, Nougat and DBNet in the author's text copies.
- **Neighbours:** all linked lessons are in the manifest, the three anchors exist, the symbols agree with Speech Recognition, which names the one difference.
- **Page:** no overflow, small, cut or colliding label, or script error at 390/32, 390/16, 768/32 and 1280/16. 1,229 lab states at 390/32 (every slider step), 260 at each other size. Greatest distance from a control to anything visible it changes: 502 of 844 px (390/32), 621 of 1,024 (768/32), 277 of 900 (1280/16). My first sweep gave impossible values for the Line list of the word-list lab, because it counted an invisible clipping shape; measured again without it: 321, 554 and 277. All 14 controls work from the keyboard. List markers seen whole at 390/16 and 1280/16; at 390/32 only the numbered list was seen, the others were checked by their padding. No green in drawings.
- **Opening:** summary, route note, story, reading, "Nothing in that reading looks wrong", the page. The closed panels hold only prerequisites and a line on the labs.

### Not checked

- EasyOCR's part of `library.py`, any training, and `reader.py` as a run. The Tesseract runs were recomputed from saved results, except the new limits of defect 1 (four of eight fonts).
- CRNN, CRAFT, CLEval, Zeyer, Baek, Unicode Annex 9 and the font licences at the source; Nougat's and CRAFT's claims only as far as the text copies.
- The lab values against my own calculation: done for the CTC lab in full and for the word-list lines; the cutting lab's edit counts only at the settings the text names, not for all 1,160 pairs.
- The drawings at 768/32 by script only, not by eye; 768/16 and 1280/32 not opened; whole-site build, repository and content checks.

## Corrections

By the author, 24 December 2026, after closure round 1. Each finding was checked against my own saved data or a new run first. None is wrong.

**Blocking**

1. *One limit for a shadowed page.* Right. Planned in `plan.md` before the run: limits 50, 60, 70 on all eight fonts (24 pages, 11,584 characters): 0.147%, 0.173%, 0.147%, no full stop lost; 128 repeated at 10.77%. The page now says that the two usual choices (middle grey 128, Otsu) fail, a much lower one works, the room has to be found for each page, and none is left once shaded paper is as dark as ink in the light. That last point is stated as a condition; no such case is shown, since none was computed. The table has rows for 128 and 60, `prepare.py` prints the limit of 60, the lab option reads "one limit, chosen by Otsu", and practice 4 also accepts a low limit that was tried on that photograph.
2. *Comparison of the readers.* Right. The table has columns for the difference with its interval and for the pairs in which attention is better (1, 3, 2, 0 and 0 of 3). The text says that the sign changes from row to row and that three readers of each kind are few. In one of the three pairs the lead on equal digits is only 0.06 points; the page says "less than 0.1".
3. *Word list by reader.* Right. A table gives all three readers without and with the penalty; the text before the lab says that the lab shows the best reader, with 28.9% against 49.2% and 41.6%, and the text after it explains 4.9% of characters against 16% of words. My counts are one reading above the reviewer's in places (28.6, 13.4, 48.6, 11.3, 25.8%).
4. *Step count.* Right. The page tells the rule, that it allowed no steps, the choice of 1,200 by time, the trials at 18.6% and 4.1%, and the validation errors after 1,200 steps.
5. *Opening reading.* Right. "A program returns this" is gone. Directly below the zoomed picture the page says that the two mistakes were put in by hand and that the lesson's program reads the clean page without a wrong word. No real reading replaces it: the same two places are used in sections 1, 2, 8 and 10, and no run of ours misread them.

**Minor.** All done: the "Real" track described in the text and the reference list (checked in version 2 of the paper); the opening announces what stands below the picture; skipped pieces reversed on blurred lines (236 against 0 of 1,200); the weights of both readers; the list as a best case; the time of `reader.py` measured (40 steps in almost 5 minutes on the processor) in place of "hours"; training lengths in the caption; the example call in `reader.py` uses 1,200 steps. `readings.json` and the new `word-list-counts.json` hold the counts for each line, and `compare.py` prints the skipped pieces, the three guesses and the word-list shares; their totals equal the saved ones. The empty-picture check and the readings themselves are still not shipped.

**Practices.** Search of the whole page outside the practice part and of 240 lab states for the answers of all eight. Found and changed: the headings of 5 ("A bad score with good letters") and 7 ("The same score, different harm") gave their answers away, and section 10 held the core of the test asked for in 8. Kept: section 8 states that words should be compared regardless of order, which 5 asks the learner to apply. I solved 4, 5, 7 and 8 again from the page:
- 4: no filter for page one; a stop of about 6 pixels in ten-point type has about 4 in seven-point type. Checked with a program at that size: 5 × 5 removes the point in the regular weights tried of Source Sans, Roboto and Noto Serif. Page two: straighten, limit by place, count points before and after.
- 5: words regardless of order, then columns read one by one; words all present speak against training.
- 7: A for the archive, B for the linguist; names and silent corrections counted apart.
- 8: what was counted, whose pages, which languages and hands, how invention was tested, where pages go; own claims with altered words and empty fields.
All agree with the printed solutions.

**Checks.** Changed passages and tables seen at 390/32, 390/16 and 1280/16. All four labs swept at these sizes and at 768/32, 240 states each: no script error, overflow, small, cut or colliding label or broken word. `check:content` and `find-jsx-comma-text` pass.

## Closure (round 2)

Verdict: **NOT ACCEPTED**. Same reviewer, 24 December 2026, new build of the current files. Four of the five round 1 blockers are closed and one is closed except for a hidden label. Practice 4 has a defect that round 1 missed. Both fixes are a sentence.

### Blocking

1. **Practice 4 advises a step that the lesson itself shows to be harmful (`src/learn/data/topics/ocr.jsx`, line 321).** For a photograph with a shadow *and* slight grain the solution says: a limit for each place, "and leave the grain alone unless a comparison" favours a filter. Section 3 says that this limit turns every speck of grain into ink (5.9% to 66.4%).
   Measured on the lesson's pages with its shadow of 0.7, one page in each of the eight fonts, 4,000 characters, Tesseract 5.4.0, character error rate (grain as a share of full brightness; the lesson's grainy page has 0.2):

   | Grain | untouched | limit for each place | 3 × 3 median, then that limit | one limit, 60 |
   | --- | --- | --- | --- | --- |
   | 0.02 | 15.3% | 0.07% | 0.10% | 0.10% |
   | 0.04 | 14.0% | **25.9%** | 0.70% | 0.07% |
   | 0.07 | 28.0% | **79.9%** | 17.2% | 2.8% |
   | 0.10 | 28.9% | 67.0% | 82.9% | 4.5% |

   A learner who filters first has the better answer and is told otherwise. *Fix:* "Grain and a limit for each place do not go together, as section 3 shows. Try a 3 × 3 median filter before that limit, or a low single limit, compare both on some lines, and count the points." The figures above may be used. I read this solution in round 1 and called it fair; that was wrong.
2. **Rest of round 1, blocker 5 (`OcrFigures.jsx`, line 17).** The label that a screen reader speaks for the first drawing still says "two places from a reading **made by a program**: post it to Kale Marsh, and come to 403.50". The visible text now says that the two mistakes were put in by hand. *Fix:* "two places from a reading of it".

### Minor

- **Word-list counts (line 209, the lab, `word-list-counts.json`).** The two counts differ because the author's program counts one read word twice when the page has the word twice: "what integrate what" read as "wiat imtegraie what" scores 2, and "crosses crosses" with one of them right scores 2. Counted once: 295, 58, 138 of 1,035 without and 502, 116, 266 with the penalty, so 28.5, 5.6, 13.3% and 48.5, 11.2, 25.7%, together 15.8% and 28.47%, which rounds to 28% and not 29%. No conclusion changes. Correct the counts or state the rule.
- **Data note.** It does not say what cannot be recomputed from the shipped files: the readings themselves, the empty pictures, "Tovle", and the Tesseract tables. The author's record says so, the learner's note does not.
- **First pass (lines 206 to 208).** The route skips section 6, but section 7 now asks how 16% fits "the 4.9% of wrong characters in section 6" and speaks of "the best of our three". A clause would do: "we trained three such readers; on clear lines they get 4.9% of characters wrong".
- **Practice 6 (line 330).** Two of its questions are answered nearly word for word in section 10 (line 263): a sum cannot tell which amount is wrong, and two errors that cancel pass. Ask instead which single changes would make the sum right.
- **Practice 5** and the rule in section 8: acceptable. The section gives the rule; the learner still has to recognise the case, name a second measurement and decide against training.

### Round 1 blockers

1. *Shadow:* closed. Own run on all eight fonts, 24 pages, 11,584 characters: 17, 20 and 17 edits at 50, 60 and 70 (0.15, 0.17, 0.15%), no full stop lost. The page calls paper as dark as ink a condition and shows no number for it. Table, program output and lab option agree.
2. *Comparison:* closed. Own differences and intervals (10,000 draws): +0.51 (−0.29 to 1.38), −0.92 (−1.68 to −0.04), −0.67 (−1.52 to 0.30), +32.26 (31.31 to 33.23), +7.71 (2.24 to 15.14); attention better in 1, 3, 2, 0 and 0 of 3 pairs. The wording fits every row. Skips 0 and 1,179 on long lines, 236 and 0 on blurred ones. "Writes something wrong instead" is supported: on blurred lines attention writes 19.4 to 20.0 characters, CTC 13.6 to 16.6, the page has 19.7.
3. *Word list:* closed, with the minor point above. 4.9% against 16% is explained correctly.
4. *Step count:* closed; agrees with `plan.md`, both trial logs and the six training logs.
5. *Opening:* closed on the visible page. The story still comes first, the disclosure stands directly below the zoomed picture, and nothing later calls the two mistakes measured.

The round 1 minors are done, apart from the data note above.

### Checked and found sound

- All 39 hashes; no unlisted file. `scores`, `prepare`, `ctc`, `order` and `compare` repeat their stored output. The five outputs on the page equal their files, columns included.
- **Practices:** 1, 2, 3 and 6 as in round 1. 5: words regardless of order, then a few pages cut into columns by hand; all words present speaks against training. 7: A for the archive, B for the linguist; names, punctuation and silent corrections counted apart. 8: unit and rule, whose pages, our two languages and unseen writers, how invention was tested, storage and version; own claims with altered words and empty fields. All agree with the printed solutions. No heading, table, check or lab gives an answer away beyond the overlaps named above.
- **Labs:** 1,229 states at 390/32, 260 at each of 768/32, 1280/16 and 390/16: no cut or colliding label, overflow or script error. Greatest distance from a control to any visible element it changes: 502 of 844 px, 621 of 1,024, 277 of 900, 311 of 844. All 14 controls work by keyboard. Cutting lab: my own XY-cut gives the same order at all 1,160 pairs, eight orders, the best with 98 edits.
- **Looked at:** every drawing and table at 390/32, 390/16, 768/32 and 1280/16, all rows present, no heading empty, no green; bullet and number markers whole at 390/32 and 390/16. Large text was set before loading.

### Not checked

- EasyOCR's part of `library.py`, any training, `reader.py` as a run (its 40 steps in almost 5 minutes only in the author's log, which I saw up to step 36).
- The PureDocBench description at the source again; sources not opened in round 1. 768/16 and 1280/32. Whole-site build, repository and content checks.

## Corrections (round 2)

By the author, 24 December 2026. Both blocking points and all minors checked first; none is wrong.

1. *Practice 4.* Right. My own run (shadow 0.7, grain 0.04, one page in each of eight fonts, 4,000 characters) gives the reviewer's figures: untouched 14.0%, limit for each place 25.9%, median 3 × 3 first 0.70%, one limit of 60 0.07%. The solution now warns against running the limit for each place straight on the grainy photograph and accepts two ways, a small median filter before it or one low limit, to be compared on lines of that photograph. It quotes no numbers, since the shipped files do not reproduce them.
2. *Spoken label of the first drawing.* Right. It now says "two places from a reading of it". All other spoken labels and captions were searched; none presents the opening reading as a program's output.

**Minors.**
- Word-list counts: each read word is matched once, in the saved counts, the table, the text and the lab. New counts equal the reviewer's: 295, 58, 138 without and 502, 116, 266 with the penalty. The table and the lab print 15.8% and 28.5% together, so the rounding to 28 or 29 no longer arises. Turned back and read as they stand do not change to one decimal. The rule stands in the caption and in the data note.
- The data note lists what cannot be recomputed from the shipped files.
- Section 7 introduces the three readers and their 4.9% on clear lines before the lab.
- Practice 6 asks for the difference, for every single change that would make the sum right, whether the one-digit rule helps, and for two errors other than cancelling ones. Four changes fit (Bolts 1.20, Chain 12.75, Cable 6.05, Total 35.90), each of one digit; none of these amounts stands elsewhere on the page or in a lab.

**Checks.** Changed passages, table and lab seen at 390/32, 390/16 and 1280/16, large text set before loading. All four labs swept at these sizes and at 768/32, 240 states each, without a finding. After that only fixed spaces were put into "3 × 3" and "5 × 5" of practice 4; 390/16 was swept again and 390/32 checked for errors and overflow. `check:content` and `find-jsx-comma-text` pass.

## Closure (round 3)

Verdict: **ACCEPT**. Same reviewer, 24 December 2026, new build of the current files; only the round 2 points and what they touched.

### Minor

- **Practice 6 (`src/learn/data/topics/ocr.jsx`, line 395).** The question asks for errors "other than two that cancel in the sum", but the first example in the solution, the prices of Bolts and Chain exchanged, is such a pair: one is 11.55 too high, the other 11.55 too low. The other two examples, another real member and a wrong date that exists, are sound and are the two asked for. *Fix:* drop the exchanged prices, or add "(also a pair that cancels)".
- **Practice 4 (line 321).** It accepts both ways and tells the learner to try them. It does not say that both can fail; in my round 2 table the median first gave 82.9% at grain 0.10. A half sentence would do: "if neither reads well, photograph the page again".

### Checked and found sound

- **Practice 4:** agrees with section 3 and with my measurements: no limit for each place straight on the grain, 3 × 3 median before it or one low limit, compared on lines of that photograph. It promises neither.
- **Labels:** the first drawing now says "two places from a reading of it". No other spoken label or caption calls the opening reading a program's output.
- **Word-list counts:** own code gives the same count as `word-list-counts.json` for every line, reader, outcome and list penalty: 491 to 884 of 3,105 ordinary words (15.8 to 28.5%), 62 to 220 turned back (2.0 to 7.1%), 346 to 267 as they stand (11.1 to 8.6%). Program output, table, lab and text agree; the rule stands in the caption and the data note. `compare.py` repeats its stored output.
- **Data note** lists what cannot be recomputed. **Section 7** introduces its three readers without needing section 6.
- **Practice 6, solved afresh:** items 35.90, total 33.90, difference 2.00. With the lamp fixed, each other amount has exactly one value that makes the sum right, so there are four changes of any kind (all values from 0 to 200.00 tried): Bolts 1.20, Chain 12.75, Cable 6.05, Total 35.90. Each differs in one digit. Added, lost or swapped digits need no exclusion, because the needed value is fixed. The program runs as printed and gives the printed output. The first-pass route (sections 2, 7 and 10) carries it.
- **Page:** changed passages, table and lab seen at 390/32, 390/16 and 1280/16, large text set before loading; no overflow, small or colliding label, or script error. All 1,229 lab states at 390/32 sound; greatest distances in the changed lab 435 and 321 of 844 px; keyboard works. All 39 hashes match.

### Not checked

- The letter model's new counts (25.0%) by own code; 768/32 in this round; everything listed as not checked in round 2; whole-site build, repository and content checks.
