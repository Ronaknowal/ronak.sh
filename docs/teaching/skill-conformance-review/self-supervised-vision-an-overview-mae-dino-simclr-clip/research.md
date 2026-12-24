# Self-Supervised Vision: An Overview: research and design record

Topic id `self-supervised-vision-an-overview-mae-dino-simclr-clip`. New lesson, revision 1, stage 1 (design). Author record, not an independent review.
Sources opened 23 December 2026. Short name `ssv`, port 7344, build dir `dist-ssv`.

## 1. Blueprint (drafted here; the catalogue holds none)

- **Title** kept. **Level** advanced, as in the catalogue. **Depth:** a short map, about half the length of a sibling lesson.
- **Question.** What must the model get right without labels, and what does it therefore learn to ignore?
- **Prerequisites** (exact titles, all published): "Loss Functions (CE, MSE, Focal, Contrastive, Triplet)"; "Transfer Learning & Fine-Tuning Strategies"; "Vision Transformers (ViT, DeiT, Swin, DiNOv2)".
- **Outcomes.** The learner can:
  1. Name the training signal of each of four families, and say what it keeps, drops and how it can cheat.
  2. Read a list of picture changes and say which properties of a task they will damage.
  3. Choose a starting model from the task, the data and the licence, and say when a supervised model is the better start.
  4. Compare frozen features fairly, and explain why two tests can order the same models differently.
  5. Check overlap with the training collection, and state what is known about the people in it.
- **Misconceptions.** "No labels means no human choices"; "a falling loss means better features"; "stronger changes are always better"; "the best linear score is the best model"; "self-supervised features are always better than supervised ones"; "without labels there is no bias".

## 2. What is published, and the boundary

Checked in `lesson-manifest.json` on 23 December 2026. **Every lesson of the module Self-Supervised & Contrastive Learning is unpublished**: SSL Pretext Tasks, Contrastive Learning, Barlow Twins & VICReg, Self-Distillation, Masked Autoencoders, CLIP, the JEPA lessons, SSL Theory. CLIP and Image Classification are being written. All are linked as "(planned)", without anchors, unless published at build.

| Published lesson | What it already teaches (read) | Here |
| --- | --- | --- |
| Vision Transformers, section 6 | DINO: views, teacher target, student gradient, two moving averages, the even-output collapse; DINOv2: masked patches, balancing, KoLeo; registers; Gram anchoring. Section 8: dense heads, matching, checkpoint preparation | Linked. Two sentences on the teacher, and the *other* collapse (every picture gets one certain answer), which that section does not work out |
| Loss Functions, InfoNCE section | Finding the partner as classification, batch loss, mutual-information bound | Linked. No derivation |
| ConvNeXt, section 5 | Hiding patches, visible against scored pixels, FCMAE, why a probe is needed | Linked. New: what a squared error does with two possible answers |
| Representation Autoencoders, section 2 | One paragraph each on DINOv2, MAE and SigLIP 2, and "the choice of distortions is a choice of what to ignore" | Linked. That sentence becomes a measured experiment and a rule for choosing |
| Transfer Learning, sections 1, 2, 7 | Nearest average, probe, freezing, negative transfer, choosing by a declared rule | Linked. New: the same models in several tests |
| Multimodal Pre-Training | Matching images and text, its gradients | Linked. New: only what an incomplete caption cannot teach |
| Autoencoders; Masked Language Modeling | MAE in one sentence; masking for text | Linked |
| Data Curation & Deduplication; Pretraining Corpus Provenance | Near-duplicates; rights and governance | Linked |

**Boundary.** This page gives four things that none of the others gives: (a) one question asked of all four families side by side, (b) a measured case where a chosen change removes what the task needs, (c) a way to choose for a real task, and (d) a way to compare fairly, with the reasons that rankings change. It derives no loss, builds no family's full method, and teaches no architecture.

Self-supervised or not: captions are written by people, so CLIP is supervised by language. It is on the map because it also needs no class labels. Said once.

**Topic note** (2026-12-23): followed. Its links go to the full lessons, and no method is taught in full. Its resolution line is updated at build. The notes for Contrastive Learning, Self-Distillation and Vision-Language Models stay with those lessons.
**Two modules.** No sentence states a position.

## 3. Concept ladder, in reading order

Running example: drawn fruit with three yes/no properties: **ripe** (red or green), **kind** (round or long, same area), **side** (leaf leans left or right).

| Section | Needs | Adds | Question that leads on |
| --- | --- | --- | --- |
| Opening | - | Three frozen models, trained on the same pictures, sort the same fruit. One cannot tell ripe from unripe, one cannot tell left from right. No label was involved. What told them to ignore it? | What does a model without labels have to get right? |
| 1. One question, four answers | A picture as an array | The map: two views must agree; hidden parts must be predicted; a teacher must be matched; a caption must be matched. One fruit drawn through all four | What exactly is demanded in the first? |
| 2. Agree across two views | InfoNCE (link) | A view; property as +1 or -1; how often two views still match; the change list is the lesson plan. Constant answer, and three ways to stop it: other pictures, a spread rule, a predictor with a slow teacher. Shortcut: colour gives the partner away when only crops are used | Does this really happen in a trained model? |
| 3. The fruit that lost its colour | Section 2 | The experiment. Table for three trainings and three tasks. Features before the head keep more than the head's output, in some runs | Must we choose changes at all? |
| 4. Predict what is hidden | Squared error | A known answer (body colour) and a coin toss (leaf side) by hand: the best guess is the average, which is neither. Error counts pixels, so small things weigh little. Cheat: copy the neighbour; answer: hide most of it | Can the target be something better than pixels? |
| 5. Match a teacher | Softmax; ViT section 6 (link) | The target is another network's description. The cheat with one certain answer costs 0, less than any useful answer; centring and sharpening each stop one collapse. Hidden patches with a teacher target join sections 4 and 5 | What if a person wrote the target? |
| 6. Match a caption | Section 2 | Two fruits, both captioned "an apple", cannot be separated by training: the loss stays at ln 2 for the pair. What nobody writes is not taught. Cheat: printed words. Link CLIP | Which one do I start from? |
| 7. Choose for a real task | 2-6 | What the task needs, what you have, a supervised or existing model first. Dated model table | How do I know that I chose well? |
| 8. Compare fairly | Probe, nearest neighbour, fine-tuning (links) | Five tests and what each asks. Two published reversals. Baselines. Layer, head and settings on validation only. Overlap with the training collection | What did the collection contain? |
| 9. Whose pictures | - | People, consent, licence, bias, and what an unlabelled collection hides | A one-page decision list |
| Practice, ending | all | | |

First pass: 1, 2, 3, 7, 8. Sections 4-6 are short and stand alone; marked "one family each".

**Worked numbers (all recomputed by a script at build).**
- A property redrawn with chance q in each view has correlation (1-q)^2 between views: 1, 0.5625, 0.25 and 0 at q = 0, 0.25, 0.5, 1. A mirror used with chance f gives (1-2f)^2: 0 at f = 0.5, and 1 again at f = 1, because then both views are always mirrored. Simulation with 400,000 draws agrees to 0.004.
- With the description's spread held at 1, the mean squared difference of two views is 2(1 - correlation). Without a spread rule, answering 0 for every picture costs 0.
- Hidden leaf side, 50/50, coded 0 and 1: best guess 0.5, error 0.25; guessing 0 or 1 costs 0.5 on average.
- Teacher certain of prototype 1 for every picture and student the same: cross-entropy 0. A useful target (0.9, 0.1), matched perfectly, costs 0.325. The lower loss belongs to the useless model.
- Two fruits with the same caption: each has two equally good candidates, so the loss cannot go below ln 2 = 0.693.

## 4. Drawings

1. **Four demands on one fruit** (anatomy). Input, network, target, comparison, for each family. The target is drawn: other view; hidden pixels; teacher's bars; caption.
2. **Two views and what survives.** Same fruit under colour turn, mirror and crop, with its three properties marked "same", "lost", "gone from the picture".
3. **Result picture.** One query fruit and its nearest neighbours under each training, from saved features. The reader sees mixed colours, then mixed sides.
4. **Average of two answers.** Left leaf, right leaf, and the faint double leaf that squared error prefers.
5. **Two collapses.** Bars for three pictures: all even; all on one prototype; useful. Loss under each.
6. **What each test may change.** The network with its frozen part shaded, for nearest neighbours, linear layer, full fine-tuning and a layer for every patch.
7. **Two published reversals** as paired slope lines, values printed.

Labels at least 12 px; drawings are recomposed, not shrunk, at 390 px. Properties keep one hue each through the whole page.

## 5. Labs

| Lab | Question | Model | Controls | Null case |
| --- | --- | --- | --- | --- |
| What survives (section 2) | Which properties does a list of changes let the model keep? | Correlations from section 3's formulas, computed live. The description has room for the 1, 2 or 3 most stable properties, which is the exact optimum for three independent +1/-1 properties, uncorrelated outputs and a fixed spread | Colour redraw chance; mirror chance; room | All changes at 0: three equal correlations, so nothing favours one property; the lab says "tie" |
| Same models, different test (section 8) | Who wins, and does the answer change with the test? | Saved scores of every run in section 3, per seed | Task; test; labelled pictures (16 or 1,000) | "Ripe" with raw pixels, plain and mirror trainings: all near 1, no winner |

The first lab's text says that a real network is not limited to independent properties or to a straight-line description. A mirror moves only side; it leaves ripe and kind alone. No prediction gates.

## 6. Programmes (`public/learn-code/ssv/`)

| File | Job | Expected time |
| --- | --- | --- |
| `fruit.py` | Draws the pictures; saves a contact sheet | seconds |
| `agree.py` | Trains the small encoder with one list of changes; NumPy with written-out gradients | about 40 s per run, 63 MB, two threads |
| `compare.py` | Nearest neighbours, linear layer, 16 labels, for all saved features; scikit-learn; writes every answer | under 1 min |
| `by_hand.py` | Every number in section 3's list | instant |
| `frozen_clip.py` | The existing model as a starting point: frozen CLIP ViT-B/32 on the same fruit, resized properly; prints saved results if weights are absent | about 1 min, through heavy.sh |

Scratch route: `agree.py`. Library route: scikit-learn probes and `transformers` for the frozen encoder. The InfoNCE gradient is reused from Loss Functions and checked against finite differences (largest error 1.3e-9 in the pilot).

## 7. Pilot (development pictures only; not page numbers)

**Plan first.** Written before any run (`scratchpad/ssv/work/plan.txt`): properties, trainings, 4,000 unlabelled pictures, batch 128, Adam 0.001, temperature 0.2, seeds 0-2, measures, and expected results. Two changes were made before any score existed: the PyTorch version used 595 MB, above this stage's limit, so the encoder became a small NumPy network (1200-64-32, head 32-16); and 800 steps became 3,000 and then 1,000 to keep a run under a minute.
Labelled rows 1,000; scored rows 1,000. **These scored rows are development rows.** Stage 2 draws fresh test pictures with a new seed, keeps the plan, and scores once.

Fraction correct, features before the head, seeds 0, 1, 2; guessing gives 0.50:

| Training | Ripe, nearest | Kind, nearest | Side, nearest | Ripe, 16 labels | Kind, 16 labels | Side, 16 labels |
| --- | --- | --- | --- | --- | --- | --- |
| move, light, noise | 1.00, 1.00, 1.00 | 0.98, 0.68, 0.95 | 0.99, 0.99, 1.00 | 1.00, 0.99, 1.00 | 0.76, 0.57, 0.59 | 0.89, 0.84, 0.90 |
| + colour turned | 0.89, 0.51, 0.53 | 0.99, 0.99, 1.00 | 1.00, 1.00, 1.00 | 0.77, 0.52, 0.50 | 0.95, 0.94, 0.95 | 1.00, 1.00, 0.99 |
| + mirrored half the time | 1.00, 1.00, 1.00 | 0.97, 0.86, 0.93 | 0.49, 0.51, 0.51 | 1.00, 0.99, 1.00 | 0.71, 0.60, 0.67 | 0.49, 0.49, 0.49 |
| untrained network | 1.00, 0.99, 0.99 | 0.83, 0.79, 0.87 | 0.97, 0.91, 0.98 | 0.95, 0.93, 0.93 | 0.57, 0.57, 0.57 | 0.67, 0.66, 0.77 |
| raw pixels | 1.00 | 0.94 | 1.00 | 0.99 | 0.65 | 0.87 |

What the page may say, if the fresh test agrees:
- Turning colours removes ripeness, almost to guessing in two seeds and partly in one. It also gives the best kind score with 16 labels in every seed. The same change helps one task and ruins another.
- Mirroring removes side in every seed and leaves ripeness alone.
- With 1,000 labels, a linear layer on raw pixels reaches 1.00 on ripe, kind and side (0.996 on kind). The gain from training without labels shows with 16 labels, not with 1,000.
- The features before the head kept more ripeness than the head's output in seed 0 of the colour training (linear layer 0.98 against 0.88), and about the same in seeds 1 and 2 (0.58 and 0.57; 0.63 and 0.61). So "the head protects the features" is shown weakly here; SimCLR's table carries the claim.
- Mean colour alone scores 1.00 on ripe and 0.47-0.55 on kind and side, so colour gives away nothing else.

**A fourth training is left out of the results, and the page will say so.** A prediction model of the same size (75% of 4 x 4 blocks hidden, pixel target) kept ripeness and scored 0.52-0.54 (kind) and 0.55-0.65 (side) with nearest neighbours, worse than the untrained network. Its error, 0.021, was close to what the average picture scores, 0.0235 (measured on unchanged pictures, so only roughly comparable). It had hardly learned its own task, so it says nothing about MAE. I had expected it to keep all three. Section 4 uses the hand calculation instead.

**Not shown by this experiment:** anything about real fruit, large models, or crops. The three properties are independent and exact by construction, which real properties are not.

## 8. Choosing (content of section 7)

| The task needs | Start with | Because | Check first |
| --- | --- | --- | --- |
| Named classes like those of a public labelled set | a supervised model | often the strongest at equal size in one large comparison | that comparison is from 2023 and excludes very large models |
| Whole-picture similarity, few labels | a teacher-matching or view-agreement model | neighbours are meaningful without training | the change list against your classes |
| Parts, outlines, depth, point matching | a teacher model with a patch objective | patches were trained to describe their own place | patch size against object size |
| Search or classes in words | a caption-matched model | only it has a text side | wording, languages, what captions omit |
| Many own pictures, few labels, unusual camera | continue training, usually by prediction or a teacher | no change list, or a short one, to get wrong | a frozen existing model as baseline |
| Enough labels to tune everything | any of them, tuned | tuning can recover much of what is hard to read | a masked model may gain most |

Order of work: raw-pixel or simple baseline, then a frozen existing model, then tuning, and only then training without labels on your own pictures.

**Dated model table** (licences read at the source, 23 December 2026; "maker says" unless noted):

| Model | Family | Weights' licence | Note |
| --- | --- | --- | --- |
| SimCLR v1, v2 | views | Apache 2.0 | repository archived July 2024; TensorFlow |
| MAE | prediction | CC BY-NC 4.0 stated for the project | archived August 2025; no separate line for weights |
| DINOv2 | teacher + hidden patches | Apache 2.0 | XRay-DINO and Cell-DINO weights in the same repository: noncommercial research |
| DINOv3 | teacher + hidden patches | DINOv3 License, 14 August 2025 | custom; pass on the same terms, show "Built with DINOv3", some uses barred; download needs an account |
| CLIP ViT-B/32 | caption | MIT file in the repository; the page does not say whether it covers weights, and the Hugging Face card states no licence | the card puts any deployed use out of scope |
| SigLIP 2 | caption | Apache 2.0 | adds other signals; see Vision-Language Models (planned) |
| Perception Encoder | caption | Apache 2.0 badge for its models | authors say useful features sit in middle layers |
| EUPE (2026) | distilled from other encoders | FAIR Noncommercial Research License | on-device sizes |

The table says it is not legal advice, and that a licence for weights says nothing about the rights in the training pictures.

## 9. Claim ledger

"Text" means I read the extracted PDF text; "tool" means a page-reading tool answered, and the figure is rechecked in the text at build.

| Claim | Source and place | Read |
| --- | --- | --- |
| Crops of one picture share colours, and colour histograms alone can tell pictures apart | SimCLR, 2002.05709, section 3.1 | text |
| Features h against head output g(h): rotation 67.6 / 25.6 (guess 25), colour or grey 99.3 / 97.4 (guess 80); the head may drop colour or orientation | SimCLR, section 4.2, Table 3 | text |
| Adding rotation to MoCo: rotation reading 61.1 to 43.3, ImageNet-100 81.0 to 79.4 | "What Should Not Be Contrastive", 2008.05659, Table 1 | text and page image |
| MoCo with colour changes trails a version that keeps colour apart: iNat-1k 36.2 / 41.2 | same, Table 2 | text and page image |
| Without colour changes BYOL loses 9.1 points, SimCLR 22.2; without predictor or without slow target BYOL falls to 0.2-0.3% | BYOL, 2006.07733 | tool |
| MAE ViT-L: linear layer 75.8, MoCo v3 77.6; fully tuned 85.9 against 84.1; "largely uncorrelated" | MAE, 2111.06377, Table 3, section 4.3, appendix B | text and page image (Table 3) |
| Colour jitter lowers MAE (84.9 to 84.3 tuned, 73.5 to 71.9 linear); it works with no augmentation (84.0, 65.7) | MAE, Table 1 | text |
| ADE20K, ViT-L: MAE 53.6, MoCo v3 49.1, supervised 49.9 | MAE, Table 5 | text and page image |
| ViT-S, linear / nearest: BYOL 71.4 / 66.6, MoCo v2 72.7 / 64.4 (run by the DINO authors): the order swaps | DINO, 2104.14294, Table 2 | tool |
| Centring and sharpening each prevent one collapse; both are needed | DINO, section on collapse | tool |
| Linear and nearest rankings almost agree (0.99) when features are normalised; on average they predict other data sets best; tuning on 10% of labels best predicts full tuning elsewhere; family differences are largely backbone differences | 2407.12210v2, sections 4.1 and 5; 26 models, 11 data sets | text |
| Supervised convolutional networks from large labelled sets did best on most tasks; at equal architecture and similar data self-supervised ones are highly competitive | Battle of the Backbones, 2310.19909v2, abstract | text |
| DINOv2 removed near-copies of benchmark test and validation pictures; faces blurred; 142M pictures | DINOv2, 2304.07193, sections 3 and A.3 | text |
| DINOv3: 1,689M pictures chosen from about 17 billion public Instagram posts; the data section as read does not mention consent | DINOv3, 2508.10104v1, 3.1 | tool; first part of page |
| Accuracy by household income: DINOv3 69.6 low, 90.9 high | DINOv3, Table 26 | tool |
| Classification improves to the last layer, depth and point matching peak earlier | DINOv3, appendix B.2 | tool |
| ImageNet-trained unsupervised models repeated 8 documented human biases | Steed and Caliskan, 2010.15052, abstract | tool |
| Pretraining on pictures without people transfers about as well, even to pose | PASS, 2109.13228, abstract | tool |
| View agreement gains from pictures with one centred object | 2007.13916, abstract | tool |
| Methods that spread features evenly suit balanced data badly matched to rare kinds | Cookbook, 2304.12210, 3.3 | tool |

**Canonical treatments.** *Foundations of Computer Vision*, chapter 30 (free online): compression, imputation, contrastive learning, alignment and uniformity, and a drawn-shapes experiment in which crops alone keep colour and lose shape. *A Cookbook of Self-Supervised Learning*: families, projector, evaluation. Adopted: the families as one map, the drawn experiment, evaluation protocols. Left to other lessons: clustering, uniformity, pretext tasks, correlation-based losses (Barlow Twins and VICReg, named once as the "spread rule"), JEPA (one dated sentence and a link), theory, distributed training.
Our result differs from the book's: without colour changes our model still kept shape in most seeds. Different pictures, model and loss; the page says so in a sentence and does not explain it.

## 10. People, consent and bias (section 9)

Public is not the same as agreed. The page says what each maker states about its collection, and "not stated in the pages we read" otherwise. No picture of a person is shown. No label does not mean no choice: someone chose the sources, filters, changes and captions. Audit by group on the task itself, because an unlabelled collection has no group counts to inspect. A frozen encoder passes its gaps on to every task built on it.

## 11. Practice (tasks only)

1. **Predict from a change list.** A list for road-sign pictures, with a mirror, a half turn and strong grey conversion: which of four sign properties survive? New chances to compute by hand.
2. **Repair a list.** Chest X-rays carry a side marker, and which side the heart is on matters. Rewrite a borrowed list and say what evidence would show that the repair worked.
3. **Two hidden answers.** A 70/30 hidden value: best guess, its error, and what a picture made of such guesses looks like.
4. **Read a falling loss.** A log with falling loss and almost identical outputs for all pictures: which checks, and which collapse?
5. **Choose and defend.** Three short briefs (herbarium search in words, crack outlines in concrete, 200 labelled bird calls as pictures) with licence and compute limits. Several answers are valid; the solution shows criteria.
6. **Find the unfair step.** A comparison that chose the layer on test pictures, gave one model more labels, and used a public benchmark contained in one model's collection.

Leak check at build covers the body, both labs in all states, and all programme output. The labs contain no 70/30 split and no road signs.

## 12. Terms and symbols introduced

- **view**: a changed copy of a picture. **change list**: the changes used to make views (papers: augmentations). **family**: one of the four training signals.
- **ripe, kind, side**: properties of the drawn fruit. **q**: chance that a view redraws a property; **f**: chance that it is mirrored. (q is a passage or shrink factor in other lessons; f is focal length in the camera lessons.)
- **even collapse, certain collapse**: all pictures get the same flat, or the same one-hot, answer.
- **features** (before the head) and **head output**; h and z only in code comments. **frozen**, **linear layer on frozen features** (= linear probe, as in Image Classification).
- Reused unchanged: picture, object, source, shortcut, label-keeping change, linear probe (Image Classification); prototype, centre, teacher, student (Vision Transformers); paired caption (CLIP).

## 13. Opening bridge and ending links

Opening: three frozen models and one basket of fruit. Ending: Contrastive Learning, Self-Distillation, Masked Autoencoders, Barlow Twins & VICReg (all planned) for each method in full; CLIP (planned) for captions; Vision Transformers for the teacher's arithmetic; Transfer Learning for tuning; Image Classification (planned) for splits and shortcuts; Semantic, Instance & Panoptic Segmentation for tasks that need parts.
Links other lessons should gain: Vision Transformers section 6 and "Choose an experiment"; Representation Autoencoders section 2; ConvNeXt section 5; CLIP's ending.

## 14. Open points for the design reviewer

1. Is leaving the prediction training out of the results table, with the sentence above, the right call? The alternative is a longer run, three more trainings and about 5 minutes.
2. The frozen CLIP comparison has not been run. If CLIP reads a property badly at this picture size, the page reports it and does not generalise.
3. Nine trainings are on the page, twelve were run. Fresh test pictures are scored once in stage 2. Neither queue was used: each run took under 1 minute and about 65 MB, one after another. One queued job was withdrawn before it started. The two PyTorch timing runs and a memory test briefly used up to 598 MB.

## 15. Resolution of the design review (24 December 2026)

Sections 1-14 above are the plan as reviewed. Where they differ from this section, this section holds.

1. **Ripeness claim.** Reworded to what training stops rewarding, with the loss measured. All seven seeds are printed. The network in the opening picture is chosen by a rule in `test-plan.md` (the middle of the seven on ripe, nearest neighbours), written before the test pictures were drawn.
2. **Colour leak.** Green is now red plus exactly a third of the colour circle, same spread. A third of a turn changes the channels of every pixel around (checked to 2e-16). The turn-proof test is printed by `fruit.py`: 0.52 on ripe. Every training was repeated; no number of the pilot is on the page.
3. **By construction and found** are separate sentences for mirror and colour.
4. **Baselines.** Raw pixels, mean colour and the untrained network stand in every table. The page says the drawn task is easy and does not show that training without labels is worth doing.
5. **Lab rule** restricted to weighted sums; products named; kind survives because no control touches it; q = 1 tied to section 3.
6. **One table** of useless answer, cost and block for the four families. Centring and sharpening only together with a slowly moving teacher. Caption: "each then pays at least ln 2", only for the two pictures in one batch.
7. **Reversals** beside 0.99 over 26 models. MAE 26.6 raw and 47.7 normalised found in the text of Table S.2; normalisation of our own tests stated.
8. **DINOv3**: both texts read again on 24 December, dates and links on the page. Cell-DINO code and weights separate.
9. **Length**: 7 sections and practice, 5 drawings, 1 lab, 4 programmes, 4 practice tasks. The opening shows the nearest-neighbour picture, so section 3 starts with the tables.
10. **No unpublished lesson needed.** Planned ones only in the ending. CLIP was published while this lesson was built, so it is linked without "(planned)" and without an anchor. Image Classification linked without anchor.
11. **Sources read in the paper's own text** (PDF text): BYOL 9.1 / 22.2; Steed and Caliskan abstract; PASS abstract; 2407.12210 Table S.2 and section 4.1; SimCLR appendix A (hue change up to 0.2 of the circle at full strength, with chance 0.8; grey with chance 0.2); DINOv2 blurring; MAE Table 1. **Quoted by a page-reading tool from the HTML version, three readings agree, not seen as text by me:** DINO Table 2 and the collapse passage; DINOv3 3.1, B.2 and Table 26. The PDF files are over the tool's size limit. **Dropped:** BYOL 0.2-0.3%, 2007.13916, Cookbook 3.3, "often the strongest at equal size", rotation numbers of 2008.05659.
12. **Test fixed first**: `public/learn-code/ssv/test-plan.md`, written 00:11 on 24 December, before any training or test picture. 15 trainings. The scoring program was tried on 200 + 150 pictures of seeds 1 and 2 with untrained networks only.

`frozen_clip.py`, the second lab and the hidden-part training are not in the lesson.

**Links other lessons should gain** (none edited): Vision Transformers, section 6 and "Choose an experiment before choosing a fashionable model"; Representation Autoencoders, section 2 ("the choice of distortions is a choice of what to ignore"); ConvNeXt, section 5; CLIP and Image Classification, endings (the latter still says "(planned)").
