# Text-to-Image Systems Compared: research record

## Design review, resolved (23 December 2026)

This section is current. **Where it differs from the design text below, this section wins**; the older text is kept as the record of what was reviewed.

| Item | Resolution |
| --- | --- |
| 1 labels | Four labels: maker says; outsider reports (a named source that is not the maker measured or reported it); not stated in the pages we read; not confirmed by us. "Not published" is not used. The gap drawing has a third fill |
| 2 closed systems | Section 5 is a method for any closed system. Midjourney is the example, with links and no product facts. Every Midjourney cell is "not confirmed by us" |
| 3 changes, not histories | Section 3: what changes when captions improve. Section 4: what changes when the parts can be opened (Stable Diffusion, Flux, Ideogram together). Section 5: what can you say about a system you cannot open. Sizes only in the table |
| 4 shorter route | Everything except section 3, which is marked deeper. Terms used later are explained outside section 3 |
| 5 who is in the table | Rule on the page. **Ideogram 4.6 Dev replaces Ideogram 4** in the table, see "New evidence". Ideogram 4 stays as the example of a press release and a licence page that disagree. Five other names without facts |
| 6 rewriting | Question 1 for every system. OpenAI's statement is limited to the Responses API |
| 7 ratings | No rows from the rating site. Two invented systems; 61% only "if" the scale is 400 points |
| 8 cost | "Cheap setting" $0.02, "dear setting" $0.20, pay $18 an hour. Batch formula first (Job 3), then two kinds of prompt, 60% and 20%, where the batch sum gives 2.5 tries and the average prompt needs 3.33; four tries succeed on 78%, not 87% |
| 9 sources | See the next table |
| 10 the vote | Ties shown; ties as halves; what remains possible; chance of detecting a 68% share by size; one judge or several; deciding outcome fixed first |
| 11 test plan | Same tries, first picture shown, refusals and failed calls are failures with their own column, settings and date written down |
| 12 same questions | Eight questions, numbered as on the map, for every maker. Decisions name requirements and settings, never a product |
| 13 GenEval | No test of written words; 83% beside 88%; gains and losses by task drawn |
| Lab C | Dropped. `prompts_as_units.py` kept with two rows and a link |

### Sources, as used

| Claim | Decision | How read on 23 December 2026 |
| --- | --- | --- |
| Table facts | Used | First through the page reader, then again in the raw page text with a small script that prints the words around each number. All agreed, except those listed under "New evidence" |
| DALL-E 3, 95% written captions | Named as a report | The Batch, 1 November 2023, raw page. The GPT-4 claim is dropped |
| LAION | Used, one sentence | LAION's post of 30 August 2024, raw page. The day of the Stanford report is given only as December 2023, as there |
| US Copyright Office | Used | NewsNet 1060, raw page |
| Getty | "Reported by IPKat; we did not read the judgment" | Raw page |
| Andersen | **Used from the court order itself** | Order of 2 February 2026, document 409, case 23-cv-00201-WHO, Northern District of California: hearing moved from 4 November 2026 to 17 February 2027. No later order found by search |
| Disney, Universal v Midjourney | Court, stage, date of report | The Art Newspaper, 9 July 2026, raw page, says "US district court in California". The complaint's docket code (cacd) is the Central District. No ruling found by search |
| EU Article 50 | Used | The Commission's FAQ opened, last update 24 July 2026: applies from 2 August 2026; marking for systems already on the market from 2 December 2026 |
| FTC, Adobe | Left out | FTC pages answered 404 to the reader; Adobe serves no step |
| Midjourney | "Not confirmed by us" | Not requested again |
| Klein licence | "Stated in the maker's post; licence text not read" | Raw page |

### New evidence that changes a review item

- **Ideogram.** The review asked for Ideogram 4. Its makers have since released **Ideogram 4.6 Dev** (model page and model card opened; leaderboard on the card dated 9 December 2026). Same 9.3 billion weights and Qwen3-VL-8B text encoder, 12 sampling steps, rewriting on by default. The licence is different: commercial use is allowed below US$1 million yearly revenue, and an employer's revenue counts too; a client's counts only if the model is operated, hosted, deployed or tuned for that client (section 2(b)). Section 2(c) allows supplying pictures you made to customers of any revenue, if they get neither the model nor access to it and it is no deployment dedicated to them. *(Corrected 24 December 2026: this line said that a client's revenue always counts.)* Under the review's own rule, "the newest one we could read about", the table must hold this one.
- **The review's rule** had a class "open with a paid commercial licence". Ideogram 4 fits it (self-serve licence from $300 a month), but it is no longer the maker's newest. The page explains the class in section 4.
- **BFL and FLUX 3.1 weights.** The post says companies can license "FLUX weights" and run on their own infrastructure; it does not say which version. The page says so.
- **Klein and rewriting.** The post says the API version has "prompt upsampling". Recorded under question 1.

### Second search for "not stated" answers (24 December 2026, after closure round 1)

Every open cell was searched again on the maker's own pages. The pages searched for each system are listed in `public/learn-code/text-to-image-systems/data-provenance.md`. A cell counts as "maker says" when the page answers at least a part of the question. An answer may now name further pages in `also`. Count at that time: 44 maker says, 12 not stated, 8 not confirmed by us (before: 33, 22, 9).

| Cell | Before | Now | Page that states it |
| --- | --- | --- | --- |
| GPT Image 2.6, 3 | not stated | public, partner and user data | system card, 4 November 2026 |
| GPT Image 2.6, 7 | not stated | customer owns the output | services agreement |
| Nano Banana 3, 2 | not stated | one model takes in text and pictures; no separate encoder named | model card |
| Nano Banana 3, 3 | not stated | kinds of data | model card, which refers to 3.6 Flash, 3.5 Flash, 3 Flash and 3 Pro; the last one states it |
| Nano Banana 3, 7 | not stated | Google claims no ownership | Gemini API terms |
| FLUX 3.1 Image, 7 | not stated | output is the user's, commercial use included | developer terms, output section |
| FLUX 3 Image Klein, 2 | not confirmed | Qwen3-VL-4B | public model-file page for ComfyUI |
| FLUX 3 Image Klein, 6 | not stated | checks in the code, off by default | code README |
| Stable Diffusion 3.5 Large, 4 | not stated | blur, edge and depth control | ControlNets post, 26 November 2024 |
| Stable Diffusion 3.5 Large, 6 | not stated | hosted filters, C2PA being introduced | safety page |
| Qwen-Image-2.1, 3 | not stated | data of Qwen-Image-2.0, by kind | reports 2612.18943 and 2605.10730 |

**After closure round 2 (24 December 2026)** the count is 46 maker says, 10 not stated, 8 not confirmed by us. Rule used for every open cell: is the answer on the page of a hosted version, or on an older card that the maker points to?

| Cell | Before | Now | Page that states it |
| --- | --- | --- | --- |
| Qwen-Image-2.1, 6 | not stated | hosted versions check every prompt; visible mark, off by default | Alibaba Cloud text-to-image page and interface reference |
| Nano Banana 3, 5 | not stated | transformer with a mixture of experts; drawing method, size and steps still not given | Gemini 3 Pro card, reached through the cards for 3.6, 3.5 and 3 Flash |
| FLUX 3 Image Klein, 6 | mark left out | note in the saved file | code README and scripts/cli.py |
| FLUX 3.1 Image, 6 | setting left out | checks with a strictness setting | documentation and API reference |

Still not stated: GPT Image 2.6 questions 2 and 5; Nano Banana 3 question 1; FLUX 3.1 Image questions 1, 2, 3 and 5; FLUX 3 Image Klein question 3; Stable Diffusion 3.5 Large question 1; Ideogram 4.6 Dev question 3.

Near misses, looked at and not used: the addendum of March 2025 on 4o image generation describes an older model, and the GPT Image 2.6 card does not refer to it. FLUX 3 pages name a method, but no page says that FLUX 3.1 Image is built on FLUX 3. The documentation of FLUX 3.1 Image lists a status called "Reasoning" without saying what is done to the prompt. The Ideogram 4.0 post and code describe captions and filters, not sources.

Hosted by the maker: Stable Diffusion 3.5 Large, 6.5 credits of $0.01 (API summary at platform.stability.ai/llms.txt; the price page lists sound models only, so the two pages of the maker disagree and the cell says so). Qwen-Image-2.1 Pro $0.04 and Turbo $0.016 a picture in Singapore (Alibaba Cloud price page). Ideogram hosts 4.6 and says in its README that the hosted version behaves differently from the open code.

### Checked again by own code (`scratchpad/t2i/pilot2.py`)

Chance that an interval excludes one half when the true share is 68%: 41% with 22 decided prompts, 68% with 44, 92% with 88 (exact binomial sums). 16 of 24: 46.7% to 82.0%.

### Built sections

1 job to requirements; 2 the map; 3 captions (deeper); 4 parts that can be opened; 5 a system you cannot open; 6 the table; 7 published scores; 8 cost; 9 a fair test; 10 rights, consent and bias; 11 the decision; 12 practice. Shorter route: all but 3 and the "deeper" practice. Test of item 3, with every product name covered: sections 1, 2, 5, 8, 9 and 11 keep all of their teaching, 4 keeps what opening the parts allows and the four licence kinds, 7 keeps the questions to ask of a score, 10 loses its cases only. Section 6 is the dated part and is meant to go stale.

### Topic note

The note of 23 December 2026 ("Scope after the overlap review") is **adopted**: the systems are compared by text encoder, picture maker, training and control from what each maker states; latent diffusion is linked and not taught. The note file itself was left unchanged for the coordinator to close.

### Rejected or changed on the way

- `blind_sheet.py` first drew each side by a coin flip. With 6 prompts one seed put a system on the left once, so sides are now balanced and then shuffled.
- Two later filings in Andersen (documents 431 and 448, February and March 2026) were opened: a third amended complaint and an answer, no new hearing date. Midjourney's answer was opened only for its title page and was not used as a source about its product.

---

# Design as reviewed

Topic id `text-to-image-systems-compared-dall-e-stable-diffusion-flux-midjourney`, short name `t2i`, position 37.
New lesson, stage 1 (design). Author record, not an independent review. All sources read 23 December 2026.
**No image model was run or downloaded, and the page says so.** No training. No generated picture and no picture of a person is shown.

## Blueprint (drafted here; the catalogue has none)

- **Title.** Kept. The four names are what readers search for. The text says early that the field is wider and that "DALL-E" is now a retired name.
- **Summary.** Choose an image system for a real job: follow one prompt through the parts where systems differ, separate what makers publish from what they do not, and run a small fair test.
- **Prerequisite** (exact catalogue title): "Latent Diffusion & Stable Diffusion". Helpful: "Evaluation Metrics for Generative Models (FID, IS, CLIP Score)", "Hypothesis Testing & Confidence Intervals". Nothing to add to the catalogue.
- **Outcomes.** The learner can:
  1. Turn a job into pass/fail requirements before looking at any system.
  2. Place a system's published facts on one map, and write "not published" for the rest.
  3. Explain what changed between DALL-E versions, along the Stable Diffusion line, and in Flux.
  4. Say what a rating or preference share supports, and what it leaves out.
  5. Compute the cost of one usable picture.
  6. Plan, blind, score and report a small test, with an interval worked by hand.
  7. Check licence, consent, likeness, provenance and bias before using a picture.
- **Misconceptions.** "The best-ranked model is the best for my job"; "DALL-E 3 is DALL-E 2 with more data"; "open weights means free for business"; "a cheap picture is a cheap result"; "more votes always mean more evidence"; "no mark found means a person made it"; "the prompt I typed is the prompt the model read".

## Scope and overlap

Topic note of 2026-12-23 ("Scope after the overlap review"): **adopted**. Text encoder, backbone, training and control are compared using published facts; latent diffusion is linked, not taught. To be marked resolved at build.

| Idea | Already taught (published) | Here |
| --- | --- | --- |
| Two stages, cross-attention, SD v1 anatomy, SDXL and SD3 in a paragraph, small text lost by the decoder | Latent Diffusion, sections 2, 3, 7, 8, 9 | Linked. Here: how the numbers and licences changed along the line |
| Guidance | Classifier-free Guidance, 3 and 5 | One sentence |
| MMDiT | Diffusion Transformers, 10 | Linked; one sentence |
| Straight paths, reflow | Rectified Flow, 1 and 6 | Linked |
| Fewer steps | Consistency Models, 2 and 11 | Linked; "turbo", "schnell", "klein" named as products |
| Maps, reference pictures | Controllable Generation, 1, 7, 11 | Linked |
| Edits, FLUX.1 Kontext | Image & Video Editing, 8 and 10 | Linked |
| Picture tokens, reranking | Autoregressive Image Models, 8 | Linked for DALL-E 1 |
| Preference tuning, reward hacking | Diffusion Alignment, 7 to 9 | One sentence |
| FID, CLIP score, vote interval, votes repeated **by one rater**, rater agreement | Evaluation Metrics, 7 and 9 | Linked. New here: repeated votes **on one prompt**, unequal tries, failures, silent version changes, cost |
| Wilson interval | Hypothesis Testing, 7 | Formula recalled, one case worked, no derivation |
| CLIP | its own lesson (planned: not in the manifest) | One sentence |

Edge cases with neighbours: early fusion, any-to-any models and synthetic training data are named only.
"Follows the prompt" is used for agreement with the words. "Faithful" is not used for pictures (terms file).

## Running example

A small market needs: **Job 1**, a poster that must read exactly `NIGHT MARKET / SAT 14 JUNE / 6 PM`; **Job 2**, one lantern shown in three settings; **Job 3**, 400 rough thumbnails. Job 1 is followed through the map, the cost sum and the test. Jobs 2 and 3 return whenever the answer changes. All results of the market's test are **invented numbers, labelled so** at first use; every fact about a product is real, sourced and dated.

## Concept ladder

| Step | Needs | Adds | Question that leads on |
| --- | --- | --- | --- |
| 1. Three jobs, not one "best" | nothing | Requirements that can fail: exact words, same object, volume, privacy, who may use it, deadline | Where in a system is each requirement met or lost? |
| 2. One map from prompt to picture | latent diffusion | Eight places: rewriting; text encoder; picture code; backbone; data and captions; steps; control; checks and marks. Around it: licence, price, where it runs. Job 1 traced | Has any maker changed these parts and told us? |
| 3. DALL-E: one name, different methods | step 2 | 2021 picture tokens, best of 512; 2022 image embedding, then decoder and upsamplers; 2023 better captions; 2025 picture making inside GPT-4o; names retired 2026 | What if the parts can be opened? |
| 4. Stable Diffusion: same recipe, new parts, new licences | steps 2, 3 | 860M to 2.6B to 8.1B weights; one, two, three text encoders; 4 to 16 latent channels; U-Net to transformer; what removing T5 costs; licence history | Who built the other open line? |
| 5. Flux: one family, several contracts | step 4 | FLUX.1, .2, 3, 3.1; open and hosted members; distilled members; licence belongs to the member, not the family | And a maker that opens nothing? |
| 6. Midjourney, and how to write "not published" | step 2 | What is documented (default V9, no API, plans, a public training summary) against what is not. Three evidence labels: maker says, outsider measured, not published | What does the whole field look like today? |
| 7. The dated table | 2 to 6 | Current systems beside the four names; how to check a row; what goes stale first | A table has no quality column. Can a published score fill it? |
| 8. What a published score shows | step 7 | Rating to expected share; overlapping intervals; settings, prompt set, who ran it, who is absent; benchmark drift | The score is about other people's prompts. What about my job? |
| 9. What one usable picture costs | steps 1, 8 | cost = (price + checking time) / usable share; crossing point | Where does the usable share come from? |
| 10. A small fair test | step 9 | Freeze prompts; equal tries; blind and shuffled; one vote per prompt; count failures; interval by hand; report | It wins my test. May I use it? |
| 11. Rights, people, marks and bias | all | Licence against copyright; consent and likeness; disputes by date; marks and what silence means; bias check | |
| 12. The market decides; practice; ending | all | Decision for each job, with a date to look again | |

**First pass:** 1, 2, 3, 6, 7, 9, 10, 11. **Deeper:** 4's T5 result, 8's benchmark drift, 10's prompts as units.

## Drawings (all original; recomposed at narrow widths, labels at least 12 px)

1. **The map (foundational).** Job 1 travels through drawn objects: typed line; longer rewritten line; word pieces; number columns; noisy grid becoming a clean grid; a drawn poster; a checkpoint; a mark. The eight places are numbered, and the same numbers are used everywhere below. Labelled "drawn by hand, not generated".
2. **Black boxes.** The map repeated small for SD 3.5, FLUX 3 Image Klein, GPT Image 2.6 and Midjourney V9. Filled = published; outlined = "not published". Same layout, so only the filling differs.
3. **DALL-E, three pipelines on one row pattern.** 2021: 256 text places followed by a 32 x 32 tile grid, 512 candidates, one kept. 2022: caption to one image vector to 64, 256, 1,024 px squares drawn to scale. 2023: the same picture with a short web caption beside a long written one, 95 to 5 as a bar.
4. **The Stable Diffusion line to scale.** Bars for 0.86, 2.6 and 8.1 billion weights; stacks of 4 and 16 latent channels; one, two and three encoders; licence strip under each.
5. **Rating plot.** Real ratings with 95% intervals for eight rows, price beside each.
6. **One prompt sheet (anatomy of a test).** Prompt rows, coin flips for sides, hidden names, failure ticks.
7. **15 of 22 on a line from 0 to 1**, with the interval and the 50% mark.
8. **Two ways a mark can be missing.** Metadata cut off by a screenshot; a watermark weakened by heavy changes; a picture that never had one. All three end at "nothing found".

## Labs (exact arithmetic in the page; no model runs)

| Lab | Question | Model | Controls | Checks to make |
| --- | --- | --- | --- | --- |
| A. Cost (step 9) | When does the dearer picture become the cheaper result? | (price + seconds x pay / 3600) / usable share, for two systems | Usable share of each; seconds to check one picture | Null: both prices and shares equal, checking has no effect on the order. Share never 0. Prices are two named rows of the table, dated |
| B. Tries (step 10) | Can the weaker system win by getting more tries? | Chance of at least one usable picture: 1 - (1 - p)^t | Usable share of A and B; tries of A and B | Null: equal shares and equal tries give equal bars. Sweep the four controls together. Links back to DALL-E 1's 512 candidates |
| C. Prompts as units (deeper, step 10) | Do more judges replace more prompts? | Saved table from `prompts_as_units.py` | How much prompts differ; judges per prompt | Null: prompts all alike, about 5%. Must not repeat the Evaluation Metrics votes lab, which varies raters |

A rating lab was considered and dropped: drawing 5 and one worked line are enough.

## Pilot results (`scratchpad/t2i/pilot.py`, standard library, seconds)

- **Worked interval.** 24 prompts, A 15, B 7, tie 2. Share of decided prompts 15/22 = 68.2%; Wilson 95% 47.3% to 83.6%. By hand: a = 1.1746, centre 0.6548, margin 0.1816. Includes 50%, so "no preference found". The same share from 30 of 44 gives 53.4% to 80.0%.
- **Failures on the same sheet.** Exact words right: A 17 of 24, B 21 of 24. Prompts where only one was right: A 1, B 5. Exact two-sided sign test 0.219, so no difference found there either, although the lean is the other way. This is the teaching point: preference leans to A, the job's own requirement leans to B, and 24 prompts settle neither.
- **16 of 22 is avoided:** Wilson excludes 50% (51.9%) while the exact sign test gives 0.052.
- **Zero failures in 24** still allows a failure rate up to 13.8% (Wilson).
- **Cost.** $0.015 at 40% usable against $0.21072 at 80% usable, checking paid at $20 an hour. Without checking: $0.038 against $0.263. With 20 seconds: $0.315 against $0.402. With 60 seconds: $0.871 against $0.680. Crossing at 32.5 seconds: 2(0.015 + x) = 0.21072 + x, x = $0.18072. The usable shares are invented; the prices are real.
- **Tries.** A share of 40% gives 40%, 64%, 87% and 98% with 1, 2, 4 and 8 tries. At four tries it passes an 80% system that got one.
- **Prompts as units.** No true preference, 24 prompts, 5 votes each, 20,000 repeats. False alarms when all 120 votes are counted as independent: 21.0%, 15.4%, 10.2%, 5.7% as prompts go from very different to alike (Beta(a, a) with a = 1, 2, 5, 1000). Averaging per prompt first, then a t interval: 5.1 to 5.4%.
- **Rating to share.** 1265 against 1185 is a gap of 80, or 61.3% expected wins **if** the usual 400-point scale is used. The site's method page does not state its scale, so the page must carry that "if".

## Programmes (Python standard library; each under 10 seconds; no network)

| File | Shows | Data |
| --- | --- | --- |
| `usable_cost.py` | Cost per usable picture and the crossing point | Two dated prices; invented shares |
| `blind_sheet.py` | Freezes prompts with a hash, shuffles sides with a seed, keeps the key in a second file | Author-written prompts |
| `score_sheet.py` | Reads the votes, refuses bad input, prints decided votes, ties, failures, Wilson interval, paired failures | Author-written invented votes, labelled in the file |
| `prompts_as_units.py` | The false-alarm table and lab C's saved values | Simulated |
| `check_facts.py` | Reads `facts.csv`; refuses a row without source, date or evidence label; lists rows older than 90 days | This lesson's table |

Scoring and fact checking must be fed empty, missing, wrong-type and hostile input. `score_sheet.py` cannot detect a judge who guessed the system, and the page says so. A library line (SciPy `proportion_ci(method="wilson")`) checks the hand interval; run it before printing.

## Practice (answers are written at build, and kept out of the text, labs and programme output)

1. Job 2 needs three matching pictures at once: cost of a complete set. Core.
2. Find the faults in a vendor's "9 of 12 people preferred ours". Core.
3. An interval and a sentence for a different sheet, including ties. Core.
4. Sort eight statements into maker says, outsider measured, not published. Core.
5. A firm with a given turnover, client work and private drafts: which contracts allow it? Several right answers; give the criteria. Core.
6. Write a test plan for the lantern, frozen before any picture is made. Deeper.

Lab A can reach any single-picture cost, so practice 1 asks for a set, which it cannot show. Leak check against all lab states at build.

## Real data, canonical check, ownership

- **Real data.** Real: prices, licences, dates, ratings with intervals, study counts (17,153 comparisons; 658 of 685). Invented and labelled: the market, its usable shares and its 24-prompt votes. Reason: running a real test would need a model, which is ruled out. The learner runs the real one.
- **Canonical check.** No textbook treatment of this comparison was found or relied on. The anchors are the makers' own papers (DALL-E 1 and 2, SDXL, SD3), GenEval for prompt checks, and the rating site's method page. Two ideas those anchors stress are kept: attribute binding, and unequal tries.
- **Scratch and library routes.** Wilson interval and sign test by hand and in plain Python; SciPy as the ordinary tool. No image API call is printed, because it could not be run here.

| Part | Owner |
| --- | --- |
| Lesson text | `src/learn/data/topics/text-to-image-systems.jsx` (proposed name) |
| Drawings and labs | A lesson-only folder under `src/learn/components/lesson-labs/`; shared parts used unchanged |
| Programmes, `facts.csv`, invented votes | This lesson's own example folder, following the published lessons' layout |
| Dated facts | `facts.csv` alone. The table, drawing 5 and lab A read from it, so a price is changed in one place |
| Manifest entry, ledger, handoffs | Coordinator |

## Terms and symbols introduced

job, requirement; prompt rewriting; picture code (the latent or token grid); maker says / outsider measured / not published; usable share p; tries t; checking time; prompt sheet, key; decided vote, tie; provenance mark (metadata, watermark); model alias (a name that can point to a new version). p here is a usable share, t a number of tries; neither is used otherwise in this lesson. q share of votes, n decided votes, z = 1.96, as in Evaluation Metrics. Sampling steps are always written "sampling steps".

## Opening bridge and ending

Opening: the market has three jobs and one evening, and every system's own page says it is excellent. Ending links by name: Latent Diffusion (the shared method), Evaluation Metrics (scores), Controllable Generation (when words are not enough), Image & Video Editing (repairing one failed word), Diffusion Alignment (tuning to votes), Synthetic Data (planned; pictures as training data).
Links other lessons should gain: Latent Diffusion section 9, Evaluation Metrics section 9 and Diffusion Alignment section 10, each to this lesson.

## The dated table (draft, read 23 December 2026)

"NP" = not published in the pages read. Price is for one picture of about 1024 x 1024 before any input charge.

| System | Reached by | Price | Weights and licence | Text side | Picture side | Mark |
| --- | --- | --- | --- | --- | --- | --- |
| GPT Image 2.6 (OpenAI) | API, ChatGPT | $0.025 low, $0.053 high, $0.211 max [O1] | Closed | NP | NP | C2PA and SynthID [O2] |
| Nano Banana 3 (Google) | API, Gemini | $0.0336 at 1K [G1] | Closed | NP | NP | SynthID and C2PA [G2] |
| FLUX 3.1 Image (BFL) | API | $0.015 fast, $0.030 quality; 25% off until 31 Dec [B1] | API; the pages read do not say whether its weights can be licensed [B2] | NP | NP for this version; family described as flow matching [B3] | Metadata on hosted services, stated Feb 2026 [B4] |
| FLUX 3 Image Klein (BFL) | Download, API | $0.009 at 1K by API [B1] | Open weights; free commercial use under $5M yearly revenue [B5] | NP | 5.6B weights; base and distilled versions [B5] | NP; anyone running the weights controls what is added (our reasoning, not a source) |
| Stable Diffusion 3.5 Large (Stability AI) | Download, API | Own machine | Open weights; free under $1M yearly revenue [S1] | Two CLIPs and T5-XXL [S2] | 8.1B transformer, 16 latent channels [S3, S4] | NP; anyone running the weights controls what is added (our reasoning, not a source) |
| Qwen-Image-2.1 (Alibaba) | Download | Own machine | Open weights, research licence only [Q1] | Qwen3-VL 8B [Q1] | 7B transformer, 64 channels at 16x [Q1] | NP |
| Midjourney V9 | Website, Discord; no API | From $10 a month [M3] | Closed | NP | NP | NP |

Order of going stale: price and default version first, then licence, then method. DALL-E 2 and 3 left the API on 12 May 2026; gpt-image-1 on 23 October; gpt-image-1.5 and the alias `chatgpt-image-latest` on 1 December 2026; gpt-image-2 leaves on 10 February 2027 [O3].

## Claim ledger

**How it was read.** *Opened* = page read through a page-reading tool, which summarises, so exact wording must be checked again before any quotation. *Excerpt* = only the search tool's extract was seen; the page itself was not opened.

| Id | Claim used | Source | Read |
| --- | --- | --- | --- |
| O1 | GPT Image 2.6 prices; text, consistency and layout limits; the calling model revises the prompt and returns `revised_prompt` | developers.openai.com/api/docs/guides/image-generation.md | Opened, two parts |
| O2 | C2PA and SynthID on images; metadata lost by a screenshot | help.openai.com/en/articles/8912793 | Opened |
| O3 | Shutdown dates | developers.openai.com/api/docs/deprecations.md; dall-e-3.md | Opened |
| O4 | Images 2.0 card, 21 April 2026: three check layers; 658 of 685 violating pictures caught on prompts written to break the rules; no method described | deploymentsafety.openai.com chatgpt-images-2-0.pdf | Read in full |
| O5 | 4o picture making is embedded in GPT-4o, unlike DALL-E, March 2025. The page does **not** say "autoregressive", so the lesson will not | openai.com gpt-4o-image-generation-system-card-addendum | Opened (web page, not the PDF) |
| D1 | DALL-E: 1,024 tokens, 8,192 values, up to 256 text tokens, 12B, 250M pairs, best of 512 | arXiv 2102.12092 (ar5iv) | Opened |
| D2 | DALL-E 2: caption to CLIP image vector to picture; 64, 256, 1,024; worse than GLIDE at binding attributes; weak spelling | arXiv 2204.06125 (ar5iv) | Opened |
| D3 | DALL-E 3: trained on descriptive written captions; the paper does not cover training or implementation details | cdn.openai.com/papers/dall-e-3.pdf | **Excerpt** (file too large for the tool) |
| D4 | 95% written by a captioner, 5% original; GPT-4 lengthens prompts | Two secondary summaries of D3 | Secondary. Confirm in the paper or drop the figure |
| S0 | SD v1-4: LAION-2B (en) and subsets, CLIP ViT-L/14, cannot render legible text, English and Western skew, OpenRAIL-M | huggingface.co/CompVis/stable-diffusion-v1-4 | Opened |
| S1 | Community licence, $1M; user owns outputs as between the parties | stability.ai/license | Opened |
| S2 | SD 3.5 Large encoders; training data described only as "wide variety" | huggingface.co/stabilityai/stable-diffusion-3.5-large | Opened |
| S3 | 8.1B; Turbo 4 steps; released 22 October (2024); SD3 Medium fell short | stability.ai/news-updates/introducing-stable-diffusion-3-5 | Opened |
| S4 | SD3: 16 channels; 50/50 captions, GenEval 43.27 to 49.78; without T5, win rate 50% looks, 46% prompt, 38% lettering | arXiv 2403.03206 (ar5iv) | Opened, first 100,000 characters |
| S5 | SDXL: 2.6B against 860M; two encoders; own study against Midjourney v5.1, 17,153 comparisons, 54.9%; argues closed models cannot be checked | arXiv 2307.01952 (ar5iv); licence OpenRAIL++-M from its model card | Opened |
| F1 | FLUX.1, 1 August 2024: about 12B; pro closed, dev non-commercial, schnell Apache 2.0; claims to beat Midjourney v6.0, DALL-E 3 and SD3-Ultra, no numbers on the page | bfl.ai/announcements/24-08-01-bfl | Opened |
| F2 | FLUX.2, 25 November 2025: 24B vision-language model feeding a rectified-flow transformer; dev 32B | bfl.ai/blog/flux-2 | Opened |
| F3 | dev licence v2.0: outputs may be used commercially, the model may not; filter or review duty; one clause seems to pull the other way | bfl.ai/legal/non-commercial-license-terms | Opened. Describe, do not interpret |
| B1 | Prices | bfl.ai/pricing | Opened |
| B2 | FLUX 3.1 Image, 3 December 2026, two modes | bfl.ai/blog/flux-3-1; bfl.ai/llms.txt | Opened |
| B3 | FLUX 3, 23 July 2026: one flow-matching model for images, video and sound; size and text encoder not given | bfl.ai/blog/flux-3 | Opened |
| B4 | Metadata on hosted services; filtering; outside red-team test | bfl.ai/blog/capable-open-and-safe-combating-ai-misuse, 24 February 2026 | Opened |
| B5 | Klein, 15 October 2026 | bfl.ai/blog/flux-3-image-klein. Licence text itself not found (guess at its address gave 404); model card needs sign-in | Opened (blog only) |
| G1, G2 | Prices; marks; 8 December 2026; no method given | aistudio.google.com/docs/pricing; blog.google nano-banana-3 | Opened |
| Q1 | Released 20 September 2026; Qwen Research License; encoder, sizes | github QwenLM/Qwen-Image-2.1 README | Opened. "The first Qwen-Image was Apache 2.0" is an excerpt only |
| M1 | V9 default since 9 December 2026; Thinking option; longer prompts; seeds do not fix a style | docs.midjourney.com Version, Seeds | **Excerpt**; the site refused the reading tool (403) |
| M2 | Public summary for V9: over one billion images; LAION named; crawling since 2023; some licensed data; user prompts used; data as late as July 2026. A second page (AB2013) claims fair use | docs.midjourney.com Public Summary V9, AB2013 | **Excerpt** |
| M3 | No API and no automation; Pro or Mega needed over $1M yearly revenue; $10, $30, $60, $120 a month; private mode only on Pro and Mega | docs.midjourney.com guidelines, plans; midjourney.com/pricing | **Excerpt** |
| A1 | Ratings, intervals, prices for the top 15; Midjourney and SD 3.5 not on the page | artificialanalysis.ai/image/leaderboard/text-to-image | Opened; undated live page |
| A2 | Paid panel, blind, random sides, about 2,000 prompts, refreshed monthly, one picture per prompt, each vote treated as independent; public votes not counted | artificialanalysis.ai/image/methodology | Opened |
| A3 | The site sells private benchmarking and says providers cannot pay for results | Its pricing page and an interview | **Excerpt** |
| E1 | GenEval: 553 prompts, 4 pictures, 83% agreement with people | arXiv 2310.11513 (ar5iv) | Opened |
| E2 | GenEval has drifted from people's judgement, by up to 17.7% | arXiv 2512.16853 abstract | Opened |
| E3 | Private testing of many variants biased a public (text) leaderboard | arXiv 2504.20879 abstract | Opened |
| L1 | Getty v Stability AI, [2026] EWCA Civ 1599, 10 December 2026: appeal dismissed; weights are not an infringing copy; training itself was not decided | Law Society of Ireland Gazette; IPKat, 11 December 2026 | Opened, both secondary. The judgment was not found |
| L2 | Andersen v Stability AI, Midjourney and others: summary judgment hearing moved to 17 February 2027 | chatgptiseatingtheworld.com, 3 February 2026 | Opened, secondary |
| L3 | Disney, Universal and Warner Bros. v Midjourney: evidence stage in July 2026 | The Art Newspaper, 9 July 2026 | Opened. No later ruling found |
| L4 | US Copyright Office, 29 January 2025: prompts alone do not make the user the author, with current tools | copyright.gov NewsNet 1060 and Part 2 | **Excerpt**; copyright.gov/ai opened for the date |
| L5 | EU AI Act Article 50 applies from 2 August 2026; marking by older systems from 2 December 2026; deepfakes must be disclosed | digital-strategy.ec.europa.eu FAQ, updated 24 July 2026 | Opened |
| L6 | US Take It Down Act enforced from 19 May 2026; removal within 48 hours of a valid request | ftc.gov press release, May 2026 | **Excerpt** |
| L7 | LAION-5B: links to abuse material reported December 2023; cleaned version August 2024 | laion.ai/blog/relaion-5b and press | **Excerpt** |
| L8 | Firefly trained on licensed and public-domain work; indemnity only under some paid offers | adobe.com pages | **Excerpt** |
| P1 | Bias: DALL-E 2, SD 1.4 and SD 2 all under-represent marginalised identities | arXiv 2303.11408 abstract | Opened. Old systems: say so, and test your own |
| P2 | Stable Diffusion can copy training pictures | arXiv 2212.03860 abstract | Opened. No rate given, so none is printed |

**Ratings used in drawing 5** (A1): GPT Image 2.6 Sunburst (max) 1265, 1252 to 1278, $210.72 per 1,000; GPT Image 2.6 Flare (max) 1228, 1217 to 1239, $210.72; Nano Banana 3 1213, 1200 to 1226, $33.60; MAI-Image-2.7 1206, 1194 to 1218, $34.82; FLUX 3.1 Fast 1185, 1173 to 1197, $15; Muse Image 2 1185, 1170 to 1200, $10; FLUX 3.1 Quality 1182, 1170 to 1194, $30; Nano Banana 2.1 1170, 1159 to 1181, $33.60. The two FLUX modes cost 1 to 2 and cannot be told apart here.

## Contradictions found, and what the lesson will say

- **Settings.** The rating site says it uses each API's defaults, but its rows are labelled "(max)". The page states both and does not guess.
- **Makers test themselves and win.** SDXL, SD3, FLUX.1 and Klein each lead in their maker's own comparison. SDXL's interval is tiny because it has 17,153 comparisons, which says nothing about how prompts and rivals were chosen.
- **Midjourney publishes more than the brief supposed:** a training summary exists. So "publishes little about its method", never "publishes nothing".
- **DALL-E's story ends in a rename.** GPT Image is not called "DALL-E 4".
- **Open is not a one-way street.** Qwen-Image-2.1 is limited to research; Klein, unlike FLUX.1 dev, allows small firms commercial use.
- **Roundup pages** by sellers (one is ByteDance's own) were used to find names only. Seedream and Ideogram are named as further options without facts, unless their own pages are read at build.

## Rules for the page

- State law as dated events with a source, never as advice. No prediction of a case.
- Name no living artist's style as an example, and no real person.
- Re-read every price, version, rating and case on the build day, and print that date once above the table.
- Quote under 15 words, once at most; otherwise paraphrase.

## Open points for the design reviewer

1. **Midjourney rows rest on excerpts**, because its documentation refused the reading tool and I did not work round that. A person should open Version, Public Summary V9, Community Guidelines and Pricing in a browser. If nobody can, the page says "as shown in search results on 23 December 2026" or drops the row's details.
2. The DALL-E 3 paper needs one direct reading (95/5, prompt lengthening).
3. The Klein licence text and the Court of Appeal judgment were not read, only reports of them.
4. May the page reprint eight rating rows with credit? Site terms were not read. Fallback: three rows in prose.
5. Is lab C worth keeping beside the Evaluation Metrics votes lab? I think so, marked deeper: judges who repeat and prompts that repeat are different faults.
