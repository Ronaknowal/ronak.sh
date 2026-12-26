# In-Context Learning as Meta-Learning: research and design (M28)

Stage 1, 26 December 2026. Topic id `in-context-learning-as-meta-learning` (exists, planned). Short name icl-meta, port 7643, dist-iclmeta.

## 1. The reader's question and the answer

**Question.** Nobody told the model to learn from the examples in its prompt, and no weight changes while it does so. Under which training does a network start to use its context instead of only remembering, and when does it lose that again?

**Answer in plain words.** Ordinary training only asks: guess the next item well. A network can do that by *remembering* (what this guest always drinks) or by *looking up* (what this guest ordered earlier tonight). It starts to look up when two things hold: the same item comes back within a sequence, so that looking up pays at all, and remembering is slow, because there are very many items or because their answers change. If remembering later becomes perfect, the training score no longer rewards looking up, and the ability can fade although the score keeps improving. It is needed for good only where memory can never be enough: answers that change, or guests who keep being new.

**Simple rival.** "Copy the order of the guest who looks most alike tonight" gets 0.98 to 1.00 on new guests in this world without any training. The trained networks do not beat it there. The lesson says so in the opening, in sections 2, 4 and 9, in the closing table and in Readiness. The point is not that the network is better; it is that nobody asked for the ability and it appeared, or did not.

## 2. World

**The new barman.** A town bar. A guest comes to the counter; the barman sees a face and must name the drink before it is ordered. Each regular has a *usual*. On some evenings guests come back for a *second round* and take the same again. The barman can know drinks in two ways: by heart, or from tonight's list.

- A face is 32 numbers; a look at it is the face plus fresh noise. There are 8 drinks. An evening has 9 orders: 8 on the list and one asked, though training scores all 9 guesses.
- Dials: p = chance that an order is a second round (a copy of a random earlier order of tonight), C = regulars in the town, c = chance that a first order of the evening is not the usual, and a = skew of visits (0: all regulars equally often; 1: Zipf).
- Checked against the taken list in sm-terms.md: bar, barman, guests' usual are free. M6 has drinks kiosks (how much to stock), another question; no kiosk appears here.
- Correspondence to a language model, said once: order = word pair, evening = document, second round = a name that comes back in a text, usual = a fact learned in training.

**Three tests, always apart** (nothing is trained on them):

| Test | How | What it shows |
|---|---|---|
| **New guest** | 8 strangers with random drinks, one comes back | only the list helps; guessing 1/8, any drink from the list about 0.23 |
| **The usual** | 9 different regulars, the asked one is not on the list | only memory helps; guessing 1/8 |
| **Changed order** | a regular took something else tonight and comes back | two scores: *tonight* (list) and *habit* (memory). They need not add to 1 |

Fourth reading, no extra run: on "the usual", split by whether the right drink happens to stand on the list. A gap means memory that leans on the list (Singh et al. 2025 call it context-constrained).

## 3. The story, section by section

1. **The barman's second evening** (opening, visible). A stranger orders tea, returns, and the barman says "tea again?". No one had taught him to do so. Then the same with a language model's prompt. The question. The simple copying rule is named at once.
   *Bridge: he could answer from memory or from the list; from outside both look the same.*
2. **Two ways to be right.** Remembering and looking up on one evening by hand. An ordinary score cannot tell them apart, since both answers agree on second rounds. Hence the three tests. Table of the rules nobody trained (copy, book of regulars, any drink on the list) on the tests.
   *Bridge: training never shows these tests. What does the training score itself ask for?*
3. **What each way costs.** Loss of guess, list only, book only, both: exact numbers (section 5.1). With fixed usuals a perfect book reaches 0 and the list then adds nothing. With changing orders the list saves 0.395 per order for ever.
   *Bridge: the end is clear, but nobody starts at the end. Which way is learned first?*
4. **What the evenings must look like.** Main experiment: the dials turned one at a time, same training length and same search. Result figure: small panels, one per make-up, all seeds. Chan et al.'s findings beside it (images, 12 layers), and what differs.
   *Bridge: with 1,024 regulars there were just as many second rounds as with 16,384. Why did only the bigger town make it look up?*
5. **A race.** Two-knob model by hand: one shared habit, C separate memories. Every second round trains the habit, one regular's memory is trained only by his own visits. Both live on the same remaining error. Lab "The race". What it leaves out: the habit has to be built first, which is why C = 1,024 fails in the network and not in the two-knob model. Nguyen and Reddy's threshold and their two-sided seeds.
   *Bridge: "the habit" is one knob here. What is built in a real network?*
6. **What is built: match, then copy.** Induction head: [A][B] ... [A] gives [B]; one head marks each drink with the face before it, a second compares and copies. Drawn on the evening. Read off our trained networks, then GPT-2 small on random words repeated, with heads switched off and, as control, equally many others of the same layers. Olsson et al., and what is only correlation there. One sentence: M29 asks which computation such parts can carry out beyond copying.
   *Bridge: once built, does it stay?*
7. **When it fades.** The town of 4,096: look-up rises, then falls while the training score still improves. Control arm: same town, changing orders. Reason from section 3: nothing in the score holds it. What the race model does not show (without decay on the habit it stays); so fading is not explained by the race alone. Singh 2023, Singh 2025, Anand 2024 (Pythia 1.4B: unseen tokens only). Early stopping by the training score picks the wrong moment for new guests.
   *Bridge: a barman who has both memory and list, how should he weigh them?*
8. **Looking up as guessing what kind of evening it is.** Bayesian view: two kinds of evening, forecast by hand (section 5.3). Xie et al.: pretraining on documents with a hidden topic gives this behaviour, with conditions. Limits: a kind never seen stays impossible for this belief; the order of examples should not matter, and the average of tomorrow's forecasts should equal today's (Falck et al. test this on language models and find violations). Raventós and Wurgaft: below a number of tasks a network acts like the past list, above it like a general rule.
   *Bridge: all of this was in small networks. What is known about the large ones?*
9. **Large language models: what is known.** Table (section 6). Label flips: Min, Yoo, Wei, Kossen, Pan side by side, with the reason why they can all be right: they measure different things (accuracy or probabilities, small or large, random or always wrong labels). GPT-2 small on the lesson's three tests as a small honest check.
10. **Back at the bar.** Answer, table of make-ups against tests with rivals, what to check in one's own model: test new, known and changed separately.

Needs: 2 needs only "loss" and "score"; 5 needs a gradient step; 6 needs attention (refreshed in one drawing); 8 needs Bayes' rule (done in odds). First-pass route: 1 to 5, 7, 10. Deeper: 6, 8, 9.

## 4. Overlaps

| Idea | Where taught | Here |
|---|---|---|
| Attention, blocks | Self-Attention & Multi-Head Attention; Transformer Block Architecture | one drawing as reminder |
| Next-word training | Causal Language Modeling (Next-Token Prediction) | one sentence and link |
| Names dealt anew force reading | M20, section 4 | link; new here: what happens when names stay fixed |
| Nearest example in the support set | M9, K-Nearest Neighbors | link; is the copying rival here |
| Trained on purpose over tasks | M27 | contrast in two sentences |
| Learning inside a state | M25 | link |
| Fast weights, attention as a written table | M21 | link |
| By heart against from the examples, in meta-learning | M39 | link. There the training is over tasks; here over plain sequences |
| Gradient steps inside, task and function vectors | M29 | one sentence |
| Prompt, probe or fine-tune | M30 | link |
| Inner and outer loop | M1 | reminder: training = outer loop, reading the evening = inner loop |
| Induction heads, data make-up, transience, label flips | nowhere published | new here |

Searched all topics, labs and the catalogue. No published lesson teaches in-context learning or induction heads. The brief's "published prompting lesson" does not exist: *Prompt Design Fundamentals* is planned. Also planned: **In-Context Learning Theory** in another module, whose title covers sections 5 and 8. To be settled by the coordinator.

## 5. Derivations

### 5.1 What each way costs (perfect eyes, n = 8 earlier orders, L = 8 drinks)

Order 1 is always a first visit, orders 2 to 9 are second rounds with chance p. Share of second rounds s = 8p/9; for p = 0.5 it is 0.444. "First visit" here means not a copy, so by chance a regular could be drawn twice only as a copy: the program draws the 9 first guests distinct.

- Guess: ln 8 = 2.079.
- List only: (1 − s) ln 8 = 1.155.
- Book only: H(c) = −(1 − c) ln(1 − c) − c ln(c/7). H(0) = 0; H(0.2) = 0.890.
- Both: (1 − s) H(c) = 0 or 0.494.
- What the list still saves when the book is perfect: s H(c) = **0** for c = 0, **0.395** for c = 0.2.

Conditions: faces never confused, book complete, and the reader knows whether the guest was already here. These are floors, not what a network reaches.

Consequence used in 7: with c = 0, on a changed order the training data do not say who is right. Such an evening has chance 0 in training, so both answers fit the data equally well. With c > 0 the list is right for certain, because a second round is a copy.

### 5.2 The race, two knobs

Two drinks, scores as log-odds. w = shared habit "say what stands on the list for this face"; m = memory of one regular. Loss of a second round ln(1 + e^−(w+m)), of a first visit ln(1 + e^−m). One visit, step η:

- dw/dt = η p σ(−(w + m))
- dm/dt = (η/C) [p σ(−(w + m)) + (1 − p) σ(−m)]

At w = m = 0: slopes ηp/2 and η/(2C), so their ratio is **pC**. Both contain the remaining error, so whoever is first slows the other down on second rounds.

Solved numerically, η = 0.1 (own model, simplified from Nguyen and Reddy 2024, who also model how the matching sharpens):

| p | C | no decay: memory passes the habit at visit | decay 0.001 on w |
|---|---|---|---|
| 0.5 | 10 | 8,200 | 3,400 |
| 0.5 | 100 | 1.5 million | 31,000 |
| 0.5 | 1,000 | not within 10 million | 303,000 |
| 0.1 | 100 | 64,000 | 10,000 |
| 0.9 | 100 | not within 10 million | 150,000 |

Limits, on the page: the habit is one ready-made knob, a network must first build it (their model: matching sharpness β, slope ∝ w e^β, hence the long wait and the sudden rise). Without decay w never falls here. Any fall in the network without weight decay therefore has another cause than this model contains.

### 5.3 Two kinds of evening (Bayes by hand)

Match night: beer 3 in 4. Quiz night: beer 1 in 4. Equally frequent. After beer: odds 3 to 1, belief 0.75, next beer 0.75·0.75 + 0.25·0.25 = 0.625. After beer, beer: belief 0.9, forecast 0.70. After beer, beer, tea: back to 0.625.

- Fairness test of a belief: average of tomorrow's forecasts = 0.625·0.70 + 0.375·0.50 = 0.625, today's forecast. (The property Falck et al. test.)
- Limit: on an evening kind with 95 beers in 100 the forecast stops at 0.75, however long the list. A belief can only choose among kinds it has.

### 5.4 Rules nobody trained (simulated, NumPy, 4,000 evenings, noise 0.5)

| Rule | New guest | The usual | Changed: tonight | Changed: habit |
|---|---|---|---|---|
| Copy the most similar face | 0.999 | 0.12 | 0.999 | 0.00 |
| Book of all regulars (upper limit, made from the true faces) | 0.12 | 1.00 | 0.00 | 1.00 |
| Any drink from the list | 0.23 | 0.12 | 0.24 | 0.11 |
| Best possible with both (list if the guest was here, book otherwise) | 1.00 | 1.00 | 1.00 for c > 0; undecided for c = 0 | |

With noise 1.0 copying gives 0.92 and exact matching 0.94, the book 0.90 for 4,096 regulars. Noise 0.5 is chosen so that both ways are nearly perfect and neither is favoured by eyesight.

## 6. Large and small: table for section 9

| Statement | Small networks | Large language models |
|---|---|---|
| Bursts and many rare classes bring looking up | shown by changing the data (Chan; Reddy; ours) | not shown this way. Nearest: GPT-2 models (117 million to 1.6 billion weights) trained further on text without its parallel phrases lose 51 % of their in-context accuracy (relative), against 1.5 % for random removal (Chen 2024) |
| Sudden arrival with induction heads | cause shown in small attention-only models (Olsson; Reddy) | co-occurrence over 34 models, no switching off in full-size ones (Olsson) |
| Induction heads carry it | yes in two-layer models | disputed: switching off 1 to 3 % of heads costs up to about 32 % on abstract pattern tasks (Crosbie, Llama-3-8B, InternLM2-20B); little beyond random heads once function-vector heads are set aside (Yin, 12 models of 70M to 7B) |
| It fades | shown (Singh 2023, 2025; ours if the finals agree) | only partly known: in Pythia 1.4B the ability on unseen tokens spikes and falls (Anand, appendix C.2) |
| It is Bayesian | near it under conditions (Xie; Raventós: yes or no by number of tasks) | violations in certain settings (Falck) |
| Labels in the prompt matter | yes by design | disputed, see next table |

| Paper | What was measured | Finding |
|---|---|---|
| Min 2022 | accuracy, random labels, 12 models | drop of 0 to 5 points; format, label words and kind of text matter more |
| Yoo 2022 | same question, finer, 17 data sets | average 0.309 % accuracy per % of wrong labels in one setting; up to 80 points on one set (GPT-J) |
| Wei 2023 | all labels flipped, by size | small models hardly change; text-davinci-002 falls from 90.3 % to 22.5 % |
| Pan 2023 | recognising the task or learning it | recognising does not grow with size and examples, learning does |
| Kossen 2023 | probabilities, not only the top answer | labels almost always matter; the prior preference is not fully overcome |

## 7. Pilots (town seeds 0 to 3, one card)

Two-layer transformer, width 64, 4 heads, tokens face, drink, face, drink, ..., face; places learned; 128 evenings a step; Adam, step 0.001 with warm-up over 200, clipping at 1, **no weight decay**. Tests on 512 evenings each, standard error of one number up to 0.022.

**Pilot 1**, 11 make-ups × 2 seeds, planned 6,000 steps, stopped by its time limit at step 2,750. Both seeds shown.

| Make-up (p = 0.5, c = 0 unless said) | New, best on the way | New, end | The usual, end | Changed: tonight / habit, end |
|---|---|---|---|---|
| C = 64 | 0.16 / 0.17 | 0.16 / 0.11 | 1.00 / 1.00 | 0.00 / 1.00 both |
| C = 256 | 0.21 / 0.19 | 0.12 / 0.16 | 1.00 / 1.00 | 0.00 / 1.00 both |
| C = 1,024 | 0.24 / 0.28 | 0.14 / 0.13 | 0.99 / 0.98 | 0.00 / 1.00; 0.01 / 0.98 |
| **C = 4,096** | **0.83 / 0.83** (steps 682, 1,250) | **0.54 / 0.63** | 0.67 / 0.68 | 0.47 / 0.41; 0.52 / 0.34 |
| C = 16,384 | 0.89 / 0.99 | 0.89 / 0.99 | 0.17 / 0.19 | 0.89 / 0.02; 0.99 / 0.00 |
| C = 1,024, p = 0 | 0.17 / 0.15 | 0.11 / 0.12 | 0.98 / 0.99 | 0.00 / 0.99 both |
| C = 1,024, p = 0.2 | 0.18 / 0.21 | 0.13 / 0.12 | 1.00 / 1.00 | 0.00 / 0.99 both |
| C = 1,024, p = 0.8 | 0.36 / 0.32 | 0.21 / 0.17 | 0.98 / 0.98 | 0.02 / 0.97; 0.01 / 0.97 |
| **C = 1,024, c = 0.2** | 0.85 / 0.80 | 0.84 / 0.77 | 0.94 / 0.94 | 0.74 / 0.25; 0.72 / 0.26 |
| C = 1,024, c = 1 | 0.99 / 0.99 | 0.99 / 0.98 | 0.09 / 0.06 | 1.00 / 0.00 both |
| C = 4,096, Zipf 1 | 0.45 / 0.36 | 0.43 / 0.36 | 0.89 / 0.89 | 0.13 / 0.81; 0.10 / 0.81 |

"Best on the way" is the highest of 35 marks, so it is a little flattered. "Any drink from the list" gives 0.23, so nothing below about 0.3 counts as looking up. The usual split by "drink on the list or not" shows no gap at the end in any make-up with fixed usuals (0.66 / 0.70 and 0.69 / 0.65 at C = 4,096): the list-leaning memory of Singh et al. 2025 does not appear in this pilot. In the town of 4,096 the training loss goes on falling (1.10 at step 1,000, 0.57 at step 2,750) while the new-guest score falls. All of it without weight decay.

What the pilot changed: the expected story "bursts bring it" is too short. Second rounds alone bring hardly anything at C ≤ 1,024 (at most 0.36, with p = 0.8, and it fades). Changing only one order in five brings looking up in the same town of 1,024.

**Pilot 2** (three make-ups, step sizes 0.001 and 0.003, seeds 2 and 3; asked for 6,000 steps, stopped by its time limit at 2,250). Highest = highest of marks smoothed over three neighbours.

| Make-up, step size | New: highest, end | The usual, end | Changed at the end: tonight / habit | Training loss, end |
|---|---|---|---|---|
| C = 4,096, 0.001 | 0.88, 0.67; 0.86, 0.70 | 0.61; 0.61 | 0.63 / 0.25; 0.63 / 0.24 | 0.68; 0.67 |
| C = 4,096, 0.003 | 0.87, 0.54; 0.89, 0.55 | 0.79; 0.77 | 0.36 / 0.55; 0.40 / 0.50 | 0.39; 0.39 |
| C = 4,096, c = 0.2, 0.001 | 0.96, 0.94; 0.95, 0.92 | 0.41; 0.42 | 0.94 / 0.03 both | 1.06; 1.07 |
| C = 4,096, c = 0.2, 0.003 | 0.91, 0.89; 0.95, 0.88 | 0.63; 0.61 | 0.87 / 0.06; 0.90 / 0.05 | 0.91; 0.93 |
| C = 16,384, 0.001 | 0.99, 0.99; 0.98, 0.98 | 0.15; 0.20 | 0.98, 0.99 / 0.00 | 1.17; 1.18 |
| C = 16,384, 0.003 | 0.98, 0.98; 0.99, 0.98 | 0.18; 0.21 | 0.98 both / 0.00 | 1.17; 1.17 |

What it says:
- Fading in 6 of 6 networks with C = 4,096 over both pilots (0.16 to 0.34 below the highest), in 0 of 4 with changing orders (0.02 to 0.07), in 0 of 4 at C = 16,384. All without weight decay.
- Changing orders also slow down memory, so F against B is not a clean control by itself. **Compared at equal memory** it still holds (step 0.003): when the usual is at 0.61 to 0.64, new guests get 0.58 and 0.64 in B, but 0.88 and 0.89 in F.
- The fall in B begins while the usual is only about 0.35 right, that is, while the list would still save loss. The floor argument of 5.1 says why nothing holds the ability at the end, not why it starts to go so early. Stays open on the page.
- First stage in every arm: "any drink from the list" (new 0.25 to 0.3). On the usual the same stage is a trap: right 0.23 when the drink happens to stand on the list, 0.01 when not.
- Attention at the end (new guests): in the first layer two to four of the four heads look from each drink one step back to its face (0.78 to 0.99); in the second layer all four look from the last face to its own earlier drink (0.65 to 0.75 at C = 16,384, 0.28 to 0.56 at C = 4,096; spread over nine drinks and faces it would be 0.06). So match-then-copy is visible, and weaker after fading. The heads off test is still to be done.

**Pilot 3, GPT-2 small** (weights from the local store, read only; answers taken from 31 capitals; 300 prompts of six lines `country: capital`; one seed of prompts):

| | Random words, second pass: right | New (invented names) | The usual | Changed: tonight / habit |
|---|---|---|---|---|
| GPT-2 small | 0.988 | 0.26 | 0.86 | 0.04 / 0.57 |
| untrained copy | 0.00 | 0.04 | 0.05 | 0.03 / 0.05 |
| 4 heads with the strongest look at "the word after the earlier copy" off | 0.65 | 0.10 | 0.85 | 0.00 / 0.68 |
| 4 other heads of the same layers off, 3 draws | 0.988 to 0.989 | 0.20, 0.33, 0.23 | 0.86 to 0.87 | 0.04, 0.06, 0.04 / 0.50, 0.57, 0.55 |
| 8 off | 0.17 | 0.08 | 0.87 | 0.00 / 0.73 |
| 8 others off, 3 draws | 0.987 to 0.989 | 0.17, 0.24, 0.25 | 0.83 to 0.88 | 0.03, 0.11, 0.04 / 0.52, 0.46, 0.59 |

Off = its output replaced by its average over prompts and places. Guessing among 31 is 0.03, any capital from the list 0.17. So a 2019 model of 124 million weights repeats random words almost perfectly, uses the list a little for invented names, and answers from memory when the list disagrees. The other five lines are true facts, so "follow the usual rule" is a fair reading of that prompt: said on the page.

## 8. Experiment plan (fixed now; no final seed has been run)

**Make-ups** (all p = 0.5, c = 0, a = 0 unless said), 8 arms:

| Arm | Dials | Question |
|---|---|---|
| A | C = 1,024 | small town |
| B | C = 4,096 | base |
| C | C = 16,384 | big town |
| D | C = 4,096, p = 0 | no second rounds: is recurrence needed? |
| E | C = 4,096, p = 0.2 | few second rounds |
| F | C = 4,096, c = 0.2 | control for the fading: list stays useful for ever |
| G | C = 4,096, c = 0.875 | drinks dealt anew |
| H | C = 4,096, a = 1 | few regulars often, many rarely |

- **Search:** step size 0.0003, 0.001, 0.003 for every arm, town seed 21, full length. Chosen by the lowest training loss over the last tenth of the steps, because that is what an ordinary trainer sees. If an edge wins in any arm, the list is widened for all arms. All three rows of every arm are printed on the page or in its note, since the moment of rise and fall depends on the step size.
- **Finals:** town seeds 31 to 35, five networks an arm, 3,000 steps (2,500 if the time is not extended; the pilot shows the fall by then at step size 0.003). Tests at about 40 fixed marks, 512 evenings each. Reported: every seed as a line, the mean with a t interval (4 degrees of freedom), counts such as "4 of 5".
- **Definitions fixed now.** *Looks up*: new-guest score above 0.5 at some mark (any drink from the list gives 0.23). *Fades*: the last mark is at least 0.15 below the highest of marks smoothed over three neighbours (pilots: fading arms 0.16 to 0.34, others at most 0.07; the limit was set after seeing the pilots). *Remembers*: the usual above 0.5.
- **Success for the main claim:** B looks up in at least 4 of 5 and fades in at least 4 of 5; F looks up and does not fade in at least 4 of 5; paired difference F − B in the final new-guest score excludes 0. Second reading, fixed now: the same difference at equal memory, at the first mark where the usual reaches 0.6 in both. A never looks up in 5 of 5.
- **What could come out otherwise, and what the page then says.** Seeds of B split: show the split, tell it as Nguyen and Reddy's border, drop "fades" to a count. B does not fade within the length: "not within N steps", and transience is told from Singh with our pilot disclosed. F fades too: then the reason in section 3 is wrong or not enough, and section 7 says that. C begins to fade: good, it is the same story later. H does both: Chan's sweet spot; if it does only one, say so.
- **Not claimed:** that weight decay causes or prevents fading (no arm for it), that the numbers of regulars carry over to other networks.
- **Parts of the network:** for the finals of B at its highest mark and at the end, and F at the end: look of the last face at its own earlier drink, per head; then each head switched off once. No training, a few seconds.
- **GPT-2:** repeat pilot 3 with new prompts (seed 101) and 10 draws of other heads for 4 and 8 heads.

## 9. Computing time

Limit 30 minutes for design and lesson; stop and ask at 24.

| Call | Minutes (whole slot) |
|---|---|
| pilot 1, 300 steps (timing) | 0.9 |
| GPT-2, first try, failed: memory limit, a loss over 64 long rows at once | 2.1 |
| pilot 1, 2,750 steps | 4.1 |
| GPT-2 | 2.7 (0.9 inside, the rest loading) |
| pilot 2 | 3.2 |
| NumPy: rules, race, hand checks (estimate, not timed one by one) | about 0.5 |
| **Total** | **about 13.5** |

A step took 84 ms with 22 networks and 75 ms with 12, on a hot and shared card: the cost hardly depends on the number of networks. So the finals run as one stack. Estimate at about 90 to 100 ms: search 24 networks × 2,500 steps 3.5 min, finals 40 networks × 2,500 steps 4.2 min, heads and GPT-2 again 3 min: total about 24, exactly the stop line. **Asked for: 10 more minutes**, which gives 3,000 steps and room for one repeat. Before the finals, evenings are drawn many steps at once, which should save time (not measured). Memory: 0.92 GB with 22 networks at the first version, 0.51 GB with 12 now; 40 networks must be measured first and, if over 1 GB, split in two stacks. GPT-2 took 1.05 GB, slightly over the 1 GB rule: smaller batches in stage 2.

## 10. Drawings

1. The counter: tonight's list on the left, the book of regulars on the right, one guest asked (opening).
2. One evening with the three tests, arrows only to what can help (2).
3. Four bars of loss for c = 0 and c = 0.2, floors by hand (3).
4. Eight small panels, new guest and the usual over steps, all seeds (4).
5. Two knobs rising, remaining error shaded (5).
6. The match-and-copy trace: face, drink, ..., face, two steps (6); real head picture beside it.
7. B against F over steps with the training loss below on the same axis (7).
8. Belief bar and forecast after each order; ceiling line at 0.75 (8).

## 11. Labs (each shows a result at once)

- **Ask the barman** (2): choose an evening, the three rules answer live; swap a drink on the list and see which rules follow.
- **The race** (5): sliders p, C, decay; knobs and remaining error over visits, solved in the browser.
- **Step through training** (4 and 7): slider over saved marks of the final runs; choose arm and seed; shows the three tests and the loss.
- **What kind of evening?** (8): click beer or tea; belief, forecast, and the average of tomorrow's forecasts; a third, unseen kind of evening can be switched on as the truth.

## 12. Practice (not answered in the body)

World: a night radio host who recognises callers by voice and guesses the song they will ask for (not taken; sm-terms has only a bird-ringing radio).
1. Which test separates memory from the list? Three proposed tests, two of them flawed.
2. Compute the four losses for p = 0.25, 5 calls, 4 songs, c = 0.
3. Two slopes for p = 0.2, C = 50; what doubling C changes.
4. Diagnosis: a colleague stops training at the lowest validation loss on known callers and reports that the model "never learned from context".
5. Belief with three kinds of night, two calls; check the average of tomorrow's forecasts.
6. A paper reports that random labels cost 2 points of accuracy. Write what can and cannot be concluded, and the next measurement.

## 13. Symbols

p chance of a second round; C number of regulars (papers: K; K stays shots in this module); c chance of another drink; a skew; L drinks; n earlier orders tonight (N stays ways); w and m knobs of the race; η step size of training (outer loop); σ logistic function; H(c) entropy of a first order. Words: *looking up*, *remembering*, *the list*, *the book*, *second round*, *new guest*, *the usual*, *changed order (tonight, habit)*, *fades*. c clashes with M39's look c and a with nothing; local meaning is stated.

## 14. Prerequisites and links

Prerequisites (exact titles): Self-Attention & Multi-Head Attention; Causal Language Modeling (Next-Token Prediction); Meta-Learning Problem Formulation; Few-Shot Learning & N-Way K-Shot Setup.
Links out: Transformer Block Architecture; K-Nearest Neighbors (KNN); Matching Networks; Memory-Augmented Neural Networks (MANN); Recurrent Meta-Learners (RL², SNAIL); Fast-Weight Programmers; Transformer-Based Meta-Learners (TNP, In-Context Learners); Task Vectors & Gradient Descent in Transformers; Foundation Models as Few-Shot Learners; Train, Evaluate & Document a Small Language Model.
Links in, already written: M1 (before "Back to dinner"), M20 (end of section 7), M9. Their promises fit this design.

## 15. Claim ledger

Read = main text read to the point named, in the arXiv HTML text fetched 26 December 2026. Parts = abstract and searched passages only; to be read further before any quotation in stage 2. Nothing is quoted word for word so far.

| Claim | Source | How read |
|---|---|---|
| Bursts, many classes, several labels per class, variation raise in-context and lower in-weights learning; Zipf 1 gives both; recurrent networks at chance in their setup | Chan et al. 2022, 2205.05055v6 | read to 3.3 |
| Ability appears, then fades, while loss falls; L2 may prevent it; more classes slow it | Singh et al. 2023, 2311.08360 | read, almost all |
| Sudden rise with an induction head in a two-layer model; first "any label from the context" | Reddy 2023, 2312.03002 | read to the loss-landscape section |
| Race; threshold in the number of classes; two-sided seeds; fading in their model needs L2 | Nguyen and Reddy 2024, 2412.00104v2 | read, nearly all main text |
| After fading: memory constrained by the context | Singh et al. 2025, 2503.05631v2 | read to 4.2 |
| Induction heads: definition, abrupt window, strength of evidence by model size | Olsson et al. 2022, transformer-circuits.pub | intro, key concepts, parts of the arguments |
| Three interacting parts of an induction head | Singh et al. 2024, 2404.07129 | abstract and parts |
| Hidden-topic view and conditions; LSTMs learn too; fails on unseen concepts | Xie et al. 2021, 2111.02080v6 | read to 3.3.1, experiment passages searched |
| Martingale violations in certain settings, short paths mostly fine for coin data | Falck et al. 2024, 2406.00793 | parts |
| Threshold in task diversity (2^14 to 2^15 in one setting) | Raventós et al. 2023, 2306.15063 | abstract and parts |
| Loss against complexity; "depends on the assumptions" | Wurgaft et al. 2025, 2506.17859 | parts |
| Ability on unseen tokens fades in Pythia 1.4B, syllogism task | Anand et al. 2024, 2406.00053 | abstract, C.2 |
| Random labels cost little | Min et al. 2022, 2202.12837 | parts |
| Labels matter, varies by data set | Yoo et al. 2022, 2205.12685 | parts |
| Flips by model size | Wei et al. 2023, 2303.03846 | parts |
| Recognising against learning the task | Pan et al. 2023, 2305.09731 | parts |
| Probabilities show dependence on labels | Kossen et al. 2023, 2307.12375 | parts |
| Switching off induction heads in 8B and 20B models | Crosbie and Shutova 2024, 2407.07011 | parts |
| Function-vector heads matter more | Yin and Steinhardt 2025, 2502.14010 | parts |
| Parallel phrases in pretraining text | Chen et al. 2024, 2402.12530 | abstract, setup, table 2 |
| Few-shot prompting, the word "meta-learning" for it | Brown et al. 2020, 2005.14165 | parts |

Contradictions to keep on the page: recurrent networks do not learn in context in Chan, but do in Xie. Fading needs weight decay in Nguyen and Reddy's minimal model; our pilot networks fade without it.

## 16. Shared files to change (not edited)

- sm-terms.md: world "town bar, new barman, usual and second round" (M28), practice "night radio host and callers" (M28); words of section 13; town seeds 21 and 31 to 35 reserved.
- Catalogue: prerequisites of the topic (none now); border with the planned In-Context Learning Theory.

## 17. Open questions for the reviewer

1. In-Context Learning Theory (planned, another module): may this lesson keep the race and the Bayesian view?
2. Is GPT-2 small on the three tests welcome here? It is the only evidence of our own on a model trained on ordinary text. Weights are in the local store; readers would have to fetch them.
3. Five seeds an arm, or fewer arms with ten? Extra networks cost little time, memory is the limit.
4. May the finals have 10 more minutes (section 9)?

## 18. DESIGN READY: summary

1. A new barman names a stranger's second drink. Nobody taught him to use the evening's list.
2. He can be right by heart or from the list; an ordinary score does not tell which. Three tests do.
3. By hand: with fixed usuals a perfect memory leaves the list nothing to save; with changing orders 0.395 for ever.
4. Experiment: second rounds are needed but not enough; many regulars or changing orders are what brings looking up.
5. Why: a race for the same remaining error. The shared habit learns from every second round, a memory only from its own guest.
6. What is built: match, then copy (induction head), seen in our networks and in GPT-2 small.
7. In the middle-sized town the ability fades while the training score improves; with changing orders it stays.
8. Weighing both is guessing the kind of evening (Bayes), with a ceiling for kinds never seen.
9. Large models: heads and labels are disputed, make-up and fading are mostly shown in small ones.
10. Back at the bar: test new, known and changed separately. The copying rule stays as good as any network on new guests.

Not read: LESSON-AUTHORING-HANDOFF.md, rewrite-launch.md, the skill references review, examples-and-code, workflow, domain-playbook, portfolio-adapter; teaching and visuals-and-labs only in part. To be read before stage 2.

---

## Design review (26 December 2026, by the SSL reviewer)

**APPROVED WITH CHANGES.** The question, the world and the experiment are strong. One central sentence must change: in the town of 4,096 the ability to use the list does not fade as a whole. The saved pilot networks still use it almost perfectly for the case they were trained on.

Own code in `<scratchpad>/smreview/m28/`: `a.py` (hand cases, race, rivals), `b.py` (your `pilot2.pt`, read only, fresh evenings), `g.py` (GPT-2 small from the local store).

### 1. What fades, and what does not

Loss and share right on fresh *training* evenings, orders 2 to 9, at the end of pilot 2:

| arm, step size, seed | second rounds: loss / right | first visits: loss / right | new guest | regular asked with an empty list |
|---|---|---|---|---|
| B, .001, 2 | .09 / .97 | 1.08 / .62 | .62 | .60 |
| B, .001, 3 | .07 / .98 | 1.00 / .64 | .68 | .63 |
| B, .003, 2 | .05 / **.99** | .60 / **.81** | .55 | .78 |
| B, .003, 3 | .05 / **.99** | .59 / **.79** | .50 | .84 |
| F, .003, 2 | .04 / .99 | 1.49 / .52 | .90 | .61 |
| F, .003, 3 | .06 / .99 | 1.46 / .54 | .88 | .54 |

For a returning regular the list lifts B from about .80 to .99. So the list is still read. What falls is the use of the list **on strangers** and **against memory** (changed order), two cases that training with fixed usuals never contains.

This also closes most of the open gap. Memory is right for about .8 of the regulars at the end and .35 when the fall begins, never perfect. If the book knows a share k and guesses otherwise, the list still saves .601 per order at k = .35, .370 at .6 and .185 at .8. So at every step you measured the training score *does* reward the list, and it *does* keep it, in the form it rewards. What it never rewarded is that the skill works for faces outside the town or overrules a memory.

It is also near to what Singh and others 2025 describe, memory and list working together. "It does not appear in this pilot" was concluded from the usual alone; that test cannot show it.

### 2. Confirmed

- By hand: 1.155, .890, .494, saving 0 and .395. The race: overtaken at 8,300, 1.50 million, never, 62,000, never; with decay 3,300, 31,000, 295,000, 10,300, 151,000. The two kinds of evening: .625, .70, .625.
- Control at equal memory (step size .003, first mark with the usual at .6): B .68 and .63 at steps 1,053 and 1,250; F .89 and .88 at step 2,250. At B's own step F has .87 and .93. Both readings agree. Limit: two pairs, one step size (at .001 F never reaches .6), and F had about twice the training by then. It shows that the fall is not the mere arrival of memory. It does not show the cause.
- GPT-2, heads chosen on *other* words than those tested: .989 with none off, **.652** with the four off, .982 to .990 for six draws of four *distinct* others in the same layers, .987 for the four with the largest output there. The loss on the first pass hardly moves (12.55 to 12.51).

### Changes, in order of weight

1. **Rewrite the fading** in the answer, sections 3, 7 and 10, the summary and Readiness. Say: "using the list on strangers fades; using it for regulars who come back stays". Replace "remembering later becomes perfect, so nothing rewards looking up" by the point above. Keep the floor argument in section 3 as a statement about the limit only. Still open, and to be said: why the skill does not stay general although generality would cost nothing.
2. **Two more readings, free.** (a) *The returning regular*: second round with the usual, beside the same guest with an empty list; the difference is what the list gives. (b) *Empty list*: a regular as the first guest of the evening. It is the cleanest memory test. In F at step size .001 it gives .19 and .29 where the usual gives .42 and .44, so "equal memory" must be shown on both.
3. **What the three tests separate.** They do separate the two for these cases, but a low score is not a missing ability. New guest low: the skill may still work for known faces. The usual low: early networks answer with any drink from the list although asked for memory. Changed order with fixed usuals is a *preference*, since training never says who is right. One line each in section 2.
4. **The strongest simple rival is missing.** "Copy if a face tonight is similar enough, otherwise ask the book" (similarity limit .55, book from four looks per regular) gets **.998 new, .996 usual, .996 tonight**. It beats every network on all three together. It belongs with the copying rule in the opening, sections 2, 4, 7 and 9, the figures, the answer, the closing table and Readiness. Copying is planned in five places; add section 7 and the GPT-2 table, where it scores 1.00 on invented names against .26.
5. **The race does not explain its own threshold.** With a ready-made habit it lets the list lead at every C from 64 to 16,384 (largest lead 3.6 to 9.2), yet the networks fail at 1,024. "Why: a race" is therefore too strong. Give the lab a third knob: the look must sharpen first, a = e^b/(e^b + 5), b learned. Started at b = -6 the habit never leads at C = 64 and 256, by 1.1 at 1,024, by 6.3 at 4,096 and 8.8 at 16,384. The start is chosen, not measured: say so. Then the race illustrates; it does not predict.
6. **Search.** By lowest training loss B will choose .003, the edge. Add .01 now for all arms.
7. **"Fades".** The limit .15 lies just under the smallest pilot fall (.16) and tells little about a network at .14. Use .10, midway between .07 and .16 and well above the noise. Choose the best mark on one set of evenings and score it on another, so that the highest mark is not flattered. The main result is the paired difference F - B, not the count. State that the limit was set after the pilots.
8. **Seeds.** Ten for B and F (31 to 40), five for the other six arms: 50 networks, measured for memory first and split if over 1 GB.
9. **GPT-2: fair, with repairs.** Choose the heads on other words than you test. `choose` can draw the same head twice in layer 5: draw without replacement. Add the four largest others. Allowed sentence: "in this model these four heads carry much of repeating random words". Not allowed: that they are how GPT-2 learns from examples. Invented names fall from .26 to .10, but .26 is hardly above any capital from the list (.17).
10. **Your own heads.** One at a time shows little, because all four second-layer heads do the same work (B, new guest, .55 to between .37 and .44). Switch off *groups*: all first-layer heads that look one step back, all second-layer heads, and as many others where there are any. Until then "match, then copy is visible", never "is what does it".

### The author's questions

1. **Yes**, both stay. The race is this lesson's middle and the evenings of two kinds are a short, deeper section. The planned In-Context Learning Theory takes the proofs, limits and learned algorithms. Keep section 8 to the hand case, its ceiling and three sources.
2. **Welcome**, with one sentence that the weights must be fetched and the saved output printed. No lab may need them.
3. Ten for B and F, five elsewhere (change 8).
4. Granted by the coordinator. The .15 limit: change 7.

### Sources

All in `icl/papers/`; I compared the numbers with the text: Wei 90.3 to 22.5, Yoo .309 and up to 80 points, Min 0 to 5 %, Chen 51.1 against 1.5, Crosbie about 32 %, Yin, Kossen, Singh 2023 on L2, Anand C.2. All correct. Notes: Chen's abstract says 2 %, the text 1.5: name the place. Anand's score falls to *below random*, on syllogisms.

| Open fully before stage 2 | Why |
|---|---|
| Singh 2025, from 4.2 on | change 1 rests beside it |
| Olsson, the arguments and their table of strength | the only support for "co-occurrence" |
| Yin and Steinhardt; Crosbie and Shutova, set-ups | the "disputed" row |
| Min, Yoo, Wei, Pan, Kossen: task, labels, score | the claim that they can all be right |
| Falck, conditions of the violations | section 8's limit |
| Raventos | M31 has read it: threshold 2^14 to 2^15 at dimension 8, fresh sequences |

Abstract-level reading is enough for Brown, Wurgaft, Singh 2024 and Chen if they stay at one sentence.

### Borders and world

M27 trains on purpose over made-up tables; no collision, and its strong list rule is the same lesson as change 4. M9 nearest example, M20 names dealt anew, M21 written tables, M23 whole curves, M19 memory: links only. M39 owns by heart in *training over tasks*. M30 links here for the label table. **M29 may build on:** the match-then-copy drawing, the group switch-off, and the finding that a skill can stay for trained cases only. It owns what is computed beyond copying. M6's kiosks ask how much to stock: not too close. Night radio host: free. Letters c and a are local; c is also M39's look.

### Computing

**40 minutes, stop and ask at 34**, as granted. Search with four step sizes for eight arms in one stack, then the finals. First to go: arm E, then the 8-head part of GPT-2; never the ten seeds of B and F. My checks: 2.3 minutes.

## 19. Answer to the review, and the plan frozen before any final run (26 December 2026, 11:35)

All ten changes are taken. Where sections 1, 3, 7, 8 and 18 above disagree with this section, this section holds.

**The answer, rewritten.** A network starts to use the list when second rounds make it pay and remembering is slow (many regulars, or drinks that change). What it gets is a skill for the cases it trains on. With fixed usuals and a middle-sized town, using the list *for regulars who come back* stays almost perfect, while using it *for strangers* and *against memory* rises and then falls. Training never contains those two cases, so nothing in the score defends them. With changing orders, list against habit is part of training, and the use for strangers stays high too. Open, and said on the page: why the skill does not stay general, although generality would cost nothing. "If remembering becomes perfect" is dropped: memory was right for .35 when the fall began and about .8 at the end, and at every step the list still saved loss (.601 per order at .35, .185 at .8).

**Section 7 becomes "What fades, and for whom".** Beside it Singh and others 2025 (read in full now): in their two-layer networks the second layer is re-used while the first changes its role, and what remains is memory limited to the labels present. Making the example in the list the very same picture as the question kept the ability. Raventós and others: with many tasks a network gives up some training score and becomes general; the opposite direction of our town of 4,096. Neither explains our case; we did not test their causes.

**Readings (five, never one score).** New guest; the usual; changed order (tonight, habit); *returning regular* (a regular comes back, the list shows the usual); *empty list* (a regular is the first guest). Gain from the list = returning regular minus empty list. What a low score does not show: new guest low, the skill may still work for known faces; the usual low, early networks answer with any drink from the list; changed order with fixed usuals is a preference, as training never says who is right.

**Rivals, in opening, 2, 4, 7, 9, answer, closing table, Readiness:** copy the most similar face; the book; *copy if similar enough, otherwise the book*. Similarity limit chosen on town 21, book from four looks per regular, scored on towns 31 to 40.

**Race.** Third knob b (sharpness of the look), a = e^b/(e^b + 5), start b = -6, chosen and not measured. It illustrates, it does not predict. Title of section 5: "A race, and what it leaves out".

**Frozen settings.** Network, batch 128, Adam (.9, .99), warm-up 200, clipping 1, no decay, noise .5 as in the pilots. New since the pilots: networks with the same seed start from the same weights in every arm (makes F - B a paired difference); evenings are drawn in blocks. 3,000 steps in search and finals.

- Search: step sizes .0003, .001, .003, .01 for all eight arms A to H, town 21, chosen by the mean training loss of the last 300 steps. If .01 wins in any arm, .03 is run for all arms.
- Finals: B and F towns 31 to 40; A, C, D, E, G, H towns 31 to 35. 50 networks. Memory measured on 100 steps first; split if over 1 GB.
- Marks: 0, then 28 steps spaced evenly on a log scale from 30, and every 500. At a mark 256 evenings per reading choose, 512 others score. Last mark: 2,048 each.
- *Fades* (for strangers): score at the last mark at least .10 below the score at the best mark, the best mark chosen on the other evenings. The .10 was set after the pilots. *Looks up*: new guest above .5 at the best mark. *Remembers*: empty list above .5.

**Success lines.**
1. Main: F - B, new guest, last mark, paired over ten towns: 95 % t interval above 0.
2. In B the returning regular is at least .95 on average at the last mark while strangers fade in at least 8 of 10. Both counts printed with intervals.
3. Equal memory: first mark at which *both* the usual and the empty list reach .5 in both networks of a pair; F - B there, with the steps. If fewer than eight pairs reach it, say so.
4. A looks up in 0 of 5, C in 5 of 5.
5. E, D, G, H are described, no success line.

**Other outcomes.** Main interval holds 0: section 7 says that changing orders did not protect strangers here. Returning regulars fall as well: "the skill fades" is allowed again, with numbers. Seeds split: print every line and the count, no mean story. Best step size differs between B and F: print the pair at a common step size from the search and say so.

**Heads, own networks** (B at its last mark and at step 500 or 1,000, whichever is nearer its best; F and C at the last mark): on evenings of their own find the first-layer heads that look one step back with weight over .5. Then switch off, on other evenings: that group; all four second-layer heads; the remaining first-layer heads. Off = replaced by the average over evenings at the same place.

**GPT-2 small.** Heads chosen on random words of seed 1001, tested on seed 1002 and on prompts of seed 101. Off: the four with the strongest match; ten draws of four distinct others from the same layers; the four others there with the largest output; then the same for eight. Copying rule in the table. Allowed sentence: these four heads carry much of repeating random words in this model. Weights must be fetched by the reader; the page prints the saved output.

**Computing.** 40 minutes in all, stop and ask at 34; 13.5 used. Cuts in this order: arm E, eight heads of GPT-2. Never the ten towns of B and F.

**Sources read further today** (local texts): Singh 2025 from 4.2 to the end; Olsson's table of evidence and argument 3 (large models: "Medium, Correlational"; "we do not have ablations for our full-scale models"); Yin set-up and 4.2 (19 evaluation tasks, top 2 % function-vector heads kept, comparable to random above 1B); Crosbie's introduction, knockout and limits; Min 3 and 4 (macro-F1 or accuracy, 16 examples, 0 to 5 points, average 2.6 and 1.7); Yoo 2 (accuracy, direct, 17 sets: .309; up to .815 for one set); Wei 2 to 4 (binary tasks, 16 per class, 100 test examples per set); Pan 2 to 4; Kossen 4 to 8; Falck 4 (coin data: short runs mostly fine, long ones not; normal data: all but one model); Raventós 2 and 3.1 (dimension 8, 16 examples).

**After the search, before the finals (11:43).** The last step size .01 had the lowest training loss in B, D and E, so .03 was run for all arms, as planned; it is worse everywhere. Chosen: A .003, B .01, C .003, D .01, E .01, F .003, G .003, H .003. In the search at a common step size, new guests at the last mark: .003 B .50 / F .89; .01 B .47 / F .91. The 50 networks need 1.6 GB together, so they run in two groups: B, F, H and A, C, D, E, G.

## 20. Final results against the frozen plan (26 December 2026; written by the second author)

The first author stopped after the final runs, the page and the first build. A second author took over from the saved runs and files; no network was trained again. Order of events, from the first author's session log and the file times: section 19 appended at 11:35:24, before the search started (11:36:47) and before any final run; search finished 11:41 and 11:43; the paragraph "After the search, before the finals" appended at 11:43:17, in the same command that wrote the configuration files `final1.json`/`final2.json` (11:43:20) and launched the finals; `final1` ended 11:47:01, `final2` 11:50; heads 11:51, GPT-2 11:52. Section 19 as it stands is the 11:35 text plus that one paragraph; nothing in it was changed after any final result, so the plan was fixed beforehand. (Corrected in round 1: the heading had said 11:50 and the paragraph 11:45.)

**Success lines.**

| Line | Planned | Came out | Holds |
|---|---|---|---|
| 1 | F - B, new guest, last mark, ten towns: 95 % t interval above 0 | 0.390 [0.348, 0.432]; smallest pair 0.299 | yes |
| 2 | B: returning regular at least .95 on average; strangers fade in at least 8 of 10 | 0.963 [0.957, 0.968], lowest network 0.951; fades 10 of 10 (exact 95 % interval for the share: 0.69 to 1), mean drop 0.357 [0.313, 0.402]. F: 0 of 10, drop 0.058 | yes |
| 3 | equal memory (usual and empty list both at least .5), F - B there | reached in 10 of 10 pairs; B at steps 767 to 909, F at 2,000 to 2,500; 0.238 [0.205, 0.271], each network at its own first mark (the reading used, since that is what equal memory means; the smaller lead). At one common mark per pair, where all four readings reach .5 (in practice F's mark, steps 2,000 to 2,500): 0.366 [0.332, 0.400]. Both exclude 0 | yes |
| 4 | A looks up in 0 of 5, C in 5 of 5 | A best 0.22 to 0.26; C best 0.98 to 0.99 | yes |
| 5 | D, E, G, H described | D 0.12, E 0.13 (best 0.20), G 0.99, H 0.47 at the end | no line |

By the letter of the definition three of five networks of arm A "fade" (0.10 below a best mark of about 0.24). That best mark is the "any drink from the list" stage, not looking up; said in the provenance note.

**Cuts.** None was needed: arm E and the eight-head part of GPT-2 were both run.

**Step sizes.** .03 was added for all arms because .01 won at the edge in B, D and E; it is worse everywhere. Chosen: A .003, B .01, C .003, D .01, E .01, F .003, G .003, H .003; no final choice lies at an edge. B and F differ, so the page prints the pair at a common step size from the search (one town each): .003 gives 0.50 against 0.89, .01 gives 0.47 against 0.91.

**Heads, own networks.** B at step 500 (all ten; best marks at steps 232 to 460) and at the end, F and C at the end. Off = replaced by the mean over evenings at the same place. B, step 500: new guest 0.81 with nothing off, 0.14 without the first-layer heads that look back, 0.12 without the second layer, 0.82 without the other first-layer heads. B, end: 0.50, 0.13, 0.12, 0.50; returning regular 0.96, 0.84, 0.84, 0.96; empty list 0.83 throughout.

**GPT-2 small.** Heads chosen on seed 1001, tested on seed 1002 and prompts of seed 101 (400 per reading). Repeating random words 0.989; four matching heads off 0.621; ten draws of four distinct others 0.985 to 0.989; four largest others 0.989; eight matching off 0.167. Invented countries 0.27, with the four off 0.09, draws of others 0.15 to 0.40, four largest others 0.16. The page says only that these four heads carry much of repeating random words in this model.

**Rivals.** Limit 0.55 chosen on town 21 (list 0.30 to 0.80, neither end wins). On ten NumPy towns of the same recipe: copy 1.000 new; book 0.999 usual; both 0.997 new, 0.997 usual, 1.000 empty, 1.000 returning, 0.997 tonight. Added by the second author after the finals, nothing tuned on it: the same rules on the networks' own towns 31 to 40 (`rivals_on_towns.py`): both 0.996, 0.996, 0.999, 1.000, 0.998; lowest single town 0.993.

**Faults the second author found in the first build and corrected.** Three table cells that had been rounded from rounded numbers (16,384: best 0.98 and "from the list" 0.82, not 0.99 and 0.83; p = 0.2: best 0.20, not 0.21); the equal-memory interval printed as 0.21 to 0.27 (it is 0.205 to 0.271, so 0.20 to 0.27); "0.997 or more" for the combined rule (0.9967 unrounded; now "more than 0.99", checked per town); the combined rival missing from the opening, section 3, section 6 and the two result figures; the pair's different step sizes not said on the page; "ten times" in section 7 although the lab takes nine more orders; two labs longer than one screen at 390 px with 32 px text.

**Sources, as finally used.** Every number quoted from a paper stands in running text of the arXiv HTML (or, for Olsson, the article page) fetched on 26 December 2026 into `icl/papers/` and read there: Chen 51.1 % against 1.5 % (section 6.1; the abstract rounds to 2 %); Crosbie 1 % and 3 % of heads, up to about 32 %; Yin 12 models from 70M to 7B, comparable to random above 1B with the top 2 % function-vector heads kept; Olsson 34 models, strong for small attention-only models, mainly correlational for large ones, no ablations for full-scale models; Min 12 models, 26 data sets, k = 16, 0 to 5 % absolute in nearly all models; Yoo 0.309 on 17 data sets, single sets from small negative values to 0.815; Wei 90.3 % to 22.5 % (text-davinci-002); Pan and Kossen from their abstracts and main text; Falck section 4 (short horizons mostly adhere, longer ones deviate; violations on other data); Raventós 3.1 (deviation above 2^6 tasks, threshold between 2^14 and 2^15); Anand C.2 (spikes, then below random, syllogisms, Pythia 1.4B); Singh 2023 abstract and figure text (more classes: higher peak, more gradual decay; L2 may make it persistent); Singh 2025 abstract, 4 and 5 (layer 2 shared, layer 1 changes role, matched exemplars persistent); Nguyen and Reddy (loss of the ability under L2 regularisation in their theory; bimodal solutions near the threshold). No number on the page is taken from a table alone, so no page image was needed. No site was fetched again by the second author.

**Computing.** 31.4 processor minutes at takeover (first author's log). Second author: `rivals_on_towns.py` 0.4 (whole slot), the PyTorch programs once more inside `check_claims.py --slow` about 1.6, quick checker runs about 0.55 together. Total about 33.95 of 40; the ask line of 34 was not passed.
