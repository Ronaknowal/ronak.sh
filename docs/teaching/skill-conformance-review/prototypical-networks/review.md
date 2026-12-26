# Prototypical Networks

## Author record

26 December 2026. Design, sources, answers to the design review, own checks of its numbers and the frozen plan: `research.md`.

### What was built

- Page: `src/learn/data/topics/prototypes.jsx`
- Drawings and labs: `src/learn/components/lesson-labs/prototypes-reading-flow/`
- Lab model: `src/learn/data/prototypes-model.js`; `prototypes-results.js` and `prototypes-signs.js` are written by `make_results.py` and `make_signs.py` here
- Programs, output and runs: `public/learn-code/prototypes/`

### Experiments on the page

Worlds 1000 to 1009, test signs, scored once; settings from 1090 to 1092, validation signs. Points with 95% t intervals over ten worlds.

| Said beforehand | Outcome |
|---|---|
| F1: fitted minus average above +2 on stroke directions, below +1 on the map, 5 examples | +4.6 ± 0.8 and -1.6 ± 0.1: both hold |
| F1: with the tilt undone the average is not behind the classifier fitted on stroke directions | ahead by 3.0 ± 0.4 |
| F1: the map's lead over "tilt undone" shrinks with more examples | 4.9, 2.3, 1.0 at 2, 5, 10 |
| F2: told the forms minus one average above +5 at two forms, map | +12.4 ± 0.3 |
| F2: splitting costs under 2 at one form | 0.7 ± 0.2 |
| F3: pull minus average above +10 at one example, loss under 2 at ten, map | +21.9 ± 2.1 and 0.8 ± 0.2 |
| F4: one example with words minus one example above +1, map | +4.5 ± 0.5 |
| F4: at five examples "not settled" expected | **not so:** +0.23 ± 0.08 on the map, +0.43 ± 0.10 on stroke directions. Settled but tiny; the page says that we had expected none |

### Results that limit the story, and where the page says so

- On stroke directions the fitted classifier is the best rule for uneven examples too (91.4 against 90.1 for the pull, all signs equal): section 6.
- With questions in the shares of the examples, no repair helps on stroke directions: section 6.
- Fitting does not help on pixels although their spread along the line is large. We have no tested reason; the page only states it: section 4.
- Training gives the encoder's clouds more directions in use, not fewer (26 to 42 and 46), while the spread along the line halves: section 4.

### What changed after the design

- All 13 changes of the design review are in; `research.md` lists each with own numbers.
- "Split while it pays" asks again after each split. The reviewer's version split once and reached .64, .59, .59 at four forms; this one .74, .66, .68 in the tuning worlds.
- The encoders of "Episodic Training" were saved just before my remaining finals and are used for the table before and after training. The network that I had planned to train for that table became a short demonstration (`proto_net.py`).
- Finals have two thirds of the deals of the tuning worlds, and forms and uneven examples are scored in three descriptions, to stay within 25 minutes. World 1000 was run with all six; the extra entries were removed unseen so that all ten files hold the same.
- Nora's snippets are (9, 2), (8, 3), (7, 1), so that the average is not itself one of them, as the opening says.
- The lab "One snippet against ten" has 1,500 made-up pairs. With 400 its first bar showed 64% where 40,000 pairs give 56%.

### Checks

- `test_prototypes.py` (each rule against a slow or independent version, the loss of `proto_net.py` too), `test_glyphs.py`, `test_linear_map.py`: pass. Shared files compared by SHA-256.
- `check_claims.py`: labs against Python (900 random states, 40,000 simulated pairs), results file against the saved runs, settings against the tuning runs, code and output on the page against the files, no private paths. It writes nothing.
- `check_practice.py`: every number of the practice.
- Loader of `clouds.py` against the owner's loader: difference exactly 0 on 400 drawings.
- `check_page.mjs`: 390, 768 and 1280 px, each with a measured root of 16 and 32 px, opening state and 30 other lab states: no overflow, no label outside its drawing or on another, none under 12 px, no equation that scrolls, no KaTeX or console error, each lab from drawing to result within one window of 844 px. Drawings and opening labs were looked at at 390 px (roots 16 and 32) and 1280 px, tables and equations at 1280 px.
- `npm run check:content` passes. All topic links exist.

### Limits

- One made-up family of drawings; sizes of effects are not those of photographs. Ten worlds.
- Ridge regression is the only fitted classifier; its penalty was searched, its form was not. Logistic regression was not run here.
- The split price for pixels and stroke directions stands at the lower end of its list (1). On stroke directions it is used in the comparison of two sentences only for the soft vote and the fitted classifier, not for the split.
- "Directions in use" as the reason for the map's lead at few examples fits the pattern; it was not tested by an arm of its own. The page says so.
- Encoders: two ways of training, one training length (1,000 steps), described only.
- Numbers from papers are quoted, none was run again. Snell, Banerjee, Oreshkin, Allen, Mensink and the Proto-MAML passage were read as text; Ochal's Table 1 was read in the text and in the HTML version.

## Closure (round 1, 26 December 2026, independent closure reviewer)

**Verdict: not yet accepted. Six small defects, all in wording or one lab setting. No experiment has to be run again.**

### Required

1. **Section 4, "Training a network for this rule": "They were trained with class averages as above".** The two "Episodic Training" encoders in the table saw one example of each sign (three cards of 5 ways with 1 + 7 drawings; one card of 60 ways with 1 + 1). The "average" was that single drawing, so no averaging took place in training. Say so, with the form of the cards.
2. **Section 7: "312 yes-or-no attributes of birds".** Snell and colleagues, section 3.3, write "312-dimensional continuous attribute vectors". Drop "yes-or-no".
3. **"Deeper: square or cosine?": "one learned number".** Under Table 2 of the paper the scale of the scaled-cosine row was cross-validated on the validation set. Write "one number, chosen on validation classes". ("Cosine times a learned number" for our own encoders may stay.)
4. **Section 6 and its row in section 8: the gain of the pull belongs to uneven numbers of examples.** The page's +21.9 is computed rightly, but it does not say that a pull does nothing when every class has equally few examples. Own runs, linear map, 5 signs, average then pulled: one example each 88.6 and 88.6 (world 1000), 85.8 and 85.8 (world 1006); two each 94.3 and 94.4, 92.6 and 92.8. In the uneven exam signs with one example go 72.8 to 90.6 and 64.4 to 88.7. Add one sentence, and change the row to "Classes with fewer examples than the others ...". The reason in that row ("all distances to them are too long") holds only in comparison with the others.
5. **Section 5 leaves out where simple rules do as well or better.** (a) On stroke directions "split while it pays" is no better than the nearest example (+0.1 ± 0.2 at two forms, -0.1 ± 0.2 at four), and the soft vote leads the split by 1.4 to 1.9 points at one, two and four forms, all settled. On the linear map split and vote share the lead (vote minus split +0.4, -0.8, +0.4; the last not settled). Say that the vote is the more dependable of the two. (b) "The two rules that were told no number stay ahead" at four forms: the nearest example was told nothing either and is ahead of "always two" as well (69.5 against 61.5). (c) Allen and colleagues' table gives nearest neighbours 92.4% beside 65.6 and 92.0; print it.
6. **Lab "Two averages make one line", 390 px:** the dashed boundary runs through the label "↑ lightness" at Nora's average (5, 9), and with a 32 px root also at (5.5, 9). Move the label out of the plane or end the slider at 8. The other 151 settings at 390 px and all settings at 768 and 1280 px are free.

### Minor

- Club lab, opening state: Uma's snippet (5, 7) lies exactly on the club's average, so "1 of 3 of Uma's" is a cross on the club's own disc. Move that snippet.
- Provenance: say that world 1000 was first run with all six descriptions and that the extra entries were removed unseen; and that the split price stands at the low end of its list for pixels and stroke directions. Both stand only in this file and in research.md.
- "With one form, one average is enough" is true of the linear map. On stroke directions the fitted classifier (+3.5) and the vote (+1.0) are ahead, on raw pixels the vote (+4.8). Add "on the linear map".
- The fitted classifier in the uneven exam has no class weights. Say so beside the table; no sentence of the page rests on it.
- Practice 6 uses section 7, which the short route leaves out: mark it.
- Section 4 is the place where a reader may stop: six descriptions, two rules, two measures and a table of seven columns. The short route could allow the paragraphs on "directions in use" to be skipped.
- "It learns to scatter them where the scatter does little harm" describes what was measured in two kinds of training; "in these runs" would keep it an observation.

### Are the encoders the final ones of "Episodic Training"? Yes

- Every row of its `runs/final-tuned.jsonl` has the setting in its `settings.json`, chosen after the search was widened to 96 settings: 5 ways cosine, rate .012, decay .2, smoothing .1; 60 ways cosine, rate .012, decay .2, no smoothing; 1,000 steps; worlds 400 to 411. `episodic-results.js` holds the same scores.
- The saved files date from 01:09 and 01:10, after the settings were fixed (23:25). I scored eight of them again (5 and 60 ways, worlds 400, 403, 407, 411): the exact 5-way and 20-way 1-shot scores equal the final rows to one unit in the sixth decimal.
- Own program for the two measures, worlds 400 and 407: .1324 / 40.1, .1274 / 43.9, .1331 / 40.5, .1279 / 42.8, equal to `clouds.json`.
- Nothing has to be run again or marked, apart from point 1. If "Episodic Training" ever trains its tuned round again, `clouds.py`, `clouds.json`, `clouds.stdout.txt`, the results file and the sentence "Training halves the spread" must follow.

### Checked

- **By hand and in own code:** the identity, the Bregman version for KL, both recipe minima, cosine 1.151 at 9.5° and 1.414, w = 2c and b = -|c|², leads for one, two and three forms, the expected distance, the conditions of "best rule", all eight practices. No practice answer stands in the body, a program output or a lab state.
- **Result tables:** all means and 95% t intervals computed again from the ten raw files; the numbers quoted in the text agree.
- **Own program** (own deals, own rules; shared glyph, stroke and linear-map files) on worlds 1000 and 1006: fitted against average in four descriptions, tilt undone, all rules for forms, uneven examples. Same order everywhere, scores within the scatter of the deals. The +4.5 for words was recomputed from the raw counts only, not repeated.
- **Penalty at the edge at 2 examples:** marked on the page; no conclusion rests on that column.
- **Words:** what the descriptions leave out, that the describer never errs, and that some signs share a description are all told.
- **Sources seen as pictures:** Ochal Table 1 (64.37, 55.54), Snell Table 4 (97.4, 98.7, 98.8), Proto-MAML's weights and bias. As text: Snell 54.6, Oreshkin Table 2, Allen Table 3.
- **Design review:** all thirteen changes are on the page. **Borders** with "Matching Networks" (draft), "Episodic Training" and the few-shot lesson: no contradiction found.
- **Page:** 390, 768 and 1280 px, roots 16 and 32: no overflow, no scrolling table or equation, no label under 12 px, no console error. Line and label crossings over 153 settings of the line lab, 30 of the club lab and 30 of the uneven lab. Fonts delayed by 6 s at three sizes: tables settle, nothing overflows. Tables looked at at 390 px: readable as cards, every number named. Labs and drawings looked at at 390 (both roots), 768 (16) and 1280 (both).
- `check_claims.py`, `check_practice.py`, `test_prototypes.py`, `wool.py`: pass, output identical. 44 hashes of the ledger row match. Braces balanced. No source is newer than the build start. All topic links exist.

### Not checked

Mensink and Banerjee were not opened again. `proto_net.py` was not run. Pictures at 768 px with a 32 px root were checked by script only. The lab animations were not watched in motion (checked with reduced motion and by setting the controls).

## Corrections

26 December 2026, author, after closure round 1. Every point accepted; no final run was repeated and no measured number of the page changed.

### Required

1. **Encoders, section 4.** The page now gives the form of the training tests (three of 5 signs with 1 + 7 drawings, or one of 60 signs with 1 + 1, in every step) and says that in training every "average" was a single drawing. Also in the provenance.
2. **Birds, section 7.** "312 numbers for each species". Read again in the paper, section 3.3: continuous.
3. **Square or cosine.** "One number, chosen on validation classes". Read again under Table 2.
4. **What the pull repairs.** Section 6 recommends it for uneven numbers of examples and says that with one example for every class the answers stay almost the same. Row, answer in section 8, last sentence of section 5 and Readiness agree. Own check on tuning world 1090, validation signs, linear map: average then pulled 88.5 and 88.5 with one example of each sign, 93.8 and 93.9 with two, 96.9 and 96.8 with five; with one example 0.2% of the answers change.
5. **Simple rivals, section 5.** All three rules that were told no number beat "always two" at four forms, the nearest example with its number. New paragraph "Which one to take?": shared lead on the map; on stroke directions the vote leads the split by 1.4, 1.9 and 1.6 points, and with several forms the split is no better than the nearest example; the vote is the more dependable. Allen and colleagues' 92.4 for the nearest examples is printed (Table 3 read again). Carried into the answer and the closing table.
6. **Line lab.** The label "↑ lightness" stands above the plane, in the labs and in both drawings of the shop. Ranges unchanged.

7. **Added by the coordinator: "for these drawings no network is needed".** "Episodic Training" shows a trained 60-way encoder ahead of the linear map. The page now claims only what this lesson measured (the rule can work well without a network) and sends the reader there for what a trained encoder adds. No number is printed.

### Minor

- Club lab: Uma's snippets are (6.75, 6.4), (3.75, 6.4), (4.5, 5.2), average still (5, 6). None lies on the club's average, and none is crossed in the opening state.
- Provenance: world 1000's removed entries, the split price at the low end of its list, the highest penalty at 2 examples, no class weights.
- "On the linear map" added, with the note that on stroke directions the fitted classifier and the vote are ahead even with one form.
- A sentence beside the table of section 6: the fitted classifier has no class weights.
- Practice 6 carries "needs section 7".
- "Directions in use" moved, with its own small table, to a part marked "Deeper" at the end of section 4. The two tables on the short route lost that column.
- "In these runs the network did not learn to draw all pictures of a sign onto one point": an observation now.

### Checks after the corrections

- `check_page.mjs` at 390, 768 and 1280 px, roots 16 and 32: no overflow, no label outside or on another, every lab within one window, no console error. After the last change of Uma's snippets and of a few sentences: 390 (both roots), 768 (16) and 1280 (16).
- Lines against labels, own script, 153 settings of the line lab and 15 of the club lab at all six sizes: none touch (before the last change of Uma's snippets, which draw no line).
- Pictures looked at: the shop, the line lab at (5, 9) and the club lab.
- `test_prototypes.py`, `check_practice.py`, `check_claims.py` pass; `check_claims.py` leaves every file unchanged (hashes before and after). The shared programs were not touched.

## Closure recheck (round 2, 26 December 2026, same independent reviewer)

**ACCEPT.** The six blocking points of round 1 and the coordinator's added point are fixed. Read against a build started 04:18:39, after the last change of every source; all 44 hashes match.

- **Encoders, section 4.** The form of the training tests agrees with the program of "Episodic Training" (three of 5 signs with 1 + 7, or one of 60 with 1 + 1), so every training "average" was one drawing. "Directions in use" appears only in its own deeper part. The short route keeps one measure, spread along the line, and no later section uses the other.
- **Birds; square or cosine.** Both wordings agree with the papers as read in round 1.
- **Which rule to take, section 5.** Against the ten raw runs: on stroke directions the vote leads the split by 1.44 ± .33, 1.86 ± .21 and 1.65 ± .18 points; split minus nearest example is +.09 ± .21 (two forms) and -.13 ± .18 (four). On the map with four forms: nearest 69.5, always two 61.5. Allen 92.4 is right.
- **Pull.** Section 6, closing table, answer and Readiness all limit it to uneven numbers of examples; the opening promises nothing else. My own runs of round 1 with even numbers agree. The check on world 1090 is marked as a tuning world here and is not printed on the page.
- **Network sentence.** Agrees with "Episodic Training", where the wide test passes the linear map in every round.
- **Labs.** Own script, real root font 16 and 32 at 390, 768 and 1280 px: 153 settings of the line lab, 30 of the club lab, 30 of the uneven lab: no line through a label, no overflow, no label under 12 px, no console error. Pictures at the ends of the ranges looked at for 390 (both roots) and 1280 (16). Fonts delayed by 6 s at 390/16, 768/32 and 1280/16: clean in the opening state.
- **Club data.** My own count agrees at 139 of 142 settings; the other three are exact ties (see below). No practice uses the club, and no answer shows in the text or the screen-reader labels with solutions closed.
- `check_claims.py`, `check_practice.py`, `test_prototypes.py` and the comma check pass.

Minor, not needed for acceptance:

- Club lab, one average: at lightness 6.2, 7 and 8.6 some snippets are exactly as far from both averages, and the lab gives them to the club. At 7 the two averages coincide, and the readout says that 3 of 3 of Uma's snippets go wrong and none of the club's. "A tie", as in the line lab, would be truer.

Not checked: the club and line labs as pictures at 768 px and at 1280 px with root 32 (script only); lab settings other than the opening one with late fonts; the author's check on world 1090 was not repeated.

After acceptance (integrator): the club lab now counts snippets that are equally far from both averages as a tie, in the readout and the screen-reader label, instead of giving them to the club.
