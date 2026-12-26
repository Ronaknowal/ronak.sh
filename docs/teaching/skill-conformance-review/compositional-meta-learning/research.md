# Compositional Meta-Learning: research and design (M42)

Stage 1, 26 December 2026. Topic id `compositional-meta-learning`, short name compose-meta. No final seed has been run. All numbers in section 7 are pilots.

## 1. The reader's question and the answer

**Question.** We know the parts and have met some of their combinations. When can a learner answer for a combination it has never met, and what does practice on many small part-and-rule puzzles add?

**Answer in plain words.** Three things must hold. Each part of the new combination must have been seen in some other combination. The seen combinations must hang together, so that the effects of the parts can be compared. And the learner must join the parts by the right rule. If the rule is known, build it in: this wins, and practice adds nothing. If the rule is not known but may be one of several, practice on earlier puzzles can teach the learner to tell from the seen squares which rule holds. That help is real but modest here, and it ends at the edge of what was practised. An exception inside the new combination cannot be foreseen by any of them.

**Rivals, named from the opening on.**
| Rival | What it is told about the form of the world |
|---|---|
| Nearest seen combinations (average of seen squares that share a piece) | which squares share a piece |
| One learned effect per part, added, with a pull | **the joining rule (sum)**, size of noise and spread of the parts |
| Told both rules, or the whole family of rules | **the list of possible rules**, ranges, noise. A limit, not something the director could know |
| Bell counted from past festivals | nothing about the rule; it sees the same past festivals as the practised reader |
| Plain network, one per festival, all seen squares | which piece before and which after; no past festivals |
| Plain network, one for all new festivals, a short learned list per piece | the same, plus a joiner shared by all festivals |
| More seen squares | the horizontal axis of the main figure |

**What the pilots say, and what the story is therefore built on.** With one crew the plain sum and even a plain small network beat or equal the practised reader. With two crews the practised reader is best among the arms that were not told the rule. So the page does not say "practice gives composition". It says: *inputs split into parts plus a pull to small weights already recombine when the rule is a sum; practice earns its place where the rule changes from task to task.*

## 2. World: an evening of two short plays

A small theatre festival. Each evening pairs one of 4 pieces before the interval with one of 4 pieces after it. The director must print the length of the interval: the minutes to change the stage. A piece before costs time to **clear**, a piece after costs time to **build**. Rehearsals have timed some pairs, never all 16.

- **One crew:** clears, then builds. Minutes = clear + build. Part times even between 1 and 9.
- **Two crews at once:** minutes = the longer of the two. Part times even between 2 and 14.
- Both kinds average 10 minutes, so the level does not give the rule away. Timing noise 0.3 minutes.
- One festival = one task: new pieces, new part times, one of the two rules, not announced. Past = 2,000 fully timed festivals.
- **Exception:** the ghost play and the circus share a curtain that stays up, so one pair is 4 minutes faster than its parts say.
- **Half-shared work (never practised):** one crew plus helpers. Minutes = longer + κ · shorter, with κ = 1 for one crew, 0 for two crews, 0.5 for the test. Ranges are set so that the average stays 10.
- "Miss" = root of the average squared error against the noise-free minutes, on unseen squares only.

A search of sm-terms.md and sm-brief.md for theatre, festival, stage crew, changeover and short plays found nothing, so the story is free. Practice stories: glaze and clay, ferry and bus, sauces.

## 3. The story, section by section

1. **The pair nobody rehearsed** (opening). Musical then circus: how long is the interval? The parts were seen, the pair was not. The simple answer (add clearing and building) is named at once, and that it can be wrong.
   *Bridge: fill one grid by hand and see what each way of answering uses.*
2. **One missing square, two ways.** 3 × 3 grid, section 5.1. Memory averages the neighbours and says 11. Sum of parts goes round a corner and says 15, the truth.
   *Bridge: the corner needed three seen squares. Which squares must be seen?*
3. **When the seen squares fix the unseen one.** Rows and columns as dots, seen squares as threads. Fixed exactly if the threads connect the row with the column. R + C − 1 threads can be enough; most random choices of so few are not. A new piece seen once is enough *if the rule is a sum*. Table 5.2. **Lab 1.**
   *Bridge: this gives an exam. Hide squares at random, or hide a part's combinations: the same model can look good and useless.*
4. **A split that really tests it.** SCAN in one drawing: commands, action sequences, three splits. Table of numbers from the 2018 papers (section 6). Random split 99.8 %; new verb seen only alone 1.2 %; longer outputs 20.8 %. Rule for the reader: before reading a score, ask which parts, which pairs and which lengths the training had.
   *Bridge: those networks received the words one by one and failed all the same. What does our small grid say about plain networks?*
5. **How many combinations are enough?** Main figure: miss against 5, 7, 9, 12, 15 seen squares, one panel per rule, all arms. With one crew the sum is best and a plain network per festival comes close. Contrast: the same network fed with the *number of the pair* can only remember. So the split input matters, and so does the pull to small weights.
   *Bridge: in the panel for two crews, adding goes wrong although every part is known.*
6. **Joining goes wrong.** (a) Wrong rule: two corners give 12 and 10, the truth is 8. The disagreement is a warning that can be read from seen squares alone. (b) Seen exception: it bends the whole sum. Set the odd square aside. (c) Exception in the unseen square: nobody can know. Ask for one rehearsal.
   *Bridge: the seen squares hint at the rule. Can one learn to read that hint from earlier festivals?*
7. **Practice on many small grids.** Reader network: gets a grid with holes, answers all squares in one pass, no weight changes for the new festival. Training: take a past festival, hide squares, score the hidden ones. Controls: untrained; practised on one crew only. Result with rivals beside it. Reminder in one sentence of outer and inner loop (M1), of matching practice and exam (M4).
   *Bridge: it has met both rules. What about a rule between them?*
8. **Outside what was practised.** κ = 0.5: practised on both rules, on a spread of rules without 0.5, on sums only; told the family. Reading: practice carries over a little to rules in between; told the family wins clearly.
   *Bridge: so far one joiner for all pairs. Another way is to keep the parts themselves on a shelf.*
9. **Choose parts from a shelf.** Alet and colleagues: past tasks train a set of small networks; for a new task search *which* to join, with weights unchanged (BounceGrad), or also a few steps on weights (MOMA). Hand case 5.4, then the small experiment with 4 clearing and 4 building crews. Table 1 of the paper, including the rows where it does not win. The scheme (sum, chain, ...) is given by people. **Lab 2.**
   *Bridge: shelf and scheme were built in. Can a standard network be trained into this behaviour with language-like puzzles?*
10. **Meta-learning for compositionality (2023).** What was trained, what people were compared with, what it does not show (section 6). A 2026 reply tested the published network on new strings of the same grammar.
    *Bridge: back to the director, who needs an interval length today.*
11. **Back at the festival.** Answer to the opening, table "what do you know → what to use", then practice and resources.

First route: 1 to 7 and 11. Deeper: 8 to 10. Section 3 needs a table and subtraction; 5 needs "small network" and "pull to small weights"; 7 needs practice episodes; 9 needs a gradient step in one sentence.

## 4. Overlaps

| Idea | Where taught | Reminded here | New here |
|---|---|---|---|
| Task, support, query, outer and inner loop | Meta-Learning Problem Formulation (M1) | one sentence | a past festival with holes as a puzzle |
| Practice like the exam | Episodic Training (M4) | one sentence | holes of all sizes |
| Trained reader, exact answer, wrong expectation | Transformer-Based Meta-Learners (M27, not published yet) | "answers in one pass" | grid world and rule read from the squares |
| In-context learning in language models, induction heads | In-Context Learning as Meta-Learning (M28, design only) | one contrast: here practised on purpose | none |
| Architecture per task | M36 (topic note only) | border sentence: M36 changes the wiring inside the network; here finished parts are chosen | choice from a shelf |
| Experts and routing | Mixture-of-Experts Transformers (MoE) | one sentence: a router picks per token inside one model, trained jointly | search per task over parts and a joining scheme |
| Unseen colour-shape pairs | CLIP & Language-Supervised Visual Learning (24 trained, 6 never seen) | pointer as second example | conditions for a fair split |
| Held-out combinations | Any-to-Any Models (12 of 48 held out) | pointer | none |
| Row and column effects of writers, products of factors | M21, M22 | pointer | connectivity of seen squares |
| Learned curves as a simple rival | M13, LEO, CAVIA & Latent Space Meta-Learning (M18) | no | none |
| Tasks learned by heart | M39 | pointer | none |

The search of published lessons (topics, labs, catalogue) found no lesson that teaches compositional generalisation or SCAN.

## 5. Derivations and hand cases

### 5.1 The grid by hand
Clear: monologue 3, ghost play 5, musical 8. Build: farce 2, court play 4, circus 7. Missing: musical → circus.

| One crew | farce | court | circus | | Two crews | farce | court | circus |
|---|---|---|---|---|---|---|---|---|
| monologue | 5 | 7 | 10 | | | 3 | 4 | 7 |
| ghost | 7 | 9 | 12 | | | 5 | 5 | 7 |
| musical | 10 | 12 | **15?** | | | 8 | 8 | **8?** |

- One crew, corner rule: 10 + 10 − 5 = 15; other corner 12 + 12 − 9 = 15. Memory: (10 + 12 + 10 + 12)/4 = 11.
- Two crews, same rule: 8 + 7 − 3 = 12; other corner 8 + 7 − 5 = 10; truth 8. Memory: 7.5, closer than the sum. Check on seen squares only: 3 + 5 = 8 against 4 + 5 = 9. One crew: 5 + 9 = 14 = 7 + 7.
- Exception (ghost → circus takes 8 instead of 12): least squares over all seen squares says 13.0 for the missing square; without the odd square 15.0. Corners: 15 through farce and monologue, 8 + 10 − 7 = 11 through the odd square.

Why the corner rule: (a_i + b_k) + (a_h + b_j) − (a_h + b_k) = a_i + b_j. It needs no single part time. These cannot be found in any case: adding 1 to every a and taking 1 from every b changes nothing.

### 5.2 Which squares are fixed
Claim: with a sum and no noise, unseen (i, j) is fixed by the seen squares exactly if row i and column j are connected through seen squares. *If connected:* go along the path with changing signs. *If not:* add 1 to all rows and subtract 1 from all columns of the piece that contains row i. All seen squares stay, square (i, j) changes by 1. Condition: sum known, no exception. With noise, longer paths carry more noise.

Fewest squares that fix all: R + C − 1. All 4 × 4 choices counted:

| Seen of 16 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 |
|---|---|---|---|---|---|---|---|---|---|
| Choices that fix every square | 0 | 0 | 0.358 | 0.655 | 0.835 | 0.932 | 0.978 | 0.996 | 1 |
| Unseen squares fixed, average | 0.204 | 0.406 | 0.648 | 0.809 | 0.901 | 0.954 | 0.982 | 0.996 | 1 |

At 7: 4,096 connected choices of 11,440. With 100 × 100 pieces, 199 well-placed squares fix 10,000: parts grow as a sum, combinations as a product.

For the longer-of-two rule this does not hold: a piece whose time is always the shorter one stays hidden. State it; do not generalise the theorem.

### 5.3 Reader
Every square has its value and the mark "seen". Each layer adds its own numbers, the average of its row, of its column and of the grid, each with its own weights. So the reader is **told which squares share a piece** and that the order of pieces does not matter. It is not told how parts join. Slopes written by hand; largest gap to a numerical slope 4e-9 where slopes reach 10.6.

### 5.4 Shelf by hand
Three kinds of scenery. Clearing crews A = (2, 6, 3), B = (5, 1, 4); building crews C = (1, 2, 6), D = (4, 5, 1). A+C = (3, 8, 9), A+D = (6, 11, 4), B+C = (6, 3, 10), B+D = (9, 6, 5). New evening, first reading 6: A+D or B+C. Second reading 11: A+D, so the third is 4. If A+D was never seen together: (A+C) + (B+D) − (B+C) = (6, 11, 4). The corner rule again.

## 6. Published results used on the page

**SCAN.** 20,910 commands. Share of whole output sequences right:
| Split | Best | "Overall best" network |
|---|---|---|
| Random 80/20 | 99.8 % | 99.7 % |
| Random, 1 / 2 / 4 % for training | about 5 / 54 / 93 % | |
| Length: train up to 22 actions, test 24 to 48 | 20.8 % | 13.8 % |
| "turn left" only alone | 90.3 % | 90.0 % |
| "jump" only alone | 1.2 % | 0.08 % |
| "jump" with 8 / 16 / 32 composed commands | 38.3 / 77.8 / 88.4 % | |

Loula and colleagues 2018: "jump around right" held out 98.4 %; no verb ever with "around right" 2.5 %. One other verb in that template is nearly enough.

**Meta seq2seq (Lake 2019).** Add-jump 99.95 % against 0.03 %. But length 16.64 % against 7.71 %. The meta-training deals the meanings of the verbs anew and never shows the original assignment; it shows all instruction forms. Must stand beside the 99.95 %.

**Alet 2018, Table 1** (error, lower is better; order pooled / MAML / BounceGrad / MOMA): sum of functions with 16 points 31.9 / 8.0 / 0.4 / 0.4; with 1 to 4 points 32.7 / 19.7 / 12.8 / 18.0; sines 98.1 / 26.5 / 32.5 / 19.8; pushing new objects 18.4 / 16.9 / 17.1 / 17.0; new actions 79.5 / 77.7 / 77.0 / 73.8. So: large gain where the world is made of such parts, about none for new objects. MOMA is worse than BounceGrad with 1 to 4 points. The paper states 230 meta-training tasks but 162 possible ones for the sums; do not claim "new pairs" for that row.

**MLC (Lake and Baroni 2023).**
- *Trained:* a standard transformer over 100,000 episodes. Each has a new small grammar, some examples and a question; at test no weights change.
- *Compared:* the same tasks were given to people. Few-shot: people 80.7 %, model 82.4 %. Open-ended: 58.6 % of people and 65.0 % of model samples gave the fully regular answer. One variant ("algebraic+biases" on the code page) was also trained towards human-like deviations, so likeness to people was partly a training goal. Check the wording against the source in stage 2.
- *Does not show:* that ordinary training gives this; that people learn that way (they had no such practice); reach beyond the practised family. Goodale and Mascarenhas 2026 tested a published network on 100 random strings of the test grammar: 51 perfect, 24 partly right, 25 always wrong. Output lengths missing in training were not learned, not even for copying. The reply did not test people on these strings.
- Say on the page that the Nature article itself could not be opened here and which facts come from the authors' code page.

**Theory in two sentences.** Wiedemer 2023 and Schug 2024 prove recovery under conditions like section 5.2: every part seen, parts connected, joining form known or shared, and (Schug) no surplus capacity. Do not present these as guarantees for ordinary networks.

## 7. Pilots

Noise-free miss in minutes, at 7 / 9 / 12 / 15 seen squares. Past seed 1. Settings lists were judged on lists 97 and 98, which are used up.

| Arm (test list 98) | One crew | Two crews |
|---|---|---|
| Always 10 minutes (list 99) | 3.29 / 3.29 / 3.34 / 3.36 | 2.85 / 2.87 / 2.90 / 2.92 |
| Nearest seen | 2.41 / 2.19 / 1.98 / 1.94 | 2.39 / 2.15 / 2.12 / 1.98 |
| Told the sum, with pull | **1.45 / 0.89 / 0.38 / 0.25** | 2.49 / 2.18 / 1.92 / 1.59 |
| Bell counted from past | 1.58 / 1.05 / 0.52 / 0.34 | 2.22 / 1.97 / 1.81 / 1.57 |
| Told both rules (another list, 99, 400 festivals) | 1.69 / 0.93 / 0.48 / 0.28 | **1.93 / 1.49 / 1.15 / 0.80** |
| Plain network per festival, decay .003 (first 80) | 1.57 / 0.95 / 0.52 / 0.34 | 2.12 / 1.77 / 1.68 / 1.10 |
| One plain network for all new festivals, decay 30 (first 200) | 1.54 / 1.17 / 0.60 / 0.51 | 2.07 / 1.90 / 1.49 / 0.95 |
| Practised reader, rate .02, 3,000 steps (first 200) | 1.51 / 1.11 / 0.53 / 0.46 | 1.83 / 1.63 / 1.23 / 0.90 |
| Practised reader, first program, 6,000 steps (all 1,000) | 1.60 / 1.07 / 0.58 / 0.37 | 1.88 / 1.50 / 1.12 / 0.98 |
| Untrained network (first program, list 99) | 3.32 / 3.31 / 3.39 / 3.50 | 2.87 / 2.91 / 2.92 / 3.02 |

The rows use different numbers of festivals, so differences of about 0.1 between rows are not findings. Finals score all arms on the same festivals. At 5 seen squares everything lies between 2.1 and 2.9.

**Rules never practised** (list 97, 300 festivals per cell, seed 1, κ = 0.5): nearest 2.15 / 1.98 / 1.92 / 1.67; told the sum 1.52 / 1.14 / 0.83 / 0.67; bell from both rules 1.53 / 1.17 / 0.85 / 0.70; practised on sums only 1.49 / 1.14 / 0.85 / 0.66; on both rules 1.44 / 1.07 / 0.70 / 0.63; on eight κ without 0.5 1.37 / 0.99 / 0.56 / 0.45; told the family 1.30 / 0.90 / 0.45 / 0.35. Practised on sums only and tested on two crews: 2.37 / 2.16 / 1.94 / 1.74, the same as the sum rule: it learned the sum, not "find the rule".

**Exceptions** (one crew, 12 seen, 600 festivals, one seen square 4 minutes short): sum rule 0.36 without and 1.34 with exception; largest surprise set aside 0.36 and 0.98; the right square found in 0.91 of cases, a wrong one in 0.06; nearest 2.05. That an exception in the unseen square costs its full 4 minutes is an argument, not a measured number.

**Shelf** (4 + 4 crews, 5 kinds of scenery, 200 past evenings, 40 starts, every crew seen with three of four partners, 10 worlds, medians), pairs never seen, 1 / 2 / 3 readings: nearest past evening 3.98 / 4.16 / 4.05; bell from the past 3.06 / 2.94 / 2.64; learned shelf 2.07 / 0.89 / 0.18; true shelf 1.96 / 0.67 / 0.06; average 3.18 / 3.15 / 3.21. Worst world of the learned shelf: 4.52 / 5.07 / 1.78. On *seen* pairs the nearest evening is nearly as good (0.98 against 0.88 at 2 readings, 0.41 against 0.38 at 3).

**What was changed after a look, to be said on the page**
- The first reader was a plain network over the 32 grid numbers. It was weaker: one crew 1.86 / 1.38 / 0.90 / 0.76. The present reader is told which squares share a piece.
- The joint plain network looked poor (one crew 1.90 / 1.86 / 1.28 / 1.37 at decay .03) until its list was widened to 300. A version trained on the past festivals as well was no better at any decay tried (0 to 3). The first list would have flattered practice.
- In the first shelf world 10 of 16 pairs were seen, with some crews known from one pair only. There the learned shelf was unreliable: 1.98 at 3 readings (10 worlds, 40 starts). Sections 3 and 9 use this as the second lesson of connectivity.

## 8. Experiment plan (fixed now)

**Lists, scored on seeds 97 and 98 only**
| Arm | List and what it showed | Fixed |
|---|---|---|
| Reader | rate .01, .02, .04: flat; decay not tried | rate .02, width 32, 3 layers, 3,000 steps, 64 grids a step |
| Joint plain | decay .03 to 300 (nine values): best at 30, worse at 100 | 30, width 88, 3,000 steps |
| Plain per festival | decay 0, .003, .01, .03, .1: flat from .003 to .03 | .01, width 64, 400 steps |
| Told sum, told both, told family | true spread and noise given | none |
| Bell | counted | none |

Reader 8,673 weights, joint plain network 8,713 plus 32 numbers per festival, plain network per festival 641. Longer practice (6,000 steps in the first program) still gave small gains; say so.

**Finals.** Past seeds and learner seeds 201, 202, 203; one common test list 301: 200 festivals per rule and number of seen squares (7, 9, 12, 15).
1. *Main:* all arms of section 7 on the same festivals. Report three reader runs singly and paired differences per festival with their 95 % range.
2. *κ = 0.5:* reader practised on both rules and on sums only, bell, told sum, told family (150 festivals per cell).
3. *Memory control:* the plain network fed with the number of the pair, at 12 seen squares.
4. *Shelf:* 12 worlds from seed 401, same settings, all worlds shown as dots.
5. *Exceptions:* list 302, both with and without exception, both rules for the "set aside" step.

**Success, as numbers.** "Practice helps when the rule is not told" is written only if, with two crews, the reader beats *both* plain networks and the bell at 9 and 12 seen squares in all three runs and the paired 95 % range leaves out 0. "Practice is not needed for sums" is written if the told sum is at least as good at all four counts. If the plain networks tie with two crews, section 7 says so and the page's answer becomes "split inputs and a pull do most of it". "Carries over to rules in between" needs a gain of 0.1 minutes over the bell at 12 squares in all runs.

**What could come out otherwise.** The joint plain network may tie at 15 squares (pilot 0.95 against 0.90): expected, will be printed. The shelf may fail in more worlds. "Set aside" may hurt with two crews, because there no square is odd and the rule is wrong.

## 9. Computing

Processor time used: 14.5 of 22 minutes (see list). 80 % is 17.6 minutes, so 3.1 are left before I must ask.

| Job | Seconds |
|---|---|
| pilot1 (first reader, told rules) | 70 |
| pilot2 (reader sizes and rates) | 247 |
| pilot3, plain4 (joint plain network) | 107 |
| shelf, three versions | 45 |
| pilot4 (κ) | 169 |
| scan, scan2, scan3 | 229 |
| slope check, hand cases, exceptions | about 5 |
| **Total** | **about 872** |

Largest memory measured 75 MB. Two tiny exact checks (hand.py, odd.py, 2 seconds together, one thread) ran directly and not through small.sh; that was a slip, all others went through it. Estimate for the finals: about 190 seconds, which passes 80 % by a few seconds. Cut fixed beforehand if no more time is given: sums-only practice with one run instead of three (−34 s). Request: 6 more minutes, for the three runs, for 6,000 steps of practice and one repeat after review.

## 10. Drawings
1. Stage between two pieces, clear and build as two bars: end to end (one crew), side by side (two crews).
2. 3 × 3 grid with the corner path and its signs; beside it the memory answer.
3. Rows and columns as dots with threads; one connected, one broken in two.
4. Three SCAN splits as grids of verbs × templates, hidden squares marked.
5. Main figure, two panels, arms labelled at the line.
6. Shelf: crews left and right, chosen pair joined, two readings.
7. MLC: one episode as a strip (examples, question, answer), weights fixed.
No green; difference also by line style.

## 11. Labs
1. **Hide and fill.** 4 × 4 grid, works at once with 7 seen squares. Click a square to see or hide it. Shows for each hidden square: fixed or open, sum answer, memory answer, truth. Switches: one crew / two crews / curtain exception. All exact, in the browser.
2. **Pick from the shelf.** Hand case 5.4 with 4 + 4 crews. Readings open one by one; pairs that still fit stay lit. Switch "this pair was never seen".
Lab 1 must reproduce section 5.1 and lab 2 section 5.4; check_claims.py compares them.

## 12. Practice (not answered in the body)
1. Glazes and clays, 3 × 4 firing times with 6 seen: which unseen squares are fixed? Give a second set of effects that fits as well.
2. A split hides 10 % of random colour-shape pairs and reports 98 %. Which split would you ask for, and what may it show?
3. Ferry and bus: total time or the later of the two? Find four seen squares that decide.
4. One odd square in a 4 × 4 grid: which corners disagree, and how do they point to it? Why can this not work with 7 seen squares in a tree?
5. Code: change the reader's practice to sums only and predict its answer on the two-crew grid of section 5.1 before running it.
6. A paper reports 99 % on new combinations after training on 100,000 puzzles. Write four questions to its authors.

## 13. Symbols and words
| Symbol or word | Meaning |
|---|---|
| a_i, b_j | minutes to clear piece i, to build piece j. In M9 a_i is a share and in M13 a sensitivity: define at first use, link neither |
| y_ij | timed minutes of pair (i, j) |
| R, C | number of rows and columns, only in R + C − 1 |
| κ | share of the shorter job that is added; only sections 2 and 8 |
| *part, pair, square, joining rule* | use throughout; "compositional generalisation" is named once in section 1 and then used for the literature |
| *hang together* | connected through seen squares |
| *reader, practised, shelf, set aside* | as defined where first used. "Reader" agrees with M27's one-pass network |

Reserved: past and learner seeds 201 to 203, test lists 301 and 302, shelf worlds 401 to 412 (M42). Used up: 1, 3, 5, 97, 98, 99, shelf 0 to 11.

## 14. Prerequisites and links
Prerequisites (exact titles): *Meta-Learning Problem Formulation*; *Episodic Training*; *Regularization (L1, L2, Elastic Net, Dropout)*.
Helpful: *Sequence-to-Sequence & Encoder-Decoder* (for SCAN), *MAML (Model-Agnostic Meta-Learning)* (for the Alet table).
Links out: *CLIP & Language-Supervised Visual Learning*, *Any-to-Any Models (Unified Multimodal Generation)*, *Mixture-of-Experts Transformers (MoE)*, *LEO, CAVIA & Latent Space Meta-Learning*. When published: *Transformer-Based Meta-Learners (TNP, In-Context Learners)*, *In-Context Learning as Meta-Learning*, *Meta-Learned Architectures: Adapting Architecture Search Across Tasks*.
Links in, proposed: CLIP section 9, M4, M27, M28.

## 15. Claim ledger (all read 26 December 2026)
| Source | How read | Used for |
|---|---|---|
| Lake, Baroni 2018, arXiv 1711.00350 | body text from the PDF | SCAN splits and numbers |
| Loula, Baroni, Lake 2018, arXiv 1807.07545 | main text | templates |
| Lake 2019, arXiv 1906.05381 | main text | meta seq2seq, length result |
| Alet, Lozano-Pérez, Kaelbling 2018, arXiv 1806.10166 v2 | text to section 4.4 and the appendix size table; Table 1 from extracted text. **Compare with the page image in stage 2** | shelf, table |
| Wiedemer et al. 2023, arXiv 2307.05596 | parts: setting, Theorem 1 with conditions | one theory sentence |
| Schug et al. 2024, arXiv 2312.15001 | parts: setting, conditions, main results | one theory sentence |
| Lake, Baroni 2023, Nature, s41586-023-06668-3 | **not read.** Page answered 503 twice; stopped, no other copy opened | title and existence only |
| Authors' code page, github.com/brendenlake/MLC | README, through a fetched summary | 100,000 episodes, 80.7 / 82.4 %, 58.6 / 65.0 %, variants |
| New York University release, EurekAlert 1005305 | summary | that people did the same tasks |
| Goodale, Mascarenhas 2026, arXiv 2606.14512 | main text | test of the published network; training grammars. Its GPT-4 figure is second-hand: leave out |
| Own numbers | programs and outputs in the scratchpad folder compose/prog; move to the repository in stage 2 | section 7 |

## 16. Shared files to change (not edited)
- Catalogue: prerequisites of section 14; status when published; description if it promises more than modules and MLC.
- sm-terms.md: symbols, reserved seeds and world of sections 2 and 13. Border: M42 keeps new combinations of known parts; M36 keeps wiring searched per task; M28 keeps abilities nobody trained on purpose.
- Lesson manifest and references, by the coordinator in stage 2.
- Topic note: none exists and none is needed; this file replaces it.

## 17. Open questions for the reviewer
1. Are 6 more processor minutes granted? Otherwise the cut in section 9 applies.
2. MLC without the Nature article: keep section 10 with the code page as source and say so (my proposal), or may the coordinator open the article?
3. The practised reader wins only with two crews, by 0.05 to 0.45 minutes over the plain networks in the pilots. I propose to keep it as the main result, because it is true and separates "rule known" from "rule not known".

## 18. DESIGN READY: summary
Story: a pair of plays nobody rehearsed; one missing square filled by sum and by memory; which seen squares fix an unseen one; splits that test it (SCAN); how many squares are enough, with plain networks that do well; joining gone wrong (rule, exception); practice on past grids; rules between the practised ones; parts chosen from a shelf (Alet); MLC and its limits; back at the festival. Main pilot reading: the told sum wins with one crew; practice wins among the untold arms with two crews, modestly; told both rules or the family stays best overall. Open questions: section 17.


## Design review (26 December 2026, independent design reviewer for META, taking over)

**APPROVED WITH CHANGES.** The question is right, the world is clear and free, the hand cases and the counting are exact, and the design already refuses the easy sentence "practice gives composition". Six things must change before the finals: two learners from the same past that are not networks must stand beside the reader (one of them gets the sum for nothing, the other equals the reader where I could run it); nothing about the order of reader and plain networks may be said from the pilot table; section 10 on the 2023 paper must be rebuilt without the Nature article and without the pages opened in its place; "outside what was practised" is in fact between two practised rules; the shelf's bad worlds are failed searches that the loss on past evenings shows; and the table must say what each arm saw, including the 200 new festivals that the joint plain network pools.

Own checks: three programs of my own in NumPy through small.sh (own world from the written recipe, own seeds, no network trained by me). **About 7 processor minutes, over the 4 I was asked to keep to**: one run of mine (looking up past festivals, about 1 second per festival) was stopped by my own time limit after one cell, and that is where the excess went. Programs and outputs: reviewer scratchpad, `rev/a1.py`, `a2.py`, `a3.py` with `.txt`.

### What I recomputed

| Matter | Record | Mine |
|---|---|---|
| choices of 7 of 16 that fix every square | 4,096 of 11,440 = .358 | the same, by listing all 11,440; also 4,096 = 4^3 x 4^3, the number of spanning trees of the complete 4 by 4 bipartite graph |
| share fixing all at 8 to 13 seen | .655 .835 .932 .978 .996 1 | .6545 .8350 .9321 .9780 .9956 1 |
| unseen squares fixed, 5 to 12 seen | .204 .406 .648 .809 .901 .954 .982 .996 | .2038 .4064 .6485 .8089 .9015 .9540 .9824 .9956 |
| the claim of 5.2 | fixed exactly if row and column hang together | right both ways. Connected: the alternating sum along the path. Not connected: the shift of one piece of the graph keeps every seen square and moves the asked one |
| hand grids 5.1, corner rules, memory 11 and 7.5, checks 8 against 9 and 14 = 14 | as written | all right by hand |
| exception hand case, least squares | 13.0 | 13.0 |
| shelf hand case 5.4 | (6, 11, 4) | right |
| always 10 minutes, one / two crews | 3.29 to 3.36; 2.85 to 2.92 | 3.21 to 3.30; 2.81 to 2.87 (1,000 festivals per cell) |
| nearest seen | 2.41 2.19 1.98 1.94; 2.39 2.15 2.12 1.98 | 2.40 2.21 1.97 1.86; 2.40 2.24 2.09 1.97 |
| told the sum | 1.45 .89 .38 .25; 2.49 2.18 1.92 1.59 | 1.45 .90 .39 .26; 2.53 2.24 1.88 1.71 |
| bell counted from past | 1.58 1.05 .52 .34; 2.22 1.97 1.81 1.57 | 1.58 1.06 .54 .34; 2.23 2.01 1.80 1.66 |
| rule never practised: told the sum; bell from both rules | 1.52 1.14 .83 .67; 1.53 1.17 .85 .70 | 1.56 1.12 .79 .70; 1.58 1.15 .83 .70 (600 festivals) |
| SCAN, Loula, Lake 2019 figures of section 6 | as written | all found in the text copies, also "about 5, 54, 93 %" in running text |

Not recomputed: every network row, "told both rules", "told the family", the exceptions run.

### Changes, in order of weight

1. **Two learners from the same past that are not networks.** Both see exactly what the reader sees (2,000 unlabelled past festivals, and that rows and columns may be exchanged) and neither is told a rule.
   - *Several bells instead of one* (a mixture of bell shapes fitted to the past grids; the number of bells chosen on 400 past festivals held back). One crew, 7 / 9 / 12 / 15 seen: 1.52 / .92 / .39 / .26 with two bells, against told the sum 1.45 / .90 / .39 / .26 and the reader's 1.51 / 1.11 / .53 / .46. So a learner from the past **gets the sum for nothing from 9 squares on**; the reader pays .1 to .2 minutes for not being told, the two bells pay nothing. The sentence "if the rule is known, build it in; practice adds nothing" needs this beside it. Two crews, six bells: 2.06 / 1.83 / 1.60 / 1.32. That is behind the reader at 12 and 15 squares (1.23 / .90) and no better than the plain network per festival there. The likelihood on held-back festivals was still climbing at six bells, the end of my list: widen it (12, 24) before the finals.
   - *Looking up past festivals*: every past grid turned in all 1,152 allowed ways, weighted by how well it fits the seen squares, width chosen on other festivals. Two crews, 7 seen, 120 festivals: **1.84**, the reader's 1.83. I have this one cell only. It will thin out with more seen squares; run it at 7 and 12.
   Both go into the main table and into the success line of section 8 ("the reader beats both plain networks, the bell, the bells and the look-up"). The honest reading so far: with two crews and 12 or more squares the reader is ahead of every learner from the past that I tried; at 7 squares a look-up does as well.
2. **What the pilot table may carry.** The rows used 80, 200, 400 and 1,000 festivals. Between batches of festivals the miss of one fixed rule moves by a standard deviation of .09 to .15 minutes at 80 festivals and .02 to .12 at 200 (told sum and six bells, all eight cells; at 80 festivals the range over batches at 7 squares, one crew, was 1.25 to 1.71). So a gap between an 80-festival row and a 200-festival row counts only above about .3, between two 200-festival rows above about .2. That leaves: told sum far ahead of nearest with one crew; told both rules ahead of the sum, the bell and nearest with two crews (not settled against the reader: gaps .08 to .14); reader ahead of the plain network per festival at 12 squares with two crews (.45). It does **not** carry "modestly best among the untold arms" at 7, 9 or 15 squares, and nothing about reader against joint plain network (gaps .05 to .27). The record says so itself; the summary line in section 18 and the answer of section 1 must wait for the finals. In the finals say whether a range is over festivals within one run or over the three runs, and show the three runs singly.
3. **Section 10 without the Nature article.** The coordinator's ruling stands above mine: the article is unread, and a document that was opened to stand in for it is a route around the refusal. So until the owner decides otherwise:
   - *Out:* everything whose only source is the authors' code page or the university release: 100,000 episodes, 80.7 and 82.4 %, 58.6 and 65.0 %, the "algebraic+biases" variant. They were also read through a summarising tool, which by the batch's own rule carries no number.
   - *May stand,* from papers read in their own right: Lake 2019 (99.95 against .03 %, and 16.64 against 7.71 % for longer outputs: found by me in the text copy), and Goodale and Mascarenhas 2026 as a paper about the published network, each statement marked as theirs: a standard transformer trained on episodes, each with a new small grammar; people were given the same task without any such practice; the best network was also trained towards people's answers; their own test of the published network.
   - Their test, worded exactly: strings made with seeds 1 to 100, each run over all pairings of words and colours; 51 right for every pairing, 24 partly, 25 never. Not "100 random strings, 51 perfect".
   - The page says in one visible sentence that the 2023 article could not be opened here, that no figure from it is printed, and whose account the description is. No quotation from the article through the reply.
   - The ledger records the order in which the pages were opened. If the owner rules that an unread paper may not be described through a reply either, section 10 keeps Lake 2019 and one sentence on the dispute. The catalogue line for this row names Lake and Baroni 2023: the coordinator adjusts it to what the page can carry.
4. **"Outside what was practised" is between two practised rules.** A share of .5 lies between .3 and .7 of the spread arm and between 0 and 1 of the two-rule arm. The record's order stands in my numbers as far as I could run it (told sum .79, one bell from both rules .83 at 12 squares). One result worth printing: the *several* bells from both rules are **worse** in between (1.59 / 1.27 / 1.04 / .85, against one bell 1.58 / 1.15 / .83 / .70): a learner that has settled on "one of two rules" pays when the truth lies between them, and the reader practised on both (.70) does not. Bells from the eight-share past: 1.50 / 1.08 / .75 / .65 against the reader's .56 at 12. Either call the section "Between the practised rules" and say that nothing outside was tested, or add one rule that is truly outside (the shorter of the two; or longer plus 1.5 times shorter) for the arms practised on the spread and on both. I advise the second, with one run.
   Also: **kappa is reserved** (round 1: slow-copy rate or condition number). Write the rule in words, "longer + share x shorter", with no letter.
5. **The shelf: a bad world is a failed search, and the past shows it.** My own version, 10 worlds, every crew seen with three of four partners. With 40 plain starts the best fit missed the true shelf in 6 of 10 worlds: loss on past evenings 1.2 to 2.4 where the true shelf has .45 (five readings times the noise variance), median miss on new pairs at 3 readings 2.04. Grouping the past evenings first (they fall into the 12 seen pairs, noise .3 against differences of minutes) and fitting 300 starts to the 12 averages: true loss in 9 of 10 worlds, median miss .13 (true shelf .06). One world stayed wrong, with loss 2.41: visible before any new evening is seen. So: print the loss on past evenings beside every shelf score, with .45 as the mark; give the search this simplest repair before the page says "unreliable"; and say that the remaining failure is one the director can see. The record's "worst world 4.52 / 5.07 / 1.78" then reads as a search that did not arrive, which is also what Alet's own method spends its effort on. The shelf is told the sum and that there are 4 + 4 crews: say so in the table of what each arm is told.
6. **What each arm saw.**
   - The joint plain network is trained on the seen squares of all 200 new festivals at once. It learns its joiner from them: that is learning across festivals without a past. Its score depends on how many new festivals are pooled. Print the number in the row name and run it at 1, 20 and 200 pooled festivals at 12 squares; the director of the story has one.
   - Why does the director not know how many crews work? In a theatre one would. Give the reason in the opening (a programme printer or a touring agency that gets timing sheets from many houses), or the label "told both rules: not something the director could know" is not believable.
   - "Told both rules" is computed by a sampler. Name it "told both rules (sampled)" and do not call it the best possible: at 7 squares the look-up reached 1.84 against its 1.93, inside the noise of change 2.
7. **Sources.** Alet's Table 1: the numbers in the record equal the extracted text, the table has no empty cell, and the paper's running text carries the sentences the page needs (sines: MAML ahead of BounceGrad, MOMA best; 1 to 4 points: BounceGrad ahead; new objects: about equal; new actions: MOMA ahead). Still compare with the page image in stage 2, because the bold marks ("not significantly different from best") are lost in text; if the image cannot be had, print the running text and no table. 230 training tasks against 162 possible: found. SCAN, Loula, Lake 2019: found as written.
8. **Smaller.** (a) Practice 1 uses glazes and clays; M40, published beside this lesson, is built on glaze. Take another story (primer and paint, drying times). (b) The memory control of final 3 needs its expected value beside it (nearest seen, about 2.0). (c) Say on the page that the reader is told which squares share a piece and that the first reader without this was weaker (the record has it). (d) Longer practice still helped a little: print the 6,000-step run.

### The author's questions

1. **Six more processor minutes: granted, to 28 in all**, because changes 1, 4 and 6 add work that I ask for. Conditions: add up after every call; the look-up at two cells and 100 festivals only (about 1 second per festival as I wrote it; a smaller set of turns is allowed if the page names it); the cut written in section 9 stays the fallback; at 25 minutes stop and ask.
2. **MLC without the article:** not as proposed. See change 3.
3. **The modest two-crew gain as the centre: yes**, with the centre named as the ladder it is: told the rule; learned from past festivals (bell, bells, look-up, reader); this festival alone (nearest, plain network). The reader is one rung of the middle group, ahead with two crews and many squares, behind the two bells with one crew. If the finals show the look-up or the bells level with the reader at every count, the page says "learning from past festivals helps, and here it needs no network".

### Computing limit for stage 2
28 processor minutes in all for this lesson (14.5 used), no card, NumPy through small.sh, no call over 10 minutes of slot time.


## Stage 2 (26 December 2026, second author, taking over after the design review)

The first author finished stage 1 and left. I read the brief, the terms (META round 37), this file with its review, the pilot programs in the scratchpad folder `compose/prog` and the reviewer's programs `rev/a1.py`, `a2.py`, `a3.py`. Everything below was written **before any final seed was run** (pasts and learners 201 to 203, lists 301 and 302, shelf worlds 401 to 412 are untouched at this point).

### S2.1 The reviewer's numbers, checked with my own programs

New programs (`public/learn-code/compose-meta/`: `festival.py`, `rivals.py`, `reader.py`, `plain_nets.py`, `shelf.py`), used-up seeds only: past seed 1, lists 97 and 98 drawn again with the new generator (so the festivals differ from the first author's and from the reviewer's). Outputs: `pilots/check_bells.txt`, `check_lookup.txt`, `check_timing.txt`, `probe.txt`, `shelf_check.txt`.

| Matter | Reviewer | Mine (200 festivals per cell unless said) |
|---|---|---|
| told the sum, one crew, 7 / 9 / 12 / 15 | 1.45 / .90 / .39 / .26 | 1.38 / .82 / .31 / .28 |
| two bells, one crew | 1.52 / .92 / .39 / .26 | 1.46 / .87 / .32 / .28 on the same festivals: .08 behind the told sum at 7 squares, .05 at 9, level from 12. Confirmed |
| six bells, two crews | 2.06 / 1.83 / 1.60 / 1.32 | 2.22 / 1.76 / 1.42 / 1.51 |
| larger mixtures, two crews | "still climbing at six, widen" | 12: 2.12 / 1.74 / 1.46 / 1.38; 16: 2.11 / 1.71 / 1.32 / 1.38; 24: 2.09 / 1.68 / 1.36 / 1.35; 32: 1.97 / 1.61 / 1.33 / 1.27. Held-back log density per festival −29.73 (2), −27.35 (8), −26.65 (16), −26.04 (24), −25.62 (32): **still climbing at 32** |
| one bell | 1.58 / 1.06 / .54 / .34 and 2.23 / 2.01 / 1.80 / 1.66 | 1.51 / .99 / .46 / .36 and 2.37 / 2.01 / 1.76 / 1.70 |
| look-up, two crews, 7 squares | 1.84 on 120 festivals | 1.98 on 100 festivals on which one bell has 2.46. Width chosen on 40 festivals of list 97 with both rules mixed (the reviewer tuned on two-crew festivals only, which tells the rule): .8 at 7 squares, 1.1 at 12, both inside the list .3 to 1.5 |
| look-up, two crews, 12 squares | not run | **1.21** on 100 festivals (one bell 1.80). The first author's reader had 1.23 at 12 on other festivals |
| look-up, one crew, 7 and 12 | not run | 1.55 and .57 (one bell 1.50 and .46): no gain with one crew |
| shelf, 10 worlds: searches that miss the true past loss | 6 of 10 with 40 plain starts, 1 of 10 after grouping | my worlds 0 to 9: 5 of 10 (past loss 1.80, 1.32, .69, .65, 2.36 against .42 to .47 for the true shelf); after grouping 2 of 10 (1.35, 1.26) and one at .51. In one world the plain search arrived and the grouped one did not |

A fault of mine found by this check: my first told-sum rule added two true/false tables, which gives "or" in NumPy; the numbers were absurd (58 minutes) and the fault was repaired before anything else was read from it.

What follows for the plan. (a) The look-up is level with the first author's reader at 12 squares as well as at 7; the success line must name it. (b) The list of mixture sizes is widened to 64. More than that I cannot pay for: one fit of sizes 2 to 32 took 115 processor seconds in the check, which I had not foreseen. If the held-back density still climbs at 64, the page says that the bells may have more to give. (c) The shelf gets a third search rule, fixed now: **of the two searches, keep the one with the lower loss on past evenings.** It uses nothing but the past.

### S2.2 Changes of the review, one by one

1. Bells and look-up are arms of the main table and of the success line (S2.4).
2. The pilot table on the page carries only the reviewer's three statements, as pilots. Answer and summary are written from the finals.
3. MLC: section 10 is rebuilt. Out: 100,000 episodes, 80.7 / 82.4, 58.6 / 65.0, "algebraic+biases", and every other statement whose only source was the code page or the university release. Stands: Lake 2019 as read; Goodale and Mascarenhas 2026 as a paper read in its own right, every statement about the 2023 network marked as theirs, their test worded as "strings from seeds 1 to 100, each run over all word-colour pairings: 51 right for every pairing, 24 for some, 25 for none". The page says in a visible sentence that we did not read the 2023 article and print no figure from it. Ledger with the order of opening: S2.7.
4. The share .5 case is titled "Between the practised rules". One rule outside is added for the readers practised on both rules and on the spread: **longer + 1.5 × shorter** (part times .5 to 8 minutes, average still 10). No letter for the share; kappa does not appear.
5. Shelf: past-evening loss beside every score, the mark .45 (five timings times the noise variance .09), grouping first as the repair, then the rule of S2.1 (c).
6. The pooled plain network names its pool: **1,600 new festivals** (all eight cells of the test list in one network). Run also with pools of 20 and of 1 at 12 squares. The opening gives the reason why the rule is not known: the planner works for a printing office that receives timing sheets from many houses, and the sheets do not say how many crews worked. "Told both rules" is called "(sampled)" and never "best possible".
7. Alet Table 1: decided at the browser step (S2.7).
8. Practice 1 becomes primer and paint (drying times). Memory control with nearest-seen beside it. The page says that the reader is told which squares share a piece and prints the first reader's pilot. The 6,000-step run: see the cut order.

### S2.3 Arms, lists, seeds (frozen)

World as in section 2, with the rule written as "longer + share × shorter". Test list 301: 200 festivals for each of one crew and two crews at 7, 9, 12, 15 seen squares (1,600 festivals); 150 festivals for each of share .5 and share 1.5 at the four counts. List 302: 300 festivals per rule at 12 squares for the exception. Every arm of a table is scored on the same festivals; where an arm runs on fewer, the table says on which.

| Arm | Group | Sees | Settings (all fixed on used-up seeds; none re-chosen on 301) |
|---|---|---|---|
| always 10 minutes | floor | nothing | |
| nearest seen | this festival alone | seen squares; which squares share a piece | none |
| plain network per festival | this festival alone | the same | decay .01, width 64, 400 steps, rate .01 (list 0, .003, .01, .03, .1 flat from .003 to .03, first author) |
| plain network, pair numbers | control | seen squares, not which share a piece | same; first 50 festivals per rule at 12 squares |
| one plain network for all 1,600 new festivals | learns across the NEW festivals | seen squares of 1,600 festivals, piece lists | decay 30, width 88, 3,000 steps, rate .003, 64 festivals a step (list .03 to 300 best at 30, first author). Pools of 20 (80 festivals) and of 1 (20 festivals) at 12 squares with the same settings, not tuned again |
| told the sum | told the rule | the sum, true spread 16/3 and noise | none |
| told both rules (sampled) | told the rule | both rules, ranges, noise | 70 sweeps, 35 kept, 73 grid points |
| one bell | learned from past festivals | 2,000 past grids, that rows and columns may be exchanged | counted |
| bells | learned from past festivals | the same | sizes 2, 16, 64; 1,600 past grids turned 8 times each; size by held-back density on the other 400; 40 rounds, one start |
| look-up | learned from past festivals | the same | all 1,152 turns; width .8 at 7 squares, 1.1 at 12; past 201; **two crews at 7 and 12 squares, first 100 festivals** |
| reader | learned from past festivals | the same, by practice with hidden squares | rate .02, width 32, 3 layers, 3,000 steps, 64 grids a step; pasts and seeds 201, 202, 203 |
| reader practised on sums only; on eight shares without .5 | controls | their own past (seed 201) | same |
| untrained reader | control | nothing | seed 201 |

One bell and bells are fitted to each of the three pasts, so that reader run r is compared with the bells of the same past. Look-up uses past 201 and is compared with reader run 201.

Between and outside (150 festivals per cell): nearest, told the sum, told this rule (sampled), told the family of shares 0, .25, .5, .75, 1 (sampled), one bell and bells from the two-rule past and from the eight-share past, readers practised on both, on sums, on the spread. All past 201.

Shelf: worlds 401 to 412; 200 past evenings from 12 pairings; 400 new evenings each of new and seen pairings; 1, 2, 3 timings; arms: average, nearest past evening, one bell, groups of past evenings, shelf with 40 plain starts, shelf with evenings grouped first (300 starts on the group averages), the better of the two by past loss, true shelf.

Exception: one seen square 4 minutes short; told the sum, the same with the most surprising square set aside (cut-off 4 spreads), nearest; with and without exception; one crew and two crews.

### S2.4 Success lines (frozen)

"Miss" in a table is the pooled figure of section 2. A comparison of two arms is the difference of their misses festival by festival (root of the mean squared error on that festival's unseen squares), averaged, with a 95% t interval over the festivals. For the reader the three runs are shown singly and the median run is quoted.

| Sentence | Written only if |
|---|---|
| A. With one crew, being told the sum beats every rule that uses this festival alone | told sum minus nearest, and minus the plain network per festival: interval below 0 at all four counts |
| B. The sum comes free from the past | one crew, each of the three pasts: bells minus told sum has its whole interval inside ±.10 minutes at 9, 12 and 15 squares. Otherwise the page prints what the bells pay |
| C. The reader pays for not being told, with one crew | reader minus told sum: interval above 0 at all four counts in all three runs |
| D. Practice gives something that the other learners from the same past do not (two crews) | at 9 and at 12 squares, in all three runs, reader minus X has its interval below 0 for X = plain network per festival, pooled plain network, one bell, bells of the same past; and at 12 squares for X = look-up (run 201). If it holds against the two plain networks and the one bell but not against bells or look-up, the page's answer says: learning from past festivals helps, and here it needs no network. If it fails against a plain network, the answer says so first |
| E. Learning from the past beats this festival alone (two crews) | the best of bells, look-up, reader minus the better plain network: interval below 0 at 12 squares |
| F. Between the practised rules, practice on both carries over | share .5, 12 squares: reader (both) at least .10 minutes below one bell (both), interval below 0 |
| G. A learner that settled on one of two rules pays in between | share .5, 12 squares: bells (both) minus one bell (both): interval above 0 |
| H. Outside the practised rules practice still helps | share 1.5, 12 squares: reader (both) or reader (spread) minus told sum AND minus one bell: interval below 0. Otherwise: "no gain outside" |
| I. The shelf answers for pairings that never happened | median over 12 worlds of the miss at 3 timings on new pairings, shelf chosen by past loss, at most .30 minutes, and below nearest past evening and one bell in at least 10 of 12 worlds. The number of worlds whose past loss stays above .60 is printed for each search |
| J. Setting the odd square aside helps | one crew, with exception: interval of (set aside minus told sum) below 0; without exception the pooled miss moves by less than .05 |

Could come out otherwise: D may fail against bells or look-up (the check points that way at 7 to 12 squares). The pooled plain network may tie the reader at 15 squares. F may fail on the new festivals. H is open. The shelf may miss the true loss in more worlds than the check. "Set aside" may hurt with two crews (on throw-away festivals it did).

### S2.5 Computing

Limit 28 processor minutes, stop and ask at 25. Used before me 14.5 minutes (870 s). Mine so far: timing 11.8 s, look-up check 72.3 s, bells check 118.7 s, probe 3.7 s, shelf check 10.7 s, smoke test of the final programs on throw-away seeds 1.9 s: **1,089 s = 18.2 minutes in all.** 411 s are left before 25 minutes.

Plan, with measured speeds (reader 5.5 ms a step, bells 4.5 ms per bell and round, look-up 110 ms per festival, plain per festival 9 ms a step for 200 festivals, pooled 3.7 ms a step): readers 3 × 17 + 17 + 17 = 84 s; bells 4 pasts × 15 = 59 s; look-up 22 s; plain per festival 29 + 4 s; pooled 11 + 17 + 20 = 48 s; told rules 21 s; filling and scoring 8 s; shelf 13 s; exception and hand cases 3 s. **About 290 s**, which ends near 23 minutes.

Cut order if a job costs more than planned, first cut first: (1) the 6,000-step reader is not run (33 s); the page prints the first author's pilot of 2,000, 4,000 and 6,000 steps, marked as a pilot; this cut is taken from the start and undone only if 60 s are left at the end; (2) pools of 1 dropped, pools of 20 kept; (3) told the family dropped; (4) the first author's cut: nothing left of it, the sums-only reader has one run already.

### S2.6 Finals (run after S2.1 to S2.5 were written) and what became of each line

Raw scores: `public/learn-code/compose-meta/runs/`; digest of every difference: `pilots/digest.txt`; numbers with full digits: `results.json`.

| Line | Outcome |
|---|---|
| A | held: told sum minus nearest −1.00 to −1.63, minus plain network −.07 to −.22, all intervals below 0 |
| B | held: 64 bells minus told sum at 9, 12, 15 squares, three pasts: every interval inside ±.08 (largest end .08). At 7 squares the bells are .10 to .13 behind |
| C | held: reader minus told sum +.11 to +.39, all intervals above 0, three runs |
| **D** | **failed.** The reader beats both plain networks and the one bell at 9 and 12 squares in all runs. Against the 64 bells of the same past: 9 squares −.00 [−.08, .07], +.07 [.01, .14], +.05 [−.02, .12]; 12 squares +.05 [−.04, .14], +.06 [−.01, .14], −.02 [−.10, .06]. Look-up minus reader (100 festivals, past 201): −.07 [−.12, −.01] at 7, −.10 [−.18, −.02] at 12. The page's answer follows the consequence written in S2.4. The coordinator was told before the page was written and approved that wording with seven conditions (all applied) |
| E | held: look-up, bells and reader each below the plain network per festival and the per-count network at 12 squares |
| F | held: reader (both) .69 against one bell .83; −.12 [−.17, −.07] |
| G | held: bells (both) minus one bell (both) +.10 [.02, .19] |
| **H** | **failed:** outside (longer + 1.5 × shorter, 12 squares) reader (both) minus told sum +.20 [.15, .25], reader (spread) +.38 [.33, .44]. Page: no gain outside, a loss |
| I | held: median .18 at 3 timings; below nearest and bell in 12 of 12 worlds; past loss above .60 in 5 (plain starts), 1 (grouped), 0 (lower past loss) of 12 worlds |
| J | held: −.63 [−.71, −.55]; without exception nothing set aside |

Departures, all on the page: (1) the planned pooled network of 1,600 festivals scored 1.18 / 1.85 at 12 squares; a network per number of seen squares (400 festivals) was added after seeing that and is marked so; no sentence about the reader rests on the under-trained one. (2) The remark on 15 squares is marked "seen afterwards". (3) The 6,000-step run of the final reader was cut (cut 1); the first author's trial at 2,000 and 6,000 steps is printed as an earlier trial. (4) Pools of 1 ran on 20 festivals (planned so), pools of 20 on 80.

Computing after the plan: readers 84.1 s, bells 60.4 s, exception 0.6 s, main 14.4 s, plain per festival 19.9 s, pooled 46.6 s, look-up 23.2 s, between 32.1 s, shelf 12.6 s, pooled per count 49.9 s; tests, hand cases, checks and result building about 12 s. **Total about 1,445 s = 24.1 processor minutes of 28.** No training after the coordinator's "no more training".

### S2.7 Source ledger for stage 2, with the order of opening as far as it can be established

| Source | What the files show | Used on the page for |
|---|---|---|
| Lake and Baroni 2018 (arXiv 1711.00350 v3) | text copy `compose/papers/scan.txt`, written 26 Dec 07:48 by the first author. I searched it for every figure of the table: 20,910; 99.8; 99.7; about 5, 54, 93; 90.3; 90.0; 1.2; 0.08; 38.3; 77.8; 88.4; 20.8; 13.8; "up to 22 actions", "24 to 48": all found in running text | section 4 |
| Loula, Baroni, Lake 2018 (1807.07545) | `loula.txt`, 07:48: 98.43% and 2.46% found (printed as 98.4 and 2.5) | section 4 |
| Lake 2019 (1906.05381) | `metaseq.txt`, 07:48: 99.95, 0.03, 16.64, 7.71 and the withheld assignment found | section 10 |
| Alet et al. 2018 (1806.10166 v2) | `alet.txt`, 07:48: running text of 4.1 and 4.2, "162 possible", "230 randomly selected tasks" found. Page image: opened once in the browser pane on 26 Dec (one tab); the viewer showed pages 1 and 2 and then could not be scrolled or clicked further, so Table 1 was never seen as an image. **No figure of Table 1 is printed; running text only, and the page says why** | section 9 |
| Wiedemer et al. 2023 (2307.05596), Schug et al. 2024 (2312.15001) | `wiedemer.txt`, `schug.txt`, 07:48; Schug's three conditions found as (i) compositional support, (ii) connected support, (iii) no overparameterisation | one paragraph in section 10 |
| Goodale and Mascarenhas 2026 (2606.14512 v1) | `goodale.txt`, 07:49 (last of the copies). Read by me in the parts used: section 2.1 and 2.2 (their description of the task, of the people's experiment, of the training), section 3.1 (seeds 1 to 100, all label-colour pairs, 51 / 24 / 25), 3.3 (lengths 2 to 8, copying), and the passage on the top-performing network | section 10, every statement about the 2023 network marked as theirs. Their quotation from the article is not repeated |
| Lake and Baroni 2023, Nature | **unread.** The first author's ledger says the page answered 503 twice. No file of it exists. Not opened by me | named only; the page says it was not read and prints no figure from it |
| Authors' code page (github.com/brendenlake/MLC) and the university release (EurekAlert 1005305) | no file of either exists in the scratchpad; the first author's ledger says "through a fetched summary". **Whether they were opened before or after the two 503 answers cannot be established from the files.** Not opened by me | nothing. Everything sourced from them is off the page (100,000 episodes, 80.7 / 82.4, 58.6 / 65.0, "algebraic+biases"); `check_claims.py` fails if one of these returns |

Not carried over from the design: the MLC drawing as a strip of "the" 2023 episode became a generic episode with made-up words of our own, and the caption says so.
