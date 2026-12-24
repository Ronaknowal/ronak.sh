# Information Extraction & Knowledge Graphs: review record

## Author record

Built on 24 December 2026 from research.md, after the design review and the freeze. Revision 1. Awaiting an independent review.

**What the page holds.** Seven teaching sections, three labs, eight drawings, eight practices, three deeper branches (phrases without a list; six worlds; reading by entry). Seven opening texts return in every section.

**Checked**
- `test_graph.py` passes. The frozen files have the hashes of research.md §18.
- Rendered outputs of `one_day.py`, `build_graph.py` and `query_graph.py` equal what the programs print.
- The lab model in JavaScript against the Python build: 29,272 day questions for the data manager (every day of ten years, after 0 to 7 texts) and all 2,187 combinations of links with six questions, answers and size of the evidence. No difference. The audit lab gives the same spreads as `audit.py` over eight graphs of each layout.
- Practices 1, 3 and 6 were solved with the build programs, 7 by arithmetic, 2, 4, 5 and 8 by reading.
- Layout at 390/32, 390/16, 768/32 and 1280/16, and lab states: see "Browser" below.

**Corrected by checking**
- The wrong-link count on the first day of each month hid short stays and contradicted the lab. It is now by day, with the latest state. Every one of the 13 wrong links spoils the latest state of somebody.

**Built in, and said so on the page**
- The last build follows the rules of the key. Only it can say "disputed".
- The wrong-link counts follow from the texts we wrote.
- The turn in the audit follows from the design effect.
- Texts, questions, key and second reading are by language models; no person checked them.

**Browser** (Edge, `check_layout.mjs`, `check_page.mjs`)
- 390/32, 390/16, 768/32, 1280/16: no page overflow, no split words, no text under 12 px, no label over a label or a line, no console error, also in 220 lab states at each size.
- (Replaced by "Corrections": this measurement missed the quoted text and the answers.) At 390/32 every control is at most 817 px from what it changes (limit 844), after shorter button names in lab A.
- Eight section headings, eight practices, eight drawings, three labs, list numbers visible, no green, all solutions open without overflow.
- After the last browser run two half sentences in the six-world branch were made more exact ("with 10% wrong texts"; "240 or fewer").

**Published first, changed later:** nothing of the frozen side was changed.

**Known limits**
- The six-world and audit numbers are from drawn worlds. The times 45 s and 25 s are one study's.
- RDF 1.2, SPARQL 1.2 and PROV-O were read only in their first parts, through a page reader; the page says little about them.
- PostgreSQL's key is quoted and was not run. No language model was run as an extractor.
- Tables turn into long cards at 390/32; the 13-row table of section 5 and the 12-row table of the first deeper branch in section 4 are the longest.
- `npm run check:content` passed, but it checks articles, not lessons. The repository check and the site build were not run.

## Closure (round 1)

24 December 2026, independent reviewer. Verdict: **NOT ACCEPTED**, six blocking defects, all small. Fresh build `dist-iekgreview` (port 7381); no topic source is newer than the build; all 30 ledger hashes and all provenance hashes agree.

### Blocking

1. **Lab B, control distance at 390/32** (IkLabs.jsx 35–36). The quoted text and six answers stand above all buttons. Measured gap from a control to what it changes (limit 844): Text button to the quoted text 1,369 px; "Maya Chen is" buttons to the answer they change up to 1,523 px (d1), 1,277 (d4, d5), 1,086 (d7), 1,067 (d2). The author's 817 px comes from a script that selects neither `.ikgr-text` nor `.ikgr-answers`. Fix: put the Text buttons directly above the quoted text; shorten the answers at narrow widths (changed ones first, or a compact list beside the person buttons); measure again with both classes.
2. **Bullets cut off at 390/32** (ik-reader.css 70 covers `ol` only). Every plain `ul` has 0 px padding: sections 4 and 7, Further learning and references show half a dot at the screen edge; in practice 1 the dots stand outside the box. Fix: left padding of about 1.2em for the plain lists, not for `.ikgr-key`, `.ikgr-answers` and tables.
3. **Results table, section 6** (topic 168–170). The reviewer answered all 32 questions before opening the key: 29 agree, three do not. q09 (Turku; key: not stated), q31 (yes; key: not stated), q22 (Karin Holt; key: disputed). With these three the totals change from 26, 25, 23, 24, 28, 32 to 29, 28, 26, 27, 27, 29: "newest" and the last way are then equal. Outside the disputed row, q09 and q31 are the only questions "newest" misses. They are fair answers under the written rules, not the only fair ones, and the page does not say that the gap rests on them. For q22 one text says yes and the other leaves the day open, while line 103 defines disputed as yes against no. Fix: name the two questions and say what an everyday reading would score; add to the definition that yes against "only possible" also counts as disputed.
4. **A change after a first result is not told to the reader.** The wrong-link count first used the first day of each month and gave 0 days for d3, d4 and d7. This stands only in research.md and in this record, not on the page (132–136), in README.md or in data-provenance.md. Fix: one sentence beside the table.
5. **Dong and colleagues misreported** (topic 213): "10 of them were right. The existing graph had simply missed them." The paper: 5 were values missing from Freebase, 3 were more specific and 2 more general than its value. Fix: say so.
6. **Practice 3(b) needs a rule that section 3 does not give** (topic 73, 76, 250). Section 3 makes a fact certain only up to the last text that states it. The answer needs "until February 2023: certain up to the last day before that month". The phrase table has no "until"; it is hinted at only in section 6. Fix: a row for "until" in the table and half a sentence in the rule.

### Minor

- "Read this table with care" follows the table; at 390/32 that is 4,450 px later. One clause before the table or in the caption would be better.
- 390/32: the 13-row table is 8,407 px and the 12-row table 7,984 px, about ten screens each. Shorter headings would save about a third.
- Lab C: with whole entries and 4 or 5 facts the interval can fall below 50% (first after 270 and 121 presses; lowest 45%), and the drawing cuts it at 50%.
- Copies, 69.7% against 67.3%: the page does not say that the last day was asked and that the window was 480 days.
- Lab C draws one graph per layout, the table ten: 3.5 against 3.2 points for the same setting. One clause would explain it.

### Checked and sound

- Own code from the claims: 25 facts, 4 with two readings, 4 set aside; all 32 key answers follow from the written rules; all 13 wrong-link rows, own days, namesake days and latest state (2,817 and 2,696 for d6; 4 for d3). `ask.py` gives the saved answers byte for byte and the table's counts; four true and two false among the six definite answers.
- d17 with d26 or d27 (q02), and d7 or d28 (q23): both sets are enough.
- Audit by an own simulation (20 graphs, 1,500 hours each): spread 4.2, 3.3, 4.6, 5.4; cover 74.5% and 82.6%; no mistake found 3.8%. `audit.py` rerun equals the table. The page explains why facts of one entry are not independent.
- Six worlds: `which_value.py` and `copies.py` rerun, equal output. Own version of the copies: 70.2% against 67.5%, better in 20 of 20.
- Lab A: 4,270 states (every third day, 0 differences) by own rules. Lab B: all 2,187 states; 288 differ from the reviewer's rule, all where d2 alone names the bank, and there the lab follows the page. No label over a label, no overflow in the swept states.
- Practices 1 to 8 solved. Apart from 3(b) no second answer and no leak. Query of practice 6 run: one pair.
- Page outputs equal the programs, line breaks kept. Weekdays, half-open borders and 29 February 2024 are right.
- Sources opened: RDF 1.2 (Candidate Recommendation Draft, 16 November 2026), SPARQL 1.2 (Working Draft, 22 December 2026), PROV-O, PostgreSQL 19, the named GDPR articles, Wikidata, Gao, Galárraga, Zhang and Soh, both language-model papers, the date of Jurafsky and Martin. The GDPR part is neutral and marked as no legal advice; WITHOUT OVERLAPS is marked as not run.
- Every drawing looked at at 390/32 and 1280/16; every table at 1280/16.

### Not checked

Lab states at 390/16 and 768/32 (page and some drawings looked at only); Hogan; judgment C-184/20 (not used); Entity Linking and Relation Extraction only by search, as they are being changed; the tables of the first sections as cards only by size.

## Corrections

24 December 2026, by the author, after closure round 1. The frozen files and the key are unchanged (hashes checked).

**Blocking**
1. **Distances.** The author's old measurement was wrong: it did not see the quoted text and the answers. In all three labs each control now stands directly above or below what it changes, long button rows became menus, and the readouts are shorter. `check_layout.mjs` now compares every element of a lab before and after each action (536 states at each size) and measures from the control to the farthest element that changed. Largest spans are given below.
2. **Bullets.** Plain lists have 1.2em on the left; keys, answers and cards keep theirs.
3. **Results table.** Two warnings and the three questions stand before the table. A second table gives both totals, 26, 25, 23, 24, 28, 32 and 29, 28, 26, 27, 27, 29, computed by `ask.py` from `key.jsonl` and `everyday.jsonl`. The page now says that the test does not show that ranges give more right answers. The definition of "disputed" covers certain against only possible. Opening, summary, readiness, practices and labs were searched for the old conclusion; it stood only beside the table.
4. **Changed count.** Told on the page, in README.md and in data-provenance.md.
5. **Dong and colleagues.** Section 4.4 of the paper reopened: 5 further right values, 3 more exact, 2 more general.
6. **"Until".** A row in the table and the rule in section 3. Practice 3(b) solved again from the page: the end is some day in February 2023, so all days up to 1 February are certain once the start has passed; 1 May 2022 is Mara Field.

**Minor**
- Short card headings with the explanation in the caption; the four rows without changes became two.
- Lab C repeats 60 fixed hours. The lowest value of all of them, intervals included, is 57%, and that of the 400 hours of every setting is 64%, so the scale from 50% holds all.
- The copies result names the last day and the window of 480 days.
- One sentence explains one graph in the lab against ten in the table.

**Largest span from a control to what it changes, px**

- 390/32 (window 844): clock store 342, clock texts 653, clock day 795, link text 563, link person 735, link All links 805, audit facts per entry 679, audit Read another 338, audit errors 821
- 390/16 (window 844): clock store 264, clock texts 415, clock day 486, link text 208, link person 418, link All links 315, audit facts per entry 407, audit Read another 279, audit errors 478
- 768/32 (window 1024): clock store 527, clock texts 830, clock day 972, link text 416, link person 836, link All links 631, audit facts per entry 814, audit Read another 557, audit errors 956
- 1280/16 (window 900): clock store 264, clock texts 388, clock day 388, link text 107, link person 283, link All links 287, audit facts per entry 380, audit Read another 279, audit errors 380

No overflow, no text on text and no console error at the four sizes. Outputs on the page equal the programs.

## Closure (round 2)

24 December 2026, by the closure reviewer of round 1, on a fresh build of one lesson. **NOT ACCEPTED**: one wrong description of a build, and one missing sentence that the round 2 task makes a condition. All six blockers of round 1 are closed.

**Blocking**
1. **The fifth way is described wrongly.** `knowledge-graphs.jsx` line 166 says it "lets the count decide a conflict"; the headings in lines 172 and 173 and `README.md` line 21 say "Ranges, count decides". `builds.py` (`pick_near`, docstring lines 7 and 87) takes the reading that rests on the text nearest the day asked. No count is involved. On the four facts with more than one reading, nearest text and most texts pick different readings on 164 to 508 of 600 days, so the difference is real. The numbers in the tables are right for the program. Fix: "The fifth uses ranges and, where texts differ, takes the text nearest the day asked"; headings "Ranges, nearest text"; the same in README.md, then its hash in data-provenance.md and the ledger row. The reviewer missed this in round 1.
2. **Lab C does not say that its hours repeat.** `HOURS = 60` in `IkLabs.jsx` line 50; neither the lab nor the page says it. The author gives the scale from 50% as the reason why 60 is safe. The sample is fair (below), so one sentence is enough, for example after line 200: "The button goes through 60 fixed hours and then starts again; about one hour in 400 or fewer would leave the scale."

**Round 1 blockers, rechecked**
- Distances, own script, every changed element, gap to the nearest edge / span to the farthest edge: 390/32 at most 587 / 821 (window 844); 768/32 793 / 972 (1024); 1280/16 326 / 388 (900). The author's 821 and 972 are confirmed.
- Menus: visible label, tied to the control; arrow keys change them; focus ring 2 px; the longest option fits. The text before each lab names the choices it asks for; only "together" in the audit menu is not named before the lab.
- Bullets and numbers whole at 390/32, looked at.
- Totals by own code from `answers.json`, `key.jsonl`, `everyday.jsonl`: 26, 25, 23, 24, 28, 32 and 29, 28, 26, 27, 27, 29. `everyday.jsonl` equals the reviewer's three answers. `ask.py` rerun equals `answers.json`. The warnings stand before the table; no other passage claims that ranges give more right answers. The strict sense of "disputed" is in section 4, before the practices.
- The changed count is told on the page, in README.md and in data-provenance.md. Dong and colleagues agrees with section 4.4 as opened in round 1.
- "Until": practice 3(b) follows from the page alone. The rule states what the program already did; no hand case, lab state or other practice changes.

**Lab C, 60 hours against 4,000**, up to 3 facts: spread scattered 3.1 / 3.4, together 4.6 / 4.7, whole entries 5.4 / 5.4; interval of the lab holds the truth 93 / 91%, 95 / 89%, 87 / 82%; nothing wrong found, whole entries, 1.7 / 3.9% (one hour of 60, about two expected). With 5 facts and whole entries 0.24% of long-run hours have an interval that starts below 50%, none of the 60. All within chance for 60 draws.

**Other checks.** Lab A 994 states and Lab B 96 states against own rules: no difference. No overflow, text on text, or console error at the three sizes. Page outputs of `one_day.py`, `build_graph.py` and `query_graph.py` equal reruns. Frozen files match research.md, 31 ledger hashes and all provenance hashes match. The merged rows of the six-worlds table keep the evidence for "never clearly behind".

**Minor**
- At 390/32 the wrong-link table is 5,333 px, the six-worlds table 4,785 and the audit table 4,884, each about six screens; readable, short labels.

**Not checked.** 390/16; a screen reader; Lab B in all 2,187 states this time (all were checked in round 1, on the old lab); `one_link.py`, `which_value.py`, `copies.py` and `audit.py` not rerun; sources not opened again.


## Corrections (round 2, by the coordinator, 24 December)

The fifth build is now described as it works (the text nearest the day asked) in the text, both table headings and the README; the README hash in data-provenance.md is new. The text before lab C says that its 60 hours are fixed and repeat. No number changed.

## Closure (round 3)

24 December 2026, by the closure reviewer of rounds 1 and 2. **ACCEPT.** Read in the files; no new build.

- **Fifth way.** Line 166, the headings in lines 172 and 173, and README.md line 21 now say that the text nearest the day asked is believed, as `builds.py` does. A search of the page, the labs, the model, the programs and their two notes finds no sentence left that lets a count decide for it. Only the round 2 record above still quotes the old wording.
- **Conclusions about it.** They fit. On the four disputed questions (q05, q12, q22, q24) it names one answer and does not say that texts differ, as line 175 says of the first five ways. The totals 28 and 27 are unchanged.
- **Lab C.** Line 198, directly before the lab, says that the button goes through 60 fixed hours and then starts again. This agrees with `IkLabs.jsx` lines 50 and 75.
- **Hashes.** All 31 of the ledger proposal, all 24 in data-provenance.md and the 10 frozen files match. Among the program and data files only README.md and data-provenance.md changed since round 2.

Minor, open: three tables of about six screens each at 390/32. Not checked: the rendering of the changed paragraph and headings.
