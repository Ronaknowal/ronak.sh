# Multimodal LLMs (GPT-4V, Gemini, LLaVA, Qwen-VL): stage 1 design

Topic id `multimodal-llms-gpt-4v-gemini-llava-qwen-vl`. Design only, 24 December 2026. No lesson file, no training, no lab. Results of training below are expectations. The numbers marked *pilot* come from two small programs on development seeds.

**Goal in one sentence.** Given an assistant's fluent answer about a picture, the reader can say whether the needed detail reached the model at all, whether the model was ever taught to say "that is not shown", and whether a published score is evidence that it looks.

**Is this goal already reached by two published lessons? No, but a part of the subject is.** Multimodal Pre-Training section 11 already gives 224 → 256 rows, 336 → 576, the attention-pair counts and "a resize can erase a stroke". Its sections 7 and 8 already give LLaVA's row order, target shift and two stages. Multimodal Dataset Alignment section 5 already shows a benchmark answered without pictures. If this lesson only explained "projector, stages, resolution", it would be a repeat and should not be written. It earns its place by what none of them has: how picture conversations are made, tiling followed to the surviving letter, invented details traced to missing training examples, option-order tests, and dated maker facts.

## 1. Scope and overlap

Read as text (page source stripped of markup): Multimodal Pre-Training in full; Multimodal Tokenization sections 1–6; the rest by targeted search and section list.

| Lesson (status) | Teaches well already | Here |
| --- | --- | --- |
| Multimodal Pre-Training (Vision Encoders, Cross-Modal Alignment) (published) | Rows in front of text, target shift, loss on answers, frozen weights, LLaVA's stages, counts at 224 and 336, attention pairs, shuffled and blank controls | One recalled drawing and links. No stages table, no attention-pair arithmetic |
| Interleaved / Cross-Attention Architectures (published) | Connector drawings, resampler, which picture a later word may read, cache | One sentence and a link |
| Supervised Fine-Tuning (SFT) (published) | Templates, several assistant turns, masks, EOS, packing. No pictures, no "I cannot answer" examples | Link for all masking. New: where picture data come from and what they leave out |
| Multimodal Tokenization (Visual, Audio, Video) (published) | Patch arithmetic, position and resolution, ID against row | Link; "row" is kept as our word |
| Multimodal Dataset Alignment, Missing Modalities & Evaluation (published) | Shuffle, leave out and retrain, missing inputs, MMMU without pictures (42.9%) | Link. No shuffle test here, no repeat of the MMMU figure |
| Vision-Language Models (CLIP, SigLIP, BLIP-2) (planned, being built; its research.md and design-review.md read) | Bridge into a frozen language model, "knows what, not whose", VQA accuracy, CIDEr, CHAIR and POPE, one paragraph on MMStar | CHAIR and POPE named and linked, never defined again. MMStar's averages stay there |
| Early Fusion Multimodality (Llama 4) (planned) | One model trained on both kinds of token from the start | We quote what a maker says and pass the question on. No verdict on which named model is early fusion |
| Digital Images; OCR & Document Understanding (published) | Average before shrinking; dpi against reading error for one OCR program | Used and linked. New: what an assistant's own resize does to the same page, and the price in rows |
| Guardrails, Input/Output Filtering & Safety Layers (published) | Planted instruction in fetched **text**, filters, tool gate, spotlighting | New in one short part: words inside a picture pass a text filter unseen |
| Text-to-Image Systems Compared (published) | Four evidence labels, fact table with dates | Labels reused with a link |
| LLM Benchmarks; Benchmark Contamination & Detection Methods; Hallucination Detection & Mitigation; Red-Teaming (all planned) | – | Contamination: one sentence. It cannot be told apart from "picture not needed" by a score alone |

There is no published lesson on benchmarks or contamination, checked in the manifest. There is no lesson called "Instruction Tuning": the owner is Supervised Fine-Tuning (SFT).

Topic note: none exists for this id. The unassigned list has no matching entry.

## 2. Prerequisites (exact titles)

- **Supervised Fine-Tuning (SFT)**
- **Vision-Language Models (CLIP, SigLIP, BLIP-2)** (planned; publish it first)

Helpful: Multimodal Pre-Training (Vision Encoders, Cross-Modal Alignment); Digital Images, Sampling, Color & Geometric Transforms; Multimodal Dataset Alignment, Missing Modalities & Evaluation; Guardrails, Input/Output Filtering & Safety Layers.

## 3. Concept ladder

Running example: **one drawn price list of an invented bicycle workshop**, A4 at 200 dots per inch, 1654 × 2339 pixels, with a last line in letters 11 pixels high. From section 5 a second, smaller world is used, because we can train on it; the switch is announced.

Opening (plain Prose): somebody photographs the price list and asks what the last line says about the deposit. An answer comes back at once, with an amount. The amount may be read, or it may be a likely amount for a deposit. The page never prints an assistant's answer; the story says "an amount".

| # | Section | Needs | Main idea | Leads to |
| --- | --- | --- | --- | --- |
| 1 | A fluent answer can come from three places | Rows in front of a question (VL) | An answer can come from the picture, from general habit, or from the question itself. All three sound alike. The page asks in order: did the detail arrive, was "not shown" ever taught, does the score notice | Where did the habit of answering come from? |
| 2 | Conversations about a picture, as training data | SFT's answer-only loss | The first LLaVA data were written by a language model that did **not** see the pictures: it got captions and boxes. The request said to ask nothing that could not be answered confidently. So every example ends in an answer. A second lesson from data: the wording of the request decides short or long. A conversation carries its picture rows in every turn | How many rows is a picture? |
| 3 | From a page to rows | Patches | Three policies: one fixed square; tiles plus a small overview; the picture's own size. For each: size after the resize, rows, and height of the 11-pixel letter. A tile preserves detail and cuts lines in two; the overview restores the whole | Is the letter still readable? |
| 4 | Does the letter survive? | Section 3; averaging | Measured with a small reading program. Two losses are kept apart: gone from the pixels, and present in the pixels but not read by a model. Cropping is the cheap repair | What does a model say when the detail is gone? |
| 5 | Asked about something that is not there | Section 2's gap | Our small network, trained without one "not shown" example. That it cannot say "not shown" is **built in**. Which answer it invents is **found** | Can it be taught, and at what price? |
| 6 | Teaching "not shown" | Section 5 | The same network with one fifth such examples, against a plain confidence limit chosen with equal care. Then covered objects, a case never trained. Published ratios and the cost in refused good questions | How would a benchmark show any of this? |
| 7 | What a benchmark score says | Share, guessing | Take the picture away. Move the answer letters. Offer ten choices. Each removes a different way to be right without looking, and none alone is proof | What about a product I cannot open? |
| 8 | Before you rely on one | All | (a) A picture can carry orders. (b) What the makers of the named systems have published, dated. (c) A six-line check for one's own job | Practice |
| 9 | Practice | | Eight tasks | |

First route: 1–5 and 7. Second sitting: 6, 8.

**What lasts and what does not.** The page marks section 8b "will be out of date first", with its date in the heading. Sections 3 to 7 teach the calculation; product rules appear there only as examples "as documented on 24 December 2026".

## 4. Section content that needs exactness

**Section 2.** One record drawn in full, written by us in LLaVA's published format, over our own drawing: what the writer model gets (captions, boxes), what it writes, what the trained model gets (rows, question), which words carry loss (link SFT). Counts: 158K = 58K conversation + 23K description + 77K reasoning. A careful point: LLaVA's prompt *does* allow a question about something absent, if one can say confidently that it is absent. So "no negative examples at all" would be **false**. The right sentence: "Questions that the picture cannot settle were asked to be left out." LLaVA-1.5: "Answer the question using a single word or phrase" is appended to ask for a short answer.

Rows over a conversation (arithmetic, no caching): 3,796 picture rows, questions of 60 and answers of 80 tokens. Input at turn t is 3,796 + 140(t − 1) + 60. Five turns: 20,680 tokens read, 18,980 of them the picture. With caching the reading is not repeated, but the rows still occupy the context.

**Section 3.** One page, computed by `pilot2.py`; letter height = 11 × scale.

| Policy | Page after resize | Rows or tokens | Letter height |
| --- | --- | --- | --- |
| LLaVA-1.5: one 336 square, page kept whole by padding | 238 × 336 | 576 rows | 1.6 px |
| LLaVA-NeXT: 336 tiles, best of its listed grids (2 × 2) plus overview | 475 × 672 | at most 5 × 576 = 2,880; padding rows removed afterwards | 3.2 px |
| GPT-4o, `high`, documented tile rule | 768 × 1086 | 6 tiles: 85 + 6 × 170 = 1,105 tokens | 5.1 px |
| Qwen3-VL and Qwen3.8-27B settings: sides rounded to multiples of 32, one row per 32 × 32 | 1664 × 2336 | 52 × 73 = 3,796 rows | 11.1 px |
| Gemini 4 / 3, default | not stated | 1,120 tokens | cannot be computed: the page gives no resize rule |

Notes. (1) "Tokens" for GPT-4o are billing tokens by the maker's rule, not a statement of how many rows exist inside. (2) "Rows" and "tokens" are never put in one ranking. (3) The table compares sizes, not reading ability. (4) The current OpenAI model has another rule (32 × 32 patches, a budget of 2,500 at `high`, factor 1.2): our page has 52 × 74 = 3,848 patches and is shrunk. Used as a practice variant, not repeated in the table.

**Section 4, pilot result (development seeds 901, 902; not for publication).** Ten digits, 11 px high, shrunk with averaging. The reader compares with stored examples in six fonts and has never seen the test font. 500 digits per cell.

| Letter height after shrinking | No noise | Noise, sd 8 of 255 |
| --- | --- | --- |
| 11 | 88.8% | 93.6% |
| 5.1 | 100% | 100% |
| 3.7 | 100% | 99.0% |
| 3.1 | 98.8% | 96.0% |
| 2.2 | 97.4% | 73.2% |
| 1.6 | 81.4% | 36.8% |

Guess level 10%. This went against my expectation twice. The digits survive much longer than "11 pixels becomes 2 pixels" suggests, and the unshrunk picture is read **worse**. The second is probably a fault of the reader: sharp strokes of an unseen font miss the stored strokes by a pixel. It must be repaired before anything is said (section 6 below).

What it teaches if it holds: pixels that a person finds unreadable may still settle ten known digits in known places. The pixels are not yet the answer; a model must also keep them when it turns 14 × 14 or 32 × 32 pixels into one row. The published test for that second loss is cropping: with the answer's region cut out and enlarged, TextVQA accuracy on small answers (box under 0.5% of the picture) rose from 39.38 to 69.95 for LLaVA-1.5 7B and from 65.76 to 75.63 for GPT-4o. The crop used the true location, so it is an upper guide, not a method.

**Section 7, arithmetic.** Three kinds of question for one model: share v answered from the picture, share c answered from text or memory, rest g = 1 − v − c guessed among K = 4. One pass: v + c + g/4. Without the picture, with guesses for the lost ones: c + (1 − c)/4. All four orders right: v + c + g/256 for independent guesses, v + c for a model that always picks one letter.

Published check, MMBench-dev, Table 2 (one pass is reconstructed as circular plus drop):

| Model | One pass | All orders | "Know or guess" predicts |
| --- | --- | --- | --- |
| GPT-4v | 85.1 | 74.3 | 80.2 |
| LLaVA-v1.5-13B | 75.8 | 67.2 | 67.9 |
| OpenFlamingo v2 | 36.7 | 2.6 | 15.9 |

So "know or guess" is too simple: a favourite letter or half-sure answers lose more. MMBench also has questions with 2 or 3 choices, so K = 4 is an approximation; say so. The strict rule can only lower a score. A drop is not by itself evidence of cheating.

Counterweight, so the page does not teach a slogan: Gu and others (2025) moved the options for 175 medical picture questions, and with pictures GPT-5 went 66.29 → 70.86 and o4-mini 58.86 → 55.43. No general fall. Without pictures GPT-5 kept 82.91 of 86.59 on JAMA but only 37.71 of 66.29 on the 175 questions chosen because they need the picture. GPT-4o's 3.43 without pictures is mostly refusals: a low score can be the better behaviour. MMMU-Pro: GPT-4o (0513) 64.7 with four options, 54.0 with ten, 49.7 when the question itself is inside the picture; guessing 24.9, 12.8, 12.4.

These are makers' and authors' figures for named, mostly older models. They illustrate tests. The page draws no ranking.

**Section 8a, instruction in a picture.** Drawing: a picture of a page with a line addressed to the assistant; a text filter that sees only the typed question; a tool gate behind the model. No wording of an attack, no method for hiding one, no low-contrast example. What to do: treat words in a picture as content; run text checks on text read out of the picture as well, knowing that they can miss; and rely on the gate and human approval for actions. Sources: OpenAI's GPT-4V card (text in pictures makes text-based search for such attacks infeasible), OWASP LLM01:2025. Mechanism belongs to Guardrails.

**Section 8b, dated facts, 24 December 2026.**

| System | Fact | Label |
| --- | --- | --- |
| GPT-4V (Sept 2023) | Training "the same" as GPT-4; can miss text or characters; hallucinates in an authoritative tone | maker says |
| | How a picture is turned into model input | not stated in the pages we read (system card) |
| GPT-6 Astra (3 Sept 2026) | Reads text and pictures, writes text; pictures counted in 32 × 32 patches | maker says |
| | Picture encoder, size of the model | not stated in the pages we read (system card to character 200,000 of 212,342, model page, image guide) |
| Gemini 1.0 (2023) | "multimodal from the beginning"; visual encoding inspired by Flamingo, CoCa, PaLI; variable input resolution | maker says |
| Gemini 4 Argon (13 Oct 2026) | Sparse mixture-of-experts with native support for text, vision, audio; writes text only; may hallucinate | maker says |
| | How a picture is encoded | not stated in the pages we read (model card, media-resolution page, image guide) |
| LLaVA (2023) to LLaVA-OneVision-1.5 (Dec 2025 version) | Encoder, connector, data recipe published; the newer one takes native resolution and joins four patches into one row | maker says |
| Qwen3-VL (Nov 2025) | SigLIP 2 encoder trained further; 2 × 2 patches joined by a two-layer map; extra picture features fed into several language layers | maker says |
| Qwen3.5-397B-A17B (Feb 2026) | "Early fusion training on multimodal tokens", and also "with Vision Encoder" | maker says. Meaning: see Early Fusion Multimodality (Llama 4) (planned) |
| Qwen3.8-27B (Aug 2026) | Vision encoder, patch 16, merge 2; Apache 2.0 | maker says (card and settings files) |
| | Design of its training mixture, "not shown" examples included | not stated in the pages we read (card, Alibaba post) |

"Not stated" rests on these pages only. Before the build each such row gets one more search of the maker's launch posts and developer pages, as the brief demands. No scores, prices or recommendation in this table.

## 5. Drawings

1. One answer, three possible sources: picture, habit, question (three arrows into the same bubble; no invented model text).
2. How a picture conversation is written: writer model with captions and boxes, picture crossed out for it; the trained model with rows. Loss words marked.
3. Two pictures, three turns: a strip to scale, picture rows against words.
4. The page under three policies, tile borders drawn, with the real 11-pixel line after each resize, enlarged without smoothing. Real pixels from our own page.
5. One 32 × 32 patch laid over the small print: how many letters one row must carry.
6. Curve: letter height against share read, two noise levels.
7. The shelf with an absent and a covered object; answers split into kinds.
8. Same question, letters moved four times; ticks and a cross.
9. Text filter, picture route, tool gate.

Colours: amber for picture rows, neutral greys for text, blue and violet for other distinctions. No green.

## 6. Experiments, fixed before scoring

### E1. Letter survival. No training. (section 4)

- Page and letters drawn by us with fonts shipped with matplotlib (check the DejaVu and STIX licence notes before shipping pictures).
- Digits 0–9. Fonts for the stored examples: six; test fonts: DejaVu Serif and DejaVu Sans Mono Bold, neither stored. Test seed 20261. Noise sd 0 and 8. Heights: 11 / q for q = 1, 1.5, 2, 2.15, 3, 3.48, 4, 5, 6, 6.96. 2,000 digits per cell; Wilson intervals; confusions saved.
- **Repair of the reader:** every stored and test picture gets the same light blur, width chosen from {0, 0.5, 1.0, 1.5} px of the shrunken picture on a **development** font (STIX General Italic, seed 902), separately per height so that no height is favoured.
- Fair comparison: position of the letter known within 3 px for all policies. Said on the page: this makes it easier than real reading.
- Simple baseline: ink amount alone. If ink alone reads well above 10%, print it beside the curve.
- Second test, same letters: enlarge a 2-pixel letter back to 11 px. Expected: no gain, since nothing is added.

| Outcome | The page says |
| --- | --- |
| Good to about 3 px, then falling | On this page the one-square policy loses the small print, tiles are on the edge, own size keeps it, for this reader |
| Good even at 1.6 px without noise | The pixels still settle a clean digit; noise and unknown fonts decide. "The resize erased it" would be wrong |
| Still worse at 11 px than at 5 | Reader fault not repaired: report heights below 6 only and say why |

### E2. Answering without evidence. Four short trainings. (sections 5, 6)

Would a hand trace do? For one fact, yes: a word that never appears as a target is pushed towards zero by the loss. That is shown by hand in two lines. A trace cannot say **which** answer appears instead, or whether the repair reaches covered objects. Hence the training.

- **World:** 48 × 48 drawings, 2 × 2 places, three objects of six shapes (circle, square, triangle, star, cross, heart), six colours (red, blue, yellow, white, black, purple). Each shape has a usual colour (one to one), used with probability .6; otherwise one of the other five equally. This habit is built in and stands for "bananas are yellow". Size, shift, rotation and grey background vary independently.
- **Question:** "What color is the ⟨shape⟩?" as one of six codes. Seven answers: six colours and "not shown".
- **Arms:** share of absent-object questions in training 0% or 20%; target for them "not shown". Seeds 0 and 1 for each: **4 trainings**. Both arms get the same number of present-object questions (16,000); the 20% arm gets 4,000 more rows. Same 3,000 steps, batch 128, Adam 1e-3, no tuning, final step used, processor only.
- **Network:** three convolutions (16, 32, 64), a vector of 64 for the question, two dense layers; about 100,000 weights. Named "our small network", never "assistant".
- **Test sets,** new seed 20262, 2,000 questions each: (P) object present; (A) object absent; (C) object present but its colour painted over with a hatched grey that occurs nowhere in training; (B) P with an empty background as picture.
- **Simple method with equal care:** the untouched 0% network plus a limit: say "not shown" when the largest probability is below τ. τ chosen on 1,000 validation questions, 20% absent, for the best mean of (right on present) and (withheld on absent). The 20% network gets its own limit on the "not shown" probability by the same rule, and is also shown without one. The page says that the limit used 200 labelled absent questions and training 4,000.
- **Report:** counts for each seed separately. For A under 0%: usual colour of the asked shape / a colour in the picture / both / neither, beside what "always the usual colour" and "a random visible colour" would give. For P: usual-coloured and unusual-coloured objects apart.
- **Giveaways:** ink, mean colour, background and question code alone, scored before training. The usual colour is a **meant** giveaway: about 60% on P. Absence may be told by ink in a drawing with three objects only if shapes differ in ink; equalise ink per shape and print the ink-only score.

| Outcome | The page says |
| --- | --- |
| Absent: mostly the usual colour | It answers from habit; the published name is language prior. Here we planted the habit |
| Absent: mostly a visible colour | It reports something from the picture for the wrong object. Not habit |
| Limit on the untouched network does as well as training | Its confidence already showed the gap; no new training data were needed here |
| Trained network withholds on A, not on C | "Not shown" was learned for one kind of gap only |
| It withholds on C too | The answer carried over to a case never trained, in this world |
| 20% arm loses on P | The price of caution, in counts |
| Seeds disagree | Say so, name no winner |

**Built in:** never "not shown" at 0%; about 60% without a picture. **Found:** everything else.

Published neighbours: LRV-Instruction Table 7: all-positive training .97 right on positive and .05 on negative instructions; 1:1 gives .92 and .85; all-negative .10 and .98 (yes/no questions, GPT-4 written data, 2023). Unsolvable Problem Detection, Table F: tuning LLaVA-NeXT-34B raised success on pairs with a removed answer from 53.2 to 63.8, while the ordinary score fell from 84.3 to 78.6. A different cause named by LLaVA-1.5's authors: if training answers contain detail finer than the input shows, the model learns to invent it. That joins section 4 to section 5. It is their explanation, not a controlled result.

### E3. Benchmark arithmetic. No training. (section 7)

The formulas above plus a simulation of 1,000 questions, 2,000 repeats, to show the spread; checked against the exact values. From E2's saved answers: test P with and without its picture, and only the unusual-coloured objects. The share without a picture is mostly built in. Moving letters is **not** tried on our network: it never sees letters, so the result would be empty.

**Pilot for the reviewer to approve:** 100 steps of the 20% arm, seed 91, 1,000 drawings, to check that loss falls and to time a step. It would be a fifth, very short run. Alternative: take the first real run as the timing.

## 7. Programs

| Program | Route | Expected time |
| --- | --- | --- |
| 1. `page_to_rows.py`: our page, three policies, rows, letter height, the shrunken crop | From scratch; library route: the size functions of the Qwen2-VL and LLaVA-NeXT processors in transformers, which need no weights | Seconds, plus slow import |
| 2. `not_shown.py`: draw, train a short version, score by kind, set the limit | PyTorch; full saved results shipped separately and named as such | To be measured |
| 3. `read_a_score.py`: one pass, no picture, all orders, with intervals | Standard library | About a second |

The page also prints a short, unrun sketch of a chat message with a picture in the transformers format, marked "not run here: no such model is on this computer". Reviewer may prefer to drop it.

My check of Program 1 against the library functions did not finish in 30 seconds (import time) and gave no output. To do at the build.

## 8. Labs

| Lab | Question | Model | Controls |
| --- | --- | --- | --- |
| A. Follow one letter (section 3–4) | What is left of this line, and what does it cost? | Exact policy arithmetic; the drawn page resized live with averaging | Policy; letter height 6–40 px; crop on or off |
| B. Ask the shelf (sections 5–6) | Where does this answer come from? | Saved answers and probabilities of E2; the page says that nothing is computed by an assistant | Drawing (about 40, chosen by a stated rule, failures included); shape asked; network and limit τ |
| C. Take the score apart (section 7) | How much of this score needed the picture? | Exact formulas of section 7 | v; c; favourite letter share |

No prediction entry in any lab.

## 9. Practice (eight; answers will be only in the lesson)

1. Rows and letter height for a wide, low picture under two policies, then a crop. 
2. The 32-pixel patch rule with a budget: does shrinking help or hurt here?
3. Find the example types missing from a described training mixture and write three new records.
4. A results table by question kind: which test would separate two explanations?
5. One-pass and all-orders scores with three choices: solve for the shares, then say when no solution exists.
6. A clinic wants to read photographed meter displays: write acceptance tests with unreadable cases in them.
7. Repair a product comparison sheet: labels, dates, and one claim that must go.
8. Main task: change the share of "not shown" rows or add a new kind of gap in Program 2 and report honestly.

Headings will not name the diagnosis. Section checks ask other things.

## 10. Terms

Kept: rows, bridge, question alone, evidence labels, average before shrinking, "invented detail" (SR). New: **tile**, **overview** (papers: global image, thumbnail), **own-size input** (papers: native or dynamic resolution), **letter height** in pixels after the resize, **"not shown"** (papers: abstention, unanswerable), **habit** (papers: language prior), **limit τ** (as in QA), **one pass / all orders** (CircularEval), **v, c, g** shares, K choices (local; K is a camera matrix elsewhere). "Invented detail" there means detail an input does not fix; here an answer stating something that the picture does not show: same sense, to be said once.

## 11. Claim ledger (all accessed 24 December 2026)

**T** = I read the relevant passages in text extracted from the PDF. **S** = through a page reader that summarises; recheck at the build.

| Source | Read | Used for |
| --- | --- | --- |
| LLaVA, Liu et al. 2023, [2304.08485](https://arxiv.org/abs/2304.08485) | T: section 3, 4, Table 4, limitations, prompt in Table 13 | Data recipe, counts, "do not ask uncertain details", yoghurt example. Table 4 is scored by GPT-4 on 90 questions |
| LLaVA-1.5, Liu et al. 2023, [2310.03744](https://arxiv.org/abs/2310.03744) | T: 3.2, 3.4, 5.2, A.1, A.2 | Format request; tiles with overview (7B: GQA 62.9 → 63.8, MM-Vet 31.9 → 35.1); detail beyond the input |
| [LLaVA-NeXT post](https://llava-vl.github.io/blog/2024-01-30-llava-next/), 30 Jan 2024 | S | Grids, 336 base |
| LLaVA-OneVision-1.5, [2509.23661](https://arxiv.org/abs/2509.23661) v3 | S, to 100,000 characters | Successor facts |
| Qwen2-VL, [2409.12191](https://arxiv.org/abs/2409.12191) | S, to 100,000 characters | Own-size input. Table 7: 64 rows 28.85 on InfoVQA, 3,136 rows 77.27, but MMMU 53.33 and 53.44: more rows help where reading is needed. The reader called the table garbled: **recheck before use** |
| Qwen3-VL, [2511.21631](https://arxiv.org/abs/2511.21631) | T: architecture, training stages, 5.3 | Dated facts |
| Qwen3.5 and Qwen3.8-27B cards and settings files ([1](https://huggingface.co/Qwen/Qwen3.5-397B-A17B), [2](https://huggingface.co/Qwen/Qwen3.8-27B)); [Alibaba post](https://www.alibabacloud.com/blog/alibaba-unveils-qwen3-8-27b-and-releases-weights-of-qwen3-8-flagship-model_603463), 17 Aug 2026 | S | Dated facts |
| [GPT-4V system card](https://cdn.openai.com/papers/GPTV_System_Card.pdf), 25 Sept 2023 | T, passages found by search | Limits, words in pictures |
| [GPT-6 Astra system card](https://deploymentsafety.openai.com/gpt-6-astra), [model page](https://developers.openai.com/api/docs/models/gpt-6-astra) | S, to 200,000 of 212,342 characters | Dated facts |
| [OpenAI image guide](https://developers.openai.com/api/docs/guides/images-vision) | S; no date on the page | Tile and patch rules; listed limits (small text, rotation, counting) |
| Gemini 1.0, [2312.11805](https://arxiv.org/abs/2312.11805) | S, to 200,000 characters | "from the beginning", encoding, resolution |
| [Gemini 4 Argon card](https://deepmind.google/models/model-cards/gemini-4-argon/), 13 Oct 2026 | S | Dated facts |
| Gemini [image](https://aistudio.google.com/docs/image-understanding) and [media resolution](https://aistudio.google.com/docs/media-resolution) pages | S; no date | 1,120 default for Gemini 4 and 3. The older 258-per-tile rule is on the image page **without** saying which models it covers; not used in the table |
| MMBench, [2307.06281](https://arxiv.org/abs/2307.06281) | T: 4.3, 5.2, Table 2 | All orders |
| MMStar, [2403.20330](https://arxiv.org/abs/2403.20330) | T | Filtering idea only: kept questions at most 2 of 8 text models solved |
| MMMU-Pro, [2409.02813](https://arxiv.org/abs/2409.02813) | S | Ten options; question inside the picture |
| Gu et al., The Illusion of Readiness in Health AI, [2509.18234](https://arxiv.org/abs/2509.18234) v3, Dec 2025 | S | Picture removed, options moved. The reader noted that text and tables disagree on one point (o4-mini); use the table. Guess level for JAMA to be checked |
| See or Guess, [2606.10400](https://arxiv.org/abs/2606.10400), June 2026 | S, results in an appendix not reached | Counterexample candidate: six open models fell to 1–9% without the picture |
| LRV-Instruction, Liu et al., [2306.14565](https://arxiv.org/abs/2306.14565) | T: section 3, Table 7 | Share of negatives |
| Unsolvable Problem Detection, Miyai et al., [2403.20331](https://arxiv.org/abs/2403.20331) v4 | T: 4.2, D.1–D.3, Table F | Price of tuning. Column headings of Table F were read from extracted text: **check on the page image** |
| MLLMs Know Where to Look, Zhang et al. 2025, [2502.17422](https://arxiv.org/abs/2502.17422) | S | Cropping, Table 1 |
| [OWASP LLM01:2025](https://genai.owasp.org/llmrisk/llm01-prompt-injection/) | S | Instructions in pictures |
| Survey: Yin et al., [2306.13549](https://arxiv.org/abs/2306.13549) | T: section list, section 6 | Canonical coverage check |

**Coverage against the survey.** It treats architecture, pre-training, instruction tuning, alignment tuning, evaluation, extensions, hallucination (existence, attribute, relation), examples in the prompt, chain of thought, and tools. Covered here: instruction tuning, data, evaluation, hallucination. Left out with reason: alignment tuning (RLHF, DPO lessons; one sentence), chain of thought and tools (agent lessons), video and other senses (Optical Flow & Video Understanding, Any-to-Any). Pointing at places with boxes: one sentence, as a way to let an answer be checked.

## 12. Questions for the design reviewer

1. **Overlap with Multimodal Pre-Training section 11.** Is following one letter through three real policies enough of a difference? I think yes, if the 224/336 counts are only recalled.
2. **E2.** Is four trainings right, with two seeds per arm? The alternative is to print LRV's table and train nothing. I prefer the training because of the invented-answer split and the covered objects.
3. **Usual colour.** It is planted. Does "found: which answer appears" still deserve the word, given that .6 invites the usual colour?
4. **E1.** Is a stored-example reader acceptable, or should Tesseract be used, as in OCR? I prefer our own: every step can be shown. Is choosing the blur separately per height fair?
5. **Pilot of 100 steps:** approve, or use the first real run?
6. **Medical figures** in section 7: the clearest data I read, but the reader could take them as advice about medical use. Keep with one sentence, or use only MMBench and MMMU-Pro?
7. **Product table:** 8b as above, or shorter (four systems, one row each)?
8. **Instruction in a picture:** enough as a third of section 8?

## 13. Not read, not run

- Not read: the ends of the long pages marked above; LLaVA-NeXT's code (its row count after removing padding); MMMU-Pro Figure 3; NaturalBench; the Qwen2.5-VL report; the first Qwen-VL paper; Llama documents; Qwen's own launch post for 3.5 (the page gave only its title).
- No source was refused by a site's rules. Several PDFs could not be read by the page reader; its saved copies were read as text. Two were too large and were read as web pages.
- Not opened: a course or textbook beside the survey (the skill asks for a second canonical treatment). To do before writing.
- Early Fusion Multimodality (Llama 4) has no design file yet, so the border follows `nlpcv-terms.md` only.
- Read only by search: the published SFT, Interleaved, OCR, Digital Images, Guardrails and Text-to-Image lessons, and the skill's domain playbook. The skill's workflow, review and adapter files are to be read before the build.
- Run: `pilot.py` (13 s), `pilot2.py` (24 s), both on development seeds, in the scratchpad folder `mllm`. The first gave 78% at 2.8 px with heavy noise when the font is known. A library check stopped at 30 s without output. No training.
- Searches found models up to October 2026. The page may not say "latest".

Later build: port 7375, folder dist-mllm.

# Stage 2: build record

The design above is kept unchanged. Where this part differs, this part is what was done.

## 14. Plan for the final runs (written 24 December 2026, 05:10, before any training and before any score on the test digits or test drawings below)

**What had been seen before.** Letters: the author's two pilots (DejaVu Serif) and the reviewer's trial (STIX Italic, DejaVu Serif, DejaVu Sans Mono Bold). So the general course of the curve was known. The six test fonts below had not been scored. Shelf: no network had been trained by anybody. Only the giveaway check at the end of this section had run.

### E1, letters (`letters.py`)

- Digits 0–9, capitals 11 px high in the page, on 48 × 48 paper, position unknown within ±3 px. Shrunk by 1, 1.5, 2, 2.15, 3, 3.48, 4, 5, 6, 6.96 with Pillow's averaging bicubic. Noise sd 0 or 8 of 255 after shrinking, then rounding.
- Reader: nearest stored example, squared distance. **Stored:** DejaVu (Sans, Sans Bold, Mono, Mono Bold, Serif, Serif Bold). **Developing:** Computer Modern (cmr10, cmb10, cmss10, cmtt10), 300 digits a font, seeds 903–906. **Test:** STIX (regular, bold), Century Gothic (regular, bold), Bookman Old Style (regular, bold), 2,000 digits a font, seeds 20261–20266.
- Blur of the small picture from {0, 0.5, 1, 1.5} px, one per height, the best mean over the four developing fonts and both noise levels; a tie goes to the smaller blur.
- Measures: digits right per font, height and noise. Floors: guessing 10%; ink alone (nearest stored amount of ink). Control below 3.5 px: enlarge the small picture back to 48 × 48 and read that.
- Reading: 90% or more in every font at about 3 px → "still enough in 3 pixels for ten known digits at a known place". Under 90% in some font → name the fonts and say that it depends on the font. Good at 11 px and poor at 3 → "for this reader the detail is gone". Enlarging gains 2 points or more → say so; otherwise "enlarging adds nothing". No sentence about any assistant follows from this.

### E2, the shelf (`shelf.py`, `not_shown.py`)

- Drawings 48 × 48, three different shapes of six in three of four places, equal ink per shape, size ±15%, shift ±2 px, turn ±15°, grey background 90–170, all independent. Colors are drawn for each object alone, so **colors may repeat**.
- **Three conditions, network seeds 0 and 1, six runs:** (a) habit .6, no absent question; (b) habit .6, 32 absent questions added per step; (c) no habit (1/6 for each color), no absent question. The same places, shapes and questions in all three; (a) and (b) also share the present drawings. The seed changes the start and the order, not the drawings.
- Training: 16,000 present questions (data seed 11), 4,000 absent ones for (b) (seed 12, a different set of drawings). 3,000 steps, 128 present questions per step in every condition; the loss is a sum divided by 128, so that the present part weighs the same. Adam 1e-3, 32 bits, processor, **4 threads, set before NumPy and torch load**. Final step used. About 100,000 weights; design changed in one point before any run: the question is laid beside each place of the 6 × 6 map, so that shape and color can meet in one place.
- Rule for a failed fit, fixed now: if run (a) seed 0 is under 90% on the present questions of the **validation** set, all six runs get 6,000 steps, and the page says so.
- Validation, seed 31: 1,000 questions, about 200 absent, from the network's own world. Test: present 2,000 (seed 20262), absent 2,000 (seed 20264), covered = the present drawings with grey stripes over the asked object, blank = the same background without objects.
- **Limit.** (a) and (c): say "not shown" when the largest chance is below τ. (b): say it when the chance of "not shown" is above a limit. Both chosen on the validation questions for the best mean of (right on present) and (withheld on absent), over all values that occur; (b) also without a limit. The whole curve is drawn from the test answers.
- Counts per seed: present right, usual-colored and other apart; absent split into usual color of the asked shape / not usual but visible / neither, beside the shares that a random visible color and "always usual" would give; covered and blank: share "not shown", share usual.
- Floors: always the usual color; guessing 1/6; mean color of the picture (logistic regression).
- Reading: usual color far above its floor in (a) and near 1/6 in (c) → the habit caused the invented answer in this world. The same in both → habit is not the cause. Limit in (a) as good as (b) on both measures → no "not shown" examples were needed here. (b) withholds on covered objects in under half the cases → "learned for one kind of gap only"; over half → "carried over in this world". (b) below (a) on present by more than the two seeds differ → the price. Seeds that disagree are both printed.
- Built in: never "not shown" in (a) and (c); about 60% on present questions without a picture under the habit.

### E3, reading a score

Exact formulas and a simulation of 1,000 questions, 2,000 repeats, seed 5. No model.

### Giveaway check, done before training (3,000 development drawings, seeds 71–76, never used again)

Color of the asked object: background, places, sizes, shifts, turns and order together 16.9 / 16.6% (logistic regression / tree of depth 3); ink 19.3 / 16.9; the question alone 57.4 / 41.4 with the habit and 16.3 / 17.2 without, as meant. Reported, not a gate: mean brightness 28.3, mean color 41.1 (with habit) and 43.7 (without). Absent or present, half each: everything between 44.9 and 49.9%. 95% range for 1,000 answers about ±2.3 and ±3.1 points. One of the nuisance numbers (ink, 19.3) lies 0.3 above that range, among about 12; the ink of the shapes is equal by construction, so it is read as chance.

## 15. Sources read for the build (24 December 2026)

**Text** = read in the text of the document itself. **Page** = web page or HTML paper through a page reader that answers questions with quotes.

| Source | How | Result |
| --- | --- | --- |
| Qwen3-VL report, table 1 and section 4.1 | Text | Table of section 2 on the page. Step 1: connector only, 67B tokens, length 8,192; 2: all, about 1T, 8,192; 3: all, about 1T, 32,768; 4: all, 100B, 262,144. Then about 1,200,000 examples (one third text only), a teacher's text-only answers for the language model, reinforcement learning |
| UPD table F; LRV table 7; MMBench table 2 and 4.3; LLaVA; LLaVA-1.5 A.2 | Text | As used. LRV: all positive .97 / .05, 1:1 .92 / .85, all negative .10 / .98 |
| Gu and others, table 5 | Text | GPT-5 66.29 to 70.86, o4-mini 58.86 to 55.43, 175 questions. The intervals of both pairs overlap widely |
| MMMU-Pro table 1; Zhang and others table 1; LLaVA-OneVision-1.5 (stages 558K, 85M, 22M); LLaVA-NeXT post | Page | Confirmed |
| Bordes and others, 2405.17247 | Text of sections 3.3.4 to 3.6, 4.2.3, 4.3 | The second canonical treatment. It agrees with the page on: ready encoder and language model joined by a trained map, instruction examples much fewer than pretraining, tiles plus the whole picture in LLaVA-NeXT, blind baselines, invented text. It adds training with human preferences (one table row here) and examples in the prompt (left out: a prompt topic) |
| GPT-6.3 Astra system card, 11 December 2026 | Text of the PDF, 111 pages, searched for vision, encoder, architecture, image, visual | Reinforcement learning is named (1.1). No word on the picture encoder. "Harmful image inputs" is a safety test |
| GPT-6.3 Astra launch post, model page, "using" page; GPT-6 Astra launch post, model page, system card to character 205,000 and beyond (its end was cut off twice) | Page | Pictures "directly as tokens", video frames encoded together; no encoder |
| OpenAI guide to pictures | Page | gpt-6-astra and rules as in R7. gpt-6.3-astra is not in its tables; the lesson says so |
| Gemini 4 Argon card | Text of the PDF | Sparse mixture of experts, native text, vision, audio; kinds of training data; no picture encoding |
| Google pages on media resolution and on understanding pictures; announcement of 6 December 2023 | Page | 1,120 / 560 / 70; "pre-trained from the start on different modalities" |
| Qwen3.5 post, Alibaba Cloud copy, 17 February 2026; Qwen3.8-27B card and settings file | Page | "Natively multimodal via early text-vision fusion"; patch 16, merge 2 |
| OWASP LLM01 | Page | Hidden instructions in pictures; privilege control, human approval |

**Dropped because not read in the original or not needed:** Qwen2-VL table 7, See or Guess, Gemini 1.0 report, the GPT-6 Astra card as a source for "not stated" (the newer card was read whole instead).
**Two search summaries** were used only to find pages, never as a source.

## 16. How the ten design-review changes were met

| Change | Done |
| --- | --- |
| R1 | Section 2: whole-path drawing, seven-step table, writer without eyes, several pictures, films, documents, context drawing, one sentence on boxes. Old 5 and 6 are section 5. Goal sentence taken over |
| R2 | Section 4 uses the allowed sentence and names the clean test; our enlarging control plays it in the small |
| R3 | `letters.py` as in section 14 above; one figure, one paragraph of results; the 11-pixel story only in the data note |
| R4 | `not_shown.py`, `score_answers.py` as in section 14; floors, whole curve, both seeds |
| R5 | Section 6: conditions in caption and text, guessing row, prediction called too simple, order picture first, options second |
| R6 | No medical table; one sentence |
| R7 | Four dated rows; setting named; file or photograph; "early fusion" beside "Vision Encoder" |
| R8 | Section 7: rights, approval, then checks |
| R9 | Lab A cuts from the original; Lab B has drawing, limit, network; no chat sketch; practice 2 with full rule; practice 6 gauges |
| R10 | Section 15 above |

## 17. Runs, as they came in

- `letters.py`, once, 24 December 2026, about 06:55 to 07:10, 227 s. Three of six fonts are under 90% at about 3 px, so the second reading of section 14 applies: name the fonts, say that it depends on the font. Century Gothic bold is at 62% even at 11 px: a fault of the reader for that font, said on the page. Ink alone: up to 35% without noise (Bookman, 3.2 px), up to 24% with noise (Century Gothic).
- Run (a), seed 0: 95.6% on the present questions of the validation set, over the 90% fixed beforehand. So all six runs keep 3,000 steps.
- The six shelf trainings: a0 1312 s, a1 344 s, b0 981 s, b1 522 s, c0 711 s, c1 453 s, all 4 threads, each run once, finished 24 December 2026 before 09:41. Validation, present: 95.6, 91.9, 92.4, 94.9, 91.9, 85.8%. Scored once.
- Before that, `score_answers.py` and the page layout had been tried with random stand-in chances kept in the scratch folder. No real answer was seen in that trial, and no stand-in number was ever in the repository's data when a listed page could show it.

### Reading of the outcomes (rules of section 14)

| Question | Result | What the page says |
| --- | --- | --- |
| Which answer is invented for a missing object? | Visible color in 97.6 / 99.0% (a) and 93.3 / 98.4% (c). Usual color 13.7 / 12.1% (a), against 21.4% of drawings where it is visible and 7.9% for a random visible object; where it is not visible 2.2 / 0.7% | **Against expectation.** Not the habit: a neighbor's color. Said openly |
| Empty shelf | Usual 55.0 / 58.3% (a), 35.5 / 14.1% (c, which answer purple in 58 / 75%) | The habit appears when nothing is there |
| Limit as good as training? | Best limit (a): 50.9 right, 86.5 held back; 44.0, 81.4. (b) with limit 88.2, 88.3; 85.5, 91.5 | No. The network is over 90% sure in 60.2 / 59.2% of missing cases |
| Covered objects in (b) | 70.8 / 74.1% held back, no limit; empty shelf 54.9 / 59.6% | Carried over, less for the empty shelf |
| Price on present objects | 92.0 / 94.2 against 94.9 / 93.0. Means differ by 0.9, seeds by 2 | Not decided by these runs; 5.7 / 3.6% good questions refused |

The design's sentence "it answers from habit" is therefore not on the page for missing objects.

### Added after closure round 1 (24 December 2026)

- Looked up after the results, not planned: where a neighbor wears the usual color of the missing shape, (a) names it in 55.5 / 53.8% against 36.7% for a random visible object, (c) in 39.7 / 35.0% against 39.3%. The habit does not make the network answer, but it steers which neighbor is named. This narrows the first row of the table above.
- LLaVA-NeXT's row counts in this file ("at most 2,880") are replaced by the counts of the released code: 2,256, 2,242 and 1,752.
- Read in addition: OpenAI's page on data sent by developers, its usage policies (17 December 2026), Google's terms for the Gemini API (23 March 2026), the Qwen3.8 project page (27B on 14 August 2026), section 5 of the LLaVA-OneVision-1.5 report (reinforcement learning, about 67,000 examples).
