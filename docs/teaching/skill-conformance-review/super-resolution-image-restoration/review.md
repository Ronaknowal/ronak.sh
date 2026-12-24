# Super-Resolution & Image Restoration: review record

## Author record

New lesson, revision 1, full mode, written 23 December 2026. This is the author's own record, not an independent review. The design, the
answers to the ten required design changes, the sources and the photograph licences are in [research.md](research.md), sections 17 and 18.

**Route.** Thirteen sections (core 1 to 7, 9, 10, 12; deeper 8 and 11; 13 is practice, eight tasks), shared ending. Seventeen static
drawings and three labs: chances of ten digits (6), blend of average and draw (7), assumed blur (10).

**Programmes.** Six, all run; every output on the page is read from the programme's own output file. The practice solution was also run.

**Checks on the built page.**

- 390, 768 and 1280 px, each with 16 px and a real 32 px default font: no page overflow, no scrolling equation, no KaTeX error, no broken
  contents link, no console error, no label outside, overlapping or crossed by a line in any drawing.
- Labs at all six sizes: 240, 264 and 51 states, no hits. These cover every slider value, the start plus three presses of "New noise" and
  "Another fair draw", and every penalty. Further presses were not opened.
- From the top of a lab drawing to its last control: at most 756 px at 390/32 and 964 px at 768/32.
- Drawings and labs looked at by eye at 390/16, 390/32 and 1280/16, labs at their starting state only. The page was read through once at
  820 px; opened solutions were looked at at 1280/16 and checked by script at 390/32. The last build followed one changed sentence in the
  ending; the full sweeps are from the build before it.
- Ten practice answers searched for in the page source, programme outputs and lab readouts: only chance matches of the numbers 149 and 81.
- Every outside link answered with status 200. `npm run check:content` passed; it checks articles, not lessons.

**Limits for the reviewer.**

- The planned small network never ran (research.md, section 18). The learned upscaler on the page is one linear layer.
- Nine photographs, some of them close-up textures. Intervals resample whole photographs.
- The digit world has 90 pictures and exact chances. The three step rules were compared only there, without noise and with an exact
  denoiser; the page says that this does not rank them on photographs.
- The programmes and the browser model draw separate random numbers, so lab cases are not in the programme outputs.
- scikit-image names no source page for coffee and clock, the two photographs shown. coins is used for numbers; its page was not checked.
- The burst paper was read in abstract only, and the two surveys under further learning by title only.
- Practice 5 (a) uses a sign that section 10 describes; the task is to recognise it.

## Closure (round 1)

23 December 2026. Independent reviewer; no lesson file was edited. Own build `dist-srreview` started 21:20, after the last source edit (21:15). **Verdict: NOT ACCEPTED (6 blocking).** All six are small text, label or snippet fixes. Line numbers are those of `super-resolution.jsx` unless a file is named.

### Blocking

1. **Line 317, "Which side costs more depends on the penalty: at 0.1 it is 25.21 and 24.68." False, and its own numbers contradict it.** The too-wide guess costs more at every penalty on the page: 24.04 against 20.47 (0.001), 25.29 against 23.28 (0.01), 25.21 against 24.68 (0.1); also for 1.5 against 2.5. I tried penalties up to 3 on the same crop and the wide side never won. The lab's label behaves the same way for 1 against 3. Fix: "Here the wide guess costs more at every penalty tried; the gap shrinks as the penalty grows, to 25.21 against 24.68 at 0.1", and say that this is one photograph and one noise level.
2. **Line 107, "24.64 dB and 0.774, worse than the visible faults above".** True for PSNR only. The noise fault above has SSIM 0.633, so by SSIM the unseen move scores better than visible noise. Fix: "PSNR rates it below all five faults, SSIM below all but the noise."
3. **Line 164, `learned_layer_short.py` does not run with the functions the page uses.** With `windows`, `take_apart` and `rearrange` from `learned_layer.py` it stops at `X.T @ Y` (shape error: `take_apart` returns q*q x H x W). The last line would fail too, because `rearrange` needs three axes. Fix: `Y = take_apart(sharp, q).reshape(q * q, -1).T` and `rearrange((windows(other) @ weights).T.reshape(q * q, *other.shape), q)`, then run it.
4. **Chances lab, `SrLabs.jsx` lines 29 and 41: "likeliest" names two different things.** The picture is the likeliest of the 90 pictures; the sentence names the likeliest digit, summed over nine places. They disagree in 54 of the 780 states within 12 presses. One slider move is enough: digit 8, noise 0.3, no press shows a 4 under "likeliest" while the sentence says "The likeliest digit is 9". With digit 0, noise 0.15 and one press it shows an 8 while the sentence says 0, "the digit that was there". Nothing explains it. Fix: say in the readout, whenever they differ, that the single likeliest picture is a 4 but that the nine places of the 9 add up to more; add the same sentence once before the lab.
5. **Practice 7 (b) and (d), line 491, are answered in section 9.** Line 309 asks and answers the meter case, with the same remedy ("take another photograph"); line 304 says of a number plate in a dark video that no program can read it. Only the deciding is left, and it has been done. Fix: change the body examples or the two requests, for instance a price on a faded receipt and a date on a scanned form.
6. **The shorter route uses things it told the reader to skip.** Section 12 (line 374) speaks of diffusion models cut down to a single step and of 200 steps; diffusion is explained only in section 11. The checklist (line 378) asks whether the method "enforced" consistency, also section 11 only. Practice 5, marked core, needs "a model with an adversarial loss" (line 423), section 8 only. Fix: one sentence in section 12 on what a diffusion model does and what a step is; one clause in the checklist (some methods overwrite the answer until it matches, so the check then says nothing); in Practice 5 compare with a fair draw, or mark that part deeper.

### Minor (same round)

- Line 28: "Run the programs of sections 3, 5 and 6". `fair_baseline.py` stands at the end of section 4 and `digit_world.py` at the end of section 7. Say 4, 5 and 7.
- Line 421: "The four causes come from four different sections". (a) and (d) both come from section 10.
- Line 169: name the cubic. Against the a = -0.5 kernel the gain is 1.10 and 0.60 dB; against the better a = -0.75 kernel of section 3 it is about 0.83 and 0.48. The page's own rule asks for this.
- Line 171: "They score higher" has no source or number and could be read as measured. Say "the papers report higher scores; this page does not measure them", or point to SRResNet in section 8.
- Line 305: "a radiologist found the vessels, not the score". The paper has several radiologists, and in that slice the two networks with false vessels also had slightly lower SSIM (0.965 and 0.964 against 0.978). Say that nothing in such a score tells anyone that a vessel is false.
- Line 342 drawing: 95%, 60%, 25%, 3% do not say of what (share of the clean picture's variance left). Line 344 drawing: 192, 12 and 180 have no unit ("numbers"). Both are explained only in the text alternative or the program output.
- Photograph credits stand only in the references. Add "Photograph: Rachel Michetti, CC0" at the first coffee picture and the clock's credit at the clock.
- Blend lab at b = 0: "which is 1 times as much", and the mark touches the axis label 1.
- `research.md` section 12 says parts of the two surveys were read, section 17 says title pages only. Make them agree. The page claims nothing from them beyond a one-line description each.

### The missing network run

The page stands without it. Sentences about networks are published results (ESPCN, SRGAN, RealSR, DDNM, OSEDiff, NTIRE, all with sources) or reasoning (sections 5 and 6), apart from the line 171 minor. If the run succeeds, one measured paragraph belongs in section 5, after "the test stays the same" and before the pointer to section 6: gain over the one linear layer, photograph by photograph, three seeds, same folds and scoring rule. If it shows no gain, say so there.

### Checked and sound

- **Central idea.** The opening drawing and section 2 give it from digits and four pixels before any formula that needs it. The three small versions really are 0.14, 0.15 and 0.14 from the input.
- **PSNR and SSIM.** Four-pixel values by hand; mean SSIM and PSNR against scikit-image with the stated window, range and channel: +10, one-pixel move, and the square at the centre of all nine photographs. Five of nine is right (temple 0.98757 against 0.98796). Settings are named beside the scores.
- **Baseline.** My own version of the shrink, both cubics, the least-squares layer and the five folds: 29.64, 29.90, 25.10, 25.23; gain 1.10 (0.83 to 1.38) at q = 2. At q = 4, fitting on all pixels, 0.62 against the page's 0.60. Same shrink for every method, photographs kept whole, intervals over photographs, nine called few. No rocket, flower or eleven-photograph number is left on the page or in the programs.
- **Step rules.** My own code and seed: 35%, 83%, 95% at 100 steps, 33% for the printed equation at 1,000; exact pictures 6%, 33%, 69%; difference from the input at rounding level. The update matches equation 14, the released lines and the paper's DDIM setting 0.85. The page keeps the rates to this world, calls it harsh and ranks nothing on photographs.
- **Programs.** All six rerun, outputs and all five pictures identical; the practice 6 solution too. Outputs on the page equal the files. 25 of 25 ledger hashes match.
- **Labs.** 1,689 states at 390/32 (12 presses), 555 at 768/32 and 555 at 1280/16 (3 presses): no overlap, overflow, undefined value or console error. The numbers behind 780 chances states and all 51 blur states recomputed independently, equal to rounding. Extreme states looked at by eye at the three sizes. From the top of a drawing to its last control at most 756, 964 and 388 px.
- **Drawings.** All 17 looked at by eye at 390/32, 768/32 and 1280/16; none clipped, crossed or misdrawn. Each does a job the prose needs; I would cut none. The ruler of section 3 is the closest to a repeat of Digital Images.
- **Practice.** All eight solved. Numbers right in 1, 2, 3, 4, 6 and 8; no number appears in the body, labs or outputs. The judgement tasks admit other fair answers and their solutions allow for them, apart from blocking item 5.
- **Sources.** Read online: NBC (King County Superior Court, excluded, "opaque methods", maker advises against such use), scikit-image's notes for coffee and clock, DDNM equation 14 and section 4.1, the NTIRE, Yin and Wronski abstracts. Read in the author's saved copies: fastMRI, RealSR, SRGAN, Johnson, PULSE, OSEDiff, Yin, NTIRE table, Kriesel, Blau and Michaeli theorem 3. Every number agrees. Wronski is used only for what its abstract says. No person pictured is named.
- **Photographs shown:** coffee and clock only.

### Not checked

Real-ESRGAN, DPS, SR3 and ESPCN at their sources; the remaining outside links; 390 px at the 16 px font; more than 3 presses at 768 and 1280 in the browser; the original web pages of the photographs. The small network was not run. The browser and program checks were run as single short jobs outside the heavy queue, one at a time.

Evidence: scratchpad/closure/sres (scripts, `s-*.json`, `look/`, `sheet-*.png`).

## Corrections (closure round 1)

23 December 2026, by the author. Every finding was checked and found right; none was rejected.

**Blocking**

1. Wrong blur: the page now says that the wide guess costs more at every penalty tried, that the gap shrinks to 25.21 against 24.68 dB at 0.1, and that this is one photograph and one noise level.
2. One-pixel move: below all five faults by PSNR, below all but the noise by SSIM.
3. `learned_layer_short.py` corrected. All four snippets that no program file covers were taken from the topic entry and run as printed:
   the short layer with the page's own functions at q = 2 and 4 (right shape, 30.42 and 26.37 dB on coffee when fitted on cat, above cubic);
   `evaluate.py` with stand-ins, cubic posing as the method; `turned.py` (value lands at row 13, column 8, as the solution says); `fill_and_clean.py` (output equal to the one shown).
   The second run gave one more sentence for the solution of practice 3: these conditions alone report 5.0 to 5.5 dB for cubic on four photographs.
4. Chances lab: likeliest picture and likeliest digit are defined before the lab; the readout explains the difference whenever they disagree.
5. Practice 7 (b) is now a price on a faded receipt, (d) a birth date on a scanned form. Neither is in the body. The solution allows for other sound answers.
6. Shorter route: section 12 says what a diffusion model and a step are; the checklist explains overwriting; practice 5 (b) uses only section 7.
   The unmarked sections were read in order afterwards. That also removed "attention and some normalisation layers" from section 5 and corrected one broken sentence at the clock.

**Minor.** All nine done: programs named for sections 4, 5 and 7; hint of practice 5; cubic kernel named, with both gains; published scores attributed; several radiologists;
percentages and counts explained at the two drawings; both photograph credits beside the pictures; blend lab at b = 0; survey reading made consistent in research.md.

**Cubic kernel, recomputed.** `learned_layer.py` now also scores the a = -0.75 kernel. Gain of the learned layer over it: 0.83 dB (0.65 to 1.02) at q = 2 and 0.47 dB (0.34 to 0.62) at q = 4, nine of nine photographs each. All earlier numbers and `enlarged.png` came out unchanged.

**Network run.** Not on the page. When this round ended the coordinator's jobs (scratchpad `superres/netrun`) were still waiting and no result file existed.

**Checked again on the built page.** At 390/32, 768/32 and 1280/16: no page overflow, scrolling equation, KaTeX or console error. Every lab swept with 12 presses instead of 3 (780, 858 and 51 states at each size): no label or layout fault; the new "likeliest single picture" sentence appears in 54 states, the number the reviewer counted.
The sweep found one fault of this round, a unit under the split drawing that ran over its edge at 32 px. The unit went into the sentence above the drawing. That fix, the last build, was looked at by eye at the three sizes and not swept again.
Looked at by eye at the three sizes: the chances lab in a state where the two winners differ, the blend lab at b = 0, the new gain table, both credits, and the two drawings of section 11.

## Corrections (the network run, before closure round 2)

24 December 2026, by the author. This overrides "Network run. Not on the page" above and the note under limits that the small network never ran.

**What is new on the page.** Section 5 has a part "Do hidden layers help?": the score of every photograph for the better cubic, the one layer and each of the three starts; the averages; a fault found in the training; the lead under four kinds of damage; `small_network.py` and its output. The sentence "this page does not measure them" is gone. Coins gives numbers only and is not shown.

**Two points raised by the coordinator.**

1. *Do seeds 0 and 1 really differ?* Yes: other starting weights in the hidden layers (correlation 0.01) and other patches (0 of the first 16 equal). They agree because the training undid the difference. In 5 of the 15 trainings the last hidden layer fell to zero on every training picture within about 50 steps and stayed there, which leaves the linear part. That part alone, trained on the same patches, gives the saved scores to 0.004 dB in all four conditions.
2. *Coins, 28.32, 28.32, 29.50.* Seeds 0 and 1 are such cases, seed 2 is not. The five are seed 0 in the coffee, cat and coins groups and seed 1 in the coffee and coins groups. No trained network was saved, so the enlarged coins could not be looked at.

The page keeps the planned averages (+0.26 dB over the one layer, 0.09 to 0.45, 8 of 9), says that they contain this fault, and gives seed 2 against the linear part trained alone (+0.33, from -0.36 to +1.18; ahead on 6 of 9). It draws no conclusion about what hidden layers are worth. Details: research.md, section 19.

**Programs.** `--table` has the a = -0.75 kernel, runs without the mixed files, gives counts per seed, and compares with the linear part. New: `--linear` and `--watch`. The training of the whole network is unchanged since the graphics-card runs. The `network-linear-*.json` scores were computed fold by fold on the processor, with a faster way of cutting the patches; one fold was run both ways and all its scores were equal.

**Sentences read again against the new numbers.** Section 3 now says that 1.32 dB is more than the learned *layer* gains over the same cubic (1.10); the network averages 1.36. Sections 6, 8, 10 and 12, the practice and the checklist needed no change.

**Not done.** The mixed-damage arm. A repaired training (small slope below zero) kept its hidden layers on in two of the failing cases after 201 steps, but was not trained to the end or scored; it needs the graphics card.

**Checked on the last build.** At 390/32, 390/16, 768/32 and 1280/16: no page overflow, no scrolling equation, no KaTeX or console error, and no label or layout fault in 780, 858 and 51 lab states at each size (12 presses). After that sweep only two "(planned)" marks were removed, because Image Classification and Medical Imaging are published now; that last build was checked for overflow at the four sizes but not swept again. The new part of section 5 was looked at by eye at the four sizes. The four printed snippets ran as printed. `check:content` passed.

### Second network run and opening

24 December 2026, by the author. This overrides the numbers and "Not done" just above wherever they differ.

- **Repaired run.** The same training with a slope of 0.1 below zero. Plan, health check and wording of each outcome were fixed and hashed before the first job (research.md, section 20). All 15 trainings healthy. Main result: ahead of the linear layer trained alone by 0.40 dB (0.14 to 0.68), 7 of 9 photographs.
- **Section 5** now has three parts. "Do hidden layers help?" gives the repaired run, every photograph and start. "A fault that the score did not show" keeps the first run as the example, in one paragraph and one table, and says that the repair was chosen after the first scores were known, from training behaviour. "Other damage" has the four kinds of damage for the repaired networks.
- **The rival changed.** Both runs are now compared with the linear part trained the same way (30.80), not only with the least-squares layer (30.73). That makes the lead smaller.
- **Program.** `small_network.py` has `--slope` and `--rescore`; the never used `--mixed` is gone. Its output holds all numbers of both runs in all four conditions. Weights of the 15 repaired networks are shipped (1.2 MB) and read by `--rescore`.
- **Opening.** The story with the camera stood in the closed panel "Using the examples and labs". It is now plain text right after the route line, with its drawing.
- **Lists** without a class have left padding again (1.1em bullets, 2.2em numbers).

**Checked on the last build.** At 390/32, 390/16, 768/32 and 1280/16: no page overflow, scrolling equation, KaTeX or console error, and no label fault in the 20 drawings and labs as they first appear. The labs did not change since the full sweep above and were not swept again. Looked at by eye: the new parts of section 5 at 390/32 and 1280/16, the opening at 390/32, 390/16 and 1280/16 (story outside any closed panel), and the first lists at 390/32 and 390/16 (bullets whole).

## Closure (round 2)

24 December 2026, by the independent reviewer of round 1. **ACCEPT.** No blocking defect. Fresh build on 7330, newer than every source file; topic file SHA-256 11c46c38...

**Round 1.** All six blocking defects and the minors are fixed on the page. The short snippet, taken from the topic file, runs with the page's functions: 30.42 and 26.37 dB on coffee, above cubic. `turned.py` puts the value at row 13, column 8, as the solution says.

**The second network run.**
- Plan 27625e28... and program 1f71f905... match the hashes written at 06:49:01. The graphics-card log has the first job at 08:31:09. The shipped scores and weights equal those of that run.
- The 15 networks were scored again from the weights with the reviewer's own code: largest difference 0.000002 dB. Over the linear part +0.40 (0.14 to 0.69), 7 of 9; seeds +0.43, +0.43, +0.33; over least squares +0.46 (0.21 to 0.75), 9 of 9; over cubic +1.30 (0.96 to 1.62), 9 of 9. The reviewer's intervals use other random draws, so the last digit may differ.
- First try +0.20 (0.03 to 0.39), 6 of 9; the same five dead trainings. Coins, Hubble and gravel make 80% of the lead; the other six average 0.12.
- Drawing both photographs and starts gives 0.13 to 0.70, so the result does not hang on the three starts.
- Other damage over the linear part: blur +0.02 (-0.00 to 0.04), noise -0.14 (-0.25 to -0.01), both -0.12 (-0.17 to -0.08). With noise, network and linear layer lose to the cubic on every photograph.
- Two linear trainings (seed 0 coins group, seed 2 Hubble) were repeated and gave the saved scores.
- Honesty: the page says second try, says that the repair came after the first scores, and names the change of slope and the fair rival. The surviving log and scripts of the repair trial show counts on training pictures and no test score. One of the two trials named in the plan has no saved output, so for that one the plan's word stands alone.

**Page.** Labs at 390/32: 555 states with all controls; at 1280/16: 303; no fault. Largest gap from a control to anything it changes: 383 px at 390/32. Opening outside any closed panel; bullets whole; no green in the lesson; seven outputs equal to their files; 39 of 39 hashes; coins only as numbers. Sections 3, 5, 10, 12, the practices and the readiness text agree with the new numbers.

**Minor, not blocking.**
1. Topic L190: say what the interval covers. Proposed: "The interval is over photographs; by start the lead was 0.43, 0.43 and 0.33."
2. L192: the first try's interval and count stand only in the program output. Proposed: "the average lead of 0.20 dB (0.03 to 0.38, ahead on six of nine)".
3. Practice 3, solution (L573): "5.0 to 5.5 dB on four of the lesson's photographs" leaves out the other five. The reviewer finds 4.4 to 6.2 dB over all nine with the a = -0.75 cubic in place of the model.

**Not checked.** The 15 network trainings were not repeated (graphics card), nor 13 of the 15 linear ones. 768/32 was seen in pictures, not swept. The three changed practice points were solved again (3, 5, 7), the others only read. Outside sources were not opened again.


**Coordinator, 24 December:** the three minors of round 2 applied (unit of the interval and leads by start, interval of the first try, range over all nine photographs in practice 3).
