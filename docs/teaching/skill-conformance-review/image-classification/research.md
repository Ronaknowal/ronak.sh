# Image Classification: research and design record

Topic id `image-classification`. New lesson, revision 1, full mode, stage 1 (design). Author record; not an independent review.
Sources opened 23 December 2026 unless stated. **The blueprint below is the author's own draft:** the catalogue marks this topic
`individual-design-required` and holds no outline or prerequisites for it.
Local versions: Python 3.12.8, NumPy 2.4.4, Pillow 10.2.0, PyTorch 2.6.0, torchvision 0.21.0, scikit-learn 1.7.2, scikit-image 0.25.2.

## 1. Blueprint and scope

**Title** kept: "Image Classification". It is the name readers search for, and the lesson covers the whole task. **Level** foundation, depth core.
**Reader:** can train a small model in Python and knows what a train and a test set are for; has not built a picture classifier.

**One-sentence question:** a model names pictures correctly 90 times in 100; what must be true before that number says anything about the next picture?

**Prerequisites (exact catalogue titles, all published):** "Digital Images, Sampling, Color & Geometric Transforms";
"Convolution, Pooling & Receptive Fields"; "ML Problem Formulation, Baselines & Data Leakage"; "Linear & Logistic Regression".
Recalled in a sentence with a link, not required: Transfer Learning & Fine-Tuning; Vision Transformers; Calibration & Conformal Prediction; Evaluation Metrics.

**Outcomes**
1. State what a label claims about a picture, and choose one-of-K or yes/no-per-class outputs.
2. Split pictures by their source and show what goes wrong otherwise.
3. Build a ladder of baselines, a small CNN and pretrained features on one fixed split, and say what each step proves.
4. Decide whether an augmentation keeps the label, and test whether it helps.
5. Read per-class results and the wrong pictures, and turn them into a cause that can be tested.
6. Check confidence on ordinary and changed pictures.
7. Find a background or stamp shortcut with a swap test.
8. Audit labels, and say what a test score can and cannot support.

**Overlap decisions** (each published lesson was read)

| Lesson | What it owns | Here |
| --- | --- | --- |
| Digital Images | sampling, resizing, colour, matrices, "is the label still true?" for one transform | uses its coordinates and resize rules; here the same question becomes a training policy with measured effect |
| Convolution; Landmark Architectures; Vision Transformers | the networks; the V1/V2 ResNet-50 comparison; new-writer digits in ViT §7 | networks are used as given, shown in one line each; the ViT digits result is linked, not repeated |
| Transfer Learning & Fine-Tuning | backbone, head, probe, partial and full fine-tuning, learning-rate groups, BatchNorm, LoRA, negative transfer | two sentences of recall; new: the image ladder, and the probe compared with fine-tuning on *changed* pictures |
| Evaluation Metrics | confusion matrix, precision, recall, averages, thresholds | one sentence of recall; new: reading a confusion as a visual cause |
| Calibration & Conformal Prediction | reliability diagram, ECE and its bins, temperature scaling | names and links; new: a temperature fitted on clean pictures, tried on blurred ones |
| ML Problem Formulation; End-to-End Supervised Learning | leakage paths, negative controls, paired changes, deferral | new: how leakage looks in pictures (same object, burst, video, copy) |
| Text Preprocessing; Data Curation & Deduplication | near-duplicate groups, Jaccard, MinHash | same words "near-duplicate group" and "group split"; picture version only |
| Multi-Label & Multi-Output Learning | binary heads, masks, thresholds per label | one worked picture and a link |
| Data Annotation & Labeling | rubrics, disagreement, adjudication | link; here only what a wrong test label does to a comparison |
| CLIP (planned) | contrastive training, zero-shot names, prompts | CLIP appears only as a frozen picture encoder; no text side |
| Self-Supervised Vision (planned) | augmentation as a training signal | not used |
| Object Detection (planned) | where, how many, boxes | the ending question |
| Medical Imaging (planned); Synthetic Data for Training (planned) | patient-level design; synthetic-to-real gap | one sentence each |

Title search ("classif", "augment", "shortcut", "robust") finds no other lesson that owns augmentation policy, picture shortcuts, corruption tests or
picture label errors. No topic note mentions this topic. The "who teaches what" row fits as written.

## 2. Conventions

Digital Images' edge coordinates (x, y), `I[r, c, k]` and `[N, C, H, W]` unchanged. K classes; z logits; p = softmax(z); ŷ the largest; T temperature. Confusion matrix:
rows true, columns predicted, as in Evaluation Metrics. Accuracy is a fraction in tables and "of 100 pictures" in prose. "Object" is one physical thing;
"picture" is one photograph of it. "Shift" always means changed data here; a moved picture is called "moved".

## 3. Running example and what it cannot show

**Shelf pictures (generated).** Five kinds of tableware: mug, tumbler, bowl, jug, bottle; 64 × 64 RGB. Each *object* has its own outline, glaze, optional band and gloss. Several
pictures of one object share a session (surface, light) and differ in pose, place and noise. Surfaces are real photographed textures bundled with scikit-image (`brick`,
`grass`, `gravel`); training uses their left part and testing their right part, so no surface patch is shared. **A mug and a tumbler differ only by the handle**, and the handle can turn behind the body.
This continues the coffee-cup example of Digital Images. The generator gives known causes: object, surface, stamp, handle visible or hidden, light.

**Handwritten digits (real).** UCI Optical Recognition of Handwritten Digits, 8 × 8: 3,823 rows from 30 writers and 1,797 rows from 13 other writers (CC BY 4.0; already in the
Vision Transformers folder). scikit-learn's `load_digits` is the second file. The real half of the source-split and augmentation arguments rests on this.

**Cannot show:** anything about real kitchens or photographs of tableware; which architecture is better in general; how common shortcuts are; how large a leak is in another
data set. Glaze is drawn without regard to kind, so a colour histogram *must* fail on new objects: that failure is built in and the page says so. The page uses published studies for
the real-world versions, dated and linked.

## 4. Concept ladder, in reading order

| § | Needs | Adds | Question leading on |
| --- | --- | --- | --- |
| Opening | – | Two rows of shelf pictures, one mug with its handle turned away. A model scores near-perfect in one test and near chance in another. Same model, same pictures: only the split changed. | What was it asked to say? |
| 1. What a label claims | a picture as an array | Object against picture ("this is a mug" may be true of the object and unknowable from the picture). One of K (softmax) against yes/no per class (sigmoids), on one picture with a mug and a bowl. "None of these" is not a class unless it is added. | How do we test such claims? |
| 2. Split by source | § 1; train/validation/test (link) | Object, burst, video, person and copied file as groups; group split; duplicate search as a check; the three roles of the sets. Split lab. Real digits: seen against new writers. CIFAR duplicates. | On a fair split, how good is simple? |
| 3. Start with models that cannot see much | § 2 | Majority class, small pixels, colour histogram; what each can and cannot use. A baseline that does well is a finding about the data. | What does learning features buy? |
| 4. A small network | convolution (link) | 4-layer CNN from its shapes, cross-entropy on one picture by hand, training curve, validation used to choose, seeds reported as a range. | Could the training pictures say more? |
| 5. Augmentation is a claim | § 1, § 4; transforms from Digital Images | "After this change the label is still true, and such pictures will arrive." Table by task: mirror for mugs, letters, road signs; half turn for 6 and 9; crop that loses the handle; colour when colour is the class. Measured: none, mirror and small crop, plus colour, plus severe crop. Mixing pictures mixes labels. | What if we have few pictures? |
| 6. Pretrained features | § 4 | Frozen encoder and linear probe; preprocessing belongs to the encoder; then fine-tuning the last blocks. Curve against number of *objects*. More objects against more pictures of the same objects. | We have a best number. What is it hiding? |
| 7. Training decisions that matter | §§ 4–6 | Short table, by order of usual value: data and split, pretrained start, learning rate, length, augmentation, resolution and crop at test time, label smoothing. Published stacked recipe as evidence. | Which pictures fail? |
| 8. Look at the wrong pictures | confusion matrix (link) | Per-class recall, the mug–tumbler cell, gallery sorted by confidence, then recall against how far the handle sticks out: the suspected cause, tested. Interval that resamples objects, not pictures. | Did the model know it was unsure? |
| 9. Confidence, then changed pictures | § 8; ECE and temperature (links) | Temperature chosen on clean validation pictures; accuracy and confidence under blur, noise and darkness; strong noise drops accuracy and not confidence; strong blur does the opposite. Probe against fine-tuning on changed pictures. | What if nothing looks wrong, and it is right for the wrong reason? |
| 10. Shortcuts | §§ 2, 8 | Surface and stamp shortcuts; usual test against swapped test; background-only test; a colour-histogram check that misses the shortcut; the fix is in the data; what a heat map can and cannot settle. Real cases: camera-trap places, chest X-ray sites, source tags on horses. | And what if the answer key is wrong? |
| 11. Wrong test labels | § 1, § 8 | Rank pictures by how little a held-out model believes the given label; a person decides; correcting changes scores and sometimes order; correct all models' errors alike, not only those that hurt yours. | – |
| 12. A report you can defend | all | One-page checklist: claim, sources, groups, baselines, seeds, per-class, changed pictures, swap test, label audit, what is not shown. | Where is the mug, and how many? |

Real and generated data alternate on purpose: § 2 and § 5 each show the generated picture first, then the real digits.

### Coverage check against canonical treatments

| Source | Its headings | Decision |
| --- | --- | --- |
| *Foundations of Computer Vision* ch. 50.3 | exclusive and multilabel classes, two losses, top-1 and top-5, confusion matrix, shortcomings | all covered; top-5 gets one sentence in § 1 |
| same, ch. 35–37 | dataset bias, sources of bias, augmentation, probes and fine-tuning | §§ 5, 6, 10; adversarial attacks named only, with a link |
| CS231n classification notes | challenges, nearest neighbour, validation, test once | §§ 2–4; nearest neighbour is the split lab's model |
| D2L computer vision chapter (augmentation, fine-tuning) | flips, crops, colour, head trained at a higher rate | §§ 5–6 |

## 5. Foundational drawings (each before the prose or code that uses it)

1. **One mug, two pictures.** Handle visible; handle behind. Labels: object "mug", picture "cannot tell from a tumbler". Null: tumbler from both sides.
2. **One picture, two kinds of answer.** Five bars that sum to 1; five separate yes/no bars, two of them on.
3. **Where the split line falls.** Eight pictures each of six objects as a grid; line through photos, then between objects.
4. **What each baseline sees.** Same picture as nothing, 16 × 16 pixels, colour counts. Two objects of different kinds with the same colours beside it.
5. **Shapes through the small network:** 64 × 64 × 3 → 32 × 32 × 16 → 16 × 16 × 32 → 8 × 8 × 64 → 4 × 4 × 64 → 5 scores.
6. **Label-keeping table in pictures.** Change by task; tick, cross or "label gone".
7. **Confidence against accuracy** as blur grows: two lines and the gap.
8. **Two-by-two of kind and surface:** where training pictures lie, and the empty corners that the swap test fills.

## 6. Labs (live models in the page, 1–3 controls, no prediction gates)

| Lab | Question | Model | Controls | Null case |
| --- | --- | --- | --- | --- |
| Split | Why did the score fall? | nearest neighbour on colour histograms, computed in the page from thumbnails; shows the matched training picture beside each test picture | split by photo or by object; test picture | one photo per object: both splits then mean the same thing and agree |
| Label-keeping crop | When does an augmentation change the answer? | exported small CNN, run in the page | crop box size and place; mirror | a bowl or a mirrored mug: label and answer stay |
| Error browser | What do the mistakes share? | saved predictions of all test pictures | confusion cell; sort by confidence; show "handle hidden" | cells with nothing in them say so |
| Swap test | What is the model looking at? | two exported CNNs, one trained on tied surfaces and one on mixed | surface; kind; model | the mixed model under a surface change |

Corruption results are a static drawing, not a fifth lab. Labs show probabilities as computed; no invented curves.

## 7. Programmes (`public/learn-code/image-classification/`)

| File | Job | Data | Expected run time (4 CPU threads, idle; estimates, to be timed in stage 2) |
| --- | --- | --- | --- |
| `shelf.py` | draw the pictures; saves `shelf.npz` with object, session, surface, handle-visible | generated + 3 CC0 textures | about 1 min |
| `split.py` | split by photo and by object; duplicate check; digits by seen and new writer | shelf, digits | under 1 min |
| `ladder.py` | majority, pixels, histogram, CNN, with seeds | shelf | 2–3 min |
| `augment.py` | policies chosen on validation; digits with mirror and half turn | shelf, digits | 3–4 min, one policy per call |
| `probe.py` | frozen CLIP encoder, probe, size curve, last-two-block fine-tuning; prints saved results if weights are absent | shelf | 2–4 min, about 1 GB |
| `check.py` | per-class, object bootstrap, temperature, blur, noise, dark | saved predictions | under 1 min |
| `shortcut.py` | tied and mixed surfaces, swap test, stamp test | shelf | 1–2 min |
| `labels.py` | planted label errors and the digits audit | shelf, digits | under 1 min |

**Ownership.** Scratch: split, histogram, nearest neighbour, augmentation, temperature, swap test. Library: `GroupShuffleSplit`, `LogisticRegression`, torch layers, `transformers` encoder.
Bridge: own group split against `GroupShuffleSplit`; own crop against torchvision `v2`. Control: label shuffle must fall to 1/K.

## 8. Results already measured (scratch experiments, 23 December 2026)

Networks were trained on a laptop GPU for speed; the published programmes will run on CPU, so exact numbers will change. Shelf data: 40 objects of each kind for training, 12 for validation,
24 for testing, 8 pictures each (1,600 / 480 / 960). **These test pictures have now been looked at while designing.** Stage 2 draws a fresh test set with a new seed, runs it once after all choices are fixed, and reports that.

**Split (fraction correct, five kinds, chance 0.20; three random splits of the training pictures, then the separate test objects)**

| Input and model | by picture | by object | new test objects |
| --- | --- | --- | --- |
| Colour histogram, nearest neighbour | 1.00, 1.00, 1.00 | 0.20, 0.19, 0.15 | 0.23 |
| Colour histogram, logistic | 0.76–0.78 | 0.17–0.25 | 0.19 |
| 16 × 16 pixels, nearest neighbour | 0.97–0.98 | 0.42–0.52 | 0.49 |
| 16 × 16 pixels, logistic | 0.63–0.65 | 0.44–0.52 | 0.44 |
| CLIP features, nearest neighbour | 0.99–1.00 | 0.81–0.85 | 0.85 |
| CLIP features, logistic | 0.98–0.99 | 0.91–0.94 | 0.93 |

The split changes the *order* of models: by picture the histogram wins, on new objects it is at chance. Test objects also sit on other parts of the surface textures.
**Real digits:** logistic regression 0.963–0.968 on seen writers and 0.946–0.949 on new writers; nearest neighbour 0.977–0.992 and 0.977–0.981 (five splits; one fixed set of new writers). Same direction, about two points and one point. New writers may differ in other ways too.

**Ladder on new objects:** majority 0.20; histogram 0.19; pixels 0.44; small CNN without augmentation 0.84, 0.83; with mirror, mild crop and colour 0.91, 0.89 (two seeds; this policy was **not** the validation winner, see below); CLIP probe 0.93.
Probe interval by resampling objects 0.90–0.96; by resampling pictures 0.91–0.95, too narrow. The CLIP probe and the best CNN have not been compared as a pair, so the page may not yet call one better.

**Augmentation (validation / test, two seeds)**

| Policy | validation | test |
| --- | --- | --- |
| none | 0.81, 0.79 | 0.84, 0.83 |
| mirror, mild crop | 0.82, 0.76 | 0.84, 0.82 |
| mirror, mild crop, colour | 0.88, 0.87 | 0.91, 0.89 |
| mirror, severe crop, colour | 0.85, 0.84 | 0.88, 0.85 |
| as row 3 plus up-down flip | 0.89, 0.87 | 0.87, 0.84 |

Mirror and mild crop: no difference found. Colour changes help here because glaze says nothing about kind. Severe crop is lower in both seeds. Validation puts row 5 ahead by less than one point (0.879 to 0.873 on average) and the test puts row 3 ahead by four. Picking row 3 now would be choosing on the test set. Stage 2 enlarges the validation set, uses at least three seeds, chooses on validation only, and reports the winner on the fresh test set whichever it is. The shortcut and changed-picture tests below used row 3.
**Digits, new writers, small CNN, three seeds:** none 0.991, 0.987, 0.984; one-pixel moves 0.984, 0.983, 0.980; mirror 0.972, 0.981, 0.971; half turn 0.966, 0.967, 0.974. Pairs 6↔9 confused: 0, 0, 0 without it and 14, 9, 7 with half turns. Logistic regression: 0.948 falls to 0.874 with half turns, 6↔9 from 0 to 34.

**Number of objects (CLIP probe, five draws, mean):** 2 objects of each kind 0.76; 5, 0.84; 10, 0.87; 20, 0.90; 40, 0.93. **Same 400 pictures:** 40 objects × 2 pictures 0.905–0.916; 10 objects × 8 pictures 0.834–0.897. New objects are worth more than more pictures of old ones.

**Errors.** Nearly all are between mug and tumbler (CNN seed 0: 50 mugs called tumbler, 28 tumblers called mug, 5 other errors in 960). Tested cause: how far the handle sticks out of the body, from the generator (replay of the drawing matches the saved picture exactly).
Mugs called "mug", two CNNs: under 1 pixel 0.42, 0.54 (n = 50); 1–3 pixels 0.57, 0.54; 3–5 pixels 0.84, 0.61; over 5 pixels 0.94, 0.73. With the handle hidden the answer is a coin toss, as it should be: the picture does not hold it.

**Confidence and changed pictures (480 test pictures, three CNN seeds, temperature 1.74, 1.54, 1.82 fitted on clean validation)**

| Pictures | accuracy | mean confidence |
| --- | --- | --- |
| clean | 0.90, 0.87, 0.91 | 0.90, 0.89, 0.89 |
| strong blur | 0.71, 0.72, 0.72 | 0.57, 0.63, 0.56 |
| middle noise | 0.60, 0.78, 0.58 | 0.70, 0.78, 0.70 |
| strong noise | 0.24, 0.30, 0.25 | 0.79, 0.78, 0.74 |
| very dark | 0.28, 0.35, 0.64 | 0.53, 0.45, 0.37 |

So "confidence stays high when pictures change" is **not** the finding: too sure under noise, too unsure under blur, mixed in the dark. Two seeds that agree on clean pictures can differ by 0.36 in the dark.

**Probe against fine-tuning the last two CLIP blocks (two seeds, 480 pictures).** Clean: probe 0.94, 0.94; every fine-tuned version 0.93–0.96: no clear difference. Middle blur: probe 0.86, 0.82; fine-tuned 0.88–0.94. Fine-tuning did **not** hurt on these changed pictures, unlike the average in Kumar et al.
The page reports both and does not generalise from two seeds and mild changes. Validation (12 objects of each kind) ranks the learning rates poorly; stage 2 enlarges it.

**Shortcut (mug against tumbler, chance 0.50; 95% of training mugs on brick and tumblers on gravel, against half and half; same objects and poses; three seeds, mean of the two recalls)**

| Training | usual test | swapped surfaces |
| --- | --- | --- |
| tied | 0.99, 0.98, 0.99 | 0.17, 0.15, 0.23 |
| mixed | 0.80, 0.74, 0.78 | 0.82, 0.83, 0.84 |

The usual test ranks the tied model first; the swap shows it reads the surface. Mixed is the null case for the swap and moves little. A colour histogram stays near chance on both (0.50–0.54) because surface tint is random, so **a weak baseline does not clear a data set of shortcuts**.
**Stamp on 95% of training bottles:** pasting it on test pictures sends 0.54, 0.41, 0.52 of the other kinds to "bottle" (0.01 or less without it); accuracy 0.86, 0.83, 0.89 falls to 0.53, 0.59, 0.53.

**Label audit.** 80 of 1,600 training labels changed at random; probe with object-grouped folds, lowest belief first: 72 of the 80 are in the first 80 pictures, 79 in the first 320. Random errors are the easy case. On the *real* digits test file the 24 lowest-ranked pictures were viewed:
most look like awkward examples of their given label, not wrong labels. A low rank is a reason to look, not a verdict. The author judged them alone and at 8 × 8, so no error rate is claimed.

**Changed after seeing results:** the shortcut test went from five kinds to two, before any model was trained on it, to save machine time. Nothing else was changed.
**Still to run in stage 2:** background-only test, paired CNN–probe comparison, label smoothing or resolution only if § 7 claims them locally, CPU timings.

## 9. Hurdles and misconceptions

| Belief | How the page meets it |
| --- | --- |
| A random split is a fair split | split lab; digits by writer |
| 90% correct means 90% on my pictures | same model on new objects, dark pictures, swapped surfaces |
| More pictures always help | same number of pictures from few or many objects |
| Augmentation is free extra data | handle cropped away; mirrored letters; results on validation |
| Softmax 0.98 means 98% sure | confidence against accuracy under blur |
| "None of these" will get a low score | softmax must share 1 among the K names |
| A good test score proves it looks at the object | swap test |
| A heat map proves the cause | only an intervention tests it; the map suggests where to look |
| The test labels are the truth | audit |
| Fine-tuning always beats a probe | measured here, and the published mixed picture |

## 10. Practice (tasks only; solutions go in the lesson's disclosures)

1. **Predict.** 200 clips of 10 frames each: say what a frame-level split does, and write the split.
2. **By hand.** Softmax, cross-entropy and the effect of T on three logits.
3. **Judge.** Six tasks, six augmentations: keep, reject or change the label, with the reason.
4. **Diagnose.** A confusion matrix and four error pictures; name two possible causes and one test that separates them.
5. **Change the code.** Add a sixth class, "nothing on the shelf"; decide the split and what the baselines should do first.
6. **Debug.** A script with a high score and three faults (split, normalising statistics, choosing on test); find them from its output.
7. **Design.** A swap test for a classifier of birds photographed at feeders.
8. **Project.** Classify 100 or more of your own photographs of household objects: groups, two baselines, a probe, an error page, a one-page report. Success checks given; no expected accuracy.

## 11. Terms and symbols introduced (for nlpcv-terms.md)

| Term | Meaning used |
| --- | --- |
| object, picture, session | one physical thing; one photograph; pictures taken together |
| source | whatever two pictures share that a new picture will not: object, person, place, camera, day |
| label-keeping change | a change after which the label is still true *and* readable |
| majority baseline | always answer the commonest training class |
| linear probe | linear classifier on frozen features (as in Transfer Learning) |
| changed pictures | pictures from another source or condition than training; "distribution shift" named once |
| shortcut | a rule that works on usual test pictures because of how they were collected |
| swap test | same objects, with the suspected cue moved to another class |
| label audit | ranking by held-out belief in the given label, then a person's check |
| K, z, p, ŷ, T | classes, logits, softmax probabilities, chosen class, temperature |

## 12. Opening bridge and ending links

**Bridge:** "A crop can keep a label, change it or remove it. A classifier has to live with that question for every picture it meets." (Digital Images § "is the label still true?" and its closing link, which asks which augmentations help; read.)
**Ending, by link and without order words:** Object Detection (planned) for where and how many; CLIP (planned) for classes given as text; Self-Supervised Vision (planned) for where such features come from;
Medical Imaging (planned) for patients as sources; Calibration & Conformal Prediction and Model Monitoring & Drift Detection for use after release.
**Links others should gain:** Digital Images § "is the label still true?"; Transfer Learning (pictures, changed data); Evaluation Metrics (errors as pictures); ML Problem Formulation (picture leakage); Convolution § 7; Vision Transformers § 7; Data Annotation & Labeling (label audit).
**Prerequisites to record in the catalogue:** the four titles in § 1.

## 13. Claim ledger (opened 23 December 2026)

| Claim | Source and part read |
| --- | --- |
| 3.3% of CIFAR-10 and 10% of CIFAR-100 test pictures have near-duplicates in training; error rose by 0.41 and 2.73 points on average after replacing them; the order of models hardly changed | Barz and Denzler, arXiv 1902.00423: abstract, categories, Table 2 passage |
| New ImageNet test set built the same way: 11–14% lower; order of models mostly kept; authors blame slightly harder pictures, not reuse of the test set | Recht et al., arXiv 1902.10811: abstract, introduction |
| At least 3.3% wrong labels on average in ten test sets, 6% in ImageNet validation; about half (51%) of flagged items were confirmed by people; corrected labels can reorder ResNet-18/50 | Northcutt et al., arXiv 2103.14749: abstract, introduction |
| Ranking by out-of-sample confidence in the given label | Northcutt et al., arXiv 1911.00068: definitions, algorithm |
| About 29% of re-annotated ImageNet pictures hold several objects or synonym labels | Beyer et al., arXiv 2006.07159: § 4.2 passage |
| Shortcuts: pass usual tests, fail changed ones; cows and grass; hospital token | Geirhos et al., arXiv 2004.07780: §§ 1, 4, 6.2 passages |
| Pneumonia networks did worse at outside hospitals in 3 of 5 comparisons, and could name the hospital | Zech et al., arXiv 1807.00431: abstract, discussion passage |
| Source tag on about one fifth of PASCAL VOC 2007 horse pictures drove a **Fisher vector** classifier; pasted on a car it gave "horse" | Lapuschkin et al., arXiv 1902.10178: Fig. 2, § 2.1 passage. A deep network is not what failed; the page must say so |
| Camera-trap animals: good at known places, poor at new ones | Beery et al., arXiv 1807.04975: abstract |
| Backgrounds alone give non-trivial accuracy; chosen backgrounds fool up to 87.5% | Xiao et al., arXiv 2006.09994: abstract |
| Average accuracy can hide a weak group | Sagawa et al., arXiv 1911.08731: abstract, Fig. 1 |
| ImageNet-trained networks lean on texture | Geirhos et al., arXiv 1811.12231: abstract |
| 15 corruptions, 5 strengths; test only, not for training | Hendrycks and Dietterich, arXiv 1903.12261: §§ 1, 3 passages |
| Temperature keeps the chosen class; fitted on validation | Guo et al., arXiv 1706.04599: § 4 passage |
| Good calibration on validation does not guarantee it on changed data | Ovadia et al., arXiv 1906.02530: abstract, results passage |
| Fine-tuning: about 2 points better on usual data and 7 worse on changed data than a probe, averaged over ten shifts; probe first, then fine-tune, did better | Kumar et al., arXiv 2202.10054: abstract, introduction |
| A plain ResNet-50 went from 76.13% by stacked recipe changes; long training was the largest listed step (1.8 points); authors warn about tuning on the validation set | PyTorch blog, 2021, recipe and breakdown table read to label smoothing |
| ResNet-50 at 80.4% with a stronger recipe; one yes/no loss per class with mixed pictures | Wightman et al., arXiv 2110.00476: abstract, §§ 3–4 passages |
| Random crops make objects look larger in training than at test | Touvron et al., arXiv 1906.06423: § 3 passages |
| Mixup blends pictures and labels; RandAugment uses 14 changes with one strength, best strength grew with data size | arXiv 1710.09412 abstract; arXiv 1909.13719 abstract, § 3–4 passages |
| CLIP's authors test features by logistic regression, strength chosen on validation | Radford et al., arXiv 2103.00020: § 3.2 and appendix passage |
| **Dated.** As of the August 2025 DINOv3 paper, ViT-B DINOv3 and SigLIP 2 tie on ImageNet-ReaL (89.3) and SigLIP 2 leads on ImageNet-R (80.6 to 76.7): no single best encoder | arXiv 2508.10104v1, family comparison table. The authors' own evaluation; recheck in stage 2 |
| Group folds keep one subject out of both sides | scikit-learn user guide § 3.1.2.4.1 |
| Left-right flip usually safe, up-down less common; new head at ten times the rate | D2L, "Image Augmentation" (page summary) and "Fine-Tuning" (text) |
| Digits: training file from 30 writers, test file from 13 others; the authors call the writer-independent test the real quality measure | `optdigits.names` (read); UCI page (CC BY 4.0) |

**Not used:** anything about current leaderboards; no claim of a single best model; Lapuschkin as evidence about deep networks.

## 14. Points for the design reviewer

1. Is a generated main example with a real digits companion the right trade, or should digits lead? The author prefers shelf pictures first: they have colour, background and a cause for every error.
2. Twelve short sections: should § 7 (training decisions) stay a table, as proposed?
3. Four labs. If one goes, the error browser could become a static gallery.
4. The programmes need `transformers` and cached CLIP weights for § 6 only; saved features (about 6 MB as float32, 3 MB as float16) can ship so the probe runs without them. Acceptable?
5. The ownership table needs no change.

## 15. Design review: how each finding is resolved (stage 2, 23 December 2026)

**Sections 3 and 8 above describe the design-stage pictures and are superseded.** No number from section 8 appears in the lesson; the page uses the runs described here and in `test-plan.md`.

1. **Mug and tumbler.** Accepted; the reviewer is right. `shelf.py` now draws both bodies from one shared set of ranges (height .42–.64, half width .16–.25, taper −.05–.03, curve 0–.03).
   `check_shelf.py`: body measurements, glaze, gloss and band, 4,000 training and 4,000 other objects: logistic regression 0.489, random forest 0.511 (guessing 0.500). Every experiment that used the old pictures is rerun.
   The page reports "called mug" for hidden-handle mugs *and* for tumblers.
2. **Dated plan** `test-plan.md`, written after the validation runs and before the test pictures are drawn. The test set is opened once.
3. **Validation.** Each set has its own third of every surface photograph. Validation has 40 objects of each kind, 4 pictures each.
4. **Seeds.** Augmentation: five paired seeds on training set A, repeated on a second generated set B. Probe against fine-tuning: five seeds on A and B. Surface swap and stamp: three seeds on A and three on B.
   Small network against probe: paired over objects, five seeds. "Moved by a pixel" on digits: "did not help here" and no more.
5. **Limited wording** for confidence and fine-tuning, with the numbers of the rerun; middle noise and darkness are not read as trends.
6. **What is built in** stands beside each result, and once as a table.
7. **Real pictures.** A dated table of six published measurements in section 10, and one real case after each generated result.
8. **Digits.** Policies chosen on the last quarter of the training file; the second file is called a reused public test set; viewing 24 pictures found no confirmed error, and the page says so.
9. **Papers.** Further parts read: Lapuschkin appendix F.1 and Fig. 2; Kumar Tables 1 and 2 with their text (probe better on 8 of 10 changed sets; 66.2 to 59.3); Xiao, the adversarial-background paragraph (87.5% of foregrounds have *some* background that fools the model);
   Beery §§ 3.3 and 4 (top-1 error 20.83% at known places, 41.08% at others); Zech results (AUC 0.931 inside, 0.815 outside; hospital recognised in 99.95% of NIH pictures); Recht Table 1 (ResNet-152 78.3 to 67.0). The encoder comparison is dated August 2025; a search on 23 December 2026 found no later like-for-like table, and the page says only that.
10. **Coordinates.** Crops use edge coordinates (x, y). `features.py` states that 64 → 224 enlarges, so no averaging is needed.
11. **Terms** follow nlpcv-terms.md. Model Monitoring & Drift Detection is marked planned. All links are checked against `lesson-manifest.json`.

**Points decided:** shelf pictures lead and are called generated at every score; three labs, with the errors as a still gallery; a feature file of at most 1 MB; section 7 stays a table.
**Texture licence:** scikit-image's own notes give CC0 for `brick`, `grass` and `gravel` (docstrings read locally, version 0.25.2).
**Licence confirmed a second time:** the design reviewer independently confirmed (relayed by the coordinator, 23 December 2026) that `grass`, `gravel`, `brick` and `coffee` in scikit-image are all CC0. The textures stay.

**Training budget (23 December, on the coordinator's reminder).** Dropped because no sentence of the page needs them: the five-policy comparison on training set B, and the fine-tuning search beyond training set A with three seeds. The final test trains only "no change" and the chosen policy.
Kept, because the review asks for them: five paired seeds for the augmentation ranking (set A, validation); five seeds on two sets for probe against fine-tuning (final test); three seeds on two sets for surface and stamp.

## 16. Build notes (stage 2)

- **Settings fixed on validation:** recipe "mirror, mild crop, colour" (0.887; two others not clearly behind); probe C = 0.001 (0.914); fine-tuning with a random last layer and rate 0.001 (0.921 over seeds 0 to 2; largest rate tried).
- **Part 2 of test-plan.md** was written on 23 December 2026 at 23:29, while the test job waited in the queue. SHA-256 of the file: 5b2700bffc71c936c53f0d746a8d915d350bf258ede7f012fb076ade9b0b9712. `work/test.npz` did not exist then. `final_test.py` stops before drawing a picture unless part 2 and choices.py are complete.
- **Rehearsal:** report.py, make-results.py and the page were first tried with invented scores on validation-region pictures (seed 999), in a separate folder. None of those numbers may stay.
- **Hub contact:** one early load of CLIP was made without the offline setting and asked the Hugging Face hub for two optional files. Nothing was downloaded. `features.py` now sets HF_HUB_OFFLINE.
- **Networks as text:** the page's networks are JSON with base64, not .bin. On this machine the browser got an empty reply (204) for .bin files while curl got the whole file, probably because a download manager takes them. A reader may have the same tool.
- **Surface swap and stamp** use their own test pictures (seeds 311 and 321) from the test region of the surfaces; they share no picture with the main test set (seed 301).
- **First version of the drawing program:** the body-only rule told mugs from tumblers in 0.847 of cases in my own check (the reviewer found 0.86). The page says "about 85%".
- **Rehearsal data** in the page (invented scores, an untrained network) was replaced by the finished runs on 24 December, 03:35.

### The final test, in three jobs (24 December 2026)

| Time | What happened |
| --- | --- |
| 02:15:29 to 02:25:25 | First job. Trained set A, seeds 0 to 4, and set B, seeds 0 to 2. The time limit stopped it while it was saving `network-B-3-0.pt` (set B, seed 3, "no change"), which was left with 0 bytes. |
| 02:25:32 to about 02:28:40 | Second job. The script took the empty file for a finished one. It trained the rest of B 3 and all of B 4, drew the test pictures (`test.npz`, 02:28:37) and failed with EOFError while loading the empty file. |
| after 02:34 | Repair, and third job. |

- **No test score had been shown or saved.** The failure is in the loop that loads the networks, before the first line that scores anything. `final.log` has no "scored" line. There was no `final.npz` and no `test-*-features.npy`.
- **Test pictures:** drawn once, by the second job, and kept. SHA-256 of `test.npz`: 4628472497fdeef20dbdd71d65034fece5efc0b4122e02abbc7c919438bb9664. 1,200 pictures of 300 objects, 240 of each kind.
- **Checkpoints:** the other 19 small networks and all 10 fine-tuned models load, have the right shapes and hold only finite numbers.
- **Repeated:** only `network-B-3-0.pt`. `train()` sets the seed of PyTorch and of its own generator at the start of every network, so the random stream is the planned one.
- **`final_test.py` changed** after the plan was written. SHA-256 before: 72afb30256c8f676c73266a2c862a8f0026c725f2883c4442bbf53c0a6d63b82; after: 7fc7ff8a283e56ca797289070844832181efc8161e856919cbf1138a667a170c. The exact lines are in `final_test.diff`: files are written under another name and renamed, every list of scores is saved as soon as it exists, and a finished condition is skipped on resuming. Training, choices, conditions and scoring are the same. `test-plan.md` and `choices.py` are untouched.
- The new script was rehearsed with stand-in networks and ten validation pictures, stopped in the third condition and resumed: 246 lists of scores, as expected.

- Third job: 02:39:23 to 02:43:11, exit 0. 1,200 test pictures, 246 lists of scores. The 29 earlier checkpoints and `test.npz` have the same SHA-256 before and after it.

### What the test says, and what was decided after seeing it

- Tie rule applied: fine-tuned minus probe is +0.016 (−0.005 to +0.039) on set A and −0.005 (−0.030 to +0.017) on set B. The page names no winner and prefers the probe.
- The review's sentence "did not score lower than the probe" on changed pictures is true but too weak: fine-tuning scored *higher* in all six comparisons, with intervals above zero. The page says so, keeps the Kumar numbers (66.2 to 59.3, probe better on 8 of 10) and says why the two do not contradict each other.
- The review's sentence "strong blur left it not sure enough" is **no longer true** and is not used. Mild blur (gaps up to 0.08) and brightness x 0.35 (up to 0.14) often left the small networks under-confident; strong noise left all ten too sure.
- **Added after the test, on validation pictures:** `handles.py`. Mugs with less than 1 pixel of handle beyond the outline were called "mug" more often than tumblers. The reason: a handle can point at the viewer, in front of the body. With the handle really out of sight: 0.27 against 0.26 for tumblers (15 and 160 pictures). The page says that this check came after the test.
- An independent recount from the published scores (own code, other random draws) gives the same means, and intervals within 0.003.
- `final-scores.npz` stays in 32 bits (5.3 MB). With 16 bits, 22 near-tied answers would change.
- `labels.py` now prints "mugs with little handle" instead of "mugs with a hidden handle". Only the text changed; its numbers are those of the run before.

### After closure round 1 (24 December)

- `simple_rules.py` added after the test: outline height and width name 0.79 (A) and 0.76 (B); weak models with settings chosen on validation 0.16 to 0.24 (colours) and 0.40 to 0.46 (pixels). First run stopped at the ten-minute limit without output; it now keeps the measured outlines in `work/`.
- All corrections are listed in review.md, "Corrections".


## Empty surfaces and the five-class networks (closure round 2)

Measured by the closure reviewer: 160 empty validation surfaces, ten saved networks with the chosen recipe. Mean largest share 0.56 to 0.70 (0.91 to 0.94 with an object); share of pictures above 0.9: 2% to 21% (70% to 78% with an object). Used in the solution of practice 5.
