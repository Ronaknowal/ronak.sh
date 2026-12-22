# VQ-VAE & Discrete Latent Spaces: review record

## Author record

Topic `vq-vae-discrete-latent-spaces`, revision 1, full mode, new lesson. Author: the
lesson-authoring agent, 18–22 December 2026 (the run was interrupted by an API error and resumed
from the files on disk). This section is the author's own record, not an independent review.

**Scope.** No catalogue blueprint existed; the author drafted one at the top of
[research.md](research.md) and did not edit shared curriculum files. The lesson starts where the
VAE lesson stops (holes, posterior collapse, a discrete code with no slope — VAE §4, §9, §11) and
covers: anatomy of a VQ-VAE on one digit (§1); nearest-row lookup by hand and by matrix product,
linked to k-means (§2); the straight-through estimator, the three loss terms with stop-gradients, a
worked gradient and the line lab (§3); the bound log p(x) ≥ log p(x | z_q) + log p(k) and the
constant KL under a uniform prior (§4); NumPy and PyTorch implementations matched on one state, the
trained codebook and codebook size against error (§5); dead rows, restarts, moving averages and the
codebook lab (§6); four priors over codes and their bound (§7); a sampling audit with fidelity,
coverage and copies, and two labs (§8); a deeper section on VQ-VAE-2, residual VQ (routed to the
multimodal tokenization lesson), finite scalar quantisation (run), Gumbel-softmax/dVAE, the rotation
trick and VQGAN (§9); seven practice tasks; shared endings. The hierarchical/conditional VAE lesson
was registered in the manifest by a parallel author while this lesson was written, so it is linked
without "(planned)" and without an anchor; latent diffusion and autoregressive image models are
linked as planned.

**Files.** Topic `src/learn/data/topics/vq-vae.jsx`; drawings and labs in
`src/learn/components/lesson-labs/vq-vae-reading-flow/` (VqShared, VqModel, VqFigures, VqLabs,
vq-reader.css), reusing the drawing primitives of `vae-reading-flow/VaeShared.jsx` and
`vae-reader.css` without changing them; browser models `src/learn/data/vq-vae-models.js`;
programmes, outputs, JSON results, README and data-provenance in `public/learn-code/vq-vae/`.
Manifest entry added (`"vq-vae-discrete-latent-spaces": "./topics/vq-vae.jsx"`). No shared
component, CSS, ledger, registry or handoff edited.

**Data.** scikit-learn's bundled digits (UCI, CC BY 4.0), the split of the autoencoder and VAE
lessons; made-up hand examples. Nothing downloaded or installed. All programmes run on CPU.

**Computational checks (actually run here; Python 3.12.8, NumPy 2.4.4, PyTorch 2.6.0 CPU,
scikit-learn 1.7.2).** Every programme's stdout is saved verbatim as `<name>.py.stdout.txt`.
`vqvae_torch.py` took tens of minutes on one thread under load and was run once (its stdout was
captured to the scratchpad and copied); the four other programmes were rerun after comment-only
edits and their stdout and `code-priors.json` compared byte for byte (identical). Independent
checks inside the programmes: matrix-product lookup equals brute force and `torch.cdist` on 10,000
points; hand straight-through gradients equal autograd; each NumPy backward gradient equals a
central difference of the term it comes from (the reconstruction term's true derivative in an
encoder weight is 0, shown beside the straight-through value); NumPy and PyTorch losses equal to ten
decimals and gradients within 1e-16 on one state. Further author checks in [checks.py](checks.py)
([output](checks.stdout.txt)): standard errors of the prior-cost differences, binomial errors of
the off-data rates, untrained encoder output range, costs of the lab's example codes, practice
arithmetic, and off-data rates of copied versus other network samples. Practice 7's reference run
is in [practice-runs/](practice-runs/).

**Practice leak check.** [leakcheck.py](leakcheck.py) scans every practice setup and answer phrase
against the body outside the practice section, all programmes, outputs and docs, the lab sources
and every saved lab readout of the sweeps. Only substring false positives (15.84 containing 5.8;
Python 3.12.8). No lab can set the codebooks, points or counts of practices 1, 2 and 5 (the line
lab's rows and target are fixed; the codebook lab uses the trained outputs).

Browser checks are listed under "Checks" below as they were run.

**Known limits and open items.**
- The prior over codes is counted tables and a 6,256-weight network, not a PixelCNN or transformer;
  the code has four positions. Said in the lesson.
- The network prior copies training codes in 30% of samples; the lesson reports this beside its
  fidelity.
- The per-quarter pseudo-count chosen (3) is the edge of the grid tried; validation costs differ by
  0.005 nats across the grid, said in the lesson.
- Code-plane numerals sit over the coloured encoder-output dots (haloed), as in the VAE lesson's
  accepted code plane; the label checker lists these as fill-under-label by design.
- No independent design review before implementation (as for the VAE lesson); the independent
  reviewer covers it.

## Checks

All on the final build of 22 December 2026 (`dist-new-vqvae`, port 7256, build log clean), Edge
through Playwright with persistent profiles whose default font is 16 or 32 px, page loaded
directly. Scripts are adapted from the VAE closure checker (session scratchpad `vq-vae/check/`);
results are saved here as [browser-checks.json](browser-checks.json) and
[browser-lab-sweeps.log](browser-lab-sweeps.log).

| Check | Widths / font | Result |
| --- | --- | --- |
| Console errors, page overflow, figures and tables wider than the column | 390/32, 768/32, 1280/16, 1280/32 | 0 errors; no overflow; nothing wider than the column; 12 drawings and labs render |
| Sideways scrollers | same | only programme `pre` blocks (none at 390/32) |
| Clipped words (text-rect check) | same | 0 |
| Raw TeX outside code; literal undefined/NaN/Infinity/null | same | none (the only hits are `\n` inside printed Python) |
| Smallest drawing label | 390/32, 768/32, 1280/16 | 14.8, 28.8, 14.4 px |
| Label checker (stroke, arrowhead, fill under label, overlap, outside) on every page drawing | same | clean except the code-plane numerals 0–15 over the encoder-output dots (haloed, by design, as in the VAE code plane); a first pass found 19 issues (lookup labels, graph box borders through subscripts, sweep labels and axis titles, usage title, prior-lab labels), fixed by shorter labels, ring-slot placement, taller boxes and moved titles |
| Mid-word breaks | same | only at hyphens and in file names with break points |
| Control-to-change gap | 390/32 (844), 768/32, 1280 | largest 607 px at 390/32 after the codebook lab's controls were reduced and the prior lab split in two (first pass: 1,092 px) |
| Lab sweeps: line lab every z_e step (0.01) × β ∈ {0, 0.25, 0.5, 1, 2} plus every β step at z_e = 0.9; codebook lab both starts × both updates × restarts × 0/10/110/…/410 steps; prior lab four priors × 6 draws; own-code lab every index of every quarter | 390/32, 768/32, 1280/16 | 2,547 / 49 / 25 / 65 states per width, 0 label issues, 0 console errors (a first pass found the tangent line running into the "decoder loss" title at z_e near −2.5; the tangent is now clipped to the plot) |
| Prose against lab states | — | every lab number quoted in §3 and §8 read from the saved readouts (−2.9, +0.15, 0.39, 2.103, 0.122; β threshold between 0.35 and 0.4; 1.05 → 0.73 → 0.9; [15, 8, 5, 2] 16.54 / 16.1 / 14.61 bits; row 6 10.74 on the data; row 4 12.72 off). The codebook-lab walkthrough was rewritten after the sweep showed that "begin near" starts with only 7–9 rows in use and reaches 15–16 by a few hundred steps |
| Practice leak scan ([leakcheck.py](leakcheck.py), [output](leakcheck.out.txt)) | — | no leak; hits are substrings (15.84, 3.12.8) and line-lab z_e positions such as −1.15 and −1.45, which come from a codebook and target the practices do not use |
| `node scripts/find-jsx-comma-text.mjs` (topic and lab files) | — | no findings |
| Process-word scan | — | "unchanged", "earlier", "frozen" replaced in learner text and comments |
| `npm run check:content` | — | passed |
| Programmes rerun after comment edits | — | stdout of four programmes and `code-priors.json` byte-identical |

Screenshots of every drawing at 1280/16 and 390/32 were looked at; they are working files in the
scratchpad, not kept in the repository.

## Closure (round 1, 22 December 2026)

Independent closure reviewer; I did not write this lesson. No earlier independent review existed, so
round 1 covers the whole lesson and the drafted blueprint. Server http://localhost:4796
(dist-review301, build start 13:41:15); every topic source is older than the build, and all files of
`public/learn-code/vq-vae/` are byte-identical to the built copies. Evidence: session scratchpad
`closure/vqvae1/` (`chk.cjs`, `extra.cjs`, `sim.mjs`, `run/chk.py`, `run/cop.py`, `torchrun/`, `out-*`).

**Verdict: not accepted. Five blocking defects.**

### Blocking

1. **[A] §8: exact copies are read as memorisation without the baseline, and the baseline reverses the
   reading.** (`vq-vae.jsx` line 123, the "copy" FlowCheck at the end of §8, practice 6 solution,
   `data-provenance.md` last section.) In `vq-models.json`, 103 of the 271 test images (38.0%) and 96
   of the 269 validation images (35.7%) have exactly the code of some training image. The network's
   30.0% (31.2% in my 6,000 draws) is below what genuinely new digits do, so it is not evidence of
   memory. The codes are short (16 bits, 991 distinct training codes). The quoted 1.1% against 20.3%
   reproduces (1.3% and 20.3% in my draws), but the same split holds for unseen test digits: 0% off
   the data among matches, 8.3% among the rest. False as written: "part of the network's fidelity
   comes from returning codes it has seen … less than its headline rate suggests" and "it shows only
   that the prior remembers training codes". Fix: print the held-out match rate in `code_priors.py`
   and show it beside the copies column; rewrite the paragraph and FlowCheck around it (a match rate
   means copying only when well above the held-out rate; here it is not; compare the 20.3% with 8.3%);
   add the held-out baseline to practice 6 and correct the provenance sentence. Print the 1.1%/20.3%
   split in the programme too, instead of citing the "research record", which learners cannot open.
2. **[A] Codebook lab: switching the update to "averages" throws the rows back to their starting
   places.** (`vq-vae-models.js` `codebookStep`.) The gradient branch never updates `count` and
   `total`, which still hold the start. After "begin wide" and 100 gradient steps, one averages step
   moves ten rows by 0.10 to 0.91 (a gradient step moves them about 0.01), leaves every row within
   0.10 of its start, and raises the mean squared distance from 0.546 to 0.849; after 400 steps,
   0.403 to 0.828. In the browser the lab goes 0.546 → 0.656 after "10 steps". §6 tells the reader
   to do exactly this and says the rows "settle a little differently". A row that had moved and then
   lost its outputs would also jump, against "the unchosen ones still do not move". Fix: in the
   gradient branch set `total[k] = next[k] * count[k]` for every row (or re-seed the averages from the
   current rows when the rule changes), then recheck the walkthrough and sweep rule switches mid-run.
3. **[A] §4: wrong reason for the commitment term.** "the codebook and commitment terms are not part
   of the bound at all, they exist only because the straight-through copy gives the codebook no
   gradient" is true of the codebook term only. The commitment term sends the codebook nothing; §3
   says it keeps encoder outputs near their rows. Fix: give each term its own reason.
4. **[A] Practice 7 solution: conclusion contradicts its numbers.** "27% to 39% of samples were off
   the data, worse than the unconditional chain's 33.7%": the range straddles 33.7%, and that run
   averages 34.7%, one point away with a standard error of about 1.5. Four more seeds gave 39.3, 37.4,
   36.4 and 35.2%. Fix: quote the average, say one run does not separate it from 33.7%, or report
   several seeds.
5. **[C] §3 graph omits one of the three loss gradients.** The lead-in says "Here is where each
   gradient goes", but the drawing has only the copied and codebook arrows; the commitment gradient
   to z_e is not drawn or mentioned until after the loss. Fix: add a labelled commitment arrow into
   z_e and name it in the walkthrough and aria-label, or limit the lead-in and add the third arrow in
   a drawing beside the loss.

### Minor

1. §3 FlowCheck prompt renders raw "z_e".
2. §7 "computed in the research record": drop the pointer or print the standard errors.
3. §9: latent diffusion is marked "(planned)" but is now in the manifest.
4. Index j means a codebook row in §2's argmin and a quarter in §3's loss. It is redefined where used;
   a different letter for quarters would be cleaner.
5. §3 "found results robust from 0.1 to 2.0; so does this lesson" reads as if the lesson tested the
   range. Say "this lesson also uses 0.25".
6. §6 "With γ = 0 this sets each row to the mean of its outputs": only for rows chosen in that batch
   (otherwise 0/0).
7. §8 "against 10.0% for the VAE": each model has its own yardstick (0.1670 and 0.1657); say so.
8. Usage figure: "+ restarts" and "+ moving averages" read as cumulative; the third run has no restarts.
9. Line lab: at z_e = 0.9, β = 0.25, the state the text walks through, the step arrow is hidden
   because it is shorter than 6 units. The dotted target line has no label.
10. §5 gives 1,004 distinct codes (NumPy model); §§7–8 use the PyTorch model, which has 991.
11. Run time: the `vqvae_torch.py` docstring says about 10 minutes, the README tens of minutes; it took
    4 min 26 s here on one thread.
12. Blueprint: outcome 7 and the "copy training codes" misconception need the baseline of blocking
    item 1. No independent design review was done before implementation.

### Judgements asked for

- **Numeral exception: accepted.** The numerals 0–15 on the code plane are bold, haloed, beside their
  own squares and readable at 390/32, 768/32 and 1280/16; no line crosses them.
- **Constant KL (§4): correct.** The one-hot posterior and the uniform prior are both stated, and
  −4 log 16 = −11.09 is right.
- **Loss terms (§3): correct** in the equation, text, worked example and both programmes, apart from
  the drawing (blocking 5) and §4's reason (blocking 3).
- **Moving averages do not revive dead rows: correct** for the update shown. In the plain far-start run
  all 11 dead rows are exactly at their starting values.
- **Drafted blueprint: conforms** to the stored schema; prerequisite titles are exact, every outcome is
  taught, and the claim ledger and implementation owners are present (see minor 12).

### Checked and correct

- All five programmes rerun, including `vqvae_torch.py`: stdout matches the shown output, and
  `vq-models.json` and `code-priors.json` are byte-identical. The practice 7 run reproduces.
- Practices 1–5 recomputed by hand and correct. All practices read against the body, drawings,
  programmes and lab readouts: no answer given away. The 24 ledger hashes match.
- Layout at 390/32, 768/32, 1280/32 and 1280/16 on direct load: no page overflow, clipped words or
  console errors; smallest drawing label 14.4 px; largest control gap 607 px. Only code blocks scroll
  sideways (known shared follow-up).
- Lab sweeps at 390/32, 768/32 and 1280/16: 2,547, 49, 25 and 65 states per width, no label issues.
  These sweeps never switch the update rule mid-run; blocking 2 came from a separate check.
- All 19 internal links resolve, with their anchors. The JSX comma scan is clean.
- Statements about papers were compared with the claim ledger and general knowledge; the papers were
  not reopened.

## Corrections (after closure round 1)

### Blocking

1. **§8 copies read without a baseline.** `code_priors.py` now prints the held-out baseline (991
   distinct training codes; 96 of 269 validation and 103 of 271 test images match a training code
   exactly; off the data 0.000 among matching test images and 0.083 among the rest), the standard
   errors of the prior-cost steps, and an off-data split for copies and the rest of each prior's
   samples (network 0.007 / 0.216, chain 0.038 / 0.372). Its stdout and `code-priors.json` were
   regenerated; everything printed before is unchanged. §8's copying paragraph is rewritten around
   the baseline: the network's 30.0% is below the held-out 38.0%, so it is no evidence of memory;
   the fair comparison is 21.6% off among its non-copied samples against 8.3% for unseen test digits.
   The "research record" citation and the 4,000-draw numbers are gone from the page. The §8
   FlowCheck now asks which number to request before calling copies memorisation. Practice 6's
   solution adds the held-out baseline (near zero for 32-index codes) and the copies/rest split;
   `data-provenance.md` replaces the copying sentence with the baseline.
2. **Codebook lab: switching to averages threw rows back.** In `codebookStep` the gradient branch
   now sets `total[k] = next[k] × count[k]` for every row, so the moving-average state follows the
   rows. Node check: begin wide, 100 gradient steps, then 10 averages steps moves no row more than
   0.134 and lowers the mean squared distance (0.637 → 0.626). The walkthrough ("the chosen rows
   settle a little differently, and the unchosen ones still do not move") now holds. The sweep adds,
   for every start, update and restart setting, a switch to the other rule after 410 steps (+10 and
   +110 steps) and a switch back (+10).
3. **§4 reason for the commitment term.** Each term now has its own reason: the codebook term because
   the straight-through copy gives the codebook no gradient; the commitment term to keep encoder
   outputs close to their rows, so they cannot grow without limit or wander across cell lines (as in
   §3).
4. **Practice 7.** The reference run now uses five seeds (7–11): named share 0.413–0.460 per run
   (0.443 overall), off the data 34.7%–40.3% (37.5% overall). The solution says one run does not
   separate it from the chain's 33.7% (±1.5 points per 1,000 samples) and over five runs it is
   somewhat worse, never better. Script and stdout in `practice-runs/`.
5. **§3 graph.** A labelled orange "commitment" arrow now enters zₑ from above; the walkthrough names
   it as the third arrow and the aria-label describes all three gradients.

### Minor

1. §3 FlowCheck prompt uses "zₑ".
2. §7 says the standard errors are printed by the program (they are).
3. Left to the coordinator, as asked.
4. Quarters are indexed by ℓ in §3's loss; j stays the codebook row of §2.
5. "this lesson also uses 0.25".
6. "With γ = 0 this sets each row chosen in the minibatch to the mean of its outputs (a row chosen by
   none would be 0/0)".
7. §8 says the VAE's 10.0% uses its own yardstick (0.1657), so the rates compare only roughly.
8. Usage panels are titled "codebook term", "with restarts" and "moving averages", three separate runs
   from the same start.
9. Line lab: the step arrow is drawn whenever the step is longer than 1.5 drawing units, with a
   smaller head for short steps (visible at zₑ = 0.9, β = 0.25); the dotted target line carries a
   "target" label placed clear of the cell lines, the tangent and the arrow; the prose names it.
10. §5 adds that the PyTorch model of §§7–8 uses 991 distinct codes.
11. `vqvae_torch.py` docstring and README now say about 5 minutes on one thread, longer on a busy
    machine. After this docstring edit the programme was rerun: stdout and `vq-models.json` are
    byte-identical to the shown ones.
12. Blueprint outcome 7 and the copying misconception in research.md now carry the held-out baseline;
    the claim ledger lists the new printed numbers. No design review before implementation remains
    a recorded process gap.

### Checks on the corrected build (`dist-new-vqvae`, port 7256)

| Check | Result |
| --- | --- |
| Page checks 390/32, 768/32, 1280/16, 1280/32 | no console errors, overflow, clipped words or raw TeX outside code; smallest label 14.8 / 28.8 / 14.4 / 28.8 px; largest control gap 607 px at 390/32; only the accepted code-plane numerals and hyphen/file-name breaks listed |
| Served `public/learn-code/vq-vae/` files | byte-identical to the sources, including the regenerated `code_priors.py.stdout.txt` |
| Programmes | `code_priors.py` rerun (new output shown); `vqvae_torch.py` rerun after its docstring edit, stdout and JSON identical |
| `find-jsx-comma-text.mjs`, `npm run check:content` | no findings; passed |
| Lab sweeps 390/32, 768/32, 1280/16 ([log](browser-lab-sweeps.log)) | line 2,547, codebook 73 (now including a switch to the other update rule after 410 steps, +10 and +110 steps, and a switch back), prior 25, own code 65 states per width; 0 label issues, 0 console errors. After a switch, used-row counts and perplexities move smoothly (for example begin wide, gradient → averages: 10 → 10 → 11 rows) |
| Practice leak scan ([output](leakcheck.out.txt)) | no leak; remaining hits are substrings and line-lab slider positions (−1.4x, ±1.15, 2.45) from a codebook and target no practice uses |

Evidence: [browser-checks.json](browser-checks.json) and [browser-lab-sweeps.log](browser-lab-sweeps.log) were refreshed on this build.

## Closure recheck (round 2, 22 December 2026)

Server http://localhost:4795 (dist-review303, build start 14:26:36). Every topic source is older than
the build, `public/learn-code/vq-vae/` is byte-identical to the built copies, and all 24 ledger hashes
match. Evidence: session scratchpad `closure/vqvae1/` (`sim2.mjs`, `chk2.cjs`, `extra2.cjs`, `run2/`,
`out-r*`, `out-t*`, `sheet-y.png`).

**Verdict: not accepted. All five round-1 blockers are closed; one leak introduced by the §8 rewrite
blocks.**

### Blocking (regression)

1. **[D] §8 gives away part of practice 6.** The new copying paragraph ends "for long codes, where the
   held-out rate is close to zero, almost any copy stands out". Practice 6 sets a 32-index code, and its
   solution says "with 32 indices that baseline will be near zero, so even a few exact copies stand
   out". That is the step the learner should reach by carrying the baseline over to long lists.
   Fix: end the §8 sentence at "well above the held-out rate." and drop the clause. The baseline itself
   and the split by copies are taught method and may stay; near copies and long runs appear only in the
   practice.

### Round-1 blockers: closed

1. **§8 baseline.** `code_priors.py` rerun: stdout and `code-priors.json` identical. The paragraphs,
   FlowCheck, practice 6 and `data-provenance.md` follow from the output. 21.6% (about 700 samples)
   against 8.3% (14 of 168) differs by 13.3 points with a standard error of 2.6, about five standard
   errors, so "clearly worse than real new digits" holds; so does "better than the chain's 37.2%"
   (15.6 points, standard error 2.2).
2. **`codebookStep`.** Four starts (default, near, two wide), both switch directions, restarts on and
   off, switches after 10, 100, 105 and 410 steps, and a switch back: rows equal total/count to 1e-15,
   rows not chosen do not move, and the first step after the printed switches (100 and 410 steps) moves
   no row more than 0.058. The mean squared distance falls after each of those switches. In the browser
   the walkthrough goes 0.546 → 0.516 → 0.412, with 12 rows in use, then 16 with restarts.
3. **§4** gives each term its own reason, consistent with §3.
4. **Practice 7** reproduces: 34.7–40.3%, mean 37.5%. The wording fits 33.7%.
5. **§3 graph.** The commitment arrow and label are clear at 390/32 and 1280/16; the walkthrough and
   aria-label name all three gradients.

### Minors

1, 2 and 4–12 are closed. ℓ is used throughout the §3 loss and j only for the codebook row in §2; no
quarter index j remains in the prose, practice or labels. Minor 3 is with the coordinator.

### Regressions checked

Page checks at 390/32, 768/32 and 1280/16: no overflow, clipping or console errors; only the accepted
code-plane numerals are flagged. Lab sweeps at 390/32 and 1280/16, now with rule switches: 2,547, 73, 25
and 65 states per width, no label issues. `vqvae_torch.py` changed only in its docstring and was not
rerun this round; it was rerun byte-identical in round 1.

## Corrections (after closure recheck round 2, 22 December 2026)

- §8: deleted the clause "and for long codes, where the held-out rate is close to zero, almost any copy stands out", which gave away part of practice 6. The sentence now ends at "well above the held-out rate." Coordinator edit; hash refreshed.

## Closure recheck (round 3, 22 December 2026)

Server http://localhost:4795 (dist-review304, build start 14:39:11). Scope: the round-2 blocker, the
rebuilt page and the hashes.

**Verdict: ACCEPT.**

- The §8 sentence now reads "Exact copies would mean memorising only well above the held-out rate." in
  the source and on the served page. The statement about long codes appears only in practice 6's
  solution.
- By modification time, `vq-vae.jsx` is the only topic source changed since the round-2 build. All
  sources are older than this build, all 24 ledger hashes match, and `public/learn-code/vq-vae/` is
  byte-identical to the built copies.
- Page checks at 390/32 and 1280/16: 12 drawings and labs render, with no overflow, clipping or console
  errors, and the same label results as in round 2. Lab sweeps were not repeated, since no lab or model
  file changed.
- Open, with the coordinator: the "(planned)" tag on latent diffusion in §9.
