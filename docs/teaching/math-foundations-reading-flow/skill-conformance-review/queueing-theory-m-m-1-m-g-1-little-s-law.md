# Queueing Theory (M/M/1, M/G/1, Little's Law) — skill-conformance review

Reviewed: 2026-10-19, source as of commit 189457cd plus working tree (lesson files unmodified). Reviewer: independent.
Verdict: material improvements

Evidence:
- Rendered page: http://localhost:4795/learn/topic/queueing-theory-m-m-1-m-g-1-little-s-law. The source is `src/learn/data/topics/queueing-theory-m-m-1-m-g-1-littles-law.jsx` with the `Queueing*Figures.jsx` and `QueueingLabs.jsx` components.
- All 37 `main figure` elements were captured at 1280×900, 390×844 and 768×1024 with `html{font-size:200%}`. The rendered-text, SVG-bounds/overlap, scroll-container and console scans ran at all three layouts. The full rendered text was read in page order.
- Python `-B` recomputed:
  - the M/M/1 p99 values 46.0517 s and 44.9981 s;
  - M/M/2 Z=9, C=32/45 and W=5/9 s;
  - M/M/1/3 at λ=12: π₃=.321908, λ_eff=8.137109, L=1.725782 and W=.212088 s;
  - the Pareto cap results (mean waits .282607, 1.276417, …) and the cap atom .006085806.

  All agree with the page.
- Scratch is in `conformance/batch09/` (`q-scan.txt`, `q-text.txt`, `q/`).

## Material findings
1. [E] Raw source reaches learners in learner text.
   - `queueing-theory-m-m-1-m-g-1-littles-law.jsx:1295` renders the literal text `<a id="queueing-code-route"></a>` as a paragraph just before "Replay the same jobs through an event simulator". It is visible at every layout.
   - Markdown emphasis is printed raw: "300 jobs inside \*on average\*" (`:303`) and "\*conditional on inspecting a busy worker\*" (`:686`).
   - "A_H" is printed with a raw underscore (`:223`), although the displayed equation typesets A_H.

   Fix: make the anchor an `id` on the H3 (or a real `<a id>` element), use `<em>` for the emphasis, and write A with subscript H.
2. [C] The canonical birth–death state diagram is formatted text, not a drawing (failure mode 15).
   - F11 (M/M/1 chain), F12 (the balance cut), the M/M/2 chain in F27 and the M/M/1/2 chain in F31 are each stacks of separate pairs. Each pair is "0 λ → ← μ 1 · 1 active worker", with the arrows typed as text glyphs, one pair per line.
   - The reader never sees the chain as a row of state circles joined by curved arrows labelled λ (right) and μ or 2μ (left). The "cut" between n and n+1 that the balance argument relies on is not drawn either.

   Fix: draw one horizontal chain 0–1–2–3–… as SVG circles.
   - Arrows: upper curved λ arrows and lower curved μ arrows.
   - A dashed vertical cut between n and n+1 for the balance step.
   - For M/M/2, the same chain with lower arrows μ, 2μ, 2μ, … and state circles shaded by the number of busy workers.
   - For M/M/1/K, the chain ending at K, with a rejected λ arrow looping back at K.

   Reuse the same drawing in sections 3, 4, 8 and 9.
3. [E] Two-panel SVGs do not recompose at 768 px with 200% text (failure mode 9). See `q/zc.png`.
   - F20 (short/long residual triangles side by side) overlaps its two axis titles ("remaining service (s)emaining se"), cuts the left "0.15" tick and "elapsed service (s", and the readouts break mid-number (".05²/2=.001 / 25 s²").
   - The scan also flags SVG text outside its box in F22 ("Symbolic work, not scaled seconds" cut to "second") and F30 ("Flows in jobs/s; common width sc…").

   Fix: stack the two triangle panels below 900 px of effective width. Move the "Symbolic work…" and "Flows in jobs/s…" notes into HTML captions. Keep the s²/2 readouts on one line (non-breaking).
4. [D] Practice answers are on the page or reachable in a lab (failure mode 16):
   - **"Solve and diagnose a finite generator"** (M/M/1/2, λ=2, μ=3) is exactly the section 9 worked fixture. F31 and the following prose give the row generator, the balance equations and π=(9,6,4)/19.
   - **"A short latency can conceal rejected work"** (M/M/1/2, λ=μ=4): the admission lab's K slider (1–6) and λ slider (1–20 with μ=10) reach λ=μ=10, K=2. The lab prints the same state probabilities, rejection 1/3 and L=1 (only W scales with μ). The body also states the uniform-law result for ρ=1.
   - **"Name the sampling and stability assumptions"**: both answers are stated directly in the body. Section 3 says "An idle-triggered dispatcher similarly samples a selected state", and the Pareto branch says the mean wait is infinite at load .8.

   Fix: change the generator task to λ=3, μ=2, K=3 (ρ>1), keep the Qᵀ diagnosis, and use a fixture the body does not solve. Use ρ≠1 and K=4 for the latency task (outside the lab's λ/μ ratio grid, or with μ≠10 and a non-integer ratio). Recast the assumptions task as a new mechanism, for example a dispatcher polling every 0.5 s and a log-normal service law.
5. [B] Author/process language reaches learners (failure mode 12):
   - the programme names "original-mm1.py" and "original-mg1.py";
   - "Retained printed values", "Recorded retained mixture, strict survival", "All eight points and the mean/MCSE interval use the retained rounded printed summaries";
   - "The displayed SciPy run recorded Python 3.12.14 but did not retain its SciPy patch version. This command leaves SciPy unpinned; the linked current documentation is an API reference, not a record of the executed release" (`:1222`);
   - "The program loads here as you reach this part of the lesson" shown for every programme;
   - "Output: trace.py" headings over stdout files.

   Fix: name the files `mm1.py` and `mg1.py`, delete the provenance sentences, and label the outputs "Output". Keep the version note to one line ("Run with Python 3.12 and NumPy 2.3.5; SciPy ≥1.11").

## Diagram and illustration gaps
1. **Birth–death chain**: a core missing drawing. See material finding 2.
2. **Section 1's system anatomy (F00)** is a reasonable boxes-and-glyph sketch. Its "departure" label sits at the far left under "arriving job" on desktop, while the outgoing arrow is at the right edge. Put the departure label at the exit arrow so the flow reads left to right (minor).
3. **The PASTA contrast (F09/F10)** is drawn well. Optional: overlay arrival dots and time-shaded heights on one N(t) path for a Poisson draw, so the equality is seen as well as the D/D/1 failure (minor).
4. **The M/M/c pooling snapshot (F26) and the architecture comparison (F28)** are HTML box stacks with "S" glyphs. They are adequate as structure. A single side-by-side drawing of the same arrival stream feeding (a) one shared line, (b) two split lines and (c) one fast worker, with the same job colours, would make the response bars directly comparable (minor).

The remaining core objects are drawn as real figures:
- the Gantt timeline with hatched waits (F01–F02);
- Lindley's carry-over bars (F03);
- the occupancy area counted two ways, with window clipping (F04–F08);
- the geometric bars and the tail-row rearrangement for E[N] (F12–F13);
- the W(λ) hockey stick (F14);
- the Erlang stage branches and the atom/density/CDF triple (F15–F17);
- survival with quantile guides (F18);
- length-biased shares (F19), residual triangles and the sawtooth (F20–F21);
- the P–K assembly (F22–F23), heavy-tail caps (F24), vacations (F25);
- the admission Sankey (F30), the uniformization strips (F32), SimPy event alignment (F33), seed run means (F34) and real duration data (F35–F36).

## Minor findings
1. [E] The sticky site header overlays the top of F14, F16 and F34 mid-scroll (the seed labels 101/102 are hidden). This is a site-shell matter.
2. [E] At 768/200%, 42 containers scroll, including KaTeX displays up to 543 px (the M/M/c and M/M/1/K aligned blocks). Break those `aligned` blocks into more rows.
3. [B] Practice "Find the atom before taking a logarithm" (λ=2, μ=5) is close to the body sentence "At load 0.2, the queue median is zero because the empty-state probability is 0.8". It is acceptable as transfer, but change it to λ=3 so ρ=.6 is new.
4. [B] The "Implementation practice: ties, idle time and a second worker" disclosure follows the SimPy bridge directly, with no bridge sentence back to the main flow.

## Verified clean
- Coverage: the FCFS recurrence and Lindley, finite-window Little accounting with censoring (and its long-run conditions), PASTA with a counterexample, the M/M/1 derivation including tails and quantiles with the zero atom, length bias and residual life, the P–K derivation with assumptions, infinite-mean-wait under stability (a capped-monotone proof), vacations, M/M/c with Erlang C, M/M/1/K admission, the finite generator, expm and uniformization, a SimPy cross-check, simulation with MCSE, and real duration data. No false statements found; domains (ρ<1, finite E[S²]) are explicit.
- Numbers recompute (listed above).
- No document-level overflow and no console errors. Desktop and 390 px have no SVG text overlaps.
- Colour: job identity hues persist from the Gantt lanes into the occupancy slabs. The selection is an outline. Amber/cyan are used for total/queue with a dashed second cue. No green or olive.
- Labs show live results with few controls (horizon/boundary/job; λ; λ/percentile; law/λ; λ/c; λ/K) placed under their drawings. Scratch, SciPy and SimPy routes are shown with outputs. All 12 practice tasks have hints and worked solutions.

## Corrections

Author corrections, 2026-10-20. Source is the working tree on top of 189457cd. Checks:

- `check-conformance-corrections.py` (topic folder): exact recomputation, leak scan, lab reach and raw-string scan. 57/57 pass.
- `check-conformance-corrections-browser.cjs` (topic folder): rendered build on port 5895 at 1280×900, 390×844 and 768×1024 with 200% root text. The 200% text is injected after load; the root font-size reads 32px.
  - Results: no console errors, no document overflow, 0 SVG text-outside, overlap or mark-outside problems, 0 empty table cells, and no "undefined/null/NaN/Infinity" in rendered text.
  - The min/mid/max sweep covers every control at all three layouts.
  - A full-grid sweep at 768/200% covers every combination of every control: Q06 232, Q14 22, Q19 72, Q20 4, Q24 76, Q29 56 and Q31 120 states. None is bad.
- Evidence (JSON reports and screenshots of the changed figures at the three layouts) is in `conformance-corrections-evidence/` in the topic folder.

Material findings:

1. **Raw source.**
   - The literal anchor paragraph is now a real `<div id="queueing-code-route">` before the SimPy H3. The link from Stochastic Processes still resolves, and the browser check confirms the element exists.
   - The two raw `*…*` emphases are now `<em>`.
   - A_H and w_c are now typeset with KaTeX (the rendered scan found w_c as well).
   - `format()` now prints "—" for null or non-finite values instead of "undefined".
   - The prose "customer mean is undefined" became "has no customer mean to report".
2. **Birth–death chain.** The new SVG `BirthDeathChain` (QueueingProbabilityFigures.jsx) replaces the glyph `StateEdges` everywhere:
   - State circles are joined by curved arrows: upper solid λ arrows and lower dashed cyan μ arrows.
   - Squares under each state show busy workers.
   - Q12 (section 3) shows the M/M/1 chain.
   - Q13 (section 4) adds a dashed amber cut between n and n+1. Only the λπₙ and μπₙ₊₁ arrows crossing it are highlighted.
   - Q28 (section 8) shows the M/M/2 chain with μ, 2μ, 2μ, … and two worker squares per state.
   - Q32 (section 9) shows the M/M/1/2 chain ending at K with a dotted rose rejected-λ loop.
   - At narrow effective widths, outer states are dropped (never the cut pair or a finite chain's states) so circles keep full size.
   - The Q28 weight note now defines a and ρ locally and no longer uses typed arrows.
3. **768/200% layout.**
   - `.queue-panels` is an auto-fit grid (`minmax(min(100%,20rem),1fr)`), so the Q21 triangles stack at 200%. The s²/2 readouts are nowrap.
   - "Symbolic work…" (Q23) and "Flows in jobs/s…" (Q31) moved from SVG text into HTML paragraphs.
4. **Practice leaks.** The tasks were rewritten with new numbers and contexts; the solutions were recomputed exactly.
   - Generator: M/M/1/3, λ=5, μ=3 (π=(27,45,75,125)/272, W=38/49 s, Qᵀ row sums (−2,0,0,2)). The result is cross-checked against the shipped `finite_stationary(5,3,3)`.
   - Latency: M/M/1/4, λ=3, μ=4 against K=1 (rejection 81/781 against 3/7, W=94/175 against 1/4 s).
   - Assumptions: a 5-job batch each second with Poisson probes (1.5 against 2 jobs), and log-normal service, σ=2, λ=7 (Wq≈6.369784 s, finite).
   - None is reachable in the admission lab (λ/μ on a 0.1 grid), the tail or load labs (ρ grid) or the P–K lab (no log-normal law). None of the phrases or answers appears in the body, figures or outputs.
5. **Process language.**
   - Programme display names and downloads are now `mm1.py` and `mg1.py`; the stable `/learn-code/…/original-*.py` URLs are kept.
   - Output headings now read "Output".
   - "Retained/Recorded" captions were reworded to say what the values are.
   - The SciPy provenance paragraph is now one line: Python 3.12 with NumPy 2.3.5.
   - Still open (shared component): "The program loads here as you reach this part of the lesson" comes from `RemoteCodeBlock.jsx`, which this topic may not edit. It is a transient loading status.

Diagram gaps:

- Gap 1 is resolved by finding 2.
- Gap 2: Q01 no longer wraps "departure" to the left. A container query stacks the flow vertically with ↓ arrows when the figure is narrow.
- Gaps 3 (optional PASTA overlay) and 4 (one drawing of three architectures) are not done. The reviewer rated both current figures adequate. Gap 4 would be a new figure design and should go through design review first.

Minor findings:

1. The sticky header overlay is site-shell and is unchanged.
2. KaTeX blocks:
   - Rows were split in the M/M/1 normalization, L/Lq/W/Wq (now four rows), M/M/1 tails, P–K, M/M/c Z, the capped-Pareto moments (now aligned), and the Lindley t_i rows.
   - At 768/200% the content column is 411 px, and seven single-expression displays still scroll (widest 615 px: A_{u,v}). They cannot be broken without splitting a single term.
3. The atom task now uses λ=2, μ=3 (ρ=2/3, not on any lab grid). The 30th percentile lies inside the atom (0 s), and the median is log(4/3)≈0.287682 s.
4. A bridge paragraph was added after the implementation-practice disclosure, leading into section 10.

Also fixed: missing spaces in several SVG descriptions ("through8", "seeds101", "scale0", …).

## Closure

Checked: 2026-10-20 against the fixer's working-tree changes on commit 189457cd (fresh build at http://localhost:4795). Evidence (in `conformance/batch09/`):
- all 37 figures captured at 1280×900 and 768×1024@200% (`q2/`, composite `q2/kz.png`);
- scans at 1280, 390 and 768@200% (`q2-scan.txt`), with no document overflow, no SVG text outside or overlapping at any layout, and no console errors;
- the rendered text re-read (`q2-text.txt`), with no literal undefined/null/NaN/Infinity;
- a full-range sweep of all 8 range inputs and every option of the 5 selects (`q2-probe.txt`), with no marks or labels outside their SVG and no bad readouts;
- a KaTeX overflow probe at 768@200% (`kx.cjs`).

Verdict: **ACCEPT**. All five material findings are closed, and so are the two material/major diagram items; the residuals below are minor.

1. Material finding 1 (raw source): **closed.** The `<a id>` paragraph is gone. The emphasis renders as `<em>`. A_H is typeset.
2. Material finding 2 (birth–death chain): **closed.**
   - F11 is an SVG chain 0–1–2–3 with curved λ (upper) and dashed μ (lower) arrows, plus worker squares filled when busy.
   - F12 adds the dashed cut, with λπₙ=μπₙ₊₁ written on it.
   - F27 (M/M/2) shows μ, 2μ, 2μ with two-worker squares. F31 (M/M/1/2) shows λ=2/μ=3 with a "rejected" self-loop at K.
   - All of them fit at 768@200%.
3. Material finding 3 (two-panel clipping at 768@200%): **closed.** F20's triangles stack and its readouts stay whole. The F22 and F30 notes moved into HTML. The scan reports no SVG text outside its box at any layout.
4. Material finding 4 (practice leaks): **closed.**
   - The generator task is now M/M/1/3 with λ=5, μ=3 (ρ=5/3). The admission lab has μ=10 and integer λ, so it cannot reach that ratio.
   - The latency task is now M/M/1/4 with λ=3, μ=4. ρ=.75 needs λ=7.5, which is not on the integer grid.
   - The assumptions task is a new batch-arrival and log-normal case.
   - The atom task's λ=2, μ=3 needs λ=.667 in the tails lab, which is off its .05 grid.
5. Material finding 5 (process language): **closed in the lesson body.** "original-…" headings, "retained printed" and the SciPy-patch provenance sentence are gone. One residual is listed as minor 1 below.
- Diagram gap 2 (F00 departure label): **closed.** The label now sits at the exit arrow on the right.
- Diagram gaps 3–4 (PASTA overlay, same-colour architecture comparison): left unchanged. **Acceptable.** They were optional minor additions; F09/F10 already carry the PASTA contrast, and F26/F28 carry the architecture structure.

Remaining minor items (not blocking):
1. The "Code & supporting files" index still titles two entries "original-mm1.py" and "original-mg1.py". The source paths are `src/learn/data/topics/queueing-theory-m-m-1-m-g-1-littles-law.jsx:497,769` and the `id`s in `queueing-examples.js`. The download names are already mm1.py and mg1.py. Rename the paths and ids.
2. At 768@200%, six display formulas scroll inside their KaTeX box. Five overflow by 56–84 px: the A_H `aligned` block, the Erlang mixture, the P–K derivation and the capped-moment pair. "L=λW, L_q=λW_q" overflows by only 4 px. The worst is A_{u,v}=Σᵢ[min(dᵢ,v)−max(aᵢ,u)]₊ at 204 px, half of the 411 px column. That one is not acceptable as is: break it after "=" or set the sum on its own line. The others are acceptable as local scrolls but would be better wrapped.
3. "The program loads here as you reach this part of the lesson" shows before each lazy code block. This comes from the shared RemoteCodeBlock and is a cross-topic follow-up.
4. The sticky site header overlaps tall figures mid-scroll. This is a site-shell matter.

### Closure of reviewer minor items (2026-10-20)

- **Code-file index.**
  - The lesson now loads byte-identical copies at `/learn-code/queueing-theory/mm1.py` and `mg1.py` (plus their `.stdout.txt` files). The index, which derives names from the URL, now lists `mm1.py` and `mg1.py`. The `original-*` files remain at their URLs for existing links.
  - In `queueing-examples.js` and `scripts/generate-queueing-examples.py`, the two titles and notes are now learner-facing ("Calculate the 8-per-second M/M/1 example", "Calculate the general-service P–K example"). The ids are unchanged.
- **Display formulas.**
  - A_{u,v} is now written as two rows, A_{u,v}=Σᵢ[xᵢ]₊ and xᵢ=min(dᵢ,v)−max(aᵢ,u), with xᵢ wrapped onto two lines.
  - The other overflowing displays (A_H, L=λW, conditional/total response density, quantiles, P–K, capped-Pareto moments) were wrapped or left-flushed.
- **Checks.** Browser check (`check-conformance-corrections-browser.cjs`) at 768/200% and 390 px: 0 overflowing KaTeX displays, 0 figure problems, 0 console errors, 0 empty cells, no bad words, and the file index shows only mm1.py and mg1.py. Evidence: `conformance-corrections-evidence/tablet200-closure.json` and `phone-closure.json`. The source check still passes.

### Closure follow-up (2026-10-20)
- Minor 1: **closed.** The code index and the programme headings now read mm1.py and mg1.py (`q3-text.txt`).
- Minor 2: **closed.** The KaTeX overflow probe at 768@200% finds no scrolling display formula. A_{u,v} now uses a helper xᵢ over two lines.
