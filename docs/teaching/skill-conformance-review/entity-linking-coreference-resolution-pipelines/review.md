# Entity Linking & Coreference Resolution Pipelines

## Author record

**Files**

- Lesson: `src/learn/data/topics/entity-linking.jsx`
- Drawings, labs, styles: `src/learn/components/lesson-labs/entity-linking-reading-flow/`. Lab model: `src/learn/data/entity-linking-model.js`. Measured lab data: `src/learn/data/entity-linking-results.js`, written by `make_results.py`.
- Programs, texts, saved scores and answers, README, data note: `public/learn-code/entity-linking/`
- Design, answers to the design review, frozen plan, results: `research.md`. Raw outputs and hashes: `evidence/`.

**Order of the experiment**

Texts and checks, hashes, plan with a text for each outcome, practice texts, hashes, test part once. No text, setting or program was changed after the test run. One statement in the plan was written before its check had been run (second reading of the answers); it is corrected and explained in `research.md`, section 16. The check then agreed with it.

**Checks run**

- `check_numbers.py`: both shown outputs equal the saved ones; the table by kind, the NIL figures, both sets of repairs, all lab totals and all eight rows of the score table recomputed.
- `check_scores.mjs`: the page's scores equal the Python scores on all 4,140 groupings of the eight mentions and 400 random pairs with missing and invented mentions; all 4,140 can be reached in the lab.
- `cluster_scores.py` tests itself on the published example of Pradhan and colleagues and on 500 random pairings.
- `check_layout.mjs`: 390, 768 and 1280 px, 16 px and real 32 px font; then the labs' settings.
- `check_page.mjs`: rendered equations, headings, links, wording.
- All drawings and labs were looked at.

**Limits**

- One language model wrote the entries, the texts, the answers and the second reading. Totals describe its mixture of names.
- 46 test texts from 18 families: differences under about 8 points are not settled.
- The measured grouping covers names only. Pronouns and descriptions are done by hand.
- The finder found every name, so the first step had little to lose here.
- Not opened: Bagga and Baldwin 1998. GENRE: abstract only.

## After LESSON READY (coordinator, 24 December 2026)

Section 1, line 41: one sentence added on the page: the same model did the second reading of the answers, no person did.

## Closure (round 1)

Independent closure reviewer, 24 December 2026. No lesson file edited. Fresh build of the sources in the ledger proposal (all 24 hashes match). **Verdict: NOT ACCEPTED. Seven blocking defects. All can be repaired without a new model run; the first would be better repaired with new texts.**

Line numbers without a file name are in `src/learn/data/topics/entity-linking.jsx`.

### Blocking

1. **"No entry" can be read off the form of the name, and the floor beside the scores is too weak (lines 71-73, 83-84, 126).** In both parts, no unlisted person is ever called by a name that the table holds. Every unlisted name is a full "first name + surname" that the table lacks; the only listed names it lacks are the 11 altered forms. So this rule reads no text at all: look the name up in the table; take the commonest entry; found nothing, answer "no entry".

   | Test part, 193 names | Right | "No entry": said / right of 73 |
   | --- | --- | --- |
   | commonest entry (the page's floor) | 123 | 54 / 52 |
   | **table only, commonest, else none** | **137** | **84 / 73** (precision 87%, recall 100%) |
   | shared words | 136 | 92 / 60 |
   | reading together | 147 | 88 / 69 (78%, 95%) |

   The page's NIL result is below this rule, and reading together leads it by 10 names (-0.5 to 11.1 by texts, 0.0 to 10.2 by families). More: with a list from the table only, and window, weight and cut-off chosen on the practice texts as for the others, every way does better than the page's best single-name result, and the chosen cut-off is always minus infinity, that is, none at all. Practice / test: shared words 60 / 159, two vectors 59 / 158, reading together 60 / 162 (page: 58 / 147 at best). So on these texts the need for a cut-off comes from the spelling fallback, which offers Orla for "Ned Tasker". The page tells the reader neither.
   *Fix, least:* add the table-only rule as a column or row in the table at line 71 and beside 78% / 95%; say in section 4 that no bare surname in these texts means an unlisted person, that 53 of the 73 have an empty or useless list, and that a real archive will contain "Tasker" for Ned; say that refusing names the table lacks does better here, at the price of the 11 altered forms. Mark numbers computed now as looked at after the test. *Better:* new texts in which a bare listed surname means an unlisted person, scored once with everything fixed beforehand.
2. **The two sides of 147 against 136 read different texts, and the saved scores already settle what the page calls untested (lines 71-75).** Shared words got the whole report, both networks one sentence. The clue of the kind "another entry in the text" stands in another sentence for 12 of the 16 names, so the row 15 / 9 / 5 compares windows, not methods. From `text_scores.json`, each window with its own weight and cut-off from the practice texts:

   | Way | Text | Practice /70 | Test /193 | Clue from another entry /16 | Full name earlier /14 | Namesake, no entry /20 |
   | --- | --- | --- | --- | --- | --- | --- |
   | shared words | sentence | 49 | 126 | 6 | 1 | 5 |
   | shared words | report | 53 | 136 | 15 | 9 | 8 |
   | two vectors | sentence | 54 | 147 | 9 | 2 | 11 |
   | two vectors | report | 54 | 142 | 13 | 10 | 8 |
   | reading together | sentence | 58 | 147 | 5 | 4 | 16 |
   | reading together | report | 52 | 148 | **16** | 11 | 0 |

   With the same text, reading together leads shared words by 12 names on the report (1.6 to 10.8 by texts, 3.8 to 8.5 by families) and by 21 on the sentence (5.7 to 16.1). The planned comparison and its interval stand, but "with more clues from other names, shared words could have come out ahead" and "pay for a network if it wins on those [kinds]" teach the wrong lesson: the reader will take shared words for clues in other sentences, where reading together with the whole report gets all 16.
   *Fix:* add these rows (or the three informative ones), labelled as computed after the test from saved scores; replace line 73's "We did not test this" and the two sentences quoted; state the trade: the whole report brings the clues and loses every refusal.
3. **The page prints an interval that contradicts its conclusion and does not explain it (line 74 and the output under it).** The prose gives only -1.6 to 13.2 and says "this test finds no difference". The output on the same page shows "over families: 0.5 to 11.7", which leaves out 0. The rule "conclude from the wider one" stands only in `research.md`. (Recomputed: -1.5 to 13.0 and 0.5 to 11.8.)
   *Fix:* say what drawing families again means (texts about one family share entries), that the two disagree here, and that the wider one was chosen as the judge before the test. Replace "finds no difference between the two" with, for example, "reading together was ahead, but this test cannot settle whether that would hold; it does not show that the two are equal".
4. **Section 5 says something else than the lab before it (lines 114, 117; `GroupFigure`).** "With so little to go on, commonness decides, and the captain becomes the engineer Orrin", and the drawing sends "Tasker" to Orrin. The page's chooser gives Orla 0.536 and Orrin 0.528. A reader who pressed "noon" has just read "Link: Orla Tasker. That is right."
   *Fix:* "the two have almost the same score; our chooser gets Orla by 0.008, which is luck; by commonness alone it would be Orrin", and name commonness in the drawing's first panel.
5. **The first row of the table at line 161 is not the grouping rule.** `link_document.py` also merges groups that received the same entry. The rule alone, on the names found by the program, gets MUC 0.906, B-cubed 0.969, CEAF-m 0.943, CEAF-e 0.934. The page's 0.930, 0.973, 0.959, 0.952 belong to rule plus linking. The page never says that this merging is done, and concludes "The rule does well".
   *Fix:* label it "grouping rule, then groups with the same entry joined", add the row for the rule alone, and use it to show that linking helps grouping (promised in section 1).
6. **A finding of Bast and colleagues is turned round (line 259).** The page: many answers of "no entry" that were counted as wrong were right. The paper (ReFinED, first paragraph on recognition, and REL): the systems *linked* names for which the key said NIL, and in many of these cases the *link* was right, because the key was incomplete or out of date. It concerns the AIDA-CoNLL data.
   *Fix:* "that many links counted as wrong, because the key said 'no entry', were right". Correct the claim ledger in `research.md` too.
7. **Lab "Which score notices which mistake?", 390 px with a 32 px font (`ElLabs.jsx` lines 48-55).** Pressing a mention changes the line "Move ... to" and its buttons. In "everyone alone" that line is 1,153 px below the first mention (limit 844); at 768/32 it is 941 px. The author's measurement left the mention buttons out.
   *Fix:* smaller, tighter mention buttons and clusters side by side at large text, or the "Move" line above the clusters. Measure the mention buttons in every start.

### Minor

1. Line 123: "One wrong join has spoiled three sentences". Two are lost to Orla; Ned's own is still right.
2. Line 183: 105 to 103 right links is two texts, t26 and t39. The page tells one as if it were all. Say "two texts; here is one".
3. Line 180: the finder "found all 193", but 18 have the wrong type and two extra "The" were marked. Types feed the grouping, so say it here; it also explains line 183.
4. Line 126: the name lost in the tide text is "Sol Ivermoor", who is sent to the university; the last "Ivermoor" was wrong before as well.
5. Line 254: 57.6% covers only names in a group in which another name has the right entry on its list. Without this the figure looks general.
6. Line 71, kinds: the wrong-entry word stands in another sentence for 10 of 13 names, and for two (t03, t44) it is only a related form (orchid/orchids, anchor/anchors). The networks never saw it. Say so in one clause with defect 2.
7. "key" is used at line 259 and in the lab ("not a name of the key") without an explanation.
8. The move lab shows a mention's right cluster by border hue only. A letter or number would carry it too.
9. `WeightFigure`: the white frame of the leader is not explained.
10. Line 258, Zhu: the drop is reported on one data set (AIDA). Add it.
11. `WeightFigure` (`ElFigures.jsx` line 36): at its full width (1280/16) the bar for -0.4 is about 5 units wider than the 40 units left of the axis, so it runs outside the drawing's frame. It is still fully visible, because overflow is shown. Make `x0` 46 or more.
12. Syntactic Parsing still calls this lesson "(planned)" in two places; for the coordinator.

### Checked and sound

- **Answer key.** All 193 test names read in their texts against the archive, before opening any model's answer. The key stands beside each name in the file, so this was not a blind reading. No disagreement; every NIL is right. Least certain, all still fairer than any alternative: t06 "The keeper of Bexhollow" (club or village), t26 last "Ivermoor" (Lucian or Sol), t45 "Ivermoor still has it" (university or city). If all three were dropped, no conclusion would change.
- **Numbers, with my own code:** all counts by kind; 147, 136, 123; 19 / 11 / 16 texts; NIL figures; 158 against 147, 13 rescued, 2 lost; all 16 combinations of right answers, text by text; first gains 0.005, 0.025, 0.014, 0.158 (sum 0.202) and last 0.000, 0.008, 0.053, 0.186 (sum 0.247) against 0.225; the pairwise draws; 17 / 11 / 3 mistakes. The page explains why the two sums differ, first with the small chain.
- **0.933 to 0.924** checked in both texts: wrong types had kept a lone surname out of the stranger's group.
- **Scores:** MUC, B-cubed and both CEAFs written from the definitions with exact fractions: Pradhan's example, all eight rows, every hand value.
- **Programs:** `choose_entry.py` and `link_document.py` rerun: outputs and answer files identical. Rendered outputs equal the files, line breaks included.
- **Practice:** all eight solved; answers right; no tie that gives a second answer; no answer given away in a heading, check, lab or output. All can be done from sections 1 to 7 without the branch.
- **Position and length:** the right entry of short names is 20, 16, 16 and 13 times first to fourth by links; description length does not give it away.
- **Order of work:** programs and texts have the same hashes at the freeze, before the test and now. That raw test scores existed earlier is in `research.md`; nothing was chosen from them, so the page need not say it. The reader is told that one model wrote and reread everything.
- **Sources opened in full text:** Bast, Zaporojets, Hachey, BLINK, LELA, the study without candidate lists, BookCoref, Zhu, Pradhan (which credits B-cubed to Bagga and Baldwin). Figures agree apart from defect 6 and minors 5 and 10. GENRE: title constraint confirmed in the paper. Supreme Court No. 20-297: names only, the list, 8,185, 1,853 and the holding are borne out; neutral; no person named.
- **Labs, own rules:** list lab all 1,616 states at 1280/16 and 176 at the other two sizes; repair lab all 24 states at three sizes; move lab 244 and 144 states. Readouts right; every value inside its scale. At 390/32 every other control is at most 687 px from what it changes ("Start from" to the clusters). "Cut-off" to the sentence (796) and "Put right answers in for" to the sentence (1,016) are larger, but those sentences do not change.
- **Rendering:** every drawing and table looked at in 390/32 and 1280/16; no page overflow, also with all solutions open; no console error; no green.
- **Route and overlap:** the shorter route reads alone. Borders with Syntactic Parsing, Question Answering, Relation Extraction and Information Extraction hold; terms agree with nlpcv-terms.md.

### Not checked

- The name finder and the scoring program were not rerun. I tried to rerun a sample of the network scores and of `with_libraries.py`; the job ended in the queue without a result. The scores in `text_scores.json` are therefore taken as given.
- The answer key was read by a language model, not by a person.
- Luo, Vilain, Moosavi and Strube, and chapter 24 were not reopened.
- `npm run check:content`, the repository check and the site build were not run.

Evidence: scratchpad/closure/entrev (calc.py, floor.py, fl2.py, chain.py, br.cjs, l*.out, sheets).

## Corrections (after closure round 1, 24 December 2026)

By the author. Line numbers have changed; sections are named instead.

### Blocking

1. **"No entry" readable from the name.** Both repairs. (a) The look-up rule is a column of the first test's table and stands beside 78% / 95% (87% / 100%). Section 3 names the flaw; section 4 tells what the spelling step does and what the lists from the table alone give (155 and 162), marked as tried after the test. (b) A second test: 24 texts, 104 names, 30 strangers with a listed name. Guide and quotas by the author, texts and key by a separate run, linked blind by a third; 104 of 104 agree. Plan, settings and programs were hashed first (`evidence/freeze-second.txt`, research sections 18 to 20), then scored once. Look-up rule 38, reading together (sentence) 64: +26, 16.8 to 34.4. An extra check for words of age, planned before the texts were opened, is on the page (49).
2. **Same text.** Every way is scored on sentence and report in both tests. The two sentences quoted and "We did not test this" are gone. The page tells the trade, and that the tests disagree on the report (+12 and -12).
3. **Intervals.** Both kinds explained, the judge named, the first comparison worded as "ahead there, but that test cannot settle it".
4. **Orla by 0.008.** Said to be luck; commonness named in the drawing's first panel.
5. **Groups table.** Row for the rule alone (0.906, 0.969, 0.943, 0.934); the former first row renamed; the joining explained as linking that helps grouping.
6. **Bast and colleagues.** Put right on the page and in the claim ledger.
7. **Move lab.** Smaller mention buttons, clusters side by side. `check_layout.mjs` now measures every mention button to the "Move" line in every state.

### Minor

1 to 11 done as listed. 6: in section 3, among the prices of reading one sentence. 7: "key" explained in section 8 and gone from the lab. 8: a sign (circle, triangle, square) on every mention button. 12 is for the coordinator.

Also: left padding for lists; one more check question in section 4; grouping in the second test (63 against 64; two of six groups mix two people) in section 5; opening, summary and practice 8 agree with the new message.
Checked on a new build: no problem at 390/32, 390/16, 768/32, 1280/16 (and 768/16, 1280/32); 198 lab states at each of the four sizes; largest distance from a mention button to the "Move" line 676 px at 390/32 and 481 px at 768/32; no overflow with all solutions open; the four rendered outputs equal their files; `check_numbers.py`, `check_scores.mjs` and `check:content` pass. The row for the grouping rule alone was computed again with `cluster_scores.py`. The two last wording changes came after the lab sweep; layout was run again after them, the sweep was not.

`check:repository` stops at a cache folder of another topic (`public/learn-code/early-fusion/__pycache__`); it did not reach the files after that one.

Not checked: the key of the second test by a person; the first-test network scores by a second run.


**Coordinator, 24 December:** dropped "(planned)" after Information Extraction & Knowledge Graphs, which is finished. Nothing else changed.

## Closure (round 2)

Same reviewer, 24 December 2026. No lesson file edited. New build after the coordinator's last change ("(planned)" gone after Information Extraction & Knowledge Graphs); all 33 ledger hashes match. **Verdict: NOT ACCEPTED. Six of the seven blockers of round 1 are repaired; the seventh only in part. The second test is sound, but the page reads more out of it than it holds. Four blocking defects, all wording or layout; no new test and no model run is needed.**

Line numbers are in `src/learn/data/topics/entity-linking.jsx`.

### Blocking

1. **The floor of the second test is still not the simplest one (lines 70, 78-79, 86, 96-98).** 45 of the 104 names have no entry. Answering "no entry" to every name therefore gets **45**, seven more than the look-up rule (38) that the page presents as what one gets "without a word of the text". Two rows of the page's own table, the look-up rule (38) and reading together with the report (41), are below it, and two vectors with the report (46) is one name above. Section 8 tells the reader to make exactly this comparison (LELA against always "unknown").
   Other rules without a model: linking only exact titles 48; the page's age-word rule 49; the look-up rule with the spelling step that reading together also has 41, and with age words too **54**. Against this last one the lead is 10 names, -1.0 to 20.6 points: not settled. So "the lead does not hang on this hint" (line 86) holds for the plain look-up rule only. (Best rule found: exact titles and spellings, everything else "none", age words "none": 61. I put it together after seeing the texts, so it is no fair rival, but it shows how the total is made up.) The lead over always "none" is 19 names, 7.1 to 29.1.
   *Fix:* a row "always no entry: 73 / 45" in the table at line 78 and one sentence; at line 86 add the 54 and the interval, marked as computed after the test, and limit the last sentence.
2. **The page does not say that the 38 was fixed by the instructions (lines 76-81).** The guide orders 30 strangers with a listed name, 12 forms that the table lacks, and short names spread evenly over entries 1 to 4, which makes 24 of 32 not the commonest. The rule must miss all of these: 104 - 30 - 12 - 24 = **38**, before a text is written. The page says "falls from 137 to 38" as if this were found, then asks "Would that hold with other texts?" and answers with an interval. The redrawing covers only texts written to the same quotas. It also does not say that these are the 18 families, and so the entries, of the first test; only `data-provenance.md` does.
   *Fix:* say that the numbers of each kind were set by the author, that the rule had to fail on 66 names by design, that the size of the lead holds only for this mixture, and that a real archive may lie anywhere between the two tests. Ask "with other texts written to the same instructions?". Name the shared 18 families.
3. **Section 5 draws a lesson that the second test does not show (line 180).** "The second test shows the danger more clearly ... two of them mix two people ... Grouping rescued 2 names and lost 3." Neither mixed group changed a right answer: Maud, Arkwell, Vera and Hollinrake come out right or wrong exactly as when alone (Arkwell: none, then Maud's entry; Hollinrake: hol3, then hol2; both wrong each time). The groups rescued one name (Ivo Thornquay) and lost one (Larkspire, line f24, where the group itself is right). The other three changes (f13 Dewi Gristwood, f18 Arkwell, f20 Pellworth) are names in no group; they changed because the cut-off was chosen again (0.31 to 0.21). With one and the same cut-off, 0.31, grouping gives 64 against 64.
   *Fix:* say this. The rule does mix two people in two of six groups, which is a danger, but here it cost nothing, since those names were wrong already. Keep "settles nothing".
4. **Move lab, 390 px with a 32 px font (blocker 7 of round 1, in part).** Mention buttons to the "Move" line and all its buttons: at most 522 px by my measure, repaired. But "everyone alone" changes the clusters above it, and mention 1 then lies **895 px** above the button (limit 844). The nearest cluster is 687 px away, so most of the change is in view, but the rule asks for all of it. At 768/32 no distance is above 642.
   *Fix:* put "Start from" above the "Move" line or above the clusters, or let its four buttons stand two in a row at large text. Then measure every "Start from" button to every mention.

### Correction to round 1

My 1,153 px for the "Move" line was too high: the script took the farthest label, which was "Start from". The true distance was about 900 to 1,030 px, still over the limit, so the defect stood, but the number was wrong.

### Minor

1. Line 78: the first-test rows for the other text width were computed after that test. Say so in one clause.
2. Line 382: Relation Extraction & Open Information Extraction is called "(planned)", but it is in `lesson-manifest.json` and has a topic file. It has no closure record yet. For the coordinator, when it is accepted.
3. Move lab at 390/32: after "undefined" the comma stands alone on a line.
4. `README.md` names only the first test in "Use `test` once"; the same holds for `second`.

### Checked and sound

- **Round 1:** blockers 1 (apart from defects 1 and 2 above), 2, 3, 4, 5 and 6, and minors 1 to 11, on the built page. The look-up rule, the same-text rows, both intervals with the judge, Orla's 0.008, the row for the rule alone and the Bast sentence are right.
- **Second test, order of work:** the three hashed versions of `research.md` are still exact beginnings of the present file (lines 1-307, 1-311, 1-324), so plan and settings were not changed. Programs, practice texts and settings (08:06) come before the texts (08:13), the blind answers (08:14), the key's hash (08:15) and the only scoring (10:01-10:02). Every other hash matches.
- **The key:** all 24 texts and all 104 names read against the archive. I would give no other answer, the six contestable names included, so there is no second reading to compute. The key was in sight; I am a language model too.
- **The table, with my own code from saved answers:** every total and every kind; "no entry" 40 said, 27 right (68%, 60%); 15 of 30 strangers refused; 13 listed names refused, 8 of them "far". Whole texts and whole families are resampled, not names: +26 (16.7 to 34.0; 17.0 to 34.4), +14 (4.9 to 22.2), -12 (-18.3 to -4.9), -23 (-30.5 to -14.1), grouped -1 (-5.0 to 3.3). `compare_ways.py` in all three modes and `age_words.py` give the saved files again.
- **Other simple rules:** last, second or third entry on the list 38 each; longest title 36; longest description 41; "who" or "aged" after the name means none 47. Short names mean entries 1 to 4 eight times each, so position gives nothing away.
- **Wording:** "ahead", "cannot settle", "does not show that the two are equal" follow from the intervals. The disagreement on the report is told without a general rule and without an untested cause. Author, writer and reader as one kind of model: said.
- **Practice:** 3, 4, 7 and 8 and the new check in section 4 solved again; nothing given away.
- **Page:** labs sampled again after the last change, no wrong readout (390/32 and 768/32: list 176, move 144, repair all 24 states). Every drawing and table looked at in 390/32 and 1280/16. No green; signs beside the hues; list markers whole at 390/16 and 390/32; the route line and the opening story stand outside closed panels (the line about the labs is in the site's closed guide panel, as in other lessons). The four outputs equal their files. No overflow, no console error.

### Not checked

The network scores of either test were not computed again. No person has read either key. `check:content`, the repository check and the site build were not run; the author reports that the repository check stops at a cache folder of another topic.

Evidence: scratchpad/closure/entrev (second.py, run2/grp.py, br3.cjs, st.cjs, g*.out, h*.out, sheets).

## Corrections (after closure round 2)

By the author, 24 December 2026. No new test, no model run.

1. **Simplest floor.** Row "always no entry" (73 / 45) in the table of both tests. Section 3 gives the combined rule (look-up, spelling, words for age), marked as made after the test: 53, lead 11 names, -0.8 to 21.9, not settled; and the lead over always "no entry", 19 names, 7.1 to 28.8. The reviewer's 54 comes from their own way of comparing spellings; the page uses the lesson's spelling step, so that `simple_rules.py` gives the printed number. "Does not hang on this hint" and "beats" now name the plain look-up rule. The advice says to beat the best simple rule. Followed through in sections 1, 4 (text and check) and 8, practice 8 and the summary.
2. **The 38 was set by the instructions.** Said with the sum 104 - 30 - 12 - 24 = 38, and with the lesson from it: the mixture of a test decides what a simple rule can score. The interval is for texts written to the same instructions. The shared 18 families and entries are named.
3. **Grouping in the second test.** Recomputed: with one cut-off 64 against 64; the groups rescued one name and lost one; three changes come from the cut-off. The page calls the mixing a danger that cost nothing here.
4. **Move lab.** Its controls have the size of the mention buttons. Longest distance over 230 states at 390/32: "Start from" to any mention 618 px, any mention to the "Move" line 420, "Start from" to the "Move" line 288. At 768/32: 524, 410, 216. All pairs are measured in `check_layout.mjs`, the starting positions included.

Minor: 1 said in a clause under the table; 3 the comma stays with its value; 4 README names `second`. 2 is for the coordinator.

Checked after the last change: new build; six sizes without a problem; 230 lab states at each of 390/32, 390/16, 768/32 and 1280/16; no overflow with solutions open; the four outputs equal their files; `check_numbers.py` and `check:content` pass.

Not checked: either key by a person; the network scores a second time.

## Closure (round 3)

Same reviewer, 24 December 2026, narrow recheck on a new build; all 34 ledger hashes match, and the programs, texts and settings are still those of the freeze. No lesson file edited. **Verdict: ACCEPT.** The four blocking defects of round 2 are repaired. No blocking defect remains.

### The four defects

1. **Simplest floor: repaired.** Row "always no entry", 73 / 45. The combined rule recomputed with my own code and the lesson's way of cutting spellings (a space at both ends): 53, lead 11 names. My intervals are -0.9 to 21.7 (texts) and 0.0 to 22.0 (families), the page has -0.8 to 21.9; the lower end lies on a step near 0, so it moves with the draw, and both are "not settled". My 54 came from cutting without the spaces ("Ivermoor Uni" then goes to the university, not the city). `simple_rules.py` gives its saved output again. Marked "after the test" on the page, in the program and in the README. The lead over always "no entry": 19 names, 7.1 to 28.8 (mine 7.1 to 29.1).
2. **The mixture: repaired.** The sum 104 - 30 - 12 - 24 = 38 can be followed: each number is named before it is subtracted, and the page says that this was set before the texts and is no discovery. The interval is for texts "written to the same instructions". The shared 18 families and entries are named. I read the opening, sections 1 to 8, captions, checks, practice 8 and the readiness text: no sentence claims a lead over simple rules in general.
3. **Grouping in the second test: repaired.** 63 and 64, 64 and 64 with one cut-off, one name rescued and one lost by the groups, three changes from the cut-off, the two mixed groups without cost: all as I found.
4. **Move lab: repaired.** At 390/32, over 144 states: "Start from" to any mention at most 534 px, to the "Move" line and its buttons 214, any mention to the "Move" line and its buttons 336 (the author, over 230 states: 618, 288, 420). Limit 844. At 390/16 at most 416, at 1280/16 at most 180.

The minors of round 2 are done; "(planned)" after Relation Extraction is the coordinator's.

### Checked

344 lab states at each of 390/32, 390/16 and 1280/16 with my own rules: no wrong readout. All six tables show all their rows (4, 10, 8, 10, 8, 5) at both sizes. Changed passages, tables and the move lab looked at in 390/32 and 1280/16 (the LELA paragraph only in 390/32). No page overflow with solutions open, no console error, no green. The four outputs equal their files.

### Minor, optional

The guide allowed each count to differ by 1, so "settled before a single text was written" is exact for the plan and nearly so for the texts. No change needed.

### Not checked

768 px was not repeated. The network scores were not computed again, and no person has read either key. `check:content`, the repository check and the site build were not run by me.

Evidence: scratchpad/closure/entrev (third.py, br4.cjs, ps.cjs, r3-*.out, pp*.png).
