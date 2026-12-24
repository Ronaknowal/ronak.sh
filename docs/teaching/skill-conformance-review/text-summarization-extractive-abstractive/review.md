# Text Summarization (Extractive & Abstractive): review record

## Author record

Revision 1, new lesson, 23 December 2026. Written by the author of the lesson; not an independent review. Design, sources, experiments and the answer to each of the 10 required design changes are in `research.md`.

**Built.** Eleven sections and twelve practice tasks with hints and solutions; 10 drawings and a score table; three labs (voting rounds, choosing without repeats, scoring a summary); nine program files: six were run on their own and their complete output is stored, two (`notice.py`, `news_pairs.py`) are read by the others, one was not run. That one is `library_route.py`, labelled not run.

**Checks run**

- `check_numbers.py`: the three fast programs give their stored output again; the outputs on the page equal the files; the drawn curves and the vocabulary table equal the output of `news_counts.py`; the texts and stop words are the same in the page and in Python.
- The page's JavaScript was compared with Python for TextRank under three link weights, MMR for 14 values of lambda, and all ROUGE values: same results.
- `page-check.cjs`: 390, 768 and 1280 px with a 16 px and a real 32 px default font. Labels, overflow, menu text, equations, page errors, and 133 states of the three labs at each size. Results in `page-check.json`.
- Every drawing and lab was looked at, at 390 and 1280 px (16 px font) and 390 px (32 px font).
- Every lesson linked as published is in `lesson-manifest.json`; the other four are marked "(planned)" and have no anchor.
- Published figures were compared with saved copies of the papers.

**Limits**

- One invented notice carries sections 1 to 9. The false summaries and the 36 claims were written by the author to show blind spots; no rate follows from them.
- No BART, PEGASUS, entailment model or current assistant was run. The page says so. GPT-2 was, and its output is unchanged.
- The news counts use openings of about 32 words, not whole articles.
- "Hallucinate at the Last" was read in abstract and introduction only; BERTSum and BooookScore in part.

## Closure (round 1)

23 December 2026. Independent reviewer; no lesson file edited. **Verdict: NOT ACCEPTED.** Eight blocking defects, all small. Build `dist-sumreview` (19:38) is newer than every topic source. Line numbers are in `src/learn/data/topics/text-summarization.jsx` unless a file is named.

### Blocking

1. **Line 249, wrong count from Liu et al. (EMNLP 2026).** "had people rate 1,820 summaries, written by people or by five models" is wrong. Table 1 gives 1,820 *samples* for human evaluation, and section 4 and appendix B.1 show six candidate summaries for each sample (one human, five models). Fix: "had people rate six summaries, one by a person and five by models of 2026, for each of 1,820 samples". Correct the ledger row in `research.md` too. The 0.17 to 0.51, the 1-to-5 scale and the coherence sentence match the paper.
2. **Lines 158 and 183, ROUGE-L variant not named.** The page treats the whole summary as one word list. The usual summary-level ROUGE-L of the first ROUGE paper goes sentence by sentence and joins the matches. The difference is large on the page's own example: "boat and ferry swapped" has F1 0.684 here and 0.947 at summary level; the lead has 0.408 and 0.449. Section 6 lists "our settings" without this one. Fix: say in the ROUGE-L item that the text is read as one list, name the other version in one sentence with these two numbers, and add it to the settings on line 183.
3. **Lines 148 and 358, practice 3 is answered in the body.** Line 148 says that a sentence with no links gets 1 − d, passes nothing on, and that the total then falls below the number of sentences. Those are the first two of the task's three questions. Fix: keep line 148 and change the task, for example to two extra sentences that share words only with each other (each settles at 1, total 6).
4. **Lines 101 to 107 and `TsLabs.jsx` line 22 (Link weight menu), controls used before they are taught.** The voting lab offers "corrected by log length" and "cosine", and line 107 draws a conclusion from the cosine. The cosine is first explained in section 5; the log correction is never explained. Fix: before the lab, say why long sentences collect links, and define both corrections in one sentence each.
5. **Line 207, coverage totals contradict their definition.** Line 205 defines u as all attention received so far. The decoder has already written "A smaller boat, the", yet the totals used (0.68, 0.03, 0.02) are those of one step only. Fix: "To keep the sum short, start counting at the step above". Say the same in practice 7 (line 378), whose "totals so far" also assume a first step.
6. **`TsFigures.jsx`, `Graph` (`SPOT` and the circle size), voting graph from "all 6 points on S4".** At round 0 the S4 circle (score 6.00) covers part of the S5–S6 line, at 390, 768 and 1280, for all three link weights and every d. S6 then looks linked to S4, against "S4 has only one link". This is the start state the lab asks for. In the next rounds the S5 circle and several labels also leave the drawing's own box by 6 to 15 px (still visible on the page). The author's sweep used the S4 start only at one number of rounds. Fix: cap or rescale the circle area, or move S4 out, and sweep S4 start x rounds 0 to 30.
7. **Lines 334 to 340 and 384, list numbers cut off at 390 px with a 32 px font.** Both ordered lists have `padding-left: 0` and outside markers, so half of each number is off the screen. Practice 8 needs the numbers: its solution refers to claims by number. Fix in `text-summarization-reader.css`: about 1.6em left padding for ordered lists except `.tsum-notice`.
8. **Line 192, vocabulary table does not say what the last column is a share of.** 46.1 / 28.1 / 11.7% are shares of all 1,381 headlines. Beside "Headlines with a missing word" they read as shares of those headlines, where the true values are 61 / 54 / 44%. Fix: heading "All headlines where such a word stands in the news text", and one sentence with the 44%.

### Minor

- Line 77 and the key of the curve drawing: the count uses title words of at least three letters that are not common words. The page says "words". Say so.
- Line 193: "word" includes numbers and hyphenated forms (6% and 20% of the missing words at 20,000).
- Lines 267 and 315: the second text (the pool) is never shown, so "7 to 4" has no source on the page and half the labels cannot be checked by the reader. Show its six sentences or link `notice.py` there.
- Line 345: "first eight" and "last three" leave out one of twelve tasks.
- Line 386, claim 1 of practice 8 has two fair answers, as its solution admits. Use "closes at 4 on Fridays until May" in other words.
- Line 250: "ten models of 2024" includes GPT-3.5-Turbo. Say "ten models available in 2024".
- Line 106: "voting without damping settles at exactly those sums" needs a connected graph that is not two-sided. True for the notice; add "on this graph".
- Line 200: P_vocab is not named in the sentence that explains the formula.
- Repeat lab: when the cost is larger than the gain, the dashed bar stops at the gain, and at λ = 0 no cost is drawn. The printed numbers are right.
- Voting lab: tied sentences are printed as an order (round 0 from S4).
- Score lab: text beyond 60 words is dropped without a message, and accented letters split words.
- `page-check.cjs` and the author record claim more lab coverage than the sweep had (see 6).

### Checked and sound

- **TextRank**, own script: links, weights, rounds 1 to 3, 21 rounds to the threshold, settled scores, S4 start, three link weights, d = 0 / 0.5 / 0.85, and link sums at d = 1. The statements on the start and on damping are correct.
- **MMR** at all 21 values of λ; the changes at 0.65, 0.6 and 0.3 are as stated.
- **Pointer step** 0.476 / 0.155 / 0.129 / 0.075 / 0.051, total 1; "boat" and "the" come by both routes; penalties 0.65 and 0.10 follow from the numbers given.
- **ROUGE-1, 2, L**, own code: every line of the output, the worked example, clipping, case and stemming as the page states.
- **Vocabulary counts** recomputed with my own counting on the shipped reader: 75.4 / 51.9 / 26.3 and 46.1 / 28.1 / 11.7; 53.4% of headline words.
- **Sources read by me:** See et al. (table, training pairs, two reasons), FaithBench (62.31%, 750, ten models, chosen where checkers disagreed), Maynez, BART, SummaC, Grusky, TextRank, FABLES, BooookScore, Zhang et al., GPT-2; abstract only for Yang et al.
- **36 claims:** I agree with all labels. The page gives counts, says it is a demonstration and draws no rate.
- **Request for a language model:** reader, length, must-keep facts, source limits and numbered sentences; "We ran no such model" is plain.
- **AG News:** every 5-word run in 32 lesson and record files compared with all raw items. Only everyday phrases and matrix digits match. No headline or text found.
- **Practices** all solved; the other eleven answers are right and I found no other leak. Practice 10 rerun, with and without "and".
- **Links:** published ones are in the manifest; both section anchors exist; Text Preprocessing is linked without an anchor.
- **Page:** all drawings and tables, and about 24 chosen lab states, looked at at 390/32 and 1280/16; at 768/32 all drawings and tables and the first voting states. The three labs were driven by script at all three sizes; no page overflow, no console errors, smallest label 14.4 px, controls within one screen of their drawing. 480 states of the voting lab swept per size by script. The repeat lab was swept by calculation, not by drawing.
- **Hashes:** all 24 match. `textrank_mmr.py`, `rouge_from_scratch.py` and `pointer_step.py` give their stored output again.

`news_counts.py` also gives its stored output again, and the name-and-number column of `claim_checks.py` agrees for all 36 claims.

### Not checked

- The cosines of `claim_checks.py` and the outputs of `gpt2_tldr.py` were not rerun: the queue for heavy jobs was too long, and my waiting job was withdrawn. The design reviewer reproduced the cosines on the earlier wording.
- `library_route.py` was not run (no weights). PEGASUS, XSum, BERTSum, MMR, Lin and the survey were not read again; "Hallucinate at the Last" in abstract only.
- The 58% in the first FaithBench preprint was not looked up. No real beginner was observed; the first-pass route was read by me.
- `check:content` and the full site build were not run.

## Corrections (closure round 1)

23 December 2026, by the author. Each finding was checked before it was changed. All eight blocking findings and all minor ones were right; none was rejected.

**Blocking**

1. *Liu et al.* Table 1, section 4 and appendix B.1 read again: 1,820 samples, six summaries each. Page and claim ledger corrected.
2. *ROUGE-L.* The item and the settings name the version used (whole text as one list). A new paragraph names the other one, with 0.947 against 0.684 and 0.449 against 0.408. Both come from `rouge_l_by_sentence`, now in `rouge_from_scratch.py` and in its output. The rewritten search for the longest common list gave the same length as the earlier code on 5,000 random pairs.
3. *Practice 3* is now about two sentences linked only with each other: 1 each, total 6. The four settled scores in the task (1.255, 0.950, 1.050, 0.745) were computed. Section 5 says that near copies push each other up; the task's numbers and the point about the share of a link are not given elsewhere.
4. *Link weights.* Two paragraphs before the lab give the reason, both formulas and one worked comparison. Section 5 refers back to them.
5. *Coverage.* Text, practice 7 and its solution say that the count starts at the step shown.
6. *Voting graph.* Scale 19 instead of 20, four circles moved, 5 units more height; the area still stands for the score, with no cap. Swept as described below.
7. *List numbers.* 1.8em of left padding for ordered lists; looked at with a 32 px font at 390 px.
8. *Vocabulary table.* New heading, and 61, 54 and 44 percent in the text. `check_numbers.py` checks them.

**Minor.** What counts as a title word (text and key); numbers and joined forms count as words (said without the 6% and 20%, which I did not recompute); the pool report is printed in section 9 before the claims; task counts 1 to 8 and 9 to 12; claim 1 of practice 8 is "On Fridays the library shuts at 4 until May"; "ten models available in 2024"; "on this graph" for the link sums; the vocabulary probability is named under the formula. Repeat lab: a zero line, and costs run past it to the left, also at λ = 0. Voting lab: equal scores are joined by "=". Score lab: a message when only the first 60 words are counted; accented letters no longer split words, here and in `notice.py`.

**Coverage claim corrected.** The author record says that 133 states of the labs were checked at each size. Those were sweeps of one control at a time plus a few pairs, and the start on S4 was drawn at too few rounds. `page-check.cjs` now draws all 3,720 states of the voting graph (2 starts, 3 link weights, 20 dampings, rounds 0 to 30) and all 84 states of the repeat lab. It checks that no circle leaves the drawing or touches a line that is not its own, and that every label is inside and clear.

**Checks after the changes**

- `page-check.cjs` at 390, 768 and 1280 px with 16 and 32 px fonts: no issue in any state, no overflow, no page error. Smallest gap between a circle and a line that is not its own: 6.3 px. A first run found labels of S1 and S2 leaving the top of the drawing in up to 25 states; that was fixed and the whole sweep repeated. Results in `page-check.json`.
- Looked at, at 390/32, 768/32 and 1280/16: the voting lab from S4 at rounds 0, 1 and 2, the repeat lab at λ = 0, 0.3 and 0.6, the score lab with 75 words. At 390/32 also practice 3 and 8, the ordered list, the vocabulary table and the changed paragraphs.
- `claim_checks.py` and `gpt2_tldr.py` rerun in full, one after the other: output identical to the stored files, which `check_numbers.py` compares with the page (0 failures).
- `news_counts.py` was not rerun after the change to `rouge_from_scratch.py`; it uses only the length of the longest common list, tested above. The full site build and `check:repository` were not run.

## Closure (round 2)

**Verdict: ACCEPT.** No blocking defect is left. Reviewer: the same as in round 1, on a fresh one-lesson build.

**The eight fixes**

1. Liu et al. (EMNLP 2026): the page and research.md now give 1,820 texts with six summaries each. Agrees with the paper as I read it in round 1.
2. ROUGE-L: the page says that each text is read as one list, and names the other setting. All four values agree with my own program: boats swapped 0.684 and 0.947, lead 0.408 and 0.449.
3. Practice 3 is new. I get E = F = 1, a total of 6, and no effect of the number of shared words (tried with 1, 2 and 5). The four given scores are right. The answer stands nowhere else; section 5 says only that near copies push each other up.
4. Log length and cosine are defined before the lab uses them. 0.444, 0.542, 0.211 and 0.316 are right.
5. Coverage: the text and practice 7 say that counting starts at this step. 0.65, 0.10 and 0.40 are right.
6. Voting graph: my own sweep drew 1,302 states (2 starts, 3 link weights, 7 dampings, rounds 0 to 30) at 390/32, 768/32, 1280/16 and 390/16. No circle leaves the drawing, overlaps another or comes within 2 px of a line that is not its own; no label is covered. Area still follows the score (radius 19 times the root; a score of 0 keeps a dot). Looked at: start on S4 at rounds 0, 1, 2 and 30, at the three sizes.
7. Ordered lists: the numbers are whole at 390/32.
8. Vocabulary table: the heading says "All headlines". Recounted from the data: 75.4 / 51.9 / 26.3, 46.1 / 28.1 / 11.7, and 61.1 / 54.1 / 44.4 among headlines with a missing word.

**Also checked**

- Practice 8: one fair answer for each claim. Claim 1 belongs to the practice only; the 36 claims and their counts did not change.
- The pool report in section 9 is the text of `POOL` in notice.py, says 7 to 4, and shares no run of five words with AG News. Over 32 lesson files the only shared runs are everyday phrases and rows of digits.
- `rouge_l` gives exactly the score from a separate longest-common-list method on 20,000 random pairs.
- `textrank_mmr.py`, `rouge_from_scratch.py` and `pointer_step.py` give their stored output. All 24 ledger hashes match.
- All figures and labs at 390/32 and 1280/16, and the changed labs at 768/32: no sideways scrolling, no page error.
- The marked shorter route (sections 1 to 9 and 11) still holds, and the new terms are taught before they are used.
- `news_counts.py` rerun in full through the queue with the changed word-matching code: output identical to the saved file, so the numbers on the page stand.

**Minor (does not block)**

- Section 6: "The rouge-score package" is named without saying that it is a common Python package for ROUGE.

**Not checked in this round**

- The sources, the 36 claim labels and the practices that did not change were checked in round 1 and not again. `claim_checks.py` and `gpt2_tldr.py` were not rerun by me. No full site build and no `check:repository`.
