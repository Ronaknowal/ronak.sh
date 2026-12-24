# Any-to-Any Models (Unified Multimodal Generation): stage 1 design

Topic id `any-to-any-models-unified-multimodal-generation`. Design only, 24 December 2026. No lesson file, no training. The plan holds a title and nothing else, and no topic note exists, so this blueprint is mine. Later build: port 7395, folder dist-any.

**Goal, in one sentence.** For a model that reads and writes words, pictures and sound, the reader can trace how each output leaves it and who decides what comes next, predict which conversions its training pairs can and cannot teach, and test whether two outputs agree with each other as well as with the request.

**Question that carries the lesson.** Translators for words to pictures and for words to sound are common. What does one model gain if it can also go from the picture to the sound, and where would it have learned that?

**Main idea.** What never passes through words cannot be learned from pairs with words. It is a statement about the data, and it holds for a chain of models and for one large model alike.

Title kept. Level: frontier. It must be readable in every module.

## Stage 2 decisions (24 December 2026). They replace anything below that differs

All 13 items of [design-review.md](design-review.md) are accepted. The rest of this file is the stage 1 design, kept as written.

| Item | Decision | Where |
| --- | --- | --- |
| R1 split | Whole triples (gate, state, ships) with all four levels. Test: sum divisible by 4, 12 triples = 48 notices. Checking: 6. Training: 30 = 120 notices. Direct pairs: 8 of the 30 = 32 notices. Asserted in `harbour.py`: no test or checking triple in training or direct pairs. Every interval resamples the 12 triples | `harbour.py`, section 5 |
| R2 words between two calls | Read, then written again in one fixed form ("north gate open two ships water high"). Raw text is reported too | `any_to_any.py`, `read_answers.py` |
| R3 main idea | "Pairs with words alone do not say how the parts that words leave out belong together. Something else must." 50% is taught as arithmetic; so are the four ways out of 24 that fit. The told rule needs two direct pairs, one low, one high | Section 5 |
| R4 null world | Same all but four water words; words-only pairs, seeds 0 and 1. No specialists | Section 5 |
| R5 told table first | Stands directly under the heading of the result table, with guess, nearest example and linear reader | Section 5 |
| R6 agreement | Four numbers: both right, same mistake, disagree, not readable. Level alone only where everything else is right in both | Section 6 |
| R7, R12 sources | Reread in the original, see the ledger of stage 2 at the end | Sections 4, 6, 7 |
| R8 | "Filled in from marks" is the second order of way (a). A second network inside a product stands on the border between (a) and (c). Way (b) avoids the average 3.5 because it draws one answer | Section 2 |
| R9 | To and fro: section 3. Output that returns as input: end of section 6, link Image Editing | |
| R10 | "Our runs weigh each example equally" beside drawing 5 | Section 4 |
| R11 | Four rows; GPT-4o one sentence | Section 7 |
| R13 | Practice 4 with other numbers and the condition; the four numbers of agreement in the first-pass route | Section 8 |

### Settings, fixed before any training (also in `plan.json`, whose hash is written into every saved answer file)

- **Row of codes.** `[words] ... [end] [give] [board] 48 codes [end] [stop]`. 40 codes: 21 words, 4 colours, 8 horn codes (7 pitches and a rest), 7 marks (three opening marks, end, give, stop, empty). An answer in two kinds: `... [end] [horn] ... [end] [stop]`.
- **Two changes made before any training.** (1) Lengths of the last note are now 2, 4, 3, 1 for levels 1 to 4. With the first choice (2, 4, 1, 3) “more water, longer note” was right *inside* both halves, a giveaway; now it is right in one half and wrong in the other, so this habit scores 50%. (2) Size. A profile of a few steps gave about 0.6 s a step for 3 layers, width 96, 64 rows: about 6 hours for six runs. So the fallback named in the design review: 2 layers, width 64, and 32 rows a step, short and long rows padded apart.
- **Network.** 2 layers, width 64, 4 heads, inner width 256. Two position tables: place inside the block, and first, second or third block. So an untrained direction never meets a position it has not seen: a help for the direct question, given on purpose.
- **Training.** 6,000 steps of 32 rows, AdamW 1e-3, 200 steps warm-up, cosine to zero, weight decay 0.01, clip 1.0, last step used. Loss: mean over the codes of the answer (opening marks, ends and stop included), then over rows. Processor; number of threads is the fastest of 1, 2 and 4 in the timing run, the same for all runs.
- **Arms.** *Words only*: four directions at 25%. *With direct pairs*: those four at 20%, and board to horn, horn to board, words to board to horn, words to horn to board at 5% each from the 8 direct triples. *Null*: as the first with four water words. Seeds 0 and 1 each: six trainings.
- **Answers.** 48 test notices x 20 drawn forms, the same for all models and rules; most likely code each time. Two answers: 24 test lines x 40, drawn at temperature 1. We write the opening mark of the wanted kind; what the network would have chosen by itself is saved. A block may have 60 codes; one without an end is not readable.
- **One allowed change.** If a trained direction is under 90% whole answers on the *checking* notices in any arm that has it, all arms run once more with 12,000 steps, and the page tells both.

### Readings, fixed before scoring

| Result | The page says |
| --- | --- |
| Null arm: direct answer fails, detour works | Nothing is missing in the words there, so the direct failure comes from the untrained direction |
| Null arm: direct answer works | An untrained direction can work when the words carry everything; the gap in the first arm is the missing part |
| Null arm: detour weak too | Our network is weak; the 50% of the first arm is then not shown by the runs, only by arithmetic |
| Words only, level well above or below half, asked directly | Luck or habit of one network. Both seeds and the pairing of levels and lengths are printed |
| Direct pairs arm above 50% on all four | A few direct pairs carried what the words leave out, to other triples of this world |
| Direct pairs arm not above 50% | 32 notices were not enough here; the cure was not shown |
| Difference inside the interval over 12 triples | "Not settled" |
| Raw words and fixed words differ | The order or choice of words carried something; say what |
| One run agrees no better than separate calls | "Made by one model" is no evidence of agreement |
| No strays | The allowed list changed nothing at our lengths |

## 1. Scope and overlap

| Lesson | State (manifest) | Teaches already | Here |
| --- | --- | --- | --- |
| Early Fusion Multimodality (Llama 4) | in manifest, under construction | When inputs meet; training stability; query-key normalisation. Its stop text: models that also write pictures or sound "need another output and another mix of training data" | Sections 2 and 4 continue exactly there. Its three questions are not asked again |
| Multimodal Tokenization | published | ID ranges, codes, loss mask; in section 10 one sentence: generation "may constrain the allowed modality or enforce an image block's required length" | Link for codes and ranges. That one sentence is developed in our section 3 |
| Multimodal Pre-Training | published | Mixed ID stream and its loss (section 12) | Link; the stream is recalled, not derived |
| VQ-VAE; Autoregressive Image Models; Discrete & Masked Diffusion | published | Codes; writing a picture code by code; filling in many places at once | One sentence and a link each |
| Latent Diffusion; Rectified Flow | published | Noise removal; velocity, why a crossing gives an average | Link. New here: noise removal *inside* a model that also writes words |
| Mixture-of-Experts Transformers | published | Learned routing | One sentence: BAGEL's two sets of weights are chosen by a fixed rule, not learned |
| Video Generation | published | Sound and picture made together (LTX-2, MiniMax-H3) | Link |
| Evaluation Metrics for Generative Models | published | FID, CLIP score, asking people | Link. New: agreement between two outputs |
| Multimodal Dataset Alignment | published | *Inputs* that disagree, how to weigh them | Link. Ours are two *outputs* of one model; there is nothing to weigh, one of them is wrong |
| Machine Translation | in manifest | Zero-shot pairs of languages, target tag | Named as the older case of the same question; no figures repeated |
| Audio/Music Generation | in manifest, under construction | Several streams of sound codes, order of writing | Link. We use one stream |
| Audio Synthesis | published | Codec | Link |
| Text-to-Image Systems Compared | published | Products, evidence labels | Labels reused |
| Vision-Language Models; Multimodal LLMs; Speech Recognition & TTS; Voice Cloning | not in the manifest: "(planned)", no anchor | One direction each; ML owns invented details and benchmarks; VC owns voices and consent | One row each in the map of section 1 |

**Search for prior coverage.** No published lesson teaches: end of a picture block, sharing a loss among kinds, a pair never trained, or agreement between outputs.

**The module as one course.** Section 1 draws words, picture and sound with an arrow for each direction. Every arrow carries the lesson that teaches it. The arrow from picture to sound has none. Section 7 returns to the same drawing with the parts of one model placed on it. No sentence speaks of the module or of positions.

**Table of ownership.** It fits. One thing should be written down: agreement between *outputs* belongs here, disagreement between *inputs* to Multimodal Dataset Alignment.

## 2. Prerequisites (exact titles)

Needed: **Causal Language Modeling (Next-Token Prediction)**; **Multimodal Tokenization (Visual, Audio, Video)**.
Helpful, linked where used: Transformer Block Architecture; Latent Diffusion & Stable Diffusion; Rectified Flow & Flow Matching; Early Fusion Multimodality (Llama 4); Decoding Strategies (Greedy, Beam, Top-k, Top-p, Temperature); Evaluation Metrics for Generative Models (FID, IS, CLIP Score); Hypothesis Testing & Confidence Intervals.
The noise-removing route is explained in place in three sentences, so Latent Diffusion is not required.

## 3. Running example (invented, said on the page)

A harbour gives every notice in three forms: a line of words, a flag board, and a horn call. All three were made up by us; they are no real sea signals.

A notice has four details: **gate** (north, east, south, west), **state** (open, closed, wait), **ships** (one to four), **water level** (1 to 4). The flag board shows the level and the horn call plays it. **The words say only "low" (1, 2) or "high" (3, 4).** So there are 192 notices but only 96 lines of words as far as meaning goes: log2 192 = 7.58 bits against 6.58. Exactly one bit does not pass through words. This is built in, and it is the point.

- **Words:** seven words, three parts in any of six orders, two words for each state ("open" or "free").
- **Flag board:** 6 rows by 8 columns, four colours, 48 codes. A 2 x 2 mark: its place gives the gate, its colour pattern the state; it can stand one cell to the side. Ships are dots at random places in two rows. The water stands in the last column.
- **Horn call:** one code per time step, 11 to 19 codes, mean 14.5. Two opening notes give the gate, three notes the state, short repeated notes the ships, the length of the last note the level. Everything may start 0, 1 or 2 steps higher. Lengths for levels 1 to 4 are 2, 4, 1, 3: mixed on purpose, so that "more water, longer note" cannot be guessed.

Every notice has many right forms, so an answer is scored by a **reader** (a program that turns a form back into its details), never by comparison with one stored answer. A form that the reader refuses counts as "not readable". Page palette: charcoal, amber, blue, plus shape; no green. Horn notes can be played (our own tones, 20 ms fades, started by a button, never needed). Nobody has judged how they sound.

## 4. Concept ladder (eight sections, three labs)

Opening story, plain `<Prose>`: the harbour office types "north gate open, two ships, water high". One program paints the flag board, another plays the horn. Both are faithful to the words. The board shows level 3, the horn plays level 4. Who made the mistake?

| # | Section | Needs | Main idea | Leads to |
| --- | --- | --- | --- | --- |
| 1 | Six arrows between three kinds | nothing | With n kinds there are n(n-1) directions: 6 for three, 12 for four. Pairs with words cover only 2(n-1): 4, 6. **Any-to-any** here means: several kinds in, several kinds out, one trained model. The name is a claim to check: which arrows, and trained on which pairs? | What does an output that is not a word look like? |
| 2 | Three ways out of the model | codes | (a) one list of codes, next code by next code; (b) noise removed inside the same network, in one block; (c) a request handed to a separate generator, as a text or as vectors. Same request drawn through all three. What crosses the border, what is trained, how many runs | In all three, something must say "now a picture" |
| 3 | What comes next, and where does it end? | 2 | Opening mark, block, end mark. The user's request or the model picks the kind. A picture has a fixed length, words and sound end by a mark. A list of allowed codes removes strays, but cannot repair a wrong choice of kind. Lab 1 | The model learned these choices from examples. Which ones? |
| 4 | The mix | 3 | Share of examples, share of codes and share of the loss are three numbers. Weighting changes the third. What one task takes or gives: published studies point in both directions. Lab 2 | What about a pair that is in no example? |
| 5 | A pair nobody trained | 1, 4 | Our experiment: flag board to horn call, asked directly, through words, and after a few direct pairs | Each answer can now be right. Do two answers fit together? |
| 6 | Do the two answers agree? | 5 | Right for the request, and in agreement, are two questions. Separate calls each fill in what the words left open. Writing the second with the first in view can prevent it. A check through words cannot see it. Lab 3. Published tests | So should one buy one model or a chain? |
| 7 | One model or a chain; named systems, 24 December 2026 | all | A list of what each choice gives and costs; five systems; the arrows drawing again with one model on it | Practice |
| 8 | Practice | all | Eight tasks | |

First sitting: 1, 2 (without the count of runs), 3, 5, 6. Second sitting: 4 and 7. Section 5 needs from 4 only the word "share", which it says itself.

### What must be exact

**Section 2.** Route (b), three sentences: training adds noise to the whole picture block and the network learns to remove it; for an answer the block starts as pure noise and is cleaned over many runs; words before it are read all the time. Attention reads both ways inside a picture block and only backwards elsewhere. Transfusion removed the two-way reading: FID 61.3 instead of 20.3 with linear patches (Table 5).
Runs, at Transfusion's published settings: 256 patches and 250 cleaning runs; a code-by-code picture of 1,024 codes takes 1,024 runs. The runs differ in cost (one new row against a whole block), so runs are no speed ranking. The page says so.
Why not simply predict the picture's numbers with a squared error? "High" fits levels 3 and 4; the best single number is 3.5, a level that no board has. One sentence, link to Rectified Flow. The ACL survey reports the same effect as over-smooth pictures.
Route (c), what crosses: words (a chain) or vectors (NExT-GPT: a few signal tokens, whose vectors replace the generator's own text input). MetaMorph is between (b) and (c): the model predicts 64 picture vectors, a separately trained generator paints them. *The four are drawn as one picture with the border moving.*

**Section 3, by hand.** After the last word the model's scores are end 2, flag board 1, horn 0: shares 66.5%, 24.5%, 9.0%. Taking the largest ends the answer; asking for a board by writing its opening mark skips the choice. Strays: with 1 in 1,000 codes from the wrong kind, a block of 48 stays clean in 95.3% of cases, 256 in 77.4%, 1,024 in 35.9%. (Assumes independent slips; said.) A list of allowed codes makes this 100% and says nothing about whether the picture is right. Chameleon and Transfusion describe marks and checks of this kind. For BAGEL we did not find how the choice is made in the text we read: "not found", not "not stated".

**Section 4, by hand and against a paper.** Equal numbers of examples in our harbour give the words 10.1% of the codes to be written, horn 20.9%, boards 69.1%. AR-Omni's case, recomputed: 7 seconds at 40 codes a second and a transcript of 20 words' codes: 20 of 300 = 6.7%; with weight 10 on the words, 200 of 480 = 41.7%. A caption of 15 beside 1,024 picture codes: 1.4%, then 12.8%. The paper's "under 7%, about 40%, about 13%" agree. The page must also say: a share of the loss is not a share of what is learned.
Published studies, each with its conditions:

| Study | Setting | Found |
| --- | --- | --- |
| MetaMorph 2412.14164, Table 5 | LLaMA-3 8B, 200,000 picture-writing examples | Adding questions about pictures: FID 110.5 to 18.9. Reading helps writing much more than the reverse |
| Janus 2410.13848, Table 5 | One picture encoder for both jobs | Reading suffers: MMBench 62.1 when trained for reading only, 52.7 for both. With two encoders 69.4 against 70.6 |
| Transfusion 2408.11039, Table 4 | 0.76B, authors' own re-training of both designs | Text accuracy 53.7 for text only, 51.7 with route (b), 48.9 with picture codes |
| LongCat-Next 2603.27538, 3.2.3 | 100B tokens, half and half against one job only | Training loss 0.006 worse for reading, 0.02 better for writing. Losses, not scores; and the mixed run had half the tokens of each |
| Qwen3-Omni 2509.17765, Table 16 | Same size, with and without sound | Some scores up, some down (MMMU 57.22 to 59.33; MVBench 71.87 to 69.50) |
| BAGEL 2505.14683, Table 3 | Published mix by stage | Words 5%, words to picture 60% then 40% then 30%, mixed sequences 25%, then 45%, then 60% |

Reading for the page: what is shared matters more than that something is shared. "Tasks always help each other" and "they always harm" are both wrong. The ACL survey says that strong, repeatable evidence of mutual benefit is still limited.

## 5. Foundational drawings

1. One notice in three forms, every detail joined by a line to where it stands; the level line to the words ends at "high".
2. Six arrows between three kinds, each with its lesson; the two without words dashed.
3. Three ways out, one request, the border of the trained model as a line that moves.
4. One answer as a strip: words, opening mark, 48 cells, end, opening mark, notes, end; above each place who decided it (request, model, fixed length).
5. Three bars for one mix: examples, codes, loss.
6. The untrained pair: direct arrow, detour through words, and the bit that falls off at the words.
7. Results: a dot per run, by detail, with floor and ceiling lines.
8. Four cases for two answers: both right and agreeing; one wrong; both wrong differently; **both wrong in the same way**. The last passes every check that does not look at the request.
9. Drawing 2 again with one model laid over it (section 7).

Phone versions stack; labels at least 12 px at 390 px with a 32 px font.

## 6. Experiments. Everything here is fixed before any training

### Notices and split
96 word lines, each with its two levels. A word line is in one part only, always with **both** its levels.
- Test: 24 word lines (48 notices), by the rule (gate + state + ships + 2 x high) divisible by 4, counted from 0. Every value stands equally often (checked: 12/12/12/12, 16/16/16, 12 x 4, 12 x 4).
- Development: 12 word lines (24 notices), drawn with seed 131, nearly balanced.
- Training: 60 word lines (120 notices).

**Trap avoided.** Holding out single *notices* would leave training with only one level for some word lines. A model would learn that level, and it would be wrong for every held-out notice. The level would look unlearnable for a reason that is ours.
**Known side effect.** Given gate, state and ships, a rule that ignores the water word and answers what training had is wrong on the test. It works against the networks, not for them.

### Network and training
One causal network: 3 layers, width 96, 4 heads, inner width 384, one list of about 40 codes. Sequence: kind mark, input, "give" mark with the wanted kind, output, end mark. AdamW, rate 1e-3, 200 warm-up steps then cosine to zero, weight decay 0.01, clip 1.0, 64 sequences a step, **6,000 steps**, last step only. Loss: mean over the output codes of a sequence, then over sequences, so every example counts the same. New random forms at every step. Processor, 4 threads, fixed in the program. No setting is tuned; all arms share them.

| Arm | Examples | Trainings |
| --- | --- | --- |
| **Words only** | words to board, board to words, words to horn, horn to words: 25% each | seeds 0, 1 |
| **Words and a few direct pairs** | those four at 20% each; board to horn, horn to board, words to board to horn, words to horn to board at 5% each, taken from only 15 of the 60 word lines (30 notices; every value present) | seeds 0, 1 |
| **Two specialists** | board to words only; words to horn only. 3,000 steps each, so together the steps of one run | seed 0, two short trainings |

**Six trainings.** Each specialist sees its direction twice as often as the first arm does and has a whole network for it: said beside the result.
One permitted change, decided now: if on *development* notices any trained direction of the first arm is below 90% whole answers, all arms are run once more with 12,000 steps (specialists 6,000), and the page tells both. If that fails too, the page reports it and our own part is examined first.

### Questions and scores
**E1. Board to horn, on 48 test notices x 20 drawn boards, most likely code each time.**
Routes: asked directly; through words with the same network; through the two specialists; asked directly in the second arm.
Printed for each: readable; right kind; each detail; gate, state, ships and low/high together (all that words carry); the level, given that low/high is right; all four.
**E2. The four trained directions**, both arms: does the second arm lose anything for its 20% fewer examples?
**E3. Two answers for one line of words**, second arm, 24 test lines x 40, *drawn* codes at temperature 1. Separate calls against one run (board then horn, and horn then board). Printed: each right for the request; agree in all four details; agree through words only.
**E4. Strays.** The same draws with and without the list of allowed codes. No training.

Intervals resample the 24 word lines, 10,000 draws; both seeds shown. They do not cover new trainings. Every answer is saved. The specialists have one seed and no ranking is drawn from them.

### Simple rules, beside every result
- **Told rule.** Our reader takes the details from the board and writes a horn call: 100% of what words carry, no training. Through words it gets the level right in half the cases. With one direct pair per level it reaches 100% of everything. The page says first: *a table that is told which details exist solves this; the networks had to find them.*
- **Nearest examples:** nearest training board, its words, nearest training words, their horn. Whole answers are 0 by construction, since test word lines are new; so it is scored by detail.
- **Linear reader** (board cells to each word, closed form): 44.8% of whole word lines on development notices in a first check.
- **Guess:** 25%, 33.3%, 25%, 50% by detail.

### Built in, and left to find

| Built in | Reason |
| --- | --- |
| Through words, all four details at most 50% on average | For each test line both levels are asked. Words are the same for both, so the answer cannot follow the level. Exact, for any model |
| Asked directly in the first arm, nothing in the data tells which length means which level | The four pairings of levels and lengths inside low and high fit the training equally well. **Not a ceiling:** the network sees the level and may land on the right pairing by luck, or the wrong one. One seed may show 0 or 100 |
| Separate calls agree on the level in half the cases if each draws evenly | Words leave it open |

| Left to find |
| --- |
| Whether the first arm, asked directly, writes a horn call at all, words, or a mixture |
| Whether going through words beats asking directly, with the same weights |
| Whether 30 notices of direct pairs carry the level to 24 new word lines, and what E2 pays for it |
| Whether the second output of one run follows the first |
| How often a code of the wrong kind appears |

### What may happen, and what the page then says

| Result | The page says |
| --- | --- |
| Direct answers of the first arm mostly unreadable or words | The model had all the parts, but was never asked to join them. "Can read boards and play horns" does not include "can play boards" |
| Direct as good as through words | Then the detour was not needed for what words carry. The level still had no source |
| Direct answers of the first arm right on the level well above half | With two seeds this is luck or a habit of the network, not knowledge. We print both seeds and the pairing it chose |
| Second arm above 50% on all four | A few direct pairs carried what words leave out. For our notices, with one missing bit |
| Second arm not above 50% | 30 notices were not enough here. The limit of the detour stands, the cure was not shown |
| Second arm worse on trained directions | Printed as the price, with interval |
| Specialists ahead of the one model | Said first in section 7: for one fixed direction, two specialists did better at equal steps |
| One run agrees no better than separate calls | The second output did not use the first. "Made by one model" is no evidence of agreement |
| No strays at all | The list of allowed codes changed nothing at 48 codes; the hand case shows why length matters |

Nothing about large models follows from any of this. The bound of 50% is arithmetic and holds at any size, for this one missing bit.

### Checked for this design (processor, under 3 seconds each; scratchpad `any/world2.py`, `any/mix.py`)
Reader on 1,920 true forms: no error. 576 horn calls, none with two meanings. Balance of the test part. Both levels present for every training word line. Hand numbers above. Development notices were used for the nearest and linear rules; **test notices have not been scored by anything.** A first version of the check used a slow library fit and was stopped at 30 seconds without a result.

**Run time not measured.** I expect 3 to 8 minutes for a long run, about 25 to 40 minutes in all, each seed its own `heavy.sh` call. **I ask for one timing run:** 100 steps, seed 91, time and masks only, no accuracy read. If a run would exceed 10 minutes: width 64, two layers, for all arms.

## 7. Agreement (section 6 of the lesson)

Three checks on one pair of answers:

| Check | Sees "board 3, horn 4" | Sees "both say south, asked was north" |
| --- | --- | --- |
| Compare all details of the two answers | yes | no |
| Describe both in words, compare the words | **no**, both are "high" | no |
| Compare each with the request | no, both fit | yes |

So two checks are needed, and the check has to look at the outputs themselves. Neither says which answer is wrong: for "board 3, horn 4" *neither* is wrong for the request. The opening question gets its answer here: nobody made a mistake; the words left something open and two programs filled it in separately.

**A floor for agreement.** Two separate answers that are right in shares a and b agree in at least a·b of the cases by that alone, if their errors are independent; harder and easier items push the figure up. Agreement therefore needs the two scores beside it.

**Published tests.**
- **XTC-Bench** (2604.25072): 1,970 scenes, 31,735 details, each checked in the generated picture and in the model's answers. Agreement counts "both right" and "wrong in the same way". Rounded: GPT-5 with GPT-Image-1.5 .717, Gemini 2.5 Flash Image .694, BAGEL .593, Janus-Pro-7B .496, Show-o .094. No comparison with chance found in the text. Picture and answer scores are averages of a graded mark, so our floor cannot be computed from the table; the page says so and does not try. The first row is two named products: whether that is one model is not stated there.
- **VGUBench** (2602.23711): the same 2,164 questions answered in words and as a picture of the answer. BAGEL 84.76 and 20.80. The control, painting a *given* answer, reaches only 27.85. The authors stress weak agreement of meaning. Our reading: with a control this low, the test cannot separate "does not know" from "cannot paint text".
- **GapEval** (2602.02140): after training on new facts in one form, the other form hardly changed (three models, about 100 facts).
- **CoDi** (2305.11846): two outputs made together against separately: 0.240 and 0.255 on its own likeness measure (words to video and sound). **Dynin-Omni** (2604.00007): together 7.93 overall and 6.97 for agreement; one kind first, the others after it, 7.91 and 6.93, by a model as judge. So making the outputs one after another, with the first in view, was about as good there.

## 8. One model or a chain (section 7 of the lesson)

| | Chain of separate models | One model |
| --- | --- | --- |
| Passes on | what the hand-over format can hold | whatever the shared rows hold, if training rewarded it |
| Errors | multiply: 0.9 x 0.9 = 0.81 if independent | no hand-over, but no place to look either |
| Inspect, filter, replace a part | easy: the text in between can be read | hard |
| A new direction | works at once through words | must be trained or hoped for |
| Changing one skill | others untouched | others may move |

- **Chameleon** against chains (2405.09818, Tables 11, 12): people compared its mixed answers with GPT-4V and Gemini whose captions were painted by DALL-E 3. Wins/ties/losses 375/331/342 (51.6%, half a point for a tie) and 435/362/251 (58.8%; the running text prints 60.4%, which does not fit its counts). Two years old, prompts from crowd workers.
- **NExT-GPT** says people preferred vectors to captions as hand-over; we found no figures in the text.
- **A chain on purpose inside one product:** Qwen3-Omni lets a second network speak; its makers give as one reason that searching and safety filters can act on the text in between.
- The ACL survey (2026.findings-acl.1853, 4.1): unified models have not passed the best single-purpose ones, and often trail at equal size.

**Named systems, 24 December 2026** (maker says / not found by us):

| System | In | Out | How outputs leave |
| --- | --- | --- | --- |
| GPT-4o, system card, 8 Aug 2024 | words, sound, picture, video | words, sound, picture | "same neural network"; codes or noise removal: not stated on the card or in the part of the picture addendum (25 Mar 2025) we saw. Historical row |
| Gemini Omni 1.2 Flash, card, 5 Nov 2026 | words, picture, sound, video | **video with sound** | "transformer-based" (card of the first version, Aug 2026); rest not stated. Google plans picture and sound outputs "in time" |
| Qwen3.5-Omni, report, Apr 2026 | words, picture, sound, video | words, speech; picture output not described | second network writes speech codes, interleaved with the words |
| LongCat-Next, report, Mar 2026 | words, picture, sound | all three | one list of codes, several levels per place, then decoders |
| Dynin-Omni, report, Apr 2026 | words, picture, speech, video | words, picture, speech | one list of codes, filled in from masks |

Lesson of the table: "omni" and "any" name inputs more often than outputs. No ranking.

One paragraph on harm: a set of outputs that agree is more convincing, true or not (CoDi's authors name false video with matching sound). Agreement is no evidence of truth. Voices and consent: Voice Cloning (planned).

## 9. Labs (no guessing step)

| Lab | Question | Model | Controls |
| --- | --- | --- | --- |
| 1. Follow one answer (section 3) | Who decided this code, the request, the model or the fixed length? | saved chances of a trained run, all codes grouped by kind; the page says they are saved | place in the answer; allowed list on/off |
| 2. Set the mix (section 4) | When do the words disappear from the loss? | exact shares | share of picture examples; codes per picture (48, 256, 1,024); weight on words (1 to 10) |
| 3. Which check notices? (section 6) | Can each check see this disagreement? | exact comparison of two forms, starting with saved answers | change a detail of the board or horn; check (3) |

Null cases: Lab 1 at the end mark; Lab 2 equal lengths and weight 1; Lab 3 two agreeing forms. Lab 1 needs run data: if strays are zero everywhere, the switch has nothing to show and is replaced by the chance slider of the hand case.

## 10. Programs

| File | Contents | Time |
| --- | --- | --- |
| `harbour.py` | notices, forms, reader, split, simple rules | about 3 s (measured for the draft) |
| `what_comes_next.py` | hand shares, strays, allowed list as a mask from scratch; the same with a logits processor of the installed transformers library | seconds |
| `mix.py` | three shares, weights, AR-Omni's case | under 1 s |
| `any_to_any.py` | network from tensor operations and the published attention lesson's layer, one arm by option; E1 to E4 from saved answers | minutes, to be measured |

Route (b) gets a 20-line snippet: the attention pattern for a picture block between words, printed as a grid and checked. It is not trained; the page says so and links Rectified Flow for training.
Real data: none. No set with three matched kinds and a documented licence is on this machine, and downloads are excluded. We run no published any-to-any model; both said on the page.

## 11. Practice (eight; no answers here)

1. Warm-up. Five kinds, pairs only with words: count directions, trained directions, and those that need a detour.
2. Core. A brochure sentence about an "any-to-any" assistant: list what must be asked before a tick is put on each arrow.
3. Core. A mix with other lengths (a caption, a clip of sound, a picture): shares of codes and of the loss, and the weight for a wanted share.
4. Core. A weather service with words, a map and a chime: which details can never reach the chime through the words? Give the best possible score.
5. Core. A log of an answer that never ends, and one that ends after half a picture: name cause and repair for each.
6. Core. Two systems with scores for picture, sound and agreement: which agreement is more than the two scores explain?
7. Deeper. A checker finds no disagreement in 500 pairs of a map and a chime. Give two explanations, and plan the faults one would plant to tell them apart.
8. Main task. Choose one model or a chain for a museum guide with a small set of three-way examples, with the test that would change your mind.

Section checks use other settings. Numbers for practice will differ from every table; each is to be solved by a program for a second right answer.

## 12. Terms and symbols (proposal for nlpcv-terms.md; AA = Any-to-Any Models)

- **kind** = words, picture or sound here (papers: modality). Audio Classification uses "kind" for a sound class and Early Fusion for a type of question: AA says once what it means here. Reviewer may prefer "form".
- **form** = one written, drawn or played version of a notice; **notice**, **detail**, **level**, **reader**: local. "Fact" stays with Information Extraction.
- **way out** (papers: output head, decoder). **block**, **opening mark**, **end mark**, **allowed list** (papers: modality mask, constrained decoding), **stray**.
- **mix**; share of examples, of codes, of the loss. **direct pair**. **through words** (papers: text as bridge, pivot). Not "bridge", which is VL's part between encoder and language model.
- **chain** = separate models one after another. Optical Flow uses it for following points; no clash in one lesson.
- **agree** = two outputs of one request give the same details. Never "consistent", which Super-Resolution fixed for something else. **fits the request** (Text-to-Image: follows the prompt).
- **one run / separate calls.** Letters: n kinds, a and b shares right. Nothing else.

## 13. Claim ledger

All opened 24 December 2026 through a page reader that summarises (**S**), unless marked **T** (text extracted by us). **Every figure is to be read again in the original before it goes on the page.**

| Source | Read | Used for |
| --- | --- | --- |
| Transfusion, [2408.11039](https://arxiv.org/abs/2408.11039) | S, twice | Way (b): marks, masks, 250 runs, weight 5 on the picture loss, 80/20 order; Tables 3 to 5. Its Chameleon rival was trained by the same authors after Chameleon's recipe. At 7B, equal FID for about 1/34 of the compute, equal text loss for about half |
| BAGEL, [2505.14683](https://arxiv.org/abs/2505.14683) | S, whole in two parts | Two sets of weights by fixed rule, mix table. "Emerging" is the authors' definition; one sentence at most |
| Chameleon, [2405.09818](https://arxiv.org/abs/2405.09818) v2, March 2025 | S, last 296 characters missing; Tables 11 to 14 asked separately | Marks and allowed codes in 2.4; comparison with chains; 60.4% against 58.8% found by recomputing |
| MetaMorph, [2412.14164](https://arxiv.org/abs/2412.14164) | S, end missing | Reading helps writing |
| Janus, [2410.13848](https://arxiv.org/abs/2410.13848) | S | Shared against separate picture encoder |
| Mixture-of-Transformers, [2411.04996](https://arxiv.org/abs/2411.04996) | S, 100,000 of 181,158 characters | Own weights per kind: with speech added, 37.2% of the compute for equal speech loss. Optional |
| NExT-GPT, [2309.05519](https://arxiv.org/abs/2309.05519) | S, end missing | Way (c). Number of signal tokens differs inside the paper, so none is quoted |
| CoDi, [2305.11846](https://arxiv.org/abs/2305.11846) | S | Pairs only with words; together against separately |
| AnyGPT, [2402.12226](https://arxiv.org/abs/2402.12226) | S | Training pairs each kind only with text; no measurement of picture to music and the like found. This is why our experiment asks |
| Unified-IO 2, [2312.17172](https://arxiv.org/abs/2312.17172) | S, first half | A mark for the wanted kind in every example. Optional |
| AR-Omni, [2601.17761](https://arxiv.org/abs/2601.17761) | S | Weight 10 on words; recomputed |
| Dynin-Omni, [2604.00007](https://arxiv.org/abs/2604.00007) | S, 195,000 of 223,548 | Table row; together against one after another |
| LongCat-Next, [2603.27538](https://arxiv.org/abs/2603.27538) | S, first 100,000 of 236,986 | Table row; loss comparison |
| Qwen3-Omni, [2509.17765](https://arxiv.org/abs/2509.17765); Qwen3.5-Omni, [2604.15804](https://arxiv.org/abs/2604.15804) | S, ends missing | Second network for speech; Table 16. What that network receives is described in two ways in the first report (2.1 and 2.4); not resolved |
| XTC-Bench, VGUBench, GapEval | S; first two whole | Section 7 above. VGUBench's text and table disagree about the best model; that statement is not used |
| Ma, Zhang, Fu, survey, [ACL Findings 2026](https://aclanthology.org/2026.findings-acl.1853.pdf) | T, sections 3.1.2 to 4.2 | Canonical treatment 1 |
| Zhao and others, survey, [2505.02567](https://arxiv.org/abs/2505.02567) v6, January 2026 | S, 200,000 of 408,820 | Canonical treatment 2; section III-D not reached |
| Roadmap, [2605.25343](https://arxiv.org/abs/2605.25343) | S, first third | Its groups by output. It does not count joined finished parts as "native"; we use the word only with its owner |
| [GPT-4o system card](https://openai.com/index/gpt-4o-system-card/) | S | Table |
| GPT-4o picture addendum | search result only | open at the build |
| [Gemini Omni 1.2 Flash card](https://deepmind.google/models/model-cards/gemini-omni-1-2-flash/), [first card](https://deepmind.google/models/model-cards/gemini-omni-flash/), [launch post](https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-omni/), [product page](https://deepmind.google/models/gemini-omni/) | S | Table |

**Coverage against the two surveys.** Taken: ways out, loss families, masks, own weights per kind, mixing by tokens, single and joint tests. Left out with reason: picture tokenizers (Multimodal Tokenization), staged training recipes beyond one row, image editing (Image Editing lesson), video, 3D, robot actions (one sentence: "kinds" may be more than three), reinforcement learning on joint outputs.

## 14. Misconceptions met on the page

"One model means its outputs agree" (6); "it can read A and write B, so it can turn A into B" (5); "a list of allowed codes makes the picture right" (3); "half the examples means half the learning" (4); "a chain is always worse" (7); "omni means any output" (1, 7); "both answers fit the request, so they fit each other" (opening, 6).

## 15. Questions for the design reviewer

1. **Is the untrained pair too much built in?** The 50% bound is arithmetic. I think it is worth teaching as such, with the open questions beside it. Or should the words also carry the level in a second world, as a null case? That would cost two more trainings; the told rule could show it without any.
2. **Six trainings:** two seeds for two arms and one for the specialists. Better to drop the specialists and give a third seed?
3. **Direct pairs at 20% from 30 notices.** One setting only. Enough, if the page says that it was not varied?
4. **No tuning.** One setting for all arms, and a gate on development notices. Fair enough, since all arms share one network?
5. **E3 in the second arm only.** The first arm has never seen two outputs in one sequence. Leave it out, as planned?
6. **Lab 1** depends on the saved run. Accept with the named fallback?
7. **"Kind" or "form"** as the plain word for modality?
8. **Way (b) without any training of ours**: drawing, attention grid and published figures. Enough?
9. **Named systems:** is GPT-4o, two years old, still useful as a row? It is the clearest maker's statement of "same network".
10. **Timing run** of 100 steps with seed 91.

## 16. Not read, not run

- Read in part: see the ledger. Not reached: section III-D (any-to-any models) of the Zhao survey, evaluation part of the Roadmap, picture generation in LongCat-Next's section 4.
- Not opened: NExT-OMNI, MIO, Ming-Omni, Show-o2, UniBench, RealUnify, Unison. Nothing is said about them.
- OpenAI's current line: a search on 24 December 2026 showed no maker's page for one present model with words, sound and picture outputs. That is a search result, not a finding that none exists; repeat at the build.
- Not read by me in full: the unpublished neighbours' designs, except Early Fusion and Music Generation. The others by headings and scope tables. Published lessons: by headings and the passages quoted above. To be read before the build, with the skill's workflow, review and handoff references.
- No network was trained or timed. No page about how anything sounds or looks was written.

## Source ledger of stage 2 (24 December 2026)

All figures on the page were read in the paper's own text (HTML or the text of the PDF), not in a summary.

| Source | Place read | What the page uses | Conditions |
| --- | --- | --- | --- |
| Transfusion, 2408.11039 | tables 4 and 5, section 3 | text 53.7, 51.7, 51.9, 48.9; FID 61.3 and 20.3 (linear), 16.8 and 16.7 (U-Net); 250 passes; 256 rows | 0.76B; same authors trained both designs |
| BAGEL, 2505.14683 | table 3 | sampling shares of the training mix | text 5% throughout |
| MetaMorph, 2412.14164 | table 5 | FID 110.5; 84.7 to 97.5; 26.5; 18.9 | 200,000 examples of writing pictures |
| Janus, 2410.13848 | table 5 | 62.1, 52.7, 70.6, 69.4; FID 7.11, 8.53 | authors give two reasons for the better FID |
| Qwen3-Omni, 2509.17765 | table 16 | MMMU 57.22 to 59.33; MVBench 71.87 to 69.50; the other ten picture and video rows differ by -2.09 to +2.46 | 30B-A3B |
| ACL Findings 2026, 1853 | text | one quoted sentence on mutual benefit | survey |
| Chameleon, 2405.09818 | text, table 11 | 375/331/342; 435/362/251; alpha 0.396 and 0.337; masking | pictures of the rivals by DALL-E 3 |
| AR-Omni, 2601.17761 | text | 40 codes a second, 1,024 a picture, weight 10 | our shares 6.7 to 41.7% and 1.4 to 12.8% agree with its rounded ones |
| AnyGPT, 2402.12226 | text | text as bridge; later conversations | no measurement of picture to music found in the part read |
| XTC-Bench v2, 2604.25072 | table 4 and the table of scores | 50.6, 3.3, 3.7, 20.4, 22.1; .717 and .694 | judge is a language model |
| VGUBench, 2602.23711 | table of BAGEL, text | 76.99, 0.17, 11.31 | correctness only |
| GapEval, 2602.02140 | text | direction of the effect only | about 100 pieces of knowledge |
| CoDi, 2305.11846 | table 10 | .251/.260 and .244/.256 | first two rows; the later rows stand shifted in the text extraction and are not printed as numbers |
| Dynin-Omni, 2604.00007 | figure 6 with its appendix table | 7.93, 7.91, 7.95 | judge is a model |
| Makers' pages | cards of Gemini Omni Flash (first and 1.2), launch post, GPT-4o card, Qwen3.5-Omni and LongCat-Next reports | table of section 7 | a search for a current single model with words, pictures and sound as outputs found none from a maker; not a proof |
