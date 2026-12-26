# SSL Augmentations, Invariance & Representation Evaluation

## Author record

25 December 2026. Design, sources and the frozen plan: `research.md` (section 14: how each design-review point was settled; section 15: tuning and plan; section 16: results).

### What was built

- Page: `src/learn/data/topics/ssl-views.jsx`
- Drawings and labs: `src/learn/components/lesson-labs/ssl-views-reading-flow/`
- Lab model and results: `src/learn/data/ssl-views-model.js`, `src/learn/data/ssl-views-results.js` (written by `make_results.py` in this folder)
- Programs and output: `public/learn-code/ssl-views/`. `ssl_eval.py` and its test are the shared ruler, byte for byte (sha256 57a18bcb...d4c7a4)

### Experiments on the page

| Experiment | Runs | What was known before |
|---|---|---|
| Ring, piles, colour dial | exact | Nothing to choose |
| Dial at 0, 30, 60, 90, 120, 180 | ten tins (1000 to 1009), one training each | Three questions with thresholds frozen in research.md section 15; settings from tins 200 to 202 |
| Dial at 0 and 60, 2,400 steps | the same ten tins | Planned before opening them, because three tuning tins could not settle speed against invariance |
| Labels only, and views then tuned | the same tins, two draws of 8 labels a kind | Equal search of 20 settings on tins 200 to 202. The labels-only optimum lies at the edge of the grid; said on the page |
| Agreement only, two heads | the same ten tins | Tuning tins had shown the exact zero |
| Handwritten digits | ten trainings, 13 other writers | The design expected views to win with few labels; they did not, and the page says so |

Changed after a result was seen: the grid was widened once (tuning tins only), the case of 32 labels was dropped (tuning tins only: .95 to .99 everywhere), and the count of moving features of h was added after the final run, from the saved features, at the coordinator's request.

### Checks

- `test_ssl_eval.py` and `test_ssl_views.py` pass (networks side by side equal networks alone; the update rule equals torch; a dead ReLU passes no gradient; the saved answers give the printed scores).
- `check_claims.py`: every state of the merge and dial labs, and 16 coin-lab states, against separate Python; the main numbers of sections 7 to 9 against the saved results. Compared by eye with the printed output instead: the coin-toss numbers on real features, the z rows of the section 8 table, the digit differences and the numbers of sections 1 to 6.
- Browser (`browser_check.cjs`, `late_and_far.cjs`, `check_page.mjs`): 390, 768 and 1280 px, root measured at 16 and 32 px; fonts 2.5 s late at 16 px; 21 lab states for each setting; no overflow, cut table, overlapping label, KaTeX or page error. One practice program scrolls inside its own box.
- Drawings looked at: all at 390 px, most at 1280 px, and seven far lab states at 390 px.
- Lesson links compared with `navigation.js` by import.

### Limits

- Drawn buttons, one small encoder, one loss, one batch size. No claim about photographs or published models beyond the quoted papers.
- That colour as a shortcut keeps the encoder from the holes is called a likely reason. It was not tested apart.
- The call `trainings.py final` held the graphics card for 805 s, over the agreed 10 minutes. All calls together took about 30 minutes, over the agreed 20.
- The library names in section 5 (scikit-learn) are checked in `test_ssl_eval.py` for the probes only. The practice audit of keys (practice 5) was not carried out; its text gives expectations, not numbers.
- External links were not opened again after building.

## Closure (round 1, 25 December 2026, independent reviewer)

**NOT ACCEPTED: seven blocking defects, all small text changes. No retraining is needed.** Every number on the page that was checked agrees with the saved results.

### Blocking

1. **"Self-supervised learning" is never explained** (route or section 3). The words occur only in link titles, and "SSL" only in the lesson's and linked titles. This page opens the module. Fix: one plain definition where the encoder is first trained (learning from data without labels by a task made from the data itself, here "find the partner"), with "SSL" as its short form.
2. **Section 8, "all 32 features of h still change ... with about a third of their spread or more" is wrong.** One third is the ratio of the whole table's spread (0.138 / 0.427). Feature by feature, against the untrained encoder, under the leaky head the middle feature keeps 12% to 37% of its standard deviation, depending on the tin, and the weakest 2% to 19%. With the usual ReLU the weakest keeps 1% and 3% in two tins. Fix: speak of the spread of the whole table and quote 0.43, 0.18 and 0.14.
3. **Section 8, results table: the first heading is empty.** At 390 px with a 32 px font the rows become cards, and each begins ": spread of z". Fix: give the column a name, for example "Measured".
4. **Practice 5.** (a) The solution does not say that this audit was never carried out; add it beside "expect". (b) The hint does not work as written. `encoder.encode` stops with an error on 12 x 28 pictures, and `encoder.change` silently returns 16 x 16. "Enlarge the keys to 16 by 16" is impossible with 28 columns. The size is written out in several lines of `encoder.py`, and three colours are expected. Fix: give one route that was run once, for example three equal colour layers and a named reduction to 16 x 16 after checking that notches stay visible, or the exact lines to change.
5. **Section 7, colour as a shortcut.** "A likely reason" stands there, but not that it was not tested. Fix: say so in the same sentence. (One tin here supports it, see below; one tin is not a result for the page.)
6. **Section 9 breaks the ruler's two reporting rules** (dropped columns beside the scores, every seed shown). With 3,000 labels 3 of the 64 pixels are dropped, and 7 to 12 in the eight draws of 40 labels that were looked at; section 5 has taught the learner to look for this. Only means are printed. Fix: state the dropped counts for the rows, and show the ten trainings or at least their range (4 labels a digit, views moved: .767 to .801, untrained .681 to .745; 6 or 9: .948 to .994 against .849 to .977).
7. **The opening question has no complete answer in an unmarked ending.** Section 7 answers for the dial, and then pixels, the hand-made measurements and the labels-only network change the picture. The last lines only speak in general. Fix: two or three sentences at the end of section 10: one encoder can serve the operator and the dyer (dial 30 to 90), not also the coat owner at their best; on these buttons six hand measurements serve all three; what remains as a reason for views is that nobody has to know the rule beforehand, and that one encoder trained without labels can be asked several questions.

### Minor

- Section 7: on two of the three tuning tins the gap between dial 0 and 60 nearly closed at 2,400 steps (.064 and .004; `tune.stdout.txt`). The page reports only the ten final tins, where it did not. One clause would be fairer.
- Sections 7 and 10: a batch holds 128 photographs, not 128 buttons. With two photographs of each button about four pairs in a batch show the same button and are pushed apart.
- Section 8: "not readable before and not readable after" holds for few labels. With all labels holes fall from .645 to .606 and .582, both intervals without 0. Name the reader.
- Section 7: the thresholds fixed beforehand (.10, .10, .05) were passed, but the page does not name them.
- "95% t interval" is neither explained nor linked.
- Merge lab: "get the right holes" reads oddly; "get the right number of holes".
- Two program boxes scroll inside themselves (known shared matter).

### Checked

- **Design review:** changes 1 to 17 are on the page or in the programs, and the finding on agreement-only training (h and z apart, dead ReLU, double precision) is on the page.
- **Ruler:** copy and test have the final checksums in the repository (the served copy was not checked). Its tests pass. The explanation in sections 5 and 6 is enough to use it, apart from defect 6.
- **Hashes:** all 30 in `ledger-row-proposal.json` agree. All sources are older than the build start 18:13:23. CSS braces 46 and 46.
- **Own scorer** (own ridge with real refits, neighbours, twin, spread, rank) on the saved features of ten tins, dial 0, 60, 120, 180, the long runs, both agreement arms and two hand-made rows: equal to `results.json` to rounding. Intervals recomputed: +.270 [.191, .350], +.430 [.378, .483], +.155 [.115, .195], long +.331 [.285, .377], probe minus searched rival -.015 [-.077, +.047]. No column dropped in any draw of 16 rows.
- **By script what the author had compared by eye:** coin toss on real features (.657, .648, .506, -.007 to .018), z rows of section 8, digit table and differences, ring, slopes and piles of sections 1 to 6. 25 texts, none missing.
- **Section 8 reasoning,** own training of one fresh tin: the share of h above 0 fell .52, .23, .07, .03, 0; from step 25 loss and encoder slope were exactly 0. With the leaky head the loss did not reach 0 and few-label colour fell from .998 to .935. The page makes no law of it.
- **Retraining on one fresh tin (7001), own code on the processor:** holes with few labels .502 untrained, .571 at 0, .818 at 60, .846 at 180; twin .344 at 0, .128 at 60. With all pictures grey and dial 0: .850, which fits the shortcut. Colour at 180: .820 with this code and .56 with the author's trainer on the same tin; on tin 7002 .517 and .521. Single trainings at 180 differ widely.
- **Practice:** 1, 2 and 4 recomputed and right, 3 judged right, no answer found in body, labs or programs.
- **Labs:** 461 states at 1280 px against separate Python (all merge states, every step of the dial, 200 tosses under both splits): all agree. Gaps from control to drawing or text at most 301 px, inside the rule.
- **Browser:** 390, 768 and 1280 px at a real 32 px font, 390 and 1280 at 16 px. Fonts 3 s late at 390 (16 and 32), 768 (32) and 1280 (16). No page overflow, cut table, overlapping or small label, or page error. Drawings looked at: all at 1280/16, 390/32 and 768/32 and late at 390/16; far lab states at 1280/16 and 390/32.
- **Reruns:** `by_hand.py` and `score.py --again` print the shown output. Lesson links exist in `navigation.js`.
- **Papers** through a page reader: Tian table 4, Xiao table 1, Chen table 1 agree.
- **Reader's view:** sections 8 and 9 can be skipped; nothing in 1 to 7, 10 or practices 1 to 3 needs them. The length is bearable with the route given.

### Not checked

- The labels-only and tuned networks were not retrained, only their saved answers rescored. The graphics card queue was too long; the job was withdrawn and one tin run on the processor. Two processor runs were cut off by their time limit, after the results given here.
- Dial 30 and 90, ring means, mean colour and pixels were not rescored with the own scorer. The digits were not retrained.
- Marks, Hewitt, Oliver, Kumar and von Kügelgen were not compared again; other external links were not opened.
- Added after hand-back: `test_ssl_views.py` passes and `one_tin.py` prints the shown output exactly. The test run already included a test "other sizes" that was not in the file reviewed, so it ran on files changed after this review; that change is not reviewed.
- Dashed lines against labels were judged by eye, not by script.

Evidence: scratchpad `closure/sslviews/`.

## Corrections

25 December 2026, author, after closing round 1. No finding was disputed. No result of sections 7 and 8 was retrained.

### Blocking

1. **Self-supervised learning** is defined in the second paragraph of the page, directly after the opening story, with SSL as its short form and "find the partner" as this lesson's task.
2. **Section 8, h:** the page quotes the spread of the whole table (0.43, then 0.18 and 0.14) and says that single features differ: under the leaky head the weakest keeps 2% to 19%. Recomputed from the saved features: .023 to .189.
3. **Section 8 table:** first column named "Measured".
4. **Practice 5:** the solution says that the audit was never carried out and that expectations follow. The hint now leads to `keys_start.py`, which trains on 12 x 28 pixels with its own short change list; it was run once to the end (`keys_start.stdout.txt`). For this `encoder.py` got a picture size in `start` and a change-list argument in `pretrain`. Old and new version give bit-identical weights after 60 steps on the buttons, with 1 and with 6 threads, so the saved results stand.
5. **Section 7, shortcut:** "a likely reason, not tested here". The grey run was not repeated.
6. **Section 9:** `digits.py` now counts dropped features and prints ranges. Run again: all scores equal the first run exactly. The table shows mean, lowest and highest of ten trainings and the dropped counts. Over all 20 draws of all ten trainings the pixels lose 7 to 16 features (the reviewer's eight draws gave 7 to 12).
7. **Answer:** section 10 ends under the heading "The three people get their answer".

### Minor

- Section 7 names the tuning tins beside the ten-tin result (gaps .064, .004 and .345).
- A batch is 128 photographs: sections 7 and 10, `one_tin.py`, `data-provenance.md`. Section 10 adds the four pairs of the same button in a batch.
- Section 8 names the reader and adds the fall with all labels (0.65 to 0.61 and 0.58).
- Section 7 names the thresholds, explains the 95% t interval in two sentences and links Hypothesis Testing & Confidence Intervals.
- Merge lab: "the right number of holes".
- Program boxes that scroll inside themselves: shared matter, left as it is.

### Found while correcting

- `one_tin.py` gives slightly different trained rows with another number of processor threads (0.853 against 0.860 for holes). The page now says "by about 0.01". The printed output is that of the first run.
- Two sentences claimed equality from an interval that holds 0 ("did as well", "do just as well"). Reworded, with the interval for the digits.

### Checks

- `test_ssl_views.py` (11 tests, one new for other picture sizes), `test_ssl_eval.py` and `one_tin.py` ran to the end.
- `check_claims.py <page> <saved runs>` now also covers the coin toss on real features, the digit table with ranges, the digit differences, the thresholds, the tuning gaps and the weakest feature. Nothing missing.
- Final build: 390, 768 and 1280 px at a measured root of 16 and 32 px, fonts 2.5 s late at 16 px, 21 lab states for each setting. The two changed tables and the closing answer were looked at at 390 px, the tables also at 1280 px.
- `late_and_far.cjs` was written after a safety check had refused the command that first tried to create it; see the author's message to the coordinator.

## Closure recheck (round 2)

2026-12-25, independent closure reviewer, on the build started 19:49:55 (port 7634). Verdict: **ACCEPT**.

### The seven blocking findings of round 1

1. **Closed.** Self-supervised learning is defined right after the opening story, in plain words, with its short form and the task of this lesson.
2. **Closed.** Recomputed from the saved features: spread of h .427, .180 and .138; the weakest feature under the leaky head keeps 2.3% to 18.9% by tin. The page says 0.43, 0.18, 0.14 and 2% to 19%.
3. **Closed.** The first column is headed "Measured", also in the phone cards.
4. **Closed.** The solution says that the audit was never carried out and that expectations follow. `keys_start.py` was run once: its output equals the saved one.
5. **Closed.** "A likely reason, not tested here" stands at the claim.
6. **Closed.** All means and ranges in the table equal `digits.json` (compared by script). Dropped pixels, own count: 3 with 3,000 labels, 7 to 16 over all 200 draws (20 draws, ten seeds). Zero for the encoders is read from the saved file, not recounted.
7. **Closed.** "The three people get their answer" is complete and agrees with the numbers: dial 30 to 90 gives holes .81, .80, .83 and colour 1.00; twin falls from .262 to .115, .108, .105 against .061 untrained, so most of the gain is lost; six measurements give .99, 1.00, .66. It says that hand measurements are the better advice here.

### Minors and regressions

- The round 1 minors are done, except the program boxes that scroll inside themselves (shared matter).
- `encoder.py`: the earlier version was rebuilt and has its round 1 checksum. 100 steps on two tins, dial 0 and 60, with the finding task and with agreement only (ReLU and leaky), with 1 and 4 threads: weights and losses bit-identical. The labels-only training too.
- `test_ssl_views.py` and `test_ssl_eval.py` ran to the end. `ssl_eval.py` has the final checksum in the repository and as served.
- `one_tin.py`: .860 for holes with one thread, .853 with the default number. "About 0.01" is right. A further run set to 6 threads hit its time limit.
- Own browser script: 390, 768 and 1280 px at root 16 and 32, and fonts 3 s late at 390/16, 390/32 and 1280/32: no page overflow, no console errors, only program boxes scroll. 461 lab states agree with own calculation at 1280/16.
- All 32 hashes agree; no lesson source is newer than the build start.

### Not checked

The full experiment and `digits.py` were not run again. Late fonts at 768 px. Other lessons.
