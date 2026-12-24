# Medical Imaging (Segmentation, Detection, Classification): design

Stage 1, 24 December 2026. Topic id `medical-imaging-segmentation-detection-classification`. No lesson file, no training, nothing on the graphics card. The plan lists no blueprint ("individual-design-required"), no topic note and no recorded prerequisites, so this file is an own draft and there is no note to dispose of.

**Title:** keep the exact plan title. The three words in brackets name tasks that other lessons teach. The introduction says at once that this lesson is about what changes when the picture comes from a patient.

## 1. What the reader can do afterwards

1. Turn a stored number into Hounsfield units, choose a window, and say what the window hides.
2. Turn voxels into millimetres and millilitres, and find the error when the spacing is wrong.
3. Split by patient, and count results per lesion, per scan or per patient on purpose.
4. Say how the "truth" was made and who never got a truth.
5. Choose scores that show a missed small lesion.
6. Say how little a high score on few patients with the finding proves.
7. Separate the scanner differences that a file header repairs from those it cannot repair.
8. Tell a retrospective study, a reader study, a prospective study, a trial and a clearance apart, and write a one-page report.

### Boundaries with other lessons

| Subject | Where it is taught | What we do |
|---|---|---|
| Masks, IoU, Dice for one pair, boundary scores, U-Net, tiling, two people drawing differently | Semantic, Instance & Panoptic Segmentation (published) | Recall J and D in one line. New: Dice of a whole scan against one missed lesion, volume in ml, empty scans |
| Boxes, box IoU, average precision, NMS | Object Detection (written, not yet published) | Link as planned until it is published. New: marks per scan and false marks per scan |
| Classifiers, split by source, shortcuts, swap test, test rule, label audit | Image Classification (published; already cites Zech 2018) | No hospital-stamp training: it is already well taught. New: the exact pooled-hospitals calculation |
| Predictive value at 50% and at 1% | **Already taught three times**: Evaluation Metrics section 3, Imbalanced Learning section 2, Calibration & Conformal section 8 | One recalled line with a link, then used for a consequence. No new drawing, no new lab |
| Shifted prior, repeated rows as non-independent evidence | Imbalanced Learning; Evaluation Metrics section 9 | Recall |
| Unit of prediction, proxies, labels known only for inspected cases, prediction against effect of acting | ML Problem Formulation (published) | Recall; applied to biopsy and to care |
| Intervals | Hypothesis Testing & Confidence Intervals (published) | Use, over patients |
| Invented detail in restored pictures | Super-Resolution & Image Restoration (published) | Same words, one sentence |
| Watching a system after release | Model Monitoring & Drift Detection (planned) | One closing sentence |

### Prerequisites (exact catalogue titles, checked in `track-definitions.js`)

Needed: **Image Classification**; **Semantic, Instance & Panoptic Segmentation**; **Evaluation Metrics (Precision, Recall, F1, AUC-ROC, AP, R², MAE)**.
Helpful: **Object Detection (YOLO, DETR, RT-DETR)**; **Digital Images, Sampling, Color & Geometric Transforms**; **Imbalanced Learning (SMOTE, Cost-Sensitive Learning)**; **Hypothesis Testing & Confidence Intervals**; **ML Problem Formulation, Baselines & Data Leakage**; **Calibration & Conformal Prediction**.
All links go without anchors. No earlier medical knowledge is assumed: lesion, nodule, vessel, biopsy and screening are explained where they first occur.

## 2. Running example and data

**Drawn chests.** Every picture and every measured result in the lesson comes from volumes that our own program draws. The words "drawn" or "drawn patients" stand beside every picture, table and result. No picture of a real patient is used. The lesson never calls a drawn person "ill": the label is "with a nodule" or "without".

Not used, and why:
- `retina.jpg`, `microaneurysms.png` and `ihc.png` in scikit-image have a free licence, but we found no record of the patients' consent.
- scikit-learn's breast cancer data are measurements, not images. Not needed.
- LIDC-IDRI, LUNA16, MSD and others are not on this machine; downloads are forbidden.

### The generator (fixed before any score)

- Truth grid 80 × 192 × 192 voxels of 1.25 × 1 × 1 mm: a slab 100 mm high and 192 mm wide. This is smaller than a grown person's chest; the page says so.
- Air −1000 HU, a fat ring −100, muscle 45, two lungs −850 (each patient ±15), size and position varying by patient.
- Vessels: 20 to 30 tubes per patient, diameter 3.6 to 9 mm, 30 to 60 HU, any direction.
- Nodules: balls, diameter log-uniform from 5 to 18 mm, 30 to 60 HU, 1 to 3 per patient with a nodule. One third touch a vessel, two thirds are free.
- **Same brightness for tube and ball.** In one slice a tube cut across looks like a ball. Neighbouring slices tell them apart.
- Every patient *without* a nodule gets, for each nodule a twin would have, one extra short tube of equal volume. So the amount of bright tissue does not give the answer.
- Scanner A: 2.5 mm slices, 2 × 2 mm pixels, noise 25 HU, stored number = HU + 1024.
- Scanner B: 5 mm slices, 1.5 × 1.5 mm pixels, noise 40 HU, stored number = HU. Pixels and slices are made by averaging the truth grid, so partial volume is real within the drawing.
- The same drawn patient can be "scanned" by A and by B. With real people a second scan would add radiation; the page says this is a luxury of drawings.

### What the generator builds in, and what is found

Built in: tubes and balls share brightness; the third dimension carries the answer; B is thicker and noisier; a third of nodules touch vessels. Found: how much a network gains from neighbouring slices, whether it beats the simple rule, which scanner difference costs most, how patient results differ from lesion results.

### Giveaway checks (400 separate drawn patients, before any training)

AUC for "with a nodule" from each of: mean HU of body, mean HU of lung, bright voxels in lung, largest bright area in a slice, body size, lung size, number of separate bright parts, number of vessels. Expected 0.5; pass if the 95% interval over patients holds 0.5. A failure is repaired in the generator and the check repeated on new patients. Also position of nodules against vessels, and the size of nodules by scanner (must be identical by construction).

## 3. Opening

A plain `<Prose>` directly after the route note, no closed panel. Story: a program outlines three spots in one drawn scan, 30, 12 and 6 mm wide. It finds the two large ones exactly and misses the small one. Its Dice score is 0.996. For the person in the scanner the small spot may be the reason for the visit. The lesson asks what we would have to measure instead, and first of all what the numbers in a scan are.
The sentence that this is not medical advice stands here, once.
The earlier knowledge it uses: Dice from Segmentation. The question it leaves: "what is a voxel worth?"

## 4. Concept ladder (nine sections)

Core route: 1, 2, 3, 5, 7 (first half), 8 and practices 1 to 5. Marked as the longer route: 4, 6, the pooled-hospital calculation in 7, and practices 6 to 8. Every term in the core route is explained in it: "reference" gets one line in section 5 for readers who skip 4.

**1. What the numbers in a scan mean.** *Needs* pictures as grids of numbers. *Adds:* six kinds of image in one small table (X-ray: a shadow, everything on the ray added up; CT: attenuation at each place, in HU; MRI: no fixed unit, contrast depends on the timing chosen; ultrasound: echoes; microscope slides; photographs of skin). HU = 1000 × (μ − μ_water) / μ_water, water 0, air about −1000. Stored value → HU = slope × stored + intercept. Window: centre c, width w. *Main idea:* a CT number has a unit, and the window decides which differences you can see. *Leads on:* a pixel also has a size.

**2. Slices, voxels, millimetres.** *Needs* 1. *Adds:* voxel spacing, slice thickness against distance between slices, volume in ml, tube against ball, partial volume. *Main idea:* a count of voxels means nothing until the header gives millimetres, and a thick slice mixes tissues. *Leads on:* one person gives 40 such slices; are those 40 examples?

**3. One patient, many pictures.** *Needs* 2, split by source. *Adds:* patient, study, slice, lesion as units; the coin-toss test; how slice errors add up over a scan. *Main idea:* the patient is the unit of the split, of the interval and usually of the decision. *Leads on:* what is the right answer for a patient, and who says so?

**4. Where the truth comes from.** *Adds:* reference standard: tissue sample, later follow-up, a panel of readers, words in a report; readers who disagree; truth known only for those who were tested further (verification bias). *Main idea:* a score measures agreement with a reference, and the reference has its own errors and gaps. *Leads on:* which mistake against the reference matters?

**5. Score what matters to the patient.** *Adds:* the whole-scan Dice of the opening; lesion sensitivity; false marks per scan; the FROC curve; volume error; patient sensitivity and specificity from the highest mark; the empty scan. Then the main experiment: a simple rule, a one-slice network and a five-slice network. *Main idea:* one scan has several scores, each answering another question; name the question first. *Leads on:* how sure are we?

**6. Few patients with the finding.** *Adds:* intervals from the number of patients *with* the finding; test sets enriched with them; balanced sampling in training against true shares in testing; predictive value recalled with a link. *Main idea:* 10,000 scans with 20 findings are, for sensitivity, 20 patients. *Leads on:* all of them came from one place.

**7. Another hospital, another machine.** *Adds:* one difference at a time (number scale, pixel size, thickness, noise), then all, then all with the header read; loud against quiet failures; pooled against within-hospital AUC. *Main idea:* a header repairs units; it does not bring back detail that a thick slice lost. *Leads on:* suppose the scores hold everywhere. Does anyone get better?

**8. From a score to care.** *Adds:* the ladder of studies, clearance against benefit, readers who follow wrong advice, who is missing, harm from finding too much, the one-page report. *Main idea:* each kind of study answers one question and leaves the next one open. *Leads on:* practice.

**9. Practice.**

Unnumbered endings: what to remember; words and symbols; sources; where to go next.

## 5. Hand examples (computed 24 December 2026, plain Python)

- **Window.** Lung window c = −600, w = 1500 shows −1350 to 150. Soft-tissue window c = 40, w = 400 shows −160 to 240. Grey values 0 to 255:

| Tissue (drawn value) | lung window | soft-tissue window | width 4000 at 0 |
|---|---|---|---|
| air −1000 | 60 | 0 | 64 |
| lung −850 | 85 | 0 | 73 |
| fat −100 | 212 | 38 | 121 |
| water 0 | 230 | 102 | 128 |
| nodule 40 | 236 | 128 | 130 |
| muscle 55 | 239 | 137 | 131 |
| bone 700 | 255 | 255 | 172 |

  In the soft-tissue window lung and air are the same black. In the widest window nodule and muscle differ by one grey step. We use the plain form (h − c)/w + 0.5; DICOM's default has small −0.5 and −1 corrections, named in one line.
- **Volume of a ball.** 3 mm 0.014 ml; 6 mm 0.113; 8 mm 0.268; 10 mm 0.524; 12 mm 0.905; 30 mm 14.137. Diameter ×1.26 doubles the volume.
- **Wrong spacing.** True pixel 0.7 mm read as 1.0 mm: area and volume × 2.04. The 8 mm ball becomes 0.547 ml, as if it had grown. Slice distance 2.5 read as 5 as well: × 4.08, 1.094 ml.
- **Partial volume.** Centre column through a ball of 40 HU in lung of −850, one 5 mm slice: 4 mm ball → −138 HU; 3 mm ball → −316 HU. A limit at −300 keeps the first and loses the second.
- **Slices add up.** 99% correct on each slice without a finding; 100 slices; if errors were independent, 0.99¹⁰⁰ = 0.366 of patients pass with no false alarm. Neighbouring slices are not independent, so the real share differs; section 5 measures it. For 95% of patients, each slice needs 0.9995.
- **Opening Dice.** Volumes 14.137 + 0.905 + 0.113 ml. Missing the 6 mm ball: Dice 0.996. Lesion sensitivity 2 of 3.
- **Few patients.** 19 of 20 found: 0.95, Wilson 95% interval 0.76 to 0.99. 190 of 200: 0.91 to 0.97. 0 false alarms in 30 people: the true rate may still be as high as 0.114.
- **Predictive value (recall only).** Sensitivity and specificity 0.9: 0.90 at 50% with the finding, 0.083 at 1%.
- **Two hospitals pooled.** A: 40 of 100 with the finding; B: 2 of 100. A "program" that only reads the hospital's name gives AUC (40·98 + ½(40·60 + 2·98)) / (42·158) = 0.786. Inside each hospital it is 0.5. No training is needed.

## 6. Drawings

1. Opening: three discs to scale, the smallest crossed as missed, with the two scores.
2. HU scale: one horizontal axis with tissues; a sliding bracket for the window; below it the resulting greys. (Foundational.)
3. Voxel block with its three lengths; beside it thickness against distance between slices, with a gap and with an overlap. (Foundational.)
4. Ball and tube side by side, five slices each: same in slice 3, different in slices 1 and 5. (Foundational.)
5. Split by slice against split by patient: coloured *and lettered* rows of slices.
6. Who gets a truth: a flow from all people to those with a mark, to those with a tissue sample; the untested branch ends in a question mark.
7. FROC curves for the three methods with patient intervals (after the runs).
8. Scanner conditions: one dot and interval per condition, per method (after the runs).
9. Ladder of evidence: five steps, each with its question and what it leaves open.

Labels at least 12 px at 390 px and 32 px font; no cards, no green; marks differ in shape as well as in colour.

## 7. Labs

**Lab A, the window (section 1).** Question: which tissues become the same grey? Controls: centre, width. Shows one drawn slice, the scale and the list of tissues with equal grey. Start: lung window. Null case: width 4000, where nodule and muscle differ by a single step. Model: the formula above.

**Lab B, ball or tube (section 2).** Question: how many slices do you need, and how large is it? Controls: slice position; slice thickness (2.5 or 5 mm); spacing read from the header or wrongly assumed. Readout: HU at the centre, mm, ml. Null case: middle slice alone, where ball and tube are equal. Data: two small volumes drawn by the generator.

**Lab C, one limit, four answers (section 5; used again in 6).** Question: what does moving the limit cost? Controls: method (rule, one slice, five slices); score limit; share of patients with a nodule (50%, 10%, 1%). Readout: lesion sensitivity, false marks per scan, patient sensitivity and specificity, predictive value. Null case: limit 0, every patient called. Model: saved test marks, recomputed in the page and compared with the Python values at every step. The share changes only the predictive value, by formula; the page says that the marks are the same.

No lab asks for a prediction first. Every start state is visible at once.

## 8. Programs

| Name | Teaches | How | Time |
|---|---|---|---|
| `hu_window.py` | header to HU, window, ml | NumPy from scratch | < 1 s |
| `coin_toss.py` | split by slice against patient | nearest neighbour from scratch, 40 drawn patients | about 20 s processor |
| `lesion_scores.py` | match marks to lesions, FROC, patient score | from scratch on saved marks; SciPy only for connected parts | < 5 s |
| `pooled_auc.py` | the two-hospital calculation | from scratch | < 1 s |
| `drawn_chest.py` + `train_nodules.py` | generator, network, rule | PyTorch, processor or card | shown in part, downloadable |

In practice one reads files with a DICOM library; none is installed here, so the page shows the header fields and the two lines of arithmetic, and does not show code it has not run.

## 9. Runs (stage 2; settings fixed now)

A dated `plan.md` with these settings is written before the test patients are drawn. Seeds: training sets 1 to 3 from 100000, 110000, 120000; validation 200000; giveaway check 300000; coin toss 400000; test 500000. Seeds 900000 to 900035 and 900100 to 900115 were seen in this stage and are never used again.

### Run A: coin toss (no network)
40 drawn patients, scanner A, no nodules' role at all: each patient gets a label by an independent fair coin. Nearest neighbour on slices shrunk to 24 × 24. 500 tosses. Split 75/25 by slice, and by patient. Report mean and the 2.5 to 97.5% range over tosses.

### Run B: finding nodules (8 short trainings)
- Patients: 60 per training set, 60 validation, 200 test; half with a nodule in each. All on scanner A.
- Network: small encoder–decoder, 3 levels, 16-32-64 channels, about 0.12 million weights, 2D convolutions. Output: mask for the middle slice.
- **Arm 1:** the slice, copied into all five input channels. **Arm 5:** the slice and two neighbours on each side. Same network, same weights count.
- Input: HU clipped to −1000…400, scaled to 0…1. Loss: binary cross-entropy + soft Dice. AdamW, weight decay 1e-4, batch 16, 1500 steps, cosine schedule; half of each batch holds a nodule slice; left-right flips. Last weights are used.
- Trainings: rates 1e-3 and 3e-3 for each arm on training set 1 (4 runs); the better by validation goes on to sets 2 and 3 (4 runs). Total 8. Expected 1 to 2 minutes each on the card; the first run is timed and the rest dropped to 1000 steps, for all arms alike, only if it exceeds 3 minutes.
- Marks: voxels above 0.3, joined in 3D, parts under 3 voxels dropped; score = highest value in the part.

### The simple rule, with the same care
- Same clipped input, same lung area for all methods. Lung area is taken from the generator for every method, and the page says so.
- Bright voxels above T, joined in 3D, minimum volume V. Score = roundness: volume divided by the volume of the ball around its longest side.
- T in {−600, −450, −300, −150}, V in {15, 30, 60 mm³}, with or without one opening step that cuts thin bridges to vessels. Chosen on all 180 training patients plus the validation patients.
- Second rule, one slice only: round parts per slice, joined across slices, so that it is counted per object like the others.
- "Size of the largest bright part" as the plainest patient score.

### Scoring
- A mark hits when its centre lies within the nodule's radius (at least 2.5 mm) of the nodule's centre, as in LUNA16 (the 2.5 mm floor is ours). Two marks on one nodule: the higher counts, the other is ignored.
- Choice on validation: mean lesion sensitivity at 1/8, 1/4, 1/2, 1, 2, 4 and 8 false marks per scan. Score limit for the patient call: the lowest with at most 1 false mark per scan on validation. Both for every method alike.
- Test opened once. Reported: FROC; lesion sensitivity at the fixed limit; false marks per scan; patient sensitivity and specificity; volume error in ml; Dice over scans with a nodule, empty scans counted separately.
- Intervals: 2,000 resamples of patients, paired between methods; the three training sets shown one by one.
- Before any total is explained: by nodule size (5–8, 8–12, 12–18 mm), free or touching, by patient, by training set, by scanner. Every mark and every answer is saved.

### Run C: another scanner (inference only)
The same 200 test patients, nets and rule unchanged, seven conditions: A; number scale only (B's stored numbers read with A's intercept); pixels only (1.5 mm taken as 2 mm); thickness only (5 mm, header read); noise only; B with nothing corrected; B with header read and resampled to A's grid. Prevalence and patients are identical, so every difference belongs to the scan.

### What could come out against expectation, and what the page then says
- *The rule beats both networks.* Likely enough: in drawings, shape is the whole truth. The page says that a rule written with knowledge of the drawing won here, and that this says nothing about real scans.
- *Five slices no better than one.* The page reports "no difference found" with the interval, and shows by nodule size whether the network used its neighbours (test: shuffle the neighbours).
- *Best Dice and best lesion sensitivity belong to different methods.* That is the point of section 5; if they agree, the page says so and keeps the hand example as the proof that they can part.
- *Correcting the header brings everything back.* Then thickness did not matter for this network, and the sentence "does not bring back detail" is kept only for small nodules, if the split by size shows it, otherwise dropped.
- *An uncorrected difference improves a score.* Reported, with the reason only if a split shows it.

### Seen in this stage (processor, no training, development seeds; NOT results for the page)
A simpler version of the generator (coarser, no touching nodules, no equal-volume tubes, no partial volume):
- 24 patients: 3D rule found 20 of 24 nodules at 0.2 false marks per scan at limit 0.6. AUC of bright voxels in lung 0.61, body size 0.68, mean HU of the picture 0.69 with only 24 patients: too few to call a giveaway, too high to ignore. Hence the equal-volume tubes and 400 patients.
- 16 patients, 12 nodules: rule on A 10 of 12 with 0.44 false marks; wrong number scale 0 of 12; +60 HU no change; pixels read too large 7 of 12 with volume × 2.0; pairs of slices averaged to 5 mm 11 of 12 but **16 false marks per scan**; the same with thickness misread 6 of 12. One-slice rule, joined: 11 to 12 of 12 with about 30 false marks per scan.
- Coin toss, 16 patients, 500 tosses: split by slice 1.00; patients kept whole, mean 0.50, range 0.02 to 0.98. With *balanced* instead of independent labels the patient split fell to 0.32 (24 patients, 20 splits): leaving a patient out makes the other label more common among the rest. So the design uses independent coins, and the page may name this trap in one line.
- One drawn slice was looked at: ball and cut tube cannot be told apart in it.
The page states that the rule's rough strength was known from these patients before the settings were fixed.

## 10. Claims and sources (all read 24 December 2026)

"Full" = text searched and the cited passages read. "Abstract" = only the abstract. Every figure goes on the page with its conditions.

| Claim | Source | Read |
|---|---|---|
| HU definition; tissue table (air −1000, fat −100 to −60, water 0, soft tissue 40 to 80, bone 400 to 3000; lung −600 to −400); window; partial volume; HU of materials other than water and air depend on the device, its settings and the object; MRI contrast set by TE and TR | Maier and others, *Medical Imaging Systems*, Springer 2018, open access: 3.2.1, 6.1.2.2, 8.2–8.5 | Full, these parts |
| Stored value × slope + intercept; window formula | DICOM PS3.3, C.11 and C.11.2 | Page |
| Pixel spacing is row then column; thickness is nominal; distance between slices is a separate field | DICOM PS3.3, C.7.6.2 | Page |
| Coin labels: about 96% by slice, 50% by subject; slice split raised accuracy by 29 to 55 points in four sets | Yagis 2021, PMC8604922 | Full |
| More than half of surveyed CNN papers on Alzheimer's may have had leakage | Wen 2020 | Abstract |
| Nodules in LUNA16's 888 scans marked by at least 1, 2, 3, 4 of 4 radiologists: 2,290, 1,602, 1,186, 777; at least 3 needed to count; hit rule; seven false-mark rates; scans thicker than 3 mm left out; split by patient | Setio 2017, arXiv 1612.08012 | Full |
| 2,669 lesions ≥ 3 mm marked by at least one reader, 928 by all four; 1,018 scans | LIDC-IDRI 2011 | Abstract |
| Dice unfit for very small structures; nested data (hospital, patient) must be respected when averaging; empty references need a rule | Metrics Reloaded, arXiv 2206.01653v8 | Full, these parts |
| A network does not know voxel size; resample to the median spacing; CT clipped to 0.5–99.5 percentiles over the whole set, MRI scaled per patient | nnU-Net, arXiv 1809.10486 | Full, these parts |
| 34.2% pneumonia at one hospital, 1.2% at another; hospital alone gives AUC 0.861; joint model 0.931 inside, 0.815 at a third hospital; hospital recognised in 99.95% and 99.98% | Zech 2018, PMC6219764 | Full |
| Test sets of several hundred at least; noise between two test sets of a contest against the winner's lead | Varoquaux & Cheplygina 2022, PMC9005663 | Full, these parts |
| 31 of 516 studies had outside testing | Kim 2019 | Full |
| Commercial nodule program: 31.4% of 105 nodules under 10 mm found in 5 mm slices, 61.0% after computed thin slices, with 16 of 80 found nodules invented; 96 patients | 2026, doi 10.21037/qims-2026-0880 | Abstract |
| Sensitivity of skin programs on light and dark skin 0.41/0.12 and 0.69/0.23; 656 pictures | Daneshjou 2022 | Full |
| Missed findings more often in female, young, Black, Hispanic and Medicaid patients; 371,858 pictures | Seyyed-Kalantari 2021 | Full |
| Retrospective enriched reader study: 240 exams, 14 radiologists, AUC 0.89 with and 0.87 without | Rodriguez-Ruiz 2019 | Abstract |
| Wrong suggestions: correct ratings fell from 79.7 to 19.8% (inexperienced) and from 82.3 to 45.5% (very experienced); 27 radiologists, 50 mammograms | Dratsch 2023 | Abstract |
| Approved and widely used older mammography software: sensitivity 85.3% with, 87.3% without; no gain found | Lehman 2015 | Abstract |
| Prospective, **not randomised**: 463,094 women, 119 radiologists; detection 6.7 against 5.7 per 1,000; recall 37.4 against 38.3 per 1,000; readers chose when to use it | PRAIM 2025, PMC11922743 | Full |
| Randomised: 105,934 women; interval cancers 1.55 against 1.76 per 1,000, ratio 0.88 (0.65 to 1.18): not worse, not shown better; sensitivity 80.5 against 73.8%; deaths not measured | MASAI 2026, doi 10.1016/S0140-6736(25)02464-X | Abstract |
| Randomised by day and site: 93,326 chest X-rays, five NHS trusts; report time 47 → 34.1 h; time to CT 53 days in both; to diagnosis 44 against 46 days, ratio 0.98 (0.83 to 1.16). Tests *putting first*, not AI against no AI | LungIMPACT 2026, doi 10.1038/s41591-026-04253-5, PMC13190311 | Full |
| 510(k): substantially equivalent to a device already sold | FDA page on 510(k) | Page |
| FDA list of AI devices is not complete | FDA list | Page, part |
| 173 products with a CE mark in 2023; 66% with a peer-reviewed paper (36% of 100 in 2020); 31% with evidence above accuracy (18%) | Antonissen and others, PMC12711992 | Full, these parts |
| Reporting checklists | STARD-AI 2025, CONSORT-AI 2020 | Abstract; full |

### What each study can show (section 8)

| Study | Shows | Leaves open |
|---|---|---|
| Retrospective accuracy | agreement with a reference on stored scans | what readers do with it |
| Reader study | whether readers score better with it, on chosen cases | daily work, true shares |
| Prospective, not randomised | what happened in real use | whether the groups differed anyway |
| Randomised trial | the effect of using it, on the outcome chosen, in that place | other outcomes, other places |
| Clearance | permission to sell under stated rules | benefit to patients |

Rule for wording: we never write that a system "helps patients". We write what was measured. LungIMPACT is the strongest teaching case: a real gain in a middle step and no gain found in the step that matters.

### Coverage against standard treatments
Units, windows, partial volume, MRI contrast: Maier. Resampling and scaling: nnU-Net. Metrics by task and nested data: Metrics Reloaded. FROC: LUNA16. Leakage, shift, evidence: Yagis, Zech, Varoquaux. Left out on purpose: how CT and MRI pictures are computed, registration, dose, federated learning, report-writing models, radiomics; one closing line names them.

## 11. Likely stumbling points

| Belief | Answer in the lesson |
|---|---|
| The grey on the screen is the measurement | The window changes; the HU does not (1) |
| Every scan has Hounsfield units | Only CT; MRI numbers differ between scans (1) |
| Slice thickness is the distance between slices | Two fields; gaps and overlaps (2) |
| 8,000 slices are 8,000 examples | They are 200 patients (3) |
| The label is the truth | It is a reference someone made (4) |
| Dice 0.996 means nothing important was missed | The opening (5) |
| Many scans make sensitivity certain | Only patients with the finding count (6) |
| Reading the header solves the scanner problem | Units yes, lost detail no (7), if the runs show it |
| Cleared means shown to help | Different question (8) |
| Finding more is always better | Overdiagnosis: a finding that would never have harmed (8) |

## 12. Practice (tasks only)

1. (Core) A header gives slope, intercept and four stored numbers. Give HU and say which tissues they could be.
2. (Core) Choose a window for a given pair of tissues, and name a pair it hides.
3. (Core) Compute a volume from a voxel count, then the reported volume when the spacing is taken from another scan.
4. (Core) A table of slices, scans and patients: find the leaks in a proposed split and repair it.
5. (Core) From a list of marks for four scans, compute lesion sensitivity, false marks per scan and patient sensitivity at two limits.
6. (Longer) A press text about a program tested on few people with the finding: compute the interval and rewrite the sentence.
7. (Longer) Two hospitals with other shares: compute the pooled AUC of a program that reads only the hospital, and say what table you would ask for.
8. (Code) Change `lesion_scores.py` so that it reports by scanner and refuses a scan with missing spacing.

All use numbers that appear neither on the page nor in a lab. Tasks 5 and 7 are solved by brute force before release, to catch ties and second answers.

## 13. Terms and symbols introduced

Hounsfield unit (HU), slope and intercept, window centre c and width w, voxel spacing, slice thickness, partial volume, lesion, nodule, study (one visit to the scanner), reference standard, verification bias, mark, lesion sensitivity, false marks per scan, FROC curve, enriched test set, reader study, clearance, overdiagnosis. J, D, detection score, score limit, split rule, test rule and shortcut are used as the shared list has them. "Reading" the scan is always "reader" or "radiologist", never "user".

## 14. Endings

What to remember: unit, spacing, patient, reference, lesion, machine, study: seven questions for any claim. Next: Semantic, Instance & Panoptic Segmentation for the masks; Calibration & Conformal Prediction for turning scores into chances; Causal Inference & Do-Calculus for the effect of acting; Model Monitoring & Drift Detection (planned).

## 15. Questions for the reviewer

1. **Rule against network.** The 3D rule is already strong on drawings. I would keep the comparison and let the rule win if it does. Is that worth 8 trainings, or would you teach sections 5 and 7 with the two rules (one slice, 3D) and no network at all? My recommendation: keep the networks, because section 7 needs a learned method that expects one grid.
2. **Coin toss.** Image Classification already shows a split by source. Is the coin-toss version (no signal at all, still 1.00) different enough? I think so: it is short, needs no training, and Yagis did the same with real scans.
3. **Lung value.** The book's table gives lung −600 to −400; our drawings use −850, chosen by us for a deep breath and not supported by a source we read. Keep and mark it as our choice, or draw at −600? Drawing at −600 changes the hand numbers on partial volume.
4. **Sections 5 and 6:** keep apart, or fold 6 into 5?
5. **Predictive value** only recalled, with one control in Lab C: enough?
6. **Marking 4 and 6 as longer route:** is "where the truth comes from" too important to skip?
7. **Lung area** taken from the generator for all methods: acceptable, or should each method find it?
8. No decision here depends on another pilot. The first training run doubles as the timing test.

## 16. What could not be read

- Pages on nature.com (login) and the Springer chapter page (login); the open book file was read instead.
- Full texts of MASAI (2025 and 2026), Dratsch, Rodriguez-Ruiz, Lehman, Wen, LIDC-IDRI, STARD-AI: abstracts only.
- DeGrave 2021 and Roberts 2021: found by title, no open full text through our route; not cited.
- Kaushal 2020 (where US training data come from): page refused, abstract empty; no figure used.
- StatPearls and Radiopaedia on HU; the National Cancer Institute's definition of overdiagnosis: not delivered. The definition needs a source before stage 2 ends.
- The European Commission's pages give 2 August 2028 for AI built into regulated products but do not name medical devices; so the page says nothing about dates in Europe.
- The total number on the FDA list. CLAIM 2024.
- `LESSON-AUTHORING-HANDOFF.md`, and the full research file of Object Detection, were not opened; its design review and two sections were.

Working files (scratch, not in the repository): `medimg/src` (source texts) and `medimg/pilot` (`ph.py`, `p2.py`, `view.png`).


## 17. Plan of the final runs (written 24 December 2026, 05:04, before any training and before a test patient was drawn)

This section replaces section 9 and the generator part of section 2 wherever they differ. Programs: `public/learn-code/medical-imaging/`.

**Drawings (`drawn_chest.py`).** Truth grid 80 x 192 x 192 voxels of 1.25 x 1 x 1 mm; muscle 45 HU, lung -850 +- 15 HU. Each patient has 14 to 30 things in the lungs. Vessels: tubes 3 to 18 mm wide (log-uniform), at least 3 widths long, half of them close to the slice axis, half in any direction; 30 to 60 HU. Nodules: balls 5 to 18 mm wide (log-uniform), same HU, 1 to 3 per patient with a nodule. A patient without a nodule gets 1 to 3 extra tubes instead, each with the volume of a ball drawn by the same rule, 0.45 to 0.6 of its width and so at least 3 widths long. One third of balls and of extra tubes touch a vessel (2 to 20% of their volume shared), the others keep 4 mm distance. If no place is found after 1,000 tries, the thing becomes 20% smaller. Not removable: the number of *vessels* is lower by one to three in patients with a nodule, because volume and number of bright parts are held equal. Only someone who can tell tubes from balls can use that.

**Giveaway check** (`giveaways.py`, 400 patients, seeds 300000 on): eleven quantities. A quantity that a program can read from the picture must have a 95% interval that holds 0.5; otherwise the drawing is repaired and the check repeated from seed 310000 on. All values are printed on the page or in its output file.

**Patients** (every second one with a nodule). Training sets 1 to 3: 60 each, seeds 100000, 110000, 120000 on. Validation: 60, from 200000. Test: 200, from 500000. Seeds 7, 900000 to 900035, 900100 to 900115, 910000 to 910400 and 920000 to 920420 were used for trying out the programs and are in no result.

**Network** (`network.py`): five slices in, mask of the middle slice out; 119,201 weights; 1,500 steps, batch 16, half of it with a nodule; AdamW, weight decay 1e-4, cosine schedule; loss cross-entropy + Dice; last weights used. Four trainings on the graphics card: rates 0.001 and 0.003 on set 1, the better one on validation then on sets 2 and 3. If the first run takes over 3 minutes, all are done with 1,000 steps. A crashed run is repeated with the same seed and reported.

**Rule** (`rule.py`): bright voxels in the lung joined in 3D; score = volume divided by that of the ball around the longest direction. Brightness limit (8 values, -750 to -100 HU) and smallest volume (4 values) are chosen on the 60 patients of the same training set; whether to use an opening step is chosen on validation with set 1 and kept, like the learning rate. **One-slice rule:** same parts, score = roundness of the one slice in which the part is largest; same tuning. (First written as "the roundest slice"; changed at 05:06 the same morning, before any training or validation patient had been drawn, because in a try-out tiny end slices of three or four voxels always look round.) **Floor:** the rule's parts in random order.
Changed from section 9: the longest direction is found from the voxels, not from the sides of a box, because a slanted tube has a short box and would look rounder than it is. This makes the rule better.

**Scoring** (`marks.py`): as in the design review, item 6. Choice of settings: share of nodules found, averaged over 1/8, 1/4, 1/2, 1, 2, 4 and 8 false marks per scan. Score limit: the lowest with at most 1 false mark per scan on validation. Test opened once (`final.py`); every mark is saved.

**Reported.** Nodules found (counts, by size 5-8, 8-12, 12-18 mm, free or touching, by training set), false marks per scan over all scans and over scans without a nodule, marks that cover nodule voxels without hitting; patients: called with a hit, called only through a false mark, not called; volume error in ml; Dice over scans with a nodule. 95% intervals: 2,000 resamples of patients, network minus rule paired, each training set alone and the mean of the three.

**Other scanner** (`scanners.py`; same patients, same fine noise pattern, nothing retuned): A; number scale only; pixels only, header not read; 5 mm slices only, header read, slices interpolated in a straight line to 2.5 mm; noise only; B unread; B with only the number scale repaired; B with everything in the header used (slices interpolated, pixels averaged onto A's grid). Beside it, the number of nodules whose noise-free highest value stays under -300 HU.
Added to section 9: "B with only the number scale repaired", because a wrong scale alone may already erase every mark and hide the rest.

**How each outcome will be read.**
- Network minus rule, share of nodules found at the seven rates: interval above 0, "the network found more in our drawings"; below 0, "the rule found more"; holds 0, "no difference found". In every case the text says that roundness is how the drawings define a nodule.
- One-slice rule against rule: called built in, whatever its size.
- Patients called only through a false mark: count printed; if 0, the page says it did not happen here and keeps the argument as arithmetic.
- Scanner: a condition "costs nodules" if the paired interval against A lies below 0. "Reading the header repaired it" only if B read is no worse than A by the same test; otherwise the page says how much was left, by size.
- An outcome against expectation is printed as found.

## 18. Answers to the design review (24 December 2026)

Where this section and an earlier one differ, this one holds.

| Item | What was done |
|---|---|
| 1 | Tubes 3 to 18 mm, balls 5 to 18 mm; "widest bright place in a slice" is in the giveaway check; `report.py` prints how many nodules are wider than every vessel of the same patient |
| 2 | Extra tubes are at least 3 widths long and 0.45 to 0.6 of the ball's width; check on 400 fresh patients with vessel ends and longest vessel |
| 3 | Four trainings, five-slice network only. Neighbours: ball-and-tube drawing, Lab B and the one-slice rule, called built in |
| 4 | Rule tuned on the same 60 patients per set, chosen on the same validation patients; roundness said beside the result |
| 5 | Three patient counts in the table of section 5 and in Lab C |
| 6 | `marks.py` and `report.py`: all scans and scans without a nodule, resampling of patients, nearest nodule, at most 100 marks, marks on nodule voxels that miss, choice by the mean of seven rates, size bands with counts |
| 7 | "Cannot be seen" computed from noise-free drawings; interpolation to 2.5 mm described; same noise pattern; lung area from the generator, said on the page |
| 8 | Section 7 speaks of our drawings only; 2026 nodule study, LUNA16's limit of 3 mm and Zech beside it |
| 9 | One paragraph on Yagis, link to Image Classification, no run |
| 10 | Lung -850: Oh and others 2012 (abstract: 36 healthy non-smokers, upper normal limit of the mean lung density in inspiration -837.58 HU) and Maier's table. Muscle 45 everywhere; window table recomputed by `hu_window.py` |
| 11 | Dratsch: right against wrong suggestion. MASAI: the abstract reports no deaths. Abstract-only sources marked in the references. Zech .861 for the hospital alone, rest linked |
| 12 | NCI page on lung screening for professionals (updated 17 April 2025, read 24 December 2026): definition, and size uncertain; no percentage |
| 13 | First half of section 4 and the count of patients with the finding are on the short route; enriched tests and balanced training are marked for a second reading |

Smaller points: the opening is a calculation; 0.667 is the mean per spot; empty scans are left out of the Dice average; a mark is a point with a score; false marks change with the share of ill people; Lab B has a wide and a small ball; practice 4 has one person under two numbers.

## 19. Log of the runs

- 06:56 to 06:59, 24 December: training and validation patients drawn (51, 61, 60 and 57 nodules). Giveaway check on 400 other patients: all eight quantities that can be read from the picture have an interval that holds 0.5 (values 0.45 to 0.53). Only quantities taken from the drawing itself differ: vessels 0.37, vessel ends 0.32. The generator was not changed.
- 07:0x: network, set 1, rates 0.001 and 0.003, 1,500 steps, 89 and 103 s of training.
- 09:18, first choice on validation with set 1: rule 0.684, one-slice rule 0.296, network 0.409 (rate 0.001) and 0.251 (0.003).
- 09:22, **one change, made after seeing these validation numbers and before any test patient was drawn.** The network's score limit came out as exactly 1.0: a mark's score was the highest probability in the part, rounded to four digits, so many marks were tied at 1.0000 and could not be ordered. That is a fault of our scoring, not of the network. Scores now keep seven digits, and a second score, the mean probability of the part, competes with the highest one. The better is chosen on validation with set 1 and kept, just as the opening step of the rule is. The learning rate is chosen again with the new scores. Nothing else changed.
- 09:32 to 09:36, second choice on validation with set 1: network, rate 0.001: 0.424 (mean), 0.504 (highest); rate 0.003: 0.363 and 0.388. Kept: 0.001 and the highest probability. Rule and one-slice rule unchanged. Then the trainings with sets 2 and 3 (39 and 43 s). Four trainings in all, as planned.
- 10:52 to 10:55, settings and score limits fixed for all methods (`choose.py.stdout.txt`). Validation: rule 0.684, 0.674, 0.674; network 0.504, 0.206, 0.378; one-slice rule 0.296 three times; random order 0.150. Sets 2 and 3 led to the same rule. After this, at 10:56, the first test patient was drawn.
- 10:56 to 11:01, test patients drawn (196 nodules). 11:26 to 11:33, the one scoring of the test on the graphics card, all methods and all eight conditions; every mark saved. Nothing was scored a second time and no setting was changed afterwards.
- Outcome against the plan's readings: network minus rule -0.312 [-0.367, -0.256], so "the rule found more in our drawings" (per training set -0.201, -0.441, -0.294). Not expected: the rule finds 123 of 124 free nodules and 0 of 72 touching ones; the network of set 2 finds nothing at its limit; pixels read as 2 mm instead of 1.5 mm make the network find more, not less; the two rule settings, equal on scanner A, differ by a factor of 15 in false marks on scanner B.
- 11:47 to 11:49, highest HU of each nodule in noise-free scans computed; 12 of 196 stay under -300 HU with 5 mm slices, none with 2.5 mm.
- About noon, after the test: `noise_check.py` on 12 validation patients, to replace a guess about a cause in section 7. The first guess (the brightness limit alone) was wrong: it takes the low brightness limit and the small smallest volume together.
- The 2026 nodule study was opened again: title, abstract and methods read on the publisher's page. "16 of 80" are nodules found only in the computed slices, judged by one radiologist against the thin scans.

## 20. Plan of the second test (written 24 December 2026, 12:58, before anything of the second test was computed)

**Why.** The closure review found that the first test was spoiled. Checked again on the saved marks: 765 of the 824 marks of network 2 have one and the same score, 0.5610847, the sigmoid of the network's output bias. The highest probability of a part cannot order these marks, and a score limit cannot cut inside a tie, so the limit threw all of them away; without a limit the network hits 128 of 196 nodules. "Set 2 finds nothing" was a fault of our scoring. The first repair (seven digits) was chosen on set 1 only and did not see it.

**What is already known, and could colour this plan.** The review scored mean and summed probability on validation *and* on the first test. The author has read those numbers. For that reason the first test is given up and its patients are not used again.

**Kept.** The four trained networks; learning rate 0.001 (no new training, so it is not chosen again; `choose.py` prints both rates for set 1 with every score, and if 0.003 comes out better with the chosen score, the page says so). Parts: connected places above 0.3 in the lung, at least 3 voxels. The 3D rule, the one-slice rule and the random order: settings and limits exactly as fixed at 10:55.

**Score of a network's mark: three candidates.** Highest probability in the part; mean probability; summed probability times 0.01 ml (the volume of a voxel of scanner A), an expected volume.

**One choice for all three networks, on validation:** (1) a score is not allowed if, in any of the three networks, the largest group of marks with equal scores holds more than 5% of that network's marks; (2) of the allowed ones, the score with the highest share of nodules found, averaged over the seven rates and over the three networks, is taken. If none is allowed, the one with the smallest largest group is taken and the page says so. `choose.py` prints this share for every method and warns above 5%.

**Limit.** As before: for each network the lowest limit with at most one false mark per scan on validation.

**Freeze.** `choices.json`, the networks and all programs are hashed into this log before a new test patient is drawn.

**New test patients.** 200, seeds 600000 to 600199, every second one with a nodule, same drawings, same eight scanner conditions. Never used before. Everything is scored once.

**Measures, intervals and readings.** As in section 17: seven-rate average, counts at the limit, size bands, free and touching, three patient counts, paired intervals from 2,000 resamples of patients, per set and mean of three. New: mean Dice and middle volume error for all three sets; the page says in how many of the three sets the network is ahead on Dice and on volume, and uses "turns round" only for those. A mark of a scanner condition "costs" or "gains" nodules only if the paired interval against A leaves 0. The likeliest reason for a surprise is called untested unless a run tests it.

**What the page will say.** The new numbers replace the old ones everywhere. The page tells that a first test was spoiled by tied scores, how it showed, and that this is a fresh test. If a conclusion changes, the page follows.

### Frozen before the second test

24 December 2026, 13:14. `choose.py` ended at 13:14. Score taken: summed probability (validation mean of three networks 0.450; mean 0.398; highest 0.363 and not allowed, 88% tied marks in network 2). Networks at their limits: 0.1737711, 0.1226370, 0.2060417. The rule, one-slice rule and random order came out exactly as before. No file of the new test exists yet. SHA-256 (first 16 digits):

```
215f7158ce6fe7f3  choose.py
03ddba3fa2eecc75  drawn_chest.py
f9a64c6a94c4a260  final.py
cd78e8529192afb6  giveaways.py
10ead1c9951dc25b  hu_window.py
9fda8c20e46566f9  marks.py
89c35bda16e8c311  network.py
e96e11262f02c07b  noise_check.py
4117742273ce5f05  pictures.py
372f34bffff7f814  pooled_auc.py
773d5497495b8670  prepare.py
9f59f32c69bf4b0d  report.py
961ea54f430cab18  rule.py
d00b267ce720a864  scanners.py
34ab853dfedff510  choices.json
92f9a73b46988ded  net-1-0.001.pt
aebd2062d76c967d  net-2-0.001.pt
524d55e63faf8fdc  net-3-0.001.pt
```

### Log of the second test

24 December 2026. New patients drawn 13:34 to 14:14; all eight conditions scored once, 15:12 to 15:18, after a check that no frozen file had changed; marks joined 15:20.

- 200 patients, 207 nodules (129 free, 78 touching). Largest tie of any method 4%.
- Mean over seven rates: rule 0.619 [0.557, 0.683], network 0.425 [0.379, 0.471] (0.467, 0.426, 0.384), one-slice rule 0.251, random order 0.132. Network minus rule -0.193 [-0.246, -0.147]; by set -0.156, -0.191, -0.233.
- At the limit: network 90, 81, 79 nodules with 0.99, 0.98, 1.16 false marks per scan; rule 130, 128, 128 with 1.38, 1.44, 1.44.
- Dice: network 0.428, 0.381, 0.326; rule 0.353, 0.512, 0.512. Network ahead in one set of three. Middle volume error: network 18, 15, 20%; rule 49, 16, 16%. Network closer in two sets, clearly in one.
- Conclusions kept: the 3D rule beats this network; it fails on touching nodules. Changed: "one set finds nothing" is gone; Dice turns round in one set only; the share lost on scanner B is 0.101 (network) and 0.085 (rule).

**Looked at after the test, from the saved marks; nothing chosen, no patient scored again.** `report.py` got two more tables for this (its hash differs from the frozen one; all earlier lines of its output are the same).

1. Small nodules: of 75 nodules of 5 to 8 mm the networks mark 41, 48, 25 with any score and keep 7, 6, 2 at the limit. A sum of probabilities cannot exceed the volume of the mark, so the limit of set 1 (0.174 ml) needs a ball of 6.9 mm. This price of the chosen score was not foreseen in the plan; the page tells it.
2. Wrong pixel size: with limits times 1.78 the networks find 112, 61, 58 instead of 135, 94, 90 (scanner A: 90, 81, 79). So the grown sum explains about half of the gain in set 1 and more than all of it in sets 2 and 3.
3. Thick slices, network of set 1: 18 lost, 4 gained; all 18 pass -300 HU without noise; 9 of them have a mark below the limit, 9 have none.

Example patient of the marks figure: same criterion as before (best Dice among scans in which network 1 hit some and missed others): patient 60, Dice 0.928.
