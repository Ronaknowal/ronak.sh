# Ordinary Differential Equations & Linear Systems — skill-conformance review

Reviewed: 2026-10-19, source as of commit 189457cd plus working tree (lesson and drawing files unmodified). Reviewer: independent.
Verdict: material improvements

Evidence: rendered page at http://localhost:4795/learn/topic/ordinary-differential-equations-linear-systems. Per-figure captures of all 68 `OdeMechanism` drawings and labs (E01–E68 = F01–F68) at 1280×900, 390×844 and 768×1024 with `html{font-size:200%}`, plus a geometry and text scan (scratch `conformance/batch13/ordinary-differential-equations-linear-systems/`, contact sheets `conformance/batch13/sheets/ode-*.png`). Hand and Python recomputation of the prose numbers listed under “Verified clean”.

## Material findings
1. [E] `OrdinaryDifferentialEquationsReadingPrimitives.jsx:71` gives every scene `--ode-min-width: width/16 rem`. As a result, each drawing keeps a 640 px minimum (1280 px at 200% text) and scrolls sideways inside a 350 px column on phones and a 411 px column at 768/200%. The scan flags all 68 figures at both narrow layouts. At 390 px the reader sees about half of each drawing:
   - F01 cuts off the object box and the room arrow (`sheets/ode-phone-sel-01.png`).
   - F24 hides the mass and the spring force labels of the canonical spring–damper anatomy.
   - F30 hides the U(t)e₁ arrowhead and the x₁ axis.

   At 768/200% only about a third is visible (`sheets/ode-tab-sel-01.png`). Even at 1280 px, F51 and F63–F68 scroll, so the six-panel method chooser F68 hides its last two panels. The skill requires recomposing into stacked panels rather than scrolling. Fix: drop the rem min-width for single plots so they scale to the column. Split the two-column drawings (F31, F36, F51, F63, F65–F68) into stacked panels below 700 px, and move long SVG labels (“relative stored energy; 1 W = 1 J/s”, “spring −kq=−4 N; damper −cv=1 N”) into the reflowing caption.
2. [B/C] Drawings appear before the prose that introduces their content, so symbols are used before they are taught.
   - `…jsx:31` puts E01 (`BalanceObject`) first in section 1, ahead of any text. It shows “C=600 J/K”, “Cx=24000 J”, “P=0 W” and “60(P−Gx)/C = −8 K/min” before x, C, P, G or the unit conversion are defined in `:32–34`.
   - The same pattern opens sections 2, 5, 6, 7, 8, 9, 10, 11 and 12. E06, E24, E29, E36, E41, E47, E52, E58 and E64 each come before the bridge sentence that states the section's question, and several show quantities defined only afterwards. For example, E36 classifies “semisimple imaginary pair / zero Jordan block” before the table and `:186` define “semisimple”.
   - Most labs (E05, E08, E26, E33, E44, E54, E57, E59, E66) state their question and controls in the paragraph after the lab.

   Fix: in each section, put the bridge or question sentence and a one-line lead first, then the figure, then the walk-through. Move E01 after `:32`, or reduce it to labelled heater/object/room arrows with no formulas until `:34`.
3. [C] The fundamental-matrix column picture (E30 `EvolveIndependentColumns`, reused in E32 and E33 = F30, F32, F33) is the lesson's central picture of e^{tA}, but it is hard to read:
   - The labels “U(t)e1” and “U(t)e2” sit in the top-right of the plot, up to 1 unit away from their arrows. Long dotted leaders cross the dashed x₀ diagonal and the unit square to reach them.
   - The module vocabulary reserves dotted lines for residuals and auxiliary constructions.
   - In F33 the amber column ends at (0.47, 0) on the axis, while its label floats at (1.2, 1.1).

   The reader cannot match a label to its column. Fix: label each column at its own arrowhead (“U(t)e₁ = (0.47, 0)”), drop the leaders, and draw the weighted components a·U e₁ and b·U e₂ as dashed arrows meeting at the white sum point, with the sum labelled.
4. [C] Section 7 stability classification (E36 `StabilityPortraits`, F36). The four panels draw two or three paths, each 1.25 time units long, on fixed ±4 axes. The paths are a few pixels long near the origin, so “decay”, “unstable direction”, “bounded rotation” and “unbounded shear” cannot be seen. This is the canonical picture of the topic. See diagram gap 1.
5. [D] Practice C leaks through a lab. `FiniteLifetimeLab` (`OrdinaryDifferentialEquationsScalarDrawings.jsx:166`) lets x₀ reach 2, where the plot prints “maximal interval: t<0.5”. That is the first answer of Practice C (“change the initial value to 2 … find the maximal interval”). Fix: cap the slider at 1.5, or change the practice to x₀=3 or to x′=2x².

## Diagram and illustration gaps
1. Phase portraits for 2×2 linear systems (material, see finding 4). Proposed drawing, after `:186` and before the table: four equal-scale panels on ±2 axes, each with about 12 trajectories from a ring of starts, arrowheads showing direction, and real eigenlines drawn as solid pale lines:
   - stable node, diag(−1,−2): curves bending into the slow eigenline;
   - saddle, diag(−1,1): incoming e₁ and outgoing e₂;
   - centre, the rotation J: closed circles;
   - the Jordan block [[0,1],[0,0]]: horizontal lines moving right above the axis and left below it.

   Each panel names its eigenvalues. This also gives section 7's “missing growing mode” (E37) its context.
2. The numerical step against the exact curve (F52–F54). The Euler, midpoint and RK4 endpoint differences (0.19, 0.0065, 3×10⁻⁶ K) are invisible on the 26–42 K axis, so “Euler under-shoots, midpoint nearly matches” is read only from the table. Add a zoomed inset of the last 0.1 min on a ±0.25 K scale with the exact endpoint and each method's endpoint, the gap labelled.
3. (minor) E48/E49 shear paths (F48, F49) mark the intermediate points (2,1), (2,3), (1,2), (3,2) without coordinate labels; the reader must use the table. Label each point.
4. (minor) E44 `PulseTimingLab` draws only the cyan pulse in the input panel. The pink comparison pulse starting at 1, which the table and the state plot use, is missing from the input timeline; draw it dashed.

## Minor findings
1. [E] Raw `^` in SVG labels: `OrdinaryDifferentialEquationsScalarDrawings.jsx:128–129` “bound .5e^.2t” and “actual .5e^−.2t” (F14). F34 shows “eˢ·3x₂(s)=3” correctly, but F14 does not. Practice H's question text (`…jsx:354`) prints “A_d,B_d” with raw underscores, although the solution uses `<sub>`.
2. [C] F13 (Picard): the violet x₂ curve is hidden under the amber x₃ curve, while the table lists four colours. Offset or thin the curves, or plot the differences from the exact curve.
3. [C] Several drawings use rose/violet/lilac identity hues (F12, F13, F21, F25, F35), which the math visual vocabulary grants only to named modules. Each states its mapping in its caption, so the impact is low, but the module record should list this topic's identity hues.
4. [C] F42 (`SeparateInputIntervals`) mixes T=2 contributions (first table) with the t=1 evaluation (second table) in one figure, and the prose before it discusses only y(1). Show one horizon.
5. [B] Label formatting: “ratio2/√δ”, “integral15/4”, “−.2x”, “0,.25” (F11, F20). Prose spacing: `:84` “x′ = x,x(0) = 1”, and similar comma-joined equations at `:111`, `:323` and `:369`.
6. [C] F35 (`ScalingAndSquaring`) draws four overlapping parallelograms whose relation to “scale, Padé, square” is not readable without the table. A three-stage strip (A/2ˢ → R ≈ exp(A/2ˢ) → R²ˢ) with the second basis column tracked would serve better.
7. [C] F55 shows a stray hook glyph at the top-left of the signed-error axis, and the “0.05” and “0” tick labels sit 4 px apart.

## Verified clean
- Coverage: all twelve blueprint outcomes are taught. These are: the thermal state, rate, units and IVP; the direction field and phase line; local Lipschitz existence and uniqueness, the square-root nonuniqueness, x′=x² blow-up and the Gronwall bound; separation and integrating factors that keep equilibria; second-order to state form with damping, energy and resonance; the matrix exponential with singular, rotation and Jordan cases; the stability table, transient norm growth and the conserved mode; variation of constants and the augmented held-input update; time ordering, Liouville's formula and commuting families; Euler, midpoint and RK4 with the defect-to-global bound and stability; solve_ivp status, mesh versus queries, events and stiffness; and IVP versus BVP. All sixteen listed misconceptions are met.
- Numbers recompute: 32.7492; ln2/0.2=3.4657; 21.036383; logistic rates 0, 1, 0, −3; Picard 18.096667 against 18.096748; 0.335160 and 0.745912; q(1)=0.150574 for c=2; √5e^−0.5=1.356244; y(0.5)=0.786939 and y(1)=0.477302 (with 0.17559 at T=2); RK4 slopes −8, −7.6, −7.62, −7.238 with endpoint 36.1935; Heun/Euler 0.2/0.52 with ratio 29.090909 and 0.113636; RMS 0.848528; Practice G √17/e=1.516806; Practice L q(2)=−1.135204; Practice O 15/7.
- Necessary conditions are kept: Lipschitz uniformly in t on a rectangle with Mh within the radius; the exactness condition needs a simply connected region; the inverse-based B_d holds only if A is invertible; the RK4 order needs smoothness; tolerance is a local estimate; the event-detection limits are stated.
- The basic objects are drawn before the labs: the heater/object/room balance (E01), the spring–mass–damper anatomy (E24), the compartments (E29), the evolving basis columns, the held-input augmented generator, the Euler rate rectangle and the RK stage probes. Labs show live results with no prediction gate.
- No page-level overflow and no console errors at the three layouts. Scratch (standard library) and SciPy routes are both explained with before and after notes. Every practice task has a hint and an explained solution.

## Corrections

Author correction round, 2026-10-21 (not an independent review). Files changed: the topic entry `src/learn/data/topics/ordinary-differential-equations-linear-systems.jsx`; `OrdinaryDifferentialEquationsReadingPrimitives.jsx`, the ten `OrdinaryDifferentialEquations*Drawings.jsx` files and `ordinary-differential-equations-reading-flow.css` in `src/learn/components/lesson-labs/`; `src/learn/data/ordinary-differential-equations-reading-flow-examples.js` (the `changed_systems.py` programme and its output, re-executed with Python 3.12.8, NumPy 2.4.4 and SciPy 1.16.2) and `ordinary-differential-equations-programme-explanations.js`. No shared reader component, registry, ledger or vocabulary file was edited.

Checks are kept in the local topic folder `docs/teaching/math-foundations-reading-flow/ordinary-differential-equations-linear-systems/`:
- `check-conformance-corrections-browser.cjs`: renders the built page at 1280×900, 390×844 and 768×1024 with `html{font-size:200%}`. It reports page overflow, scrolling drawings, SVG text that overlaps or leaves its drawing, marks outside the drawing, the smallest label, raw `_ ^ { }` or TeX and the literal words undefined/null/NaN/Infinity in rendered text with every practice solution open, and comma-joined equations. With `--sweep` it drives all 14 labs: each control's ends and midpoint, every pair of range ends with each select option, and every preset button. Final run (build of this source, port 5912): overflow 0 at all three layouts; all 68 figures recompose (`data-compact`) at both narrow layouts; 0 label overlaps or marks outside; smallest label 16 px (desktop), 13 px (phone) and 15 px (768/200%); raw notation 0; literal words 0; 434 lab states with 0 problems; 0 console errors. The two remaining "spacing" hits are the function names `expm1` and `atan2`. Report and all 204 per-figure screenshots: `conformance-corrections-evidence/`.
- `check-conformance-practice-leaks.py`: searches 63 answer and setup phrases of the 15 practice tasks in the body, every drawing source and every body programme's question, output and explanation. It also enumerates the full control grids of E05 (294,011 states), E15, E39 (673,501), E59 (2,000) and E61 (420) against the practice inputs and answers. Result: pass, 0 leaks.
- `node scripts/find-jsx-comma-text.mjs` on every changed `.jsx` file: clean.

| Finding | Resolution | Check |
| --- | --- | --- |
| M1 rem min-width; drawings scroll | `--ode-min-width` removed. `OdeFigure` measures its column, and below 36 root-em every plot switches to a 420-unit canvas (equal-scale planes keep their ratio). Custom scenes were redrawn at 420–480 units. Multi-panel drawings (E31, E35, E36, E68) are separate scenes in `OdePanels`, two or three across when wide and stacked when narrow. E51 is two stacked chain strips. Long SVG labels moved into captions (E01 rate and unit lines, E06, E07, E16, E19, E24 force sentence, E28, E45, E56, E58). Labels have a background halo. | Browser check: no scrolling figure or page overflow at any layout; screenshots `*-E01`, `*-E24`, `*-E30`, `*-E31`, `*-E36`, `*-E68` looked at |
| M2 drawings before the prose that introduces their symbols | Sections 1, 2, 5, 6, 7, 8, 9, 10, 11 and 12 now open with the bridge or question and a one-line lead naming the parts, then the figure, then the walk-through. E01 follows the paragraph that defines x, C, Cx, P and Gx and no longer shows the rate formula. The definition of explicit Euler precedes E52, and the definition of explicit midpoint precedes E53. E35 follows the Padé definition. In section 7, "semisimple" is defined before E36 and the table. E42 and E47 follow their setup, and E48 has its own lead. Labs E05, E08, E26, E33, E54, E57 and E66 have their question and controls in the sentence before the lab; E44 and E59 gained a bridge or question. Every moved section was reread for doubled sentences (the old "semisimple" and boundary-value definitions were removed). | Source reread; rendered page |
| M3 fundamental-matrix column picture (E30/E32/E33) | Each column is labelled at its own arrowhead with coordinates (`U(t)e₁=(0.472, 0)`). The leaders are gone. The weighted pieces aU(t)e₁ and bU(t)e₂ are dashed and head to tail, meeting at the labelled white sum `x(t)=…`; x₀ is labelled at its tip. Labels are placed by a collision-avoiding placer that keeps them inside the plot. Lab sliders are renamed "Weight a/b". | Lab sweep of E33 (27 states, 0 overlaps); screenshots `phone-E30`, `*-E33` |
| M4 / gap 1 stability portraits | E36 is redrawn as four equal-scale panels on ±2. Each has about 12 exact trajectories with a direction arrowhead at half drawn length and real eigenlines in pale solid, and names its eigenvalues and verdict. The panels are the stable node diag(−1,−2), the saddle diag(−1,1), the rotation centre and the Jordan block [[0,1],[0,0]]. The figure sits after the semisimple definition and before the table. | Screenshots `desktop-E36`, `phone-E36` |
| M5 practice C leak via FiniteLifetimeLab | Practice C now uses a new object and new numbers: the runaway model r′=3r², r(0)=2 (interval (−∞, 1/6)) and h′=3\|h\|^(2/3) (cube departure; 0 and 8 at t=3). E15's reachable lifetimes are 0.5–2, and E12 uses a different law. The leak scan also found and fixed further leaks. D: the integrating-factor programme explanation stated its answer. E: lab E26 reached the same normalized system. F: the matrix programme explanation stated its answer. G: lab E39 reached √17/e at b=4, t=1. H: the held-input programme printed its answers. J: lab E61 and the body reached kh=4 and 0.2. K: the body stated y(0)=2's answer. M: the body stated both endpoint answers and the series. N: lab E05 reached the switch state, and the body programme shared the energy. O: the body programme printed its decision. Each was rewritten with new numbers and context, and its hints and solutions were recomputed. The changed-systems programme was re-executed and the stale explanation sentences rewritten. | `check-conformance-practice-leaks.py` pass; solutions read in the rendered page |
| Gap 2 numerical step invisible on the axis | E52–E54 add a zoom on the last 0.1 min: the exact endpoint ring, all three methods' endpoints at the same width, the selected method's rose gap bar, and a label column with signed gaps (Euler −0.19, midpoint +0.0065, RK4 +3.3×10⁻⁶ at h=0.5). The scale widens past ±0.25 K only when a gap needs it. | E54 sweep 0 problems after the label-column widening; screenshot `phone-E52` |
| Gap 3 E48/E49 intermediate points | The start, both intermediates and both finals are labelled with coordinates (coinciding points de-duplicated, labels placed apart). | E49 sweep (14 states) 0 overlaps |
| Gap 4 E44 comparison pulse | The rose dashed pulse starting at 1 is drawn in the input panel. | Screenshot `*-E44` |
| m1 raw `^` and `A_d` | F14 labels read `bound 0.5e⁰·²ᵗ` and `actual 0.5e⁻⁰·²ᵗ`. Practice H uses `A<sub>d</sub>, B<sub>d</sub>`. The prose `[exp(A/2ˢ)]^(2ˢ)` now uses a superscript, and `h^(2/3)` in practice C is a superscript. | Raw-notation scan 0 at all layouts |
| m2 F13 hidden x₂ | x₂ is drawn wide, x₃ dashed on top, with curve labels. A new middle panel plots \|xₙ−exact\| on a powers-of-ten axis where all four separate. | Screenshot `phone-E13` |
| m3 identity hues | Kept: rose (`#d89ca9`) and violet (`#b2a0d7`) beside amber and cyan. Every figure using them now names the mapping in its caption (E12, E13, E19, E21, E25, E27, E28, E35 and others), and the palette meaning is commented in the primitives. A vocabulary line is proposed to the coordinator (the visual vocabulary was not edited). | Caption reread |
| m4 F42 mixed horizons | E42 now uses the single horizon t=1 in its plots and both tables; T=2 remains only in the E44 lab. | Screenshot `*-E42` |
| m5 label and prose spacing | `ratio 2/√δ`, `integral 15/4`, `−0.2x`, `0, 0.25` and the unit headers `Time (min)` and similar are fixed. Comma-joined equations are spaced in prose, practice and programme explanations (`x′ = x, x(0) = 1`, `1+t, y(0) = 1`, `y″+y = 0, y(0) = 0`, `q′=v, v′=u`, `x₀=12, k=0.3, T=2`, and others). Leading-dot decimals in changed labels and captions now read 0.x. | Spacing scan: only `expm1`, `atan2` remain (function names) |
| m6 F35 | Redrawn as a three-stage strip: scale B=A/2 with Be₂; the Padé step R=Q⁻¹P; and squaring to R². The amber second basis column is tracked in each stage (e₂ → (1,1) → (2,1)), and the cyan parallelogram is each image. The prose now uses the same P/Q names. | Screenshot `tablet200-E35` |
| m7 F55 stray glyph and close ticks | The zero-lane "hook" was removed from `OdePlot`. An end tick label that would crowd the zero label now keeps its tick but drops its text. F55 uses the domain [−0.7, 0.1]. | Browser check: no overlaps in E55 |

Open: the remaining narrow-layout labels are 13 px at 390 px and 15 px at 768/200%. They are legible, but they do not grow with the 200% root text. In the F13 state panel x₂ and x₃ still nearly coincide by construction; the distance panel carries that comparison. The examples file was re-serialized as JSON with the same content apart from the changed programme. These corrections await independent reviewer confirmation.

## Closure

Closure review, 2026-10-21, by an independent reviewer who did not write the corrections. Page: http://localhost:4795/learn/topic/ordinary-differential-equations-linear-systems (production build containing the corrections).
Verdict: not closed. One material item remains (M3 label placement); everything else is closed or minor.

What I checked:
- I re-ran the author's `check-conformance-corrections-browser.cjs --sweep` against port 4795. Overflow was 0 at all three layouts, all 68 figures were compact at the narrow layouts, raw notation 0, literal words 0, 434 lab states with 0 problems, 0 console errors. That script tests text against text only, never strokes against labels.
- I wrote my own label-against-stroke scan. It samples every line, polyline, path and polygon through each SVG label, and it also scans for table and drawing scrolling, raw notation and literal words with all solutions open, at 1280, 390 and 768/200%. I looked at screenshots of E01, E13, E17, E24, E30, E33, E35, E36 (all layouts), E44, E48 and E52. Script: `scratchpad/conformance/closure/inspect.cjs`. Output: `closure/ode/shots/` (report.json and per-figure PNGs).
- I re-ran `check-conformance-practice-leaks.py`: 0 leaks. I also checked by hand the control ranges of E12, E15, E26 (k/m = 4, not 5), E39 (rates −1/−1, not −1/−3), E49, E59, E61 and E66 against the rewritten practice C–O. `find-jsx-comma-text.mjs` reported nothing on the topic and all ODE drawing files.
- I recomputed every rewritten practice answer with Python -B and SciPy (`closure/ode/ode_practice_numbers.py`), and all agree. I also checked E35 (B=A/2, R=Q⁻¹P=[[1,1],[0,1]], R²=exp A), the E13 distance panel, the E44 contributions (0.028467 … 0.17559, rose 0.477302) and the E52 zoom gaps (−0.19, +0.0065).
- I read every practice solution in the rendered page.

Closed: M1 (no drawing scrolls; multi-panel drawings stack); M2 (lead sentences precede figures; E01 no longer shows the rate formula); M4 and gap 1 (E36 has four equal-scale ±2 panels with about 12 trajectories, arrowheads and eigenvalues, and the directions are correct); M5 and the further leaks C–O; gaps 2–4; minor findings m1, m2, m4, m5, m6 and m7. m3 is accepted as recorded: the hues are named in captions, and the vocabulary now carries an ODE line.

Remaining:
1. Material: M3 labels now sit on strokes. In E30, E32 and E33, `U(t)e₁=(0.472, 0)` is placed on the x₁ axis. The dashed axis and the unit-square edge run through the text, so at 1280 and 390 it reads as "(0.472,−0)" (`desktop-E30.png`, `phone-E33.png`). The rose x₀ diagonal crosses `U(t)e₂=(0, 0.223)`. This is the figure the finding was about. Fix: offset each column label perpendicular to its arrow, below the axis for e₁ and left of the axis for e₂, or make the placer avoid strokes. Then re-sweep E33 with a stroke-through-label test.
2. Minor: more labels are crossed by strokes. E48/E49 "start (1, 1)" is cut by the amber vertical arrow. In E24, E26 and E43 the dashed rest line runs through "m=1 kg" and "damper −cv=… N". In E17 and E09 the violet curve runs through "x=8: division invalid, solution valid". The E36 x₂ axis labels sit under trajectories. In E52–E54 the zoom's "exact 36.193497" label lies on the exact curve. E60 has "25 uniform interpolation queries". Fix: move each label clear of its line. Separately, E48 (static) uses a fixed 7.5 domain and so fills about a quarter of its plot.
3. Minor: practice I. The default E49 table (YX = [[1,1],[1,2]], XY = [[2,1],[1,1]]) holds I's final states as second columns. This predates the corrections, and the intermediates are not shown. Consider changing I's start or strengths.
4. Minor, predates the corrections: the `ode-scroll-region` tables scroll sideways. There are 5 at 1280 px, 55 at 390 px and 80 at 768/200%, each with a scroll hint. The narrow-layout figure labels are 13–15 px. The E52 label reads "3.3x10⁻⁶" with the letter x. The E60 caption says "rate .3".

### Corrections follow-up (after the closure review)

Author round, 2026-10-21. These are responses to the Closure items, not an independent review.

- **Material: M3 labels on strokes.** `odePlaceLabels` (in `OrdinaryDifferentialEquationsReadingPrimitives.jsx`) now accepts obstacle segments. It rejects any candidate box that a drawn segment crosses; it tries offsets along the arrow, above, below, beside, then a ring at growing radii, and takes the fewest crossings only as a last resort. E30, E32 and E33 pass the two axes, the unit square, the image parallelogram, both columns, x₀ and both weighted pieces as obstacles. Column labels use two decimals (`U(t)e₁=(0.47, 0)`). The sum is labelled `x(t)`, with its coordinates kept in the table. Labels are kept inside the plot frame, clear of the axis titles. E47 and E48/E49 use the same placer with their parallelograms, paths and axes as obstacles.
- **Minor: other crossed labels.**
  - E24/E26/E43: the full dashed rest line is replaced by three short rest marks. The "1 kg" mass value sits beside the box, and the damper label moved left.
  - E17: labels shortened ("x=8: valid solution") and moved clear of the curves.
  - E09: start labels placed beside each curve, and an "equilibrium 8" label near the axis.
  - E36: axis names moved outside the panel.
  - E52–E54: "exact …" moved into the zoom's label column.
  - E60: the query labels moved below the query line.
  - E26 traces: the selected-time line is drawn per panel.
  - E31: the per-arrow labels were replaced by the sum beside each output node, with terms coloured like their arrows; the two products now stack.
  - E35: the stage-2 label sits right of its arrowhead.
  - E10: the label now reads "(0,20)", with "initial" moved into the caption.
- **E48 domain.** The static figure uses [−0.4, 3.6]; the lab keeps 7.5 for its strength range.
- **Practice I.** The new start is (3,−5). U then V gives (−2,−5), then (−2,−7); V then U gives (3,−2), then (1,−2). Every state has a negative coordinate, so no E49 state or YX/XY column can reproduce it. The leak script now enumerates the E49 grid.
- **Tables.** `OdeTable` measures its natural width. When the table does not fit the column, it shows the same rows as labelled cards (the first column as a heading, then column-name and value pairs). A hidden copy keeps measuring so the layout switches back. The browser check now counts table regions in its scroll test.
- **Formatting.**
  - The zoom gap format is "3.3 × 10⁻⁶" with spaces around the multiplication sign.
  - The E60 caption now says "rate 0.3", matching y₀=12 and the drawing's prose k=0.3.
  - E47 uses leading-zero decimals.
  - Captions that name stacked panels use their headings or stage numbers, never left/right: E35 says "Stage 1/2/3", and E36 names each portrait. The remaining "right" wording means the right boundary or the right side of an equation.

**Check added.** `check-conformance-corrections-browser.cjs` now samples every line, polyline, polygon, rect edge, circle and path, as well as small filled marks such as arrowheads and points. It reports any sample inside a label's glyph box, honouring clip paths. The sweep now runs at all three layouts. Each choice or preset button is combined with every pair of range ends.

**Final run** (rebuilt in `dist-fix-ode`, served on 127.0.0.1:5912):
- Overflow 0, scrolling figures or tables 0, label overlaps 0, label-against-stroke crossings 0, marks outside 0, raw notation 0, literal words 0, console errors 0 at 1280, 390 and 768/200%.
- 1,251 lab states with 0 problems.
- The two remaining "spacing" hits are the function names `expm1` and `atan2`.
- Evidence in `conformance-corrections-evidence/`: `browser-report.json` and the 204 per-figure screenshots. I looked at `desktop-E30`, `tablet200-E33` (table cards) and the earlier E36/E52 captures.
- `check-conformance-practice-leaks.py`: pass. `find-jsx-comma-text.mjs`: clean.

**Open.** Narrow-layout labels stay at 13 px (390) and 15 px (768/200%). The server is stopped and `dist-fix-ode` is deleted. `ledger-row-proposal.json` has been regenerated at revision 4 with new hashes.

## Closure recheck (2026-10-21)

Independent closure recheck of the Corrections follow-up, on the review server http://localhost:4795/learn/topic/ordinary-differential-equations-linear-systems. The recheck reviewer did not write the corrections.
Verdict: ACCEPT. The material item (M3 column labels on strokes) is closed. Two minor items remain; neither blocks closure.

What I checked:
- Author check `check-conformance-corrections-browser.cjs --shots --sweep` against port 4795. At 1280, 390 and 768/200%: overflow 0; 68 figures, all compact at both narrow layouts; label overlaps, label-against-stroke crossings and marks outside all 0; raw notation 0; literal words 0; 1,251 lab states with 0 problems; 0 console errors. Output: scratch `conformance/closure/ode/recheck/author/`.
- My own independent stroke-through-label scan (`closure/inspect.cjs`, output `closure/ode/recheck/mine/report.json`). It flagged E36 axis names, the E52–E54 zoom title and E64 "s=2". I checked each one in 2× captures (`closure/ode/recheck/zoom/`). The E36 and E52–E54 hits come from geometry outside the clip path; the rendered labels are clear (`crop-phone-E36-saddle.png`, `crop-phone-E52-zoom.png`). E64 is real (see below). My scan's 18 scroll hits at 768/200% are all KaTeX display equations; no table or drawing scrolls at any layout. Its raw hits are programme file names and identifiers (`solve_ivp`, `t_eval`).
- I looked at E30, E32, E33 (phone and 768/200%), E36, E48, E49, E24, E26, E43, E17, E09, E52, E53, E60 and E64. The column labels `U(t)e₁=(0.47, 0)` and `U(t)e₂=(0, 0.22)` and the `x(t)` and x₀ labels are free of strokes. The E48 domain is now [−0.4, 3.6], and the paths fill the plot. Rest marks in E24/E26/E43, E17 "x=8: valid solution", E09 start labels, E36 axis names outside the panel, the E52–E54 label column with "RK4 +3.3 × 10⁻⁶" and "exact 36.193497", and the E60 query labels below the line are all clear. Tables render as labelled row cards at the narrow layouts, with no sideways scroll.
- Practice I: recomputed with Python -B. From (3,−5), U then V gives (−2,−5) then (−2,−7); V then U gives (3,−2) then (1,−2). E49 starts at (1,1) with strengths in [0, 2], so every state it can reach is non-negative and none of these can be reproduced. The rendered solution matches.
- Recomputed the zoom gaps for x′=−0.2x, x₀=40, h=0.5 against the exact 36.193497: Euler −0.19350, midpoint +0.00650 and RK4 +3.3×10⁻⁶. The E60 caption reads "rate 0.3".
- `find-jsx-comma-text.mjs` on the topic file and all fourteen ODE drawing and lab files: clean.

Remaining (minor):
1. E30/E32/E33 at the default x₀=(1,1): `U(t)e₂=(0, 0.22)` sits about 0.5 units above its arrowhead, at x₂≈0.73, beside the dashed x₂ axis. It has no leader. The caption says "each labelled at its own arrowhead". The label is colour-matched and gives its coordinates, so the reader can still match it, but it misses the original M3 request. Fix: let the placer try left of the x₂ axis at the arrowhead height (the −0.15 margin may need widening), or add a short violet leader to the arrowhead. Shots: `zoom/top-phone-E30.png`, `zoom/c-t-e33.png`.
2. E64 at 390 and 768/200%: the violet s=2 line runs through its own label "s=2" (`zoom/c-e64.png`, `zoom/c-t-e64.png`). The label halo hides the crossing from the author's check. Fix: offset the label perpendicular to the line, above-left.
3. (observation) The E36 panels put "x₂ axis ↑" centred under the x₁ tick row, where it can be read as the horizontal axis name. Consider placing it at the top of the vertical axis.

### Corrections follow-up 2 (after the closure recheck)

Author round, 2026-10-22.

- **E30, E32 and E33: labels moved away from their arrowheads.** `odePlaceLabels` now tries positions beside the arrowhead at its own height first.
  - When a label must sit farther than 22 units from its point, the new `OdePlacedLabels` draws a short solid leader in the label's colour. It runs from the arrowhead to the nearest edge of the label.
  - The placer rejects a position whose leader would cross a label already placed. Each placed leader then becomes an obstacle for the labels that follow.
  - At the default x₀=(1, 1), `U(t)e₂=(0, 0.22)` now has a violet leader to its arrowhead (`desktop-E30.png`). The E30 caption and the E33 key say so.
- **E64: violet line through its label.** The `s=…` labels now sit above-left of each line at t=0.5, off the line (`tablet200-E64.png`).
- **Checker misses strokes under the halo.** The browser check now widens each glyph box by the 2 px background halo, so a stroke the halo hides still counts.
  - The stricter test found four more crossings, all fixed:
    - E06/E08: the direction-field marks touched tick labels; the field grid is now offset inside the plot.
    - E08: the "selected rate" label was crossed by field marks; it moved above the plot frame.
    - E67: a leader crossed its own label; the "initial y(0)=40" leader was removed and the label placed beside the point.
    - E47: a leader crossed the neighbouring label; the leader-aware placer above fixes it.
- **E36: "x₂ axis ↑" misread as the horizontal axis name.** It now reads "x₂" at the top of the vertical axis, above each panel (`desktop-E36.png`). The panels moved down to make room.

**Final run.** Rebuilt in `dist-fix-ode` and served on 127.0.0.1:5912.
- At 1280, 390 and 768/200% every count is 0: overflow, scrolling, overlaps, crossings with the halo-aware test, marks outside, raw notation, literal words and console errors.
- The lab sweep covered 1,251 states at all three layouts with 0 problems.
- Leak check: pass. `find-jsx-comma-text.mjs`: clean.
- Evidence (report and 204 screenshots) is in `conformance-corrections-evidence/`.
- `ledger-row-proposal.json` was regenerated at revision 4.
- The server is stopped and the dist directory deleted.

## Closure recheck 2 (2026-10-22, independent closure reviewer)

This recheck covers Corrections follow-up 2. It ran against the production build at http://localhost:4795 at 1280, 390 and 768 px with `html{font-size:200%}`. Scratch files are in `conformance/closure/ode3/`:
- `author/` and `author.log`: the author's `check-conformance-corrections-browser.cjs --shots --sweep`;
- `mine/` and `mine.log`: my own stroke-through-label scan;
- `zoom/`: 2× captures of E06, E08, E30, E32, E33, E36, E47, E64 and E67, with `crop-*-E64.png`.

Verdict: **accepted. Lesson closure stands. One minor item remains on E64.**

- **E30, E32 and E33: closed.** At the default x₀ = (1, 1), `U(t)e₂=(0, 0.22)` has a thin violet leader from its arrowhead to the label at all three layouts (`zoom/phone-E30.png`). The leader crosses no other line or label. The caption explains the leader.
- **E36: closed.** "x₂" sits at the top of each vertical axis, above the panel frame, and is no longer read as the name of the horizontal axis. My scanner's E36 hits are geometry outside the clip path, as in the last recheck; the rendered labels are clear (`zoom/desktop-E36.png`).
- **E06, E08, E67 and E47: closed.** The author's halo-aware check reports 0 crossings at every layout. In the captures:
  - the E06 and E08 direction-field marks stay off the tick labels;
  - "selected rate" sits above the E08 frame;
  - "initial y(0)=40" in E67 sits beside its point with no leader;
  - the E47 labels are clear.
- **Regression:** at all three layouts:
  - 0 overflow, overlaps, marks outside, raw notation, literal words and console errors;
  - 1,251 lab states with 0 problems;
  - only the same two code-identifier "spaces" notes as before (`expm1`, `atan2`);
  - the 18 scroll notes at 768@200% are KaTeX displays, as before;
  - `find-jsx-comma-text.mjs` on the OrdinaryDifferentialEquations*.jsx files: clean.
- **Remaining (minor): E64 "s=0.5" label.** The s=2 label is now clear. The `s=0.5` label, placed above-left of the cyan line at t=0.5, sits under the amber s=1 line, and the amber stroke runs through its top edge at all three layouts. It is worst at 390 and 768@200% (`zoom/crop-tablet200-E64.png`, `crop-phone-E64.png`, `crop-desktop-E64.png`). My scan counts 6, 15 and 16 sample hits; the author's check misses it. Fix: put the s=0.5 label below-right of its own line (for example at t = 0.75), or place all four s-labels in a column right of t = 1.

## Closure recheck 3 (2026-10-22, independent closure reviewer)

This recheck covers the coordinator change to the E64 s-labels: each is now anchored at its end at t = 0.88, 7 units above its own line. It ran against the fresh production build at http://localhost:4795 at 1280, 390 and 768 px with `html{font-size:200%}`. Scratch files are in `conformance/closure/ode4/`: `mine/` (the `inspect.cjs` stroke-through-label scan, `report.json` and the E64 captures) and `mine.log`.

Verdict: **confirmed.** No line runs through any s-label at any layout.

- **E64 scan:** the amber line no longer runs through "s=0.5" (recheck 2 counted 6, 15 and 16 sample hits), and no s-label has any crossing.
  - Lesson-wide crossings fall from 10, 13 and 13 to 9, 12 and 12.
  - The only difference from the ode3 run is that removed E64 entry. The remaining hits are the known geometry outside the clip path.
- **Captures:** s=2, s=1, s=0.5 and s=0 each sit just above-left of the end of their own line. Each is clear of the neighbouring line, the dashed t = 1 guide and the endpoint ring (`ode4/mine/phone-E64.png`, `tablet200-E64.png`, `desktop-E64.png`).
- **Rest of the page:** at every layout, 0 overflow, 0 literal words and 0 console errors. The 64 raw-notation notes and the 18 scroll notes at 768@200% (KaTeX displays) match recheck 2.
- `find-jsx-comma-text.mjs` on OrdinaryDifferentialEquationsBoundaryDrawings.jsx: clean.
