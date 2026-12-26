# Research and design: `meta-learning-libraries`

Catalogue title: "Meta-Learning Libraries" (Meta-Learning, "In Practice", intermediate, planned, no brief, no topic note, no prerequisites recorded). Stage 1, 26 December 2026. No lesson file, manifest line or catalogue entry has been touched.

**Title.** Kept for now. Suggestion for the owner: "Meta-Learning in Code: a Few Lines or a Library?", because the page answers that question and is not a tour of libraries.

## 1. The reader's question and the answer

**Question.** I have understood MAML on paper, and my program runs. Which few lines decide whether it really computes MAML, and what would a library take off my hands?

**Answer in plain words.** Three things decide it: the inner slope must stay part of the calculation, the step must make new weights instead of changing the start, and every task must begin with nothing left over from the task before. If one of them is missing, the program usually still runs and its loss can still fall. So test it: first on a case small enough to work out by hand, then on the real network with a few checks that need no known answer.

For MAML with a plain gradient step **no library is needed**. About a dozen lines with `torch.autograd.grad`, `torch.func` or JAX give the same slope. A library becomes useful when the inner learner is an optimiser with memory (Adam, momentum), when you want slopes from the end point (iMAML), or when you need ready task samplers and benchmark loaders. Even then it leaves some of the traps open, so the checks stay.

This simple rival (no library) stands in the opening, in section 6, in the answer, in the closing table and in Readiness.

## 2. World: the jam kitchen

A village jam kitchen has room for **one number** on the wall: sugar per kilo of fruit, in hundreds of grams. Each week another farm brings its fruit. The cook boils a small trial pot by the number on the wall, tastes, corrects the number **once**, and then boils the big pot. A nephew wrote a short program that finds the best number for the wall. It runs, it prints a miss, it says "raise the number". Is that right?

(The farms and figures are invented; the page says so. Searched for jam, marmalade, strawberries and sugar in all lesson pages: only a crane that jams and an unrelated lesson. New for the list of taken worlds.)

| Farm | trial pot | big pot | sugar really needed |
|---|---|---|---|
| Sour | 2 kg | 2 kg | 8 per kilo |
| Sweet | 1 kg | 2 kg | 5 per kilo |

Miss of a pot with x kilos: (number · x − sugar needed)² / 2. Start theta = 6, inner step alpha = 0.1.

| | slope at the trial pot | corrected number phi | slope at the big pot v | what survives, 1 − 0.1 · kilos² | felt at the wall |
|---|---|---|---|---|---|
| Sour | −8 | 6.8 | −4.8 | 0.6 | −2.88 |
| Sweet | 1 | 5.9 | 3.6 | 0.9 | 3.24 |

**Outer slope: (−2.88 + 3.24)/2 = +0.18: lower the number.** Without the factor it is (−4.8 + 3.6)/2 = −0.6: raise it. The nephew's program has the wrong sign.

Why these figures: the trial pot and the big pot differ in size for one farm, so confusing them changes the result (in the two cafes of the MAML lesson support and query share one curve and would hide that mistake). And each mistake below leaves its *own* number.

What the mistake costs here: MAML rests at 5.923 with a miss of 2.243, the first-order version at 6.2 with 2.333, joint training on the big pots at 6.5 with 2.633. The loss is hardly worse. **That is the point:** a falling loss does not reveal the mistake. The page must not say that the mistake ruins the jam.

## 3. Pilot A: each mistake leaves its own number (run, exact)

`jam.py`, PyTorch 2.6.0 on the processor, double precision. By hand, by `torch.autograd.grad` and by `torch.func` (`grad` inside `vmap` inside `grad`): 0.18, equal to rounding.

| What the program does | Error message? | Printed miss | Slope | Wall afterwards |
|---|---|---|---|---|
| right | – | 2.25 | 0.18 | 6 |
| inner slope without `create_graph=True` | none | 2.25 | **−0.6** | 6 |
| adapted number is a detached copy | none | 2.25 | **None** (the optimiser then skips it: the start never moves) | 6 |
| step written into the start (`.data`) | none | 4.06 | **0.84** | **6.62** |
| inner step with `.backward(create_graph=True)` and `.grad` | a warning about memory only | 4.33 | **−6.74** | 6 |
| corrected number scored on the trial pot | none | 1.64 | **−1.035** | 6 |
| sum instead of mean | none | 2.25 | 0.36 | 6 (harmless with a changed outer step) |

−6.74 has two causes, both from `.grad` adding up: the second farm's step uses both farms' slopes (−7 instead of 1, so phi = 6.7), and the support slopes −8 + 1 are added to the outer slope. By hand: (−2.88 + 0.5 · 6.8)/2 − 7 = −6.74.

**Loud failures**, seen here with PyTorch 2.6.0, worth one short table because a loud failure is a kind one:

| Attempt | What PyTorch says (short) |
|---|---|
| in-place step on a start that needs a slope, without `.data` | refuses an in-place operation on a leaf |
| `vmap` over a network that updates running averages | refuses; suggests `track_running_stats=False` |
| `vmap` over dropout | refuses until you choose `randomness="same"` or `"different"` |
| `torch.optim.SGD(..., differentiable=True)` on a cloned number | **works**, −2.88 for the sour farm |
| the same flag (with Adam) on a two-layer network | fails: a weight needed for the slope was modified in place |

So the flag of the built-in optimisers is no general replacement for a differentiable optimiser: they write into the weights that the backward pass still needs. (One network, one way of writing it. The page says "in our two-layer network".)

## 4. Pilot B: which check notices which mistake? (network)

A network has no number known by hand. `matrix.py`: 3-16-1 with tanh, 8 made-up farms (8 trial and 8 judged examples), two inner steps, double precision. Each program is treated as a closed box that returns the loss it reports and the slope it hands out.

| Check | Question it asks |
|---|---|
| **push the start** | Move the start a hair in a random direction. Does the reported loss change as the slope says? (finite difference; owned by Backpropagation & Automatic Differentiation, linked) |
| **ask twice** | Same start, same tasks: same loss and slope, and is the start untouched? |
| **turn the order round** | Same tasks in reverse order: same mean slope? |
| **exchange the company** | One judged example stays, the others beside it are replaced. Does its prediction stay? (Judging it alone is not possible: PyTorch's batch norm refuses one example in training mode; stage 2 prints the message) |
| **hand number** | the jam kitchen, section 2. Run the *same function* on it, not a copy |
| *the loss falls* | what most people look at. 300 outer steps, printed beside the others |

**Run: one start, one set of 8 farms.** "Push" gives the change that the program's own loss shows, then the slope it reports, both in the same random direction.

| Program | push: loss says / slope says | ask twice, start untouched | order | loss, first 20 → last 20 of 300 outer steps |
|---|---|---|---|---|
| right | −0.749 / −0.749 | same | same | 4.44 → 2.15 |
| no `create_graph` | −0.749 / **−0.470** | same | same | 4.43 → 4.16 |
| detached copy | −0.749 / **0** | same | same | 5.61 → 5.31 (the start never moves: this fall is only luck of the farms) |
| step written into the start | 0.853 / **0.014** | **differs, start moved** | **differs** | 3.13 → 3.11 |
| inner `.backward()` | 4.19 / **3.34** | same | **differs** | 18.58 → 5.35 |
| scored on the trial examples | −0.732 / −0.732 | same | same | 2.79 → 1.16, the lowest number of all |
| inner momentum, fresh for each task (right) | 0.928 / 0.928 | same | same | 9.04 → 3.39 |
| inner momentum, carried to the next task | −0.633 / −0.633 | same | **differs** | 20.81 → 5.56 |
| dropout (right) | **−24852 / −1.02** | **differs** | **differs** | 5.47 → 2.83 |
| batch norm, own averages, judged in training mode | −1.247 / −1.247 | same | same | 16.38 → 1.69 |
| batch norm, one box of averages for all tasks, judged in training mode | −1.247 / −1.247 | same answer, but the **stored averages moved** | same | 16.38 → 1.69 |
| batch norm, own averages, judged in evaluation mode | **0.315 / 0.405** | same | same | 12.41 → 2.22 |
| batch norm, one box of averages, judged in evaluation mode | **−0.170 / 0.407** | **differs, averages moved** | **differs** | 16.97 → 2.22 |

What this shows, and what the page has to say:

- **No single check is enough.** Momentum carried over passes the push, because the slope is right *for the wrong program*. Only the order notices it.
- **One mistake passes all of these checks**: scoring on the trial examples. The slope is right, for another question. Only the hand number, or a look at which data go in, notices it. And it prints the lowest loss.
- **The loss does fall** for scoring on the trial pot, inner `.backward()` and carried momentum. For three others (no `create_graph`, detached, in place) it hardly falls in this run. So the sentence is "a falling loss does not clear a program", not "the loss never shows it".
- **Dropout accuses a right program.** New masks at each call make the comparison meaningless. Fix the seed or switch it off for the test.
- **Batch norm judged in evaluation mode: the slope and the loss disagree although nothing is shared.** The running averages are computed from the start weights, but no slope flows through them. Checked: with averages frozen during the inner steps both numbers are 0.38608; with moving averages 0.31475 against 0.40465. So this is not a slip in the program but a path that batch norm leaves out on purpose. New finding for the page, deeper reading.
- **Shared averages stay invisible while judging happens in training mode**, since they are written but not read. They appear only in evaluation mode, after training. A comparison of stored averages before and after finds them at once.

The loss columns of different programs must not be ranked: different things are scored, one seed, one outer step size.

**Exchange the company** (10 starts): plain network, dropout with a fixed seed, and batch norm in evaluation mode: change exactly 0. Batch norm in training mode: the prediction for the same example changes by 0.02 to 2.08. This is a question of what may be used while judging, not of a wrong slope.

## 5. Pilot C: what one outer step costs

Network 8-128-128-1, 20 + 20 points per task, double precision, one thread, 7 timed repeats taken in turn after one round to warm up, shared machine. The three exact ways agree to 1e-16.

Milliseconds, median (range), processor:

| | 4 tasks, 1 step | 4 tasks, 5 steps | 32 tasks, 1 step | 32 tasks, 5 steps |
|---|---|---|---|---|
| loop over tasks, backward at the end | 17.8 (15 to 20) | 73 (67 to 78) | 142 (130 to 149) | 558 (547 to 575) |
| loop, backward after each task | 18.9 (17 to 30) | 67 (63 to 73) | 148 (137 to 159) | 550 (519 to 584) |
| `torch.func` with `vmap` | 16.8 (16 to 35) | 67 (65 to 69) | 57 (54 to 61) | 247 (241 to 251) |
| first-order, loop | 11.9 (10 to 12) | 36 (34 to 38) | 90 (83 to 97) | 279 (271 to 293) |

With 4 tasks the ways cannot be told apart; with 32 tasks `vmap` took well under half the time of the loop, and less than the *first-order* loop, although it computes the exact slope. So before leaving the factor out to save time, batch the tasks.

Graphics card (RTX 2060, card shared with other programs, so wide ranges). Milliseconds, median (range), and **extra memory at the peak, MiB**:

| | 4 tasks, 1 step | 4 tasks, 5 steps | 32 tasks, 1 step | 32 tasks, 5 steps |
|---|---|---|---|---|
| loop, backward at the end | 82 (64 to 133), 2.3 | 297 (224 to 471), 5.9 | 497 (457 to 800), 9.8 | 2040 (1805 to 2616), **41.0** |
| loop, backward after each task | 76 (68 to 113), 1.7 | 308 (278 to 562), 2.6 | 613 (518 to 900), 1.7 | 2725 (2166 to 2878), **2.6** |
| `torch.func` with `vmap` | 49 (24 to 62), 3.2 | 139 (107 to 203), 12.5 | 25 (22 to 29), 22.7 | 141 (92 to 184), **99.6** |
| first-order, loop | 39 (33 to 42), 1.6 | 152 (116 to 182), 1.6 | 334 (299 to 513), 1.6 | 1038 (908 to 1453), 1.6 |

JAX 0.7.2, processor, one thread, same shapes, own random numbers (compiled, median and range of 7; time to compile; second call without `jit`; working memory that the compiler reports):

| | 4, 1 | 4, 5 | 32, 1 | 32, 5 |
|---|---|---|---|---|
| compiled step, ms | 6.3 (5.0 to 7.4) | 19.4 (18 to 88) | 32.7 (29 to 37) | 203 (171 to 262) |
| compiling once, s | 1.6 | 4.2 | 1.6 | 4.0 |
| without `jit`, ms | 555 | 1493 | 222 | 1269 |
| working memory, MiB | 2.2 | 6.6 | 17.9 | 53.3 |

What may be said: the same slope can cost 141 or 2725 ms, and 2.6 or 100 MiB. Backward after each task makes memory independent of the number of tasks; `vmap` buys time with memory. It pays when many small tasks share one shape. On the card a loop over tiny tasks is slower than on the processor. What may not be said: "JAX is faster than PyTorch" (one tiny network, one thread, different random numbers, old versions, and the uncompiled column is a single call) and any factor for large networks. How memory grows with J belongs to Implicit MAML & iMAML; here J has two values only, to show the choice between the ways.

## 6. What each library does, read in its source (not run here)

None of learn2learn, higher, TorchOpt, Torchmeta, Optax, Betty or EasyFSL is installed on this machine (`importlib.metadata`, 26 December 2026). PyTorch 2.6.0 and **JAX 0.7.2 are**, so JAX is run, not only quoted. Every excerpt carries "not run here", version and date.

| Tool | How the adapted weights stay connected | Copies weights | Running averages | Inner optimiser | What remains your job |
|---|---|---|---|---|---|
| your own lines, `torch.autograd.grad` | list of new tensors, `create_graph=True` | you | you | written by you | everything, visibly |
| `torch.func` | slopes are functions; nested `grad` always differentiates through | dictionary passed to `functional_call` | passed in the same dictionary; in-place changes land in *your dictionary* (documented) | written by you | a new dictionary per task |
| JAX | the same idea, with arrays that cannot be changed in place | arguments | arguments | Optax or your own; its state is an argument | to pass the state on, or not |
| learn2learn 0.2.0 | `clone()` copies the module with `torch.clone`; `adapt(loss)` swaps in new tensors | yes, for each `clone()` | **shared**: the source clones a buffer only if it requires a gradient, and running averages do not. The documentation says that parameters *and buffers* are cloned | plain gradient step in `MAML`; learned transforms in `GBML`, `MetaSGD` | running averages |
| higher 0.2.1 | context manager gives a stateless copy and a differentiable twin of your `torch.optim` optimiser | yes, but **`copy_initial_weights=True` is the default, and then the start gets no slope.** The documentation says: set it to `False` for MAML | copied at entry | 9 optimisers rewritten without in-place operations, state copied at entry | that one argument |
| TorchOpt 0.7.3 | `MetaSGD(net)`, `MetaAdam(net)` replace the weights *inside* your network; functional versions need `inplace=False` (the default is `True`) | **no**: you take `extract_state_dict` before the first task and `recover_state_dict` after each one, for network and optimiser | in the saved state by reference, unless `detach_buffers=True` | the main strength; also implicit and zero-order slopes | the restore line |
| Torchmeta 1.8.0 | layers rewritten to accept a `params` argument (`MetaModule`) | you | – | – | its other half, data sets and task loaders, was the reason to use it |

Reading for the page: each library **moves** the three decisions of section 1 to another place. None removes them. In learn2learn the copy is one call, in higher it is one argument, in TorchOpt it is a pair of calls. In JAX and `torch.func` two of the traps cannot be written, because nothing is changed in place.

Excerpts planned, at most 8 lines each: `MAML(...).clone()` / `.adapt()` (docstring of learn2learn v0.2.0), `innerloop_ctx(net, inner_opt, copy_initial_weights=False)` (authors' MAML example), extract and recover (TorchOpt's MAML example). Licences: MIT, Apache 2.0, Apache 2.0; named beside each excerpt.

**The shared running average is shown with our own code**, a copy rule that shares buffers like the source above, in pilot B ("one box of averages for all tasks"). It is called "a copy that shares the averages", never "learn2learn's result".

### What a library still brings

| Need | Without a library | With one |
|---|---|---|
| MAML, plain inner step | a dozen lines | nothing important |
| batch norm, dropout | pass averages per task; choose the mask rule | higher copies the averages at entry |
| inner Adam or momentum, with slopes through its memory | write the update without in-place operations and carry its state; possible, easy to get wrong | higher (archived), TorchOpt; in JAX: Optax |
| slope from the end point | own solver, see Implicit MAML & iMAML | TorchOpt `custom_root` with conjugate gradient or Neumann series; JAX has `custom_root` / `custom_vjp` machinery (to be checked in stage 2 before it is printed) |
| task samplers | few lines, see Few-Shot Learning & N-Way K-Shot Setup and Episodic Training | learn2learn `Taskset` with `NWays`, `KShots`; EasyFSL `TaskSampler` |
| benchmark loaders | – | learn2learn, Torchmeta; which benchmark to trust: Meta-Learning Benchmarks |

## 7. Maintenance, looked up on 26 December 2026

Read from the PyPI JSON pages and the GitHub API of each repository, not from memory.

| Package | Last release on PyPI | Last commit on the default branch | State | Supported versions as declared |
|---|---|---|---|---|
| PyTorch | 2.16.0, 17 Dec 2026 | 25 Dec 2026 | active | Python 3.11 or later. `torch.func` is still marked beta |
| JAX | 0.12.2, 21 Dec 2026 | 25 Dec 2026 | active | Python 3.12 or later |
| Optax | 0.2.9, 11 Nov 2026 | 23 Dec 2026 | active | Python 3.10 or later; has a meta-learning example |
| TorchOpt | 0.7.3, 10 Nov 2023 | 2 Jul 2024 | not archived; pull requests still touched in Dec 2026; the latest merge among the twelve most recently touched is of 2 Jul 2024 | wheels for Python 3.8 to 3.11, a plain wheel and source beside them; torch 1.13 or later. Unreleased main branch adds 3.12 |
| learn2learn | 0.2.0, 3 Jun 2023 (source only). Tag 0.2.1, 27 Jun 2023, on GitHub only | 3 Jul 2023 | not archived | no Python version declared; needs `gym`. Open issue 433 (Mar 2025): installation fails on Colab's Python 3.11 |
| higher | 0.2.1, 14 Jul 2020 | 26 Oct 2021 | **archived 31 Oct 2023** | Python 3.6 or later, any torch |
| Torchmeta | 1.8.0, 20 Sep 2021 | 20 Sep 2021 | not archived | **torch below 1.10** |
| EasyFSL | 1.5.0, 25 Sep 2023 | 13 Nov 2024 | not archived | Python 3.6 or later; few-shot classification without gradient adaptation |
| functorch | 2.0.0, 15 Mar 2023 | 18 Apr 2023 | archived; lives on as `torch.func` | torch 2.0 only. TorchOpt's README still imports it |

What may be concluded: a library whose last release is older than your PyTorch has not promised to work with it. It may still work; we did not try. The page says "last release", never "dead". The date stands in the caption, with one sentence on how to look again (release page, archive banner, pinned versions, newest open issue about installing).

The lesson was run on PyTorch 2.6.0 (Jan 2025) and JAX 0.7.2 (Sep 2025), both older than the current ones. The pages for `functional_call`, batch norm under `vmap`, `grad` and the limits of the transforms were read for 2.16 and describe the same behaviour. New since our version: `torch.optim.functional` is public in 2.16 (its page says the calls work in place and are not pure functions). It gets one sentence, "not run here".

## 8. Story, section by section

| # | Section | Idea and why it is needed | Question that leads on |
|---|---|---|---|
| 0 | Opening, visible paragraph | Jam kitchen; the nephew's program says "raise". It runs without an error. Says at once: a dozen lines are enough, but they need a test | What should the answer be? |
| 1 | One number you can trust | The two farms by hand, 0.18, lower. Drawing | Which lines give this number? |
| 2 | Three joints | Program with `torch.autograd.grad`. The slope runs back through start, inner slope, step, big pot. Three joints: slope recorded, new tensor, fresh task | What if one is missing? |
| 3 | Programs that run and are wrong | Table and lab of section 3: each mistake leaves its number; the loss still looks fine | A network has no such number. What then? |
| 4 | Checks for a network | Four checks; matrix. Here running averages, dropout and an optimiser with memory enter, each reminded in one sentence and linked | Can the framework keep the joints for me? |
| 5 | Slopes as functions | `torch.func`: `functional_call`, `grad`, `vmap`. JAX: the same in arrays that cannot change. Which traps vanish, which become loud, which stay | Then what are the libraries for? |
| 6 | What a library takes off your hands | Table of jobs, then where each keeps the three joints, excerpts "not run here", what the plain way already does | And what does all this cost? |
| 7 | Time and memory | Section 5 of this file | Which one can I still rely on? |
| 8 | Choose | Maintenance table with date, decision table, the answer to the nephew: delete one line? No: add one argument | ends |

First reading: 0 to 4, 6 and 8. Deeper: the `differentiable=True` flag, averages as a path without a slope, JAX's compile time.

The answer returns to the opening: the program lacked `create_graph=True`; with it the number is 0.18 and the wall goes down.

## 9. Overlap

| Idea | Taught there | Here |
|---|---|---|
| MAML, the factor, first-order version, resting places | MAML | one-sentence reminder, link |
| `create_graph=True`, `torch.func` check | MAML shows one program each; its practice 4 has two of our mistakes (no `create_graph`, start not reset) and two tests | the systematic version: seven mistakes, their numbers, checks for a network. Practice 4 is linked, not repeated |
| graph, `.grad` adds up, Hessian-vector product, finite differences, checkpointing | Backpropagation & Automatic Differentiation | link; finite difference used as a tool |
| modules, buffers, train and eval, in-place errors | PyTorch | link |
| pure functions, `grad`, `vmap`, `jit`, Optax | JAX | link |
| running averages | Batch, Layer, Group & RMS Normalization | one sentence; new: leaking between *tasks* |
| dropout masks | Dropout, DropPath & Stochastic Depth | one sentence |
| judged pictures normalised together | Episodic Training warns of it | link; here only as a check |
| end-point slopes, memory against steps | Implicit MAML & iMAML | link; no memory table over J |
| benchmarks | Meta-Learning Benchmarks | link |
| **new** | – | fingerprints of mistakes; checks for a network; what each library copies and shares; cost of loop against `vmap` and JAX; how to judge upkeep |

## 10. Experiment plan for stage 2, fixed now

Nothing here depends on seeds except the network of pilot B; there is no claim that one method learns better than another.

| Part | Fixed beforehand | Could come out otherwise |
|---|---|---|
| Jam kitchen, all routes | equal to 0.18 within 1e-12 | exact |
| Matrix | 13 programs, 10 starts and task sets; a check *notices* if the difference exceeds 1e-6 (relative to the slope's size); print "k of 10" | a check may miss a mistake or accuse a right program (dropout does the second) |
| The loss falls | five programs, 3 starts, 100 outer steps, same farms for all, own loss of each program on 50 fixed farms before and after; the *numbers* are shown, no pass mark. (In the pilot fresh farms made a start that never moves look 5% better) | a mistake may stop learning, as three did in the pilot |
| Averages under evaluation mode | 10 starts, averages moving and frozen; the gap must vanish when frozen (below 1e-6) and exceed 1e-3 otherwise | the explanation may be wrong |
| Time and memory | the four ways and JAX, 7 repeats in turn, median and range; card memory for the PyTorch ways. **Done in the pilot**, kept as it is | with few tasks no difference (seen on the processor) |

No ranking of the programs by final loss is planned or allowed: the outer step size is one common value.

Budget: guide 15 minutes. Used in the pilots, as printed by the programs: jam.py 27.7 s, jamjax.py 9.4 s, matrix.py 201.7 s, cost.py 41.4 s (processor) and 92.7 s (card), costjax.py 63.1 s, attn.py 8.9 s, company.py 16.3 s: **461 s = 7.7 minutes**. `optim_flag.py` did not print its time (one small program, not counted; it gets the line in stage 2).

Stage 2 must stay inside the rest: ten starts of the full matrix would take over 30 minutes, nearly all of it for the loss curves. So: the checks on 10 starts (without curves, about a minute), curves for five programs only (right, no `create_graph`, scored on the trial, carried momentum, inner `.backward()`), 3 starts, 100 outer steps (about 1.5 minutes), the jam programs once. The cost programs are moved into the repository unchanged and their pilot output is kept, not run again. Expected total 11 to 12 minutes, at the 80% line; see question 5.

## 11. Drawings

1. **The kitchen wall**: number 6, two trial pots, two corrected numbers, two big pots, drawn to size; the slopes run back below, with 0.6 and 0.9 written on the way.
2. **Three joints**: one chain start → slope → new number → big pot, with the places where it can be cut. The same drawing serves as lab 1.
3. **Two shelves**: what a task gets as its own copy and what it shares (weights, averages, optimiser memory), one small panel for each tool of section 6.
4. **Matrix** as a grid: noticed, missed, does not apply; with marks, not colour alone.
5. **Time against memory** on the card, 32 tasks and 5 steps, four labelled points, logarithmic axes.
6. **Timeline** of last releases, 2020 to 2026, beside the table.

No green. Labels at least 12 px at 390/32.

## 12. Labs, both play at once

1. **Cut a joint.** The chain of drawing 2 with the live number. Control: which mistake; the number on the wall. Question: which mistakes still print a sensible miss? Null state: no mistake; also wall 5.923, where the right slope is 0 and the first-order one is not.
2. **What the optimiser remembers.** Two farms, two steps with momentum 0.9 each. Controls: order of the farms, memory fresh or shared. Fresh: 1.037 in both orders. Shared: −1.343 with the sour farm first, 1.155 with the sweet farm first. The order check in action. Null state: momentum 0.

Both use closed-form arithmetic, checked against PyTorch on all states.

## 13. Practice (answers not in the body)

1. **Name the mistake.** Farms with trial and big pot of 1 and 1 kg (needs 9) and 2 and 3 kg (needs 5), wall 6. Three colleagues print 0.405, 1.35 and −0.495. Which program is right, and what did the others do? (Factor 0.9 and 0.6; without the factor; scored on the trial pot.)
2. **A slope for the step size.** The program also learns alpha. Work out by hand what its slope must be at the jam kitchen, then say which of the mistakes of section 3 this second number would notice.
3. **Debugging.** A log of a network: same start, the loss differs between two identical calls, and the difference vanishes in evaluation mode. Which two causes are left, and which check separates them?
4. **Read a manual.** Three sentences from the manual of an invented library about what `copy()` does. Which checks do you run before you trust it?
5. **Choose.** Three projects: one plain step with 40 tasks; inner Adam with 20 steps; prototypes without inner steps. Library or not, and why?
6. **Is it alive?** Judge an invented release page: last release, pinned versions, archive banner, open issues.

Stage 2 runs each hint and searches page, output and lab states for the answers. Lab 1 must not offer the farms of practice 1.

## 14. Symbols and words

Kept: theta, phi_i, S_i, Q_i, alpha, eta, J, M, H_i, v_i, *first-order version*. In the story: *number on the wall* (theta), *corrected number* (phi_i), *trial pot* (support), *big pot* (query).

| New | Meaning, this lesson |
|---|---|
| x | kilos in a pot |
| *joint* | a place where the slope must pass, or where a task must begin afresh. Not the *joint training* of other rows: write "all farms together" for that here, or use **link** instead. Proposal: **link** |
| *fingerprint* | the number that a certain mistake prints |
| *push the start*, *ask twice*, *turn the order round*, *exchange the company* | the four checks |
| *loud* / *silent* | with or without an error message |
| *averages* | running averages of batch norm |

## 15. Prerequisites and links

Prerequisites, exact titles: "MAML (Model-Agnostic Meta-Learning)"; "Backpropagation & Automatic Differentiation"; "PyTorch". Helpful: "JAX"; "Batch, Layer, Group & RMS Normalization"; "Dropout, DropPath & Stochastic Depth".

Out: the above, plus reptile; anil-almost-no-inner-loop-meta-sgd; implicit-maml-imaml; learned-optimizers-learning-to-optimize; few-shot-learning-n-way-k-shot-setup; episodic-training; prototypical-networks; meta-learning-benchmarks. In: MAML and Reptile already link here ("tools that do the bookkeeping"); iMAML should.

## 16. Claim ledger

*source* = the file itself was opened; *page* = read through a reading tool; *run* = run here.

| Claim | Source | How read |
|---|---|---|
| Buffers shared unless they need a gradient | learn2learn v0.2.0 and master, `learn2learn/utils/__init__.py`, `clone_module` | source |
| Documentation: parameters, buffers and submodules are cloned | learn2learn.net/docs/learn2learn | page; same words in the docstring (source) |
| `adapt` uses `create_graph` unless first-order; `update_module` swaps tensors | v0.2.0 `algorithms/maml.py` | source |
| `copy_initial_weights=True` by default; False for MAML; buffers cloned at entry; optimiser state copied; nine optimisers | higher main, `__init__.py`, `patch.py`, `optim.py` | source; the default also on readthedocs, page |
| Memory grows with the number of steps | higher README | source |
| `MetaOptimizer.step` replaces weights inside the module; `update` and `apply_updates` have `inplace=True` by default; state by reference; `detach_buffers=False` | TorchOpt main and v0.7.3 | source |
| Restore after each task | TorchOpt `examples/few-shot/maml_omniglot.py`, explicit differentiation page | source, page |
| Three kinds of slopes: explicit, implicit, zero-order | TorchOpt README; arXiv 2211.06934 | source; abstract only |
| 5.2 times faster on 8 cards | arXiv 2211.06934 | abstract only, conditions not given there: **not used** |
| In-place changes appear in the dictionary given to `functional_call` | PyTorch 2.16 docs | page |
| Four ways round batch norm under `vmap` | PyTorch 2.16 docs, `func.batch_norm` | page |
| `grad` ignores an outer `no_grad`, respects an inner one | PyTorch 2.16 docs, `torch.func.grad` | page |
| `torch.autograd.grad` inside a transform may fail | PyTorch 2.16 docs, `func.ux_limitations` | page |
| `torch.func` is beta | PyTorch 2.16 docs, `func` | page |
| `differentiable`: "whether autograd should occur through the optimizer step in training" | PyTorch 2.16 docs, `torch.optim.SGD` | page |
| `torch.optim.functional` works in place | PyTorch 2.16 docs, `optim` | page text |
| Attention without a second derivative | learn2learn issue 429 (2024); own run | API (one user's report). **Not seen here**: with PyTorch 2.6.0 on the processor, `scaled_dot_product_attention` gave a second slope, equal to the plain formula and to the finite difference (0.251856). The graphics card was not tried. At most one deeper sentence: test your own layers on your own device |
| Installation fails on Colab | learn2learn issue 433 (Mar 2025) | API. One user's report |
| Dates, versions, archive flags | PyPI JSON, GitHub API, repository page of higher | 26 Dec 2026 |
| Library papers | arXiv 2008.12284, 1910.01727, 2211.06934 | abstracts only |

Not opened: Betty and JAXopt beyond their package pages (Betty 0.2.1, Oct 2023, Python below 3.11; JAXopt 0.8.5, Apr 2025). They are left out of the page so that it does not become a catalogue. The PyPI web page of TorchOpt did not load in the reading tool; its data come from the PyPI JSON page.

## 17. Questions for the review

1. *Joint* or *link* for the three places? I recommend *link*.
2. May the page name learn2learn's shared averages, with file, version and date? It is read in the source, contradicts the documentation, and was not run. I recommend yes, in exactly these words.
3. Is the maintenance table of nine rows too much of a catalogue? A cut to six (without functorch, EasyFSL, Optax) is possible.
4. Title.
5. May stage 2 go a little over the 12-minute line (up to about 14 of 15)? Otherwise the loss curves shrink to one start and are called an example.
6. Scoring on the trial examples passes every network check. I want this as the high point of section 4. Agreed?

---

**DESIGN READY**

Story in ten lines:

1. A jam kitchen has one number on the wall; each farm's fruit gets a trial pot, one correction, then the big pot.
2. A nephew's program looks for the best number. It runs, prints a sensible miss, and says "raise it".
3. By hand, for two farms: the slope is +0.18. Lower it. The program says −0.6.
4. Three links decide: the inner slope is recorded, the step makes a new number, each task starts afresh.
5. Each broken link leaves its own number, mostly without an error message.
6. A network has no number known by hand, so push the start, ask twice, turn the order round, exchange the company.
7. No single check is enough, and one mistake (scoring on the trial pot) passes them all, with the lowest loss.
8. `torch.func` and JAX make two of the traps impossible and some others loud; a dozen lines are enough for plain MAML.
9. Libraries bring optimisers with memory, end-point slopes and task samplers, and move the three links to other places: a call, an argument, a pair of calls. Several have had no release since 2020 to 2023.
10. The nephew adds one argument, and the number on the wall goes down.

Pilot numbers: 0.18 by hand, autograd, `torch.func` and JAX; −0.6 with the inner slope held constant, in PyTorch and in JAX. Checks and cost: sections 4 and 5. World: jam kitchen, sour and sweet farm (new). Open: section 17.


---

## Design review (26 December 2026, by the SSL reviewer)

**APPROVED WITH CHANGES.** The jam kitchen is right and memorable, the "dozen lines, but tested" answer is honest, and the sources say what the design says. Four things change: one plain further check finds the mistake that was to pass everything; the 0.84 has two causes; "impossible" is too strong for `torch.func`; and "the loss hardly falls" was only this program's result.

Checked with programs written for this review (`scratchpad/smreview/m43`: `hand.py`, `checks.py`, `curves.py`, `func.py`): other farms, another network (2-12-1), 10 starts with 10 farm sets, double precision, PyTorch 2.6.0 and JAX 0.7.2. About three and a half processor minutes.

### 1. The hand example

All numbers confirmed: 0.18, −0.6, 0.84 with the start left at 6.62, −6.74, −1.035; resting places; both lab-2 pairs (1.037 fresh; −1.343 and 1.155 shared); practice 1. Which link each one blames:

| Number | Follows from | Verdict |
|---|---|---|
| −0.6 | the factor missing, nothing else | clean |
| −1.035 | the second pot read from the trial data, nothing else. All of the difference comes from the sweet farm, because the sour farm's pots are equal | clean; say it |
| 0.84 | **two** links: the sweet farm starts from 6.8, **and** the factor is lost, because the slope is taken after the step was written in. The same walk with its factors would give **0.31** | the page must name both |
| −6.74 | 0.26 (the sweet farm steps with both farms' slopes) − 7 (trial slopes added to the outer slope) | as the design says; print this sum |

### 2. Mistakes against checks (10 starts, k of 10 noticed)

| Program | push | ask twice | order | shift the judged answers |
|---|---|---|---|---|
| right | 0 | 0 | 0 | 0 |
| no `create_graph` | 10 | 0 | 0 | 0 |
| detached copy | 10 | 0 | 0 | 0 |
| step written into the start | 10 | 10 (start moved) | 10 | 0 |
| inner `.backward()` | 10 | 0 | 10 | 0 |
| **scored on the trial examples** | 0 | 0 | 0 | **10** |
| **adapts on trial and judged examples** (new) | 0 | 0 | 0 | **10** |
| momentum carried to the next task | 0 | 0 | 10 | 0 |
| momentum kept for ever, also between calls (new) | 0 | **10** | 10 | 0 |
| dropout, right program | 10 | 10 | 10 | 10 |
| dropout, right, seed fixed at each call | 0 | 0 | **10** | 0 |
| batch norm, own averages, training mode | 0 | 0 | 0 | 0 |
| batch norm, shared averages, training mode | 0 | 0 (averages moved: 10) | 0 | 0 |
| batch norm, own averages, evaluation mode | 10 | 0 | 0 | 0 |
| batch norm, shared averages, evaluation mode | 10 | 10 (averages moved) | 10 | 0 |

**The fifth check: shift the judged answers.** Raise all answers of the *judged* examples by 1, then lower them by 1, and leave everything else alone. With mean squared error, loss(up) + loss(down) − 2 · loss(as it was) is **exactly 2** if the predictions do not depend on those answers. It printed 2.0000 for every program that judges the right examples (dropout only with a fixed seed), **0** for scoring on the trial examples, and 1.06 (last of the ten starts) for the program that had adapted on the judged examples too. In the jam kitchen, with its half squared miss for each pot, the same sum is 1, and 0 for the program scored on the trial pot. It needs no known answer and no look inside. For another loss the plain form remains: change the judged answers; a loss that does not move never read them.

So "one mistake passes every network check" is wrong once this check is on the list.

**What the page may say in general**
- Push finds a slope that does not belong to the program's own loss, and only that. It says nothing about whether the loss is the right one.
- Shifting the judged answers finds which answers the loss, or the adapting, has read.
- Order finds what is left over from one task to the next *within* a call.
- Ask twice finds what is left over *between* calls, and randomness.
- A right program with masks drawn afresh fails several checks.

**Only for this program:** "ask twice" passes carried momentum only because the memory is emptied at each call. The same mistake with memory kept in an object outside is found. No `create_graph` is invisible wherever the curvature felt by the slope is zero. All thresholds hold for double precision only. Even with a fixed seed, dropout fails the order check, because masks go with the place in the row.

**What still passes all five:** a wrong inner step size, one step too few, a sum instead of a mean. The hand number finds those, if the *same function* is run on it.

### 3. "A falling loss does not clear a program"

The sentence is right. "For three others it hardly falls" is not general. On my farms (100 outer steps, 3 starts, 50 fixed farms), each program's own loss, and the loss of the *right* program at the start it found:

| Program | own loss before → after | right loss after (before: 2.49, 2.36, 2.82) |
|---|---|---|
| right | 2.49, 2.36, 2.82 → 1.78, 1.88, 1.71 | 1.78, 1.88, 1.71 |
| no `create_graph` | the same → 2.01, 2.09, 1.87 | 2.01, 2.09, 1.87 |
| scored on the trial examples | 1.88, 1.76, 2.19 → 0.94, 1.02, 1.06 | **1.55, 1.62, 1.72** |
| inner `.backward()` | 3.56, 3.81, 13.46 → 3.27, 3.95, 3.37 | 2.31, 2.33, 2.51 |
| carried momentum | 4.48, 4.51, 4.58 → 3.99, 4.05, 3.86 | 2.39, 2.41, 2.63 |

Without `create_graph` the loss falls well here. And the program scored on the trial examples found starts that are *as good as* the right program's (better twice, level once). So the page never says that a mistake ruins learning, nor that the lowest printed loss marks the worst program. Its sentence: "It answers another question, and its printed loss is not the loss you asked for."

### 4. Libraries, opened again in the source on 26 December 2026

| Claim | Result |
|---|---|
| learn2learn v0.2.0, `utils/__init__.py`: a buffer is cloned only if it is not `None` **and** `requires_grad`; the docstring speaks of "parameters/buffers/submodules" | confirmed. The page says: "In version 0.2.0 the running averages, which need no slope, are therefore shared. Read, not run." It is fair only with one more clause: judged in training mode this changes no prediction |
| `adapt`: `create_graph` unless `first_order` | confirmed |
| higher, `__init__.py`: `copy_initial_weights: bool = True`, and those weights "are not part of the gradient tape" | confirmed. Buffers are cloned and detached in `patch.py`. With `False` the start is `clone()`d, so the slope reaches it: do not write "uses your weights themselves" |
| TorchOpt v0.7.3: `extract_state_dict(by='reference', detach_buffers=False)` | confirmed. The authors' Omniglot example **passes `detach_buffers=True`** for the network: print that line, or the excerpt is unfair |
| Maintenance dates | confirmed: TorchOpt 0.7.3 (10 Nov 2023; last commit 2 Jul 2024), learn2learn 0.2.0 (3 Jun 2023; last commit 3 Jul 2023), higher 0.2.1 (14 Jul 2020; archived), Torchmeta 1.8.0 (20 Sep 2021; torch below 1.10), JAX 0.12.2 (21 Dec 2026; Python 3.12). Not looked up by me: PyTorch, Optax, EasyFSL, functorch, the issue pages |

Naming a library's behaviour with file, version and date and "read, not run" is right.

### 5. What functions make impossible

| Trap | `torch.func` (run) | JAX (run where marked) |
|---|---|---|
| inner slope not recorded | gone **only with `torch.func.grad` inside**. `torch.autograd.grad` without `create_graph` inside an outer `grad` ran silently and gave −0.6 | gone with `jax.grad` inside |
| slope cut on purpose or by accident | `.detach()`, or `no_grad` around the inner slope: −0.6, silent | `stop_gradient`: −0.6, silent (run) |
| step written into the start | refused, loudly. But through `.data` the error came **after** the start had become 6.8 | arrays cannot be changed |
| averages shared through one dictionary | silent in a plain call; inside `grad` refused | must be returned; forgetting it loses them silently (known, not run) |
| scored on the wrong pot, sum for mean, memory passed on | still possible | still possible |

**Their own traps.** Calling `net(x)` instead of `functional_call(net, w, (x,))` in the inner loss: no error, slope **−2** in the kitchen, because the inner slope is zero. JAX counts in 32 bits by default: the push with a hair of 0.00001 gives 0.203 instead of 0.18, with 0.001 it gives 0.179. The same key gives the same draws (run). `vmap` runs side effects once (documentation, 2.16).

Wording: "Two traps become hard to fall into: a forgotten record, if you use the framework's own `grad` inside as well, and a start that is overwritten. The others stay, and a few new ones come."

### Changes

1. **Section 3:** 0.84 and −6.74 with both causes each; 0.31 as the number that shows it.
2. **Section 4: five checks**, with *shift the judged answers*. New high point: *the push says that the slope fits the loss; only the shift says that it is the loss you meant*. The row "adapts on trial and judged examples" joins the matrix, because it is the leak that matters most in practice. "No check is enough" becomes "each check finds one kind of leftover; ours together found every mistake on our list; a wrong step size still needs the hand number".
3. **Matrix wording** split as above into "in general" and "in our program". Rows for dropout with a fixed seed and for momentum kept between calls.
4. **Loss table:** own loss *and* right loss on 50 fixed farms, no pass mark, no "ruined".
5. **Section 5:** the table and wording of point 5 above. The number −2 for `net(x)` belongs into it: it is the most likely slip.
6. **"Link"** instead of "joint": agreed. "Three links: recorded, new, fresh."
7. **Maintenance: six rows** (PyTorch, JAX with Optax in the same row, TorchOpt, learn2learn, higher, Torchmeta). functorch: one clause at `torch.func`. EasyFSL: one clause at task samplers, with its date. The timeline drawing goes; the table says it.
8. **Cost: orders of magnitude and memory only.** What survives:
   - With 32 small tasks of equal shape, batching with `vmap` took less than half the loop's time on the processor and was over ten times faster on the card; the ranges do not touch.
   - With 4 tasks on the processor no difference can be claimed.
   - Extra memory, 32 tasks and 5 steps: 2.6, 41 and 100 MiB. These hardly depend on who shares the card.

   Not surviving: single factors for the card, card against processor, JAX against PyTorch. Print the ranges. JAX's times go to deeper reading or out.
9. **Eight sections:** join 5 and 7 ("Slopes as functions, and what they cost"), so that the libraries lead straight to the choice. Body at most 4,500 words.
10. **Overlaps.** Reptile's practice 4 has `.grad` never emptied and asks for tests; MAML's practice 4 has the missing `create_graph` and a start not reset. Practice 3 here must ask neither. In practice 1, keep the three numbers but add 2.16 (written into the start: two causes), so that it asks more than recognition. Few-shot and prototypes: no overlap. PyTorch's lesson owns buffers and in-place errors, Backpropagation the finite difference, M16 the end-point slope and its memory: links.
11. **Practice 2** (slope for the step size) is good: −21. It does *not* notice the missing `create_graph` (still −21); it does notice scoring on the trial pot (−19.65). Check that no lab shows these.
12. **Opening.** The plain answer stands in the first screen: "No, lower it. One argument is missing. You do not need a library for this, you need a test." The last section returns to the nephew.

### Is it a lesson or a checklist?

Sections 0 to 4 are a story: a wrong sign, a number by hand, a hunt. The risk lies in 5 to 8. Keep one question alive there: *who now looks after the three links?* Each tool gets one answer to that question, not a portrait. Matrix and library table are the only two large tables in the short route.

### The author's questions
1. *Link*. 2. Yes, with the clause above. 3. Six rows. 4. Title stays; the catalogue belongs to the owner. 5. Up to 14 minutes granted by the coordinator. Likely need: 7.7 used, five checks on 10 starts about 1.5, curves with both losses about 1.5, jam and `torch.func` programs under .5: **about 11.2**. 6. No: replaced by change 2.

---

## Plan for the final runs, frozen before the first of them (26 December 2026)

Used so far: 461 s (7.7 minutes). Limit 14 minutes, stop and compare at 11.5 minutes (690 s), so 229 s are left before the stop.

**Applied from the review.** All 12 changes. "Joint" is "link" everywhere: *recorded, new, fresh*. Few-shot and Prototypical Networks were read in full: no practice or word clashes; Few-shot promises that this lesson says something about libraries that deal cards, so task samplers keep one clause.

**One function for the kitchen and the network.** `programs.py` holds one outer step with a switch for each mistake. The kitchen is the same program on a "network" with one weight (`Linear(1, 1, bias=False)`), one step, alpha 0.1, half the squared miss. So the hand number tests the very function that is used on the network.

| Run | Settings | Success line | May come out otherwise |
|---|---|---|---|
| `maml_lines.py`, `kitchen.py` | theta 6, two farms | every number of section 2 and 3 within 1e-12 of the hand value; 0.31 (carried on, factors kept) and 0.26 (both slopes in the second step) printed as causes; new: adapts on both pots, by hand −0.315 | exact |
| `slopes_as_functions.py` | the same kitchen | 0.18; `autograd.grad` inside −0.6; `no_grad` −0.6; `net(x)` −2; writing into the start refused; `.data` | the kind of refusal |
| `kitchen_jax.py` | JAX in 32 and 64 bits | 0.18, −0.6; push with 1e-5 in 32 bits off by more than 0.01, with 1e-3 by less than 0.005 | rounding |
| `checks.py` | 3-16-1 tanh, 2 inner steps, alpha 0.05, momentum 0.9, dropout 0.2; starts 1 to 10 with farm sets 101 to 110; 8 farms of 8 + 8; h = 1e-5; a check notices when its number is off by more than 1e-6 (push: times 1 + size of the slope) | the right programs without chance and without averages pass everything 10 of 10. Expected pattern: the review's table. Any other count is printed and looked into, not repaired | row by row |
| `curves.py` | five programs (right, no `create_graph`, scored on the trial, inner `.backward()`, carried momentum), starts 21 to 23, 100 outer steps with Adam 0.01, the same fresh farms for all, exam of 50 fixed farms; own loss and right loss before and after | the table is shown if the right program's right loss falls in 3 of 3. Counts of starts are the only claim | any order of the programs |
| `cost.py` | the pilot run stands and is not repeated | only: processor, 32 tasks, ranges of loop and `vmap` do not touch; card, more than ten times; memory | – |

Not used in the pilots: starts 1 to 10 and 21 to 23, farm sets 101 to 110 and those of the curves.

**Cuts, in this order**, if the sum passes 690 s: (1) curves with one start, called an example; (2) no curves; (3) matrix with 5 starts.

## Results of the final runs (26 December 2026)

Every planned run was made once; no cut was needed. Raw output: `public/learn-code/meta-libs/`; `check_claims.py` compares it with the page.

| Run | Success line | Came out |
|---|---|---|
| kitchen | exact numbers | met; causes 0.31 and 0.26, adapts on both −0.315 |
| functions | 0.18 and the named traps | met; writing through `.data` is refused, but the start is already 6.80 |
| JAX | 0.18; 32-bit push off by more than 0.01 | met: 0.2027 with 1e-5, 0.1793 with 1e-3 |
| checks | right programs without chance pass, 10 of 10 | met; every count is 0 or 10. New against the review: "sum, not mean" **is** noticed by the shift (16 with 8 farms) |
| curves | right loss of the right program falls 3 of 3 | met. Carried momentum: own loss more than halves 3 of 3, right loss 5.74 → 6.40 in one run. Scored on the trial: about as good as the right program 3 of 3 |
| cost | pilot stands | ranges do not touch on the processor; card 14 times by medians, at least 9.8 between the ends of the ranges, so the page says "about tenfold or more" |

Time: 461 s of pilots and about 245 s of final runs = about 706 s (11.8 minutes). The stop line of 690 s was passed by the last planned run. The two practice and lab checks took 26 s more, start-up included. In all about 12.2 of 14 minutes.

## Answers to the 12 changes

1. Shift: derived, drawn and run. 2. Two causes for 0.84 and −6.74: in the table's text. 3. Own loss beside right loss: table in section 4. 4. torch.func: "two traps become hard to fall into", refused and silent in one table. 5. Libraries: read, version and date; averages in training mode; `detach_buffers=True`. 6. Cost: three statements, no ranking of JAX. 7. Six maintenance rows. 8. Eight sections; one question from section 5 on; opening answer as given. 9. Practice 1 with 2.16 and two causes; practice 2 is −21; practice 3 has two new faults. 10. functorch and EasyFSL one clause each. 11. No timeline drawing. 12. The nephew returns in section 8.
