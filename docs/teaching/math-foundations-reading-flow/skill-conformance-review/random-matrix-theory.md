# Random Matrix Theory — skill-conformance review

Reviewed: 2026-10-19, source as of commit 189457cd plus working tree (lesson files unmodified). Reviewer: independent.
Verdict: material improvements

Evidence: rendered page at http://localhost:4795/learn/topic/random-matrix-theory.
- All 57 `main figure` elements were captured at 1280×900 and 390×844. At 768×1024 with `html{font-size:200%}`, F00–F14 were captured; the capture stalled on the very tall lab figures and was stopped.
- The rendered-text, SVG-bounds/overlap, scroll-container and console scans ran at all three layouts.
- The full rendered text was read in page order.
- Python `-B` recomputed the MP edges .25/2.25, the finite Gaussian covariance bounds [.171484, 2.515059] and 25×20 (lower margin −2.188 → 0), the spike limits 2.5/.6, the two-level P(G≤.2)=.004987521, the expected second moments 1.525/1.475 and the search probability .142625. All agree with the page.
- Scratch is in `conformance/batch09/` (`rm-scan.txt`, `rm-text.txt`, `rm/`, with crops `rm/c1–c4.png`).

## Material findings
1. [C] The central Marchenko–Pastur investigation never draws the field's canonical picture: an eigenvalue histogram on an eigenvalue axis with the MP density overlaid and the edges a, b marked.
   - In the MP lab (F26, after "Inspect four actual observation/feature shapes…") the sample is shown as a vertical list of horizontal bars labelled "Bin1: 0, Bin2: 0.776, …". The model is a second, separate list ("Integrated model bin mass divided by the same width"). The learner must compare two columns of numbers bar by bar (`rm/c4.png`, left).
   - The roots themselves appear only as a lollipop strip whose heights "separate identities only".
   - The static density figure (SVG 61) draws the curve without any sample.
   - By contrast, the Wigner lab does overlay its histogram on the semicircle (`rm/c3.png`, centre). The covariance spectrum, which is the topic's headline object, lacks the equivalent.

   Fix: in F26, replace the two bar lists with one plot.
   - Horizontal axis: eigenvalue λ.
   - Cyan histogram bars: sample density (mass/width).
   - Amber MP curve, with dashed vertical lines at a and b, and a separate labelled spike for the zero atom when p>n.
   - Cyan ticks for the individual roots along the axis.

   Keep the bin table below the plot for exact values. Reuse the same plot in section 5's matched-null comparison and in section 6's spike lab, with the outlier root marked beyond b.
2. [C] The first matrix operations are drawn as labelled text boxes, not as a matrix acting on a vector (failure mode 15).
   - F05 ("Feature input q+ in R²" → "X q+: all eight observation outputs in R⁸" → "XᵀX q+" → "S q+") is a sequence of bordered boxes reading "Coordinate 1 / 0.707", with the transpose return written as a sum string "1.414 + 1.414 + … + 0 + 0".
   - The same box style repeats for the singular-mode outputs, the centering projection (observation column z, removed constant component, residual Hz) and the nullspace inputs.
   - The 8×2 matrix X is never drawn as a grid with q₊ placed beside it and a highlighted row × weights → one output cell.

   Fix: draw X as an 8×2 cell grid beside the 2-cell column q₊, with an 8-cell output column. Highlight row 7, its two weights and the resulting output cell 0. Then draw Xᵀ as a 2×8 grid returning the 8-cell column to 2 cells, so p→n→p is visible as matrix shapes. Draw Hz as three vectors in the plane perpendicular to (1,1,1), or as bars with the removed mean line.
3. [D] Five practice answers can be read on the page or reached in a lab (failure mode 16):
   - **Practice 3 (Gaussian n=80, p=20, then signs):** the moment lab's sliders cover n=4…500 and p=2…48 and print both laws' exact expected moments (1.2625/1.2375).
   - **Practice 4 (repair the 25×20 analysis):** section 5 traces exactly n=25, p=20, δ=.05. It states "Squaring it without the clamp would create a false positive endpoint" and "the lower guarantee is zero". It also states that an eigenvalue above the MP edge is not "statistically significant at 5%".
   - **Practice 5 (γ=.5, ℓ=1.5 and 3):** the spike lab offers 32 of 64 features (γ=.5) and ℓ from 1 to 5, and labels the limiting branch.
   - **Practice 7 (two-level gap):** P(G≤.2)=.004987521 is printed in the body. The d=−2, c=1 state is reachable in the avoided-crossing lab.
   - **Practice 9 (Wine score with no exceedance):** the body states "The add-one score is 1/60, not zero" and gives its interpretation.

   Fix:
   - practice 3: n=600, p=150 (outside the slider range);
   - practice 4: rewrite around n=64, p=40, δ=.01;
   - practice 5: γ=.36 with ℓ=1.4 and 2.5 (the lab offers only γ=.25/.5);
   - practice 7: ask for P(G≤.5) and use d=1.5, c=−.75;
   - practice 9: replace the Wine part with B=99 references and two ties.
4. [B] The same cautions are restated after nearly every result (failure mode 7), and process language reaches learners (failure mode 12). The repetition hides the teaching.
   - Captions and paragraphs repeat "constructed, not an iid sample", "not a proof", "not a finite significance cutoff", "not sampled asymptotic evidence", "This finite count is not the general Catalan theorem" (twice, in the caption and the next paragraph) and "These are deliberately independent constructed ranks…".
   - The process language includes:
     - "Numerical zeros use the original browser tolerance convention";
     - "Browser investigations compute bounded JavaScript examples";
     - "Only reference 1 has its full permuted rows/matrix stored";
     - "The retained seed 91";
     - "The PCA evaluation route owns its separate retained training/held-out experiment";
     - "later PCA and estimation lessons own task-specific selection";
     - the displayed docstring "using the earlier Jacobi owner";
     - long API-contract paragraphs ("covariance validates rectangular n=2…192,p=1…64 finite real rows in[−100,100], rejects boolean entries…").

   Fix: state once, at the start of section 4, that the page compares finite constructed or sampled matrices with limiting laws, and delete the per-caption disclaimers. Remove the ownership, storage and browser-tolerance sentences. Move validation-range detail into code comments.
5. [E] Missing spaces between words and numbers are rendered in learner text across captions, labels and tables. The pattern looks like JSX expressions adjacent to text with no space.
   - Examples: "Every accumulated cell divided by8", "Divide by8", "γ.25 and variance1", "The endpoints are.25 and 2.25", "At γ4 the full law has point mass.75 at0", "approachingγ1", "All59 finite null maxima", "Gaussian48×48", "seed91", "CC BY4.0", "Truncate below.1", "fourth moment3", "Root1… at1".
   - "mass.75" and "are.25" read as code tokens or garble the number.

   Fix: insert `{' '}` (or a template space) at each value boundary in the figure-caption and label components. Re-scan the rendered text for `[a-zA-Zγ]\.?\d` joins.

## Diagram and illustration gaps
1. The **MP histogram-with-density overlay** is the core missing picture. See material finding 1.
2. The **matrix–vector operation and Gram composition** are core missing pictures. See material finding 2.
3. **BBP phase transition, overlap side** (minor). Section 6 draws the eigenvalue branch (excluded rose versus amber plateau). The squared-overlap limit (0 below 1+√γ, (1−γ/(ℓ−1)²)/(1+γ/(ℓ−1)) above) is given only in prose and the lab readout. A second small panel under the branch plot, sharing the ℓ axis and showing overlap rising from 0 at ℓ=1.5, would complete the canonical two-panel BBP picture.
4. **Level repulsion in a large matrix** (minor). The 2×2 disk argument is drawn well (F52). A small histogram of unfolded nearest-neighbour gaps from the Wigner lab draw, compared with independent uniform points (Poisson spacing), would connect the 2×2 mechanism to the large-matrix phenomenon the text names.

## Minor findings
1. [E] The projection-square readouts print floating noise: "Row7: 1.23e-32", "Row8: 1.23e-32" and projection 1.11e-16 for exactly-zero quantities (F03). Snap |x|<1e-12 to 0.
2. [E] Table header "z^2 φ" and "z^4 φ" show a raw caret (Gaussian integrand table, section 3). Use z²φ and z⁴φ.
3. [C] The labs embed very large raw data tables: a 64×16 raw/working table with 33 columns, a 32×32 matrix, and 178×13 Wine tables with 15 columns. F26 alone is 5,331 px tall at 1280 px. These tables scroll up to 1,832 px horizontally on desktop and repeat what the drawings show. Collapse them behind a "data" disclosure, or show a 4×4 excerpt (as section 8 already does).
4. [C] The Wine table headers keep dataset identifiers with underscores ("Alcalinity_of_ash", "0D280_0D315_of_diluted_wines"). Use display names and keep the identifiers in the code.
5. [E] The sticky site header overlays tall figures mid-scroll. This is a site-shell matter.

## Verified clean
- Coverage: sample covariance and centering/rank, second-moment spread 1+(p+1)/n, the complete MP law (atom at γ>1, γ=1 divergence, scaling), the finite Gaussian singular-value bound with clamp-before-square, matched-null rank tests and selection effects, BBP spike threshold and overlap, ridge/pseudoinverse/truncation/shrinkage, Wigner/GOE scaling and moments, avoided crossings and level repulsion, real Wine data. Conditions (finite fourth moment for edges, Gaussian rotation invariance, exchangeability) are stated, and no false claim was found.
- All recomputed numbers agree with the page.
- No SVG text outside its box or overlapping. No document-level overflow at any layout. No console errors.
- Colour is consistent with the declared mapping (cyan sample, amber population/model, violet alternative convention, rose excluded). No green or olive.
- Scratch (standard library plus the earlier Jacobi solver) and NumPy/SciPy routes are present with outputs. All nine practice tasks have hints and solutions.

## Corrections

Author corrections, 2026-10-20, working tree on top of 189457cd. Not independently reviewed yet.

Checks (scripts are in the local topic folder `docs/teaching/math-foundations-reading-flow/random-matrix-theory/`):
- `check-conformance-corrections.py` (Python `-B`, standard library) recomputes every added or changed number and checks that each new practice input is outside every lab's control range: 45/45 pass.
- `probe-conformance-corrections.cjs` builds nothing. It loads the built page at 1280×900, 390×844 and 768×1024 with 200% root text (root font confirmed 32px). It checks document overflow, SVG text and marks outside their drawing, label overlaps, drawings that scroll, raw notation and word–number joins in the rendered text (prose, captions, SVG labels, readouts, opened data tables, practice), and console errors. It sweeps every lab control to both ends, every select option, the checkboxes, three redraws, and all-max and all-min combined states. It also scans the body outside section 10 for the new practice answers and setup phrases. Final run: `conformance-corrections-probe-report.json`. It found no overflow, no SVG issue, no scrolling drawing and no console error at any layout or swept state.
- `scripts/verify-random-matrix-models.mjs` still passes.

The remaining probe hits are true statements, not defects:
- "undefined" for 1/0 inverse gains in the ridge lab at λ = 0;
- the DOI token C5PC7J;
- "2.56" matching inside the raw data value 2.566.

Material findings:
1. MP histogram. Done. The new `SpectrumHistogram` (`RandomMatrixCanonicalDrawings.jsx`) draws one eigenvalue plot:
   - horizontal axis λ;
   - cyan bars for the sample density (mass/width), on the exact `randomMatrixBins` intervals;
   - the amber MP curve, with dashed amber edges labelled a and b;
   - a separate zero-atom stem pair (sample cyan, limit dashed amber, labelled "zero atom") whenever either side has an atom;
   - one cyan tick per root;
   - marked lines with a greedy label-row layout, so labels never stack.

   It replaces the two bar lists in F26/R28. The bin table and the raw data are kept under a "Data" disclosure. The same plot is reused in:
   - the matched-null lab R35 (observed top root and largest null maximum marked);
   - the spike lab R40 (top root cyan, limiting branch violet, ℓ amber; the outlier sits beyond b);
   - the Wine lab R55 (γ = 13/177).
2. Matrix–vector drawing. Done.
   - R06 is now cell grids: X (8×2) · q₊ = Xq₊ (8), with row 7, its weights and output cell 0 outlined in amber. Below it, Xᵀ (2×8) · Xq₊ = XᵀXq₊ ÷ 8 = Sq₊, with the feature 1 row and result outlined.
   - The same grid drawing replaces the null-input strips in R09 (Xq₁ = Xq₂ = 0).
   - Signed coordinate bars replace the strips in R08 (Xq₊, Xq₋) and R11 (z with the dashed removed-mean line, then Hz).
   - At narrow widths the drawings switch to two-decimal cells or stacked lines, and the bars turn horizontal, so nothing scrolls at 768@200%.
3. Practice leaks. Done, with new numbers and contexts:
   - P3: a 600-sample/150-marker screen, 1.251667/1.248333.
   - P4: a 64×40 EEG matrix at δ = .01. The lower bound clamps to 0; the upper bound is 4.8289, and the observed 3.5 lies inside it.
   - P5: a 250×90 survey with γ = .36 and ℓ = 1.4/2.5, giving 2.56/0 and 3.1/.677419.
   - P7: d = 1.5, c = −.75, giving 1.322949/4.677051, gap 3.354102 and P(G ≤ .5) = .030767. The ".004987521" sentence was removed from the body.
   - P9: the Wine part was replaced by B = 99 with two ties, score .03.
   - P6 (not flagged) also leaked lab gains 25/.25 and is now diag(.025, 5) + .3I.

   Lab reach for all of these is checked in the Python script. The probe's body scan finds no answer or setup phrase.
4. Repeated cautions and process language. Done.
   - Section 4 now opens with one statement: finite constructed or seeded matrices are compared with limiting laws, which are neither statements about one matrix nor significance tests.
   - Per-caption and per-paragraph disclaimers were removed (45 captions rewritten), including both Catalan sentences, "deliberately independent constructed ranks", "not sampled asymptotic evidence", "not a finite significance cutoff" and "not a proof".
   - The browser-tolerance, browser-investigation, stored-reference, "retained seed", "owns" and Jacobi "owner" text was removed. The docstring was changed in both the JS payload and `public/learn-code/.../covariance_spectrum_scratch.py`, which are still byte-identical.
   - The covariance and Wine API-validation paragraphs were cut to the operations and costs.
5. Missing spaces. Done across the topic file, the captions, SVG and table labels, the example questions and explanations, and the programme error strings. Subscripts were added (q₊/q₋, e₁, Sᵢⱼ, a₀₁…). The final rendered-text scan has no joins at any layout.

Diagram gaps 3–4 (minor):
- BBP overlap panel: added under the branch plot in R42, sharing the ℓ axis (0 up to 1.5, then .6 at ℓ = 2).
- Level repulsion: added as the new figure R53b after the unfolding paragraph. It pools eight seeded 48×48 GOE draws, unfolded with the semicircle CDF, against independent uniform points, with the Wigner surmise and exp(−s) curves. The caption reports the computed fraction of gaps below .25.

Minor findings:
1. Floating noise. The formatter now shows |x| < 10⁻¹² as 0, writes small values as m × 10⁻ᵏ, and uses a true minus sign.
2. The z^2/z^4 headers now read z²φ and z⁴φ.
3. The big tables in R28, R35, R40, R50 and R55 are now behind "Data" disclosures.
4. The Wine feature display names are fixed (e.g. "OD280/OD315 of diluted wines"); the identifiers stay in the data.
5. The sticky site header overlaying tall figures is a site-shell matter and was not changed.

Also: HTML matrix-grid cell values no longer break mid-number at 200% (topic CSS).

Screenshots looked at, from the final and previous runs, kept in session scratch:
- R06, R28, R35, R40, R42 and R53b at 1280;
- R06, R11, R28, R40 and R55 at 768@200%;
- the all-max and all-min lab states were captured.

Open:
- An independent reviewer still needs to confirm these corrections.
- The site-header overlay is unchanged.

## Closure

Checked: 2026-10-20 against the fixer's working-tree changes on commit 189457cd (served fresh at http://localhost:4795). Evidence (in `conformance/batch09/`):
- all 58 figures captured at 1280×900, 390×844 and 768×1024@200% (`rm2/`, composites `rm2/k-z768.png` and `rm2/k-phone.png`);
- the text, bounds, overlap and scroll scans at the three layouts (`rm2-scan.txt`), with no document overflow, no SVG text outside or overlapping, and no console errors;
- the rendered-text re-read (`rm2-text.txt`);
- a full-range sweep of all 13 range inputs and every option of the 10 selects (`probe.cjs`, `rm2-probe.txt`), with no marks or labels outside their SVG and no NaN/Infinity readouts. The only "undefined" hits are the intended mathematical "undefined" readouts.

Verdict: **ACCEPT**. All five material findings and both material diagram gaps are closed; two minor residuals remain.

1. Material finding 1 (MP histogram overlay): **closed.** F26 now draws the sample density bars, the MP curve, dashed edges a/b and per-root ticks on one eigenvalue axis. The same drawing is reused in the spike lab (F39), with ℓ, the limit and the top root marked. The bin tables moved into a "Data" disclosure.
2. Material finding 2 (matrix–vector picture): **closed.** F05 draws X (8×2) · q₊ = Xq₊ with row 7 traced, then Xᵀ (2×8) · Xq₊ = XᵀXq₊ ÷ 8 = Sq₊. It recomposes at 768@200%, and its arithmetic recomputes (6×1.414=8.485, /8=1.061).
3. Material finding 3 (practice leaks): **closed.** Every changed task is outside the lab ranges, which were verified against the live `min`/`max`/`step`/options:
   - practice 3: n=600 is above the n≤500 slider maximum;
   - practice 4: 64×40, δ=.01; the finite-bound lab offers ratios .25/.8 only, giving p=51 at n=64;
   - practice 5: γ=.36; the spike lab offers γ=.25/.5 only;
   - practice 7: c=−.75 is off the c∈[0,1.5] step-.1 grid, and P(G≤.5)=.0308 is not printed;
   - practice 9: B=99 with two ties.

   The deliberately wrong numbers in the practice 4 repair prompt (.039, 3.21) recompute as stated.
4. Material finding 4 (repeated cautions, process language): **closed.** The "owner", "retained seed", "only reference 1 stored", "original browser tolerance" and API-validation paragraphs are gone. "Constructed" remains 3 times and "not a proof" twice, each where it is needed.
5. Material finding 5 (missing spaces): **closed in learner prose and captions.** The rendered scan finds no joined word–number tokens. One visible figure title remains (minor 1 below).
- Diagram gap 3 (BBP overlap side) is now carried by the spike lab's overlap bars (finite versus limiting). Gap 4 is closed by the new F53, unfolded nearest-neighbour gaps against the Wigner surmise and Poisson.
- Earlier minors: closed.
  - The 1.23e-32 readouts now print 0.
  - The z²φ/z⁴φ header now uses superscripts.
  - The large tables are behind "Data" disclosures.
  - The Wine names are display names.

Remaining minor items (not blocking):
1. `RandomMatrixApplicationFigures.jsx:6`: the visible F37 title still reads "Population variance2 comes from a √2 generating scale". The SVG accessible title in `RandomMatrixObjectDiagrams.jsx:8` reads "Twenty diagonal and380 off-diagonal addresses". Insert the spaces.
2. F39 (spike lab): the top-right labels "ℓ", "b 2.25", "limit" and "top root" stack and cross their vertical lines at 390 px and at 768@200%. Stagger them, or move them into the legend.

### Closure follow-up (2026-10-20)
- Minor 1: **closed.** The R38 title renders "Population variance 2 comes from a √2 generating scale". The SVG title reads "Twenty diagonal and 380 off-diagonal addresses".
- Minor 2 (F39 labels): **improved, not closed.** The labels now sit on staggered rows, but vertical mark lines still pass through other marks' labels. Evidence: `rm3-f39.png` and `rm3-zoom.png`, captured with the site header made static.
  - At 390 px, ℓ=2: the dashed b line crosses "limit" and "top root".
  - At 768@200%, ℓ=2: the amber ℓ line and the dashed b line both cut "top root".
  - At 768@200%, ℓ=1.5: the ℓ line cuts "b 2.25".

  Fix: anchor each label beside its own line, on the side away from its neighbours, and give the label a background rect (or `paint-order: stroke` with a page-colour stroke). Alternatively, move the four names into the legend and keep only short tick letters at the top.
- Minor 2 (F39 labels), re-checked 2026-10-20: **closed.** Each label now sits on a page-colour panel, and the lines stop behind it. Placement no longer puts a label on a row another line crosses. I checked 390 px and 768@200% at ℓ=2 and ℓ=1.5 (`rm4-zoom.png`, `rm3-*-F39*.png`); all four labels (ℓ, b 2.25, limit, top root) are clear.
