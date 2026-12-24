# Synthetic Data Generation for Training: research and design record

Topic id `synthetic-data-generation-for-training`, title kept exactly: "Synthetic Data Generation for Training". Level advanced. Stage 1 (design), 24 December 2026. Author record, not an independent review. No lesson file, no manifest entry, no training yet.
The catalogue gives a title and level only. There is no topic note, so the scope below comes from the module brief and this research.

## 1. Goal and overlap

**Goal in one sentence:** the learner can make pictures whose labels come free, find out on real pictures whether they help, choose how much to mix in, and recognise when they do harm.

**No published lesson reaches this goal.** Published lessons reach neighbouring ones:

| Lesson (state in `lesson-manifest.json`) | What it already teaches well | What this lesson does |
| --- | --- | --- |
| Image Classification (published), § 5 and § 10 | augmentation as a claim about labels, with measured recipes; "what the generator builds in"; swap test; split by source; the UCI digits by writer | links it for augmentation. Augmentation starts from a real labelled picture; a made picture does not. One sentence, then used as an arm to beat |
| Computer Vision Libraries; Convolution, Pooling & Receptive Fields (published) | label-safe transforms in code; built-in tolerance to shifts | link only |
| Imbalanced Learning (published), § 5 | SMOTE: new rows between old rows | one link in § 6: a generator fitted to a few pictures shares its limit |
| Synthetic Data Generation for Pre-Training (published) | text made by a language model, verifiers, filtering, mixing by token, families, and § 10 on repeated generations losing categories | link for text and for model collapse. Not re-taught |
| Evaluation Metrics for Generative Models (published) | Fréchet distance and its small-sample bias, precision and recall of a set | link; § 3 uses task-based measures instead |
| Bias-Variance Tradeoff & Learning Curves (published) | squared bias + variance | § 4 reuses it for made (biased) against real (few) |
| Semantic, Instance & Panoptic Segmentation; Object Detection (published) | masks, boxes, their scores, giveaway checks on drawn scenes | their label types appear as free labels in § 1 |
| Denoising Diffusion Probabilistic Models (published), digits section | how a generator works; its copy check | link. **Its digit model was fitted to `optdigits.tes`, our test file, so its samples may not be used here** |
| Text-to-Image Systems Compared; Super-Resolution (published) | products; invented detail | link |
| Sim-to-Real Transfer & Domain Randomization (planned) | robots, policies, physics | "(planned)", one sentence |
| Synthetic Data Quality Evaluation (Fidelity, Utility, Privacy); Differential Privacy in ML; Synthetic Data & Self-Improvement Loops (all planned) | scoring synthetic data in general; formal privacy; loops | "(planned)", one sentence each |

**Prerequisites, exact titles (all published):** "Digital Images, Sampling, Color & Geometric Transforms"; "Image Classification"; "Bias-Variance Tradeoff & Learning Curves". Recalled in one sentence with a link: "Convolution, Pooling & Receptive Fields"; "Evaluation Metrics (Precision, Recall, F1, AUC-ROC, AP, R², MAE)"; "Evaluation Metrics for Generative Models (FID, IS, CLIP Score)"; "Hypothesis Testing & Confidence Intervals".

## 2. Running example, data and words

**Story.** A club has boxes of old paper forms with handwritten digits. Somebody has labelled 50 of them. A program can draw ten thousand digits in minutes and knows the name of each. Does that help to read the forms?

**Real target.** Optical Recognition of Handwritten Digits, Alpaydin and Kaynak, UCI, CC BY 4.0, DOI 10.24432/C50P49. Real people wrote on paper forms, and the forms were scanned. `optdigits.tra` has 3,823 digits by 30 people, `optdigits.tes` 1,797 by 13 others. Both are already in `public/learn-code/image-classification/`. scikit-learn's `load_digits` is `.tes`. Rows carry no writer name.
Always called "real handwriting, scanned", never "photographs". The page says that nothing here measures photographs.

**Why it suits the lesson.** The file's own note says how a scan became 64 numbers: a 32 × 32 yes/no bitmap, cut into 4 × 4 blocks, with the ink pixels counted (0 to 16). Our renderer repeats that measurement step for step. What remains different is mostly *how people write*, which is the gap worth seeing.

**Words (new; proposed for nlpcv-terms.md)**
- made picture: any picture used for training that no camera or scanner recorded. **drawn**: by our stroke program. **rendered**: by a program from a described scene. **generated**: by a trained generative model. **real**: photographed or scanned.
- scene record: the list the renderer draws from; labels are read off it.
- setting, range: a number the renderer draws at random, and its limits. domain randomisation: vary settings widely, even past realism, so that the real picture is one more variation.
- appearance gap: same content, looks different. content gap: what is shown, or how often, differs.
- look set: real pictures the author may look at while building the renderer. It costs labels, so it is counted.
- telling-apart test: a classifier trained to say made or real.
- w: share of made pictures in training. g: gap of the made source. v: variance of the real estimate. All local to this lesson.
- "a second drawn world" for any second generator setting. Never "real".

**Split, fixed (seed 2026), before any score**
| Part | Rows | Use |
| --- | --- | --- |
| look set | 50 of `.tra`, 5 per digit (`default_rng(2026)`, first 5 of a permutation per digit, digits 0 to 9 in order) | building the renderer; already seen |
| development | 200 other rows of `.tra`, 20 per digit | choosing every setting of every arm |
| few real | from the remaining 3,573 rows: 25 draws of 50 digits, 5 per digit | draws 0–4 for choosing, 5–24 for the result |
| test | all of `.tes`, 13 other writers | opened once |

Not hidden: the arms use 50 labels, plus 200 to choose, plus 50 looked at for the renderer. A control trains on the 50 *and* the 200, because that is the honest rival. Development shares writers with the few real digits and the test does not.
Prior exposure: Image Classification scored other models on `.tes` (nearest neighbour with 3,000 real digits: 0.977 to 0.981), and the UCI note prints 98.00% for 1-NN with all 3,823. I have read those figures. I have scored nothing on development or test.

## 3. What was run at this stage

Drawing plus nearest neighbour against the **look set only**. No fitting, no development or test row, processor only, 28 s. Prototype in Appendix A.

| 500 drawn digits | Mean ink (real look set 323.6) | Of 50 real digits, nearest drawn one has the right name | Median distance |
| --- | --- | --- | --- |
| one way each, no variation | 249.5 | 33 | 40.3 |
| narrow ranges | 261.5 | 38 | 32.8 |
| middle | 260.5 | 37 | 30.7 |
| wide | 268.8 | 34 | 28.2 |
| very wide | 268.6 | 24 | 31.4 |
| the other 49 real digits | – | 44 | 26.8 |

What this decided:
1. The renderer is good enough to be interesting and bad enough to be honest.
2. Range has a middle. With no variation or too much, fewer names are right. Narrow and middle differ by one digit in 50, which is no difference.
3. The look set showed three things I had not drawn: our ink was too thin (a pen of 4 to 6.5 gives 326.4), real 1s are **fat blocks** because the scan was stretched to a box, and many 4s are looped. Four of five look-set 1s were called 4.
4. In the very wide range many drawings no longer show their digit: a 6 becomes a slash. That is a wrong label made by us.
5. Drawing takes about 4 to 5 ms per digit, so 10,000 take under a minute.

**Two renderers, both kept.** R1: written before looking (pen 3 to 5). R2: changed only from the look set, namely the pen 4 to 6.5, the width rule for 1, a looped 4, and a 7 with and without a bar in equal parts. R2 is frozen, with a file hash, before the first development score. If R2 fails, it is reported and not repaired.

## 4. Outline: seven teaching sections and practice

Opening (plain `Prose` after the route note): the 50 forms, the ten thousand drawn digits, and a row of ten pictures, five real and five drawn, labelled as such.

| § | Needs | Main idea | Question that leads on |
| --- | --- | --- | --- |
| **1. The program knows the answer** | pixels, edge coordinates | A renderer turns a scene record into a picture, and labels are read off the same record. Figure: one small ray-cast table scene as picture, object map, depth and boxes. Then one digit from strokes to ink to 8 × 8 counts. **Free is not right.** Hand case: a mug box [1,1,5,5] with a plate over x ≥ 2. The record says 16 pixels, the picture shows [1,1,2,5], 4 pixels, box IoU 0.25. Which one is "the" box is a rule you must write down. Lab 1 | The label can be right for the record and wrong for the picture. Which drawings should we make? |
| **2. What to vary, and how far** | § 1 | One setting per real cause of variation. Ranges too narrow miss real digits, ranges too wide break labels. Domain randomisation, with Tobin and Tremblay. Adding a range is cheap; a *kind* nobody thought of (looped 4, barred 7) is not in any range. Lab 2 | We chose ranges by eye. How far from real are we? |
| **3. Measure the gap where it matters** | § 2 | Three tests that answer different questions. (a) Four cells: train drawn or real × test drawn or real. A high score on drawn test pictures says nothing about real ones. (b) Per digit: where is the loss? (c) Telling-apart test: near 0.5 means *this* classifier finds no difference; near 1 does not mean the pictures are useless. Appearance and content gap. R1 against R2 | Drawn pictures are many and slightly wrong, real ones right and few. How do we combine them? |
| **4. Many and biased, few and right** | bias and variance | Hand case, Lab 3, and what "share" means in a batch. § 5 below | Does the digit reader behave like this? |
| **5. The test on real handwriting** | all above | Plan, results digit by digit, floors, then totals, then the difference. What was built in. One paragraph for each possible outcome is written beforehand | Our program was written by hand. What if a trained model makes the pictures? |
| **6. Pictures from a generative model** | § 3, § 4 | The prompt is a wish, not a label. A generator fitted to your 50 digits knows only those 50: if none has a barred 7, no sample will have one unless something else adds it. A large pretrained model adds other people's pictures, at the price of their gaps. Published evidence for and against. Compare with *fetching* real pictures | Suppose the score rose. May we use it? |
| **7. Before you use made pictures** | § 5, § 6 | Harm: wrong labels at scale, groups left out, shares copied from settings, real data watered down. People, privacy, licences. A one-page record: source, version, settings, seeds, filters, share, real test, by group. Rule: test on real, always | practice |
| **8. Practice** | | eight tasks | |

First-pass route: 1, 2, 4, 5. Sections 3, 6 and 7 are full sections and not marked as extras, but can be read second; no core practice needs them.

**Drawings (static).** Opening row; scene → four labels; stroke → ink → counts; mug and plate; same 7 with one setting changed at a time; four-cell table as a grid of pictures; the see-saw of made and real; results by digit (dots for 20 draws); "what a generator fitted to these can and cannot show". No green. Colour: amber = drawn or generated, pale blue = real, everywhere, with words beside it.

## 5. The hand calculation

Take one number that a reader has to learn: the share of 7s with a bar. *Suppose* it is 0.6. The drawing program was set to 0.3, so its gap is g = 0.3, and it can draw as many as we like. Ten real 7s give an unbiased estimate with variance v = 0.6 × 0.4 / 10 = 0.024. Blend them: estimate = w × drawn + (1 − w) × real. The mean squared error is

  E(w) = w² g² + (1 − w)² v.

Slope zero gives **w\* = v / (g² + v)** = 0.024 / 0.114 = 0.21, with E = 0.0189 against 0.024 for real alone. Setting E(w) = v gives w = 0 or **w = 2 w\*** = 0.42. So up to twice the best share still helps, and beyond that it harms.

| g | real 7s | w* | harmful beyond | E at w = 0.5 against real alone |
| --- | --- | --- | --- | --- |
| 0.30 | 10 | 0.21 | 0.42 | 0.0285 against 0.024: worse |
| 0.30 | 50 | 0.051 | 0.10 | 0.0237 against 0.0048: worse |
| 0.05 | 10 | 0.91 | never (2w* > 1) | 0.0066 against 0.024: better |

Conditions stated once: unlimited drawn data, real and drawn independent, one number, squared error. A classifier has no single g, so this gives the *shape* of the trade and not the share to use. Ben-David and colleagues prove a bound of the same kind for classifiers (abstract read).

Batch arithmetic: pour 50 real and 4,000 drawn digits together and a batch of 64 holds 0.8 real ones on average (1.2%). Choose half and half instead, and in 1,000 steps each real digit is seen 640 times and each drawn one 8 times. "We mixed them" is not a full description.

## 6. Labs (three)

| | Question | Model | Controls | Readout | Check |
| --- | --- | --- | --- | --- | --- |
| 1. Draw and measure (§ 1) | When does the drawing stop showing its label? | port of `draw.py`: strokes → 32 × 32 ink → 8 × 8 counts | digit; lean; pen width | ink, counts, label box, "record says 6" | JavaScript equals Python on every lab input and 300 more; 1 leaned hard and 7 as the revealing cases, 0 as the null case |
| 2. How wide? (§ 2) | Which range covers real digits without breaking labels? | saved run of R1 for six widths; nearest of 500 drawn digits to each of the 50 look-set digits | width (six recorded steps); digit | ten sample drawings, right names of 50, the real digits missed | numbers as in § 3, rerun with five drawing seeds so that a one-digit difference is not read as an effect |
| 3. How much made data? (§ 4) | At which share does it help, and where does it begin to harm? | E(w) exact | share w; gap g; number of real ones n | two blocks (gap² part, chance part), curve, best share, break-even share | g = 0 gives w* = 1; large n gives w* near 0; w from 0 to 1 and all axes fixed |

No prediction entry. Each opens with a result.

## 7. The experiment: settings fixed now

**Question:** given 50 real labelled digits and ordinary augmentation, do drawn digits add anything on other people's handwriting?

| Arm | Training pictures |
| --- | --- |
| A | 50 real |
| B | the same 50, changed at random at each step: shift up to 0.5 cell, stretch up to 10%, lean up to 0.15, bilinear on the 8 × 8 grid, times strength |
| C | drawn only (R2), 4,000 per copy out of a pool of 10,000 |
| D | A and C together, share w |
| E | B and C together, share w |

- **Model:** the small network of Image Classification's `digits.py` (two 3 × 3 convolution layers, one max pool, dropout 0.3, linear). Batch 64, AdamW. Same loss for all arms.
- **Chosen for every arm alike** on development, mean over draws 0–4: width 16 or 48; learning rate 0.0005, 0.002 or 0.008; steps 300, 1,000 or 3,000 (saved on the way, so no extra run); and the arm's own knob: strength 0.5 or 1 for B, w of 0.25, 0.5, 0.75 or 0.95 for D and E, with B's chosen strength in E. Near-ties within 0.5 points: fewer steps, then smaller width, then smaller w.
- **One run holds all copies.** `torch.func.vmap` trains many independent copies at once, and a mask makes width 16 out of 48. So choosing takes one short run per arm (5) and the result one per arm (5, draws 5–24).
- **Three extra runs, settings of B or C, no new choices:** real 50 + the 200 development digits with augmentation; C with R1; C with R2 without barred 7s. **13 short runs.** If the queue is long, drop R1 first, then the barless run.
- **Floors beside every score:** always the same digit; nearest neighbour on the same 50; nearest neighbour on the 4,000 drawn; on both together; on the 250 real.
- **Seeds:** copy k uses 1000 + k for weights, order and changes. Steps fixed, never the clock. Every answer of every copy is saved.
- **Device:** all arms on one device. Estimated under a minute per run on the RTX 2060, *not measured*. The published program also runs on a processor with 3 copies.

**Main measure:** E minus B in share correct on `.tes`, paired by draw. Then C minus A, D minus A, E minus "250 real". Intervals resample draws and test rows together. They do not cover other writers (names of writers are missing) or another drawing program, and the page says so.
**Order of report:** recall for each digit, then the commonest mix-ups, then totals, then differences.
**Rule fixed now:** "helped" needs an interval above 0 and a mean gain of at least 1 point; "harmed" the mirror image; anything else is "no clear difference", with the count of draws in which it was ahead.

**What the page says in each case**
| Result | Text |
| --- | --- |
| E clearly above B | made digits added something augmentation did not; name the digits where; compare with 200 more real labels |
| no clear difference | augmentation already gave what drawing gives. The drawing program was not worth writing for these 50 |
| E below B | many slightly wrong pictures pulled the network away; show the digits, and what share development had chosen |
| C below the nearest neighbour on 50 | drawn pictures alone do not replace even 50 real ones here |
| development preferred a w that then lost on the test | say so; it was chosen on familiar writers |

**Built in by our generator, said beside the numbers:** equal numbers of each digit; which ways of writing exist; the loss for barred 7s in the barless run; the exact copy of the UCI measuring step, which makes the appearance gap unusually small; R2 having seen 50 real digits. **Found:** size and sign of the differences on real handwriting.

**Telling-apart test:** logistic regression on 64 counts, 500 real rows of `.tra` without using labels against 500 drawn, half held out, five repeats, for R1 and R2, balanced accuracy, C from {0.01, 0.1, 1} inside the fitting half. One-number checks beside it: total ink alone, width alone.

**Pilot asked for, not run (P1):** time 200 steps of one 60-copy run on random numbers, no digit data. It decides only device and copies per run. No accuracy pilot is needed, since every outcome has a text.

## 8. Programs

| File | Does | Time |
| --- | --- | --- |
| `scene.py` | small ray caster: picture, object map, depth, boxes; hidden-object case | seconds |
| `draw.py` | strokes to ink to counts, R1 and R2, ranges | 10,000 in about 50 s (from the timing above) |
| `gap.py` | ranges against the look set, telling-apart test, one-number checks | under 1 min |
| `share.py` | E(w), best and break-even share, simulation check, batch counts | seconds |
| `mix.py` | one readable copy of the training, made and real by share; runs on a processor | about 1 min, to be measured |
| `study.py` | the 13 runs, saves every answer | see § 7 |
| `report.py` | tables and intervals from saved answers | seconds |

**Ordinary tool:** `torch.utils.data.WeightedRandomSampler` to set the share w, matched against our own batch builder by counts. BlenderProc or Blender is named as the usual renderer, not run and labelled so.

## 9. Published evidence (claim ledger, read 24 December 2026)

"Text" = I read the passage in the paper's own text. "Reader" = read through a page-reading tool that answers questions; recheck wording and digits at build.

| # | Claim and conditions | Source | How read |
| --- | --- | --- | --- |
| 1 | Domain randomisation: enough variability in the simulator that the real world may look like another variation. Position detector for 8 geometric shapes, simulated pictures with non-realistic random textures, 480 real webcam pictures, about 1.5 cm error. Worse below 1,000 textures. Without distractors in training, error with distractors 7.2 against 1.8 cm. Added noise made a negligible difference | Tobin et al. 2017, 1703.06907, §§ III–IV, table II | Text |
| 2 | Cars, Faster R-CNN, 500 KITTI pictures under the "easy" restrictions, AP at IoU 0.5: randomised 78.1, Virtual KITTI 79.7. Fine-tuned on all 6,000 real ones: 98.5, which is 2.1 above real only. Fixed light instead of random: 67.6 against 73.7 in the ablation. Backbone pretrained on real ImageNet, so "never saw a real image" is not true of all its weights | Tremblay et al. 2018, 1804.06516, table 1, figs 6–7 | Text |
| 3 | Appearance gap and content gap as separate problems; learning scene settings from real pictures | Kar et al. 2019, Meta-Sim, 1904.11621 | Reader |
| 4 | Words in photographs read by networks trained on rendered words only; but colours and blended textures came from real training pictures, and the word list held test words | Jaderberg et al. 2014, 1406.2227 | Reader |
| 5 | Faces: 100,000 rendered pictures, 511 scanned people behind the shape model. Labels of renderer and of human annotators differ systematically (jaw line); without label adaptation landmark error on the common 300W set 5.61, far worse than with it. Sampling parts independently gives odd combinations | Wood et al. 2021, 2109.15102, § 4, table 3 | Text; read the "with" value from the table picture at build |
| 6 | ImageNet, ResNet-50, Imagen fine-tuned **on ImageNet's training pictures**. Generated only at 1024: 69.24 against 73.09 real. Real alone 76.39; with as many generated again at 1024 78.12; with nine times as many 73.70, below real alone. At 64 × 64 the gain kept growing | Azizi et al. 2023, 2304.08466, tables 2 and 4, fig. 6 | Reader, table asked for twice |
| 7 | Off-the-shelf generators: scale much worse than real pictures for supervised classifiers, slightly worse for CLIP training; some classes cannot be drawn; most useful when real pictures are scarce or the test differs | Fan et al. 2023, 2312.04567, abstract, §§ 5–6 | Text |
| 8 | Fetching real pictures from the generator's own training set matched or beat its generated ones on five tasks. FGVC-Aircraft: 139,000 fetched +17.8 points, best generated +3.8 (linear probe, CLIP ViT-B/16, Stable Diffusion 1.5) | Geng et al. 2024, 2406.05184, § 4.1 | Reader; the introduction prints other gains, recheck |
| 9 | Newer is not better by itself: ResNet-50 on 100,000 generated pictures of 200 ImageNet classes from class names, real test: 45.5 with Stable Diffusion 1.5 (2022), 9.9 with Qwen-Image (2025), real 73.0. One guidance value, 200 classes. The paper counts its generators as 13 and as 14 | 2602.19946 (2026), table 4 | Reader, first 100,000 characters |
| 10 | Evidence the other way: generated only, four times as many, 79.26 against 77.26 real on ImageNet-100, from a diffusion model trained on that set and steered by DINOv2 features (DINOv2 had other training data). No spread over seeds given | 2605.27495 (May 2026) | Reader |
| 11 | Varying only the 30 to 40% of pictures that are learned late beat varying all, on CIFAR | 2505.21574v3 | Reader |
| 12 | Diffusion models can return training pictures: 94 near-exact copies found by rule and 109 with hand checks, out of 175 million generated from the 350,000 most duplicated examples. A worst-case search, not a rate for ordinary use | Carlini et al. 2023, 2301.13188, § 4 | Text |
| 13 | For **tables**, not pictures: synthetic records without formal privacy left outlying people exposed, and protection was hard to predict | Stadler et al., 2011.07018 | Reader |
| 14 | The best weight between two sources depends on their difference, both sample sizes and model complexity | Ben-David et al. 2010, doi 10.1007/s10994-009-5152-4 | abstract through search only |
| 15 | Licences differ on use as training data. Stability AI Community License (5 July 2024), IV(b): outputs may not be used to create or improve a foundational generative model; free up to US$1 million revenue. FLUX.1 [dev] v1.1.1, 2(d): no claim to outputs, but no training of a competing model | the two licence pages | Reader; not legal advice, reread at build |
| 16 | Randomising a simulator is the same idea as augmentation; a generator trained on the data it is to extend is circular | Torralba, Isola, Freeman, *Foundations of Computer Vision*, ch. 36; dataset bias and cross-dataset tests ch. 35 | Reader |
| 17 | Map of the field: rendering, randomisation, compositing, refinement, privacy | Nikolenko, 1909.11512 | contents and introduction, Reader |

**Canonical references:** 16 and 17. Their ideas and our decision: domain randomisation, dataset bias, cross-dataset test: core. Compositing cut-out objects onto photographs: one paragraph in § 2 (cut edges are a giveaway, as Image Classification says). Making made pictures look real, and adapting features: one paragraph in § 3 that names them and says that content is left untouched. Formal privacy: planned lesson.
Two results that seem to conflict (6 with 7–9, and 10) are shown together: what the generator had been trained on, and how it was asked, differ.

**Not read or not opened:** Blender's licence pages (HTTP 403, so nothing is said about ownership of renders); the body of Ben-David et al. (login page); survey 17 beyond its first third, § 5.1 included; the second parts of 9 and 11. Peer-review status of 9 and 10 unchecked. How NIST's routine stretches and straightens a scan was not read: the fat 1s are an observation on 50 digits, and the page will say so.

## 10. Care

- **People.** Rendered people are built from real scans or photographs; ask who agreed to what. No made face, body or scan on the page. The digits are real people's writing without names.
- **Made is not private.** A generator can return its training pictures (12). "Synthetic" is not a privacy claim. Say what was fitted to whom, and test for near-copies with the held-out rate beside it.
- **Settings are opinions.** Equal numbers of each digit, how often a 7 has a bar: chosen by us, learned as fact. Report by group on real pictures.
- **Licences:** three separate questions: the program or model, the assets (fonts, textures, 3D models), the output and what it may train. We use our own strokes, so no font licence arises. Surface photographs in `scene.py`: skimage brick and gravel, CC0, credited beside the figure.
- **Medical or safety use:** made pictures may help training; the claim needs real cases. Link Medical Imaging (planned).

## 11. Practice (answers here only; keep them off the page body and lab states)

| # | Task | Answer in short |
| --- | --- | --- |
| 1 core | A cup [2,2,8,8] is covered by a book from x = 6; a spoon is wholly hidden. Write labels under two rules | visible [2,2,6,8], IoU 24/36 = 0.67; the spoon has no visible box and belongs only to a "whole object" list |
| 2 core | Share of open 4s: truth 0.3, program 0.1, 20 real 4s. Best and break-even share? Then 100 real | v = 0.0105, w* = 0.208, 0.416; v = 0.0021, w* = 0.050, 0.100 |
| 3 core | 30 real and 3,000 drawn poured together, batch 50, 600 steps. Real ones per batch; looks per real picture; then at w = 0.8 | 0.495; about 9.9; 10 per batch, 200 looks |
| 4 core | Which settings to vary for a parking camera at night, and which range breaks a label | reasoned list; criteria given |
| 5 diagnose | A four-cell table of a traffic-sign project with 0.99 drawn on drawn and 0.61 drawn on real, by class. Two causes and a test for each | content or appearance; change one at a time; criteria |
| 6 diagnose | A team adds samples from a public digit generator and gains 2 points on `load_digits`. What must they check first? | what the generator was trained on: if on `load_digits`, the test has leaked. **Never mention this case in the body** |
| 7 main | Add one way of writing to `draw.py`, predict which digit moves, measure on development, report whatever comes | criteria |
| 8 project | Own object, 60 real pictures, a program or cut-outs, real test by object and place, one-page record | criteria |

Before build, check that no lab state prints practice 2: Lab 3 offers n = 10, 50 and 200 only.

## 12. Endings and links to gain

Further learning: *Foundations of Computer Vision* ch. 35–36; Nikolenko's survey; Tobin et al. as a readable first paper; Geng et al. for the sceptical case.
Links this lesson would like to receive at integration: Image Classification (its "(planned)" mark), Object Detection, Segmentation, Synthetic Data Generation for Pre-Training, Super-Resolution.
Build: port 7377, folder `dist-synthdata`, short name `synthetic-images`.

## 13. Questions for the design reviewer

1. Is scanned handwriting enough as the real target, given that "photographs" cannot be tested here?
2. Thirteen short runs of many copies each, or the ten of the brief? I propose 13, dropping R1 and then the barless run if time is short.
3. Two renderers, with the author's look at 50 real digits counted as a cost: keep, or only R2?
4. Should development stay at 200 digits when "few" means 50? I kept it and added the 250 control.
5. Is the hand calculation on one share close enough to classification, with the condition stated beside it?
6. The generator fitted to 50 digits is argued and drawn, not trained. Enough?
7. Pilot P1 (timing only): approve?

## 14. Stage 2: the design review, resolved (24 December 2026)

This section replaces whatever it contradicts above. The full plan of the experiment is `public/learn-code/synthetic-images/test-plan.md`, written before the first network was trained.

| Review | What was done |
| --- | --- |
| R1 look set costs labels | control "B on 50 + the 50 looked-at digits", B's settings; replaces the run without barred 7s. Main measure stays E - B, printed beside E - control |
| R2 shares | w = 0, 0.1, 0.25, 0.5, 0.75, 0.95 for D and E. Share 0 reuses A's and B's networks |
| R3 the rival gets the same ideas | B also gets ink times 1 +- 0.25 s, a smooth bend with the renderer's waves (up to 0.4 cell each, twice), and strength 2; one extension if the best is at an end. Floor added: nearest neighbour on changed copies, its own strength chosen on development digits. The page says that the 32 x 32 bitmaps are not on this machine |
| R4 time | pilot P1 below; two gpu.sh jobs, each group of networks saved by temporary name |
| R5 hand calculation | "g is what we do not know" said in section 4; w* on no result figure |
| R6 test file | sentence about earlier use; writers; the range table for the first program only, five drawing seeds, "what we saw while building"; 1 point = our line, about 18 digits |
| R7 | no sample, weight or feature of any model on this site; one neutral sentence |
| R8 | visible box, whole-object box; a label is wrong against a written rule |
| R9 | see the ledger additions below |
| R10 | scope sentence in section 1 |
| R11 | the rule "test on real" and the record are in the first-pass route |

Batch rule: round(64 w) places of every batch are drawn digits, the others real, both picked at random with replacement. Weights are started as torch starts the same layers, seed 1000 + draw; copies of one draw share the picks. Drawn digits are not changed again, because the renderer already varied them.

### Pilot P1 (24 December 2026, random numbers only, no digits)

RTX 2060 through gpu.sh. 200 steps of the largest groups: 120 networks of width 16 in 10.0 s with at most 910 MB; 60 networks of width 48
in 8.8 s with 1,480 MB (start-up included). The batched forward pass agrees with `nn.Sequential` within 1.5e-8, and changes of strength 0
change nothing. Projection: choosing needs at most 10 groups of 3,000 steps, 23 minutes, and 18 without the extension of B; the result job
3 to 7 minutes for likely choices, 9 at worst. So about 21 to 25 minutes in all, 32 in the very worst case. The learning rate 0.008 stays.
The result job starts only if the measured time of choosing leaves the total under 30 minutes.

### What came out (24 December 2026)

Choosing took 1,021 s and the result job 280 s on the graphics card, 21.7 minutes in all. The hash of `draw.py` was the same after as before.
Chosen: A 300 steps, width 48, rate 0.008. B 1,000 steps, width 48, 0.002, strength 1. C 300 steps, 48, 0.0005. D 3,000 steps, 48, 0.008,
share 0.75. E 3,000 steps, width 16, 0.008, share 0.5. D and E lie at the end of the grid for steps and rate; the grid was not widened.
B's strength was not at an end, so no extension ran. Floor: strength 1.

E - B +3.0 (2.0 to 4.1), 18 of 20 draws. Control - B +2.9 (2.0 to 3.9). E - control +0.1 (-0.6 to 0.9). E - (B + 200) -2.2 (-2.8 to -1.5).
C 0.735, below nearest neighbour on 50 real, 0.849. The page uses the plan's text for "helped against B, not against the control".
Corrected after closure round 1: that text claimed more than the interval allows. The page now says that no advantage over the control could be
shown. See the dated correction at the end of `test-plan.md` and `## Corrections` in `review.md`. Resampling 14 stretches of neighbouring rows
(`report.py blocks`): E - B 1.7 to 4.4, control - B 1.9 to 4.0, E - control -1.0 to 1.3, E - 250 real -3.3 to -1.1.

### Claim ledger, additions of stage 2

| Claim | Source | How read |
| --- | --- | --- |
| Faces: Ours (synthetic) 3.09 on 300W common, real 3.37, without label adaptation 5.61; divided by the outer eye distance; the correction uses real labels but no real pictures | 2109.15102, table 3, section 4.3 | text for the section; table rows through ar5iv, twice consistent with the text's numbers |
| Appearance (style) and content (layout) gap | 1904.11621 | text |
| Azizi, two recipes: 73.09 / 69.24; 76.39, 78.12, 73.70 | 2304.08466, tables 2 and 4 | HTML reader |
| Geng: Aircraft, 139,000 each: 64.9 to 68.7 generated, 82.7 fetched, linear probe | 2406.05184 | HTML reader |
| 73.0 real, 45.5 SD 1.5, 9.9 Qwen-Image, 97.9 on its own generated test | 2602.19946, table 4; arXiv comment "Accepted to CVPR26" seen | HTML reader |
| 77.26, 69.40, 79.26, 82.22; Mixup 81.58 | 2605.27495, no review stated | text |
| 30 to 40% changed beats all | 2505.21574, ICLR 2026 | text |
| Tables: outliers remain exposed, hard to predict | 2011.07018, USENIX Security 2022 | text |
| Stability AI Community License; FLUX.1 [dev] Non-Commercial License | licence pages, 24 December 2026 | reader |

Not read and not on the page: Blender's licence pages, the body of Ben-David et al., Jaderberg (read, not used), Nikolenko beyond the first third
(recommended as a survey only), the NIST measuring routine (the page says it was not read).

## Appendix A. Prototype renderer (R1), as run

Look-set comparison used `default_rng(1)`, 500 digits, label = index mod 10, and these ranges (bend, lean, pen, width): none (0, 0, 4, 20, first way only); narrow (.03, .05, 3.5–4.5, 19–22); middle (.05, .15, 3–5, 18–24); wide (.12, .4, 2–7, 12–30); very wide (.3, .9, 1.5–9, 8–32).

```python
"""Draw handwritten-looking digits from strokes and measure them as the UCI file was measured."""
import numpy as np
def arc(cx,cy,rx,ry,a,b,n=24):
    t=np.radians(np.linspace(a,b,n)); return np.c_[cx+rx*np.cos(t),cy+ry*np.sin(t)]
def bez(p,q,r,s,n=20):
    t=np.linspace(0,1,n)[:,None]; p,q,r,s=map(np.array,(p,q,r,s)); return (1-t)**3*p+3*t*(1-t)**2*q+3*t*t*(1-t)*r+t**3*s
L=lambda *p: np.array(p,float)
# x right, y down, unit box; each digit has one or more ways of writing it, each a list of strokes
WAYS={0:[[arc(.5,.5,.32,.5,-90,270,40)]],
1:[[L((.5,0),(.5,1))],[L((.25,.25),(.52,0),(.52,1))],[L((.25,.22),(.5,0),(.5,1)),L((.2,1),(.8,1))]],
2:[[np.r_[arc(.5,.28,.33,.28,-170,20),L((.12,1)),L((.88,1))]],[np.r_[arc(.5,.27,.33,.27,-170,25),bez((.8,.4),(.6,.75),(.3,.95),(.15,.92)),bez((.15,.92),(.1,.75),(.4,.8),(.9,1))]]],
3:[[np.r_[arc(.45,.25,.33,.25,-150,80),arc(.45,.74,.38,.26,-80,150)]],[np.r_[L((.15,0),(.8,0),(.42,.4)),arc(.45,.7,.36,.3,-90,150)]]],
4:[[L((.62,1),(.62,0),(.08,.68),(.95,.68))],[L((.15,0),(.12,.52),(.85,.52)),L((.8,.05),(.72,1))]],
5:[[np.r_[L((.85,0),(.25,0),(.2,.42)),arc(.45,.68,.37,.32,-120,150)]]],
6:[[np.r_[bez((.75,0),(.3,.15),(.12,.5),(.14,.72)),arc(.48,.72,.34,.28,180,-180,36)]]],
7:[[L((.1,0),(.88,0),(.35,1))],[L((.1,0),(.88,0),(.35,1)),L((.3,.5),(.8,.5))]],
8:[[arc(.5,.24,.27,.24,90,450,32),arc(.5,.74,.34,.26,-90,270,32)]],
9:[[arc(.48,.28,.32,.28,0,360,34),L((.8,.28),(.75,1))],[arc(.48,.28,.32,.28,0,360,34),bez((.8,.28),(.8,.8),(.6,1),(.2,.95))]]}
def counts(strokes,pen,width):
    """fit into a box 32 high and at most `width` wide, ink the pixels near a stroke, count per 4 x 4 block"""
    P=np.concatenate(strokes); lo,hi=P.min(0),P.max(0); size=np.maximum(hi-lo,1e-6)
    k=(32-pen)/size[1]; kx=min(k,(width-pen)/size[0])
    d=np.full((32,32),1e9,np.float32); c=np.arange(32)+.5
    for s in strokes:                                 # distance from every pixel centre to dense points on the stroke
        q=(s-(lo+hi)/2)*[kx,k]+16; dx=(c[:,None]-q[:,0])**2; dy=(c[:,None]-q[:,1])**2
        d=np.minimum(d,np.sqrt((dy[:,None,:]+dx[None,:,:]).min(-1)))
    ink=d<=pen/2; return ink.reshape(8,4,8,4).sum((1,3)),ink
def draw(rng,digit,ways=True,bend=.05,lean=.15,pen=(3,5),width=(18,24)):
    W=WAYS[digit]; strokes=W[rng.integers(len(W)) if ways else 0]
    A=np.eye(2)+rng.uniform(-bend,bend,(2,2))*1.5; A[0,1]+=rng.uniform(-lean,lean)
    ph,am=rng.uniform(0,6.3,(2,2)),rng.uniform(0,bend,(2,2))
    f=lambda p:(p-.5)@A.T+np.c_[(am[0]*np.sin(3*p[:,[1]]*[1,2]+ph[0])).sum(1),(am[1]*np.sin(3*p[:,[0]]*[1,2]+ph[1])).sum(1)]
    dense=[np.concatenate([np.linspace(a,b,2+int(28*np.hypot(*(b-a))),endpoint=False) for a,b in zip(s[:-1],s[1:])]+[s[-1:]]) for s in strokes]
    return counts([f(s) for s in dense],rng.uniform(*pen),rng.uniform(*width))
```
