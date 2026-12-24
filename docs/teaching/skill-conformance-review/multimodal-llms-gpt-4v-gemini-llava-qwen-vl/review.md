# Multimodal LLMs (GPT-4V, Gemini, LLaVA, Qwen-VL): review record

## Author record

Revision 1, new lesson, 24 December 2026. Written by the author of the lesson; not an independent review. The plan is section 14 of `research.md`, the sources section 15, the answers to the ten design changes section 16, the runs and their reading section 17.

**Built.** Nine sections, eight practice tasks with hints and solutions, three labs, drawings, six programs with their printed outputs, one drawn price page.

**Runs.** Letters: once, 227 s. Shelf: six trainings of 3,000 steps on the processor with 4 threads, each run once, scored once. Settings and the reading of each outcome were written down first. Nothing was repeated and no stopping rule was changed.

**Results**

| Question | Result |
| --- | --- |
| Digits read at 3.2 pixels, with noise, six font styles | 61.0 to 98.9%; at 1.6 pixels 23.4 to 34.5%; guessing 10% |
| Does enlarging a small picture help? | At most 0.75 points with noise, 2.8 without; it can cost more than it gives |
| Object missing, training with no "not shown" | Color of another object in the drawing in 97.6 / 99.0%; usual color in 13.7 / 12.1%. **Against the expectation of the plan; the page says so** |
| Empty shelf | Usual color 55.0 / 58.3% with the planted habit, 35.5 / 14.1% without |
| Training with "not shown" | Holds back 83.1 / 74.8% (missing), 70.8 / 74.1% (covered), 54.9 / 59.6% (empty); refuses 5.7 / 3.6% of good questions |
| Only a confidence limit | 50.9 / 44.0% right with 86.5 / 81.4% held back; weaker than training |
| Score with and without the picture, v = 0.30, c = 0.40 | 77.5, 55.0 and, over all orders, 70.1% (calculation) |

**Built in, and said so:** the planted color habit, the make-up of the drawings, the shares in the score lab.

**Checks**

- `check-model.mjs`: browser model against the Python programs, 603 pages with 4 rules and 462 score settings, no difference.
- `page_to_rows.py --library`: the picture functions of the installed transformers library give the same size and tile grid for all three cuts.
- `page-check.cjs` at 390/32, 390/16, 768/32 and 1280/16: overflow, console, formulas, lists, printed outputs against the saved ones. Every lab state (12, 1,008 and 462) at 390/32, a coarser sweep elsewhere. Largest distance from a control to its result 801 pixels, on a screen 900 high (768/32).
- `check:content`, `check:repository` and the comma-text search. No full site build.
- Drawings looked at in both widths.

**Found and fixed on the way:** a wrong name for the measure of Unsolvable Problem Detection (it is a dual accuracy); a drawing label too long at 390/32; a letters chart without a name for its upward scale; sentences that called the invented color a habit.

**Slips against the working rules:** the first trial build ran with about 760 MB of memory free, under the 2.5 GB rule. One early check of 73 s ran outside the shared queue. The last page check was started twice by mistake and the two copies overlapped; every size has two records, both without findings, and the second copy ran on the final build.

**Limits**

- No real assistant was run. The shelf network is tiny and has a closed list of answers; two seeds for each condition.
- The digit reader knows it is looking at one digit. The result says only that "too small to see" is no proof that the information is gone.
- Rows of LLaVA-NeXT are an upper bound; the removal of padding is not counted. Rows and billed tokens are not compared.
- The table of recent models ages. "Not stated" covers the makers' pages named in the sources, searched on 24 December 2026. The end of the GPT-6 Astra system card was cut off by the reader and is not used for such a statement.

**Not checked:** other browsers than Edge, a screen reader, the full site build, pages of real assistants.

**Open:** Vision-Language Models (CLIP, SigLIP, BLIP-2) is not in the manifest yet, so it is named without a link in the introduction and in section 5. It should be published first and then linked.


**Coordinator, 24 December, before closure round 1:** plain bullet lists got 1.2em of left padding (stylesheet only).

## Closure (round 1)

Verdict: NOT ACCEPTED. Independent reviewer, 24 December 2026; own fast build of the final files, own scoring code, own lab rules, sources opened again.
Line numbers without a file name are in `src/learn/data/topics/multimodal-llms.jsx`.

The experiments, their history, every printed number and all labs are sound. Five defects block; all are local wording or one row count.

### Blocking

1. **"At most" is false for LLaVA-NeXT (lines 91, 96, 101 and 299; practice 1, line 256; `page_to_rows.py`; `multimodal-llms-model.js` line 30; LineLab readout; `data-provenance.md`).** After the empty border is
   removed, the released model adds one line-end row for every row of the tile map. When the cut fills the grid, nothing is removed and the count goes over the "maximum". `LlavaNextProcessor._get_number_of_features` in the
   installed transformers library (less the class row) gives 1,752 rows for the 560 x 280 cut, where the page says "1,728 rows at most", and 1,752 for the 672 x 336 cut of practice 1, where the solution says "at most 1,728". For the whole page
   it gives 2,256, for the lower half 2,242, for the board of practice 1 2,516 (page: 2,880 at most).
   Fix: either print the true counts (2,256 / 2,242 / 1,752), or drop "at most" and say "picture rows before empty border is removed and line-end rows are added (2,256 for our page in the released code)". Rerun the program, the strips are not affected;
   change the task and solution of practice 1 the same way.
2. **Gemini row of the product table (line 236): "kinds of data are named; the steps are not stated".** The cited card says the post-training data included instruction tuning data, reinforcement learning data and
   human-preference data, and that the model "was trained using reinforcement learning techniques". The OpenAI row gets "reinforcement learning is named" for less. Fix: "instruction examples, reinforcement learning and human preferences are named; the steps for pictures are not stated".
3. **The page says the habit shows only on the empty shelf (lines 140 and 141, "The habit comes out when there is nothing to look at"). The saved answers show it for missing objects too.** Where the usual color is worn by a neighbor (429 of 2,000 drawings), the networks with
   the habit name it in 55.5 and 53.9% of cases; a random visible object would give 36.7%. Without the habit it is 39.7 and 35.0%, against 39.3% by chance. Both seeds agree in both worlds. So the habit does not make the network answer, but it steers *which*
   neighbor it names. `data-provenance.md` calls this "a little more often"; it is half as often again. Fix: add this result after "So here the habit is not what makes the network answer", change the first sentence of line 141 to "The habit is strongest when ...",
   and correct the data note.
4. **Line 240: "Early Fusion Multimodality (Llama 4) (planned)".** The lesson is in `lesson-manifest.json` and is linked at lines 43 and 311. Fix: link it here, without "(planned)".
5. **Nothing is said about people in pictures.** The batch brief asks for a plain word on consent, harm and misuse; the page has no sentence on privacy or faces, and the medical warning stands only inside a reference entry (line 303). Section 8, "Before you rely on one", is where a reader
   decides to send photographs of forms, invoices and rooms to a maker's service. Fix: a seventh question or a short paragraph: who receives and keeps the picture; faces, names, addresses and papers of other people need their consent or must be covered or cut away
   (the cut of section 3 helps); do not ask an assistant who a person is; specialized medical pictures are ruled out by OpenAI's own guide.

### Minor (same round)

1. Line 140 gives "a visible color in 98% and 99%" without its floor. A color picked blindly from the six would be visible in 44% of these drawings (42% without the habit). The drawing shows 85.7 and 87.5, so say that the rest of the 98 and 99 are usual colors that a neighbor wears.
2. Practice 2 (lines 258 and 260) uses the numbers of OpenAI's guide, but its size after shrinking does not follow the guide's formula. The guide takes the *smaller* of the two corrections: 1824 x 1368, 57 x 43 = 2,451 squares, 2,942 tokens, letters 6.8 pixels. The page has 1834 x 1376, 2,494 and 2,993. The choice does not change.
3. Line 208: the study compared five models. "+4.6 and −3.4" are the two extremes, and the 95% ranges before and after overlap for each. Say so; "does not always lower a score" is then still right.
4. Line 225: the system card says "infeasible" about jailbreaks, that is, users who put their own forbidden request into a picture. Say "for a related attack" instead of "such attacks".
5. Line 161: the validation set holds 209 questions about missing objects, not 200 ("about 200", also in line 158).
6. The covered object is grey stripes in the pictures the network saw, but a plain light shape with a dashed edge in the page's drawings (ShelfFigure, ShelfLab). One clause would do: "drawn here in light grey".
7. Line 108: name the strength of the noise (8 steps of 255). It stands only in the data note.
8. Line 220: with four options, 58% in all orders beside 60% in one pass means the model is nearly always wrong on the rest, less often right than a guesser. "Hardly any luck" is right; one clause could say so.

### Checked and sound

- **Letters,** from `letters.json`: 61.0 to 98.85% at 3.2 pixels, 23.4 to 34.45% at 1.6; losses against full size 3.85, 24.15, 13.5, 0.85, 1.15 and a gain of 2.0 points. Enlarging: best +0.75 with noise, +2.8 without; worst -9.1 and -11.9. Six stored fonts, four others for the blur, six for the test;
  chance 10%, ink alone up to 35.45% and 24.2%. The enlarged picture meets enlarged stored examples, so the test is fair. No cause is named for the spread between fonts, and the page says twice that nothing follows for an assistant.
- **Shelf,** all six files scored with my own code: every value of text, table, drawing and output agrees, floors included. My own search gives the same limits (0.999, 0.996, 0.314, 0.162, 0.984, 0.997), chosen on validation. At equal cost, 88% right on present objects, the limit alone holds back 32 and 21% of the
  missing ones, training plus limit 88.5 and 88.3%. Among answers given with over 90%, 99.6 and 99.9% name a visible color, so "sure of a color it really sees" holds. The failed expectation is on the page. Sentences keep to what two runs allow.
- **Scores:** 77.5, 55.0, 70.1; 80.21, 67.86, 15.93 against 74.3, 67.2, 2.6: derived and compared with MMBench table 2 (drops 10.8, 8.6, 34.1). "Too simple" is explained.
- **Rows and pixels:** 576, 1,105 and 425 billed, 3,796, 1,924 and 162; 1.6, 3.2, 5.1 and 11.0 pixels; GPT-6 Astra 3,848 squares, 4,618 tokens, about 9 pixels at "high" (8.9). Context sums and the film (42,000; 37.5) agree. JavaScript against my own Python: 705 sizes with four rules and 600 score settings, no difference.
- **Sources opened:** Qwen3-VL table 1 and training text, LLaVA (158, 58, 23, 77 thousand), LLaVA-1.5, LLaVA-NeXT grids, LLaVA-OneVision-1.5, OpenAI's guide, Google's media resolution page, Gemini 4 Argon card, GPT-6.3 Astra post and card (not to its end), Qwen3.8 card and settings, Qwen3.5 post, Google's 2023 sentence,
  MMBench, MMMU-Pro, LRV table 7, UPD table F, Zhang table 1, Gu table 5, GPT-4V card, OWASP. All as quoted but for the points above. No guessed architecture is given as fact.
- **Section 7:** defensive, no recipe; rights, then approval, then text checks.
- **Practices:** all eight solved. Apart from the row counts in 1, answers are right, with no tie, no second answer left out, and none given away in the body, checks, tables or labs. The first sitting carries tasks 1 to 4, the second tasks 5 to 8.
- **Labs with my own rules:** 390/32: all 12, all 462 and 1,008 states (1,482), and 282 states at each of 768/32, 1280/16 and 390/16: no wrong value, no cut or overlapping label, no error. Largest distance from a control to anything it changes: 566 of 844 px (390/32), 625 of 900 (768/32), 246 and 314 at 16 px.
  Arrow keys, Tab and space bar work, focus outlines visible.
- **Look:** every drawing and lab seen at 390/32 and 1280/16 (the drawing of section 7 only at 390/32). All six tables seen at both sizes. No green in the computed colors, a second cue for each hue, list markers whole at 390/16 and 390/32, no overflow, no empty heading, all rows shown.
  Opening story in plain view, outside every closed panel.
- Four program outputs on the page equal their files, line breaks included; `page_to_rows.py`, `read_a_score.py` and `score_answers.py` rerun with the same output, and the 14 pictures come out byte for byte. All 47 hashes match. No source file is newer than the build.

### Not checked

- `letters.py` and the six trainings were not run again. The web version of the GPT-6.3 Astra card was cut off for me in section 4.2.2.3; the author reports reading the whole PDF.
- ShelfLab limits between the 5% steps; a screen reader; other browsers; whole-site build, repository and content checks.

## Corrections

By the author, 24 December 2026, after closure round 1. Each finding was checked before anything was changed. No training was run again.

### Blocking

1. **LLaVA-NeXT rows: confirmed.** The page now prints counts with empty border removed and line-end rows added: 2,256 (page), 2,242 (lower half), 1,752 (part). Changed in `page_to_rows.py`, its output, the browser model, the line lab, the text of section 3, practice 1 (2,516 for the board, 1,752 for the cut), the reference and the data note. The opening story, the drawings and the context sum use other rules and did not change. The picture strips are not affected. `check-rows.py` compares the program with the function in the installed transformers library (5.5.4): 20,008 sizes with the grids of the announcement and again with the library's shorter default list. No difference in either list.
2. **Gemini row: confirmed** on the card. All four rows were read again:
   - OpenAI: the system card is titled "GPT-6.3 Astra", dated 11 December 2026. The lesson uses this name. "GPT-6 Astra" is another, earlier model; OpenAI's guide to pictures gives its counting rule for that one only. The author's report named both. The reference now says that the tables of the guide give no rule for GPT-6.3 Astra; the guide does use the name in code samples.
   - Google: instruction examples, reinforcement learning and human preferences are named now.
   - LLaVA-OneVision-1.5: **the row was incomplete, which the review had not listed.** The report adds a second public instruction set (FineVision) and a separate version with reinforcement learning on about 67,000 examples. Added.
   - Qwen3.8-27B: the card names "Pre-training & Post-training" without steps. Added, with the release date of 14 August 2026 from the maker's project page.
3. **Habit and neighbors: confirmed** from the saved answers with a script of our own. 429 drawings: 55.5 and 53.8% against 36.7%; without the habit, 844 drawings: 39.7 and 35.0% against 39.3%. (The review prints 53.9; it is 231 of 429 = 53.85, shown as 53.8 by the program and the page.) `score_answers.py` prints it as looked up afterwards; the page has a paragraph on it, says that it was not planned, and says that two runs show the pull but not its usual strength. The sentence about the empty shelf and the data note are corrected.
4. **Early Fusion link: confirmed,** linked.
5. **People in pictures: confirmed.** New passage in section 8 on who keeps the picture, consent, covering or cutting, not asking who a person is, and medical pictures, and a seventh question. Read for it: OpenAI's page on data sent by developers (no date), its usage policies (17 December 2026), its guide to pictures; Google's terms for the Gemini API (23 March 2026). "Do not ask who a person is" is the lesson's advice, not a maker's rule, and is worded so.

### Minor: all eight done

1. Floor of a blind pick (44 and 42%) and the link to the numbers in the drawing.
2. Practice 2 follows the guide's formula: 1824 x 1368, 2,451 squares, 2,942 tokens, 6.8 pixels. The page example of section 3 under the same formula gives 8.9 pixels, "about 9", unchanged.
3. Five models, range of the changes, overlapping 95% ranges for every one (table 5 read again).
4. "Infeasible" is now tied to the related attack.
5. 209 questions, in both places.
6. The covered object: how the network saw it and how it is drawn.
7. Strength of the noise.
8. One clause on the wrong answers of model X.

### Checks after the corrections

- Fresh build; `page-check.cjs` at 390/32, 390/16, 768/32 and 1280/16 without findings, all line-lab states included, all four printed outputs equal to their files. Bullet padding kept.
- Changed passages, table, practice texts, references and the line lab ("tiles and overview") looked at in pictures at 390/32 and 1280/16.
- `check-model.mjs`: 603 pages with 4 rules and 462 score settings, no difference between browser model and programs.
- `check:content`, `check:repository` and the comma-text search pass. No full site build, no other browser than Edge, no screen reader.
- `page_to_rows.py --library`: run with the installed library, same grids, sizes and row counts for all three cuts.

## Closure (round 2)

**Result: ACCEPT.** Fresh build (port 7387). All five blockers and all eight minors of round 1 are resolved in the text; the changed passages were looked at on the built page.

**Checked again**

- **LLaVA-NeXT rows.** Own calls to the installed library's counting function: 2,256 / 2,242 / 1,752 for the three cuts, 2,516 and 1,752 for practice 1. On 4,000 random sizes (80 to 5,000 pixels) the program and the library agree every time when both get the page's grid list in the same order; the browser model agrees on 1,125 of the sizes. Text, lab, printed output, practice and reference agree.
- **Pull of the habit.** 429 drawings: 238 and 231 answers, 55.5 and 53.8%, against 36.7%; 844 drawings: 335 and 295, 39.7 and 35.0%, against 39.3%. Marked as looked up afterwards; text, drawing and program output agree.
- **Sources opened.** This round: Qwen3.8 project page (14 August 2026) and model card, LLaVA-OneVision-1.5 (22 million examples plus FineVision; reinforcement learning on about 67,000), OpenAI's picture guide (tables name GPT-6 Astra only), OpenAI on data sent by developers, usage policies (17 December 2026), Google's API terms (23 March 2026). The Gemini 4 Argon and GPT-6.3 Astra cards were read in round 1 and compared with the changed rows, not opened again.
- **Practices 1 and 2** solved again: same answers.
- **Labs with own rules.** 1,482 states at 390/32 and 282 each at 768/32, 1280/16 and 390/16: no difference. Largest distance from a control to what it changes: 566 of 844 pixels (390/32), 625 of 900 (768/32).
- **Page.** Figures, labs, tables and changed passages looked at in pictures at 390/32 and 1280/16; all table rows present; list padding present at 390/16 and 390/32; no sideways overflow, no green; four printed outputs equal to their files; three programs rerun with identical output; 47 of 47 hashes match.

**Minor, open**

1. Practice 1 (line 265) says "2,516 rows in the released code" for a grid of 4 × 1. The counting rule gives that, and LLaVA-NeXT's post lists the grid, but the installed library's default grid list stops at three tiles in a line and gives 1,598 rows for this board. Suggested: "(2,516 rows, counted by the rule of the released code)". The task fixes the grid, so its answer stands.
2. Section 3 (line 86) names GPT-6 Astra without saying that it is not the GPT-6.3 Astra of section 8. The table and the reference do say it. Suggested: "For GPT-6 Astra, an earlier model than the one in section 8, ...".
3. The lab and printed output of section 3 show 1,752 rows for the small cut, the same number as the last count in practice 1, because both fill 2 × 1 tiles. The task still asks for the letter heights and the count is derived in the solution. No change needed.

**Not checked:** no training rerun; practices 3 to 8 not solved again; no screen reader, no other browser than Edge, no full site build.


**Coordinator, 24 December:** minors 1 and 2 of round 2 applied (practice 1 names the counting rule; section 3 says that GPT-6 Astra is an earlier model than the one in section 8). Minor 3 left as it is, as the reviewer suggests. The lesson waits for Vision-Language Models before it is integrated.
