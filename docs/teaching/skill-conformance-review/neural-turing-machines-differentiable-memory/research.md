# Neural Turing Machines & Differentiable Memory: stage 1 design

Topic id `neural-turing-machines-differentiable-memory`, row M19 of the Meta-Learning module, first in the section "Memory & Generated Weights". Design only, 25 December 2026: no lesson, lab, program or page exists. Port 7612, build folder dist-ntm (stage 2), files `ntm`, CSS prefix `ntm-`. The catalogue holds a title only; there is no topic note.
Pilot code: `<scratchpad>/ntm/pilots/` (`jm.py` models and training, `jr1.py` runner, `par.sh`, `hand.py`, `rack.py`, `look.py`, `code.py`; raw results `jout.jsonl`). JAX on the processor, one thread per process. The older torch files `mem2.py`, `run.py`, `p1.py` gave no training result and are not evidence. **"Pilot" marks design evidence, never a page result. "Exact" follows from section 4.**

## 1. The question and its answer

**Title:** keep.

**The reader's question.** How can a network keep notes it can look up later, when every step must have a slope to learn from?

**Answer in plain words.** Give the network a rack of numbered holes and never let it choose just one. Every read and every write touches all the holes, each by a share, and the shares add up to one. A small change in a score then changes the shares, the shares change the answer, and training can follow that slope. A hole can be chosen by what is in it or by where it is. The rack is separate from the weights, so it can be made larger after training. Whether the network *learns* to use it is another matter: some runs do, some do not, and a simpler machine that is told the rule often does as well.

**Opening (plain visible paragraph).** A hotel has a night porter. Guests ring down and the porter writes a slip for each call, with six boxes to tick: taxi, breakfast, wake-up call, laundry, late checkout, quiet room. In the morning the day team needs all the slips back, in the order they came. With three calls the porter can keep them in mind. With forty nobody can. Behind the desk hangs a rack with numbered pigeonholes, and the porter puts each slip in the next hole. How could a network learn to do that by itself, from nothing but being told which ticks were wrong?
The page returns to it at the end of sections 3, 6 and 9.

**Outcomes**
1. Compute one soft write (erase, then add) and one soft read by hand.
2. Explain why a hard choice of hole gives no slope, and show the slope a soft choice gives.
3. Find a hole by content, by place, or by both, and say what each dial does.
4. Say why sharpening is needed when a head walks many steps.
5. Explain what the DNC adds: a list of free holes and a record of writing order.
6. Judge a memory model by runs that failed, longer sequences and a simple rival.

**Prerequisites (exact titles, all published):** "RNNs, LSTMs & GRUs"; "Attention Mechanism (Bahdanau, Luong)"; "Backpropagation & Automatic Differentiation". Helpful: "Convolution, Pooling & Receptive Fields" (the shift is a small convolution; explained in place); "Positional Encodings: Sinusoidal, Learned, RoPE and ALiBi" (section 8 only).

**First-pass route:** sections 1 to 6, 8 and 9. Sections 7 and 10 are marked as further.

## 2. The world: slips and a rack

- A slip is six ticks, each 0 or 1 with chance 1/2, independent. 64 kinds of slip.
- **Copy task ("slips").** n slips arrive one per turn, a bell rings, then n turns in which the machine must give the slips back in order. Practice: n from 1 to 10. Tests: 10, 20 and 40.
- **Lookup task.** Each slip comes with a room code (six values of +1 or -1, all different in one night). After the bell, rooms are asked in a new random order.
- The machine has 24 holes in practice and 64 in the tests. No weight depends on the number of holes.
- **A line "a slip is arriving" is part of the input.** Without it an empty slip looks exactly like a silent answering turn; section 5 shows what that did.
- Invented; the page says so. Three boxes (taxi, breakfast, wake-up) are enough for the hand trace.

World not used by another row in sm-terms.md or in M1 (walkers).

## 3. The story, section by section

1. **The porter's head.** An LSTM must squeeze all slips into a state of fixed size. *Need:* a store that grows without new weights. In "Meta-Learning Problem Formulation" the family that "remembers" reads its examples into a state or a memory; this lesson opens the memory. *Bridge:* so hang a rack beside the network. Who picks the hole?
2. **A hard pick teaches nothing.** Pick the best-scoring hole: nudge a score and the same hole wins, so the loss does not move and the slope is 0. *Need:* a choice that moves when nudged. Shares: computed slope and one step of learning. *Bridge:* reading by shares is easy; what does it mean to write in 90% of a hole?
3. **Write: rub out, then add.** Each hole loses share x erase, then gains share x add. Hand trace of one write over an old slip, then one read. Without the rubbing out the read is wrong. *Bridge:* the shares were given. Where do they come from?
4. **Find a hole by what is in it.** Key, cosine, key strength, softmax. This is one attention read: link, one-sentence reminder, no second lesson. New here: the store is *written by the same network*, and an empty or half-matching hole can win (key trap, with a mask as the cure). *Bridge:* "the next slip" has no content to search for.
5. **Find a hole by where it is.** Gate (keep the old place or take the found one), shift (step along a ring), sharpen. *Need for sharpening:* a shift that is only 80% sure smears out after ten steps. *Bridge:* all dials are made by the network. What does it learn to do with them?
6. **Watch a trained one.** Head trace of one run: the writing head walks round the ring one hole per slip, the reading head waits at its starting hole until the bell and then follows. It is the porter's own method, found from wrong ticks. *Honest point:* it never needed content search here.
7. **Which holes are free, and what came next (DNC; further).** The ring pointer overwrites slips that were not collected (exact chance). Free list from usage; link matrix for writing order; hand numbers for both. *Bridge:* a cleverer machine has more ways to go wrong in training.
8. **Longer than practised, and who else can do it.** NTM, LSTM, attention with ordinary positions; then the simple rivals: attention that restarts its count at the bell, and a plain tape whose writing head always moves on. *Finding to test:* the memory carries over, and so do the rivals that are told the rule.
9. **Count the runs that fail.** Every run is a dot. The lookup task, where the NTM did not learn at all in the pilot while the DNC did; what a failed run is doing (giving back the majority tick); the learning rate; the empty-slip story. *Bridge:* so was the idea a success?
10. **Where it went (further).** Cost (every hole touched each turn; the sparse version), the published spread, why such machines stayed rare, what survived: attention over stored items. "Memory-Augmented Neural Networks (MANN)" uses the rack to learn new classes from one example: named and linked, nothing more. "Fast-Weight Programmers" and "Titans: a memory that learns while a sequence arrives" write into weights instead.
**Last sentence:** "Touch every hole a little, and the network can learn where to put things; whether it does, you find out by counting all the runs."

## 4. Derivations and exact numbers (from `hand.py`, `rack.py`)

**Read.** r = sum_i w(i) M(i), w(i) >= 0, sum = 1. Then dr/dw(i) = M(i): the slope of the read with respect to a share is the content of that hole.

**Write.** M(i) <- M(i) * (1 - w(i) e) + w(i) a, elementwise, e in [0,1]. If w(i) = 1 and e = 1 the hole becomes exactly a; if w(i) = 0 nothing changes. Two heads: all erasing first, then all adding, so the order of heads does not matter.

**Hand trace (taxi, breakfast, wake-up).** Holes: 0 = (1,0,0), 1 = (0,1,1), 2 = (1,1,0) an old slip, 3 empty. Shares (0, .1, .9, 0), e = (1,1,1), a = (0,0,1).
- After erase: hole 1 (0,.9,.9), hole 2 (.1,.1,0). After add: hole 1 (0,.9,1), hole 2 (.1,.1,.9).
- Read with the same shares: (.09,.18,.91), cut at .5: (0,0,1), right.
- Without erase: hole 2 = (1,1,.9), read (.9,1,.92): wrong.

**Slope.** Scores (0, 1, 1.2, 0) give shares (.1244,.3382,.4130,.1244), read (.537,.751,.338). Target (0,1,1), squared loss .789, slope in the scores (.164,-.534,.339,.030). One step of size 1: shares (.096,.526,.268,.110), loss .401. Hard pick: hole 2, loss 2.0, slope 0 everywhere (where defined: it jumps at a tie).

**Content.** w_c(i) = softmax(beta cos(k, M(i))). Rows (1,0,0), (.6,.8,0), (0,1,0), (0,0,1), key (1,0,0): beta = 1: (.416,.279,.153,.153); 5: (.8705,.1178,.0059,.0059); 20: (.9997, ...).

**Key trap.** A hole holds [room | slip]; the key knows only the room. Right hole (1,0 | 1,1): cosine .577. Wrong hole (.8,.6 | 0,0): cosine .8. The wrong hole wins (.903 against .097 at beta = 10), because a full slip makes the right hole longer. Compare only the room part (mask): 1 against .8, shares .881/.119. Slips coded +1/-1 have equal length, so the trap weakens: .577/.462, shares .760/.240. *Condition:* cosine over the whole hole, key silent about the value part.

**Place.** gate: w_g = g w_c + (1-g) w_before; shift: w~(i) = sum_j w_g(j) s(i-j mod N_loc); sharpen: w = w~^gamma / sum, gamma >= 1. From the content shares at beta = 5: shift (stay .1, on .9) gives (.092,.795,.107,.006); gamma = 3 gives (.0016,.996,.0024,0).

**Blur (exact, ring of 128).** Shift (.1,.8,.1), no sharpening: largest share after 1, 2, 10, 20, 40 steps = .8, .66, .293, .202, .142. With gamma = 2 it stays at .959. Shift (stay .1, on .9): the peak also falls behind, at place 9 after 10 steps, 18 after 20, 36 after 40; with gamma = 2 it is .984 at the right place each time.

**Free list.** Usage (.9,.2,.5,1): filling the emptiest first gives (.01,.8,.1,0), sum .91 = 1 - product of usages. The sort order is constant between ties; the paper ignores the jumps and so do we, and we say so.

**Writing order.** Clean writes at 2, 0, 3: L[0,2] = 1, L[3,0] = 1; forward from 2 gives 0, then 3; backward from 3 gives 0. With writes of strength .9 the chain gives .81, then .6561, and a false link 2 to 3 of .081.

**Ring against free list (exact).** N_loc holes, k slips always waiting, one arrives and one randomly chosen waiting slip leaves per turn. A slip is overwritten if it is still there after N_loc turns: chance (1 - 1/k)^N_loc. For 8 holes and k = 2, 4, 6, 7, 8: .004, .100, .233, .291, .344 (simulated .003, .097, .232, .290, .339). The free list loses none while k <= N_loc.

**What a machine without lookup can do (exact).** The best single answer for all n requests is the majority tick, wrong in E[min(X, n-X)]/n of the ticks, X ~ Binomial(n, 1/2): n = 5, 10, 20, 40: .3125, .3770, .4119, .4373.

**One broken kind of slip (exact).** If exactly one of 64 kinds always fails, a sequence is entirely right with chance (63/64)^n: .854, .730, .533 for n = 10, 20, 40.

## 5. Pilot results

2,500 steps, 16 sequences a step, Adam, clipping at 10, rate falling in the last 30%. Score = share of 200 sequences entirely right. "Solved" = at least .99 at length 10; "carries over" = at least .95 at the longer length. FF = feed-forward controller, 64 units, 6,026 weights.

**Copy, first version of the world (no "slip arriving" line)**

| Arm | runs | solved at 10 | carries to 20 | to 40 |
| --- | --- | --- | --- | --- |
| NTM (FF), rate .003 | 10 | 7 | 7 | 7 |
| NTM (FF), rate .01 | 10 | 5 | 8 | 6 |
| NTM, LSTM controller, .003 (3,000 steps, 32 a step) | 3 | 1 | 0 | 0 |
| LSTM, 96 or 192 units, .003 and .01 | 4 | 0 | 0 | 0 |
| Attention, ordinary positions | 4 | 4 | 0 | 0 |
| Attention, rotary positions | 2 | 0 (.85, .98) | 0 | 0 |
| Attention, random increasing positions | 3 | 0 | 0 | 0 |
| **Rival:** attention, count restarts at the bell (positions drawn from a wide range) | 3 | 3 | 3 | 3 |
| **Rival:** plain tape, writing head always moves on, .003 (3,000 steps, 32 a step) | 3 | 3 | 3 | 3 |
| Same tape, .01 | 2 | 1 (the other had 310 steps with a non-finite slope) | 1 | 1 |
| NTM without content | 2 | 2 | 2 | 1 |
| NTM without place | 2 | 0 | 0 | 0 |
| NTM without sharpening, .003 / .005 | 2 / 2 | 1 / 2 | 1 / 2 | 0 / 1 |
| Memory starting random / learned | 2 / 2 | 1 / 2 | 1 / 2 | 0 / 2 |
| DNC (FF), .003 | 1 | 0 (.97) | 1 | 0 (.90) |

The LSTM gives back five slips (.94 to 1.0) but not ten; about 4 to 18% of its ticks are wrong at 10. It had the same number of steps, not the same degree of convergence, and the page must say so.

**The three failures at rate .003 were one fault of the world.** They scored .86/.75/.56, which is (63/64)^n. All failing sequences held the slip with no ticks; without it the same runs were 1.000 right. An empty slip and a silent answering turn were the same input. With a "slip arriving" line, on ten fresh seeds:

| Copy with the line | runs | solved at 10 | to 20 | to 40 |
| --- | --- | --- | --- | --- |
| NTM (FF), .003 | 10 | 10 | 10 | 10 |
| NTM (FF), .01 | 5 | 2 (others .34, .79, .65) | 2 | 2 |
| LSTM 96, .01 | 2 | 0 | 0 | 0 |
| Attention, ordinary positions | 1 | 1 | 0 | 0 |
| Plain tape, .003 | 2 | 2 | 2 | 2 |

This is a change of the world made after seeing results, for a stated reason, and it favours the NTM. The page tells it as a story in section 9 ("what were the failed runs doing?") and shows both counts.

**Lookup**

| Arm | runs | solved at 10 | to 20 | to 40 |
| --- | --- | --- | --- | --- |
| NTM (FF), .003, .005, .01, key strength started low or at 5 | 10 | 0 | 0 | 0 |
| NTM (LSTM controller) | 1 | 0 | 0 | 0 |
| NTM (FF), three times as many steps | 1 | 0 | 0 | 0 |
| DNC (FF), .005 | 2 | 2 | 2 | 1 (.97, .89) |
| DNC without links | 2 | 2 | 2 | 0 (.56, .85) |
| DNC without the free list | 2 | 0 | 0 | 0 |
| Plain tape, content read behind a learned gate (with and without shift; one run with three times the steps) | 7 | 0 | 0 | 0 |
| Plain tape, gate fixed open, shift kept | 2 | 0 | 0 | 0 |
| Plain tape, content only, gate fixed open | 2 | 0 (.98, .92) | 0 (.87, .67) | 0 |
| LSTM 96, .01 | 1 | 0 | 0 | 0 |
| **Rival:** attention without positions | 2 | 2 | 2 | 2 |
| Attention, ordinary / random positions | 1 / 1 | 1 / 1 | 0 (.31) / 1 | 0 / 1 (.99) |

The failed NTM runs have .311, .38, .414, .44 of the ticks wrong at 5, 10, 20, 40: the majority-tick figures of section 4. They keep a sum of all slips and look nothing up.
**Likely cause, not proved:** at the start the shift is spread over three holes and the gate is half open, so whatever content finds is smeared before it is read. Freeing the content read of both dials was the only change to the tape that came near solving the task (with only the gate fixed, one of two runs had begun to improve when it ended). The dials that make copying possible stand in the way of lookup.

**Head trace (four NTM copy runs, 8 slips, `look.py`).** Three solved runs: writing holes 0, 23, 22, ... (or 23, 22, ...), shares mostly above .95; the reading head stays at hole 0 with share 1.00 until the bell in two of them, then follows the same path. The unsolved run spreads both heads over all holes (.04 each). DNC lookup run: writing holes 0, 3, 2, 8, 5, 13, 16, 19, and each read returns to the right one with share .97 to 1.

Cost: 123 runs, about 126 minutes of single-thread time, run four at a time. **This is over the guideline of about 20 minutes**; most of it went into finding out why lookup failed and what the three bad copy runs had in common.

## 6. Experiment plan, fixed now

**Settings chosen on seeds 100 and 101; results on fresh seeds 200 onward.** Every arm gets four settings x two seeds, 2,500 steps, 16 sequences a step, same data stream per seed, processor only. Choice: highest mean share right at length 10, never at 20 or 40.

| Arm | Four settings |
| --- | --- |
| NTM (FF) | rate .003, .01 x memory start constant, learned |
| LSTM | rate .003, .01 x 96, 192 units |
| Attention, 2 layers, width 48 | rate .001, .003 x ordinary, rotary positions |
| Rival A: attention, count restarts at the bell | rate .001, .003 x width 32, 48 |
| Rival B: plain tape | rate .003, .01 x memory start constant, learned |

*Copy (main):* world with the "slip arriving" line. 20 runs for the NTM (its failure count is a result), 10 for each other arm.
*Lookup:* NTM (settings above, and also with the reading gate started open and the shift started at "stay"), DNC, DNC without links, attention without positions, 6 runs each, same tuning rule.
*Old world:* 10 NTM runs without the line, for the empty-slip story.

**Success as a number.** Solved: at least 99% of 200 sequences entirely right at length 10. Carries over: at least 95% at 20, and at 40. Reported: count of runs out of all runs started, every run as a dot, median, and runs with a non-finite slope. A run that fails stays in every count. Differences between arms: paired by seed, 95% t interval over runs, only where scores are not all 0 or 1; otherwise the counts with a Wilson interval.

**What could come out otherwise.** (a) The NTM may fail more often on fresh seeds; then the count is the finding. (b) The LSTM may reach length 10 with 192 units; it would still have to show 20. (c) Better starting dials may make the NTM learn lookup; then the page says "this start fails, that start works", which is the better lesson. (d) A rival may fail to carry over; then it is no rival and the text changes. (e) Without links the DNC may be as good on lookup, because lookup does not need order; the pilot leans to a small loss at 40 and two runs cannot decide it.
**What the page may not claim:** that memory beats attention; that an LSTM cannot copy ten slips; anything about language.

Time: about 50 s a run on average, 40 settings runs, 60 copy runs, 30 lookup runs plus their settings, 10 old-world runs: some 170 runs in all, about 2.4 hours of single-thread time, 35 minutes four at a time. To reach 20 minutes: cut the LSTM and attention arms to 6 runs and the lookup to 4.

**No-training parts, exact and free:** blur of a walking head, ring against free list, hand trace, majority floor, copying past the end of the rack (more slips than holes: the first slips are overwritten).

## 7. Drawings

1. Rack with shares as amber fills; the same rack before the write, after erase, after add (three panels, one row of numbers each).
2. Hard pick against soft pick: loss as one score moves; flat steps against a curve.
3. The five dials in order (find, gate, shift, sharpen, use), one bar chart of shares under each, same four holes throughout.
4. Blur: share over holes after 1, 10, 40 steps, with and without sharpening.
5. Head trace of a trained run: turns across, holes down, writing above, reading below. A failed run beside it.
6. Free list and links: holes as boxes, arrows for writing order.
7. Every run as a dot at 10, 20 and 40, one row per arm; counts at the right.
Palette: charcoal, amber for shares and writing, blue for reading, rose for failures. No green. Labels at least 12 px.

## 8. Labs (all show something at once, no guessing asked)

1. **Write and read one slip.** Opens on the hand trace. Sliders: share on hole 2, erase strength; toggle "skip the rubbing out". Shows all four holes and the read, with the wrong ticks in rose.
2. **The dials.** Opens on content shares, then gate, shift, sharpen. A "40 steps" button plays the walk; the reader sees the peak fall and drift, then stay with sharpening.
3. **Morning rack.** Opens playing: ring pointer against free list with k slips waiting. Slider k from 1 to 8; counts lost slips beside the exact chance.
4. **Look inside trained runs.** Recorded traces, not trained in the browser: solved, empty-slip run, majority-tick run; length 10, 20, 40.

## 9. Practice (not answered in the body)

1. Write (1,0,1) into hole 0 with share .8 and erase (1,0,1), then read hole 0 sharply. Which tick was not rubbed out, and does it matter?
2. The shift is (back .2, stay .6, on .2). Without computing further than two steps, say what happens to the largest share, and pick a sharpening strength that holds it.
3. Two guests leave slips with the same room code. What does a content read return? Propose a change that returns the later one.
4. A run gives .73 of 20-slip sequences right and .53 of 40-slip ones. Which kind of fault fits, and what would you print to find it?
5. A paper reports the best of ten runs at 98%. Write the two extra numbers you need, and say what each could change.
6. Transfer: a parking garage with numbered bays. Which of the lesson's ways of finding a bay does each fit: "my red car", "the bay after this one", "any empty bay", "the car that came in before mine"?
7. Code: add a second reading head to the short program and make it read the order backward.

## 10. Overlaps

| Idea | Taught there | Reminded here | New here |
| --- | --- | --- | --- |
| Scores, softmax, weighted read | Attention Mechanism (Bahdanau, Luong) | one sentence and link | reading a store the same network writes |
| Sharpness of a softmax | same lesson, "Change how sharply the read competes" | key strength in one line | sharpening after a shift |
| Walking through a source | same lesson, "Move through the source without moving backward" | link | a learned gate and shift on a ring |
| Fixed state, gates, fading credit, clipping | RNNs, LSTMs & GRUs | why the state is full | none |
| Finding a stored pattern by content | Modern Hopfield Networks | link in section 4 | none |
| Positions out of the practised range | Positional Encodings: Sinusoidal, Learned, RoPE and ALiBi, "Three different length questions" | two sentences | restarting the count as a rival |
| Memory in weights at test time | Titans: a memory that learns while a sequence arrives | link in section 10 | none |
| Shift as a small filter | Convolution, Pooling & Receptive Fields | one line | none |
| The family that "remembers" | Meta-Learning Problem Formulation | one sentence | opens the memory |
| Learning new classes with a memory, least-used writing | Memory-Augmented Neural Networks (MANN) | name only | none: left there |
| Writing by outer products | Fast-Weight Programmers | name only | none |
| Attention over support examples | Matching Networks | name only | none |

## 11. Symbols

From sm-terms.md, unchanged: 𝓛 loss, K shots (only when the module is named), N ways (not used here).
**New, for the reviewer to accept:** **M**_t memory matrix, bold, because plain M is the meta-batch; **M**_t(i) row i; N_loc number of holes, because N is ways; W numbers per hole; n number of slips; w_t(i) share of hole i (paper: weighting), with superscripts r and w for reading and writing; k_t key; beta_t key strength; g_t gate (unrelated to the projector g); s_t shift; gamma_t sharpening; e_t erase; a_t add (DNC paper: v_t); r_t what was read; usage u_t(i) (local, not the chance symbol u); **L**_t link matrix, bold; p_t last-written shares; f_t free gate.
Words: "hole" = memory location; "shares" = weighting; "head" = the part that reads or writes; "controller" = the network that sets the dials.

## 12. Links

In: "Meta-Learning Problem Formulation" (remember family). Out: all titles in section 10, plus "Recurrent Meta-Learners (RL², SNAIL)" as the recurrent sibling. Unpublished and therefore not linked: "Computational Models of Memory…", "Memory-Augmented Architectures (Titans, Memorizing Transformers)".
Further learning: Olah and Carter, "Attention and Augmented Recurrent Neural Networks", Distill, 2016 (S).

## 13. Claim ledger

T = paper text read; P = page looked at as a picture; S = through a page reader; X = search only.

| Claim | Source | How |
| --- | --- | --- |
| Read, erase, add, content and location addressing | Graves, Wayne, Danihelka 2014, arXiv 1410.5401, eqs 1-9 | T |
| Copy practised at 1-20 vectors, tested up to 120; one duplicated vector at 120; limit is the memory size | same, copy section | T |
| Location addressing "essential for some forms of generalisation" | same | T |
| No count of failed runs is given there | same, whole text read | T |
| Free list, usage, links; three drawbacks of the NTM | Graves et al. 2016, Nature 538:471 | T |
| Mean bAbI error over 20 runs: DNC 16.7 ± 7.6% (first variant), NTM 28.5 ± 2.9, LSTM 27.3 ± 0.8; best single DNC run 4.3 | same, extended table | P |
| Constant memory start about 3.5 times faster on copy than a learned one; random start did not finish; others met non-finite slopes | Collier and Beel 2018, arXiv 1807.08518 | T |
| Key and value not separated; freed holes not wiped; links blur; fixes cut mean bAbI error 43% | Csordás and Schmidhuber 2019, arXiv 1904.10278 | T |
| Large spread between starts; links matter little in question answering | Franke, Niehues, Waibel 2018, arXiv 1807.02658 | T; its table is not quoted, columns not checked |
| Dense memory costs grow with its size; sparse version 1,000 times faster and 3,000 times smaller at the sizes tested | Rae et al. 2016, arXiv 1610.09027 | T |
| Networks with a stack or tape carry over in length on some tasks where others do not; best run reported | Delétang et al. 2023, arXiv 2207.02098 | T |
| Randomised positions help transformers with length | Ruoss et al. 2023, arXiv 2305.16843 | T |
| A hard, discrete tape needs reinforcement learning | Zaremba and Sutskever 2015, arXiv 1505.00521 | T |
| Read-only memory with soft reads, trained end to end | Sukhbaatar et al. 2015, arXiv 1503.08895 | T |
| Everything in sections 4 and 5 | own programs | computed |

Differences from the papers, to state on the page: our slips are 6 wide, not 8; one reading and one writing head; feed-forward controller; Adam, not RMSProp; both heads start at hole 0; memory of 24 holes in practice, 64 in tests; a random memory start did train in one of two of our runs (the other had the empty-slip fault), against the paper's finding.

## 14. Open questions for the reviewer

1. May the page keep the "slip arriving" line as the main world and tell the empty-slip failure as a story? I recommend yes, with both counts shown.
2. May stage 2 use about 35 minutes of queue time (four processes), or should it be cut as in section 6?
3. The LSTM does not reach length 10 in the pilot. Is an equal number of steps enough, or should one LSTM get three times the steps as a check? I recommend the check.
4. Lookup with better starting dials for the NTM has not been piloted. If it still fails, the page says so and gives the cause as likely, not proved.
5. Is the DNC section "further", or on the first-pass route? I recommend "further"; the free list is then met only in the lab.
6. Accept the bold **M**, N_loc and the word "hole"?

DESIGN READY

**Summary.** (1) A night porter must give back all slips in order; memory in the head is too small. (2) Hang a rack beside the network. (3) A hard choice of hole has no slope, so every hole is touched by a share. (4) Writing is rubbing out, then adding; one write and one read by hand. (5) Holes are found by content, which is an attention read, or by place, with gate, shift and sharpening. (6) A trained run walks the ring like the porter. (7) The DNC adds a free list and a record of order. (8) At two and four times the practised length the memory holds; an LSTM and ordinary attention do not; attention that restarts its count and a plain tape do. (9) All runs are counted: ten of ten or two of five by learning rate, none of twelve on lookup. (10) The idea that lasted is the soft read.
Pilot numbers: section 5. World: hotel pigeonhole rack, six-tick slips. Open questions: section 14.

## Design review (25 December 2026, independent design reviewer for META)

**APPROVED WITH CHANGES.** The porter, the soft write and "count every run" make one clear story. The lookup part must be rebuilt, because the failure is mostly a matter of how the dials start.

Checked with separate code (`<scratchpad>/metareview/n19a.py`, `n19b.py`, `n19c.py`):
- The hand trace of one write and one read, the slope, the content shares, shift and sharpening, blur, free list, ring chances, majority ticks and (63/64)^n all agree. So do the writing-order numbers and the key trap.
- The pilot counts, recomputed from `jout.jsonl`.

### Required
1. **Lookup: "the NTM solved 0 of 12" may not be printed as a finding about the NTM.**
   - It is not the published setting. Graves et al. used, for their recall task, 4 heads, 256 units, 128 holes of 20 numbers, 146,845 weights, RMSProp at 1e-4 and at most 6 items. They report near zero cost after about 30,000 sequences. Yours: one reading and one writing head, 64 units, 6,026 weights, up to 10 slips, 40,000 sequences.
   - The start decides much. I changed only starting biases (step .005, 2,500 steps, your trainer):

   | Machine | Start | Solved at 10 |
   |---|---|---:|
   | plain tape | yours (your runs: two at .005, one at .01, one with key strength 1) | 0 of 4 |
   | plain tape | reading gate open (+3), reading shift at "stay" (+3), key strength 5 | **2 of 2** |
   | NTM | the same reading start | 0 of 4 (three at .005, one at .01) |
   | NTM | writing head starts "keep the place, move on", reading start as yours | 0 of 2 |
   | NTM | both starts | **1 of 3** |

   Even the solved runs stay below .11 of sequences at length 40. So your likely cause is right for reading, and there is a second one for writing. Until the slips lie apart there is nothing to look up, and until reading works nothing rewards laying them apart. Say it as "likely", with these arms as the evidence.
   - Final arms: NTM with your start and NTM with both starts, 10 runs each; plain tape with the reading start, 6; DNC, 6; attention without positions, 6. Print whatever comes. The page states the published setting beside ours.
2. **Number of runs.** 7 of 10 has a 95% Wilson interval of .40 to .89 and 10 of 10 of .72 to 1.00: they overlap, and Fisher's test gives p = .21. With 20 each, 14 against 20 gives p = .02. So 20 NTM runs in the main world **and 20 in the old world**, on the same seeds. Other arms 10. State the interval beside every count. 2 of 2 means .34 to 1.00: no sentence may rest on two runs.
3. **The change of the world is told on the page,** in the running text of section 9 and not only in a note: what we saw, why we added the line, both counts, and that the line was added after seeing results and helps the NTM.
4. **Every arm gets the line.** So far only the NTM, one LSTM size, attention with ordinary positions and the plain tape had it. The restarted count, rotary positions and the LSTM with 192 units did not. The final runs repeat them all. The two worlds are never mixed in one table, and neither are 3,000 steps of 32 sequences with 2,500 of 16.
5. **LSTM.** Equal steps, and one LSTM with three times the steps (10 runs, not one). Sentence: "at this amount of practice". If its loss is still falling at the end, say so.
6. **The rivals are not "simpler machines".** The attention rival has 38,502 weights against the NTM's 6,026, and we handed it the rule: each answer turn is given the same position number as the slip it must return. Say "two machines with part of the rule built in". The plain tape is given only the writing rule and still learns its reading: say that too. The answer sentence becomes "a machine that has the rule built in does it more reliably", and only if the final counts show it.
7. **Choosing settings with two seeds** is coin tossing when runs end at 0 or 1. Use 3 seeds; ties go to the lower share of wrong ticks at length 10, then to the lower rate. The NTM at .01 solved fewer runs than at .003 in both worlds, so its choice is not in doubt.
8. **Links on lookup.** Drop the claim and the arm "DNC without links": lookup does not need order, and six runs cannot settle a small loss at 40. Links are taught by the hand trace. (`jout.jsonl` holds some runs twice, same seed and same scores: `results` must count each seed once.)
9. **DNC.** With 2 runs nothing is claimed. With 6, "6 of 6 against 0 of 6" would be settled (p = .002), "6 against 3" would not (p = .18).
10. **Hand trace.** Say why hole 1 reaches wake-up 1.0: it had .9 left and got .1. Otherwise it looks like a mistake. Print the read of the *old* slip once, so that the reader sees what was rubbed out.

### Overlap
Separate lesson. The section titles you name exist in the attention and position lessons. Keep section 4 to one reminder and a link. Section 2 (hard against soft choice) is new here as a slope with numbers. MANN (M20) keeps least-used writing.

### Answers
1. Yes, with both counts (changes 3 and 4).
2. Yes, through the queue. With 20 old-world runs and the new lookup arms, minus the links arm, expect about 40 minutes. If it must be 35, take attention and rotary down to 6 runs, never the NTM.
3. Yes (change 5).
4. Piloted above; planned as change 1.
5. "Further" is right. Two sentences on the free list go into section 6, so that Lab 3 is understood on the first route.
6. Bold **M**_t is accepted for the memory. The page never uses M for the meta-batch, and lesson rows (M1, M20) are never named on a page. N_loc is accepted. **W is not:** it is a weight matrix everywhere else, and w_t are the shares. Write D_loc for the numbers per hole. s_t (shift), g_t, gamma_t and r_t are local and defined at first use; Meta-RL lessons use s, gamma and r for state, discount and reward. "Hole" and "shares" are accepted. M20 takes over **M**_t, N_loc and D_loc.

## Frozen plan for stage 2 (25 December 2026, written before any final or settings run)

This replaces section 6. All ten changes of the design review are accepted. Symbols: D_loc for the numbers per hole instead of W.

**Programs.** `public/learn-code/ntm/memory_machines.py` and `train.py`; the same arithmetic as the pilots (compared in `<scratchpad>/ntm/same.py`). Processor, one thread, through small.sh. 2,500 steps of 16 nights unless stated. Score: 200 nights at each of 5, 10, 20, 40 slips, 64 holes, the same nights for every machine.
**Definitions.** Solved: at least 198 of 200 nights entirely right at 10 slips. Carries over: at least 190 of 200 at 20, and at 40. Beside every count its 95% Wilson interval. Two counts are called different only if Fisher's two-sided p is below .05.

**Settings.** Copy with the line, seeds 100, 101, 102, four settings for each machine:
| Machine | Settings |
| --- | --- |
| NTM | rate .003, .01 x memory start constant, learned |
| Plain tape | rate .003, .01 x memory start constant, learned |
| LSTM | rate .003, .01 x 96, 192 units |
| Attention, count restarts | rate .001, .003 x width 32, 48 |
| Attention, ordinary; attention, rotary | rate .001, .003 at width 48: two each, four for "attention" together |

Lookup, seeds 100, 101, 102, two rates each: NTM as before, NTM with both starts, tape with the reading start, DNC: .003, .01; attention without positions: .001, .003.
Choice: most solved runs; ties by fewest wrong ticks at 10 slips over the three runs; then the lower rate, then the smaller or constant version. Never by 20 or 40.

**Final runs, fresh seeds from 200 on.**
| Task | Machine | Runs |
| --- | --- | --- |
| copy with the line | NTM | 20 |
| copy without the line | NTM, same setting and seeds | 20 |
| copy with the line | plain tape, LSTM, attention with restarted count | 10 each |
| copy with the line | LSTM, 7,500 steps | 10 |
| copy with the line | attention ordinary, attention rotary | 6 each |
| lookup | NTM as before, NTM with both starts | 10 each |
| lookup | tape with the reading start, DNC, attention without positions | 6 each |

**What each comparison can show.** Line against no line: what the missing line does to the NTM's count. Restarted count and plain tape: whether machines with part of the rule built in copy as reliably; both have other weights and other built-in parts, so no cause is named. NTM before against both starts on lookup: whether the start matters (the two changes together, not each). DNC against NTM on lookup: a difference between whole machines.
**What will be printed.** All counts, whatever comes. No machine is called unable; "not within N steps, with this start". The published setting for the paper's recall task stands beside ours. Pilots had already seen most of these arms, with other seeds; the page says that the line was added after failures were seen.
**Time.** About 250 single-thread minutes if a run takes what it took in the pilots; 35 to 45 minutes with six side by side. If the queue is too full, nothing is cut from the NTM.

## Outcome of stage 2 (25 December 2026)

**Settings chosen by the frozen rule** (90 runs, seeds 100 to 102): NTM .003, constant memory start; plain tape .003, constant; LSTM 192 units, .01; attention with restarted count .001, width 32 (all four settings solved 3 of 3 with no wrong tick, so the lower rate and the smaller width); attention ordinary .001, rotary .001; lookup: NTM .01, NTM with both starts .01, tape with the reading start .01, DNC .01, attention without positions .001.

**Deviations from the frozen plan.** None in arms, seeds, numbers of runs or definitions. One pack of runs was stopped by the queue's time limit; its missing run (seed 217 without the line) was started again from the beginning. Added after the final runs, and marked as such in `data-provenance.md`: `failed_runs.py`, `traces.py`, the loss curves.

### The ten changes of the design review
1. *Lookup.* Done. Old start 0 of 10, both starts 3 of 10, tape with the reading start 1 of 6. Old against both starts: p = .21, so the page calls the start "one likely reason" and says that 3 against 0 can be luck. The paper's setting stands beside ours. Nobody but the DNC (3 of 6) and attention carries over to 40.
2. *Number of runs.* 20 in each copy world, intervals beside every count: 17 of 20 against 9 of 20, p = .02.
3. *Change of the world.* In the running text of section 9, with "after seeing the failures" and "helps the NTM"; the first trial's 3 of 10 is told as a trial, both final counts are in one table.
4. *Line for all arms.* All arms of section 8 have it. All runs have 2,500 steps of 16, except the LSTM arm that is labelled.
5. *LSTM.* 0 of 10 at equal steps, with the loss still falling in all ten; 8 of 10 with three times the steps; 0 of 10 at 20 slips in both.
6. *Rivals.* "Machines with part of the rule built in", weights printed. The restarted count has 17,478 weights, not 38,502, because the smaller width won. **"Does it more reliably" is not on the page**: 10 of 10 against 17 of 20 gives p = .53, and at 40 slips 8 and 9 of 10 against 17 of 20.
7. *Settings.* Three seeds, ties as asked.
8. *Links.* No claim and no arm. `summarise.py` counts a seed once.
9. *DNC.* 6 runs: 3 solved. Against the NTM's 0 of 10, p = .04; the page adds that the machines differ in more than the free list.
10. *Hand trace.* The 1.0 in hole 1 is explained; the old slip is read once.
Symbols: D_loc for the numbers per hole.

**What came out otherwise than in the pilots.** With the line, 3 of 20 NTM runs still failed (pilot 0 of 10). Two had learned the task and lost it in a jump of the loss. The DNC solved 3 of 6 (pilot 2 of 2). The plain tape carries over in 8 of 10.
