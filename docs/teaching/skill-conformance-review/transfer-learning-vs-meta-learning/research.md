# Transfer Learning vs. Meta-Learning: research and design (stage 1)

Row M5. Id `transfer-learning-vs-meta-learning`. 26 December 2026. Nothing is built. Pilot programs and raw outputs are in the session's `scratchpad/transfer-meta/`.

## 0. Budget and limits of the pilots, read first

| Runs | Processor time |
| --- | --- |
| pilot1, pilot2 (worlds 901, 902, 904): seven runs that ended by themselves | 5.5 minutes, by their own clocks |
| `far.py` (world 903, two runs) and `signs.py` (glyph world 400): **stopped by the 590-second limit** before the end | not printed. My estimate is about 9 minutes together. By the wall clock they cannot have used more than about 21 |

- So the lesson has used about **14 of 25 minutes by estimate, and at worst about 26**. The clocks do not prove that the guide was kept. The last run (16 seconds, the missing control) was started on the estimate. No more runs until the allowance for stage 2 is settled (section 16).
- Every pilot number is from **one world** and 300 validation clients (100 for the far clients). It gives a direction, not a result. No test client was opened.
- Settings were not searched evenly. Learning rate .003 had decay 0, .3, 3 (3,000 steps); rate .01 had 1, 3, 10 (1,500 steps); different worlds. The control "same marks" has one setting.
- The number of past clients was never varied. Nothing is claimed about it yet.
- Peak memory of one real run: 86 MB.
- The world was first told as a cook and guests; another lesson has a cook. Only the story changed, not one number.

## 1. The question and its answer

**Question.** You have data from many past tasks, and new tasks will arrive with a few examples each. Should you train one good model and adapt it, or train for adapting itself? What decides?

**Answer in plain words.**

1. Ask first whether **one model could be right for all past tasks**. If they agree, train one model. Practising adaptation then gains little or nothing, and with one or two examples the one model can be used as it is.
2. If past tasks **contradict each other**, one shared answer is their average. The average can be an answer to nobody's task, and a network trained towards it is never asked to learn what the tasks differ in. More steps do not repair that.
3. That is an argument against *one shared answer*, not against transfer. **Give each past task its own small last layer** over a shared body, and ordinary pretraining holds the contradictions as well. A classifier with a column for every class already does this. It is one reason to expect ordinary classifiers to be strong rivals.
4. Training for adapting then has a smaller, real job: a body and a rule tuned to work from few examples. In the pilot it still led when tasks contradicted. The control points at one cause: it is scored on examples the rule has not seen.
5. **Neither plan saves a new task that needs something no past task asked for.**
6. **A simple rival can win.** A ready description plus "what past tasks usually look like", with no network, beat the practised model's own rule at 1 and 3 examples in both contradicting pilot worlds. At 5 it drew in one (.338 against .342) and lost in the other (.371 against .274). From 10 on it lost.

## 2. Taught there, reminded here, new here

| Idea | Taught in | Here |
| --- | --- | --- |
| Frozen body, new last layer, full fine-tuning, negative transfer | Transfer Learning & Fine-Tuning: Reuse, Adapt, and Verify | one reminder and link |
| Family of tasks, two levels of learning, the dial | Meta-Learning Problem Formulation | reminder |
| N, K, support and query | Few-Shot Learning & N-Way K-Shot Setup | reminder |
| Practice cards against a classifier; Chen's and Tian's results in short | Episodic Training | its result is the start of section 7; experiment not repeated |
| Learned start, joint training heads for the average curve | MAML; Reptile | one sentence and link |
| Pull towards a usual value, as belief plus noise | Bayesian Inference & Conjugate Priors; Regularization (L1, L2, Elastic Net, Dropout) | used, with one hand case |
| Tasks that exclude one another as a cure for memorising; overfitting to tasks | Meta-Overfitting & When Meta-Learning Helps (planned) | named once. Here contradiction is a reason why *one model* fails, not a cure |
| Protocol for shifted tasks | Meta-Learning Evaluation, Task Shift & Adaptation Baselines (planned) | one row on the far client |
| **New** | | both plans in one table; average of contradicting tasks; one direction against several; a page per past task; same marks against other marks; cost and break-even; decision path |

## 3. The story

World: **a house painter who mixes colours from eight pigment tubs.** A client marks a few test patches; the painter must then foresee how the client will like any other mix. What counts is hidden: warmth (up to a point), distance from a middle brightness, and two pigments that must go together. The *eye* turns eight amounts into such qualities (the body). A client's *likes* say how much each quality counts, for or against (the last layer).

| Section | What happens | Why the reader needs it now |
| --- | --- | --- |
| 1. A colour nobody asked for | Half the past clients love warm colours, half hate them. One model of "the client" forecasts 0 for every warmth: beige. It is the best single answer and suits no one. The answer in brief, with the simple rival named | shows that a good fit to all past data can be useless |
| 2. Two plans, one table | What is optimised, what is stored, what happens on the new client's day. Plan 1: one model, then adapt. Plan 2: practise meeting clients: 10 marks to adapt, 10 others to be scored | the choice must be concrete before it is judged |
| 3. By hand | Two clients, likes +1 and -1, then 1.1 and .9; a new client marks one patch | the turn appears with four numbers |
| 4. What the average hides from the eye | One shared answer asks the eye for one mix of qualities. Clients who differ ask for several | from a wrong forecast to a body that never learned |
| 5. The experiment | From full agreement to none; all rivals; K from 0 to 50 | does it happen in a trained network? |
| 6. Was it transfer that failed? | Keep everything, but give each past client a page. Then: practise scored on the same marks | separates "one shared answer" from "did not practise" |
| 7. Classifiers have pages already | Start from Episodic Training: the card led a bare classifier and trailed a tuned one. Then the papers that brought the forgotten baseline back | links the painter to published comparisons |
| 8. A client from outside | Someone who cares about something no past client was marked on | the limit of both plans |
| 9. What it costs, and how to choose | Break-even count, decision path, closing table | the reader leaves with a procedure |

Bridge from 6 to 7: "A page for each client sounds like a special trick. Every classifier does it: each class has its own column."

## 4. Derivations and exact cases

Client i has likes w_i; a mark is y = w_i · f(x) + noise. The qualities f(x) have mean 0, variance 1 and no correlation. In the world, w_i = sqrt(a) m + sqrt((1 - a)/3) e_i, with |m| = 1 and e_i three independent standard normal numbers. So **a** is the share of taste that all clients have in common, and the variance of taste is 1 on average over clients.

- **One model as it is.** The best single forecast is the average client, sqrt(a) m · f(x). Its mean squared error is the mean of |w_i - sqrt(a) m|², which is **1 - a**. Conditions: squared error, new clients from the same family, uncorrelated qualities of variance 1. Saying "no liking either way" leaves 1.
- **What the body is asked for.** One shared answer asks for the single function m · f(x), whatever a is, as long as a > 0. At a = 0 it asks for nothing. Heads that differ ask for as many directions as the likes of the past clients span, here three. This says what the training *asks for*; it does not prove what a network learns by chance.
- **One shared like, three patches of warmth -1, .5, 2.** Likes 1 and -1: best shared like 0, everything left (1.0). Likes 1.1 and .9: shared like 1, .01 left.
- **One mark.** Past average mu, spread s of the likes, noise spread .5, warmth x = 2, mark 1.6. Pull strength .25/s². New like = mu + x (y - mu x) / (x² + pull).
  - Contradicting clients: mu = 0, s = 1, pull .25, like **.753**: the mark is trusted.
  - Agreeing clients: mu = 1, s = .1, pull 25, like **.972**: the mark hardly counts.
  - This is the exact posterior mean for normal likes and normal noise.
- **How fast likes are learned if the quality is known** (one normal quality, noise .3; simulated mean over 400,000 draws). Error after 0, 1, 3, 10 marks: a = 0: 1, .300, .063, .011; a = .5: .5, .195, .055, .011; a = .9: .1, .064, .033, .010. After ten marks, agreement of the past hardly matters any more.
- **Break-even.** Training costs C1 and C2, cost per new task c1 > c2, C2 > C1: plan 2 is cheaper after (C2 - C1)/(c1 - c2) new tasks, if both are good enough.

## 5. Pilots

Score: squared error of the forecast liking, noise excluded. Near 1 = say nothing. Two ways to use every body on the day:
**own rule** = the stored last layer, pulled by the marks, one pull per K chosen on validation clients (the same clients are scored here, which favours it slightly);
**learned habit** = average and full spread of the past clients' last layers, fitted by expectation-maximisation on the past marks, then the exact normal answer. It is the same for all bodies and needs no validation clients.

**A. No agreement (a = 0), world 902, 200 past clients with 20 marks, 1,500 steps, rate .01, best decay shown.**

| | K = 0 | 1 | 3 | 5 | 10 | 20 | 50 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| amounts, marks alone | .953 | .950 | .935 | .923 | .907 | .871 | .816 |
| 45 amounts and products, marks alone | .953 | .949 | .939 | .926 | .877 | .760 | .417 |
| 45 amounts and products, learned habit | .957 | .754 | .499 | .338 | .232 | .183 | .148 |
| untrained body, learned habit | .960 | .917 | .870 | .844 | .853 | .847 | .768 |
| one model, own rule (decay 3) | .968 | .968 | .968 | .968 | .968 | .968 | .949 |
| one model, learned habit (decay 3) | .994 | .993 | .986 | .981 | .977 | .962 | .941 |
| page per client, own rule (decay 3) | .955 | .951 | .808 | .511 | .230 | .128 | .077 |
| page per client, learned habit (decay 3) | .957 | .705 | .394 | .212 | .116 | .077 | .061 |
| practise, own rule (decay 1) | .971 | .971 | .693 | .342 | .104 | .046 | .024 |
| practise, learned habit (decay 1) | .956 | .683 | .369 | .189 | .078 | .037 | .022 |
| true qualities, learned habit (floor) | .956 | .681 | .345 | .159 | .060 | .021 | .007 |

World 901 (rate .003, 3,000 steps, decay 3) gives the same order: at K = 5 with the learned habit, products .371, one model .990, page .211, practise .169.

**B. The turn.** Learned habit, K = 5; in brackets the one model as it is, K = 0, own rule.

| Share in common | one model | page | practise | products |
| --- | --- | --- | --- | --- |
| 0 (world 902) | .981 (.968) | .212 | .189 | .338 |
| .5 (902) | .332 (.502) | .164 | .142 | .307 |
| .9 (901) | .107 (.124) | .093 | .068 | .143 |
| 1 (902) | .009 (.008) | .026 | .007 | .153 |

- The one model as it is follows 1 - a, plus what the network missed: .968, .502, .124, .008.
- At a = 1 one model and practising are level; the page plan is worse, because it splits one answer over 200 pages.
- **Practising never clearly lost with the learned habit.** The order between the two plans does not turn round. What turns is whether practising is *worth anything*. The page must say it that way.
- Its **own** rule does lose. It was practised with 10 marks. At a = .9 and K = 0 it has .484 against .124 for the one model (K = 1: .266 against .124); at a = .5 it has 1.278 at K = 0. A rule practised at one K is not safe at another.

**C. Two controls, world 904, a = 0, one setting (rate .01, decay 1), learned habit.**

| | K = 3 | 5 | 10 | 50 |
| --- | --- | --- | --- | --- |
| page per client | .381 | .200 | .112 | .061 |
| practise, scored on the **same** marks it adapted to | .408 | .235 | .159 | .099 |
| practise, scored on **other** marks | .345 | .160 | .069 | .018 |

Adapting inside training did not help by itself here; it did worse than pages. Being scored on other marks did. The "same" arm also adapts with 20 marks instead of 10, so it changes two things. The final adds an arm with 10 marks scored on those 10.

**D. Far clients, world 903, 1,500 steps, rate .01, decay 3** (run stopped early; the last rows are missing). Half of the taste comes from a quality no past client was marked on.

| a = 0, own rule | K = 10 | 30 | 100 |
| --- | --- | --- | --- |
| page / practise | .813 / .761 | .624 / .572 | .566 / .522 |
| products, marks alone | .974 | .922 | .857 |

Everyone stays above .5, the part no one learned. When **all** of the taste is new, all are at or above "say nothing", and the learned habit is harmful at 3 marks (2.1 to 2.4 for the trained bodies that hold differences): it is sure of the wrong thing. Fine-tuning all weights did not rescue this at the steps tried (1.05 or worse with 100 marks at one half). Inside the family it helps the one model only with many marks: a = 0, 100 marks, .282 against .940 for its last layer; training from nothing has .322.

**E. The saved classifiers of Episodic Training** (glyph world 400, *validation* signs, 200 dealt exams; the run stopped before 20-way 5-shot was complete). 20-way 1-shot: class average .659 on the classifier's features, .639 on the learned linear map; best of eight ridge layers .651 and .631. 5-way 5-shot: .960 against .962 for ridge. So a fitted last layer is not better than the class average here, and the linear map is two points behind. One world. Proposal: do not run a final; use the published numbers of Episodic Training.

## 6. Experiment plan, fixed beforehand

Settings worlds 901 to 904, validation clients. Final worlds **920 to 929**, 300 test clients each, opened once. Same clients, marks and patches for all arms. 95% t intervals of paired differences over ten worlds; all ten shown; an interval holding 0 is "not settled".

| Part | Arms | Said beforehand | What else could come out |
| --- | --- | --- | --- |
| F1 the turn: a = 0, .5, .9, 1; K = 0, 1, 3, 5, 10, 20, 50 | one model; page; practise; products; marks alone; untrained; true qualities. Own rule and learned habit | At K = 5, learned habit: one model minus practise above .30 at a = 0, and within .02 of 0 at a = 1 | they differ at a = 1: then "agreement makes them equal" goes |
| F2 was it transfer? a = 0 | page against practise | page closes at least 80% of the gap between one model and practise at K = 5 (pilot: 97%) | page fails: then practising is the reason, and answer 3 is rewritten |
| F3 why practise leads page | 10 marks scored on the same 10; on 10 others; on all 20 | "others" better than both, whole interval | no difference: no cause is given |
| F4 the simple rival | products with learned habit against practise with its own rule | rival ahead at K = 1 and 3, behind at 10; at 5 the pilots disagree, nothing is promised | printed whichever way |
| F5 far client, a = 0, half new | as F1, own rule; all-weights fine-tuning for all three bodies | all above .5 | a plan learns the new quality at 100 marks |
| F6 number of past clients: 20, 50, 200 | one model, page, practise, products, a = 0 | nothing: never piloted | – |

**Search.** Equal for the three plans: rates .003, .01, .03 and decays .3, 1, 3, 10, on world 902 at a = 0 and at a = .9; the best three of each plan again on 901 and 904; an edge that wins is widened. Criterion: mean over K = 1, 3, 5, 10 with the learned habit. Steps 1,500; the best setting once at 4,500 for every plan, so that no plan is judged while still improving.

**Cost, measured now:** three trainings with both scorings took 16 seconds on a quieter machine and about twice that under load. Search 6 to 10 minutes; F1 to F4 10 to 14; F5 and F6 4 to 6: **20 to 30 minutes**. Lean version, 12 minutes: a = 0, .9, 1, eight worlds, no F6, search with two rates and three decays.

## 7. Published comparisons, with conditions

| Source | What it adds | Conditions to print |
| --- | --- | --- |
| Chen et al. 2019 | The plain baseline had been reported at 41.08 / 51.04 (1 / 5 examples, mini-ImageNet, four-layer net). With augmentation they get 42.11 / 62.53, and 48.24 / 66.43 with a cosine layer; matching networks 48.14 / 63.48, prototypes 44.42 / 64.24, MAML 46.47 / 62.71. From mini-ImageNet to birds, 5 examples, ResNet-18: baseline 65.57, prototypes 62.02, MAML 51.34. Letting the methods adapt further on the new classes closes much of that | first-order MAML; the baseline trained for more steps (Episodic Training says so already) |
| Tian et al. 2020 | One classifier over all past classes, frozen, logistic regression on the day: 62.02 / 79.64 (MetaOptNet 62.64 / 78.63) | ResNet-12; the simple form, without distillation |
| Dhillon et al. 2020 | Fine-tuning 57.73 / 78.17; starting layer alone 56.17 / 73.31; using the unlabelled queries as well 65.73 / 78.40 | WRN-28-10, trained on the training classes only. The third uses more information. For one 1-shot card: 20.8 s against .07 s for prototypes |
| Triantafillou et al. 2020 | Average rank over ten datasets, trained on ImageNet only: fine-tuning 2.9, prototypes 2.65, first-order Proto-MAML 1.85. Traffic signs, never trained on: fine-tuning 66.79 against 48.83; MSCOCO 34.86 against 43.74 | varied numbers of classes and examples. Fine-tuning gains faster with more examples |
| Dumoulin et al. 2021 | Large pretrained networks lead on average on Meta-Dataset even when trained on ImageNet only; in smaller networks, special methods still lead there | size, resolution and data change together |
| Wang, Zhao, Li 2021 | A last layer per past task: 77.72% in 3.7 GPU hours against 78.63% in 85.6 for MetaOptNet (5-way 5-shot mini-ImageNet). Over 8 settings better in 4, level in 2, worse in 2 | the closest published relative of "a page per client" |
| Miranda et al. 2022 | Little variety in the past tasks: MAML and transfer level. More variety: the gap grows, in their made-up tasks **in favour of the classifier** | classification, where every class has its own column. Not a contradiction to our turn, but it forbids "variety favours meta-learning" |
| Collins et al. 2020 | In linear regression MAML gains clearly only when tasks differ in hardness and the hard ones lie close together, far from the easy ones | a stated model; shows that "tasks differ" alone is too coarse |

The page never writes "transfer beats meta-learning" or the reverse. It says which baseline was missing and what changed when it was added.

## 8. Drawings

1. Warm-lovers, warm-haters and the flat line between them; beside it, clients who agree.
2. The two plans as two strips: past, stored, the new client's day.
3. One arrow against several: which directions of the eye the past asks for.
4. Main figure: error against K, one panel per share in common, "say nothing" and the floor drawn in, labels on the lines.
5. Gap closed by the pages.
6. Decision path, with the measurement needed at each fork.

Black, charcoal, amber, and two further hues with labels; no green; text at least 12 px at 390 px width.

## 9. Labs, playing at once

- **Mix the clients.** Past likes drift from agreeing to opposed; the best shared line sinks to beige while each client's own line stays. Control: share in common. Exact formulas, no network.
- **The first patches.** A new client marks patches one by one; three forecasts move: average alone, marks alone, marks pulled towards the usual. Control: did past clients agree or not?
- **Which plan is cheaper?** Two cost lines and their crossing; controls: training cost, cost per new task.

Still picture under reduced motion.

## 10. Practice (not answered in the body)

1. *Three against one.* Likes 2, 2, 2, -2. Best shared like 1; three quarters of the taste left. A new client gives -1.5 to a patch of warmth 1, noise spread 1: pull 1/3, new like -.875.
2. *What was the eye asked for?* Past likes (1,0,0), (-1,0,0), (0,2,0). One model: only the second quality. Pages: the first two. Nobody: the third.
3. *Break-even.* 3 hours plus .5 per task against 60 plus .01: (57 / .49) = 116.3, so from the 117th task on.
4. *Read a report.* "Our meta-learner beats transfer by 9 points." Which four questions first? (Same body and augmentation; was the baseline searched; one shared answer or a column per task; what a ready description gets.)
5. *Bicycle saddles.* Riders want the saddle higher or lower than their leg length suggests. Which plan, and which check on the past data decides it before any network is trained? (Fit one model, then each rider's leftovers: if they repeat on held-out rides, riders differ.)
6. *Break the program.* Score practising on the same marks. What happens to the training error, and to new clients?
7. *Carry over.* A clinic in a new town measures something no earlier clinic did. What can be reused, what must be collected?

## 11. Decision path for the page

1. Score a ready description with a simple rule and what past tasks usually look like. Good enough? Stop.
2. Fit one model to all past tasks. On held-out examples of past tasks, does a small layer per task beat it clearly? No: keep the one model.
3. Yes: train a shared body with a layer per task (for classes: an ordinary classifier), learn the usual layer and its spread, adapt the layer.
4. Practise adaptation if the error with the K you will really have still matters, and compare at that K, equally searched. Also consider it if the cost per new task must be small.
5. Test on tasks that differ the way tomorrow's will. Something new asked for: collect examples of it; neither plan supplies them.

Steps 2 and 3 can be done before any choice of method. The path is our summary of these runs and papers, not a theorem.

## 12. Symbols

From the shared list: T_i, N_task, K, theta, phi_i, f(x). New here: **a**, the share of taste in common; **w_i**, a client's likes; **m**, the direction of the average client. No symbol for the pull: it is written out. Words: *page* = a last layer kept for one past task; *learned habit* = average and spread of the past last layers; *own rule*. Clash: *w* is "one question in the student" in S5b, in the other module only.

## 13. Prerequisites and links

**Prerequisites:** "Transfer Learning & Fine-Tuning: Reuse, Adapt, and Verify"; "Meta-Learning Problem Formulation"; "Few-Shot Learning & N-Way K-Shot Setup".
**Out:** Episodic Training; MAML (Model-Agnostic Meta-Learning); Reptile; Prototypical Networks; Meta-Learning Benchmarks; Bayesian Inference & Conjugate Priors; Regularization (L1, L2, Elastic Net, Dropout). When published: Meta-Overfitting & When Meta-Learning Helps; Meta-Learning Evaluation, Task Shift & Adaptation Baselines; ANIL (Almost No Inner Loop) & Meta-SGD.
**In (exist already):** Meta-Learning Problem Formulation, Few-Shot Learning, Meta-Learning Benchmarks, Reptile.

## 14. Claim ledger

| Claim | Source | How read |
| --- | --- | --- |
| Chen: setting, Tables 1 to 3, further adaptation | arXiv 1904.04232 | text copy (ar5iv), at its place |
| Dhillon: Table 1, 25 epochs, times | arXiv 1909.02729 | text copy; the three rows and the times read again on 26 December |
| Tian: Tables 1 and 4 | arXiv 2003.11539 | text copy, at its place |
| Triantafillou: ranks, traffic signs, MSCOCO, shots | arXiv 1903.03096 | text copy, at its place |
| Dumoulin: summary statements | arXiv 2104.02638 | text copy; no table is quoted |
| Wang: hours, accuracies, 8 settings | arXiv 2106.09017 | text copy, at its place |
| Miranda: little and much variety | arXiv 2208.01545 | text copy; the direction read again on 26 December |
| Collins: condition on hardness | arXiv 2010.14672 | text copy: statement read, proof not checked |
| Gao and Sener | arXiv 2010.12916 | abstract and introduction only: **not used** |
| Practising with a last layer solved in closed form is known (R2-D2, MetaOptNet) | only as rows in Dhillon's and Tian's tables | **both papers must be read in stage 2** before the page credits them |
| Card against classifier | Episodic Training, page and review | in the repository |
| 1 - a, hand cases, break-even | own | algebra; hand cases also by program |
| Slopes of "practise" | own | equal to finite differences to 8 digits, all six groups of weights. The "same marks" branch has **not** been checked this way |
| All pilot numbers | own | one world each, validation clients |

## 15. Neighbours

Meta-Learning Problem Formulation has a practice with a switch of +1 and -1; ours differs in question and numbers. LEO/CAVIA adapts a small code and has the last layer as one row. No design exists yet for ANIL, Meta-Overfitting, or Task Shift & Adaptation Baselines. The last will also want baselines on shifted tasks: here it stays at one far client.

## 16. Open questions

1. **Computing:** 20 to 30 more minutes for the full plan, or the lean 12? Used so far: 14 by estimate, 26 at worst.
2. The two plans do not change places; practising becomes *worthless*, not worse, when tasks agree. Accept that as the main result? The clear turn that exists is one model against a page per client: pages lose at a = 1 and win at a = 0.
3. The page per client is transfer learning in our wording. Agreed?
4. Leave out a final on the saved classifiers (5E)?
5. Are the house painter and the bicycle saddles free? "Shared bicycle" is Reptile's world; if too close, the practice becomes piano stools.

DESIGN READY

## Design review (26 December 2026, independent design reviewer for META)

**APPROVED WITH CHANGES.** The question, the world, the exact cases and the honest wording ("worthless, not worse") are right. Two things change the lesson: a layer for each past client loses at full agreement only because it shares nothing, and the **number of past clients** decides far more than the pilots could show. It must become a main result, not an extra. Smallest plan: about 16 minutes.

Own checks: `scratchpad/metareview/m5a.py`, logs `r5_*.log`. The author's world, network and habit; my own training of "shared layer plus correction" and of the "same ten marks" arm. New tuning worlds 905 to 907, validation clients, rate .01, 1,500 steps. About 6.5 processor minutes.

### What I recomputed
| Matter | Result |
|---|---|
| Best single answer leaves 1 − a | .9999, .499, .100, 0 for a = 0, .5, .9, 1: right |
| Hand cases .753, .972; practice 1 and 3 | right |
| Slopes of "same marks" (open in the ledger) | all six groups equal finite differences to 8 digits |

**The turn, learned habit, 5 marks** (worlds 905 / 906 / 907):

| Plan | a = 0 | a = 1 (905, 906) | a = .9 (907) |
|---|---|---|---|
| one model | .986 / 1.073 / .951 | .011 / .015 | .071 |
| own layer for each client | .226 / .220 / .216 | .044 / .053 | .079 |
| **shared layer plus a correction for each client** | .229 / .219 / .217 | **.011 / .015** | .067 |
| practise (better decay of 1 and 3) | .176 / .168 / .175 | .008 / .010 | .061 |
| ready products | .376 / .371 / .368 | .127 / .066 | .205 |

**Few past clients, a = 0, 5 and 10 marks** (best of the decays tried, chosen for each cell on the scored clients, so flattering to all):

| Past clients | shared plus correction, habit | practise, habit | products, best without the past |
|---|---|---|---|
| 20 (905 / 906 / 907), 5 marks | 1.07 / 1.06 / .95 | **.36 / .57 / .31** | – / 1.01 / .96 |
| same, 10 marks | .90 / .93 / .82 | **.23 / .40 / .19** | – / .93 / .89 |
| 50 (905 / 906 / 907), 5 marks | .30 / .30 / .30 | **.23 / .23 / .21** | – / 1.01 / .96 |
| 200, 5 marks | .23 / .22 | .18 / .17 | – |

With each plan's own rule the 20-client picture is the same (5 marks, worlds 906 and 907: transfer 1.28 and 1.33, practise .68 and .49).

### Changes
1. **Transfer's best form is a shared last layer plus a small correction for each past client.** It matches one model at a = 1 and separate layers at a = 0. So "pages lose at a = 1" goes, and with it the turn proposed in question 2. Keep the arm of separate layers only as a remark, or drop it.
2. **Main result, new wording.** With 200 past clients: "One answer for all fails when clients contradict each other. A shared body with a small layer for each client repairs nearly all of it (94% of the distance to practising, in each of my three worlds), and it costs nothing when they agree. Practising is a little better still when they contradict, and adds next to nothing when they agree."
3. **The number of past clients becomes section 6 and F2 of the plan.** With 20 past clients the transfer plan was no better than saying nothing at 5 marks; practising was far better. This is the opposite of what a reader expects ("practising needs many tasks"). Before it is printed: decay .3 to 10 for both plans; a stop chosen on other clients; and the learned habit with a pull on its spread. From 20 clients that spread is badly known: products with the habit reached 9.5, 6.7 and 5.3 at 10 marks, while the same products without the past stay below 1. If transfer catches up with these repairs, the page says that instead.
4. **Why does practising lead?** The control stands: scored on the same marks (20, or ten of them) it gave .22 to .28 at 5 marks, like the separate layers (.22); scored on other marks .16 to .18. In worlds 904 (the author's), 905 and 906. Keep one row with both arms, and add the arm "same ten" at 20 past clients, where the reason should show most. Wording: "being scored on marks the rule has not seen". How practising can go wrong belongs to M39; M4 owns dealing examples and queries. M13 does not need it.
5. **The case by hand is right, but do not let it explain too much.** I read off each trained body how much of the three directions of taste it holds. One model at a = 0: .03 to .37, less than an *untrained* body (.29 to .65) in all nine cases. The other plans: above .9. So "never asked" fits. But at a = 1 only one direction is asked for, and the one model holds two of three (.98, .95 to .97, and .10 to .23). Print it as: "the training asks for one mix; what else survives in the body is luck".
6. **Fairness.** Equal grid for one model, shared plus correction, practise: rates .003, .01, .03, decays .3, 1, 3, 10. At 4,500 steps (world 905) nothing turned: .981, .235, .176. Training on the few marks alone is there and stays. The counterpart of a shared linear map is products with the learned habit: say so. The rule "a ready description beats practise at 1 and 3 marks" holds only against practise's *own* rule, which was practised with 10 marks. With the same habit practise leads (.686 against .746 at one mark, .308 against .469 at three, world 905). Print both rows, and give practising one arm with the number of marks drawn from 1 to 10 at each step. If its own rule then holds at 1 and 3, the simple rival no longer wins there.
7. **Words.** "Transfer" = the past trains a model without adapting inside the training; "practising" = adaptation runs inside the training. Two forms of transfer: *one answer for all* (joint training in M13 and M14) and *a layer for each past task*. This agrees with M1's families and the published transfer lesson, which adapts one body to one new task. Do not call the second form a trick. "Page" is a poor word on a web page: use *own layer*.
8. **No final on Episodic Training's classifiers.** Link with its numbers and all of its conditions: twelve worlds, one example, the 20-way exam, 1,000 or 3,000 steps, bare or tuned. "The card led a bare classifier and trailed a tuned one" is true only of the 5-way card; the 60-way card led in every round, and at 3,000 steps the order depended on the exam. My advice: one sentence that the order changed with tuning, steps and exam, and the link.
9. **Which factors need runs.** Agreement, number of past clients, marks at hand: runs. Far client: one small table (half new, 10, 30, 100 marks, own rule), on networks already trained; no fine-tuning of all weights. Cost: algebra plus the published hours. Distance as a scale: M6, link.
10. **Papers to open before stage 2 ends.** R2-D2 and MetaOptNet: I read both through a page reader. Both solve the last layer in closed form inside the training and score on separate queries. R2-D2: 51.8 / 68.4 on miniImageNet, 5-way. MetaOptNet with ResNet-12: 62.64 / 78.63 (support vectors), 61.41 / 77.88 (ridge), practised with 15 examples also for smaller exams. Credit them for "practise with a solved last layer", and open the method sections yourself. Also open: Miranda et al. (the one that speaks against a simple rule) and Wang et al. at their tables. Dumoulin and Collins: one sentence each, or leave out.
11. **Published table.** Four rows at most: Chen, Tian, Wang, Triantafillou. Never compare across rows; network and training length stand beside each.

### Practice
5 is answered by step 2 of the decision path: ask instead what the riders' leftovers look like in both cases, with six numbers given. 6 is answered by section 5: replace it with "20 past riders or 2,000: what changes in your choice?". The others are fine.

### Decision path
Usable, since each fork names a measurement that can be made on past data. Changes: fork 2 "Does a small correction for each task beat the one answer on held-out examples of past tasks?"; new fork 3 "How many past tasks? Few: compare with practising, equally searched"; a last line "Unsure habit? Test it on tasks left out". Say which forks rest on our one world.

### Story: eight sections
(1) A colour nobody asked for. (2) Two plans, one table. (3) By hand: the average, and what it asks the body for. (4) The experiment, 200 past clients: one answer, shared plus correction, practise. (5) What practising adds: other marks. (6) Twenty past clients. (7) Classifiers already have a layer for each class, and what the papers found. (8) A client from outside, the bill, and how to choose.

### Borders
M1 the two loops; M2 exam words; M3 leakage; M4 cards against classifiers; M7 the data sets; M13 and M14 learned starts and joint training for the average curve; M39 memorising and exclusive tasks, one sentence here; M6 distance. M15: fitting only the last layer inside a network that starts well. All fine.

### Computing: the smallest plan (about 16 minutes from now)
| Part | Minutes |
|---|---|
| Search: three plans, two worlds (901, 902), a = 0 with 200 clients; two plans with 20 clients | 5 |
| Eight final worlds 920 to 927: a = 0, .9, 1 with 200 clients (three plans), a = 0 with 20 and 50 clients (two plans), the two "same" arms, practise with mixed marks, simple rivals, far client | 10 |
| Three times the steps, one world | .7 |

Measured on my runs: a training 2 to 3 s, its scoring 1 to 1.5 s, both up to twice that on a busy machine. a = .5 and four of the ten worlds' worth of extra arms go. Eight worlds are enough for the main table: between worlds the lead of practising over the transfer plan varied by only .042 to .053 at 5 marks. With 20 clients the spread is larger; print every world. Write the time after each world and stop at 13 minutes to ask.

### The author's questions
1. 16 minutes. 2. Accept "worthless, not worse", with changes 1 to 3. 3. Yes. 4. Yes, leave out. 5. Both are free and now reserved. The saddles are far enough from Reptile's shared bicycle.

### Limits
Three tuning worlds, one starting network each, decays compared on the clients that are scored. The 20-client result has no stop and no repaired habit yet. The far client and practise with mixed marks were not run.


---

# Stage 2 (from 26 December 2026)

## 17. Own checks of the review

New program (`public/learn-code/transfer-meta/painter.py`), written afresh; slopes of all six ways of training equal finite differences (error below 1e-7). World 905, a = 0, 200 clients, 5 marks, learned habit: one answer .951, shared plus correction .218, practise .168, "same ten" .229 (review: .986, .229, .176 to .182, .22 to .28). What the bodies hold of the three directions of taste: one answer .03, .19, .04; the others .94 to .99. All agree with the review. The review's 20-client figures were not repeated one by one: the search below runs that case again with a stop and a repaired habit.

**Papers opened** (ar5iv text, 26 December): R2-D2, section 3.1 and 3.2: a ridge layer solved inside each episode, scored on separate samples of the same episode, its penalty learned with the body; table 1: 51.8 / 68.4. MetaOptNet, section 3 and table 1: linear classifiers solved inside each episode, separate query pictures; support vectors 62.64 / 78.63, ridge 61.41 / 77.88, ResNet-12; practised with 15 examples per class on miniImageNet also for exams with fewer. Wang et al., tables 3 and 4: MTL 59.84 / 77.72 against 62.64 / 78.63 on miniImageNet; 77.72% in 3.7 hours against 78.63% in 85.6. Miranda et al., table 2 and figure 1: miniImageNet, 5-way 5-shot, five-layer network: MAML 62.4 ± 1.64, union classifier with a new last layer 60.1 ± 1.37, overlapping intervals; in one bar plot MAML is ahead.

## 18. The plan, frozen before the first final run

**Settings.** Same grid for the three plans: rates .003, .01, .03; decays .3, 1, 3, 10; 1,500 steps. World 901 first, in three cells: a = 0 with 200 clients, a = .9 with 200, a = 0 with 20 (there without one answer, and with stops after 150, 500, 1,000 or 1,500 steps). The best of each plan and cell run again on world 902 (20 clients: 902 and 904). Learned habit: the spread may be moved towards an equal spread by 0, .1, .3 or 1 (the repair), chosen in the same way. Criterion: mean error over 1, 3, 5 and 10 marks with the learned habit. Own rule: one pull for each number of marks, chosen on the same tuning clients. "Same twenty", "same ten" and "practise, mixed" (1 to 10 marks drawn at each step) take the rate of practise and choose among decays .3, 1, 3. a = 1 uses the settings of a = .9; 50 clients use those of 20. The ready products and the untrained body choose habit and pulls in the same way.

**Final.** Worlds 920 to 927, 300 clients of a group never used for settings, one starting network for each world. Arms: a = 0, .9, 1 with 200 clients: three plans; a = 0 with 20 and 50 clients: shared plus correction, practise; the two "same" arms at 200 and "same ten" at 20; practise, mixed, at 200; products (learned habit, own rule, without the past); untrained body; true qualities. Far client (half new) with the networks of a = 0, own rule, 10, 30, 100 marks. One world at 4,500 steps.

**Main comparisons** (5 marks, learned habit, eight paired differences, 95% t interval; an interval with 0 is "not settled"):

| Comparison | If the interval is on the expected side | Otherwise |
|---|---|---|
| a = 0, 200: one answer minus practise | one answer fails when clients contradict each other | the opening goes |
| a = 0, 200: share of that distance closed by shared plus correction | above 80%: "repairs most of it" | name the share |
| a = 1, 200: shared plus correction minus one answer | within .02 of 0: "costs next to nothing when they agree" | name the cost |
| a = 1, 200: one answer minus practise | within .02 of 0: "practising adds next to nothing" | name the gain |
| a = 0, 20: shared plus correction minus practise | above 0 and transfer at .8 or worse: "transfer in this form had learned next to nothing, practising had". Above 0 and transfer below .8: "practising got further with few past clients". In both cases "in this world" | contains 0: not settled. Below 0: transfer is better, and the review's tuning result is told as overturned |
| a = 0: "same ten" minus practise, at 200 and at 20 | above 0: being scored on marks the rule has not seen is part of the lead | no cause is given |

All other numbers describe. The simple rival is printed at every number of marks with both habits.

**Computing:** 16 minutes, asked again at 13. Written by the program into `runs/seconds.txt`.

## 19. Settings frozen, 26 December 2026, 05:36 (before any final world was opened)

`settings.json`, sha256 db23dc2df7a98291…; every tuning run is in `runs/grid.jsonl`, `again.jsonl`, `ready.jsonl`.

**The search changed the main point.** An edge of the planned grid won for transfer (rate .03), so all three plans were searched up to .1 (and .3 with 20 clients, decay up to 30 there). With 20 past clients transfer then reached .450 and .383 at 5 marks (worlds 902 and 904), practising .332 and .339. The review's .95 to 1.07 came from rate .01 alone. So "transfer had learned next to nothing" is dropped everywhere, whatever the finals say.

| Past clients | one answer | shared plus correction | practise |
|---|---|---|---|
| a = 0, 200 | .03, 3 | .1, 1 | .03, .3 |
| a = .9 (also used for a = 1) | .03, 1 | .03, 1 | .03, 1 |
| a = 0, 20 | – | .1, 3 | .01, 10 |

(Rate, decay; all with 1,500 steps, no earlier stop won.) The repair of the learned habit did not help any trained eye; it helped the ready products with 20 clients (.3).
The smallest pull of the list (.001) won for practise's own rule with 20 clients at 3 marks and more, so that row could be a little better. "Same ten" with 200 clients takes the setting of practise and was not tuned by itself.

**Computing so far:** 13.7 of 20 minutes. The cut written to the coordinator is used, alike for all arms: no cell with 50 clients, no "practise, mixed", no "same twenty", no run of three times the length. Rule for the number of worlds, fixed now and depending on time only: world 920 is run and timed; if eight worlds fit into 6.2 minutes, eight are run (920 to 927), otherwise six (920 to 925).

**After timing world 920** (05:39; only the seconds were looked at, no score): 83 processor seconds, far more than estimated, because the machine is full. Total 15.2283 minutes. Six worlds as they are would end above 20. Further cuts, alike for all arms and decided by time only: the cell a = .9 is left out from world 921 on (and out of all tables), and the far client is scored at 10, 30 and 100 marks only. Worlds follow in order, 921, 922, …, up to 927 at most, as long as the total stays under 20 minutes; at least 925 is the aim.

## 20. Results and deviations (after the finals)

Five worlds, 920 to 924: the loop stopped by its time rule after 924 (19.1 minutes). So five, not eight and not the six of the written cut; t(4) = 2.776. After the finals, one more search of the corrections with step size .3 on world 901 (.3 minutes): best .465 against .427, the edge at .1 hides nothing. **Total 19.4 of 20 processor minutes** (18.9 written by the program, .5 for the own checks, estimated).

| Comparison (5 marks, learned habit) | Mean, 95% t interval | Verdict by section 18 |
|---|---|---|
| a = 0, 200: one answer minus practise | +.866 [.805, .926] | one answer fails |
| share closed by shared plus correction | 97% | "repairs most of it" |
| a = 1, 200: shared plus correction minus one answer | +.006 [.002, .010] | within .02: costs next to nothing |
| a = 1, 200: one answer minus practise | .000 [-.001, .002] | practising adds next to nothing |
| a = 0, 200: shared plus correction minus practise | +.029 [.012, .046] | small settled lead |
| a = 0, 20: shared plus correction minus practise | +.167 [-.029, .363], all five positive (.013, .285, .372, .138, .028) | **not settled** |
| same, 10 marks | +.202 [.002, .402] | only just |
| same ten minus practise, 200 and 20 | +.103 [.085, .122]; +.192 [.122, .263] | judged on other marks is part of the lead |

The simple rival (ready products) wins against practise's own rule at 3 marks (at 1 mark ahead in all five worlds, interval contains 0), wins for the client from outside with 100 marks, and is level with transfer at 20 clients and 100 marks (without the past). It loses elsewhere.

**Left out against the plan** (time, equal for all arms): a = .9 beyond world 920, 50 clients, mixed marks, same twenty, 4,500 steps with the final settings. The third lab of section 9 (costs) is one line of algebra on the page.

### The eleven changes of the review

| Change | Done |
|---|---|
| 1 best form of transfer | shared layer plus correction; separate layers gone |
| 2 main wording | sections 1, 4, 8 |
| 3 number of past clients | section 6, with stop, wider decays and step sizes, repaired habit, every world; the review's finding was mostly the step size and is told as such |
| 4 why practising leads | section 5, one table, both numbers of clients |
| 5 asked for, not only | "what the training asks for"; untrained eye in the drawing; luck at full agreement |
| 6 fairness | equal grid, both habits printed; **mixed marks not run**, said on the page |
| 7 words | transfer, practising, one answer, shared layer plus correction; no "page" |
| 8 Episodic Training | one sentence and link, no run |
| 9 factors | runs, one far table, algebra |
| 10 papers | R2-D2, MetaOptNet, Wang, Miranda opened; Collins, Dumoulin, Dhillon left out |
| 11 table | four rows with network and length |

## 21. After closure round 1: settings frozen again, 26 December 2026, 08:29, before the reruns

The reviewer found that one decay drove the eye and the clients' corrections. The corrections now have a decay of their own, searched on tuning worlds in every cell with the criterion of section 18. The reviewer's scores of the final worlds with decay 1 and 1,500 steps (.432 at 5 marks) were known when this was written; they did not enter the choice.

| Cell | Corrections' decay tried (mean error, tuning worlds) | Taken |
|---|---|---|
| a = 0, 20 clients (902, 904), eye .1:3 | .1 .539; .3 .515; 1 .493 (stop 1,000), .497 (500), .511 (1,500); 3 .531. Eyes .03:3 and .1:10 were worse | decay 1, **stop 1,000** by the rule; 1,500 steps scored beside it |
| a = 0, 200 (902), eye .1:1 | .1 .334; .3 .334; 1 .328; 3 .330 | 1, unchanged |
| a = .9, 200 (902), used for a = 1, eye .03:1 | .3 .088; 1 .082; 3 .072; 10 .0705; 30 .081 | 10 |

Also searched: practising with 200 clients at decay .1 (.313 against .309 for .3: the edge hides nothing); "same ten" with 200 clients, four settings (.01:3 taken, .364); practising with **three** marks, three settings, chosen by its own rule at 3 marks (.03:.3).

Reruns, worlds 920 to 924: the changed arms, and how much of the fourth quality (gloss) each eye of a = 0, 200 holds. What the outcome may say for 20 clients: interval of corrections minus practising above 0 at 5 marks: "practising got further"; containing 0: "not settled", with the size of the gap; the first, faulty numbers stay on the page as the story of the fault.

**Outcome of section 21.** 20 clients, corrections minus practising: 5 marks -.036 [-.130, .057], so "not settled"; no number of marks settled. A control was added afterwards (`runs.py control`): the learned habit with one pull for every direction, after three marks .972 against .343 with the eye of practising, .461 against .316 with the true qualities. Time: `runs/seconds.txt`; this round 6.3 of the 8 minutes allowed.
