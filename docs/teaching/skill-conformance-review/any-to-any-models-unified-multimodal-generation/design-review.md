# Any-to-Any Models (Unified Multimodal Generation): design review record

## Design review (24 December 2026)

**Verdict: CHANGES REQUIRED.** The harbour is a very good world for this question, the opening is honest, and the three ways out give the lesson its order. Before any training: the split sets a trap for the network in every test line, the "exact" limit of 50% can be broken through the order of the words, the main idea needs its condition, and three published findings are told differently from their sources.

**Opened by the reviewer.** The author's `world2.py` and `mix.py`; the blocks of `nlpcv-terms.md` on Vision-Language, Multimodal LLMs, Early Fusion, Speech and Voice; the sentences in Early Fusion, Multimodal Tokenization and Video Generation that point here. Through a tool that summarises: Transfusion, MetaMorph and Janus (table 5 each), Chameleon's human evaluation, XTC-Bench v2, VGUBench, AnyGPT, the GPT-4o card, the Gemini Omni 1.2 card. The two surveys I did not open.

**Run by the reviewer** (processor, 1 s; `scratchpad/nlpcv-rev/any/t.py`): the split, another split, all hand numbers. Nothing was trained.

## The author's ten questions

1. **Too much built in?** No, if the limit is taught as arithmetic. The world in which the words carry the level is needed, by training (R4).
2. **Six trainings.** Keep six; drop the specialists.
3. **Direct pairs.** One setting is enough. State that neither the 20% nor the number of notices was varied.
4. **No tuning.** Fair: same network, same data size. Keep the gate on development notices.
5. **E3 in the second arm only.** Yes.
6. **Lab 1.** Accept, with the fallback.
7. **Word.** "Kind", said once with "papers: modality". "Form" stays for one version of a notice.
8. **Route (b) without training.** Enough: drawing, attention grid, published figures, link.
9. **GPT-4o.** Not in the table. One sentence before it, as history: the maker's clearest statement of "same neural network", August 2024.
10. **Timing run.** Approved: 100 steps, seed 91, time and masks only, on the longest arm.

## Recomputed

6.58 and 7.58 bits; 10.1, 20.9, 69.1%; 66.5, 24.5, 9.0%; 95.3, 77.4, 35.9%; 6.7 to 41.7%; 1.4 to 12.8%; 51.6% and 58.8%: all agree.

## REQUIRED

**R1. Change the split.** In the author's split **all 24** test lines have this property: the same gate, state and ships remain outside the test only with the *other* water word. A network that learns this link is wrong on every test notice. The design calls it a side effect; it would sit in every score of E1 to E3.
- Hold out whole triples (gate, state, ships) with both water words and all four levels. Rule: (gate + state + ships) divisible by 4. This gives 12 triples = 24 lines = 48 notices, balanced (3 per gate, 4 per state, 3 per ships). Every pair of values of a test triple still occurs in training. Development: 6 other triples. Training: 30 triples = 120 notices, the same size as before.
- Direct pairs: 8 of the 30 training triples, both water words, every value present: 16 lines, 32 notices. No test or development triple appears in **any** direct pair; assert it in the program.
- **Unit of the interval: the triple** (12), since its notices share their details. Say that 48 test notices are a quarter of a small finished world, so an interval speaks about other triples of this world only. More drawn boards make a notice's score steadier, not the interval narrower. The test cannot grow without shrinking training; 12 is enough for the large effects asked here, and a difference inside the interval is reported as "not settled".

**R2. Close the leak through the words.** The words have 6 orders and 2 state words: 12 ways to say one line. A network that picks the most likely word each time may choose the order by the level, and the horn part may react to the order. Then "through words at most 50%, exact, for any model" is false. Between the two calls, turn the written words into details with the reader and write them again in **one fixed form**. Now both levels give the same input and the limit is exact. Report the raw text too, and, if its score differs, say why.

**R3. State the main idea with its condition.** "What never passes through words cannot be learned from pairs with words" is too strong. Pairs with words fix how boards go with words and how horns go with words. They do not fix how the part that the words leave out goes together. It could still be learned if something else tells: uneven frequencies on both sides, a detail that goes along with the words, a shared code, other training data. Our levels are equally frequent and mixed on purpose, so nothing tells. Wording: **"Pairs with words alone do not say how the parts that words leave out belong together. Something else must."**
- Arithmetic: the 50% through words. Also arithmetic: four of the 24 ways to match levels and lengths fit the words-only data equally well.
- To find: whether an untrained direction answers at all; whether direct pairs carry over to new triples; whether the second output follows the first; what the direct pairs cost the others.
- The told rule needs **two** direct pairs, one low and one high, not one per level: the words-and-horn pairs already say which two lengths are low.

**R4. The null world replaces the specialists.** Same boards, horns, split, network and steps, but four water words (lowest, low, high, highest). Arm: words only, seeds 0 and 1.
- It shows that the detour can reach all four details when the words carry them. Without it, a score of 50% could also be a weak network.
- It asks the direct question again where nothing is missing: if the direct answer still fails, the cause is the untrained direction, not the missing bit.
- It is also the honest picture of a **better chain**: the hand-over format decides what survives. Section 7 uses it so, and says that no two separately trained models were compared.
- Six trainings of 6,000 steps: words only ×2, with direct pairs ×2, null ×2. The specialists' question (more steps per direction, a whole network each, one seed) could not be answered fairly.

**R5. Baselines early.** Directly under the first result table's heading: "A small table that is told the four details solves this world, with two direct pairs. We train networks to see what they pick up without being told." The told rule, guessing by detail, nearest example and linear reader stand in the same table, scored on the same drawn boards.

**R6. Agreement (E3).**
- Print four numbers for each way: both right; agree and both wrong in the same way; disagree; one not readable. Unreadable never counts as agreement.
- Built in: 50% on the level for separate calls if draws are even; and the second arm has *trained* on words, board, horn in one row, so it was shown that the two agree. Found: whether it carries over to new triples.
- "At least a·b" holds only with independent errors; keep that condition beside it.
- Compare agreement on the level alone, among pairs in which everything else is right. That separates it from being right.

**R7. Published findings told more exactly.**
- **Transfusion, table 4.** The design prints 53.7, 51.7, 48.9. It leaves out the row 51.9: the rival's design *without any pictures*. So 1.8 of the 4.8 points come from its changes for stability, and 3.0 from the picture codes; the noise route loses 2.0. Print all four rows.
- **Transfusion, table 5.** 61.3 against 20.3 holds for the plain layer. With the U-Net layers it is 16.8 against 16.7. Give both.
- **AnyGPT.** "Pairs each kind only with text" is true for its first training. Its later set of 108,000 conversations mixes speech, pictures and music, made from written descriptions. Say both; "no measurement of picture to music found" may stay.
- **XTC-Bench.** Its second version (18 December 2026) calls the GPT-5 with GPT-Image-1.5 row a *composed* reference and Gemini 2.5 Flash Image a *native* one. So a chain has the highest value there, .717 against .694, by one program's judgement. Remove "not stated there". Accepted at WACV 2027 according to arXiv.
- **VGUBench.** The averages 84.76, 20.80, 27.85 are carried by "legible" (99.70, 61.81, 60.33). Print correctness: 76.99, 0.17, 11.31. The authors do not see picture quality as the cause; give their view and ours, marked.
- **Chameleon.** Neutral wording: "The paper's text says 60.4%. Its counts, 435 wins, 362 ties, 251 losses of 1,048, give 58.8% by its own rule. We use the counts." Add that three people voted, and that the marks for fulfilled tasks agreed weakly (alpha 0.338). The rivals' pictures came from DALL-E 3 by their own captions.
- **Janus.** FID was slightly *better* with one encoder (7.11 against 8.53): both directions belong in the row. **MetaMorph** fits; other picture data helped much less (97.5 to 84.7).
- **LongCat-Next** leaves the table: losses, half the codes per job.

**R8. Section 2, small completions.** The three ways are complete if (a) names its second order, "filled in from marks" (Dynin-Omni; Discrete & Masked Diffusion), and if a second network inside the product (Qwen3-Omni's speech) is placed on the moving border between (a) and (c). Each of the systems in section 7 gets a letter from section 2, or "not stated". Say once that route (b) avoids the average 3.5 because it draws one answer, and link Rectified Flow for training and Latent Diffusion for the picture side.

**R9. What a learner still expects.** Two short paragraphs, no new section: (1) an answer that goes to and fro (words, picture, words) and why the mark decides each time: section 3; (2) an output that comes back as input ("same board, water one lower") and what must stay the same: end of section 6, link Image Editing. Section 1 does its job of tying the subject together, and without position wording. In its drawing mark picture to sound: no lesson **teaches** it, though Video Generation makes the two together.

**R10. Loss in our own training.** Section 4 speaks of the plain mean over codes; our program gives every example equal weight. Put one line beside drawing 5: "Our runs weigh each example equally, so boards do not take 69% of our loss."

**R11. Named systems.** Four rows: Gemini Omni 1.2 Flash (video with sound is its only stated output; confirmed on the card of 5 November 2026), Qwen3.5-Omni, LongCat-Next, Dynin-Omni. "Not stated" only with the maker's pages listed, launch posts included. No recommendation. Repeat the search for a current single model with words, picture and sound outputs at the build; mine found none by a maker, which proves nothing.

**R12. Read in the original before use.** Every figure of R7 in its table; BAGEL's mix; Qwen3-Omni table 16; CoDi 0.240 and 0.255; Dynin-Omni 7.93, 7.91, 6.97, 6.93; GapEval; AR-Omni's lengths; the ACL survey's sentence on shared benefit; section III-D of the Zhao survey, which is about this very subject. What was only read in part is not called "not stated" but "not found in the part we read".

**R13. Load and practice.** Two sittings as planned. Section 5 defines "share" itself: good. Practice 4 and the section must not share numbers, and with R3 its answer needs the condition "if nothing else tells". Practice 6 needs both-right shares, so R6's four numbers stand in the first-pass route. Practice 7 keeps its deeper mark. Two required prerequisites are right.

## Time

Six runs of 6,000 steps on about 100 codes, 3 layers, 4 threads: 20 to 50 minutes by the author's and my estimate, not measured. Memory is no concern. Each training has a job: two arms carry the finding, two the cure, two the control. If the timing run gives over 10 minutes per run, use the smaller network for all arms.

## Overlap

- **Early Fusion** ends with the sentence this lesson starts from: fits. Its "kinds of question" and Audio Classification's "kind" do not occur here.
- **Multimodal LLMs** and **Vision-Language Models** own reading pictures; invented details stay there. **Speech** owns words and sound; **Voice Cloning** consent. No contradiction found.
- **Text-to-Image** owns products that paint; "follows the prompt" there is "fits the request" here. **Music Generation** owns the order of several streams; ours has one.
- **Multimodal Alignment** owns inputs that disagree; outputs that disagree belong here: written into the terms file.
- Only links change elsewhere: Early Fusion, Video Generation and others drop "(planned)".

## Checked and sound

The invented notices; readers without a double meaning; the null cases of the labs; outcome texts for both directions; strays apart from wrong choices; three checks for agreement and the case that passes all but one; the paragraph on harm; no claim about sound.

## Not checked

Any training or its time; the attention grid; the sources in R12; LongCat-Next, Dynin-Omni, BAGEL and the Qwen reports.
