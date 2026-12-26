# Masked Autoencoders (MAE, BEiT, data2vec): stage 1 design

Row S6, id `masked-autoencoders-mae-beit-data2vec`, short name `mae`, port 7604, build folder `dist-mae`, CSS prefix `maev-`. Nothing built: no lesson file, lab, public program or manifest entry. The catalogue holds a title only and there is no topic note, so the scope comes from row S6 of sm-brief.md and the research here. Title kept: the three names are the three kinds of target the lesson compares. Author record, not an independent review.
Pilot code and logs: `<scratchpad>/mae/` (`world.py`, `train.py`, `train2.py`, `sweep*.py`, `ideal.py`, `photos.py`, `var.py`, `base.py`, `ft.py`).

## 1. Question and answer

**Question.** Hide part of a picture, let a network fill it in, throw the filled picture away and keep the network. Why should that teach it anything, and how much must be hidden, and what exactly should it be asked to fill in?

**Answer in plain words.** Hide enough that copying from next door earns little; how much that is depends on the pictures. Show the encoder only what is left, which also makes it cheap. Then choose the answer you ask for with care: the network learns first whatever wins the most points, so an answer made mostly of lighting teaches lighting first and the faint pattern late. Pixels, evened-out pixels, a word from a fixed picture vocabulary, or another network's features are four different questions about the same hole.

**Opening (plain visible paragraph).** A mat workshop photographs every mat it makes, under whatever lamp is on. Eight weaves leave the workshop; nobody has written down which photograph shows which. Two trainees are given the same photographs with half of each covered, and both must fill in the covered parts. The first is marked on brightness, pixel by pixel. The second is marked the same way, but every little square is first evened out to the same average and the same contrast. After the same practice, someone finally labels ten mats of each weave. The second trainee now names the weave of a new mat about eight times in ten, the first about one time in four. Same pictures, same holes, same practice. What did the first one spend it on?

(Numbers in the opening are replaced by the final runs.) Answered in section 5 and in one plain sentence near the end: *On the lamp, because that is where most of the points were; it came to the weave too, but only after more than twice the practice.*

**Outcomes.** The reader can
1. say what changes when the hidden thing is a patch and not a word: no list of answers, neighbours that give much of it away;
2. measure how much of a hole simple copying already fills, and use that to judge a masked share and a mask shape;
3. trace shuffle, keep, encode, put back, decode and score on a small grid, and find the usual indexing fault;
4. count what the encoder saves when it sees only the visible patches, and say what the decoder is for and why it is thrown away;
5. split a pixel loss into the parts that earn points, and predict what per-patch normalising changes;
6. compute the best answer to an uncertain hole for squared error, tokens and latent targets, and say what each target needs from outside (nothing, a tokenizer, a slow copy);
7. keep reconstruction loss, linear probe and fine-tuning apart, and choose the score that fits the planned use.

## 2. Story, section by section

| # | Section | What it adds | Bridge to the next |
|---|---|---|---|
| 1 | A hole in a picture is not a missing word | Words: a list of candidates, about 15% hidden (one sentence, link). Patch: 16 x 16 x 3 = 768 numbers, no list. And much of it can be guessed without understanding: we *blend* the visible surroundings into the holes of real photographs. The rule knows nothing, yet fills 72% of the difference in one photograph at 10% hidden. | So what must be hidden before blending stops paying? |
| 2 | Hide until copying stops paying | Share and shape. Lab 1. At 75% hidden blending still earns 45% on that photograph, and on a brick wall it is *worse* than plain grey at every share. So the answer depends on the picture. How far is the next visible patch: chance that all side neighbours are hidden (0.1% at 15%, 34% at 75%). Random, block, grid masks. Published: MAE 75%, BEiT 40% in blocks, SimMIM nearly flat from 0.1 to 0.7 when fine-tuned. | With three quarters hidden, why feed the holes to the network at all? |
| 3 | Show the encoder only what is left | The route on 16 patches by hand: shuffle, keep the first 4, encode, add one shared *mask token* per hole, put back in order, decode, compare in the holes only. Where position enters (twice). Cost: a quarter of the patches, a sixteenth of the attention pairs. The holes in the encoder cost MAE 14 points of linear probe. The decoder is thrown away; afterwards the encoder sees whole pictures. Lab 2. Program 1. | The machine runs. What do the points reward? |
| 4 | Where the points are | Squared error, best answer = the average of what could be there. Points on a mat, exactly: lamp 0.0184, weave 0.0032, grain 0.0100. Nobody can win the grain; of what can be won, the lamp is 85%. Even each patch out: lamp 3%, weave 20%, grain 77%, so the weave is now about 9 tenths of what can be won. Real photographs: 54 to 86% of the pixel variance lies *between* patches in pictures of things, 2 to 5% in pictures of textures. Lab 3. | A prediction: evened-out targets should teach the weave. Test it. |
| 5 | Two trainees, measured | Main experiment, first half: raw against evened-out pixels, everything else equal, **as curves over the training**. The raw trainee is late, not unable: in the pilot 0.25 after 3,000 steps, 0.79 after 7,500. Floors and rivals. Then the share again, now measured by the later task: on the mats a quarter or a half is as good as anything, three quarters is worse. The dial of section 2 had said so: blending never fills an evened-out mat, so there was no copying to stop. | Evening out fixes the lamp. It does not fix a hole with two possible answers. |
| 6 | Ask for a word, or ask for a feature | One hole, light or dark stripe with equal chance. Pixels answer grey, a picture that never occurs. A *token* answer is two bars of one half: both possibilities stay. BEiT: where the vocabulary comes from (a dVAE trained first). A latent answer: data2vec asks for the features a slow copy computes from the whole picture. Lab 4. Main experiment, second half: tokens and latent on the mats. The latent arm learns the lamp again. Is the lamp the cause? Even out the *pictures* and the same method reads the weave (about 0.14 and 0.68 in unpaired pilots; E1b decides). A latent target asks for what the slow copy already sees most of. | Four encoders. Which one is "better"? Three scores disagree. |
| 7 | Read it, or tune it | Reconstruction loss cannot rank targets (other units). Linear probe and fine-tuning are two questions. Published reversal: MAE 73.5 frozen, 84.9 tuned, and MoCo v3 ahead frozen, behind tuned; one tuned block already gives 81.0. Our own table: by the probe the raw-pixel start looks far worse than no pretraining at all, tuned it is level with it, and the latent start is behind. | What did later work keep? |
| 8 | What people changed afterwards (marked "full route") | One table: target, extra network, what the encoder sees, share, printed result. MaskFeat's list of targets, BEiT v2, data2vec 2.0, the hybrid with contrast, web-scale MAE. Patch features of MAE for nearest neighbours. A note on theory: hiding ties two views of one picture together, with an assumption. | Choose for your own pictures. |
| 9 | Plan a masked training of your own | Six questions in order: what can copying fill, what earns the points, is the hole ambiguous, what will you do with the encoder, what is the cheapest rival, what do you save and report. | Practice |
| - | Practice, further learning, references, readiness | | |

First pass: 1 to 7, practice 1 to 3. Section 8 and the short derivations in 4 (sum of the parts) and 6 (tokens keep the odds) are marked deeper; 9 is short and on the route. Nothing on the short route uses 8.

**Need for each idea.** A dumb rival before a clever network (1), a dial it sets (2), a machine that profits from the dial (3), what the machine is paid for (4), whether it matters (5), what still cannot be fixed by paying differently (6), how to judge (7).

## 3. Overlaps

| Idea | Taught there | Reminded here | New here |
|---|---|---|---|
| Masking a word, 80/10/10, dynamic masks, cross-entropy on selected positions | Masked Language Modeling (BERT-style) | two sentences, link | what differs for patches; why there is no 80/10/10 here: holes are left out of the input |
| Three different masks (input, attention, loss) | same, section 3 | one sentence | here a hidden patch is not in the encoder at all |
| Copying neighbours; average of left and right leaf; MAE needs crops when frozen (73.5 to 65.7) | Self-Supervised Vision overview, section 4 | one sentence, link | copying *measured* on real photographs; token and latent answers to the same hole. We do not retell the leaf or the fruit |
| Masked digits with a convolution, GRN, leakage through kernels | ConvNeXt & Modern CNN Designs, sections 5, 6 | one sentence, link: a convolution cannot simply drop holes | - |
| Denoising autoencoder, masked pixels as noise, bottleneck | Autoencoders & Denoising Autoencoders, sections 5, 6 | one sentence: ancestor; there 30% of single pixels, here whole patches and an encoder that never sees them | - |
| A hole in the middle, its edge as a shortcut, blurry answers, adversarial loss | SSL Pretext Tasks (S2) | one sentence, link | - |
| Patches, position, attention, CLS | Vision Transformers, sections 1, 2 | shapes only, link | position given twice |
| iBOT, DINO, centring, slow teacher | Vision Transformers, section 6; S5b | one sentence, link | the slow copy as a source of *targets for holes*; we stop there |
| Codebooks, dVAE, straight-through | Multimodal Tokenization, sections 4, 5 | one paragraph, link | the vocabulary as an answer sheet |
| What makes a teacher collapse, guards | S5b, S7 | one paragraph | why a fixed pixel target cannot be cheated this way |
| Predicting without a decoder to pixels, large target blocks | S7 (I-JEPA) | one sentence, link | - |
| Tubes in time, leakage between frames | S8 | one sentence, link | - |
| Masking sound | S10 | link | - |
| Probe, k-NN, fine-tuning, few-label draws, searched rivals | S1; `ssl_eval.py` copied unchanged | one paragraph, link | a case where the scores change places |
| Contrast against reconstruction, theory | S3, S11 | one sentence each | - |
| MAE encoder as a latent for diffusion | Representation Autoencoders (RAE) | link in the ending | - |
| Masked generation of pictures | Discrete & Masked Diffusion | one sentence: our decoder guesses all holes at once and is no sampler | - |

What S7, S8 and S10 may rely on: the words *patch, hole, visible patch, masked share r_mask, mask token, encoder, decoder, put back, evened-out pixels, token target, latent target, slow copy*, the shuffle code (`random_mask`), and "loss in the holes only".

## 4. Derivations and exact numbers

**4.1 Points.** For a hidden pixel x and any guess a that depends only on what is visible V: E[(x-a)^2 | V] = Var(x | V) + (E[x|V] - a)^2. Two lines of algebra, shown. So the best guess is the conditional mean and no guess beats Var(x|V). Condition: finite variance; nothing about networks.
Mat = lamp + weave + grain, drawn independently with mean 0 each. A guess that gets some parts exactly and answers 0 for the rest has expected error = sum of the variances of the parts left out (cross terms vanish by independence and mean 0). Measured on 600 mats: lamp 0.0184, weave 0.0032 (exact: contrast^2/2 = 0.08^2/2), grain 0.0100 (exact: 0.1^2). Grey answer 0.0316; lamp only 0.0132; lamp and weave 0.0100. Of the 0.0216 that can be won: lamp 85%, weave 15%. This is a statement about points, *not* a proof about training; section 5 tests it.
Inside a patch, after subtracting the patch mean: lamp 0.0003, weave 0.0024, grain 0.0094 (= 0.01 x 15/16). So 3, 20, 77%; of what can be won the weave has 0.0024 of 0.0027, 89%.
Approximation to state: dividing by the patch's own spread makes the evened-out target a ratio, so the split above is for the mean-removed patch and only nearly right for the divided one. Final program computes both.

**4.2 What the ideal observer could do.** With the lamp known, all 8 weaves and 48 phases tried and weighted by their fit (Bayes, flat prior): error on the weave part as a share of its variance 0.3, 0.6, 1.2, 4.3, 22% at 10, 50, 75, 90, 95% hidden; weave named rightly in 100, 100, 100, 99.5, 89%; from one single patch 41% (chance 12.5%). So up to 90% hidden the task stays solvable *in principle*; whatever our networks lose at 75% and 90% is not missing information. (600 mats, lamp given: an upper limit for any network.)

**4.3 Distance.** 14 x 14 patches, H hidden at random. A patch with n side neighbours, itself hidden: all n hidden with chance C(195-n, H-1-n)/C(195, H-1); averaged over the grid: 0.13% (15%), 3.5% (40%), 7.8% (50%), 15% (60%), 34% (75%), 67% (90%).

**4.4 Cost.** Encoder with N patches, v = (1 - r_mask) N visible: work per layer = a v d^2 + b v^2 d. At 75%: first term 1/4, second 1/16 (CLS left out; said). N = 196, v = 49: 2,401 pairs instead of 38,416. The decoder still sees all N, so the total is not a quarter: the lab adds it. MAE's measured clock gain with an 8-block decoder is 2.8 times, 3.7 with 1 block.

**4.5 Two answers for one hole.** Values -1 and +1 with chances p and 1-p. Squared error: answer 1-2p, cost 4p(1-p). Tokens: answer (p, 1-p), cost the entropy, ln 2 = 0.693 at one half. The network's token answer can be read as "either, never between"; the pixel answer cannot be told from "surely grey". Latent, squared error: again a mean, but of the features of the two pictures; whether that is a sensible point depends on the feature space. No target makes the hole more predictable.
A latent target can be made free of charge: if the slow copy gives the same features for every picture, a constant answer costs 0. A pixel target is fixed by the picture, so a constant answer costs its variance, never 0. (Same argument as Zhang et al. 2022, theorem 3.6: about full collapse only.)

**4.6 Real photographs** (scikit-image and scikit-learn, 224 x 224, grey, 196 patches, 3 masks each). Blending = every hidden pixel is the mean of its four neighbours (Laplace, 1,500 rounds). Printed: 1 - error / error of one grey tone.

| Hidden | 10% | 25% | 50% | 75% | 90% |
|---|---:|---:|---:|---:|---:|
| astronaut | 0.72 | 0.68 | 0.63 | 0.45 | 0.31 |
| coffee | 0.80 | 0.81 | 0.72 | 0.56 | 0.38 |
| cat (chelsea) | 0.63 | 0.64 | 0.49 | 0.32 | 0.19 |
| camera | 0.92 | 0.85 | 0.82 | 0.73 | 0.58 |
| rocket | 0.65 | 0.68 | 0.70 | 0.57 | 0.42 |
| coins | 0.64 | 0.64 | 0.51 | 0.31 | 0.13 |
| china | 0.89 | 0.90 | 0.86 | 0.81 | 0.57 |
| flower | 0.84 | 0.87 | 0.82 | 0.66 | 0.40 |
| brick | -0.18 | -0.29 | -0.27 | -0.22 | -0.11 |

Three masks are few and 1,500 rounds may not have settled at 90%: the final program solves the system exactly and uses 30 masks. Share of variance between patches: 0.64, 0.73, 0.54, 0.84, 0.66, 0.54, 0.86, 0.79; brick, grass, gravel 0.02, 0.05, 0.05.
Honest reading: blending does not stop paying at 75%. It earns less. "Copying stops" must not be written.

## 5. World

**Woven mats under a lamp** (new; not in the taken list). 32 x 32 grey pictures, 8 x 8 patches of 4 x 4 pixels. Weave = stripes in 4 directions x 2 widths (periods 5 and 8 pixels) with a random shift, contrast 0.08. Lamp = a smooth slope in a random direction plus one soft spot. Grain = noise, 0.1. Two later tasks: **weave** (8 kinds, chance 0.125) and **lamp side** (left or right, 0.5). Drawn by `mats.py`; the page says so.
Why this world: the useful part is weak, spread over the whole picture and shown by no single patch; the useless part is strong and smooth. That is the point in dispute about pixel targets, with exact answers for every part. The random shift makes raw pixels useless for a linear reader (0.13 with 500 labels a kind): the encoder must do something.
Built-in limits, on the page: a world where the lamp carried the later task would reverse the verdict (the lamp-side column shows it is not lost); one small network; stripes are friendlier than objects.

**Network.** Encoder 3 blocks, width 64, 4 heads; decoder 1 block, width 48; fixed two-axis sine positions; no CLS; features = mean over the patches of the whole, unmasked picture. 8,000 unlabelled mats, batch 128, AdamW, warm-up and cosine. Attention written out (torch's fast attention failed with an alignment error under `vmap`; also better to read).

## 6. Pilot numbers (seeds 0, 10 to 12, 20 to 22 count as used up; 22 was never run)

Logistic reader with a fixed penalty (final: `ssl_eval.py`). "80" = 10 labels per weave, "4,000" = 500 per weave. 2,000 test mats. Rate 0.001, 3,000 steps.

| Arm, half hidden (seeds 10, 11, 12) | weave, 80 | weave, 4,000 | lamp side, 80 |
|---|---|---|---|
| untrained | 0.15, 0.13, 0.14 | 0.49, 0.49, 0.51 | 0.88, 0.88, 0.89 |
| raw pixels asked | 0.24, 0.25, 0.25 | 0.71, 0.75, 0.74 | 0.93, 0.89, 0.92 |
| **evened-out pixels asked** | 0.74, 0.77, 0.88 | 0.93, 0.93, 0.98 | 0.91, 0.91, 0.93 |
| tokens of raw patches (64 words, k-means) | 0.54, 0.55, 0.53 | 0.85, 0.85, 0.88 | 0.91, 0.89, 0.89 |
| tokens of evened-out patches | 0.90, 0.86, 0.85 | 0.98, 0.98, 0.98 | 0.90, 0.90, 0.91 |
| latent (slow copy, three layers averaged) | 0.15, 0.12, 0.16 | 0.34, 0.29, 0.43 | 0.93, 0.93, 0.92 |

Floors and rivals: input pixels 0.18 to 0.22 (80), 0.13 (4,000). Hand-made: sizes of the picture's frequencies, linear reader 0.79, 0.81 (80), 0.99 (800). Trained on the labels from scratch, one unsearched setting, one seed: 0.56 (80), 0.76 (400), 0.89 (4,000).

Share, evened-out pixels, 3,000 steps, weave with 80 labels (seeds 0, 10, 11, 12):

| Hidden | 25% | 50% | 75% | 90% |
|---|---|---|---|---|
| each seed | 0.75, 0.89, 0.75, 0.77 | 0.86, 0.74, 0.77, 0.88 | 0.67, 0.62, 0.62, 0.72 | 0.62, 0.52, 0.45, 0.44 |

(Seed 0 used an earlier program that took the best of three penalties by test score; compare within a seed.)

Copying on the mats (60 mats, blending, 400 rounds): raw pixels, share filled 0.58, 0.55, 0.51, 0.38 at 25, 50, 75, 90%; of the lamp alone 0.88, 0.88, 0.83, 0.61. Evened-out patches (blend, then even out): -0.53, -0.61, -0.70, -0.76, worse than grey at every share.

The same encoders tuned instead of read (1,200 steps, rate 0.001, not searched; at 0.002 seed 10 gives 0.59, 0.58, 0.85; seeds 10, 11):

| Start | probe, 80 | tuned, 80 | tuned, 400 |
|---|---|---|---|
| from scratch | (untrained 0.15, 0.13) | 0.56, 0.52 | 0.85, 0.79 |
| raw pixels | 0.24, 0.25 | 0.57, 0.54 | 0.90, 0.87 |
| evened-out pixels | 0.74, 0.77 | 0.85, 0.81 | 0.97, 0.96 |
| latent | 0.15, 0.12 | 0.32, 0.18 | 0.57, 0.62 |

Read:
- Evening out against raw pixels at 3,000 steps: a gap of 0.50 to 0.64 with 80 labels, in all three seeds. This is the main effect at this length (see the first check below).
- **Hiding three quarters is not better here.** A quarter and a half are level, 75% is lower and 90% lowest, in every seed since seed 10. The published 75% was found on photographs with a much larger network. Our dial of section 2 agrees with this: on evened-out mats copying never paid, so a high share has no shortcut to block and only takes evidence away. That is consistent, not a tested cause, and the page says so.
- Probe and tuning tell different stories about the raw-pixel start: read frozen (0.25) it looks far worse than training from scratch (0.56, 0.52); tuned (0.57, 0.54) it is level with it. The evened-out start is ahead both ways. The latent start is *behind* scratch after tuning (both seeds, one rate): pretraining can hurt. All of this at 3,000 pretraining steps.
- Tokens beat pixels *of the same kind* (raw 0.54 against 0.25; evened-out 0.87 against 0.80, three seeds: the second gap is not settled).
- Our latent arm did worst on the weave at this length. It is a small version and no verdict on data2vec. Its loss fell and its targets kept their spread (0.76), so this is not collapse.
- The hand-made rule equals the best networks with few labels. The page says so.

**Two checks that changed the design** (seeds 20, 21; half hidden):

| Check | weave, 80 | weave, 4,000 | lamp side, 80 |
|---|---|---|---|
| raw pixels asked, 7,500 steps in place of 3,000 | 0.79, 0.79 | 0.96, 0.97 | 0.90, 0.87 |
| pictures evened out before anything else: untrained | 0.19, 0.19 | 0.73, 0.73 | 0.87, 0.86 |
| same pictures, latent asked, 3,000 steps | 0.66, 0.70 | 0.91, 0.95 | 0.87, 0.86 |
| same pictures, pixels asked, 3,000 steps | 0.80, 0.93 | 0.98, 0.97 | 0.88, 0.87 |

The raw-pixel check compares seeds 20, 21 at 7,500 steps with seeds 10 to 12 at 3,000, each with its own learning-rate schedule. It is no curve of one training; E1 supplies that.

1. The first reading, "raw pixels teach the lamp and not the weave", was **wrong**: with more training the weave comes. The claim is now about order and cost, which is also what Balestriero and LeCun's linear analysis says (large directions first). Every sentence, the opening included, was changed.
2. The lamp is a *likely* cause of the latent arm's failure at this length, not yet a tested one. With evened-out pictures the score is 0.66, 0.70 (seeds 20, 21) against 0.15, 0.12, 0.16 on raw mats (seeds 10 to 12); untrained 0.19 against 0.14. Different seeds, and evening out also rescales weave and grain inside each patch, so more than the lamp changed. E1b pairs the seeds; to name the lamp it also needs mats drawn without a lamp and otherwise untouched. Still open: whether the latent arm on raw mats also gets there later.
3. Slow copy replaced by the student itself and targets not normalised (1,500 steps, 3 seeds): the loss stayed above 0.19 and nothing collapsed. So we show no collapse of ours; the page gives the argument (4.5), the paper's warning and a link.
Lamp side is easy for everything, also for the untrained network and for pictures with evened-out patches (the slope inside a patch remains). It shows that the weave was not bought with the lamp; it is no evidence that anything was learned.

**Not run, and how the files are named.** The planned grain pilot (does the best share move with less grain?) was never run. I replaced it, and its queue place, with the tuning pilot after seeing the first share results; the evened-out-pictures and long raw-pixel pilots were also changed (seeds 20, 21; 7,500 steps in place of 9,000) after earlier results were known. The shared queue log therefore names other arguments than what ran, and `sweepg.txt`, `sweepn.txt`, `sweepl.txt` hold tuning, long raw pixels and evened-out pictures. Correctly named copies with their programs: `mae/named/`. The tuning call ran 13 minutes, over the 10-minute limit, and I stopped it in its second rate, so rate 0.002 has one seed, without latent, and 0.0005 none. All pilots are exploratory; only the fresh seeds of section 7 test anything.

## 7. Experiment plan, fixed before the final runs

Ruler: `sm-shared/ssl_eval.py`, copied unchanged with its test, checksum compared; dropped columns printed. Few = 10 labels per weave, 20 draws, the same rows for all arms, averaged inside a run. Many = 500 per weave with 1,000 validation mats. Every mat is its own object. All numbers below come from fresh seeds.

**Tuning seeds 100 to 102** (own pictures, scored on validation mats only): rate {0.0005, 0.001, 0.002} for each target of E1 separately, 2,000 steps frozen for all; latent also slow-copy speed {0.99, 0.996, 0.998}. If the best lies at an edge, extend for every arm. No length is chosen by any arm's score.
**Final seeds 1000 to 1009**: new unlabelled mats, new labels, new test mats, new start for each. Opened once.

- **E1. What is asked** (main). Raw pixels, evened-out pixels, tokens of raw, tokens of evened-out, latent; 50% hidden; 10 seeds. Raw, evened-out and latent run for 8,000 steps and are scored at 500, 1,000, 2,000, 3,000, 4,000, 6,000 and 8,000; the token arms stop at 3,000. One learning-rate schedule for a given length, so curves are read as one long training, not as many short ones. Main comparison fixed at step 2,000; the end of the curve is reported beside it whatever it shows. Success, written beforehand: (a) evened-out minus raw pixels at 2,000 steps, weave, few labels, 95% interval above 0.10; (a2) the first scored step at which each seed passes 0.6: raw later in at least 9 of 10 seeds; no claim that the two end level, only the interval at 8,000. (b) tokens minus pixels for the raw patches above 0; the same for evened-out patches: open. (c) latent against untrained: open. What could come out otherwise: raw pixels may reach the weave in some seeds (the pilots jump at some step); that is why the claim is about when. Name of a cause: only "what is asked" differs between arms, with each arm's own searched rate; (b) changes the loss as well as the target and is described as one change of both.
- **E1b. Is it the lamp?** Latent on mats whose patches are evened out before they enter, 10 seeds, 3,000 steps, beside latent on raw mats at the same step and seeds, and latent on mats drawn with the lamp switched off (nothing rescaled), each with its own untrained floor. Written beforehand: gain over its own floor larger by at least 0.10.
- **E2. How much is hidden.** Evened-out pixels at 25, 50, 75, 90%; 10 seeds; same steps. Question: does hiding more than half help the later task here? Written beforehand from the pilots: 75% minus 50% below 0.  Reported: every seed, difference to 50%. Limits on the page: equal steps, not equal computing (at 75% a step is cheaper), so a second column gives the work per step. The page does not claim why; it shows the blending numbers beside it and calls them consistent. A test of the cause would need pictures in which copying pays for the evened-out answer too; that is practice 5's direction, not a claim of ours.
- **E3. Read or tune.** Encoders of E1 (raw, evened-out, latent) and the untrained start, same labels: probe and fine-tuned, 10 and 50 per weave. Rate {0.0005, 0.001, 0.002}, one training of 2,400 steps scored at 600, 1,200 and 2,400 on validation mats, for *every* start, scratch included, equally. 10 seeds, one label draw each. Questions: does the raw-pixel start beat scratch once tuned? does the latent start fall behind it? Written beforehand: evened-out minus scratch, 10 per weave, tuned, interval above 0.10. Failed trainings counted.
- **E4. Inside the holes.** Reconstruction error of E1's two pixel arms, split into lamp and weave (known here), against grey, blending, and the ideal observer. Shows *where* the points were won, which a total cannot.
- **P. Photographs.** Exact blending, 30 masks x 5 shares x 3 shapes x 9 photographs. No training.
- Rivals in every table: untrained, input pixels, frequency sizes (fixed beforehand), network trained on the labels.

Intervals: mean +/- t(0.975, 9) s / sqrt(10) of paired differences, every seed shown. All single answers of E1 and E3 saved.
**Computing: the budget does not fit yet, and I say so now.** Measured on the busy card, batch 128, random numbers drawn on the processor: about 45 ms a step for one seed, 65 to 80 ms for two or three seeds together. Extrapolated (not measured) 150 ms for ten. E1 alone (three arms of 8,000, two of 3,000) would be over an hour. Before the tuning runs, in this order, equal for all arms: draw the random numbers on the card; batch 64; contrast 0.10 in place of 0.08 so that every arm gets to the weave sooner (new pilot seeds 30, 31; the points in 4.1 are recomputed). Then time ten seeds together once. Expected afterwards: 25 to 40 minutes of card time for everything. If the reviewer holds to 20 minutes: drop E3 to one label count, then the token arm on raw patches, then the 90% share; never seeds. One arm per `gpu.sh` call, each under 10 minutes, with a checkpoint for the long ones. The shipped program trains one arm, one seed; it must also run on the processor (short version tested there).

## 8. Drawings

1. **Two mats, two trainees:** a mat, its covered version, what each trainee filled in, from saved weights (real output), with the truth beside it.
2. **Word hole, picture hole:** a sentence strip with one gap and a short list of candidates; a photograph with one gap and the 16 x 16 x 3 numbers behind it. Counts to scale.
3. **Blending:** one photograph, holes, blended result at 10% and 75%; brick wall below, where it fails. Credits beside each picture.
4. **The route:** 16 patches as one row that is shuffled, cut, encoded, filled with mask tokens, put back, decoded, scored; each patch keeps its number and hue through all rows. Encoder block 4 wide, decoder block 16 wide, heights by depth.
5. **Pairs:** 196 x 196 square with the 49 x 49 corner that the encoder pays for.
6. **A mat taken apart:** lamp + weave + grain as three pictures on one grey scale, and the bar of points (0.0184, 0.0032, 0.0100); the same bar after evening out.
7. **Real photographs:** share of variance between patches, one dot per photograph, things and textures labelled.
8. **E1 result:** weave score against training step, one thin line per seed for raw, evened-out and latent, rivals as labelled level lines; below it a dot row per target at step 2,000.
9. **E2 result:** four shares, ten dots each, a line per seed.
10. **One hole, four answer sheets:** stripes interrupted by a hole; grey, two bars, feature vector; for each what must exist beforehand.
11. **BEiT and data2vec beside MAE:** three routes in the same grammar as drawing 4; only the source of the target changes. Holes enter the encoder as mask tokens in BEiT and data2vec: drawn.
12. **Read or tune:** E3 as slope lines from probe to tuned; beside it the published pair (MAE, MoCo v3) with source, on its own axis.
Amber, neutral and one blue; hues only for patch identity in 4 and lab 2, always with numbers. No green.

## 9. Labs (each shows a result at once)

1. **What is left to copy from?** Photograph (coffee, astronaut, brick), hidden share 10 to 90%, shape (random, block, grid). Shows holes, blended picture, share of the difference filled, share of holes with no visible side neighbour. Opens with coffee at 75%, random. Null case: brick, below grey. Grid at 75% shows a small gap to copy across. Blending is solved live at 112 x 112 to a fixed tolerance.
2. **Follow the patches.** 16 patches; hidden share 25, 50, 75%; "new shuffle"; step through the six rows, all rows visible from the start with the active one outlined. Decoder depth 1, 4, 8: work of encoder and decoder as two bars beside "everything in the encoder". Position labels show where position is added.
3. **Where are the points?** Lamp strength, weave contrast, grain; switch "even out each patch". Bars update by the exact formulas; one sentence names the largest part that can be won. Opens at the mats' own values. Null cases: lamp 0; weave 0 (nothing to learn but lamp). It says what earns points, not what a network learns.
4. **One hole, two answers.** Chance of a dark stripe 0 to 100%. Pixel answer as a grey tone with its cost, token answer as two bars with its cost, both with "what the reader can tell afterwards". At 0 and 100% both are certain and cost 0. No latent dial: it would need an invented feature space.

## 10. Programs
- `mats.py` world, exact parts, tests (variances, no single simple number names the weave: mean, spread, per-patch spread 0.18 to 0.21, chance 0.125).
- `mae.py` the model, `random_mask`, loss, one training; variable names as in the text; about 150 lines. Checks: put-back returns every visible patch to its place; changing a hidden pixel leaves the encoder output untouched and changes the loss; no gradient from visible outputs.
- `targets.py` the four answer sheets (even out, k-means vocabulary, slow copy).
- `measure.py` with `ssl_eval.py`; `ideal.py`; `photos.py`.
- Library route: `transformers` `ViTMAEForPreTraining` with a small random `ViTMAEConfig` for 32 x 32, one channel; feed our `noise` and compare its `mask`, `ids_restore` and loss with ours on the same numbers (offline, no weights). Installed version printed. Pretrained checkpoints: named, "not run here".
- The authors' code differs from the paper's words in two places worth a sentence: evened-out pixels are off by default (`norm_pix_loss=False`), and the variance gets 1e-6 added.

## 11. Practice (setups not in the body, answers nowhere else)
1. *Core: a put-back that sometimes works.* A colleague puts patches back with the shuffle order itself, not its inverse. Their test with 4 patches passed. For which orders is the fault invisible? (Those that are their own inverse: 10 of 24 with 4 patches, 764 of 40,320 with 8, both counted by program.) Write a test that cannot pass by luck.
2. *Core: three possible answers and another loss.* A hidden pixel is 10, 10 or 90 with equal chance. Best answer under squared error (36.7) and under absolute error (10), and what tokens would say. SimMIM uses absolute error. The body only has two equal answers and squared error.
3. *Core: which target?* X-ray plates whose exposure differs from plate to plate, and satellite pictures where brightness *is* the measured quantity. For each: raw or evened-out, and what evening out destroys. The body never says when raw pixels are right beyond the lamp-side column.
4. *Diagnosis.* A report compares three trainings by reconstruction loss: shares 40 and 75%, raw and evened-out targets, one of them scored on all patches. Find what cannot be compared and what must be measured instead.
5. *Code, main task.* New pictures: vertical stripes that run the full height. Plan a mask for them: measure blending for random, block and full-column masks, choose, train one encoder of each kind, compare with the ruler's floors. Success is a table and a sentence that may say "no difference".
Before stage 2 closes: search body, labs and outputs for "own inverse", "involution", "36.7", "median", "exposure", "column".

## 12. Symbols, prerequisites, links
From sm-terms.md: x, f, h, B, sg, xi, theta, m, r_mask, d. **New:** N = patches in a picture; v = visible patches; P = side of a patch in pixels; p = chance of the dark stripe (section 6 only). The slow copy's momentum is m (data2vec writes tau; said once). *Even out* = per-patch normalising (papers: normalised pixels); *blending* = our copying rule; *slow copy* = momentum teacher.
Prerequisites, exact titles: Vision Transformers: ViT, DeiT, Swin & DINOv2; Masked Language Modeling (BERT-style); SSL Augmentations, Invariance & Representation Evaluation. Helpful: Autoencoders & Denoising Autoencoders; Transfer Learning & Fine-Tuning: Reuse, Adapt, and Verify; Multimodal Tokenization (Visual, Audio, Video). Compared with navigation.js by script on 25 December.
Links out: those, plus the Self-Supervised Vision overview, ConvNeXt & Modern CNN Designs, SSL Pretext Tasks, Contrastive Learning, Self-Distillation, JEPA, Self-Supervised Learning for Video, SSL for Audio & Speech, Theoretical Foundations, RAE, Discrete & Masked Diffusion. No anchors for lessons of this batch.
Links in (for their owners): overview section 4; Masked Language Modeling, ending; ViT section 6 (iBOT); S2, S5b, S7, S8, S10.

## 13. Claim ledger
All read 25 December 2026 through a reader that answers questions about the page's text (not the PDF by eye). Every number is compared with the page itself in stage 2 before it is printed. Papers use ImageNet-1K top-1 unless said.

| Claim | Source and place |
|---|---|
| Pictures are redundant, words dense; hence a high share. Share 75%: linear probe 73.5 against 54.6 at the low end; fine-tuning good from 40 to 80% | He et al. 2021, arXiv 2111.06377, section 1, 4.1, figure 5 |
| Holes in the encoder: 84.2 tuned, 59.6 linear, 3.3 times the work; without: 84.9, 73.5 | same, table 1c |
| Clock: 42.4 h to 15.4 h (2.8 times) with 8 decoder blocks, 11.6 h (3.7 times) with 1 | same, table 2 |
| Decoder depth 1 to 8: linear 65.5 to 73.5, tuned 84.8 to 84.9 | same, table 1a |
| Targets: pixels 84.9 / 73.5, evened-out 85.4 / 73.9, PCA 84.6 / 72.3, dVAE tokens 85.3 / 71.6 (tuned / linear) | same, table 1d |
| Random 75: 84.9 / 73.5; block 50: 83.9 / 72.3; block 75: 82.8 / 63.9; grid 75: 84.0 / 66.0 | same, table 1f |
| One tuned block 81.0; MoCo v3 ahead in linear probing, behind when tuned; the two scores "largely uncorrelated" (the authors' word, for their set of models) | same, section 4.3, figure 9 |
| COCO boxes ViT-B / L: supervised 47.9 / 49.3, MAE 50.3 / 53.3 | same, table 4 |
| Shuffle, inverse shuffle, loss in holes only, 1e-6, defaults | facebookresearch/mae, models_mae.py; repository archived 6 August 2025, CC BY-NC 4.0 |
| BEiT: 8,192 words from DALL-E's published dVAE, 14 x 14 tokens for a 224 picture, about 40% in blocks, holes stay in the encoder as mask vectors; tokens 82.86 against pixels 81.04 (ViT-B, 300 epochs); linear 56.7 (ViT-B) | Bao et al. 2021, arXiv 2106.08254, sections 2.1 to 2.5, tables 4, 9 |
| data2vec: slow copy sees the whole picture, student the masked one; target = mean of the top 6 blocks after normalising; 60% in blocks; m = 0.9998; 84.2 (B), 86.6 (L); warns that a too fast copy can collapse | Baevski et al. 2022, arXiv 2202.03555, sections 3, 4.1, 5, table 1 |
| data2vec 2.0: encoder sees visible patches only, several masks per target; 83.7 after about 3 h against MAE's 83.6 after 50.7 h, by the authors' measurement | Baevski et al. 2022, arXiv 2212.07525, abstract, table 6 for block shapes |
| SimMIM: share 0.1 to 0.9 at patch 32 between 82.4 and 83.0 tuned; linear head as good as heavier ones; holes only 82.8, all 81.7; absolute error | Xie et al. 2021, arXiv 2111.09886, tables 1, 2, 4, 5 |
| MaskFeat, ViT-B, 300 epochs: scratch 81.8, pixels 82.5, HOG 83.6, tokens 82.8, DINO features 84.0; HOG without contrast normalising loses 1.4 | Wei et al. 2021, arXiv 2112.09133, tables 2, 12a |
| BEiT v2: words made from CLIP features; ViT-B 85.0 tuned, 80.1 linear at 300 epochs. CLIP was trained with captions: not a self-supervised result in the strict sense | Peng et al. 2022, arXiv 2208.06366 |
| Contrast keeps the whole-picture shape, masked pixels the local texture; contrast better frozen and in small models, masking better tuned in large ones; a mix beats both on their tests | Park et al. 2023, arXiv 2305.00729 (SimMIM and MoCo v3, mostly figures) |
| Reconstruction spends its room on high-variance directions, least useful for naming; learned first. Theory for linear maps | Balestriero and LeCun 2024, arXiv 2402.11337, section 3. The abstract's 90 / 20% and a figure's 75 / 25% differ: do not print the subspace numbers until read by eye |
| MAE patch features: a few high-variance numbers spoil nearest neighbours; Cityscapes 0.058 to 0.295 without 200 of 768 | Vanyan et al. 2024, arXiv 2401.00463 |
| Two holes sharing a target act like a positive pair; downstream bound trades connection against wrong ties, "sweet spot" about 0.7 in their estimate; full collapse excluded, partial not | Zhang et al. 2022, arXiv 2210.08344, theorems 3.2 to 3.6, 4.1, 4.2; needs small autoencoding error and a bi-Lipschitz decoder |
| MAE on 2 billion web pictures keeps up with DINOv2-style training in question answering at 1 to 2 billion weights, a little behind at 3 and 5; ahead on text and charts | Fan et al. 2025, arXiv 2504.01017, tables 6, 11; frozen encoder, average VQA score only |
| Blurry averages under squared error. (An earlier note here, "up to 1/4 hidden", could not be matched to the text of the paper; it is not used) | Pathak et al. 2016, arXiv 1604.07379 |
| `ViTMAEForPreTraining`, `noise`, `mask`, `ids_restore`, default share 0.75, `norm_pix_loss=False` | Hugging Face transformers documentation, 5.27.0; installed version is 5.5, rerun there |

Not printed: 91.7 / 84.0 for iNaturalist from the MAE pre-pretraining paper (2303.13496), because the reader found inconsistent figures; MAE's own footnote on BEiT-L with pixels.
Canonical treatment compared: MAE's section list. It has two things this plan leaves out: robustness rows and the full training recipe (link only).

## 14. Limits and open questions
- Stripes, one tiny network, thousands of pictures. The world is built so that the lamp has most of the points. What is *not* built in is when a network gets to the rest, and how the later scores move.
- For the design reviewer: (1) 25 to 40 minutes on the card in place of 20, in about ten queued calls: allowed? The learning curves are needed, because the first conclusion changed with training length. (2) Is a 64-word k-means vocabulary, called "a small stand-in for BEiT's dVAE", enough? (3) May the latent arm stay in the main table although it is far behind, with its own searched slow-copy speed, the full curve and E1b? My recommendation is yes: S7 can start from exactly this gap. (4) S5b and S7 own collapse; we keep one paragraph.

## 15. Story in ten lines
1. Two trainees fill in half-covered photographs of mats; one is marked on brightness, the other on evened-out patches. Afterwards one can name the weave, the other hardly.
2. A hole in a picture is no missing word: much of it can be filled by blending, measured on real photographs.
3. Hidden share and shape decide how much blending earns; on a brick wall it earns nothing at any share.
4. The encoder is shown only what is left; a small decoder gets the holes and is thrown away.
5. What does the marking pay for? On raw pixels, 85% of the points that can be won are lamp.
6. Even each patch out and the weave holds most of them. Measured: the weave is learned far earlier.
7. On the mats more hiding is not better; the blending dial had said there was nothing to block.
8. A hole with two possible answers: grey, two bars, or another network's features; the last asks for what that network sees most of.
9. A probe and tuning give the same encoder different reports; decide first how you will use it.
10. A six-question plan for your own pictures, starting with the dumbest rival.

DESIGN READY

## Design review (25 December 2026)

**Verdict: APPROVED WITH CHANGES.** The question, the order of the sections and the world are good. The plan is not yet frozen, because section 7 itself still changes the contrast and the batch. Points 1 to 6 come before the tuning seeds are opened. Own scripts: scratchpad/smreview `s6a.py` to `s6e.py`, outputs in `smreview/s6/`.

### Recomputed
| Matter | Mine | Yours |
|---|---|---|
| lamp variance, exact by integration | 0.01903 (slope 0.0148, spot 0.0042) | 0.0184, from 600 mats |
| lamp share of what can be won, contrast 0.08 | 86% | 85% |
| the same at contrast 0.10 | **79%** | to be redone |
| inside a patch, lamp / weave / grain | 2, 20, 78%; weave 89% of the winnable | 3, 20, 77%; 89% |
| divided target: grey / lamp known / lamp and weave known | 0.937 / 0.923 / 0.742, so weave is 93% of the winnable | promised |
| all side neighbours hidden; own-inverse orders 10 and 764 | equal | equal |
| frequency rule, 10 labels, two other seeds | .79, .77 (contrast 0.10: .86) | .79, .81 |

In units of the raw target, knowing the lamp alone gives 0.410. Your raw arm stood at 0.42 after 3,000 steps and at 0.36 to 0.37 after 7,500. That is the best evidence for "lamp first, weave later". Show the loss against this line in section 5; E4 then confirms it by parts.

### Changes
1. **The latent row of the tuning table is from the wrong encoders. Withdraw it.** `sweep.py` saves every latent run as `m-latent-0.5-<seed>.pt`. The run without a slow copy (`latent:.5:10,11,12:1500:1e-3:0:0`) wrote over the main runs at 16:03; `tune.py` read the files afterwards. So .32, .18, .57, .62 belong to 1,500 steps, m = 0, targets not normalised. "Pretraining can hurt" has no evidence yet, in section 6 or in the story of section 7. Put every setting into the file name and save the settings inside.
2. **The collapse check does not check collapse.** `t.var((1,2))` mixes pictures with places, and your targets contain the position, so a network that ignores the picture still shows spread; it is also averaged over the seeds. Measure over pictures at a fixed place, after normalising, per seed. In the overwritten files (m = 0) seed 10 has 0.003 there, seeds 11 and 12 have 0.35 and 0.30. So "nothing collapsed" is withdrawn too: one of three came close. The main latent runs cannot be checked any more.
3. **One schedule.** The search trains 2,000 steps with a cosine; the main score is read at step 2,000 of an 8,000-step cosine. These are different trainings. Use warm-up and then a constant rate in every arm: the first 2,000 steps of a long training are then the short training, and the curve is honest. Tune on 4,000 steps, score = mean of the validation weave score at 1,000, 2,000, 3,000 and 4,000. At one early step the raw arm is still at the floor and the choice would be noise. If all settings of an arm lie within .02, take 0.001.
4. **Freeze after the world is changed.** Contrast, batch and card-side random numbers are settled on seeds 30 and 31. Then write a dated block with contrast, batch, arms, grids, steps and the sentences (a) to (c), E1b, E2, E3 with their limits. Only then 100 to 102. "85%" becomes about 79% at contrast 0.10; replace it in the sections, lab 3, drawing 6 and the story. The disclosed swaps in the queue do no harm to a plan frozen this way.
5. **The vocabulary needs its own rival.** Counting which words occur on a mat, with no network at all, names the weave in .49, .50 (words of raw patches) and .65, .67 (evened-out) with 10 labels; .60 and .78 at contrast 0.10. Your token arms read .54 and .87, the raw-pixel arm .25. So most of "tokens beat pixels" for raw patches is there before any masked training. Print the word counts as a rival in E1, and write (b) as "tokenizer and masking together". What the network adds is token arm minus word counts.
6. **E2 repeats the mistake that you found in E1.** Shares are compared at one length. Score all shares at the same steps up to 8,000 (the 50% arm is E1's). Your sentence "75% minus 50% below 0" is for step 2,000; the end is reported beside it.
7. **The reason for "more hiding is not better" is not the one offered.** Delete "the dial of section 2 had said so" in sections 2 and 5 and story line 7. The dial cannot say it: evidence is still sufficient at 75 and 90% (your 4.2). I also tested one other reason. The encoder is trained on 16 patches and read on 64; reading it 16 (or 6) at a time does not help (75%: .70, .69, .80 on whole mats against .67, .67, .75). So: "we do not know why". One direct test is cheap: raw pixels at 75% beside raw at 50%. There blending fills about half, so if the dial is the reason, more hiding should help there. Take it in place of the 90% share if time is short; no direction promised.
8. **Blending on evened-out mats** is worse than grey only at full strength. Shrunk to its best strength it earns 5, 3, 2 and 1% at 25, 50, 75 and 90%. Write "almost nothing", not "never pays", and give both numbers.
9. **Photographs.** With an exact solver and 8 masks the picture is the same but single numbers move: coins at 75% .19 (yours .31), china at 90% .72 (.57), chelsea at 90% .13 (.19), coffee at 75% .61 (.56). Single masks spread by .1 to .4. Print only the exact 30-mask values, with their range, and no opening number before then. "Worse than grey at every share" holds for brick on average, not for every mask.
10. **The latent arm stays, on conditions.** It has had no search, so today it says nothing about data2vec. (i) Rate x slow-copy speed, nine settings, while the others have three; say that the extra trials favour the arm that is behind. (ii) Check that the method works at all: on mats without a lamp it must beat its own untrained floor by .10 on the tuning seeds. If not, it leaves the table and the question goes to S7. (iii) Name on the page: "a slow copy's features, our small version"; list the differences (visible patches only, three blocks averaged, 8,000 pictures). (iv) No result sentence contains the name data2vec.
11. **"The latent arm learns the lamp again"** must be shown or left out. What I can support: in the untrained encoder the targets are linearly readable from the lamp pixels with R2 .43 to .49, from the weave .10 to .11. So the lamp has a head start. The cause is named only if the lamp-free mats of E1b pass; evening out alone changes more than the lamp.
12. **E3.** Say which encoders: those at step 2,000, and the ones at 8,000 only if time allows. One label draw, the same for probe and tuning. Say that 1,000 validation labels choose the settings beside 80 training labels, equally for all.
13. **Section 7 overlaps.** The overview already draws the MAE against MoCo v3 reversal. One sentence and a link; remove the published pair from drawing 12. Your own table carries the section, whatever it shows. "Raw level with scratch" is two seeds.
14. **Built-in limit in section 5:** "a world where the lamp carried the later task would reverse the verdict" is not supported (lamp side is about .90 in every arm, untrained too) and answers half of practice 3. Write that the lamp side is easy for every arm and tests nothing, and leave the choice to the practice.
15. The frequency rule stands in the main table and in one plain sentence: with few labels it equals the best networks here.
16. The opening's three numbers come from the final runs. If raw at 2,000 steps is not near one in four, rewrite the scene and not the runs.

### Answers
1. Card time: yes, 25 to 40 minutes, calls under 10 minutes through gpu.sh, a timing call first. If it does not fit, cut in this order: the 90% share, the second label count of E3, one tuning seed for every arm. Never final seeds.
2. **64-word k-means: enough**, as "a vocabulary of 64 patch shapes". Search 32, 64, 128 words on tuning seeds. Say what is missing against BEiT: its tokenizer is a trained network that sees beyond the patch and was trained on other pictures; ours sees only its own patch. Fit it on the unlabelled mats only. With point 5 it is an honest stand-in for *the kind of target*, not for BEiT's result.
3. See point 10.
4. Yes: S5 owns rank and causes, S5b and S7 the slow copy's collapse. Keep your one paragraph.

Sources: the MAE table values agree with what I know of the paper; stage 2 still compares every number with the page, as planned.

## Stage 2: answers to the design review (25 December 2026, author)

All sixteen points accepted. Own checks, with the shipped programs:

1. *Latent row.* Accepted without a rerun of the old files: the two pilots shared one name, and the later one (m = 0) wrote last. Row and "pretraining can hurt" are withdrawn. `study.py` now puts asked-for target, share, contrast, kind of pictures, batch, rates, momentum, words, seeds and step into the name and saves them inside.
2. *Collapse.* `targets.spread_at_a_place` measures over pictures at a fixed place, per seed; `test_mae.py` has the case that my old measure missed (answers that depend on the place alone: old measure large, new one 0).
3. *Schedule.* 200 steps of warm-up, then constant, everywhere.
4. *Freeze.* Block below, written after seeds 30 and 31 and before seeds 100 to 102.
5. *Word counts.* Seeds 30, 31, contrast 0.10, 10 labels: raw patches .52/.50 (32 words), .60/.58 (64), .63/.62 (128); evened-out .73/.73, .74/.73, .72/.71. Rival in the main table; the network's gain is printed as words minus counts.
6. *Shares* are scored at the same steps up to 8,000.
7. Reason deleted; raw pixels at 75% beside 50% take the place of the 90% share.
8. *Blending on evened-out mats* (300 mats, contrast 0.10): at full strength -.47, -.56, -.67, -.73; at best strength 7.1, 4.8, 2.5, 1.2% at 25, 50, 75, 90%. The review had 5, 3, 2, 1% at contrast 0.08. Same reading.
9. *Photographs*: exact solver, 30 masks, range printed (`blending-photos.stdout.txt`). Coins at 75% .24, china at 90% .75, chelsea at 90% .16, coffee at 75% .61.
10. to 16. Carried out as asked; what came of the latent arm stands under "Results".
Lamp shares recomputed: 79.2% of what can be won at contrast 0.10; evened-out 92.7% weave after subtracting the mean, 95.4% after dividing too.
Every paper number on the page was compared with the text of the paper (ar5iv or arXiv HTML) in stage 2.

## Frozen plan (25 December 2026, 19:29; before any network on seeds 100 to 102 or 1000 to 1009)

**What settled it.** Contrast 0.10, batch 64, random numbers drawn on the card, warm-up of 200 steps, then constant. Asked for brightness, rate 0.001, validation mats, 10 labels, seeds 30 and 31: .13/.13 after 500 steps, .18/.23 after 1,000, .60/.69 after 2,000, .76/.83 after 3,000, .85/.91 after 4,000, .94/.95 after 6,000. Asked for evened-out patches: .52/.50 after 500; its training was cut there (I had started it with the card switched off by mistake and stopped it after six minutes), so no longer value for it is known. At this contrast everything happens about twice as early as at 0.08. So the main comparison moves from step 2,000 to **step 1,000**, and training ends at **6,000** instead of 8,000. This choice was made after seeing these two seeds and is said on the page.

**Arms.** Asked for: raw (brightness), evened, words-raw, words-evened, copy (a slow copy's features, our small version: visible patches only in the encoder, mean of three normalised blocks, 8,000 pictures). All with a last layer of 128 numbers, of which an arm uses the first 16, 64 or K. Arms with the same share of holes train side by side; a seed has the same pictures, start, batches and holes in every arm.

**Tuning, seeds 100 to 102.** 4,000 steps; score = weave with 10 labels on validation mats, mean over steps 1,000, 2,000, 3,000, 4,000 and the seeds. Rates 0.0005, 0.001, 0.002 for raw and evened (3 settings); times 32, 64, 128 words for the word arms (9); times momentum 0.99, 0.996, 0.998 for copy (9). More settings favour words and copy, the arms that need something extra; said on the page. All settings within .02: 0.001 with 64 words or momentum 0.996. E2 uses the rate found at half hidden for every share (a limit).
**Gate for copy.** The same nine settings on mats without a lamp. In the best setting there, copy must beat its own untrained floor on those mats by .10 (mean over the seeds, step 4,000). Otherwise it leaves the page's results and the question goes to S7.

**Final seeds 1000 to 1009, opened once.** Test mats. Scores after 500, 1,000, 2,000, 3,000, 4,000 and 6,000 steps. Rivals on the same labels: pixels, frequency rule, word counts with the chosen K, untrained encoder; training on the labels alone comes from E3.
- **E1** (half hidden). (a) evened minus raw at step 1,000: 95% t interval above .10. (a2) first scored step with .6 or more is later for raw in at least 9 of 10 seeds. (b) words minus pixels for raw patches at step 1,000 above 0, written as "tokenizer and masking together"; words minus word counts beside it; for evened-out patches open. (c) if copy passes: copy minus untrained, open. At step 6,000 only intervals are reported, whatever they show.
- **E1b** (only if copy passes): copy on mats, on mats without a lamp, on evened-out pictures, each against its own floor. The lamp is named as a cause only if the gain without a lamp exceeds the gain on mats by .10.
- **E2.** Evened at .25, .50, .75; raw at .75 beside raw at .50. Written beforehand: evened .75 minus .50 below 0 at step 1,000. Raw .75 minus .50: no direction. End reported beside both. No reason is given for whatever comes out.
- **E3.** Encoders of step 1,000 (raw, evened, copy if it stays) and the untrained start. The first label draw (80 labels) for reading and for tuning. Rates 0.0005, 0.001, 0.002 and lengths 600, 1,200, 2,400, batch 32, chosen for each start and seed on 1,000 validation mats. Written beforehand: evened minus untrained start, tuned, interval above .10. Raw minus untrained start: open.
- **E4.** Raw and evened: least-squares share of lamp and of weave in the answers for the holes of 1,000 test mats, at every scored step.
Cuts if the card time runs out, in this order: one tuning seed for every arm. Never final seeds.

Added 19:32, still before any network on the tuning seeds: the word counts without a network get their own search over 32, 64, 128 words on the validation mats of seeds 100 to 102 (mean score decides), so that this rival is as strong as we can make it. The network arm keeps its own choice.

### Change of the frozen plan (25 December 2026, 20:44; approved by the coordinator)

**No score of a tuning seed had been seen, and no final seed trained, when this was decided.** Reason: card time. 35.6 of 40 minutes were gone (7.5 of them lost by a call that ran with the card switched off), and many networks side by side cost about 4 ms each per step, not nothing as I had assumed. The new limit is 75 minutes in all.

- Tuning ends at step 2,000; score = mean over steps 1,000 and 2,000. The gate for copy is read at step 2,000.
- Final trainings end at **4,000** steps, not 6,000, for every arm. Scored after 500, 1,000, 2,000, 3,000, 4,000. "End" in the sentences above now means 4,000. The main comparison stays at step 1,000, E3 stays with the encoders of step 1,000.
- All ten final seeds for every arm. Copy only if it passes the gate; if not, the page says so.
- Scores after 2,000 and 4,000 steps are printed side by side, and no sentence may read as if 4,000 steps settled the order.
- If the card time allows it: raw and evened of the first three final seeds (1000 to 1002, fixed here) go on to 8,000 steps, a check named as a check with three seeds. If not, the page says that longer training was not tried.
- If 75 minutes are not enough: stop and ask, no seed is cut.

### Tuning result (21:34, seeds 100 to 102, validation mats; before any final seed)

Mean over steps 1,000 and 2,000. Raw: .242, .420, .656 for rates 0.0005, 0.001, 0.002. Evened: .746, .821, .910. Words of raw patches: best .829 (0.002, 64 words). Words of evened-out patches: .969 (0.002, 32 words). Copy on mats: .128 to .156, best 0.002 with momentum 0.996. **Every arm chose the highest of the three rates**, so a still higher one might be better for any of them; the grid was not widened (card time), and the page says so. Word counts without a network: 128 words for raw (.616), 64 for evened-out (.736).
**Gate for copy: passed.** Mats without a lamp, best setting (0.002, momentum 0.99): .916 over both steps, .993 at step 2,000, against .542 for its own untrained encoder (.544, .496, .586). Limit was .10 more. So copy stays, with the settings chosen on mats, for all three kinds of pictures.
Card so far 39.3 of 75 minutes. "half" is split into two calls (pixels, words) to keep each under ten minutes; lanes do not influence each other (tested).

### Second change of the plan (22:34, approved by the coordinator; before E3 and before any score of a final network was read)

Card limit now 87 minutes. **E3 tunes for 1,200 steps, not 2,400**, scored after 600 and 1,200. Reason: card time only. The same three rates and the same steps for all four starts (untrained, raw, evened, copy); rate and length are chosen on 1,000 validation mats. The validation scores at 600 and 1,200 steps are saved for every start; a start that is still climbing clearly at 1,200 is not ranked as finished, and choices at the edge of the three rates are reported. Success lines and sentences of E3 stay as frozen. The 25% share runs with ten seeds after E3. The check to 8,000 steps is left out: longer training was not tried.

### Card limit now 90 minutes (26 December 2026, 00:42, approved by the coordinator; before the calls started)

Used: 78.1. Still to run: the second half of the slow-copy arm (paused at step 2,400 of 4,000; all arms must be trained equally long) and 25% hidden with ten seeds. Reason for the new total: E3 took 8.0 minutes, not 5, because the mats were loaded three times, and its timing call 1.1. If the ten seeds of the 25% share do not fit, the page prints the same seeds for all three shares or only 50 and 75%. After that no more card time.

### Results (26 December 2026; all numbers in public `report.stdout.txt`)

Card time in stage 2: **91.2 minutes, 1.2 over the limit of 90**: the card was hot and the second half of the slow-copy arm ran at 316 ms a step instead of 230. Nothing is waiting or running on the card any more.
- (a) held: +.354 [.275, .432] at step 1,000. (a2) held in 10 of 10. (b) held: +.252 [.159, .344], of which word counts explain most: words minus counts +.107 [.047, .167].
- (c) open question: copy minus untrained at step 1,000 -.006 [-.012, -.000]; later it climbs (.660 at 4,000).
- E1b: gain without a lamp minus gain on mats +.341 [.293, .389] at step 1,000, the main step; the plan had not named the step for this sentence. At 4,000 it is -.089 [-.235, .058], with the lamp-free score at its ceiling of 1.
- E2 held: 75 minus 50% -.078 [-.121, -.035] at step 1,000. Brightness: 75 minus 50% -.339 [-.393, -.284].
- E3 held: evened minus untrained +.273 [.219, .327]. Raw +.054 [-.013, .120], not settled. Copy -.196 [-.250, -.143], not predicted.
- E4: brightness answers after 1,000 steps hold 97% of the lamp and 9% of the weave. Found afterwards: the evened-out answers also take in their small rest of lamp early (57% against 25% of the weave after 500 steps), so points are not the only reason for the order.
