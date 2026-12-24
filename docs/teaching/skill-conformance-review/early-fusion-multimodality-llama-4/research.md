# Early Fusion Multimodality (Llama 4): design and build decisions

## Stage 2 decisions (24 December 2026). Where they differ from the design below, these win.

Written after the design review and before the first real training. `public/learn-code/early-fusion/plan.json` holds the fixed settings.

| Review item | Done |
| --- | --- |
| 1 Fair rival | Four designs: one stream; late join, all rows kept; late join, one vector each; added. The two late joins are the **same network with the same weights count**: two layers per input, then one shared layer. It reads either all rows or only the two read-out rows. So their difference is squeezing and nothing else. One stream has three shared layers, added has three per input, so every design is three layers deep (the design had two; changed before any run, so that depth does not differ). Weights: 27,570 / 27,634 / 27,634 / 27,522. Row widths differ (32 / 24 / 24 / 22), because shared layers are counted once |
| 2 High-rate pair | Dropped. Section 5 has an invented log, marked so |
| 3 Trainings | 4 designs x 2 rates on seed 0, then seed 1 at the chosen rate: 12. Processor, 1 thread (plan said 4; changed before any training, after a measurement on this computer that small models run faster on 1 or 2), through heavy.sh. Timing check with seed 91 only |
| 4 Baseline | Tables by whole note and by claim word, both with the place read from the drawing. Its place reader was told the place of each training drawing; the networks were not. Said beside it |
| 5 Built in / to find | Marked in the table of kinds and beside the results |
| 6 Loss beside Flip | Printed for every design, ln 2 beside it |
| 7 Ambiguous word | Condition stated, no rule |
| 8 Title | Meta's two statements side by side in section 1 |
| 9 Chameleon | Report and explanation in separate paragraphs; both sizes; attention and output softmax apart; picture-only counter-evidence |
| 10 Section 6 | Labelled second sitting; preprint label; critics made the rate table |
| 11 Table | Five models |
| 12 Hand part | Both directions; slope against own score; the other map's size; lab scale from 1 down to 1e-7 |

Reviewer's answers to the nine questions: accepted as written.

**Data as built.** Test 2,016 per kind = 36 layouts x 56, validation 1,008 = 18 x 56, training 7,776 = 108 x 72 (the design said 2,000 / 1,000 / 8,000; changed so that answers are balanced inside every layout). Half of the Same and Flip test notes are new pairs of known words. The first transcription of the drawings had 14 cells in "waves" instead of 16. The giveaway test showed it (one count told the place in 86%) and it was corrected before any training.

**Steps, decided from the timing check, before any score was seen.** Seed 91, 100 steps, one thread: one stream 10.7 s, late all rows 11.9 s, late one vector 10.7 s, added 15.0 s. 3,000 steps would take 321 to 450 s, over the five-minute limit for every design, so all runs have **1,500 steps**. The timing mode first stopped with a division by zero at exactly 100 steps (the learning-rate schedule); `max(1, ...)` repaired it and changes nothing for 1,500.

**Seen after the first two runs (one stream, both rates), before any other design was scored.** Look up: 58.9% and 59.7% in the test, 63.9% and 69.8% on training examples, so hardly learned; always naming the commonest sign gives 59.0%. Our part was examined as the rule asks: patches, places, note and answer mask are right; three readings of the loss (0.90, 0.81, 0.60 at rate 0.003), each from one batch of 64, looked like a fall; the closure review showed that the last batch was an easy one, so they say nothing. Cause not known; whether more steps would help was not tested. **Not repaired**: more steps chosen after seeing scores would favour the design under test, and the approved limits are 1,500 steps and twelve trainings. All twelve run as fixed. If no design learns Look up, the page says that this part of the question stayed open.

**How each outcome is read (fixed before the runs).**
- Difference between two designs: over the 36 test layouts, 10,000 draws, at the chosen rate, both seeds averaged. Interval includes zero: "no difference found". An interval covers new layouts, not new trainings; the two seeds are printed beside it.
- One vector against all rows = cost of squeezing. All rows late against one stream = effect of meeting early, with widths differing.
- One stream not ahead of all rows late: "the rows had to be kept; meeting early did not help here".
- One vector level with all rows: "one vector was enough at this size".
- A design that fails on the training examples too: examine our part first, repair is told on the page.
- Flip, added: read the loss (ln 2 = 0.693), not the accuracy.
- Nothing about large models follows from any result.

**Sources read again in the original on 24 December 2026.** Text of the PDF: Brown (tables 2, 4, 22 at 64 tokens per parameter, section 5), Shukor v4 (table 4, abstract, section 3), ViT-22B (section 2, appendix B: logits above 50,000 at 8B), NEO (section 4.1: Qwen3-1.7B and 8B), Gemma 4 (sections 2 and 2.3), Harwath (sections on figures 1 and 2: layer 12). Quoted sentences through a page reader: Chameleon 2.3, Wortsman abstract and 3.1, Meta's post and model card, Qwen3.5's card. Installed library 5.5.4: switch `use_qk_norm` (default on), comment that the 128-expert model does not use it.
**Dropped:** Fuyu, Henry, Aghajanyan, Barnum, Wu, Mixture-of-Transformers, Emu3, the roadmap survey, Wortsman's 1e4.

**Results (12 trainings, 1,500 steps; test, percent; first and second seed at the chosen rate).**

| Design (rate) | Same | Add up | Flip (loss) | Look up |
| --- | --- | --- | --- | --- |
| one stream (0.003) | 100, 100 | 99.9, 100 | 100, 99.9 (0.001, 0.002) | 59.7, **98.9** |
| late, all rows (0.001) | 100, 100 | 100, 99.9 | 99.9, 100 (0.005, 0.005) | 56.4, 55.2 |
| late, one vector (0.001) | 100, 100 | 100, 99.9 | 96.7, 99.9 (0.084, 0.005) | 55.9, 56.8 |
| added (0.003) | 100, 100 | 100, 99.8 | 52.1, 51.0 (0.695, 0.697) | 54.7, 54.9 |

Without a network: table by one word 94.6 on Flip, by whole note 72.0; reading all corners 91.7 on Look up (told place and signs in training).

- Flip: meeting in the last layer was early enough; one vector was enough too.
- Look up: one of twelve trainings learned it. The interval for one stream against late with all rows (+20.5 to +26.5) excludes zero, so the reading fixed beforehand would call it a difference. We do **not**: the lead is +3.3 with one seed and +43.7 with the other. The rule covered new layouts only and was too weak. The page says "we cannot tell" and uses the case to teach the difference between new pictures and new trainings.
- A first guess, "too few steps", is withdrawn: it rested on noisy readings, and the same design at the same rate learned Look up with the other seed.
- Matching the six known sign shapes (added after the closure review, told the exact shapes) reads every corner and gets 100% on all four kinds.
- Adding: limit 75% on Flip; best found on Look up 77.1% of the 36 test layouts (73.1% of all).

---

# Stage 1 design

Topic id `early-fusion-multimodality-llama-4`. Design only, 24 December 2026. No lesson file and no training exists. Every trained result below is an expectation. What was computed is in section 5.

**Goal, in one sentence.** The reader can say where two inputs meet in a model, tell which questions need them to meet before the end, explain why one shared model can become unstable in training and what normalising queries and keys does about it, and judge from a maker's own pages what "early fusion" means for a named model.

**Is this already taught?** No. Multimodal Pre-Training section 12 shows a mixed stream of text and picture codes and gives Chameleon's vocabulary. Multimodal Tokenization section 10 packs the ID ranges. Neither compares joining early and late, neither explains instability, and neither mentions Llama 4. Those two stream drawings are not repeated here.

## 1. Scope and overlap

| Lesson | State | Teaches well already | Here |
| --- | --- | --- | --- |
| Multimodal Pre-Training (Vision Encoders, Cross-Modal Alignment) | published | Rows in front, gradients through frozen weights, mixed ID stream with its loss, Chameleon's 65,536 and 8,192 | One sentence and a link |
| Interleaved / Cross-Attention Architectures | published | Section 3: one stream against a separate memory; count of rows and cache; a small digit study in which a flat network won | Link. Its question is *how text reads a picture memory*, ours is *when the two meet and what was trained together* |
| Multimodal Tokenization (Visual, Audio, Video) | published | Patches, codes, codebooks, ID ranges, target masks | Link. One sentence: picture rows may be numbers or codes |
| Mixture-of-Experts Transformers (MoE) | published | Routing, balance, z-loss, "adding a constant to all scores changes no share" | Link for z-loss. No expert arithmetic |
| Batch, Layer, Group & RMS Normalization | published | LayerNorm and RMSNorm by hand, placement in a block | Used. **It does not teach query-key normalisation** |
| Self-Attention & Multi-Head Attention | published | Scores, scaling by the root of the width; one sentence says queries and keys may be normalised | Used. **No published lesson teaches query-key normalisation** (searched topics, labs and programs), so it is taught here in full |
| Multimodal Dataset Alignment, Missing Modalities & Evaluation | published | Added model against joint model (52% on faults), averaging test, shuffle, leave out and retrain, fixed trust | Section 2 recalls its added model in one sentence and asks a new question: *for which kinds of question is adding enough?* |
| Vision-Language Models (CLIP, SigLIP, BLIP-2) | being built | Bridge into a finished language model | One recall drawing, link marked (planned) until it is in the manifest |
| Multimodal LLMs (GPT-4V, Gemini, LLaVA, Qwen-VL) | design submitted | Whole assistants, tiling, benchmarks. Its design quotes the Qwen3.5 card and hands us the question what "early fusion" means there | Link (planned). Section 7 answers that question |
| Any-to-Any Models (Unified Multimodal Generation) | not started | Output of any kind | Stop text below |

**Where the lesson stops (text for the page).** "Every model in this lesson answers in words. Models that also write pictures or sound need another output and another training mix; Any-to-Any Models (planned) is about those." Chameleon and Emu3 can write picture codes. We use Chameleon only for its training report.

No topic note exists for this id. Nothing in the unassigned inbox concerns it. Title: keep. The lesson must say early that Llama 4 is one case and a poorly documented one.

## 2. Prerequisites (exact titles)

Needed: **Self-Attention & Multi-Head Attention**; **Batch, Layer, Group & RMS Normalization**; **Transformer Block Architecture**.
Helpful, linked where used: Multimodal Pre-Training (Vision Encoders, Cross-Modal Alignment); Vision-Language Models (CLIP, SigLIP, BLIP-2); Multimodal Tokenization (Visual, Audio, Video); Multimodal Dataset Alignment, Missing Modalities & Evaluation; Mixture-of-Experts Transformers (MoE); Vision Transformers: ViT, DeiT, Swin & DINOv2.

## 3. Concept ladder (eight sections, three labs)

Opening story, a plain `<Prose>`: a delivery firm keeps drawings with short notes. One note says "The bat was repaired." Beside it is a drawing with trees and waves. A sports bat can be repaired, an animal cannot. The note alone looks fine, and so does the drawing. Only together do they show that something is wrong.

| # | Section | Needs | Main idea | Leads to |
| --- | --- | --- | --- | --- |
| 1 | When do the two meet? | Rows, attention | Three separate questions: in which layer do they first meet; is there a picture encoder trained beforehand; were the shared layers trained on both from the start? "Early" and "late" are used for different answers. In the 2017 survey late means after each model has *decided*, so rows from an encoder joined at the input count as early. In Chameleon and in the 2025 scaling study a separately encoded picture counts as late | Does it matter when they meet? |
| 2 | When is adding enough? | A score per answer | Four questions about the same notes. Two finished answers can be added for some of them. For "does the note fit the drawing?" they cannot: at most 3 of the 4 cases | What does a trained model do? |
| 3 | Three designs, same weights, same tuning | 1, 2 | Results by kind of question, with the simple baselines and the built-in marks. Early need not win | Why not always one stream? Because it is harder to train |
| 4 | When scores grow | Softmax, RMSNorm | By hand: maps for queries and keys grow three times, scores grow nine times, one row gets everything and the slope almost vanishes. Normalising queries and keys removes their size from the score | Did that happen in real models? |
| 5 | What went wrong in training, and what was done | 4 | Chameleon's report: observation, their explanation, their three changes, and what stays unproven. Then our own two runs at a high learning rate | Is the trouble worth it? |
| 6 | What is gained and what is lost | 1, 5 | Two careful studies seem to disagree; the second finds a setting that explains much of it | So what is known about the named models? |
| 7 | Llama 4 and the others, from their makers' pages | 1, 6 | The three questions of section 1 put to six models, with evidence labels | Practice |
| 8 | Practice | all | Eight tasks | |

First sitting: 1, 2, 3, 4 and 7. Sections 5 and 6 are for a second sitting; section 7 must not need them.

## 4. Drawings and labs

Drawings:
1. The note and the drawing (opening).
2. One dial, four positions: joined from the first layer; two towers and a shared upper part; rows of a finished encoder in front of a language model; two answers added. Beside each, which weights were trained before the join.
3. Four small tables, place by claim: which answer is right for each question.
4. Three designs as real blocks with their rows, to scale: 21 rows in one stream (16 patches, 3 for the note, the kind marker, one row that is read out); 18 and 5 rows in two towers, because marker and read-out row stand in both.
5. Results: dots for each run, by kind, with floors and built-in lines.
6. One attention read: two keys and a query as arrows, first small, then grown, then normalised.
7. Loss, largest score and evenness of attention during our two high-rate runs, on one time axis.
8. The two studies: early minus late under each study's measure and encoder learning rate.

| Lab | Question | Model | Controls |
| --- | --- | --- | --- |
| A. Make four cases right (section 2) | Can you find two picture scores and two note scores that get all four right? | Exact sums | Question (Same, Add up, Flip); four scores. Shows sums, answers and number right |
| B. Ask the three designs (section 3) | Which design gets this one wrong? | Saved answers of the real runs; the page says so. Test examples picked by a rule fixed beforehand, wrong ones included | Example, kind of question. All three answers side by side |
| C. Let the maps grow (section 4) | What does growth do to the shares, and what does normalising change? | Exact arithmetic of the hand case | Growth of both maps (1 to 5), size of the picture key (1 to 10), normalise on/off |

No prediction gate, no green. Lab C needs a logarithmic scale for the slope.

## 5. What was computed for this design

Scratchpad `early/hand.py` and `early/draw.py`, each under 10 seconds, no training. All are to be rewritten as shipped programs.

**Adding (Flip).** Place is outdoors or workshop, claim is alive or made; the note fits when they agree. Fits at outdoors/alive needs a + c > 0, workshop/made b + d > 0; the other two need a + d < 0 and b + c < 0. The first pair sums to a + b + c + d > 0, the second to < 0: impossible. A search over sums confirms at most 3 of 4. When cross-entropy is the loss and the cases are balanced, the best added model says 1/2 everywhere (loss 0.693). **So 75% is the ceiling and about 50% is what training aims for.** The page must not say "adding gives 50%" as if it were the limit.

**Queries and keys, width 2.** Query (1, 1); note key (1, 0); picture key (1, 1); scores divided by √2.

| Change | Scores | Share of picture row | Slope p(1−p) |
| --- | --- | --- | --- |
| none | 0.707, 1.414 | 67.0% | 0.221 |
| both maps ×2 | 2.83, 5.66 | 94.4% | 0.0527 |
| both maps ×3 | 6.36, 12.73 | 99.83% | 0.00172 |
| both maps ×4 | 11.31, 22.63 | 99.999% | 0.000012 |
| picture key ×10 only | 0.707, 14.14 | 100.000% | 0.000001 |
| any of these, queries and keys divided by their root mean square | 1, 1.414 | 60.2% | 0.240 |

Three things the page must say:
- **Large picture numbers at the input are not the whole story.** In a pre-norm block each row is normalised before the maps, so its own size is gone. What can still grow is the pair of maps after that step, and the score grows with the product of the two. That is why the norm goes on queries and keys.
- Normalising changes the model: the length of a key no longer counts, only its direction. Scores then have a fixed largest size (√width with this scaling), so very sharp attention needs a learned factor.
- A flat slope is not a crash. In the hand case it means "hardly learns here". Divergence is what the papers observed.

**Look up.** Four corners, three possible signs each. With the corner word missing, naming the most frequent sign is right in 59.3% of cases on average (81 layouts). An added model may do better by preferring certain signs in certain corners: a random search found 73.1%. That is a search result, not a proven maximum. The reviewer may prefer an exact one.

**Equal weights** (formulas, to be checked against the real models): one stream, width 32, inner width 64: 19,570. Added: two towers, 24 and 36: 19,620. Late join: two towers, 22 and 42, then a joint layer of 32: 19,582. All have two layers and two heads. Attention pairs per head and layer: 441 in one stream of 21 rows, 349 in the two towers.

**Giveaway tests on the draft drawings** (4,000 fitted, 2,000 scored, best single cut-off, guess level 50%, seeds 900 to 903, never to be used again):

| Quantity | Tells the place |
| --- | --- |
| background, contrast, noise | 49 to 52% |
| ink | 51% (every sign has exactly 16 dark cells) |
| mean brightness, spread, brightest cell | 50 to 53% |
| position of a sign | 58 to 60% (small signs can sit further from the edge) |
| height or side of the centre of ink | 58%, 57% |
| changes up-down, sideways | 63%, 54% |
| nearest mean picture (all pixels) | 85% |

A first version always put signs at the top left of their cell. There the centre of ink alone gave 72 and 80%. Signs are now cut to size and placed at random. The first four rows of the table are a gate: the shipped data must stay within 3 points of 50%. The others belong to what a sign looks like. They are reported, not hidden.

## 6. Experiments

### Data (drawn and written by us, invented, said so beside every result)

- **Drawing:** 16 × 16 cells, one sign in each corner. Outdoors: tree, waves, flower. Workshop: crate, hammer, gear. All four signs come from one place, so any one sign tells the place. Background, contrast, noise and position vary independently.
- **Note:** "The [bat / crane / mouse / seal] [is asleep / is hungry / is breathing / was built / was repaired / was manufactured]." Every noun is an animal and a made thing.
- 162 layouts (2 places × 81). Whole groups go to training 108, validation 18, test 36. Checked: in each part every sign stands equally often in every corner. No layout is shared.
- 8 of the 24 notes never appear in training or validation; each noun and both kinds of claim keep equal shares, and the answer stays at 50% for every noun (checked).
- Per kind: 8,000 training, 1,000 validation, 2,000 test. Half of the test notes for Same and Flip are new ones. Final seeds 11 (training), 12 (validation), 13 (test).

| Kind | Asked | Best with one input | Two scores added | Status |
| --- | --- | --- | --- | --- |
| Same | "Alive or made?", note and drawing always agree | note 100%, drawing 100% | 100% | built in |
| Add up | "Which of eight things?", the note says only "A bat." | note 1/2, drawing 1/4 | 100% | built in |
| Flip | "Does the note fit?" | 1/2 | at most 3/4, trained about 1/2 | built in |
| Look up | "What is at the top left?" | note 1/6, drawing about 59% | above 59%, limit see section 5 | built in |

**The ambiguous word itself is in Add up, where adding is enough.** That goes against the usual story, in which a word whose sense the picture decides proves that early fusion is needed. The note fixes two candidates, the drawing fixes the place, and the sum picks one. Flip is the case that adding cannot do. This is the main idea of section 2.

### Designs

| Design | How | Trainings |
| --- | --- | --- |
| One stream | all rows in one two-layer network | rates 1e-3 and 3e-3 with seed 0, then seed 1 at the chosen rate: 3 |
| Late join | two towers, one vector each, then one small joint layer | the same: 3 |
| Added | two towers, each gives its own scores, added | two rates, seed 0: 2 |
| One stream, high rate 3e-2 | without and with normalised queries and keys, seed 0 | 2 |

**Ten trainings.** Each network learns all four kinds at once; a marker for the kind goes to both towers. The answer is scored among the allowed answers of its kind. Fixed for all: AdamW, weight decay 0.01, 3,000 steps, 100 warm-up steps then cosine to zero, gradient clip 1.0, 64 examples of each kind per step in the same order, 32-bit, one device for all. The rate is chosen on validation by the plain mean of the four kinds; the other rate's result is printed. Last step only. Every answer is saved. The high-rate runs clip gradients too, and log loss, largest score and evenness of attention every 50 steps.

"Same tuning" means the same two rates and the same rule. Two seeds are two dots. They are not a measure of spread, and the page draws no ranking from a gap smaller than the distance between the dots.

### Baselines, no network training

- Note alone: the most frequent training answer for that note and kind.
- Drawing alone: logistic regression on pixels, penalty from five values chosen on validation.
- Best single input, chosen per kind on validation.
- **Table of pairs:** place (Look up: sign in each corner) read by the same regression, then the most frequent training answer for that pair. It should be very strong. For a note never seen it has no entry for Flip and falls back to the commonest answer. Seen and new notes are therefore reported apart. The page says that a table is the better tool while every pair can be listed.

### Scoring

Accuracy by kind, seen and new notes apart, then the mean of the four. Differences are paired. Intervals resample the 36 test layouts, not the 2,000 examples, because examples with the same layout are alike. An interval that includes zero is written "no difference found".

### What may happen, and what the page then says

| Result | The page says |
| --- | --- |
| Same, Add up: all three near 100% | Expected. Where adding suffices, two models are enough and simpler to build |
| Flip: added near 50%, late join as good as one stream | Not adding was what mattered. One joint layer at the end was enough, because the drawing had one fact to hand over |
| Look up: one stream ahead of late join | A tower must pack all four corners before it knows which is asked. Consistent with that; not proof, since the designs differ in more than this |
| Look up: late join level or ahead | Four signs fit into its 22 numbers. The usual argument for early joining did not show at this size |
| One stream behind anywhere | Printed as it is, with both rates |
| New notes much worse than seen in Flip | The network learned notes, not claims. The rule was not learned |
| Table of pairs best on seen notes | Said first, before any network |
| High rate: plain run's scores grow, normalised run's do not | The mechanism of section 4 occurs in our small model. It does not show that Chameleon failed for this reason |
| High rate: both train, or both fail | "At our size the normalisation made no difference we could see." The published evidence stands alone |
| High rate: normalised run ends worse | Printed. Fixed score size also takes something away |

If a design fails on training examples too, our own part is examined first (marker, masks, learning rate) and any repair is told on the page, with new test seeds.

**Run time.** Not measured. The models have about 20,000 weights, so I expect one to three minutes a run on the processor. No pilot is needed to decide the design. I ask for one timing run of 100 steps with seed 91, used for time and for a mask check only.

## 7. Programs

| Program | Contents | Expected time |
| --- | --- | --- |
| 1. `add_two_scores.py` | Four cases, best sums, look-up floor | seconds |
| 2. `growing_scores.py` | Hand table; then the same read with `torch.nn.functional.scaled_dot_product_attention` and `rms_norm`, compared | seconds |
| 3. `draw_notes.py` | Generator, split, giveaway table | about 10 s |
| 4. `three_designs.py` | Three designs from scratch, one short training each by option, baselines, scores from saved answers | minutes, to be measured |

Library route: the attention function above, and where the switch sits in the installed library's Llama 4 and Chameleon code (read, not run).

## 8. Practice (eight, no answers here or in the body)

1. Warm-up. Three product descriptions: answer the three questions of section 1 for each, and name what cannot be decided.
2. Core. A thermometer and a door sensor with four cases: is adding enough? Give scores or show that none exist.
3. Core. Three keys and a given query: shares before and after one key grows, with and without normalising.
4. Core. A table of results for two designs by kind of question: which difference follows from the task, which is a finding, and which test is missing?
5. Core. A training log with loss, largest score and learning rate: name two explanations and the run that separates them.
6. Core. A maker's paragraph on a "natively multimodal" model: label five claims.
7. Deeper. Two studies with different outcomes, different measures and different encoder learning rates: plan one experiment that could decide.
8. Main task. Choose a design for a small archive with few pairs, one finished text model and a limit on training runs, and write down what would change your mind.

Section checks use other settings than these. The leak search covers all lab states.

## 9. Terms and symbols

- **meet**: the first layer in which a row of one input can read a row of the other. **one stream**; **late join** (two towers, then a joint part); **added** (two finished sets of scores summed; field: late or decision fusion). The page always says these, and "early" and "late" only with whose meaning.
- **picture encoder trained beforehand**, **shared layers**, **trained together from the start**.
- **Same, Add up, Flip, Look up**: the four kinds, local names.
- **place, claim, note, sign, layout**: local.
- q, k, score q·k/√d, share p, as in Self-Attention. **query-key normalisation** (papers: QK-norm): root mean square, in this lesson without learned weights unless said.
- **evenness of attention** (papers: attention entropy). **largest score**.
- frozen, bridge, picture rows: from Vision-Language Models. built in / found: from Multimodal Dataset Alignment. maker says / outsider reports / not stated in the pages we read / not confirmed by us: from Text-to-Image.
- No use of T, W, v, a, s, l, which are local to Multimodal Dataset Alignment.

## 10. Claim ledger

All opened 24 December 2026. **S** = read through a page-reading tool that summarises; every number is to be checked again in the original before it goes on the page. **T** = text extracted from the paper. **C** = source code read.

### What "early" and "late" mean

| Source | Read | Says |
| --- | --- | --- |
| Baltrušaitis and others, survey, 2017, [1705.09406](https://arxiv.org/abs/1705.09406) section 6.1 | T | Early: features joined right after extraction. Late: after each input has produced a decision. Hybrid: both. Late makes a missing input easier to handle but ignores low-level interaction |
| Barnum and others, 2020, [2011.07191](https://arxiv.org/abs/2011.07191) | abstract | Early: sound and picture joined in the first layer |
| Chameleon, 2024, [2405.09818](https://arxiv.org/abs/2405.09818) | S | Early: one shared space from the start. Late: separate encoding first |
| Shukor and others, 2025, [2504.07951](https://arxiv.org/abs/2504.07951) | S | Late: a separate picture encoder feeds the decoder. Early: patches through one linear map, no encoder and no tokenizer |
| Roadmap survey, May 2026, [2605.25343](https://arxiv.org/html/2605.25343) | S, first third | Adds "mid". Puts Llama 4 among models that read several inputs and write text, not among its native examples |

### Instability

| Source | Read | Used for, with conditions |
| --- | --- | --- |
| Chameleon section 2.3 | S, two readings | Trouble above 8B weights and 1T tokens, often late. 7B without the normalisation diverged after about 20% of an epoch. 34B also needed the norm moved behind each sublayer; dropout did not suffice there. Runs without picture generation did not diverge. Released settings: 7B dropout 0.1, 34B none, both z-loss 1e-5. **Their explanation** (inputs of different entropy push norms up through shared weights and softmax's blindness to a constant) is an explanation, not a tested cause. Number of repeats: not stated in the text read |
| ViT-22B, Feb 2023, [2302.05442](https://arxiv.org/abs/2302.05442) | S | A picture-only model near 8B diverged after a few thousand steps; near one-hot attention; normalising stopped it. **So the trouble is not special to two inputs** |
| Wortsman and others, 2023, [2309.14322](https://arxiv.org/abs/2309.14322) | S | High learning rates reproduce it in small models. Growth came from the norms of queries and keys, not from better agreement. Runs whose largest score passed 1e4 diverged. Reason for our high-rate pair |
| Henry and others, 2020, [2010.04245](https://arxiv.org/abs/2010.04245) | search result only | Earlier proposal, for translation. Open before citing |
| Aghajanyan and others, Jan 2023, [2301.03728](https://arxiv.org/abs/2301.03728) | abstract | Over 250 runs, seven inputs, 8M to 30B weights: inputs can help or compete, and competition goes with unstable training |

### Gained and lost

| Source | Read | Used for, with conditions |
| --- | --- | --- |
| Shukor and others, version 4, Aug 2025 | S | 457 models, about 0.3B to 4B, 224 px. Early at least level with late on mean validation loss; its lead shrinks with size. After instruction tuning at 1.5B: late 46.8, early 47.6, early with experts 48.2. Repeats: none found |
| Brown and others, *Unbundling Multimodal Vision Encoding*, Nov 2026, [2611.17334](https://arxiv.org/abs/2611.17334) | S, first 200,000 of 223,394 characters | All trained from scratch on common data at matched total compute. 1.7B: encoder 44.4, no encoder 39.0 on 16 picture-question sets; text 49.7 and 50.7. Largest gap in reading text in pictures (38.2 against 25.2). No encoder needs about three times the compute to catch up. An encoder need not be trained beforehand. Picture-only weights in the first eight layers do as well (45.0). Table 22: with the encoder's learning rate cut to 0.01, as in Shukor's setting, the encoder's lead at 1B mostly goes (28.8 and 29.1; at the full rate 32.9). Seeds: not found |
| Mixture-of-Transformers, version 2, May 2025, [2411.04996](https://arxiv.org/abs/2411.04996) | S | Separate weights per input inside one stream: at 7B the dense model's loss with 55.8% of the compute |
| Wu and others, Oct 2026, [2607.22043](https://arxiv.org/abs/2607.22043) | S | From scratch, no encoder, loss on text only. No measured late-fusion comparison found |
| Harwath and others, Oct 2026, [2610.24239](https://arxiv.org/abs/2610.24239) | S | In Gemma 4 12B the first 12 layers treat a picture nearly alone; the two inputs begin to mix after that. **Rows that can meet in layer 1 need not mix there** |

Together: "early or late" mixes three choices. In the 2026 study it was picture-only weights that mattered, not training them beforehand and not placing them before the shared layers. This is one group's result up to 6.4B, dense models, 224 px pre-training.

### Named models

| Model | Meet in layer 1 of the shared network? | Encoder trained beforehand? | Shared layers trained on both from the start? | Source, date |
| --- | --- | --- | --- | --- |
| **Llama 4** Scout, Maverick | yes, maker says; [Meta's code](https://github.com/meta-llama/llama-models/blob/main/models/llama4/model.py) puts projected picture rows into the stream (C, S) | **yes, maker says:** based on MetaCLIP and trained separately with a frozen Llama model | maker says jointly pre-trained; from which step: not stated | [launch post](https://ai.meta.com/blog/llama-4-multimodal-intelligence/), 5 April 2025 |
| **Chameleon** 7B, 34B | yes | a picture tokenizer, trained separately; no encoder of meaning | yes, maker says | paper 2024; [Meta's post](https://ai.meta.com/blog/meta-fair-research-new-releases/), 18 June 2024: weights with text output only, picture generation held back |
| **Fuyu-8B** | yes, patches through one map | no | not stated on the [card](https://huggingface.co/adept/fuyu-8b) | card. The maker's post refused our reader (403): not confirmed by us |
| **NEO** 2.2B, 9B | yes | no | **no:** starts from Qwen3 language models | [2510.14979](https://arxiv.org/abs/2510.14979), version 2, Feb 2026 |
| **Gemma 4 12B** | yes, 48 × 48 patches through one map | no, maker says; its other sizes have encoders | maker says trained from scratch | [report](https://arxiv.org/abs/2607.02770), July 2026. Uses QK-norm. No comparison with an encoder version of the same size found |
| **Qwen3.5** | "early fusion training", maker says | card lists a vision encoder; how it was trained: not stated on the card | not stated on the card | [card](https://huggingface.co/Qwen/Qwen3.5-397B-A17B), Feb 2026. The blog page gave our reader only its title |

Four of six have no encoder trained for meaning, one has it by its maker's word, one leaves it open. So "early fusion" on a model's page does not say that there is no picture encoder.

Which published enough to learn from: Chameleon (instability), Shukor, Brown and Wu (comparisons), Gemma 4 (design, no ablation). Emu3 (2024, [2409.18869](https://arxiv.org/abs/2409.18869)) is from scratch with picture codes; one sentence at most, since its point is generation. Inkling-Small ([card](https://huggingface.co/thinkingmachines/Inkling-Small)): the card says "patch encoder", an outside paper says "encoder-free". A good example that labels differ; optional.

### Llama 4: known and not stated

Pages read: launch post, [model card](https://github.com/meta-llama/llama-models/blob/main/models/llama4/MODEL_CARD.md), [product page](https://dev.meta.ai/llama/models/llama-4/), Meta's model code, Hugging Face documentation 5.27 and the installed library's code.

- Maker says: early fusion; joint pre-training on unlabelled text, pictures and video; the encoder as above; pre-trained with up to 48 pictures, tested after tuning with good results up to eight (post), up to five (card); text and code out.
- Tokens: the post says more than 30 trillion for the mixture; the card says about 40 trillion for Scout and 22 for Maverick. The page gives both.
- QK-norm: Meta's code has a switch for it. A comment in the Transformers library says that the 128-expert model (Maverick) does not use it. The released settings files were not opened. So: "the code offers it; an outside library reports that one of the two models does without."
- **Not stated in the pages we read:** share or number of picture tokens; whether the encoder is updated in joint training; whether picture positions carry a loss; any trouble in training; any comparison with a late version. A search on 24 December 2026 found no technical report by Meta, only an outside summary ([2601.11659](https://arxiv.org/abs/2601.11659), seen in results, not opened).

The page says nothing about how good Llama 4 is and quotes no ranking.

## 11. Questions for the design reviewer

1. **Four kinds of question.** Is Look up worth its place, or is the lesson clearer with Same, Add up and Flip only? I prefer four: without it nothing in our data could favour one stream over a late join.
2. **One network for all four kinds** saves trainings, but a hopeless kind may disturb the others in the added design. Accept, with Same and Add up at 100% as the check?
3. **Seeds.** Two for the main designs, one for the added one. Or drop the high-rate pair and give each a third seed?
4. **High-rate pair.** Is it worth two runs, given that it may show nothing and published evidence exists? The hand case does the teaching.
5. **Added look-up limit.** Is "about 59% without corner preference, 73% found by search" enough, or compute the exact maximum?
6. **Late join.** One vector per tower is the hardest form for it. Is that fair, or should the join keep all tower rows (no longer a bottleneck, but close to one stream)? I would keep one vector and say so beside the result.
7. **Section 6** rests on two studies read through a summarising tool, one six weeks old and not known to be reviewed. Enough for a full section if dated and re-read in the original?
8. **Table of six models:** keep six, or four (Llama 4, Chameleon, NEO, Gemma 4 12B)?
9. **Prerequisites:** three needed, Vision-Language Models only helpful?

## 12. Not read, or read in part

- Not opened by our reader: Adept's Fuyu post (403); body of the Qwen3.5 post (title only). Neither was worked around.
- Read in part: Chameleon (last 296 characters missing), Shukor (appendix after B.5), Brown (last 23,394), Wu (last 6,880), NEO (last 19,338), ViT-22B (last 50,703), Mixture-of-Transformers (last 81,158), Roadmap (first third).
- Abstract or search result only: Aghajanyan, Barnum, Henry.
- Not looked into: MoMa, Mono-InternVL, EVE, SAIL, LongCat-Next, Transfusion, Tuna-2, PixelUMM, Gemini's reports. Nothing may be said about them.
- Published lessons: Multimodal Pre-Training read nearly in full; Interleaved, Tokenization, MoE and Normalization by headings and the sections named above. To be read in full before the build, with the skill's workflow, review and code references.
- Nothing was trained or timed. Weight counts come from formulas.

Later build: port 7376, folder dist-early.
