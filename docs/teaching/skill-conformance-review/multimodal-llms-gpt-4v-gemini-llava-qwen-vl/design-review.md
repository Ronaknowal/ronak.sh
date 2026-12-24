# Multimodal LLMs (GPT-4V, Gemini, LLaVA, Qwen-VL): design review record

## Design review (24 December 2026)

**Verdict: CHANGES REQUIRED.** The questions the design asks are good and mostly new on this site, and its care with labels is exemplary. But the page teaches how to doubt an assistant before it has shown how one is built, which is what the title promises. The letter experiment uses test fonts that are relatives of stored ones, and the cropping study is used as proof of something it does not separate.

**Opened by the reviewer.** Multimodal Pre-Training sections 6 to 13 and Interleaved sections 4 to 6 (published source); my own review of Vision-Language Models; the author's `pilot.py`, `pilot2.py`; extracted texts of LLaVA, LLaVA-1.5, Qwen3-VL, MMBench, LRV-Instruction and UPD at the places used. Through a page reader that summarises: the cropping study (2502.17422), OpenAI's image guide and GPT-6 Astra page, the Gemini 4 Argon card and media-resolution page, the Qwen3.5 card and its launch post, Gu and others, MMMU-Pro. The survey 2306.13549 serves as the canonical treatment through the author's coverage check; I did not read it again.

**Run by the reviewer** (processor; `scratchpad/nlpcv-rev/mllm/blur.py` and short sums): the letter reader with the proposed blur repair on three fonts, 300 digits per cell; page sizes, conversation length, "know or guess". No training.

## The author's eight questions

1. **Overlap.** Different enough, on condition of R1. Following one letter through real policies is new; the 224/336 counts are recalled in half a sentence.
2. **E2.** Keep it, but as six short processor runs (R4). LRV's table cannot show which answer is invented.
3. **"Found".** Not with the planted habit alone. With a second world without the habit it deserves the word (R4).
4. **E1.** Own reader accepted, Tesseract not needed. A separate blur per height is fair if chosen on development fonts and printed. The fonts must change (R3).
5. **Pilot of 100 steps.** Not needed. The first real run gives the timing; its settings are fixed beforehand.
6. **Medical figures.** Drop the table (R6).
7. **Product table.** Shorter: what lasts in the text, four rows of dated facts (R7).
8. **Instruction in a picture.** Enough, and correctly bounded (R8).

**The coordinator's question on prerequisites.** Vision-Language Models: required, published first, because section 1 starts where it ends. Supervised Fine-Tuning: required. Multimodal Pre-Training stays helpful; the page therefore repeats one drawing of the row order.

## Recomputed

- All page sizes, tile counts, the 1,105 tokens, 3,796 rows, 1.6 / 3.2 / 5.1 / 11.1 pixels, 20,680 and 18,980 tokens: agree.
- "Know or guess" 80.2, 67.9 and 15.9: agree. The formula for all four orders is right for independent guesses. All three rows, with their drops, found in MMBench table 2. LRV table 7 agrees.
- LLaVA's 58K + 23K + 77K and the wording "do not ask any question that cannot be answered confidently": agree, including the author's careful correction that absent things *may* be asked about.
- UPD table F, 34B: 84.3 → 78.6 and 53.2 → 63.8 agree. The table also holds a cheaper way: an added instruction in the prompt alone gives 55.2.

## REQUIRED

**R1. Show how it is built, first.** Add a new section 2, "How such an assistant is made", before any failure, and merge the author's section 2 into it.
- One whole-path drawing: picture → encoder → connector → rows among words → language model → answer.
- One training table in order, from Qwen3-VL's report (section 3 and its table 1): connector alone with both sides frozen (about 67 billion tokens), everything together (about 1 trillion), longer inputs with more video and documents (about 1 trillion, then 100 billion), then instruction examples, a teacher's answers in text only, and reinforcement learning. For each row: what is trained, on which data, what it adds. LLaVA's two stages are one sentence and a link.
- Picture conversations as designed: this is where "not shown" is missing.
- One short part on **more than one picture**: several pictures, video as frames, a document as pages. The conversation arithmetic moves here. Use the Gemini table: a video frame has a budget of 70 tokens by default, a picture 1,120. One sentence on boxes as answers.
- The goal sentence becomes: "Follow how a picture assistant is built and trained, then use that to judge whether an answer came from the picture."

To make room, merge sections 5 and 6, and move the product facts to one small table. Eight sections plus practice stay.

**R2. The cropping study does not isolate "present in the pixels but not read".** The crop is enlarged to the model's input size. If it is taken from the original picture, the small text also gets more pixels, so both losses are repaired together. The study does not separate them. Allowed: "Giving the answer's region more of the input raised accuracy from 39.38 to 69.95; this repairs lost pixels and lost reading together." Not allowed: "the published test for the second loss". The clean test is to crop from the **already shrunken** picture and enlarge that. Name it as the test one would need; our reader's "enlarge back to 11 px" control plays that part in the small.

**R3. Repair and shrink E1.**
- **Fonts.** DejaVu Serif and DejaVu Sans Mono Bold are not new to a reader that stores DejaVu Serif Bold, Sans, Sans Bold and Sans Mono. Results differ greatly by font. With noise 8 and no blur I get at 3.2 px: DejaVu Serif 97%, Mono Bold 86%, STIX Italic 79%; at 2.2 px 73%, 52%, 57%. Use whole font families for storing, developing and testing, three separate groups, at least two test families, results per font.
- **The odd result at 11 px was a fault of the reader.** A blur of 0.5 to 1 pixel raises DejaVu Serif from 91% to 100%. The same blur ruins small letters (at 3.2 px, blur 1.0: 43%). So the choice per height is needed. Tell this only in the data note.
- Ink alone stays near 10%: sound, print it.
- **What may be said.** "For ten known digits at a known place, a simple reader still finds enough in 3 pixels of height. So 'too small to see' is not proof that the information is gone." About an assistant only: "It must also keep this when 14 × 14 or 32 × 32 pixels become one row. We did not test one." No sentence of the form "the policy of model X loses the small print". The outcome table's first row must be reworded accordingly.
- One figure and one paragraph; it is worth that place because it corrects a common wrong belief, including the design's own first expectation.

**R4. E2: make the cause visible and the arms equal.**
- **Three conditions, two seeds each, six short runs on the processor:** (a) habit .6, 0% absent questions; (b) habit .6, 20%; (c) **no habit** (every color equally likely for every shape), 0%. If the invented answer is the usual color in (a) and something else in (c), the habit caused it in this world. Without (c) the page can only say "we planted a habit and it came out".
- **Equal practice.** With 3,000 steps of 128, the 0% arm sees each present question 24 times and the 20% arm 19 times. Its loss on present questions would then partly be less practice, not "the price of caution". Use 128 present questions per step in every arm and add 32 absent ones in (b).
- **Say whether colors may repeat** in a drawing. If drawn independently, the usual color of the absent shape is visible by chance in about 22% of the drawings; print this and the share a random visible color would give (8%) beside the split.
- **The limit.** Same rule for both networks, chosen on the same 1,000 validation questions: sound. Show the whole curve (right on present against withheld on absent) and not only the chosen point, because the equal-weight rule is our choice. Report 200 against 4,000 labelled absent questions, as planned.
- Test (B) also for network (b): does it say "not shown" for an empty background?
- Fix and state the number of processor threads. Save by temporary name.
- **Built in:** never "not shown" at 0%; about 60% without a picture under the habit. **Found:** which color is invented and whether (c) differs; whether the limit suffices; covered objects.

**R5. Benchmark section: conditions beside each number.**
- MMBench-dev, 2023–24, some questions with two or three choices, one-pass value computed from the printed drop. Keep "too simple" as the result.
- MMMU-Pro: 64.7, 54.0 and 49.7 are for the questions left after removing those that text models solved. MMMU's ordinary validation score (69.1) belongs to another set; do not mix.
- LRV: yes/no questions written by a language model. UPD: name the kind (answer removed), the size (34B) and the 55.2 for a changed prompt.
- Order: take the picture away first, then move the letters. For the first, a link to Multimodal Dataset Alignment; no second demonstration.
- "Low score without a picture can be refusal" stays as one sentence.

**R6. Medical results.** Remove them from the table. One sentence may stay: "In a 2025 study, moving the options changed two models by +4.6 and −3.4 points, so a fall is not certain", with the source, and without medical advice. The maker's guide itself says its model is not suited to specialised medical pictures.

**R7. Product facts: what lasts, and four dated rows.** One row each for OpenAI, Gemini, LLaVA, Qwen, with "reads / how a picture becomes input / training stages published?" and the date. Corrections:
- **Note 4 is out of date in a way that matters.** For GPT-6 Astra the guide's `auto` setting equals `original`: our page is **not** shrunk (3,848 patches, factor 1.2, 4,618 tokens). Only `high` has the budget of 2,500 (letter about 9 pixels). Practice 2 must name the setting. The lesson to draw: the same model may shrink or not, depending on one setting.
- **GPT-4o** is an older model; label its tile rule "GPT-4o and GPT-4.1, still listed on 24 December 2026".
- **Gemini 1,120** is a maximum set per picture, not a fixed count, and the default setting. For PDF files the page lists the file's own text as an additional input at the named levels: a letter may reach the model as text, whatever the picture loses. Say this in section 3: ask whether a photograph or a file was sent.
- **Gemini 4 Argon** also reads video.
- **Qwen3.5:** the launch post (Alibaba Cloud copy, 17 February 2026) can be read. It says "early text-vision fusion" and does not describe the picture encoder; the card says "with Vision Encoder". Say both and leave the meaning to Early Fusion.
- Each "not stated" row keeps the list of pages searched, launch post included, or is dropped. For GPT-6 Astra the last part of the system card must be read first.

**R8. Instructions in pictures.** As designed: no wording, no hiding method. State the protection in this order: rights and approval of actions first, text checks second, since they miss things. One link to Guardrails and nothing on how such attacks are built. "Infeasible" is the 2023 card's word about text-based search; date it.

**R9. Labs, programs, practice.**
- Lab A: the crop is taken from the original page, and the page says so. Lab B: four controls are too many; choose network and drawing in one list, or fix τ to a slider and drop the shape choice.
- Drop the unrun chat-message sketch: untested code on the page teaches nothing the drawing does not.
- Practice 6: a workshop's pressure gauges instead of a clinic. Practice 2 gives the full rule in the task. A core task may not need section 5's deeper half or section 8.

**R10. Sources to read in the original before use** (seen only through a summarising reader by the author, by me, or both): the Qwen2-VL table 7 (called garbled: drop unless read), MMMU-Pro's 64.7, the Gu table, See or Guess, LLaVA-NeXT's grids and OneVision-1.5, GPT-6 Astra's card, Gemini 1.0, the Qwen3.8 card, the cropping table 1. The second canonical treatment is still to be opened, as the author says.

## Overlap

Ownership now stands in `nlpcv-terms.md`. Vision-Language Models keeps CHAIR, POPE, VQA accuracy and one paragraph on MMStar; this lesson links. Early Fusion receives the open question what "early fusion … with Vision Encoder" means for Qwen3.5. No published lesson has to change.

## Checked and sound

The honest answer on overlap; built in against found; labels and dates; the refusal to rank rows and tokens together; the warning that a drop is no proof of cheating; saved answers in Lab B; no invented assistant answers; the statement that nothing may be called "latest".

## Not checked

Any training or its time; the library size functions; LLaVA-NeXT's rows after removing padding; licences of the fonts; the sources in R10.
