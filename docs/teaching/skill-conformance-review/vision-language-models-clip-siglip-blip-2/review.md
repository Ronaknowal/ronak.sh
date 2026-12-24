## Author record

New lesson, 24 December 2026. Nine sections, eight practice tasks, seven drawings, three labs, ten programs and a shared scene module.
Decisions, claim ledger, plan with time stamps, results and the answers to the 13 design-review items are in `research.md`.

**Runs**
- The plan (section 14) was written at 04:51, the pilot result at 06:53, both before any final training. Twelve trainings of 2,000 steps, then one
  scoring of the test per chosen bridge (nine). No final run was repeated.
- The first pilot ran out of graphics memory. All arms then used two halves of 32 per step.
- After scoring, one analysis was added that was not planned: place questions split by whether a shape stands beside the asked corner. The page says so.
- `small_bridge.py` was run once, 21 minutes on the processor. Its weak result is printed as it came out.
- The published programs were renamed, reformatted and made to run without a graphics card after the runs. `train_bridge.py` and `evaluate_bridge.py`
  were then run on a cut-down copy (6 steps, 60 test scenes). `probe.py`, `reader.py`, `giveaways.py` and `clip_features.py` were compiled, not run again
  in the published form. `summarise.py` gives the same output from the published answers as the original, byte for byte.

**Checks on the last build**
- Edge, 390/32, 390/16, 768/32, 1280/16 with a real default font size: no page overflow, no scrolling box, no label under 12 px, outside its drawing or
  on another label, no KaTeX error, no console error.
- All 1,067 lab states (806, 60, 201) at 390/16. From the top of a lab drawing to the last control: 371 to 416 px at 390/16, 557 to 695 at 390/32,
  743 to 832 at 768/32, all under the 844 px window.
- All drawings looked at at 390/16 and 390/32; sections 5 and 6 as whole pages at 390 and 1280.
- Every internal link and anchor clicked on a build with the six published neighbours; all eight program links answer.
- Program output on the page equals the stdout file. Lab model against a separate calculation: 1e-13. Tasks 1, 3, 5, 7 and 8 computed by program.
- `npm run check:content` and `scripts/find-jsx-comma-text.mjs` pass.

**Limits**
- Drawn scenes, one small encoder, one small reader, one length of training. No SigLIP, BLIP-2 or Flamingo model was run.
- Why the patch bridge misses left and right, and why GPT-2 cannot use the averaged row, was not tested. The page says so for the first and names no cause
  for the second.
- The three starts show spread; the intervals cover test scenes only.
- Penguin-VL was read in its abstract only; the page says so.
- Not checked: screen reader, keyboard-only use, other browsers, the full site build, the external links by clicking.

## Coordinator, before closure round 1

Removed "(planned)" from the links to Multimodal LLMs and Early Fusion (both in the manifest) and gave plain bullet lists their left padding. Hashes refreshed.

## Closure (round 1)

24 December 2026, independent reviewer. **Verdict: NOT ACCEPTED.** Seven blocking defects; none needs a new training run.
Own build (sources older than the build), own programs in scratchpad `closure/vlm/`.

**Blocking**
1. **Practice 7 is the lab's opening state.** `TenPeopleLab` starts at couch 5, sofa 2, bed 3, the counts of "silver" 5, "grey" 2, "gray" 3. The readout, the sentence below it (0.30, 0.60, 0.90, 1.00; 0.33, 0.67, 1, 1) and `score_words.py.stdout.txt` give every answer. Use another number of people, so that the rule must be applied (six people, 3/1/2: 0.83, 0.28, 0.56), or another rule.
2. **Idefics2 is filed under the wrong design.** Its "fully autoregressive" model already contains a perceiver, i.e. learned queries (section 3.2 "along with learned pooling"; table 3 has a separate row "no Perceiver", 51.8, frozen). By this page's own definitions 60.3 and 69.5 are learned queries, not "rows in front" of all patches; 60.3 is the same run type as "learned queries 60.3" in the last row. Affects table rows 4 and 5, "Rows four and five", the section 7 check and the solution of practice 6, whose 69.5 is in truth evidence for the design it discusses.
3. **The picture-facts baseline is far too weak.** The page says rough facts reach 19% on place. Outline height, width and painted area of the asked corner, in a plain logistic classifier, reach 92% on the test (92% validation; height and width alone 62%). The best bridge has 67%. Print it, correct "help a little", and say what it means: the drawings are easy to read, so the test is about the bridge, not about seeing.
4. **The interval beside the main result hides the starts.** Presence +14, "13 to 15"; by start the differences are +9, +19 and +13. (Color +56, +60, +57; place +29, +33, +32.) Add them and say that the range does not cover trainings.
5. **Conditions of the main run are missing.** Not on the page, in the README or the data note: two rates per arm (0.001, 0.003), so each choice is an end of its list (patches and averaged the lower, pooled the higher), made on one start; for the averaged bridge the two rates differ by less (58 against 54 on validation) than its starts at one rate (52 to 58); final loss about 1.0 averaged, 0.6 pooled, 0.2 patches, with a rate that is lowered to 0, so a flat end proves nothing; the first pilot ran out of memory and all arms then used two halves of 32. "The map and the frozen GPT-2 do not get them out" needs "after this training", and the probe's easier job must stand beside it in section 6 too.
6. **The bias lab's logarithmic scale is not explained.** The word is only in a code comment. Bars start at a millionth, so 0.5 fills half the width and 16,384 is less than twice as long.
7. **`npm run check:repository` fails** because of `public/learn-code/vision-language/.ruff_cache/` (4 files, ignored by git, left by a formatter at 15:15).

**Minor**: 16,383.5 in the table, 16,384 in the lab; the one-in-three level also holds for color (averaged 42% should be read against 33%, and has no line); practice 5: wrong answers name a present color in 40% of the cases against 43% by guessing, so "does not prefer"; the 2025 depth test used a trained reading network, not a plain read; the May 2026 study replaced the picture by a black one; three of the six tests of the April 2026 study are medical; the lab's 12 scenes show 10 of 12 right for the patch bridge on place, so say that 12 scenes are no rate; with ten "couch" the sofa slider cannot move; the data note should say that four published programs were only compiled (reader.py has now been run, see below).

**Checked and sound**
- Own recomputation from the answers: all bridge, probe, reader, shuffle, error, caption and half-of-the-picture numbers; 1,319 and 681 scenes; 97.0, 52.1, 67.0. Each start picks left or right about evenly. Own CIDEr: 8.5, 5.3, 0.2 and 7.4, 4.7, 5.0; 500 of 500 both ways. The 102 presence questions of the small program contain 53 "yes"; 60 of 102 not rerun.
- No further run needed. The averaged input varies 3.5 times less between scenes than a patch row, but its 0.003 run is nearly the same as enlarging it, and scored no better; its rows are as long as the others.
- Published programs against the ones that ran: syntax trees differ in device, paths and names only. `reader.py` run on the processor for 150 scenes: all ten zero-shot outputs equal the saved ones. CLIP features and the three cosines reproduced. `pair_loss.py`, `score_words.py`, `summarise.py` byte-equal.
- Loss, bias gradient (also by differences), all hand numbers and practices 1 to 8. JavaScript equals Python in 806 bias and 201 people states; the 72 answer states equal the saved answers.
- Sources opened: BLIP-2, ClipCap, CHAIR, POPE, MMStar, SigLIP 2, Penguin-VL (abstract). Read in saved text: SigLIP tables 4, 5, 7, Flamingo, Idefics2, LLaVA, Fu, VQA, Qwen3-VL, Phi-4, and the April and May 2026 studies.
- 390/32, 390/16, 768/32, 1280/32, 1280/16: no overflow, no label under 12 px, no clash in 1,079 states, no console error. Largest gap from a control to anything it changes: 603, 355, 708, 708 and 355 px. All ten buttons and four of the five sliders work by keyboard, with a visible outline on the buttons; the sofa slider was at its dead end (ten "couch") when tested by keys, and moved in the sweep only by set values. All drawings and tables looked at at 390/32, 390/16, 1280/16. List markers whole; story visible; output equal to its file. All 38 ledger hashes match. `check:content` passes.

**Not checked**: `probe.py`, `giveaways.py`, `clip_features.py`, `train_bridge.py`, `evaluate_bridge.py` and `small_bridge.py` as whole programs, screen reader, other browsers, licences of the cited models, clicking links and anchors (headings of the two main targets were compared in the source), Frozen's paper, a full comparison with every neighbour lesson.

## Corrections

24 December 2026, author, after closure round 1. Each finding was checked before a change. All seven blockers and all minors are right; none was refused.

1. **Practice 7** now has six people (3, 1, 2): 0.83, 0.28, 0.56, and 1 after one spelling; it also asks why these cannot stand beside scores from ten. With ten people only 0, 0.30, 0.60, 0.90 and 1 are possible, so no lab state and no program output shows the new values.
2. **Idefics2** read again (section 3.2, tables 3, 4, 11). 60.3 and 69.5 are named as learned queries (64 rows), 51.8 as all 729 rows in front. Table rows, the text under them, the section check, the solution of practice 6 and the drawing's first title follow. One sentence says that designs can be combined (Flamingo). The table's title no longer says "one thing changed", because the memory design also trained more weights.
3. **Outline rule** added to `giveaways.py` as a last part, for all three kinds; settings chosen on validation, test scored once: place 95.8, color 99.5, presence 97.2. This is above the reviewer's 92 on place because squares, products and a weaker penalty were allowed; that penalty is the end of its list. On the page with its meaning, the date of its addition and the reason. The whole published program was run; its first two parts give the original values.
4. **Starts** stand beside each difference; the text says what the range covers. `summarise.py` prints them.
5. **Conditions**: three sentences on the page, the full list in the data note. "After this training" and the probe's easier job are said in section 6.
6. **Logarithmic scale** explained directly above the lab.
7. **`.ruff_cache/`** was mine. Removed; `check:repository` passes.

**Minors, all done:** 16,384 in table and lab; one-in-three line and text for color; practice 5 ("does not prefer", 40% against 43%); trained reading network in the depth test; black picture in the May 2026 study (its appendix confirms it); three medical tests; 12 scenes are no rate, 10 of 12 named; each of the two sliders in the people lab can always move, and one gives way to the other; the data note says which published programs ran and which were only compiled.

**A correction to the author record above:** the first sweep covered 60 of the 72 states of the answers lab, not all. It has now been swept in full.

**Checks on a fresh build** (Edge, default font size set before loading, 390/32, 390/16, 768/32, 1280/16): no overflow, no label under 12 px, outside its drawing or on another, no console error. 806, 72 and 363 lab states at 390/16 without a fault. All five sliders and ten buttons work by keyboard at all four sizes, with a visible outline on the sliders. Every changed passage, table and drawing looked at at the four sizes; after that, two short wordings changed (the sentence on the rate search, the table title) and the sweep was repeated. `check:content`, `check:repository` and the comma-text scan pass.

**Still not checked:** `clip_features.py` and `probe.py` in their published form, screen reader, other browsers, the full site build.

## Closure (round 2)

24 December 2026, the same independent reviewer. **ACCEPT.** No blocking defect. Fresh build in `dist-vlmreview2`, port 7404, started after the last source change.

**The seven blockers of round 1**

1. Practice 7: solved again by program: 0.83, 0.28, 0.56, and 1 after one spelling; short formula 1, 0.33, 0.67. The three first values appear in no text before the practice, no program or output, and no state of the people lab (its means are 0, 0.30, 0.60, 0.90, 1). Closed.
2. Idefics2, read in the paper's text: 51.8 without pooling and 60.3 with it, both frozen; 66.7 and 67.3 for cross-attention; 69.5 with small corrections; 729 rows against 64; 1.3 billion more weights; 44.5, 51.8, 60.3 for the three ways to shorten; mean over four sets with 4 examples. Table, text, section check, practice 6 and the drawing's title agree. Closed.
3. Outline rule: `giveaways.py` run in full, output equal to its file. The choice uses validation means only; the test is scored once, after the choice; test answers enter only the score. My own program (own cutting out, shape chosen per object on validation) gives 96.4 place, 99.5 color, 97.4 presence, against 95.8, 99.5, 97.2. The conclusion stands directly before the experiment, and section 6 repeats the 96%. No other sentence claims a test of seeing. Closed.
4. Differences for each start stand in the table; the sentence on the range is right (13 to 15 against +9 and +19). `summarise.py` output equal to its file. Closed.
5. Conditions on the page and in the data note; validation scores and end losses compared with the saved runs. Closed.
6. Logarithmic scale explained directly above the lab; 0.5 fills 52% of the width. Closed.
7. `check:repository` passes. Closed.

**Checked again:** 806, 72 and 363 lab states at 390/16 without overlap or cut text; all 363 people states against my own rule (counts, ten scores, mean, short formula); both people sliders and all other controls by keyboard. No overflow and no console error at 390/32, 390/16, 768/32, 1280/16; smallest label 14.4 px; largest control distance 603, 355, 708, 355 px. Changed passages, tables, drawings and labs looked at, with all seven rows of the section 7 table at 390/32. Links to `giveaways.py` and the data note clicked: right files, equal content. 39 ledger hashes match, no file unlisted. `check:content`, `check:repository` and the comma-text scan pass. The minors of round 1 are done, except the "(planned)" marks below.

**Minors, none blocking**

- Section 5, "stay below 28% on color and 20% on place": these come from the validation scenes, but follow "On the 2,000 test scenes". Add "on validation".
- Section 7 speaks of "row four" and "rows five and six". On a narrow page with large text the rows are unnumbered cards and must be counted. Naming the question would help.
- README: the larger programs "need a graphics card"; the data note says that they also work without one. "Are practical only with" would agree.
- `early-fusion.jsx` still marks this lesson "(planned)" twice; for the coordinator when it is published.

**Not checked:** a new training of any bridge, `clip_features.py` and `probe.py` in their published form, a screen reader, other browsers, the full site build, 1280/32 again in this round.
