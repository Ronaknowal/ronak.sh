## Author record

Lesson: Voice Cloning & Speaker Adaptation (VALL-E, OpenVoice, XTTS). Revision 1, 24 December 2026. Design, sources, runs, results and all departures from the design: `research.md`, section 13.

### What was checked

- **Programs.** `by_hand.py` and `report.py` were run as published. The output on the page equals `by_hand.py.stdout.txt` character for character (browser, all four sizes). The tables of sections 4 to 7 were compared with `report.py.stdout.txt`. The distances in the first lab were computed again from the drawn tables: largest difference 0.007 dB, from rounding.
- **Pages.** Headless Edge at 390 px with 16 and 32 px type, 768 px with 32 px, 1,280 px with 16 px: no overflow, no clipped or clashing labels, no label below 12 px, no formula or console errors. Lists show their numbers and bullets. The opening story is visible, not in a closed panel.
- **Labs.** At each of the four sizes: all 60 states of the first lab; every threshold of the door lab for both lengths at 1,280 px (442 states in all) and every seventh at the other sizes (118 states each). Readouts were compared with the data file: no fault.
- **Sound.** No sound before a press; one at a time; Stop works; the files are requested as media, never with `fetch()`. When the browser has no player, throws, rejects or stays stuck, the plain line appears.
- `npm run check:content` passed. No stray commas in JSX text.

### Honest limits

- Nobody listened to any sound. All voices are generated, with six vowels, one hiss and pauses. No rate says anything about real people.
- The first mark for the sound maker (9 of 10 voices let in) failed at 5 of 10. The voices themselves also got 5 of 10. This control was added after the failure and the new mark was chosen knowing those numbers, so it was tested on ten new voices (8 and 8 of 10). The page says this in one sentence.
- The planned "share of the room" could not be used; the distance to the true table stands in its place. The size of the room effect depends on how quiet the highs of our voices are, and the page says so.
- The door refuses 22% of the owner's clips. The page puts the owner's rate beside every rate for copies and does not read a low rate as safety. The ways are not ranked there.
- Whole table against vector was not a question fixed beforehand, and only the whole table is told the vowels. Both are open: the first here, the second on the page.
- Two ASVspoof 5 figures were read off a drawing. The law table gives the state of 24 December 2026 and is no legal advice.
- Not read: Danish law, the Coqui licence. Neither is on the page. Checked in Edge only, on one computer.


**Coordinator, 24 December, before closure round 1:** "(planned)" removed for lessons that are in the manifest by now (Speech Recognition & TTS, and Audio & Music Generation if listed).


## Closure (round 1)

24 December 2026. Independent reviewer; no lesson file was edited. Own build `dist-voicereview`, port 7397, newer than every source, stopped and deleted afterwards. All 83 ledger hashes match and no file of the lesson is unlisted. **Verdict: NOT ACCEPTED (7 blocking).** No experiment has to be run again; all seven are text or small interface changes.
Line numbers are those of `src/learn/data/topics/voice-cloning.jsx` unless a file is named. Scripts: `scratchpad/closure/voice/`.

### Blocking

1. **The door did not see all the ways (183).** The page says "copies from section 4, all ways together". `compare.py` (`at_door`) and `report.py` (`PAGE[:4]`) send only four: shift, vector, conditional guess, pieces. 60 voices x 4 samples x 4 ways = 960. The whole table, the page's stand-in for the third door, and the nearest voices were never tried. Fix: "copies made in four of the ways of section 4 (shift, vector, conditional guess, pieces of the sample), pooled. The whole table and the nearest voices were not tried here."
2. **Three changes made after the results stand only in the records (121, 127, 149).** The rule is that such changes stand on the page.
   - Room: the planned measure, the share of the room that was copied, was replaced by the distance to the true table after the results were seen. Only the README says so. Add at 149, for example: "We had planned to give the share of the room that was copied. That number made no sense here, because hiss does not follow a microphone's curve. After seeing this we used the distance instead, which was already our main measure."
   - Whole table against vector (0.66 behind, 0.20 ahead): not a question fixed beforehand. Line 121 says only that the vowels were told. Add: "We had not planned this comparison."
   - "Nearest voices" stands in the table but not in the drawing, the lab or the judges' figure, without a word. Add at 127: "Nearest voices is only in the table: it was a check, and moved there because it beat the shift."
3. **The route note names a part that does not exist (28).** "A first pass can leave out the part marked deeper": nothing on the page is marked. Fix: "A first pass can leave out the programs", or mark a part. If a part is marked, tasks 4 and 6 must still be solvable without it.
4. **Lone ":" on cards (147).** The first heading of "Which road carries what?" is empty; at 390/32 four cards begin with ":". Fix: heading "What" or "From the sample".
5. **Controls of the first lab are too far from what they change (`VcLabs.jsx` 48 to 64).** At 390/32 (screen 844 px) the three voice buttons are 887, 966 and 1,044 px below the nearest edge of the whole drawing. Measured to each changing label, as the rule asks, the "heard" labels are 801 to 1,434 px away, and 1,017 to 1,503 px at 768/32 (screen 1,024). 390/16 (752) and 1280/16 (566) are within the limit. Fix: move key and caption below the controls, make the three choices compact at large type (for example select lists), and put part of them above the drawing. Measure again to every label.
6. **In the same drawing only hue separates the true voice from the copy (`VcLabs.jsx` 54, 58).** Both lines are solid; the key draws them alike. Fix: give the copy its own dash in drawing and key, different from the average voice's.
7. **"Planned lessons that go on from here" (296) is untrue.** Both lessons are in the manifest. Fix: "Lessons that go on from here", without anchors unless the two are accepted.

### Minor

- **189, the admission about the sound maker.** The coordinator's decision was kept (8 and 8 of 10, mean 0.955, 4.3% wrong sounds, seed 8902), and one sentence is enough. It is hard to read: "9 of 10 true voices let in" can be taken for the result. Suggested: "Our first check asked that sounds made from the true table be let in for at least 9 of 10 voices. Only 5 were. The voices themselves also got only 5, so we changed the check after seeing this: the table should do about as well as the voice. On ten new voices both got 8."
- **122, "The vector stops improving".** True on the mean, but 41 of 60 voices are a little nearer with 60 seconds and a few are much worse. For 60 seconds the vector learned from one 40-second cut of each voice (160 examples, against 640 for 10 seconds). I fed the 60-second samples to the vector fitted for 10 seconds: 1.90 dB, against 1.92 at 10 seconds and 1.95 on the page. So the conclusion stands; say how it was fitted.
- **125, "about 1.4 dB".** Heights read from a minute miss by 1.46, as the page says. Much of it is a fixed reading error: with the mean error of the 160 system voices taken off, 1.05 is left. "With our way of reading" would be exact.
- **151:** 2.0 dB is the first sample of each voice only; the table has 2.08. The six vowels span 93 dB on average (85 to 101), so "about 90 dB" is nearer than 100.
- 160: the paper's table has four more rows. Say "a selection".
- 216: the heading "Since" stands over "until 2 December 2026". "When" fits both. Article 50 has exceptions (assisting functions, art and satire); half a sentence would do.
- Labs trim zeros ("2.9 dB" beside "2.33 dB").
- Task 7: the call back on the known number is told in section 8; what is asked anew is the second, unflagged call. Acceptable.
- For the coordinator: `audio-synthesis.jsx` (338 and 456) and `speaker-voices.jsx` (486) still call this lesson "(planned)".

### Checked and sound

- **Results, own code from `answers.npz`, own draws of voices:** all 24 distances and 3.46; whole table minus vector 0.66 [0.52, 0.80], 0.31, -0.20 [-0.33, -0.10], -0.49; minus conditional guess 1.04, 0.70, 0.27, 0.04 [0.03, 0.05] with 56 of 60; vowels held 3.4, 5.4, 6.0. Both judges, floor 72%, conditional guess against vector 0.7 points [0.3, 1.1]. Vector, pieces and whole table differ by less than 0.001 in voice score, so "cannot be told apart" holds. All six changes; accent -0.007 [-0.009, -0.005].
- **Door:** 188 of 240, 182 of 24,780, 87 and 146 of 960, 38 voices without a success, 12 and 21 times, and at 0.84 7 of 960 and 92 of 240. The bars and all 191 steps for four groups equal my counts. The owner's rate stands beside the copies' rate in text, table, drawing and readout.
- **Room:** 9.0, 8.0, 2.2, 15.8, 13.5; scores 0.12 and 0.08 (difference 0.04 [0.02, 0.06], same sign for all eight microphones), 0.82 and 0.88. **Two causes that the author had not tested, tested by me and right:** without hiss the same samples give 2.35 (vector) and 2.13 dB (pieces) instead of 9.02 and 7.98; the vector fitted for 3 seconds gives 8.9 instead of 15.8 dB on the 10-second samples.
- **Voice judge:** the page draws only what the scale allows, prints floor and ceiling, and says how the threshold was fixed.
- **Safety:** generated voices only, no option for a sound file, no upload, no steps for a copy, no link to weights or tools, no help against a verifier or detector. The 9 and 15% are called "no sign of safety", with ASVspoof 5 (2024) beside them. Permission opens section 1 and returns in 4, 7 and 8. Mara is called invented in the second paragraph, before any technique. No claim about how anything sounds.
- **Hand numbers, formula, eight practices:** all recomputed or solved; no tie. Second fair answers (1c, 6) are named in the solutions. Nothing in headings, checks or labs gives a full answer away. They can be done without the programs.
- **Labs with my own rules:** 390/32 all 60 and all 382 states; 768/32 and 1280/16 9 and 34 each. No wrong value, clash, overflow or page error. Door lab: at most 558 px (390/32) and 816 px (768/32). Every control works by keyboard, with visible focus.
- **Sounds:** none before a press; one at a time, also with two clicks at once; Stop works; loaded as media. The plain line appears at all three play buttons when `Audio` is missing or throws, when `play` throws, is refused, never settles or returns nothing, and for a missing file.
- **Page:** drawings and tables looked at in 390/32 and 1280/16, the middle part also in 390/16. Smallest label 14.4 px, no green, list markers whole, tables unchanged by the list rule, opening story plain. `by_hand.py` and `report.py` print the published text; the rendered output keeps its lines.
- **Sources:** read by me in the author's text copies or page images: VALL-E table 5, echo, mood and limits; OpenVoice section 3; XTTS table 2 (page image) and 0.5852 to 0.7166; Jia; Arik table 3; Barrington (83.3, 11.1, 60.8, 67.4%); ASVspoof 5 figure 1 (page image; the 5% is also in the text) and 8.61%; Carbonneau in part. Opened on the web: Articles 50 and 111(4), the Commission's page, FCC, FTC, IC3, OpenAI, the textbook's page. All agree with the page. The law is dated, placed and worded as information.
- **Overlap:** neighbours are recalled in a sentence and linked, without anchors.

### Not checked

- EUR-Lex gave my reader an empty page; the date of regulation 2026/1744 rests on Article 111(4) at the Commission's service desk and on secondary pages. Web pages were read through a tool that paraphrases.
- AudioSeal beyond its abstract, table 4 of ASVspoof 5 beyond the one value, and the text of Danish law.
- The experiments were not run whole; I used the author's cached system voices and my own calls. The pilot was checked from its logs.
- Labs at 390/16 only for distances; 768/32 drawings not looked at one by one. No listening, phone, screen reader, Firefox or Safari.

## Corrections

24 December 2026, by the author. Every finding was checked first; all seven blockers and all minors are right. No experiment of the test was run again.

### Blocking

1. **Door.** Confirmed in `compare.py` (`at_door`). The page names the four ways, says that nearest voices and whole table were not tried and that the door therefore says nothing about a changed model. The table's caption says "four ways, counted together". No other passage, drawing, lab or practice claimed more.
2. **Changes after the results.** Now on the page: the room measure that was replaced (end of the room passage in section 5), the unplanned comparison of whole table and vector, and why nearest voices is only in the table (section 4).
3. **Route.** "A first pass can leave out the programs." No practice needs a program.
4. **Empty heading.** Now "From the sample". No other table has an empty heading (searched in the page at three sizes).
5. **First lab.** Three choice lists directly under the drawing, then the readout, the sounds, the key and the caption. The caption no longer changes. The door lab's key also moved below its readout. Distances are in "Tests" below.
6. **Hue alone.** The copy is dash-dotted, the average voice dotted, the true voice solid, in drawing and key. Other pairs were looked through: they differ by shape, dash, filling, row or printed name.
7. **"Planned"** is gone.

### Minor

- Sound maker: four plain sentences, close to the proposed wording.
- Vector at 60 s, the floor of 1.4 dB, both causes of the room effect: repeated with own code (`check_causes.py`, new, with its output). All numbers agree with the reviewer's. The page gives them and says that the checks came afterwards. One thing added: for the pieces, the setting for long samples explains only a part (11.4 against 13.5 dB).
- 2.0 against 2.08 dB is explained (one sample of each voice against four). "About 90 dB".
- XTTS table: "a selection", four rows left out.
- Law: heading "When"; the exceptions of Article 50 (help with ordinary editing; lighter duty for art and satire) in one sentence, read again at the Commission's service desk.
- Fixed decimals in both labs, in the key of the judges and on its axis.
- Task 7: left as it is; the reviewer calls it acceptable.
- "(planned)" in `audio-synthesis.jsx` and `speaker-voices.jsx`: other lessons, not touched.

### Tests on a fresh build

- **Distances,** every control to every label, curve, bar and readout that it changes, nearest edges, start state and 16 more states of the first lab. First lab at most 534 px, door lab 538 px at 390/32 (limit 844); 884 and 788 px at 768/32 (limit 1,024); 442 px at 390/16; 395 px at 1280/16.
- **All states:** 118 at 390/32, 390/16 and 768/32 each, 442 at 1280/16 (every threshold): no wrong value, no clash, no overflow, no page error.
- **Looked at:** the changed passages and tables and all drawings at 390/32, 390/16 and 1280/16; all drawings at 768/32. The one-line route note was checked as page text only. Found and fixed on the way: "1.00" on the judges' axis was cut off by 3 to 6 px.
- **Sounds:** none before a press, one at a time, Stop works, loaded as media; the plain line appears when the player is missing, throws, is refused or stays stuck.
- The printed output equals its file. `check:content` passed.
- Still not checked: listening, a phone, a screen reader, Firefox, Safari.

## Closure (round 2)

24 December 2026. The same independent reviewer; no lesson file was edited. Own fresh build on port 7397, stopped and deleted afterwards. All 85 ledger hashes match; no file of the lesson is unlisted. **Verdict: ACCEPT. No blocking defect.**

### The seven blockers

1. **Door: fixed (185, 188).** The page names shift, vector, conditional guess and pieces, says that nearest voices and whole table were not tried, and that the door therefore says nothing about a changed model. That is what `at_door` ran: 60 voices x 4 samples x 4 ways = 960. No summary, practice, key or drawing says more.
2. **Changes after the results: fixed.** The unplanned comparison (121), nearest voices (124) and the replaced room measure (155) stand where the results are told, and agree with `research.md`: the rule for nearest voices was written before the test (section 5), the other two are listed under "Changes after the results were seen".
3. **Route: fixed (28).** The programs can be left out; none of the eight tasks needs one.
4. **Empty heading: fixed.** No empty heading in any table or card at 390/32, 390/16 and 1280/16.
5. **Control distances: fixed.** My measurement, nearest edge of every element that changed, over all states visited:

   | Size | First lab | Door lab | Limit |
   |---|---|---|---|
   | 390/32 | 534 px to a label, 690 with the play buttons | 376 | 844 |
   | 768/32 | 884 | 692 | 1,024 |
   | 390/16 | 442 | 347 | 844 |
   | 1280/16 | 394 | 347 | 800 |

6. **Hue alone: fixed.** Copy dash-dotted, average voice dotted, true voice solid, in drawing and key; told apart in a grey picture at 390/16.
7. **"Planned": gone (298).**

### Also checked

- **Minors of round 1:** done as the author says. "Three rules" has "When" and one sentence on the exceptions of Article 50; the XTTS table says "a selection".
- **`check_causes.py`** uses the page's test voices, samples, microphones and settings. Its numbers equal those of my own program from round 1: 2.35/9.01, 2.13/7.98, 8.90/15.78, 11.43/13.49, 1.90/1.95, 1.46/1.05 (9.015 is printed as 9.01); 93 dB, 85 to 101. I also ran the published program from a copy outside `public/`, on a copy of the author's cached voices: its output equals the file line for line. The page marks the checks as made afterwards (122, 152, 153 "too", 193), and claims for the pieces only a part of the cause.
- **Labs, own rules:** 390/32 all 60 and 382 states; 12 and 40 at each other size. No wrong value, clash, overflow or page error. The choice lists have names, work by keyboard and show focus. Both labs read well at four sizes.
- **Sounds:** none before a press, one at a time also with two clicks at once, Stop works, a change of way stops the sound, loaded as media; the plain line at all three play buttons in seven ways of failing.
- **Abuse reading:** the changed passages and the new program add no steps for a real voice, no help against a verifier or detector, no link to tools or weights. The program accepts no sound file.
- **Practices:** 2, 3 and 7 computed again; 4 and 6, the ones touched by section 4 to 6, solved again, same answers. No new passage gives an answer away.
- **Looked at:** changed passages, tables and drawings at 390/32, 390/16 and 1280/16, both labs also at 768/32. Tables have all rows, list markers are whole, `by_hand.py` output equals its file.

### Minor, not blocking

- 127: "the dashed line" for the average voice. It is now finely dotted, while the copy is dash-dotted. Better: "the dotted line". The key is right.
- For the coordinator: `audio-synthesis.jsx` (338, 456) and `speaker-voices.jsx` (486) still say "(planned)".

### Not checked

- Sources were not opened again, except as recorded in round 1; the sentence on Article 50's exceptions rests on that reading. The other limits of round 1 stand: EUR-Lex text, listening, phone, screen reader, Firefox, Safari.
- `npm run check:content` and the other repository checks were not run by me.
