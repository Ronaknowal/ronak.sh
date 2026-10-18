# Rate–Distortion Theory: reading-flow revision 4

17 October 2026. Mode: **improve** (full delivery) under the lesson-authoring skill as updated on 10 October 2026. Author: topic author agent. Stages 1–3 are complete. Independent review (stage 4) is not done yet. The coordinator owns the ledger, the registry and integration. Nothing is committed.

## Starting point

Revision 3 had accepted content (`content-accepted-root-r1.json`) and a private runtime (`runtime-private/`) that was never built, reviewed or integrated. The website still served the older `RateDistortionLabs.jsx` lesson. This revision:

- installs the private runtime into the canonical topic paths;
- assesses it against the current skill;
- revises it.

The revision-3 published sources are kept with hashes in `original/revision-3/` (ignored by Git through `.gitignore` line 70, as for Entropy). The stable ID, URL and manifest entry are unchanged.

## Research

The lesson was absent from `deep-research-registry.json`, so this revision needed the full pass.

**Canonical treatments read in the earlier research record (`research-r1.md`, R1–R10):**
- Cover and Thomas (1991) chapter 13, §§13.1–13.8. This is chapter 10 in the 2006 edition.
- Polyanskiy–Wu, MIT 6.441 chapters 23–24.
- Shannon (1959).
- Pearlman's Blahut–Arimoto notes. The Blahut (1972) full text was not retrieved.
- Ballé, Laparra and Simoncelli (2017).
- Blau and Michaeli (2019).
- The SciPy, NumPy and zlib documentation, and the Palmer penguins provenance.

These still support the same claims, and their audit (`research-r1.md` § Canonical coverage audit) remains the base map.

**Targeted research in this revision, for what it adds or changes:**
- **Shannon lower bound and Gaussian worst case.** I derived both in the lesson from steps already taught. The upper bound uses the Gaussian-noise channel capacity bound with the D31 forward rule. Both were checked numerically (below).
- **High-resolution scalar quantization.** D≈Δ²/12, H(K)≈h₂(X)−log₂Δ, and the ½log₂(πe/6) ≈ 0.2546 bit gap. Computed exactly for a Gaussian and in closed form for a uniform source by `rd_highResolution.py`.
- **BA convergence conditions.** Csiszár (1974).
- **Asymptotic tightness of the Shannon lower bound.** Linder and Zamir (1994).
- **Quantization survey.** Gray and Neuhoff (1998).
- **Learned-codec side information.** Ballé et al. (2018) hyperprior.
- **VAE rate/distortion reading.** Alemi et al. (2018).

Bibliographic identity for these five was verified through Crossref, arXiv and PMLR. Their full texts were **not** read in this revision. The lesson states only the standard results they are cited for.

## Coverage map

| Idea | Disposition |
| --- | --- |
| Finite block code, preimages, fixed index width, cardinality vs physical rate | Core §1 (present, correct; lab now self-contained) |
| Distortion functions, asymmetric costs, rare-event warning | Core §2 (present) |
| Test channel, information R(D), endpoints D_min / D_zero | Core §2; **added** distortion-rate D(R) naming |
| Binary frontier via backward channel; priced (λ) support lines | Core §3 (present; notation now H₂ as in Entropy) |
| Converse; achievability via random covering; typicality, unbounded-cost caveat | §4 core and Deeper (present) |
| Blahut–Arimoto updates, derivation, zero-support trap, log-sum-exp, KKT scores, objective bracket | §5 core and Deeper (present). **Added:** precise convergence conditions (Csiszár 1974), slow convergence when a column dies, and one convergence lab (D47) on the three-level example. |
| Gaussian R(D), forward channel, sign quantizer, Lloyd link, reverse water-filling, covariance rotation | §6 (present) |
| High-resolution entropy-coded uniform quantization and its ½log₂(πe/6) gap | **Added** §6 Deeper with D48 and `rd_highResolution.py` (scratch and SciPy routes) |
| Shannon lower bound; Gaussian as hardest source; non-Gaussianity as KL | **Added** §6 Deeper with D49 |
| MSE averaging, perception–distortion distinction, cost weighting, evaluation | §7 (present) |
| Bitstream framing, real data codec, learned-codec anatomy, rate definitions | §8 (present). **Added:** hyperprior side information and the β-VAE rate/distortion reading. |
| Successive refinement, Wyner–Ziv / side information at the decoder, remote-source (indirect) RD, finite-blocklength dispersion | Deliberately left out. Advanced extensions beyond a foundations lesson; the MIT 6.441 chapters linked in Further learning continue there. |
| Compander/ADC instrument theory | Destination note already owned by the planned neural-recording sampling lesson |
| Channel capacity (Blahut–Arimoto for capacity) | Mentioned only to prevent confusing the two maximizations (R1 §13.8 decision retained) |

## Misconceptions met in the lesson

Each is met where it arises (all present, two strengthened):
- Average error certifies rare events: §2 alarm, §7 cost lab.
- Entropy below 1 means a fixed exact code below n bits: §4, practice 4.
- The curved binary branch can be used beyond D = .5: §3, practice 2.
- An unchanged BA state is optimal: D24, D26, D47 locked start, practice 6.
- Mixing channels equals time-sharing: D17, practice 11.
- A matching output histogram means fidelity: D39, practice 8.
- A latent count equals bits: D45, D46.
- *Strengthened:* a converged iteration count means optimality (D47 gap readout).
- *Strengthened:* uniform scalar quantization is near-optimal at every rate (high-resolution qualification).

## Foundational visual decisions

- **Anatomy.** The source → index → reconstruction chain (D01, D16), the test channel as a mass grid (D07, D12) and the codec anatomy (D45). These were already drawn.
- **Operation.** One Gibbs row (D21) and the marginal rebuild (D22), both now fixed worked figures. The uniform quantizer staircase (D48) is new, so the scalar quantizer is actually drawn.
- **Composition.** Reverse water-filling caps (D34) and covariance rotation (D36, D37).
- **Contrast.**
  - Positive vs locked BA starts (D26, now categorical score bars).
  - Gaussian limit vs scalar quantizer (D48).
  - Upper vs lower bounds (D49).

## Presentation changes

- **Labs reduced to one place per question.**
  - D02 and D03 are now the fixed fair 000/111 example. The duplicate source-word select, selected-source panel and candidate table are gone.
  - D04 is the only codebook lab: codebook toggles plus p, with its own assignments, rates and both error readouts.
  - D11 and D13 are fixed; D12 and D14 keep their labs.
  - The cost-conversion line was removed from D14; the prose covers it.
- **BA block rebuilt.**
  - D21, D22, D26 and D27 used to repeat four or five controls, a cost table and a status line, and showed the trivially converged fair case with gap 2e-16.
  - They are now fixed worked figures. D27 uses the three-level example after one step, so its bracket is visibly open.
  - The new D47 lab has a first-guess choice, an update slider and reset. It shows the gap curve, the bracket, every column's score and the old output law.
- **D40.** The cost preset and row select are gone, leaving multiplier, λ and reset. The high row is shown directly.
- **Assignment flows.** Nodes now carry their own short labels instead of an L0/R0 key list. A redundant edge key is hidden, and the full mapping is kept in the SVG accessible name.
- **Notation.** Binary entropy is H₂ throughout (prose, LaTeX, drawings), linked to Entropy §2. Base-2 differential entropy is h₂ in the Gaussian derivation, D30 and the new sections.
- **Learner text.**
  - The two in-body checks are now a question followed by an answer disclosure.
  - 11 duplicate "File:" labels were removed; the code block shows the filename.
  - Authoring language was removed: "this revision did not review…", "not retrieved for this revision", "must show these assignments", "campaign… does not establish its completion", "retained same-fixture programme outputs, not a new browser solver run" and "complete live investigation appears here".
  - About 25 missing spaces were repaired.
  - Process words (lambda, epsilon, dmax, Dbar, Xhat, pi) were replaced by their symbols.
- **Wrapping.** Topic CSS now wraps long formulas in paragraphs and the D19 partition labels. This removed page-level horizontal overflow at 768, 390 and 320 px with 200% text. That overflow existed before at 768/200%: 15 px, caused by the D19 word "Exceptional".
- **Read time** raised to ~115 min.

## Failure-mode check (SKILL.md 1–15)

1. **Figure before walkthrough.** D47, D48 and D49 each follow a one-line lead and precede their walkthrough. D26 and D27 now name their example in the lead.
2. **Nothing before it is taught.** f is defined before use in the new prose. The D47 controls come after the bound and the scores are taught. The §5 core no longer references a lab before the Deeper part.
3. **Basic objects drawn.** The scalar quantizer staircase is new; the others were already present.
4. **Controls.** Corrected after independent review (finding L4): the earlier claim "no lab has more than three" was wrong. D04 has p, eight codebook toggles and Reset, because choosing a codebook is the question it asks; D12 and D39 have cell buttons plus inputs and Reset. Duplicated rows were removed: D34 alone carries the allocation inputs for D34/D35, and only D42 carries the source-block select. D47 has guess, slider and Reset.
5. **Necessary conditions.** These are kept in the new statements: finite h₂ and positivity for the SLB; finite variance and squared error for the Gaussian worst case; finite alphabets, finite costs, λ≥0 and positive start for BA convergence.
6. **Colour.**
   - BA columns use amber/blue/lavender in D21, D26 and D47.
   - Quantizer points are amber, limit lines lavender, and comparison/upper lines neutral, solid or dashed per the vocabulary.
   - Absent columns are dashed and hollow, not just recoloured.
7. **Cautions said once.** The BA iteration-count caution now appears once, in §5, plus the lab's gap readout.
8. **Claims have artifacts.** Every claim in this record cites a file below.
9. **Labels.** The D47 score labels overlapped the tick at 768/200% and were shortened. The D48 marker label was moved off a step, and the D19 mid-word break was fixed. After the fixes I inspected the final D19, D26, D47, D48 and D49 captures at 768/200% and phone.
10. **Receipts.** No frozen receipt was rerun or overwritten. New evidence is in `runtime-author-r4/`.
11. **No duplicates after edits.** I reread every changed passage start to finish and fixed the stale "new fixture" wording. The old sentence about the scratch programme's two printed experiments was replaced, not duplicated.
12. **Process language.** Removed from learner text (listed above).
13. **Numbers.** `check-prose-numbers-r4.py` recomputes 31 stated values. D48's table reads the programme's printed values, and the D27 and D47 readouts are computed live by the lesson model.
14. **Stale build.** Final checks ran on a fresh production build in `dist-rate-distortion`, served on 127.0.0.1:5832 after confirming the port was free. The new figures D47, D48 and D49 are present in the captured DOM.
15. **Real drawings.** The new figures are a staircase, plots and bars, not text boxes. Some older figures are still table- or step-heavy (D15, D16, D20, D23); see open findings.

## Checks actually run

**Programmes.** All 14 Python programmes were rerun from `public/learn-assets/rate-distortion/` with `-B`, using Python 3.12.8, NumPy 2.4.4 and SciPy 1.16.2. The `scratch/lesson-tools` environment is absent.
- Outputs match the published `.stdout.txt` files, apart from the final newline.
- `penguins_quantization.py` reports zlib 1.3.1 here against the recorded 1.3.2, with identical byte counts.
- The new `rd_highResolution.py` includes a SciPy cross-check assertion.
- No `__pycache__` is left under `public/`.

**Prose numbers.** `check-prose-numbers-r4.py` passes 31 checks with an independent NumPy BA implementation. It reproduces 148 updates at 10⁻⁹, 168 at 10⁻¹⁰ (the library programme's tolerance), the locked scores 3.95 and 51.2, 2.125, 0.2546, the 1.406/1.661 bounds and the others.

**Build.** A production build into `dist-rate-distortion` succeeded. An earlier attempt failed on another author's in-progress `DynamicalSystemsLaterSections.jsx` import; that file was not touched here.

**Browser.** Playwright (Edge) at 1280×900, 390×844, and 768×1024 with 200% root text.
- All 49 figures were captured at each layout.
- There were no page errors.
- There was no page-level horizontal overflow at any layout, nor at 390 or 320 px with 200% text.
- **Keyboard and interaction, 20/20 passed:**
  - D47 slider by ArrowRight ×10, End, the locked start and reset;
  - D04 Space toggles to the four-entry code (rate 2/3, error 1/6) and refusal of an empty codebook;
  - D40 multiplier 10 and rejection of a non-numeric entry;
  - D14 λ=0.
- Screenshots I opened:
  - baseline: D01, D02, D03, D04, D06, D08, D12, D13, D14, D21, D22, D24, D26, D27, D31, D34, D39, D40;
  - after the rework: D04, D26, D47, D48, D49 (desktop), phone D02, D47, D48 and D45, 768/200% D19, D26, D47 and D49, plus interaction states D47 final and D40 multiplier 10.
  - Other final captures were not individually opened.

## Open findings and limits

- **Internal scroll.** 36 of 49 figures contain an internally scrolling table or drawing at 768/200%, and 24 at phone width. The page itself does not scroll sideways.
- **Text-heavy figures.** Resolved after review: D16 is now a drawn block-pairing diagram and D23 a two-block q-step/r-step diagram; the reviewer judged the D15 and D20 tables appropriate.
- **D02 at phone width.** The right-hand flow labels sit over the incoming curves; they remain readable.
- **Environment.** The recorded library-programme environment (Python 3.12.14, NumPy 2.3.5, SciPy 1.18.1, zlib 1.3.2) was not available. The outputs matched under the versions above.
- **Shared code.** No shared reader file was changed, and no manifest or generated-metadata change is needed: the manifest already maps `rate-distortion-theory` to the topic entry.

## Corrections after independent review (stage 5)

Findings from [independent-review-r4.md](independent-review-r4.md). Most source edits were made by a corrections author who was stopped mid-task on 17 October; a second author verified each edit against the review, the source and a fresh private build on 18 October, completed the record and refreshed the proposal hashes. The review file itself is unchanged.

| Finding | Resolution | Check |
| --- | --- | --- |
| C1 programme/prose mismatch | Line 335 now says the scratch programme repeats both starts on the fair-binary case of D24/D26 (λ=2): positive start reaches D=.2 with zero gap; locked r=(1,0) stays at D=.5, I=0, gap ≈1.087 bits, not 5.68. | `rd_finiteOptimizer.py` rerun: `(0.5, 0.0, -0.087463, 1.0, 1.087463)`, matches; prose check. |
| C2 untaught channel bound | Upper bound now derived from §6's maximum-entropy step: I = h₂(Y)−h₂(N), Var Y = v−D. | Prose check: output variance 2.7 and bound 1.660964 for the uniform example. |
| C3 excess distortion | Added the excess-distortion criterion (same R(D) for finite alphabets, bounded distortion) after the operational theorem (line 247). | Reread §4. |
| C4 label slips | D14 prints slope 0 at λ=0; D31 names the constant-reconstruction and zero-error branches; cell buttons use row value names (e.g. "X = −1"). | Source and captures. |
| L1 practice solved in body | Practices 1, 6, 7, 8, 11, 13, 15 now use new numbers or contexts (parity code at p=.3; p=.2, λ=3, r=(0,1); variances 9/2 at budgets 2.5 and 6; three-level sensor −1/0/+1; channels .05/.25; covariance [[5,2],[2,2]] at budget 3; text ADABACAD). "of practice 1" removed from line 47. | `rd_practice.py` rerun matches its stdout; values recomputed independently (e.g. .156, 6.425, .552003, 1.763034, .390160/.451162, [[1.8,.4],[.4,1.2]], 2.180281); no practice answer string occurs before the practice section. |
| L2 D16, D23 | D16 is a drawn block-pairing diagram (Xᵢ to J to X̂ᵢ, matching colours, Dᵢ); D23 is two blocks, q-step and r-step, with the auxiliary-objective ruler. D15/D20 tables kept (judged appropriate); D20's decorative arrow list removed. | Desktop captures `correction/desktop-D16.png`, `desktop-D23.png`. |
| L3 three-level example | A prose walk-through of D20's table now follows the figure (line 255). | Reread §5. |
| L4 duplicated controls | D34 alone carries the allocation inputs; only D42 has the source-block select. The record's control claim is corrected (failure-mode item 4). | Source. |
| L5 colour meanings | D47 objective marks are neutral; amber/blue/lavender name only columns X̂=0, 1, 3. D04 states that flow colour names a reconstruction word, not bit value. | `desktop-D47.png`, `desktop-D04.png`. |
| L6 wording | "lab below"; D31 unit wording fixed; Information Bottleneck linked via the Mutual Information lesson (line 627). | Source. |
| R1 D48 clipping at 768/200% | "x=1.3 → 1" and "Δ=2" fully visible. | `tablet200-D48.png`; automated SVG-text bounds check: 0 clipped labels. |
| R2 D49 ticks at 390 | Tick labels no longer collide. | `phone-D49.png`. |
| R3 internal scroll | Unchanged known limit (see open findings). | — |

**Checks run on 18 October.** `check-prose-numbers-r4.py`: 60 checks pass (extended from 31 to cover the changed practice and prose values). Programmes rerun from a scratch copy with `python -B`: `rd_practice`, `rd_finiteOptimizer`, `rd_highResolution`, `rd_blockCode`, `rd_bitstream` match their published output apart from the final newline. Fresh private build `dist-rate-distortion` served on 127.0.0.1:5832 after confirming the port was free: 15 affected figures (D02, D04, D14, D16, D20, D23, D31, D34, D35, D39, D41, D42, D47, D48, D49) captured at 1280, 390 and 768/200%; no page or console errors, no page-level overflow, no SVG label outside its drawing. I opened the six correction captures listed above. Server stopped (port free), build deleted, no `__pycache__` under `public/`.

**Closure finding N1 (practice 9 codebook).** The reviewer's closure check found that practice 9 still used the old codebook 000/001/110/111 although its prompt reuses task 1's code, now the parity code. Practice 9 now uses the parity code 000/011/101/110 throughout: the prompt is unchanged, and the solution walks through the ties (001→000, 111→011). The indices are 0,1,2,1, the payload is 00011001 (hex 19), the message is `0000000c19`, and it decodes to 000011101011 with 2 wrong positions. The inline `CODEBOOK`, `rd_practice.py` and its published stdout were updated (only the codec line changes). `check-prose-numbers-r4.py` recomputes practice 9 independently and asserts that the old answer is gone and that the new answer does not appear before the practice section: 66 checks pass. The inline code is still contained verbatim in `rd_practice.py`. On a fresh private build (port 5832, then stopped and freed; dist deleted), practice 9 renders the new answer and codebook at 1280 and 768/200%, with no page errors or overflow (`runtime-author-r4/correction/desktop-practice9.png`).

## Evidence

- `runtime-author-r4/`:
  - `shots.json`: final geometry for every figure and layout.
  - `interaction.json`: 20 checks.
  - Selected final captures.
  - `programme-check.txt`.
- `check-prose-numbers-r4.py`.
- `ledger-row-proposal.json`: revision 4 content files and hashes, with implementation in progress.
