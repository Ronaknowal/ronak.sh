# Text-to-Image Systems Compared: design review record

## Design review (23 December 2026)

Independent design review of `research.md`. **Verdict: CHANGES REQUIRED** (13 items). The core is a good one: a job turned into requirements, one map of the parts, cost per usable picture, and a small fair test. The method would outlive every version number. What needs work is the evidence labelling, one formula used outside its range, four product histories in a row, and a table with no stated rule for who is in it.

**Opened (through a page reader that summarises):** OpenAI's image guide (both parts), deprecations and provenance pages; BFL's pricing, FLUX.2, FLUX 3 Image Klein and open-weights pages; Stability's licence and SD 3.5 pages; Google's price page; Qwen-Image-2.1's README; Ideogram 4's README, press release and licence page; Artificial Analysis's leaderboard and method page; DALL-E 1, DALL-E 2, SDXL, SD3 (first 100,000 characters) and GenEval; LAION's Re-LAION-5B post; US Copyright Office NewsNet 1060; IPKat on the Getty appeal; one blog on the Andersen schedule; DeepLearning.AI's report on the DALL-E 3 paper. Also `pilot.py`, the topic note, and the relevant parts of the published Evaluation Metrics and Latent Diffusion lessons.

**Run (own code):** intervals, sign tests, the cost and tries tables, prompts as units, the power of the 24-prompt test, and cost and tries when prompts differ in difficulty.

**Not checked:** Midjourney's documentation and updates page both answered 403, and I did not go round that. The DALL-E 3 paper is too large for the reader. The Commission's FAQ page I tried returned only menus. The Klein licence text, the Getty judgment, the FTC and Adobe pages, FLUX.1 and FLUX 3 posts, the Nano Banana 3 post, Artificial Analysis's terms and the bias and copying papers were not opened. No image system was used.

### Points decided

1. **Ratings: do not reprint the rows.** Agreed. Drawing 5 is replaced (item 7).
2. **Midjourney: "not confirmed by us", with a link.** Agreed, and this needs a label the design lacks (item 1).
3. **Read at the source, left out, or named as a report.** Applied line by line in item 9.
4. **Lab C: drop it.** It does not teach something new. Evaluation Metrics already gives the rule for repeated votes by one rater, `1 + (v - 1) x rho`. The same rule with "prompt" in place of "rater" predicts the pilot's false alarms: 19.9%, 14.4%, 9.3% and 5.0%, against 21.0%, 15.4%, 10.2% and 5.7% simulated. Keep `prompts_as_units.py`, two of its rows, one sentence and a link.
5. **Labs A and B stay.** Each answers one question.
6. **Topic note of 23 December:** adopting it is right. Text encoder, backbone, training and control must therefore stay visible in the map, not only prices.

### REQUIRED

1. **Use four evidence labels, not three.** "Maker says", "outsider measured", "not stated in the pages we read" and **"not confirmed by us"** (the source could not be opened). Midjourney's cells need the fourth. "NP" there would be wrong on the author's own evidence, since search excerpts point to a public training summary. The same applies to parts of Klein: its post does not name the text encoder and its model card was behind a sign-in, so nobody here knows that it is unpublished. Drawing 2 needs a third fill for this state. Replace "not published" everywhere by wording that names the pages read.
2. **Rewrite section 6 so that it stands without Midjourney facts.** Its idea is how to reason about a system you cannot look into: what a user can still test (section 10), what only the maker can say, and how to write a gap honestly. Midjourney is the named example, with links and "not confirmed by us". Remove from the page the default version, the plans and prices, the revenue rule, "no API", the training summary and the fair-use claim. The SDXL paper's own Midjourney study can appear as "a rival's maker measured", with its prompts (PartiPrompts) and its version, SDXL 0.9.
3. **Teach changes, not product histories.** Steps 3 to 6 are four product sections in a row. Merge 4 and 5 into one section on the open systems, and title each section by its question: "What changes when captions improve?", "What changes when the parts can be opened?", "What can you say about a system you cannot open?". Every number there must answer "so what for the poster, the lantern or the thumbnails?" Sizes that answer nothing move to the dated table or go. **Test before building:** cover every product name and version; each section must still teach something.
4. **Repair the marked shorter route.** It skips steps 4 and 5, where open weights and "the licence belongs to the member, not the family" are taught, and then uses both in the table and in the rights section. It also skips step 8, which answers the first misconception on the author's list. Put the merged open section and step 8 on the route. The DALL-E history can be the deeper part.
5. **State who is in the table and why.** Use a rule such as: the systems in the title, plus the newest one we could read about for each way of getting a picture (hosted only; open for research; open with a revenue limit; open with a paid commercial licence). Say that absence is not a judgement.
   - **Add Ideogram 4.** It is a strong case for Job 1 and its makers publish the parts: 9.3 billion weights, one stream for text and picture tokens, Qwen3-VL-8B as text encoder, a rewriting model that turns the prompt into structured text, released 3 June 2026. The public weights are non-commercial, with a paid licence for commercial use. Its press release says "a commercial license" while its licence page and README say the free public weights are non-commercial. Cite the licence page: this is a real example of why the licence itself must be read.
   - **Name without facts,** unless their own pages are read: MAI-Image-2.7 (Microsoft), Muse Image 2 (Meta), Seedream 5.5 (ByteDance), Grok Imagine Image 2.0, Kling Image 4.0. All stood on the rating site on 23 December 2026.
   - **Qwen:** newer hosted models named Qwen-Image-3.0 are listed there. Write "the newest version whose weights we found", not "the newest". Check this again at build.
6. **Add prompt rewriting to the table and correct its scope.** It is place 1 on the map and has no column. OpenAI's guide describes the automatic revision and `revised_prompt` for the image tool in the Responses API; the part describing the Image API does not say so. Do not state it for all use. Qwen publishes two rewriting models and Ideogram documents its own, so this place can be compared from makers' pages.
7. **Replace drawing 5 and every real rating.** Draw two invented systems with overlapping intervals, labelled as invented. Work the expected share from an invented gap of 80, 61% **if** the scale is the usual 400 points. Then name the site and say what its method page states: a paid panel; blind, random sides; about 2,000 prompts; one picture per prompt; each vote treated as independent; one model fixed at 1000. Say what it does not state: the scale, and what happens to ties. Link it. Do not quote ranks, "top 15" or price-for-rating pairs.
8. **The cost formula: say when it holds.** `(price + checking) / usable share` is right for Job 3, a large batch where any usable picture counts. For Job 1, prompts differ in difficulty and tries run out.
   - Checked example: usable share averaging 40% but varying by prompt (Beta(2, 3)). The formula expects 2.5 tries per usable picture; the true average is 4.0. Four tries succeed on 79% of prompts, not 87%.
   - So use Job 3 for the first worked cost. For Job 1, count cost and success per prompt.
   - Lab B's `1 - (1 - p)^t` needs the same sentence: tries on one prompt must be independent and equally hard.
   - Practice 1 (three matching pictures) must state its assumption, since the three are not independent either.
   - **Fairness:** do not attach invented usable shares to two named products' prices. Call them "a cheap setting" and "a dear setting", with round prices, in the text, Lab A and `usable_cost.py`.
9. **Sources, line by line.**
   - **DALL-E 3 captions:** the 95% may be printed only as a report. DeepLearning.AI's The Batch reports generated captions for 95% of one billion pictures, with the original kept for 5%. The claim that GPT-4 lengthens prompts is not in that report: drop it unless read.
   - **LAION, L7:** can be used now from LAION's own post: report of 19 December 2023, cleaned release of 30 August 2024. One plain sentence. Do not print its component counts, which do not add up to its total.
   - **US Copyright Office, L4:** NewsNet 1060 opens and supports the claim. Read it and cite it.
   - **Getty, L1:** Court of Appeal of England and Wales, [2026] EWCA Civ 1599, 10 December 2026, appeal dismissed. Say "reported by IPKat; we did not read the judgment". Two grounds reported there should shape the sentence: the provisions cover tangible objects only, and model weights are not an "infringing copy". Whether training needs permission was not decided.
   - **Andersen, L2:** Northern District of California; hearing set for 17 February 2027, from a blog post of February 2026. Check it again on the build day or give only the court and the stage. **Disney, L3:** give the court, the stage and the date of the report.
   - **EU, L5:** I could not confirm it from the Commission's page. Open the Regulation or the page again. The marking delay reportedly covers only systems on the market before 2 August 2026.
   - **FTC, L6, and Adobe, L8:** read or leave out. Adobe serves no step, so leaving it out costs nothing.
   - **Klein licence:** "stated in the maker's post; licence text not read". BFL's open-weights page describes another, paid licence without mentioning this one, so do not advise from it.
   - Put "This is not legal advice" at the head of the rights section, not in a footnote.
10. **15 of 22: complete the statement.** The interval is Wilson, 47.3% to 83.6%, and is correct. Add:
    - The share is among decided prompts. Ties are shown beside it. Counting each tie as half gives 16 of 24, 46.7% to 82.0%, the same conclusion.
    - "No preference found" is followed at once by what remains possible: from a slight lean to B up to 84% for A. The test could not show that they are equal.
    - Show how little this size can find. If the true share were 68%, 22 decided prompts would exclude one half in only 41% of tests; 44 in 68%; 88 in 92%. Use this to choose the number of prompts *before* the test.
    - Say who votes. One judge on 24 prompts says something about these prompts and that judge. With several judges, average within each prompt first.
    - Fix before the test which outcome decides. Here it is the exact words, since that is the job; preference is second. Otherwise the reader may choose the outcome that wins.
11. **Prompts and tries.** Write into the test plan: the same number of tries for each system, the picture shown chosen by a rule fixed in advance (the first, not the best), and a refusal, a blocked prompt or a failed call counted as a failure with its own column. State the settings used for each system, and that a hosted system can change between two days of testing.
12. **Same questions for each maker.** Ask the same eight questions in the same order for every row. Bring bias, copying and data sources to all systems equally: the bias study covers DALL-E 2, SD 1.4 and SD 2, and the copying study covers Stable Diffusion, so say that these were tested and others were not tested *there*. Print makers' win claims only as "makers test themselves and win", with no ranking. The market's decisions in step 12 must be choices of requirement and setting ("an open system with a licence that fits"), not of a product.
13. **Name GenEval's limits beside its use.** It has no test of written words, so it says nothing about Job 1. Its 83% agreement with people should stand beside the 88% between people. SD3's gain from 43.27 to 49.78 came with small losses on colours and single objects; do not write that better captions improved everything.

### Overlap

- **Latent Diffusion** already names SDXL's second encoder, its refinement model and larger U-Net, the 860 million weights, and SD3's change to a transformer and rectified flow. Here these get one line each and a link. Channel counts, encoders removed at use, and licences are new.
- **Evaluation Metrics** owns the interval for votes, repeated votes and rater agreement. This lesson applies them.
- **Controllable Generation** and **Image & Video Editing** own references and repairs: one sentence and a link each, as planned.
- **CLIP** and **Synthetic Data** are in this module: check the manifest on the build day.
- Labels and terms are recorded in `nlpcv-terms.md` ("Comparing products").

### Checked and sound

- Wilson 15/22, 30/44, 16/22 and 0/24; the sign tests 0.219 and 0.052; the counts 17 and 21 of 24 fit one-sided results of 1 and 5; all cost figures and the 32.5-second crossing; tries at 40%; the false-alarm table.
- Prices read today: GPT Image 2.6 at 1024 x 1024, $0.025, $0.053 and $0.211 for low, high and max; Nano Banana 3, $0.0336; FLUX 3.1, $0.015 and $0.030, 25% off until 31 December; Klein, $0.009.
- OpenAI's shutdown dates. DALL-E 1 and 2 figures. SDXL 2.6 billion, 17,153 comparisons, 54.9%. SD3's 16 channels and its results without T5 (50, 46, 38%). SD 3.5 sizes and licence limit. Qwen-Image-2.1's parts. GenEval's 553 prompts.
- What a missing mark means: OpenAI's page says a "no signal" result does not prove the picture was not made with its tools.
- No generated picture and no person is shown. This is right and should stay.
- The dated facts in one file, with rows refused when source, date or label is missing, is the right design for a page that will age.

### Suggestions

- Keep `check_facts.py` small: its check of age, source and label is enough.
- Practice 4 should use the four labels, with one item where two labels could be defended.
- Print the reading date once above the table, and "read again before you rely on a price" beside it.
