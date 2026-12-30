# Functional Neuroanatomy: Brain, Spinal Cord and Peripheral Pathways: review record

## Author record

**Question.** A touch goes from the hand to the brain and back to a muscle. Where does the time go, and what is a map of that route good for when one could also just measure?

**Story as built.** A ruler is dropped past the fingers of a person whose eyes are shut and who feels it move (the felt catch). Section 1 turns millimetres of ruler into milliseconds. Section 2 names the parts of the route and then puts clocks on it: stations, legs, the ladder; three legs are timed by two sources (19.27, 6.09 and 13.01 ms for a person of 170 cm and 30 years). Section 3: the fourth leg, muscle signal to pull, is not timed by any source we may use; what a catch leaves over is "unaccounted", and a catch caps the muscle leg. Section 4: one person's total. Section 5, the centre: which one leg to read, and the condition under which one reading is enough. Section 6: exchange rates, tolerances (155 mm of body height against 0.42 mm of depth), and a point in the middle third of a ribbon. Section 7: the answer as a table.

**Numbers.** Final run on seeds 100, 101, 102 (`public/learn-code/neuroanatomy/finals.py`, raw scores in `results.json`, 4,000 cases a cell, 200,000 sites a row, 400,000 cases a row for the wrong-map curve). Settings were looked at on seeds 0 and 1 only (`pilots/settings-run.pilot.json`). The frozen plan stands in `research.md` ("Stage 2: frozen plan") and was written before the final run. All six success lines came out YES (`finals.txt`). `check_claims.py` works every printed number out again from `results.json` and `ladder.py` and looks for it in the text of the built page (`evidence/page-text.txt`); it writes nothing. It registers 21 bounds ("about 2 ms", "never below", "at most", "under a tenth") with their sentences and checks them unrounded.

**Where the simple rivals win, and where the page says so.**
- One person's total: a catch pulled towards the average, 11.4 ms of error; the map 18.6 ms, the same as the average for everybody. One raw catch (14.3 ms) is worse than the average where people differ by less than a catch wobbles. Said in the opening, section 4, the closing table and Readiness.
- The longest leg: four readings with no map 94.8 %, against 96.2 % for one reading where the map says and 96.3 % for four readings combined with the map ("as good as four, not better"). Four raw readings lead once the map's well-known legs are wrong by about 2 ms (+0.3 point for the single reading at 1.5 ms, −0.3 at 2 ms, −1.8 at 3 ms; −0.6 at 3 ms shorter). The advice carries the condition in one sentence in the opening, section 5, the closing table and Readiness: one reading if the map can be trusted to about 2 ms, otherwise two (94.3 to 95.4 % at every shift).
- A point in the ribbon: half the reading at the site 75.3 % against 64.2 % for the best single depth, behind once the reading is off by 0.6 mm. Opening, section 6, closing table, Readiness.
- Named parts without sizes: no prediction of a total, 25.0 % on the longest leg.

**The second look's seven changes.** 1 the condition "about 2 ms", both directions, rows −3, 1, 2 added, the reader's own fingertip stretch named as the open point, "the one thing neither rival does". 2 success line 5 reworded; "fixed by how the deadlines are defined" beside the table; the error column leads. 3 sources as ruled (below); ledger row 9 corrected. 4 "sites" a declared choice of a chosen value. 5 no negative remainder: the catch caps the muscle leg; the ladder lab cannot reach a negative value (its shortest catch, 63.9 ms, exceeds the longest three legs, 42.3 ms; tested at that end). 6 "helps nothing" is said for the main setting, and the case where it helps is printed. 7 practice 1 reworded, the ratio 370 dropped, "we timed no catch ourselves".

**Sources.**
- Used: Dziadkowiak 2021 (control column; "wrist" removed, the paper does not state the place of stimulation; re-read at the publisher's open page) and Cantone 2023 (methods re-read by me; Table 1 checked on the page image by the first author and the first reviewer).
- **Begovic: not a source**, by the coordinator's ruling. Nothing on the page is attributed to it; no 49.73, 6.99, 8.5, 125, 88.1, 53 % or 14 %. The muscle leg's ranges and its 15 % spread are [choice]. What would return if the owner allows it is noted in `research.md`.
- **Fischl and Dale: not a source.** My one attempt to re-read the paper at PMC was stopped by a permission check, so I stopped with that document. The ribbon values are [choice]; no figure is attributed to the paper; the page never says a source reports a spread over sites. What NBK544358 is, as far as it can be said without opening it, stands in ledger row 12.
- Nakashima (the cord's end) was left out of the page. ISCEV and Boyd and Kalu were dropped in the rework.

**Mistakes made and told (on the page, under "What the first versions got wrong").** A seen catch explained by a felt ladder; "a decision step"; a rank order that was right by construction and at one value; unequal ribbon arms; two withdrawn sources.

**Limits.**
- No catch was timed by anybody for this lesson, and the felt cue was not tried by a person. The page says so.
- Every simulated nerve leg is drawn from the map: "by construction" stands beside both simulations. The wrong-map table moves only the way in.
- The muscle leg's ranges, its spread, the reading errors, the unaccounted part and the whole ribbon are choices.
- The stretch from fingertip to the first station is not timed by our sources; whether it is under 2 ms decides which advice applies to a real felt catch, and the page leaves it open.
- Three seeds: intervals are t intervals over three values and are wide. Differences under about 1 point between arms are not claims.
- The world changed once between design and final run because a source was withdrawn (spread 14 % to 15 %, widest range 8.5 to 125 ms to 10 to 120 ms); recorded in `data-provenance.md` and `research.md`.
- One fault in my own procedure: the last three browser sizes of one round ran side by side in the queue, because each call was moved to the background after three minutes and I sent the next. Each was still one size per call.

**Checks.** See "Checks, final state" at the end of this record.

## Checks, final state (26 December 2026, after the app restart)

The author before the restart stopped after a first round of browser checks; this section was not yet written. The work was taken up from disk; no run was repeated and no number changed.

**Wording fixed in shipped files before the last build** (a search for process words and local paths found them):
- Page: heading "What the first versions got wrong" became "What the first designs got wrong"; "A reviewer of the design found all three" became "A second reading of the design found all three"; "kept with the lesson's review files" became "kept with the lesson's files"; "the eyes-shut version" became "the eyes-shut catch"; "The first design of this lesson timed a seen catch" became "used a seen catch" (we timed no catch); a code comment "Every measured number" became "Every number".
- `public/learn-code/neuroanatomy/README.md` and `data-provenance.md`: "review files" became "the lesson's design record"; the repository path holding "skill-conformance-review" was removed.
- `src/learn/data/neuroanat-results.js` header (and its generator `make_results.py`): "Measured results" became "Simulated results"; the path to the generator was removed. Regenerated; identical to the generator's printed output.
- Search afterwards: no "review", "reviewer", "coordinator", "version", "first author", "Users", "AppData", "Begovic", "Fischl", "NBK" in the page, the labs, the data modules or `public/learn-code/neuroanatomy/`.

**Build.** `node scripts/build-one-lesson.mjs dist-neuroanatomy 7698 …` after deleting the old folder: 24.8 s, peak 467 MB. Server stopped by its process id; port 7698 free; `dist-neuroanatomy` deleted.

**Browser** (`check_page.mjs`, one size per call through the queue; every lab control at both ends and every choice, 111 lab states per size):
| size | opening faults | new faults in lab states | keyboard | console errors |
|---|---|---|---|---|
| 1280 px, 16 px root (text saved to `evidence/`) | 0 | 0 | 6 of 6 ok, 0 controls outside the tab order | 0 |
| 390 px, 32 px root (screenshots looked at: ladder drawing, ladder lab at 197 cm / 20 mm, curve, leg lab at 10 to 120 / 5 ms / 6 ms longer, depth lab at 0.8 mm) | 0 | 0 | 6 of 6 ok | 0 |
| 768 px, 32 px root | 0 | 0 | 6 of 6 ok | 0 |
The ladder lab's shortest catch (20 mm, 63.9 ms) against the longest three timed legs (42.3 ms at 197 cm, 87 years) leaves 21.6 ms: no negative remainder at either end. One extra measurement at 1280 px: no figure's legend or caption runs outside its figure (0 px on all six).

**Claims.** `python check_claims.py` on the new page text: 206 checks, 0 failed. It can fail: with 96.2 % changed to 97.2 % and "about 2 ms" to "about 3 ms" in a copy of the page text it reported 6 failures and exit code 1; the true text was put back and passes.

**Content.** `npm run check:content`: passed.

**Ledger.** `ledger-row-proposal.json` written with the SHA-256 of 17 shipped files (page, four lab files, two data modules, ten files of `public/learn-code/neuroanatomy/`), content complete, implementation in progress.

**Computing.** Before the restart about 3.2 processor minutes of 6; after it, no simulation was run (one regeneration of the data module and the claim checks, a few seconds). Total about 3.3 of 6.

**Not done.** No git writes. The removed generated outline `src/learn/data/generated/outlines/functional-neuroanatomy-brain-spinal-cord-and-peripheral-pathways.json` is shown deleted by git, as are the outlines of the other neuro lessons that now have pages; left as found.

## Closure (round 1)

26 December 2026, independent closure reviewer. Review copy: port 7709 (`dist-review-neuroanat`, build start 16:38:14). Every topic source is older (newest: the page, 16:04:45). Ledger: all 17 SHA-256 hashes recomputed on raw bytes, all match. My scripts and screenshots: scratchpad `closure/nanat/` (`recompute.py`, `tinyworld.py`, `practice.py`, `cc.py`, `look.cjs`, `shots/`). Computing: under 0.5 processor minute in `small.sh`, about 6 s of browser processes.

**Verdict: NOT ACCEPTED. Six blocking items, all wording, one practice, one shipped file and the checker; no rerun needed.**

### Blocking
1. **Readiness, "four readings with no map … lead when the map is wrong by 2 ms or more"** is false for the shorter direction: with the way in 2 ms *shorter* the single reading still leads by +0.8 points (`results.json` curve, 400,000 cases; my own world from the page's equations: +0.80). Replace with: "and lead when the way in is 2 ms or more longer than the map says, or 3 ms shorter".
2. **The condition is not in the same sentence as "as good as four"** (second look, rule 1; neuro-terms round 1).
   - Opening: replace "One measurement there is right in 96.2% of cases, as good as four measurements combined with the map (96.3%), where a measurement at a randomly chosen stretch reaches 85.0%. That holds only while the stretches the map claims to know are right to within about 2 ms." with "One measurement there is right in 96.2% of cases, as good as four measurements combined with the map (96.3%), where a measurement at a randomly chosen stretch reaches 85.0%, but only while the stretches the map claims to know are right to within about 2 ms."
   - Section 5: replace "One reading at the right place is as good as four. It is not better." with "One reading at the right place is as good as four while the map's well-known legs are right, as they are here by construction (the next table moves them). It is not better."
3. **Section 5, "Two readings stay between 94.3 and 95.4% across the whole table"**: the table beside it prints 94.2% for two readings at 3 ms shorter (three-seed mean 94.18); 94.3 is the large-sample curve's lowest value. Replace with: "Two readings stay between 94.2 and 95.4% across the table (94.3 to 95.4% on the large samples of the drawing)".
4. **Practice 1 leaks through the ladder lab**: the ruler slider (20 to 300 mm, step 5) reaches 150 and 190 mm and prints 174.9 and 196.8 ms, whose difference is the asked 21.9 ms. Use distances off the slider's grid: "catches the ruler at 152 mm where it used to be 193 mm"; solution: "193 mm is 198.40 ms and 152 mm is 176.07 ms, so the change is 22.33 ms. At 0.068 ms per centimetre that is 328 cm of body height. …" (computed: 198.398, 176.068, 22.330, 328.4). Check afterwards that 22.3 and 328 appear nowhere else.
5. **`public/learn-code/neuroanatomy/data-provenance.md`** (shipped) says the spread "had been 14 %, a figure taken from that source": that prints a figure attributed to the withdrawn paper (the record itself promises "no … 14 %"). Replace the sentence with: "One world change was made between the design pilots and the settings run, because a source was withdrawn: the muscle leg's spread became 15 % and its widest range 10 to 120 ms. The earlier values came from the withdrawn source and are not printed here; the lesson's design record holds them." Update the ledger hash.
6. **`check_claims.py` is not tied to sentences.** On a copy of `evidence/page-text.txt` with ONE sentence changed it still passed (206 checks, exit 0) for: the opening's "right in 94.8% of cases with no map" → 95.8; the opening's "off by 11.4 ms on average" → 12.4; Readiness "reach 94.8%" → 95.8; section 5 "scores 96.2%, against" → 97.2; "0.3 points behind at 2 ms" → "ahead". A number found anywhere on the page satisfies its check. Required: every printed number (and its direction word: ahead/behind, longer/shorter) is checked inside its own sentence; show the five mutations above failing. (It does fail on a changed two-readings range and on table rows.)

### Minor (exact replacement text)
- Section 4, "It has the smallest error at every setting": at the three settings with geometric SD 1.1 the catch pulled to the map is 0.01 to 0.02 ms smaller (5.47/5.49, 7.44/7.45, 9.21/9.22 ms). Replace with "It has the smallest error of the ways that do not use the map at every setting, and pulling towards the map instead changes it by at most 0.03 ms".
- Section 4, "at the deadlines it is equal to the dullest rule at the lowest spread and ahead of it elsewhere": at the median deadline it is far ahead at the lowest spread (63.2, 67.2, 72.5 against 50.0). Replace with "at the 90th-percentile deadline it is equal to the dullest rule at the lowest spread and ahead of it elsewhere; at the median deadline it is ahead everywhere".
- Section 4, "The map alone beats the average only on the median deadline and only at the smallest spread": the map also scores 50.8% at 60 ms, 1.25 and 50.2% at the main setting (the page's own table). Replace "and only at the smallest spread (" with "and clearly only at the smallest spread (" and add after "against 50.0": "; at most 50.8% elsewhere".
- "What the first designs got wrong": "it compared a measured ribbon with a fixed depth" → "it compared a reading of the ribbon at the site with a fixed depth" (simulation never "measured").
- The checker fails on `innerText` dumps that include the programs ("device" in code); harmless, but say in its header that it needs the text without `pre`.

### What holds
- **Recomputed from `results.json` with my own program**: centre (names 25.0, order 81.0, random 85.0, way in 81.0, map's pick 96.2, two 95.2, four raw 94.8, blended 96.3; pick − blended −0.1 ± 0.4; pick − raw 1.4); lines 1 to 6 all YES with the printed digits (line 1 +6.0/+5.8/+5.6 …, large sample 5.40; line 2 −1.25 to +0.55 over 27 cells; line 3 −0.05 ± 0.31 and +0.04 ± 0.18; line 4 +11.2/+11.1/+11.2, turning at 0.6 and 0.7 mm; line 5 worst deadline 0.000, worst error −0.45 ms; line 6 +1.1/+2.0/+1.9); wrong-map rows −3, 0, 1, 2, 3, 6 and the curve (+1.5 at 0, +0.3 at 1.5, −0.3 at 2, −1.8 at 3, −7.8 at 6, −0.6 at −3); question 1 table and nine settings (50.0 and 90.0 for the average exactly; error column leads); ribbon 75.3 against 64.2, sites 99.7/86.1 and 97.7/96.7; log-uniform (63.0, 94.8, 94.8; way in +8.9 at 10 to 30); closed form 91.2/80.5/51.5.
- **My own tiny world from the page's sentences** (300,000 cases): pick 96.3, raw 94.8, two 95.3; lead −0.32 at +2, +0.80 at −2, −0.65 at −3; total errors 18.62 (average), 14.39 (catch), 11.41 ms (pulled), pull 0.634; ribbon 74.9 against 63.1 (mine clips the thickness, the program truncates).
- Practices recomputed: 21.94 ms and 323 cm; 187 mm; 0.67 and 0.33 mm; 67.5% and 25.9 ms. Each answer appears only in its solution on the rendered page; only practice 1 leaks, through the lab (item 4).
- Rulings: no "Begovic", "Fischl", "NBK", "Hodgkin" or "Huxley" in any shipped file; the muscle leg "not timed by any source we may use", ranges [choice]; the ribbon is geometry on chosen values and the page never says a source reports a spread over sites; "We timed no catch ourselves" in the opening; no negative remainder (ladder lab at 197 cm, 87, male, 20 mm: 21.6 ms; table's smallest 30.5 ms); advice with its condition in section 5's advice sentence, the closing table and Readiness.
- Module rule: no clinical outcome, surgical approach or patient claim; the disclaimer in the opening; [source]/[choice]/[ours] kept apart.
- Sources re-read by me at the open publisher pages: Dziadkowiak Table 3 controls (50; 9.77, 13.14, 19.27 ± 1.08 ms; height 170 ± 15 cm; no stimulation site stated); Cantone Table 1 (587 people, 145 to 197 cm, 18 to 87 years; every FDI and TA coefficient in `neuroanat-ladder.js` matches, FDI CMCT without a male term).
- `make_results.py --print` equals `neuroanat-results.js` (line endings aside); `ladder.py` reproduces `ladder.stdout.txt` byte for byte; CSS braces balanced; `find-jsx-comma-text` clean; no line-break run-ons.
- Browser, one size per call, real root font: 1280/32 and 390/32 looked at (ladder drawing, ladder lab at both catch ends, curve, ribbon, leg lab at 10 to 30 / 5 / 6 longer, depth lab at 0.8 mm): no overflow, no sideways scrolling, drawing labels 28.8 px (1280) and 14.8 px (390), elementFromPoint finds every label on top (the only "covered" hits were the sticky header over a figure scrolled under it), control gaps at most 468 px of 844, no console errors.
- Teaching: terms before use (station, leg, ladder, reading, SD, exchange rate, tolerance); borders kept (N1's five shocked places named as different from stations; signal and recording to N3; what fills the unaccounted part to N5; the electrode as a circuit to N6).

### Not checked
768/32 and 1280/16 browser passes: see the addendum below if present; otherwise not done (queue of 35). Labs were driven at their extremes and named states, not every one of the 111 states.

**Addendum.** The 768/32 and 1280/16 passes were still waiting in the browser queue (35 ahead) when the 90-minute limit was reached; I withdrew my own waiting job. Neither size was checked by me.

## Corrections (round 1)

26 December 2026, the author, after closure round 1. Wording, one practice, one shipped file and the checker; no simulation was rerun and no saved result changed. Build `dist-neuroanat` on port 7717 (13.8 s, peak 458 MB); the reviewer's old `dist-review-neuroanat` was deleted first; server stopped by its process id, port free, `dist-neuroanat` deleted.

### Blocking items
1. **Readiness**: now "four readings with no map reach 94.8%, and lead when the way in is 2 ms or more longer than the map says, or 3 ms shorter". Checked: lead of the single reading −0.27, −1.07, −1.85, −3.65, −7.78 points at +2, +2.5, +3, +4, +6 ms and −0.60 at −3 ms; +0.84 at −2 ms and +1.51 at −1 ms (so "3 ms shorter", not "2").
2. **Condition in the sentence**: opening now "… reaches 85.0%, but only while the stretches the map claims to know are right to within about 2 ms."; section 5 now "One reading at the right place is as good as four while the map's well-known legs are right, as they are here by construction (the next table moves them). It is not better." The checker now requires the condition in every sentence that says "as good as four" (three on the page).
3. **Two-readings range**: "Two readings stay between 94.2 and 95.4% across the table (94.3 to 95.4% on the large samples of the drawing)", both pairs computed on the page from the table cells and from the curve.
4. **Practice 1**: "catches the ruler at 152 mm where it used to be 193 mm"; solution "193 mm is 198.40 ms and 152 mm is 176.07 ms, so the change is 22.33 ms. At 0.068 ms per centimetre that is 328 cm of body height." Neither distance can be set on the ruler slider (20 to 300 mm, step 5). Searched afterwards: 22.33, 328, 198.40, 176.07 stand only in the solution; 22.3, 198.4, 176.1 nowhere on the built page, in the drawing labels, the programs, their outputs or the data modules. **One thing told plainly:** the ladder lab, scanned at every slider state (63,800 distinct readouts), shows "22.3 ms" in 15 of them as what a 20 mm catch leaves over for a tall, old person coded male (for example 186 to 187 cm, 82 to 87 years). That is the remainder of one catch, not the change between two catches the practice asks for, so I kept the reviewer's numbers; the checker prints it as a note. The same scan finds the old answers of practice 4 (67.5, 25.9) as one-catch times or remainders in 19 and 23 readouts; also noted, not failed.
5. **`data-provenance.md`**: the sentence now reads as given ("… the muscle leg's spread became 15 % and its widest range 10 to 120 ms. The earlier values came from the withdrawn source and are not printed here; the lesson's design record holds them."). No "14" figure of that source is left in any shipped file. Ledger hash updated.
6. **`check_claims.py` rebuilt.** The page text is cut into sentences and table rows. Each claim names an anchor that must occur in exactly one sentence, and the numbers that sentence must hold, recomputed from `results.json`, the programs or the data modules; direction words travel with their number ("0.3 points behind at 2 ms" is one token, "behind" from the sign of the raw lead). Tables are compared cell by cell; bounds are checked unrounded and reported under their sentence; and a coverage pass fails on any number in any sentence or row that no check claimed (headings, section and rule numbers, years, lab readouts and lines of 16 characters or fewer excepted, as its header says). It takes another text file as an argument, so a changed copy can be tested without touching the repository; it writes nothing. On the new `evidence/page-text.txt` (saved by `check_page.mjs` at 1280/16): **432 checks, 0 failed.** One sentence changed at a time in a copy, each made it fail (exit 1):
   | change | failed checks |
   |---|---|
   | opening 94.8 → 95.8 | its sentence's "right in 94.8% of cases with no map"; an unclaimed number |
   | opening 11.4 → 12.4 | "off by 11.4 ms on average"; unclaimed number |
   | Readiness 94.8 → 95.8 | "reach 94.8%, and lead when"; unclaimed number |
   | section 5 96.2 → 97.2 ("scores 96.2%, against") | "scores 96.2%, against 85.0%"; unclaimed number |
   | "0.3 points behind at 2 ms" → "ahead" | "0.3 points behind at 2 ms"; unclaimed number |
   | also: opening "about 2 ms" → "about 3 ms"; two-readings 94.2 → 94.3; Readiness "3 ms shorter" → "2 ms shorter"; ribbon "ahead" → "behind" at 0.5 mm; practice 22.33 → 22.34; a table cell 96.2 → 97.2; a number added to a sentence | each fails (2 to 3 checks; the last through coverage alone) |

### Minor items
- Section 4: "It has the smallest error of the ways that do not use the map at every setting, and pulling towards the map instead changes it by at most 0.03 ms." (0.03 is the page's ceiling of the largest per-seed difference, 0.024 ms, from the data module.) Then: "At the 90th-percentile deadline it is equal to the dullest rule at the lowest spread and ahead of it elsewhere; at the median deadline it is ahead everywhere: …" (I made the reviewer's two replacements into two sentences.)
- Section 4: "… and clearly only at the smallest spread (50.9 to 53.5% against 50.0; 50.0 to 50.8% elsewhere)". **Changed from the given wording:** "at most 50.8%" would be false unrounded (the map scores 50.825% at 60 ms, 1.25), so I print the range of the six other settings instead of a bound.
- "What the first designs got wrong": "it compared a reading of the ribbon at the site with a fixed depth". The checker now also fails on "measured ribbon".
- Checker header: says it needs the innerText with code blocks, drawings and KaTeX source hidden, and that a dump with the programs' text fails the word checks.

### Checks
- Browser, one size per call through the queue, 111 lab states each: **1280/16** no opening faults, 0 new faults in lab states, keyboard 6 of 6, 0 controls outside the tab order, 0 console errors (page text saved to `evidence/`, identical to my edited copy of the old text); **390/32** no opening faults, 0 new faults, keyboard 6 of 6, one console error `net::ERR_INTERNET_DISCONNECTED` (the network dropped during the call; no page script error). Screenshots looked at: the curve and the ladder lab at 197 cm, 87, male, 20 mm (21.6 ms left, no negative remainder). 768/32 not run, as instructed.
- `npm run check:content` passed; `find-jsx-comma-text` clean on the page; no process words, local paths, "Begovic", "Fischl", "NBK" in the changed files.
- `ledger-row-proposal.json` regenerated: SHA-256 of the same 17 files; the page and `data-provenance.md` changed, the other 15 hashes unchanged.
- Computing: no simulation. The checker reruns one saved cell of each program and scans the ladder lab; one run takes about 6 s through `small.sh` after I made the scan cheaper. **Over budget, told:** about 15 earlier runs while I built the checker took about 20 s each and ran outside `small.sh` (one thread, `OMP_NUM_THREADS=1`), about 5 processor minutes in all against the 1 minute given. No results came from them; they only tested the checker.

## Closure recheck (round 2)

26 December 2026, the same independent closure reviewer. Review copy on port 7709, build start 18:30:04; every topic source is older (newest: the page, 17:29:17). All 17 ledger hashes recomputed on raw bytes: all match. Evidence: scratchpad `closure/nanat/r2/`. Computing: about 0.2 processor minute in `small.sh`, plus one browser call.

**Verdict: ACCEPT.**

### The six round-1 items
1. Readiness now says "lead when the way in is 2 ms or more longer than the map says, or 3 ms shorter". That matches the saved curve: +0.84 at −2 ms and −0.60 at −3 ms. Closed.
2. The condition now sits inside the sentence in the opening ("…reaches 85.0%, but only while … about 2 ms") and in section 5 ("as good as four while the map's well-known legs are right, as they are here by construction"). Readiness already had it. Closed.
3. "Two readings stay between 94.2 and 95.4% across the table (94.3 to 95.4% on the large samples of the drawing)" matches the table's 94.18 to 95.43 and the curve's 94.29 to 95.40. Closed.
4. Practice 1 now uses 152 and 193 mm. The ruler slider moves in 5 mm steps, so it cannot set either distance. 198.40, 176.07, 22.33 and 328 appear only in the solution. Closed.
   - On the question asked: 22.3 ms in 15 ladder-lab states is not a leak. There it is what one 20 mm catch leaves over for a tall, old person, not the difference between two catches. No lab state gives the two times the practice needs.
   - Practice 4's 67.5 and 25.9 are not leaks either. Practice 4 asks for a share (67.5%) and a group value of the muscle leg (25.9 ms). The lab shows those digits only as one catch's time or leftover, with a different meaning and, for 67.5, a different unit.
5. `data-provenance.md` carries the given sentence. No "14 %" is left in any shipped file. Closed.
6. The rebuilt `check_claims.py` gives 432 checks and 0 failed on the saved page text. I reran my five one-sentence changes on copies; each changed exactly one line and each made it fail with exit 1:
   - opening 94.8 → 95.8;
   - opening 11.4 → 12.4;
   - Readiness 94.8 → 95.8;
   - section 5 "scores 96.2%" → 97.2;
   - "0.3 points behind at 2 ms" → "ahead".
   I added one more: "or 3 ms shorter" → "or 2 ms shorter" also fails. Closed.

### The minors
- **Done as given:** "smallest error of the ways that do not use the map … at most 0.03 ms" (the largest per-seed difference is 0.024 ms); the deadline sentence split in two; "a reading of the ribbon at the site".
- **"50.0 to 50.8% elsewhere" in place of "at most 50.8%": accepted, and the better wording.** The raw value 50.825% at 60 ms, 1.25 would break an unrounded "at most 50.8". The six other settings give 50.82, 50.0, 50.2, 50.0, 50.0 and 50.0, so "50.0 to 50.8" is exact.

### Regressions
- **Browser at 390 px with a real 32 px root:**
  - no page overflow; drawing labels 14.8 px;
  - control gaps at most 346 px of 844;
  - ladder lab at 197 cm, 87 years, coded male, 20 mm leaves 21.6 ms, so no negative remainder;
  - no console errors;
  - the screenshots look as they did in round 1. The only "covered" hits are the sticky header over a figure scrolled under it, as in round 1.
- **Text checks:** no process words, "Begovic", "Fischl", "NBK" or "measured ribbon" in the changed files; `find-jsx-comma-text` is clean.
- **Not rechecked:** 768/32 and 1280/16 in this round. The author reports 1280/16 clean with 111 lab states.

**Told, not blocking:** the author's record says checker development took about 5 processor minutes outside `small.sh`, against the 1 minute given.

## Diagrams added (27 December 2026)

Owner's request: draw the objects the lesson explains, and let the prose walk through each drawing. All new drawings are in `NanatFigures.jsx`, original SVG on the lesson's own primitives and ink meanings (amber: a leg a source timed; dashed warn: not timed by any source used here; blue: read at one site). Every number in them is read from `neuroanat-ladder.js` or `neuroanat-results.js`; captions carry the [source]/[choice]/[ours] marks and the anatomy says "schematic, not to scale".

- **CatchFigure** (`nanat-catch`), §1 before the ruler-clock figure (audit item 4): a ruler held with its zero at the fingers, then let go and caught; the fall d, the catch at the example 175 mm, and d = ½·g·t² giving 188.9 ms.
- **RouteFigure** (`nanat-route`), §2 after the paragraph that defines station, leg and ladder (audit item 1): schematic head, cord, arm and hand; brain and cord shaded as the central nervous system; the way in from the fingertip through the brachial plexus and roots, up the cord and lower brain to the sensory cortex, with its three arrival times as clock marks; the way out from the motor cortex down the cord and out at the roots to a hand muscle, with its two legs; dashed for fingertip to stimulus, the step across the brain and the muscle's pull; a bracket, not a point, for the stimulus, whose place the source does not state. Moved one paragraph later than the audit's sentence so that it follows the definitions of station and leg, which the drawing uses; a walk-through paragraph follows it.
- **WayInTimingFigure** (`nanat-wayin`), §2 "The way in" (audit item 2a): stimulus on the median nerve, recording sites over the plexus, neck cord and sensory cortex, each trace deflecting at 9.77, 13.14 and 19.27 ms. One walk-through sentence follows.
- **WayOutTimingFigure** (`nanat-wayout`), §2 "The way out", before the table (audit item 2b): a coil over the motor cortex and one over the neck, one recording at a hand muscle; twitches at the sum of the two fitted legs and at the roots-to-muscle leg; the gap, 6.09 ms, marked as motor cortex to roots. One walk-through sentence follows.
- **FoldFigure** (`nanat-fold`), §6 after the paragraph that introduces the ribbon (audit item 3): a slice through a fold, grey ribbon of varying thickness over white matter, middle third shaded; probes at the common 1.25 mm depth at a 3.5 mm site (inside) and a 1.5 mm site (outside); thicknesses marked as the page's choices.
- Extra **PullFigure** (`nanat-pull`), §4 after the list of ways to answer: one catch pulled towards the past group's average, keeping 0.63 of the gap (the learned slope at the main setting).
- Extra **MapKnowledgeFigure** (`nanat-mapknows`), §5 before the scoreboard: what the map holds before any reading, three nerve legs with one-SD whiskers between people and the muscle leg as a 10 to 60 ms range, with "read here" at the range. One walk-through paragraph follows.

Prose: five new walk-through passages (after the route, the two timing drawings and the map-knowledge drawing); no number, claim, source mark, condition or link was changed; no practice, result or program output was touched.

Checks on the build `dist-diag-nanat` (`scripts/build-one-lesson.mjs`):
- `check_page.mjs` at 390/32, 390/16, 768/32 and 1280/16: opening state with no fault (no label collision, line through a label, mark outside a drawing or overflow), 111 lab states with no new fault, no console errors. I looked at every new figure at 390/32, 768/32 and 1280/16.
- `evidence/page-text.txt`, `page-labels.txt` and `page-links.txt` re-rendered at 1280/16 with `check_page.mjs … text` (the 390 text turns tables into cards). `check_claims.py`: 432 checks, 0 failed, including coverage of every number in the new walk-through sentences and the practice-leak checks against the new drawing labels. The checker was not changed.

## Diagram review (27 December 2026)

Independent reviewer; did not draw these. Build `dist-drev-nanat` (`scripts/build-one-lesson.mjs`, port 7761); read the page in order and looked at all seven new figures at 390/32, 768/32 and 1280/16. `git diff` of `neuroanatomy.jsx`, `NanatFigures.jsx` and the evidence files: insertions only. No claim, number, condition, source mark, link, practice or program output changed. `check_claims.py`: 432 checks, 0 failed. No practice answer shows in a label or caption (practice 3's 2.0 mm site, practice 4's 67.5% and 25.9 ms appear nowhere in the drawings).

Per figure:
- **CatchFigure**: right. The ruler hangs zero-down at the fingers, then drops by d = 175 mm × scale; 175 mm gives 188.9 ms, which matches section 1. Legible at all three sizes.
- **RouteFigure**: right in substance. CNS is shaded and PNS is not. Stations are rings carrying 9.77, 13.14 and 19.27 ms (way in) and 6.09 and 13.01 ms (way out). The untimed stretches are dashed, and the stimulus is a bracket rather than a point. Only names the page uses appear ("lower brain"). Placed one paragraph after the audit's spot so that it follows the definitions of station and leg, which is correct. See changes 1–2.
- **WayInTimingFigure**: right. Rows are ordered by height, deflections fall at 9.77, 13.14 and 19.27 ms on a 0–25 ms axis, and the caption marks the place of the stimulus as unstated.
- **WayOutTimingFigure**: right. One coil sits over the motor cortex and one over the neck, with a single recording at the hand muscle. Twitches fall at 19.10 ms and 13.01 ms with a difference of 6.09 ms. 19.10 is also printed in the prose check, "the two parts add to 19.10 ms".
- **FoldFigure**: right. Thicknesses are 3.5 and 1.5 mm, inside the [choice] limits of 1–4.5 mm and marked [choice]. 1.25 mm lies inside the middle third at 3.5 mm (1.17–2.33) and below it at 1.5 mm (0.5–1.0).
- **PullFigure**: right. It keeps 0.63 of the gap, which is `total['100|1.25'].pull` and the value printed in section 4.
- **MapKnowledgeFigure**: right. The whiskers are the table's between-people SDs (1.08, 0.873 and 0.954 ms), matching "within about 1 ms" in the prose. The muscle range is 10–60 ms [choice]. The caption repeats only what the list of ways already says.

Verdict: **REQUIRED CHANGES** (small):
1. **RouteFigure**: the way in and the way out are the same amber and run as two parallel lines about 6 px apart, both up and down the cord and along the arm. Only the end arrowheads give direction, and at 390/32 a reader cannot tell along the arm which line is which, although the walk-through says "Follow the drawing in both directions". Fix: keep amber (the page's "timed leg" meaning) but name the two lines on the drawing, e.g. "way in ↑" beside the cord and along the arm and "way out ↓" on the other line, or add mid-line arrowheads on both.
2. **RouteFigure and WayInTimingFigure**: the stimulus bracket and its label are drawn in blue (`ink.adapted`). The WayIn caption says "Blue rings are recording sites", so the stimulus and the recording sites share one colour. Fix: draw the stimulus bracket and its label in `ink.neutral` or `ink.text`, so that blue means only "read here".
3. **CatchFigure, FoldFigure, PullFigure**: no prose walks through them. The paragraph after FoldFigure discusses the tolerance, and the one after RibbonFigure discusses RibbonFigure. Fix: add one sentence after each that names its labels. Catch: "held, zero at the fingers; let go; falls d; caught at 175 mm". Fold: "both tips 1.25 mm deep; inside the shaded middle third at the 3.5 mm site, below it at the 1.5 mm site [choice]". Pull: "the pulled reading keeps 0.63 of the gap between the catch and the average". Re-run `check_claims.py` so that coverage claims the new numbers.

Still only in words, not required for this pass:
- Section 6's comparison of the two exchange rates (ruler mm per ms against body height per ms).
- The two tolerances set side by side: timing room in body height against depth room in the ribbon.
- Section 3's muscle leg: an electrical signal first, then the pull. It appears only as a dashed stub in RouteFigure.

## Diagram changes after the diagram review (27 December 2026)

The three required changes:
1. **RouteFigure**: a mid-line arrowhead on each stretch of both routes (way in up the forearm, the upper arm and the cord; way out down the cord, the upper arm and the forearm). The key names the directions: "arrowheads give the direction, in up the arm and cord, out down them". Amber is kept for both, as the page's colour for a timed leg.
2. **Stimulus bracket**: drawn in `ink.text` (white) in RouteFigure and WayInTimingFigure, so blue now means only a recording site. The WayIn caption now names the white bracket.
3. **Walk-through sentences**:
   - After CatchFigure: "In the drawing the ruler hangs with its zero at the fingers, is let go, falls a distance d, and is caught at the example’s 175 mm."
   - After PullFigure: "…keeps 0.63 of the gap…".
   - After FoldFigure: "both tips are 1.25 mm deep: inside the shaded middle third at the 3.5 mm site, below it at the 1.5 mm site [choice]".
   - Three claims were added to `check_claims.py` so that coverage ties these numbers to their sources: the pull to results.json, and 175, 1.25, 3.5 and 1.5 mm as settings. No other line of the checker changed.

The three items the reviewer found still only in words are now drawn:
- **MuscleLegFigure** (`nanat-muscleleg`), §3 after the paragraph that says the muscle leg has no number. The muscle's electrical signal comes first on one time line, its pull later, and the gap is marked "muscle leg: untimed". It carries no times. One walk-through sentence follows.
- **RatesFigure** (`nanat-rates`), §6 after the exchange-rate paragraph. One millisecond as 1.85 mm of falling ruler and as 147 mm of body height, on one scale (79 times apart). One walk-through sentence follows.
- **ToleranceFigure** (`nanat-tolerance`), §6 after the tolerance paragraph. The timing room (155 mm of body height) and the depth room (0.42 mm) on one logarithmic scale of millimetres. The caption says both rooms are the page's choices.

Checks on the build `dist-diag-multi`:
- `check_page.mjs` at 1280/16, 390/32, 768/32 and 390/16: no fault in the opening state, 111 lab states with no new fault, no console errors. The first runs found two labels of the muscle-leg drawing crossed by its guide line, and the tolerance drawing's axis note outside the drawing at 768/32. All three were fixed before the clean runs.
- I looked at the changed and new figures at 390/32, 768/32 and 1280/16.
- `evidence/page-*.txt` were re-rendered at 1280/16. `check_claims.py`: 437 checks, 0 failed, with coverage and the practice-leak checks on the new labels.

## Diagram recheck (27 December 2026)

Same reviewer. Build `dist-drev-nanat`, port 7761. `check_page.mjs` at 390/32, 768/32 and 1280/16 (text): no fault in the opening state, 111 lab states with no new fault, no console errors. I looked at the changed and new figures at all three sizes.

Page text and labels were rendered fresh from this build at 1280/16. They are byte-identical to `evidence/page-text.txt` and `page-labels.txt`. `check_claims.py <fresh page-text>`: 437 checks, 0 failed.

The three required changes are done:
1. **RouteFigure**: each stretch now has a mid-line arrowhead, and the key says which way is in and which is out. At 390/32 the two routes can now be told apart.
2. **Stimulus bracket**: now white in both drawings, so blue means only a recording site.
3. **Walk-through sentences**: added after Catch, Pull and Fold.

The three new checker claims are fair:
- The pull is tied to results.json.
- 175 mm is the page's example catch.
- 1.25, 3.5 and 1.5 mm are checked as literals. 3.5 and 1.5 are the drawing's ribbon ± 1 mm, inside the [choice] limits, and the sentence carries [choice].
- A stricter version would compute them from `choice.ribbon`. Not required.

New figures:
- **MuscleLegFigure**: carries no times. The electrical signal comes first and the pull after it, with the gap marked "untimed". This is right, and the walk-through follows.
- **RatesFigure**: 1.85 against 147 mm, 79 times apart, drawn to one scale. All three numbers come from `rates()`.
- **ToleranceFigure**: 155 mm against 0.42 mm on a logarithmic axis.
  - It follows the paragraph that states both numbers, so it needs no further walk-through.
  - Optional: bars on a log axis start at an arbitrary 0.1 mm. Dots, or the bars' ends alone, would avoid suggesting a length ratio.

Nothing the lesson explains is left only in words.

Verdict: **ACCEPT**.

## Anatomy redraw (29 Dec 2026)
Figures redrawn as true-outline anatomy using the shared components in src/learn/components/lesson-labs/anatomy/, at the user's request. Independent review: round 1 four blocking, round 2 one blocking, all fixed and verified. check_claims and check_page (390/32, 768/32, 1280/16) clean on the final build.

## Full pass (29 December 2026)
- Corrected: the provenance label of PMC7419376 is Dziadkowiak et al. 2020, a CIDP paper whose 35 controls give 19.26 ± 1.09 ms; it is not a nomogram study (ledger row and page fixed).
- Restored from sources now read: Fischl & Dale 2000 (cortex 2.5 ± 0.7 mm; gyri 2.7, sulci 2.2; 30 subjects); Begovic et al. 2014 Table 3 (EMG→force 49.73 ± 6.99 ms, rectus femoris, 14 young men, knee 30°; component order EMG→ultrasound 19.21, →MMG 20.5, then force); Hursh's slope of 6 (8–117 m/s) from Gasser's lecture. The reader-facing "Not used as sources" note is removed.
- Drawings: MuscleLegFigure redrawn as the thigh muscle with EMG, MMG and ultrasound and the Begovic timeline; new CordCrossFigure (cord cross-section with way in, way out and the descending command).
- check_claims: source values pinned in ladder.js and checked against the papers; claims for every restored sentence; ban list extended.

## Review fixes (30 Dec)
- MuscleLegFigure redrawn with its set-up: a level thigh with the femur, the rectus femoris along its front, the knee bent 30° (arc and dashed extension), the lower leg (kit LowerLeg, clipped at the knee) strapped at the shin to a force gauge on a fixed mount. The EMG now runs and grows to the end of the axis; the caption says its shape is drawn.
- Fischl & Dale's condition ("measured at the crowns of the gyri", Table 1 footnote) is in the body next to 2.5 ± 0.7 mm. The table's Dziadkowiak and Cantone tags are linked. CordCrossFigure's ascending dot moved laterally (cuneate part of the dorsal column). Instruments enlarged.
