# Joint Embedding Predictive Architectures (JEPA): stage 1 design

Topic id `joint-embedding-predictive-architectures-jepa`. Row S7, short name `jepa`, CSS prefix `jepa-`. 26 December 2026. First part: design (stage 1). The pilot programs were not kept in the repository; their scores are below and in `data-provenance.md`.

## 1. Question and answer

**Question.** A network that fills in pixels spends effort on details nobody can predict. What changes if it predicts only what a hidden part means, and what keeps that from ending in nothing?

**Answer in plain words.** If several versions of the hidden part are possible, the best drawing is their average, a part that exists nowhere. If the network may answer with a description, it can choose one that all the versions share, and then it can be exactly right. But the network also writes the descriptions it is marked against, so it could describe everything with one word and never be wrong. Three parts work against that: the answer side is not corrected, it follows slowly, and a separate forecaster stands between the two sides and is told which place is asked for. None of them is a proof. And "what can be predicted" is not the same as "what matters".

**Opening (plain visible paragraph).** A cat is asleep on a patchwork quilt. The quilt was sewn from offcuts of one striped cloth, and nobody lined the stripes up. What is under the cat? Ana tries to draw it, thread by thread. Where does the first stripe begin? Nobody can know, so the safest drawing is an even in-between colour, a patch that is on no quilt in the world. Ben draws nothing and says "narrow stripes, running slantwise", and is right. What did Ben leave out? And what stops Ben from saying just "cloth" every time, and never being wrong?

Closed in section 3 (what was left out), section 5 (what stops "cloth") and in one plain sentence near the end.

**Outcomes.** The reader can
1. work out the best pixel answer and the best feature answer for a hidden part with several versions, and the cost that remains;
2. say why cost 0 may mean "understood" or "said nothing", and name the measurement that tells them apart;
3. draw I-JEPA: context block, target blocks, encoder, slow copy, predictor with places, and say which parts are corrected;
4. say what block size and place do to the question asked, and count it on a grid;
5. say what each guard does and what is not known about it;
6. read an energy table, and recognise a flat one;
7. say when filling in pixels is the better choice.

## 2. Story, section by section

| # | Section | What it adds, why it is needed | Bridge |
|---|---|---|---|
| 1 | What is under the cat? | Opening. Two sewings of the narrow cloth, + - + - and - + - +, equally likely. Best drawing 0 0 0 0, cost 1 per thread, for ever. Reminder of S6's average in one line. | The drawing is bad because we asked for a drawing. Ask for something else. |
| 2 | Ask for a description | Count the colour changes: 3 for narrow, 1 for wide, in both sewings. Best answer exact, cost 0. General rule: what remains is the variation of the target once the visible part is known. | Who decides to count changes? In S6's last part a slow copy of the network supplied the answers. Do that. |
| 3 | Let the network choose the question | First the hand-made description as target: ceiling after 500 steps in the pilot, against nothing for brightness. We knew what to leave out; for photographs nobody can write that rule. So: Encoder, slow copy, predictor; loss between features. **Main measurement:** what the target holds (cloth, sewing, grain) during training. It starts with almost no cloth and ends with almost only cloth. Pixels hold 0 for ever. | It was free to choose. Why not "cloth" for everything? |
| 4 | Two ways to cost nothing | Energy in a short plain part: a table of cost for every pair (seen, hidden). Good: low on the diagonal, high elsewhere. Said-nothing: 0 everywhere, flat. The training loss looks only at pairs that belong together. | Training sees only the low places. What keeps the others up? |
| 5 | What keeps it from ending in nothing | Not corrected, slow copy, separate predictor: what each does, one line each, link to Self-Distillation for the reason. Take one away: loss 0.000 and an empty description. Layer normalisation in the released code, and what it does not prevent. | The parts are there. What exactly do we hide? |
| 6 | Where to put the holes | Blocks and context, with places. A hole of one patch can be answered by its neighbour (same piece of cloth); a whole piece cannot. Lab. Faded pieces: features do better with blocks (in 3 of 4 pilot seeds), pixels with scattered patches. | And the forecaster must know which hole. |
| 7 | Told where | Without the place the same answer has to serve all holes. Arm without places falls to chance. | Now all parts of a real one. |
| 8 | I-JEPA as its paper describes it | Sizes, loss, schedule, the released code's differences; tables 1, 6, 7, 11 with conditions. What is measured there and what the authors only suppose. | Does it always beat pixels? |
| 9 | When pixels win | Cloth without seams: pixels ahead early. Scattered patches: pixels good. A lamp: features catch the lamp first (S6). Sobal's fixed noise. Rule: predictable is not the same as important. Rivals without training. | Deeper: what theory says. |
| 10 | What is proved, and for what (deeper) | Littwin, Van Assel, Drive vs Decay: one line of result, one of conditions each. | Use it. |
| 11 | Use it | Training step in PyTorch; the log to watch (loss, spread at a place, score, untrained beside it); choice table. | Practice |

First pass: 1 to 7, 9, 11, practice 1 to 3. Section 8 is on the first pass without its tables' small print.

## 3. Overlaps

| Idea | Taught there | Reminded here | New here |
|---|---|---|---|
| Patch, hole, mask token, put back, share hidden | S6 | one sentence each, link | context and target **blocks** |
| Average as best pixel answer | S6 section 6 | one line | cost that remains for any target; the exact feature answer |
| Evened-out patch | S6 | one line | it does not help when the unpredictable thing is where the stripe lies |
| Slow copy as target (data2vec) | S6 last part | two sentences | slow copy with block targets and a predictor told where; what the target holds over time |
| Why predictor, one-sided correction and slow copy keep the outputs alive | S5b | one line each, link, no derivation | which of them I-JEPA uses; the arms on our quilts |
| Variance and covariance rules | S5 | one link, as another guard | - |
| Bell test, LeJEPA | S11 | one link | - |
| Energy, normalising constant | Energy-Based Models (EBMs) | "a cost for a pair, low when they fit" | flat table as collapse. No probabilities, said so |
| "Wrong pictures, right values" | Model-Based RL (Dreamer, MuZero, World Models), section 10 | one link | - |
| Foretell instead of match (SPR) | RL representation lesson, sections 7 and 8 | one link: the clouds there and the seams here | - |
| Video, actions, sound and text | S8, S9 | named only | - |
| Ruler, few labels, rivals | S1 | one line | - |

## 4. Derivations and exact numbers

**D1. Two sewings.** Four threads. Narrow: A = (1, -1, 1, -1), B = -A. Wide: A = (1, 1, -1, -1), B = -A. Each sewing with chance 1/2. Best drawing under squared error: 0 for each thread; cost 1 per thread. Target "number of colour changes": narrow 3, wide 1, whatever the sewing; best answer exact, cost 0.
A description that adds the first thread, (3, +1) or (3, -1): best (3, 0), cost 1 again. So it is what the description *leaves out* that helps. *Condition:* only these two sewings. With others the count can vary (+ - - + has two changes); the page says so.

**D2. What remains.** For squared error and any target s, with c = what is visible: E||s - q(c)||^2 >= E[Var(s | c)], reached by q(c) = E[s | c]. The predictor cannot lower this; only another target can. The bound is 0 for every s that c fixes, a constant included. Standard; written out in two lines. *Condition:* squared error; q free to be any function.

**D3. Energy table.** Energy = the cost of a pair (seen cloth, hidden patch).

| seen narrow, hidden: | narrow A | narrow B | wide A | wide B | even grey |
|---|---|---|---|---|---|
| drawing (0 0 0 0) | 1 | 1 | 1 | 1 | **0** |
| count of changes | 0 | 0 | 4 | 4 | 9 |
| one word for all | 0 | 0 | 0 | 0 | 0 |

Row one likes a patch that never occurs and cannot tell the cloths apart. Row two fits. Row three is flat. The training loss sees only the first two columns. (`hand.py`.) *Said on the page:* these are costs, not probabilities; row one uses the squared error with the one best drawing.

**D4. What the target holds.** Fixed place; 8 cloths x 12 sewings x 4 grains; variance components (nested, unbiased), summed over the numbers of a patch: share of cloth, sewing, grain. For pixels of the quilt world the cloth's share is exactly 0: the stripe's average over a uniform offset is 0. Sewing .005, grain .010, so 1/3 and 2/3 (measured .337 and .665). *Condition:* share of the variation at one place, means only; a cloth can still be read from pixels by a rule that is not a straight line. So "0" does not mean "the cloth cannot be found", and the page says that.
The plain answer (0 everywhere) costs .015/.1868^2 = **.430** in the network's units. Pilot loss of the pixel filler with blocks: .430 to .431. It has learned to answer grey, and nothing more shows in the loss.

**D5. Blocks on our grid.** 8 x 8 patches of 4 x 4 pixels, pieces of 2 x 2 patches. Four blocks of 15 to 20% each, sides .75 to 1.5; 20 of the free patches are shown. Targets 31.9 on average. Share of targets whose piece shows no visible patch: **.705** for blocks, **.315** for the same number of scattered targets. With blocks of 5 to 8%: .594 and .313. (4,000 drawings.)
On a 14 x 14 grid the same rule leaves .52 (sd .07) of the patches free before the context block is cut. I-JEPA's table 6 gives an average context ratio of .25 for its setting. I could not reproduce .25 from the sizes in the text; the page prints neither until the released sampler has been run (stage 2).

**D6. Slow copy.** Share of the starting weights after t steps: m^t; m = .996: .135 after 500 steps, .0003 after 2,000.

## 5. The world, and why this one

**What S6 measured.** On mats lit by a lamp its slow copy was still at chance after 1,000 steps (.134), and at .903 after the same 1,000 steps on mats without the lamp; the difference of the gains was +.341 [.293, .389]. The lamp can be *predicted* from any visible patch, and it is strong. So a method that keeps what can be predicted keeps the lamp first. That agrees with Sobal and others (noise that stays fixed defeats the method, noise that changes does not).

**What follows.** The lamp world tests "strong and predictable, but useless". The claim of this lesson is about "strong and **not** predictable". A fair test needs a world where the useless part cannot be foretold, and beside it the same world where it can. On S6's own mats the stripes run through, so a hole's stripes can be worked out from its neighbours: nothing there is unpredictable except the grain.

**Choice: patchwork quilts** (new, free in all lists). S6's 8 cloths (4 directions, 2 widths), 32 x 32, patches 4 x 4, stripe .1, grain .1, no lamp; cut into 16 pieces of 8 x 8, each sewn in at its own offset. The control is the **uncut cloth**, the same but for one line of the program. It keeps S6's sizes, networks, ruler and exam, so its programs and words carry over, and it gives a new story that shows the point without a formula. S6's mats are named in one sentence.
**Third world, built to need blocks: faded quilts.** Every piece also has its own shade (sd .10). The shade is shared inside a piece, useless for the cloth, and can be foretold from a neighbour in the same piece only.
Tried and dropped: shade sd .20, where every arm stayed at chance for 2,000 steps; with the lamp on quilts also all near chance. The page mentions both.

**Networks** (ours, small; never called I-JEPA): S6's encoder (3 blocks, width 64), predictor of one block, width 48, with a mask token plus place for each hole; 20 visible patches; targets = output of the target network run on the whole picture, picked out afterwards; mean of its normalised blocks. Batch 64, 8,000 unlabelled pictures, AdamW, warm-up 200 steps, then constant. Exam: 8 cloths, 10 labels each, mean of the patches, chance .125.

## 6. Pilot numbers

Tuning only, never to be printed as results. Seeds 1 to 4 are used up. Pictures: 500 labelled, 1,000 test, **5** label draws (final: 20). Rate .001, m .996 unless said. Pairs are seed 1 / 2.

**P1. Same encoder, predictor, masks, steps; only the target differs. Quilts.**

| Target | masks | step 1,000 | step 2,000 |
|---|---|---|---|
| untrained encoder | - | .63 / .51 | |
| brightness | blocks | .60 / .51 | .70 / .64 |
| evened-out | blocks | .62 / .52 | .66 / .55 |
| **features, slow copy** | blocks | .61 / .48 | **.96 / .80** |
| features, copy never updated | blocks | **.79 / .71** | .86 / .81 |
| brightness | scattered | .72 / .74 | .87 / .80 |
| evened-out | scattered | .70 / .61 | .92 / .80 |
| features, slow copy | scattered | .65 / .50 | .99 / .76 |
| features, copy never updated | scattered | .77 / .71 | .87 / .82 |

**P2. The same on uncut cloth (blocks).** Untrained .59 / .51. Brightness .91 / .68 at 1,000 and .93 / .86 at 2,000. Slow copy .78 / .52 and .99 / .96. So features minus pixels at step 1,000 is -.13 / -.16 on cloth against +.01 / -.03 on quilts, and at step 2,000 +.06 / +.10 against **+.26 / +.16**.

**P3. Rates, one seed (3), 4,000 steps, quilts, blocks.** Untrained .60.

| Target | .0005 | .002 | .004 |
|---|---|---|---|
| brightness, 2,000 / 4,000 | .67 / .74 | .58 / .69 | .34 / .49 |
| evened-out | .62 / .67 | .65 / .61 | .36 / .15 |
| slow copy | .69 / .96 | .92 / .91 | .81 / .79 |
| never updated | .78 / .88 | .89 / .88 | .89 / .91 |

Doubling the steps does not bring the pixel filler level at any of the three rates. .004 is too high for pixels.

**P4. What the target holds (share of cloth at a fixed place, slow copy).** Rate .002: .00, .00, .00, **.96**, .96, .95 at steps 0, 500, 1,000, 2,000, 3,000, 4,000. Rate .0005: .01 at 2,000, .91 at 3,000. The copy that is never updated: .00 throughout. Pixels: 0 (exact); evened-out: 0. So the target changes from "where the stripe lies, and grain" to "which cloth". Nobody asked for it.

**P5. Guards, quilts, 2,000 steps.** Spread = over pictures at a fixed place, after the loss's own normalising; untrained score .63 / .51.

| Arm | loss at the end | spread | score |
|---|---|---|---|
| all parts | .138 / .053 | .94 / .72 | .96 / .80 |
| answers corrected as well (no one-sided correction) | **.000 / .000** | **.00 / .01** | .31 / .25 |
| no slow copy (newest weights, still one-sided) | .021 / .026 | .15 / .17 | .54 / .41 |
| predictor not told where | .665 / .603 | .13 / .13 | .13 / .14 |

The lowest loss belongs to the emptiest network. The arm without a slow copy is narrowed and below its own start after 2,000 steps, not empty.

**P6. Block size.** Four blocks of 5 to 8% instead of 15 to 20%: .99 / .67 at step 2,000. No clear difference.

**P7. Faded quilts, shade .05, 3,000 steps** (rate .001; steps 2,000 and 3,000). Slow copy, blocks .79 / .54, then .98 / .89; scattered .81 / .61, then .96 / .91. Brightness, blocks .24 / .29, then .50 / .67; **scattered .95 / .89, then .98 / .97**.

**P8. Faded quilts, shade .10.**

| Target, masks | rate .001, seeds 1 / 2, step 3,000 | rate .002, seeds 3 / 4, step 2,000 | step 4,000 |
|---|---|---|---|
| slow copy, blocks | .58 / .25 | .57 / .15 | .92 / .48 |
| slow copy, scattered | .17 / .14 | .15 / .23 | .14 / .55 |
| brightness, blocks | - | .16 / .15 | .43 / .45 |
| **brightness, scattered** | - | **.73 / .54** | **.96 / .88** |
| never updated, blocks | - | .18 / .14 | .64 / .59 |

**What the pilots say, plainly**
0. **Leaving out what cannot be foretold is the thing that helps** (P10): the same pixels without the place of the wave as target, and the score is at its ceiling after 500 steps.
1. With whole blocks hidden, learned features beat pixels when the seams cannot be foretold. On uncut cloth the lead is smaller, and early on it is the other way round. That is the claimed reason, tested by changing the world and nothing else.
2. **Give pixels the masks that suit them and the lead shrinks or goes.** With scattered patches brightness reaches .87 / .80 on quilts and wins on faded quilts. The masks belong to the target. The published tables point the same way (I-JEPA: blocks; MAE: random patches).
3. Blocks help features only where a neighbour gives a useless thing away: 3 of 4 seeds on faded quilts, no difference on plain quilts. A hint, not a result.
4. A target network that is **never updated** is a strong rival (.86 / .81). The *score* does not need a target that learns; the change of what the target holds does (P4). S5b found the same rival in its world.
5. Evening out does not help here. It took S6's lamp away; it cannot take a seam away.
6. The slow copy does nothing for 1,000 steps and may sink below its start before it rises.

**P9. Rivals without training** (10 labels, 5 draws, seeds 1 / 2; wave strengths of the picture without their places, computed for each piece and averaged, or for the whole picture).

| World | pixels | rule per piece | rule on the whole picture |
|---|---|---|---|
| quilts | .25 / .28 | .87 / .89 | **.99 / .99** |
| uncut cloth | .43 / .43 | .87 / .89 | .95 / .96 |
| quilts under a lamp | .12 / .14 | .84 / .87 | .96 / .96 |

**The rule on the whole picture is as good as or better than every network trained on pixels or on its own features** (single seeds of the slow copy reach .99). The page says it near the start: we knew that the world is made of waves; the networks were not told. The pilot is about which target teaches a network, not about the best way to sort cloth.

**P10. A hand-made feature target** (the same wave strengths, for each patch, as what the predictor must foretell; the same network, masks and steps). 

| World, masks | step 500 | step 1,000 | step 2,000 |
|---|---|---|---|
| quilts, blocks | **1.00 / 1.00** | 1.00 / 1.00 | 1.00 / 1.00 |
| quilts, scattered | 1.00 / 1.00 | 1.00 / 1.00 | 1.00 / 1.00 |
| uncut cloth, blocks | .95 / .97 | .99 / .99 | 1.00 / 1.00 |

What this target holds: cloth .11 / .10, sewing .03 / .04, grain .86; pixels: 0, .33, .67. **This is the clearest pilot result.** It is computed from the same pixels; where the wave lies has been thrown away. One more thing differs: every number is brought to the same scale. A control arm in stage 2 separates the two (waves **with** their place, scaled in the same way). With this target, the network goes from .60 / .51 to 1.00 at step 1,000. It is the picture of Ben's answer: count, do not draw. It also beats the target that the network finds by itself, by far and at every step. So on our quilts the simple way wins, because we knew what to throw away. The learned target is for the case in which nobody can write that rule, and the page says exactly this. (The published relative is MaskFeat, in S6's ledger: hand-made edge features as target against pixels, 83.6 to 82.5.) A ceiling of 1.00 also means that no later difference can be read from this arm.

**Card time:** 3:18 + 8:25 + 5:27 + 5:02 + 6:14 + 0:16 (stopped by a bug of mine) + 2:26 = **31 min 8 s of 60**. Not in this list: a check that hung because of a stray `cat` and never computed anything, and two short mask counts run beside the queue with one thread.

## 7. Experiment plan, fixed before the final runs

Programs: `quilts.py`, `masks.py`, `jepa.py` (networks and step), `study.py` (many networks side by side, from S6), `score.py`, `report.py`; ruler `ssl_eval.py` copied unchanged with its test. One seed has the same pictures, first weights, batches and masks in every arm. Settings in every file name; frozen steps; stop with an error without the card. To repair first: in the nested pictures of D4 the shade is drawn per picture and counts as grain; it must follow the sewing.

**Seeds.** Tuning 201, 202 (validation pictures). Final 2001 to 2010, opened once. Test 2,000 pictures, 20 label draws averaged inside a run; 95% paired t intervals over ten seeds; every seed drawn; counts with Wilson intervals.
**Search, equal for the five targets** (brightness, evened-out, hand-made waves, never updated, slow copy) on quilts: rates .0005, .001, .002 times masks blocks or scattered = 6 settings, two seeds, 1,500 steps scored at 1,000 and 1,500. m = .996 is not searched, which favours the rivals. Edges are reported.
**Main step 2,000; end 2,500 (E1), 4,000 (E3).** "Better" always comes with the step.

| | Arms | Success as a number, written beforehand | What could come out otherwise |
|---|---|---|---|
| **E1-0** | quilts, blocks, rate .001: hand-made waves, brightness | waves minus brightness at step 500 and at 1,000: interval above .20 | not reached: the main claim of section 2 has no run behind it, only D1 |
| **E1-0c** | quilts, blocks: waves without place minus the same waves with place, both scaled number by number | at step 500 and 1,000: interval above .20. Only then is leaving out the place named as the reason | not reached: the scaling did part of it, and the page says so |
| **E1a** | quilts, blocks, common rate .001: five targets | slow copy minus brightness at 2,000: interval above .10 | interval reaches 0: the page says our small case does not show it and rests on D1 and table 7 |
| **E1b** | cloth, blocks: brightness, slow copy | (gain on quilts) minus (gain on cloth) at 2,000: interval above 0 | not above 0: the seam is **not** named as the reason |
| **E1c** | quilts: each target at its own best masks and rate | open, no direction; printed beside E1a | pixels may tie or win; then the summary sentence says so |
| **E1d** | slow copy minus never updated (open); hand-made waves minus slow copy at 1,000 | above .20 | the simple rival is expected to win; said in the summary |
| **E1e** | what the target holds | cloth share of the slow copy above .5 at step 2,500 in at least 9 of 10 seeds; never updated below .1 in 10 of 10 | slower seeds: shown |
| **E2** | quilts: no one-sided correction; no slow copy; not told where | first: spread below .05 and score below untrained in at least 9 of 10. Third: score below untrained in at least 9 of 10. Second: open ("empty, narrow or alive after N steps") | an arm stays alive: said, with the number of steps |
| **E3** | faded quilts .10: slow copy and brightness, blocks and scattered | (blocks minus scattered for slow copy) minus (the same for brightness) at 4,000: interval above 0 | not above 0: block shape rests on the paper's table 6 only |

Controls for null results: the arm "scattered makes no difference for features on quilts" counts only if E3 shows a difference for the same arm. "Evened-out does not help" counts because the same target won in S6's lamp world. If "never updated" equals the slow copy, no sentence may say that learning from oneself paid here.
Rivals in every table: untrained encoder, pixels, frequency rule per piece, frequency rule on the whole picture.
Longer check: E2 at 4,000 steps on three seeds.

**Card budget.** Pilots: see section 6. Cost about 7 ms per network and step with many side by side. Search 60 networks x 1,500 = 11 min; E1 100 x 2,500 = 29 (the control arm included); E2 30 x 1,500 = 5, longer check 3; E3 40 x 4,000 = 19. Together about 67 minutes, so **about 100 in all (31 used, 67 planned, 2 spare), against the guide of 60**. I ask for it. Estimate from runs of 6 to 16 networks; 100 steps with the real number are timed first.
**If 60 stays:** no new search (P3's three rates stand in, said on the page as one seed); E1a, b, e with 10 seeds to step 2,000 (80 networks, 18 min, hand-made waves and their control included); E2 to 1,000 steps (4 min); E3 with 3 seeds (6 min), only as a hint. E1c is then limited to brightness and slow copy with scattered masks if time is left. The ten seeds of E1 are never cut.

## 8. Drawings

D1 the quilt with the cat; beside it the two sewings of the hidden piece, Ana's even grey, Ben's words. D2 four threads: two versions, average, count of changes. D3 the network: context, encoder, predictor with places, target network on the whole picture, blocks picked out **after** it; crossed-out arrow "not corrected"; dotted arrow "follows slowly". D4 what the target holds: three stacked bands (cloth, sewing, grain) over the steps, ten seeds as thin lines, pixels beside it. D5 the energy table as heights with numbers: drawing, count, flat. D6 four masks on the same quilt: blocks, small blocks, scattered, one quarter; hidden pieces hatched. D7 scores on quilts and cloth, every seed, rivals as lines. D8 guards: loss and spread side by side. All with patterns and labels, no meaning by hue alone, no green.

## 9. Labs (each shows a result at once)

1. **Under the cat.** Opens with the narrow cloth and even odds already worked out. Controls: chance of sewing A; what is asked for (drawing, count of changes, count and first thread, one word for all). Shows the best answer, the cost that remains and the energy table. All computed in the page.
2. **Place the blocks.** 8 x 8 grid on a quilt. Controls: size of blocks, number of blocks, blocks or scattered. Shows the share of targets whose piece shows nothing, and visible patches left; new drawing on click.
3. **What the target holds.** Recorded runs of E1 and E2. Control: arm. Bands of D4, loss, spread and score over the steps, untrained line beside.

## 10. Practice (setups not in the body, labs or outputs; answers only here and in the task)

1. *Zebra crossing behind a van.* The first hidden stripe is white (+1) with chance .8, else black (-1). Best drawing of it, the cost that remains, and a description with cost 0 that is still useful. Mean .6; cost 1 - .36 = .64; "stripes, one step wide". And a useless one: "road".
2. *Checkerboard or block.* 6 x 6 patches, pieces 2 x 2. (a) 4 x 4 block in the corner, (b) the same block moved by one patch both ways, (c) every second patch as on a chessboard. Share of targets whose piece shows nothing: 1; 4 of 16 = .25; 0. (Hand count; to be run once.)
3. *Three logs.* A: features, loss .0003, spread .004. B: features, loss .21, spread .66. C: pixels, loss .58, spread .35. Which has learned most? Not decidable from the losses, which are in different units; A is empty; ask for the score and the untrained network.
4. *Stamp on every photograph.* An agency prints the same kind of stamp, one of five, all over each picture. Will a feature predictor drop it? No: any visible patch tells it. Which change of the training would? Pictures cut so that context and target carry different stamps, or the stamp removed before.
5. *Sizes.* 224 x 224 picture, patches of 14: how many patches has a target block of 15 to 20%? 256 patches, so 38 to 51. How many forecasts per picture? Four runs of the predictor, one of each encoder.
6. *Program.* Take the training step and move the hiding from after the target network to before it. What does the target no longer contain? Compare with table 11 (which must then not be printed in the body with that explanation; the body gives only the rule).

## 11. Symbols, prerequisites, links

From sm-terms: x, f (encoder), h, q (predictor), slow copy, xi, m, sg[.], B, *patch, hole, visible patch, mask token, put back, even out, target, spread, complete collapse, forecast*. *Stranger* only to say that there is none.
**New:** c = what is visible (context); s = features of the target network at the holes; s-hat = the forecast; M = number of target blocks (as in the paper); E(x, y) = energy of a pair. *context block, target block, piece* (8 x 8 pixels of cloth), *sewing* (offset of a piece), *share of cloth*. Sobal's and LeCun's latent z is not used, because z is the projector's output in this module.

**Prerequisites, exact catalogue titles:** Masked Autoencoders (MAE, BEiT, data2vec); Self-Distillation (BYOL, DINO, DINOv2); SSL Augmentations, Invariance & Representation Evaluation. *Helpful:* Vision Transformers: ViT, DeiT, Swin & DINOv2 (the page's own title, as S6 cites it; the track list writes it differently); Energy-Based Models (EBMs).
**Links out:** those; Contrastive Learning (SimCLR, MoCo, InfoNCE Loss); Barlow Twins & VICReg (Redundancy Reduction Methods); Theoretical Foundations of SSL (LeJEPA, Information Theory); Self-Supervised Learning for Video (VideoMAE, V-JEPA 2); V-JEPA Extensions & Cross-Modal JEPA; Model-Based RL (Dreamer, MuZero, World Models). No anchors into lessons of this batch.
**Links in (exist already):** S3, S5, S6 and S11 name this topic at their ends.
**Topic note:** none exists for this topic; nothing to answer.

## 12. Claim ledger

Read 25 and 26 December 2026. **T** = read in the text of the PDF (converted by pdftotext), **A** = abstract only, **R** = through a reader, **C** = own calculation or run. Numbers are ImageNet-1K top-1 with a frozen encoder and a linear reader unless said.

| Claim | Source and place | Read | Conditions to print |
|---|---|---|---|
| Energy view; three designs; collapse = flat energy | I-JEPA (Assran and others 2023, arXiv 2301.08243v3), section 2, figure 2 | T | a way of speaking; the paper computes no energies |
| Four target blocks (15 to 20%, sides .75 to 1.5) cut from the **output** of the target network; one context block (85 to 100%, square) minus the targets; predictor is a narrow Transformer given a mask token plus place, run once per block; mean squared distance; target weights follow slowly | same, section 3 and appendix A | T | m from .996 to 1 |
| The slow copy "essential" | same, section 3 | T | stated with reference to others and "we find the same"; no table for it. So: "the authors report", not "shown" |
| Features 66.9 (500 passes) against pixels 40.7 (800 passes) | same, table 7 | T | ViT-L/16, **1% of the labels** |
| "Conjecture" that the target network drops pixel detail | same, section 9 | T | the authors' own word; our P4 / E1e measures it in a small world |
| Multi-block 54.2; quarters 15.5; one block 20.2; random patches 17.6 | same, table 6 | T | ViT-B/16, 300 passes, 1% labels; the visible share differs too (.25, .25, .4, .4) |
| Context 40 to 100%: 31.2, up to 85 to 100%: 54.2. One, two, three, four targets: 9.0, 22.0, 48.5, 54.2 | same, tables 9, 10 | T | same setting |
| Hiding after the target network 67.3, before it 56.1 | same, table 11 | T | ViT-H/16, 300 passes, 1% labels |
| Predictor of 6 or 12 layers: 64.0, 66.9; width 384 or 1024: 70.7, 68.4 | same, tables 12, 14 | T | width row is fine-tuning on 1%; different protocol |
| ViT-H/14: I-JEPA 79.3 (300 passes), MAE 77.2 (1,600). ViT-L/16: 77.5 (600), MAE 76.0, data2vec 77.3 | same, table 1 | T | methods with picture changes are ahead at some sizes: iBOT L 81.0 |
| Counting objects: MAE 90.5, I-JEPA 86.7; depth 72.4 both | same, table 4 | T | Clevr, ViT-H/14 both. Pixels win counting |
| All labels, tuned: MAE 87.8, I-JEPA 87.1 | same, table 15 | T | ViT-H/14 and H/16 at 448; MAE 1,600 passes, I-JEPA 300 |
| About 7% slower per step than MAE, about 5 times fewer passes | same, section 7 | T | authors' measurement |
| Released code: layer normalisation over the target's features, smooth L1 loss | facebookresearch/ijepa, `src/train.py`, `src/masks/multiblock.py` | R | differs from the paper's squared error; read the lines again in stage 2 |
| Noise that changes each step is no trouble, noise that stays defeats it | Sobal and others 2022 (2211.10831) | T | moving dot with actions, VICReg and SimCLR losses, 3 seeds; a workshop paper. Pixel filling coped up to a noise level of about 1.5 |
| Pixel filling learns in the order of variance; prediction in features also favours what can be regressed well, more so with depth | Littwin and others 2024 (2407.03475), theorems 4.2, 4.5, 4.7 | T | deep **linear** networks, diagonal covariances, balanced start, one-sided correction |
| Strong useless features: joint embedding has the weaker requirement; weak ones: reconstruction is preferable | Van Assel and others 2025 (2505.12477v2), corollary 4.5 | T (statement), proof not read | linear models with views and a spread constraint; not a masked predictor |
| Near collapse a ratio of drive to decay decides; the slow copy changes the pace, not the outcome | De Melo Costa and others 2026 (2610.02344v1), section 3 | T (main text) | linear model near zero, spectral decoupling; more than 800 runs mostly on tables; for pictures an empirical prediction |
| Adding variance and covariance rules to I-JEPA: 72.9 to 73.7 | C-JEPA (Mo and Tong 2024, 2410.19560v1), table 1 | T | ViT-B/16, 600 passes. The paper calls the slow copy insufficient against collapse; its evidence is these scores, not a collapsed I-JEPA |
| "The slow copy prevents collapse" is disputed | the three rows above | - | the page says: reported essential, not proved, and in a linear model it only sets the pace |

Not opened: LeCun's position paper of 2022 (the site asks for a browser check, which I did not go around). The energy view is therefore cited from I-JEPA, section 2. The page may name the 2022 paper as further reading only after someone has read it.
Not read: proofs of Van Assel and De Melo Costa.

## 13. Open questions

1. **Card time:** 100 minutes in all, or the smaller plan (section 7)?
2. The honest result is likely "each target with its own masks: about even in our small world, and a hand-made description beats both". The story carries that (section 9). A world where features win with every mask would need another design; I advise against searching for one.
3. The never-updated copy is about as good in score. The page says so and links to the same finding in Self-Distillation.
4. The visible share .25 of table 6 against our count (D5).
5. New words for sm-terms: *context block, target block, piece, sewing, share of cloth*.
6. Not run: tests of the pilot programs, any page, any build.

## 14. Story in ten lines

1. A cat sleeps on a quilt sewn from offcuts of one striped cloth. What is under it?
2. Drawing it fails: nobody knows where the stripe begins, and the average of all drawings is grey.
3. Describing it works: count the colour changes, and both sewings give the same answer, exactly.
4. Let a network choose the description: it predicts the features a slow copy of itself gives the hidden part.
5. In our quilts the target begins as sewing and grain, and turns into the cloth between steps 1,000 and 3,000.
6. But one word for everything also costs nothing. In the energy table that is the flat row.
7. Correcting only one side, a slow copy and a separate forecaster keep it alive; take the first away and the loss is 0.000 and the description empty.
8. Hide whole blocks, or a neighbour gives the answer away; and tell the forecaster where.
9. I-JEPA does this with four blocks and Vision Transformers; its paper shows the scores and only supposes the reason.
10. What can be predicted is not what matters: a lamp gets in; with scattered holes pixels can do as well or better; and where we can write the description ourselves, that is best.

DESIGN READY

## Design review (module reviewer, 26 December 2026)

**Verdict: APPROVED WITH CHANGES.** The opening question, the cat on the quilt and the hand case are good, and the world is the right one: one line of the program makes the hidden part unpredictable. The plan is too wide for its card time, one comparison can be decided by the ceiling of the score, and the centre must move from "features beat pixels" to "what should be asked for".

### What I recomputed (own code, `smreview/s7/`)

- **D1, D3, D4:** right. Drawing cost 1, counts 3 and 1, plain answer .4299. Only two of the four offsets are used: with all four, the wide cloth has 1, 2, 1, 2 changes, best answer 1.5, cost .25; the narrow cloth keeps 3 and cost 0; the drawing costs 1 in both.
- **Practice 1, 2, 5:** .6 and .64; 16 of 16, 4 of 16, 0 of 18; 38.4 to 51.2. Right.
- **Context share .25 of I-JEPA's table 6: settled.** I read the released `src/masks/multiblock.py` and rebuilt its sampler. On a 14 x 14 grid .55 to .56 of the patches are free of targets, .41 to .42 also lie in the context block, and then every context of a batch is cut to the **shortest of the batch**: .28, .27, .26, .25 for batches of 32, 64, 128, 256. The cut keeps the first patches in reading order, so the lower part goes. Block sizes are drawn once per batch, and a block never reaches the last row or column. The paper does not state its batch per card there, so write: "the released program gives about a quarter, because ...".
- **Waves with and without their place** (seed 205, blocks, rate .001, every number scaled alike): without place .99 at step 250 and 1.00 at 500; **with place .51 at 250, .53 at 500, .56 at 1,000** (start .54). So the scaling is not the reason. One seed; the ten-seed run stays in the plan and may stop at 500 steps.
- **Never-updated target network** (seed 205, blocks, rate .002, target with its own first weights; start .54). Whole picture seen: .60, .68, .74 at 500, 1,000, 1,500. **Each hidden patch seen by itself: .51, .61, .72.** So what it teaches does not come mainly from having looked at the visible patches. One seed. In both the loss stays at the target's own variation (.207 of .207, .280 of .280): almost nothing is predicted, and the encoder still improves. I have no reason for it, and the page may not give one.

### Your eleven points

1. **Hand case.** Exact, but it shows what a well chosen description *can* do. The page says that we chose the count. Add the four offsets (cost .25 against 1): a description need not be perfect to be far better than a drawing.
2. **.26 / .16.** Two seeds, one mask, one step in the middle of a steep rise. The pilots allow: with whole blocks hidden and at this step, the slow copy was ahead of brightness. They do not allow "features beat pixels". No arm is missing on the card: I ran the one that S5b's finding suggests (see above), and it made little difference. The never-updated network stays in the final runs, and the page says that its score is as good if it is.
3. **"About even" is acceptable as a result, not as the centre.** Centre: the target decides what is asked; a target that leaves out what cannot be known is learned in 250 to 500 steps, the same numbers with it are not. That is a clean one-change experiment. The learned target is second: it gets there by itself, later, and brightness with scattered holes keeps up. Opening, answer and closing table say all three, and that the frequency rule without training has .99.
4. **Share of cloth.** A right measure of one thing: how much of the variation at a fixed place follows the cloth. It is **not** a measure of how well a target teaches: the never-updated network holds .00 and teaches to .86, the hand-made waves hold .11 and teach to 1.00. Print these beside the slow copy's .96, or the reader draws the wrong conclusion. Do not write that the change "is why". Ten seeds from E1, read every 250 steps. The shade error falls away with change 5.
5. **Guards.** "Not told where" is a clean removal (only the holes lose their place). "Both sides corrected" also has no slow copy (its target is today's network): its partner is "no slow copy", as in S5b. "Separate predictor" has no arm here: one sentence and the link. The results agree with S5b: correcting both sides empties the features, a missing slow copy narrows them within N steps. Words as in S5b: *one-sided correction*, *slow copy*, *forecast*.
6. **Faded quilts: drop them.** Leave the block claim to I-JEPA's table 6, with its unequal context share beside it, and to the count on the grid (.705 against .315), which is exact. The page says in one line that our plain quilts showed no difference between blocks and scattered holes for the slow copy.
7. **Separating control:** right, and it works in my run.
8. **.25** settled above. Energy statements: figure 2 and section 2 of I-JEPA say them; "flat" is written there about joint embeddings and explained as constant output. Fine.
9. **Borders** are in sm-terms.md, SSL round 7. No published page explains JEPA; S3, S5, S6 and S11 only point to it.
10. **Story:** change 7.
11. **Card time:** change 6.

### Changes

1. Move the centre as in point 3. Title question unchanged. Section 3 opens with waves without place against the same waves with place, then the slow copy.
2. Section 2: add the four offsets. Under D2: costs of different targets are not comparable (a target ten times smaller costs a hundred times less), so a low loss is never the argument.
3. E1b as planned can be decided by the ceiling: on uncut cloth the slow copy has .99 and brightness .93, so no gain above .07 is possible there. Fix now: the same saved features are read with **2 labels per cloth** as the main exam of E1b, 10 beside it, and the two plain differences are printed first (what the seams cost brightness; what they cost the slow copy). If an arm is above .95 on average, the difference of gains is not interpreted.
4. Main step 2,500 for E1, read every 250 steps. Say that the slow copy may still be rising there. With "ahead" always the step and the masks.
5. Out of the final runs: faded quilts (E3), evened-out patches (one pilot sentence and a link to S6), the longer checks. The search has three targets: brightness, slow copy, never updated; rates .001 and .002; blocks and scattered; two seeds; 2,000 steps. At 1,500 steps and .0005 the slow copy had not started, so the planned search was unfair to it.
6. Card, in this order, stopping when the limit is reached (7 ms per network and step, to be timed first):

| Part | Networks x steps | Minutes |
|---|---|---|
| waves without and with place, blocks, 10 seeds | 20 x 500 | 1 |
| search | 24 x 2,000 | 6 |
| quilts, 10 seeds: brightness, slow copy, never updated with blocks; brightness, slow copy scattered; each at its best rate for those masks | 50 x 2,500 | 15 |
| uncut cloth, 10 seeds: brightness, slow copy, blocks | 20 x 2,500 | 6 |
| guards, 10 seeds, three arms | 30 x 1,500 | 5 |

   About 33 minutes. **I recommend a limit of 40, 71 in all.** If 60 in all stays: no search (rate .001, pilot table on the page), guards on five seeds without "9 of 10"; about 24. The ten seeds on quilts are never cut.
7. Eight sections: 1 the cat; 2 the description; 3 the target decides (waves, then the slow copy, share of cloth); 4 two ways to cost nothing, **with the guards** (old 4 and 5); 5 where the holes go and being told where (old 6 and 7); 6 I-JEPA with its tables; 7 when pixels win and simple rivals, the theory as a closed Deeper part of at most three rows; 8 use it, answer, practice. C-JEPA is one sentence with a link to S5.
8. Near the start of section 3: the frequency rule on the whole picture gets .99 without training, because we built the quilts from waves. The same in the answer and the closing table.
9. I-JEPA's "essential" and "conjecture" stay the authors' words. Table 7 (66.9 against 40.7) is printed with **1% of the labels** and with its different numbers of passes; beside table 6 stand the context shares .25 and .4.
10. Section 6 (I-JEPA) names the released code's differences: normalised target features, smooth L1 loss, sizes once per batch, the cut to the shortest context. Read the lines yourself in stage 2; I read them through a page reader.
11. Practice 3, log A repeats the guards table (loss 0, spread 0): ask instead which **two** further measurements would decide between B and C. Practice 5: the count of predictor runs stands in the I-JEPA section; ask for the number of answers when six blocks of 20% are taken and two of them overlap by half.
12. The words "nobody asked for it" for the change of the target: write "nothing in the loss names the cloth". The pictures were built so that the cloth is the only thing the visible part tells about the hidden one.

### Author's open questions
1: limit 40 more. 2: yes, do not search for a world where features win everywhere. 3: yes, and without a reason. 4: settled. 5: all five words accepted. 6: test `run.py`'s step against a one-network version before the final runs; my own trainer agrees with it on the waves.

**Not checked:** proofs of Littwin, Van Assel and De Melo Costa (the sentence on the slow copy as a matter of pace is in the last one's text), the guards and the cloth world with my own code, LeCun 2022. The finished page needs its own review.

## Frozen plan, stage 2 (26 December 2026, 05:17; before any score of a final seed)

**Centre (change 1).** The target decides what is asked. Second: a learned target, which arrives later and which simple rivals equal or beat. Correction of section 5 above: the targets are the **last** output of the target network after layer normalisation, not a mean over blocks (pilots and finals alike).

**Checked with my own code before freezing.** Four offsets: narrow 3 changes always; wide 1, 2, 1, 2, best 1.5, cost .25; drawing 1 in both. Targets in a piece that shows nothing: .703 blocks, .311 scattered (20,000 draws). A lane of study.py takes the same steps as the one-network version for all five targets, both kinds of holes and the three guards (test_jepa.py). The sampler and the numbers from papers are checked separately below.

**Exam.** The encoder that learns (not the slow copy), mean over the patches of the whole picture, shared ruler, 800 labelled pictures to draw from, 20 draws, 2,000 test pictures. **Main exam everywhere: 2 labels per cloth**; 10 labels beside it. Chance .125. Rivals on the same rows: pixels, frequency rule on the whole picture and per piece, untrained encoder.
**Holes and luck.** Every arm of a seed has the same pictures, first weights, order and random numbers for holes.
**Search.** brightness, slow copy, never updated; rates .001, .002; blocks, scattered; seeds 201, 202; 2,000 steps; validation pictures. For each target and kind of holes the rate with the higher score, 2 labels, mean over steps 1,500 and 2,000 and both seeds. A tie within .005 goes to .001. The guards use the slow copy's rate for blocks.
**Finals, seeds 2001 to 2010, measured every 250 steps.** Main step 2,500 (waves 500, guards 1,500).

| | Compared | Written beforehand |
|---|---|---|
| E1 waves | without place minus with place, scaled alike, 500 steps | interval above .20: then leaving out the place is named as the reason |
| E2 quilts, blocks | slow copy minus brightness at 2,500 | interval above .10: "ahead of brightness with whole blocks hidden, at this step". No reason is given |
| E3 quilts, own best holes | slow copy minus brightness, each with the better of its two kinds of holes (chosen in the search, not on the finals) | open |
| E4 rivals | never updated minus slow copy; frequency rule minus slow copy | open |
| E5 cloth | the two plain differences first: quilts minus cloth for brightness, for the slow copy; then the difference of gains | interpreted only if no arm averages above .95 with 2 labels; then: interval above 0 |
| E6 share of cloth | slow copy's target at 2,500 above .5 in at least 9 of 10; never updated below .1 in 10 of 10 | printed beside the scores; "holding" and "teaching" kept apart |
| E7 guards, 1,500 steps | both sides corrected: spread below .05 in at least 9 of 10, and its score below the untrained; not told where: score below the untrained in at least 9 of 10; no slow copy: open | words "empty", "narrow", "alive" with the number of steps |

**Card.** 31.1 of 71 minutes used in the pilots. After every call the sum is written down; at 32 of the new 40 I stop or cut to guards on five seeds. Ten seeds on quilts are never cut.

## Answers to the design review

| Change | Done | Checked by me |
|---|---|---|
| 1 centre | sections 2, 3 and 8 say "the target decides what is asked"; rivals in opening, every comparison, answer, closing table, Readiness | - |
| 2 four offsets, costs not comparable | section 2 and its lab | `under_the_cat.py`: 1.5, .25, 1 |
| 3 ceiling, 2 labels | frozen plan, E5 | - |
| 4 step 2,500, read every 250 | frozen plan | - |
| 5 dropped arms, fair search | frozen plan; dropped arms named in data-provenance.md | - |
| 6 order and limit on the card | `finals.sh` in the scratchpad adds up the queue's log before each call and stops above 27.5 minutes used | - |
| 7 eight sections | yes; theory is a closed part with three rows | - |
| 8 rule without training near the start of section 3 | yes | own runs |
| 9 authors' words, conditions of tables 6 and 7 | section 6 | tables read again in the PDF's text, 26 December |
| 10 released code | section 6 | read `multiblock.py` and `train.py` (through the page reader, code lines returned): block sizes drawn once per batch, `randint(0, height - h)`, cut to `min_keep_enc`; `F.layer_norm` on the target features, `F.smooth_l1_loss`. Own rebuilding, `context_share.py`: .28, .27, .26, .25; free .55 to .56; also in the context block .42 |
| 11 practices 3 and 5 | changed. In 5 the arrangement asked for turns out impossible (280 different patches of 256), and the solution uses that | `check_practice.py` |
| 12 "nothing in the loss names the cloth" | section 3, with the way the pictures were built | - |

Sources opened again in stage 2: I-JEPA tables 1, 4, 6 to 11 and 15, sections 3 and 9 (text of the PDF). The released default setting for ViT-H/14 has 128 pictures per card in the current file; the paper does not say what table 6 used, and the page says only that the paper does not state it.

## Results (26 December 2026)

Everything stands in `public/learn-code/jepa/report.stdout.txt`, printed from `runs/results.json`; ten seeds, average share named rightly with 2 labels of each cloth, brackets: 95% t interval over the seeds.

| Written down before | Came out | |
|---|---|---|
| E1: strengths without place lead those with place by more than .20 after 500 steps | +.821 [.813, .828], 10 of 10 | held |
| E2: slow copy leads brightness by more than .10, blocks, 2,500 steps | +.632 [.553, .712], 10 of 10 | held |
| E3: both with scattered holes (open) | -.004 [-.117, .110] | not settled |
| E4: never-moving target minus slow copy (open) | -.206 [-.314, -.097] | behind |
| E5: gains, quilts against uncut cloth; interpreted only if no arm averages above .95 | +.542 [.456, .629]; highest arm .864 | interpreted |
| E6: slow copy's target more than half cloth in at least 9 of 10; never-moving below .1 in all | 10 of 10; 10 of 10 | held |
| E7: both sides corrected: spread below .05 in at least 9 of 10, and the average score below the untrained encoder | spread .004, 10 of 10; score .181 against .185 (10 labels .246 against .589) | spread held. Score: with 2 labels lower on average by .005 [-.018, .008], and below its start in 7 of 10 (planned wording left open whether average or each seed was meant); with 10 labels below in 10 of 10. The page uses 10 labels here and says why |
| E7: not told where: score below its start in at least 9 of 10 | 9 of 10 (seed 2008 climbed to .40) | held |
| E7: no slow copy (open) | spread .147, score .158 (.440 with 10 labels), below its start in 10 of 10 | narrow, not empty |

**Hand-made rule.** On quilts level with the slow copy and with brightness on scattered holes. On uncut cloth the plain form was weak with 2 labels; nine forms were tried on seeds 201 and 202 and the best one stands beside the networks there. First a form with a square root was used by mistake (.917 on validation against .937); replaced.

**Seen only afterwards** and marked as such or left out: brightness with scattered holes was behind the slow copy at 1,500 steps and level at 2,500; on uncut cloth brightness was ahead at 500 steps.

**Card time, stage 2:** 1,945 s = 32 min 25 s of the 40 approved (waves 93, search 341, quilts 846, cloth 313, guards 352). The last call began at 26 min 33 s and passed the mark of 32 minutes by 25 s because the machine was slower than in the timing run. With stage 1 (31 min 8 s): 63 min 33 s of 71. Nothing further is to be run on the card.
