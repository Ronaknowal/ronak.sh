## Author record

New lesson, 24 December 2026. Nine sections, eight practices, 8 drawings, 3 labs, 3 programs on the page and 5 more in the folder. The answers to the design review (sections 14 and 15, written before the first training), results (16) and
source corrections (17) are in `research.md`. Every saved answer is in `public/learn-code/music-gen/answers/`; `score_tunes.py answers` recomputes the tables without training.

**Checks on the lesson's own production build (port 7379, now stopped and removed)**
- 390/32, 390/16, 768/32 and 1280/16 (width / real default font size): no page overflow, scrolling equation, KaTeX error, console error or overlapping or cut label. Smallest label 14.4 px.
- Labs: every state at all four sizes (84 token views, 40 tunes, 16 copy checks): the text shown equals a separate recount from the stored data.
- `music-gen-model.js` against `tunes.py`: 600 random tunes, same rule breaks and equal places.
- Sound: AudioContext missing, throwing, staying suspended, refusing: the plain line each time. Three presses leave one open sound; changing a control stops it. Peak 0.15, first and last sample 0. No sound file exists.
- Printed program outputs equal the stdout files. The snippet of practice 5 was run as printed. Practice 4 by arithmetic, practice 5 over all pairs and triples, practice 8 by running both cases.
- The cut view of the plan-first network: changing the note 9 places back changes nothing, the note 8 back does. No test opening occurs in training.
- All lesson links and their anchors exist. `npm run check:content` passed; it ran before the last three wording changes. `find-jsx-comma-text.mjs` reports nothing.
- Screenshots looked at: every drawing and lab at 390/16; most at 390/32; a part at 1280/16 and 768/32.

**Found and fixed while checking:** the second opening tune lacked its repeat in phrase 2; "step" meant three things (now "run" for the model); the copy lab was too tall at 390/32; two cut labels at 768/32; the line saying that nobody judged the sounds was missing.

**Limits**
- Tunes, form, thin plan and the three copy groups are ours. Six trainings, two seeds for the chosen setting, two tied settings per kind. The intervals cover openings, not seeds.
- The table arms had been scored on the test openings before the networks were trained; no setting was changed afterwards. The far-note result was expected from the design review.
- At 390/32 the copy lab is 906 px from the top of its drawing to the end of its result, more than an 844 px screen; the token lab at 768/32 is 959 px.
- Plan-first networks copied less (5 and 6 of 30 at the best checkpoint, 11 and 8 at the end) and once matched a tune that was never trained. This was not planned as a comparison and is not on the page.
- Service pages and the court press release were read through a page reader that summarises. Not read: Udio's terms (title only), the ELVIS Act, court dockets, MusicGen's copy figures. "Not stated" for the older Udio models leaves out an outsider report (Engadget).
- Nobody has listened to any sound. No published system was run; only the order table in transformers was compared.


**Coordinator, 24 December, before closure round 1:** plain bullet lists got 1.2em of left padding (stylesheet only).

## Closure (round 1)

24 December 2026. Independent reviewer; no lesson file was edited. Own build `dist-musicreview`, port 7401, newer than every topic source, stopped and removed. All 31 ledger hashes match. **Verdict: NOT ACCEPTED (8 blocking).** Line numbers are those of `music-generation.jsx` unless a file is named. Scripts and pictures: `<scratchpad>/closure/music/`.

### Blocking

1. **The "ceiling" is not a ceiling** (111, 113, 199, 209; last row of `plain` in `music-gen-results.js`; `ceiling` in `tunes.py`; `data-provenance.md`, "can reach 0.539 at best"). `ceiling()` adds up p squared. That is what a writer scores on average when it *draws* from the exact chances. A writer with the same plan that takes the likeliest note at each place scores more, and one valid phrase per plan reaches it:

   | Known places | Draws from the exact chances (page) | Takes the likeliest |
   | --- | --- | --- |
   | none | 0.281 | 0.369 |
   | 1 and 5, all seven | 0.539 | 0.605 |
   | 1 and 5, other five | 0.354 | 0.447 |
   | 2 and 4, all seven | 0.581 | 0.642 |

   So "best possible score", "at best" and "A perfect writer with this plan could expect 0.354" are false as written. The comparison itself is fair, because our networks draw. Fix: call the row "a writer that knows the two planned notes and draws from the exact chances", drop "ceiling" and "best possible" in text, program and provenance, and say in one sentence that always taking the likeliest note would reach 0.605. The floor needs the same word: one fixed phrase repeated for every opening already scores 0.369. Then "it was the limit" becomes "no more came back than the plan allows a writer that draws".
2. **Lab 3 contradicts the sentence below it** (151). "Suddenly nearly everything matches" is false in the state the learner is in (8 places, last checkpoint): 30, 14 and 16 of 30 match; at the best checkpoint 25, 21 and 19. All 30 match only at 5, 6 or 7 places. Fix: "With 5, 6 or 7 equal places every phrase now matches. With all 8, about half of the tunes trained once or never do (14 and 16 of 30), as many as chance gives."
3. **Practice 3 is answered by the table in section 5** (189 against `plain`). System Q (1.00, 1.00, 1.00) is the first row, labelled "copy the opening every time", which is the solution word for word and also a choice in lab 2. System P (0.99, 0.29, 0.08) is the second row (1.000, 0.277, 0.085). Fix with cases that are not on the page, for example Q = 0.99, 0.07, 0.98 (the opening comes back one phrase too early) and P = 0.99, 0.28, 0.28 (phrases 3 and 4 are both unrelated openings: the style is known, the form is not). Rewrite both solutions.
4. **Practice 8 prints the score of the wrong phrase** (222 to 225). `note_table.py` prints `same_places(t, 4)`. In A B A C it is phrase 3 that returns. My run with a new list for C (1,424 phrases) chose the distances that the solution names, but the printed return score is 0.12, not 1.00; phrase 3 scores 0.999. The task says only to change `tunes.py`. Fix: tell the learner to score phrase 3 in the last print line, and in step 4 to score the returning phrase of each form. Useful for the solution: in two mixed runs the table chose 8, 16 and 16 back, and the scores of phrases 3 and 4 against the opening were 0.49 and 0.41, 0.57 and 0.38, with rule scores of 0.95 and 0.96.
5. **Suno's downloads are misreported** (163). "Free accounts have 7 trial downloads in total (terms of 3 September 2026)". The terms give no number. It stands in Suno's post of 10 August 2026 (suno.com/blog/suno-updates-tos), with a condition: only free users who joined before 3 September have up to 7; later ones "may occasionally receive trial downloads". Fix: "maker says: free accounts opened before 3 September 2026 have up to 7 trial downloads in total, newer ones only now and then, for personal use (10 August 2026). Commercial use needs a permitted download on a paid plan (terms of 3 September 2026)." Add the post to the pages searched and to the references.
6. **"For the older models: not stated" misleads** (163, 164). Udio has stated it, in court. Digital Music News (1 May 2026, opened) quotes its answer to Sony: "Udio admits that it obtained audio data from YouTube for use as training data." Engadget (21 July 2026, opened, already cited on the page) reports the same and that Udio calls it fair use. **Decision: it belongs on the page.** Wording: "For the older models its own pages do not say. In its answer to Sony in court, Udio admitted that it took audio from YouTube as training data, and calls this fair use (reported by Digital Music News, 1 May 2026, and Engadget, 21 July 2026)." Add "reported" to the labels explained in line 162.
7. **The court list leaves out what matters most here** (169 to 171).
   - Munich: by the court's press release, the six songs were contained in models 3.5 and 4 ("memorised"), and this alone infringed the right of reproduction. The court also found that US fair use did **not** cover the copying, because the songs came back in the outputs. The page reports only who is responsible for outputs, and then says twice that no ruling on fair use was found. A reader concludes that no court has ruled on it. Add both points, "not final", and let the US bullets say "no ruling on fair use **in this case**".
   - "Open court cases" lists three. The tracker's list shows about 15 for Suno and 4 for Udio, among them Koda (Denmark), Justice, Woulard, Reservoir, Eight Mile Style, Presley Enterprises and Wise Music (18 December 2026), and the first Udio case (1:24-cv-04777), still active. Title it "Three of the open court cases" and say that there are more, with the link.
8. **Outputs lose their columns on narrow pages** (`mg-reader.css`, rule "Programme output wraps instead of scrolling sideways"). At 390/16, 390/32 and 768/32 the tables of `floors.py`, and at 390 px those of `streams.py`, break inside rows, so numbers stand under no heading. At 390/32 the four shifted rows of `offset_order.py`, the point of that output, break too. The accepted sibling removed this same rule. Fix: delete it, so that the block scrolls inside itself, and shorten the first line of `streams.py`.

### Minor

- **153 to 157, lab 3:** 47.2% and 99.8% come from 2,000 random phrases. Over all 4,593 the exact values are 48.4% (2,224 / 4,593, which a learner can divide from the line above) and 99.9%. Count all of them in `floors.py`.
- **Practice 5:** places 2 and 5 tie with 2 and 4 at the printed digits (0.581 on all seven; 0.413 and 0.414). Name both.
- **Route (26):** practice 6 is "core" but needs section 6, which the route skips. Say so there and at the task.
- **Practice 6 and 2:** (b) and (c) are answered in line 126, and the last question of practice 2 in line 59. Change one wish, and ask for a link in a three-stream offset.
- **143, 146:** "trained once" means one place in the data; such a tune was still seen about 27 times in 4,000 steps, the others about 530 times. One clause.
- **148:** the drawing also shows one match for "trained once" at steps 3,500 and 3,750. Mention it beside the lucky ones.
- **147:** the setting that was not chosen gave 2 (best) and 30 (last). Worth one clause, because it is the smallest count.
- **164, 244:** the Suno post called "6 August 2026" is dated 7 December 2026 at the linked address. Open it again and correct date and use.
- **163:** Suno wrote that much of *the open internet* is protected by copyright, not much of the music it used.
- **171:** the 61,026 recordings were refused "without prejudice" (the labels could ask again).
- **View lab key:** "the token in question" and "written in the same run" are two hollow squares in close pinks. Draw the second one dashed, as in the drawing.
- **Orders drawing:** the columns have no heading; write "code frame 1 to 6".
- **CSS:** `.mg-scale`, `.mg-ramp` and `.mg-sounds` are unused.

### Checked and sound

- **Scores with own code:** every writer, seed and checkpoint, seven, two and five places, phrase 3, rules, intervals (normal approximation), floor row, all copy counts and the 16-point curves. No test, development or never-trained opening occurs in training; the groups occur 20, 1 and 0 times. 0 of 30 allows 9.5%, 0 of 800 allows 0.37%. Broken pairs 0.484 / 0.400 and 0.100 / 0.436 by hand and by program.
- **What it teaches:** the far-note table comes first and is said plainly to win; the networks answer two other questions. That much was built in is said. Apart from blocking 1, no sentence claims more than two seeds carry. "Stopping early did not prevent copying" holds for both seeds and also for the setting that was not chosen.
- **Programs:** seven rerun (tunes, streams, note_table, floors, try_plans, offset_order, score_tunes); all equal their stdout files. JavaScript against own Python: 842 tunes, all stored lab tunes and copy counts, no difference.
- **Papers:** MusicGen Table 4, melody results, sizes; AudioLM rates, 83.3%, 15 pairs, 10 raters, no third stage for piano; MusicLM; Stable Audio Table 4 (page image); 0.14 and 0.62 with p; Dai and others; ACE-Step; Qwen-Music; Stable Audio 3.
- **Law pages opened:** Munich press release, tracker (Suno case and list), US Copyright Office, Commission on Article 50, Skadden on the ELVIS Act, Suno's terms, Udio's posts and help pages: apart from the points above, the page says what they say. My search found no start of Udio's new service.
- **Labs:** 140 states at each of 390/32, 390/16, 768/32 and 1,280/16 against own rules: no wrong text or cell, no cut or overlapping label. Largest gap from a control to anything it changes: 732 of 844 px at 390/32 and 671 of 1,024 px at 768/32 (order button to key). Drawing and result together exceed a screen in the token lab (956 and 1,066 px) and the copy lab (906 px at 390/32), but drawing and all controls fit together (573, 604, 784 px), so a learner sees each press. Accepted. Every control was reached and worked by keyboard, with visible focus.
- **Sound:** missing, throwing, suspended, rejecting and failing inside: the plain line, 11 px below the button. Two instant clicks leave one sound open; Stop, a changed control and the end close it. Peak 0.15, ends 0.
- **Layout:** drawings, tables and lists looked at at all four sizes; list markers whole, tables untouched by the list rule, no green, no empty heading, no page overflow, no console error, smallest label 14.4 px. The opening story is plain text before the first drawing. All linked lessons are in the manifest and all anchors exist. No claim about how our tunes sound.
- **Overlap:** neighbours are linked, not taught again.

### Not checked

The networks were not trained again. Not opened: Udio's terms, the ELVIS Act, court dockets, Udio's answer itself (403), MusicGen's copy figures, AudioCraft's code and licences, Suno's posts on v4, v4.5 and v5.5. Practices looked at as pictures at 390/32 and 1,280/16 only. Edge, headless; nobody listened.

## Corrections

24 December 2026, by the author, after closure round 1. Every finding was checked before the change. All eight blocking points were right. No network was trained again, and no saved answer changed.

### Blocking

1. **"Ceiling".** Recomputed: drawing 0.354 / 0.539, likeliest 0.447 / 0.605 (places 1 and 5); no plan 0.281 and 0.369, and one fixed phrase reaches 0.369. The word is gone from the page, programs, results file and provenance. The function is `return_from_plan(planned, likeliest=False)`; `tunes.py` prints both ways. The page gives 0.605 and 0.369 and says that 0.539 is no upper limit. The last two table rows are "chance: an unrelated opening" and "knows the two planned notes, draws the rest from the exact chances". "The last 8 notes cannot bring back more than chance" became "cannot tell a writer what the opening was", because of the 0.369.
2. **Sentence after lab 3.** Now 14 and 16 of 30 at all 8 places (last checkpoint), every phrase at 5, 6 or 7.
3. **Practice 3.** P is 0.99, 0.28, 0.28 and Q is 0.99, 0.07, 0.98; new solutions, each with a test that could fail. R stays.
4. **Practice 8.** The task names the two lines to change and has both phrases scored. The path was run from the page's text in a copy of the two programs. A B A C: 16 back for phrase 3; phrases 3 and 4 score 1.000 and 0.222. Mixed: 8, 16, 16 back; 0.490 and 0.473; rule score 0.950. The solution prints these numbers. (Another list for C and another order of random draws give slightly different numbers, as in the review.)
5. **Suno's downloads.** Post of 10 August 2026 opened; wording as proposed; post added to the pages searched and the references.
6. **Udio and YouTube.** Both reports opened. The admission is quoted by Digital Music News; the fair use claim is reported by Engadget. The cell gives each report for what it says, and says that we did not see the court paper. "Reported" is explained with the other labels.
7. **Court cases.** Munich press release opened again: memorisation, right of reproduction, fair use not covering it because the songs are found again in the outputs, not final. Title "Three of the open court cases", tracker linked, "in this case" in both US bullets, first Udio case named as still open.
8. **Outputs.** Rule removed; `streams.py` prints its first result as three short lines. At all four sizes every output keeps its rows (`white-space: pre`), scrolls inside itself where it is wider, and the page does not scroll sideways.

### Minor: all done

Exact twin rates (48.4% and 99.9%, all 4,593 phrases); 2 and 5 beside 2 and 4 in practice 5; practice 6 marked in the route and at the task; two wishes of practice 6 changed (moved to D; sung with a poem); three-stream question in practice 2; how often a tune was really seen (27 and 530 times); the matches of "trained once" at 3,500 and 3,750; 2 and 30 for the larger setting; Suno's post of 7 December 2026; the open internet sentence; "without prejudice"; dashed mark in the key; "code frame 1 to 6" over the orders drawing; unused CSS removed. The left padding of plain lists was kept.

### Checks on a fresh build

Layout at 390/32, 390/16, 768/32 and 1,280/16: no overflow, overlap, cut label or console error; changed tables, outputs, drawings and practices looked at as pictures at these sizes (at 390/32 and 768/32 a selection). Labs: 140 states at each size, no wrong text. Sound refusal and one sound at a time: as before. Outputs on the page equal the stdout files. Links and anchors exist. `check:content` passed after the last edit.

## Closure (round 2)

24 December 2026, by the closure reviewer, on a fresh build. **ACCEPT.** All eight blocking points and all minors of round 1 are closed. No regression found.

- **Yardstick.** Own code: no plan 0.281 drawn / 0.369 likeliest; places 1 and 5: 0.539 / 0.605 on all seven, 0.354 / 0.447 on the other five. No program, page, results or provenance text says "ceiling" any more, and the page says 0.539 is no upper limit. Practice 5: 2 and 4 (0.5814), 2 and 5 (0.5808), 6 and 7 (0.488), 2, 4 and 6 (0.708) confirmed.
- **Practices.** Practice 3's cases equal no row of the table in section 5. Practice 8 done from the page's words alone in a copy: A B A C 16 back for phrase 3, scores 1.000 and 0.222; mixed 8, 16, 16 back, 0.490 and 0.473, rule score 0.950. Exactly as printed.
- **Copies.** Exact twin rates 48.42% and 99.91%. Last checkpoint, "any trained": 30, 14, 16 at 8 places and 30, 30, 30 at 5, 6, 7, as the text says.
- **Companies and courts.** Suno's post of 10 August 2026, both news reports, the Munich press release and the case tracker opened again; each statement is given to its source and claims no more than it says.
- **Page.** 140 lab states at 390/32 correct, largest gap 732 of 844 px. No sideways scrolling at 390/32, 390/16, 768/32, 1280/16; columns of the outputs kept; output texts on the page equal the files. One sound at a time, Stop works, plain line in all five ways of refusal. List markers whole, no green, no console error. 31 of 31 ledger hashes match.

Minor, may stay: in the GEMA entry, "did not cover this copying" follows the sentence about the models on German servers. The press release applies US fair use only to the copies made for training in the USA. Better: "For the copies made during training in the United States, it applied US law and found that fair use, an exception in copyright law, did not cover them, because the songs came back in the outputs."

Not checked: networks not trained again; `floors.py` was not run to its end this time (its second row was recomputed with other code, its first row agrees with the exact values 7.404, 1.789, 0.279, 0.022); labs swept at 390/32 only; Udio's court paper not seen; nobody listened.
