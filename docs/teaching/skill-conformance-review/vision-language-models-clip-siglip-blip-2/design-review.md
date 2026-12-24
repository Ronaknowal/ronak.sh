# Vision-Language Models (CLIP, SigLIP, BLIP-2): design review record

## Design review (24 December 2026)

**Verdict: CHANGES REQUIRED.** The subject, the order and the hand arithmetic are sound. The experiment needs a different comparison, a different CLIP layer and a repaired giveaway test before anything is trained.

**Opened by the reviewer.** Published source of Multimodal Pre-Training (sections 6 to 13), Interleaved / Cross-Attention Architectures (sections 4 to 6) and CLIP (score-table memory, exchanged captions, learned match); the topic note; SigLIP tables 4, 5 and 7 and sections 4.1 to 4.2 in the author's extracted text; the official `vqaEval.py`; the summarised text of *Foundations of Computer Vision* chapter 51 (canonical treatment), Idefics2, Mirage, Seeing without Looking and Qwen3-VL.

**Run by the reviewer** (processor, seconds; `scratchpad/nlpcv-rev/vlm/`): the author's `hand.py`; `cid.py` (CIDEr and CIDEr-D on made-up captions); `bright.py` (what brightness alone gives away); `cost.py` (memory and time estimate). No CLIP or GPT-2 was run.

## The eight questions

1. **Overlap.** The lesson has a goal of its own: from a score to an answer in words, and proof that the answer used the picture. Neither published lesson trains a bridge into a pretrained language model. Multimodal Pre-Training stays **helpful**, so the formula must be stated completely once (R1), not only recalled. Q-Former masks, gate, resampler, target shift and gradients through frozen weights: one sentence each with a link.
2. **Prerequisite.** Yes, add Causal Language Modeling (Next-Token Prediction). Sections 4 and 5 cannot be followed without next-token loss and greedy generation.
3. **Patch comparison.** Three seeds for D, and no training of C (R3). B against D is the comparison that answers "one row or forty-nine"; A against B is two recipes.
4. **Three objects.** Keep three. The 1/3 line is right for color and place, and it is built in: say so (R5).
5. **Pilot.** Approved, 200 steps, seed 91, but on arm **B**, the largest. Pooled would not show whether memory suffices.
6. **Separate probe classifiers.** Fair if the easier job is stated beside the figure, together with the number of training answers each side saw (R6).
7. **Bias.** Arithmetic plus Table 4 is enough; no training. The "encoders imitate a bias" passage is wrong in size at s = 10 (R7).
8. **CIDEr.** An own implementation, labelled, is acceptable. The planned comparison has a built-in result (R8).

## Recomputed

- Sigmoid hand case, b = 0 case, changed pair, both start tables, N = 22,027 and the 5.49 push: all agree.
- VQA leave-one-out: .3, .6, .9, 1. The official program does take, for each of the ten people, the other nine, then min(1, matches/3), then the mean. The hand case is right. The program tidies punctuation, number words and articles only when the ten answers are not all the same, for the model's answer too.
- SigLIP tables 4, 5 and 7: the figures and the assignment to batch sizes agree. Sigmoid peaks at 32k and softmax at 98k in the 9B column.
- BLIP-2, ClipCap, VQA, CHAIR, POPE and MMStar figures in the ledger: found in the author's texts.
- Seeing without Looking, Table 5 (POPE **accuracy**): .94 to .98 with the picture, .50 to .57 without. Mirage section 3.1: four models, six benchmarks, 70–80% kept. Idefics2 tables 3 and 4 agree. All through the page reader.

## REQUIRED

**R1. Say the goal first and shorten what is taught elsewhere.**
- The opening names the goal and says in one sentence that this page starts where CLIP's score stops.
- Section 2: formula, meaning of each letter and the 3 by 3 case, complete. New here is only the bias. Do not repeat the division-by-N discussion or the chunked computation; link.
- Section 3: the memory of the score table is in CLIP already; one sentence and a link.
- Section 4: one drawing of the row order and one sentence each on "loss on answer tokens only" and "frozen weights still pass gradients", linked to Multimodal Pre-Training sections 7 and 8.
- Section 7: one drawing, at most three sentences per connector. No masks, no gate formula. Its own content is what each connector spends and what the evidence supports.

**R2. Take the patch states from the layer before the last.** In CLIP's picture encoder only the class row of the last layer enters the loss, so the last layer's patch outputs were never trained for anything. That follows from the architecture. (LLaVA is known for using the second-last layer; the author checks its stated reason before citing it.) Final-layer patches would handicap B and D by our own choice. Use `hidden_states[-2]` without the class row, for the bridge and for the probe, and name the layer on the page.

**R3. Change the arms.** Replace the table of runs by:

| Arm | Input | Rows | Runs |
| --- | --- | --- | --- |
| A pooled | 512 numbers | 4 | rates 1e-3 and 3e-3 on seed 0, then seeds 1 and 2 |
| B patches | 49 × 768 | 49 | the same |
| D averaged patches | mean of B's rows | 1 | the same |

- Twelve trainings plus the pilot. Every arm chooses its own rate by the same rule. D with B's rate would be an unequal comparison, and one seed cannot carry the main conclusion.
- C is not trained. Its level follows from the scene rules. Show it as "best answer without a picture": the most frequent training answer for each wording, scored on the test scenes. Keep the blind baseline as an idea, with Frozen's 48.4 against 39.1 as the published case, once that number is checked.
- **Allowed conclusions.** B against D: "With the same layer and the same map, keeping the 49 rows apart gave X points more than averaging them." A against B or D: "two recipes that differ in layer, rows and number of weights"; no cause may be named. Correct the outcome table: "patches and averaged patches both ahead" does not show that the layer matters, because the map and its size differ too.

**R4. Make it fit, and shorten it.** My estimate for 64 examples in 32 bits: B carries about 66 rows per example, about 2.5 GB of stored activations, 0.3 GB of attention tables and 0.5 GB of weights. Scoring all 50,257 words at every position would add about 2.5 GB and not fit beside them on 6 GB. Therefore:
- compute word scores only at the answer positions (about 0.15 GB);
- if the pilot still exceeds the memory limit of `gpu.sh`, use two halves of 32 with summed gradients in **all** arms;
- 2,000 steps instead of 3,000. Expected time: B 12 to 24 minutes a run, A and D 4 to 8, so about 1.5 to 3 hours in all. This is an estimate, not a measurement;
- one run per `gpu.sh` job, so that other lessons can go between them.
The pilot reports peak memory, time per step, falling loss and the mask test. The number of steps may be lowered once after it, for time only and for all arms alike.

**R5. Read the errors, not only the 1/3 line.** The floor follows from three objects per scene; mark it "built in". An accuracy near 1/3 alone does not show that a model "knows what is there". Report for color and place: right, another object of this scene, not in this scene. The sentence "it knows which, not whose" needs few answers of the third kind **and** roughly equal shares among the three objects.

The published CLIP section on exchanged captions already found that the dot product misses who has which color while a learned match recovers it from the same vectors (96–100%, two-shape scenes). Section 5 recalls this in one sentence and uses it: the information was in the vector there, so a weak bridge would point to the bridge or the reader. It must not appear as a new discovery.

**R6. Two controls for the reader and the probe.**
- **Our own part first.** Give frozen GPT-2 the true caption as text plus the question, with no training, on the same test questions. If it cannot answer from a true sentence, a weak bridge cannot be blamed on the picture. Report it as a reference, not a ceiling, since the bridge is trained and the text is not. Inference only.
- **Probe.** State training answers per wording for probe and bridge. The flattened input has 37,632 numbers for at most 8,000 scenes: rotate it onto the training scenes' own directions first (no loss for an L2 probe) and run it through `heavy.sh`.

**R7. Correct the bias passage.** With s = 10 and a² = .2 the shared part gives an offset of only −2, not −10. It imitates b = −10 only if the scale grows too, for example s = 50 (offset −10, right pairs +30). Say "a shared part together with a larger scale", keep the label "our explanation", or drop the passage. Table 4 is one run per row at batch 8k: "about one point lower" is allowed, "the bias is needed" is not.

Batch wording that matches the paper: "In this group's runs, sigmoid was ahead at small batches, the two were level near 32k, and still larger batches brought little or hurt." Do not write "sigmoid does not need large batches".

**R8. CIDEr.** I ran the planned check with three reference wordings.
- If no reference contains "a star that is blue", the correct rewording scores 0.2 and the wrong color 6.2. The wrong caption wins in 500 of 500 scenes.
- If one reference contains it: 5.0 against 5.6, again 500 of 500.
- In the **same** wording the right caption beats the wrong color, 8.5 against 6.2.

The result follows from the references we write. Show all three numbers in one small table, mark them as built in, and say: "CIDEr notices the wrong color, but it can punish a new wording more." State which form is used (CIDEr or CIDEr-D; both behaved alike). CHAIR's table stays the real evidence.

**R9. Repair the giveaway gate.** As written it can never pass. Mean brightness is part of the picture's content: with ink held equal, brightness and background alone already gave 22% on the color question, and mean color gave 32%, against a guess level of 16.7%. Split the test:
- *must stay at guess level:* background, size, shift, rotation, drawing order, question text;
- *reported, not a gate:* mean brightness, mean color, total ink. For color these may reach 1/3, the "what is there" level. Print the best of them as the simple baseline beside the bridge.
For place, brightness and ink per corner say something about the shape; report that too.

**R10. The shuffle that keeps a question answerable cannot be used for presence.** A scene that contains the named shape always answers "yes". Use "any other scene" for presence and both forms for color and place.

**R11. Labs.** Lab B: remove "Prediction first" (no prediction feature on this site). Drop the arm "question alone" there. Ship a small set of scenes chosen by a stated rule, including wrong answers. Lab A: axes must hold b = 0 at N = 32,768 (22,713), so use a logarithmic scale.

**R12. Practice.** Three tasks can be answered from the page.
- 2 repeats section 2's main sentence. Use: 3 is added to the scores of **one picture only**; what changes in each direction of the softmax and in the sigmoid loss?
- 3 repeats −ln(N−1). Use N = 4,096, typical wrong cosine .2, s = 10 (b = −10.32), then ask what happens when the cosines fall.
- 5 repeats the 1/3 reading. Use scenes with four objects and a kind at 1/4 with many answers that are not in the scene.
Headings must not name the diagnosis.

**R13. Sources and dates.**
- Idefics2's appendix is readable: Table 11 gives linear map 44.5, mapping network 51.8, perceiver 60.3. Read the conditions and add it: it bears directly on section 7.
- Re-read at the table, or drop: Flamingo's four ablations, LiMBeR, Frozen, Fu and others, Phi-4. I did not check these.
- Qwen3-VL trains its SigLIP 2 encoder further; say so.
- MMStar: 41.2 is GPT-4V without pictures, averaged. The same number stands in another row for one benchmark; cite the right cell.

## Question 8 of the coordinator: which sentences need a date

- Section 7, the encoder and connector of recent systems: "In two reports from November 2025 and March 2026".
- Mirage (April 2026 version, four named models) and Seeing without Looking (May 2026, seven open models).
- POPE's LLaVA figure: "the LLaVA of 2023". MMStar: "2024".
- SigLIP 2: "February 2025". No "latest", "current", "standard" or "most systems".
My one search found no successor to SigLIP 2; that is not evidence of absence. The author makes one dated search at the build.

## Overlap

Ownership against Multimodal LLMs and Early Fusion is now in `nlpcv-terms.md`, together with this lesson's terms. Nothing in a published lesson has to change.

## Checked and sound

Order of sections; scenes with a fixed count of three, so CLIP's dot-size fault does not arise here; split without repeated arrangements; first-token exact match as the main score; kinds before total; the honest outcome table apart from R3; the coverage against chapter 51, which has no evaluation, so section 8 adds to it.

## Not checked

Any CLIP or GPT-2 run, real memory and time, the transformers initialisation, Program 2's length, Flamingo, LiMBeR, Frozen, Fu, Phi-4, and the last parts of the long pages above.
