# Early Fusion Multimodality (Llama 4): design review record

## Design review (24 December 2026)

Verdict: **CHANGES REQUIRED** (12 items). The three questions of section 1, the honest table of possible outcomes and the search for what Meta does not state are very good. The weak points are the missing fair rival, a simple baseline that solves the hard question, and two runs that cannot decide anything.

**Opened.** research.md in full; the author's list of design scripts; the Vision-Language and Multimodal LLM blocks of the shared terms; the vision-language design review (searched); Multimodal Alignment's fault passage, and the Chameleon passages of Multimodal Pre-Training and Tokenization. As raw page text, at the cited passages: Chameleon 2.3, Shukor (tables 4, 7, 8 and the abstract), Brown and others (main table, placement table, learning-rate table), Wortsman, the Gemma 4 report, Meta's model card. Through a page reader: Meta's launch post.

**Run (processor, small).** All hand numbers; brute force on the four cases; a search for the best added score on Look up. I tried to time a network of the planned size: with the processor at 100% from other work it did not finish 30 steps in 28 seconds, imports included. An earlier, longer try of mine overran its limit and I stopped it. So I have **no** time per run.

**Not checked.** The weight counts of the three designs, the giveaway table, the claims from papers I did not open (Henry, Aghajanyan, Wu, Harwath, NEO, Mixture-of-Transformers, ViT-22B), the Qwen and Fuyu cards, Meta's and the library's code. Wortsman's "1e4" I did not find in the text; it may stand in a figure.

### Hand numbers

| Number | Result |
|---|---|
| Two added scores on Flip | at most 3 of 4: true, by the argument and by brute force. It holds for every group of two notes and two drawings, so 75% is the ceiling for any balanced set |
| Scores x9 when both maps grow x3; slopes .221, .0527, .00172, .000012 | agree |
| Picture key x10; normalised read 60.2%, .240 | agree; the largest normalised score is the root of the width |
| Look up without corner preference | 59.26% on average over the 81 layouts |
| Look up, best added score | **237 of 324 = 73.15%.** For each of 2,500 random corner preferences I solved the drawing's part exactly; the best value was reached 878 times and never passed |
| Pairs of rows 441 and 349 | agree |

### REQUIRED

1. **Add the fair rival: a late join that keeps its rows.** The planned late join must press each input into one vector. If one stream wins Look up, the reader cannot tell "met early" from "was not squeezed". Add a design with the same two towers, whose joint layer reads *all* rows of both. Then: one vector against all rows shows the cost of squeezing; all rows late against one stream shows the effect of meeting early. Match the weights again. Keep the one-vector design, named "late join, one vector each".

2. **Drop the two high-rate runs.** Whichever way they end, the planned sentence is "this does not show why Chameleon failed". Small models with clipping, one seed and one rate cannot answer more, and Wortsman's published study did this properly. The hand case and lab C teach the mechanism. In section 5 use a drawn log, labelled as invented, for practice 5.

3. **The trainings: twelve at most, on the processor.** Four designs, two rates each on seed 0 (8). A second seed for the four at the chosen rate (4). Not on the graphics card: with about 20,000 weights it gains little and would occupy the queue. Set the number of threads in the program and print it. **The 100-step check is approved** with seed 91, through heavy.sh, processor only, for time and masks; its accuracy is not to be read. If a run takes more than five minutes, use 1,500 steps for all, and if that is not enough, drop the added design's second seed first.

4. **Add the one-line baseline that solves Flip.** The held-out notes are new pairs of known words. A table by *claim word* and place answers every new note, because the noun never matters. It will probably reach the accuracy of the place reader. The planned table by whole note falls back to guessing there and looks weaker than it should. Print both. Say plainly: "a table with the right two columns is enough; the networks had to find the columns". Rename "new notes" to "new pairs of known words".

5. **Mark what is built in, and what is left to find.** Built in: Same and Add up at 100% for adding; Flip at most 75%; Look up at most 73% for adding (recompute it on the shipped test layouts). Left to find: whether each design learns Flip and Look up at all in the given steps; whether one vector is enough for Look up; whether meeting early helps once the rows are kept; how large the effect of the rate is. Look up is designed so that adding fails, not so that one stream wins: 81 layouts fit easily into 22 numbers. Say that too.

6. **Print the loss beside Flip's accuracy for the added design.** Its best loss is ln 2, with all scores equal. Around that point tiny differences decide the answers, so accuracy may land anywhere up to 75% by chance. "Near 50%" is not a safe expectation. The tell is the loss of 0.693. The same holds for the sentence "trained about 1/2" in the table.

7. **The ambiguous word: state the condition, not a rule.** The claim is right whenever each input *by itself* rules answers out and exactly one answer survives both. Then adding works, in general and not only in our data. It fails when what one input means depends on the other (Flip), when one input says where to look (Look up), or when there is no common list of answers to add over, as in free text. Write: "an ambiguous word alone does not prove that the inputs must meet early." Do not write that ambiguity never needs it.

8. **Title: say it in section 1, with Meta's two sentences side by side.** Section 1 now holds the three questions; add Llama 4 as their first case. Meta's post of 5 April 2025 speaks of "incorporating early fusion", and the same post says that the picture encoder was "trained separately in conjunction with a frozen Llama model". Then the sentence: "Llama 4 meets early; its encoder came ready-made; Meta has published no comparison and no training report that we could find on 24 December 2026." The page also says there that most evidence in this lesson comes from other models. Two quotes are the most to be used; paraphrase the rest.

9. **Chameleon: keep report and explanation apart, and be exact.** In the text: instability above 8B weights and 1T tokens, often very late; "complex divergences due to slow norm growth" in mid to late training; the 7B run without the normalisation diverged after about 20% of an epoch, although 7B lies below their 8B line, so mention both. Softmax stands in two places: query-key normalisation treats the attention, z-loss the output. The slope of section 4 explains neither divergence nor the role of two inputs. The best counter-evidence is already in the ledger: a picture-only model had the same trouble.

10. **Section 6: allowed, with labels.** I found the main figures in both originals. Brown: 44.4 and 39.0, text 49.7 and 50.7, reading 38.2 and 25.2, first eight layers 45.0, "approximately three times" the compute; at the smaller size 32.9 with the full encoder rate, 28.8 at a hundredth, 29.1 without encoder. Shukor: 46.8, 47.6, 48.2; "no inherent advantage to late-fusion"; the gap closes with size. Mark Brown as a preprint of November 2026, about six weeks old, no review known to us. Say that the learning-rate table was made by the critics, in their own setup: it "explains part of the difference there". Keep the other differences visible: data, measure, size. "Two careful studies" becomes "two studies".

11. **Five models in the table, not six.** Drop Fuyu: its maker's page refused the reader. Keep Llama 4, Chameleon, NEO, Gemma 4 12B and Qwen3.5, because Multimodal LLMs sends the reader here for the last one. Recount the sentence after the table (three of five without an encoder trained for meaning). Gemma's report supports "trained from scratch" and "encoder-free"; its other sizes have frozen encoders.

12. **Small corrections in the hand part.** State that rows read in both directions in our networks, unlike in the named models, which read from left to right. State that the slope shown is the slope of a share against its own score; the slope that reaches a map is multiplied by the size of the other map, which softens the picture at x2 but not at x3. In lab C, use a scale that holds .24 and .000001.

### Answers to the nine questions

1. **Four kinds.** Keep four. Look up is the only kind in which one input directs the other.
2. **One network for all.** Accept. Same and Add up at 100% check it; if the added design misses them, train it once without Flip and report both.
3. **Seeds.** Two per design, no high-rate pair (items 2 and 3). Two dots are not a spread, as you write.
4. **High-rate pair.** No.
5. **Added limit on Look up.** Use 237 of 324 with the words "the best we found; the drawing's part was solved exactly". Recompute on the test layouts.
6. **Late join.** One vector is not unfair, but alone it cannot answer the question. Add the row-keeping form (item 1). It is not close to one stream: its towers never see the other input.
7. **Section 6.** Enough for a full section, on the second sitting (item 10).
8. **Table.** Five (item 11).
9. **Prerequisites.** Three are right. Vision-Language Models stays helpful while it is planned. Recall in one line how patches become rows, or make Vision Transformers needed.

### What may be said about large models

From our runs: nothing about which design is better at scale, and nothing about real pictures. Allowed: "which questions cannot be answered by adding" is arithmetic and holds at any size. Everything about size comes from the published studies.

### Must be read in the original before a number goes on the page

ViT-22B, Mixture-of-Transformers, Wu, Harwath, NEO, the Qwen3.5 card, Wortsman's 1e4 (or drop it), Henry (or drop it), Aghajanyan beyond the abstract, Meta's code switch and the library's comment about Maverick. Chameleon, Shukor, Brown and Gemma 4: only the figures listed above are confirmed; check the others.

### Overlap

- Multimodal Alignment already has a question that no single input answers (faults: 52% for its adding model, 86.2% when the product of the two readings is supplied). Recall it in one sentence and add what is new: the proof of 3 of 4 and the four kinds.
- Multimodal Pre-Training and Tokenization keep the ID stream and Chameleon's vocabulary. Interleaved / Cross-Attention keeps separate picture memory and cache cost; its flat network won a digit study, so link that result beside ours.
- Query-key normalisation: the search supports that no published lesson teaches it. This lesson owns it; Self-Attention's one sentence can link here later.
- Multimodal LLMs quotes Qwen3.5 and leaves the meaning to this lesson; section 7 takes it.
- No published lesson has to change.

### Suggestions

- Drawing 2 needs a fifth position after item 1 (towers, then all rows).
- "Mix" and "meet": Harwath's finding that Gemma 4 treats pictures nearly alone in its first 12 layers is the best closing point of section 1's distinction; use it in 7 after reading the original.
