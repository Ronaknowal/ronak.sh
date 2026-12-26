# SSL Pretext Tasks & Historical Methods (Jigsaw, Rotation, Colorization): stage 1 design

Status: **DESIGN READY, 25 December 2026.** Nothing built: no lesson file, lab, public program or manifest entry. Row S2, short name `ssl-pretext`, port 7602, build folder `dist-pretext`, CSS prefix `sslp-`. Title kept: it names what is taught. The catalogue holds a title only and there is no topic note, so the scope comes from row S2 of the brief and this research. Author record, not an independent review.
Pilot code and logs: `<scratchpad>/ssl-pretext/` (`prints.py` world, `turns.py` main experiment, `pilot3.py` colour and date, `jig.py` puzzles). Text of the papers read: `<scratchpad>/ssl-pretext/src/`.

## 1. Question and answer

**Question.** Nobody labelled the pictures, so the network is given an exam that the data can mark by themselves. It passes with full marks. What has it learned?

**Answer in plain words.** Whatever the easiest way to pass needed, and often nothing more. The exam is only a means: its score says nothing about the features. So look for the cheap way through, close it, look again, and judge the result by a task you care about, beside the same network untrained.

**Opening (plain visible paragraph).** A box of old prints has been scanned. The prints went onto the glass any way round, and somebody has to turn 4,000 of them upright. A small network learns it by itself: take a print that is the right way up, turn it, ask how far it was turned. On prints it has never seen it is soon right every time. So it must know what a house looks like, and that a lamp stands on its foot? Then we ask it to help sort the prints: houses here, boats there. It is only a little more use than before it was trained. Every print has an orange date in one corner. Is that what it reads?

(In this box: no. It reads the light, which falls from above in every print. The date is the obvious suspect and is ignored, until the light is taken away or made weaker. This is what the pilots showed at the step size that trains best; at a step size of 0.01 one run took the date instead, and with half the light the date wins. So the page says "in this box", shows the switch, and teaches the test, not the culprit.)

The page must say plainly where the upright prints come from: 4,000 prints that already hang the right way up. RotNet makes the same assumption about photographs ("human captured images tend to depict objects in an up-standing position").

**Outcomes.** The reader can
1. turn unlabelled data into an exam, write its labels and its loss, and compute the best possible score when some items have no answer;
2. explain why a solved exam stops teaching;
3. find what a network reads by moving each suspect separately, and close a shortcut without leaving a new one;
4. work out the known cues of the historical exams: seams, light and lens fringes, and say what each repair does;
5. say what a fill-in exam (colour, hole) rewards, and when it rewards nothing;
6. argue from numbers that neither a high score nor a hard exam promises good features;
7. trace which parts of these exams live on in later methods.

## 2. Story, section by section

| # | Section | Question it answers; what is new | Bridge to the next |
|---|---|---|---|
| 1 | An exam that marks itself | How can pictures without labels train a network? Turn x by k quarters, k = 0..3, ask for k. The label is known because we made it. The papers call this a **pretext task**; the task you really want is the **downstream task**. Encoder f gives h, a small head answers, the head is thrown away. One print in all four turns traced to four probabilities and a loss. Why it could work: "up" is a fact about things, not about pixels. Round things have no up: best possible score. | The network passes. Did it learn about things? |
| 2 | Full marks | Turn score 1.00 on new prints. Kind score (which of eight things, few labels) beside the untrained network. New prints cannot expose this: the cue is in every print. Why learning stops: the push on the weights is p - y, and it fades with the loss. | What does it read instead? |
| 3 | Move one suspect at a time | Three things in a print have an up: the thing, the light (brighter above), the date. Turn each separately and see whom the answer follows. Lab 1. As scanned, the answer follows the light and the date gets as many votes as chance. With half the light it follows the date. The exam score is 1.00 both times, so the score cannot tell you which. | So take the light away? |
| 4 | Close it, then look again | Four boxes: as scanned; date covered; light levelled; both. Only "both" makes the network look at the thing. Results figure with ten runs each. Cover all four corners, not one: with the light levelled and a single grey box over the date, the box itself is read. The price of the repair. The audit as five steps. | Did the people who invented these exams meet this? |
| 5 | Neighbours and puzzles | Patch position (8 answers) and jigsaw. Three cues: seams (lab 2, a rule that knows nothing solves puzzles), light and tint of a tile, lens fringe (hand trace: a fringe tells where on the lens you are). Repairs, with the jigsaw paper's table: the exam score moves by 10 points in one direction, the useful score by 9 in another. | These exams move pieces. Others remove something and ask for it back. |
| 6 | Give back what was removed | Colour from grey; a hole from its surroundings. The average of two answers is a third, wrong one (muddy paint; blur), so colour is asked as a choice among bins. Lab 3. Which knowledge is rewarded? Only what the missing part depends on: linked and free paint. The edge of the hole is a cue too. | If easy exams teach little, should we make them hard? |
| 7 | Harder is not better | Two ways to make a jigsaw harder, with opposite effects. Our date exam: ten possible answers, nearly perfect marks, worse than untrained for things. Exam score as a guide: within one network and one exam, usable; across them, not. | Then what is worth keeping? |
| 8 | What stayed (marked "full route") | Which layer to keep. Knowing the turn against ignoring the turn. Table: old exam, its cue, what later methods kept. The same story in text: next-sentence prediction. | Your own exam |
| 9 | Audit an exam | The five steps as a sheet, one plain sentence that answers the opening. | Practice |
| - | Practice, further learning, references, readiness | | |

First pass: 1 to 6, first half of 7, 9; practice 1 to 3. Section 8 and the derivation of the fading push are deeper and say so. Nothing on the short route uses section 8.

**Need for each idea.** Exam before features (1), a judge outside the exam (2), cause before cure (3 before 4), repeat the search because closing one cue promotes the next (4), then history as recognition instead of a list (5, 6), then the general rule (7).

## 3. Overlaps

| Idea | Taught there | Reminded here | New here |
|---|---|---|---|
| A shortcut in labelled pictures; stamp on bottles; swap test | Image Classification, section 10 | one sentence, link | the exam makes its own labels, so a cue needs no tie to any class and no odd collection: it is in every print, also in the test. The cost is not a wrong answer but features that never form. Search after every repair |
| Probe, few labels, untrained and raw floors, searched rival | SSL Augmentations (S1) | one paragraph, link; its program copied | nothing |
| What a demand lets a network ignore; average of two answers | Self-Supervised Vision overview, sections 1, 4 | one sentence, link | colour as a choice among bins; the test with linked and free paint |
| Colour histogram as SimCLR's easy clue; rotation read before and after the head (67.6 against 25.6%) | same, sections 2, 3 | one table cell, link | - |
| Hiding most of the picture | S6 (MAE) | one table cell | the hole and its edge, as far as context encoders go |
| Finding the partner | Loss Functions; S3 | one table cell | Exemplar as its ancestor: every picture its own class |
| Masked words, next sentence | Masked Language Modeling | link | why next-sentence prediction could be solved by topic |
| Denoising, bottleneck | Autoencoders & Denoising Autoencoders | one sentence | - |
| Colour channels, turning without resampling | Digital Images | link | lens fringe as a position code |
| Softmax gradient p - y | Entropy, Cross-Entropy & KL; Loss Functions | one line, link | why a solved exam stops teaching |
| Order of frames, arrow of time | S8 (video) | one sentence | - |

## 4. Derivations and hand traces

**Best score when things have no up (section 1).** Share q of prints shows a thing that looks the same after every quarter turn. For these the four answers are equally likely given the picture, so no rule beats 1/4. Best accuracy = 1 - q + q/4 = 1 - 3q/4; lowest mean loss = q ln 4. With q = 0.2: 0.85 and 0.277. Conditions: all four turns equally frequent, the look exactly the same, no other cue. A score *above* the bound is therefore a proof that some other cue is being read. This use of the bound is ours; say so. Start: ln 4 = 1.386.

**Why learning stops (section 2, deeper).** For scores z and p = softmax(z), the derivative of the loss with respect to z_j is p_j - y_j. Every weight's gradient is a sum of these times something finite. So if every print has p on the right answer at least 1 - e, the size of that vector is at most sqrt(2) e, and the push is as small. Example: right answer 0.97, others 0.01: vector (-0.03, 0.01, 0.01, 0.01). Not claimed: that the gradient norm of the weights is monotone, or that features freeze exactly (they still drift a little: kind score with 100 labels rises from 0.31 to 0.48 in one pilot run). Adam rescales small gradients, so "small gradient" does not mean "small step"; the honest statement is that nothing in the loss rewards a second way of answering.

**Lens fringe (section 5).** A simple lens prints one colour channel slightly larger. If a point at r (from the centre of the photo) appears at (1 + c) r in red and at r in green, the fringe is d = c r, hence r = d / c. Trace: c = 1/64. Patch A has a red fringe of 2 pixels to the left and none up or down, so it sits 128 pixels left of the centre. Patch B: 1 to the right, 1 down, so 64 right, 64 down. Neither patch was looked at for content, yet "B is to the right of and below A" is settled. Conditions: pure scaling about the centre, same lens; the paper describes it so for some cameras and reports the effect only for some images.
Doersch's repair: subtract from each pixel its part along a = [-1, 2, -1], B = I - a^T a / (a a^T). Checked: green (0,1,0) becomes (1/3,1/3,1/3), magenta (1,0,1) becomes (2/3,2/3,2/3), white stays white. A green and a magenta fringe both turn grey.

**Colour (section 6).** A grey apple-shaped patch is green in 3 of 4 cases and red in 1 of 4. Squared error is lowest at the mean (0.25, 0.75, 0), a muddy colour that never occurs. As a choice between bins the best answer is (0.75, 0.25), cost 0.562 nats, and it names both real colours. Papers use CIE Lab and 313 bins; we use named paints and say so.
If paint is drawn without regard to the thing, the best answer is the overall share of paints for every picture: nothing about the picture is rewarded.

**Jigsaw counts.** 2 x 2: 24 orders; 3 x 3: 9! = 362,880, of which the paper uses up to 1,000. Hamming distance of two orders = number of places that hold different tiles.

## 5. World: the box of prints (new)

`prints.py` draws 32 x 32 colour pictures of eight things: house, tree, mug, lamp, boat, umbrella, chair, bottle; all upright, with own size, place, tilt up to 12 degrees, mirror, colours, patchy paper and noise. Two extras belong to the box: light that falls from above (0.4 of the brightness range from top to bottom) and an orange three-digit date, lower right. "Plain" prints have neither: the reference that a real owner would not have.
Kind of thing = downstream task, eight classes, guessing 0.125. A turn is an exact quarter turn (no resampling), as in the authors' code, which also puts all four turns of a picture into the batch.
**Repairs.** *Date covered*: grey over all four corners, both ways round, so that the cover looks the same after every turn. *Light levelled*: subtract the best-fitting slope of brightness per colour, fitted outside the corners. *Both*.
The pictures of the probe get the same repair as the training pictures; the repair belongs to the encoder.
Not a photograph anywhere: say so. The published numbers carry the claim about photographs.

Network: three 3 x 3 convolutions with stride 2 (12, 24, 36 channels), then a head: 64 units, 4 answers. h = output of the last convolution, 36 x 4 x 4 = 576 numbers. The 64 units belong to the head, as in the RotNet practice of reading earlier layers. 16 prints x 4 turns per step.

## 6. Pilot numbers

Seeds 100 to 104, one pool of 4,000 prints, one training per number. Kind score: linear probe (logistic regression) on the last convolution, 5 draws of labels (2 draws for 100 labels). Guessing: exam 0.25, kind 0.125, votes 0.25.

**Main table, step size 0.003** (1,000 steps, seeds 103 and 104; marked * = one run of 1,500 steps, seed 101)

| Box | exam, new prints | kind, 5 labels | 20 labels | 100 labels | votes: thing / light / date |
|---|---|---|---|---|---|
| untrained, as scanned | 0.26 | 0.17 | 0.22 | 0.30 | - |
| as scanned | 1.00, 1.00 | 0.20, 0.20 | 0.29, 0.27 | 0.46, 0.38 | 0.27 / 1.00 / 0.24 (both) |
| date covered (four corners), one run | 1.00 | 0.22 | 0.34 | 0.58 | 0.27 / 0.99 / 0.24 |
| light levelled (seeds 101, 102, 104) | 1.00 each | 0.20, 0.17, 0.16 | 0.26, 0.23, 0.21 | 0.35, 0.32, 0.29 | 0.27 / 0.24 / 1.00 (all) |
| both | 0.80, 0.77 | 0.40, 0.39 | 0.62, 0.62 | 0.84, 0.83 | 0.78 / 0.27 / 0.26 and 0.74 / 0.27 / 0.26 |
| untrained, both | 0.26 | 0.18 | 0.24 | 0.35 | - |
| plain prints * | 0.92 | 0.60 | 0.85 | 0.97 | - |

Raw pixels with 5, 20, 100 labels: as scanned 0.16, 0.17, 0.18; both repairs 0.17, 0.17, 0.20; plain 0.16, 0.17, 0.19.
Read honestly: the solved exam does leave something (100 labels: 0.38 to 0.46 against 0.30 untrained). "Learned nothing" would be false; "little, compared with what the same exam teaches once the cues are closed" is what the numbers carry. With the date covered the 100-label score reaches 0.58.

**The culprit changes with the setting** (as scanned, 1,000 steps)

| Light | step size | exam | votes: thing / light / date |
|---|---|---|---|
| 0.4 | 0.0003 (1 run), 0.001 (2), 0.003 (3) | 1.00 | 0.27 / 0.99 to 1.00 / 0.24 |
| 0.4 | 0.01 (1 run) | 1.00 | 0.27 / 0.26 / 0.95 |
| 0.2 | 0.003 (1 run) | 1.00 | 0.28 / 0.31 / 0.91 |
| 0.1 | 0.003 (1 run) | 1.00 | 0.27 / 0.24 / 1.00 |

(Rows for 0.0003 and 0.001 and one run at 0.003 used 1,500 steps.)

**One grey box instead of four covers.** Light still there: exam 1.00, votes light 0.85, box 0.27, kind (20) 0.30. Light levelled: exam 1.00, votes box 0.68, light 0.34, thing 0.28, kind (20) 0.37. So the cover is read once the light is gone. The two smaller votes there come from one run and are not explained.

**Other step sizes, both repairs:** 0.0003: exam 0.67, kind (20) 0.46; 0.001: 0.75, 0.73 and 0.56, 0.52; 0.01: 0.69 and 0.56. The gap to "as scanned" (0.21 to 0.36 with 20 labels) is there at each, 0.003 included.
**Head layer (64 units), 20 labels:** as scanned 0.16, both 0.45 to 0.53, plain 0.69. The layer next to the exam is worse than the one before it in every box.
**Same labels, no exam** (network trained on repaired prints; best step on 600 validation prints): 5 labels 0.18; 20 labels 0.34 and 0.31; 100 labels 0.77 and 0.78. Probe on "both": 0.40, 0.62, 0.84. The rival's search was small (step sizes 0.001 to 0.01, up to 1,000 steps, no changed copies); S1's warning about neglected rivals applies, so no claim yet.

**Share of prints with a date, no light, half the prints:** exam 0.86, kind with 50 labels 0.74; date on 9 prints in 10: exam 0.95, kind 0.50; date on none: 0.84 and 0.77 (first version of the program, step size 0.001, one run each). A cue that is missing from half the prints does little harm here.

**Colour from grey, 600 steps, 64-unit layer, 50 labels** (seeds 100, 101). Linked: exam 0.85, 0.86; kind 0.27 to 0.81 and 0.24 to 0.78; two kinds that share a paint told apart 0.66 to 0.85 and 0.61 to 0.81. Free: exam 0.26, 0.27 (guessing 0.25); kind 0.25, 0.23, untrained 0.27, 0.24; pairs 0.61, 0.61. With more steps the free exam is learned by heart: loss on new prints 1.39 to 3.18. Caution for the page: linked paint is close to a label (it follows the kind 9 times in 10), so the interesting column is the pairs, which the exam never asks about.
(Seed 100 is read at step 500, seed 101 at 600.)

**Date exam** (last digit, ten answers): exam 0.990 at step 500; kind with 50 labels 0.20 untrained, 0.12 after training, which is guessing. One run, 64-unit layer. In the final runs the last convolution is read too, and may do better.

**Puzzle rule, 2 x 2, 1,500 prints, guessing 0.042**

| Gap in pixels | 0 | 2 | 4 | 6 | 8 |
|---|---|---|---|---|---|
| no light | 0.80 | 0.33 | 0.14 | 0.08 | 0.03 |
| no light, tiles evened out | 0.71 | 0.34 | 0.17 | 0.09 | 0.02 |
| light 0.4 | 0.90 | 0.56 | 0.39 | 0.30 | 0.21 |
| light 0.4, tiles evened out | 0.43 | 0.21 | 0.11 | 0.05 | 0.02 |

A rule that knows only touching edges solves four puzzles in five. A gap alone is not enough when there is light: the brightness of a tile still says where it belongs. That is the jigsaw paper's pair of repairs, met by hand. Not explained: at gap 4 without light, evening out helps the rule a little.

## 7. Experiment plan, fixed before the final runs

All settings below are frozen after the design review. Seeds 100 to 104 and print seeds 5000 to 5009 are used up; the pilots looked at kind scores on those test prints while the world was being chosen, so none of their numbers may be printed as a result. Tuning seeds 200 to 202, final seeds 1000 to 1009 with **new prints per seed** (pilot prints were shared by all runs), test prints opened once.

1. **Main: four boxes** x 10 seeds, 1,000 steps, step size 0.003, plus plain prints as reference and untrained networks (same starting weights) under every repair. Step size checked per arm from {0.001, 0.003, 0.01} on tuning seeds by the exam loss on validation prints, never by kinds. The kind score at every step size is shown, because the exam loss cannot see the features.
   Scores: exam score on new prints; kind score, linear probe with 20 labelled prints per kind (main), 5 and 100 beside it; votes for thing, light, date.
   Written beforehand: (a) as scanned, date covered and light levelled: exam score at least 0.99 in at least 9 of 10 runs; (b) kind score "both" minus the best of the other three boxes: 95% interval above 0.10; (c) votes: the light has at least 0.8 as scanned and with the date covered, the date at least 0.9 with the light levelled, the thing the most votes with both closed. Success = all three. The light, not the date, is what we expect at full light because the pilots showed it. Otherwise: single repairs may already help the features (then "one repair is not enough" is weakened to what is seen); the date may share the votes; the gain may come from the repair itself. The last is why the untrained network and raw pixels are scored under each repair.
   Two main questions, (a)+(c) as one and (b); say so beside the intervals. Paired differences, mean, 95% t interval over the 10 seeds, every seed shown.
2. **Price of the repair.** Plain prints with the corners covered, 10 seeds. Only this arm allows the sentence "part of the gap to plain prints is what the cover hides".
3. **Same labels, no exam.** Same network trained on the 5, 20, 100 labelled prints per kind, settings searched as S1 prescribes. No direction promised.
4. **Colour from grey.** Linked paint (paint follows the kind for 9 of 10 prints, four paints, two kinds each) against free paint, 10 seeds, 600 steps, stop fixed. Written beforehand: linked minus free above 0.10 on kinds; free minus untrained: interval reported, no promise. Beside it: telling apart two kinds that share a paint, which the exam does not ask for directly.
5. **The date exam.** Read the last digit of the date, 10 seeds, 500 steps. Reported: exam score, kind score, untrained.
6. **Puzzle rule.** 2 x 2, no network: seam rule on 1,000 new prints for gaps 0 to 6, with and without evening out each tile. Deterministic.

7. **Which suspect wins?** As scanned with light 0.1 and 0.2 of the range beside 0.4, 10 seeds each. Written beforehand: exam score at least 0.99 at every strength; the votes for the date at least 0.9 at 0.1. At 0.2 the pilot gave 0.91 for the date and 0.31 for the light in one run, so runs may split: every run is shown and no mean is quoted alone.

Every answer is saved per print. As in the pilots, units that still react are counted after every training.
Step size: 0.003 gave the lowest exam loss for as scanned, both repairs and plain among 0.0003 to 0.01 (runs of unequal length and seed); for "date covered" 0.001 was level or slightly better, and "light levelled" was never tried at 0.001. The tuning seeds confirm or change it; the outcome at 0.01 is printed, because there the culprit changed.
**Budget.** One training of 1,000 steps with its probes took 27 to 43 s on one thread of the busy machine. Parts 1, 2 and 7 are 80 trainings, 40 to 55 processor minutes; colour, date and labels about 15 more. That is far over the limit of 20. Proposal: one `gpu.sh` call that trains many seeds side by side for parts 1, 2 and 7 (written as `many.py`, never timed: the card was busy), the rest through `small.sh`. Without the card: part 2 goes, part 7 falls to one strength, and the plain reference to 600 steps is *not* an option (all arms keep the same steps); about 60 trainings remain, still about 35 minutes, so the reviewer has to allow it or accept fewer label counts and arms.
The pilots themselves used roughly 40 processor minutes, over the 20 meant for a lesson. Reported, not hidden.

**Needed from S1** (its draft is now `sm-shared/ssl_eval.py`, not final; no number here comes from it). Used: `standardise`, `linear_probe` with the penalty by validation, `few_label_draws` (every print is its own object, so `groups` = print number), `few_label_probe`, `spread_and_rank`, `interval` in the t form of the terms file. Asked: (1) correct and quick with 576 features and only 40 rows, eight classes (the draft works through an SVD, which should do; a test at this shape is wanted); (2) scores returned per draw, so that draws are averaged inside a run before the interval over runs; (3) a stated default number of draws (I plan 20); (4) each arm hands in its own repaired pictures for probe training, validation and test, so the ruler must not assume one shared input. My pilots used scikit-learn's logistic regression with three penalties, so section 6 will move a little.

## 8. Drawings
1. The box: twelve real prints from `prints.py`, any way up, dates visible.
2. Rotation exam (the paper's canonical picture, our own version): one print in four turns, one shared encoder, head, four bars, label k under each. h marked as the part that is kept.
3. Two bar pairs, exam score and kind score, before and after training, "as scanned"; dots for ten runs, guessing marked on each axis.
4. One print taken apart: thing, light, date, each with its own arrow "up". Used again in lab 1.
5. Four boxes: the same print after each repair in four turns, with the result beside it (exam, kind, votes). Shape and label mark the arms, not hue alone.
6. Patch position: photo-like print, centre patch, eight places, gap and jitter drawn to scale; beside it a 3 x 3 puzzle.
7. Lens: grid of points, red copy 1/64 larger (drawn exaggerated, labelled so), the two patches and their fringes, the two positions worked out.
8. Average against choice: two paints, their mean, two bars.
9. Jigsaw paper's results as a scatter: exam score across, detection up, one mark per published row; the two ways of making it harder joined by two lines going opposite ways.
Style: black, charcoal, amber and hues that a colour-blind reader can tell apart; no green in drawings (the green of lens and paint is shown as a named swatch inside the picture only, where it is the subject; ask the reviewer whether to use blue and amber paints instead, which I prefer for section 6).

## 9. Labs (each shows its result at once)
1. **Whom does the answer follow?** One print; three dials turn thing, light and date by quarters. Shown: the print, the answer of the network trained as scanned and of the one trained with both repairs (four bars each). Opens with the light turned by one quarter and the rest upright: the first network says "one quarter", the second "upright" for the shown print. 3 prints x 64 states, answers computed beforehand by the shipped networks and stored; sentences checked against all 192 states by script, since the second network is wrong on some prints. Null case: all three turned alike.
2. **Solve it without looking.** 2 x 2 puzzle, slider for the gap 0 to 6 pixels, choice of 6 prints. The rule runs live: of 24 orders take the one whose touching edges differ least. Shown: its solution, right or wrong, and the share solved over 1,000 prints at that gap with chance 1/24. Ties: first in a fixed list of orders (cannot occur with noise; tested). Same rule in Python and JavaScript, compared on all shipped prints.
3. **One paint or two?** Slider: share of the first paint. Shown: the mean as a swatch, the choice as two bars, the lowest cost. Null cases at 0 and 1: both agree.
No lab for the four repairs: they are a recorded experiment and read better as drawing 5.

## 10. Programs
`prints.py` (world), `turns.py` (one box, one seed, about 25 s; PyTorch, the mechanism on one screen), `votes.py`, `puzzle.py` (NumPy), `colour.py`, `by_hand.py` (all numbers of section 4), `many.py` with saved answers, `ssl_eval.py` (copy, tested against S1's). Library route: `torch.rot90` against our own turn by transposing and flipping, checked equal in all four cases; torchvision's `RandomRotation` is *not* this task, since it draws any angle and resamples (check the installed version and run it).

## 11. Practice (setups not in the body, answers nowhere else)
1. *Core.* A pile of 1,000 picture cards: 600 with a clear up, 300 that look the same after a half turn, 100 the same after any quarter. Best score and lowest loss for the four-turn exam; what a score of 0.90 would mean. (0.6 + 0.15 + 0.025 = 0.775; 0.3 ln 2 + 0.1 ln 4 = 0.347; 0.90 is above the bound, so another cue is read.) The body has only the round case.
2. *Core.* Two patches with fringes, another lens (c = 1/50), positions wanted, then a third patch with no fringe at all: what does that say? (Centre, or a corrected lens, or no edge to see it on.)
3. *Core.* A results sheet: after a repair the exam falls from 0.99 to 0.84 and the kind score does not move. Which conclusions hold, and what is measured next? Includes a row whose untrained score is missing.
4. *Debug.* A loader turns the picture; turned copies are saved again as JPEG and read back, upright ones are not. Exam 0.98 on one-coloured paper. Find the cue with a test that contains no thing at all, repair it, show the score at chance. Program and tests run on faulty and repaired code.
5. *Main task.* Drone photos of fields, always taken around noon: shadows point the same way. Design the exam, name three suspects, predict the votes, choose repairs, and say for which later task the shadow is not a shortcut but the subject. Success: a table with untrained floor and votes for every suspect after every repair; a sample solution with generated fields.

## 12. Symbols, prerequisites, links
From sm-terms.md: x, f, h, *linear probe*. **New:** k = number of quarter turns, 0 to 3; p, y as in the loss lesson; q = share of things without an up; c = lens scale minus 1, d = fringe, r = distance from the centre of the photo (one trace only; not r_mask). S1's s and u are not used; in META c_k is a prototype, which this page never mentions. Words: *pretext task* (we say "exam" and give the papers' word at first use and in the ending), *downstream task*, *shortcut* (as in Image Classification), *votes*, *as scanned / date covered / light levelled / both*. "Kind score" always means the linear probe.
Prerequisites, exact titles: Convolution, Pooling & Receptive Fields; Entropy, Cross-Entropy & KL Divergence; SSL Augmentations, Invariance & Representation Evaluation. Helpful: Image Classification; Transfer Learning & Fine-Tuning: Reuse, Adapt, and Verify; Digital Images, Sampling, Color & Geometric Transforms; Self-Supervised Vision: An Overview (MAE, DINO, SimCLR, CLIP).
Links out: those, plus Loss Functions, Autoencoders & Denoising Autoencoders, Masked Language Modeling (BERT-style), Contrastive Learning, Masked Autoencoders, Self-Supervised Learning for Video. No anchors into lessons of this batch.
Links in, for their owners: S1 (the ruler says nothing about *why* features are poor; this lesson does), S3 (colour histogram as a cue of the same sort), S6 (hole and mask), S8 (order of frames), Image Classification section 10, overview section 4.

**Taken world to record:** box of old prints (house, tree, mug, lamp, boat, umbrella, chair, bottle; light from above; orange date). For practice: picture cards, drone fields (S2).

## 13. Claim ledger (25 December 2026)
F = full text searched and the passage read in the PDF's own text; I = also looked at the page image; W = read through a web reader that answers questions about the page.

| Claim | Source and place | How |
|---|---|---|
| Patch position: eight answers, 96 x 96 patches, gap about half a patch (48), jitter up to 7 pixels; warns of "trivial shortcuts" | Doersch, Gupta, Efros 2015, arXiv 1505.05192, section 3.1 | F |
| Lens colour error: a network can locate a patch on the lens; best tenth of images: error 0.255, always answering the centre 0.371, after projection 0.321 | same, sections 3.1, 4.2 | F |
| Projection and colour dropping; detection 45.7 and 46.3, from scratch 39.8, ImageNet labels 54.2 (VOC 2007, mean average precision) | same, sections 3.1, 4.3, table 1 | F |
| Exam score 38.4% where chance is 12.5%, people similar | same, section 4.6 | F |
| Jigsaw: 3 x 3 tiles of 75, crops of 64 inside; cues: tile statistics, edges, lens colours; repairs | Noroozi, Favaro 2016, arXiv 1603.09246, sections 3.2, 4.2 | F |
| Without gap: exam 98, detection 47.7. Without evening out tiles: 90, 43.5. Without colour jitter: 89, 51.1. All three: 88, 52.6 | same, table 5 | I |
| Orders: 1,000 with mean distance 8.00, 6.35, 3.99: exam 71, 62, 54; detection 53.2, 51.3, 50.2. 100 orders 88, 52.6; 10 orders 97, 49.2 | same, table 4 | F |
| "A good self-supervised task is neither simple nor ambiguous" (the one short quotation of the page) | same, section 4.2 | F |
| Rotation by quarters: no low-level traces; things stand upright; round things excepted | Gidaris, Singh, Komodakis 2018, arXiv 1803.07728, section 2 | F |
| 4, 8, 2 (0/180), 2 (90/270) turns: CIFAR-10 89.06, 88.51, 87.46, 85.52; the second block is best, later blocks worse; untrained blocks 72.50 with a trained block on top, against 91.16 | same, tables 1 to 3 (different classifiers: name them) | F |
| Authors' code turns by transposing and flipping and puts all four turns in the batch | github.com/gidariss/FeatureLearningRotNet, dataloader.py | W |
| Colour from grey: Lab, 313 bins, squared error gives the mean and so dull colours, rare colours weighted up | Zhang, Isola, Efros 2016, arXiv 1603.08511, sections 2.1, 2.2, 3.2 | F |
| Hole filled from surroundings; squared error blurs; the edge of a square hole can be latched on to; random shapes and blocks clearly better than the centre square | Pathak et al. 2016, arXiv 1604.07379, sections 2, 3.2, 3.3 | F |
| Every patch its own class, 8,000 to 16,000 classes of changed copies | Dosovitskiy et al. 2014/2015, arXiv 1406.6909, section 2, 4 | F |
| Exam score is a good guide only once the architecture is fixed; ranking of exams changes with the network; with skip connections the last layer is best | Kolesnikov, Zhai, Beyer 2019, arXiv 1901.09005, sections 4.1, 4.4, 4.5, table 1 | F |
| More orders help a larger network more (5 points against 1.9); colour is less sensitive | Goyal et al. 2019, arXiv 1905.01235, section 4.3 | F |
| Shortcuts removed by an adversarial "lens"; planted arrow and planted lens error on CIFAR-10 rotation: features fall from 81.8 to 17.8 and 19.3, back to 76.8 and 73.5; watermarks tell the turn | Minderer et al. 2020, arXiv 2002.08822, sections 1, 4.1, figure 3 | F |
| Exams keep the turn in the features; asking for the same features instead works better for recognition | Misra, van der Maaten 2019, arXiv 1912.01991, sections 1, 2 | F |
| Next-sentence prediction mixes topic and order; topic is easier; a network trained on it is at chance on order (their explanation of its weakness is a conjecture) | Lan et al. 2020, arXiv 1909.11942, sections 3.1, 4.6 | F (table 5: 52.0 on order after next-sentence training, chance 50) |
| Rotation as the side task of test-time training | Sun et al. 2020, arXiv 1909.13231, section 2 | F |
| Shortcut learning in general | Geirhos et al. 2020, arXiv 2004.07780 | F, abstract and section 2 |
| Survey for further reading, last changed May 2021 | L. Weng, "Self-Supervised Representation Learning" | W |

Canonical treatments compared: Weng's survey (images section) and the Cookbook (arXiv 2304.12210, sections 1, 2), plus Kolesnikov et al. as the comparative study. Left out with a reason: counting, split-brain, tracking, egomotion (one table row at most, no new idea); clustering as an exam (S5b's ground); generative models as encoders (Autoencoders); video order (S8); the lens method in code (its result is quoted; training an adversary is a second subject).
Our planted light and date are close in kind to Minderer's planted arrow: the page credits them for the idea of a planted cue. New here: two cues at once, and the order in which they are taken.

## 14. Limits and open questions
- Drawn pictures, one small network without normalisation, one size of date. Which cue wins depends on the settings: with weaker light, or a step size of 0.01, the date won in the pilots. The page claims the *procedure*, not that light beats dates. Part 7 of the plan tests the strength of the light.
- The gain is measured on the task "kind". For the task "where is the lamp?" the light is the subject.
- For the design reviewer: (1) card or processor for the main runs; (2) blue and amber paints instead of green and red; (3) keep "exam" as the everyday word for pretext task; (4) the page has three network experiments and one rule: is the date exam (part 5) worth its place beside the jigsaw paper's table?

DESIGN READY

## Design review (25 December 2026, independent reviewer)

**APPROVED WITH CHANGES.** The question, the four boxes, the use of the papers' own tables and the honest limits are good. Changes 1 to 5 change what the lesson says and come before any final seed is opened.

**Checked.** Best-score bound, softmax gradient bound, lens positions, projection matrix, colour costs, jigsaw counts, practice 1; the pilot table against the logs; tables 4 and 5 of the jigsaw paper and tables 1 and 2 of RotNet in your saved texts. Not checked by me: Minderer, Kolesnikov, Goyal, ALBERT numbers.

### What must change
1. **The votes measure who wins, not what is read.** When three suspects point different ways the test shows the strongest one. It cannot show that a loser is ignored. I trained three networks as scanned (light 0.4, step 0.003, 1,000 steps, seeds 0 to 2) and gave them each suspect alone (600 new prints, chance 0.25):

   | shown | seed 0 | 1 | 2 |
   |---|---|---|---|
   | everything | 1.00 | 1.00 | 1.00 |
   | light flat, date and thing left | 0.78 | 0.63 | 0.67 |
   | light only, blank print | 0.99 | 1.00 | 1.00 |
   | date only, blank print | 0.80 | 0.67 | 0.75 |
   | thing only | 0.26 | 0.28 | 0.23 |

   With light 0.2 (two runs): date alone 1.00, light alone 0.71 and 0.81, thing alone 0.27 and 0.28. So the date IS read. It loses when the light contradicts it. "The date is ignored", "is innocent" and "it reads the light, not the date" are false. Better, and stronger: the network has two cheap ways through, uses both, and does not know the thing at all.
   Do both tests, name them apart: *votes* (who wins) and *alone* (what is enough). Add "alone" to experiments 1 and 7, to drawing 4 and to lab 1 (a tick per suspect: there or not). The opening may keep its question; the answer becomes "partly". Prediction (c) gains: thing alone below 0.35 in every box except "both", there above 0.60.
   This also makes the claim independent of the setting: which cue wins changes with light and step size; that the thing alone is at chance did not, in six runs including one at step 0.01.
2. **"A solved exam stops teaching" is contradicted by your own logs.** Date covered, seed 100: exam 0.99 at step 200, kind score with 100 labels 0.40; exam 1.00 at step 1,500, kind 0.59. As scanned: 0.98 at step 25 with 0.32, later 0.48. Most of the gain came after the exam was solved. Outcome 2 and section 2 become "a solved exam no longer asks for anything else". Show kind score over steps for as scanned and both, from the final runs. The derivation stays, with your own remark on Adam.
3. **A simple rival beats the exam.** Edge directions in 7 x 7 overlapping cells (392 numbers, no training) with the final ruler: 5, 20, 100 labels: as scanned 0.69, 0.87, 0.95; both repairs 0.67, 0.83, 0.92; plain 0.77, 0.92, 0.97. Your network after both repairs: 0.40, 0.62, 0.84. The page must show this line and say that the exam did not beat what a person can write down for this world. My code: scratchpad/smreview/s2b.py (`edges`); use it or your own, fixed beforehand. Keep the supervised rival with S1's search and the same repair.
4. **Colour from grey is not colour from grey yet.** In `pilot3.py` the paint is a label drawn beside the picture; the picture itself has another, random colour and is averaged to grey. Paint the thing with the paint, then make it grey, with paints of equal grey value, and test that a rule on grey level alone stays at guessing. Then use three strengths, paint following the kind in 0, 5 and 9 of 10 prints. With 9 in 10 alone the finding is "a label teaches"; the row in between shows that the exam pays in proportion.
5. **The lens trace and its repair do not fit.** The repair removes the green against magenta axis. A fringe in red alone is not turned grey by it: (1,0,0) becomes (5/6, 1/3, -1/6). Let green be the smaller copy, as the paper says, so that the fringe is magenta or green. Positions stay -128, 64, 64.

### Smaller
6. **"Harder is not better"** rests on single published runs (no spread given: say so) plus your date exam. Ten answers at 0.99 is not a hard exam, so it is no evidence about hardness. Name the section "Hard is no promise either". Evidence of your own costs nothing: plot exam score against kind score for all boxes. As scanned 1.00 with 0.28, both 0.79 with 0.62, plain 0.92 with 0.85: neither high nor low marks tell you.
7. **Question 5, the date exam:** keep it, small. It is one more dot in that plot and one sentence: an exam about something else teaches something else. Read the last convolution, 10 seeds. It loses its own heading.
8. Section 5: at a gap with light left, the seam rule still wins because brightness runs on from tile to tile. "The brightness of a tile says where it belongs" is another rule; test it or drop the sentence. Print shares with their sampling error (0.01 at 0.14); the gain by evening out at gap 4 is then small.
9. The bound in section 1 is a proof only beyond sampling error: with 1,000 prints allow about 0.03.
10. The main table's probes used logistic regression, pilots only. In the finals the kind score uses the shared ruler.
11. "Date covered" hides corners, "both" also removes brightness slope that belongs to the thing. Untrained and hand-made features under each repair are the control: print them in the same figure.

### Answers
- Card and budget: yes, queued calls through gpu.sh, seeds side by side, no arm cut. Print the total. Time one call on tuning seeds first.
- Paints: blue and amber, no green, in section 6. In the lens drawing green may appear as a named sample.
- "Exam": yes; "pretext task" at first use, in the ending and in the title.
- Image Classification, section 10 (read): it has a stamp on bottles, the tie of surface and kind, a swap test and "surface alone". Your new points are real: no label is involved, the usual test cannot differ, closing one way promotes the next. Say in one sentence that "alone" and "votes" are its two tests again. Do not explain "shortcut" at length.
- **Ruler.** It covers all four needs. (1) 40 rows x 576 columns, 8 classes, 20 draws, 1,500 test rows: 0.8 s; score 0.40 on a made-up set, logistic regression 0.41. (2) `few_label_probe` returns answers as draws x rows, so `(P == y_test).mean(1)` is one score per draw; average inside a run, then `interval` over runs. (3) Default for the module: 20 draws, the same row numbers for every arm. (4) It assumes no shared input: call it once per arm with that arm's own arrays. The draws depend only on labels and groups. With few labels the penalty comes from leaving one row out, which is honest here: one row per print.

## Answers to the design review, and the plan that replaces section 7 (written before any final seed was opened)

| Change | What was done |
|---|---|
| 1. Votes show who wins | Accepted. Two tests: *votes* (thing, light and date turned on their own) and *alone* (one of them there, the whole print turned). Both in experiments 1 and 7, in drawing 4 and in lab 1 |
| 2. "A solved exam stops teaching" | Accepted; our own logs contradicted it. Now: "a solved exam no longer asks for anything else", with the curve over steps for as scanned and both |
| 3. Edge directions | Accepted. `edges` in prints.py, 7 x 7 overlapping cells, 8 directions, 392 numbers, written before the finals, shown under every repair and for the grey pictures |
| 4. Colour from grey | Accepted. The thing is painted with one of four paints whose tint adds up to 0 over the channels, then the finished picture is averaged to grey. Three strengths of custom: 0, 0.5, 0.9 (chance that a thing gets the usual paint of its kind; otherwise any of four). Best possible exam scores 0.250, 0.625, 0.925 |
| 5. Lens and repair | Accepted. Green is the smaller copy by 1 part in 64; the fringe is magenta or green, and the repair turns both grey. Positions -128 and (64, 64). Blue alone would not become grey: by_hand.py prints it |
| 6, 7. Hard is no promise | Accepted. Section renamed; one plot of exam score against kind score with all boxes and the date exam as one more point, read at the last convolution |
| 8. Seam rule | The sentence about the brightness of a tile is dropped. 4,000 prints, sampling error at most 0.008 |
| 9. Bound and sampling error | One sentence with the allowance |
| 10, 11. Ruler, repair as a cause | The shared ruler, unchanged; untrained network, pixels and edges under every repair |

**World.** prints.py was rewritten for publication: same drawings, but a new order of random draws, so all pilot prints are gone. Every seed has its own prints: 4,000 for the exam, 1,000 for choosing, 1,600 labelled, 1,500 new ones for both scores, 1,000 for the two tests of a cue.
**Settings.** Network, 1,000 steps, 16 prints x 4 turns and Adam as in the pilots, frozen for all boxes. Step size: one value for all boxes, the one with the lowest exam loss for most boxes on tuning seeds 200 to 202 among 0.0003, 0.001, 0.003, 0.01; the loss at the others is recorded. Colour exam 600 steps, date exam 500.
**Boxes, 10 seeds each (1000 to 1009):** as scanned; date covered; light levelled; both; one box (light levelled, a single grey box on the date); plain; plain with covered corners; light 0.2; light 0.1. Then the date exam and three colour exams: 13 x 10 trainings.
**Scores.** Exam: 1,500 new prints in all four turns. Kind: ruler, 20 draws of 5 and 20 labels per kind, 5 draws of 100. Votes and alone: 1,000 prints.
**Three main questions, fixed beforehand:**
(a) As scanned, date covered, light levelled and one box: exam at least 0.99 in at least 9 of 10 trainings each, and the thing alone below 0.35 on average in each; in "both" the thing alone above 0.60.
(b) Kind score, 20 labels, "both" minus each of as scanned, date covered, light levelled: 95% t interval above 0.10 for all three.
(c) Colour, kind score with 20 labels: custom 0.9 minus 0.5 and 0.5 minus 0, both intervals above 0.
Expected beside them, not counted as success: edges above the network in "both"; the winner of the vote changes between light 0.4 and 0.1; kind score at step 1,000 above step 100 in "as scanned" although the exam is solved.
**What could come out otherwise.** The date covered alone may already teach the thing; "one box" may be solved less well; the paint exam at 0.5 may be too weak for 600 steps. The page follows the numbers.
**Rival without an exam:** same network, same labelled prints (first two draws), repairs "both"; step size 0.0003 to 0.01, 150 to 2,400 steps, with or without mirrored and moved copies, chosen per label count on tuning seeds by accuracy on 1,000 labelled prints that nobody counts as labels: this favours the rival, and the page says so.
**Intervals.** Paired by seed, t, 10 seeds, each shown.
**Card.** All trainings through gpu.sh in queued calls; total time printed.

**Tuning result, 25 December 2026, 18:28, before any final seed (seeds 200 to 202; mean loss of the exam on 1,000 prints of their own).**

| Exam | 0.0003 | 0.001 | 0.003 | 0.01 |
|---|---|---|---|---|
| both repairs | 1.00 | 0.81 | **0.65** | 0.81 |
| plain | 0.94 | 0.64 | **0.41** | 0.56 |
| plain, corners covered | 1.03 | 0.83 | **0.69** | 0.86 |
| date covered | 0.022 | **0.017** | 0.020 | 0.045 |
| as scanned, light levelled, one box, light 0.2 and 0.1 | below 0.01 at 0.0003 to 0.003; single runs up to 0.6 at 0.01 | | | |
| last digit | 0.34 | 0.035 | **0.022** | 0.11 |
| paint, custom 0 / 0.5 / 0.9 | 1.41 / 1.26 / 0.69 | 1.52 / 1.28 / 0.58 | 1.64 / 1.55 / 0.64 | 1.39 / 1.40 / 0.79 |

Settled: 0.003 for every turning exam and for the date exam. **Changed against the plan:** the paint exam gets 0.001, because at 0.003 it learns its 4,000 prints by heart (loss on other prints above 1.386 at custom 0.5). The kind scores of the tuning runs were not computed.

## Results against the plan (seeds 1000 to 1009)

- (a) holds. Exam at least 0.99 in 10 of 10 trainings for as scanned, date covered, light levelled and one box; the thing alone 0.25 to 0.28 on average there, 0.75 in "both".
- (b) holds. "Both" minus as scanned 0.356 [0.324, 0.388], minus date covered 0.267 [0.247, 0.286], minus light levelled 0.380 [0.359, 0.402].
- (c) holds. Custom 0.9 minus 0.5: 0.071 [0.045, 0.096]; 0.5 minus 0: 0.269 [0.239, 0.299].
- Expected and right: edges above the network in "both"; the winner of the vote changes with weaker light.
- **Expected and wrong:** the kind score of "as scanned" does not rise from step 100 to step 1,000; it falls by 0.025 [0.004, 0.045]. The page says so and does not speak of slow further learning.
- Not expected: the date alone is enough for some of the ten networks and not for others (0.28 to 0.96); "light levelled" ends 0.024 below its untrained networks; the paint exam without any custom still adds 0.085 [0.064, 0.106]. The page names the last as unexplained.
- Changed after a result was seen: `fields.py` had two cues that were not meant to be there (no tree near the upper edge; tree centres half a pixel off the middle), found because the score stayed above 0.25 with nothing left. Both were removed and the program run again. The rival trained on labels alone got a second, wider search on seeds 200 to 202 after its first final scores were known, because the first search had chosen values at the edge. Pictures in the drawings and labs were chosen by hand.

**Rival, second round.** Wider grid for 20 and 100 labels (step size up to 0.03, up to 4,800 steps). With 20 labels nothing beat the first choice (0.01, 1,200 steps, changed copies). With 100 labels 0.003 and 4,800 steps was best (0.918 against 0.913 on the seeds for choosing), again the longest training. Final means: 0.210, 0.501, 0.919 (first round 0.211, 0.506, 0.911). "Both" minus the rival: +0.127 [0.110, 0.143], +0.086 [0.060, 0.113], -0.130 [-0.149, -0.111]. No sign changed.
