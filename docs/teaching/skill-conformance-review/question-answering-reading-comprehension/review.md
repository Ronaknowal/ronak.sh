# Question Answering & Reading Comprehension: review record

## Author record

Revision 1, new lesson, 24 December 2026. Written by the author of the lesson; not an independent review. Design, sources, experiments and the answer to each of the 13 required design changes are in `research.md`.

**Built.** Eleven sections, eleven practice tasks with hints and solutions, 11 drawings, three labs (choosing a span, scoring an answer, a cut-off for silence), nine programs plus `archive.py`. Every program was run and its complete output is stored.

**Checks run**

- `check_numbers.py`: code quoted on the page is in the programs; the fast programs print their stored output again; the page's scoring equals Python on ten pairs; the counts in the drawings equal the outputs.
- `check_leaks.py`: no practice object or answer appears in the body, labs, data files or programs.
- `page-check.cjs`: 390, 768 and 1280 px with a 16 px and a real 32 px default font. No small, cut or overlapping label, no overflow, no page error, in 208 lab states at each size. Results in `page-check.json`. After that run, five small changes: the words of passage 2 in the two-passage drawing (looked at again), two sentences on reading the charts, one softened sentence in section 9, and list indents in the CSS. The page was then read again at 390 px with a 32 px font, with all solutions open; no overflow.
- Every drawing and lab was looked at in 390 px pictures at both font sizes.
- `build_questions.py` was rerun from nothing: identical question file.
- `npm run check:content` passes.

**Limits**

- The reader does not pass the review's reading test on the archive: 6 of 46 against 3 of 46 for the simplest rule, interval across zero, and below a second rule with 17 of 46. The lesson is built on that failure and says so.
- 46 and 24 archive questions give examples, not rates. The author wrote the texts and the questions.
- GPT-2's 49 answers were graded by the author; the reviewer's blind second reading agrees on all 49.
- Training questions are gapped headlines with name answers, and machine-made questions without an answer. SQuAD was not available here.
- No current language model was run. Newer results are quoted from papers, with dates.
- Windows, search and the cut-off curve use seed 0 only.
- `train_reader.py` was tested on the processor for 64 of 600 steps, not to the end.

## Closure (round 1), 24 December 2026

Independent reviewer; no lesson file was edited. Own build `dist-qareview`; all 32 ledger hashes match. **Verdict: NOT ACCEPTED (5 blocking).** Every printed number reproduces. What must change is mainly the explanation of the archive failure, which is largely caused by how we prepared the task. T = `question-answering.jsx`.

### Blocking

1. **T 123, 201, 202 (and 124, the limits above, research.md): the archive failure is told as "it has not earned the word reading". Most of it is ours.** Tokens, casing, truncation (none) and scoring are right. Two preparation choices are not:
   - *Label form.* A headline says "Bush", the passage "George Bush", and only "Bush" is marked. In 465 of the 651 person rows the first marked place follows another capitalised word that is not a listed title. The section 3 drawing shows it: "Ada" unmarked beside "Morcom". The reader was taught to give bare surnames. The rule returns whole capitalised phrases by construction, so exact match favours it here and punishes it on headlines (237 exact, 459 sharing a word).
   - *Passage length.* Training passages have a median of 31 words, archive passages about 51 with four or five separate facts.

   Reviewer's check with the same three saved readers, no training and no label used: read each sentence alone, keep the highest margin; then widen the span to the capitalised phrase around it.

   | Archive, 46 | seed 0 | seed 1 | seed 2 | rule |
   | --- | --- | --- | --- | --- |
   | as published | 6 | 6 | 10 | 17 |
   | widened only | 13 | 14 | 20 | 14 when widened too |
   | by sentence only | 12 | 13 | 15 | 17 |
   | by sentence, widened | 23 | 24 | 25 | 17 |
   | answers sharing a word, published / by sentence | 16 / 31 | 17 / 31 | 24 / 35 | 17 |

   Last exact row minus the rule: +0.13, +0.15, +0.17; lower interval ends 0.00, 0.00, 0.02. Reading by sentence costs a little on headlines (300 questions: 234 to 214, 232 to 215, 243 to 227). These settings were tried on the archive itself, so they explain; they are not a clean score.
   Fix: keep 6, 6 and 10 as the first result and say that the reading test was not met. Then add the two causes, both repairs and the table from a shipped program, labelled as found after seeing the archive. Replace "clearly beats" and "has not earned" by what survives. T 123 can now state the surname cause as tested. Say beside the headline chart that the rules are penalised there for giving whole names.
2. **T 225 to 235 (section 11): the learner is never told what a working reader needs.** Fix: a short passage: plain questions written by people (SQuAD form, or their own), whole-name answers, dates and amounts among the answers, passages as long as the real ones, windows or sentences for longer text, then the same baselines. Say this was not run here.
3. **T 44, the shorter route (1, 2, 4, 5, 7, 9) does not stand alone.** Section 4 speaks of leaving "the news", of "seed 0" and of what headlines say; section 5 of the "headline test" and "development data"; section 9 of three training runs. All are explained only in section 3. "SQuAD" (T 118) is too. Section 7 (T 160) rests on "the comparison from section 6". Fix: two or three sentences at the start of section 4 (trained on headlines with a name removed; three runs called seeds; development questions for choices, test questions for the result), a clause for SQuAD, and the reason why margins compare across passages in section 7.
4. **T 309, practice 10: the solution contradicts itself.** It faults question 3 because passage 2 offers only one training, but says that question 1 "needs both". Passage 2 also offers only one place where someone grew up, so a guess gives Tarbes. Fix: say that 1 and 3 both need the link to be certain and both can be guessed from passage 2; the repair serves both.
5. **ThresholdLab at 390 px with a 32 px font: the "archive" button is 863 px below the drawing it changes** (limit 844), in the opening state. Fix: put the question choice before the slider, or shorten the key.

### Minor

- T 201: four rules were scored on the archive before the readers (0, 3, 3 and 17 of 46). The page shows two and does not say that the strongest was kept.
- T 136: only seed 0 is given. My other seeds: archive AUC 0.919 and 0.894, 13 of 24 answered for each. Worth a clause.
- T 107: "fixed before the first run": two runs on the earlier data were stopped after 25 steps, with only a loss seen. Say "before the first complete run".
- T 123: "only 10 of the 46 questions here accept one word" is right; two of the ten part answers are not surnames ("Customs", "Sallow"), so "give only the surname" fits rows two and three only.
- `data-provenance.md` says the GPT-2 grades were not checked a second time. They now have been.

### Checked and sound

- **Readers, own decoder and scorer, processor:** 955, 957, 998 of 1,239; 6, 6, 10 of 46 at 96 and at 128 tokens; development 488, 492, 506; cut-off 2.26 from development data only; AUC 0.983, 0.909 and 0.896 (who/which); 14 of 24 answered; 0.229 handled rightly. The passage-only, swapped-question, window and search counts were compared with the saved output, not rerun.
- **Silence:** 0.909 with its interval, 10 of 24 refused, and the 0.773 baseline stand in neighbouring paragraphs; 0.896 is in the output.
- **GPT-2:** I graded all 49 answers before opening `grades.json`: the same 10 are right, no disagreement. "In the old town of Lydford" is the one debatable case. The third example's question is the only change between 15 and 0 refusals; the wording is exact.
- **Order of work:** the first reader was saved at 19:01 and the first full archive score at 20:19. `archive.py` was last saved between them, at 19:20, and a few archive sentences were read for the drawings at 19:09. Those questions already had the rewritten wording, so the claim holds as far as files can show; what changed at 19:20 cannot be seen.
- **Hand cases:** 12.16, 7.5, 0.67, 8.66 against 9.87, "sle" at limit 1, 0.69 and 0.36, 0.58 and 0.998, all F1 values. `archive.py`, `score_answers.py` and parts 1 and 2 of `span_decoding.py` print their stored output.
- **Labs:** 156 states at each of 1280/16, 390/16, 390/32, 768/32 and 1280/32, readouts compared with own rules, with empty, repeated, accented, 80-letter and HTML input: 0 differences, no overlap, overflow, bad value or console error. Largest other gap 770 px. List numbers visible at all five.
- **Drawings:** all looked at at 1280/16, 390/16 and 390/32, the changed two-passage drawing separately. No green; pink always has a dash, a cross or another shape.
- **Practices:** all eleven solved; right apart from item 4. No leak found.
- **AG News:** no six-word run of the built items' text in any shipped or page file.
- **Sources:** SQuAD 77.0/86.8, SQuAD 2.0, Kaushik and Lipton, Jia and Liang, Min, Kamath, Lewis, Kamalloo, Alberti, SimpleQA, MuSiQue, AbstentionBench (24%, two reasoning models; Llama sizes) and Ling et al. (small effect on multiple choice) read in the author's extracted text; HotpotQA and the Ling record online.
- Terms agree with nlpcv-terms.md. Search is linked, not taught again. Planned lessons are marked and absent from the manifest. CSS braces balance; comma scan clean.

**Not checked:** training and GPT-2 were not rerun; nor `build_questions.py`, `open_domain.py`, `library_bridge.py` or `no_answer.py` as programs; 768/16; whether every outside link answers; `check:content`; browsers other than Edge.

Evidence: scratchpad/closure/qarev (`own.py`, `widen.py`, `sent.py`, `sent3.log`, `sweep.cjs`, `gap.cjs`, `shots/`).

## Corrections (author, after closure round 1)

All five blocking points and all minor points were changed.

1. **Archive failure.** Section 9 keeps 6, 6 and 10 of 46 as the first result and says that the reading test was not met. Three new parts follow: the two causes in our preparation, the two repairs from a shipped program (`repairs.py`), and a second archive scored once. "Clearly beats" and "has not earned the word reading" are gone. Section 4 gives the surname cause as ours, with the count 465 of 651. Beside the headline chart the page says that exact match marks the rules down for whole names (237 exact, 459 sharing a word).

   | Exact matches, seeds 0 / 1 / 2 | First archive, 46 | Second archive, 40 | Headline test, 1,239 |
   | --- | --- | --- | --- |
   | rule, closest sentence; the same with widening | 17; 17 | 17; 17 | 237; 237 |
   | as trained | 6 / 6 / 10 | 3 / 4 / 4 | 955 / 957 / 998 |
   | widened | 16 / 16 / 23 | 13 / 16 / 18 | 469 / 465 / 493 |
   | by sentence | 12 / 13 / 15 | 10 / 10 / 11 | 891 / 902 / 950 |
   | both repairs | 30 / 31 / 33 | 30 / 29 / 33 | 453 / 453 / 483 |

   **Why these differ from the reviewer's 23 / 24 / 25 and 13 / 14 / 20.** The unwidened rows agree. The reviewer's widening looks for the first place where the answer's text occurs, and its row of capitalised words may run past a full stop ("Lydford. The Corvid Theatre"). Ours starts from the span's real position and stays inside its sentence. The reviewer's function applied to our saved answers gives their numbers exactly, 13 / 14 / 20 and 23 / 24 / 25. For the same reason the rule keeps 17 with widening instead of falling to 14.

   **Second archive.** Plan and archive were hashed in `research.md` before anything ran on it. By the plan's own wording the repairs hold (more right answers for all three seeds) and the repaired readers beat the rule (+0.325, +0.300, +0.400; lower interval ends 0.175, 0.100, 0.250). Its author knew the repairs; the page says so.

   **A result we did not look for.** The no-answer margin orders the second archive much worse: AUC 0.660 / 0.760 / 0.679, by sentence 0.780 / 0.841 / 0.846, against 0.909 / 0.919 / 0.894 on the first. Shared words alone give 0.622. Section 9 reports it, and section 5 no longer says without limit that the order carries over.
2. **Section 11** says what a reader for real visitors needs, and that this was not run here.
3. **Shorter route.** Section 4 opens with what section 3 would have told; SQuAD is explained; section 7 gives its own reason why margins compare.
4. **Practice 10** now says that 1 and 3 both need the link to be certain and both can be guessed from passage 2, with one repair for both. By the author's reading, the same is true of all eleven two-passage questions of the archive. Section 10 says so.
5. **ThresholdLab.** The choice of questions stands before the slider, and the key is shorter. At 390 px with a 32 px font the farthest of its controls is now 717 px below the drawing (limit 844), on any lab and size tested at most 717 px.

Minor: the four rules and the choice of the strongest are named; seeds 1 and 2 are given for silence; section 3 tells of the two stopped runs; the page no longer says that all ten part answers are surnames; `data-provenance.md` records the blind second reading of GPT-2's 49 answers.

**Checks after the changes.** `check_numbers.py`, all true: it now also grades every saved answer again and compares the counts with the printed tables, the drawings and the hash in the plan. `check_leaks.py`: none (its search word "Alder" is now "Alder Prize", because the second archive has a place called Aldery). `page-check.cjs` at 390/32, 390/16, 768/32 and 1280/16: no small, cut or overlapping label, no overflow, no page error, 208 lab states each. The 390/32 pass came before two late text edits (one word in section 9, and one paragraph moved up beside the headline chart); the page was then opened at 390/32 again with all solutions shown, without overflow. The new drawings and the ThresholdLab were looked at at 390/16 and 390/32. Sections 1, 2, 4, 5, 7 and 9 were read alone in order. `npm run check:content` passes.

**Not checked.** Training was not rerun. 768/16 and 1280/32 were not repeated. Both archives and all their questions have one author, and nobody else has checked the second archive.

## Closure (round 2)

Same independent reviewer as round 1, own programs, fresh build. Line numbers are those of `src/learn/data/topics/question-answering.jsx`.

**Verdict: ACCEPT.** All five blocking defects of round 1 are closed, and I found no regression.

### The five blockers

1. **Why the reader failed on the archive: closed.** Lines 124, 210-213 and 217 name the two causes and show their effect. I counted 465 of 651 short person labels and a median of 31 words in round 1; the five "not a name" errors of seed 0 (line 217) are the ones listed.
2. **What a working reader needs: closed** (list above line 267).
3. **Shorter route: closed.** Section 4 now opens (line 111) with what a reader who skipped section 3 needs: headline questions, seeds, development data, headline test.
4. **Practice 10: closed.** Question, solution and section 10 now agree: two passages to be sure, one to guess.
5. **ThresholdLab at 390 px with a 32 px font: closed.** Drawing to slider 717 px, to the archive button 567 px, in a window of 844. At 768 px it is 420 px.

### Numbers, regraded and run again

I graded the saved answers with my own scorer. I also ran the three saved readers again with my own decoding, sentence cutting and a widening written only from the page's sentence.

| exact matches, seeds 0, 1, 2 | first archive (46) | second archive (40) | headline test (1,239) |
| --- | --- | --- | --- |
| rule; rule widened | 17; 17 | 17; 17 | 237; not rerun (rule: round 1) |
| as trained | 6, 6, 10 | 3, 4, 4 | 955, 957, 998 |
| widened | 16, 16, 23 saved (16, 17, 23 mine) | 13, 16, 18 | 469, 465, 493 on the page (469, 465, 494 mine) |
| by sentence | 12, 13, 15 | 10, 10, 11 | 891, 902, 950 |
| both repairs | 30, 31, 33 | 30, 29, 33 | 453, 453, 483 in the output (453, 454, 483 mine) |

The three differences of one question come from my own widening at word edges. Both repairs minus the rule on the second archive, own draws: +0.325 (0.175 to 0.475), +0.300 (0.100 to 0.475), +0.400 (0.250 to 0.550). AUC of the margin there: 0.660, 0.760, 0.679; by sentence 0.780, 0.841, 0.846. All as stated.

### The points to check closely

- **Second archive, order of events.** File times: `archive_two.py` 02:06, plan 02:08, `repairs.py` 02:10, first-archive output 02:26, second output 02:55. The archive's hash is the one in the plan, and `repairs.py` has the hash that research.md gives for the scoring. `archive_two.json` was written again at 04:03 with the same content. File times fit "fixed first, scored once"; they cannot prove that nothing was run earlier. The outcome is read by the plan's own wording, against the better form of the rule.
- **The 40 questions.** I read all of them, and the 20 without an answer. I found no wrong label and no fair answer to an "unanswerable" one. One stored answer is arguably too strict: "brother" for "Her brother" (seed 1), which would turn 29 into 30. The archive does not favour the repairs more than the first one: the answer is a whole capitalised phrase for 35 of 40 questions, against 41 of 46. That the author knew the repairs stands two paragraphs below the chart (line 226).
- **My 23, 24, 25 of round 1.** The author is right. My capitalised phrase ran over full stops ("Lydford. The Corvid Theatre"). Keeping it inside the sentence gives 30, 31, 33. The "first occurrence" part of the explanation changes no count here. The shipped widening does what line 213 says.
- **Silence.** Sections 5 and 9 agree ("Do not count on the order either", "this reader is not ready"). The route includes both sections. The practices and the summary claim nothing else.
- **Cost on headlines: plain enough** (line 218). For widening the scoring causes the whole loss: for seed 0, 973 widened answers contain the accepted one, against 955 exact before. Reading by sentence loses 64 for real.
- **All eleven two-passage questions** can be guessed from the second passage alone, by my reading too. Section 10 still teaches the bridge, the second search and how to test for short cuts.
- **Opening story:** visible, outside any closed panel, directly before section 1, which reads on from it.

### Page, files, regression

- 156 lab states with my own rules at each of 390, 768 and 1280 px, with 16 and 32 px fonts: no difference, no overlap or overflow, no console error. Every control is less than one window height from what it changes.
- All drawings and tables looked at at 390/16; the section 9 and 10 ones at 1280/16. Two blank pictures in my sheet were a fault of my capture; both drawings are whole on the page.
- 41 of 41 ledger hashes are right, and every shipped file is in the ledger. No six-word run of an AG News item in 41 files. No practice answers outside the practices. No green in the drawings.

### Minor, none blocking

1. Line 217: "wrong or incomplete names". Two of the eleven are pieces of a sentence ("Slate Wharf was paid for by the Pellow"). Say "wrong names or wrong pieces of text".
2. Line 218: the headline counts for both repairs together (453, 453, 483) stand only in the output. Half a sentence would complete the comparison.
3. Line 227: the three AUC values have no interval. Mine for seed 0 is 0.50 to 0.80, for 40 and 20 questions. "Much weaker" is fair, and the interval would show how rough it is.
4. The per-seed cut-offs (section 5) were added after the plan. research.md says so and the page does not. They concern the first archive and come from development data, so no claim on the page depends on it.
5. Line 204: the counts 0 and 3 for the two rules that are not in the chart are not printed by any shipped program. I get 0, 3, 4, 17; the 4 instead of 3 comes from how ties are broken.

### Not checked

Sources of the outside claims, GPT-2 grades and the hand cases were not repeated (accepted in round 1, text unchanged). No reader was trained again. Whether the second archive was run before 02:55 cannot be known from files. 768/16, 768/32 and 1280/32 were checked by program, not looked at picture by picture. I did not run the repository's full checks.

## After acceptance (coordinator, 24 December 2026)

Minors 1, 2 and 4 of closure round 2 are on the page: wrong names or wrong pieces of text; the headline counts of both repairs together (453, 453, 483, from the reviewer's round 2); the cut-offs of seeds 1 and 2 were added after the plan.
