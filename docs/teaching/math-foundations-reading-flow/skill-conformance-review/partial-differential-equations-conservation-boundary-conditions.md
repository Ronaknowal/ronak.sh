# Partial Differential Equations, Conservation & Boundary Conditions — skill-conformance review

Reviewed: 2026-10-19, source as of commit 189457cd plus working tree (lesson files unmodified). Reviewer: independent.
Verdict: material improvements

Evidence: rendered page at http://localhost:4795/learn/topic/partial-differential-equations-conservation-boundary-conditions.
- All 58 `figure` elements (F01–F58, numbered in page order; the source IDs P01–P66 also include the labs) and all 8 labs (`section.flow-lab`: L01 transport, L02 heat, L03 wave, L04 Poisson, L05 harmonic square, L06 Burgers, L07 inverse heat, L08 forced rod) were captured at 1280×900, 390×844 and 768×1024 with `html{font-size:200%}`, and the contact sheets were inspected.
- No document-level overflow and no console errors. 32 figure tables scroll internally across the layouts.
- The rendered-text scan found no raw `_`, `^` or TeX in learner text; its 45 hits are all program file names.
- The full rendered text (141 kB) was read in page order.
- Python `-B` recomputed the following, and all agree with the page:
  - control-volume fluxes −35/16 and −105/16;
  - heat centres .52021 (fixed) and .56946 (insulated) at θ=.05;
  - wave contributions .44237 + 0 + .16233 = .6047;
  - harmonic half-depth .19926841;
  - inflow value .895;
  - inverse-heat attenuation 2.348e−5 (log −10.65917);
  - settling time 4 log 4/π² = .561844.
- Scratch is in `conformance/batch14/`: `pde-text.txt`, `pde.py`, `partial-differential-…/`, `…-labs/`, `pdes.log` and `sheets/pde*`.

## Material findings
1. [D] Five of the fourteen practice tasks are worked in the body (failure mode 16):
   - **1** (`…jsx:448`, k=2+x, u=x²+t, source with and without the kₓuₓ term): F06 is exactly this field, with "required source is −3−4x. Removing the material-gradient contribution changes the source to −3−2x".
   - **2** (`:449`, k=2, h=3, 4 K hotter; outward flux, uₓ, axial j): F11 gives "slope of +6 and conductivity 2 produces axial flux −12", and F12 gives "coefficient of 3 and an endpoint departure of +4 give outward transfer +12".
   - **6** (`:453`, sin²(πx) corner compatibility): F14's caption and section 4 answer it ("f″(0)=2π² … would conflict … smooth for positive time").
   - **11** (`:456`, inverse-heat discontinuity from sin(nπx)): section 10 gives the complete argument with the same sequence and norms.
   - **12** (`:457`, frequency ×4): F52's caption and the following paragraph state every requested change ("multiplying frequency by four halves δ, doubles phase lag, halves delay … squares the former…").

   Fix: change the objects.
   - 1: k=1+x², u=x³+2t.
   - 2: h=1.5 at the right end with a 2 K colder rod, so the sign also flips.
   - 6: initial x(1−x) with fixed ends; it is value-compatible, and uₓₓ=−2≠0 fails the stronger corner condition.
   - 11: ask for the analogous argument for the backward wave or Laplace–Cauchy problem, or use L² with cos modes and insulated ends.
   - 12: frequency ÷9.

   The other nine tasks (for example 3, 4, 7, 8, 9, 10, 13) change both numbers and context. Task 13's tolerance .025 is not on the L08 slider grid.
2. [C] Two figures claim drawn content they do not contain, and several core conservation drawings carry no labels on the drawing itself.
   - **F11 ("outward" at the two ends).** The caption says "The normals, slope probes and flux arrows are linked in the drawing so the word outward has a geometric meaning". The drawing is a grey rod with one unlabelled cyan arrow above the left end and one rose arrow above the right end. It has no normals, no slope probes and no values (`sheets/pde-desk-02.png`).
   - **F47 (Rankine–Hugoniot for 2→0 versus 0→2).** The caption says "The left and right characteristic arrows now separate instead of entering". The x–t drawing contains only the single jump line; no characteristics are drawn (`sheets/pde-desk-06.png`). L06 directly below does draw the entering characteristics, so the static figure contradicts its own caption rather than the page.
   - **F03, F07 and F12** carry their fluxes, normals and transfers only in a table under the drawing. The arrows on the drawing are unlabelled: F03 control-volume arrows, F07 square faces, F12 hot/cold Robin arrows.

   Fix:
   - F11: draw the temperature profile near each end with its slope triangle ("uₓ=+6", "uₓ=−6"), the outward normal (n=−1, n=+1) as a dashed arrow, and the flux arrow labelled "j=−12" / "outward +12".
   - F47: draw both panels with characteristic lines from the left state (slope 1/2) and the right state (vertical), entering the shock line x=t for 2→0 and leaving a wedge for 0→2.
   - F03/F07/F12: put each arrow's value on the arrow ("in 35/8", "source −25/8", "storage 5/4"; face transfers "1", "2").
3. [B] The reading load is very high, with repeated meta text and cautions.
   - "If the table continues, focus this region and use Left/Right…" is printed 27 times.
   - Axis-scale sentences ("Position x. Scale 0 to 1; vertical −0.45 to 4.95") appear 74 times as visible text.
   - Most figures embed a value table that repeats the drawing. The L03 wave lab and L05 harmonic lab print long sample tables (x = −3, −2.96875, …) under the plot.
   - Captions are followed by paragraphs restating them. Many results carry a "not a claim that…" disclaimer:
     - "These numbers use dimensionless teaching quantities";
     - "not a claim that source-free transport always conserves…";
     - "These tiles are not finite elements or an error certificate";
     - "This calculation is not a general entropy-solution theorem for other fluxes";
     - "The minimum lies at c=1 along this trial family. The full weak/coercivity argument, rather than this one-dimensional slice alone, proves the stated minimizer".

   Fix: move the keyboard hint into the table's accessible name and the axis sentences into the text alternative. Collapse the sample tables behind a "values" disclosure. Keep one interpretation per figure, and state once, in the opening, that the numbers are dimensionless teaching inputs.

## Diagram and illustration gaps
1. **Shock characteristics (core, F47).** See material finding 2. This is the canonical Lax-entropy picture.
2. **The flux-sign picture at a boundary (core, F11/F12).** See material finding 2. Without it, the Neumann/Robin sign rules in section 2 are carried by tables.
3. **Classification by principal matrix (section 7, F40, minor).** F40 reuses the harmonic square, a wave cone and a heat rectangle, and the diag(1,1)/diag(−c²,1)/(1,0) comparison lives only in a table. A small three-panel drawing of each equation's principal quadratic form as a level set (a circle for elliptic, a hyperbola pair for hyperbolic, parallel lines for parabolic) would show "same signs / opposite signs / one zero direction" directly.
4. **Separation of variables as a product surface (section 4, minor).** F19 separates X(x) and T(t) into two plots, but the reader never sees the field u(x,t) = X(x)T(t) itself. Draw a small x–t heat map of e^(−π²t) sin(πx) beside the two factor plots, with one x-slice and one t-slice marked on it.

## Minor findings
1. [E] Floating noise is printed for exact zeros in tables: F36 strain "1.850e−32" at t=.5, and L02 mode contributions "−1.064e−7 … 4.618e−52". Snap values below 1e−12 to 0, and show the tail entries in log form as the truncation bound already does.
2. [C] L08 (forced rod): at the default L=1, the fixed 0–2.1 vertical axis (sized for L=2) leaves the 0.2 K excess and the 0.25 K steady centre in the bottom eighth of the plot. The decay being taught is hard to see. Let the axis follow L, or add an excess-only panel.
3. [C] F13 (periodic ring) is a large circle with "Same seam" and one dot. It does not show the cut interval, the two opposing outward normals or the matched value and flux it describes. Draw the ring with the cut opened into an interval beneath it and the two normals labelled.

## Verified clean
- Coverage: all blueprint outcomes are taught:
  - integral-to-local balance with constitutive law and variable k;
  - divergence and Laplacian;
  - initial/boundary data and well-posedness;
  - Dirichlet/Neumann/Robin signs and periodic seam;
  - transport by characteristics with inflow and compressive density;
  - boundary-selected eigenmodes and Fourier series with an analytic tail bound and positive-time smoothing;
  - energy and maximum principles, heat kernel and infinite speed;
  - wave d'Alembert, dependence cone, standing modes and energy;
  - Poisson compatibility, harmonic square and classification;
  - weak point source, Green function and energy minimiser;
  - Rankine–Hugoniot, entropy and rarefaction;
  - inverse heat ill-posedness, skin depth and the forced-rod capstone.
- Hypotheses are stated where needed (regularity for the maximum principle, regular Sturm–Liouville conditions, CFL-free continuous claims). No false statement was found.
- A first-pass route is present in the opening.
- Labs open with live results, have no prediction UI, and their controls act on the topic's quantities.
- Every lab range, select and button was driven to both ends at desktop and phone width (104 states). No SVG text outside its drawing or overlapping, no NaN/∞ readouts, no page errors (`pdes.log`).
- Colour follows the module vocabulary (amber selected or current, cyan comparison, rose second identity). No green or olive.
- Scratch and SymPy/SciPy programmes have outputs. All fourteen tasks have hints and reasoned solutions.

## Corrections

Author corrections, 2026-10-21, on the working tree above commit 189457cd. Changed files: the topic entry, `PdeReadingDrawings.jsx`, `PdeReadingFigures.jsx`, `PdeReadingLabs.jsx`, `pde-reading-flow.css` and one interpretation sentence in `pde-examples.js` (programme code and recorded output unchanged). Checks are kept in the topic folder (`docs/teaching/math-foundations-reading-flow/partial-differential-equations-conservation-boundary-conditions/`):
- `browser-check-r8.cjs`: every mechanism P01–P66 present. In every SVG it checks clipped or overlapping text, marks outside the drawing, and line or path strokes (sampled along their length) through labels. It sweeps 565 lab states per layout (every select and checkbox value, up to 41 values of each slider including both ends, and every discrete value crossed with each slider's ends). It also scans rendered text for raw `_ ^ { }` or TeX and literal undefined/null/NaN/Infinity, checks process wording, overflow and console errors, and takes screenshots.
- `leaks-r8.py`: practice needles against the body with practice removed, the figure, lab and drawing sources, the programme code and output, and the captured rendered body. It also checks lab reachability against each lab's fixed values and control grids.
- `numbers-r8.py`: every added or changed number, recomputed with SymPy.

Results on a production build at 1280 px, 390 px and 768 px with 200% text:
- 66/66 mechanisms, 0 console errors, no page overflow.
- Static geometry: 0 problems in the lesson's drawings. The only report is the shared site element `hide-tail`, outside the lesson.
- Labs: 565 states per layout, 0 problems.
- Rendered text: 0 raw markup, 0 undefined/null/NaN/Infinity, 0 process words, 0 table scroll notes, 0 visible axis-scale sentences.
- leaks 0 hits, numbers 0 failures, `find-jsx-comma-text` clean, `npm run check:repository` passed.

Screenshots are in the scratchpad `pde-fix/shots3/`. Looked at: P03, P07, P10, P12, P14, P21, P52 and P63 (default and L=2) at desktop, plus P10, P12, P14, P63-L2 at 768@200% and P52 at 390.

| Finding | Resolution | Check |
| --- | --- | --- |
| Material 1, practice 1 leaked by F06 | New object: layered wall, k=1+x², u=x³+2t. Source 2−6x−12x³; the wrong substitution gives 2−6x−6x³; the missing term is 6x³. | numbers-r8, leaks-r8 |
| Material 1, practice 2 leaked by F11/F12 | Right end of a copper bar: k=4, h=1.5, 2 K colder. Outward flux −3 W/m², uₓ(L)=0.75 K/m, j=−3 (heat enters); the sign flips. | numbers-r8, leaks-r8 |
| Material 1, practice 6 leaked by F14 and section 4 | Initial x(1−x) with fixed ends: the values agree, but uₓₓ=−2≠0 fails corner compatibility. bₙ=8/(n³π³) for odd n; the positive-time solution exists. The body's sin² corner sentence no longer answers it. | numbers-r8, leaks-r8 |
| Material 1, practice 11 leaked by section 10 | Insulated rod on [0,2], α=1/2: initial fields 3+3cos(nπx/2) against the uniform field 3. The initial L² difference is 3; the later difference is 3exp(−n²π²T/8). | numbers-r8, leaks-r8 |
| Material 1, practice 12 leaked by F52 and prose | Frequency ÷9: δ×3, phase lag ÷3, delay ×3, amplitude ratio becomes its cube root. The prose duplicate of the ×4 statement was removed. | numbers-r8, leaks-r8 |
| Practice 13 (steady centre 1 K at L=2 was in F55/prose and the programme output) | L=1.2 m, A=0.3 K, ε=0.025 K: centre 0.36 K, rate π²/5.76≈1.71347/s, time 5.76 log 12/π²≈1.45022 s. L=1.2 and ε=0.025 are off the L08 slider grid. | numbers-r8, leaks-r8 reachability |
| Practice 14 (F58/P66 after the tasks answered it) | P66 and its sentence moved into task 14's reasoned solution. | leaks-r8 |
| Material 2, F11 (P12) | New drawing: profile with slope triangles uₓ=+6 and −6, dashed outward normals n=−1 and n=+1, axial flux arrows "j = −12: 12 out" and "j = +12: 12 out", k=2. It uses a stacked label layout in narrow columns. The table was removed and the caption paragraph rewritten to read the drawing. | browser-check-r8 geometry; screenshots |
| Material 2, F47 (P52) | Two panels: 2→0 with speed-2 cyan characteristics and vertical rose characteristics entering x=t; 0→2 with vertical and speed-2 characteristics leaving the shaded gap 0<x<2t. The key names the states and speeds; the caption paragraph describes these panels. | numbers-r8; screenshots |
| Material 2, F03/F07/F12 labels | F03 arrows read "out 35/16" and "in 105/16", the source "source −25/8", with the note "net in 35/8, source −25/8" / "storage 5/4". F07 faces read "out 1/2/0/0" with "total out 3". F12 arrows read "out +12" or "in 12" with "u − bath = ±4", "h = 3". The repeated tables were removed. F01 and F61 now print values on the rod (staggered in narrow columns), and F38's rod and the L04/L08 rods label their transfers. | numbers-r8; browser-check-r8 |
| Material 3, reading load | Keyboard hint moved into each table region's accessible name (27 visible notes → 0). Axis-scale sentences moved into each SVG's text alternative (74 → 0). The L02 mode table, L03 profile, L04 profile and L05 slice samples sit behind a "Values" disclosure. The dimensionless convention is stated once in the opening. The disclaimers the review lists were removed, along with duplicate cautions, figure-internal restatements, "Reset restores…" sentences and repeated roundoff/sampling caveats, keeping one statement each. Walk-throughs that claimed drawn content not present (F31 integration by parts, F28 "links each differentiation", F32 "highlighted peak", F57 arrows) were rewritten to match the drawings. | browser-check-r8 counts; text read in `practice-*.txt`/`body-*.txt` |
| Diagram gap 3, classification | F40 is now three level-set panels: circle (diag(1,1), same signs), hyperbola pair ±1 with dashed asymptotes (diag(−1,1), opposite signs), parallel lines (diag(1,0), one zero direction). It is three-up at wide widths and stacked otherwise. Prose introduces ξ, η and Q=1. | screenshots |
| Diagram gap 4, product field | F19 adds a space–time map of e^(−π²t)sin(πx) with the solid row t=0.1 and the dashed column x=0.5 = T(t). Prose reads it. | numbers-r8 (T(0.1)=0.373) |
| Minor 1, floating noise | `snap` (below 1e−12 of scale → 0) for F36 energies, the L03 readout and table, and the L04/L05 tables. L02 contributions are printed as sign·m×10ᵉ from logarithms (ln time factor column), with sine residue snapped to 0, so tiny real terms never underflow and exact zeros print 0. | numbers-r8 (strain(1/2)=0); browser-check-r8 bad words |
| Minor 2, L08 axis | The vertical scale follows the problem data, top 1.1(L²/4+A), so time decay runs on a fixed scale for each choice. The default top is 0.495. | screenshots P63 default/L=2/L=0.25; sweep 0 problems |
| Minor 3, F13 ring | Ring with seam "0 ≡ L", "cut, unroll" arrow, interval with x=0 and x=L, dashed normals n=−1 and n=+1, and a dashed link labelled "u(0)=u(L) and j(0)=j(L)". | screenshots; geometry |
| Shared Plot defect found while checking | A displaced zero tick label overlapped the end tick in about 40 plots: the end label is now dropped when within 1.25 rem of the zero label, the zero x-label sits on the tick row, and the middle x-tick is dropped in narrow plots. | browser-check-r8 (was 43 static and 510 lab overlaps, now 0) |

Not changed: equation regions that overflow at 768@200% still show their own keyboard hint (18 at that layout). That hint belongs to `PdeReadingEquation` and appears only when the equation actually scrolls.

## Closure

Closure review, 2026-10-21, independent of the fixer. Source: working tree above 189457cd (sha1 prefixes: topic `8b6876391a8e`, `PdeReadingDrawings.jsx` `e0000e409a37`, `PdeReadingFigures.jsx` `435df18e1f8c`, `PdeReadingLabs.jsx` `8acd31522e91`, `pde-reading-flow.css` `7c73ef2791a6`, `pde-examples.js` `4773ce8d7676`), served as a production build on http://localhost:4795.

Verdict: **ACCEPT**. Every material finding, diagram gap and minor finding is closed. Four minor items remain; none blocks closure.

What was checked:
- The author's browser check, copied with an Edge launch, screenshots of all 66 mechanisms and min/max screenshots of each lab range, was rerun against the shared server at 1280, 390 and 768 px with 200% text. Results:
  - 66/66 mechanisms at every layout, 0 console errors, no page overflow;
  - 0 lesson geometry problems (the only report is the site's `hide-tail` element);
  - 565 lab states per layout with 0 problems;
  - 0 raw markup, 0 undefined/null/NaN/Infinity, 0 visible table-scroll notes and 0 visible axis sentences. The 18 scroll hints at 768@200% belong to equations that really scroll, as recorded.
- I looked at the desktop contact sheets for all 66 mechanisms, plus the phone and 768@200% sheets.
  - F11/P12: profile, slope triangles uₓ=±6, dashed normals n=∓1 and flux arrows j=∓12 "12 out".
  - F47/P52: two panels. For 2→0, speed-2 cyan and vertical rose characteristics enter x=t. For 0→2, they leave the shaded gap 0<x<2t.
  - F03, F07 and F12 carry their values on the arrows. The F07 faces of j=(x,2y) give 0, 1, 0, 2, total 3 = ∫div j.
  - F13/P14: ring, seam, unrolled interval, normals and the matched-value-and-flux link.
  - F40/P10: circle, hyperbola pair with asymptotes and parallel lines.
  - F19/P21: space–time map with row t=0.1 and column x=0.5.
  - L08/P63: the axis follows L (default top 0.495, with L=2 and L=0.25 checked).
  - Snapped zeros in F36 strain and the L02 log-form contributions.

  At 390 and 768@200% the stacked label layouts of P12 and P14 are clear and nothing is clipped.
- All 14 practice solutions were read in the rendered page with their disclosures open (`run/practice-*.txt`). Task 14's P66 sits inside its solution.
- `leaks-r8.py` on the rendered phone body: 0 hits. A text search of the rendered body finds none of the listed disclaimers. The L08 grid (L in steps of .25, ε in steps of .01) cannot reach task 13's L=1.2 or ε=0.025.
- `find-jsx-comma-text` is clean on the topic and the three PdeReading files.
- Python -B recomputed (`nums.py`):
  - task 1: s=2−6x−12x³; the wrong form 2−6x−6x³ misses 6x³;
  - task 2: outward −3 and uₓ=0.75;
  - task 6: bₙ=8/(n³π³) for odd n, 0 for even n;
  - task 11: ∫₀²cos²(nπx/2)=1 and rate n²π²/8;
  - task 13: centre 0.36, rate 1.71347, time 1.45022 (consistent with C=2, k=0.5 in P61);
  - F03: net in 35/8, storage 5/4;
  - F19: T(0.1)=0.37271;
  - the L08 axis tops 0.495, 1.32 and 0.237.

Evidence: scratchpad `conformance/closure/pde/` (`check.cjs`, `run/{desktop,phone,tablet200}.json`, `run/body-*.txt`, `run/practice-*.txt`, the screenshots in `run/`, `sheets/desk-*.png`, `sheets/phone-*.png`, `sheets/tab-*.png`, `sheets/labx-*.png` and `nums.py`).

Remaining items (all minor):
1. Task 2 calls the bar "copper" with k=4 W/(m K). Copper is about 400 W/(m K). Drop the material name, or name a low-conductivity one; the numbers stay as they are.
2. P48 ("Piecewise integration retains the source functional", section 8) prints 0.14814814814814814, 0.07407407407407407 and 0.2222222222222222. Print 4/27, 2/27 and 2/9. This predates the fixes; the first review missed it.
3. The P41 key reads "u+2−3x; endpoints2 and−1". It needs spaces: "endpoints 2 and −1". This also predates the fixes.
4. The F19/P21 space–time map gives no value scale beyond "stronger amber means larger u". Add "u from 0 (charcoal) to 1 (full amber)".

About nine one-sentence scope notes of the form "is not a …" remain, each stated once. They are acceptable.

Evidence note: the author sweep matches discrete × slider combinations by accessible name. Range names include the current value, so those combinations are skipped. Its single-control sweeps fall back to control index, so every range end is still covered, and the extreme screenshots were inspected separately.

### Corrections follow-up (closure minor items), 2026-10-21

| Item | Resolution | Check |
| --- | --- | --- |
| Task 2 material name (copper is about 400 W/(m K)) | The material name is dropped: "A bar with k=4 W/(m K)…". | rendered practice text; leaks-r8 needle updated |
| P48 prints long floats | The piecewise integrals are shown as 4/27, 2/27 and 2/9. | tablet200-P48 screenshot |
| P41 key "endpoints2 and−1" | Now reads "endpoints 2 and −1". | rendered body text |
| F19 map value scale | A gradient key "u = 0 … u = 1" uses the cells' amber opacity range, followed by "Shading: u=X(x)T(t) from 0 (dark) to 1 (full amber)". | phone-P21 screenshot |
| Lab sweep combination step | Sliders are matched by their stable name (the label's name text, without the value output) and never by index fallback. Skipped combinations are counted and reported. | browser-check-r8: 579 states per layout (was 565), 0 problems; the 6 skipped per layout are Poisson's mean-slider combinations in the endpoint-value boundary mode, where that slider does not exist |

Rerun on a fresh build at 1280 px, 390 px and 768 px with 200% text: 66/66 mechanisms, 0 console errors, no overflow, 0 lesson geometry problems, 0 lab problems, 0 raw markup or bad words, leaks 0 hits. Screenshots are in the scratchpad `pde-fix/shots4/`.

### Closure recheck, 2026-10-22

Independent recheck of the closure follow-up on the shared production build (http://localhost:4795) at 1280 px, 390 px and 768 px with 200% text. Verdict: **confirmed**. All four closure minor items are closed and nothing regressed. One cosmetic note follows.

Checked (evidence: scratchpad `conformance/closure/pde/run2/` and `run2.log`):
- **Task 2.** The rendered practice text reads "A bar with k=4 W/(m K) exchanges heat…", with no material name, at every layout. Closed.
- **P48.** The table "Piecewise integration retains the source functional" shows Left 4/27, Right 2/27 and Total v(1/3) 2/9, which agree with the programme output (pairings 2/9 and 2/27). Closed.
- **P41.** The legend reads "u+2−3x; endpoints 2 and −1". Closed.
- **F19/P21.** A gradient key "u = 0 … u = 1" sits under the map, followed by "Shading: u=X(x)T(t) from 0 (dark) to 1 (full amber)." Closed.
- **Regression.** The closure copy of browser-check-r8 was rerun at all three layouts. Results:
  - 66/66 mechanisms, 0 console errors, no page overflow;
  - static geometry: only the site's `hide-tail` element;
  - 565 lab states per layout, 0 problems;
  - 0 raw markup or bad words;
  - 18 scroll notes at 768@200%, as before.

  `leaks-r8.py` on the fresh rendered bodies: 0 hits at each layout. `find-jsx-comma-text.mjs` is clean on the topic and the PdeReading*.jsx files.

Note (cosmetic, optional): at 768@200% the gradient-key end labels wrap to "u =" over "0" and "u =" over "1" (`run2/tablet200-P21.png`). They are still legible; `white-space: nowrap` on the key labels would keep each on one line.

### Closure recheck 2, 2026-10-22

This recheck covers the coordinator change: the F19 gradient key end labels should no longer wrap. It ran against the production build at http://localhost:4795 at 1280, 390 and 768 px with 200% text. Scratch files are in `conformance/closure/pde3/`: `key.cjs`, `clip.cjs`, `*-F19-key.png` and `tab200-key-wide.png`.

Verdict: **confirmed.**
- The "u = 0" and "u = 1" spans have `white-space: nowrap` and render on one line at every layout. At 768@200% each is 48 px tall, one line height (`tab200-key-wide.png`).
- The "u = 1" span ends exactly at the key's right edge (729.6 px), so it does not overflow.
- No console errors and no page overflow.
- `find-jsx-comma-text.mjs` on PdeReading*.jsx: clean.
