# Fast-Weight Programmers: stage 1 design

Topic id `fast-weight-programmers`, row M21 of the Meta-Learning module, section "Memory & Generated Weights". Design only, 25 December 2026: no lesson, lab, program or page exists. Port 7616, build folder dist-fastweights (stage 2), files `fast-weights`, CSS prefix `fwp-`. The catalogue holds a title only; there is no topic note.
Pilot code: `<scratchpad>/fast-weights/pilots/` (`exact.py`, `more.py`, `shift.py`: no training; `writer.py`: slow weights trained across evenings, output `w_0.log` to `w_2.log`). **"Pilot" marks design evidence, never a page result. "Exact" follows from section 4.**

## 1. The question and its answer

**Title:** keep.

**The reader's question.** Can a network's weights themselves be the memory, written afresh for every task by another network?

**Answer in plain words.** Yes. One network learns slowly, over many tasks, how to write. Inside a task it writes each pair "when you hear this, answer that" into the weights of a second, very plain network, by one multiplication per weight. Reading is just running that second network. The price is that all pairs share the same weights: pairs whose keys look alike mix, and only as many can be kept exactly as a key has numbers. A plain list of the pairs never mixes them. What the weights can do and the list cannot is answer for a key that was never stored, when one rule lies behind the pairs. Then writing is learning, and correcting the old answer learns more from the same pairs than adding to it.

**Opening (plain visible paragraph).** A small music club has another band every night. The desk has a row of microphones coming in and a row of loudspeakers going out, and at every crossing sits a knob: how much of this microphone goes to that loudspeaker? In the afternoon there is a soundcheck. Each singer sings a note and says how loud they want to be in each loudspeaker; the engineer turns the knobs. In the evening nobody asks again. The knobs know. Next day another band comes, and all knobs go back to zero. The engineer took years to learn how to turn knobs. The knobs learn a band in ten minutes. What if both were networks?
The page returns to it at the end of sections 2, 6, 7 and in the last section.

**Why this world.** The desk is not a picture of a weight matrix, it is one: loudspeakers = W x microphones. A voice that reaches two microphones is an overlapping key, and engineers already call the result *crosstalk* or *bleed*. A singer who changes their mind is a corrected value. A knob below zero is a real thing too: the sound is turned over.

**Outcomes**
1. Say which weights are slow, which are fast, who changes each, and when each is wiped.
2. Write two pairs by outer products and read them by hand.
3. Compute how much one stored pair leaks into another, and say how many pairs fit under three meanings of "fit".
4. State when an additive fast-weight memory and linear attention give the same number, and name two changes that break it.
5. Compare adding with correcting: newest pair, oldest pair, a changed wish, a rule behind the pairs.
6. Decide between a list, an additive write, a correcting write and least squares, and say what the slow weights contribute.

**Prerequisites (exact titles, all published):** "Self-Attention & Multi-Head Attention"; "Sparse & Linear Attention Variants" (section 3: one record into a running sum); "Meta-Learning Problem Formulation". Helpful: "Matrix Decompositions (SVD, QR, Cholesky, LU)", "Neural Turing Machines & Differentiable Memory".

**First-pass route:** sections 1 to 4, 6, 7, 8 and 10. Sections 5 (second half) and 9 are marked "Deeper".

## 2. The world: evenings at the club

- An **evening** is a task. Support = the soundcheck pairs (voice, wish). Query = a voice in the show. Wiped after the evening.
- **Voice** = key **k** or x: how strongly the singer reaches each of d microphones. **Wish** = value **v**: how loud in each of p loudspeakers.
- **Free evening:** every singer's wish is their own; nothing connects them. Question: a singer from the soundcheck sings again (recall).
- **Rule evening:** the wishes follow one rule of the evening, v = U s, where s is the singer's own sound before the microphones mix it; U is new each evening. Question: a singer who missed the soundcheck.
- **Bleed:** the microphones stand the same way every evening. They hear x = A s, A_ij = bleed^|i-j|, bleed .6 in the main experiment. This is what evenings share, so it is what slow weights can learn.
- Hand trace: 2 microphones, 3 loudspeakers (left, middle, right). Main: d = 8, p = 4, soundcheck of 16.
- s and U have independent normal entries (U with variance 1/d, so a wish has variance 1): "saying nothing" scores exactly 1. Invented; the page says so.

World not used by another row (sm-terms.md searched: no desk, club or microphone among the META and SSL worlds).

## 3. The story, section by section

1. **Knobs that are set afresh.** The desk is a one-layer network without a bend: out = W · in. Two kinds of weights: the engineer's know-how (slow, trained over many evenings) and the knobs (fast, set within one evening, then wiped). "Meta-Learning Problem Formulation": the slow ones are shared, the knobs play the part of phi_i. "Neural Turing Machines" hung a rack beside the network; here no rack: the notes go into the weights. *Bridge:* how does one sung note become six knob positions?
2. **One write, one read.** Knob = wish of that loudspeaker x strength in that microphone. All six at once: the outer product. Ines (1,0) wants (2,0,1); Raj (0,1) wants (0,3,1). Read each; then both at once gives the sum (2,3,2). Name it: **W** <- **W** + v k^T, read W q. *Rival stated here:* a notebook with one line per singer does this too. *Bridge:* Raj steps closer to Ines's microphone.
3. **Bleed.** Raj is now (.6,.8). Written the same way, Ines gets (2,1.8,1.6) instead of (2,0,1): exactly .6 times Raj's wish on top. General law: what you get = own wish + sum of overlap x other wishes. *Need:* how many singers until the mixture drowns the wish? *Bridge:* count.
4. **How many fit?** Three answers to three questions. (a) *Some* knob setting serves all: at most d singers with unrelated voices, any wishes. (b) Plain adding is exact: only voices at right angles. (c) Plain adding is good enough: exact error chance for yes/no wishes, and the exact squared error (n-1)/d. Then the notebook: no error at all, and with 64 microphones and 64 loudspeakers it needs fewer numbers than the desk up to 31 singers, where adding already gets 7.2% of the yes/no wishes wrong. *Honest point:* as a store the desk is worse than the notebook. *Bridge:* so why write into weights? First see that we have met this machine before.
5. **The same machine under another name.** Swap the order of the sums: W q = sum over singers of v_i (k_i · q). That is attention with the softmax left out. Link to "Sparse & Linear Attention Variants", section 3; here only the reading "that running sum is a weight matrix". Conditions in a table. *Deeper:* why softmax attention is no fixed matrix (rank argument), so why its list can hold more. *Bridge:* the sum only grows. What if a singer changes their mind?
6. **Correct, don't pile up.** Ines now wants (0,1,1). Adding: she gets (2,2.8,2.6). Correcting: ask the desk first, write only the difference. One line of reminder and links for the single correction (taught in "RWKV & Linear Attention Models", section 6; "Titans", section 2). New here: what a correction does to all others. The newest is exact, the fourth newest has error about .3, the oldest is lost: errors by age, exact curve. *Surprise:* on free evenings correcting is no bigger memory. With a volume dial on the output, plain adding is *better* on average from about 12 singers at 16 microphones. Going through the soundcheck again and again heals it, up to d singers. *Bridge:* so what is correcting good for?
7. **When a rule lies behind the wishes.** A singer who missed the soundcheck. The notebook can only offer the most similar singer. The desk answers from the rule. Three exact laws for the share still missing after K pairs: adding 1 - K/(K+d+1), correcting (1-1/d)^K, best possible from the pairs max(0, 1-K/d). Adding is one step of gradient descent on all pairs from zero; correcting is one step per pair. So reading a sequence *is* training a small network. *Honest rival:* keep the notebook and solve least squares: exact from d pairs on. Then the rule changes half-way: least squares on everything averages two rules, correcting forgets the old one. Give least squares a fading memory and it wins again after 16 pairs, for d x d more numbers. *Bridge:* everything so far had voices without bleed. Who removes it?
8. **What the slow weights learn.** Train the writer over many evenings: a key map B and a strength. Its best answer is known: B undoes the bleed. Pilot: see section 5. Then the test that shows what "shared" means: move the microphones. The learned writer is now worse than an untrained one, .69 against .12, and with opposite bleed worse than saying nothing. Ties back to "Meta-Learning Problem Formulation" (another family). *Bridge:* where did this idea come from, where is it used?
9. **Deeper: from a parked car to language models.** 1992: a slow network without hidden units learns to remember in which of three slots the car stands, with three fast weights. Both forms: one output for every fast weight, or outer products of two short vectors: d + p numbers instead of d x p. 2016 fading fast weights; 2021 the equality with linear attention and the correcting rule; 2022 a weight matrix that rewrites itself; 2024 correcting rule trained in parallel, in language models. Published numbers with their conditions. Dated, short. Whole weights made by a network for a task: "Meta-Networks (MetaNet) & Hypernetworks for Meta-Learning". What a trained transformer computes from examples: "Task Vectors & Gradient Descent in Transformers".
10. **Which one would you take?** Table: list, adding, correcting, least squares; columns: exact recall, unseen key, changed wish, numbers kept, cost of a read. Return to the club and answer the opening.
**Last sentence:** "The band leaves, the knobs go back to zero, and what stays is knowing how to turn them."

## 4. Derivations and exact numbers

All in `exact.py`, `more.py`, `shift.py`; every formula checked against simulation (300 to 1,500 evenings, agreement to about .01 to .03).

**Write and read.** W = sum_i v_i k_i^T. Rows are loudspeakers, columns microphones.
Ines k = (1,0), v = (2,0,1); Raj at (0,1), v = (0,3,1): W = [[2,0],[0,3],[1,1]]. Reads exact.
Raj at (.6,.8): W = [[2,0],[1.8,2.4],[1.6,.8]]. Ines reads (2,1.8,1.6); Raj reads (1.2,3,1.6). Squared errors 3.6 and 1.8.

**Crosstalk.** For keys of length 1: W k_i = v_i + sum_{j≠i} (k_j·k_i) v_j. For another length the own wish is multiplied by |k_i|^2.

**(a) Some matrix fits.** W K = V has a solution for every V if and only if the columns of K are linearly independent, so n <= d. If wishes are not arbitrary, more can fit (section 7). For Ines and Raj: [[2,-1.5],[0,3.75],[1,.5]]. With n > d keys in general position and wishes with independent entries of variance 1, the best matrix leaves on average 1 - d/n of the squared size (projection of each row of V on a d-dimensional subspace).

**(b) Adding is exact for all wishes** if and only if K^T K = I.

**(c) Yes/no wishes.** Keys with entries ±1/sqrt(d), wishes ±1, all by fair coins. A read times its true sign is 1 + (1/d) x a sum of (n-1)d fair ±1 steps, so the chance of a wrong sign is P(sum < -d) + half P(sum = -d), a binomial. d = 64: n = 9: .0023; 17: .0228; 31: .0721; 33: .0787; 65: .1587; 129: .2398 (simulated .0029, .0234, .0789, .1575, .2385). About Phi(-sqrt(d/(n-1))).
*Squared error* for any wishes with variance 1 and keys with E[k k^T] = I/d and length 1: (n-1)/d. With the best volume dial c = d/(n-1+d): (n-1)/(n-1+d).

**Numbers kept.** Notebook n(d+p), desk d·p. The notebook is smaller while n < dp/(d+p): for 64 and 64, n < 32. Correcting to an exact fit of n = d pairs saves a factor 1 + d/p.

**Same as linear attention.** W q = sum v_i (k_i·q): only the brackets move. Conditions: (1) keys and queries go through fixed maps and are compared by a dot product; (2) no softmax; (3) both sides use the same pairs: for position t, those up to t; (4) the start is W = 0, otherwise add W_0 q; (5) a divided version needs a second running sum z, taught in the linked lesson; (6) exact arithmetic (order of adding changes the last digits). A fading memory equals attention with weights gamma^(t-i). Correcting equals a list whose weights also depend on **later** keys: weight_i = beta k_i · [(I - beta k_{i+1} k_{i+1}^T) ... (I - beta k_n k_n^T) q]. Checked to 3e-16. It is linear in the wishes, not in the keys.

**Softmax attention is no matrix of fixed size (deeper).** Suppose exp(k·q) = phi(k)·phi(q) with m features. Then for n keys the n x n table exp(k_i·k_j) has rank at most m. But exp(k·q) = exp(|k|²/2) exp(-|k-q|²/2) exp(|q|²/2), and the middle table (Gaussian kernel) is strictly positive definite for different keys, so the rank is n. For n > m that is impossible. Dividing rows by their sums does not change the rank, so it holds for the shares too. Condition: exact arithmetic, all keys allowed. In doubles 64 random points in the plane give rank 60.

**Correcting.** W <- W + beta (v - W k) k^T, for keys of length 1; other lengths divide by |k|². Raj after Ines: error (-1.2,3,.4); W = [[1.28,-.96],[1.8,2.4],[1.24,.32]]. Raj exact, Ines (1.28,1.8,1.24), squared error 3.816 against 3.6 + 1.8 when adding.
*Round after round:* the squared error of Ines falls by (.6²)² = .1296 a round: 3.816, .4946, .0641, .0083, .0011. In general rounds converge to an exact fit when the keys are independent and 0 < beta < 2 (Kaczmarz's method; exact fit nearest to the start).
*Changed wish (0,1,1):* adding (2,2.8,2.6); correcting (0,1,1), and Raj moves to (-.768,2.52,.856).

**Error by age (keys uniform on the sphere, wishes variance 1, beta = 1).** Let F = E|W|²/p, a_m = E|W k_i|²/p after m later writes. F' = (1-1/d)F + 1, a_0 = 1, a' = a(1 - 2/d + 2/(d(d+2))) + F/(d(d+2)) + 1/d, error = a_m - 2(1-1/d)^m + 1. Uses E[P A P] = (tr(A) I + 2A)/(d(d+2)) for a random direction and symmetric A. d = 16, n = 32: newest 0, fourth newest .331, middle 1.209, oldest 1.622 (simulated .349, 1.202, 1.603). An error above 1 is worse than silence.

**Mean error over all stored singers, d = 16**

| singers | adding | adding, best volume | correcting | correcting, best volume | correcting, best strength and volume | best possible matrix |
| --- | --- | --- | --- | --- | --- | --- |
| 4 | .188 | .158 | .114 | .113 | .107 | 0 |
| 8 | .438 | .304 | .277 | .269 | .240 | 0 |
| 12 | .688 | .407 | .438 | .410 | .348 | 0 |
| 16 | .938 | .484 | .590 | .528 | .433 | 0 |
| 32 | 1.938 | .660 | 1.057 | .795 | .635 | .5 |
| 64 | 3.938 | .797 | 1.496 | .939 | .790 | .75 |

So without a volume dial correcting looks far better; with one it does not at full strength. The page shows both. (With weak strength, correcting turns into adding, so with both dials it can never be worse.)

**Rule evenings** (no bleed, no noise, normal voices, d = 8; share of the wish still missing for an unseen singer)
- Adding, best constant: E|U s - c sum v_i x_i^T s|² with E[S²] = K(K+d+1) I for S = sum x x^T gives c = 1/(K+d+1) and a rest of **1 - K/(K+d+1)**.
- Correcting, strength 1, divided by |x|²: each pair removes one random direction from W - U: **(1-1/d)^K**.
- Least squares, shortest solution: random K-dimensional subspace: **max(0, 1-K/d)**. For normal U this is also the best possible guess.

| pairs | adding | correcting | least squares | most similar singer | soft notebook, best sharpness and volume |
| --- | --- | --- | --- | --- | --- |
| 4 | .692 | .586 | .5 | 1.31 | .86 |
| 8 | .529 | .344 | 0 | 1.07 | .71 |
| 16 | .360 | .118 | 0 | .87 | .53 |
| 32 | .220 | .014 | 0 | .73 | .36 |

(first three exact, last two simulated)

**Why adding and correcting are learning.** Loss of one pair: half |v - W x|². Slope: -(v - W x) x^T. At W = 0 the slope over all pairs is -sum v x^T, so adding = one step from zero on the whole soundcheck. Correcting = one step per pair, each from where the last one ended. The single-step identity is taught in the RWKV and Titans lessons; the pairing and the three laws are new.

**Rule changes after 16 pairs.** Correcting, after k more pairs: (2 - (1-1/d)^16)(1-1/d)^k = 1.103, .647, .222 for k = 4, 8, 16 (simulated 1.079, .656, .224). Least squares on everything: 1.51, 1.14, .68. Least squares with fading .8: 1.47, .68, .05. Least squares told when the change came: .49, 0, 0. Adding, best volume: .96, .89, .68.
*Fading least squares* (recursive least squares) keeps a second d x d matrix beside W.

**Noisy wishes** (d = 8, spread of noise 1, 64 pairs): strength 1: 1.33; .2: .19; ridge .13. With 16 pairs: strength .3 gives .50, plain least squares 1.13, ridge .42. The strength is the step size: large forgets fast and follows noise, small is slow. Beside it one link to "Meta-Learning Problem Formulation" (trust).

**With bleed (what the slow weights should find).** Hearing x = A s, adding with key map B reads sum v_i (B x_i)·(B q). It equals the best adding without bleed when B A is orthogonal times a scale, that is B^T B proportional to (A A^T)^-1. For correcting, the same B makes the voices round again and strength 1 is best without noise. Any rotation of B does equally well, so compare (BA)^T(BA) with the identity, never B itself.
For adding this is the minimiser over all single-step key maps (Ahn et al. 2023, Theorem 1, for another prior on the rule; ours is their isotropic case (7) after the change of coordinates: 1/((n-1)+(d+2)) = 1/(K+d+1)).

**Moved microphones** (writer made exactly for bleed .6; share missing after 16 pairs): bleed .6: .119; .3: .317; 0: .694; -.3: 1.112; -.6: 2.036. Raw keys, strength 1: .988, .281, .118, .277, 1.007.

## 5. Pilot: slow weights trained across evenings

d = 8, p = 4, bleed .6, 16 pairs, no noise, 64 evenings a step, Adam, 1,500 steps, rate .01, seeds 0, 1, 2; 4,000 test evenings. Share of the wish missing for unseen singers.

| Arm, trained at 16 pairs | seed 0 | seed 1 | seed 2 | exact value it could reach |
| --- | --- | --- | --- | --- |
| adding, strength only | .831 | .831 | .831 | - |
| adding, learned keys | .405 | .399 | .420 | .360 |
| correcting, strength only (learned .32) | .708 | .708 | .708 | - |
| correcting, learned keys (learned strength .999 to 1.003) | .119 | .119 | .119 | .118 |
| soft notebook, learned keys | .530 | .530 | .530 | - |
| no training: least squares / most similar singer / silence | 0 / 1.26 / 1 | | | |

- The same correcting writers at 4, 8 and 32 pairs, never practised: .58, .34, .014, on the exact law (.586, .344, .014).
- (BA)^T(BA), scaled, differed from the identity by at most .028 to .035 in any entry: the slow weights found out how to undo the bleed.
- **Learned adding had not arrived** (.40 to .42 against .360; its entries were still up to 25% off). Same steps and rate as the other arms, so the page may not say "adding reaches .40": final runs search the rate, and train this arm three times as long.
- Learned adding is poor at other lengths (.93 at 4 pairs, where the best constant gives .692), because my pilot divided the strength by K. The best strength is 1/(K+d+1). Final version: one learned number a in 1/(K+a), with the exact value 9 beside it.
- With bleed, plain least squares on 4 pairs scores 1.15, worse than silence: the shortest solution in microphone space is not the best guess. In the singers' own space it is .5. Ridge with the right prior is the fair ceiling below 8 pairs.
- Time: each file (five arms and the tests) took under 8 minutes on a busy machine.

## 6. Experiment plan, fixed now

**Main experiment (section 8 of the page).** World as in section 2, rule evenings, bleed .6, K = 16, no noise.

| Arm | Learned across evenings | Weights |
| --- | --- | --- |
| adding, strength only | one number | 1 |
| adding, learned keys | key map B, strength | 65 |
| correcting, strength only | one number | 1 |
| correcting, learned keys | B, strength | 65 |
| soft notebook, learned keys | B, sharpness (attention with softmax) | 65 |
| least squares; ridge with the right penalty; most similar singer; silence | nothing | 0 |

*Settings:* the two one-number arms are not trained: their best number is read off a fine grid on settings evenings, which favours these rivals. The three arms with a key map: rate from .003, .01, .03 (extended if the best lies at the edge) on seeds 100 to 102, by the error at K = 16 on settings evenings; 1,500 steps for all. The learned adding arm and learned correcting are both run at 4,500 steps too.
*Final:* 10 fresh seeds (200 to 209); each has its own past evenings; one fixed set of 4,000 test evenings, opened once. Report every seed, mean, 95% t interval of the paired difference. Test at K = 4, 8, 16, 32 (trained at 16 only).
*Success:* (1) learned keys help correcting: interval of the paired difference below 0. (2) They come to the exact answer: every seed within .01 of .118. (3) (BA)^T(BA), scaled, differs from the identity by less than .05 in every entry.
*Second experiment, no new training:* the saved writers with the microphones moved (bleed .3, 0, -.3), beside correcting with raw keys and strength 1. Success: the learned writer is worse than raw keys at bleed 0. *Null case:* writers trained at bleed 0 (3 seeds) should gain nothing over raw keys.
*Free evenings:* the exact table of section 4 and the simulation; no training.

**What could come out otherwise.** (a) Learned adding could reach correcting: then the page says the writer matters more than the rule. The formula forbids it for a single-step linear read (.360 is the floor), unless the arm is built differently. (b) The soft notebook with learned keys could beat correcting at small K. (c) A learned writer could survive the move better than the exact one. (d) Training could stop short of the exact key map; then the page says after how many steps.
**What the page may not claim:** that fast weights are a better memory than a list; that correcting stores more pairs; that a language model does least squares; that the slow network "understands" bleed; anything about recurrent networks as rivals (not run here).

**Time.** As the pilot is written, about 90 trainings of up to 1.5 minutes would break the budget of 20 minutes. So stage 2 trains all seeds of an arm side by side in one array (each seed with its own evenings), and all rates of the search the same way: about nine calls through small.sh. Estimate, not measured: 15 to 20 minutes of one-thread time; the first call is timed, and if it is slower the 4,500-step runs go down to 5 seeds, never the main ones. No graphics card.

## 7. Drawings

1. The desk: microphones across, loudspeakers down, knobs at the crossings; above it the slow network that sets the knobs. Slow = charcoal outline, fast = amber.
2. One write: strip k above, strip v at the left, the 3 x 2 knobs filling in; then the second singer; numbers in the cells. Read below.
3. Overlap: two arrows with an angle; the shadow of one on the other is the leak.
4. How many fit: error against number of singers at d = 64; adding (exact), some matrix (0 up to 64), notebook (0); a second strip with numbers kept, crossing at 32.
5. Two orders of the same sum: down the list, or into the matrix first.
6. Errors by age, d = 16, 32 singers: adding flat, correcting rising from 0; line at 1 = silence.
7. Share missing against pairs: three exact laws and the notebook.
8. The rule changes: same axes, time running.
9. What the writer learned: (BA)^T(BA) before and after training as two 8 x 8 grids; error against training step for each arm with every seed.
Palette: charcoal, amber for fast weights and writing, blue for keys, rose for errors. No green. Labels at least 12 px.

## 8. Labs (all show something at once)

1. **The desk.** Opens on Ines and Raj. Drag Raj's voice round (angle), change the wishes, switch "add / correct". Knobs, both reads, leak in rose. Shows the leak = overlap x wish.
2. **Fill the desk.** Plays: singers arrive one by one at 16 microphones, free wishes. Bars = error of every singer so far, newest at the right. Switch add / correct; volume dial; the notebook's zero line. Exact mean beside the one drawn.
3. **An evening with a rule.** Plays: pairs arrive, four curves fall (add, correct, least squares, most similar singer) beside the exact laws. Button "new rule now". Slider for noise and strength.
Each reads its numbers from the same functions as the programs; compare JavaScript and Python on the shipped inputs.

## 9. Programs

`public/learn-code/fast-weights/`: `desk.py` (hand trace, laws, equalities; NumPy), `evenings.py` (world and arms), `train_writer.py` (PyTorch, processor), `results.json`, `test_fast_weights.py`, README, data note. Library route: `torch.einsum` / `numpy.linalg.lstsq` for the same reads; a DeltaNet library is named and marked "not run here".

## 10. Practice (not answered in the body)

1. *Warm-up.* Three microphones, two loudspeakers: write two given pairs, read a third voice that is half of each. Say why no new write was needed.
2. *Core.* Two voices overlap by .3 and a third is at right angles to both. Without computing knobs, give the leak into each singer.
3. *Core.* A desk with 32 microphones and 8 loudspeakers: up to how many singers does the notebook need fewer numbers? What changes with a 1-loudspeaker desk?
4. *Diagnosis.* A program's list version and matrix version agree for the first tokens and drift apart later; three candidate causes (query mapped differently, a softmax left in, the current pair written after the read). Which printout separates them?
5. *Diagnosis.* A colleague reports that correcting "stores twice as much" as adding at 32 singers. Which dial did they forget, and what would you plot?
6. *Transfer.* A shop's till learns barcodes to prices during the day, and prices change. Which write, which strength, and when would you keep the list?
7. *Derivation, deeper.* The two pairs are written in the other order by correcting. Which matrix comes out, and after many rounds does the order still matter?
8. *Coding.* Let the strength fall as 1/t in the noisy rule evening and compare with the fixed strength; run before the hint is printed.

## 11. Overlaps

| Idea | Taught there | Reminded here | New here |
| --- | --- | --- | --- |
| Queries, keys, values, softmax | Self-Attention & Multi-Head Attention | one sentence | none |
| Regrouping the sum, S and z, "linear" cost, feature maps, a record taken out again | Sparse & Linear Attention Variants, §3 | link, one line | the sum *is* a network's weight matrix; table of conditions; rank argument against softmax |
| One corrective write, gradient of half the squared error, key length, overshoot | RWKV & Linear Attention Models, §6; Titans, §§2-3; Sparse & Linear Attention Variants, §8 | one worked line and links | effect on all other pairs by age; volume dial; rounds; three laws; rule change |
| Overlap moves an old answer | Titans, §2 | link | sum over many pairs, exact error chance |
| Network whose weights move while a sequence arrives; learned rate | Titans, §§4-6 | link in section 9 | none |
| 0.138 d and binary patterns | Modern Hopfield Networks | link in section 4: another task (repairing a pattern) | none |
| A store beside the network, addressing | Neural Turing Machines & Differentiable Memory | one sentence | the store is the weights |
| One new class bound from one example | Memory-Augmented Neural Networks (MANN) | name only | none |
| Networks that output whole weight sets | Meta-Networks (MetaNet) & Hypernetworks for Meta-Learning | name; d + p against d x p numbers | none |
| What trained transformers compute from examples | Task Vectors & Gradient Descent in Transformers; In-Context Learning as Meta-Learning | name only | none: we show our own writer, no transformer |
| Family, support, query, another family | Meta-Learning Problem Formulation | words and link | a writer as the shared part |

Separate lesson justified: its question (weights as the memory of a task, and what learning to write buys) is not asked in any of them. Section 6 must stay short on the single write.

## 12. Symbols

Unchanged from sm-terms.md: S_i, Q_i, K (pairs per evening, no classes: said once), phi_i, sigma.
**New, for the reviewer:** **W** fast weight matrix, p x d (W is a weight matrix everywhere else too, which is the point); k, v, q key, value, query; d microphones, p loudspeakers; beta write strength (in M19 key strength; Meta-RL behaviour policy; local); c volume dial (not the class prototype c_k; perhaps write "volume" in words only: recommended); B key map (in M4/M5 pictures per step; local); A bleed matrix (amplitude in sine tasks; local); U rule of the evening (in M1 the inner loop U(theta, S_i): **clash, I propose R for the rule**, and s for a singer's own sound); n stored singers.
Words: *evening* = task; *voice* = key; *wish* = value; *leak* or *crosstalk*; *adding* / *correcting* (papers: Hebbian or sum rule / delta rule, Widrow-Hoff); *notebook* = lookup table; *slow* / *fast weights*; *writer* = slow network. "Slow copy" (SSL) is something else and is not used here.
**Orientation:** W is loudspeakers x microphones, as in the RWKV and Titans lessons; the linear attention lesson has S = W^T. Said once in section 5.

## 13. Links

Out: all titles in section 11. In: Neural Turing Machines already names this lesson; wanted from "Sparse & Linear Attention Variants" §8, "RWKV & Linear Attention Models" §6 and "Titans" §2 (one line each, coordinator). All prerequisites are in the manifest.
Further learning: Schmidhuber's overview page (below).

## 14. Claim ledger

T = paper text read (text extracted from the PDF); S = read through a page reader; own = computed here. All 25 December 2026.

| Claim | Source | How |
| --- | --- | --- |
| Slow net S sets fast weights of F; one output per fast weight, or FROM x TO products; S seen as writing key and entry | Schmidhuber 1992, Neural Computation 4(1):131, author's HTML copy, node2 | S |
| Parked car: three slots, S and F without hidden units, three fast weights, on-line training, solved within 6,000 steps | same, node8 | S (figures to be checked against the page once more in stage 2) |
| Fast weights before 1991: von der Malsburg 1981, Feldman 1982; earlier outer-product memories had fixed rules (Steinbuch 1961, Kohonen 1972, Palm 1980) | Schlag, Irie, Schmidhuber 2021, arXiv 2102.11174, §2 | T |
| Removing softmax gives eqs. 8-11, the same machine; linear transformers are this with a normaliser, eqs. 15-19 | same, §§3.1-3.2 | T |
| No more than d_dot orthogonal keys; more gives retrieval error | same, §4.1 | T. The paper speaks of orthogonal keys; for *some* matrix independent keys are enough: said on the page |
| Correcting rule with learned strength, eqs. 20-24 | same, §4.2 | T |
| Trained linear attention with 64 features starts to err at about 60 pairs; softmax best but struggles above 500 | same, §6.1.1 | T |
| WikiText-103 test perplexity, small: Transformer 34.1, sum rule 38.3, delta 35.5; medium: 29.6, 33.0, 31.5 | same, Table 2 | T. Column reading to be checked against the picture in stage 2 |
| Fading fast weights; at 20 / 50 / 100 units error 1.81 / 0 / 0% against LSTM 60.81 / 1.85 / 0% | Ba et al. 2016, arXiv 1610.06258, Table 1 | T |
| N x N auto-associative weights cannot hold more than about N real vectors; simple outer products 0.15 N binary | same, §3 | T |
| Best single layer of linear attention on random linear rules = one preconditioned gradient step; formula (6), (7) | Ahn et al. 2023, arXiv 2306.00297, Theorem 1 | T |
| A linear attention layer can be built to do one gradient step | von Oswald et al. 2023, arXiv 2212.07677, Prop. 1 | T. Left to the task-vector lesson, one mention |
| DeltaNet: keys of length 1, at strength 1 the old matrix is multiplied by a projection; trained in parallel over the sequence; ahead of GLA in recall at 340M, behind at 1.3B; 3B slightly below a Transformer | Yang et al. 2024, arXiv 2406.06484, §§3.3, 4.1-4.2 | T |
| A weight matrix that rewrites itself with outer products and the delta rule; few-shot and RL tests | Irie et al. 2022, arXiv 2202.05780 | T (abstract, introduction) |
| Fast weights trained by backpropagation with fixed Hebbian form; Omniglot | Miconi et al. 2018, arXiv 1804.02464 | T (abstract) |
| LSTM that writes a fast weight memory | Schlag et al. 2021, arXiv 2011.07831 | T (abstract) |
| "Equivalent apart from normalization", priority statements | Schmidhuber's page, 1991 fast weight programmer | S. The author's own account; said so if used |
| Current models with correcting writes (Gated DeltaNet, Kimi Delta Attention) | taught in Sparse & Linear Attention Variants, §8 | link only |
| Kaczmarz's method; Widrow-Hoff 1960; recursive least squares | textbook facts | **not yet sourced**: read one canonical text in stage 2 or leave the names out |
| Everything in sections 4 and 5 | own programs | own |

Differences from the papers, to state on the page: our fast network has no bend and no other layers; keys are divided by their length, not by their sum; one strength for all pairs, where the papers let the writer choose one for each; the voice itself, not a learned value, is the input to B; linear rules only.

## 15. Notes on the brief's warnings

- Simple rivals on every result: notebook, soft notebook, least squares, ridge, silence. Least squares wins every noise-free rule evening; the page says so in section 7, not at the end.
- Best volume for adding was added because the plain comparison flattered correcting.
- The pilots saw all arms and formulas with seeds 0 to 2 and other test evenings; the page says that the main outcome was known from the formula before the runs.
- Ideas looked at and dropped: a trained recurrent rival (belongs to the recurrent meta-learner lesson); MNIST or language (no claim needs them).

## 16. Open questions for the reviewer

1. Accept R for the evening's rule and "volume" in words, so that U(theta, S_i) and c_k stay free?
2. Is the rank argument against softmax worth its place in section 5 (marked deeper)?
3. Should section 7 keep the fading least squares arm? I recommend yes: it is the honest best fixed-size rival, and it costs one row.
4. Is one strength for all pairs enough, or should the writer choose it per pair (as in the 2021 paper)? Without noise 1 is best for every pair, so it could only matter in a noisy arm; I recommend leaving it to practice 8.
5. Two experiments with 65 weights are small. The exact formulas carry the page; the training shows only that the slow weights find them from past evenings. Enough?

DESIGN READY

**Story in ten lines.** (1) A club's desk: the knobs are weights, set at the soundcheck, wiped at night; knowing how to turn them stays. (2) One write is an outer product, one read a multiplication: Ines and Raj by hand. (3) Voices that reach the same microphones leak into each other, by overlap times wish. (4) Some knobs serve at most d unrelated voices; plain adding errs long before; a notebook never does and is smaller up to 31 singers. (5) The same sum in another order is linear attention, under listed conditions; softmax attention is no matrix of fixed size. (6) A changed wish piles up when adding and is replaced when correcting; the newest are safe, the oldest fade; with a volume dial correcting is no larger store. (7) When a rule lies behind the wishes, the desk answers for unheard singers, the notebook cannot: 1 - K/(K+d+1) against (1-1/d)^K; least squares on the notebook beats both. (8) Slow weights, trained over many evenings, learn to undo the bleed and reach the exact law; move the microphones and they do harm. (9) From a parked car in 1992 to language models. (10) Which one to take, and the answer.
**Pilot numbers:** sections 4 and 5. **World:** evenings at the club, new. **Practice world:** a shop's till. **Open questions:** section 16.

## Design review (25 December 2026, independent design reviewer for META)

**Verdict: APPROVED WITH CHANGES.** The question is its own, the world is a real matrix, and the derivations hold. Three comparisons are not yet even, and one of them reverses a sentence of section 7.

### What I recomputed with my own code
- *Hand trace, crosstalk, correcting, rounds, changed wish, exact fit:* all as printed. Yes/no error chances .0023, .0228, .0721, .0787, .1587, .2398: all as printed. Correcting as a list with weights that depend on later keys: agrees to 1e-16.
- *Free evenings, d = 16* (2,500 evenings): adding and correcting, with and without volume, agree with the table to .015. Errors by age at 32 singers: 0, .34, 1.22, 1.59.
- *Rule evenings, d = 8* (4,000 evenings): the laws for adding and correcting agree to .006. Moved microphones: .118, .322, .688, 1.161, 1.972 for the exact writer, .977, .277, .117, .281, .983 for raw keys; same picture as yours.

### Changes
1. **Even length treatment.** Correcting divides by |x|^2, adding does not. So .360 against .118 mixes two things. With each written pair divided by |x|^2, adding follows **1 - K/(K+d-1)**: .636, .467, .304, .179 at 4, 8, 16, 32 pairs (simulated .632, .462, .304, .179). Derivation: S = sum of u u^T over random unit directions; E tr S = K, E tr S^2 = K + K(K-1)/d. Use this law for the comparison and in the trained arm; the raw one can be a line in "Deeper". Correcting still wins clearly (.304 against .118).
2. **The notebook is not yet given its chance.** Your soft notebook cannot turn a sound over and ignores loudness. Let it look for the most similar *or most opposite* voice, take the sign with it, and scale by length. Best sharpness and volume then give **.627, .437, .273, .154**, below adding by either law; the single nearest with sign and length .705, .612, .520, .446. (I searched sharpness on the evenings I scored; one number, 4,000 evenings.) So these statements fall: "the notebook can only offer the most similar singer", "the notebook cannot", and "what the weights can do and the list cannot is answer for a key never stored". What stays true: correcting beats every notebook read tried here, and least squares *on the notebook* beats both. Say: a list also answers, but by likeness; the rule has to be worked out, by correcting or by least squares. Put the signed soft notebook in the table, in lab 3 and in the trained arm.
3. **"Correcting is worse than adding from about 12 singers" is true only at strength 1 with a volume dial.** Best strength *and* volume: .111, .241, .347, .432, .632, .791 for correcting against .164, .307, .406, .482, .656, .798 for adding. Strength alone, without volume, gives .369 at 12 and .458 at 16. The gain shrinks as the desk fills (.02 at 32 singers, under .01 at 64). Sentence for the page: "At full strength, correcting pays for the newest singers with the oldest. With both dials set best it is a little better than adding, and the gain goes away as the desk fills." Drop "correcting is no bigger memory" and "plain adding is *better*" without these conditions, also from the ten-line story.
4. **State the conditions of the three laws beside them.** Rule independent of the voices with mean 0 and variance 1/d; pairs without noise; new voice drawn like the old ones. Correcting: voice directions uniform, strength 1. Raw adding: *normal* voices (uses fourth moments), best constant known for each K. Least squares: independent voices; "best possible" only for a normal rule. Expectation over rule, soundcheck and new voice. Same for (n-1)/d: unit keys with E[k k^T] = I/d, wishes independent with mean 0.
5. **Three meanings of "fit".** Keep (a) and (c); (b) is one sentence. Say in (a) "for *any* wishes". The answer in plain words needs the same words.
6. **Count of numbers.** Yes, the notebook must store its keys, or it cannot look anything up; n(d+p) is right, and the crossing at 32 too. But numbers are not bits. In the yes/no case a notebook entry is one bit, while a knob after n writes takes up to n+1 values. With 64 and 64 the notebook needs 128n bits and the desk about 4096 log2(n+1): they meet near 255 singers, not 32. One sentence and "counted in numbers" on drawing 4. The writer's own weights (B) are the same for both and belong to neither count.
7. **Training plan.** My runs settle the open arm. Learned raw adding: .424 at rate .01 and 1,500 steps, .362 at rate .03, .362 at 4,500 steps; so your .40 to .42 was an unfinished run. With pairs divided by length: .304 at both rates, on two seeds. Keep the search of three rates; choose steps per arm from the settings curve and run *every* arm at the longer length too, not two of them. Success (2) for adding: within .01 of .304. Success (1) cannot fail once (2) holds, so call it a check, not a finding.
8. **The missing simple rival: whitening.** The singers' own sounds have equal, independent spread, so the covariance of the voices is A A^T. A B that makes past voices round undoes the bleed with no wishes and no training. Measured with correcting at 16 pairs, bleed .6 (3,000 evenings; raw keys .987, exact B .119): B from 16, 64, 160, 1,600 past voices gives .327, .152, .131, **.120**. So 100 past soundchecks without a single wish reach what the training reaches. And B from *this evening's own* 16 voices gives **.065**, better than the exact shared B, and stays at .066 to .067 after the microphones move (bleed 0 and -.6). It costs a first pass over all voices before the first write, and with fewer than 8 voices it does not work. (Adding with that same B is least squares.) It belongs in section 8 as a named rival, and it makes the point of the section sharper: what is shared by the evenings is how the microphones stand, and there is more than one way to learn it; the shared writer earns its place when an evening is short or must be written as it is heard. Do not write that training is needed to find B.
9. **Moved microphones.** .694 is calculated for an exact writer, not measured on a trained one. Until the saved writers are tested the design must say so; on the page print the trained writers' numbers, with the exact one beside them. Say "worse than untrained once the bleed is far enough from .6": at bleed .3 the writer loses only by .317 to .281.
10. **Least squares under bleed** scores 0 from 8 pairs on, below every trained arm. Section 8 must say it in the body: the learned writer buys a cheap write and a fixed size, not a better answer. Below 8 pairs use ridge with the right penalty as you plan.
11. **Rule change.** Say how the volume of adding was chosen (yours is the best for each k, on the scored evenings; a favour to adding). Fading .8 was one value: search it on settings evenings.
12. **Shorten to eight sections.** Join 1 and 2 (the desk, then the first write). Section 9 becomes a short closed "Deeper" inside the last section: parked car, 2021 equality, one line on language models, at most one table of published numbers. In 7 keep the rule change to one paragraph and the lab; noise lives only in the lab and practice 8. The body then runs: write, crosstalk, how many, same as attention, correct, a rule, learn to write, choose.
13. **Tie to "Meta-Learning Problem Formulation" at the front, not only in section 8.** Section 1 needs one table row in its words: learned across evenings (key map, strength), set within one evening from the support (knobs, phi_i), wiped after. Say that sections 2 to 7 use a hand-made writer and that section 8 trains it; otherwise a reader asks for seven sections where the second network is.
14. **Word clash.** *Leak* belongs to "Meta-Train / Meta-Test Split" (a test unit seen in training). Use *crosstalk* for a stored pair heard in another's answer and *bleed* only for the microphones.
15. **Softmax argument.** It shows that no fixed matrix of features gives softmax attention for *all* key sets. It does not show that "its list can hold more". Cut that clause; the capacity statement has its own evidence (2021 paper, section 6.1.1).
16. **Practice.** 5 is answered by section 6 (volume dial): replace it, for example by a report where a trained writer is compared with raw keys on evenings with new microphones, and ask for the missing control. 3 is fine with its new numbers; add the bit count there.
17. **Sources.** Checked today: in the author's HTML copy, node8: three slots, one input and three outputs for F, six inputs and three outputs for S, no hidden units, solved within 6,000 *time steps* (not training sequences: say so). Report FKI-147-91 is dated 26 March 1991; the journal paper is 1992; the overview page itself names von der Malsburg 1981 and Feldman 1982 as earlier. Write "described in 1991, published in 1992" and give priority as the author's account; section 2 of the 2021 paper has the same author. In the text of the 2021 paper the perplexities 34.1, 38.3, 35.5 and 29.6, 33.0, 31.5 stand in the rows you give them. Ba 60.81 / 1.85 / 0 and 1.81 / 0 / 0 found; DeltaNet's 340M / 1.3B / 3B statements found. Kaczmarz, Widrow-Hoff and recursive least squares: leave the names out unless one text is read.

### Overlap
I read the corrective-write passages of the three lessons. RWKV section 6 has the residual write, the gradient reading, the key-length effect and one case where a third pair moves; Titans has overlap k^T q changing an old answer, and an outer loop that learns the write rate; Sparse & Linear has one full-strength correction and forget-then-correct. None counts how many pairs fit, gives the error by age, the laws for a hidden rule, or trains a writer over tasks and moves the world. So the lesson stands on its own, if section 6 opens with the changed wish and gives the single correction no more than three lines and the links. Titans' learned rate should be named in section 8 ("there one number, here where to write").

### Your questions
1. Yes: R for the evening's rule, "volume" in words. R is a return in the RL rows and photos per newt in "Prototypical Networks", neither near this page; say it once.
2. Yes, as "Deeper", with change 15.
3. Yes, one row, with change 11.
4. One strength is enough.
5. Yes. The laws carry the page; the training is called a small check that the writer can be found from past evenings, and no evidence about large models.

### Limits
Small simulations by me on seeds of my own; trainings: six, two seeds. I did not run the soft notebook with learned keys and sign, the trained writers after the move, or the fading search. The published tables were checked in extracted text, not against the picture of the page.


## 17. Stage 2: the review's changes checked, and the plan (author, frozen before any settings or final training)

**All 17 changes hold; none is objected to.** Checked with new programs (`public/learn-code/fast-weights/`: `desk.py`, `how_many.py`, `rule_evening.py`), other seeds than the reviewer's:

| Change | My check |
| --- | --- |
| 1 | adding with length treated: drawn .632, .468, .304, .184 against 1 - K/(K+d-1) = .636, .467, .304, .179 |
| 2 | signed soft notebook, dials chosen on settings evenings: .617, .444, .278, .162; single nearest line with sign, length and volume .732, .640, .538, .451. With low sharpness this notebook turns into adding, which is why it can never be much worse |
| 3 | now an exact recursion for any strength (function `ages`): strength and volume best .107, .240, .348, .433, .635, .790 against .158, .304, .407, .484, .660, .797 |
| 4, 5, 9, 10, 12-17 | taken over in the text |
| 6 | bits: 128 n = 4096 log2(n+1) between 255 and 256 singers |
| 7 | plan below |
| 8 | map from 16/64/160/1,600 past voices .321/.153/.131/.121; from the evening's own 16 voices .066, after moves .065; with exactly 8 own voices 0 (whitened they stand at right angles), 10: .167, 12: .113; below 8 the map does not exist |
| 11 | fading chosen on settings evenings for each length (.95, .9, .1, .4): 1.737, 1.417, .143, 0; volume of adding now chosen on settings evenings too: .995, .956, .870, .662 |

**World and arms** as in section 6, with these changes: written pairs are divided by the squared length in *both* writes; the notebook uses sign and loudness and has sharpness and volume; adding has volume d/(K + a) with learned a (exact 7, start 0); correcting has strength (start .5, exact 1).
**Settings:** every arm with a key map at rates .003, .01, .03 (extended if the best is an edge and better by more than .003) and at 1,000 and 3,000 steps, seeds 100 to 102, scored at 16 pairs on settings evenings (generator 31). Rate per arm: smallest mean error. Length: 1,000 for all arms, unless some arm at its best rate gains more than .003 from 3,000 steps; then 3,000 for all. Raw voices: strength and volume read off a grid on the same evenings.
**Final:** seeds 200 to 209, one array; test evenings from generators 4244, 4248, 4256, 4272 (4, 8, 16, 32 pairs) and 4300 to 4303 (moved microphones: bleed .3, 0, -.3, -.6), 4,000 evenings with 4 new singers each, opened once.
**Success, written beforehand:** (1) adding: every seed within .01 of .304; (2) correcting: every seed within .01 of .118; (3) (BA)^T(BA), scaled, within .05 of the identity in every entry for correcting; (4) moved to bleed 0 every trained correcting writer is worse than raw voices at full strength; (5) *null case:* three writers trained at bleed 0 differ from raw voices by less than .01. "Learned keys help correcting" follows from (2) and is a check only. No success line for the notebook: open whether learned keys bring it below adding.
**What I had seen before:** the laws, the pilots of section 5 and the reviewer's runs, so (1) to (4) are expected.

**Settings runs (seeds 100 to 102; error at 16 pairs on settings evenings, mean of three).** Adding: 1,000 steps .400 / .344 / .319 at rates .003 / .01 / .03, 3,000 steps .343 / .318 / .318. Notebook: .291 / .291 / .291, 3,000 steps .290. Correcting: .123 / .123 / .124, 3,000 steps .123. Raw voices: adding .801 at its best volume; correcting .701 at strength .56 and volume .70.
By the rule: best rates adding .03, notebook .01, correcting .003; no arm gains more than .003 at its best rate from 3,000 steps (adding .0014), so **1,000 steps for all**. Adding's best rate is an edge and better by more than .003, so .1 (and .3) are tried before the final runs; if .1 is better than .03 it is taken, otherwise .03 stays.
These evenings are a little harder than average for every writer (the exact map itself is to be compared on the same evenings), so the final program also scores the exact map with adding on the test evenings. The success lines stay as written.

**After the closing review (written before the run `train_writer.py dials`).** The table of trained writers gave adding a volume that knows K, the notebook one volume learned at 16 pairs. New rule, the same for all three ways: the key map stays as trained at 16 pairs; the dials are picked for each number of pairs on 2,000 evenings from generators 3104, 3108, 3116, 3132 (strength or sharpness off a grid, volume by its formula), then scored on the test evenings already used. The writers are trained again from the same seeds; the program stops if they do not repeat the saved scores. Expected: notebook near .63/.44/.28/.16 (the reviewer's seed 200), adding and correcting as before.
