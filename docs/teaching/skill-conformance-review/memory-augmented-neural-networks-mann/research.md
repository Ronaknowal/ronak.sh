# Memory-Augmented Neural Networks (MANN): research and design (M20)

Topic id `memory-augmented-neural-networks-mann`, module Meta-Learning, section Memory & Generated Weights, level intermediate. Stage 1: design and small pilots only. No page, no shared file and no final world has been touched.

## 1. The reader's question and the answer

**Question.** How can a network learn a new name from seeing it once, while its weights stay as they are?

**Answer in plain words.** It writes the new thing down. Before the day begins, training has fixed the weights, and with them a habit: keep the last drawing until its name is called, write the two on one line, and later read the line whose drawing looks most like the new one. The names of the day are on the slate, not in the weights. Training teaches this habit only if the names are dealt anew every day; otherwise it is easier to learn the names themselves, and those are useless for new customers.

**What the honest comparison adds.** The habit is so simple that it can be written by hand. On our stream a hand-kept list with one learned measure of likeness beats the network that had to learn writing and reading for itself. The memory network beats an LSTM that has no lines. The page says both.

## 2. World

**The laundry.** Vans bring linen. Every piece carries its customer's hand-drawn laundry mark, each time drawn by another hand. The sorter must throw the piece into one of five baskets now. Only when the next piece lies on the table does a colleague call the right basket for the last one. Tomorrow other customers come and the baskets are dealt anew. The memory is a **slate** with a few **lines**, each holding one mark and one basket.

- Free in the list of taken worlds and in all designs of the module (checked before the pilots; M19's design only mentions laundry as a tick box).
- A mark is a sign of the shared glyph generator (`glyphs.py`, unchanged). Never called Omniglot; the page says that a program drew them.
- Reserved glyph worlds: **2000 to 2019 for final runs, 2090 to 2092 for tuning**. Only 2090 has been opened.
- 600 signs, 20 drawings each. Signs 0 to 359 for training, 360 to 439 for choosing settings, 440 to 599 for the final test. The test signs have not been scored in any pilot.
- Standard day: N = 5 customers, 5 baskets, T = 25 pieces, each piece from a customer drawn at random.
- Description of a drawing: the module's shared linear map (ridge on training signs), the same for the hand-kept list and for all networks. So the comparison is about remembering, not about seeing.

## 3. The story, section by section

Opening paragraph (visible): a piece with an unknown mark lies on the table; the sorter must choose a basket now and hears the right one a moment later; at the second piece from the same customer they should know. Nothing in their training could have contained this customer.

1. **The name comes late.** One day played turn by turn. At turn t the network gets the drawing x_t and the name y_(t−1) of the piece before. *Why late:* if the name came with the piece, there would be nothing to guess. *What follows:* the drawing must be held for one turn, and then two things that never stand on the table together must be bound. Bridge: how would you do it with a slate?
2. **A slate, kept by hand.** Hold, bind on one line, read the most similar line. Everything here is known to the reader (nearest neighbour, linked). The only new thing is the turn order. Accuracy is counted by *sight*: first, second, fifth piece of the same customer. Bridge: the second sight is good, the first is poor. How good could it be?
3. **What can anyone know at first sight?** Chance is 1/5. But a careful sorter knows which baskets already have an owner. Best mean .455 (section 5.1). A list that always reads a line, even for a mark never seen, gets about .04: worse than chance, because it names a basket that is taken. So "I have not seen this one" is worth knowing, and costs something at the second sight. Bridge: nobody wrote these rules for a network. Which practice days teach them?
4. **Deal the baskets anew.** Two networks, the same in all but one thing: in one the names are dealt anew each day, in the other each training customer keeps one basket for ever. The second learns quickly, and on its old customers it is right on *first* sight far above .455. No reader of a slate can do that, so the names sit in the weights. On new customers it is at chance. Bridge: the first network learned to use the slate. How does it choose the line?
5. **Which line to wipe?** M19's machine finds places by likeness and by moving to the neighbour; a day of linen has no order of places worth following. Santoro and colleagues choose between two places: the line read a turn ago, or the line longest without use. Why "a turn ago" is right: when x_(t−1) lay on the table, the network read the line of that same customer; the name that arrives now belongs there. Usage worked by hand for A B C A D on three lines. Then a surprise, exact with perfect eyes: if every piece gets a new line, wiping the least recently used line loses *more* than simply going round in order. What saves a small slate is the other place: the same customer's own line. Bridge: does a trained network find this out?
6. **Look at the trained network.** The main table by sight, with the hand-kept list, the LSTM and attention over the past beside it. Then inside: how often it chooses the old line, and how much of its reading lies on lines of the right customer. Bridge: the list wins. What makes the network's work hard?
7. **What was the hard part?** Give the network the last drawing again, together with its name (nothing must be held). If the late name was the difficulty, the networks that had it hard must now do well. This is the arm that tests the reason; without it the page gives no reason.
8. **Three bad days.** (a) Fewer lines than pieces. (b) Yesterday's chalk: the slate is not wiped, so old lines compete; worst when the same customers come back with other baskets. (c) Ten customers after practice with five.
9. **Which one would you take?** Plain advice: storage is cheap and the measure of likeness is good: keep a list. A learned writer earns its place when lines are few or when nobody can say what should be stored. Back to the piece on the table.

One caution, said once (section 6): small networks, drawn signs, one task; no verdict about the published machines.

## 4. Overlaps

| Matter | Taught there | Reminded here | New here |
|---|---|---|---|
| Soft reading, writing, erase and add, key strength, moving places | Neural Turing Machines & Differentiable Memory | one sentence and link | none |
| Usage and free lists (DNC) | same lesson, section 7 | link | usage as a recency score that chooses the line to wipe |
| "Remember" as one of the ways to adapt | Meta-Learning Problem Formulation | one sentence | the working machine |
| N-way K-shot exam, chance | Few-Shot Learning & N-Way K-Shot Setup | one sentence | the stream; why "second sight" is not 1-shot |
| Nearest neighbour, voting by likeness | K-Nearest Neighbors (KNN); Matching Networks | link | none |
| Practice in episodes | Episodic Training | link | dealing the names anew |
| Patterns kept as weight changes, crosstalk | Fast-Weight Programmers | one contrast | none |
| LSTM, attention | RNNs, LSTMs & GRUs; Attention Mechanism (Bahdanau, Luong) | link | none |
| Least recently used as a cache rule | Caching Strategies (Semantic, Exact, KV-Cache Sharing) | link | why it loses to round-robin when every piece is written |
| A learning rule inside a state | Recurrent Meta-Learners (RL², SNAIL) | link when published | none |
| Which training data bring such reading about in transformers | In-Context Learning as Meta-Learning | link when published | none |

## 5. Derivations

### 5.1 Best guess at first sight
Conditions: N customers, L baskets dealt at random without repetition, every mark told apart perfectly, all earlier names heard.
The m-th customer to appear new (m = 0, 1, …) finds m baskets taken. All others are equally likely, so the best guess is right with chance 1/(L − m). If all N appear, the mean over first sights is (1/N) Σ 1/(L − m), and for L = N this is H_N/N.

- N = L = 5: (1/5 + 1/4 + 1/3 + 1/2 + 1)/5 = .4567.
- With T = 25 not all five always come (P = .9811). Weighted by the chance that an m-th newcomer appears: **.4546**.
- N = 5, L = 10, T = 25: .1290. N = L = 10, T = 50: .2893 (all ten come with P = .9491).
- A list that never says "new" takes the name of a stored line. It is right only on the first piece of the day, by luck: 1/N of the first sights with chance 1/N, so 1/N² = .04.

Use: a first-sight score above this line cannot come from the slate.

### 5.2 Second sight is not one-shot
With N equally frequent customers, before the k-th piece of one customer each other customer has already been seen with chance 1 − 2^(−k). (Customers as independent streams of rate 1: the k-th arrival has E[e^(−t)] = 2^(−k).) For N = 5 that is 2, 3, 3.5, 3.75 rivals at sights 1, 2, 3, 4, not always 4. Rivals often have more than one line: 4k other pieces on average, so 8 before the second sight. Long-stream values; a day of 25 pieces cuts them slightly. So a table that calls "2nd sight" 5-way 1-shot, as a later paper does, is comparing two different exams.

### 5.3 Usage by hand
Rule: u_t = γ u_(t−1) + (reading at t) + (writing at t); wipe the smallest. Three lines, γ = .9, whole reads and writes, writing one turn late, every piece on a new line:

| Turn | On the table | Written now | Read | Usage after | Slate after |
|---|---|---|---|---|---|
| 1 | A | nothing | none | 0, 0, 0 | –, –, – |
| 2 | B | A on line 1 | none | 1, 0, 0 | A, –, – |
| 3 | C | B on line 2 | none | .9, 1, 0 | A, B, – |
| 4 | A | C on line 3 | line 1 | 1.81, .9, 1 | A, B, C |
| 5 | D | A over B | none | 1.63, 1.81, .9 | A, A, C |

At turn 5 the slate holds A twice and B is gone. With the other place (the line read at turn 4) A goes back on line 1, usage becomes 2.63, .81, .9, and A, B, C are all still there. That is the job of the gate.

### 5.4 What a slate can hold, with perfect eyes (simulated, no drawings)
Share of pieces, from the second sight on, whose customer is still on the slate:

| Day | Lines | Every piece, in order | Every piece, least recent wiped | One line each, in order | One line each, least recent wiped |
|---|---|---|---|---|---|
| 5 customers, 30 pieces | 5 | .744 | .665 | 1 | 1 |
| 5 customers, 30 pieces | 8 | .887 | .819 | 1 | 1 |
| 10 customers, 60 pieces | 6 | .535 | .480 | .672 | .669 |
| same, some customers come more often | 6 | .680 | .630 | .807 | .844 |
| same, customers come in visits | 6 | .861 | .824 | .951 | .960 |
| 10 customers, 400 pieces | 6 | .477 | .424 | .608 | .609 |

Two conclusions, each with its condition:
- *When every piece is written*, least-recent wiping is worse than going round in every row. Reason, visible in 5.3: reading protects old lines of the customer who has just been here, and that customer is on the slate twice already.
- *When each customer keeps one line* and customers are equally frequent, no rule that cannot see the future holds more than K/N in the long run (.6 for six lines and ten customers). Least-recent wiping gains only if some customers are more frequent or come in visits.

### 5.5 Formulas of the published machine
Shown once, in the reader's words first: read by cosine and softmax; w^w_t = σ(α) w^r_(t−1) + (1 − σ(α)) w^lu_(t−1); wipe the least used line; add w^w_t(i) k_t. In the paper the same key k_t is written and looked for, and there is no key strength. Our machine differs (own key for writing, a learned strength), and is therefore called "our memory network", not MANN.

## 6. Pilots (tuning world 2090, one seed each, signs 360 to 439)

Processor time is summed in section 8. 32 days per step. Accuracy by sight.

**By hand, no training within the task** (200 days of 25 pieces unless noted):

| Rule | 1st | 2nd | 3rd | 4th | 5th |
|---|---|---|---|---|---|
| Nearest line, shared map, never "new" | .041 | .820 | .906 | .933 | .925 |
| Same, "new" if likeness < .3 | .352 | .726 | .871 | .919 | .911 |
| Same, "new" if likeness < .4 (30 pieces) | .393 | .633 | .782 | .864 | .876 |
| Nearest line on raw strokes, never "new" (30 pieces) | .045 | .688 | .796 | .841 | .845 |
| Best possible with perfect eyes | .455 | 1 | 1 | 1 | 1 |

The ordinary five-way one-shot exam on the same signs: .825. The joined list was run twice, with two ways of saying "new"; both give .81 at 2nd sight and .04 at 1st, so it does not learn to say "new" either.

**Trained on 25-piece days, names dealt anew:**

| Network | Numbers in it | Steps | 1st | 2nd | 3rd | 5th |
|---|---|---|---|---|---|---|
| Attention over a list whose names are joined by hand | 3,282 | 800 | .038 | .810 | .896 | .947 |
| Our memory network, 25 lines | 37,999 | 1,200 | .186 | .667 | .775 | .807 |
| Same, writing in order | 37,999 | 800 | .209 | .701 | .786 | .839 |
| Same, controller without memory of its own | 8,175 | 800 | .120 | .227 | .320 | .475 |
| Closer to the paper: one key, no strength, 4 reads, 64 lines | 60,301 | 800 | .217 | .199 | .244 | .315 |
| LSTM, 96 units | 55,013 | 3,000 | .180 | .483 | .517 | .555 |
| Attention over the raw stream, 2 layers | 18,469 | 2,000 | .215 | .206 | .200 | .200 |
| Same, last piece handed in again with its name | 19,749 | 800 | .205 | .729 | .795 | .831 |
| Controller without memory of its own, last piece handed in again | 10,735 | 800 | .108 | .669 | .808 | .895 |

First runs with other sizes (800 steps): LSTM 128 units, rate .004: .199/.238/.265/.278 (1st, 2nd, 3rd, 5th); memory network with 32 lines: .129/.634/.752/.831; attention, rate .003: at chance.

**What they say so far (one seed, so directions only):**
- The hand-kept list is best from the second sight on. The memory network is well above the LSTM, which had 2.5 times as many steps.
- Attention over the raw stream did not leave chance in 2,000 steps. This is a training failure in our budget, not a limit of attention: with the last piece handed in again the same kind of network learns.
- Ordered writing is at least as good as gated least-recent writing when there are as many lines as pieces. The gated network had more steps and still does not lead.
- The network does not discover the good first guess: .19 to .21 against a possible .455.
- Inside the 25-line network: mean gate .03, so it almost always takes a new line; .52 of its reading (sights ≥ 2) lies on lines of the right customer, and the strongest line is right in .71.

**Fixed names** (800 steps): old customers .791 at *first* sight, .844, .867, .886, .901 after; new customers .216, .212, .212, .207, .204.

**Six lines, 25 pieces:** by hand (threshold .3), in order .326/.666/.733; least recent .322/.642/.711; one line per customer .340/.722/.830 (1st, 2nd, 3rd). Networks, 800 steps: in order .122/.560/.596; gated .118/.424/.492. The gate stands near .52, so the network neither updates nor renews cleanly. The expected advantage of the gate did **not** appear.

**Second day on an unwiped slate:** by hand .820 → .635 at 2nd sight (never "new"); memory network .667 → .498; doubling its lines did not help (.480). Same five customers with other baskets: by hand, threshold .3, .720 → .256; one line per customer .316.

**Ten baskets:** by hand, five customers .799 and ten customers .677 at 2nd sight. Joined list trained on five customers: .813 and .697. The memory network with ten baskets was still poor after 800 steps (.275 with five customers), so it cannot yet be asked about ten.

**Was the late name the hard part?** In this pilot, yes. Handing in the last piece again together with its name lifts the memory network whose controller remembers nothing from .227 to .669 at 2nd sight, and the two-layer attention from .206 (2,000 steps, rate .001) or .203 (800 steps, 39,989 numbers, same rate .003) to .729 after 800 steps. The joined list, which also gets the storing for free, stands at .81. The final runs must repeat this with equal rates and sizes.

## 7. Experiment plan, fixed now

**Settings** on worlds 2090 to 2092 and signs 360 to 439 only. Three rates for each trained family (memory network, LSTM, attention with the last piece handed in, joined list); the middle one must win or the range is widened. Steps: 1,200 for the memory networks, 3,000 for the LSTM. The LSTM and raw attention each get one run of three times their longest length before the page says that they lost or failed.

**Final:** worlds 2000 to 2004 (five), one training seed each, test signs 440 to 599, 600 days per score, opened once. Arms are compared within a world: mean difference with 95% t interval over five worlds, every world shown as a dot.

| Arm | Question it answers |
|---|---|
| List by hand: raw strokes; shared map; with a "new" threshold chosen in tuning | the rival without learning, and the first guess |
| Attention over a list with names joined by hand | reading learned, storing given |
| Memory network, gate and least recent, 25 lines | the lesson's machine |
| Same, writing in order | does the least-recent rule help? |
| LSTM | a learned state without lines |
| Memory network, fixed names | what is learned when names are not dealt anew |
| Attention, and the controller without memory, both with the last piece handed in; the same two without it at the same rate and size | was the late name the difficulty? |
| Six lines: gated and in order | small slate |
| Untrained memory network | floor |

Raw attention is the plain arm of the last-piece pair, so it is in every world. The bad days are scored on the finished networks. Ten customers uses the ten-basket version of the joined list, and the memory network only if it learns ten baskets in tuning.

**Success, as numbers:**
1. Fixed names: first sight on old customers above .455 in all five worlds, and 2nd sight on new customers within .05 of .20. Otherwise section 4 is rewritten.
2. Memory network minus LSTM at 2nd sight: whole interval above 0.
3. List by hand minus memory network at 2nd sight: reported either way; "not settled" if the interval holds 0.
4. Gated minus ordered writing, 25 and 6 lines: no direction promised. The pilot points against the gate, and the page then says so.
5. Late name as the reason: handed in minus plain at 2nd sight at least .10 and whole interval above 0, for both pairs. Otherwise the page gives no reason.

**What could come out otherwise:** the memory network could catch the list with more steps; raw attention could suddenly learn; the gate could begin to update on a small slate. Each changes sections 5 to 7, not the question or the answer.

Runs that never leave chance are counted and shown, not repeated with another seed. Five runs do not support a rate of failure; the page gives the count only.

## 8. Processor time

Used so far, processor minutes: 18 network runs 16.1; world 2090 about 0.9; hand-kept lists and simulations 1.3; timing tests about 0.5; program starts, not logged, about 1. **About 20 of 25.**

Measured on the pilots: a memory network takes 48 to 69 s for 800 to 1,200 steps, an LSTM 100 s for 3,000, attention 40 s for 800, a joined list 14 to 18 s, a new world 52 s.

| Still needed | Minutes |
|---|---|
| Settings, including the two long runs | about 17 |
| Five final worlds, about 11.5 each | about 57 |
| **Together** | **about 74 beyond the 20 used** |

The five minutes left do not pay for one final world. **So stage 2 needs a new allowance before it starts.** Cheaper choice: drop the six-line networks (keep the hand-kept small slate, which carries the point) and the ordered-writing arm, about 60 minutes; the page then cannot say whether the least-recent rule helps a trained network.

## 9. Drawings and labs

Drawings (no green, labels at least 12 px, each with one job):
1. Two rows, pieces above and called names below, shifted by one, with a line from each name back to its piece (section 1).
2. The slate after turns 1 to 5 of the worked example, usage as bars, B disappearing (section 5).
3. Accuracy by sight, one line per arm, dots per world, with chance and .455 marked at the first sight only (section 6).
4. Fixed against dealt names: old and new customers side by side (section 4).
5. One day of the trained network: where it writes and where it reads, lines of the right customer outlined (section 6).

Labs, all playing at once, with no prediction step:
1. **A day at the table.** Pieces arrive, the call comes late, the slate fills. Switch: "new" allowed or not. Shows score by sight against .455. Real drawings, stored likenesses.
2. **Which line is wiped?** Lines 3 to 12; in order or least recent; every piece or one line each; customers even, favourites or visits. Shows share still on the slate, next to 5.4. Runs in the browser, no network.
3. **Yesterday's chalk.** Wiped or not; other customers or the same ones with new baskets. Replays stored results.

Program for the reader: `mann_laundry.py`, NumPy only: the stream, the hand-kept list, first-sight formula, usage table. The trained network is a second file.

## 10. Practice (not answered in the body)

1. Four customers, four baskets: best mean at first sight if all come? (1/4 + 1/3 + 1/2 + 1)/4 = .5208.
2. Five customers, eight baskets: .1769. Why does knowing the taken baskets help less?
3. Three lines, one line per customer, pieces A B C A D B A. Which pieces are known, in order and by least recent? In order: A known, then B known, A lost. Least recent: A known, B lost, A known.
4. A network scores .70 at first sight with five baskets. What do you check? Whether names or customers were repeated between practice and test; .455 is the ceiling for an honest reader.
5. The name comes *two* turns late. What must be held, and which reading must the gate remember? Two drawings; the reading of two turns ago, w^r_(t−2).
6. Code: change the list so that it averages a customer's drawings into one line, and find for how many lines this helps.

## 11. Symbols

From the module's list: **M**_t, **M**_t(i), γ, u_t, N, K, σ. New or special here, all explained at first use:
- x_t drawing at turn t; y_t its name; the network sees (x_t, y_(t−1)).
- T pieces in a day; L baskets (names), equal to N unless said.
- w^r_t, w^w_t, w^lu_t shares for reading, writing, least used line; α the gate's raw value.
- *Sight*: the k-th piece of the same customer in a day. K stays "shots"; the number of lines is written out as "lines".
- H_N = 1 + 1/2 + … + 1/N.
- *Slate* and *line* are this lesson's words; M19's *rack* and *hole* are named once as the same thing.

## 12. Prerequisites and links

Prerequisites (exact titles): Few-Shot Learning & N-Way K-Shot Setup; Neural Turing Machines & Differentiable Memory; RNNs, LSTMs & GRUs.
Links out: Meta-Learning Problem Formulation; Episodic Training; Matching Networks; K-Nearest Neighbors (KNN); Attention Mechanism (Bahdanau, Luong); Caching Strategies (Semantic, Exact, KV-Cache Sharing); Fast-Weight Programmers. Named without a promise until published: Recurrent Meta-Learners (RL², SNAIL); In-Context Learning as Meta-Learning; Meta-Learning for Continual Learning.
Links in, already on published pages: Neural Turing Machines & Differentiable Memory (sections 7 and end) and Fast-Weight Programmers (end). No change needed there.

## 13. Claim ledger

"Text" = read in the paper's own PDF text. "Page reader" = seen through a web page reader only.

| Claim | Source and place | Read | Condition to keep |
|---|---|---|---|
| Name offset by one step; names shuffled between episodes so that bindings are not learned in the weights | Santoro et al. 2016, arXiv 1605.06065, section 2 | text | set-up credited there to Hochreiter et al. 2001 |
| Write to the last read or the least used place; formulas of 5.5 | same, eqs. 2 to 8 | text | n smallest usages, n = number of reads |
| Five classes: MANN 36.4/82.8/94.9%, LSTM 24.4/49.5/63.6% at 1st/2nd/5th instance | same, Table 1 | text | Omniglot, after 100,000 episodes; class counts uneven; we saw no number of seeds |
| Humans 34.5/57.3/81.4% on the same | same, Table 1 | text | same table |
| Nearest neighbour gets 4% at first instance because it never guesses an unseen name | same, Table 2 and supplement 9.1.2 | text | five-letter labels; unlimited memory for the neighbour rule |
| 15 classes: least-recent writing 62.6%, NTM writing 35.4% at 2nd instance | same, Table 2 | text | LSTM controller, string labels |
| Unwiped memory: five classes learn much more slowly, ten classes in episodes of 75 comparable | same, section 4.2.1 | text | qualitative |
| Tested on more classes after a growing curriculum: gradual decay | same, section 4.2.2 | text | 15 rising to 25 in training, up to 100 in test |
| Reviewers asked why first-instance scores exceed chance | ICML 2016 reviews, paper 839 | page reader | use only as a pointer, or leave out |
| A later paper lists 82.8/94.9 as 1-shot/5-shot | Kaiser et al. 2017, arXiv 1703.03129, Table 1 | text | 5.2 is our remark, not theirs |
| Same class: average into the line; else write over the oldest | same, method section | text | memory not reset between episodes |
| Online stream with "new" as an answer; lists of examples and class averages beat the DNC baseline on 1-shot in one set, not in the other | Ren et al. 2021, arXiv 2007.04546, Tables 1 and 3 | text | supervised columns. RoamingOmniglot 1-shot: DNC 78.87, stored examples 84.82, averages 85.68. RoamingImageNet: DNC 33.45, stored examples 20.61, averages 32.82 |
| Memory networks above chance with about 500 characters after training on sequences of at most about 130 | Rae et al. 2016, arXiv 1610.09027, Figure 4 caption | text | best runs chosen on validation |
| An LSTM matched to a transformer never rose above chance in context | Chan et al. 2022, arXiv 2205.05055 | text | their data and sizes; owned by another lesson, link only |

Own results are marked "ours" on the page, with world, runs and program. Everything in section 6 is a pilot and will not appear on the page as a result.

## 14. Questions for the coordinator

1. **Processor time.** Final runs need about 74 minutes beyond the 20 used (cheaper form about 60, section 8). Grant, or name the part to drop.
2. **The honest result goes against the lesson's title.** The hand-kept list is best in the pilot, and the least-recent rule does not help our trained network. The design makes this the turn of the story. Is that agreed?
3. **The published numbers** (82.8% at 2nd instance after 100,000 episodes) stand on the page only as a quoted result beside ours. Our network is not a repeat of theirs: fewer steps, fewer lines, a ready-made description of the drawings.

DESIGN READY

**Story in ten lines**
1. A piece with an unknown laundry mark lies on the table; the right basket is called only when the next piece is there.
2. So the drawing must be held for one turn and then bound to its name.
3. A slate kept by hand does it: hold, write both on one line, read the most similar line.
4. At first sight nobody can do better than .455; a list that never says "new" gets .04.
5. A network learns the habit only if baskets are dealt anew; with fixed baskets it learns the names, which are useless tomorrow.
6. It may write to the line it has just read or to the line longest unused, and the first of the two is what saves a small slate.
7. Trained, it beats an LSTM and loses to the list.
8. The late name is what made it hard (pilot, to be confirmed): hand in the last piece again and other networks learn too.
9. Few lines, yesterday’s chalk and returning customers with new baskets all hurt; one line per customer cures only the first.
10. Take a list when storage is cheap; learn the writing when it is not, or when nobody can say what to store.

**Pilot numbers** (world 2090, one seed, 2nd / 5th sight): list by hand .820/.925; joined list .810/.947; memory network .667/.807, writing in order .701/.839; LSTM .483/.555; raw attention .206/.200, with the last piece handed in .729/.831. Fixed names: .791 at first sight for old customers, .216 for new ones.

**World:** the laundry; glyph worlds 2000 to 2019 final (2000 to 2004 planned), 2090 to 2092 tuning. No final world and no test sign opened.

**Open:** the three questions above; settings for all trained arms (only one rate tried for most); whether the memory network can learn ten baskets.

## Design review (26 December 2026, independent design reviewer for META)

**APPROVED WITH CHANGES.** The question, the world, the ceiling, the fixed-names pair and the slate with perfect eyes are right and worth a lesson. Two claims must go (the least-recent rule in a trained network; "the late name is what made it hard"), one rival is missing, and the plan fits into about 40 more minutes.

Own checks: `scratchpad/metareview/m20a.py`, `m20b.py`, logs `r20_*.log`. Tuning world 2090, validation signs only. Four trainings with the author's own program at 1,200 steps, rate .004.

### What I recomputed
| Matter | Record | Mine |
|---|---|---|
| Ceiling at first sight, 5 customers, 25 pieces | .4546 | .4546 (40,000 simulated days) |
| List that never says "new" | .04 | .040 |
| 10 customers, 6 lines, every piece written, even: in order / least recent | .535 / .480 | .536 / .480 |
| Same, one line each: even, favourites, visits | .672/.669, .807/.844, .951/.960 | .667/.671, .804/.841, .951/.962 |
| Usage example, practice 1 to 3 | - | correct |

**The missing rival** (600 days of 25 pieces, dials chosen on the training signs):

| List by hand, shared map | 1st | 2nd | 3rd | 5th | all pieces |
|---|---|---|---|---|---|
| nearest line, never "new" | .040 | .798 | .887 | .932 | .723 |
| nearest line, "new" below .3 | .321 | .725 | .865 | .928 | .758 |
| **evidence added up, "new" counts 0** | **.327** | **.830** | .875 | .917 | **.777** |

Rule of the last row. On pairs of training drawings fit how much a likeness speaks for "same sign" (log odds, positive or negative). For each basket add this over its lines and divide by (number of lines)^.75. A basket without a line gets 0. Take the largest; ties by lot. It uses that some baskets have owners, which a cut-off on one line does not.

**Equal steps** (1,200, rate .004), 1st / 2nd / 5th sight:

| Network | seed 1 | seed 2 |
|---|---|---|
| gated, least recent | .186 / .667 / .807 | .175 / .657 / .812 |
| writing in order | .273 / .725 / .842 | .269 / **.508** / .629 |
| gated, last piece handed in again | .189 / .703 / .870 | not run |

### Changes
1. **Put the evidence list into the table and into section 2 or 3.** With it "saying new costs something at the second sight" is no longer true: it gains .29 at the first sight and loses nothing at the second. Write instead that a cut-off on one line costs something, and that counting the evidence for every basket does not. No list reaches .455; that is the bound for perfect eyes, and the drawings are not perfectly told apart.
2. **Give up "least recently used did not help our network".** Ordered writing gave .725 and .508 with two seeds. Five worlds with one seed cannot settle a difference that is smaller than this spread. Drop the ordered arm and the six-line networks. The exact simulation carries section 5. Say on the page: we did not test which rule helps a *trained* network.
3. **Rewrite section 7.** For the lesson's own machine, handing in the last piece moves the second sight only from .667 to .703. The large gains stand in the two arms that had trouble holding it. The controller without memory has no state in which to keep a drawing for one turn, so its .227 is nearly built in; raw attention did not learn in this training. So "the late name is what made it hard" is false for the main arm. New form, half a section inside 6: "Was waiting the hard part? We handed the last drawing in again: a small gain. Even then it stays behind the list." No other reason is claimed. Success rule 5 becomes: report the difference; "main reason" may be written only if it closes at least half of the distance to the evidence list.
4. **Raw attention leaves the lesson.** Its control passes (.729 with the piece handed in), so chance is a failure of this training, not a limit of attention. The simplest repair is a shifted input, which is M25's subject. Two layers are already present, so another layer is not the obvious repair. M25 and M29 own this. The joined list is the attention arm here.
5. **Leave out the version closest to the paper.** 800 steps of 32 days are 25,600 days against 100,000 episodes, on other data, and the paper says that its network was still improving at the end. The page says one sentence: "Ours is smaller, trained far shorter and built differently, so it is not a repeat of theirs." The .199 is not printed.
6. **Santoro's numbers may stand** in a small table of their own: 36.4, 82.8, 94.9 for MANN and 24.4, 49.5, 63.6 for the LSTM at instances 1, 2, 5 (checked in the text, Table 1). Conditions beside it: Omniglot, five classes, sequences of 50, raw pictures, after 100,000 episodes, number of runs not given. Never in the same table or drawing as ours, no difference taken. Do add that 36.4 is above 20 and below our kind of ceiling: it is the same educated guess.
7. **Fixed names: right, with one more row.** .791 at first sight is above .455, and at first sight the slate holds nothing of this customer, so the name is in the weights. New customers stay at .20 to .22 at *every* sight, so this network does not use the slate at all: say that too. Add the network with dealt names scored on the same old customers. It costs no training and shows that the signs being old is not the reason.
8. **Least recent against in order: right, with both conditions.** Every piece written: least recent loses in all 18 of my cases (by .014 to .077). One line for each customer: no difference with even customers (at most .005), a gain of .01 to .07 with favourites or visits when lines are short. With as many lines as customers nothing differs.
   The published score is *not* strictly "least recent": with γ = .9 or .99 it also counts how often a line was touched. In the simulation this changes little (one line each, favourites: .841 strict, .858 with .9; visits .962 and .963). Strict order is guaranteed only below γ = 1/2 with whole touches. One sentence.
9. **Border with M19.** Goes: any new explanation of soft reads, erasing, key strength, free lists. Stays: the choice between two places, the table of five turns, and why "a turn ago" is right. "Slate" and "line" are fine; name rack and hole once.
10. **Story: seven sections.** (1) the name comes late; (2) a slate by hand; (3) what can anyone know at first sight, with the evidence list; (4) deal the baskets anew; (5) which line to wipe; (6) the trained network beside its rivals, with the look inside and the handed-in arm; (7) when it goes wrong and which to take: small slate by hand, yesterday's chalk, choice. Ten customers go.
11. **Practice 4** repeats section 4 of the body. Replace: "A network scores .33 at first sight with five baskets. Good or bad? What would .455 need?"
12. **Failure to start** is counted and shown with its curve, never dropped from the mean.

### Computing: the smallest plan (about 40 minutes from now)
| Part | Minutes |
|---|---|
| Rates on 2090: gated and LSTM, three each, joined list three | 9 |
| One run of twice the length for gated and LSTM at the chosen rate | 5.5 |
| Four final worlds 2000 to 2003, one seed: gated 1,200 steps (65 s), LSTM 3,000 (100 s), joined list (15 s), gated with the last piece handed in (93 s), fixed names (47 s), world (52 s) | 25 |
| **Together** | **about 39.5** |

The hand lists, the simulation, the wiped and unwiped second day and the untrained network cost almost nothing. The long runs decide the lengths: if a network gains more than .03 at second sight from double length, both networks get the longer training and the handed-in arm is dropped to pay for it. A saving to try first: choose the map's ridge on 2090 and keep it, since most of a world's 52 s is that choice (my reading of the pilot's log, not timed).
**Carried by four worlds:** list above network; network above LSTM (.18 in the pilot, two seeds of the gated network .010 apart); fixed names. **Given up:** least recent in a trained network, six lines trained, ten baskets, raw attention, the paper's version, any reason for the network's distance to the list.

### The author's questions
1. About 40 minutes, not 74. 2. Yes: the honest turn of the story stays, for the list. The part about the least-recent rule stays only as the exact simulation. 3. Yes, under change 6.

### Limits
One tuning world. My evidence list was tried with 5 dials in each of three forms on training signs; the author fits it again. Final worlds and test signs not opened. Not run: longer trainings, the LSTM with other rates, the handed-in arm with a second seed.

## 15. Answer to the review, and the plan frozen before the final runs (26 December 2026)

All twelve changes are applied. Checked first with my own new programs (`laundry.py`, `slate.py`):

| Point | Review | Mine |
|---|---|---|
| Evidence list, 1st / 2nd / all pieces | .327 / .830 / .777 | .330 / .830 / .777 |
| One line with a cut-off | .321 / .725 / .758 | the same |
| Ceiling | .4546 | .4546 |
| Every piece written, least recent minus in order | loses in all cases, .014 to .077 | loses in all 15 cases, .013 to .076 (1,000 days) |
| One line each | 0 when even, up to +.07 | 0 when even, up to +.064 |
| Usage with γ = .9 or .99 against strict | little change | .860/.864 against .844 (favourites), .958/.947 against .959 (visits) |
| Santoro Table 1 | 36.4, 82.8, 94.9; 24.4, 49.5, 63.6 | the same in the PDF text |

**Two rivals more, both simple, both from the question "what is the simplest repair?"**
- *One line for each basket.* The call itself tells which line is the customer's own, so five lines are enough: .776 over all pieces on 2090. This is the small slate by hand.
- *New lines count more than old ones* (a line's say shrinks by a factor with each later piece; chosen on past signs). On a slate that was not wiped the evidence list falls from .777 to .509 (other customers) and .336 (same customers, new baskets); with fading it keeps .72 on both. So yesterday's chalk is cured by a simple rule.

**Device.** One timed call on the card: 6 networks, 200 steps, 84 s, 70 ms for each network and step; the processor needs about 55. So the processor is used for everything (1.4 card minutes spent on the test). The LSTM runs in PyTorch, because its built-in LSTM is twice as fast; `test_laundry.py` shows the same losses as the JAX version over 20 steps.

**Settings runs, world 2090, seed 1, choosing signs** (1st / 2nd / all pieces):

| Network | Rate | Steps | Result |
|---|---|---|---|
| memory network | .002 | 1,200 | .124 / .639 / .641 |
| | .004 | 1,200 | .195 / .654 / .650 |
| | .008 | 1,200 | .162 / .616 / .615 |
| | .004 | 2,400 | .342 / .674 / .684 |
| LSTM | .001 | 3,000 | .168 / .373 / .355 |
| | .002 (pilot) | 3,000 | .180 / .483 / – |
| | .004 | 3,000 | .220 / .548 / .541 |
| | .008 | 3,000 | .240 / .592 / .578 |
| | .016 | 3,000 | .221 / .520 / .507 |
| | .004 | 6,000 | .272 / .662 / .642 |
| joined list | .002, .004, .008 | 800 | .811, .815, .812 at 2nd sight (first figure corrected after the runs; it stood as .816 by mistake, the choice of .004 is the same) |

**What this changes.** The LSTM gains .11 at second sight from twice the length and comes close to the memory network. "The memory network beats the LSTM" is therefore not safe, and the rule of the review applies: both get the longer training, and the arm with the last piece handed in is dropped. The page may not say that waiting was or was not the hard part.

**Frozen.** Worlds 2000 to 2003, training seed 1 to 4 in that order, test signs, 600 days:
1. memory network, rate .004, 2,400 steps;
2. LSTM, rate .008, 5,000 steps (more than twice as many as the memory network; 6,000 would pass the budget);
3. joined list, rate .004, 800 steps;
4. memory network with fixed baskets, rate .004, 800 steps. It is shorter than arm 1; the page says so. Its partner at the same order of length is the settings run above.

Lists by hand on the same days, dials chosen on past signs of the same world. Second day, wiped and not wiped, for all.

**Success lines:** (a) fixed baskets: first sight of old customers above .455 in all four worlds, new customers within .05 of .20 at second sight; (b) evidence list minus memory network, all pieces and second sight: 95% t interval over four worlds, "not settled" if it holds 0; (c) memory network minus LSTM: the same, no direction promised; (d) a network that does not start is shown and counted. Processor so far for this stage: 17.3 minutes of 40; the final runs are estimated at 21.

**Note after the final runs (26 December 2026).** The "17.3 minutes" above counts training only; drawing the worlds, the lists, the simulation and the tests are not in it. With the final runs (19.7 minutes) training took 36.7 minutes in all, and with the rest (estimated, not all timed) the stage used about 41 to 43 minutes, slightly over the limit of 40. Nothing in the plan was changed after the worlds were opened. The lists were scored before the networks had finished; their dials were fixed by rule on past signs.
