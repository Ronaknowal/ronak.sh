# Foundation Models as Few-Shot Learners: research and design (stage 1)

Row M30. Topic id `foundation-models-as-few-shot-learners`, checked in
`src/learn/data/generated/navigation.js`: title "Foundation Models as Few-Shot
Learners", category `meta-learning`, section "Learning Inside the Context",
level frontier, order 864, status planned, no prerequisites recorded,
`designStatus: individual-design-required`. Short name `fm-fewshot`, port 7673,
build folder `dist-fmfewshot`. 26 December 2026. Author record, not an
independent review.

Nothing has been added to the repository except this file. Pilot code and logs:
`<scratchpad>/fm-fewshot/` (`toollib.py`, `arms.py`, `exact.py`, `p0_sanity.py`,
`p0b_time.py`, `p1_pilot.py`, `p2_curve.py`, `p3_pilot.py`, `p4_steps.py`,
`pilot3_seed0.json`, `p4_clean.log`, saved machines `machine_clean_900_*.pt`).
**Every number marked "pilot" comes from one or two development worlds and is
design evidence, not a page result.**

There is no topic note for this id (checked `docs/teaching/topic-notes/`). There
is no written brief; the catalogue holds a title only.

## 0. Computing used so far, and what is left

Processor time, added up after every call, as the brief requires.

| Call | Processor seconds |
| --- | --- |
| `p0_sanity.py` (world checks, 100 steps, timing) | 4.1 |
| `p0b_time.py` (batch sizes) | 9.3 |
| `p1_pilot.py` (first world, two machines, all ways at 20 labels) | 83.7 |
| `p1_pilot.py` again, after the corpus changed | 85.9 |
| `p2_curve.py` (does the machine read a prompt? 2,600 steps) | 123.5 |
| `p2_curve.py` again, with repeated lines in the lists | 73.5 |
| `p3_pilot.py` (the design as it now stands, 4/8/20/60 labels) | 261.2 |
| `p4_steps.py` (how short the pretraining can be; both questions) | 46.8 |
| `exact.py` (exact facts, NumPy) | 0.6 |
| *subtotal at the design review* | *688.6 s = 11.5 minutes* |
| `rework.py` (tie rules, the place a description is read, three questions, 40 draws; trains nothing) | 109.8 |
| `p5_gpt2.py` (the prompt door: GPT-2 small read from the machine's store) | 85.4 |
| *subtotal at the second design review* | *883.8 s = 14.7 minutes* |
| `p6_gpt2fix.py`, first try: crashed on the cache interface after loading the weights | 26.0 |
| `p6_gpt2fix.py` (the six prompts again with every note asked apart, plus the test and the timing) | 84.8 |
| **Total** | **994.6 s = 16.6 minutes of the 33 now allowed (50%)** |

**16.4 minutes are left for the lesson.** Section 11 gives a plan that fits in
16.6 with its first cut already applied, and the cut order is applied by time
alone after that.

## 1. The reader's question and the answer

**Question.** A big ready-made model is at hand and you have twenty labelled
examples. Do you write a prompt, fit a small classifier on its descriptions,
train a small added part, or adjust the whole thing? What decides, and how would
you know you were fooled?

**Improvement on the question asked.** The doors are not the first decision.
Before any of them, ask *how close your question is to the jobs the ready-made
model already does* — because that does not raise or lower every door together,
it **turns their order round**. From question A to question B at twenty labels:
the rule on the machine's answers falls .948 to .481 and a line on those same
answers .925 to .492, a line on its description falls less (.864 to .721), and a
line on plain words **rises** (.666 to .743). And once a door is chosen, what you
do inside it — how you order the examples in a prompt, where you read the
description, which rule you start from — *can* move the score as much as
changing doors: the place moves question B by .242 (.516 to .758), the order of
a prompt's examples by up to .38 inside one draw, the tie rule by .133 at four
labels and nothing at sixty. So the title question becomes: **with twenty
labels, which door, what do you measure first to know, and what has to be
settled inside the door you pick?**

**Answer in plain words.**

1. **Measure before you choose.** Score, on the labels you have and nothing
   else, three cheap things: the best rule you can write in the model's *own*
   answers, a straight line on its description, and a straight line on a plain
   description of the raw input. That costs minutes and tells you which family
   is worth the day.
2. **If your question is close to a job the model already does, a rule on its
   own answers is hard to beat with twenty labels.** In our world the phrase
   machine already answers "which shelf" and "which kind of fault" and Tess's
   policy is built out of exactly those two answers, so a hand-written rule
   reached .948 at twenty labels and 1.000 at sixty, against .861 for a line on
   its description and .666 for a line on plain words (40 draws, world 900).
   **What helps is knowing which two answers matter**, not the short list of
   sentences: a straight line on those same two answers, seven columns, reached
   .925, and it can express Tess's policy exactly — one line on shelf (2, 1, 0)
   and kind (any, −1.5, −.5, −3) reproduces it on all 432 notes. So the rule
   door's remaining .023 is what a short list of sentences adds on top of that
   knowledge: one world, no interval, and the page says so. Both doors were
   *told* which four kinds of fault to reason about and which conditions matter;
   that telling is the whole of the lead over plain words.
3. **If your question cuts across the model's own groupings, no rule on its
   answers can work.** For the school-kit question, every function of shelf and
   kind scores exactly .500 over all 432 notes, and the best one on the judge
   set reaches .547; both numbers are printed, because the first is a property
   of the world and the second is what a search can actually find. The measured
   rule door got .481 at twenty labels. A third question in between — Tess's
   policy for powered tools, the school kit for hand tools — gives .758 against
   a trivial .634. Three points, one axis.
4. **Where you read a frozen description is part of the door.** Read at the last
   word of a note, which is the fault, a line gets .516 on the school-kit
   question; read at the tool's word it gets .758 and at sixty labels .962,
   level with plain words (.743 and .962). "The model does not know it" is a
   claim about every place you could have read, so the place is searched like
   the penalty — and the search is not free: searching it gave .721 at twenty
   labels where the right fixed place gave .758.
5. **Few labels cannot choose among many rules; start from the one you
   believe.** At four labels, 15 of the 96 different rules tie on the labels on
   average. Taking the first of the tied gives .713, a tied rule at random .809,
   and the tied rule closest to the rule Tess already believes .846, against
   .833 for that believed rule used alone. The first way falls below the
   believed rule in 79% of draws, the third in 6%. So: **write down the rule you
   believe, and let the labels move you off it only where they contradict it.**
   That is the trust of Meta-Learning Problem Formulation in other clothes.
6. **A prompt with examples really is a door, and its order matters.** GPT-2
   small, read from this machine's own store, is asked "Tool: …. Fault: ….
   Sort:" and answers *repair* or *ready*. With no examples it answered .5167
   and said *repair* to **every** note. With twenty examples it answered .550,
   .7167 and .6167 for three orders of one draw and .5667, .6667 and .5167 for
   three orders of another: up to **.167** from the order alone, and up to .383
   in the design reviewer's run of the same kind. Shuffling the examples you
   already have moves the score further than several of the doors do.
7. **How few labels are enough.** A rule needs the fewest — a usable one can be
   written with none, when the model's own answers fit your question. A line on
   a well-read description needs tens. A small added part and the whole model
   need at least as many as the line. This ordering is ours, in our world; the
   published ordering agrees in direction and differs in detail (section 8).
8. **Two kinds of leak, and only one of them is caught by fresh items.** With
   the judge set's answers printed in the record, asking the machine with no
   labels at all gave .843 on the printed notes **and .838 on fresh ones**: the
   answer page did not teach the answers, it taught the rule, because 216 notes
   with their answers are 216 labels. Nothing is wrong with that machine — only
   with a sentence that calls it a four-label result. **Fresh items, truly
   absent from the record, catch answers learned by heart. They do not catch a
   record that taught the rule. How many labels you really used can only be
   known from the record.**
9. **How you would know.** Count the labels the record itself held. Score on
   notes written after the model was built. Print, for every door, both the
   score you reach by choosing on your own labels and the best you could have
   reached by choosing on the judge set. Show several orders of a prompt, all of
   them. And keep the rivals that cost nothing on the same page.

**After reading, the learner can**

1. name the five doors and say, for each, what gets new numbers and what does not;
2. write a prompt with examples and score it, and say why its order must be
   varied and reported;
3. say what a fair comparison must hold equal, what each door was *told*, and
   why choosing a setting on the judge set breaks it;
4. read a score-against-labels figure and say which door each label budget
   favours;
5. break a tie among rules deliberately, and explain why "choosing is worse than
   not choosing" is usually a statement about a list's order;
6. run the checks that catch a flattering result, and say which kind of leak
   each one can and cannot catch;
7. explain why a frozen description can be excellent for one question and useless
   for another on the same data, and why the place it is read at decides that.

**First-pass route:** sections 1 to 9 and 11. Section 10 and the parts marked
"Deeper" can be skipped; nothing on the route depends on them.

## 2. Taught elsewhere, reminded here, new here

Searched the catalogue and the published lessons by title, synonym and
mechanism for: prompt, prompting, in-context, few-shot, zero-shot, probe, linear
probing, LoRA, adapter, parameter-efficient, fine-tuning, contamination, leak.
Publication was decided only by `src/learn/data/lesson-manifest.json`.

| Idea | Where it is taught | Published? | Here |
| --- | --- | --- | --- |
| Frozen body with a new head, full fine-tuning, negative transfer | Transfer Learning & Fine-Tuning: Reuse, Adapt, and Verify | yes | one reminder and a link; the mechanics are not retaught |
| Family of tasks, past and new tasks, the two loops | Meta-Learning Problem Formulation | yes | its words, one line |
| Support and query, chance level, spread between episodes | Few-Shot Learning & N-Way K-Shot Setup | yes | reminder; our judge set is a fixed list, not dealt episodes, and the page says so |
| Pretrain-and-adapt against learn-to-adapt; one answer for all against a shared layer plus a correction; the number of past tasks | Transfer Learning vs. Meta-Learning | yes | **not repeated.** That lesson decides how to *make* a model from many past tasks; here the model is already made. Its accepted finding (with 200 past clients practising leads only narrowly, +.029, settled) is quoted once and not contradicted |
| Splitting by class or group, leaks, choosing settings on held-out classes | Meta-Train / Meta-Test Split | yes | reminder; new here: the leak is into the *pretraining record*, one level further back |
| Leakage as information the contract forbids | ML Problem Formulation, Baselines & Data Leakage | yes | one sentence and a link |
| Choosing settings from a table of past data sets; portfolios; warm starts | AutoML as Meta-Learning | yes | link. New here: the choice is between *ways of adapting one ready model*, decided on the new task's own labels, not from a logbook of past tasks |
| Leave-one-out, nested choice, why the best of many scores is too high | Cross-Validation & Hyperparameter Tuning | yes | reminder in one sentence; used as the protocol |
| Linear probe as a measurement of a representation | SSL Augmentations, Invariance & Representation Evaluation | yes | its definition is linked, not restated; here the probe is a *way of using* the model, not only a ruler |
| Soft prompts, prompt tuning as learned vectors | P-Tuning and Soft Prompt Methods | yes | named and linked; our prompt is written words, not learned vectors |
| Full fine-tuning on instruction data | Supervised Fine-Tuning (SFT) | yes | link |
| Why a network can learn from examples placed in its input; GPT-2 small shown on capitals | In-Context Learning as Meta-Learning (M28) | no, written with this one | **the mechanism is left to it.** Here GPT-2 small is only *used*, as a door, with a link. Our own small machine never learned the ability, which is two sentences in the deeper part (section 5.4) |
| What computation in-context learning runs | Task Vectors & Gradient Descent in Transformers (M29) | no, written with this one | one sentence and a link |
| Networks trained on purpose over made-up tables | Transformer-Based Meta-Learners (TNP, In-Context Learners) | yes | contrast in two sentences: there the model is built for tasks; here it is built for text and used for a task |
| Memorising past answers instead of reading the examples; trust judged on seen tasks | Meta-Overfitting & When Meta-Learning Helps (M39) | no, written with this one | link. There the by-heart answer comes from recognising the *task*; here it comes from the *answers being printed in the record*. Different cause, different cure |
| How many tasks, shots and parameters are needed at scale | Meta-Learning at Scale & Scaling Laws (M31) | no, written with this one | one sentence and a link |
| LoRA's mechanism and variants | LoRA (Low-Rank Adaptation) (planned) | no | our added part is a rank-4 correction, named as ours; the method's own lesson owns the mechanism |
| Adapters, prefix tuning, IA3 | Adapters, Prefix Tuning, Prompt Tuning & IA3 (planned) | no | named and linked |
| Writing prompts: zero-shot, few-shot, system prompts | Prompt Design Fundamentals (Zero/Few-Shot, System Prompts) (planned) | no | linked. We teach only what a prompt *is* in our machine and what it costs to choose one |
| Detecting contamination in benchmarks | Benchmark Contamination & Detection Methods (planned) | no | linked. We own the consequence for the five doors, the two kinds of answer page, and one practical check (fresh items) |
| Measuring prompt brittleness | Prompt Sensitivity & Brittleness Evaluation (PromptBench) (planned) | no | linked |
| Build your own, fine-tune, prompt or buy an API | Build vs. Fine-Tune vs. Prompt vs. API (planned) | no | **closest overlap.** That lesson is the engineering and procurement decision (who owns the weights, what it costs to serve, vendor risk). Ours is the measurement decision with a fixed model and twenty labels. Link both ways; border recorded in section 12 |
| **New here** | | | the five doors side by side on one task with one label budget; what a fair comparison holds equal and what each door was told; the price of *choosing* and how a tie is broken; how close your question is to the model's own jobs, measured on three questions; where a frozen description is read; two kinds of answer page; the spread over the order of a prompt's examples |

**Share, split or link.** No published lesson teaches any of the five doors as a
choice, and none teaches contamination or prompt spread. A separate lesson is
right. The nearest planned lesson, "Build vs. Fine-Tune vs. Prompt vs. API",
asks a different question (which supplier and which cost model), so the two
should link rather than merge; the decision is recorded for the user in
section 12 because merging would change the curriculum.

## 3. The world: a neighbourhood tool library

**The story.** A neighbourhood tool library lends out saws, drills, shears and
mallets. When a tool comes back, the borrower writes a note: the street they
live on, the day, the tool, and what is wrong with it. Tess, who keeps the
library, must decide for each note whether the tool goes on the **repair shelf**
or straight **back on the shelf**. She has sat down one evening and labelled
**twenty** notes. She also has, on the library's old computer, a **phrase
machine**: a small program that was fed every line the library has ever written
— the catalogue, the lending slips, the monthly newsletter — and learned to
carry any line on. Nobody ever asked it about the repair shelf.

The world is invented, and the page says so. It is not evidence about real tool
libraries or real language models; it is a machine whose whole reading we know.

**The notes.** A note is five words: a heading, the street, the day, the tool,
the fault. There are 24 tools and 24 faults.

| | bladed | plain |
| --- | --- | --- |
| **powered** | jigsaw, hedgetrimmer, circsaw, strimmer, chainsaw, planer | drill, sander, heatgun, sprayer, blower, pump |
| **hand** | shears, loppers, prunesaw, scythe, sickle, handsaw | mallet, clamp, level, trowel, wrench, crowbar |

Faults come in four kinds, six words each: **electrical** (sparking, smoking,
frayedlead, tripping, humming, deadswitch), **edge** (blunt, chipped, nicked,
dull, burred, toothless), **body** (cracked, bent, loose, split, snapped,
warped), **cosmetic** (dirty, muddy, scratched, damp, dusty, faded). An
electrical fault only happens on a powered tool and an edge fault only on a
bladed one, so the world holds **432 possible notes**.

**Tess's policy (question A).** The repair shelf is for what a borrower cannot
put right.

- cosmetic — always back on the shelf;
- electrical — always the repair shelf (only powered tools have one);
- edge — the repair shelf only on a powered tool (borrowers hone hand blades);
- body — the repair shelf on anything powered or bladed; a cracked mallet or a
  bent trowel is replaced from the spares box.

Exactly 216 of the 432 notes go to the repair shelf, so **"send everything to
the repair shelf" scores exactly .500**. That is a property of the world, fixed
beforehand, not a finding.

**The school-kit question (question B).** Twelve of the 24 tools belong to the
school's kit, three from each of the four corners of the table above; anything
from the school's kit is checked before it goes out again, whatever the fault.
Twelve tools of 24, and the twelve split every shelf exactly in half, so again
**.500 for the trivial rule** and — this is the point — **no rule written in the
machine's own answers can beat .500 either** (exact, `exact.py`). The machine was
never told which tools are the school's.

Question B uses the same machine, the same notes and the same labels, so it
costs no extra pretraining. It is there because a page that only shows question
A would credit the prompt with something that is really a property of the match
between the question and the machine's own jobs.

**The split.** The 432 notes are split once per world into a **pool** of 216,
from which Tess's labels are drawn, and a **judge set** of 216, which is scored.
They share no note and the split is stratified by fault kind, by the tool's two
properties and by the answer, so both halves are exactly half repair. They do
share words: a tool or a fault word in the judge set has usually been seen in
the pool. That is the ordinary case and the page says so.

*Word note:* this module's earlier lessons say "exam" for the scored part (M2,
M3) and S2 says "exam" for a pretext task. To avoid both, this page says **judge
set** and defines it once, saying it plays the part of M2's exam.

**What the machine read.** Six kinds of writing, in these shares:

| Share | What it is | Why it is there |
| --- | --- | --- |
| .14 | catalogue entries: tool, mains or hand, edge or plain, shelf, shelf name | teaches what each tool is |
| .20 | a "shelf" list: heading `shelf`, then notes each followed by its shelf name | teaches the first job the machine can do |
| .20 | a "fault" list: heading `fault`, then notes each followed by the kind of fault | teaches the second job |
| .26 | a month's own list: heading `sort`, then notes each followed by that month's mark. Which mark means what changes every month, and most months the committee sorts by its own rule | keeps `repair` and `ready` in the machine's reading as words with **no fixed meaning**, so a zero-shot answer is not decided by a missing word |
| .10 | lending slips | filler, like most of any real record |
| .10 | newsletter prose: "the X was sent for repair after the Y" for body faults, "the X was ready after the Y" for cosmetic faults | the record does contain *some* honest information about Tess's question, as real records do — for two of the four kinds, never for the two that need a conjunction |

6,000 lines of 48 tokens, vocabulary 89.

**The answer page (contamination, switched on and off).** In the contaminated
record a further 3% of the lines are an answer page: the heading `check` — the
same heading Tess asks with — followed by the **judge set's own notes with their
answers**. In a clean record no note has ever been written under `check`. The
same world, the same seed, the same number of other lines: only the answer page
is added. Removing it is removing those lines and training again.

**The machine.** Two blocks, 4 heads, 32 numbers wide, 48 places, 89 words:
**33,088 numbers**. Trained to guess the next word, Adam, rate .003 with a
100-step warm-up, weight decay .01, batches of 64, **600 steps**, one processor
thread (PyTorch, `torch.set_num_threads(1)`).

Why 600: at 600 steps the machine answers both of its own jobs perfectly on the
judge set (shelf 1.000, kind 1.000, pilot world 900); at 300 steps the shelf
answer is .954. An untrained machine of the same shape answers .25 and .264,
which is chance. Training length is frozen at 600 for every arm and every
condition and is never chosen by one arm's score.

## 4. The five doors, what each one changes, and what each one was told

Two ready-made models, because the doors need different things of one. The
**phrase machine** is ours: 33,088 numbers, and we know every line it has read,
so we can print an answer page into its record and take it out again. **GPT-2
small** (124 million numbers, read from this machine's own store, nothing
downloaded) is somebody else's: we do not know what it has read, and it does
read examples written into its input. The page says which model each number
comes from, every time.

| Door | Model | What gets new numbers | How many |
| --- | --- | --- | --- |
| **A prompt with examples** | GPT-2 small | nothing | 0 |
| **A rule on the model's own answers** | phrase machine | nothing | 0 |
| **A line on a frozen description** | either | one weight per column of the description, and a bias | 33 (or 64 columns read at two places) |
| **A small added part** | phrase machine | a rank-**4** correction on each of the four weight matrices inside the two blocks: 4 × 4 × (32 + 128) | **2,560** |
| **The whole model** | phrase machine | every weight | 33,088 |

**A prompt with examples.** GPT-2 small is given a sentence and then the twenty
labelled notes written out — `Tool: jigsaw. Fault: sparking. Sort: repair` —
and then the note in question ending at `Sort:`. Whichever of *repair* and
*ready* it makes more likely is the answer. Nothing is trained; the examples are
read once and their states kept, so each judge note costs only its own few
words. The order of those twenty examples is not a detail: section 5.6.

**A rule on the model's own answers.** The phrase machine answers two questions
of its own when you write their heading: `shelf` gives power / garden / hand,
`fault` gives elec / edge / body / cosm. A rule says, for each of the four kinds
of fault, when to write *repair* — **never**, **always**, **only if the machine
puts it on the power shelf**, or **if power or garden**. That is 4⁴ = 256
written rules, of which **96 say different things** about these notes; the rest
are the same rule in other words. Tess's own policy is one of them: (always, if
power, if power or garden, never). **This is not a prompt** and the page never
calls it one: nothing is put in front of the question, and the model reads no
examples. It is a table a person builds by hand on a model's outputs, the way a
practitioner writes class names for a ready-made image model.

**What this door was told.** The list of 256 was cut to Tess's policy: the four
kinds of fault and those four conditions. **That knowledge, and not the list, is
what buys the lead.** A straight line on the machine's two answers has the same
knowledge and can express the policy exactly — one line on shelf (2, 1, 0) and
kind (any, −1.5, −.5, −3) reproduces it on all 432 notes — and it reaches .696,
.763, .925 and .979 at 4, 8, 20 and 60 labels (40 draws). So the rule door's
.948 against that .925 is what a short list of written sentences adds on top of
knowing which two answers matter: .023, one world, no interval. Both are printed
side by side, and the page says that the gap over plain words (.666) is the
telling, not the searching.

**And why does Tess not simply write her policy down?** Because the page plays
someone who can judge a note in a second but has never put the rule into words.
Asked for it, she says *"anything electrical or broken"* — which is right for
five notes in six (.833) and wrong for the rest. One sentence and one number on
the page, where the door is introduced.

**Rivals that must stand beside every conclusion** (same labels, same judge set,
same search, and each one's knowledge named):

| Rival | What it is | What it is told | Why it is there |
| --- | --- | --- | --- |
| always the repair shelf | the trivial answer | nothing | the floor: .500 on questions A and B, .634 on C (judge set) |
| a straight line on plain words | ridge on 48 standardised columns, one per tool word and one per fault word | **handed exactly the two words that matter**, which is a real advantage and is said | the small model trained on the twenty labels alone |
| nearest note on a plain description | nearest labelled note by those same columns | the same | nearest example on a plain description |
| the rule Tess believes, used alone | "anything electrical or broken": .833 on question A (exact) | the four kinds and the conditions | a prompt with no examples, in the rule door's own currency |
| GPT-2 with no examples | one sentence, no labels at all | nothing about our world | a prompt with no examples, in the prompt door's currency: .550 |
| a line on the machine's two answers | ridge on 7 or 12 columns | the same as the rule door, and it can express Tess's policy exactly | separates "knowing which two answers matter" from "searching a list of sentences" |
| a line on the machine's description | door three, read at a searched place | nothing | the brief asks for it as a rival and it *is* one; the page says so plainly |
| nearest note on the machine's description | nearest neighbour on the same columns | nothing | separates "the description is good" from "a straight line fits" |
| a line on an **untrained** machine's description | same shape, never trained | nothing | without it, a random projection of two words can look like a representation |
| the best rule that exists | chosen on the judge set, printed as a limit, never as a result | everything | shows what choosing costs |

## 5. What the pilots measured

### 5.1 The machine's own answers (world 900, 600 steps)

| | shelf right | kind right |
| --- | --- | --- |
| trained, clean record | 1.000 | 1.000 |
| trained, contaminated record | .991 | 1.000 |
| never trained | .250 | .264 |

### 5.1b The three questions, world 900 (`rework.py`, exact where marked)

| | repair share, pool | repair share, judge set | trivial rule, judge set | best rule in the machine's answers, judge set | best over all 432 notes |
| --- | --- | --- | --- | --- | --- |
| **A** Tess's policy | .500 | .500 | .500 | 1.000 | 1.000 (exact) |
| **C** her policy for powered tools, the kit for hand tools | .616 | .634 | .634 | .810 | .792 (exact) |
| **B** the school kit | .500 | .500 | .500 | .547 | **.500, exact for every function of shelf and kind** |

Both of question B's limits are printed everywhere the page uses them: .500 is
the truth about the world, .547 is what a search on 216 notes can actually
find, and quoting only the first would make any measured .52 look like a win.

### 5.2 The main table: 40 draws, world 900, the machine of 600 steps

Replaces the three-draw table that stood here at the design review; that version
chose a tied rule by its place in a list and read the description at one fixed
place, and both are corrected below. Every arm saw the same draws. Scores on the
judge set of 216 notes. The trained arms (added part, whole machine) are not in
this table: they need a run per draw and belong to the finals.

**Question A**

| labels | rule, first of the tied | rule, a tied one at random | **rule, the tied one nearest the believed rule** | the believed rule alone | line on the description, read at the last word | line on the description, place searched | line on plain words | line on the machine's two answers | rules tied, mean |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 4 | .713 | .809 | **.846** | .833 | .678 | .657 | .536 | .696 | 15.1 |
| 8 | .821 | .871 | .867 | .833 | .776 | .755 | .581 | .763 | 6.5 |
| 20 | .948 | .969 | .948 | .833 | .861 | .864 | .666 | .925 | 1.8 |
| 60 | 1.000 | 1.000 | 1.000 | .833 | .898 | .916 | .817 | .979 | 1.0 |

Share of draws in which the chosen rule falls **below** the believed rule:
first-of-the-tied .79, .25, 0, 0; nearest-to-believed .06, .08, 0, 0.

**Question B (the school kit)**

| labels | rule, nearest to believed | line, last word | **line, place searched** | line on plain words | line on the two answers | place chosen (last / tool / tool+fault / mean) |
| --- | --- | --- | --- | --- | --- | --- |
| 20 | .481 | .516 | .721 | .743 | .492 | 1 / 29 / 4 / 6 |
| 60 | .474 | .618 | .962 | .962 | .490 | 0 / 39 / 1 / 0 |

**Question C (powered tools by the policy, hand tools by the kit)**

| labels | rule, nearest to believed | line, last word | line, place searched | line on plain words | line on the two answers |
| --- | --- | --- | --- | --- | --- |
| 20 | .758 | .680 | .701 | .685 | .743 |
| 60 | .766 | .726 | .850 | .832 | .776 |

Three readings of this table go on the page and nowhere else:

- **the place is a setting.** At the last word of a note — which is the fault —
  the description is short of the tool, and the school-kit question collapses to
  .516. At the tool's word it reaches .758 at twenty labels and .962 at sixty.
  Searching the place costs something (.721 against .758 at twenty labels,
  because the search sometimes picks wrong), and that cost is part of the door.
- **plain words are not a weak rival.** They are handed exactly the two words
  that decide every question in this world, and on B and C they are level with
  or ahead of the best-read description.
- **the rule door's lead is the knowledge, not the list.** A line on the
  machine's own two answers has the same knowledge and can express Tess's policy
  exactly, and it gets .925 against the rule door's .948 at twenty labels. What
  a short list of written sentences adds on top is .023 — one world, no
  interval. The gap over plain words (.666) is the telling.

### 5.2b What the first, three-draw table said (kept as the fault it was)

The design-review version gave, for question A at 20 labels, .917 / .917 / 1.000
for the rule door and .815 / .824 / .815 for the line, and at 4 labels .750 /
.667 / .750 against a believed rule of .833 — from which the design concluded
"four labels buy a worse rule than none". That conclusion was an artefact of
taking the first of the tied rules, in a list that begins with "never", and it
disappears under either of the other two tie rules. The page tells this, with
both numbers, where the tie is explained.

### 5.2c The superseded three-draw table (world 0, 1,200 steps)

Scores on the judge set of 216 notes. Every arm saw the same labels.

| labels | plain words, line | nearest on words | line on an untrained description | **prompt chosen on the labels** | **line on the description** | nearest on the description | **small added part** | **whole machine** |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 4 | .500 / .551 / .500 | .542 / .551 / .509 | .500 / .634 / .519 | .750 / .667 / .750 | .500 / .699 / .500 | .639 / .602 / .634 | .569 / .528 / .519 | .505 / .579 / .528 |
| 8 | .556 / .685 / .579 | .644 / .694 / .588 | .546 / .500 / .551 | .833 / .833 / .750 | .625 / .769 / .500 | .574 / .782 / .685 | .690 / .764 / .593 | .537 / .778 / .593 |
| 20 | .778 / .704 / .671 | .625 / .708 / .750 | .667 / .500 / .685 | .917 / .917 / 1.000 | .815 / .824 / .815 | .917 / .852 / .903 | .745 / .921 / .819 | .824 / .866 / .755 |
| 60 | .810 / .866 / .833 | .625 / .796 / .718 | .764 / .852 / .741 | 1.000 / 1.000 / 1.000 | .894 / .880 / .907 | .963 / .968 / .944 | .912 / .880 / .968 | .866 / .787 / .852 |

Kept only to show what three draws and a list's order can do. "The rule chosen
on 60 labels was Tess's own policy in all three draws" survives; nothing else
from this table is used on the page. In this table the description was read at
the last word, the columns were not standardised, and ties went to the first
rule in the list.

### 5.3 The prompt door: GPT-2 small (world 900, 60 judge notes, question A)

Read from this machine's own store with `HF_HUB_OFFLINE=1`; nothing downloaded,
nothing trained. One sentence of instruction, then the examples as
`Tool: hedge trimmer. Fault: blunt. Sort: repair`, then the note in question
ending at `Sort:`; the answer is whichever of ` repair` and ` ready` it makes
more likely.

**A bug came first, and its numbers are withdrawn.** The first version of
`gpt2door.score` handed the kept states straight to the next note, and those
states are changed in place as the model reads on, so note 60 was asked with 59
other unanswered notes in front of it — 277 words before the first note, 310
after three. The design reviewer found it. The program now copies the states for
every batch and never reuses them, and it carries the reviewer's test: **one note
scored alone must equal the same note scored last** (measured gap 1.5e-05) and a
batch of twenty must equal one batch of sixty (gap 0.0).

Corrected scores, the same two draws and the same three orders, 60 judge notes;
in brackets the share of notes answered *repair*:

| Prompt | with the bug | corrected |
| --- | --- | --- |
| one sentence, no examples | .550 (.20) | **.5167 (1.00)** |
| twenty examples, draw 1, three orders of the same examples | .550, .667, .600 | **.550 (.97), .7167 (.80), .6167 (.90)** |
| twenty examples, draw 2, three orders | .700, .683, .683 | **.5667 (.88), .6667 (.85), .5167 (1.00)** |

**The wording result is withdrawn.** It was an artefact of the bug, and nothing
on the page says any more that two people writing the same prompt differ as much
as the orders do.

**Ours and the reviewer's clean numbers do not agree, and the page will not
pretend they do.** On the no-example prompt they agree exactly (.517, every note
answered *repair*), which is what shows the fix is right. On the six prompts with
examples the reviewer reports .700 / .900 / .517 and .767 / .850 / .650, mean
.73, against our .606. Our program passes its own two tests and its batched and
single routes agree exactly, so the difference is in what was asked, not in how
it was scored: either the orders or the judge notes were re-drawn, or the
instruction differs. **Stage 2 settles it** on its own fixed draws, its own
fixed orders and 100 notes, and prints both sets.

What survives, and is all the lesson needs: a ready-made model does read
examples in its input (.517 with none, up to .717 with twenty in our run and .900
in the reviewer's), and the **order** of those examples moves the score by .167
inside one draw in our run and .383 in the reviewer's — more than the earlier,
buggy .22. With no examples it answers one word for every note.

Sixty notes, so one score carries about ±.12; two draws. It is a feasibility
check, not a result, and the page says so. The cost is small because the
examples are read once and their states copied: 3.5 processor seconds for 60
notes and 8.0 for 100, twenty at a time, after 25 to 35 seconds to load the
weights once.

The page states plainly that a reader has to fetch these weights themselves, and
prints our saved numbers.

### 5.4 Our own small machine does not read examples in its input (deeper, two sentences)

Three builds of the record and 2,600 steps of training were spent on this. With
examples written into the input as `tool fault answer`, 4, 8 or 14 of them, the
machine's score on the judge set stayed at chance in every run and at every
training length: **108 readings, all between .19 and .60**, with .500 much the
commonest value (the machine answers the same word for every note). The published
account of when a network does learn to read its context — the make-up of the
training data it needs, and how much training — is the subject of In-Context
Learning as Meta-Learning, and this page links it instead of trying again. Our
machine is about 33 thousand numbers; the smallest models in which this ability
has been shown are far larger.

The two sentences this becomes on the page: our own 33-thousand-number machine
never learned to read examples placed in its input — 108 readings across three
builds of the record and up to 2,600 steps all lay between .19 and .60, with
.500 much the commonest — and In-Context Learning as Meta-Learning explains what
a record and a training run must look like before that ability appears. The
prompt door therefore uses GPT-2 small, which has it. That is why the page has
two models, and it is the only reason.

### 5.5 Two kinds of answer page, and what fresh notes can and cannot catch

The first version of this section had the leap from .50 to .96 and said it
stayed on the printed notes. Both halves were wrong. The .50 came from a line
read at the wrong place with three draws, and the "stays on printed notes" half
had never been measured. At the frozen training length of 600 steps, with the
answer page in the record (design reviewer's run, world 900):

| | printed notes | fresh notes |
| --- | --- | --- |
| asked with no labels at all, clean record | .560 | .532 |
| asked with no labels at all, **answer page in the record** | **.843** | **.838** |
| a line with four labels, clean record | .724 | .720 |
| a line with four labels, **answer page in the record** | .773 | .746 |

**The answer page did not teach the answers. It taught the rule.** 216 notes with
their answers, covering all 24 tools and all 24 faults, *are* 216 labels, so a
machine that reads them is a 216-label model wearing a four-label coat. Fresh
notes cannot unmask that, because nothing about it is memorised.

So the page shows **both kinds of leak** and says which check catches which:

| Kind of answer page | What the machine can do with it | Caught by fresh notes? | Caught by |
| --- | --- | --- | --- |
| answers that follow a rule (ours above) | learn the rule; the score holds on fresh notes | **no** | counting the labels the record itself held |
| answers that follow none: the same notes with their answers tossed once each | nothing above .500 except by heart | **yes**, but only the printed half can fail | fresh notes |

**The tossed page was not learned at the first try.** Trained once on world 900
(600 steps, 216 tossed notes, the same share of lines) the machine repeats .588
of the tossed answers on the printed notes, where guessing gives about .52 and
one such score is uncertain by about .07 — so .588 is not evidence of anything.
The plan therefore starts with **54 notes printed four times as often**, and if
that fails **27**; at most two trials, after which the page says plainly that
the page was not learned and shows the numbers.

Two things must be right about how that page is scored, and the page says both:
printed notes are scored against the **tossed** answers, and the four or twenty
labels are tossed too, or the numbers mean nothing; and fresh notes then score
**.500 by construction**, so for this page only the gain on printed notes can
fail — the fresh half shows nothing and is not evidence.

The practical check on the page therefore reads: **fresh items, truly absent
from the record, catch answers learned by heart. They do not catch a record that
taught the rule. How many labels you really used can only be known from the
record.** And the thing to hold on to: a contaminated machine looks like a
beautifully sample-efficient foundation model, and nothing about its score says
otherwise.

### 5.6 What the choosing has to find, and the spread a user actually meets

**Two different spreads, and only one of them is a warning.**

*The grid of written rules* is not a spread a user meets. Of the 256 written
rules only **96 say different things**; the other 160 are the same rule in other
words (every electrical fault is on a powered tool, so "always", "if power" and
"if power or garden" agree there — three of the 256 reach 1.000 for that
reason). And many of the 96 are rules nobody would write, such as sending every
dirty tool for repair. Over all 432 notes the 96 run from .167 to 1.000 with a
median of .583; .458 of them are at or below .500 and .115 at or above .800.
These figures treat the machine's own two answers as correct, which they were at
600 steps. The page keeps the strip of 96 marks as **a picture of what choosing
has to find**, with the four rules a person might write (.667 to .833) labelled
on it — and it does not compare that spread with the gap between doors.

*The spread over the order of examples* is the one a user meets. Same model,
same twenty examples, three orders: .550, .7167, .6167 and .5667, .6667, .5167
(ours, corrected) and .700, .900, .517 and .767, .850, .650 (the reviewer's run).
Up to **.167** inside one draw in ours and **.383** in theirs, and with no
examples at all the model answers one word for every note. The page's conclusion
is a habit, not alarm: **run several orders, show all of them, and never pick one
on the judge set.** Zhao and Lu measured the same thing on much larger models
(section 8). Stage 2 fixes the draws, the orders and 100 notes and settles the
gap between our run and the reviewer's.

A note the page must carry: cutting a prompt at the middle of its scores uses
the unlabelled judge notes, which is information you do not normally have. If
the lesson ever ranks prompts that way it says so; the safe version is a shift
read off an empty note, as Zhao and colleagues do.

### 5.7 Words that mean nothing

Asking the same note with another street and another day changed none of the
machine's own answers once it had 600 steps of training (1.000 agreement for
three other wordings); at 300 steps about 2% of answers moved. Our machine is
therefore *not* a good illustration of wording brittleness, and the page says
so and cites the measurements on real models instead (section 8). Stage 2 adds
one wording change the machine has genuinely never read — the street and the day
swapped, which never happens in the record — and prints whatever it finds.

## 6. A fair comparison: what must be held equal

The page states this as a rule before the first table, and the rule itself is
printed, not only its name.

1. **The same labels.** Every door sees the same drawn notes, in the same draw,
   and **40 draws** are used for every arm that needs no training (the rule
   door, every line, every nearest rule). Three draws cannot carry a four-label
   claim: at four labels they gave .500, .699 and .500 for a line that 40 draws
   put at .678. The trained arms (added part, whole machine) get the number of
   draws the time allows, stated in section 11, and are never compared with an
   untrained arm on a different number of draws without saying so.
2. **The same judge set.** All 216 notes, every door, every draw — except the
   prompt door, which is scored on a fixed subset of judge notes because each
   note costs a forward pass of GPT-2; the subset is drawn once, before any
   score is seen, and used for every prompt and every order.
3. **One search procedure, written out.** Two stages, and the same two for every
   door:
   - **Fixed on world 900 before any final world is opened:** step size, number
     of steps and rank for the added part and the whole machine; the penalty
     list; the list of places a description may be read at; the list of written
     rules; the prompt's instruction sentence and the number of examples and
     orders. These are settings of the *method*, chosen once, and the choice is
     reported in full.
   - **Chosen inside each run on the labels, and the page writes what the
     program does.** The penalty and the place are chosen by **leaving one label
     out**. The rule is chosen by its **plain score on the labels**, because the
     candidates are a fixed list of written sentences and leaving one out only
     widens the ties; the page says that, rather than claiming a hold-out it does
     not use. Nothing is ever chosen on the judge set.
   **The lists are not the same length and saying "one setting each" would hide
   that.** The rule door chooses among 96 live rules, the line among 9 penalties
   × 4 places = 36, the added part among 4 × 3 × 3 = 36 fixed beforehand and
   none inside the run. The page prints those numbers beside the table, because
   a door that searches more needs more labels to search with — which is the
   lesson of the four-label row.
4. **Ties are broken on purpose, and the rule is named — all the way down.**
   Among rules that score the same on the labels, the page takes the one closest
   to the rule Tess already believes, and prints what the other two tie rules
   would have given. **Nearest-to-believed can itself tie**, and then a list's
   order would decide again, so the program averages the judge scores of the
   equally near rules; drawing one of them at random is the alternative and the
   page says which it does. A result that changes with the order of a list is
   not a result.
5. **The same model and the same training length.** One phrase machine per
   world, 600 steps, used by all the doors that use it; one GPT-2 small, never
   altered.
6. **Columns are standardised** before every ridge, as the module's probe asks,
   and the same way for plain words, descriptions and the machine's own answers.
7. **Say what each door was told.** The table of section 4 is printed beside the
   results, not only in the design. The rule door was handed a list containing
   the truth; plain words were handed the two words that matter.
8. **Both numbers printed.** For every door: the score you reach by choosing on
   your own labels, and the best you could have reached by choosing on the judge
   set. The difference is the price of choosing, and it is part of the result.

Two further rules follow from the brief's notes and are written on the page:
a best setting at the edge of its list is widened for *every* door before the
finals; and the number of worlds and draws is fixed before the first final run.

## 7. The story, section by section

1. **Twenty notes and five doors** (opening, plain visible paragraph). Tess, the
   notes, the five doors drawn as five ways of using a ready-made model. The
   answer in brief, and the two things said at once that a reader will otherwise
   discover too late: on one of the three questions a straight line on plain word
   counts is level with or ahead of everything, and what you do inside a door —
   the order of a prompt's examples, the place a description is read at — can
   move the score as much as changing doors.
   *Bridge: before choosing a door, what are these models, and what do they
   already know?*
2. **Two ready-made models.** The phrase machine, whose whole record we wrote
   and can change, and GPT-2 small, whose record we do not know but which reads
   examples. Drawing 1: the record, the next-word job, the description, and the
   two questions the phrase machine already answers. The untrained machine as
   the control (.250 and .264 against 1.000). Why the page needs both, in two
   sentences.
   *Need: a door can only be judged against what the model already does.*
3. **The five doors, and what each was told.** New numbers: 0, 0, 33, 2,560,
   33,088. Drawing 2. The knowledge column of section 4, and the one sentence on
   why Tess cannot simply write her policy down.
   *Bridge: start with the door the reader has met in the wild.*
4. **A prompt with examples.** The prompt written out in full; one note traced
   (drawing 3). No examples .5167, with *repair* for every note; twenty examples
   .5167 to .7167; three orders of the same twenty .550, .7167, .6167. The
   habit: several orders, all shown, none picked on the judge set. The bug that
   had to be fixed first is one sentence here, because a reader who writes this
   code will hit it: states kept from one question leak into the next.
   *Bridge: our own machine will not read examples. What else can a frozen model
   be asked?*
5. **A rule on the model's own answers.** The two headings, the four conditions,
   the 256 written rules of which 96 differ. Hand-traced on one note. Then the
   tie: at four labels 15 rules tie, and .713 / .809 / .846 for the three ways of
   breaking it against .833 for the rule Tess believes. The lesson: start from
   the rule you believe and let a label move you off it. Strip of 96 (drawing 5).
   *Bridge: two doors that change nothing. What do the three that fit something
   buy?*
6. **A fair comparison.** The eight rules of section 6, with the reason for each,
   and the unequal list lengths printed. The rivals that cost nothing. One table
   at twenty labels, question A, with every arm's knowledge named.
   *Bridge: twenty was a number we chose. What happens at four, and at sixty?*
7. **How few labels are enough.** The main figure (drawing 4): score against
   labels, one panel per question, floor and best-rule lines drawn in, every
   world shown. The price of choosing printed beside every door.
   *Bridge: on question A the rule door led. Is that about the door, or about
   the question?*
8. **Three questions, one machine — and where you read.** A (built from the
   machine's own jobs), C (half and half), B (cutting straight across). The
   exact .500 and the judge set's .547, both printed. Then the place: the last
   word .516, the tool's word .758, searching the place .721. Plain words level
   at .743 and .962, and what plain words were handed.
   *Need: without this the decision table is a table about one question.*
9. **Two ways to be fooled.** (a) Two kinds of answer page, the four-cell table
   of section 5.5, and the check that catches each. (b) The spread over orders,
   and why the strip of 96 is not that spread.
   *Bridge: what do real, large models do?*
10. **What the published comparisons found** (deeper), and, in two sentences,
    why our own small machine never learned to read its examples, with the link
    to In-Context Learning as Meta-Learning.
11. **The decision table, earned.** Drawing 7, each cell with the measurement
    that puts you in it; what to do first with twenty labels; the closing table;
    readiness.

Nothing on the first-pass route (1 to 9 and 11) depends on 10.

**Taught here in place, because this page is the first on several of them:** a
prompt with and without examples (two sentences and one worked example); a line
on a frozen description; a rank-4 correction written as two thin matrices with
its count, 4 × 4 × (32 + 128) = 2,560; contamination as section 5.5 has it.
**Left to the planned lessons, named and linked:** how to word prompts; LoRA's
scaling and its variants; detection methods; serving cost, ownership and
suppliers.

## 8. Published comparisons, with their conditions

Every paper below was opened and read at the passage quoted, on 26 December
2026, through the arXiv abstract page or the ar5iv HTML of the version named.
Numbers are the papers', never ours, and no two rows are compared with each
other.

| Source | What it adds | Conditions to print beside it |
| --- | --- | --- |
| Brown and others 2020, GPT-3, arXiv 2005.14165 | the framing "few-shot learner"; K in the context runs from 15 to 100 by task; contamination found by 13-gram overlap, with a disclosed filtering bug on long documents; 94% of DROP's examples were flagged, and the clean subset scored **21% lower in relative terms** | 175 billion weights; the authors' own reading is that the model is "relatively insensitive" to contamination, and that either their method overestimated it or it has little effect; several benchmarks were dropped from the paper |
| Liu and others 2022, T-Few / (IA)³, arXiv 2205.05638v2 | parameter-efficient fine-tuning "offers better accuracy as well as dramatically lower computational costs" than few-shot in-context learning; on RAFT it beat the previous best by **6% absolute**; (IA)³ scales activations by learned vectors and adds very few weights | 20 to 70 labelled examples per task; T0-3B as the ready model; the abstract's claim, not a table of ours |
| Tunstall and others 2022, SetFit, arXiv 2209.11055 | a sentence encoder fine-tuned on pairs plus a logistic head, **with no prompt and no verbalizer at all**, reported on par with a much larger parameter-efficient method | 110 million weights; ten random label splits shared across methods |
| Hu and others 2021, LoRA, arXiv 2106.09685 | the added part: a rank-r product with A Gaussian and B zero, scaled by alpha/r, on the query and value matrices only; **up to 10,000 times fewer trainable weights** and 3 times less memory for GPT-3 175B; no extra cost at inference, because the product can be added into the weights | the reductions are of *trainable* weights, not of the model |
| Kumar and others 2022, LP-FT, arXiv 2202.10054 | fitting only the head beat fine-tuning everything out of distribution; the paper's own summary is that fine-tuning gains **about 2% in distribution and loses about 7% out of it** against a head-only fit, and that fitting the head first and then everything gains about 1% and 10% over fine-tuning | the condition is good pretrained features **and** a large shift; training sets of 20,000 upwards, so this is not a small-label result. Kumar and colleagues also give "about 30 examples per class" as their reading of Kornblith and others, whose section 4.7 speaks of 47 to 800 examples in total; the figure is attributed to Kumar or left out |
| Zhao and others 2021, Calibrate Before Use, arXiv 2102.09690 | the answer swings with the prompt: on 4-shot SST-2 with a 2.7-billion model, permutations of the same four examples ran from **54.3% to 93.4%**; three named biases (majority label, recency, common token); contextual calibration needs no training data | variance stays high at 16 examples and is lower but not gone at 175 billion weights |
| Lu and others 2022, Fantastically Ordered Prompts, arXiv 2104.08786 | the same spread independently: some orders above 85% and others near 50% on SST-2; a probing set built from the model itself picks good orders without a validation set, worth about **13% relative** over eleven tasks | 4-shot for most data sets, 1- or 2-shot where the window forced it; more examples do not remove the variance and can increase it |
| Oren and others 2023, arXiv 2310.17623 | a test for contamination that needs only log-probabilities: a benchmark's canonical order should be no more likely than a shuffle. In public models the authors report **no evidence of pervasive verbatim test set contamination** | needs the benchmark to be exchangeable; cannot see adversarial or paraphrased contamination, nor contamination through the sources a benchmark was built from |
| Li and Flanigan 2024, Task Contamination, arXiv 2312.16337 | data sets released before a model's training data was collected beat the majority-class baseline more often than those released after, over 12 models and 16 tasks (**192 model-data-set pairs**), significant at 99% by Mann-Whitney U; of **51** post-collection pairs with no extractable task examples, **one** beat the baseline | chronological evidence has high recall and low precision; the authors present it as evidence of contamination, not of its size |

**The table-image gate, and what it cost.** Round 34 of `sm-terms.md` requires
every number quoted from a paper's table to be checked against a rendered page
image before the lesson is handed over, or left out. The page images could not
be reached: arXiv serves these papers as PDFs in an embedded viewer that the
browser pane cannot scroll or click (clicks land in a frame with no resolvable
origin), and no mirror may be used. So **every table-only number is left out**,
and the table above now quotes only sentences from running text that I read
myself. Dropped on these grounds: T-Few's 72.4 against 66.6 and its 1.1e12
against 1.4e15 FLOPs (Table 1); SetFit's 62.3 against 63.4 and its FLOPs
(Tables 2 and 5); LoRA's 63.8 / 60.2 / 37.6 at 100 MNLI examples (Appendix F.3);
Kumar's 66.2 / 59.3 / 68.9 (Tables 1 and 2); Zhao's 88.5 to 51.3 from reversing
a two-example prompt (Table 2 and Appendix A, although the design reviewer did
confirm it at the paper); Oren's ARC-Easy p = .001 (Table 2). Each claim the
page still makes survives on its paper's own running text, and nothing the
lesson argues depended on a dropped figure.

**Two things the published record disagrees about, kept on the page.** How much
labels in a prompt matter (Min 2022 found little, Wei 2023 found a collapse from
90.3% to 22.5% when all labels are flipped at one model size) — this is M28's
table and the page links it rather than repeating it. And whether contamination
helps or only adds variance (Brown's own reading against Li and Flanigan's).

**Canonical reference.** For the term and the framing: Bommasani and others
2021, "On the Opportunities and Risks of Foundation Models". For the five doors
as a family: the parameter-efficient fine-tuning surveys and the Hugging Face
`peft` documentation. Both are to be opened and read in stage 2 before they are
cited; nothing from them is quoted here.

## 9. Drawings

Black, charcoal, amber plus two further hues that a colour-blind reader can tell
apart; no green; every part labelled where it appears; stacked panels at narrow
widths, never sideways scrolling; labels at 12 CSS px or larger at 390 px with a
32 px default font.

1. **The machine and its reading.** Left: six stacks of paper, one per kind of
   writing, with their shares. Middle: the machine drawn as two blocks with
   their sizes to scale, the 32-number description coming out of the last word.
   Right: the two questions it answers and the words it answers them with. The
   untrained machine beside it, with its .25 and .26.
2. **The five doors.** The two models drawn once each, then the doors, with the
   numbers that change shaded and the count under each: 0, 0, 33, 2,560, 33,088.
   Which model each door uses is written on it.
3. **One note traced, twice.** Above: the prompt — the written-out examples, the
   note ending at `Sort:`, and the two words whose likelihoods are compared.
   Below: `check greenlane mon hedgetrimmer blunt` → the machine's two answers
   (power, edge) → the rule's row for "edge" → *repair*. Every arrow labelled.
4. **Main figure.** Score against number of labels, three panels (questions A, C,
   B), one line per door plus the floor (.500, .634, .500) and the best-rule
   line, one mark per world, no world hidden under another.
5. **What choosing has to find.** The **96 different** rules as marks on a score
   axis, with the four rules a person might write (.667 to .833) labelled, the
   rule chosen at 4 labels and at 20 marked, and the best (1.000) marked. A note
   on the drawing says that 160 of the 256 written rules are doubles and are not
   drawn.
6. **The order of a prompt.** The same twenty examples in several orders, as a
   row of marks per draw, with the no-example score as a line. This is the
   spread a reader meets, and it is drawn beside drawing 5 so the two are not
   confused.
7. **The answer page.** Paired bars per door: printed notes and fresh notes, for
   a clean record, a record with rule-following answers, and a record with tossed
   answers. The pair that stays level and the pair that collapses are the whole
   point.
8. **Where you read.** The six tokens of a note drawn in a row, with the place
   the description is read at marked, and question B's score under each place
   (.516 at the fault, .758 at the tool).
9. **The decision table** as a drawing: two axes (how close your question is to
   the model's own jobs; how many labels), with the measured results placed in
   it and the measurement that puts you in each cell named.

## 10. Labs, each showing a result at once

1. **Write a rule.** Four controls, one per kind of fault, each with the four
   conditions (never / always / if power / if power or garden). Live: the score
   on Tess's twenty labels and the score on the judge set side by side, how many
   other rules tie with yours on the labels, and where this rule sits among the
   96. Question: why does the better score on the labels not always mean the
   better score on the judge set? Fixture check: the 4-label and 20-label sets
   must disagree about at least one rule, a tie must be reachable, and the null
   case (a rule that scores the same on both) must be reachable.
2. **How many labels?** Controls: the number of labels and the question (A, C or
   B). Shows the saved final runs for every door, every world as its own mark.
   Question: at which label budget does the order change?
3. **Where you read the description.** One control: the place (last word, tool's
   word, both, mean). Shows the saved line scores for the three questions.
   Question: which question does the place decide, and why that one?
4. **The answer page.** One control with three settings: clean record,
   rule-following answers, tossed answers. Shows, for three doors, the score on
   printed notes and on fresh notes. Question: which of the two numbers would
   you have seen if you had only the published benchmark, and which kind of leak
   would you have missed?

All four are computed from saved final runs or from closed rules in the browser;
no training and no GPT-2 run happens in the page. Still picture under reduced
motion. Controls sit directly under the drawing they change.

## 11. The experiment plan, fixed before the first final run

**Worlds.** Tuning world **900** (its clean machine is already trained and saved
at 300, 600 and 900 steps). Final worlds **1, 2, 3**. Clean machines for 1 to 3;
a machine with the rule-following answer page and one with the tossed answer
page for 900 and for 1 to 3. Each machine is trained once, saved to disk under a
name holding every setting, and reused by every arm, every question, every label
count and every draw.

**Labels.** 4, 20 and 60 on question A; 20 and 60 on B; 20 on C. **40 draws** for
every arm that needs no training; **8 draws** for the added part and the whole
machine, which need a run each. Draws come from the pool only and are the same
for every arm.

**Arms.** Floor; line on plain words; nearest on plain words; the rule Tess
believes used alone; the rule chosen on the labels, with all three tie rules;
the best rule that exists (a limit, never a result); line on the description with
the place searched, and with each place fixed, printed separately; nearest on
the description; line on an untrained machine's description; line on the
machine's two answers (7 and 12 columns); the small added part; the whole
machine. The prompt door (GPT-2 small) is scored apart, on question A and
question B, because it uses a different model.

**Search, stage one, on world 900 only, before any final world is opened, and
reported in full.** Added part: step size .003/.01/.03/.1, steps 60/120/240,
rank 1/2/4. Whole machine: step size .0001/.0003/.001/.003, steps 60/120/240.
Penalty list .03 to 300 in nine steps. Places: last word, tool's word, tool and
fault together, mean of the note's words. Criterion: mean over the label counts
on world 900's judge set, question A. An edge winner widens the list **for every
arm**.

**Search, stage two, inside each run:** the penalty and the place by leaving one
label out; the rule by its plain score on the labels, with the tie broken as
section 6 rule 4 says. Nothing on the judge set.

**The prompt door.** GPT-2 small, read-only, **batched twenty notes at a time
with a copy of the kept states**, on a fixed subset of **100** judge notes drawn
once beforehand, with the draws and the orders fixed before the first score.
Question A: no examples; 4 and 20 examples; **4 draws of examples × 4 orders
each**; plus a line on its averaged states at 20 and 60 labels. Then, as cuts 2
and 3 allow: question B (2 draws × 4 orders) and the second wording (2 draws × 4
orders). The second wording is there to settle whether our run or the reviewer's
is right about the six prompts, **not** to support a wording claim: that claim is
withdrawn and does not come back unless these runs show it on fixed draws. The
test of the program (a note alone against the same note last) runs before any
score is kept.

**Contamination**, worlds 900 and 1 to 2, labels 4 and 20: asked with no labels;
a line on the description; the small added part — each scored twice, on the judge
set (printed notes) and on 200 pool notes (fresh), for **both** answer pages. For
the tossed page the printed notes are scored against the **tossed** answers and
the labels are tossed too; its fresh half is .500 by construction and is
reported as showing nothing. The tossed page is tried on world 900 first with
**54 notes printed four times as often**, then **27**; at most two trials, after
which the page says it was not learned and prints the numbers.

**Wording of the note**, forward passes only: the machine's two answers under
four wordings — as in the record; street and day swapped; the street left out; a
day word the record never puts there — and the share of notes whose answer
changes. At 600 steps nothing moved in the pilot, and the page will say so
rather than dress it up.

**Reporting.** Paired differences over the three final worlds, mean with a 95% t
interval (2 degrees of freedom — wide, and said to be wide), every world shown;
an interval holding 0 is "not settled". Where a count is the claim, a 95% Wilson
interval beside it. Draws are averaged inside a world; the interval is over
worlds. For the prompt door, the spread over orders is reported as every score,
not as an interval.

**Success as numbers, fixed now.**

| # | Claim | Shown when | What else could come out |
| --- | --- | --- | --- |
| 1 | question A at 20 labels: the **rule door** (phrase machine) leads the line on plain words | paired difference above 0, interval excluding 0, **over three worlds and over 40 splits of the notes** | it does not: the page leads with the plain-word rival on all three questions. The prompt door's score is printed beside it, marked "other model, 100 notes", and never differenced against it |
| 2 | question B at 20 and 60 labels: the line on plain words is level with or ahead of the line on **the best-read** description, and both are far ahead of the rule door | the difference's interval lies **above −.05** for "level with or ahead"; both lead the rule door by more than .1. An interval holding 0 that reaches below −.05 is "not settled" | the best-read description clearly leads plain words; then the page says the machine kept more than its own jobs needed, and drops "level with" |
| 3 | at 4 labels, the tie rule decides: nearest-to-believed beats first-of-the-tied, and first-of-the-tied falls below the believed rule used alone | both paired differences on the stated side, intervals excluding 0, **over three worlds and over 40 splits** | they do not differ; then "a result that changes with a list's order" is dropped and only the tie counts are printed |
| 4 | the whole machine never leads the small added part at 4 or 20 labels | paired difference at or below 0 in both | it leads; the decision table's last row changes |
| 5 | the two leaks differ: with the rule-following page the gain on fresh notes is within .05 of the gain on printed notes; with the tossed page the gain on printed notes is at least .2 | the four scores printed, **two worlds, no interval** (section 11 trains the tossed page on two worlds only). The tossed page's fresh half is .500 by construction and is reported as showing nothing | the tossed page is not learned in either trial; then the page says how often it was printed and that it was never learned, and keeps the rule-following half alone |
| 6 | an untrained machine's description is behind the trained one at 20 labels on question A | paired difference above 0, interval excluding 0 | not settled; then the page cannot credit the training for the description |
| 7 | the procedure works: choosing the door by leaving one label out picks, on all three questions, a door within .05 of the best door on the judge set | counted over worlds, questions and label counts, with a Wilson interval | it does not; the page names the cells it fails in, and the advice becomes "run all three cheap measurements and print them" |
| 8a | **new:** the spread over orders **within** one draw of examples is at least as large as the spread **between** draws | mean range over four orders within a draw, against the range of the four draw means | it is smaller; then the page says the draw matters more than the order |
| 8b | **new, described only, not tested:** that within-draw range set beside the gap between the best and worst door at 20 labels | printed side by side, with the note that the largest of many noisy scores is always big and that 100 notes alone give about .05 for one score | — |
| 9 | **new:** where the description is read changes question B by more than .15 at 20 labels, between the **two places named now**: the last word and the tool's word | paired difference between those two places, interval excluding .15 | it does not; then the place is reported as a setting that did not matter here. Best-against-worst of four places is chosen after the fact and is only described |

**Computing, with the cut order written down now.** The limit is **33 processor
minutes** and **16.6 are spent** (14.7 plus the corrected prompt-door rerun and
the crashed first try at it).
Measured costs: one pretraining of 600 steps 20 s on a quiet machine and **42 s
on a busy one** — the plan uses 42; one untrained label cell with three questions
and 40 draws about 9 s; GPT-2 **batched 20 notes at a time, 3.5 s for 60 notes
and about 6 s for 100**, after 25 to 35 s to load the weights once. The earlier
figure of 3.1 minutes for the prompt door was wrong twice over: it assumed the
slow route, which needs over 9 minutes for 49 prompts of 100 notes, and the text
named question B where the table did not.

| Part | Minutes |
| --- | --- |
| 3 clean machines (worlds 1 to 3) | 2.1 |
| rule-following answer page for worlds 1 and 2; tossed page: up to two trials on world 900, then worlds 1 and 2 | 4.2 |
| Search on world 900 | 1.2 |
| Finals of the phrase machine: label counts as above, three questions, three worlds | 3.6 |
| Contamination scores and the wording of the note | 0.5 |
| GPT-2, batched: question A with 4 and 20 examples, 4 draws × 4 orders; the second wording, 2 draws × 4 orders; question B, 2 draws × 4 orders; a line on its states | 5.3 |
| **Total** | **16.9, with 16.6 spent: 33.5 against a limit of 33** |

That is .5 over, so **the 60-label column for the whole machine (cut 1) is
dropped at the start, not held in reserve**, bringing the plan to 16.3 and the
total to 32.9.

Six machines are trained, not eight: three clean, two with the rule-following
page and two with the tossed page share the two final worlds, plus the trials on
world 900. The earlier text said eight and the table said four; four plus the
trials is right and both now say so.

World 1 is timed first, before anything else is run. **Cut order, applied by
time alone and before any final score is seen:** (1) the 60-label column for the
whole machine — *already applied*; (2) question B for GPT-2; (3) the second
wording; (4) the third final world **last**, because it carries the intervals.
At **27 minutes** the work stops and asks, whatever is left. No cell is dropped
after a look at a final score, and any cut that is made is named on the page.

## 12. Borders

| Lesson | Keeps | Checked |
| --- | --- | --- |
| Few-Shot Learning & N-Way K-Shot Setup (M2) | episodes, ways and shots, chance, what an interval over episodes covers, the glyph family | read its sections 1 and 2. We deal no episodes and use no glyphs; our judge set is a fixed list of 216 notes and the page says that this is a different protocol |
| Meta-Train / Meta-Test Split (M3) | how to split, which overlap is a leak, choosing settings on held-out classes | read its sections 1 and 2. New here: the leak is into the model's *pretraining record*, before any split of ours exists |
| Transfer Learning vs. Meta-Learning (M5) | one model and adapt against practising adaptation; one answer for all; a shared layer plus a correction; the number of past tasks | read its whole record including the closure note. **Accepted finding not to contradict:** with enough past clients practising wins only narrowly (+.029 at 5 marks, settled). Our page never claims more for any door than it measures, and it says in section 2 that making the model is that lesson's question, not ours |
| AutoML as Meta-Learning (M35) | past logbook, best single default, portfolios, regret at equal bill, when the past does not apply | read its sections 1 to 3. Border: M35 chooses *settings of one method* from *past tasks*; we choose *between methods* from *this task's own labels* |
| Meta-Overfitting & When Meta-Learning Helps (M39) | learned by heart, exclusive tasks, reaction, trust judged on seen tasks, the three readings | read its whole record. Border: there the model recognises the *task* from the question; here the *answers* are printed in the record. We use its rule that a result needs a third reading against the simple rivals |
| In-Context Learning as Meta-Learning (M28) | why and when a network learns from examples in its input; induction; transience; the label-flip table | read its design. It links to us for "prompt, probe or fine-tune"; we link to it for the mechanism and for the label-flip dispute, and we do not explain either |
| Task Vectors & Gradient Descent in Transformers (M29) | what computation in-context learning runs | one sentence |
| Build vs. Fine-Tune vs. Prompt vs. API (planned, LLM module) | who owns the weights, serving cost, vendor risk, the procurement decision | **proposed to the user:** keep both, link both ways. Merging would change the curriculum and needs the user's decision |
| Benchmark Contamination & Detection Methods (planned) | the detection methods themselves | we keep two kinds of answer page, which check catches which, and the consequence for the five doors |
| Prompt Sensitivity & Brittleness Evaluation (PromptBench) (planned) | measuring brittleness as a benchmark | we keep the spread as it bears on choosing a door |
| LoRA; Adapters, Prefix Tuning, Prompt Tuning & IA3 (planned) | the methods | our added part is named as ours: "a rank-4 correction"; no result sentence carries a paper's name |

## 13. Practice (none of it answered in the body)

Worlds for practice, none of them in the taken list: a **board-game library**
with boxes that come back with pieces missing; a **camera club's lens shelf**;
a **community kitchen's pan cupboard**.

1. *Which door first?* A board-game library has 30 labelled boxes and a ready
   model that already answers "which age group" and "how many players". Their
   question is "does this box need a new die?". Say which cheap measurement to
   run first and what each outcome would tell you.
2. *Count the numbers.* For a model with 60,000 weights, a 48-number
   description and a rank-3 correction on three matrices of 60 by 60, give the
   number of new numbers for each of the five doors.
3. *Read a report.* "Our prompt beats the fine-tuned baseline by 11 points on
   the benchmark." Which four questions, and in which order?
4. *When the labels contradict you.* You believe "anything electrical or broken
   goes for repair". Of your 20 labelled notes, 18 agree with it and two do not:
   a blunt chainsaw marked *repair* and a cracked trowel marked *ready*. Give
   the smallest change to the rule that fits both, say which of the four
   conditions it moves, and say what you would do if only one note disagreed.
   (Replaces an earlier version that rule 5 of section 6 answered.)
5. *Fresh items.* Write the shortest honest check that a model's score on a
   public benchmark is not the answer page coming back, and say what it cannot
   rule out.
6. *A question that cuts across.* In the lens shelf, invent a question whose
   answer the ready model's own outputs cannot express, and say how you would
   see that from the labels alone before fitting anything.
7. *Break the comparison.* A colleague picks the probe's penalty on the judge
   set and the prompt on the labels. Name what this does to each number and
   which of the two is now unusable.
8. *Diagnosis, two leaks.* A team's line scores .94 with four labels on the
   published benchmark and .93 on a fresh set of items written last week. A
   second team's line scores .94 on the benchmark and .51 on the fresh items.
   Name the likeliest cause in each case, say which team's number is still
   usable and for what, and give the one thing you would ask each team to count.

Each practice gets a hint and a solution; every hint is run once before it is
printed; solutions are checked against the body, the drawings, the programme
output and every reachable lab state.

## 14. Words and symbols

New words, all defined on the page at first use, proposed for `sm-terms.md`:

| Word | Meaning here |
| --- | --- |
| *the machine* | the phrase machine, the ready-made model we built and whose whole record we know |
| *the record* | everything a model was trained on (papers: the pretraining corpus) |
| *description* | the numbers the machine makes from a note (papers: features, representation; the module's f(x)). Where it is **read** is named every time |
| *the machine's own answers* | the outputs of the jobs it was already trained to do |
| *prompt* | text put in front of the question, with or without examples. **A table built by hand on a model's answers is never called a prompt**; it is "a rule on the model's own answers" |
| *door* | one of the five ways of using a ready-made model. Not a "family": M1's families are kinds of method |
| *judge set* | the notes that are scored; plays the part of M2's exam |
| *answer page* | the judge set's answers printed in the record. Two kinds: **answers that follow a rule** and **answers that follow none** (tossed) |
| *the price of choosing* | the best score reachable minus the score you reach when the setting is chosen on your own labels |
| *printed notes* / *fresh notes* | notes the answer page contained / notes it never did |
| *the rule you believe* | the rule written before any label is seen, from which the labels move you |

Symbols: none new. The number of labelled notes is written out in words
("twenty labelled notes"), because the module's **K** is shots per class and our
labels are not drawn per class. **L** is not used (it is M28's number of drinks).
The prompt's four conditions are words, not symbols. M39's *look* and S1's *u*
are not used.

## 15. Prerequisites and links

**Prerequisites (exact catalogue titles, all published):**
"Transfer Learning & Fine-Tuning: Reuse, Adapt, and Verify";
"Few-Shot Learning & N-Way K-Shot Setup";
"Cross-Validation & Hyperparameter Tuning".
Helpful, not needed: "Meta-Learning Problem Formulation"; "Linear & Logistic
Regression"; "K-Nearest Neighbors (KNN)"; "Hypothesis Testing & Confidence
Intervals"; "Regularization (L1, L2, Elastic Net, Dropout)".

**Links out, published:** "Transfer Learning vs. Meta-Learning";
"Meta-Train / Meta-Test Split"; "AutoML as Meta-Learning";
"Transformer-Based Meta-Learners (TNP, In-Context Learners)";
"P-Tuning and Soft Prompt Methods"; "Supervised Fine-Tuning (SFT)";
"SSL Augmentations, Invariance & Representation Evaluation";
"ML Problem Formulation, Baselines & Data Leakage";
"Self-Supervised Vision: An Overview (MAE, DINO, SimCLR, CLIP)";
"CLIP & Language-Supervised Visual Learning";
"Causal Language Modeling (Next-Token Prediction)";
"Scaling Laws (Kaplan, Chinchilla, Beyond)".

**Links out, of these two modules, linked by id with no label:**
"In-Context Learning as Meta-Learning"; "Task Vectors & Gradient Descent in
Transformers"; "Meta-Overfitting & When Meta-Learning Helps";
"Meta-Learning at Scale & Scaling Laws".

**Links out, planned in other modules, labelled "(planned)" with no anchor:**
"LoRA (Low-Rank Adaptation)"; "Adapters, Prefix Tuning, Prompt Tuning & IA3";
"Prompt Design Fundamentals (Zero/Few-Shot, System Prompts)";
"Benchmark Contamination & Detection Methods";
"Build vs. Fine-Tune vs. Prompt vs. API";
"Prompt Sensitivity & Brittleness Evaluation (PromptBench)".

**Links in that already exist:** In-Context Learning as Meta-Learning's design
lists this page under "prompt, probe or fine-tune". No other design names it.

## 16. Programmes and the two routes

| Mechanism | Written from scratch here | The ordinary tool | Bridge |
| --- | --- | --- | --- |
| the machine itself | — | PyTorch modules, written out and explained (`toollib.py`) | — |
| the description and the machine's own answers | read straight off the model's own states and logits | — | — |
| the prompt, as a rule over the machine's answers | NumPy, 20 lines, enumerating 256 rules | — | — |
| the straight line on either description | ridge by `numpy.linalg.solve`, leave-one-out for the penalty | `sklearn.linear_model.LogisticRegression` / `RidgeClassifierCV`, run here and compared | same labels, same penalty grid; the two agree to within ties, with the ties named |
| the small added part | a rank-4 correction written out as two matrices, shown in full | `peft` with a `LoraConfig`: **not installed on this machine, so it is shown and labelled "not run here"**, and the shown code is not given invented output | the shapes and the alpha/r scaling are mapped to our two matrices |
| the whole machine | the same training loop, all weights unfrozen | the same | — |

`peft` is absent (checked: `ModuleNotFoundError`); `transformers` 5.5.4,
`torch` 2.6.0, `scikit-learn` 1.7.2, `numpy` 2.4.4 are present. No weights or
data sets are downloaded; everything is generated by the shipped programme.

## 17. Claim ledger

| Claim | Source | How it was read |
| --- | --- | --- |
| "few-shot learner" framing; K per task; 13-gram overlap method; the filtering bug; DROP 94% dirty, 29.5 against 36.5 F1; "relatively insensitive" | Brown and others 2020, arXiv 2005.14165, Appendices B, C, H | ar5iv HTML, read at the place, 26 December 2026. Section 4 of the main text was **not** reached in my read; the design reviewer opened it (pages 29 to 31 of the PDF) and confirms the bug, the 13-gram rule and the sentence about overestimating contamination, and that "relatively insensitive" and the DROP figures sit in Appendix C. The page quotes each at the place the reviewer names, and the ledger records that my own read covered the appendices only |
| T-Few: "better accuracy as well as dramatically lower computational costs", 6% absolute on RAFT, (IA)³'s mechanism. **Conditions corrected after closure round 1:** the 6% is T0 with 11 billion weights (the recipe was designed on T0-3B, sections 3.1 and 4), and RAFT gives 50 training examples per task (section 4.3); "20 to 70" is the count for the held-out T0 tasks, matched to Brown and others (section 3.1). **The 72.4/66.6 and the FLOPs are table-only and are dropped** | Liu and others 2022, arXiv 2205.05638v2, abstract, sections 3.1, 4, 4.3 | ar5iv HTML at first; rechecked in local copy L1 (below) |
| SetFit: no prompt and no verbalizer, a sentence encoder plus a logistic head, 10 shared splits. **The 62.3/63.4 and the FLOPs are table-only and are dropped** | Tunstall and others 2022, arXiv 2209.11055, Tables 2 and 5 | ar5iv HTML, read at the place |
| LoRA's mechanism, alpha/r, A Gaussian and B zero, q and v only; 10,000x fewer trainable weights and 3x less memory; no extra cost at inference. **The 100-example MNLI row 63.8 / 60.2 / 37.6 is table-only and is dropped** | Hu and others 2021, arXiv 2106.09685, sections 4.1, 4.2 and Appendices A, F.3 | ar5iv HTML, read at the place |
| the two conditions (good pretrained features, a large shift); the introduction's summary: fine-tuning "on average 2% higher accuracy ID but 7% lower accuracy OOD than linear probing"; LP-FT "1% better ID, 10% better OOD than full fine-tuning"; training sets "from 20K examples to over a million". **The 66.2 / 59.3 / 68.9 averages are dropped** (they stand in running text too, section 4, found in local copy L2) | Kumar and others 2022, arXiv 2202.10054v1, introduction and section 4 | local copy L2, every figure checked against it |
| "more than just 30 examples per class" (the page had said "about 30", which is not their wording; corrected) | **Kumar and others' own wording**, introduction, about Kornblith | local copy L2. Kornblith and others 2019, section 4.7: 47 to 800 examples in total, in local copy L1 |
| three biases; 54.3% to 93.4% over permutations of a **fixed set** of four examples (section 3, running text); variance at 16 examples and at 175B. **The 88.5% to 51.3% is table-only and is dropped**, although the design reviewer confirmed it at the paper | Zhao and others 2021, arXiv 2102.09690, sections 3 and 4, Tables 1 and 2, Appendix A | ar5iv HTML, read at the place; every figure confirmed independently by the design reviewer at the paper, including that the 88.5-to-51.3 prompt holds two examples |
| above 85% against near 50% by order; GlobalE about 13% relative over eleven tasks; 4-shot, window limits | Lu and others 2022, arXiv 2104.08786, method section | ar5iv HTML, read at the place. Figure 1's exact best and worst are **not** quoted. "Standard deviations near 10 points" came from one reading of Table 2; a second fetch did not reach that table and the design reviewer could not find the sentence, so it is **dropped** |
| the exchangeability test; "little evidence for pervasive contamination" in public models (the page had "no evidence of pervasive verbatim test set contamination", close to but not the words of section 4.3, "we do not find evidence of pervasive verbatim test set contamination"; the abstract's phrase is quoted instead); tests verbatim contamination only and cannot rule out partial forms (section 6). **The ARC-Easy p = .001 is table-only and is dropped** | Oren and others 2023, arXiv 2310.17623v2, abstract, introduction, section 6 | local copy L2, every figure checked against it |
| pre- against post-collection data sets beat the majority baseline more often, 192 model/data-set pairs (12 models, 16 data sets), 99% by Mann-Whitney U; "only 1 out of 51" post-collection pairs with no extracted examples shows a statistically significant gain (the page had said that one "beat the baseline"; corrected); chronological analysis high recall, low precision | Li and Flanigan 2024, arXiv 2312.16337v1, sections 3 and 5 | local copy L2, every figure checked against it. The percentages are in their Figure 1 and are **not** quoted |
| Min 2022 against Wei 2023 on flipped labels | In-Context Learning as Meta-Learning's record, section 6 | in the repository; linked, not re-derived. Stage 2 opens neither paper, because the page only says that the two disagree and sends the reader there |
| Bommasani and others 2021 for "foundation model"; `peft` documentation | — | **not yet read. Must be opened in stage 2 or left out** |
| the whole tool library: 432 notes, .500 floors, the 256 written rules and the 96 that differ, the exact .500 limit on question B, the four rules written without labels | `exact.py`, `rework.py`, this design | exact arithmetic, NumPy, one thread |
| every machine score in section 5 | the pilot programmes named at the top | one or two development worlds, three draws; **design evidence, not page results** |
| M5's accepted finding (+.029, settled) | `docs/teaching/skill-conformance-review/transfer-learning-vs-meta-learning/research.md`, section 20 | in the repository |
| the tie rules, the place a description is read at, the three questions' floors and limits, the 96 different rules | `rework.py`, `rework_checks.json`, `rework.log` | my own run, 40 draws, world 900, the saved machine of 600 steps |
| the prompt door's scores and its cost | `p5_gpt2.py`, `p5_gpt2.log`, `p5_gpt2.json` | my own run; GPT-2 small read from the local store with `HF_HUB_OFFLINE=1`, nothing downloaded, nothing trained |
| the contamination table of section 5.5 (.843 printed, .838 fresh, and the clean and four-label rows) | the design reviewer's run on world 900 | **theirs, not mine.** Stage 2 repeats it on its own machines before any of it reaches the page, and prints both sets |

**Local copies of the published sources (added after closure round 1).**

- **L1, copies relied on, made by others.** `kornblith.txt` (arXiv 1805.08974v3), `lora.txt` (2106.09685v2), `lu.txt` (2104.08786v2), `setfit.txt` (2209.11055v1), `tfew.txt` (2205.05638v2) and `zhao.txt` (2102.09690v2): plain text of the arXiv PDFs (each carries the arXiv stamp line), written 26 December 2026, 15:33 to 15:35 IST, by an earlier closure check of this row that was then lost; how they were fetched was not recorded. `2005.14165.txt` (Brown and others, v4): plain text of the arXiv PDF, written 26 December 2026, 07:11 IST, for In-Context Learning as Meta-Learning. All seven stand in a temporary folder outside the repository and are not kept with this record. The closure check of round 1 found every figure the page quotes from these papers in them; the T-Few conditions were rechecked in `tfew.txt` (sections 3.1, 4, 4.3) for the correction above.
- **L2, copies made for this record.** Kumar and others 2022 (2202.10054v1), Oren and others 2023 (2310.17623v2) and Li and Flanigan 2024 (2312.16337v1): each opened once at its arXiv HTML page (`https://arxiv.org/html/<id>`), 26 December 2026, 11:10 UTC, converted to plain text. The passages the page relies on are kept verbatim, with their line numbers, in `sources/` beside this file; the full text is not kept, to avoid storing whole papers. No page refused or asked for a bot check. Three wordings on the page did not match and were corrected (see the rows above); every other figure matched.

**How the sources were read, and the table-image gate.** Every paper in
section 8 was opened by me in its ar5iv HTML at the passage quoted, on 26
December 2026; the design reviewer independently opened Zhao, Lu, GPT-3 section
4 and Kornblith at the papers. **No number quoted on the page comes from a
table.** The gate in round 34 of `sm-terms.md` asks for a rendered page image or
the number's removal; the images could not be reached (arXiv's embedded PDF
viewer cannot be scrolled or clicked from the browser pane, and no mirror may be
used), so every table-only figure was removed. Section 8 lists exactly which
ones went. Bommasani and the `peft` documentation remain unread and are quoted
by nobody.

## 18. Shared files that should change (not edited by me)

- `sm-terms.md`: already carries round 34 for this row. Two small additions are
  still wanted: the tool-library final worlds are **1 to 3**, not 1 to 4 (the
  plan lost a world to the real prompt door), and the word *the rule you believe*
  of section 14.
- The catalogue: this topic has no prerequisites recorded; the three in
  section 15 should be added.
- `docs/teaching/topic-notes/`: a note for
  `build-vs-fine-tune-vs-prompt-vs-api` recording the border of section 12.

## 19. Open questions for the design review (answered at the first review)

1. **Computing.** Six more minutes were granted, for the real prompt door, the
   second answer page and the third question; the other four purposes were
   refused. Section 11 is rebuilt to 13.0 minutes against a 28-minute limit with
   14.7 spent, and the third final world is the second thing cut.
2. **The prompt.** Overruled, rightly: GPT-2 small does read examples and is now
   the prompt door. The hand-built table is called "a rule on the model's own
   answers" everywhere and never a prompt.
3. **Order of examples.** It can be measured here, and is: section 5.6.
4. **Question B.** A third question sits between A and B (section 5.1b), and
   both of B's limits — .500 over the world and .547 on the judge set — are
   printed wherever they are used.
5. **Border with "Build vs. Fine-Tune vs. Prompt vs. API".** Both lessons stay,
   linked both ways; a topic note records the border; no owner decision needed.
6. Worlds confirmed free and now taken.

DESIGN READY

## Design review (26 December 2026, independent design reviewer for META)

**REWORK, limited to the prompt door, the two traps and the plan.** World, question, story frame, machine and rivals can stay. But four of the design's central sentences do not survive a check: "four labels buy a worse prompt than none" comes from how ties are broken, "the description has thrown the tool away" comes from reading the last word only, "contamination helps only on the printed notes" is not true at the planned training length, and "a prompt with examples cannot be shown here" is not true either, because GPT-2 small lies in the local store and does it. The corrected lesson is better than the old one, and cheaper to believe.

Own checks: world 900, the author's saved machine of 600 steps and one contaminated machine that I trained; probe, draws and rule choice are my own code. One feasibility check with GPT-2 small (read from the local store, nothing downloaded). About 4 processor minutes in runs that finished; one more run was ended by its time limit, mostly while waiting, and can have used at most 2.7.

### What I recomputed

| Matter | Record | Mine |
|---|---|---|
| notes, trivial rule, best, worst, median rule | 432, .500, 1.000, .167, .583 | the same |
| rules at or below .5; at or above .8 | .371; .156 | the same over 256. Only **96 rules are different**; over those .458 and .115 |
| four rules written without labels | .833, .833, .750, .667 | the same; their mean is .771 |
| school kit, any rule in the machine's answers | .500 | .500 over all 432 notes, for *every* function of shelf and kind, since each cell is half kit. **On a judge set the best rule reaches .547 on average** (the pilot log itself says .546) |
| added part, 1,280 numbers; line, 33 | | right |
| question B, plain words, 20 labels | .75 to .77 | .73 to .75 |

### Changes, in order of weight

1. **The sharpest line is an artefact.** The text says that the rule is chosen by leaving one label out. The program computes that and then ignores it: it takes the rule with the most right answers *on the labels*, and among equal ones the *first in the list*, which begins with "never". With four labels 48 of 256 rules tie in the middle draw. 400 draws, judge score:

   | labels | first in the list (record) | any of the tied | tied rule nearest to the sensible one | sensible rule, no labels |
   |---|---|---|---|---|
   | 4 | .703 | .802 | **.851** | .833 |
   | 8 | .819 | .889 | .893 | .833 |
   | 20 | .942 | .966 | .954 | .833 |

   Below the no-label rule: 73 % of draws with the first way, 7 % with the third. So the claim to teach is not "four labels are worse than none". It is: **four labels cannot choose among 256 rules; start from the rule you believe and change it only where a label contradicts it.** That is M1's trust in another dress. Success line 3 becomes: nearest-to-the-sensible minus first-in-the-list, and minus no labels. ".833" is also the best of four written rules; say so and give the mean .771.
2. **A real prompt door exists. Use it, and rename the other one.** (Questions 2 and 3.) What the page calls a prompt is a hand-built table on two answers. Readers will meet a text with examples in it. A disclosure and a link are not enough in a lesson whose title question is about that door. GPT-2 small (124 million weights; M28 already uses it from the local store) reads "Tool: jigsaw. Fault: sparking. Shelf: repair". On question A, 60 judge notes:

   | Prompt | right |
   |---|---|
   | one sentence, no examples | .52 (always "repair") |
   | 20 examples, first draw, three orders of the *same* examples | .63, .85, .65 |
   | 20 examples, second draw, three orders | .82, .63, .52 |
   | the same six, cut at the middle of its scores | .78, .85, .88, .82, .72, .78 |

   So reading examples works, order matters by more than 20 points in our own world, and most of the bad orders are a shift towards one answer, which is what Zhao and colleagues describe. A line on GPT-2's averaged states gives .645 with 20 labels and .819 with 60 (question B: .749, .970). This is one machine, two draws, 60 notes (each score about +- .12), wording not tried further. It is a feasibility check, not a result. Doors on the page: **prompt with examples** (GPT-2 small), **rule on the model's own answers** (phrase machine; call it that, never "prompt"), line, added part, whole machine. The cut at the middle uses the unlabelled judge notes: tell it, or shift by an empty note as Zhao and colleagues do.
3. **"The description has largely thrown the tool's identity away" is wrong.** It was read at the last word only, which is the fault. The state at the *tool's* word gives, on question B, .758, .962 and 1.000 with 20, 60 and 216 labels: level with plain words (.745, .962, 1.000). The last word gives .513, .636, .731. States of tool and fault together are best or level on question A (.853 at 20 labels, against .835 for the last word) and .648 and .945 on B. So "a straight line on plain words beats everything" is true only against a badly read description. Teach *that*: where you read is part of the door. Give the line one more setting (last word, tool and fault, mean of all), chosen on the labels like the penalty, and tell what plain words know: they are handed exactly the two words that matter.
4. **Contamination: the printed answers teach the rule, and fresh notes do not unmask it.** At 600 steps, answer page in the record: asked with no labels, **.843 on printed and .838 on fresh notes** (clean .560 and .532). The line with four labels: .773 printed, .746 fresh (clean .724, .720). So the leap from .50 to .96, seen at 1,200 steps in world 0, is not there at the frozen length, and "only on the printed notes" was never measured. Success line 5 would fail. The reason is plain: 216 of 432 notes with their answers, all 24 tools and faults among them, are 216 labels. Show both kinds of leak:
   - *answers that follow a rule*: the score holds on fresh notes, but "with four labels" is false, the machine had 220. Nothing is wrong with the machine, only with the claim;
   - *answers that follow none*: a second answer page whose answers are tossed once per note. Honest best .500; what lies above it on printed notes is by heart, and fresh notes unmask it.
   I did not run the second. Try it on world 900 first; if the machine does not learn the tosses in 600 steps, print fewer notes more often, fixed before the finals. The practical check then reads: *fresh items catch answers learned by heart; only the record itself tells how many labels you really used.*
5. **The spread of the 256 rules is a scare as it stands.** It is the spread over a grid, with 160 doubles and with rules nobody writes ("dirty tools always to repair"). It may not be compared with the gap between doors. Keep the strip as a picture of *what choosing has to find*, 96 marks, with the four written rules (.667 to .833) labelled. The spread that a user meets is the spread over order in change 2. The conclusion on the page is a habit, not alarm: several orders, all shown, none picked on the judge set.
6. **Say what each door was told.** The family of 256 rules is cut to Tess's policy: four kinds, the same conditions, truth inside. That is knowledge no other door has. Add the rival with the same knowledge and no search: a line on the machine's two answers (seven columns: .708, .790, .900, .968 at 4, 8, 20, 60 labels) or on their twelve combinations (.653, .756, .929, 1.000). The rule still leads at 4 to 20 labels, and now the reader sees why: a small list that contains the truth. Also answer the obvious question: Tess *knows* her policy, so why not write it down? Because the page plays a user who can judge notes but has not put the rule in words. One sentence.
7. **Section 6 and section 11 disagree on the search.** Rule 3 says one setting per door, chosen by leaving one label out inside the run. Section 11 chooses step size, number of steps and rank on the judge set of world 900. Decide: added part and whole machine from world 900, *and the same for the line's penalty and place of reading*, with the choice on the labels printed beside it where it is cheap. Lists of equal length are not equal search (256 rules, 9 penalties, 4 x 3 x 3 settings): print the numbers. Standardise the columns before the ridge, as sm-terms.md asks; with it the line has .724 at four labels (40 draws with both answers present) where the pilot's three draws gave .500, .699 and .500. Three draws cannot carry a four-label claim: use 40 draws for everything that needs no training.
8. **A third question between the two.** (Question 4.) Yes, needed, and it costs no pretraining. A is built for the rule, B against it. Take "Tess's policy for powered tools, the kit for hand tools": trivial rule .625, best rule .792. Run it at 20 labels. The axis "how close is your question to the model's jobs" then has three points and stays an axis of *our* world. Print the .500 limit for all notes and the judge set's own best (.547) apart.
9. **What to leave to planned lessons.** This page is the first on several of them, so it teaches in place: a prompt with and without examples, two sentences and one example; a line on a frozen description; a rank-2 correction as two thin matrices with its count (4 x 2 x (32 + 128) = 1,280); contamination as in change 4. It leaves: how to word prompts, LoRA's scaling and variants, detection methods, serving cost and vendors. All planned titles stay unlinked and marked.
10. **"Build vs. Fine-Tune vs. Prompt vs. API".** (Question 5.) Keep both lessons. That one decides about cost, ownership and supplier, this one about measurement with a fixed model. Nothing has to be merged now, so no decision by the owner is needed to go on; the coordinator may mention it to them. A topic note with the border is right.
11. **Practice 4** is answered by rule 5 of section 6. Change it: with 20 labels and a believed rule, two labels contradict it; what do you change? **Practice 8** needs the second leak of change 4 to have two honest explanations.

### Sources, opened by me at the papers

- **Zhao and colleagues 2021:** 54.3 % to 93.4 % over the orders of a *fixed set* of examples, SST-2, 4 examples, GPT-3 2.7B, section 3: correct. 88.5 % to 51.3 %: correct, it is a prompt of **two** examples in reversed order (Table 2, Appendix A). "Remains high even with 16": correct.
- **Lu and colleagues 2022:** over 85 % against around 50 %: correct. 13 % relative improvement on average over eleven tasks: correct. "Standard deviations near 10 points": I did not find that sentence by search; check Table 2 or leave it out.
- **GPT-3, section 4** (pages 29 to 31 of the PDF): opened. The bug, the 13-gram rule for a clean subset, and "either our conservative method substantially overestimated contamination or contamination has little effect on performance" stand there. "Relatively insensitive" and DROP (94 %, 36.5 all, 29.5 clean) stand in Appendix C. Both may be quoted at these places.
- **Kornblith and colleagues 2019, section 4.7:** opened. It says that a logistic regression is "comparable to or better than" fine-tuning when data is sparse, **47 to 800 examples in total**, and that fine-tuning is ahead at larger sizes. A sentence with "about 30 examples per class" is not in the text I could search. Quote the 47 to 800, or give the 30 to Kumar and colleagues only.
- Not opened: T-Few, SetFit, LoRA, Kumar, Oren, Li and Flanigan, Bommasani.

### Open questions

1. **Eight more minutes: no for the purposes asked, six more for another one.** Not for a fifth world, the 8-label column, the whole machine on B or a second search round. Yes for the real prompt door, the second answer page and the third question.
2. The rule door may stay under its own name; it may not stand for prompting (change 2).
3. Order *can* be measured here (change 2). Zhao and Lu stay as the evidence on larger models.
4. The .500 limit is exact and fair for all notes, but built in; the third question is needed (change 8).
5. Keep both lessons, link both ways (change 10).

Worlds: the tool library, board-game library, camera club lens shelf and community kitchen pan cupboard are free and now taken. Seeds 900 and 1 to 4 are free *as tool-library worlds*; other lessons use the same numbers in other worlds, which does no harm.

### Borders

No contradiction with M2, M3, M5, M35 and M39 as described. M39's third reading (the score against simple rules) is used rightly. M28 owns why a network reads its examples and shows GPT-2 small on capitals; here it is only *used* as a door, with a link. "Our small machine never learns it" (108 readings) shrinks to two sentences in the deeper part, with M28's reason.

### Plan

| Part | Minutes |
|---|---|
| used so far | 11.5 |
| 4 clean machines | 2.0 |
| 2 with the rule's answers, 2 with tossed answers, and one trial on world 900 | 2.5 |
| search on world 900 | 1.2 |
| finals of the phrase machine: 3 label counts, A and B, third question at 20 labels | 4.5 |
| contamination scores, wording | .5 |
| GPT-2 small: 4 and 20 examples, 4 draws, 4 orders, about 100 judge notes, line on its states | 4.5 |
| **Together** | **26.7** |

**Limit: 28 processor minutes including the 11.5 used.** My one pretraining took 42 processor seconds on the busy machine, not 20: time world 1 first. If time is short, cut in this order, before any final score is seen: third label count for the whole machine, fourth world, fourth draw of GPT-2. GPT-2 needs heavy.sh (or gpu.sh); I measured about 10 processor seconds for one prompt and 60 notes when the examples are read once and kept. The page says that a reader has to fetch these weights, and prints our saved numbers.

Success lines to rewrite: 2 (against the best-read description), 3 (change 1), 5 (both leaks). New: spread over orders within a draw against spread between draws; nearest-to-the-sensible against no labels. Lines 1, 4, 6 and 7 stay; line 1 names the rule door, not "the prompt".

**Second look:** send the revised sections 1, 4, 5.5, 5.6, 6, 7 and 11 before the finals. That review will be short; the world needs no new review.

### Limits

One world (900) for everything that uses a machine, one contaminated machine, my probe with standardised columns. The table of rule choice uses the machine's answers as correct, which they are at 600 steps. GPT-2: two draws, 60 notes, one wording. I did not run the tossed answer page, the added part or the whole machine. No command was refused and no site refused.

---

# Rework after the first design review (26 December 2026)

Scope as the coordinator set it: the prompt door, the two traps and the plan.
The world, the question, the story frame, the small machine and the rivals stay.
Sections 1, 4, 5.1b, 5.2, 5.2b, 5.2c, 5.3, 5.4, 5.5, 5.6, 6, 7, 9, 10, 11, 14,
17, 18 and 19 are rewritten or added; sections 2, 3, 8, 12, 13, 15 and 16 are
amended where they named four doors or a "prompt" that was not one.

| The reviewer's change | What was done |
| --- | --- |
| 1, the tie artefact | `arms.py` rewritten: `choose_rule` scores the labels, finds the tied set and breaks it by a named rule — first in the list, one at random, or the one nearest the rule Tess believes. Rerun on 40 draws (`rework.py`): .713 / .809 / .846 at four labels against .833 for the believed rule, below it in 79% and 6% of draws. "Four labels are worse than none" is gone; "start from the rule you believe" replaces it (sections 1.5, 5.2, 7.5) |
| 2, a real prompt door | GPT-2 small is the prompt door (`gpt2door.py`, `p5_gpt2.py`), read from the local store with `HF_HUB_OFFLINE=1`; the examples are read once and their states kept. Measured myself: no examples .550, twenty examples .550 / .667 / .600 and .700 / .683 / .683 over three orders of each of two draws. The hand-built table is "a rule on the model's own answers" throughout and is never called a prompt; round 34 of `sm-terms.md` is followed |
| 3, where the description is read | `describe` takes a place; `probe_over_places` searches it like the penalty. Question B at twenty labels: last word .516, place searched .721, plain words .743; at sixty .618 / .962 / .962, with the tool's word chosen in 39 of 40 draws. "The description has thrown the tool away" is withdrawn |
| 4, contamination | Section 5.5 rebuilt around the reviewer's .843 printed and .838 fresh. Two kinds of answer page, `tossed()` added to `toollib.py`; the tossed page is in the plan, tried on world 900 first, and has been run by nobody |
| 5, the spread is a scare | The strip is now 96 marks and is named "what choosing has to find"; the spread a user meets is the spread over orders, in its own drawing beside it |
| 6, what each door was told | A knowledge column in section 4, the line on the machine's two answers as a rival (.696 / .763 / .925 / .979), and the sentence on why Tess cannot simply write her policy down |
| 7, one search procedure | Section 6 rule 3 now has two stages, names which list belongs to which, prints the unequal list lengths, standardises columns, and fixes 40 draws for everything untrained. Section 11 matches it |
| 8, a third question | Question C added to `toollib.label_of`: trivial .634 on the judge set, best rule .810 there and .792 over the world. Question B prints .500 and .547 side by side |
| 9, what to leave to planned lessons | Stated at the end of section 7 |
| 10, the border | Both lessons kept, linked both ways; the topic note stays in section 18 |
| 11, practice 4 and 8 | Both rewritten (section 13) |
| sources | Lu's "standard deviations near 10 points" dropped; "about 30 examples per class" attributed to Kumar, with Kornblith's 47 to 800 recorded; GPT-3 section 4 credited to the reviewer's read; a plain note that no table was checked against a page image |

**Still true and still a limit:** the contamination table of section 5.5 is the
reviewer's measurement, not mine, and stage 2 repeats it on its own machines
before any of it reaches the page. The tossed answer page, the added part and
the whole machine are unrun under the corrected settings. GPT-2 has two draws of
examples, three orders and 60 judge notes, one wording of mine and one of the
reviewer's. No command was refused and no site refused.

**Computing:** 14.7 of 28 processor minutes used (`rework.py` 109.8 s,
`p5_gpt2.py` 85.4 s on top of the 688.6 s at the design review). The plan is
13.0, total 27.7, with the cut order in section 11.

## Second look by the design reviewer (26 December 2026)

**APPROVED WITH CHANGES.** The rework follows the first review and the new centre is better than the old one. One program is wrong and its numbers must be replaced before anything else; three sentences claim too much; the plan is too short on time. No third look at the design is needed.

About 3.1 processor minutes, more than the 2 allowed: the extra went into finding and proving change 1.

### Changes, in order of weight

1. **`gpt2door.score` carries every judge note into the next one.** The kept states are changed in place by each call, also with `use_cache=False`: 277 words before, 310 after three notes. So note 60 is asked with 59 other unanswered notes in front of it. The clean way (a fresh copy per note, or `crop` back to the old length) agrees with a batched version within .0001; the program as it stands differs by up to 3.5 in the score. The author's own six prompts, same draws, orders and 60 notes, kept apart (in brackets the share answered "repair"):

   | Prompt | in the record | clean |
   |---|---|---|
   | no examples | .550 (.20) | **.517 (1.00)** |
   | draw 1, three orders | .550, .667, .600 | **.700 (.82), .900 (.45), .517 (1.00)** |
   | draw 2, three orders | .700, .683, .683 | **.767 (.62), .850 (.53), .650 (.80)** |

   The "wording result" is therefore an error of the program: means are .73 (theirs) and .68 (mine), with the same wide swing. Withdraw "two people writing the same prompt differ by as much again" in 1.6, 5.3, 5.6, 7.4 and the log. The order spread becomes stronger: up to **.38** inside one draw (theirs), .30 (mine), not .22. Keep a test in the shipped program: one note scored alone and scored last must give the same number.
2. **The centre: right direction, two sentences too strong.** From the record's own table at 20 labels, question A to B: rule .948 to .481, line on the two answers .925 to .492, line on the description .864 to .721, plain words .666 to .743. So closeness does not move *every* door: it moves the doors that live on the model's answers by almost half, the description less, and plain words not at all. Say: **closeness decides the order of the doors; it turns it round.** And "what you do inside a door *can* move the score as much as changing doors": place .516 to .758 on B, order of examples .38, ties .13 at four labels and nothing at sixty. "More than any gap between doors in this lesson" (1.6) and "the biggest single number on the page" (7.1) go: rule against plain words on A is .28, on B plain words lead the rule by .26, and the finals may shift any of these.
3. **The rival "with no truth inside" has the truth inside.** One straight line on shelf (2, 1, 0) and kind (any, -1.5, -.5, -3) reproduces Tess's policy on all 432 notes. So .948 against .925 does not measure "the truth in the handed list". Both doors can say it; the rule door searches 96 sentences, the line a continuum with a pull to 0. Right reading: *what helps is to know which two answers matter; a short list on top of that adds little (.023, one world, no interval)*. Correct 1.2, the two tables of section 4 and the last reading of 5.2.
   The sentence on why Tess does not write down her policy is good enough with one addition, which the page has already: *asked for it, she says "anything electrical or broken", and that is right for five notes in six.*
4. **The tossed page was not learned.** I trained it on world 900: 600 steps, 216 tossed notes, the same share of lines. Asked with no labels it repeats .588 of the tossed answers on the printed notes; guessing gives about .52, and one such score is uncertain by about .07. So start the trial with **54 notes, printed four times as often**, and if that fails 27; at most two trials, then the page says it was not learned. Further: (a) printed notes are scored against the *tossed* answers, and the four or twenty labels are tossed too, otherwise the numbers mean nothing; (b) fresh notes then give .500 by construction, so the second half of line 5 for this page shows nothing: only the gain on printed notes can fail. Say so.
   The rule for the reader is almost exactly right. Write: *fresh items, truly absent from the record, catch answers learned by heart. They do not catch a record that taught the rule. How many labels you really used can only be known from the record.*
5. **Search.** Unequal lists with printed lengths are fair, since each door pays for its own search in labels. Two repairs. Section 6 still says that the rule is chosen by leaving one label out; the program takes the best score on the labels, which is right for a fixed list of sentences. Write that. And "nearest to the believed rule" can itself tie: the program then takes the first in the list again. Average over the equally near ones, or draw one; my .851 did the first, the record's .846 did the second. The tie rule itself is sound, because it was named for a reason and the other two are printed.
6. **Two spreads: settled**, with the new numbers from change 1. Section 5.6 is what I asked for.
7. **Success lines.**
   - 1: naming the rule door is honest, because it runs on the phrase machine like its rival. Print the prompt door's score beside it with "other model, 100 notes". Lines 1 and 3 need no training: score them on 40 splits of the notes as well, since three worlds give an interval of more than four standard errors to each side.
   - 2: "level with" needs a margin: the interval of the difference lies above -.05. An interval that holds 0 is "not settled".
   - 5: see change 4; with two worlds print the scores, no interval.
   - 8: split it. (a) Mean range over four orders within a draw against the range of the four draw means. (b) The range against the gap between doors is only described, not tested: a largest value of many noisy scores is always big. Print beside it what 100 notes alone would give (about .05 for one score).
   - 9: name the two places beforehand (last word, tool's word); best against worst of four is chosen after the fact.

### Table images

Acceptable for the *start* of stage 2, not for its end. Every number that is quoted from a table is checked on the page image before the page is submitted; what is not checked is left out. In the last review a shifted column in extracted text turned a sentence round. Numbers from running text need only the text.

### Plan and limit

The GPT-2 line was planned at 3.1 minutes; with 49 prompts of 100 notes the slow way needs over 9, and question B is named in the text but not in the table. The batched way (20 notes at a time, copies of the kept states) took 6.3 s for 100 notes and gives the same scores. The text also names eight contaminated machines, the table four.

| Part | Minutes |
|---|---|
| used so far | 14.7 |
| 3 clean machines | 2.1 |
| rule page for worlds 1 and 2; tossed page: two trials on 900, then worlds 1 and 2 | 4.2 |
| search on world 900 | 1.2 |
| finals of the phrase machine | 3.6 |
| contamination scores, wording of the note | .5 |
| GPT-2, batched: question A with 4 and 20 examples, 4 draws, 4 orders; second wording 2 draws, 4 orders; question B 2 draws, 4 orders; line on its states | 5.3 |
| **Together** | **31.6** |

**Limit: 33 processor minutes including the 14.7 used** (28 before). Cuts by time alone, before any final score: (1) 60 labels for the whole machine; (2) question B for GPT-2; (3) the second wording; (4) the third world last, since it carries the intervals. The stop-and-ask mark is 27. My table of the rule page (5.5) is one world and one machine; stage 2 replaces it.

Limits of this look: world 900 only, 60 notes for the clean prompts, one tossed machine. No command was refused.

---

# Second rework (26 December 2026), applied before stage 2

| The reviewer's change | What was done |
| --- | --- |
| 1, the carried states | `gpt2door.py` rewritten: the prompt is read once, **every batch gets its own copy** of the kept states (`copy.deepcopy` then `batch_repeat_interleave`), notes are right-padded and each is read at its own last position, and `test_notes_kept_apart` is shipped with it. Measured: a note alone against the same note last 1.5e-05; a batch of twenty against one batch 0.0. The six prompts were rerun (`p6_gpt2fix.py`): no examples **.5167, every note answered repair** — the reviewer's .517 (1.00) exactly. The **wording result is withdrawn** in 1.6, 5.3, 5.6, 7.4 and the rework log. Our corrected scores with examples (.550 / .7167 / .6167 and .5667 / .6667 / .5167, mean .606) **do not match** the reviewer's (.700 / .900 / .517 and .767 / .850 / .650, mean .73); the disagreement is recorded in 5.3 and stage 2 settles it on fixed draws, fixed orders and 100 notes. The order spread stands at .167 in our run and .383 in theirs, not .22 |
| 2, the centre too strong | Closeness now **turns the order of the doors round** rather than moving them all, with the four numbers from A to B (rule .948→.481, line on the two answers .925→.492, line on the description .864→.721, plain words .666→**.743**). "What you do inside a door *can* move the score as much as changing doors", with place .242, order .167 to .383, ties .133. "More than any gap between doors" (1.6) and "the biggest single number on the page" (7.1) are gone. Success line 1 keeps the rule door and prints the prompt door beside it as "other model, 100 notes", never differenced against it |
| 3, the rival has the truth | Corrected in 1.2, both tables of section 4 and the last reading of 5.2: one line on shelf (2, 1, 0) and kind (any, −1.5, −.5, −3) reproduces Tess's policy on all 432 notes, so **what helps is knowing which two answers matter**; the short list of sentences adds .023, one world, no interval. Tess's own words, "anything electrical or broken", right for five notes in six, are now in the sentence that excuses her |
| 4, the tossed page | Section 5.5 carries the reviewer's .588 against about .52 for guessing, ±.07, and therefore "not learned at the first try". The plan starts at **54 notes printed four times as often**, then 27, at most two trials. Printed notes are scored against the tossed answers with the labels tossed too; the fresh half is .500 by construction and reported as showing nothing. The reader's rule is now the reviewer's wording |
| 5, the search | Section 6 rule 3 says what the program does: penalty and place by leaving one label out, **the rule by its plain score on the labels**, because the candidates are a fixed list of sentences. Rule 4 adds that nearest-to-believed can itself tie, and that the program averages the judge scores of the equally near rules rather than letting a list's order decide again |
| success lines | 1 and 3 scored over three worlds **and** 40 splits; 2 given the margin (interval above −.05); 5 printed as four scores over two worlds with no interval, with the .500-by-construction half named; 8 split into **8a** (within-draw against between-draw, tested) and **8b** (the range beside the door gap, described only, with what 100 notes alone give, about .05); 9 names its two places beforehand, the last word and the tool's word |
| plan | Rebuilt to the reviewer's table: 33 minutes, **16.6 spent**, plan 16.9, so **cut 1 (the 60-label column for the whole machine) is applied at the start**, giving 16.3 and a total of 32.9. GPT-2 batched (3.5 s for 60 notes, 8.0 s for 100 measured here). Six machines, not eight: three clean, two rule-following and two tossed over worlds 1 and 2, plus the world-900 trials; the text and the table now agree. Cut order: (1) applied; (2) question B for GPT-2; (3) the second wording; (4) the third world **last**. Stop and ask at **27** |
| table images | Section 17 keeps the plain note that no table was checked against a page image. **Before the lesson is handed over, every number quoted from a table in a paper is checked on a page image or left out**; numbers from running text need only the text. This is a stage-2 gate, recorded here so it cannot be forgotten |

Still open, and named rather than hidden: our clean prompt-door numbers disagree
with the reviewer's; the tossed page has been trained once and not learned; the
added part and the whole machine are unrun under the corrected settings; the
contamination table of 5.5 is the reviewer's one world and one machine and stage
2 replaces it. No command was refused.

---

# Stage 2 log (26 December 2026)

Written as the work runs, so that every cut is on the record before any final
score is seen.

## Timing, before anything else

`run_finals.py time` on world 1, with the shipped programme on the busy
machine: **41.3 processor seconds** for one machine of 600 steps. That is the
design reviewer's 42, not my 20. The plan's costs stand.

## Budget, counted after every call

| Call | Processor seconds |
| --- | --- |
| carried in from stage 1 and the two reworks | 994.6 |
| `run_finals.py time` (world 1 trained and saved) | 41.3 |
| `run_finals.py train` for worlds 900, 2 and 3 | 120.1 |
| **so far** | **1,156.0 s = 19.3 minutes of 33** |

## Cuts applied, by time alone

The plan was 16.9 minutes against 16.4 left, and world 900 had to be trained as
well, so the written cut order is applied from the top:

1. **the 60-label column for the whole machine** — applied before the first run,
   as the second rework said;
2. **question B for the prompt door (GPT-2)** — applied now, saving about .8;
3. **the second wording for the prompt door** — applied now, saving about .8.
   This also means the disagreement between my corrected prompt numbers and the
   reviewer's is **not** settled in this lesson: the page prints both sets and
   says it is unsettled.

The third final world is kept, because it carries the intervals, and it is the
last thing to go. The page names every cut.

## What is built so far

- `public/learn-code/fm-fewshot/`: `tool_library.py`, `doors.py`,
  `prompt_door.py` (with the kept-states test), `exact_facts.py`,
  `run_finals.py`, `make_results.py`, `README.md`, `data-provenance.md`.
- `runs/`: clean machines for worlds 900, 1, 2 and 3, each saved under a name
  holding every setting.

## The settings search, and why it had a second round

`run_finals.py search` on world 900, three draws at 20 labels, question A, every
score along both lists saved in `runs/settings.json`. **Round one's winners both
sat at an edge**: the added part wanted the lowest rate (.003), the fewest steps
(60) and the highest rank (4); the whole machine wanted the lowest rate (.0001)
and the fewest steps (60). The rule says widen for every arm before the finals,
so `search2` extended both lists downwards (`runs/settings_round2.json`):

| | round one best | round two best | interior now? |
| --- | --- | --- | --- |
| added part | .003, 60 steps, rank 4 → .8519 | **.001, 60 steps, rank 4 → .8796** | yes: rate interior in {.0003 … .1}, steps interior in {20 … 240}, rank interior in {1 … 8} |
| whole machine | .0001, 60 steps → .9182 | **.0001, 60 steps → .9182** | yes: rate interior in {.00003 … .003}, steps interior in {20 … 240} |

The widening mattered: the added part gained .028 outside its first list. Both
winners are now interior in every dial, and the settings were frozen before any
final world was opened. **The chosen rank is 4, not 2**, so the added part holds
4 × 4 × (32 + 128) = **2,560** numbers, and every count on the page follows the
search rather than the design's first guess.

## World 1 of the finals (the first final world, 165.6 processor seconds)

40 draws for everything untrained, 8 for the two trained doors; judge set 216.

| cell | floor | believed rule | best rule | rule: first / any / **believed** | ties | line: last word / tool's word / searched | plain words | the two answers | untrained | nearest on the description | added part | whole machine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| A, 4 labels | .500 | .833 | 1.000 | .741 / .779 / **.841** | 14.9 | .696 / .573 / .670 | .541 | .698 | .502 | .598 | .542 | .555 |
| A, 20 | .500 | .833 | 1.000 | .946 / .973 / .950 | 1.8 | .862 / .663 / .863 | .678 | .908 | .640 | .654 | .727 | .734 |
| A, 60 | .500 | .833 | 1.000 | 1.000 / 1.000 / 1.000 | 1.0 | .945 / .720 / .946 | .833 | .975 | .775 | .645 | — | — |
| C, 20 | .625 | .736 | .819 | .778 / .772 / .778 | 2.4 | .685 / .646 / .697 | .695 | .746 | .623 | .670 | .696 | .711 |
| B, 20 | .514 | .505 | .532 | .490 / .488 / .488 | 3.5 | .513 / **.726** / .638 | **.755** | .495 | .511 | .769 | .547 | .576 |
| B, 60 | .514 | .505 | .532 | .484 / .481 / .483 | 2.2 | .575 / **.951** / .950 | .956 | .495 | .528 | .955 | — | — |

What one world already says, and what it costs:

- **The tie result holds and is sharper than the pilot.** At four labels,
  first-in-the-list .741, a tied rule at random .779, nearest-to-believed
  **.841**, against .833 for the believed rule used alone — so only the
  deliberate tie rule beats writing the rule and stopping.
- **The place is the biggest dial inside any door.** Question B at 20 labels:
  .513 read at the fault, **.726** read at the tool; at 60 labels .575 against
  **.951**. The search over four places picked the tool's word in 24 of 40 draws
  at 20 labels and 38 of 40 at 60, and the search itself costs: .638 against the
  .726 of the right fixed place.
- **Closeness turns the order round, as the second review required.** A at 20:
  rule .946, line .863, words .678. B at 20: rule .488 (below the .514 floor),
  words .755. C sits between: rule .778, words .695.
- **Success line 4 fails.** The whole machine is slightly *ahead* of the added
  part in all four cells (.555/.542, .734/.727, .576/.547, .711/.696). As the
  line's own "what else could come out" says, the decision table's last row
  changes: at these label counts neither trained door is worth its cost, and
  neither leads the other.

## Stopped at the agreed line, and what it costs to finish

One world of finals cost **165.6 processor seconds**, not the 1.2 minutes the
plan assumed: the fairness rules are what cost it (40 draws × three questions ×
four places × nine penalties of leave-one-out). **Total used: 25.3 of 33
minutes.** Two more worlds of finals, the answer pages, the leak scores and the
prompt door would need about 13 more, which is 38.5 in all. The written cut
order cannot close a gap that size, so the work stops here and asks, as the plan
said it would at 27.

The background loop was stopped after world 1 wrote its file, so no cell was
left half-measured and nothing was dropped after a score was seen.

## The measurement pass is complete (option A, three worlds)

Budget: **36.6 of the 39 processor minutes.** Finals on worlds 1, 2, 3 (165.6 +
134.0 + 129.7 s); four answer-page machines; leak scores on worlds 900, 1 and 2;
the wording check; the prompt door on 100 judge notes.

### Every success line against the three worlds

| # | Claim | Result |
| --- | --- | --- |
| 1 | A at 20: the rule door leads plain words | **shown.** .954 against .673; paired differences +.272, +.281, +.289 |
| 2 | B: plain words level with or ahead of the best-read description, both far ahead of the rule door | **split.** At 60 labels shown (+.0055, tight, and both lead the rule door by .48). At **20 labels not settled by the stated rule**: the difference is +.004 with a 95% interval of [−.050, +.059], whose lower end sits exactly on the −.05 margin. The page says "not settled at twenty labels, shown at sixty" |
| 3 | at 4 labels the tie rule decides | **shown.** Nearest-to-believed beats first-of-the-tied by +.113 (interval excludes 0) and first-of-the-tied falls below the believed rule alone by −.107. Nearest-to-believed (.840) only just beats writing the rule and stopping (.833) |
| 4 | the whole machine never leads the added part | **FAILS, on all three worlds and in every cell**: A at 4 .585 against .578, A at 20 .760 against .740, B at 20 .548 against .508, C at 20 .713 against .650. The decision table's last row becomes "at these label counts neither trained door earns its cost, and neither leads the other" |
| 5 | the two leaks differ | **shown, and more sharply than asked.** Rule-following page (worlds 1, 2): asked with no labels .931/.915 and .963/.970 printed/fresh against .444/.440 and .505/.510 clean — the gains on fresh notes are within .011 and .002 of the gains on printed ones, and the same holds for the line and the added part. Tossed page (world 900, 54 notes printed four times as often, **learned at the first widened trial**): .852 printed against .560 clean, a gain of +.292, while fresh notes fall to **.370**, below chance. So a by-heart leak does not merely fail to carry to fresh items: it harms them |
| 6 | an untrained description is behind the trained one at 20 labels on A | **shown.** .838 against .632; differences +.223, +.131, +.262 |
| 7 | choosing the door by the labels picks one within .05 of the best | to be computed from the saved draws while the page is written; no new run needed |
| 8a | within-draw spread of orders at least as large as between-draw | **shown.** Mean within-draw range .133 (.06, .23, .07, .17) against .043 between the four draw means |
| 8b | that range beside the gap between doors (described only) | within-draw .133 and up to .23, against .28 between the rule door and plain words on A at 20 labels. Printed side by side, with the note that 100 notes give about .05 for one score |
| 9 | the place changes B at 20 by more than .15 between the two named places | **shown.** .511 at the fault's word against .739 at the tool's: +.227, interval [.192, .262] |

### The prompt door (GPT-2 small, 100 judge notes, the fixed program)

Test before any score: a note alone against the same note last, **0.0**.

| | mean | three orders, per draw | within-draw range |
| --- | --- | --- | --- |
| no examples | .530 | — (every note answered *repair*) | — |
| A, 20 examples, 4 draws | .649 | .59/.65/.63 · .56/.79/.65 · .69/.62/.68 · .60/.75/.58 | .06, .23, .07, .17 |
| A, 4 examples, 2 draws | .523 | .59/.53/.48 · .53/.48/.53 | .11, .05 |
| B, 20 examples, 2 draws | .497 | .51/.46/.50 · .51/.49/.51 | .05, .02 |
| A, 20, **second wording**, 2 draws | .617 | .62/.74/.58 · .53/.62/.61 | .16, .09 |

Three readings. **Four examples are worse than none** (.523 against .530), and
at four the model usually answers one word for everything. **Question B is at
chance** (.497), so closeness turns the order round for the prompt door too.
And the two wordings differ by **.032** (.649 against .617) while the orders
inside a single draw swing .133 on average and .23 at most: **wording matters
less than order here** — the opposite of the claim withdrawn after the bug, and
now measured on fixed draws.

### Two deviations from the written plan, disclosed

1. **The tossed page's line and added-part rows were fitted on the true labels,
   not tossed ones**, which the plan required. Those two rows therefore measure
   something else and are not used; the `ask` arm, which carries the whole
   finding and uses no labels, is unaffected.
2. **The line on GPT-2's own states was stopped and is not reported.** A
   leave-one-out ridge on its 768 columns costs about a hundred times one on the
   phrase machine's 32, which the plan had not counted; it would have passed the
   39-minute limit. Not run, not estimated, and named on the page.

The wording of a note changed nothing: all three wordings give 1.000 agreement
with the machine's own answers at 600 steps. The page says that plainly.
