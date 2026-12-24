# Audio/Music Generation (AudioLM, MusicGen, Udio, Suno): design review record

## Design review (24 December 2026)

**Verdict: CHANGES REQUIRED.** The question ("must the opening be seen, or written down?") carries the lesson well, the order teaches the systems before it doubts them, and the exact stream table is right. But a note table that looks back a fixed number of notes solves the planned task completely, one checkpoint rule can erase the copying result, and one of the two copy checks cannot tell anything.

**Opened by the reviewer.** The author's `check.py`; MusicGen's, AudioLM's, MusicLM's and Stable Audio's extracted texts at the tables used; Multimodal Tokenization's published section on codecs and orders; Suno's terms (through a page reader that summarises); search results on the Munich judgment, the US cases and Udio. MusicGen section 4 and its order table served as the canonical treatment, since no course text was read.

**Run by the reviewer** (processor, seconds; `scratchpad/nlpcv-rev/music/t.py`): phrase lists, plan ceilings, a far-note table trained on 3,600 tunes like the author's, floors for copy checks.

## The author's seven questions

1. **Short-memory network.** Drop it. Its return score is the exact floor by construction, and the note table already is a short memory.
2. **Nine trainings.** Six: long memory and plan first, two settings each on seed 0, one repeat each on seed 1.
3. **Width and rate tied.** Acceptable for a demonstration, named as a limit. Both arms get the same number of settings. Add the last-step score beside the best checkpoint.
4. **"Offset".** Right word. "Delay" is taken twice on this site.
5. **World 2.** Keep, with a changed weight (R1).
6. **Thin plan.** Fair if the ceiling stands beside the result and the page shows what a thicker plan could reach (R3).
7. **Services and courts.** One small table and the four questions on the page; the court list in a collapsed, dated part (R6).

## Recomputed

- Stream table, all three worlds: agrees. Steps 1,500 / 1,503 / 6,000: right.
- 1,540 A phrases, 4,593 B phrases, none shared; 0.281 and 0.354: agree.
- MusicGen's order table, the text-match ratings and the melody figures agree with the paper's text. AudioLM 83.3%, 10 raters; MusicLM under 0.2%: agree.
- Practice 4: six windows; second 10 lost from the second window on: right. Practice 2: neither order breaks the link: right.

## REQUIRED

**R1. Do not suggest that offset and side by side are equally bad.** With both links at nine in ten the table is a mirror image, and a beginner reads "each order has its fault". Published evidence says otherwise: offset 79.69 against one after another 79.71 in listener quality, side by side 72.21. Use world 1 as the main case and a world with **unequal** links as the second: same code frame nine in ten, previous F to C six in ten. Compute it in `check.py`. State directly under the table: "The size of the second link is our choice. In MusicGen's test the offset lost nothing in listener quality." Add that FAD puts one after another slightly ahead (0.86 against 0.96) and that listeners rated text match highest there (82.03), from one group's test set. Say why 1,503 and the paper's 1,500 differ.

**R2. Add the strongest simple rival, and say what it does.** The author's table sees only the last one to three notes. I let a table also see **one** note further back, with the distance chosen on development data for each phrase. It chose 8 and 16 back for phrases 2 and 4, and nothing for phrase 3. Result on 200 new openings: return score 0.999, and all generated phrases obey both rules. No training, a few seconds.
- This arm goes into the table, and the first line below it says: "On tunes with a fixed form, a table that looks at the right earlier note solves the task. A network is not needed here."
- What the six trainings can still show: whether a network finds that distance by itself; whether a model with a plan uses it. Write the section around this, not around "long memory wins".
- "Told the form" can then go.

**R3. Print what a plan can carry.** Exact ceilings on places 1–7 of phrase 4, for a perfect plan-first model:

| Planned places | Unplanned places | All seven |
| --- | --- | --- |
| none | 0.281 | 0.281 |
| 1 | 0.302 | 0.402 |
| 1, 5 | 0.354 | 0.539 |
| 3, 6 | 0.399 | 0.570 |
| 2, 4, 6 | 0.488 | 0.708 |

Show at most the rows "none" and "1, 5" in the body; the others answer practice 5 and belong to its solution. Always print 0.539 as the ceiling for the total. State that this limit comes from our plan and is no measure of AudioLM's.

**R4. The copy experiment depends on when training stops.** Phrase B is drawn at random, so learning it by heart makes the development loss **worse**. "Best checkpoint" would therefore pick a model from before the copying. A repeated tune is seen about 470 times in 4,000 steps, a single one about 24 times. Score both the best checkpoint and the last step, and report both; the difference is the lesson: how long one trains decides what is copied.
- The planting (20 times, once, never) is ours; whether and when copies appear is found. With greedy output, the never-trained group is the floor, not the uniform 2 in 10,000.
- 30 tunes per group and two seeds: give counts and an upper limit for zero (about 10% for 0 of 30).

**R5. "Any training tune" cannot be used as a check.** With 3,000 B phrases drawn from only 4,593, a random new phrase has an **exact** twin among them in 48% of cases and a near twin in 99.8%. Use this as the point itself: "A match must be long enough to be rare." Lab 3 shows own tune and any tune with these two floors beside them; no copying is claimed from the second. The number 8 is the mean number of near twins per phrase; say so.

**R6. Courts, contracts, products.**
- Body: the four questions and one table with two rows of services, each cell labelled and dated. Collapsed: court list with "not final" and "no fair-use ruling found", each with its source and date.
- **Suno's voice rule is stricter than written.** The terms effective 3 September 2026 allow a voice model of **your own** voice only. Correct the cell.
- Commercial use for paying users depends on a permitted download. Say this and not "paid = commercial".
- The Munich judgment is published (Bavaria's legal database, BeckRS 2026 N 17961 in the search result). Read the press release itself before stating what was attributed to whom.
- US cases: state only what the tracker or the parties say, with "about 61,000". Leave out Thomson Reuters v Ross: another kind of system, opinion not read.
- Udio's present state: my search also found nothing after the 2025 announcements that confirms a launch. Write "we could not confirm" and list the pages. Try its terms and help pages again at the build.
- "How it works: not stated" stays only with the list of pages, launch posts included.

**R7. Method before table, in one place more.** Section 7 (diffusion) is more than a mention and stays short: canvas, length as a condition, and the Stable Audio figure with its conditions (two selected samples, the other model not trained for that length). Do not write that diffusion "keeps form"; write "in this test". Move ACE-Step and Qwen-Music (plan first, then sound) to section 4 as one sentence: they show that the idea is in use.

**R8. Nothing may sound like listening.** Our own text: no "drifts", "sounds aimless", "still sounds right" about our tunes; use the scores. "Every note fits" in section 1 becomes "every move obeys the two rules". Published ratings always carry "listeners in that study". The play button gives one thing: the learner may compare the return with the drawing. It must never be needed; the caption says that nobody has judged the sounds.

**R9. Prerequisites: three required.** Audio Synthesis Fundamentals; Multimodal Tokenization; Causal Language Modeling. Latent Diffusion and Classifier-Free Guidance become helpful, because sections 6 and 7 use one sentence of each; write that sentence. The first-pass route needs neither.

**R10. Practice and small points.** Practice 1 uses the numbers of section 2 with only the length changed; use 75 code frames, 8 streams. Fix the thread count in the program. State for each network result which seed is drawn. The four scores per arm stand beside the floor and the ceiling in the same table.

**R11. To read in the original before use.** Stable Audio's rating table (values and ± only seen in extracted text; check the column headings on the page), MusicLM's 1% approximate matches, Stable Audio 3, ACE-Step, Lyria 3, the FAD study's 0.14 and 0.62 (seven systems; p = 0.77 and 0.07: say "too few to decide"), all service pages. MusicGen's copy study has only a graph: no number, as planned.

## Overlap

Multimodal Tokenization already compares order by time and by level and names delayed streams: one sentence and a link. Latent Diffusion, guidance, Decoding Strategies, the Fréchet distance and chroma are linked and not taught again. No published lesson has to change. Voice rules beyond one sentence belong to Voice Cloning.

## Checked and sound

Built-in and found kept apart; the cut input for short views; the trap that correct form looks like copying; test openings never trained; the four separate permission questions; "a zero does not mean it does not copy".

## Not checked

Any network training or its time; the audio code of AudioCraft; the court documents; Meta's, Stability's and Google's product pages; figures in R11.
