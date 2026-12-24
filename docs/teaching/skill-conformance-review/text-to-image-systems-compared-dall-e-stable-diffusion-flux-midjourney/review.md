# Text-to-Image Systems Compared: review record

## Author record

Revision 1, new lesson, 23 December 2026. Written by the author of the lesson; not an independent review. The answer to each of the 13 required design changes stands at the top of `research.md`.

**Built.** Eleven sections and seven practice tasks with hints and solutions; nine drawings; a table of eight systems and eight questions, fed by one dated file (`facts.json`); two labs (cost of a usable picture, unequal tries); seven programs, six of which have their complete output stored from a fixed command. The seventh, `blind_sheet.py`, stores its output and the two files it wrote.

**Checks run**

- `check_numbers.py`: six programs give their stored output again; every output on the page equals its file; the page's JavaScript equals Python for the interval (all k of n up to 90), the cost and the tries.
- `page-check.cjs`: 390, 768 and 1280 px, each with a 16 px and a real 32 px default font: overlaps, overflow, equations, page errors, all eight table questions.
- Full sweep of both labs at 390 px / 32 px (22,021 and 18,496 states, `page-check-full-sweep.json`): printed numbers and sentences agreed with a second calculation in every state. It found one drawing fault, in 28 states of the cost lab: at 0 seconds a marker touched the "$0" label. The margin was then widened, and the other five sizes were run on the final build, with every state from 0 to 4 seconds and a grid of the rest (`page-check-five-sizes.json`). The full sweep itself was made before that margin change. At 390 px the drawing has the same geometry with both fonts.
- Every drawing and lab was looked at, at 390 and 1280 px with a 16 px font and at 390 px with a 32 px font (`drawings-390.png`, `drawings-1280.png`).
- Empty, missing, null, wrong-type, deeply nested and hostile input to `score_sheet.py`, `check_facts.py` and `blind_sheet.py`: refused with a message.
- Table facts were read twice on 23 December 2026, through a page reader and in the raw page text.
- The shorter route was read alone.

**Limits**

- No image model was run or downloaded. All votes, usable shares and teaching prices are invented and say so.
- Midjourney's documentation refused the reader (403) and was not tried again. Its eight cells say "not confirmed by us".
- "Not stated in the pages we read" covers the page named beside it, no more.
- FLUX 3 Image Klein: licence text and model card were not read. The Getty judgment and the DALL-E 3 paper were not read; both are named as reports.
- The table is a snapshot. FLUX 3.1's 25% discount ends on 31 December 2026.

## Closure (round 1)

24 December 2026. Independent reviewer; no lesson file edited. **Verdict: NOT ACCEPTED.** Six blocking defects, all small text or data edits. Fast build `dist-t2ireview` (24 December, 00:55) is newer than every topic source. Line numbers are in `src/learn/data/topics/text-to-image-systems.jsx` unless a file is named. Sources were opened by this reviewer on 24 December 2026, in the raw page text where possible.

### Blocking

1. **Practice 5 has a wrong answer (lines 294 to 297), and the table cell behind it is too broad (`facts.json`, Ideogram 4.6 Dev, question 7).** The solution says that the client's $40 million puts the designer's poster outside the free licence. The licence says otherwise. Section 2(b) counts a client's revenue when you operate, host, deploy or fine-tune the *model* for that client; an employer's when you use the model on its behalf. Section 2(c) then says that nothing restricts you from generating outputs yourself and supplying them to customers, whatever their revenue, if the customer gets neither the model nor access to it and the model is not run as a deployment dedicated to that customer. A freelancer who makes one poster and hands it over is the case it allows. Fix the cell, for example: "Commercial use below $1 million yearly revenue. An employer's revenue counts, and a client's if you run the model for that client. Selling a client pictures you made is allowed." Then rewrite the task and its solution: the poster order is covered, on those conditions; running or tuning the model for the client is not. Asking for both cases would make a better task. Correct the same statement in `research.md` ("New evidence").
2. **Stable Diffusion 3.5 Large, question 4 (`facts.json`): the answer misleads on the question that decides the lantern job.** "Nothing beyond the text prompt is described on the card", with a hollow square. The maker's launch post, which this table itself cites for question 5, announces ControlNets, and [the maker's post of 26 November 2024](https://stability.ai/news/sd3-5-large-controlnets) releases three for this very model (blur, edges, depth). Fix: "Three control networks from the maker: blur, edges and depth. The card itself describes only the text prompt", label "maker says", with that post as source. The stored output on lines 128 to 133 becomes 34 / 9 / 21 / 0 by a real rerun; the gap drawing follows by itself.
3. **Question 8, "Where does it run?", leaves out hosted services that the makers state (`facts.json`, Qwen-Image-2.1 and Stable Diffusion 3.5 Large).** Both cells say only "Your own graphics card". The Qwen README cited there has a section on official hosted APIs, Pro and Turbo. Stability's launch post names its own API and other hosts. A reader without a graphics card would strike both out. Fix: add "or hosted by the maker; price not read" (or read and date the prices), and cite the Stability post.
4. **Two cells name a source that does not contain the fact (`facts.json`).** GPT Image 2.6, question 6: the two filter levels are in the image generation guide, not in the cited help page on marks. FLUX 3.1 Image, question 4: exact colour codes are in the launch post (`bfl.ai/blog/flux-3-1`); the cited documentation page does not mention them. The lesson asks readers to trust a row because its source is beside it. Fix: change the source or add the second one to the answer, or drop that half of the fact.
5. **Line 249, "the main hearing".** The order sets 17 February 2027 for the motion hearing on class certification and summary judgment. The same order sets the trial for 1 June 2027. Fix: "set the hearing on class certification and summary judgment for 17 February 2027, and the trial for 1 June 2027".
6. **Caption drawing, `T2iFigures.jsx` line 78: the key names a mark that nobody can see.** "dashed: a loss" is hidden behind the two circles in both rows where it applies, at 390, 768 and 1280, with either font (one object 95 to 93.75, colours 71.54 to 68.09). Fix: remove the dashed line and its key entry and mark the loss another way, for example a filled circle in the loss colour, or the word "lower" beside those two row names.

### Minor

- Licence text of Stability: commercial use needs registration with the maker. The cell says only "commercial use included". Add "after registering".
- Line 120: "OpenAI's DALL-E line is now called GPT Image" reads as a new name for the same thing, against section 3. Say "OpenAI has replaced its DALL-E models with GPT Image".
- Line 95: exact (the quoted words are in the release, and the licensing page says what the text reports), but the press release also points readers to the licensing page for its commercial tiers. Say so in a few words.
- Line 248: the cited IPKat post does not give the day of the judgment. 10 December is confirmed by other reports; cite one, or give the citation [2026] EWCA Civ 1599.
- FLUX 3.1 price: write "until 31 December 2026". The cell stands after that date, because it gives the full price first.
- Two CLIP models are named in the table without a link. Link `clip-language-supervised-visual-learning`, without an anchor.
- Practice 4 (b): the lesson defines "not confirmed by us" as a source that did not open. The second accepted answer stretches that. Say so, or widen the definition.
- Cost table at 390 px and 32 px font: as cards, the first label is empty and prints a lone ":". Name the first heading (line 156), for example "Per picture". Headings that end in "?" also print "?:".
- Tries lab: in some states both bars print the same percentage (for example 15% with 7 tries against 25% with 4 tries) while the sentence names a leader. I counted 908 such states of 18,496. Print one decimal, or say "slightly". High values print 100% although failure is possible.
- Section 9 asks for one picture per prompt and never says why not several seeds. One sentence would help: new prompts teach more than new tries on one prompt, but several tries per prompt are the way to estimate the usable share of section 8.
- Decision table, section 11, poster row: "If 60 more prompts are tested" has no reason beside it.
- Section 10, European Union: the text leaves out the lighter duty for evidently artistic work.
- The topic note of 23 December is still marked open (coordinator).

### Checked and sound

- **Table.** All 64 rows read. The 56 with content were compared with their sources: everything not named above matches, including all prices, sizes, steps, encoders and dates. Hollow squares name the page read. No Midjourney cell or sentence states a product fact; its site was not requested. "Outsider reports" is used in the text as settled, always with the source named.
- **Licences read in full or in the clauses that matter:** Ideogram 4.6, Stability Community, Qwen Research. The FLUX Kommunity text for Klein needs a sign-in, as the page says. "This is not legal advice" opens section 10.
- **Law.** Andersen order read as a PDF. Getty, Disney and others, the US Copyright Office, LAION and the Commission's page agree with the text apart from items above. Allegations are not worded as findings; no artist is named beyond the case title.
- **Papers.** DALL-E 1 and 2, SD3 (all twelve caption numbers, 50 / 46 / 38%), SDXL 54.9% of 17,153, GenEval 553 / 83 / 88%, the bias and copying studies, The Batch's 95%, and the rating site's method page all agree.
- **Arithmetic recomputed with own code:** every cost, 32 seconds, 24.8 seconds at 90%, 3.33 tries, 78%, all nine intervals, 0.219, the table of test sizes, 51 / 54 / 61%. All seven programs give their stored output again; bad input is refused.
- **Practice.** All seven solved. Only number 5 is wrong. No answer is given away in the text, labs or outputs.
- **Shorter route** (section 3 skipped) read alone: it holds. The one loose end is that "DALL-E" is introduced only in section 3 but used in section 6; the first minor item's rewording can say that it is OpenAI's earlier line.
- **Overlap** kept: diffusion, scores and control are linked, not taught. All linked lessons are in the manifest and their anchors exist. No product is recommended, no rating is reprinted, invented numbers are labelled where they stand.
- **Ageing:** dates stand beside the table and in the text; the method sections keep their value without it.
- **Page.** 390, 768 and 1280 px, each with 16 and real 32 px default font: no sideways scrolling, no overlap or line through a label, no page error, list numbers visible. Every drawing looked at.
- **Control distance** measured at 390 x 844, 768 x 1024 and 1280 x 900: largest gap 759 px (seconds slider to its drawing, 390 px, 32 px font), under one screen.
- **Hashes:** 27 of 27 match.
- **Lab states.** At 390 px with 32 px font, after the margin change: all 22,021 states of the cost lab and all 18,496 of the tries lab, no overlap, clipping or wrong sentence apart from the equal-percentage minor. Samples of the cost lab, 2,044 states each: 1280/16, 768/32, 390/16, all clean. Sample of the tries lab at 1280/32, 1,606 states: the same single remark.

### Not checked

- The Midjourney site (not requested), the Klein model card and the FLUX Kommunity licence text (sign-in), the DALL-E 3 paper, the Getty judgment itself.
- Questions 2 to 8 of the facts table were measured at every size but looked at as pictures only for question 1; their text was read in full.
- The full site build and the repository's own checks; only this lesson was built. No screen reader was used. Links to other lessons were checked against the manifest and existing anchors, not clicked.

## Corrections

24 December 2026, by the author, after closure round 1. The review above is unchanged. All sources named here were opened again on 24 December, except Midjourney, which was not requested.

**Blocking**

1. **Practice 5.** Sections 2(b) and 2(c) of the Ideogram 4.6 licence read in full. The cell now says that an employer's revenue counts, a client's only if you run the model for that client, and that selling a client pictures you made is allowed. The task asks both cases, and the solution names the conditions of 2(c). `research.md` corrected.
2. **"Not stated" cells.** All 22 searched again on further pages of the same maker. Ten had an answer there, and FLUX 3 Image Klein question 2, "not confirmed", had one on a public page of the maker. The table of old and new answers is in `research.md`; the pages searched for each system are in `data-provenance.md`, which the lesson links. New count, from a real run: 44 maker says, 12 not stated, 8 not confirmed, 0 outsider reports. The gap drawing, the stored output and the paragraph below the drawing follow it. A new paragraph uses this as the example of what a hollow square means.
3. **Hosted by the maker.** Qwen-Image-2.1 Pro $0.04 and Turbo $0.016 in Singapore (Alibaba Cloud price page). Stable Diffusion 3.5 Large: the maker's API summary gives 6.5 credits, $0.065, while its price page lists sound models only; the cell says both. Ideogram hosts 4.6 but says that the hosted version behaves differently. Klein already had its hosted price.
4. **A page for every fact.** A row may now name further pages in `also`; the table shows them, and `check_facts.py` checks them. GPT Image 2.6 question 6 and FLUX 3.1 question 4 now have both pages. The other filled cells were compared with their page once more by printing the words around each fact.
5. **Andersen.** Now in the order's own terms, read again: hearing on class certification and summary judgment 17 February 2027, trial 1 June 2027.
6. **Caption drawing.** Dashed line and its key entry removed. The two losses have a filled circle in the loss colour and the word "lower" beside their names.

**Minor.** Registration with Stability AI; DALL-E as OpenAI's earlier models; the Ideogram 4 release sends readers to the licensing page; Getty's date from the Law Society Gazette of Ireland; "until 31 December 2026"; CLIP linked without an anchor (section 2); practice 4(b) says that its second answer stretches the label; first heading of the cost table is "Quantity"; no colon after a question mark (fixed in this lesson's own `Table` and CSS, no shared file touched); reason for one picture per prompt; reason in the poster row; the lighter duty for evidently artistic work. The tries lab prints one decimal, prints ">99.9%" near certainty, and says "slightly" when both numbers look the same.

**Tests**

- `check_numbers.py`: no problem. `check:content`: passed. No comma text in the changed JSX files.
- `check_facts.py` refuses seven bad forms of `also`.
- Tries lab, all 18,496 states outside the browser, against exact whole-number arithmetic: the leader is always right, 144 true ties, 432 states with equal numbers that now say "slightly", none prints 100.0%.
- Browser, 390 px and 768 px with 32 px font, 390 px and 1280 px with 16 px: no overlap, no line through a label, no sideways scrolling, no page error, all eight table questions fit (`page-check-corrections-1.json`). Tries lab at 390 px with 32 px font: 3,264 states with shares of A of 30, 60 and 90%, no finding. Looked at: caption drawing, gap drawing, tries lab, cost table, table questions 3, 4, 6, 7, 8 and practice 5 (`corrections-1-390.png`, `corrections-1-1280.png`).

**Not checked.** The Getty judgment itself (only the date and result, from reports). The Klein model card and its licence text (sign-in). The Qwen launch blog shows only its title to our reader. The Midjourney site. The cost lab was not swept again, because its code did not change. The remaining 15,232 states of the tries lab were not drawn again in the browser. A sample of the tries lab at the other three sizes ran into its limit of 290 seconds and gave no result; at those sizes the lab was checked in its starting state only. `drawings-390.png` and `drawings-1280.png` show the page before this round. 768 px with 16 px font and 1280 px with 32 px font were not repeated.

## Closure (round 2)

24 December 2026, same reviewer. No lesson file edited. **Verdict: NOT ACCEPTED.** All six defects of round 1 are repaired where they were named. The rule behind the second one, that a hollow square must survive a search of the maker's pages, still fails in two of the twelve cells, and one new cell leaves out the very mark the question asks for. Three cells and the sentences that count them are all that is left. Fresh build `dist-t2ireview` (03:52) is newer than every topic source. Pages were read as raw text on 24 December.

### Blocking (all in `facts.json`, plus the counts in the lesson)

1. **Qwen-Image-2.1, question 6, is not "not stated".** `data-provenance.md` lists the hosted service's text-to-image page among the pages searched. [That page](https://www.alibabacloud.com/help/en/model-studio/text-to-image) says that every prompt passes a content check and is blocked if it fails, and that a visible "AI Generated" mark can be switched on; it is off by default. The [interface reference](https://www.alibabacloud.com/help/en/model-studio/qwen-image-generation-and-editing-api-reference) lists the 2.1 Pro and Turbo versions and the same setting. The cells for Klein and Stable Diffusion 3.5 count such facts about the hosted service as "maker says". Fix: "The hosted versions check every prompt, and can add a visible mark, off by default. For the download, no filter or mark is mentioned.", label "maker says", source the text-to-image page, `also` the README.
2. **Nano Banana 3, question 5, is not "not stated" either.** Question 3 follows the maker's chain of cards (3.6 Flash, 3.5 Flash, 3 Flash, 3 Pro) and reports what the last one says. The same card, on the same page, gives the architecture: a transformer with a sparse mixture of experts, taking in text, pictures and sound. The cards for 3.6, 3.5 and 3 Flash send the reader there for the architecture in the same words as for the data. One rule must hold for both questions. Fix: "Adapted from Gemini 3.6 Flash. The older cards it refers to, down to Gemini 3 Pro, describe a transformer with a mixture of experts. How it draws, its size and its steps are not given.", label "maker says", `also` the Gemini 3 Pro card.
3. **FLUX 3 Image Klein, question 6, leaves out the mark.** The question is what checks and marks the system adds. The cited README, in the same short section as the checks, says that saved pictures carry EXIF tags naming them as AI generated, and `scripts/cli.py` writes them on every picture it saves, with or without the safety switch. The cell mentions only checks, and then a mark for hosted services, so a reader with the "must carry a mark" gate of section 1 concludes that the download adds none. Fix: add "Saved pictures carry a note in the file that says they are AI generated."
4. **Counts that follow from 1 and 2.** `src/learn/data/topics/text-to-image-systems.jsx` lines 129 to 134 (stored output, by a real rerun): 46 maker says, 10 not stated, 8 not confirmed, 0 outsider reports. Line 125: "Seven of the ten hollow squares belong to the three hosted systems." Line 126: "twelve of them could be filled". The gap drawing follows the file. Update `research.md`, `data-provenance.md` and the hashes.

### Minor

- FLUX 3.1 Image, question 6: the API reference already cited for question 1 has a setting for how strictly harmful content is refused. Add it; the cell names only the metadata.
- Line 126 says that a hollow square is a statement about pages. It gives no date. "about the pages we read on 24 December 2026" would say all of it in one place; the date now stands only in the table's caption.
- Line 120 says "on 23 December 2026" and the table says 24 December. Both are true, but one date would be calmer.

### The points asked for

- **The ten changed cells, Klein question 2, hosting and prices.** Each named page opened and compared. GPT Image 2.6 questions 3 and 7, Nano Banana 3 questions 2, 3 and 7, FLUX 3.1 question 7, Stable Diffusion 3.5 questions 4, 6 and 8, Qwen questions 3 and 8, Klein questions 1 and 2, Ideogram question 8: all agree with their pages. Klein question 6 is blocker 3. The Gemini 3 Pro card was read from the PDF's own text.
- **The twelve hollow cells.** All twelve searched on further pages of the maker, among them the system cards of three GPT Image versions, the chain of Gemini cards, the Black Forest Labs interface description, prompting pages and policy, the Ideogram documentation folder, and the Stability safety, image and reference pages. Ten hold: GPT 2 and 5; Nano Banana 1; FLUX 3.1 1, 2, 3 and 5; Klein 3; Stable Diffusion 1; Ideogram 3. Two do not: blockers 1 and 2.
- **Practice 5 and the licence cell** agree with sections 2(b) and 2(c) of the licence text. Each order has one fair answer, the table's limits are stated, and section 10 opens with "This is not legal advice".
- **Counts** from the file by own code: 44 / 12 / 8 / 0 of 64, and each sentence on the page that uses a count is true of the present file.
- **Court cases.** The Law Society Gazette of Ireland gives 10 December for the Getty judgment, IPKat gives both grounds, the Art Newspaper gives the state of the Disney case. Andersen now uses the terms of the order as read in round 1. Nothing is claimed beyond these sources.
- **Opening.** The market paragraph stands in the open page, outside every closed panel, at all sizes tested, and section 1 follows directly from its question.
- **Drawings and tables** looked at at 390/16 and 1280/16: caption drawing (the losses are now plain to see and named), gap drawing, both labs, cost table, cards without stray colons.
- **Regression.** All seven programs give their stored output. 27 of 27 hashes match. No Midjourney statement beyond "could not be opened", no recommended product, no rating reprinted.
- **Tries lab.** 512 states each at 390/16, 768/32 and 1280/16, shares 15, 40, 65 and 90% with an even sum of tries, against own arithmetic: printed chance, leader, ">99.9%" (96 states) and "slightly" (16 states, and only there) all right; no overlap, no page error.
- **Page** at 390/16, 1280/16, 390/32 and 768/32: no sideways scrolling, no overlap, no text under 12 px, no console error. Largest control distance still 759 px, under one screen.

### Not checked

- The Midjourney site, the Klein main model card and licence text, the Getty judgment, the Qwen launch post (only its title opens).
- 1280 px with 32 px font and 768 px with 16 px font were not repeated. The full lab sweeps were not repeated; the cost lab's code is unchanged. No full site build, no screen reader.

## Corrections (round 2)

24 December 2026, author. Every page named in the closure was opened before its cell was written, and each says what the review says.

1. **Qwen-Image-2.1, question 6**: the hosted facts first, then the download. Label "maker says", source the text-to-image page, `also` the interface reference and the README. The page adds that support for the mark depends on the model; the interface reference has the setting and lists 2.1 Pro and Turbo among the models.
2. **Nano Banana 3, question 5**: the chain of cards down to Gemini 3 Pro, a transformer with a mixture of experts; drawing method, size and steps are said to be not given. `also` the Gemini 3 Pro card.
3. **FLUX 3 Image Klein, question 6**: the note in every saved file is added; `also` `scripts/cli.py`.
4. **Counts** from a real rerun of `check_facts.py` and from own code on the file: 46 maker says, 10 not stated, 8 not confirmed, 0 outsider reports. Seven of the ten hollow squares belong to the hosted systems (GPT Image 2.6: 2; Nano Banana 3: 1; FLUX 3.1 Image: 4). 22 less 10 is 12 filled. Changed in the lesson, `research.md` and `check_facts.stdout.txt`; `data-provenance.md` holds no label counts, and its list of pages was extended.

Minor points: FLUX 3.1 Image question 6 names the checks and the strictness setting, with the documentation as source; the paragraph on hollow squares gives the date; section 6 now uses 24 December in text and table. Midjourney keeps 23 December, the day its pages were tried, and so do the court cases in section 10.

**The ten open cells, looked at once more** with the rule "hosted version's page, or older card the maker points to". All ten stay open. Pages opened: system cards 2.6, 2.5 and 2.0 and the 4o addendum; two Google model pages; the FLUX 3.1, FLUX 3 and Klein posts, overview and API reference; Stability API reference, API summary, launch post and the paper on Stable Diffusion 3; Ideogram 4.0 post, technical post, README and safety notes, the 4.6 page and the 4.6 architecture notes. Near misses are named in `research.md`.

Tests: `check_numbers.py` no problems; `check:content` exit 0; page check at 390/16 and 1280/16 without overlap, sideways scroll or console error (`page-check-corrections-2.json`); questions 5 and 6, the gap drawing, the output and the changed paragraphs looked at in both sizes (`corrections-2-390.png`, `corrections-2-1280.png`).

Not checked: 32 px font and 768 px, the lab sweeps (no lab code changed), a full site build, a screen reader. Not opened: Midjourney's site, the Klein main model card and licence text.

## Closure (round 3)

24 December 2026, same reviewer, changed places only. No lesson file edited. **Verdict: ACCEPT.** No blocking defect is left. Fresh build `dist-t2ireview` (05:46) is newer than every topic source.

### Checked

- **Four changed cells, each against its pages, opened again.**
  - Qwen-Image-2.1, question 6: exact enough as it stands. The interface reference names 2.1 Pro and Turbo as valid models and gives the mark setting, default off, with no limit to certain models; where a setting is limited (the negative prompt), the same page says so. The text-to-image page says that all prompts are checked and blocked if they fail.
  - Nano Banana 3, question 5: the chain of cards ends at Gemini 3 Pro, whose card names a transformer with a mixture of experts. The cell says that this comes from older cards and what is still not given.
  - FLUX 3 Image Klein, question 6: the README and `scripts/cli.py` agree; the function behind it writes "AI generated" and the model's name into the file, whatever the safety switch says.
  - FLUX 3.1 Image, question 6: the documentation has a strictness setting and a status for input or output that failed the check.
- **Counts** by own code: 46 / 10 / 8 / 0 of 64. Seven of the ten hollow squares are in the three hosted rows; 22 less 10 is twelve. Lines 125, 126 and 129 to 134, the stored output (rerun, identical) and the gap drawing (compared square by square) agree with the file.
- **Near misses: right to leave out.** The 2025 addendum is about an older model that the 2.6 card does not name as its base. No page says that FLUX 3.1 Image is built on FLUX 3. A status name without an explanation is no answer about rewriting. The Ideogram 4.0 pages describe captions and filters, not sources.
- **Dates.** 56 rows read on 24 December, the eight Midjourney rows on 23 December, and each of those says so. Line 126 now gives the date.
- **Hashes:** 27 of 27 match.
- **Page** at 390/16, 390/32 and 1280/16: no sideways scrolling, no overlap, no console error. Questions 5 and 6, the gap drawing and the three changed paragraphs looked at in all three. The Midjourney row is the eighth row for all eight questions at 390/16 and 1280/16, whole and not covered. (One of my own element pictures at 1280 cut it off; a picture of the real window shows it complete.)

### Minor, optional

- FLUX 3.1 Image, question 1: the documentation lists a status called "Reasoning" without explaining it. The Nano Banana 3 cell mentions its "thinking" step, so one clause here would treat both alike.

### Not checked

- 768 px, 1280 px with 32 px font, the lab sweeps, a full site build, a screen reader. Midjourney's site, the Klein main model card and its licence text were not opened. The topic note of 23 December is the coordinator's to close.
