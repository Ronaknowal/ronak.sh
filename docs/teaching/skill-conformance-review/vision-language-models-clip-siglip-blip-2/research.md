# Vision-Language Models (CLIP, SigLIP, BLIP-2): stage 1 design

Topic id `vision-language-models-clip-siglip-blip-2`. Design only, 24 December 2026. No lesson file, training, picture or model feature exists yet. Every experimental result below is an expectation, not a finding.

**The question the page answers.** CLIP gives a score between a picture and a sentence that somebody else wrote. How do we get a model that answers a typed question in words, and how do we know the answer came from the picture?

## 1. Scope and overlap

### What the published lessons already hold

I read these in the source. The module's ownership table does not list the Multimodal Pre-Training and Interleaved overlaps, and they change this design.

| Lesson | Already taught there | Here |
| --- | --- | --- |
| CLIP & Language-Supervised Visual Learning | Two encoders, softmax loss, zero-shot use, a probe, counting, and the "learned match" on exchanged sides and colours | One short recall and a link. No second explanation |
| Multimodal Pre-Training (Vision Encoders, Cross-Modal Alignment) | Section 6: sigmoid formula, division by N, a 3-pair hand score, code, a paragraph on chunks. Sections 7 to 10: projector, prefix and target shift, gradients through frozen weights, LLaVA stages, learned queries, the Q-Former's three masks, Flamingo's gate. Section 13: blank and shuffled controls on digits. Its decoder is random, not a pretrained language model | Recall the formula in one line and link. **New:** why there is a bias, the start of training, batch evidence, a trained bridge into a pretrained language model, choosing between connectors on evidence |
| Interleaved / Cross-Attention Architectures | Cross-attention by hand, resampler, closed gate, drawings of Flamingo, BLIP-2, LLaVA and Idefics2, a small digit question model, cost and cache | One comparison drawing and a link. No gate or resampler arithmetic |
| Multimodal Dataset Alignment, Missing Modalities & Evaluation | Shuffle, shuffle inside groups, leave out and retrain, stand-ins for a missing input, the VQA v2 balancing story (section 5) | Used on our model, in that lesson's words, with a link. Goyal's numbers are not repeated |
| Text Summarization (Extractive & Abstractive) | ROUGE, claims checked against a source | Link. CIDEr is new |
| Question Answering & Reading Comprehension | Exact match, token F1, partial-input baseline | Link. Ten-person VQA accuracy is new |
| Evaluation Metrics for Generative Models (FID, IS, CLIP Score) | CLIP score | Link only |

VQA accuracy, CIDEr, CHAIR and POPE appear in none of these except as a passing name (searched in the five nearest lesson files).

### Where the lesson stops

Text for the page, roughly: "This lesson ends with a model that takes one picture and one short request and writes a short answer. Multimodal LLMs (GPT-4V, Gemini, LLaVA, Qwen-VL) (planned) takes up whole assistants: instruction data, many pictures, conversation, high resolution. Early Fusion Multimodality (Llama 4) (planned) drops the separate, already trained picture encoder and trains one model on both kinds of token." Both are absent from the manifest, so they get no anchor.

### Topic note

`docs/teaching/topic-notes/vision-language-models-clip-siglip-blip-2.md`, one open entry (23 December 2026): teach the SigLIP loss and joining an image encoder to a language model; do not teach CLIP training or zero-shot again; read the related lesson. **Adopted in full.** To be marked in the note at the build.

## 2. Prerequisites (exact catalogue titles)

Needed:

- CLIP & Language-Supervised Visual Learning (already recorded)
- Causal Language Modeling (Next-Token Prediction) (**proposed addition**: sections 4 and 5 depend on next-token loss and greedy generation)

Helpful, linked where used: Multimodal Pre-Training (Vision Encoders, Cross-Modal Alignment); Interleaved / Cross-Attention Architectures; Multimodal Dataset Alignment, Missing Modalities & Evaluation; Vision Transformers (ViT, DeiT, Swin, DiNOv2); Self-Attention & Multi-Head Attention; Loss Functions (CE, MSE, Focal, Contrastive, Triplet).

Multimodal Pre-Training stays "helpful", so the page repeats the sigmoid formula and one drawing of the prefix. That is enough to follow without it.

## 3. Concept ladder

| # | Section | Needs | Adds (main idea) | Question that leads on |
| --- | --- | --- | --- | --- |
| 1 | A score is not an answer | CLIP's two vectors and cosine | CLIP chooses from a list you supply. A typed question needs words back. Two separate jobs: train a good picture encoder, then let a language model read it | Can the encoder's training be made simpler than a contest over the whole batch? |
| 2 | Ask about each pair alone | Softmax loss from CLIP, logistic function | N² yes/no questions replace the contest. A constant added to every score cancels in softmax but not here, so the bias has a job: it says how rare a right pair is | If each pair stands alone, does batch size still matter? |
| 3 | How big a batch? | Section 2 | Cheaper memory is a fact of the arithmetic. Quality is an experiment. What SigLIP measured, and what it did not | We have a good encoder. How can a language model read its output? |
| 4 | Pictures as rows the model can read | Next-token prediction; rows of width 768 | A trained map turns CLIP's vector into rows placed before the question. The language model is unchanged. Captioning and answering are one machine with two requests | Did the answer come through the map, or from the question? |
| 5 | Train one and find out | Section 4; shuffle test | Our trained bridge against question alone, shuffled picture and probe, by kind of question, then the total | Where does the weakest kind lose its information? |
| 6 | One row or forty-nine? | Section 5; patches | One vector against patch rows, with a control that uses the same patch values averaged | Which connector do real systems use? |
| 7 | Three ways to connect | Sections 4 to 6 | Rows in front, learned queries, separate memory: what each spends, and what published comparisons support | How are such systems scored when answers are free text? |
| 8 | Score words fairly | Counting; average | VQA accuracy from ten people, CIDEr and what it misses, invented objects, always-yes, answers without a picture | Practice |
| 9 | Practice | All | Eight tasks | |

Opening bridge: a plain `<Prose>` story. You have a drawing with a red circle, a blue star and a white heart. CLIP can rank ten sentences about it. Now somebody types "What color is the star?" and there is no list. Ending links: the two planned lessons above, Any-to-Any Models (planned), Hallucination Detection & Mitigation (planned), and Multimodal Dataset Alignment for a full test plan.

## 4. Foundational drawings

1. Same picture twice: CLIP with a supplied list and one score each; a question going in and a word coming out.
2. A 3 by 3 score table seen two ways: one row as a contest, and nine separate yes/no cells. Raise one wrong pair and see which cells change.
3. The first step of training: one right pair and N − 1 wrong pairs as two piles of push on the bias, with b = 0 and b = −10.
4. The bridge: CLIP (frozen), map (trained), four picture rows, question rows, GPT-2 (frozen), answer. Loss marked on answer tokens only.
5. Real result figure: for each kind of question, bars for question alone, shuffled, bridge and probe, with the "knows the colors, not whose" line.
6. One vector, averaged patches and 49 rows drawn over the same scene.
7. Three connectors side by side, with the number of rows the language model must carry.
8. Ten people's answers turned into 0.3, 0.6, 0.9 and 1.

## 5. Arithmetic checked for sections 2 and 8

Recomputed with a short NumPy program (disposable, scratchpad `vlm/hand.py`). Notation: h_ij = s u_i·v_j + b, z_ij = +1 on the diagonal and −1 elsewhere, loss = (1/N) Σ ln(1 + e^(−z_ij h_ij)). **b here is the bias, not a baseline**; the page says so once.

**Hand case.** Cosines [[.7,.3,.1],[.2,.6,.5],[.1,.3,.5]], s = 10, b = −5.

- Scores h: [[2,−2,−4],[−3,1,0],[−4,−2,0]].
- Terms: [[.1269,.1269,.0181],[.0486,.3133,.6931],[.0181,.1269,.6931]]. Loss 0.7217. The three right pairs carry 52% of it.
- A right pair and a wrong pair with the same cosine, .5, have the same term, .6931. With s = 10 and b = −5, cosine .5 is the point of no opinion. This makes −b/s a readable threshold.
- Same table with b = 0: loss 5.2891, nearly all from wrong pairs.
- Raise the wrong pair (2,3) from .5 to .8. In softmax, picture 2's right caption falls from .721 to .119, so every probability in the row moves. In the sigmoid loss one term changes, .6931 to 3.0486.

**Start of training.** An illustration with all cosines taken as 0, s = 10. "Push" is the size of the gradient on b.

| N | b | Loss per picture | Push from wrong pairs | Push from right pair |
| --- | --- | --- | --- | --- |
| 32,768 | 0 | 22,713.0 | 16,383.5 | 0.5 |
| 32,768 | −10 | 11.49 | 1.49 | 1.00 |
| 32,768 | −ln(N−1) = −10.40 | 11.40 | 1.00 | 1.00 |
| 1,024 | −10 | 10.05 | 0.05 | 1.00 |
| 1,024 | −6.93 | 7.93 | 1.00 | 1.00 |

So b = −10 balances the two sides near N = 22,027. It is suited to SigLIP's batch sizes and is not a universal constant. With cosine .2 everywhere and N = 16,384 the wrong pairs already push 5.49: the balance moves with the encoders, which is why b is learned.

**Why a missing bias is not a disaster in SigLIP's table.** My own explanation, to be labelled as such: the encoders can imitate a bias. Give every picture a shared component a and every caption −a. Right pairs then score 1 − 2a² and wrong pairs −a² (a² = .2 gives .6 and −.2). Part of the vector is spent on doing the bias's work.

**VQA accuracy.** Average over the ten ways to leave one person out: given by 1, 2, 3, 4 or more people → .3, .6, .9, 1. The paper's short formula min(m/3, 1) gives .33, .67, 1, 1. The page states both and says which is used.

**Library check.** transformers 5.5.4 `SiglipModel` implements this loss with `logsigmoid`, sums each row and averages. Its weight initialisation sets the log scale and the bias to zero (read in the source; my attempt to instantiate a small model hit the 30 s limit). The page may say: a model built fresh from a config there does not start from the paper's values. Recheck by running it at the build.

## 6. Experiments

### Data

Drawings made by my program, stated beside every result. Three objects in three of four corners, one corner empty. Six shapes (circle, square, triangle, star, cross, heart) and six colors (red, blue, yellow, white, black, purple). Shapes differ within a scene, and so do colors. No green, by the site's rule. All 14 answer words are one GPT-2 token each with a leading space (checked).

- 57,600 arrangements exist (4 empty corners × 120 shape orders × 120 color orders). Train 8,000, validation 1,000, test 2,000 scenes, with no arrangement in two parts. Seeds fixed before drawing: 11, 12, 13.
- Varied independently of everything asked: size, small shift inside the corner, rotation up to 15 degrees, grey background level.
- Limit to state: every single color–shape pair occurs in training. Only the arrangement is new.

Kinds of question and their floors:

| Kind | Wording | Guess | Knows what is there but not where or whose |
| --- | --- | --- | --- |
| Color | What color is the triangle? | 1/6 | 1/3 |
| Place | What shape is at the bottom right? | 1/6 | 1/3 |
| Presence | Is there a heart? | 1/2 | 1 |
| Caption | Describe the picture: → "a red circle, a blue star and a white heart" in reading order | | |

A simulation of the scene rules alone (40,000 scenes, no pictures) gave 33.5% for the middle floor, 50.1% "yes", and 16.7% for a perfect reader given another picture that also contains the named shape.

**Giveaway tests before any scoring.** Predict each answer from ink amount, mean brightness, background level, object size, shift and rotation, and from the question text alone, using a small logistic regression and a depth-3 tree. Anything whose 95% interval lies above the guess level by more than 2 points means the generator is repaired and redrawn before features are used. Presence and place can legitimately be read from ink for some shapes. So ink per shape is equalised, then size is varied independently (CLIP review's warning).

### Models

- openai/clip-vit-base-patch32, frozen, features cached once. *Pooled*: the 512 numbers of the projected picture vector. *Patches*: 49 × 768 final-layer states. Both are standardised with training mean and spread.
- gpt2 (small, width 768), frozen, in evaluation mode.

| Arm | Trained part | Rows | Weights | Runs |
| --- | --- | --- | --- | --- |
| A. Pooled bridge | One linear map 512 → 4 × 768 | 4 | 1,575,936 | 3 seeds |
| B. Patch bridge | One linear map 768 → 768, shared by all patches | 49 | 590,592 | 3 seeds |
| D. Averaged patches | Same map as B on the mean patch | 1 | 590,592 | 1 seed |
| C. Question alone | Four learned rows, the same for every scene | 4 | 3,072 | 1 seed |
| Learning-rate trials | The other candidate for A and for B | | | 2 |

**Ten trainings in all.** Fixed for every arm: AdamW, weight decay 0.01, 3,000 steps, 100 warm-up steps then cosine to zero, gradient clip 1.0, 64 rows per step (16 of each kind and 16 captions), the same order of scenes and questions for a given seed, 32-bit weights, the same device. Learning rates 1e-3 and 3e-3. The choice is made with seed 0 on validation, by the plain mean of the three question kinds. C and D take B's choice. Final step only; no early stopping. The unused rate's result is printed too.

**Probe.** Multinomial logistic regression with an L2 penalty from {0.01, 0.1, 1, 10, 100}, chosen on validation. One classifier per wording: 6 for color, 4 for place, 6 for presence. Same training scenes. Run on pooled, averaged-patch and flattened-patch features. The page must say that the probe has an easier job: it never reads the question, because we picked its classifier. It shows what can be read linearly; a low probe does not prove the information is absent.

### Scoring, fixed now

- Main score: the first generated token, greedy, over all 50,257 tokens, exact match. Second score: the best among the allowed answers for that wording. Both published.
- 2,000 test scenes, one question of each kind per scene, chosen by seed. Every single answer saved.
- **Shuffled picture:** the finished A and B, five fixed reorderings with no scene left in place. Two forms: any other scene, and a scene that keeps the question answerable (contains the named shape, or has that corner filled). Report accuracy and the share of changed answers.
- **Captions:** all three objects right; share of named shapes not in the scene; share of color–shape pairs not in the scene; share of captions with at least one invented shape.
- Intervals: resample test scenes, 10,000 times, paired differences. Seeds shown as separate dots, never folded into the interval. An interval that includes zero is written "no difference found".
- Order on the page: kinds first, total last. The total is the plain mean of three kinds and says so.

### What may happen, and what the page then says

| Result | The page says |
| --- | --- |
| Bridge well above 1/3 on color and place, shuffled near 1/6 | The answer comes through the map, for these drawings |
| Bridge near 1/3 on color, presence high | It reports which colors are there but not whose. A single total would have hidden this |
| Probe clearly above bridge | More can be read from the vector than our model says. The loss lies after the encoder. Fu and others (2025) report the same pattern for large models |
| Bridge at or above probe | No loss found in the bridge. The published pattern did not appear here, with our small set and linear probe |
| Bridge no better than question alone | This training failed to connect them. The page keeps the result, reports the probe, and does not tune further on test scenes |
| Pooled equals patches on place | One vector was enough for three objects and four corners. It is not evidence for dense pages |
| Patches ahead, averaged patches not | Separate rows helped, since layer and map are the same |
| Patches and averaged patches both ahead | The layer matters, not the number of rows |
| Question alone above guess | A giveaway exists. Nothing is published until it is found |

### Pilot, for the reviewer to approve

One pooled run of 200 steps on 1,000 scenes with its own seed (91), never used again. It checks that loss falls, that masks are right (changing a later token must not change an earlier score) and how long a step takes. No setting is chosen from it except a repair of a plain fault. It would be an eleventh, short run. Without approval I start with the learning-rate trials.

### CIDEr check, no training

On our own test captions: score a caption with one color changed against a caption with every fact right but reworded ("a star that is blue, …"). References: three wordings per scene, written by my program. Document counts from the 2,000 test scenes. If the wrong color scores higher, the page shows it as an example of a score that rewards wording. If not, the page says that CIDEr caught this error, and keeps CHAIR's published comparison as the evidence. Label: our own implementation of the 2015 formula without stemming, not the official program.

### Run time

Not measured. The pilot supplies the time per step. Expected heaviest work: caching 11,000 pictures and arm B (49 rows more per example). Graphics work goes through `gpu.sh`, and all arms use the same device.

## 7. Programs on the page

| Program | Data | Expected time on a processor |
| --- | --- | --- |
| 1. Sigmoid loss: hand case, one changed cell, the start-of-training table | Numbers typed in | About a second |
| 2. A small bridge: draw 600 scenes, compute CLIP vectors, train the 512 → 4 × 768 map on two kinds of question, answer with own and shuffled picture | Drawn by the program; downloads the two models on the learner's machine | Minutes; to be measured, and cut down if over ten |
| 3. Scores: ten answers → accuracy; invented objects; always-yes on a balanced yes/no set | Typed in | About a second |

Program 2 is a teaching version with weaker training. The page must not present its output as the result of section 5.

## 8. Labs

| Lab | Question | Model behind it | Controls |
| --- | --- | --- | --- |
| A. Who pushes? (section 2) | Which pairs make the loss, and what does the bias change? | Exact arithmetic of section 5 | Bias, scale, batch size (8 to 32,768), "typical cosine of wrong pairs" |
| B. Ask the trained bridge (section 5) | Did this answer come from this picture? | Saved answers of the real runs, not live inference; the page says so | Scene, question, own or other picture, arm (pooled, patches, question alone, probe). Prediction first |
| C. Ten people (section 8) | What is this answer worth? | Exact leave-one-out rule | Edit ten answers and the model's answer; both formulas shown |

## 9. Practice (eight; answers only in the lesson)

1. Compute one row of a changed sigmoid table and name the largest term.
2. A colleague adds 3 to every score. Say what each loss does, and why.
3. Given N, find the constant b that balances the two sides, then say what is assumed.
4. Mark which tokens carry loss in a prefix + question + answer sequence with padding.
5. A results table with a strong total and one kind at 1/3: diagnose it, and name the next test.
6. Choose a connector for reading small text under a limit on rows, and say what evidence is missing.
7. Score three answers against ten people by both formulas.
8. Audit a claimed "90% on a yes/no object test" with share of yes, picture removed and absent-object choice.

Each section check asks something different from these.

## 10. Terms and symbols

Kept from the shared list: N, u_i, v_j, s, right/wrong pair, linear probe, shuffled picture, leave out and retrain, invented detail, CLIP input. New: **bias b** (this lesson only), **yes/no label z_ij** (as in Multimodal Pre-Training), **picture rows** (field name: visual prefix or visual tokens), **bridge** (field name: connector or projector), **frozen**, **question alone** (field name: blind baseline), **VQA accuracy**, **CIDEr**, **CHAIR**, **POPE**. "Prior" appears once, as the paper's word for how rare a right pair is.

## 11. Claim ledger

All accessed 24 December 2026. **T** = I read the paper's extracted text. **S** = read through a page-reading tool that summarises, so numbers must be checked again in the original before they go on the page.

| Source | Read | Used for, with conditions |
| --- | --- | --- |
| SigLIP, Zhai et al. 2023, [2303.15343](https://arxiv.org/abs/2303.15343) | T | Loss; start t = 10, b = −10. **Table 4** (Base, batch 8k, 900M examples, ImageNet zero-shot): no bias 62.0; b = −10 63.0; b = 0 61.7; b = 0 with t = 1 53.7. So a missing bias costs about one point at the usual scale. **Table 5**, sigmoid/softmax: 3B examples: 512 51.5/47.7, 8k 68.6/66.6, 32k 69.9/69.9; 9B examples: 4k 68.4/66.6, 16k 72.3/71.7, 32k 73.4/72.9, 98k 73.0/73.2, 307k 71.6/72.6. **Table 7**, five repeats at 32k: 70.1 ± 0.2 and 69.9 ± 0.1. Frozen picture side (Table 8): gains up to 256k, small after 32k. Memory: four TPU-v4 chips fit 4,096 against 2,048 |
| BLIP-2, Li et al. 2023, [2301.12597](https://arxiv.org/abs/2301.12597) | T | 32 queries, 188M-parameter Q-Former, two stages, 129M pictures. Zero-shot VQAv2 test-dev 65.0 (ViT-g, FlanT5-XXL), 52.6 (OPT 6.7B), Flamingo-80B 56.3; OK-VQA 45.9 against 50.6. Without stage 1 much lower (Fig. 5). Its limits section: no gain from examples in the prompt |
| Flamingo, Alayrac et al. 2022, [2204.14198](https://arxiv.org/abs/2204.14198) | S, first 100,000 characters | 3B ablation, 4 examples, mean ratio to best known over five development sets: full 70.7; no gate 66.5; language model tuned 62.7; cross-attention in one layer 59.8. The "zero-shot" prompt holds two text-only examples |
| ClipCap, Mokady et al. 2021, [2111.09734](https://arxiv.org/abs/2111.09734) | T | Closest relative of our bridge. COCO CIDEr: frozen GPT-2 with transformer map 113.08; MLP map with tuned GPT-2 108.35; MLP map with frozen GPT-2 92.38 |
| LiMBeR, Merullo et al. 2022, [2209.15162](https://arxiv.org/abs/2209.15162) | S | One linear map into frozen GPT-J 6B. COCO CIDEr: CLIP 54.9, BEIT 22.3. VQA, 4 examples: question alone 36.99, CLIP 40.34, BEIT 31.72 |
| Frozen, Tsimpoukelli et al. 2021, [2106.13884](https://arxiv.org/abs/2106.13884) | S | VQAv2 trained on the task: 48.4, blind 39.1. The gap is the honest measure |
| Hidden in plain sight, Fu et al. 2025, [2506.08008](https://arxiv.org/abs/2506.08008) | S | On visual tasks, reading the encoder directly beats the full model by a wide margin. Reason for our probe |
| Idefics2, Laurençon et al. 2024, [2405.02246](https://arxiv.org/abs/2405.02246) | S | Table 3: frozen backbones: cross-attention 66.7, rows in front 60.3; LoRA: 67.3 and 69.5. The better connector changes with what is trained. Table 4: 64 rows 71.7, 128 rows 71.2. Mean of four sets, 4 examples. I could not read the linear-map comparison in its appendix, so it is not used |
| VQA, Antol et al. 2015, [1505.00468](https://arxiv.org/abs/1505.00468) | T | Rule min(m/3, 1). Open-ended, real images, test-dev: always "yes" 29.66 overall and 70.81 on yes/no; best question-only 50.39; best with picture 57.75. People: question only 40.81, with picture 83.30 |
| [VQA evaluation page](https://visualqa.org/evaluation.html) and the [official program](https://github.com/GT-Vision-Lab/VQA/blob/master/PythonEvaluationTools/vqaEvaluation/vqaEval.py) | S | Leave-one-out average. The program tidies punctuation, articles and number words only when the ten answers are not all the same |
| CIDEr, Vedantam et al. 2015, [1411.5726](https://arxiv.org/abs/1411.5726) | T | Weighted runs of one to four words, cosine to references |
| CHAIR, Rohrbach et al. 2018, [1809.02156](https://arxiv.org/abs/1809.02156) | T | Table 1, TopDown: training for CIDEr raises CIDEr 107.6 → 117.2 and captions with an invented object 8.4% → 13.6%. Karpathy test, beam 5, 80 COCO objects |
| POPE, Li et al. 2023, [2305.10355](https://arxiv.org/abs/2305.10355) | T | Half the answers are yes. LLaVA (2023), random absent objects: accuracy 54.43 with 95.37% yes. Always yes gives F1 66.67 |
| MMStar, Chen et al. 2024, [2403.20330](https://arxiv.org/abs/2403.20330) | T | Mean over six benchmarks: random 18.7, GPT-4V without pictures 41.2, with pictures 66.0 |
| Mirage, Asadi et al. 2026, [2603.21687](https://arxiv.org/abs/2603.21687) | S | April 2026 version: four leading models kept on average 70–80% of their accuracy without pictures across six benchmarks |
| Seeing without Looking, Lan et al. 2026, [2605.22903](https://arxiv.org/abs/2605.22903) | S | Balancing pays: on POPE seven open models fall from .94–.98 to .50–.57 without the picture |
| SigLIP 2, Tschannen et al. 2025, [2502.14786](https://arxiv.org/abs/2502.14786) | T | Keeps the sigmoid loss, adds a captioning decoder and later self-training terms |
| Qwen3-VL, Nov 2025, [2511.21631](https://arxiv.org/abs/2511.21631) | S | SigLIP 2 architecture; two-layer map joins 2 × 2 patches into one row; extra features added to the first three language layers |
| Phi-4-reasoning-vision, March 2026, [2603.03975](https://arxiv.org/abs/2603.03975) | S | SigLIP 2, an MLP, and Phi-4-Reasoning. Map trained first with both sides frozen, then everything |

Coverage check: *Foundations of Computer Vision*, chapter 51 ([visionbook.mit.edu](https://visionbook.mit.edu/VLMs.html), S) treats tokens, CLIP, image-to-text with cross-attention, and visual question answering. This design covers the last two and adds rows in front, learned queries, blind baselines and scoring.

**What the SigLIP evidence does not show** (section 3 says this): one group's models and data; a gap of 0.2 at 32k is about the size of the spread between repeats; "sigmoid needs no large batch" is wrong, since 512 is 18 points below 32k in the 3B column; near-duplicate captions are still marked wrong.

Dated statement planned for section 7: "In two reports I read from November 2025 and March 2026, the encoder is of the SigLIP 2 family and the connector is a small map that puts rows in front." It is about two systems, not the field.

## 12. Questions for the design reviewer

1. **Overlap.** Is one-line recall plus a link right for the sigmoid formula, the Q-Former masks and the gate, given that Multimodal Pre-Training is only "helpful"?
2. **Prerequisite.** Add Causal Language Modeling (Next-Token Prediction)?
3. **Patch comparison.** Pooled and patch arms differ in layer, rows and number of weights. Is arm D with one seed enough to separate these, or should it take three seeds and arm C be dropped? C should sit at guess level by construction.
4. **Three objects.** Or two (floor 1/2, easier) or four (floor 1/4)? I prefer three. If color and place both sit near 1/3 for every arm, the result is still published.
5. **Pilot.** Approve the short eleventh run?
6. **Probe.** Is a separate classifier per wording fair if its easier job is stated beside the figure?
7. **Bias.** Arithmetic plus Table 4 and no training of our own: enough?
8. **CIDEr.** Is an own implementation, labelled so, acceptable for one small check?

## 13. Not read, or read in part

- Flamingo, LiMBeR, Frozen, Fu et al., Idefics2, Mirage, Seeing without Looking, Qwen3-VL and Phi-4 only through the summarising tool; several of these pages were cut at 100,000 characters. Every S number needs a second look at the build.
- Idefics2 appendix A.1.3; the AMBER table in Seeing without Looking; the supplements of the T papers.
- Bodies of Vision Transformers, Self-Attention and Loss Functions beyond their headings and the passages found by search; `LESSON-AUTHORING-HANDOFF.md`; the skill's workflow and review files. To be read before the build.
- Not run: any CLIP or GPT-2 inference. Both sets of weight files are present in the local cache. The tokenizer check used GPT-2's local file.
- No search result later than June 2026 was found and read, so nothing on the page may claim to describe the state of the field in December 2026.

Later build: port 7368, folder dist-vlm.

# Stage 2: build record

Where this part differs from the design above, this part is what was done. The design is kept unchanged so that the changes can be seen.

## 14. Plan for the final runs (written 24 December 2026, 04:51, before any final training and before any test score)

What had been scored by then: nothing with CLIP or GPT-2 on any of these scenes. Only the nuisance test (below) had run, on training and validation scenes.

**Data.** `scenes.py` as shipped. Training 8,000 (seed 11), validation 1,000 (seed 12), test 2,000 (seed 13); no arrangement twice. Pilot scenes: seed 91, never used again. One question of each kind per scene: seeds 22 (validation) and 23 (test).

**Gate, nuisance factors** (background, drawing order, size, shift, turn, question text; logistic regression and a tree of depth 3; 1,000 validation questions): color 16.7 / 17.9 / text alone 16.7; place 17.7 / 17.4 / 17.9; presence 52.8 / 49.2 / 52.4. Guess levels 16.7, 16.7 and 50; the 95% ranges for 1,000 answers are about 2.3 and 3.1 points. All inside: passed.

**Picture inputs.** openai/clip-vit-base-patch32, frozen. Pooled: the 512 projected numbers. Patches: `hidden_states[-2]` without the class row, 49 by 768 (the state before the last layer). Each number standardised by its training mean and spread. Averaged: the mean of the 49 standardised rows.

**Reader.** gpt2, frozen, evaluation mode. Rows first, then the words, standard positions. Word scores only at answer positions.

**Arms.** A pooled (512 to 4 x 768), B patches (one 768 to 768 map for all 49 rows), D averaged patches (the same map, one row). For each: learning rates 1e-3 and 3e-3 with seed 0, then seeds 1 and 2 with the better one. Better means: the higher plain mean of the three question kinds on validation, free answers; a tie goes to 1e-3. Twelve trainings.

**Training.** 2,000 steps (may be lowered once after the pilot, for time only, for all arms), AdamW, weight decay 0.01 on the map, 100 warm-up steps, cosine to zero, gradient clip 1.0, 64 examples per step: 16 color, 16 place, 16 presence, 16 captions. Each example counts the same, whatever its number of words. Map starts at 0.14/sqrt(inputs), so rows begin at the size of GPT-2's own word rows. Same scenes and questions in the same order for the same seed. Final step only.

**Scores.** First token, greedy, all 50,257 tokens, exact match (main). Best among the allowed answers (second). For color and place: right / another object of this scene / not in this scene. Captions: exact; invented shape; invented color-shape pair.

**Other scenes.** "Any": five reorderings without a fixed point, all kinds. "Answerable": five draws of another scene that contains the named shape or fills the named corner, color and place only. Accuracy, share of changed answers, and for "answerable" also accuracy against the scene that was really shown.

**Reference levels.** Most frequent training answer per wording. Picture summaries (mean brightness, mean color, ink, per corner) with a logistic regression per wording. Frozen GPT-2 with true sentences instead of a picture: caption, sentences with corners, and the same with four solved examples from training scenes; no choice is made among these forms, all are reported. Linear probes on pooled, averaged and patch numbers, one classifier per wording; features divided by the square root of their number; penalty C from 1, 10, 100, 1,000, 10,000 by validation; if the best is at an end of the list, that is said.

**Comparisons.** 1) B minus D per kind: same layer, same map. 2) A against B: two recipes, no cause named. 3) Each bridge against its probe. 4) Own against shuffled. Paired by test scene, seeds averaged per scene, 10,000 resamples of scenes; seeds shown separately.

**Reading.** As the table in section 6, with the design review's corrections: an accuracy near 1/3 is read as "which, not whose" only if answers that are not in the scene are few and the three objects get roughly equal shares. "Patches and averaged patches ahead of pooled" names no cause. If B minus D includes zero: "no difference found".

### Pilot and last fixing of the settings (24 December 2026, 06:53, before any final training and before any test score)

- The first pilot (patches, 1e-3, seed 91, full batch of 64) stopped with "CUDA out of memory" at the 3.6 GB limit. As the review allowed, every arm now computes its batch of 64 in two halves of 32 whose gradients are added; the update is the same up to rounding.
- The repeated pilot (200 steps, 1,000 separate pilot scenes): loss 7.857 at step 0, 1.516 at 100, 1.078 at 199 (means of the last 50 steps, the first one a single step); 136 s; peak 2,622 MB. Mask test: replacing the last token changes no earlier hidden state (0.0) and changes the last one (116.0). No answer was scored in the pilot.
- 0.68 s per step gives about 23 minutes for 2,000 steps on 49 rows. Steps stay at 2,000 in all arms. Nothing else in section 14 is changed.
- Baselines on training and validation scenes, nuisance gate first (color / place / presence; chance 16.7 / about 17 / 50): 16.7–17.9 / 17.4–17.7 / 49.2–52.8, passed. Picture summaries: mean color 24.6 / 17.2 / 49.6; best color score 26.7 (ink and color of each corner). They are a baseline, not a gate.

## 15. Results (runs ended 24 December 2026, 15:10; test scored once per bridge)

Rates chosen on validation, seed 0 (mean of three kinds, 1e-3 / 3e-3): patches .882 / .851 → 1e-3; averaged .585 / .535 → 1e-3; pooled .631 / .662 → 3e-3. No run was repeated. Measured time: patches about 22 min, others 7–9 min.

Test, percent right, mean of seeds 0–2 (95% interval over 2,000 scenes), color / place / presence:
- no picture (most frequent training answer per wording) 16.2 / 16.4 / 49.8
- averaged 41.8 (40.3–43.3) / 35.9 (34.5–37.4) / 86.1 (85.1–87.1)
- pooled 61.0 (59.4–62.5) / 35.0 (33.7–36.5) / 98.9 (98.5–99.2)
- patches 99.6 (99.4–99.7) / 67.3 (65.8–68.9) / 99.8 (99.7–99.9)
- probes: pooled 99.8 / 87.8 / 99.7; averaged 100 / 94.7 / 99.9; patches 100 / 100 / 99.9
- any other picture, right for the old one: 16–17 / 17 / 49–50 in all arms; right for the new picture as with its own one.
- frozen GPT-2 with a true sentence: no planned free answer counted (it starts with "The", "Yes", "No"); allowed words only: 30.2 (caption, color), 16.9 (places, place), 49.9 (presence). Four solved examples in front: 30.6 / 23.3 / 52.7.

Reading fixed in section 14 and what came out:
- One row against forty-nine: patches win on all three kinds (+57.8, +31.4, +13.7). But the probe on the averaged row reads place at 94.7: averaging did not remove the answer; this bridge with this reader does not deliver it.
- Pooled place 35.0 with errors 36.6 / 28.4 / 0.0 is the built-in level of 1/3: it names a shape that is in the scene.
- The true-text reference is no upper limit: the patch bridge beats it far. The page says so.

Looked at only AFTER scoring (marked so on the page): place of the patch bridges is 97.0 when no shape stands beside the asked corner and 52.1 when one does (seeds 50.6, 54.7, 50.9); it names a shape of the right half (top or bottom) in 98.2. "Knows top from bottom, guesses left or right" gives 67.0 on these scenes. Cause not tested. Captions: right three pairs in any order 51 / 67 / 71; exact 46.1.
The small teaching program (400 steps, one processor run): loss 6.14 → 1.03, color 33 of 98 with its own and 20 with another picture, presence 60 of 102 either way. Kept as printed: a falling loss is not proof.

## 16. Answers to the design review's 13 items

- **R1** Opening names the goal and that the lesson starts at CLIP's score. Formula, letters and the 3 by 3 case are complete once; memory of the score table, answer-only loss, gradients through frozen weights, stages of the Q-Former and the gate are a sentence and a link each.
- **R2** `hidden_states[-2]` without the class row, for bridge and probe. Layer named in section 6. LLaVA's reason read in its text (90.92 against 89.96; "we hypothesize").
- **R3** Three arms, two rates each on seed 0, then seeds 1 and 2: twelve trainings. No question-alone arm; most frequent training answer per wording. "One row or forty-nine" rests on patches against averaged only; pooled against patches is called two recipes, no cause named.
- **R4** Word scores only at answer positions; two halves of 32 in all arms after the first pilot ran out of memory; 2,000 steps; one run per queue job (evaluation in the same job for seeds 1 and 2).
- **R5** 1/3 marked as built in; errors split in three; shares for pooled place 35.0 / 36.6 / 28.4 / 0.0. CLIP's learned match recalled in one sentence.
- **R6** True-text reference reported, called no upper limit. Probe: easier job and training answers per wording stated; patches rotated onto the training scenes' directions. The pooled presence probe chose C = 1, the end of the list, with all five values equal at 100% on validation.
- **R7** The "encoders imitate a bias" passage is dropped. Wording on bias and batch as in the review.
- **R8** Own CIDEr after the 2015 formula, all numbers in one table, marked as built in. With one reference in the new wording our run gives 5.0 against 4.7 for the wrong color (right ahead in 500 of 500); the reviewer's references gave 5.0 against 5.6. The page prints ours and says that the order depends on the references.
- **R9** Gate on nuisance factors only: passed. Picture summaries printed as a baseline (color up to 27%, place up to 19%, validation scenes).
- **R10** Presence uses "any other scene" only. The page prints the "any" form for all kinds; the answerable form gives the same within 0.3 points and is in `summarise.py.stdout.txt`.
- **R11** No prediction feature; first 12 test scenes, not picked, wrong answers included; logarithmic scale.
- **R12** Tasks 2, 3 and 5 replaced as proposed; headings name no diagnosis.
- **R13** Idefics2 table 11 read with its conditions. Flamingo, Frozen, Fu, Phi-4 and Qwen3-VL figures re-read in the text; LiMBeR not used. MMStar's 41.2 is the average row. Sentences dated. Search of 24 December 2026: no successor to SigLIP 2 found under that name.

## 17. After closure round 1 (24 December 2026)

- **Idefics2, corrected.** The ledger row and sections 11 and 16 called the "fully autoregressive" model "rows in front". Section 3.2 and table 3 of the paper: that model has learned pooling (a perceiver, 64 rows). 60.3 (frozen) and 69.5 (LoRA) are learned queries in front; all 729 rows without a perceiver, frozen: 51.8; cross-attention 66.7 and 67.3. The page now uses these names.
- **Outline rule, added after the bridge scores were known.** Height, width and area of the painted spot in a corner, with squares and products, logistic shape reader; average color of the spot for the color reader. Measurements (area; height and width; all three) and penalty (1, 100, 10,000) chosen on the mean of the three kinds on validation: all three, 10,000 (end of the list), 96.1 / 99.0 / 97.8 on place / color / presence. Test, scored once: 95.8 / 99.5 / 97.2. Meaning: the drawings are easy, so the experiment tests bridge and reader, not seeing.
- **Differences by start**, patches minus averaged (starts 0, 1, 2): presence 8.8, 18.9, 13.4; color 56.0, 59.9, 57.4; place 29.3, 33.2, 31.7.
- **Fu and others:** the direct depth score comes from a decoder trained on CLIP's features (DPT head, 10 epochs), not from a plain read. **Lan and others:** "no image" is a dummy black picture (their appendix). **Asadi and others:** three of the six tests are medical.
