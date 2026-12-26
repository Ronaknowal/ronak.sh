# SSL Pretext Tasks & Historical Methods (Jigsaw, Rotation, Colorization)

## Author record

26 December 2026. Design, sources, answers to the design review, the frozen plan and the results against it: `research.md`.

### What was built

- Page: `src/learn/data/topics/ssl-pretext.jsx`
- Drawings and labs: `src/learn/components/lesson-labs/ssl-pretext-reading-flow/`
- Lab model, stored network answers and results: `src/learn/data/ssl-pretext-model.js`, `ssl-pretext-data.js` (written by `make_page_data.py`), `ssl-pretext-results.js` (written by `make_results.py`)
- Programs and output: `public/learn-code/ssl-pretext/`. `ssl_eval.py` and its test are the shared ruler, byte for byte (sha256 57a18bcb...d4c7a4 and 0f729d3a...455ede)

### Experiments on the page

| Experiment | Runs | What was known before |
|---|---|---|
| Hand-worked numbers, lens, paint average | exact (`by_hand.py`) | Nothing to choose |
| Turning exam, nine boxes | ten seeds each (1000 to 1009) | Three questions with thresholds frozen in research.md; step size from seeds 200 to 202 |
| Votes and alone | the same trainings, 1,000 prints each | The same plan |
| Exam about the last digit | ten seeds | One more point in the plot |
| Paint from grey, three strengths of custom | ten seeds each | Question (c) of the plan |
| Labels alone | ten seeds, two draws of labels each | Settings from seeds 200 to 202 |
| Seam rule | 4,000 prints | Nothing to choose |
| Loader and fields (practices 4 and 5) | two and three trainings | Examples, no intervals |

All three questions fixed beforehand came out as hoped. One expectation written beside them was wrong: the kind score of the networks trained as scanned does not go on rising after step 100, it falls a little. The page follows the result.

### Changed after a result was seen

- Before any final seed: the paint exam got its own, smaller step size, because the common one made it learn its prints by heart. Said on the page.
- After the first final scores of the rival "labels alone": a second, wider search on the seeds for choosing, because the first had chosen values at the edge of the grid.
- `fields.py` had two cues that were not meant to be there. The score of 0.27 to 0.43 with nothing left gave them away. Both removed, program run again.
- The prints shown in the drawings and labs were chosen by hand from the first new prints; the two lab networks are the first of the ten (seed 1000). The page says that they were chosen.

### Checks

- `test_ssl_pretext.py` (12 tests) and `test_ssl_eval.py` pass; the ruler has the final checksums.
- `check_claims.py`: 54 lab pictures, all 375 states of the first lab for both networks, 96 puzzles and 21 paint shares agree with separate Python; 35 sentences and table rows with our numbers agree with `results.json`. Hand-worked numbers, the printed outputs, the loader and the fields were compared by eye.
- Browser (`browser_check.cjs`): 390, 768 and 1280 px, root measured at 16 and 32 px, 69 lab states each: no sideways overflow, no label below 12 px, none overlapping, no page error. `late_and_far.cjs`: fonts 2.5 s late, no cut table. After the last text change only 390/32 and 1280/16 were run again. Two program boxes scroll inside themselves.
- Drawings looked at: all at 390 px, several at 1280 px and at 32 px; five lab states far from the opening one.
- Lesson links looked up in `navigation.js`; `npm run check:content` passes.

### Limits

- Small drawn prints, one small network, one number of training steps. With both repairs the kind score was still rising at the last step.
- Why the paint exam without any custom still adds 0.08 is not known. The page says so.
- The brackets around the votes and "alone" means are lowest and highest, not intervals.
- Paper numbers were read in saved texts of the papers, and none was reproduced. External links were not opened from the built page.
- The proposal at the end of practice 5 was not trained, and the page says so.
- Card time about 57 minutes in all; most of it went into choosing settings.

## Closure (round 1, 26 December 2026, independent reviewer)

**NOT YET ACCEPTED: six blocking defects, all in wording, labels or stored files. No training has to be repeated.** The numbers, programs, labs, drawings and practices hold.

### Blocking

1. **The simple rival is missing where the lesson answers.** Edge directions beat the features of the repaired exam at 5, 20 and 100 labels (+0.333, +0.245, +0.125; the lowest interval end is 0.11). Section 4 says so for 20 labels only. The opening, the answer in section 9 and Readiness are silent, and section 9 ends "For sorting, take the second", which our own results contradict: 0.83 by hand against 0.59, and labels alone 0.92 against 0.79 with 100 labels. Section 6 shows no rival at all, although `results.json` has edges on the grey prints at 0.87 against 0.66 for the best paint exam, and the answer to design change 3 promises that row. Required: a half-sentence in the opening; in the answer "of the two networks, the second; but in this box edge directions sort better, and with 100 labels so does a network trained on labels alone"; the results at 5 and 100 labels in section 4; edges in the custom drawing or its text; one Readiness line.
2. **Section 3, reminder of Image Classification, is wrong.** It says that the same two tests expose a classifier "that reads a stamp instead of the bottle". There the swap test and "surface alone" expose a network that reads the *surface* under mugs and tumblers. The stamp is only added to all test pictures. Required: name the surface.
3. **Section 3 claims too much for all ten networks.** "The networks do read the date" and "They have two cheap ways through, use both" do not hold for seed 1003: date alone 0.284, date in the vote 0.254, guessing 0.25 (own prints: 0.29 and 0.29). Required: nine of ten (0.52 to 0.97), and one that hardly reads it. The answer in section 9 ("by the light, by the date, or by both") agrees with the tests.
4. **The comparison with labels alone does not say how it was made.** That rival got a second, wider search after its first final scores were known. This stands in research.md and partly in data-provenance.md, not on the page. The exam stopped at 1,000 steps while still rising; the rival had up to 4,800. Required: both facts beside the comparison, with the first-round means (0.211, 0.506, 0.911), and "after 1,000 steps". The conclusion survives: see the longer runs below.
5. **The paint drawing is labelled wrongly.** "usual paint: 0 of 10 / 5 of 10 / 9 of 10" (also in the screen-reader label). The usual paint really occurs in 2.5, 6.25 and 9.25 of 10, which is why the dotted best scores stand at 0.25, 0.625 and 0.925. Required: "custom kept: 0 of 10" and so on.
6. **"Its results file has every single training" is not true, and the scratchpad will be cleared.** Missing from the repository: the first final round of labels alone (`final/labels-only-first.json`); the step-size losses of the search (`tuning/tuning-0.003.json`, `tuning-0.01.json` and the logs `tuning/log*.txt`; only rounded means are in research.md); labels alone per draw (`final/labels-only.json`; the repository has means of two draws); the three single trainings behind each row of the fields table; the scores of the repaired loader (0.25, 0.26, and 0.26, 0.25 for saving first), which no shipped output prints. Required: store them, or narrow the sentence and name what is not there.

### Minor

- "The ruler sets features to 0" (section 4, short route): "ruler" is never introduced on this page. Say "the linear probe's program".
- One grey box on the date: no edge score was computed and no text says so. In the table its "Date alone" column means the box alone.
- Plain prints, date alone: 0.34 (0.26 to 0.47) although these networks never saw a date. A reader will ask; say that it is not explained.
- Screen-reader label of the grey drawing has the rows the wrong way round: grey is above, colour below.
- Steps drawing: the strokes from lowest to highest are mostly hidden under the marks, yet the note describes them. Marks drawing: the dots of E and G look the same and lie in one cloud.
- Tables from the puzzle paper: "One training each" is not stated there; "no spread given" is enough. Table 4 also has sets of 35 to 95 orders with detection 52.4 to 52.8, so between 35 and 100 orders detection is flat.
- "Colours that identify a photograph" as the cheap way of the 2014 exam: that paper reports that colour changes matter, not this cause. Name another source or soften it.
- "Mean average precision" is neither explained nor linked on the short route.
- Section 9 lists "file format" among the suspects: a nudge towards practice 4, not its answer.

### Points asked for

- Design review: points 1, 2 and 4 to 11 are on the page; point 3 only in part (blocking 1).
- The failed expectation is told as a result (the kind score ends a little lower), without a guessed cause. The gain of the paint exam with random paints is marked as untested. The changed step size of the paint exam is on the page.
- Loader and fields: "with this start", "with another" and "three trainings a row" stand where the numbers stand.
- S1, S6 and section 4 of the overview: no contradiction; the average of two answers is a short reminder with a new use. Image Classification: blocking 2.
- Story: one line from the box to the answer, which is plain and unmarked. The densest place is the end of section 4, with three comparisons in one list.

### Checked, with own code

- Every mean and paired 95% t interval in section 4 and 6 from `results.json`: agree. Kind scores recounted from the saved answers of all ten seeds for four boxes, three label counts: no mismatch.
- Votes and alone: own forward pass from the saved weights, own prints and own construction of the cues. As scanned (ten networks) votes 0.26, 0.90, 0.34; alone 0.27, 0.99, 0.71; the date wins in the same single network. Both repairs, light levelled and light 0.2 (four networks each) agree too.
- Longer training after both repairs, three own seeds, not on the page. Kind score at 1,000 and 5,000 steps: 20 labels 0.65, 0.60, 0.60 to 0.69, 0.62, 0.63; 100 labels 0.84, 0.82, 0.79 to 0.87, 0.83, 0.84. Still below 0.92 (labels alone) and 0.91 (edges).
- Best scores, softmax example, push, lens positions and repair, link of the custom: recomputed. All five practices solved: answers right.
- Reruns equal to the shown output: `by_hand.py`, `puzzle.py`, `loader.py`, `turns.py` (both boxes), `fields_solution.py`. Repaired loader 0.248 and 0.258; saved first 0.260 and 0.252. `test_ssl_pretext.py`: 12 tests pass.
- Papers: table 5 of the puzzle paper as a picture; its table 4, RotNet tables 1 and 2, Minderer figure 3, ALBERT table 5, Kolesnikov, Pathak, Zhang, Doersch in the saved texts. Numbers agree.
- Browser: 390, 768 and 1280 px at root 32 with fonts 2.5 s late, and 1280 px at root 16: no overflow, no cut table or equation, no page error. The author's checker at 390/32 and 768/32: 69 lab states each, no label fault, all control gaps under one window. All drawings looked at in these sizes. 45 states of the first lab, 16 of the second and 6 of the third read from the page: sentences agree with the state, shares with `puzzle.py` and with own arithmetic.
- Leaks: practice answers searched in body, outputs and screen-reader labels: none. Outside links opened by click from the page: all 13 lead to the named work; lesson links and files exist.
- All 32 hashes of the proposal agree; every source is older than the build start.

### Not checked

- The author's checker did not finish at 1280/16 (time limit); that size was checked with the reviewer's own script and by eye. The full 375 states of the first lab were not recomputed.
- The trainings on the graphics card and the search for labels alone were not repeated. Apart from table 5, papers were read as saved text, not as pictures.

One command (writing a browser script and running it in one call) was refused by the safety check. It deleted nothing; as the refusal allows, the script was written with the file tool and started plainly.

## Corrections (after closure round 1, author, 26 December 2026)

No point was contested. No training behind the tables was repeated.

### Blocking

1. **Simple rival.** Half a sentence in the opening. Section 4: a table with the exam, the untrained network, edge directions and labels alone at 5, 20 and 100 labels, and "Edge directions win at every number of labels". What the exam taught is now said within the box: better than untrained, and with few labels better than labels alone. Section 6: edge directions in the drawing, its label and one sentence (0.87). Section 9: of the two networks the second; but edge directions sort better, and with 100 labels so do labels alone. One line in Readiness.
2. **Image Classification.** Now: mugs and tumblers named by the surface they stand on, not by the handle.
3. **Date.** Nine of ten read it (0.52 to 0.96 alone), one hardly (0.28). "Loses only when the light contradicts it" is said of eight of the nine, because in the ninth the date wins.
4. **Labels alone.** The second search after the first ten results, those means, the 1,000 extra labelled prints and 4,800 against 1,000 steps stand beside the comparison. Separate check with our own program `longer.py`, seeds 300 to 302, exam to 5,000 steps, with labels alone and edge directions on the same boxes. Kind score with 100 labels: 0.788, 0.811, 0.781 to 0.831, 0.836, 0.801; labels alone 0.917, 0.921, 0.936; edges 0.911, 0.917, 0.917. Marked on the page as three boxes, one training each. It agrees with the reviewer's three seeds.
5. **Paint drawing.** "Custom kept: 0 / 5 / 9 of 10", also in the screen-reader label.
6. **Stored files.** `public/learn-code/ssl-pretext/final/` (scores of every seed and draw, labels alone after both searches, logs), `tuning/` (losses, settings tried, logs), `fields_singles.stdout.txt`, `loader_solution.py` with output, `longer.stdout.txt`; here `lab-networks.npz` (the two networks of the first lab). Four lines with a local folder name were cut from `tuning/log3.txt`; `data-provenance.md` says so. `check_claims.py`, `make_page_data.py` and `make_results.py` now need repository files only; the last two reproduced their files byte for byte. `check_claims.py` writes nothing and stops if `page.txt` is older than the page.

### Minor

"Ruler" avoided; "Date alone" of the grey box named, its missing edge score stated in `data-provenance.md`; 0.34 on plain prints marked as unexplained; label of the grey drawing put right; the range over steps is a shaded band; E, G and H have marks of their own; "one training each" removed from both puzzle tables, a row for the four sets of 35 to 95 orders added and the sentence changed; the 2014 exam no longer gets a cause; mean average precision explained and linked; "file format" removed from the suspects.

### Checked again

Both test files; checksums of the ruler; `check_claims.py` (41 sentences and table rows, all lab states as before); 390, 768 and 1280 px at root 16 and 32 px, 69 lab states each, and late fonts at three widths: no fault. The changed drawings were looked at. After that one paragraph in section 4 was moved and one word added to a drawing's note; then 390/32 and 1280/16 were run again.

### Not checked

Table 4 of the puzzle paper and the 2014 paper were read again through a web reader, not as pictures.

## Closure recheck (round 2, independent reviewer, 26 December 2026)

**Verdict: not accepted. One sentence blocks; everything else from round 1 is closed.** Build start 05:16:03; no source of this lesson is newer.

### Blocking

1. **Section 4, below the new table: "Edge directions win at every number of labels."** The table directly above says otherwise: with 100 labels edge directions have 0.91 and labels alone 0.92. From the ten stored pairs: edges minus labels alone +0.460 [0.450, 0.470] at 5, +0.331 [0.301, 0.361] at 20, but -0.005 [-0.011, +0.001] at 100, which is not settled. In the author's own `longer.py` labels alone are ahead at 100 in all three boxes. True is: edge directions beat the exam at every number of labels (+0.333, +0.245, +0.125; every interval above 0.10), and with 100 labels they and labels alone are level. Required: say that. No number, drawing or program has to change.

### Closed

- **Simple rival**: opening, table, section 6 (0.87), answer and Readiness agree with the raw scores, apart from the sentence above. The advice in section 9 is what the results say.
- **Section 3**: surface instead of stamp. The highest "date alone" is exactly 0.965, so 0.96 and my 0.97 are both roundings of it. The others: 0.284, then 0.521 to 0.9325. The date wins the vote in one network, so "eight of those nine" is right.
- **Labels alone**: second search, first means (0.211, 0.506, 0.911), extra labelled prints and 4,800 against 1,000 steps stand at the comparison. `longer.py` is marked as three new boxes, one training each; its page numbers equal its stored output.
- **Stored files**: means and 95% t intervals of sections 4 and 6 recomputed from `final/` alone; the three-training table from `fields_singles.stdout.txt`. All files in `final/` and `tuning/` equal the originals except `log3.txt`, as told. No local path or user name in the public folder, page or drawings. 583 KB in all; nothing is too large. `loader_solution.py` run again: same output. 12 tests pass. 61 hashes right, no public file without one.
- **Grey box without an edge score**: told in `data-provenance.md`. Enough, because the page prints no kind score of that box in a table beside edge scores and the drawing with diamonds leaves the box out.
- **Drawings**: 390, 768 and 1280 px, each at root 16 and 32, the last two at root 32 with fonts 3 s late: no sideways scroll, nothing cut, no console error. "Custom kept", band, squares, rings and diamonds, and the grey drawing's label are right.
- **Labs**: 45 states of lab 1, 16 of lab 2, 6 of lab 3 read again; labs 2 and 3 agree with the program output and the formula.
- **Papers**: table 4 agrees with the paper's text (35 to 95 orders: 90 to 94, 52.4 to 52.8). The 2014 row no longer names a cause.
- **Leaks**: page text before the solutions and all drawing labels: none.

### Not checked

`longer.py` was not run again (my own three seeds in round 1 agree with it). Table 4 was compared as extracted text, not as a picture. Practices, unchanged, were not solved again. Lab 1 was read, not computed again from the networks.

## Correction after round 2 (editor)
- Section 4: "Edge directions beat the exam at every number of labels. They also beat labels alone with 5 and with 20 labels; with 100 labels those two are about level." No number, drawing or program changed.

**Last point, checked in the source (no new build): closed. Verdict: ACCEPT.** Section 4 now says that edge directions beat the exam at every number of labels, beat labels alone with 5 and 20, and are about level with them at 100. The ten stored pairs say the same (edges minus exam +0.333, +0.245, +0.125; edges minus labels alone +0.460, +0.331, -0.005 [-0.011, +0.001]). It fits the table, section 6, section 9 and Readiness. All 61 hashes are right.
