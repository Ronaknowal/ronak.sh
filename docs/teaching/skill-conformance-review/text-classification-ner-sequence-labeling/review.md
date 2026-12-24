# Text Classification, NER & Sequence Labeling: review record

## Author record

New lesson, revision 1, written 23 December 2026. This is the author's own record, not an independent review. The design, the claim ledger
and the answers to the eleven required design changes are in [research.md](research.md).

**Route.** Eleven sections, eight practices, shared ending. First pass: 1, 2, 4, 5, 6 and 7. Marked "Deeper": other tag schemes, the search
for the best legal path, softer matching rules. Two labs: reading broken tags (section 5) and matching rules (section 6). Twelve drawings.

**Programs and runs.** Output blocks equal the `*.stdout.txt` files. `baseline.py` ran on the processor; the tagger, `one_encoder.py`,
`token_head.py` and `label_wording.py` on an RTX 2060. `score_spans.py`, `simple_rules.py` and `two_heads.py` need neither.

- The letter-run part of `baseline.py` hit the ten-minute limit after three draws. The program now saves each finished draw and goes on.
  Seeds, settings and rows did not change. The other two parts were run before that change and were not run again.
- `one_encoder.py report` was run again after a line was added that counts unseen words. All other lines were the same.
- The test file of AG News was read for one method, the winner on the tune rows. That report was printed twice, with no choice in between.

**Checks on the built page.**

- 390, 768 and 1280 px, each with a 16 px and a real 32 px default font: no page overflow, no text outside its drawing, no label over
  another, none under 12 px, no console or page error. Every state of both labs each time (267 and 24). Only code and output blocks scroll.
  All six sizes ran on the first full build. After later edits to one drawing, the matching lab and some prose, 390/32, 390/16 and 768/32 were run again.
- Found and fixed: an equation that scrolled at 390 px, and a last control 1,163 px below its drawing at 390/32 (now 831, screen 844).
- All drawings and the first state of both labs looked at by eye at 390/16, 390/32 and 1280/16; every section start at 1280/16.
- `check_numbers.py --news`: numbers of the prose against outputs or fresh arithmetic, no mismatch. One run of six words is shared with the
  news texts, a common phrase ("won for the first time since") in a sentence written for the lesson.
- `find-jsx-comma-text.mjs` found nothing. `npm run check:content` passed; it checks articles, not lessons.

**Corrected while writing.** An author name written from memory (the linear-baseline paper is by Yu-Chen Lin and colleagues); a sentence
saying that a person had marked the test sentences; "most words were never seen" with 200 labels (measured: 30%); "always in favour of
discarding" for SeqScore (the source supports an average).

**Limits for the reviewer.**

- The 52 sentences were written and marked by a language model and by nobody else. They are examples, not gold data, and they were changed
  after a first trial of the tagger. The page says both.
- No collection with marked names was available, so the lesson has no NER rate on real text. The two-annotator case is made up.
- Part-of-speech result: 40 test sentences, used before by the CRF lesson. Fine-tuned against frozen was not tested.
- Few-label result: one task, one encoder, three draws. Settings were picked on 1,000 further labelled texts; several lie at the end of the range tried.
- Wording result: best and worst wording were picked on the same 3,000 texts, so the gap is slightly too large.
- NER-D is a preprint on German text that compares strings, not positions, and has no encoder tagger as a baseline.
**Short processor run, 24 December, 13:51 to 13:55**, from a copy identical to the shipped programs. `one_encoder.py 200 --short` ends without an error (38 s for the vectors of 320 texts, 69 s for one pass). `token_head.py --short` ends without an error and gives the same numbers as the shipped output for the commonest label, both simple taggers and the frozen encoder (59.7, 74.1, 79.2, 93.0). Its fine-tuned row says 60.5% after one pass with one seed. That shows that the program runs and is no result.

**Coordinator, 24 December, before closure round 1:** the opening story stood in a closed panel and is now plain text; plain lists have left padding (2.2em, 1.2em) in the stylesheet; the "(planned)" marks at the end are gone, because those lessons are now in the manifest. The short processor run of `one_encoder.py` and `token_head.py` died in the queue overnight and is being repeated by the author.

## Closure (round 1)

**Verdict: NOT ACCEPTED.** Independent review, 24 December 2026, on a fresh one-lesson build (port 7403). Five blocking defects, all small.
Programs, numbers, both labs and the published facts hold up. Line numbers are those of `text-classification.jsx`.

### Blocking

1. **The first-pass route does not carry the practices it leads to (line 27; practices 1, 7, 8 at 347, 410, 415).** The route is sections 1, 2, 4 to 7, and says
   nothing about practice. All practices except the sixth are marked "core". But 1(b) needs section 3 (several labels, threshold), 7 needs sections 8 and 9
   (frozen or fine-tuned, two people labelling), 8 needs section 10. Practice 8 also asks for weighting by the chance of being drawn, which no section teaches.
   *Fix:* in line 27, "After it you can do practices 2 to 6; 1 needs section 3, 7 needs sections 8 and 9, 8 needs section 10." Teach the weighting in
   section 10 in one line with numbers (a note drawn with chance 1 in 10 stands for 10 notes), or take it out of the solution.
2. **Practice 5 is answered in the lesson (line 182 against 368 to 370).** "What must be the same before the two numbers can be compared?" is answered by the list in
   section 6: test data and version, scheme, types, repair, matching rule, micro or macro. The solution repeats that list.
   *Fix:* give the two papers' settings (for example corrected labels against original ones, begin repair against discard) and ask which comparisons are spoilt, in
   which direction where it can be known, and what to run again.
3. **Three controls are more than one screen (844 px) from something they change, at 390/32 (`TcLabs.jsx` 35, 61 to 63).** Nearest edges, measured twice:
   - matching lab, "Type of the bank": the bank's bracket 870 px and its label 847 px; under the exact rule the lower bracket changes too, 907 and 917 px;
   - reading lab, "Discard repair" chosen after "Best legal sequence": 947 px to the number 0.48, 912 to 0.42, 893 and 886 to paths;
   - reading lab, "Begin repair" after "Best legal sequence": 855 px to 0.48.

   The author's 831 px misses these. All other pairs measured are under 844, also at 768/32 (at most 775) and 1280/32.
   *Fix:* move the key under the controls, or shorten it, in both labs; about 110 px are needed. Measure all ordered pairs of states again.
4. **The few-label comparison leaves out the simple method the lesson recommends, and the gap shrinks with it (lines 58, 213 to 226).** Section 2 says to know the score of naive
   Bayes before training a network. Section 8 compares the encoder with one linear classifier only, and at 200 labels that classifier chose C = 100, the top of its
   range, in all three draws. Own run: same draws, same 1,000 texts for choosing, same 3,000 for comparing. The page's 70.2% and 82.5% came out again, answer for answer.

   | method | on the choosing texts, 200 | compared, 200 | compared, 800 |
   |---|---|---|---|
   | linear on words (page) | 69.2 | 70.2 | 82.5 |
   | naive Bayes on words | 71.9 | 72.7 | 83.5 |
   | complement naive Bayes on words | 73.2 | 74.0 | 84.2 |
   | naive Bayes on letter runs | 74.9 | 74.1 | 83.5 |

   Chosen by the page's own rule, naive Bayes on letter runs is the simple method at 200 labels. The gain of the frozen encoder is then +11.4 [9.7, 13.1], not +15.3, and of
   fine-tuning +12.8 [11.4, 14.1], not +16.7. At 800, against complement naive Bayes: +3.9 [2.8, 5.0] and +4.5 [3.4, 5.6]. More search for the linear classifier (C up to 100,000)
   did not help reliably. The direction stands, the size does not. The earlier lesson on word embeddings also reports 85% with 200 labels for averaged
   word vectors on this collection (other test texts); the reader is not told that this step exists between counting words and an encoder.
   *Fix:* add naive Bayes to `one_encoder.py`, chosen on the same texts, and update table, drawing and text. Or say plainly that the linear classifier is not the best
   simple method here and give its limits. Name which choices lie at the end of the range: C at 200 labels; the regularisation of the frozen head; passes and rate of fine-tuning. Link the word-embedding result.
5. **A comparison that is not true of all methods (line 332).** "But compare with section 8: 200 labelled texts gave 85% and more." Only the two encoder methods did.
   The word classifier got 70.2% with the same 200 texts, below the best wording without labels (77.8%). A reader takes from this line that 200 labels beat zero-shot whatever the
   classifier. *Fix:* "an encoder with 200 labelled texts reached 85% and more; the word classifier only 70%, less than the best wording here."

### Minor (same round)

- Section 7, token head: 10 passes is the end of the range tried (3, 6, 10) and the learning rate was fixed. Neither is said there.
- Line 57 says "some of the chosen settings" lie at the end: name them (the linear classifier's 3 in all three feature sets, naive Bayes on letter runs 0.01).
- `HeadsFigure`: the key shows the token head as an amber line, while its arrows are amber, grey and blue.
- `TwoLabelsFigure` at 390/16: the closing "." stands alone on a line.
- Output blocks wrap at 1280/16, so columns break: `baseline.py` 6 of 11 lines (134 characters, room for 93), `label_wording.py` 4, `score_spans.py` 1, `token_head.py` 1.
  Shorter lines ("no difference found" as a mark with a note) would keep the columns. On phones all blocks wrap, as in the sibling lessons.
- This file has a stray line "SHORT" at the end of the author record.

### Checked and sound

- **News texts:** every shipped file, the page and the records against all texts of the cached copy, runs of five words: 15 shared runs, all common phrases ("at the end of the"). No news text.
- **Files:** all 32 ledger hashes match. All 9 output blocks equal the saved output. `score_spans.py`, `simple_rules.py` and the program of practice 6 rerun: identical.
- **Labs:** 291 states (89 slider steps by 3 readings, 24 matching states) with own Python: no difference in the model, none on the built page at 390/16. Samples of 48 states at 390/32, 768/32 and 1280/32: none.
  All twelve buttons work with the space bar, the slider with Home (arrow keys were tried only at its end); focus is visible.
- **Tagger:** own readers and own scorer on the model's raw scores, on the processor. All rows of `tag_sentences.py` agree (27/1/1, 0/0/13, 8/5/3, 15/7/9; the three styles; border, overlap, right tags).
  On the 2,000 news texts all counts agree: 509 broken tags, 10,068, 9,559 and 9,755 spans, 408, 355 and 295 texts.
- **Tools:** begin repair is conlleval's and seqeval's default, strict mode needs both switches, discarding as in SeqScore: stated correctly, as is the library's grouping of pieces.
- **Arithmetic** of all worked examples and all eight practices. No tie found; no second fair answer beyond what the solutions allow.
- **Claims kept in bounds:** wording picked on the same texts, said beside the result. The 52 sentences: written and marked by a language model, changed after a first trial, counts and no rate. Frozen against fine-tuned for tags: said to be untested.
- **Sources read** (pages opened, and the saved paper texts where the page gives only an abstract): SeqScore (0.6 on average, in favour of discarding), CleanCoNLL (7.0%), Lin and others 2023, Lester, Ratinov and Roth, Lample, Reiss, Liu and Ritter, BERT, NER-D (13 November 2026), the wording study
  (9 October 2026), the tagger's card (MIT, 91.3), Speech and Language Processing (19 August 2026, chapters 4 and 18), AG News card (licence "unknown"), UD English EWT (CC BY-SA 4.0, UD 2.19).
- **Page:** 390, 768 and 1280 px at 16 and 32 px, size set before loading: no page overflow, no text cut, crossing or under 12 px in a drawing, no console error, no green, every hue with a second cue.
  Tables become cards with all rows and no lone ":". List markers are whole. The list rule leaves tables unchanged. All links go to lessons in the manifest; no "(planned)" is left or needed.
- **Opening:** the story is visible at 390/16, 390/32 and 1280/16 and leads straight into section 1. Route note and closed panel neither repeat nor need it.

### Not checked

- The training runs (`one_encoder.py`, `token_head.py`, `label_wording.py`) were not repeated: for the first, saved answers were scored again; the author repeats the processor run.
- The new numbers of defect 4 were seen on the comparison texts by me, so they are evidence for the defect and not numbers for the page.
- The sibling lessons were searched for overlap, not read in full.

## Corrections

By the author, 24 December 2026, after closure round 1. Each finding was checked before a change was made. None was wrong.

### Blocking

1. **Route.** The route note says that practices 2 to 6 follow the first pass, and which sections practices 1 (section 3), 7 (8 and 9) and 8 (10) need. The three practice headings say it too. Section 10 now teaches the weighting with numbers: chance 1 in 10 stands for 10 texts, 1 in 2 for 2, so 3 and 4 errors stand for about 38 and not 7.
2. **Practice 5.** It gives the settings of two papers in a table (matching, test labels, broken tags, training data), and asks which rows spoil the comparison, whom each favours where that can be known, what can be scored again from the tag output and what must be trained again. The table's first column is headed "Setting", since on a phone an empty heading left a lone colon.
3. **Distances in the labs.** The key now stands below the readout in both labs. Measured over all ordered pairs of states (24,030 and 144) at 390/32 and 768/32, to the nearest edge of every element that changes: the largest distance is 742 px at 390/32 and 697 px at 768/32, on a screen of 844 px.
4. **Few labels.** The six classifiers of section 2 were run on the same draws, chosen per number of labels on the same 1,000 texts. The plan was written into `research.md` before the comparison texts were scored, and it states that this record had been read. Naive Bayes on letter runs was chosen for both sizes.

   | | 200 labels | 800 labels |
   |---|---|---|
   | linear on words (kept) | 70.2% | 82.5% |
   | best simple method | 74.2% | 83.4% |
   | frozen encoder, points above the best simple method | +11.2 [+9.4, +13.0] | +4.8 [+3.7, +5.8] |
   | fine-tuned encoder, points above the best simple method | +12.6 [+11.3, +13.9] | +5.3 [+4.2, +6.5] |

   With 800 labels naive Bayes on words gets 83.5% on the comparison texts; the choice was kept, and the page says the two are equally good. No encoder was trained again. The page says that this rival was added after the other results were known, and why; it names the settings at the end of their range; and it links the 84.9% of Word Embeddings with the reasons why it does not belong in the drawing. Changed: program, output, drawing, text of sections 2 and 8, practice 7, closing summary, `check_numbers.py`. One departure from section 2, stated on the page: words seen in one text only are kept (about 69% of the different words in a draw of 200 texts, 58% in 800).
5. **"85% and more".** The sentence now names the encoder, and puts the best simple method (74%) and the best description (78%, with 100 labelled texts used to pick the wording) beside it.

### Minor

- Token head: 3, 6 and 10 passes were tried, 10 is the end of the range, and the learning rate was fixed at 5e-5. The page says so.
- Section 2 names the settings at the end of the range: 3 for the linear classifier on all three kinds of columns, 0.01 for naive Bayes on letter runs.
- HeadsFigure: arrows and vectors of the token head have the colour of its key line. Only the answers carry the colours of the types.
- TwoLabelsFigure: the full stop stays with "Northwind Bank", also in the matching lab.
- README: `--short` tests only that a program runs, and its result is of no use.
- The stray word SHORT in the author record is replaced by the result of the run.
- Output blocks keep their columns and scroll inside themselves. Lines were shortened in `baseline.py`, `one_encoder.py`, `score_spans.py` and `label_wording.py`; numbers unchanged. Not done for `token_head.py`: its output comes from a training run on the graphics card, and a new run could change last digits for the sake of two long lines.
- `label_wording.py` ran again on the graphics card for the new format (24 December, 15:11 to 15:12). Every number equals the output it replaces.
### Checked again on a fresh build

- 390/32, 390/16, 768/32 and 1280/16, text size set before loading: the page never scrolls sideways, nothing clipped or overlapping in drawings, all 267 and 24 lab states pass.
- Changed passages, the table of practice 5, the changed drawings and the changed outputs looked at by eye at these sizes.
- `check_numbers.py --news`: no mismatch. Two runs of six words are shared with the news texts, both common phrases ("won for the first time since", "at the low end of the").
- `find-jsx-comma-text.mjs` found nothing. `npm run check:content` passed; it checks articles, not lessons.

## Closure (round 2)

**Verdict: ACCEPT.** Independent recheck, 24 December 2026, on a fresh one-lesson build (port 7403). All five blocking defects are closed. No new blocking defect.

### The five defects

1. **Route: closed.** The route note and the headings of practices 1, 7 and 8 name the sections needed. Practices 2 to 6 were solved with sections 1, 2 and 4 to 7 only. The weighting in section 10 is right (3 x 10 + 4 x 2 = 38)
   and carries the end of practice 8.
2. **Practice 5: closed.** Solved fresh: three rows spoil the comparison, two act on the scoring, one on the tagger. The section gives the 0.6 points needed, but not the answer. The two papers are invented; what is said about them agrees with the
   published work. A second answer was looked for on the test labels ("corrected labels favour B"). The sources differ: the authors of CleanCoNLL report higher scores on their labels, Reiss and others lower ones for the old
   competition entries and nearly equal ones for later models. So "unknown without scoring" is the right answer.
3. **Distances: closed.** Own measurement after the change, to the nearest edge, all ordered changes of one control (24 matching states; 42 reading states). Largest: 757 px at 390/32 (screen 844), 697 px at 768/32 (1,024) and 697 px at 1280/32 (844).
   The author's 742 is a little low: "Exact" to the first number of the readout is 757. The labs read well with the key last.
   (Before the click, the outgoing number of the partial rule can stand 863 px from "Exact"; the text then gets shorter, and the new number is within one screen.)
4. **Few labels: closed.** Own code for the six classifiers, with own letter runs and pairs: the same settings, the same method chosen at both sizes, and the same answer on every one of the 3,000 texts in every draw, for all six at both sizes.
   Own resampling of draws and groups of near-copies:

   | | 200 labels | 800 labels |
   |---|---|---|
   | best simple method | 74.2 | 83.4 |
   | frozen minus best simple | +11.2 [9.5, 13.0] | +4.8 [3.7, 5.8] |
   | fine-tuned minus best simple | +12.6 [11.4, 14.0] | +5.3 [4.3, 6.4] |
   | fine-tuned minus frozen | +1.4 [0.1, 2.7] | +0.6 [-0.3, 1.4] |

   The page's intervals differ by at most 0.1. With 800 labels naive Bayes on words minus the chosen method is +0.1 [-0.8, +1.0], so "just as good on these texts" is right. The plan in `research.md` is dated 14:11, the saved scores 14:18 and 14:19; the
   program chooses by the choosing texts only. File times cannot prove more. The page says beside the result that this rival was added late, and why. The ends of the ranges are named and agree with the saved settings.
   The 84.9% agrees with Word Embeddings, and so do the reasons why it does not belong in the drawing. Drawing, caption, advice, practice 7 and closing summary claim no more than this.
5. **"85% and more": closed.** The sentence names the encoder, 74% for the best simple method and 78% for the best description.

### Minors of round 1

All done but one, which is declined for a good reason: two lines of `token_head.py` are long, and a new training for the layout alone is not worth it. The columns stay whole, since the block scrolls inside itself and can be reached with the keyboard.

### Checked again

- Labs with own rules: 291 states at 390/32, 48 each at 768/32, 1280/32 and 390/16: no difference, no text cut or crossing. Slider by keyboard: Home and arrow keys work.
- 390 and 1280 px at 16 px, 390 and 768 px at 32 px, size set before loading: no page overflow, no console error, no green, list markers whole. Tables show all rows (three, four and five), no lone ":".
- Changed drawings, the new table and changed outputs looked at at 390/32, 390/16 and 1280/16. All 9 outputs equal their files; `score_spans.py` rerun, identical. All topic links are in the manifest.
- All 32 ledger hashes match. No `__pycache__` in `public/`. Own search against the whole cached collection: 21 shared runs of five words, all common phrases. No news text.

### Minor, optional

- Section 8, "`--short`" breaks after the two hyphens at 1280/16. A no-break style on this name would mend it.
- The corrections say that about 69% and 58% of the different words of a draw are in one text only. Counted by texts it is 71% and 61%. This is in the record only; the page says "most", which is right.

### Not checked

- No training was repeated, neither was the wording run on the graphics card; the encoders' saved answers were scored again.
- Drawings that did not change were not looked at one by one again.
