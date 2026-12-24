# Super-Resolution & Image Restoration: research and design record

Topic id `super-resolution-image-restoration`. New lesson, revision 1, full mode, stage 1 (design). Author record; not an independent review.
Sources opened 23 December 2026. **The blueprint is the author's own draft:** the catalogue marks the topic `individual-design-required`, with no outline,
prerequisites or topic note. No open note in `topic-notes/UNASSIGNED.md` was found to concern it (searched for the topic's name; the file was not read to its end).
Local versions: NumPy 2.4.4, SciPy 1.16.2, Pillow 10.2.0, OpenCV 5.0.0, PyTorch 2.6.0, scikit-image 0.25.2, scikit-learn 1.7.2.

> **Read section 17 first.** Sections 1 to 15 are the design as submitted. The design review and two licence corrections changed the photographs, numbers, wording and layout; section 17 lists what holds now.

## 1. Blueprint and scope

**Title** kept. **Level** advanced, depth core.
**One-sentence question:** a small, blurred or noisy picture fits many sharp ones; which one should a program return, and how much of it may you believe?

**Prerequisites (exact catalogue titles, all in the manifest):** "Digital Images, Sampling, Color & Geometric Transforms"; "Convolution, Pooling & Receptive Fields"; "Probability Distributions & Bayes' Theorem".
Needed only for the marked sections, recalled in one sentence with a link: "Generative Adversarial Networks (GAN Fundamentals)" (section 8); "Denoising Diffusion Probabilistic Models (DDPM)" (section 11).

**Outcomes**
1. Write a damaged picture as blur, shrink and noise applied to a sharp one, and compute it by hand.
2. Show two sharp pictures behind one small one, and say what squared error returns for them.
3. Compare an upscaler with interpolation on equal terms.
4. Follow four channels into a 2 x 2 block, and fit a one-layer upscaler.
5. Compute PSNR and SSIM, and name a serious fault that each rates highly.
6. Explain the choice between lowest error and a realistic answer, with its cost.
7. Test a restoration against its input, and say what passing does not show.
8. Diagnose a wrong assumed blur; decide when restoration must not be used as evidence.

**Overlap decisions** (sections named were read; for the rest of these lessons, headings only)

| Lesson | Owns | Here |
| --- | --- | --- |
| Digital Images 4-7 | grids, resampling weights, averaging when shrinking, warps, codes against light | one reminder and links; new: resizing as part of the *assumed damage* and of a fair score |
| Convolution 9 | transposed convolution, checkerboard | link; new: sub-pixel rearrangement |
| GAN Variants 6 (pix2pix) | mean is grey, median for absolute error, L1 + adversarial loss, PatchGAN | link, two sentences; new: the exact price of a realistic answer, and its faithfulness |
| Latent Diffusion 3 | perceptual and adversarial loss in an autoencoder (one sentence) | feature loss taught here, short |
| Image & Video Editing 3-5 | inpainting by replacement, resampling, mask input | inpainting appears only as one more known damage; the projection method is linked as the same idea |
| DDPM, Score-Based Models | diffusion | one reminder: a denoiser gives a guess of the clean picture at each noise level |
| Metrics for Generative Models | FID, KID | link; new: measures that compare with one true picture |
| Medical Imaging, Synthetic Data, Text-to-Image (all planned) | clinical practice, sim-to-real, products | one sentence each, "(planned)" |

The "who teaches what" row fits. One addition: PSNR and SSIM have no published owner (Image & Video Editing converts one RMS to PSNR), so they are taught here.

## 2. Conventions

- Edge coordinates (x, y), `I[row, column]`, codes 0 to 255 unless a line says 0 to 1. Enlarging by q reads the small picture at x/q; index form u = (k + 0.5)/q - 0.5.
- The usual letters x (sharp) and y (small) clash with positions. So: **I** sharp picture, **J** damaged picture, **I-hat** restored picture. The page says once that papers write x and y.
- J = A(I) + n, and for this lesson's main case A(I) = shrink by q of (g blurred over I). **A** the known damage, **g** blur kernel, **sigma** noise standard deviation, **q** shrink factor (DI).
- Every shrink on the page averages. `I[::q]` is shown only as a mistake: it adds false patterns and an offset of (q - 1)/2 (DI 4 and 6).
- Blur and shrink act on stored codes, as the research benchmarks do. A camera blurs light. Stated once in section 1, and counted among the ways an assumed damage is wrong.

## 3. Running examples, and what they cannot show

**Digit world (generated).** Ten bitmap digits in nine positions: 90 pictures of 16 x 12, black 0 and white 1, equally likely, and nothing else exists. Shrunk by 4 they are 4 x 3 pixels. Because every
possible answer can be listed, the chance of each answer, the best average and a fair random answer are all *exact*. Labs and section 11 use it. It says nothing about how often real systems err.

**Photographs (real).** Eleven, bundled with scikit-image and scikit-learn, luma only. **A test photograph never gives a patch to training:** five folds by photograph, so each is tested once.

| Name | Source and licence as read locally | Shown on page? |
| --- | --- | --- |
| coffee, cat | CC0, photographers named in docstring | yes |
| brick, grass, gravel | CC0 | yes |
| rocket | SpaceX, released to the public domain (docstring) | yes |
| tissue, coins, hubble | "no known copyright restrictions" / NASA public domain | numbers only |
| temple (`china.jpg`) | CC BY 2.0, danielbuechele | numbers only; visitors not checked |
| flower (`flower.jpg`) | CC BY 2.0; scikit-learn's README names one author and links another's page | numbers only |

Not used: astronaut (an identifiable person), camera (a person), moon, page and motorcycle (no licence stated), retina (one person's eye). `clock` is public domain and carries **real** motion blur: section 10.
Limits: eleven pictures are few; several were already JPEGs; textures and photographs are mixed. The page reports differences per photograph and claims nothing about published networks.

## 4. Concept ladder, in reading order

| Section | Needs | Adds | Question leading on |
| --- | --- | --- | --- |
| Opening | - | A 4 x 3 blur and three crisp digits that all shrink to nearly the same thing. A program shows you one of them. | How did the blur come about? |
| 1. Damage as a recipe | averaging shrink (DI) | One row traced: blur, shrink, noise. The same row for noise only, blur only, and missing pixels: one formula J = A(I) + n, four problems. | Can we run it backwards? |
| 2. Many sharp pictures, one small one | 1 | Two 2 x 2 pictures, [40 160 / 40 160] and its mirror image, both shrink to 100. Counting: 4 unknowns, 1 equation. What a difference that shrinks to zero looks like. "Fits the input" and "is true" part ways. | Which to return if we know nothing more? |
| 3. Interpolation, the baseline | DI 5 | Cubic enlargement as the answer to beat. Four conditions of a fair comparison, each with its measured size. | Can examples do better? |
| 4. Scores by hand | 3 | Mean squared error, PSNR, SSIM on four pixels. Then five faults of equal PSNR. | Now learn something and score it. |
| 5. A learned upscaler | convolution; 3, 4 | One layer: 5 x 5 pixels in, q x q values out, put in place by sub-pixel rearrangement. Fitted by least squares; then hidden layers, because one linear layer cannot treat noise and edges differently. Why working on the small grid is q x q times cheaper. | It wins, but why is it soft? |
| 6. Squared error returns an average | 2, 5; Bayes | The two pictures of section 2: grey costs 3,600, either sharp one 7,200 on average. Unequal chances. Then the digit world: chances, average, most likely picture. **Lab 1.** | What if we want a sharp one? |
| 7. Real or faithful | 6 | A fair random answer costs exactly twice the least error; blends between. The general theorem and its limits. **Lab 2.** | How is a network trained for it? |
| 8. Losses that ask for realism | GAN (link) | Feature loss, traced on two tiny edge detectors; adversarial term; what each may invent. Published table: lower PSNR, higher human score. | What does "invented" mean in use? |
| 9. When invented detail matters | 6-8 | Scanner that swapped digits; MRI challenge; court ruling; faces. A rule: use restored pictures to look at, not to read what the input could not hold. | Even the damage was assumed. What if wrong? |
| 10. The assumed damage | 1, 5 | Too little and too much assumed blur, on one picture; learned layer under another blur; random damage in training and its price; a real blurred clock. **Lab 3.** | One model per damage, or one for all? |
| 11. One denoiser, many repairs | 1; DDPM | Fill in only what the input leaves open: I-hat = A+J + (what the model says where A sees nothing). Then the check. Projection passes perfectly and is often wrong; a model that sees J is not. **Lab 4.** | Does it run on a 12-megapixel photograph? |
| 12. Tiles and memory | 5 | Feature-map arithmetic; receptive field gives the overlap; what tiles break when a layer looks at the whole picture; random parts must be shared across tiles. | What do people use now? |
| 13. Practice today (dated) | all | Benchmark, real pairs, one-step diffusion, what studies of invented content find. Checklist. | - |

First pass: 1 to 7, 9, 10. Marked deeper: theorem conditions in 7, noise handling in 11, 12.

**Coverage against canonical treatments.** Elad, Kawar and Vaksman (headings and sections 1 to part of 8 read): denoising, best mean-square estimate, plug-and-play, perceptual recovery: all placed, plug-and-play in two sentences of 11. Daras and colleagues
(headings, problem list, taxonomy read): linear, nonlinear and blind problems; projection, gradient and sampling methods: 11 teaches projection and conditioning, names gradient guidance. Classical sparse, patch-based and total-variation priors: named in 11, not taught; one lesson cannot
hold them, and they have no owner in the catalogue (reported below). Several frames of one scene: one paragraph in 2, because shifted frames add real equations. Szeliski's textbook chapter could not be opened and is not cited.

## 5. Results already measured (scratch experiments; exact figures will be printed again by the published programmes)

**A. Conditions of comparison: cubic enlargement, 11 photographs, mean PSNR in dB**

| Condition | q = 2 | q = 4 |
| --- | --- | --- |
| reference: Pillow cubic, edge grid, q pixels cut from each border, codes 0 to 255 | 30.16 | 25.82 |
| linear / nearest | 29.05 / 28.38 | 25.27 / 24.60 |
| OpenCV cubic (a = -0.75) | 30.40 | 25.94 |
| outer pixel centres lined up (`align_corners=True`) | 29.47 | 25.00 |
| made small by `I[::q]` | 27.19 | 22.26 |
| made small by block average | 30.34 | 25.83 |
| border kept | 30.17 | 25.85 |
| luma squeezed to 16-235, still scored against 255 | 31.48 | 27.14 |

The last row is worth 20 log10(255/219) = 1.32 dB with no change in the picture. A grid error or a change of range is as large as the gain in table B. The `I[::q]` row mixes false patterns with the offset; the page does not split the causes.

**B. One learned layer (5 x 5 in, q x q out), least squares, five folds by photograph. Gain over cubic in dB, mean of 11 photographs, and photographs won**

| Test damage | trained on clean shrink | trained on blur 1.6 | trained on four mixed |
| --- | --- | --- | --- |
| q = 2, shrink only | +1.05 (11) | -11.85 (0) | +0.06 (7) |
| q = 2, blur 1.6 | +0.32 (11) | +3.04 (11) | +0.51 (11) |
| q = 2, blur 1.6, noise 8 | -1.18 (0) | -11.15 (0) | +0.10 (8) |
| q = 2, noise 8 | -1.75 (0) | -14.45 (0) | -0.38 (0) |
| q = 4, shrink only | +0.57 (11) | -1.07 (0) | +0.41 (11) |
| q = 4, blur 1.6 | +0.69 (11) | +1.27 (11) | +0.52 (11) |
| q = 4, blur 1.6, noise 8 | -0.61 (2) | -3.28 (0) | -0.11 (5) |
| q = 4, noise 8 | -0.85 (0) | -4.38 (0) | -0.27 (2) |

Takes 6 to 12 s and has no random training. It carries sections 5 and 10: the learned layer beats cubic on every photograph under the damage it was fitted for, and the same recipe fitted for a stronger blur loses 12 dB.
Training on a mixture is safer and gains less. **Changed after a first attempt:** patch 7 x 7 became 5 x 5 and every fifth pixel is used for fitting, only to fit the time limit; no score had been seen.

**C. Digit world, q = 4 (4,000 random cases per row)**

| Noise | error of the average | of a random fair answer | ratio | best guess of the digit right | random fair answer right |
| --- | --- | --- | --- | --- | --- |
| 0.05 | 0.0009 | 0.0018 | 2.01 | 1.000 | 1.000 |
| 0.10 | 0.0252 | 0.0505 | 2.00 | 0.973 | 0.958 |
| 0.15 | 0.0618 | 0.1240 | 2.01 | 0.877 | 0.827 |
| 0.20 | 0.0912 | 0.1790 | 1.96 | 0.778 | 0.696 |
| 0.30 | 0.1306 | 0.2595 | 1.99 | 0.580 | 0.461 |

Without noise all 90 small pictures differ, so noise is what makes answers compete here; the page says so and keeps the noise-free case for section 2. Blending average + b (random answer - average) costs (1 + b^2) times the least error: measured 0.0593, 0.0740, 0.119 for b = 0, 0.5, 1; distance to the nearest real digit 0.144, 0.104, 0.
**The check:** at noise 0.15, 518 of 3,000 fair answers show the wrong digit, and 97% of those still agree with the input within its noise (limit: the 99% point for 12 pixels).

**D. Restoration with an exact denoiser (no training error), 100 steps.** Projecting onto the input at every step gives a residual of exactly 0. For a 5 with noise 0.02, where the input leaves no doubt (exact chance 1.00), it drew a 5 in 26% of 600 runs, 38% with each stretch walked five times;
the pictures are not digits of the set (distance 0.18 and 0.14). Letting the denoiser see J brings the draws close to the exact chances (figures in the note below; 200 draws per case). So **a check that the method enforces carries no information.** The useful checks are the residual *before* it is forced (0.17 to 0.22 against noise of 0.10 and 0.15), several draws side by side, and knowledge of the digit's real chances.
Note: exact chances for the noisy 8 were 5: 0.10, 6: 0.61, 8: 0.28; draws gave 0.08, 0.54, 0.38. A second case (5, noise 0.2): exact 0: 0.39, 5: 0.12, 6: 0.18, 8: 0.29; draws 0.41, 0.09, 0.20, 0.28. A discrete world is harsh on projection, because a digit cannot be half chosen; the page must say so and must not carry the rate over to photographs.
My first noise-scaled variant is **not** a checked copy of DDNM+ and will not carry that name unless it is.

**E. Equal PSNR, coffee photograph (RMS error about 10 codes, PSNR 28.1 to 28.2; SSIM with the original paper's window)**

| Fault | SSIM |
| --- | --- |
| all codes + 10 | 0.979 |
| more contrast | 0.866 |
| blur | 0.840 |
| noise | 0.633 |
| one small square inverted | 0.990 |

The one fault that changes what the picture *says* has the best SSIM. Moving the picture by one pixel gives 24.64 dB and 0.774 with no visible change.
By hand: true [50 110 50 110]; [60 120 60 120] scores 0.993, flat [80 80 80 80] scores 0.061, [70 90 70 90] scores 0.622.

**F. Deblurring by one formula, coffee crop, true blur 2.0, noise 2 (input 24.72 dB).** Dividing by the blur without restraint multiplies some errors by about 10^17. With a smoothness penalty of 0.01: assumed 1.5, 26.42; 2.0, 27.34; 2.5, 25.75; 3.0, 22.22 dB. Too much blur is worse than too little here; at a penalty of 0.1 the two sides are nearly equal, so the page may not call it a law. The penalty was varied on this same picture, for illustration only.

**G. Real blurred clock.** Horizontal blurs of 9 to 40 pixels were tried. No width makes the dial readable; ripples appear instead. There is no true picture, so no score. It is shown as what it is: an even horizontal movement is not what the hand did.

## 6. Runs worth doing in stage 2 (none waited for; steps, schedule and seeds fixed before each run)

| Run | Question | Set-up | Expected | Why it matters |
| --- | --- | --- | --- | --- |
| R1 small network | Do hidden layers add to one learned layer? | 4 convolutions, 32 channels, q x q outputs; q = 4; five folds x (clean, mixed) x 2 seeds; 4,000 steps | not timed: 500 steps did not finish in 58 s on the loaded CPU, so time a slice first, then queue one fold per call | section 5; can it handle noise that the linear layer cannot? |
| R2 losses | What does an adversarial or feature term change? | R1 network, two folds, squared error / + feature / + adversarial, 2 seeds | same, GPU queue | section 8; report PSNR, SSIM, strength of fine detail against real photographs, residual to the input. If unstable or no difference: say so and rest on the published table |
| R3 projection, gradient guidance, conditioning | table D for all 90 pictures, more noise levels | digit world, NumPy | 1 to 2 min | removes the choice of three hand-picked cases |
| R4 tiles | At which overlap is the seam exactly 0? | R1 network; then the same with one whole-picture average layer | seconds | section 12, with the null case |
| R5 fair table and table B | final programmes | as above | under 1 min | sections 3, 5, 10 |

Order: R5, R3, R1, R4, R2. If the queue stays long, the lesson stands on A to G, and R1 and R2 shrink to one fold with that said on the page. A first attempt at R1 was withdrawn unrun from both queues (about 20 jobs ahead). **No network result exists yet; nothing may be written as if it did.**
Test photographs are used once per fold with settings fixed beforehand; nothing is chosen on them.

## 7. Foundational drawings (each before the prose or code that uses it)

1. **The recipe as pictures:** a 16 x 12 digit, blurred, 4 x 3, noisy, all drawn to the same outer size with their real pixel squares; one row of values under it.
2. **One formula, four problems:** the same digit with noise only, blur only, holes, shrink; what A keeps in each.
3. **Two pictures, one pixel:** the two 2 x 2 squares, arrows to 100; beside them the difference that vanishes.
4. **Where enlarged pixels read:** ruler of 3 small pixels over 6 enlarged ones (DI's drawing, reversed).
5. **Four channels into one block:** four coloured 2 x 3 maps, and a 4 x 6 picture in which each 2 x 2 block holds one value of each colour. The field's standard picture.
6. **Five faults, one PSNR:** crops of coffee with an error map each.
7. **The two pictures and the grey between them:** distances 60, 60 and 120 on a line; squared costs beneath.
8. **Real against faithful:** error across, distance from real digits up; the points of table C; blends as a curve.
9. **What a feature loss compares:** two shifted edges, far apart in pixels, near in edge strength.
10. **Assumed blur too small, right, too large:** three crops with ripples visible.
11. **What the input fixes and what it leaves open:** a picture = its block averages + a part that averages to zero.
12. **Tiles with overlap:** receptive field drawn on the seam.

Photographs carry a caption naming what is generated damage and what is real.

## 8. Labs (live models, no prediction gates)

| Lab | Question | Model | Controls | Null case |
| --- | --- | --- | --- | --- |
| 1. Which digit was it? | How sure can anyone be? | exact chances over 90 pictures; shows J, bars for ten digits, the average, the most likely picture | digit; noise; new noise | noise near 0: one bar, average is sharp |
| 2. Average or a real-looking digit | What does looking real cost? | average + b (draw - average); error over all cases and distance to the nearest real digit | b; new draw | when the input leaves no doubt, b changes nothing |
| 3. Guess the blur | What does a wrong guess look like? | live Fourier deblurring of a generated 64 x 64 label | assumed width; strength of the penalty | assumed 0 returns the input |
| 4. It matches the input. Is it right? | What does the check prove? | exact denoiser in the page, projection against seeing the input, 12 draws each, residual beside every draw | method; noise; new draws | a digit whose small picture is unlike all others: with "sees the input", all draws agree |

Lab 4 needs about 35 million multiplications per dozen-odd draws; to be timed. Sweep every state for overlaps, NaN and rounding to 0.

## 9. Programmes (`public/learn-code/super-resolution/`)

| File | Job | Data | Expected time |
| --- | --- | --- | --- |
| `damage.py` | recipe by hand; two pictures; four kinds of damage; the squared-cost arithmetic | generated | seconds |
| `fair_baseline.py` | table A | photographs | under 1 min |
| `scores.py` | PSNR and SSIM from scratch, checked against scikit-image; five faults | coffee | seconds |
| `learned_layer.py` | rearrangement from scratch against `PixelShuffle`; least-squares layer; table B | photographs | about 15 s |
| `small_network.py` | R1, R4; CPU by default, short mode | photographs | to be timed |
| `digit_world.py` | table C and the check | generated | under 1 min |
| `wrong_blur.py` | deblurring, clock | coffee, clock | seconds |
| `one_denoiser.py` | table D | generated | 1 to 2 min |

**Ownership.** Scratch: shrink, PSNR, SSIM, rearrangement, least-squares layer, Fourier deblurring, exact chances, projection. Reused: DI's resize weights. Library: Pillow, `structural_similarity` with the settings its page gives for the original paper, `PixelShuffle`, `Conv2d`. A pretrained diffusion upscaler is shown as labelled code **not run** (no weights here), or left out if the call cannot be checked against its documentation.

## 10. Beliefs to meet

| Belief | Where it is met |
| --- | --- |
| Super-resolution recovers what the camera lost | 2, 6 |
| Sharper means more accurate | 7, table C |
| Higher PSNR looks better | 4, 8 |
| SSIM is what people see | 4: inverted square 0.990 |
| It shrinks back to the input, so it is right | 7, 11: 97% of wrong digits pass |
| The network knows the blur | 10: -11.85 dB |
| Interpolation adds detail | 3 |
| Tiles are only a memory setting | 12 |

## 11. Practice (tasks only; solutions go in the lesson)

1. **By hand.** A new row through a new blur, shrink and noise; then a second sharp row with the same result.
2. **By hand.** Three possible pictures with unequal chances: least squared-error answer, its cost, the cost of a fair random answer.
3. **Audit.** A paper's table compares its method with "bicubic"; the evaluation code is given. Find three unequal conditions and say which way each pushes.
4. **Rearrange.** Track one channel of a nine-channel map; repair a program whose blocks come out transposed.
5. **Diagnose.** Three failed restorations (ripples, softness, a grid pattern) and a list of settings; name a cause and a test for each.
6. **Main task.** Restore a picture with missing columns *and* noise: write A, a baseline, a check of the residual that respects the noise, and a report of what stays open.
7. **Decide.** Four requests (family print, meter reading, lesion size, plate in a car-park video): accept, accept with a label, or refuse, with reasons.
8. **Deeper.** Two frames shifted by half a small pixel: how many unknowns are left?

Check before handing over: numbers of tasks 1, 2 and 8 against body, drawings and every lab state. Task 6 must not be solved by `damage.py`.

## 12. Claim ledger (all opened 23 December 2026)

"Text" = the paper's own text was read at the place named. "Summary" = a tool read the page and answered questions; **open the cited lines before publishing.**

| Claim | Source | Read |
| --- | --- | --- |
| For squared error, perfect realism never needs more than twice the least error (3 dB); drawing from the posterior attains twice; the bound is generally not tight | Blau & Michaeli, arXiv 1711.06077, theorem 3 | text |
| Best trade-off curve; interpolation between two estimators is optimal; drawing from the posterior is often not the best realistic answer. So the page calls lab 2's blend *a* path, not the best one | Freirich, Michaeli & Meir 2021, arXiv 2107.02555, theorems 1 and 3 | summary |
| Rearrangement layer, r^2 cheaper than working on the large grid; no nonlinearity after the last layer; luma only | Shi et al. 2016, arXiv 1609.05158, 2.2 and 3.1 | text |
| SRGAN x4, BSD100: PSNR bicubic 25.94, SRResNet 27.58, SRGAN 25.16; mean opinion 1.47, 2.29, 3.56, original 4.46; 26 raters; luma, 4 border pixels cut | Ledig et al., arXiv 1609.04802, table 2, 3.1, 3.3 | text |
| Feature loss formula; lower PSNR and SSIM, faint cross-hatch pattern | Johnson et al. 2016, arXiv 1603.08155, 3.2, 4.2 | summary |
| LPIPS; agreement with people: people 73.9%, squared distance 63.2%, SSIM 63.1%, tuned AlexNet 68.9%, mean of six sets | Zhang et al. 2018, arXiv 1801.03924, 3, 4.1 | summary |
| SSIM: 11 x 11 Gaussian window, 1.5; "Boat" pictures of equal squared error 210 | Wang et al. 2004, reprint at cns.nyu.edu, figure 2, section III | text; K1, K2 confirmed in a figure caption and in 2006.13846 |
| SSIM can mislead, also as a loss | Nilsson & Akenine-Moller, arXiv 2006.13846 | summary |
| Damage recipe blur, shrink, noise, JPEG, applied twice; limits listed | Wang et al. 2021, arXiv 2107.10833, 3.1 to 3.4, figure 11 | text (partly) |
| Networks trained on made-up blur gain little on real pairs: x4 RCAN 28.28 against bicubic 27.99; trained on real pairs 28.88 | Cai et al. 2019, arXiv 1904.00523, table 2 | summary |
| A right blur matters more than a clever prior (2013, hand-made priors) | Efrat et al., ICCV 2013 | abstract through search only |
| Projection A+J + (1 - A+A) guess; needs the damage known and linear; noise must be estimated | Wang, Yu & Zhang 2022, arXiv 2212.00490, 2.2, 3.1 to 3.3, appendix C | summary |
| Gradient guidance uses an approximate likelihood | Chung et al. 2022, arXiv 2209.14687, 3.1 | summary |
| Giving the small picture to the model by stacking it; faces 16 to 128: PSNR regression 23.96, SR3 23.04; check residual reported | Saharia et al. 2021, arXiv 2104.07636, 2.4, tables | summary |
| Error in what the input fixes and in what it leaves open, defined separately | Bhadra et al. 2021, arXiv 2012.00646, III | summary |
| 2020 fastMRI challenge: radiologists saw false vessels; such pictures still had high SSIM | Muckley et al., arXiv 2012.06318, III-C, IV-C | summary |
| Matching distributions can add or remove medical findings | Cohen et al. 2018, arXiv 1805.08841 | abstract |
| Scanners that swapped digits (2013), caused by reuse of similar-looking patches in compression. Not a neural network: say so | David Kriesel's report, dkriesel.com | summary |
| *State of Washington v. Puloka*, 2024: AI-enhanced video excluded; date in 2024 reported differently by sources, so give the year only | Greenberg Traurig note, 23 May 2024 | summary; not legal advice |
| Many different faces shrink to the same small one; outputs are invented people and unfit for identification | Menon et al. 2020, arXiv 2003.03808, model card | summary; no face shown |
| NTIRE 2026 x4 challenge: 31 valid teams, still a cubic shrink; restoration track won with 33.73 dB; runner-up of the perceptual track 25.61 dB; same team first in both | arXiv 2604.14558, table 1, 2 | text; check column layout again before quoting scores |
| One-step diffusion restoration: 0.11 s against 11.50 s; weak on small text | OSEDiff, arXiv 2406.08177v3 | summary |
| A dial between fidelity and prompt control | ODTSR, arXiv 2511.17138v2 (26 November 2025) | summary |
| 20 models, 7,080 pictures: too much or wrong detail is now the main fault; crowds, hands and text hardest | arXiv 2603.05010v2 (16 June 2026), 3, 4 | summary; authors to be looked up |
| Usual quality measures follow changed content only partly | arXiv 2512.07037v2 (9 December 2025) | summary |
| `PixelShuffle` shapes; `structural_similarity` settings | PyTorch 2.6 and scikit-image 0.25 documentation | summary; to be run in stage 2 |

Unresolved: whether OSEDiff's timing was taken on one device (summary says A100); who maintains current practice for forensic pictures (no guideline was read, so none is cited).

## 13. Terms and symbols introduced (for nlpcv-terms.md)

- I, J, I-hat; A damage operator; A+ the simplest picture that A turns back into J (block averages spread out); g blur kernel; n noise, sigma its standard deviation (SR = this lesson).
- degradation model (the "damage recipe"); inverse problem; ill-posed: several answers fit; upscaler; sub-pixel rearrangement (pixel shuffle).
- MSE, PSNR = 10 log10(peak^2 / MSE), always with peak, channel and border; SSIM with window and constants.
- average answer (posterior mean); fair random answer (posterior sample); b blend weight.
- residual: RMS of A(I-hat) - J, compared with sigma. "Consistent" = residual within the noise; never a synonym for "right".
- distortion, perceptual quality; feature loss, adversarial loss; blind restoration (damage unknown).
- "Invented detail" on the page; papers say "hallucination". "Faithful" here: true to the scene. In Text Summarization it means supported by the source, which is this lesson's "consistent". The page states the difference. **For the reviewer: is another word better?**

## 14. Opening bridge and ending links

**Opening:** Digital Images showed that enlarging adds pixels, not detail. Phones and repair tools seem to add it. Where does it come from?
**Ending:** GAN Variants (losses that judge patches); Latent Diffusion; Image & Video Editing (filling holes); Metrics for Generative Models (sets of pictures); Medical Imaging (planned); Synthetic Data Generation for Training (planned); Optical Flow (planned; several frames).
**Links others should gain:** Digital Images section 5 and Image & Video Editing section 3 to this lesson.

## 15. Questions for the design reviewer

1. "Faithful" against "consistent" (section 13).
2. Is section 13 of the lesson short enough to stay dated evidence and leave products to Text-to-Image Systems Compared?
3. Classical priors (sparse, patch-based, total variation) have no owner. Propose a topic, or accept a paragraph?
4. Diffusion prerequisite for section 11 only: recall sentence plus link enough?

## 16. Stage 2: settings fixed before the network runs (23 December 2026)

`small_network.py`, q = 2, luma. One 5 x 5 linear layer started at the least-squares solution plus three hidden layers of 32 maps that start by adding nothing (20,588 numbers). Squared error, Adam 0.001 with a cosine schedule, **4,000 steps**,
16 patches of 24 x 24 small pixels, flips and quarter turns. Five folds by photograph, **seeds 0, 1, 2**, all on the graphics card, one seed (five folds) per queue call. Nothing is chosen on test photographs; scores are read after the last step only.
First arm: trained and tested on shrinking alone. Second arm, if the queue allows: trained on the four kinds of damage of `learned_layer.py`. Comparison: the one-layer upscaler fitted on the same photographs, photograph by photograph, mean of three seeds. A 50-step CPU run checked only that the program starts.

## 17. What changed after the design review (23 December 2026)

This section overrides sections 1 to 15 wherever they differ.

### The ten required changes

1. **Forcing the input.** Three named rules (printed equation 14, released code, ordinary DDIM step with 0.85) run with one exact denoiser and one projection on all 90 noise-free inputs: right digit 36, 83 and 96%, difference from the input 0 for all. The lesson drawn is that an enforced check is uninformative. The page says 90 separate pictures are a harsh test and does not rank the rules on photographs. No noisy input is used with the noise-free method.
2. **Factor two.** Conditions stated (squared error, averaged over cases, true chances, independent of the truth given the input). Twice is a ceiling for perfect realism, not the price of every realistic method. The 0.05 noise row is not on the page.
3. **Wrong digits.** The random-digit rate (9.6% at noise 0.15) stands beside the 98.0%, with the reason.
4. **Grid cost** measured with the kernel fixed: 1.05 dB (q = 2), 1.00 dB (q = 4) over nine photographs.
5. **SSIM.** Settings stated, four-pixel example called one plain window, map shown under each fault, the square's place disclosed, five of nine photographs where a brighter picture scored higher than the square stated.
6. **One scoring rule** stated in the table captions; per-photograph range beside mean gains.
7. **Network run.** See section 19. The page was written to stand without it.
8. **Sources.** Only sources whose lines were opened are cited (table below). Dropped: Efrat, Freirich, ODTSR, Bhadra, the 2025 no-reference metric study (read, not needed).
9. **Core and deeper.** Core is 1 to 7, 9, 10 and 12; deeper is 8 and 11. Tiles are a part of section 5. Three labs; the diffusion draws are a still.
10. **Invented detail** is shown only on drawn digits and a made-up label. No face, plate or scan is shown; people in the court report are not named.

Words: "consistent with the input" and "true to the scene". "Faithful" is not used for pictures.

### Photographs

Final set of nine: coffee, cat, hubble, tissue, brick, grass, gravel, coins, temple. Removed for licence reasons, and all folds rerun once: rocket (source page CC BY-NC 2.0) and scikit-learn's flower (credit and licence conflict). Moon was never in the final set.

| Shown on the page | scikit-image's note | Original page |
| --- | --- | --- |
| coffee (crops, luma, damaged and restored) | CC0, Rachel Michetti | the note names none |
| clock | public domain, Stefan van der Walt | the note names none |

The other eight give numbers only and are not copied. brick: ambientCG "Bricks 025" states CC0. coins: source page not checked, so it is not shown.

### Sources read at the cited lines

| Claim | Source |
| --- | --- |
| Factor two as an upper bound | Blau and Michaeli, arXiv 1711.06077, theorem 3 |
| 25.94/1.47, 27.58/2.29, 25.16/3.56, 4.46; 26 raters | SRGAN, arXiv 1609.04802, table 2 and rating section |
| Cross-hatch pattern, lower PSNR | Johnson et al., arXiv 1603.08155 |
| 27.99, 28.28, 28.88 at 4 times | RealSR, arXiv 1904.00523, table 2 |
| Second-order random mixture | Real-ESRGAN, arXiv 2107.10833 |
| Few false vessels, two finalists; SSIM 0.955 to 0.965 | fastMRI 2020, arXiv 2012.06318, figure 1 and results |
| Imaginary people, many faces | PULSE, arXiv 2003.03808, model card |
| 6 into 8, reused patches | Kriesel 2013 |
| Ruling, "opaque", maker's advice | NBC News, 2 April 2024 |
| Projection, equations 13 and 14, 4.1 | DDNM, arXiv 2212.00490; code commit 350ea477, `functions/svd_ddnm.py` lines 59 to 65, `eta` 0.85 in `main.py` line 42 |
| Gradient steps; input as extra channel | DPS 2209.14687; SR3 2104.07636 |
| Burst with small offsets | Wronski et al., arXiv 1905.03277, abstract only |
| 31 entries, 33.73 dB first on both tracks, 25.61 dB second for looks and 25th for closeness | NTIRE 2026, arXiv 2604.14558, results table |
| 0.11 s and 11.50 s, small scene text | OSEDiff v3, arXiv 2406.08177v3, table 2 and limitations |
| 20 methods, 7,080 pictures, over-generation | arXiv 2603.05010v2 |
| Elad et al. 2301.03362, Daras et al. 2410.00083 | read in part at the design stage (section 4: headings, and Elad sections 1 to part of 8); in stage 2 only the titles were checked again. Listed as further reading; the page makes no claim from them beyond a one-line description |

## 18. The network run: waiting on 23 December (overridden by section 19)

`small_network.py` (section 16) waited about 55 minutes in the graphics-card queue with ten jobs ahead, so its three jobs were withdrawn before any started. A 50-step check on the processor is the only time it ran. It is **not shipped**, no number from it is on the page, and the mixed-damage arm was not tried either. The page therefore shows a learned upscaler of one linear layer only, says that published networks add nonlinear layers and score higher (ESPCN, SRGAN table), and measures nothing about them. The programme is kept outside the repository, in the session scratchpad (`superres/unrun/`), and can be run later under the settings of section 16.

## 19. The network run, 24 December 2026

Overrides section 18 and point 7 of section 17. The coordinator ran `small_network.py` under the settings of section 16, unchanged: clean shrinking only, five groups, seeds 0, 1, 2, 4,000 steps, graphics card, 310, 287 and 290 s. A short trial of seed 9 measured speed only. The mixed-damage arm was not run.

**Scores.** Shrinking only, mean of nine: network 30.93, 30.94, 31.12; one layer 30.73; cubic a = -0.75 29.90. Average of the three seeds over the one layer +0.26 dB (0.09 to 0.45), 8 of 9; over the cubic +1.10 (0.84 to 1.37), 9 of 9. With blur +0.00, with noise -0.01, with both -0.04 over the one layer. All values: `small_network.py.stdout.txt`.

**A fault in five of the fifteen trainings.** Coins gave 28.32, 28.32 and 29.50. Checks, all on the processor:

- The seed reaches what it should. First-layer starting weights of the three seeds are uncorrelated (0.01, 0.04, -0.05) and none of the 16 first patches agrees. The start of the linear part and the zeroed last layer are the same for all seeds by design.
- The linear part trained alone on the very batches of each run (`--linear`) scores the same as the whole network, to 0.004 dB in all four conditions, for seed 0 in groups 0, 1, 3 and seed 1 in groups 0, 3. In the other ten the largest difference is 0.212 dB or more.
- Repeats of those five trainings, watched for 201 steps, show all 32 maps of the last hidden layer at zero on every training picture by step 51, and still at step 201. They get no gradient there. Seed 2 kept some in groups 0 and 3.

So these runs are separate, but five of them ended as a linear layer. The page keeps the planned averages, says what they contain, and gives seed 2, the only one with working hidden layers in all groups, against the linear part trained alone: +0.33 dB, from -0.36 to +1.18, ahead on 6 of 9. Why the maps switch off so early was not tested. The linear part trained by steps scores 30.80, 0.07 above the least-squares fit.

**Tried, no test score computed:** a slope of 0.1 below zero (leaky ReLU). In two of the failing trainings (seed 0 group 3, seed 1 group 0) the hidden layers still added something after 201 steps. A full run with it needs the graphics card and was not started.

## 20. The repaired run, 24 December 2026

Approved by the coordinator. The plan below was written and hashed at 06:49, before the first job started at 08:31 (plan SHA-256 27625e28...7eb4, program 1f71f905...b720; both unchanged since).

```text
PLAN FOR THE REPAIRED RUN, written 24 December 2026 before its first job.

Known when this was written: all scores of the first run (ReLU), including seed 2, the only seed whose hidden layers stayed on in all
five groups. The repair was chosen from training behaviour: 201-step repeats on training pictures for seed 0 / coins group and
seed 1 / coffee group, no test score computed. A 3-step plumbing test of this program ran in a throwaway folder; its scores mean nothing.

1. SETTINGS. small_network.py --slope 0.1, seeds 0, 1, 2, one job each, graphics card. Same as the first run in everything else: start at the
   least-squares layer, last hidden layer at zero, 32 maps, squared error, Adam 0.001 with cosine schedule, 4,000 steps, 16 patches of 24 x 24,
   same seeds and so the same patches, clean shrinking only, five groups, same nine photographs, same four tests, scores read after the last step.
   Nothing else is changed, whatever comes out. A job that is cut off is started again with the same seed; nothing else is run twice.

2. HEALTH, from training pictures only (96 x 96 corner of each), at the end of each of the 15 trainings:
   - per hidden layer: how many of its 32 maps take both signs (a map with one sign everywhere does not bend, with any slope);
   - how much the hidden layers add, in codes (root mean square, constant part removed).
   A training is HEALTHY if every hidden layer has at least one map with both signs and the hidden layers add at least 0.1 codes.
   Otherwise it FAILED. A failed training is reported and not repeated. It stays in the main result; a mean without it is shown second.

3. MAIN MEASURE. Shrinking only, PSNR: network minus its linear part trained alone on the same patches (network-linear-*.json, already
   computed), averaged over the three seeds for each photograph, then over the nine; 95% interval by drawing whole photographs (interval()).
   - AHEAD: the interval lies above 0.   - BEHIND: it lies below 0.   - NOT SETTLED: it contains 0.
   Beside it, always: every photograph and seed, the mean of each of the five groups, and on how many of nine photographs it is ahead.
   Second: the same against the least-squares layer and the cubic with a = -0.75, and all of it for blur, noise and both, same words.
   What the page says:
   - ahead: "Working hidden layers gain X dB on these photographs", with the range and what the first run would have said.
   - behind: "They cost X dB here"; no excuse is offered as a cause unless it is tested.
   - not settled: "Nine photographs do not settle it", with the interval. No lean is claimed beyond the count.
   - and if the interval lies within 0.05 dB of 0: "Hidden layers that work add nothing you would notice here."
   Nothing is concluded about large published networks in any case.

4. ORDER ON THE PAGE. The repaired run answers "what do hidden layers add". The first run stays, with its numbers, as the example of a
   silent fault. The page says that the repair was chosen after the first scores were known, from training behaviour, not from test scores.

Weights of all 15 trainings are saved. Coins may be looked at privately; on the page coins is numbers only.
```

**Health.** All 15 trainings healthy: 32 of 32 maps of every hidden layer take both signs at the end; the hidden layers add 3.2 to 3.8 codes. None failed, none was repeated. 216, 214 and 202 s up to the last group.

**Main result: AHEAD.** Network minus its linear part trained alone, shrinking only: +0.40 dB (0.14 to 0.68), 7 of 9 photographs; by photograph -0.04 (tissue) to +1.24 (coins). By seed +0.43, +0.43, +0.33. Coins, Hubble and gravel make up 80% of the sum. By group (seeds 0, 1, 2): coffee and grass 0.35, 0.33, 0.08; cat and brick 0.19, 0.20, -0.03; temple and gravel 0.37, 0.38, 0.35; coins and tissue 0.58, 0.62, 0.59; Hubble 0.90, 0.86, 0.94.
Over the least-squares layer +0.46 (0.21 to 0.74), 9 of 9; over the cubic a = -0.75 +1.30 (0.97 to 1.62), 9 of 9.

**Other damage,** over the linear part alone: blur +0.02 (-0.00 to +0.04), not settled and within 0.05 dB of zero; noise -0.14 (-0.25 to -0.01), behind; both -0.12 (-0.17 to -0.07), behind.

**First run against the same rival:** +0.20 (0.03 to 0.38), 6 of 9.

The scores were computed again from the saved weights on the processor: no difference at four decimals. Coins were looked at privately: the linear layer leaves a dark rim around each coin that the networks do not. This is one crop and not on the page.
