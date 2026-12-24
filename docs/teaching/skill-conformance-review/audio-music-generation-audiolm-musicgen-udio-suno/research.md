# Audio/Music Generation (AudioLM, MusicGen, Udio, Suno): research and design record

Stage 1 (design), 23–24 December 2026. Nothing is built or trained. Scratch folder: `C:/Users/ronak/AppData/Local/Temp/claude/ac4861d101058b57/701e4fc4-ad79-4ae0-8fb2-6895880c08a5/scratchpad/music/` (`src/` papers and their text, `design/check.py` the exact counts in sections 5 and 6).

## 1. Blueprint and scope

The plan holds only the title. No topic note and no approved blueprint exist, so this is the author's draft. **Title kept**: it names two published methods and two services, and the lesson covers all four, the services only as far as their makers' pages allow.

**Goal in one sentence.** The reader can explain what a music generator knows at the moment it chooses each piece of sound, and from that predict where a piece will fail to hold together, what steering can and cannot fix, and what a score or a claim about such a system shows.

**Question that carries the lesson.** A generated tune can obey every small rule and still never come back to its opening. What must the system see, or have written down, for the opening to return?

**Reader.** Plays no instrument; may not hear. Every task is possible from numbers, drawings and text. Notes are written as step numbers 0–7 with letter names beside them.

**By the end the reader can:** (1) count steps for several token streams in three orders; (2) say what each token could see, and which dependence an order breaks; (3) trace a coarse-to-fine system and its limited views; (4) separate a local score from a form score; (5) work out when a sliding window loses the opening; (6) say what a melody condition keeps and drops; (7) contrast filling in a whole length at once with writing it in order; (8) design a copy check with a floor; (9) keep model licence, service terms, copyright and likeness apart, with dates.

| Topic | Owner | Here |
| --- | --- | --- |
| Codec, codebook, left over, bit rate, codec delay, spectrogram to sound, MOS/MUSHRA | Audio Synthesis (§6, §8) | one recalling sentence and links |
| Semantic and acoustic tokens; one row of numbers from a grid; order by time or by level | Multimodal Tokenization (§8 and its lab) | linked. It only *names* delayed streams. Offset, what each step may know, and the broken-pair error are taught **here** |
| Next-token training | Causal Language Modeling | linked |
| Temperature, top-k, top-p | Decoding Strategies | linked; settings are only quoted |
| Diffusion in a compressed space; cross-attention; guidance | Latent Diffusion; Classifier-Free Guidance | linked; here only what changes when the canvas is a length of sound |
| Error growth over successive clips | Video Generation §8 | linked; here the sliding window and the lost opening |
| Fréchet distance, sample-size bias, copy check for images, asking people | Evaluation Metrics for Generative Models (§3, 4, 6, 9) | linked; here the audio versions in one paragraph, and a copy check for note sequences |
| Chroma, beats, chords, key | Music Information Retrieval (§6) | linked; chroma used as a condition |
| Two works in a recording (composition, recording) | Source Separation; repeated here in one line | linked |
| Evidence labels, fair test of services, marking, prompt authorship | Text-to-Image Systems Compared (§5, 8–10) | labels reused word for word |
| Copied voices, consent for a voice | Voice Cloning (planned, being designed) | one sentence, no anchor |
| One model for many kinds of data | Any-to-Any Models (planned) | not covered |

**Prerequisites (exact titles).** Audio Synthesis Fundamentals (Vocoders, WaveNet, Neural Audio Codecs); Multimodal Tokenization (Visual, Audio, Video); Causal Language Modeling (Next-Token Prediction); Latent Diffusion & Stable Diffusion; Classifier-Free Guidance (CFG).
Helpful, not required: Evaluation Metrics for Generative Models (FID, IS, CLIP Score); Music Information Retrieval (Beat Tracking, Chord Recognition, Genre); Decoding Strategies (Greedy, Beam, Top-k, Top-p, Temperature); Video Generation Architectures & Training; Text-to-Image Systems Compared (DALL-E, Stable Diffusion, Flux, Midjourney).

**Out of scope, one line each:** lyrics and singing, live accompaniment, mixing, sheet-music models as a field, sound effects.

## 2. Reading order

Nine sections. **(D)** marks parts the short route skips.

| # | Section | Main idea | Needs | Leads on to |
| --- | --- | --- | --- | --- |
| 1 | Every note fits. Where did the opening go? | A piece has neighbours (does this note fit the last?) and a form (does the opening return?). A tune can pass one and fail the other. | nothing | What does the system actually write? |
| 2 | Four rows of tokens, one order | A codec gives several tokens for each code frame. A model that writes in sequence must choose an order: one after another, side by side, or offset. The order fixes the number of steps. | codec tokens, next-token prediction | What is lost when tokens are written in the same step? |
| 3 | What each token can see | Tokens written together are drawn without seeing each other. Side by side breaks links inside a code frame. An offset repairs these and moves the blind spot elsewhere; only one-after-another has none. Lab 1; published comparison. | 2 | Even a perfect order sees only seconds. |
| 4 | Write a plan, then the detail | A short, slow row of tokens covers the whole piece; detail is written afterwards from a narrow view plus the plan. AudioLM's three stages. The plan can return only what it wrote down. | 2, semantic tokens | Does a plan do the work of a long memory? |
| 5 | Does the opening return? | Our tunes: short memory, long memory, plan first. Two scores that can disagree. Then why long pieces drift or loop. Lab 2. | 1, 4 | Can we tell it what to play? |
| 6 | Steer with words, steer with a melody | Text names a kind of music; a melody condition gives a value for every moment. Reducing it to the strongest pitch class leaves room for something new. Following more is not the same as better. | cross-attention, guidance, chroma | Must sound be written in order at all? |
| 7 | Fill in the whole length at once | Diffusion on a compressed sound sees the full canvas at each pass, so no opening slides out of view. Price: a chosen canvas length, and training on that length. **(D)** editing a middle part. | latent diffusion | Which piece is better, and is it new? |
| 8 | Judge the piece, then look for copies | Listeners, a set distance, a text match and a form score answer different questions. A copy check states match, search set and floor first. Lab 3. | 5 | What may be done with one? |
| 9 | Named systems and permission, 24 December 2026 | A dated table with evidence labels. Four separate questions: may I use the model, what do the terms allow, who owns the result, whose work or voice is in it. | all | practice |

**First-pass route:** 1, 2, 3 (without the third world), 4, 5, 8 (copy check), 9 (four questions). All words used there are defined there.

**Opening bridge** (plain `<Prose>`). "A codec turns a second of sound into a few hundred numbers and back. Something has to choose the numbers." Links to Audio Synthesis §6 and Multimodal Tokenization §8.
**Ending links.** Text-to-Image Systems Compared; Video Generation; Voice Cloning (without anchor; status rechecked at build). No position language.

**Misconceptions met on the page.** "It joins pieces of existing songs" (3, 8: how it writes, and that copying is a measurable question, not ruled out); "a long memory is always needed" (4, 5); "offset gives the exact answer" (3); "a lower distance means people like it more" (8); "no exact match, so nothing was copied" (8); "I paid, so I own the copyright" (9); "a licensed model means every use is cleared" (9).

## 3. Words and symbols (proposed for nlpcv-terms.md)

`f_s`, `T`, `N_q`, `K_q`, code frame, codebook, row, codec delay as fixed there.

| Word | Meaning at first use |
| --- | --- |
| stream | all the tokens of one row over time; `N_q` streams |
| step | one run of the model, which may write one or several tokens |
| side by side | all tokens of a code frame in one step (papers: parallel) |
| one after another | one token per step (papers: flattened) |
| offset | stream k starts k−1 steps later (papers: delay pattern). Said once: this is an order of writing, not a delay in the sound, and not the codec delay |
| broken pair | two linked tokens that disagree |
| plan | a short sequence covering the whole piece, written first |
| memory | how many earlier notes the model is given |
| phrase; form | eight notes here; the order of phrases, such as A A B A |
| rule score; return score | the two scores of section 5 |
| floor | what the score gives when nothing was learned or copied |
| window | defined only here for a view that slides over time; not the spectrogram window |

No new letters except `M` (memory in notes). Hues: charcoal, amber, blue, magenta, with shape or label as second cue; no green.

## 4. Drawings (basic objects)

1. **Two tunes as note strips** (§1): 32 cells in four phrases, height = step number. Both obey the neighbour rules; one returns, one does not. Null case: a tune that breaks a neighbour rule but returns.
2. **Token grid** (§2): four rows, eight code frames, then the same tokens in three orders with step numbers. Empty corner cells of the offset are drawn and counted.
3. **What this token can see** (§3): one cell marked; seen, not seen and written-at-the-same-time cells differ by fill and pattern.
4. **Three stages** (§4): token counts per second as bar lengths, and the reach of each stage as brackets on one time line.
5. **A window sliding over a piece** (§5): opening falls out of view.
6. **What the melody condition keeps** (§6): notes, then one pitch class per time step; two octaves collapse into one row.
7. **Row against canvas** (§7): order of filling.
8. **Same check, three groups** (§8): dots per tune with the floor as a line.
9. **Four questions, four documents** (§9).

Fixture check: numbers in every drawing come from the same JSON as the text.

## 5. Two streams: exact counts, no training

Two streams of tokens 0/1, `C` (first) and `F` (second), each fair. Three worlds: (1) `F_t` equals `C_t` nine times in ten; (2) `C_t` equals `F_{t−1}` nine times in ten; (3) both. For each order we use the *best possible* predictor, so every error comes from the order, not from learning. Computed exactly (`design/check.py`); broken pairs:

| World | Link | True | Side by side | Offset by one | One after another |
| --- | --- | --- | --- | --- | --- |
| 1 | same code frame | 0.100 | 0.500 | 0.100 | 0.100 |
| 2 | previous F to C | 0.100 | 0.100 | 0.500 | 0.100 |
| 3 | same code frame | 0.100 | 0.244 | 0.100 | 0.100 |
| 3 | previous F to C | 0.100 | 0.100 | 0.244 | 0.100 |

World 3 is one step from a correct past; the build repeats it over whole sequences, where errors might add up, and prints both. **Built in:** the links, their strength, and that a perfect predictor is available. **What it shows:** an offset does not remove the assumption, it moves it. World 2 is our counterexample; we do not claim real codec tokens behave so. A codec's later rows describe what earlier rows left over, which is a reason to expect the world-1 link to matter, and MusicGen's comparison is the evidence.

Steps for `T` code frames and `N_q` streams: side by side `T`; offset `T + N_q − 1`; one after another `T N_q`. At 50 code frames per second, four streams, 30 seconds: 1,500; 1,503; 6,000. (The paper prints 1,500 for its delay pattern; we explain the three extra.)

## 6. Tunes with a known form: experiment 1

### The tunes (made by `make_tunes.py`)
Steps 0–7 are the scale notes C4 to C5. Phrase = 8 equal notes; form A A B A = 32 notes. Inside a phrase: no move larger than two steps; after a move of two, the next move is one step back the other way. A starts on 0, 2 or 4 and ends on 0. B starts on 4–7 and ends on 4. All phrases are drawn evenly from the complete list: **1,540 A phrases, 4,593 B phrases, none shared** (counted).

A phrases are split before anything else: 1,140 train, 200 development, 200 test. No test opening occurs in training. Training set: 3,000 tunes once each, plus 30 tunes 20 times each (600 rows; used in section 7). The 30 repeated openings, and 30 set aside for comparison, each occur with one B only.

### Task and scores (fixed now)
Given phrase 1 (8 notes), write 24 more, sampling at temperature 1, one continuation for each of 200 test openings; fixed seeds.
- **Rule score:** share of moves inside phrases 2–4 that obey both neighbour rules.
- **Return score:** share of places 1–7 of phrase 4 equal to phrase 1. Place 8 is left out: it is always 0. Also reported for the five places not in the plan (2, 3, 4, 6, 7).
- **Contrast:** the same share for phrase 3 against phrase 1, so that "repeat everything" is not rewarded.
- Repeat of phrase 2 is reported, not used for ranking.
Intervals: bootstrap over the 200 openings; per training seed as well as pooled.

**Exact reference values** (uniform phrases): two unrelated A phrases agree on 0.281 of places 1–7, and on 0.270 of the unplanned five; A against B 0.065. Two A phrases sharing the notes at places 1 and 5 agree on **0.354** of the unplanned five. So a perfect plan-first model of this kind has a ceiling near 0.35 there and 1.0 on the two planned places. This is **built in** and printed beside the result.

### Arms

| Arm | Sees when writing a note | Choice on development data |
| --- | --- | --- |
| Copy the opening | writes phrase 1 four times | none |
| Told the form | phrase 1, 1, table for B, 1 | uses the table below |
| Note table | last 1, 2 or 3 notes; with or without place in the phrase and phrase number | the best of six tables; add-a-count 0.1 or 1 |
| Short memory | last 8 notes, and the place 1–32 | setting and stopping step |
| Long memory | all earlier notes, and the place | the same |
| Plan first | the 8 plan notes (places 1 and 5 of each phrase), last 8 notes, and the place | the same |

The plan arm writes its own plan, with the plan so far in view; the two plan notes of phrase 1 come from the given opening. All networks: two transformer blocks, processor only. **Settings, two per arm:** width 32 with learning rate 3e-3, or width 64 with 1e-3; AdamW, 512 predicted notes per step for every arm, 4,000 steps, development loss every 250 steps, best checkpoint kept. Seeds: 0 for the choice, 1 for a repeat of the chosen setting.

**Trap avoided:** with two blocks, a mask of 8 notes lets information travel 16 back. Short memory is therefore given a cut input of exactly 8 notes, one prediction per input, and a test changes note 9 back and requires an unchanged answer.

**Nine trainings** (3 arms × 2 settings, + 3 repeats). Estimated, not measured: 1–3 minutes each on the processor, about 20 minutes together, through `heavy.sh`. Every generated tune is saved.

### Built in, and what could be found
- Built in: at phrase 4 the last 8 notes are exactly B, which is drawn independently of A. The short arm *cannot* return the opening beyond the floor. It *can* repeat phrase 2. The page says so before the table; that row checks the program, not a discovery.
- Found: whether the long arm learns to copy from 16 or 24 notes back in this budget; whether the plan arm uses its plan; whether either loses on neighbour rules; how the table compares.

**Expectation:** rule scores close together; return near the floor (short), high (long), planned places high and others near 0.35 (plan).
**If it comes out otherwise:** long memory at the floor: "seeing the opening was not enough; this small model did not learn to use it" and section 1's question becomes *see and use*. Plan ignored: the same sentence for plans, and AudioLM's published listening result stays the only evidence for section 4. Table best on rules: said in the first line under the table. A difference whose interval includes zero is reported as not settled, with counts.

### Why long pieces drift or loop (hand work, same section, no training)
- **Loop:** if the next note is always the most likely one and depends only on the last `M` notes and the place in the phrase, a repeated view forces a repeated future. Traced on a small note table printed on the page.
- **Drift:** if a phrase survives only by being copied from copy to copy, and each note survives with chance 0.98, ten copies leave 0.98¹⁰ = 0.817 of the notes. An assumption for arithmetic, not a measured rate.
- **Window in a real program:** AudioCraft's published code writes past its longest view by keeping the end of the last window as the new start (default step forward 18 s of a 30 s view, so 12 s are kept). MusicLM's paper: 15 s kept, 15 s new.

## 7. Copies: experiment 2 (reuses the long-memory model; no new training)

**The trap first:** in A A B A, phrase 2 and phrase 4 *should* equal the opening. Counting them would call correct form "copying". The check looks only at phrase 3.

**Check, stated before scoring.** Give phrases 1 and 2 of a training tune, take the most likely next note eight times, compare with that tune's own B. *Exact:* 8 of 8. *Near:* at least 7 of 8. Also on the moves between notes, so a copy shifted up or down is caught. Groups: 30 tunes trained 20 times, 30 trained once, 30 never trained. Both seeds; counts printed, not only shares.
**Floor, computed:** two unrelated B phrases match exactly about 2 in 10,000 times and near about 27 in 10,000 (400,000 random pairs).
**Second question, same outputs:** near matches to *any* of the roughly 3,000 training B phrases. By the floor about 8 are expected by chance alone (3,000 × 0.0027), so a large search set needs its own floor. This is a planned lesson point; the never-trained group measures it.
**Expectation:** repeated > once ≈ never. **If repeated tunes are not copied:** "this check found no copies in 30; that bounds this model with these prompts", with an upper limit from the count. The page never turns a zero into "does not copy".

## 8. Labs

| Lab | One question | Model | Controls |
| --- | --- | --- | --- |
| 1. Which order breaks which link? (§3) | What could this token see when it was written? | exact table of section 5 and step formula; click a cell to see its view | order (3), world (3), cell |
| 2. Did the opening come back? (§5) | Which score does memory or a plan change? | stored continuations; scores recomputed in the page from the notes | arm, tune, play / stop |
| 3. When is a match a copy? (§8) | How do threshold and search set change the answer? | stored phrases of the three groups; floor recomputed | places that must match (5–8), own tune / any tune |

No prediction gates. Null cases: Lab 1 a world without links is described in text (all orders equal); Lab 2 the "copy the opening" arm; Lab 3 the never-trained group. Scales hold every stored value.
Sound: only our notes, sine tones with 20 ms fades, peak about 0.15, made in the page or short files through `<audio>`, never fetched; one at a time; a plain line when sound is missing, refused or suspended. No statement about how anything sounds.

## 9. Practice (eight; answers kept to the practice reveals)

1. Steps for 10 s, 50 code frames/s, 4 streams in three orders. (500; 503; 2,000)
2. A new link: `F_t` follows `C_{t−1}` only. Which orders break it? (none: both already see it)
3. Two tables of rule and return scores for unnamed systems; name a likely cause and one test for it.
4. A 30 s view moving 18 s at a time: windows for 120 s, and from which window a tune at second 10 is out of view. (6; the second)
5. Redesign the plan of section 6 to raise the return score on unplanned places; what does it cost?
6. A melody condition keeps one pitch class per time step. Which of four requests can it carry? (which note, when; not octave, not instrument)
7. A maker reports "no exact copies in 1,000 outputs". Write what is missing. (prompts, search set, near matches, floor, repeated items)
8. Four people, four situations: decide which document each must open. No legal conclusion asked.
Project: make own tunes with form A B A C, change the plan, repeat both scores. Headings do not contain answers.

## 10. Claim ledger (all opened 24 December 2026 unless noted)

Papers were read as text from the PDF; web pages through a reading tool that summarises. **Before any wording is quoted at build, reopen the page and check it.**

**AudioLM**, arXiv 2209.03143 (parts). Semantic tokens 25/s from 1,024 values; codec 50 code frames/s, 12 streams; coarse stage writes 4 streams (200/s), fine stage 8 (400/s), fine on separate 3 s pieces. Training crops 30, 10, 3 s. Piano, internal data, 4 s start: full system preferred to acoustic tokens alone in 83.3% of 15 pairs of 20 s, 10 raters. The piano set-up differs (three-layer codec, no fine stage).
**MusicLM**, 2301.11325 (parts). 5 million clips, 280,000 hours. Exact 5 s matches below 0.2% even with a 10 s prompt; about 1% approximate matches, by a stated cost threshold; first stage only, greedy. Authors had no plans to release the model.
**MusicGen**, 2306.05284v3. One model, four streams, 50/s, 2,048 values each; 20,000 hours licensed music; crops of 30 s. Order comparison (300M model, own test set, 30 s; steps / FAD / listener quality):

| Order | Steps (paper) | FAD, lower better | Quality 1–100 |
| --- | --- | --- | --- |
| offset ("delay") | 1,500 | 0.96 | 79.69 ± 1.46 |
| side by side | 1,500 | 2.58 | 72.21 ± 2.49 |
| coarse first | 3,000 | 1.98 | 74.42 ± 2.28 |
| one after another | 6,000 | 0.86 | 79.71 ± 1.58 |

Must be said: text-match ratings do not follow the same order (side by side 80.30, offset 79.67, one after another 82.03). Melody (1.5B): melody similarity 0.10 with text only, 0.66 with melody; listener melody score 64.44 and 72.87. The strongest pitch class per time step was used because full chroma often led to rebuilding the original. The authors note FAD does not follow ratings for their best models. Copy study: first stream only, greedy, 5 s; results only in a graph, so no number is quoted.
**AudioCraft** code (`musicgen.py`, `genmodel.py`, `codebooks_patterns.py`) and model card: code MIT, weights CC-BY-NC 4.0; default step 18.
**Stable Audio long-form**, 2404.10301. 21.5 latents/s, canvas up to 285 s (6,128 latents); 806,284 files, 19,500 h; length given as a condition. Structure rating 1–5 at 4 m 45 s: 4.0 ± 1.0 against 2.1 ± 0.7 for MusicGen-large-stereo, which was not trained for that length; at 2 min 3.5 ± 1.3, 2.4 ± 0.7, real music 4.3 ± 0.8. Two *selected* samples per case; raters were music producers or researchers. Authors read structure as coming from training on long contexts without semantic tokens. No copies found among the 50 nearest that they listened to.
**Stable Audio 3**, 2605.17991 (18 May 2026). About 10.8 latents/s, up to 6 m 20 s; small and medium weights open, large not. Its copy study was not found in the text we got.
**What is missing in deep music generation?**, 2209.00182 (first part). Repetition over long spans did not seem to emerge by itself; evaluations rarely test it.
**FAD**, 1812.08466: proposed for music *enhancement*, compares sets. **2311.01616**: depends on sample size, embedding and reference set. **2503.16669**: seven open systems, 2,520 pairs; rank agreement with listeners 0.14 for FAD (p = 0.77); authors' own measure 0.62 (p = 0.07). Only seven systems, so weak evidence either way.

**ACE-Step 1.5**, 2602.00744 and model page: a language model writes a plan, a diffusion transformer makes the sound; maker says licensed, royalty-free and synthetic training data; MIT; its comparison with services is the maker's own. **Qwen-Music**, 2607.11699 (abstract only): plan of melody tokens before the song. **Lyria 3** model card (18 Feb, updated March 2026): latent diffusion on audio latents; SynthID mark. These show both routes in use; no ranking.

### Services (table in §9)

| | Suno | Udio |
| --- | --- | --- |
| Current | maker says: v6, v6-wild, v6-mini (9 Sept 2026); v6.1 and v6.1-wild (14 Dec 2026) | maker says: v1, v1.5, v1.5 Allegro kept during a transition (19 Nov 2025); newer state **not confirmed by us** |
| How it works | **not stated in the pages we read** (posts v4, v6, v6.1) | **not stated in the pages we read** (blog, model updates, changelog) |
| Training data | maker says (1 Aug 2024): music found on the open internet, much of it copyrighted. For v6: developed with Warner, BMG, Believe; which music was used is not stated. Outsider reports the same gap (The Next Web, 9 Sept 2026) | maker says: licences from Universal and Warner to train *new* models. Earlier: outsider reports that Udio acknowledged YouTube audio and argues fair use (Engadget, 21 July 2026) |
| Taking the result away | terms effective 3 Sept 2026: free, 7 lifetime trial downloads, personal use; paid, monthly limits, commercial use of allowed downloads | downloads off since 29 Oct 2025 (help page dated 17 Feb 2026) |
| Copyright in the result | terms: no promise that any copyright arises; outputs may not be unique | terms page gave no text: **not confirmed by us** |
| Names and voices | maker says artist names are removed from prompts and were not used as training labels; rules forbid using a voice or likeness without permission (6 Aug 2026) | maker says artists choose whether to take part (19 Nov 2025) |

### Courts and law (state on 24 Dec 2026; no view on who is right)
- **GEMA v Suno**, Regional Court Munich I, 42 O 763/25, 31 July 2026, court press release 16/2026: largely for GEMA; six songs; outputs attributed to Suno, not its users; **not final**.
- **Universal, Sony v Suno**, D. Mass. 1:24-cv-11611: new claim about getting round YouTube's protection allowed, adding about 61,000 recordings refused (18 Aug 2026); fact discovery closes 29 Jan 2027; no fair-use ruling found (case tracker reviewed 23 Dec 2026). Second suit 1:26-cv-14275, 60,202 recordings. Warner settled in Nov 2025. Sources differ on the count refused (60,000+ and 61,026), so the page says "about".
- **Sony v Udio**, S.D.N.Y. 1:24-cv-04777: enlargement refused 29 June 2026; new suit on 30,117 recordings, reported 21 July. Universal and Warner settled and licensed. Nothing later than July was read.
- **Thomson Reuters v Ross**, 3rd Cir., 29 Sept 2026: not fair use for a tool that did not generate text; generative systems set apart (Haynes Boone, 2 Oct 2026; opinion not read). One line at most.
- **US Copyright Office**, Jan 2025: prompts alone are not enough; human expression can be protected. **EU AI Act Art. 50** FAQ: machine-readable marking of synthetic audio, from 2 Aug 2026 (systems already on the market: 2 Dec 2026). **Tennessee ELVIS Act**, from 1 July 2024: a voice, including a simulated one (Skadden summary; the statute was not read).

### Not read, or refused
Suno's 2024 court answer (documentcloud, 403; Suno's own post of 1 Aug 2024 is used instead); musicbusinessworldwide.com (403), including filings it hosts; Udio terms (title only); court dockets and the Ross opinion; MusicGen's copy figures; Stable Audio 3's copy study. Seen only in search results and **not used**: Udio's deals with Merlin, Kobalt and Believe, and its planned app "Starstruck". We found no report that it has launched; that is not evidence that it has not.
No university course on this topic was read, so the coverage check below rests on papers.

## 11. Coverage check

| Commonly taught | Where |
| --- | --- |
| Codec tokens and stream orders | 2, 3 |
| Semantic, coarse, fine stages | 4 |
| Text and melody conditioning | 6 |
| Latent diffusion for audio | 7 |
| Long form and structure | 1, 5, 7 |
| FAD, text match, listening tests | 8 |
| Memorisation, rights, marking | 8, 9 |
| Masked, non-ordered token filling | one sentence in 7 with a link to its paper, if read at build |

**Real dataset:** none. No recording with a documented licence is on this machine, and downloads are not allowed. Traditional tunes are not needed: generated tunes give a known form and a complete list of phrases. Results on them show a mechanism, not real music.

## 12. Programs for the build

`streams_exact.py` (seconds), `make_tunes.py` (seconds), `train_tunes.py` (9 trainings, about 20 min estimated, resumable, temp-name checkpoints), `score_form.py`, `score_copies.py`, `verify.mjs` (recomputes every printed number from JSON). One program shown on the page: the two scores and the stream orders in plain Python, run as printed. Port 7379, folder `dist-music`.

No pilot is requested. If the reviewer wants one: long-memory arm only, setting 1, 1,000 steps, separate seed 90 and separate development openings, to learn whether copying from 24 notes back is learnable at all in this budget.

## 13. Questions for the reviewer

1. The short-memory row is built in. Is it worth its three trainings as a visible contrast, or should the exact floor replace it (six trainings remain)?
2. Nine trainings against "about eight": accept, or drop the repeat seed of the short arm?
3. Width and learning rate are tied in two settings per arm. Good enough as equal care?
4. Is "offset" the right word for the papers' "delay pattern"?
5. World 2 shows an offset failing. Useful, or does it risk readers doubting a method that works in the published comparison?
6. Plan notes at places 1 and 5 set a ceiling of 0.35 on the other places. Is a deliberately thin plan fair to plan-first systems if the ceiling is printed?
7. Is the services table right in one section with the four questions, or should the court list move to a collapsed part?

---

# Stage 2: decisions after the design review (24 December 2026)

Sections 1 to 13 are the first design. **Where they differ from this part, this part holds.**

## 14. Answers to the required changes

| Review | Decision |
| --- | --- |
| R1 | World 1, and a world with links 0.9 and 0.6. The mirror-image world is dropped. MusicGen's figures stand beside it with the sentence on our choice of the second link. |
| R2 | A note table that may also look at one earlier note, distance chosen on development data for each phrase. "Told the form" is dropped. |
| R3 | 0.354 and 0.539 stand in the result table. Other plans only in the practice solution. |
| R4 | Best checkpoint and last step are both scored, and the copy count is saved every 250 steps. |
| R5 | "Any training tune" is shown as a check that cannot tell anything, with its own floor. |
| R6 | Two-row service table, four questions, collapsed court list. Ross dropped. Own voice only. |
| R7, R8, R9, R10 | Followed. |
| R11 | See section 17. |

## 15. Plan of the runs, fixed before the first real run

**What the networks are for.** The far-note table is expected to solve the tunes, so they are not there to win. A learner still needs them for three things that no table shows: (a) does a network find the useful distance without a list of distances to try; (b) does a network with a plan use it; (c) how the number of copied tunes changes while training goes on. (c) needs a trained network and carries section 8. So the runs are kept.

- **Data:** `tunes.py`, seed 20261224. 3,600 training rows: 2,970 usual tunes, 30 tunes once, 30 tunes 20 times. 300 development tunes with 200 other openings; 200 test openings; 30 tunes never trained, with openings kept out of training.
- **Table arms:** last 1, 2 or 3 notes, extra count 0.01, 0.1 or 1; the far-note table also none or 4 to 24 notes back. Chosen for each phrase by development loss.
- **Networks:** two transformer blocks, 4 heads. Settings: width 32 with rate 3e-3, width 64 with 1e-3. AdamW, weight decay 0.01, 24 tunes a step, 4,000 steps, development loss every 250 steps. Processor, 1 thread (changed from 4 after the timing slice: on the busy machine one thread was about fifty times faster).
- **Runs, six:** long and plan, settings 0 and 1 on seed 0; then the setting with the lower best development loss on seed 1.
- **Reference:** a model that knows form and rules perfectly needs ln 4,593 = 8.43 for each tune (phrase 3 is an even draw).
- **Measures:** rule score, return score (seven places; the five unplanned), same for phrase 3 against phrase 1, all on 200 continuations drawn with seed 1; copies of phrase 3, greedy, exact and at least 7 of 8, for three groups of 30. Best checkpoint and last step, each seed. Intervals: 10,000 draws of the 200 openings.
- **Main statements to be made or refused:** (1) long memory: return score of both seeds and its distance from 0.281; (2) plan: planned places and unplanned places against 0.354 and 0.270; (3) copies: repeated against once and never, at both moments.
- **Readings.** Long near 0.281: "it could see the opening and did not learn to use it". Plan arm near 0.281: "it wrote a plan and did not use it". No copies among repeated tunes: count and upper limit (0 of 30 allows up to about 10%). More copies among tunes trained once than never: only said with the counts. Table ahead of the networks: said in the first line.
- **Seen before:** the reviewer's own far-note table had scored 0.999 on other tunes of this kind. No network had been trained.
- A timing slice of 100 steps comes first; its answers are not looked at.

## 16. Results (24 December 2026)

One change after the plan and before any run: 1 thread instead of 4 (timing slice). The runs stop after 8 minutes and continue from a saved state; the three plan-first runs were continued once, twice and twice; the long-memory runs were not interrupted. Saved answers: `public/learn-code/music-gen/answers/`; all tables: `score_tunes.py answers`.

| Writer, best checkpoint | Rules | Return, seven places | Planned two | Other five | Phrase 3 like 1 |
| --- | --- | --- | --- | --- | --- |
| note table, last notes | 1.000 | 0.277 | 0.290 | 0.272 | 0.085 |
| note table, one far note | 1.000 | 1.000 | 1.000 | 1.000 | 0.084 |
| long memory, seeds 0 and 1 (width 32) | 0.994, 0.992 | 0.997, 0.997 | 1.000, 0.998 | 0.996, 0.997 | 0.075, 0.070 |
| plan first, seeds 0 and 1 (width 64) | 0.982, 0.989 | 0.535, 0.546 | 1.000, 0.998 | 0.349, 0.366 | 0.066, 0.076 |
| floor / plan ceiling | – / 1 | 0.281 / 0.539 | 0.311 / 1 | 0.270 / 0.354 | 0.065 |

Exact copies of 30, long memory: trained 20 times 18 (best, step 1,750) and 27 (last) for seed 0; 6 (step 750) and 30 for seed 1. Once: 0 in all four. Never: 0 in all four; one lucky match each at steps 500 and 750 of seed 0. The unchosen width 64: 2 and 30. Plan-first networks copied fewer (5 and 11, 6 and 8) and had one match in the never-trained group; this was not a planned comparison and is not on the page.

**Against the plan:** all three statements came out as expected. One thing did not follow the reviewer's guess in R4: the best checkpoint is not from before the copying. The page says so.
Recomputed: exact twin 47.2% (reviewer 48%), near twin 99.8%, 6.2 near twins on average among 2,224 different phrases (reviewer about 8 among 3,000 drawn).

## 17. Sources: corrections at the build

Read again or for the first time: Stable Audio's table (page image), Stable Audio 3 (length, weights, data), Qwen-Music (melody plan), the preference study's Table 2 (0.14, p = 0.77; 0.62, p = 0.07), Udio's posts on Universal and v1.5 and its Warner help page, Suno v4.5 and v5.5, the tracker on Suno and Udio. New: Sony's second Udio case is 1:26-cv-06120, filed 20 July 2026, answered 27 August. Lyria 3 and partners such as Merlin are not on the page. Not read: Udio's terms, the ELVIS Act, court dockets, MusicGen's copy figures, a copy study in Stable Audio 3.
The Udio cell on the older models' training data says "not stated"; an outsider report (Engadget) on it is left out.

## 18. Corrections after closure round 1 (24 December 2026)

- **"Ceiling" in sections 5 and 16 is a wrong word.** 0.354 and 0.539 are the averages of a writer that knows the plan and *draws* the rest from the exact chances. Always taking the likeliest note gives 0.447 and 0.605 with the plan (places 1 and 5), and 0.369 without one (one fixed phrase reaches it). The function in `tunes.py` is now `return_from_plan(planned, likeliest=False)`.
- **Twin rates are exact now.** `floors.py` goes through all 4,593 phrases: 48.4% have an exact twin in the training tunes, 99.9% a near twin (7 of 8 or better).
- **Practice 8 was run from the page alone** (C from `all_phrases((1, 2, 3), 2)`). A B A C: 16 back for phrase 3, scores of phrases 3 and 4: 1.000 and 0.222. Half A B A C, half A A B A: 8, 16, 16 back; 0.490 and 0.473; rule score 0.950.
- **New or reopened sources:** Suno, 10 August 2026 (downloads: up to 7 trial downloads for free users who joined before 3 September 2026); Suno, 7 December 2026 (artists; our earlier date was wrong); Digital Music News, 1 May 2026, and Engadget, 21 July 2026 (Udio admitted in its answer to Sony that it took audio from YouTube; we did not read the court paper); Munich press release 16/2026 (memorisation in models 3.5 and 4 infringes the right of reproduction; US fair use does not cover it, because the songs are found again in the outputs; not final); the case tracker's full list.
