# Meta-Learning Libraries: review record

## Author record (26 December 2026)

**Scope.** Row M43: which lines decide whether a program computes MAML's outer slope; mistakes that print a wrong number without an error; checks that find them; torch.func and JAX; time and memory; what learn2learn, higher and TorchOpt look after; upkeep; when a dozen own lines are enough. Design, claim ledger, design review, frozen plan, results and answers to the 12 changes: `research.md`.

**Story as built.** The nephew's program tells the cook to raise the sugar; the number by hand says lower it (1). Three links: recorded, new, fresh (2). Each mistake leaves its own number (3). Five checks for a network, and why a falling loss is no proof (4). Slopes as functions: what is refused, what stays silent, what it costs (5). Who looks after the links in three libraries, and what else they bring (6). Dates and versions (7). The nephew adds one argument (8). Six practices (9).

**Files.** `src/learn/data/topics/meta-libs.jsx`; `src/learn/components/lesson-labs/meta-libs-reading-flow/`; `src/learn/data/mlib-model.js`; `public/learn-code/meta-libs/`; one line in `src/learn/data/lesson-manifest.json`.

**Checks and how to repeat them** (from the repository root; PLAYWRIGHT = folder of that package)
| Check | Command |
|---|---|
| page numbers, tables and drawings against the saved results | `python -B docs/teaching/skill-conformance-review/meta-learning-libraries/check_claims.py` |
| both labs against the PyTorch program, all 166 states | `node .../check_model.mjs <file>`, `python -B .../check_model.py <file>` |
| practices 1 to 3; code of practice 3 as printed and repaired | `python -B .../check_practice.py` |
| programs and outputs as rendered, links, section ids | `node .../check_rendered.mjs <url>` |
| text, formula leftovers | `node .../check_page.mjs <url> <file>` |
| layout, labels, lab states | `node .../browser_check.cjs <url> <width> <root font> <folder>` |

**Results of the checks.** 61 statements about numbers agree with the saved results. Labs and PyTorch: largest difference 1e-15 over 166 states. Practice 3: the printed code gives 1.000 and 0.08 with 4 tasks, the repaired code passes all five checks, each fault shows alone; practices 1 and 2 come out as printed. Programs and output on the page equal the files; all links to lessons and files work; section ids agree. Layout at 390, 768 and 1280 px with a root of 16 and 32 px: 4 drawings, 154 lab states, no page errors, only code blocks scroll. Every drawing and both labs were looked at in all six sizes. The repository check and `check:content` pass. About 4,500 words. After the last browser run one sentence was shortened and the build repeated, not the browser checks.

**Changed after the plan or after seeing results.** The review expected "sum, not mean" to pass all checks; the shift notices it. The page says so. What passes all five is a wrong step size or one step too few. No planned run was changed or repeated.

**Limits.** The networks are tiny and the farms are made up. Three starts for the training table; the page claims only counts and says that a wrong program can find good starts. Times come from one shared machine. learn2learn, higher, TorchOpt, Torchmeta and Optax were read, not run; whether the old packages install with today's PyTorch was not tried. The report about Colab is one user's issue.

**Not checked.** The three papers were read as summaries only. PyTorch 2.16 was read about but not run (2.6.0 was). No screen reader or real phone was used, and no real learner has tried the lesson.

## Closure (26 December 2026, independent reviewer, round 1)

**ACCEPT.** Nothing found that blocks closure. Seven minor points are listed at the end; none of
them is wrong for a learner.

Reviewed against the fresh production build in `dist-review-metalibs`, served at
`http://localhost:7666`, built at 08:39:01. Every topic source is older than the build: the latest
is `meta-libs.jsx` at 08:37:00, then `MlibFigures.jsx` 08:27:46, `MlibLabs.jsx`, `MlibShared.jsx`,
`mlib-model.js` and `mlib-reader.css` at 07:30, `public/learn-code/meta-libs/` at 07:34 and
earlier. The built chunk carries the current wording ("about tenfold or more", "from 5.74 to 6.40",
"between 0.48 and 0.87"), so the page I checked is the page as it now stands.

### Programs rerun here (PyTorch 2.6.0+cu124, JAX 0.7.2, Python 3.12.8, one thread)

`maml_lines.py`, `kitchen.py`, `slopes_as_functions.py`, `kitchen_jax.py`, `checks.py` and
`curves.py` were run again from a copy of the folder, so the shipped `checks.json` and
`curves.json` were not touched. Every one reproduces its `*.stdout.txt` exactly, apart from the
final `seconds` line and the line ending: `checks.py` printed the same seventeen rows of counts,
all 0 or 10, with the same shift range, and `curves.py` the same fifteen lines to the last digit.
The only thing on stderr is PyTorch's memory warning for `.backward(create_graph=True)`, which
never reaches stdout. `importlib.metadata` confirms that learn2learn, higher, TorchOpt, Torchmeta,
Optax, EasyFSL, functorch and Betty are **not installed here**, so "read, not run" is honest.

### The five checks, re-implemented independently

I wrote my own outer step and my own five checks from the page's words alone (only the farm and
network builders are imported, so the data match) and ran them on starts 1 to 3.

- Every verdict agrees with the drawing: the push catches the missing record, the detached copy,
  the start written into and the inner `.backward()`; the order catches memory carried to the next
  task; asking twice catches memory kept between calls; the company and the shift catch adapting
  on both pots; the shift alone catches judging the trial examples.
- **"sum, not mean" is caught by the shift: 16.0000 at every start** with 8 farms. The author's
  correction of the design review is right, in my own code as well as in a rerun of `checks.py`.
- The shift for "adapts on both" came out 0.8360, 0.7287, 0.7225 at starts 1 to 3, the same numbers
  as `checks.json`; "between 0.48 and 0.87" is the range over all ten starts.
- Wrong programs that pass all five: inner step 0.08 and 0.02 in place of 0.05, one inner step
  instead of two, three instead of two, a flipped step sign, and an inner loss summed over examples
  instead of averaged (a disguised step size). All print shift exactly 2.0000 and nothing else. The
  page says this plainly in section 4 — "They do not notice a wrong step size or one step too few …
  Only the number by hand finds those" — so the limit is not hidden.
- The worst leak the page does not name, adapting on the judged examples only, is caught by the
  company and by the shift (0.12, 0.04, 0.08).

### The shift and its condition

Derived here. With prediction p, answer y and miss e = p − y, raising the answer by one gives
(e−1)², lowering it (e+1)², and (e−1)² + (e+1)² − 2e² = 2 for every e, so the mean over the judged
examples is 2 — **provided the prediction does not move with the answers**, which holds exactly
when neither the adapting nor the normalising has read them. For a loss that puts weights w_j on
the judged examples the sum is 2·Σw_j: hence 16 when eight tasks are added instead of averaged, and
1 in practice 3, where each of four tasks is divided by eight examples. For the page's own example
the condition holds and the number is 2.0000 for every right program at all ten starts. The drawing
agrees: with a miss of 0.6 the bowl is 2.56, 0.36 and 0.16, and the middle of the chord lies
exactly 1 = 2/2 above the bowl, as its caption says.

### Versions, dates and maintenance, checked at each project's own source

Read today from the PyPI JSON pages and the GitHub API. Every cell of the table in section 7 is
confirmed: torch 2.16.0 of 17 Dec 2026, `requires_python >=3.11`; jax 0.12.2 of 21 Dec 2026,
`>=3.12`; optax 0.2.9 of 11 Nov 2026, `>=3.10`, last commit 23 Dec 2026; torchopt 0.7.3 of
10 Nov 2023, `>=3.8` and `torch>=1.13`, wheels cp38 to cp311, last commit on main 2 Jul 2024;
learn2learn 0.2.0 of 3 Jun 2023, source only, no declared Python version, last commit on master
3 Jul 2023; higher 0.2.1 of 14 Jul 2020, last commit 26 Oct 2021, repository archived; torchmeta
1.8.0 of 20 Sep 2021 with `torch <1.10`, last commit 20 Sep 2021; EasyFSL 1.5.0 of 25 Sep 2023, as
the task-sampler row says. learn2learn issue 433 was opened on 12 Mar 2025, is open, and its log
shows Colab's Python 3.11. Two things could not come from an API: the archive date, which I read on
the repository page itself ("archived by the owner on Oct 31, 2023"), and PyTorch's last commit,
which is now 26 Dec 2026 rather than 25 — the table is dated, so that is the table ageing, not an
error.

The three library excerpts were checked against the source files: `learn2learn/utils/__init__.py`
at tag v0.2.0 clones a buffer only `if … is not None and … requires_grad` while its docstring says
"parameters/buffers/submodules"; `higher/__init__.py` has `copy_initial_weights: bool = True` with
the words "not part of the gradient tape" and recommends `False` for MAML; TorchOpt's own
`examples/few-shot/maml_omniglot.py` at v0.7.3 does pass `detach_buffers=True` and recovers both
state dicts inside the loop. All three blocks carry "(not run here)" in their file name and the
paragraph above them gives the date. All seventeen outward links answer 200.

### Cost

Recomputed from `cost.stdout.txt` and `cost_card.stdout.txt`. Processor, 32 tasks and 5 steps:
vmap 241 to 251 against 547 to 575 and 519 to 584, so the ranges do not touch and the worst ratio
is 2.07 — "less than half the time" holds even at the ends. Card: the medians give 14.5 and 19.3,
and the ends of the ranges give 1805/184 = **9.81**. "About tenfold or more" therefore rounds 9.8
up by two per cent inside the word "about", and it is the floor rather than the middle, so the
claim is honest and conservative. Memory 2.6, 41.0 and 99.6 MiB, printed as 2.6, 41 and 100. The
three agreed statements are the only cost claims the page makes: no card-against-processor factor,
no JAX timing and no first-order speed claim appears anywhere.

### The training result

`curves.json` reproduced exactly. Every own loss falls in all three runs; with memory carried over
the own loss falls by more than half each time (18.8→8.08, 36.4→14.4, 22.4→10.1) while the right
loss goes 6.78→6.22, **5.74→6.40** and 7.06→6.02; and the program judged on the trial examples ends
at 2.88, 2.54, 3.41 against the right program's 2.79, 2.63, 3.50 — as good or better in 3 of 3.
The point has its own small table in section 4, the sentence that a falling loss does not clear a
program, the warning not to conclude that a wrong program finds bad starts, and a line in
Readiness. It is not restated in the opening or in section 8 (minor 2).

### The simple rival

Every row of "What is left for a library to do" names the few lines of one's own beside the
library, and section 6 closes with "a library does not remove the links. It moves them". Section 8
says a library earns its place with "optimisers that remember, slopes from the end point, and ready
tasks" — exactly the three cases — and the opening and Readiness say the same. There is no place
where a library is recommended without the plain alternative beside it.

### Labs

I enumerated every reachable state from `mlib-model.js` itself: 6 programs × 21 wall values = 126
for the links lab, and 2 memories × 10 momenta × 2 orders = 40 rows for the memory lab, **166** in
all, and checked each against PyTorch autograd written here from scratch: largest difference
1.03e-15. The momentum pairs 1.0368 fresh, −1.3427 and 1.1549 shared also come out by hand. Both
initial states match their controls and the sentence before them. The flow check "6 lies between
the two: the programs point in opposite directions only there" is exact — of the twenty-one slider
values, 6.00 is the only one at which the right and the nephew's program disagree. No state is
shared between the two labs.

**Leaks.** No practice answer is reachable. Practice 1's farms (1/1 kg needing 9, 2/3 kg needing 5)
are offered by no lab; −21, −19.65, the 1.000 and the 0.08 of practice 3 appear nowhere. Three
printed values coincide numerically with practice-1 numbers at other wall settings of the lesson's
own farms (the right slope 1.35 at wall 6.5, a miss of 2.16 at wall 8.25); they say nothing about
which program produced which number, so they are coincidences, not leaks. In the body "0.405"
occurs once, as the batch-norm slope in the deeper branch, and "2.16" once, as the PyTorch version.

### Practices

All six solved here. 1: 0.405 right, 1.35 the missing record, −0.495 the wrong pot, 2.16 the start
written into with its two causes — by hand and by `check_practice.py`. 2: −21, still −21 without
the record, −19.65 on the trial pot. 3: as printed with 4 tasks the five checks give shift 1.000
and company 0.0793; with 8 tasks shift 2.000, so the fifth check is silent, as the solution says;
the repaired code passes all five at both sizes, and each fault shows alone. 4, 5 and 6 are
qualitative and their answers agree with the matrix and with section 7. No practice repeats MAML's
practice 4 (missing `create_graph`, start not reset) or Reptile's practice 4 (`.grad` never
emptied).

### Borders

M13 MAML, M14 Reptile and M16 iMAML each link forward to this lesson ("tools that do the
bookkeeping", "tools that differentiate through solvers"), and this lesson links back to M13, M15
as Meta-SGD, M16 and M32 Learned Optimizers. Outside their reference lists none of those lessons
teaches `torch.func`, `functional_call`, the five checks or any library, and no statement
contradicts this page.

### Layout, at six sizes, looked at

One browser pass over 390, 768 and 1280 px, each with a real 32 px and a real 16 px default font
(Edge persistent profile), direct load of the topic URL, full scroll, `document.fonts.ready`
awaited, every lab control driven to both ends and every slider step swept (154 state readings per
size), with my own checks for label size, labels leaving their box, labels overlapping, strokes and
fills running through labels, sideways scrolling, elements sticking out, and words broken in the
middle:

- **No label defect of any kind**, at any size, in any figure or lab state. The narrow bar holds:
  the canvas sizes labels at `max(12.1, min(0.9·root, width/23.7))` px, so nothing can fall under
  12 px.
- Page `scrollWidth` equals the window at every size; **no console or page error** at any size.
- Nothing scrolls sideways except the `<pre>` code blocks, which is the known shared follow-up.
- Control gaps are small: at most 237 px to the drawing and 231 px to the readout at 390/32, 230
  and 216 at 768/32 and 1280/32 — far inside one viewport height.
- Tables: at 390 px with a 32 px font all six fall back to labelled cards; at 768/32, 390/16 and
  768/16 only "Where to start" does; at 1280 all stay tables. None scrolls.
- I looked at the rendered pictures: the wall at 390/16, 390/32 and 768/32, the shift at 390/32,
  the grid at 390/16 and 768/32, the cost at 390/16, 390/32 and 1280/32, and both labs at 390/32
  and 1280/32, including the links lab at both ends of its slider for each of its six programs.
  They are correct, legible and uncluttered; the memory lab's arrows match the model (the sweet
  farm walks left when it goes first and right when it follows the sour farm), and the
  "milliseconds" label that an earlier run of the author's had reported as outside its box is
  inside at every size now.
- The two "broken word" reports of my scan ("K-shot", "N-Way", "Meta-SGD", "meta-learning") are
  line breaks after a hyphen, which is ordinary typography, and the "literal null" reports are an
  artifact of my own scan reading `aria-label` from the key's decorative SVGs. Neither is a page
  fault.

`check_rendered.mjs` and `check_page.mjs` also ran here: `maml_lines.py`, its output and
`five_checks.py` are identical on the page to the files; every topic link exists in the navigation
and every `/learn-code/` link exists on disk; the twelve section ids agree with the `sections`
export; no KaTeX error and no TeX leftover; no `*-example-NN` file name; 4,496 words.

### Repository, hashes and shipped files

All 33 raw-byte SHA-256 hashes in `ledger-row-proposal.json` recomputed and equal, and no file of
the bundle is missing from the list. `npm run check:repository` and `npm run check:content` both
pass, run after the last source edit. `check_claims.py` prints "61 statements agree with the saved
results" on a plain Windows console at code page 65001 and at 1252. `node
scripts/find-jsx-comma-text.mjs` is clean on all four source files; a scan for JSX line-break
run-ons finds none; `mlib-reader.css` has balanced braces (47/47) and no `@container` block. No
local path, user name, temporary folder or `localhost` occurs in any shipped file. No green or
olive. No revision or process word in learner-facing text — "recorded" is the lesson's own name for
its first link.

### Minor points (none blocking)

1. Section 4, after the training table: "Every loss falls in every run" is literally false for the
   right-loss column of the last row, which the very next clause then reports (5.74 → 6.40). Read
   "Every own loss falls in every run".
2. The sharpest result of the lesson — a wrong program can train to a loss as good as the right
   one's — stands in section 3, in the section 4 table and in Readiness, but not in the opening or
   in the closing summary of section 8. One clause in the opening ("and its loss will fall") would
   carry it.
3. Section 5 table, row "net(x) in place of functional_call(net, w, (x,))": the `miss` function
   shown just above is used both for the inner slope and for the judged loss, and replacing the
   call in both would give 0, not −2.00. Say "in the inner loss", which is what the program does.
4. Section 3: "the second step uses −8 + 1 = −7 in place of 1" — there is one inner step per farm
   here, so "the second farm's step" is clearer and matches the table row above it.
5. The same program is called "corrected number detached" in the section 3 table and "detached
   copy" in the drawing of section 4.
6. `public/learn-code/meta-libs/README.md` says a PyTorch warning "was left out" of the saved
   output. That warning goes to stderr and was never in stdout; as written it reads as though the
   saved output had been edited, which the reruns show it was not.
7. Dead rule: `mlib-reader.css` line 49 styles `p.mlib-deeper`, a class no component uses.

### Not checked

The three papers, which the author read as abstracts only. The libraries themselves, which are not
installed here and were not run. Whether the old packages install with today's PyTorch. No screen
reader, no real phone, no real learner.


## After round 1 (editor)

All seven minors are done: "Every own loss falls", the inner-loss clause in the section 5 row, "the second farm step", "detached copy of the corrected number", the README sentence about the stderr warning, the dead CSS rule, and the sharpest result now stands in the opening and in section 8 as well as section 4 and Readiness.
