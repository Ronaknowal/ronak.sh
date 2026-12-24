## Author record

New lesson, 24 December 2026. Ten teaching sections, eight practice tasks, 14 drawings, 3 labs, 7 programmes (one, `library_routes.py`, not run). Design, sources and the answer to each of the ten required design-review changes are in `research.md` ("Stage 2 decisions"). This is the author's own record, not a review.

**What the runs showed** (RTX 2060, all runs on this one device; outputs verbatim in `public/learn-code/machine-translation/results-*.txt`)
- Spanish-English, one seed, 504 test messages: greedy chrF 57.7, BLEU 28.0. The beam setting chosen on development data gains +1.6 chrF [+0.7, +2.4]; in BLEU +1.1 [-0.1, +2.1], so no difference found there.
- Transfer to Catalan, four training sets by three seeds, 1,500 steps each: chrF 30.7 alone, 27.3 with a blank source, 38.3 with Slovak, 42.5 with Spanish. All six paired intervals exclude zero.
- The blank source scored below Catalan alone. The page offers fewer Catalan batches as a possible reason and says it was not tested.

**Choices made after seeing something**
- The model size was raised (width 160 to 256) after two pilots on development data, before any run that is reported. Steps were cut from the design's 6,000 and 1,800 to 3,000 and 1,500 to fit the ten-minute slots; fixed before the comparison. ~~No test score was looked at.~~ (Untrue for the design stage, corrected in round 1: the first small Catalan model had been scored on the 600 final messages.) The mixtures were still rising at 1,500 steps; the page says so and gives the pilot's further gain (42.7 to 45.5).
- Three transfer runs (alone 1, blank 2, Slovak 1) were paused and continued from a checkpoint.
- The seven translations in section 3 were picked by hand from 14, and the page gives the count for all 14. The five lab messages were picked because their winner changes or because they fail.

**Checks on the lesson's own build (`dist-translation`, port 7303)**
- 390, 768 and 1280 px, each with a 16 px and a 32 px default font, all labs stepped: no page overflow, no scrolling equation, no overlapping or cut label, no label under 12 px, no console error, no KaTeX error. The tool's remaining lines are program code (`<null>`, `\w`, `\n`) and the arrow behind the filled box "New".
- At 390/32 the candidate lab is 865 px from the top of its drawing to the bottom of its controls, on an 844 px screen; controls to readout is 650 px.
- After that sweep one paragraph of section 9 gained two sentences; the rebuilt page was checked again at 390/16, 390/32 and 1280/16.
- Drawings and labs looked at in screenshots at 390/16, 390/32 and 1280/16; the transfer drawing again with its final numbers at 390/16 and 1280/16.
- The labs' BLEU, chrF and Model 1 agree with the Python programmes.
- Practice numbers recomputed by script. `leak_check.py` finds only the common fraction 4/7 and the sentence on slipping by one row (section 1), which practice 2 applies.
- No sample pair and no quoted sentence on the page equals a message in the Blender 4.5 catalogues (Spanish, Catalan, French, Slovak, German; compared without case and final full stop).
- All outside links answer; internal topic ids are in the manifest, except one lesson marked "(planned)".
- `npm run check:content` and `scripts/find-jsx-comma-text.mjs`: pass.

**Limits**
- An AI assistant wrote the Spanish and German text. The words were checked in dictionaries; no native speaker has read it. The page says so for the pairs.
- One collection, short interface messages, one reference, one seed for the Spanish-English model, one close and one distant language.
- Training was not run to the end on a processor; only its start was. An estimate of hours comes from about 4.3 s per step.
- sacreBLEU, COMET and `library_routes.py` were not run. Amrhein and Sennrich, Aharoni and colleagues and NLLB are cited from their abstracts.

## Closure (round 1)

24 December 2026. Independent reviewer; no lesson file was edited. Own build `dist-mtreview`, port 7358, newer than every source. All 24 ledger hashes match and cover every file in the program folder. **Verdict: NOT ACCEPTED (4 blocking).** Scripts are in `scratchpad/closure/mtrev/`. Line numbers are those of `machine-translation.jsx` unless another file is named.

### Blocking

1. **Section 1 names the wrong kind of damage as the worst (41, with the drawing and lines 40, 47, 59).** The page says the worst kind "was the first, with English source sentences copied to the target side". Khayrallah and Koehn translate from German into English (their section 5.3). The harmful pairs have the *German source* copied to the target: 27.2 to 17.6 at 5%. The other direction, English standing on the source side, is a separate row of the same table and did almost nothing: 27.2, 27.0, 26.7, 26.8, 26.9 at 5 to 100%. The page's "first pair" is exactly that harmless kind: in a Spanish to English collection, English stands on the Spanish side. So do Blender's copied messages when we translate into English. A learner takes away the reverse of the finding.
   Fix: say "German source sentences copied to the target side", and that English on the source side hardly mattered. Then either show a copied *target* in the drawing and the sample ("Imprimir la foto | Imprimir la foto"), or say plainly that our first pair is the mild direction, and that it becomes the harmful one if the same pair is used from English into Spanish.

2. **"Catalan alone" is not a fair baseline, and the sizes of the transfer gains rest on it (144, 275, 293 to 299).** Width 256 with 3+3 blocks was chosen on 17,040 Spanish pairs, then given to 1,667 Catalan pairs. The author's own first Catalan model (`mt/work/ca2k.pt`: width 160, 2+2 blocks, 2,400 steps, one seed) is better. I translated the same messages with it and scored them with my own code:

   | Catalan pairs only | development chrF, 244 | test chrF, 504 | test BLEU |
   | --- | --- | --- | --- |
   | page's model, three seeds | 29.1, 29.3, 29.7 | 30.0, 31.3, 30.7 | 8.9, 8.4, 8.0 |
   | **earlier small model** | **34.4** | **35.6** | **9.9** |

   Against it the leads shrink: Slovak +2.7 [1.2, 4.2] instead of +7.6, Spanish +6.9 [5.5, 8.4] instead of +11.8. "It adds 7.6 points" and "about two thirds of the gain" do not survive; the order does. Limits of my check: one seed, and that model also saw the 333 Catalan pairs of more than ten words and has its own vocabulary of the same size. "Catalan alone had almost levelled off" (299) does not show that it had reached what these pairs allow. The learning rate also falls to 5% by step 1,500 in every arm.
   The page mentions this very model at 144 only as a failure with BLEU 8.6. It does not say that it was a *Catalan* model, nor that it was scored on the final 600 test messages. The two splits are identical (600 of 600), so "No test score was looked at" in the author record is not true for the design stage.
   Fix: choose size, steps and dropout for Catalan alone on development data, with the same care for the mixtures (at least the small and the large size for each), run three seeds, and rewrite numbers, drawing, table and list. Give the old result as well and say why it changed. Correct 144 and the record.

3. **The scores have no floor, and the blank-source control is unfair in a way its own source describes (270 to 300).**
   - Neither simple baseline is on the page. Mine, same 504 messages and same scoring:

     | Method | chrF | BLEU |
     | --- | --- | --- |
     | any training message at random | 11 | 0 to 0.3 |
     | copy the Catalan source | 25.1 | 2.7 |
     | English of the nearest Catalan training message (setting chosen on development data) | 30.2 | 7.3 |
     | the same search in Catalan and Spanish pairs together | 31.5 | 8.7 |
     | for Spanish: copy, nearest | 25.1, 39.1 | 2.8, 13.1 |

     The page's trained "Catalan alone" beats looking up the nearest message by 0.4 [-1.1, +1.9]: nothing found. The blank-source model scores 2.9 *below* the lookup and only 2 above copying. The Spanish mixture (+12.3) and the Spanish model of section 3 (57.7 against 39.1) are clearly real. Without these rows a reader takes 27 to 31 for weak translation.
   - The blank arm mixes 17,040 blank pairs with 5,001 Catalan ones, 3.4 to 1. Sennrich and colleagues, cited in section 8 for this control, used 1 to 1. They warn that a network "unlearns" its use of the source when the ratio is too high (section 3.1), and report lower BLEU at higher ratios (footnote 10). So the harm is a known effect of the mixing ratio, and "Is it the extra English? Not in this test" answers a loaded question. The page offers only "saw each Catalan pair far less often ... not tested" (299).
   Fix: add the copy and nearest-message rows to the table with one sentence. Rerun the blank arm at 1 to 1 (5,001 blank pairs, or resampled each pass), or keep the present arm and say beside its result that the source advises against this ratio and why, without the "Is it the extra English?" conclusion.

4. **List numbers are cut off on a phone with large text (76 and 207).** Both `<ol>` have no left padding. At 390 px with a 32 px default font only the right edge of "1." and "2." is on the screen (looked at in both sections); the letters of the candidate list are fine. The module brief asks for this padding by name.
   Fix: give both lists left padding of about 1.6em, as the candidate list has, and look at each at 390/32.

### Minor (same round)

- **BLEU, "no difference was found" (245).** 97% of my draws favour the beam and the interval is [-0.1, 2.1]. Add that this is not evidence of equality; at present only practice 5 says so. The whole chrF gain is recall: precision 59.9 both times, recall 57.2 to 59.2, so the outputs got longer, not more exact.
- **The AI note comes too late.** It stands at line 43 and covers the 57 pairs only. The Spanish and German of the opening drawing (28), the 14 messages (183) and the lab messages are "written for this lesson" with no word on who wrote them or that no native speaker read them. One sentence at 28 covers all. "By the judgement of the lesson's author" (183) should say it was an AI too.
- **Near copies.** 94 of the 504 test messages differ from a training message in one word (32 of them have four or more words), although 64 gives "two messages may differ in one word" as the case that is grouped. 5 Spanish test messages equal a Spanish training message with another English side. The order of the four arms holds on the other 410 (29.6, 26.6, 37.5, 41.7), so say the count and that.
- **A sample row almost equals a Blender string.** "No es posible abrir el archivo" equals a Spanish catalogue message apart from the closing placeholder (the English side differs). It is ordinary wording and probably chance, but the author's search missed it because of the placeholder. Reword the row and rerun `prepare_data.py` and `align.py`. `research.md` still quotes a real catalogue sentence with a model output; remove it.
- **`low_resource.py --report` without saved runs crashes** (IndexError in `report`). Print what is missing and stop.
- **Shorter route:** "greedy decoding" (300) and "95% interval ... excludes zero" (278 to 293) are explained only in sections 4 and 7, which the route skips. A half-sentence each in section 9.
- **Seeds:** three only. By seed: Spanish 12.9, 10.9, 11.7; Slovak 9.2, 6.7, 7.0; blank -3.0, -3.4, -3.6 against Catalan alone. A resample of three runs is narrow; a t interval on the three gives Slovak [4.2, 11.0]. The signs hold; say that three runs is few.
- **Paused runs** are visible in `results-low-resource.txt` but not on the page. One clause is enough.
- **Candidate lab:** the letters A to H do not appear in the drawing, although the CSS comment and the description use them, and F and G of the first message lie on one spot. With exponent 2 several scores print alike (-0.065 four times); print more digits. At 390/32 the chosen sister message is cut to "mercad".
- `results-prepare_data-blender.txt` lacks the program's last line ("wrote blender-split.json ..."), while the README calls the files complete.

### Checked and sound

- **Scores.** My own code, corpus level: BLEU with orders 1 to 4, `\w+` or single punctuation marks as tokens, case kept, no smoothing; chrF with character orders 1 to 6, spaces removed, precision and recall averaged over orders, beta 2. From the saved counts per message: greedy 57.7 and 28.0, beam 59.3 and 29.1, differences 1.6 [0.8, 2.3] and 1.1 [-0.1, 2.1]; all twelve runs, all means, all six differences, as printed. The width and exponent were chosen on development data only (read in the code). Greedy has nothing to tune. The largest exponent won, and the page says so.
- **By length** (3, 4 to 5, 6 to 7, 8 to 10 words), the order blank, alone, Slovak, Spanish is the same in every band and every seed.
- **Overlap of strings:** 20% and 4% of word forms confirmed (Catalan shares 9% with the English side). No test message in English, and no Catalan one, occurs in training. 21% without a run of four confirmed.
- **Continuation:** optimiser, random states, epoch, place in the epoch, best checkpoint and step are saved and restored, and the batch order is rebuilt from seed and epoch. Sound.
- **Blender:** my own search over 222,585 strings in nine languages (every run of 3 to 12 words, then near copies): no other match of a whole sentence in page, programs, outputs, sample or candidates. The data note says what was trained on, that no weights are offered, and under which licence.
- **Hand cases:** both alignment drawings, the counting rounds in exact fractions, 7/11, the edit table, 0.541, the exponents where winners change, brevity penalty. Practices 1 to 7 solved: right, no tie or second fair answer found, none answered in the body, outputs or labs (4/7 occurs with another meaning); 8 is open and its criteria are fair.
- **Language:** every Spanish and German sentence read by me, who am no native speaker either. No wrong form found. Doubtful only in style: "por correo" for email (could be post), "Usar letras azules", and "Abrir el archivo nuevo" with a definite article.
- **Sources:** Stahlberg, Kocmi 2021, Zoph, Hoang, Voita, Stanovsky, Post, Sennrich's figures and WMT26 agree with the author's saved papers. Amrhein, Aharoni and NLLB: abstracts opened again; the page claims no more than they carry.
- **Opening:** visible, after the route note, not in a panel; section 1 reads on from it.
- **Page:** all 175 lab states (13 rounds by 4, 5 messages by 21 exponents, 18 texts including empty, emoji and very long) agree with my own rules at 390/32. No overflow, touching label, small label, formula error or console error at 390/32, 1280/16 and 768/32. The one line reported "through New" lies behind a filled box. Largest gap from a control, 390/32: 503 px to a drawing, 663 px to the candidate list, against 844. The candidate lab works on that screen: slider, plot and winner are in reach together. No green; every hue has a word or a mark beside it.
- **Outputs:** all six shown outputs are verbatim in the result files with their line breaks. `prepare_data.py`, `metrics.py`, `align.py` (sample) and `context.py` rerun: same text, apart from the minor above. `library_routes.py`: calls plausible; `length_penalty` checked in the installed Transformers 5.5.4; sacreBLEU and COMET are not installed.
- **Neighbours** are linked, not taught again; Multilingual NLP is marked "(planned)" and only its boundary is stated.

### Not checked

- The saved Spanish model was not decoded again: my job waited behind about 40 others and I withdrew it. Its scores were recomputed from the saved counts. The transfer models and their translations were not kept, only counts.
- `align.py --blender` and the MiniLM column were not rerun. No model was trained.
- 1280/32 was not opened by me; at 390/16 and 768/32 only my scripts looked, not I. Firefox, Safari and phones were not tried. The outside links were not all reopened.

## Corrections (round 1), 24 December 2026, by the author

**Blocking**
1. **Khayrallah and Koehn.** Read again in the paper (Table with "Untranslated"). Section 1 now says German source sentences on the English side (27.2 to 17.6 at 5%), and that English sentences on the German side left the score between 26.7 and 27.2 at every amount. The drawing, the sample pair and the program output now show a copied *target* (Imprimir la foto on both sides). The text on Blender's copied messages says that they are the mild direction for us. The other published figures were compared once more with the saved papers (Stahlberg, Post, Kocmi 2021, Koehn 2004, Sennrich, Hoang, Edunov, Zoph, Johnson, Voita, Stanovsky, WMT26, Brown): no further error. Amrhein, Aharoni and NLLB were not reopened.
2. **Fair comparison.** Plan with candidates, rule, seeds and readings in `research.md`, 24 December, 04:43, before any run; the 16 trial results and choices there before the final runs. Four trials for each training set, then three seeds: **28 trainings**, all on the RTX 2060. The test set is new: 1,000 messages from the old training part, on which no model had been scored; near copies and one-word neighbours removed from training. The page says that it is a second attempt, that test results caused it, and that the early model had been scored on the final messages.

   | chrF | first attempt, 504 old test messages | now, 1,000 fresh ones |
   | --- | --- | --- |
   | copy / nearest message | not given | 25.0 / 28.4 |
   | Catalan alone | 30.7 | 33.9 (33.7 to 34.1) |
   | + blank source | 27.3 | 34.2 (33.6 to 34.5) |
   | + Slovak | 38.3 | 41.0 (40.8 to 41.1) |
   | + Spanish | 42.5 | 44.7 (44.3 to 44.9) |
   | Slovak, Spanish over alone | +7.6, +11.8 | +7.0 [6.3, 7.8], +10.8 [9.8, 11.7] |
   | blank over alone | -3.3 | +0.2 [-0.5, 1.0], no difference found |

   The two columns use different test messages and different mixing ratios. The large model won for Catalan alone too; dropout 0.4 and longer training made the difference there. "Two thirds of the gain" is gone; the page gives the two numbers.
3. **Floors and ratio.** Both floors are in table, drawing and text of section 9, and for Spanish in section 3 (25.1 and 39.1). All mixtures are now 1 to 1, which the page states with Sennrich's warning. BLEU does show a small gain for the blank source (+1.4 [0.6, 2.2]); it is given beside the chrF result. These BLEU intervals were added after the chrF result was seen.
4. **Lists.** Plain lists have left padding (2.2em for numbers, 1.1em for bullets, by the coordinator's later message). Both numbered lists looked at at 390/32: numbers complete.

**Minor**
- BLEU: 97% of the draws favour the beam, not evidence of equality; the gain is in recall.
- The note that an AI assistant wrote all Spanish and German, unread by a native speaker, stands at the first drawing; section 3 says that the judge was an AI too.
- One-word neighbours: my count is 104 of 504 (a word changed, added or left out); the reviewer's is 94. On the other 400 the Spanish model scores 55.6. The transfer test no longer has any. The five equal Spanish sources are not mentioned on the page.
- Sample row reworded (No es posible abrir la foto), `prepare_data.py` and `align.py` rerun; the new search also ignores placeholders: no match. The catalogue sentence and output are gone from `research.md`.
- `--report` names what is missing and stops. The vocabulary of the transfer test has its own file name, so that running `translate.py` first cannot change it.
- "Greedy" and the 95% range are explained in section 9. Three runs are called few.
- Paused runs: none of the new ones was paused, so there is nothing to state.
- Candidate lab: letters beside the marks (close marks share a label), four digits, short menu names, full message in the readout.
- `results-prepare_data-blender.txt` has its last line.
- Checkpoints are written to a temporary name and renamed. Six training steps with old and new `translate.py` gave identical weights, so the section 3 results stand.

**Coordinator's additions:** opening story as visible text after the route note; both "(planned)" remarks gone; "We use Spanish messages"; links for "sentence model" and "multilingual encoder". The heading of section 5 is unchanged. No "next lesson" wording was found.

**Checks:** own build on port 7303. 390/32, 390/16, 768/32 and 1280/16, every state of the candidate lab (5 messages by 21 exponents) and the other labs stepped: no page overflow, cut or overlapping label, small label or console error; no KaTeX error at 390 and 1280. After one last sentence edit, 390/32 and 1280/32 were swept again with the same result. The sweep still reports the dashed line behind some letters; the letters have a dark ground, and I looked at 15 states: readable. Looked at: opening, both numbered lists, the damage drawing and the result list at 390/32, the result drawing at 390/16 and 1280/16. At 390/32 the candidate lab runs 865 px from the top of its drawing to the bottom of its controls, on an 844 px screen, as before. Every output on the page is in a result file word for word. `npm run check:content` passes.

**Not checked:** no native speaker; `translate.py` was not retrained; `align.py --blender` was not rerun (its input did not change); other browsers and phones.

## Closure (round 2)

24 December 2026, same independent reviewer; no lesson file edited. Own build `dist-mtreview`, port 7358, newer than every source. All 24 ledger hashes match. **Verdict: ACCEPT.** No blocking defect is left; three optional sentences are listed below.

**Round 1 findings**
1. Noise direction: fixed in text, drawing, sample, program output and the Blender remark. Checked in the paper's table: 27.2 to 17.6 at 5% for the German source on the English side; 26.7 to 27.2 for the other direction.
2. Baseline: fixed. My own check: the early small Catalan model, on the 826 fresh messages that neither occur in its training pairs nor differ from one of them in a single word, scores chrF 33.1. The new Catalan-alone runs score 34.1, 33.7, 33.4 there: +0.6 [-0.4, 1.7]. The new baseline is no longer behind it.
3. Floors and ratio: fixed. Copy 25.0 and nearest 28.4 reproduced; five look-up settings of mine give 25.9 to 28.4. The blank arm is at 1 to 1, and its claim now fits its result.
4. List numbers: complete at 390/32, looked at in both lists.
- Minors: all fixed, or answered with a good reason. The model of section 3 scores 55.6 on the 400 other messages, as the page says.

**New numbers.** Recomputed from the twelve saved output files with my own BLEU and chrF, not only from the counts. All runs, means, differences and floors agree with table, drawing, text, data file and stored output. My intervals draw the runs of the two methods independently and differ by at most 0.2 at any end. A t interval over the three runs keeps every sign, except blank minus alone in chrF [-1.1, 1.5]. Slovak and Spanish stand above the other two, and Spanish above Slovak, in every length band and every run. `--report` run on a copy of the saved counts gives the stored text.

**Protocol.** File times agree with the record: 16 trials from 08:16 to 15:26, first final run 15:30. The feeder script follows the written rule, and the four chosen settings follow from the trial scores. The 1,000 fresh messages all come from the old training part; none is among the 600 old test messages. None equals a training message or differs from one in a single word, in English. No Catalan, Spanish or Slovak source text is repeated either. 17 of them differ in one word from a *development* message; without these the means are 33.8, 34.0, 40.8 and 44.6. The page says that this is a second attempt, that test results started it, and what was wrong before.

**Near copies, 104 or 94.** Cause found, no error on either side. I counted only a *changed* word and kept punctuation marks as tokens: 94. Without punctuation 96 have a changed word; with a word added or left out as well, 104. The page's wording fits its own count.

**Page.** 390/32, 390/16 and 1280/16: opening visible and in no closed panel, no page overflow, formula error or console error. All 175 lab states agree with my own rules at each size. The dashed line that the sweep reports lies behind letters with a dark ground; readable. The candidate lab at 390/32 is acceptable: the slider is 16 px above the readout and 503 px below the plot. With the slider in view, only the top of the plot is out of view. Below the site header about 790 px are usable, so 865 px do not fit whole. This occurs only at double text size on a small phone, and the readout and list name the winner. At 390/16 the same distance is 514 px.

**Optional**
- Section 9: say that equal steps mean that a mixture sees each Catalan pair about half as often as Catalan alone does. This bears on the blank-source result.
- Section 9: name the 17 neighbours among the development messages.
- Section 1: say what "in only one word" includes.

**Not checked:** nothing was retrained; no native speaker; 768 px and 1280/32 not repeated in this round; other browsers and phones.
