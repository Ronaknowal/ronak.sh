# Contextual Embeddings (ELMo, BERT Variants): design review record

## Design review (23 December 2026)

Independent reviewer; the author's files were not edited. **Verdict: CHANGES REQUIRED. The runs may start once items 1 to 4 are done.** The story from one row per word to a tested vector is clear, and asking for an audit before scoring is the right order.

**Read:** the design; all 128 sentences and their first version; all four scripts; the published neighbours by keyword. **Opened:** the cost study and the Llama 3 paper at their result tables, through a page reader. **Run, no model:** the author's two rule checks, my own (`ce_chk.py`), and all of these again on the changed list. **Not checked:** the other papers and Jurafsky & Martin chapter 10 were not reopened. No model has scored these sentences: there is no feature file.

### The three requests

**1. The sentences: change eight, then freeze.** The other 120 labels are right and have one fair reading.

| Now | Problem | Use instead |
| --- | --- | --- |
| The letter carried the wax seal of the duke. | A wax emblem is a third sense, not a closure | Tighten the cap until the seal stops the drip. |
| Click the left mouse button to open the menu. | "mouse button" is a compound | Slide the mouse to the left to open the menu. |
| She wrote to the editor that a letter had been left out of the title. | Reads first as mail | The editor of the news page saw that one letter in the headline was upside down. |
| Behind the computer the mouse had built a nest of paper. | Copies the plain "built a nest of straw" | Behind the computer the mouse had hidden three babies. |
| The fishing club asked the bank to lower the interest on its boat. | Copies "asked the bank" | The fishing club owes the bank six thousand pounds for its boat. |
| During the ball game a bat flew over the players and ate a moth. | Copies "A bat flew" and "moths" | During the ball game a bat circled above the players and squeaked. |
| The teacher of spelling received a letter from a former pupil in Spain. | Copies "A letter from" | The teacher of spelling opened a letter that a former pupil had sent. |
| The referee used a match to light the winner's candle. | Same phrase as the goalkeeper sentence | The referee found one dry match in the pocket of his shorts. |

The finished list is `nlpcv-rev/ce/senses.txt` in the scratchpad (SHA-256 begins `e98d4683aa07`). Copy it over, record the full hash, and change nothing after that.

**Is 33 of 48 weak enough? Yes, as a printed baseline.** On the final list the author's strongest rule is still 33: the average input-table vector of the words within three places. That is a crude use of context, not a flaw in the sentences. My 17 grammar and layout rules (article, preposition before, sentence position, length, first word, next word, past tense and so on), learning from plain sentences as the lesson does, reach at most 31. Learning from the crossed sentences as well, the best reaches 34.5. A result of 33 or more has a chance of 0.7% for one fixed rule, but about 8% for the best of twelve, if they were independent.

**How the 48 were picked, for the page:** the author wrote them to contain words that suit the other sense. No rule or model chose them. Nine were changed after an article rule scored too well, and eight more in this review for meaning or repeated phrases. Rule scores are therefore from a list already edited with rules in view.

**One more difference:** crossed sentences are longer, 12 words against 8 on average. A gap between plain and crossed scores is not caused by the misleading words alone. Say so.

**2. One lab.** Keep Lab 1. Lab 2 cannot show the point of section 2: two separate readers joined at the end reach every word, exactly as an encoder does. The difference is *when* the sides meet. Drawing 4 shows that better.
Drop the "guess before the score appears" step. The other lessons in this module ask for no prediction.

**3. DeBERTa's score moves to a deeper part.** One sentence and the coloured outline stay in the core.

### REQUIRED

1. **Copy the final list and freeze it.**
2. **Write these outcomes into the design before any run.** The main comparison is BERT on the 48 crossed sentences at **one** entry, chosen as in item 3, against the strongest rule on the same 48, sentence by sentence. The strongest rule is fixed now: words within three places, stop words kept (33; the content-word version ties).

   | R1 result | The page says |
   | --- | --- |
   | BERT higher, and the paired interval excludes zero | "On these 48 sentences BERT's vector followed the meaning more often than nearby words did." |
   | BERT higher, interval includes zero | "BERT got more right, but on 48 sentences we cannot tell this from chance." |
   | BERT equal or lower | "BERT's vectors did not separate these senses better than nearby words." Show plain and crossed, list the misses, and keep section 1's exact fact: the vectors differ, but a difference is not the same as meaning. |
   | One or two words cause most misses | Show the count for each word. Never hide a word. |

   With 8 chosen words, no result says anything about English words in general. Print counts per word. The interval resamples sentences within word and sense, and says so.
3. **Choosing the layer.** Pick the entry on the **80 plain** sentences, leaving one out; score it on the **48 crossed**. If several entries tie, take the one with the widest gap between the cosine to the right sense and to the wrong one; if they still tie, the lowest. Raw cosine is the main measure, fixed now. Show the full curve as description, and do not name a "best layer" from the crossed scores.
4. **Make the GPT-2 comparison fair.** The two models differ in training text, objective, tokenizer and more, so BERT against GPT-2 on R1 does not measure direction. Use three tests:
   - **Exact:** GPT-2's vector at the target is the same whatever follows (R3). This is certain and needs no score.
   - **Within GPT-2:** crossed and plain sentences split by whether a content word comes before the target. The groups are small, 15 of 80 plain and 1 of 48 crossed before my changes (the design says 2), so use the 12 same-beginning pairs for the claim.
   - **Within BERT:** score each sentence whole, then cut off after the target. The model is the same and only the right side is missing. Say that BERT rarely saw texts cut like this.
   GPT-2's R1 score may appear, labelled "a different model", never as "the cost of reading one way".
5. **Keep three things apart.**
   - **Input table:** one row per piece. The same word gives cosine exactly 1.
   - **Entry 0 of `hidden_states`:** table row plus position and segment, then normalised. The same word at two positions is **not** exactly 1.
   - **Entries 1 to 12:** contextual vectors.
   Lab 1's test ("must show exactly 1") is true only of the table. Add the table as its own choice.
   **0.431 recomputed: right**, and it describes random rows of the *table*, rare pieces included, not words as they occur in text. The page must not use it as evidence that contextual vectors crowd. That comes from R2, per entry.
6. **Runs.** Keep R1, R2, R3, R4 and R5. **Drop R6**: ELMo's own table carries the layer mix, and a small tie would teach nothing.

   | Run | May claim |
   | --- | --- |
   | R1 | counts on these sentences |
   | R2 | crowding of these two models on this text |
   | R3 | exact behaviour of one-way reading |
   | R4 | how a control changes the reading of a probe, on this extract |
   | R5 | size of named mistakes on named examples |
7. **The probe.** Only 229 of 341 development tokens are words seen in training. Random labels cannot be learnt for the rest, so a control over all tokens is held down and selectivity looks too good. **Report seen and unseen words separately, and compute selectivity on seen words only.** Use the same tokens for the most-frequent-tag baseline.
   - A probe **can** show that a simple classifier finds the label in the vector, more easily than in the comparisons.
   - It **cannot** show that the model uses it, that a layer "is" grammar, or that a low score means the information is absent.
   - Choose weight decay inside training. The test part was used by the CRF lesson: report it once and say so.
8. **Sources, read at their tables.**
   - **Cost study (2602.06370v1).** The design's numbers are right. IMDB median time: BERT 480 ms, GPT-4o 345 ms. For the slowest 5%, BERT is worse again: 1,122 against 546 ms. On the shorter SST-2 texts the order reverses: 147 against 377 ms. Allowed: the F1 scores, the cost at January 2026 prices, and "which was faster depended on text length". **Not allowed:** the abstract's "one to two orders of magnitude" lower latency. Say that BERT ran on two processors, that the language models' hardware is not given, and that the paper leaves the number of examples in its prompts as a placeholder.
   - **Llama 3 (2412.08587v2), Table 3, accuracy.** 91.9 against 88.1 (20 Newsgroups, 20 classes) and 90.8 against 90.1 (MASSIVE intent) are right, for the two-model setup with a five-example prompt. All its weights were trained, on eight A100 cards. In its other setups the MASSIVE gap runs from -0.2 to +0.7 points, so say "ahead on one, about level on the other". It reports no speed or cost.
   - The other rows stay as marked. Reopen the exact table before publishing each number.
9. **Small corrections.** DeBERTa's distance limit k clashes with entry k: write "limit". ALBERT's 12M includes smaller parts, as the design says; print both numbers.

### Boundaries

- **Word Embeddings** ends by saying these models "compute a new vector for each word in each sentence". Clean handover.
- **Masked Language Modeling** already explains ELECTRA's detection label, including the case where the generator writes the right word. Keep the worked labels to one line, link it, and give the space to why the generator is thrown away.
- **Sentence Transformers** owns pooling and trained similarity. Clean.
- **mmBERT:** link Multilingual & Cross-Lingual NLP (planned), which owns one encoder across languages, as well as Machine Translation.
- **BERT & T5 landmarks (planned)** exists. Say in section 9 that its subject is the original models; here each variant fixes one problem.
- **Missing:** one sentence on DistilBERT (a smaller student), since the cost study includes it. Nothing else.

### Checked and sound

- By hand: ALBERT's counts, DeBERTa's score and buckets, ModernBERT's pair shares and unpadding, the four-vector crowding example, the layer mix.
- Word-majority baselines, 72.1% and 70.0%, reproduce.
- Standardising with a separate background text.

### Terms

Recorded in nlpcv-terms.md, with "crowding" as the module's word for anisotropy.
