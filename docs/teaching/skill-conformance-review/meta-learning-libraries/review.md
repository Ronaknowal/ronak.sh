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

## Re-review on Opus 5.5 (round 1)

Fresh closure review of 26 December 2026, as if round 1, against `dist-rr-metalibs` on port 7738 (build started 19:39:25; every topic source is older, newest `meta-libs.jsx` and `mlib-reader.css` at 09:52). The rendered page carries the current wording, including the three sentences below. Not read because they are not on disk: `closure-brief.md`, `closure-bar-addendum.md`, `fix-brief.md`. Worked from the launch brief, the rulings, the batch notes, the terms file and the skill.

**Verdict: not accepted. Three blocking defects**, all in sentences about the training table. Most of them came in with the minor-2 fix after the first closure.

### Blocking

B1. **Section 8, "In short": false sentence.** It says "One of our wrong programs halved its own loss in all three runs while the right loss grew, and judged on trial fruit it matched the right program every time." From `curves.json`, memory carried: the right loss changed by −0.56, +0.67 and −1.04, so it grew in **1 of 3** runs, not in all three. The sentence also fuses two programs into one "it" (memory carried, and judged on the trial). "Matched" is a no-difference claim (see B3). Replace with: "In short: a falling loss clears nothing. One of our wrong programs, the one that carried its memory over, more than halved its own loss in all three runs, while the right loss improved far less than the right program's and in one run grew. Another, judged on the trial fruit, ended within 0.09 of the right program in every run, ahead in two of three; three runs do not settle which is better."

B2. **Opening, second paragraph: two programs fused into one.** It says "a wrong version of this program can halve the loss it prints while the thing you actually care about gets worse, and it looks as good as the right one on held-out fruit." No single program does both: memory carried ends at 6.22, 6.40 and 6.02 against 2.79, 2.63 and 3.50, which is settled worse (+3.24, 95% t interval +1.63 to +4.85). "Looks as good as" is also a no-difference claim. Replace with: "Worse, the nephew cannot tell from his own screen. In our runs one wrong version more than halved the loss it prints while the loss you care about barely moved, and in one run got worse. Another ended within 0.09 of the right one on held-out fruit, so its printed loss gave no warning either."

B3. **Section 4, "But do not conclude …": a no-difference claim the runs do not settle.** It says "found starts about as good as the right program's, in all three runs". Paired with the right program, the right loss after training differs by +0.090, −0.086 and −0.083: mean −0.026, 95% t interval −0.276 to +0.223. That is not settled, and the rulings forbid "no difference" wording. Replace with: "The one judged on the trial examples ended within 0.09 of the right program in all three runs, ahead in two; with three runs the difference is not settled either way." Rule wording, same fix: section 5's "With 4 tasks no difference could be seen on the processor" should read "With 4 tasks the processor times overlapped, so no gain is claimed there."

Also required: `check_claims.py` passes with all three sentences wrong, because it ties no sentence of the opening, section 4's "But do not …" paragraph or section 8 to `curves.json`. Add asserts that read those sentences and recompute "in all three", "in one run grew", "within 0.09" and "ahead in two". Add "less than half" (worst ratio 250.6/519.0 = 0.483) and "about tenfold or more" (smallest end ratio 1805.1/183.9 = 9.82) as well. A mutation test (0.87 changed to 0.88) showed that the checker can fail.

### Minor (exact text)

m1. Section 1: the pot sizes appear only in the drawing, and the prose's "4 · (6 − 8)" does not say where the 4 comes from. Read: "The sour farm’s trial pot holds 2 kilos, so <M>x^2=4</M> and its slope is 4 · (6 − 8) = −8, so the corrected number is 6.8. Its big pot holds 2 kilos too: there the slope is 4 · (6.8 − 8) = −4.8."
m2. Section 6, higher: "For MAML it has to be <code>False</code>, as the documentation says." The documentation only says this is useful for MAML. Read: "For MAML it has to be <code>False</code>: otherwise the start gets no slope. The documentation points to this setting for MAML."
m3. Section 6, learn2learn: "buffer" is used before it is taught. Read: "The documentation says that parameters and buffers (stored numbers that are not trained, such as running averages; see <a href={pytorch}>PyTorch</a>) are cloned."
m4. Links lab against the section 3 table: the lab prints −1.03 and −0.32 where the table says −1.035 and −0.315. Floating rounding goes one way for the first and the other way for the second. Add a sentence under the table: "The lab rounds to two decimals."

### What holds (recomputed here)

- Hand numbers: +0.18, −0.60, miss 2.25, and practice 1 (0.405, 1.35, −0.495, 2.16), practice 2 (−21, −21, −19.65) and practice 3 (1.000; silent at 8 tasks) all re-derived by hand.
- All section 3 fingerprints and both two-cause numbers match `kitchen.stdout.txt` (0.3096, 0.26, −6.74, 6.62, 5.9231/2.2431, 6.2/2.3328), and so do the momentum pairs. The rows of `slopes_as_functions` and JAX (0.2027, 0.1793) also match.
- `checks.json` was recounted with my own reader: every count is 0 or 10 and equals the stdout and the grid drawing. Shift ranges: 0.4808 to 0.8653, 16 and 0.
- Labs: I enumerated all 126 + 40 states from my own re-implementation of the closed form. Walks stay inside their axes; at 0.9 the memory lab gives 1.0368, −1.3427 and 1.1549. Of the slider values, only 6 lies between the zeros (5.923 and 6.200). Leaks: none. 1.35, 2.16 and 1.00 occur only as values that are not answers.
- Cost: on the processor the ranges do not touch, worst ratio 0.483. On the card the end ratio is 9.82. Memory 2.6, 41 and 100 MiB.
- Library claims, each opened once at its source: learn2learn v0.2.0 `clone_module` clones a buffer only if `requires_grad`, against its "parameters/buffers/submodules" docstring. learn2learn 0.2.0 is on PyPI as an sdist only, 3 Jun 2023, with no `requires_python`. higher `patch.py` `buffer_sync` copies buffers with `clone().detach()`; `optim.py` copies the optimiser state; its docs say `copy_initial_weights=True` and "not part of the gradient tape". TorchOpt v0.7.3 `detach_buffers=True` uses `clone_detach_`, so "a separate copy" is right. The torch.func 2.16 page says "currently in beta" and names MAML's inner loop. On PyPI, torch is 2.16.0 with `>=3.11`.
- Ledger: all 34 raw-byte hashes match. Appending this section changes the hash of review.md (it was `cef62388…`).
- Shipped files contain no local paths, user names or process words. The CSS braces balance (46/46).
- Browser, one size per call through browser.sh, Edge with a persistent-profile default font:
  - 390/32: page width 390, all six tables as cards, no page error.
  - 1280/16: page width 1280, all six tables as tables.
  - At both sizes every drawing and both labs (each program and memory choice, slider at both ends) were checked with elementFromPoint and a line-crossing check. No overlap, no label outside its drawing, no line through a label. The only covers were the sticky site header over a lab taller than the window, not a page fault.
  - I looked at the wall, shift, grid, cost and both labs at both sizes; they agree with the model.

### Not checked

The 768 px width. The full maintenance table, beyond the learn2learn and torch PyPI pages. The archive banner of higher. The three papers. Re-running the PyTorch programs (memory rule; the first closure reran them). The memory-lab arrow directions only by eye. Screen reader, real phone.

## Corrections (re-review round 1)

26 December 2026, repair author. Every number below was recomputed from `curves.json`, `cost.stdout.txt`, `cost_card.stdout.txt` and the closed-form model before the wording went in. No training was run; no processor job was needed.

**Numbers checked.** All reviewer numbers hold. Memory carried over: right loss changed by −0.562, +0.665, −1.041 (grew in 1 of 3); own loss after/before 0.429, 0.395, 0.450 (more than halved in all three); the right program improved by 3.99, 3.11, 3.56, so the largest memory-carried change is 0.29 of the paired right improvement. Judged on the trial examples, paired right loss after training: +0.0896, −0.0862, −0.0825 (all unrounded below 0.09; lower in two); mean −0.026, 95% t interval −0.276 to +0.223, not settled. Memory carried over against right at the end: +3.24 (+1.63 to +4.85). Processor, 32 tasks: worst batched-high over loop-low 250.6/519.0 = 0.483 (steps 5; steps 1 gives 0.470). Card, 32 tasks: smallest loop-low over batched-high 1805.1/183.9 = 9.82 (steps 1 gives 15.7). Processor, 4 tasks: every loop range meets the batched range at 1 and 5 steps. The lab's `toFixed(2)` gives −1.03 for −1.035 and −0.32 for −0.31500000000000017, as the reviewer said.

- **B1** Section 8 "In short": replaced with the reviewer's text as worded (memory-carried program more than halved its own loss in all three runs, right loss improved far less and in one run grew; trial-judged program within 0.09 in every run, ahead in two of three, three runs do not settle it).
- **B2** Opening, second paragraph: replaced with the reviewer's text as worded. The two programs are now separate sentences.
- **B3** Section 4 "But do not conclude …": "ended within 0.09 of the right program in all three runs, ahead in two; with three runs the difference is not settled either way." Section 5: "With 4 tasks the processor times overlapped, so no gain is claimed there."
- **check_claims.py** extended (61 → 80 statements). It now finds the opening sentence, the section 4 paragraph, section 8's "In short" and the cost paragraph, and recomputes from the raw files: "more than halved … in all three", "in one run grew / got worse", "improved far less / barely moved" (each change under a third of the paired right improvement), "within 0.09" (bound = max unrounded gap rounded up, gap checked strictly below it), "ahead in two", "not settled" (t interval holds 0), "less than half" (0.483 < 0.5), "about tenfold or more" (9.82 > 9.5) and "processor times overlapped". It also checks the m1 sentence against the model's pot sizes and the m4 note. An optional argument checks another copy of the page. It fails on each of nine changed copies (0.09→0.08, two→three twice, one run→all three, "more than halved"→"halved", "less than half"→"less than a third", "tenfold"→"twentyfold", "in one run got worse" dropped, 2 kilos→3 kilos) and on copies with the old opening or the old section 8 put back. It passes on the page.
- **m1** Section 1: reviewer's sentence as worded (2-kilo trial pot, <M>x²=4</M>, 2-kilo big pot).
- **m2** Section 6, higher: "For MAML it has to be False: otherwise the start gets no slope. The documentation points to this setting for MAML."
- **m3** Section 6, learn2learn: "buffers (stored numbers that are not trained, such as running averages; see PyTorch)" with the link to the PyTorch lesson.
- **m4** "The lab rounds to two decimals." added under the section 3 table.

**Departures.** None from the reviewer's wording. Note: B2's "one wrong version" keeps the word "version" in the sense of a variant of the program, as the page used before; it is not process wording.

**Checks.** `python -B check_claims.py`: 80 statements agree. `node scripts/find-jsx-comma-text.mjs` on the page: clean. One-lesson build `dist-metalibs-fix` on 7741 (459 MB peak); one browser call at 390 px with a 32 px default font through browser.sh: page 390 of 390, all changed sentences render as written (KaTeX x² = 4 renders), 4 figures and 154 lab states with no small, outside, overlapping or crossed label, no literal undefined/NaN, 0 page errors; control gaps 237 and 143 px against an 844 px window. The only "scrolls" lines are code blocks (pre), as before. `npm run check:content` passed. Server stopped by its pid, port free, dist deleted. `ledger-row-proposal.json` regenerated: revision 2, the ledger's revision-1 row kept in previousRevisions; of 33 hashed files only `meta-libs.jsx` changed.

**Not checked.** 768 and 1280 px (one browser call was allowed); the rest as in the re-review.

## Re-review recheck (round 2)

26 December 2026, against `dist-rr2-metalibs` on port 7744 (build started 20:00:02). The newest source is `meta-libs.jsx` at 19:54:21, so it is older than the build, and the built chunk carries the new wording.

**ACCEPT.** B1 to B3 and m1 to m4 stand on the page as asked. I found no regression and nothing wrong for a learner.

- **B1, B2, B3** (section 8, opening, section 4, and section 5's "overlapped"): they now match `curves.json` as I recomputed it in round 1: grew in 1 of 3 runs; within 0.09 (largest unrounded gap 0.0896); ahead in 2 of 3; interval holds 0, so not settled. The two programs are now in separate sentences everywhere.
- **m1 to m4**: in place. The m1 math is built as `x^2=4`. The m2 and m3 wording is as given; the m4 note sits under the table.
- **`check_claims.py`**: 80 statements agree. I made five changed copies of my own, different from the author's nine: "in one run grew" → "in two runs grew", "two of three" → "three of three", "got worse" dropped, 0.09 → 0.05, "overlapped" → "differed". Each one fails, so the checker can fail and is tied to these sentences.
- **Ledger proposal**: revision 2, with `previousRevisions` kept (1 entry). All 33 raw-byte hashes match the files on disk.
- **Browser, 390/32, one call through browser.sh**:
  - Page width 390, all six tables as cards, no page error. The old sentences are gone from the rendered text.
  - Every drawing and both labs (each choice, slider at both ends): no label is overlapped, outside its drawing or crossed by a line. The only covered labels sit under the sticky site header.
  - I looked at the wall drawing.

**Minors, not blocking.** Both come from my own round 1 wording:
1. Section 1. Replace "Read the sour farm from top to bottom. The sour farm’s trial pot holds 2 kilos, so <M>x^2=4</M> and its slope is 4 · (6 − 8) = −8, so the corrected number is 6.8." with "Read the sour farm from top to bottom. Its trial pot holds 2 kilos, so <M>x^2=4</M> and the slope is 4 · (6 − 8) = −8; the corrected number is 6.8." Then change "Its big pot holds 2 kilos too" to "The big pot holds 2 kilos too".
2. Section 6, higher: "gets no slope" now stands twice. Replace "For MAML it has to be <code>False</code>: otherwise the start gets no slope. The documentation points to this setting for MAML." with "For MAML it has to be <code>False</code>, the setting the documentation points to for MAML."

**Not checked in this round:** 768 and 1280 px.

## After re-review round 2 (editor)
Both round-2 minors applied in section 1 and section 6; check_claims.py lines 34-35 updated to the new sentences; 80 statements agree. Accepted (revision 2).
