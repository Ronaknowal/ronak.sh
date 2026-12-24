## Author record

New lesson, 24 December 2026. Eight sections, eight practice tasks, eight drawings, three labs, five programs. Decisions, sources and the answers to the
twelve design-review items are in `research.md`.

**Runs**
- `plan.json` was written before the first real training. Twelve trainings on the processor, one thread, 1,500 steps, 111 to 231 seconds each.
- Changed before any training: one thread instead of four; 1,500 steps instead of 3,000, by the rule in the plan (3,000 would have taken 321 to 450 s).
- The timing mode stopped once with a division by zero at exactly 100 steps. Repaired; the real trainings are not affected.
- `compare.py` got a separate `simple` mode for the models without a network after the plan was written and before their scores were seen. Its methods did not change.
- Every test answer is in `runs/*.npz` and `simple_answers.npz`. The weights are not saved.

**Results:** the table is in `research.md`. In short: adding is enough for Same and Add up and stays at guessing on Flip; every design in which the
inputs meet learns Flip, the late ones too; Look up was learned in one of twelve trainings.

**Please look at this.** For Look up the reading fixed beforehand (interval over 36 test arrangements, two seeds averaged) would say that one stream is
better than late with all rows: +23.5, from +20.5 to +26.5. The page does not say so, because the lead is +3.3 with one seed and +43.7 with the other.
This departs from the fixed rule, in the cautious direction. The page tells the reader why and calls the question open.

**Checks on the lesson's own production build**
- 390/16, 390/32, 768/32, 1280/16 (Edge, real 32 px default font): all 88 tested lab states at each size. No overflow, no label on a label or a line, no
  scrolling equation or table, no KaTeX error, no console message. Smallest label 14.4 px. Program listings scroll sideways inside their box.
- After that sweep two things changed: one sentence beside the invented log and a percent sign on the results axis. The last build was checked again at
  the four sizes, with the lab states only at 390/16.
- The 88 states are a sample for two labs (14 of the 4,802 settings of the four scores; 50 settings of the growing maps) and all 24 of the third.
- All drawings were looked at at 390/16, 390/32 and 1280/16.
- JavaScript against Python: 72 states of the growing maps to 6e-17; best of four cases 3 and 4 in both. Python against PyTorch's attention: 6e-17.
- `npm run check:content` and `scripts/find-jsx-comma-text.mjs` pass. The four links into sections of other lessons land.

**Found and fixed:** a sign with 14 instead of 16 dark cells gave the place away in 86% of the drawings (before any training); a label under a grid line in
the learning-rate drawing; "drawing" and "picture" mixed in one program.

**Limits**
- Two trainings for each design cannot rank them on Look up. More, perhaps longer, trainings would be needed; the approved limit was twelve.
- Row widths differ between designs (32, 24, 24, 22), because the number of weights is the same.
- The simple methods were told place and signs of the training drawings, the networks were not. The page says so.
- 77.1% for adding on Look up is the best found by a search, not a proven limit.
- Practice answers were compared with the page by reading, not by a program. Practice 4 uses the same reasoning as section 3 on other numbers.
- Chameleon and Wortsman were read as quoted sentences through a page reader, because the PDFs were too large for it. Qwen's blog post gave only its title.
- The settings files of the released Llama 4 models were not opened. Brown and others (November 2026) is a preprint without a known review.
- No screen reader, no browser but Edge, no full site build.

## Closure (round 1)

Verdict: NOT ACCEPTED. Independent reviewer, 24 December 2026; own fast build of the final files, own scripts, saved scores recomputed.
Line numbers without a file name are in `src/learn/data/topics/early-fusion.jsx`.

The experiment, its numbers, the hand arithmetic and all eight practices are sound. Eight defects block; all are local and need no new training.

### Blocking

1. **The digit study is misreported (lines 154 and 315).** "With real digits, one stream did best" and "compares one stream with a separate picture memory". In
   Interleaved / Cross-Attention Architectures (section 6) the winner, Flat, "has no attention: a plain network receives all 64 pixels and the question". It has no rows, so by section 1
   of this lesson it is not one stream. Fix: "a plain network without attention, given the pixels and the question together, did best".
2. **"Not stated ... any trouble during training" (line 248) is wrong for a page the lesson cites.** Meta's launch post says that the biggest challenge in post-training Maverick was
   keeping a balance between several input modalities, reasoning and conversation, and tells how they changed the pipeline. Fix: "any trouble during pre-training", and add the post-training remark as "maker says".
3. **"In both, 'early' means that patches pass one simple map" (line 210) is wrong for Brown and others.** They call that design "encoder-free" and use "early" for the first layers of
   the shared part. The lesson's own rule is to use the words only with their source. Fix: "Shukor calls it early fusion, Brown calls it encoder-free".
4. **"The loss on Look up was still falling at the end of several" (line 100) rests on noise.** The log has three readings, each from one batch of 64 examples. For seed 0 the last batch was an easy
   one: a perfect reader that does not know the corner would have loss 0.739, 0.776, 0.720 on the three. On 8,064 training examples the final loss is higher than on that batch in
   eleven of twelve runs (late, one vector, seed 0: 0.843 against 0.737). In nine of those eleven it is above 0.787, what the corner-blind reader gets; the test loss is 0.89 to 0.95.
   The learning rate was also down to zero by then. Fix: drop the clause; say "whether more steps would help we did not test". Correct the same sentence in research.md.
5. **The departure from the fixed reading is not on the page (lines 99 and 100).** The decision is right (see below), but only research.md and the author record say that the rule set beforehand
   would have called +23.5 a difference. Fix, one sentence: "By the rule we had set beforehand, this interval would have counted as a difference. We dropped that reading after seeing the two trainings."
6. **Bullets are cut in half by the screen edge at 390/32**, in all four plain lists. `early-fusion-reader.css` line 57 pads only `ol`. Fix: 1.2em left padding for plain `ul`, not for `.ef-key` or the table cards.
7. **AddLab: the slider "Made" is more than a screen from the label it changes at 768/32:** 1,035 px, screen 1,024. At 390/32 it is 823 of 844. Fix: sliders two abreast, or the tighter controls also at that width.
8. **Line 102 does not match AskLab.** "The last examples of each kind were picked because at least one network is wrong there" is false for Same: examples 5 and 6 read "All four networks are right here"
   (no network is wrong on any of the 2,016). Fix: "of each kind except Same, where no network was ever wrong".

### Minor (same round)

1. "(planned)" is out of date for Multimodal LLMs (line 316) and Any-to-Any Models (lines 250 and 316): both are in the manifest. Vision-Language Models is not. Keep the links without anchors.
2. The table at line 224 has an empty first heading; as cards at 390/32 every card starts with a lone ":". Headings that end in "?" become "?:" (section 7).
3. Empty cells in the table at line 87 should show "—".
4. GrowLab at 390/32 breaks "× 1" between sign and number. Use a no-break space.
5. The adding limits are exact. I enumerated all 4,488 types of note preferences for four corners and three signs (the known complete number): the maximum is 237 of 324 and 111 of 144. The page may say "the best possible". Until it does, "best we found" is true.
6. Each design chose a rate at an edge of a grid of two (0.003 for one stream and added, 0.001 for both late joins). Say so. At 0.003 the one-vector design had 99.9 on Flip with seed 0, not 96.7, so "slightly behind in one training" also depends on the rate.
7. Say that every test arrangement differs from six training arrangements in only one corner. "Never occur in training" is true, but they are close.
8. Line 243: "about one model". The paper studies two, and finds the same in Inkling-Small.
9. The check at line 68 lets one sum be exactly 0, which the lab above it counts as wrong. Use −2 for "no breaking glass".
10. Practice 5: a calm rerun shows that the higher rate was needed, not that it alone was enough. "and the rate is" goes one step too far.
11. The page does not mention that 3,000 steps were planned, with 1,500 as the fallback if a run took over five minutes. Half a sentence.

### Checked and sound

- **The judgement on Look up is right.** Own interval 20.5 to 26.4; leads +3.3 and +43.7. The 36 arrangements were drawn again, the trainings were not, so it says nothing about a third training. The lesson drawn from it is correct.
  The rule's date cannot be proved: plan.json holds the interval, not the reading, and research.md was edited later.
- **Twelve trainings:** accuracies, known and new pairs, losses, choice of rate and all 16 differences recomputed from the saved scores. File times fit the account (plan 06:34, first run 08:12). Weight counts derived from the formulas: 27,570, 27,634, 27,522.
- **Floors:** 59.0% is the exact limit for the drawing alone. A better simple rule exists: matching the six known sign shapes reads every corner, 100% on Look up. It is told the shapes. It supports "the drawing holds the answer".
- **Hand numbers and labs:** all table values, the factor 43, practice 3; JavaScript against own code over 50 GrowLab states (4e-16) and all 4,802 AddLab states. All 24 AskLab examples match the saved scores and the rule for picking them.
- **Practices** solved; practice 2 by brute force (rule 1 all six; rule 2 five, and any one of the four cases can be the wrong one, as the solution allows). No leak found. The short route carries practices 1 to 4 and 6.
- **Sources opened:** text of Brown (tables 2 and 22, sections 5 and D.4), Shukor (table 4), ViT-22B, NEO, Gemma 4, Harwath, the 2017 survey; through a page reader Chameleon 2.3, Meta's post, card and code, Qwen's card, Wortsman's abstract. Apart from items 2 and 3, the numbers and labels I compared hold.
  The library comment on Maverick is there (5.5.4). Nothing on the page needs the unopened settings files.
- **Scope:** early fusion is nowhere called better in general; the Flip result is limited to this small task.
- **Browser** (390/16, 390/32, 768/32, 1280/16): all 24 and 50 states of two labs at each size, 400 AddLab states at 390/32 and 60 at the others; no wrong readout, no label on a label or line in the states tested, no page overflow, no console message, no green,
  every control works by keyboard. The three outputs equal their files with line breaks. Opening story visible. Ordered numbers whole. No table hides rows. Drawings and tables looked at in 390/32 and 1280/16.
- 47 of 47 hashes match, no unlisted file. `check:content` passes. `add_two_scores.py`, `growing_scores.py` and `four_designs.py check` give their shown output.

### Not checked

No training, `compare.py` or `draw_notes.py` run was repeated. Wortsman beyond the abstract and Chameleon's PDF were not read. The blog post of Qwen was not opened. No screen reader, no other browser, no full site build. At 390/32 the site header covered parts of some screenshots.

Evidence: scratchpad `closure/early/` (calc.py, bound.py, hand.py, fall.py, ex.py, b.cjs, out-*.json, shots/).

## Corrections

By the author, 24 December 2026, after closure round 1. No new training; no saved score changed.

**Blocking**
1. Digit study: both sentences now say that the best model was a plain network without attention (and, in section 3, without rows), given pixels and question together. Section 3 adds that it does not settle the question. No other sentence uses that study.
2. "Any trouble during pre-training". Meta's post was read again; its remark on the balance between kinds of input, reasoning and conversation in post-training Maverick stands on the page as "maker says".
3. Section 6: Shukor "early-fusion", Brown "encoder-free". The whole page was read for "early": section 1 now defines what the lesson itself means by "meet early" (the first question only); the wording on ambiguous words, on Brown's result and on Llama 4 as a "famous example" was changed to fit.
4. The clause on the falling loss is gone: "Whether more steps would help we did not test." research.md corrected in both places.
5. The departure from the fixed reading, its reason and "after seeing the two trainings" stand in section 3.
6. Plain `ul`: 1.2em left padding; `.ef-key` and table cards unchanged.
7. AddLab: sliders two abreast at every size. Spans were measured from every control to every element it changes (table below).
8. "The last two examples of each kind except Same, where no network was ever wrong".

**Minor**
1. "(planned)" removed for Multimodal LLMs and Any-to-Any Models; Vision-Language Models is not in the manifest and keeps it.
2, 3, 4, 9, 10, 11. Done as proposed. For 9 the sums are now 2, −1, −1, −4.
5. Kept "the best we found". The enumeration is not shipped, so the page does not claim it.
6. Done; the 99.9% at the other rate is named.
7. Done; the six one-corner relatives were counted again for all 36 arrangements.
8. Changed, but **not to "the same"**: for pictures the paper (section 3.1.2, figure 2b) says that Inkling-Small behaves differently: almost unaffected up to layer 10, then only slightly sensitive. The page says that.

**Added floor:** `match_signs.py` lays the six known shapes over every corner: 100% on all four kinds (told the exact shapes). "Always the commonest sign", 59.0%, is now a row too. The method was added after the results were known; it changes no conclusion about the networks.

**Checks after the last change to any lesson file** (own build; Edge)

| Size | Screen | Largest span from a control to an element it changes: AddLab, AskLab, GrowLab |
| --- | --- | --- |
| 390/16 | 844 | 431, 476, 375 |
| 390/32 | 844 | 693, 682, 640 |
| 768/32 | 1,024 | 861, 953, 749 |
| 1280/16 | 800 | 385, 430, 304 |

- Changed elements: labels, sums, shapes, slider values and the result sentence. Each slider was set to both ends and the middle, each button pressed. This is the span from top to bottom, both included.
- 88 lab states at each of the four sizes: no collision, no overflow, no bad text, no console message.
- The four outputs on the page equal their files with line breaks.
- Plain lists: padding 38 px at 32 px, 19 px at 16 px, in all four. Whole bullets and numbers were looked at at 390/32; at 390/16 only measured.
- `check:content` and the comma scan pass.

## Closure (round 2)

Verdict: NOT ACCEPTED, for one regression that one line of CSS repairs. Same reviewer, 24 December 2026; own fresh build of the corrected files.
All eight blockers and eleven minors of round 1 are settled. The content is accepted.

### Blocking (regression from the repair of blocker 7)

1. **AddLab at 390/32 breaks two slider names inside the word:** "Outdoor / s" and "Worksh / op". `early-fusion-reader.css` line 60 puts the sliders two abreast; the shared label allows a break at any letter, and name and value no longer fit one line.
   These are the only two split words outside programs, formulas and drawings at 390/32; there are none at 768/32. Proposed fix, one more rule after line 60:
   `.ef-lesson #ef-add-lab .flow-slider > span { flex-wrap: wrap; overflow-wrap: normal; word-break: normal; row-gap: 0; }`
   Tried on the built page: no split word, the value moves below the name, positions in the lab unchanged at 390/32 and 768/32, no page overflow. Update the hash afterwards.

### Minor

1. The page and README do not say that `match_signs.py` was added after the results were known; only the records do. "Before the networks, some methods without one" (line 87) can suggest otherwise. Half a sentence: "We added the last method after the trainings."
2. Line 252: "the first of our three questions cannot be answered by 'early' or 'late'" rubs against the new definition, by which meeting early is that first question. Better: "why the first question alone does not tell when a model really mixes".
3. "Better single input", 48.6 on Look up, stands below 59.0 from another rule that uses the drawing alone. "Better single input, by logistic regression" would remove the puzzle.

### Points handled differently by the author

- **Inkling-Small: the author is right, my round 1 minor 8 was wrong.** The passage is in Harwath and others (not Brown), section 3.1.2, figure 2b: it "again behaves differently from Gemma-4 12B", almost unaffected until layer 10, then slightly sensitive until layer 42. The page matches.
- **"The best we found"** is true and may stay, since the enumeration is not shipped.

### Checked

- **"Meet early":** used with the one meaning of section 1; Shukor's, Brown's, Chameleon's, Meta's and the 2017 survey's words stand with their source. Apart from minor 2, no clash.
- **`match_signs.py`:** run; output identical, 100% on all four kinds. The page says that it is told the exact shapes, and place and signs of the training drawings. No sentence suggests that only a trained model solves Look up. The row "always the commonest sign", 59.0, agrees with my round 1 figure.
- **Dropped reading rule:** plain, directly after "We cannot tell", true to research.md.
- **AddLab:** 400 states at 390/32 and 60 at each other size agree with own code; no overlap. Largest gap from a control to a changed element: 602 px at 390/32 (screen 844), 751 at 768/32 (1,024). Over all labs: 602, 863 (AskLab), 385 at 1280/16 (800), 431 at 390/16 (844).
- All 24 AskLab and 50 GrowLab states at the four sizes: no new overlap; every control works by keyboard; no overflow, no green, no console message.
- The four outputs equal their files with line breaks. No table hides rows. Bullets whole in the four plain lists at 390/16 and 390/32, looked at.
- Changed tables looked at in 390/32 and 1280/16; five changed passages looked at in 390/32, the others read in the source.
- 49 of 49 hashes match, no unlisted file; `check:content` passes.

### Not checked

No training, `compare.py` or `draw_notes.py` was run. Practices and sources accepted in round 1 were not gone through again, apart from Harwath. Meta's post was not opened again. The proposed CSS was tried by adding it to the open page, not in a build. No screen reader, no other browser, no full site build.


## Corrections (round 2, by the coordinator, 24 December)

The blocking style rule and the three minors were applied as the reviewer proposed them.
