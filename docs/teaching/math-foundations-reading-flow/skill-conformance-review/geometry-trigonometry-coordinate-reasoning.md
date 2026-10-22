# Geometry, Trigonometry & Coordinate Reasoning — skill-conformance review

Reviewed: 2026-10-19, source as of commit 189457cd (lesson files unmodified in the working tree). Reviewer: independent.
Verdict: material improvements

Evidence: rendered page at http://localhost:4795/learn/topic/geometry-trigonometry-coordinate-reasoning, every `figure` captured at 1280×900, 390×844 and 768×1024 with `html{font-size:200%}` (40 figures per layout, 32 static drawings plus 8 labs at default state), text-box overlap/overflow scan and rendered-text scan (scratch `conformance/batch12/geometry-trigonometry-coordinate-reasoning/`, contact sheets `sheet-desk-0*.png`, `sheet-tab-0*.png`, `sheet-phone-0*.png`). Python `-B` recomputation in `conformance/batch12/g.py`. Lab ranges read from `src/learn/components/lesson-labs/GeometryTrigonometryLabs.jsx`.

## Material findings
1. [D] Practice answers are reachable in labs (failure mode 16). Evidence from `GeometryTrigonometryLabs.jsx`: `BearingLab` (line 10) takes integer x, y in −6…6, so practice E's point (−5,−5) shows r=7.0711, bearing −135° and the 45° quotient angle, which is the whole answer. `CircleComponentsLab` (line 9) steps 15° through 225°, 210° and 330°, so practice D's coordinates and both sine solutions can be read off directly. `TriangleSimilarityLab` (line 8) offers the 5–12–13 preset and scale 3/2 (0.5…3, step 0.25), so practice C's ratios and its "×9/4" area factor are both shown. `AngleArcLab` (line 7) reaches radius 3 and sweep 120°, printing practice B's 2.0944 rad, arc 6.2832 and sector 9.4248 (with units of metres, not cm). Fix: change the practice inputs so they fall outside the lab ranges or grids. For example, use E (−7, −7) or (−4, −4√3), D on a radius-4 circle at 300° (coordinates (2, −2√3)) with the complete solution families of sin θ=−√3/2 for all integers k, which no single lab state displays, C as an 8–15–17 triangle scaled by 5/2, and B as radius 4 with sweep 135°. Do not narrow the labs.
2. [C] `PythagorasDissectionFigure` (desk F06) is the lesson's canonical proof picture, but none of its sides is labelled a, b or c. It shows only "c²=25" and grid ticks, while the algebra that follows, (a+b)²=4(ab/2)+c², needs the reader to see each outer side split into a and b. The four triangles also share one fill, so "four copies" cannot be counted. Fix: label a=3 and b=4 on every outer side segment, c on each inner side and ab/2 inside each triangle. Give the four triangles separate outlines (one fill is fine), and add a right-angle mark at one inner corner to support the "central shape is a square" argument in the next paragraph.
3. [C] `CosineLawConstructionFigure` (desk F26) and `SineLawAreaFigure` (F27) carry the two derivations of section 7, yet neither labels the quantities the algebra uses. No b, c or a appears on the sides. The projection b cos A and the height b sin A are not marked, and C is not given as (b cos A, b sin A). The derivation is told in prose and the drawings only show triangles. F26 also prints "projection 3.06e-16" for A=90° (failure mode 18). Fix: in F26, label the sides b=5, c=7 and a; label the dashed foot segment "b cos A" (signed: inside, zero, outside) and the vertical "b sin A"; print the exact projection 0 at 90°. In F27, label the height "b sin A" and the base c, and mark the extended base in the obtuse panel.
4. [C] Active basis rotation (`ActiveBasisRotationFigure`, F30) draws only the two rotated unit directions (labelled e₁′ and e₂′, notation the prose never introduces). It does not show the operation the text then states as a formula: "x units of the first direction plus y units of the second". Fix: draw one displacement, e.g. (3, 1), as 3 steps along the world x direction plus 1 along y (dashed), then the same 3 and 1 along the rotated directions, reaching (x′, y′). Label the rotated directions "(cos θ, sin θ)" and "(−sin θ, cos θ)" rather than e₁′/e₂′.
5. [C] Passive frame (`PassiveFrameFigure`, F32, and `CoordinateFrameLab`, F33) is the core picture for the outcome "Derive active rotation and passive coordinate conversion". It draws short local axes and an O→P arrow on a 1 m grid, but no projections onto those axes. The caption's "projections on the 30° local axes give q=(4.0981, 1.0981)" is not visible: u and v are never drawn, the "O" label sits on the arrow, and the local tick "3" collides with "y′" (overlap scan). Fix: enlarge the view to about −1…6 so that P–O fills it. Extend the local axes through P's reach and drop dotted perpendiculars from P to each local axis, with the feet labelled u≈4.10 and v≈1.10. Keep the world P amber and fixed, with the local axes in cyan dashed. In the lab, draw the same projections.

## Diagram and illustration gaps
1. Pythagorean dissection labels, see material 2.
2. Law-of-cosines and area-height labelling, see material 3.
3. Rotation as "same amounts along turned directions", see material 4.
4. Passive projections u, v, see material 5.
5. (minor) `MetricAssumptionsFigure` (F02) labels both panels' legs with "1 m / cell" and "2 m / cell" placed where it is unclear which axis each refers to, and it never shows the consequence (the same-looking diagonal has different physical length). Put "x: 2 m/cell" under the horizontal axis and "y: 1 m/cell" beside the vertical axis, and label the diagonal "√2 m" vs "√5 m". The prose also never walks through this figure.
6. (minor) `TwoLinkFigure` (F39) is drawn at about 3 grid cells. The θ and φ arcs are indistinguishable and "1" overlaps "O". Zoom to the arm, mark θ from the world x axis and φ from the dashed extension of link 1, with separate labels.

## Minor findings
1. [E] Overlaps found by the scan and confirmed visually: F05 "5 cm"/"4 cm" (the sloping-side label sits on the height label); F16 "90°−θ" on the hypotenuse; F30 "1"/"e₂′"; F39/F40 "1"/"O"; F28/F29 "4" tick on B1, and "0" crowding A.
2. [E] Missing spaces in captions and readouts throughout: "rise2.5 m", "run5√3/2", "chord2 m", "stays π/3" rendered "staysπ/3", "and210°", "Areas:49=4×6+25", "has(−3,−4)".
3. [C] `TriangleSimilarityLab` (F14) places the "hypotenuse 5 units" label above the grid, with a long leader to a tiny triangle. At scale 1 the original triangle occupies about a fifth of the panel. Label the hypotenuse on its own midpoint.
4. [C] Colour vocabulary: rose (sine curve, quotient arrow, free-displacement arrows, the 450° turn) is used as an identity hue. The math vocabulary does not list it for this topic. It is consistent within the lesson, so either record the mapping in `visual-vocabulary.md` or use the cyan-dashed comparison convention.
5. [C] `DirectedTurnsFigure` (F09): the rose 450° spiral overlaps the "0" and "1" origin labels, and the concentric loops are hard to read as "one full turn plus 90°". Draw the accumulated turn as an outward spiral with a "+360°" tag.
6. [C] The SSA static figure (F28) and the SSA lab default (F29) are the same state one paragraph apart, and likewise F11/F13 (sector). Drop the static duplicate, or make the static figure show the radius-4 and radius-5 contrast.
7. [E] At 768 px with 200% text, SVG labels render at about 40% of the prose size (for example F14, F22). They are legible but small. Increase the label size in the narrow layout.
8. [B] Process language in sources ("Relevant definitions and worked derivations were inspected", "complete video playback was not", "selected passages were read") is acceptable as annotation but reads as author records. Shorten it to what the resource offers.

## Verified clean
- Coverage: all eight blueprint outcomes are taught with traced cases: lengths and areas with units, an area proof of Pythagoras, radians as s/r, similarity ratios, signed circle components with a periodic signal, principal branches and atan2 with the origin case, the cosine law, the sine law and SSA zero/one/two triangles, active vs passive maps with a translated origin, and reconstruction.
- Numbers recompute: √39=6.2450; 5√3/2=4.3301; tan 30°=57.735%; arctan(−4/3)=−53.1301°; atan2=126.8699°; SSA B=45.5847°/134.4153°, C=104.4153°/15.5847°, c=13.5592/3.7613; passive q=(4.0981, 1.0981), active (2.0981, 3.0981); pixel length 72.111; practice G c=4√3±3 with B=126.8699°/53.1301°; J reach √19; M −5+√46; origin-invariant difference ((3√3+4)/2, (4√3−3)/2)=(4.5981, 1.9641).
- Necessary conditions kept: the Euclidean/equal-unit assumption; slope undefined for Δx=0; tangent undefined at π/2+kπ; arcsin(sin θ)=θ only on the principal interval; the sine families coincide at ±1; collapsed c=0 is rejected; origin has no bearing; translation and rotation do not commute.
- Labs show their results immediately, have no prediction gates and use 1–4 controls placed under the drawing. No page-level overflow at any layout and no console errors. KaTeX renders (scan hits are MathML annotations only), with no raw `_`/`^` in learner prose. No green/olive. Scratch programmes and a SymPy route are both present; practice has hints and solutions.


## Corrections

Corrected 2026-10-21 by the topic author; this is not an independent review. An earlier fixer had started the drawing primitives, the passive projections and the two-link labels. That work was kept and completed.

Lesson files changed:
- `src/learn/data/topics/geometry-trigonometry-coordinate-reasoning.jsx`
- `src/learn/components/lesson-labs/GeometryTrigonometryDrawings.jsx`
- `GeometryTrigonometryFigures.jsx`
- `GeometryTrigonometryLabs.jsx`
- `geometry-trigonometry-labs.css`

The models, the programmes and their outputs are unchanged.

### Checks

The check scripts are kept in the local topic folder `docs/teaching/math-foundations-reading-flow/geometry-trigonometry-coordinate-reasoning/`.

- **`check-practice-leaks.mjs`** searches the body, the figure, lab and drawing sources, and the programme output for every practice answer and setup phrase. It also runs the lesson's own model functions over all 1,470 reachable lab states. Its result, `practice-leaks-r1.json`, has no unexplained hit. The script lists the allowed coincidences with their reasons. For example, 150° is the body's second angle with sine ½. Likewise, passive q = (2, 4) for P = (−3, 1), O = (1, −1) at 90° is a different map from practice H's active (2, 4).
- **`recompute-corrections-r1.py`** (run with Python `-B`) recomputes every number that was added or changed.
- **`check-conformance-corrections-browser.cjs`** runs on a production build served on a private port, at 1280 px, 390 px, and 768 px with 200% text. It checks for:
  - page and figure overflow, and console errors;
  - raw notation, missing spaces, and the literal words undefined, null, NaN and Infinity;
  - SVG labels outside their drawing or overlapping (rotated labels are tested as oriented boxes);
  - label size against prose size, and lab controls placed under their drawings.

  It also sweeps every lab control through every step and option, 218 states in all. The final result is in `conformance-corrections-r1/`: `browser-report.json`, `browser-check.log`, every figure at each layout, and both extremes of every control. There are no overflows, console errors, raw notation, missing spaces, or label and mark problems at any layout, and the sweep found no problem states. The only literal hits are the word "undefined" used mathematically ("tangent is undefined"). The practice solutions were opened and read on the rendered page (`practice-rendered.txt`).
- **`node scripts/find-jsx-comma-text.mjs`** found no hits in any changed `.jsx` file.

### Findings

| Finding | Resolution | Check |
| --- | --- | --- |
| M1: practice answers reachable in labs | Each task moved outside every lab's reach, with recomputed hints and solutions; the labs were not narrowed.<br>B: a radius-4 cm coaster cut into five 72° slices (2π/5 rad, arc 8π/5, area 16π/5; at radius 8, 16π/5 and 64π/5). 72° is off the 15° grid, and radius 4 is outside 1–3.<br>C: an 8–15–17 truss scaled by 4 (ratios 8/17, 15/17, 8/15; sides 32, 60, 68; area 960). There is no 8–15–17 preset, and both the scale 4 and the area factor 16 are out of range.<br>D: a 4 dm crank at −420°, with tip (2, −2√3), and every solution of sin θ = −√3/2: −60° + 360°k and 240° + 360°k. The lab is a unit circle limited to ±360°.<br>E: a drone at (−4, −4√3), at 8 m and bearing −120°; atan(y/x) gives 60°. No integer point in −6…6 has bearing −120°. | Leak script; recompute script |
| M2: Pythagoras labels | a and b on every outer segment, with split ticks; c on each inner side; ab/2 in each separately outlined triangle; a right-angle mark at one central corner; c² = 25. Axes removed, since this is not a coordinate figure. | F06 at all layouts |
| M3: cosine-law and sine-law quantities | F26 labels sides a, b and c, and C = (b cos A, b sin A). Dimension lines show b cos A under the base (inside, zero, then outside AB) and b sin A at the left. Readouts use exact cardinal values (b cos A = 0 at 90°) and true minus signs.<br>F27 labels base c and sides a and b, adds a rose dashed height with a b sin A dimension line, and shows a dashed extended base in the obtuse panel. | F26, F27 |
| M4: active rotation | Redrawn with (x, y) = (3, 1) at θ = 30°. Grey dashed: 3 along x, then 1 along y. Amber 3 along (cos θ, sin θ), then cyan 1 along (−sin θ, cos θ), reaching (x′, y′) ≈ (2.0981, 2.3660). The e₁′ and e₂′ labels are removed. The prose introduces both directions, the worked case and (x′, y′) before the figure, walks through it afterwards, and computes (3√3 − 1)/2 and (3 + √3)/2. | F30 |
| M5: passive frame | The view is −1.5…6.5 by −2…6. The cyan dashed local axes x′ and y′ cross the whole view. Dotted perpendiculars from the fixed amber P meet them at feet labelled u ≈ 4.10 and v ≈ 1.10, and solid cyan segments show u and v. The O label and the local axis names are placed clear of the other labels. The lab draws the same projections in every state, with labels that choose positions clear of each other. The lead prose names u and v before the figure. | F32, F33 and sweep |
| Gap 5: metric figure | Each axis carries its own scale ("x: k m per cell", "y: 1 m per cell"), and the dashed diagonals are labelled √2 m and √5 m. A walk-through paragraph follows the figure. | F02 |
| Gap 6: two-link | Zoomed to the arm (−0.6…2.6). θ = 30° from x, φ = 60° from the dashed extension, L₁ = 2 and L₂ = 1 are labelled separately, and there are no tick numbers at O. In the lab, E sits on the side of link 1 away from link 2, and for small angles φ moves outside its arc. | F39; F40 sweep |
| Minor 1: overlaps | F05: "5 cm" now sits outside the sloping side and "4 cm" beside the height. F16: "90° − θ" moved off the hypotenuse, and the leg and hypotenuse values were added. F30: redrawn. F28/F29 and F39/F40: tick numbers removed. Tick numbers were also removed where they collided in the sector and origin drawings. | Scan: no overlaps |
| Minor 2: missing spaces | Every caption and readout was rewritten with spaces: "rise 2.5 m", "chord is 2 m", "stays π/3", "and 210°", "Areas: 49 = 4 × 6 + 25", "has (−3, −4)" and others. Readouts, slider values and select options use true minus signs. Practice M's "fixed-A30°" was also fixed. | Browser missing-space scan |
| Minor 3: similarity hypotenuse label | The label is rotated along the hypotenuse, starting at its midpoint, or beyond the apex for tiny triangles. "opposite N" wraps to two lines when one line would leave the drawing. | F14 and all 39 shape and scale states |
| Minor 4: rose hue | Rose stays a lesson identity hue. It is named in every caption or readout that uses it: midpoint M, the matched base angle, the 450° turn, the sine trace and component, the quotient arrow, the sine-law height, SSA candidate B2, the free displacement, the direct 90° route, and the screen origin and its ellipse. The sine trace in F23 was cyan and is now rose, like the other sine marks. The vocabulary line is proposed to the coordinator; `visual-vocabulary.md` was not edited. | Captions |
| Minor 5: the 450° spiral | Drawn as an outward spiral, radius 0.25 → 1.25, with a "+360°" tag at the completed turn. Each turn is labelled (+30°, −90°, 450°), and there are no origin tick numbers. | F09 |
| Minor 6: duplicate static and lab states | F28 now contrasts a = 4 (no triangle) with a = 5 (one tangent triangle), with a radius marker on each circle. The lab keeps a = 7 (amber B1, rose B2), and the SSA prose was reordered around it. The arc lab now starts at radius 1.5 m and 90°, a different state from F11. F11 gained anatomy labels: arc s, chord, sector and r = 2 m. | F11, F13, F28, F29 |
| Minor 7: label size at 768 px with 200% text | The label font is `max(20px, calc(.25rem + 14px))`. It is unchanged at ordinary sizes and becomes 22 user units at 200% text. At that size, standard drawings render labels at 0.83 of prose size (previously 0.76); the two wide drawings, F12 and F30, render at 0.64–0.67. | Sizes in `browser-report.json` |
| Minor 8: process language | Source notes now describe what each resource offers. | Text |

### Still open

- **Label size in the two wide drawings.** F12 and F30, which are 420–440 units wide, still render labels at 0.64–0.67 of prose size at 768 px with 200% text. The shared reading-column width sets this limit, so no further increase was attempted.
- **Vocabulary line for rose.** It awaits the coordinator.


## Closure

Independent closure reviewer, 2026-10-21, against the production build at http://localhost:4795 (1280×900, 390×844 and 768×1024 with `html{font-size:200%}`). Scratch: `conformance/closure/geo/` (`figs/` with every figure at each layout, `sheet-*.png`, `page.txt`, `frame.cjs`, `frame2.cjs`, `frame/`, `frame-crops.png`, `crop-F03.png`, `crop-F25.png`). Figure numbers below follow this record (1-based; scratch files are 0-based, so record F06 is `desk-F05.png`).

Verdict: **not yet accepted.** One material item remains, in the passive-frame lab. Everything else is closed.

What was checked:
- **M1 (leaks): closed.** All 13 practice solutions were opened and read on the rendered page. B (five 72° slices, r = 4 → 8), C (8–15–17 ×4, area 960), D (−420°, tip (2, −2√3), families −60° + 360°k and 240° + 360°k) and E ((−4, −4√3), 8 m, −120°, atan gives 60°) were recomputed with Python `-B` and are correct. None of their answers or setup words (72°, 2π/5, 8π/5, 16π/5, 8/17, 960, −2√3, 240°, −120°, coaster, truss, crank, drone, 420) appears in the body. They are also outside the lab ranges: arc lab r 1–3 step 0.5 and sweep step 15°; similarity presets 3-4-5, 5-12-13 and equal legs, scale 0.5–3; circle lab is a unit circle; bearing grid is integers −6…6. `node scripts/find-jsx-comma-text.mjs` on the four topic `.jsx` files: 0 hits.
- **M2 F06: closed.** a and b label every outer segment and c every inner side. Each triangle carries ab/2 and its own outline, a right-angle mark sits at a central corner, and c² = 25 is shown. Clean at all layouts.
- **M3 F26/F27: closed.** F26 labels a, b, c and C = (b cos A, b sin A), with b cos A dimension lines (inside, "= 0", outside) and b sin A. The readouts are exact: b cos A = 0 at 90°, with a = 6.245/8.6023/10.4403 recomputed. F27 has the rose b sin A height and the dashed extended base.
- **M4 F30: closed.** It shows grey dashed 3 + 1, amber 3 along (cos θ, sin θ) and cyan 1 along (−sin θ, cos θ), reaching (x′, y′). The values (2.0981, 2.3660) were recomputed.
- **M5 static F32: closed.** The view runs −1.5…6.5. Full cyan dashed local axes, dotted perpendiculars and the feet u ≈ 4.10 and v ≈ 1.10 (recomputed 4.0981 and 1.0981) are drawn, with O and the axis names clear.
- **Gaps 5 and 6, minors 1–3, 5, 6 and 8: closed** as recorded. F09 is an outward spiral tagged +360°. F02 has per-axis scales and √2 m/√5 m labels. F28 contrasts a = 4 with a = 5. F39 is zoomed, with separate θ and φ.
- **Open item, F12/F30 label size at 768/200%: accepted.** Looked at directly, the labels render at about 16 CSS px, which is legible, and the limit comes from the shared column width. Not blocking.
- **Regression scan:** no page overflow, no labels outside an SVG, no console errors, and no `undefined/null/NaN/Infinity` at any layout. The only text-box overlap is the rotated "hypotenuse N" box against "opposite N" in F14, an axis-aligned-box false positive (visually clear). At 768/200%, six KaTeX display equations scroll inside their own box; this is the standard equation wrapper, not page overflow.

Remaining:
1. **Material: CoordinateFrameLab (F33) u/v labels.** In the default state (θ = 30°, P = (4, 2), O = (1, −1)), the "u ≈ 4.10" label is crossed by the grey O→P arrow and the y′ axis at every layout (`figs/z768-F32.png`, `desk-F32.png`); this is the fixer's open item. The lab sweep shows the same fault elsewhere (`frame/`, `frame-crops.png`):
   - at θ = 60° the u label sits beside the y′ axis, far from its own foot on x′, and "v ≈ −1.10" is struck through by the x′ axis;
   - at θ = 180° with O = (−1, 1), "v = −1" lies on the x′ axis and "u = −5" on the O→P arrow;
   - at θ = 0°, "u = 3" lies on the arrow.
   The fixer's check tests text against text only. Fix: anchor each label at the midpoint of its own solid cyan O→foot segment, offset perpendicular to that local axis on the side away from P and from the other local axis. Then check that the label box misses the O→P arrow, both local axes and the dotted perpendiculars, in every state of the existing 218-state sweep.
2. Minor: F26 third panel (A = 120°). The base label "c" sits inside the thin triangle touching side a (`crop-F25.png`). Put c below AB, as in the obtuse F27 panel.
3. Minor, pre-existing (unchanged since 189457cd, missed by the original scan). Lines run through these labels:
   - F04 "vertical": the x = 6 line crosses it at 1280 (`crop-F03.png`); end-anchor it left of the line;
   - F24 "2" tick labels on the amber arrow in both panels;
   - F23 "1/2" on the sine curve;
   - F34 "P" on the rose arrow;
   - F38 "v ↓" on the rose ellipse;
   - F10 left panel: the "2" ticks on the small circle.

## Corrections follow-up (closure items)

Corrected 2026-10-21 by the topic author, after the closure review above; this is not an independent review. Files changed: `GeometryTrigonometryDrawings.jsx`, `GeometryTrigonometryFigures.jsx` and `geometry-trigonometry-labs.css`. The models, programmes, prose and practice are unchanged.

| Closure item | Resolution | Check |
| --- | --- | --- |
| 1, material: F33 u/v labels (and static F32) | `FrameDrawing` now places every label (u, v, x′, y′, O, P, P′, P = O and the world x and y) with one placer. Each candidate box (sized for 22-unit text) must miss the local axes, the O→P arrow, the dotted perpendiculars, the solid u/v segments, the active O→P′ arrow and arc, the dots, the other labels and the drawing edge. u and v are anchored at the midpoint of their own O→foot segment, pushed perpendicular to that axis on the side away from P, far enough that the whole box clears the axis. They slide along the segment, or up to 30 units past the foot, and only then try the side toward P, still clear of every line. When no spot that close exists the label is dropped; the readout still gives q. This happens in 65 of 225 passive states, every one with \|u\| or \|v\| ≤ 1.73 m, a segment of about 30 units or less against an 87-unit label. The world axes are avoided whenever a nearby candidate allows it. Where they cannot be (mostly O at the world origin, where they cut every local quadrant), the label sits over the thin grey world axis with a page-colour halo. The closure states now read: default u ≈ 4.10 below x′ at its midpoint and v ≈ 1.10 left of y′ at its foot; at θ = 60° u is beside its own x′ segment and v (1.10 m) is dropped; at θ = 180° with O = (−1, 1), v = −1 is above x′ beside its foot and u = −5 is below its segment, both clear of the arrow; at θ = 0°, u = 3 is below x′, off the arrow. | `check-frame-labels-browser.cjs`, result then in `frame-labels-r2/`, since replaced by `frame-labels-r3/` (see follow-up 2). It covers every reachable state, 25 angles × 2 interpretations × 3 points × 3 origins = 450, at 1280, 390 and 768 px with 200% text. Each SVG text box (getBBox) is tested geometrically against every non-grid line (arrowheads included), the arcs, the dots, the other labels and the edge. Result: 0 failures at all three layouts, and F32 is clean. The only world-axis contact in F32 is v ≈ 1.10 against the y axis, under the halo. 97, 97 and 107 lab states have a world axis behind a haloed label. |
| 2, minor: F26 A = 120° "c" | In the obtuse panel, c is now below AB, as in F27. | F26 at all layouts |
| 3, minor: lines through labels | Every `.geo-label` now has a page-colour halo (`paint-order: stroke`, stroke #050505, 5 px). Four labels were also moved. F04 "vertical" is end-anchored left of the x = 6 line at y = 1, clear of the dashed run. F23 "1/2" is a y-axis tick label left of the axis, with a tick mark. F38 "v ↓" is end-anchored left of the v axis near its top, off the ellipse. F34 "P" moved off the rose arrow; the shared `OriginDrawing` picks the first offset clear of the O, x′ and y′ labels and of every line. The F24 and F10 "2" ticks keep their places under the halo. | `frame-labels-r2/` origin-lab sweep (all 25 origins, P label: no problems); `check-conformance-corrections-browser.cjs` rerun into `conformance-corrections-r2/`: no overflow, console errors, raw notation, missing spaces, label overlaps or marks outside at any layout; lab sweep 0 problems in 218 states. The literal hits are the three mathematical uses of "undefined". |

Also rerun: `check-practice-leaks.mjs` (no unexplained hit; the only lab hit is the recorded passive (2, 4) coincidence), `recompute-corrections-r1.py` (all recomputations passed), and `node scripts/find-jsx-comma-text.mjs` on the four topic `.jsx` files (0 hits). The ledger proposal keeps revision 4, with refreshed hashes.


## Closure recheck (2026-10-21, independent closure reviewer)

Against the production build at http://localhost:4795, at 1280×900, 390×844 and 768×1024 with `html{font-size:200%}`. Scratch: `conformance/closure/geo2/`:
- `fl.log` and `fl/`: the fixer's `check-frame-labels-browser.cjs`, rerun independently;
- `assoc.cjs`, `assoc.log`, `assoc/` and `assoc-sheet.png`: the label-attribution check;
- `scan.log` and `scan/`: the regression scan;
- `zoom/`, `s1.png`, `s3.png` and `s4.png`: close-up captures.

Verdict: **not yet accepted.** One material item remains: in the frame lab, the u/v labels are clear of every line but often sit beside the wrong axis. Items 2 and 3 are closed. One minor, optional item remains.

- **Item 1, CoordinateFrameLab u/v labels: line contact closed, attribution still material.**
  - Rerunning the fixer's sweep (450 states per layout) reproduces its result: 0 failures at all three layouts, 65 passive states with a dropped label, and the static F32 clean.
  - The four states the previous closure flagged no longer have a line through a label.
  - Attribution problem: the placer pushes each label perpendicular to its own axis, on the side away from P. That side is the wedge holding the other local axis, so the label usually ends up next to the other axis rather than next to its own segment.
  - Measurement: `assoc.cjs` takes every u/v label in every passive state and measures the distance from its box to its own solid O→foot segment and to the nearest other drawn line.
    - At 1280 and 390, 90 of 307 labels (77 of 225 states) are more than 30 units from their own segment and at least 20 units closer to the other local axis.
    - At 768@200% the count is 85 labels (70 states).
    - The worst case is 73 units.
  - Examples (`assoc-sheet.png`, `assoc/desktop-*.png`, `assoc/tablet200-*.png`):
    - θ = 60° with the default point and origin: "u ≈ 4.10" sits just above the y′ axis, left of the world y axis and about 60 units from its x′ segment. This is the case the previous closure raised, and it is unchanged at every layout.
    - θ = −30°: "v ≈ 4.10" sits above the x′ axis, on the far side of the world y axis from its y′ segment.
    - P (−3, 1), O (0, 0), θ = 60°: "u ≈ −0.63" sits at the lower right beside y′, 73 units from its short segment.
    - θ = −30° at 768@200%: "v ≈ −0.63" sits beside the x′ arrowhead and reads as an x′ label.
  - Required fix (`GeometryTrigonometryDrawings.jsx`, `FrameDrawing`):
    - Add an attribution test to the candidate cost: reject, or rank last, any box nearer another local axis than its own segment, and cap the distance to its own segment at about 30 units.
    - Where no candidate qualifies, use a short leader line from the label to the midpoint of its segment, or place the label on the rectangle side between the segment and the dotted perpendicular.
    - Then rerun `assoc.cjs` together with the line-contact sweep.
  - **Dropped labels: acceptable.** They occur in 65 of 225 passive states, every one with |u| or |v| ≤ 1.73 m. The readout gives (u, v), and those segments are too short for an 87-unit label. A leader-line fallback would also cover them.
- **Item 2, F26 "c": closed.** In the A = 120° panel, c sits below AB, clear of side a (`zoom/desk-F26.png`).
- **Item 3, lines through labels: closed.**
  - F04: "vertical" is end-anchored left of x = 6.
  - F23: "1/2" is a y-axis tick label.
  - F34: "P" sits clear of the rose arrow.
  - F38: "v ↓" sits clear of the ellipse.
  - F10: the "2" ticks are covered by the halo.
  - The scanner's remaining stroke hits are leaders that end at their own labels, or haloed world axes. They were checked visually and are clean.
  - Minor, optional: in F24 the left panel's y-tick "2" still sits on the amber arrow, so the halo visibly breaks the arrow (`s3.png`). Moving that tick label to the right of the y axis would remove the break.
- **Regression scan (`common/scan.cjs`):**
  - No page overflow, console errors or labels outside a drawing at any layout.
  - The only overlap is F14's rotated "hypotenuse" box, a known false positive.
  - The literal "undefined" hits are mathematical prose; the raw-notation hits are programme file names.
  - The origin lab's P label is clean at all 25 origins.
  - `find-jsx-comma-text.mjs` on the four topic .jsx files: 0 hits.

## Corrections follow-up 2 (label association)

Corrected 2026-10-21 by the topic author after the coordinator's recheck; this is not an independent review. The recheck found that u and v labels were often placed next to the wrong axis. Pushing a label away from P could drop it into the wedge that holds the other local axis. Files changed: `GeometryTrigonometryDrawings.jsx` and `geometry-trigonometry-labs.css`.

| Item | Resolution | Check |
| --- | --- | --- |
| Material: u/v association in `FrameDrawing` | A u or v spot beside its segment is accepted only when the label box (sized for 22-unit text) is within 22 units of its own solid O→foot segment. It must also be at least 6 units nearer that segment than the other local axis or the O→P arrow, and no nearer the dotted perpendicular. If no such spot exists, the label moves further out on the side away from P, and a thin cyan leader joins it to the midpoint of its own segment. The leader crosses no line, label or dot. The text is anchored on the side facing the segment, and the leader reaches the smallest box the text can have, so it meets the label at 20- and 22-unit text alike. If even that fails, the label is dropped and the readout still gives q. That happens for 72 labels in 68 of the 225 passive states, all with \|u\| or \|v\| ≤ 1.22 m (21 units or less). Leaders are drawn for 185 labels. The recheck examples now read as follows. At θ = 60° with the default point and origin, u ≈ 4.10 sits beside its x′ segment and v ≈ −1.10 has a leader. At θ = −30°, v ≈ 4.10 sits beside its own segment. For P (−3, 1), O (0, 0) at θ = 60°, u ≈ −0.63 is dropped and v ≈ 3.10 has a leader. | `check-frame-labels-browser.cjs` now also runs an association check on every u/v label in all 450 lab states and F32. A label fails when its box is more than 30 units from its own segment, when it is nearer the other local axis or the O→P arrow than its own segment, or when it is more than 10 units nearer a dotted perpendicular. A leader that starts on the own segment and ends at the box counts as distance 0. Result in `frame-labels-r3/` (replacing `frame-labels-r2/`), with `frame-labels-r3.log`: at 1280, 390 and 768 px with 200% text, there are 0 association failures, 0 line-contact failures, F32 is clean and the origin lab is clean. The default, recheck and leader states were looked at in screenshots at 1280 and 768@200%. |
| Optional: F24 y tick "2" | For a point with x < 0 and y > 0, the bearing drawing puts the y-axis tick label to the right of the axis, off the amber arrow. That is the only quadrant where the arrow passes the left tick. | F24 looked at; general sweep |

Rerun: `check-conformance-corrections-browser.cjs` into `conformance-corrections-r2/` (no overflow, console errors, raw notation, missing spaces, label overlaps or marks outside; sweep 0 problems in 218 states), `check-practice-leaks.mjs` (no unexplained hit), `recompute-corrections-r1.py` (passed), `find-jsx-comma-text.mjs` (0 hits). The ledger proposal keeps revision 4, with refreshed hashes.

## Closure recheck 2 (2026-10-22, independent closure reviewer)

Against the production build at http://localhost:4795, at 1280×900, 390×844 and 768×1024 with `html{font-size:200%}`. Scratch: `conformance/closure/geo3/`:
- `assoc2.cjs`, `assoc2.log`, `assoc2/` (per-state captures and `assoc2.json`), `drops.py`, `sheetA.png` and `sheetB.png`: the association check;
- `lead2.cjs`, `lead2.log` and `zoom/`: leaders running along other lines, with 2× captures;
- `zoomF/`: F24;
- `scan.log` and `scan/`: the regression scan.

Verdict: **accepted.** The material item is closed. One new minor item is recorded below.

- **F33 u/v association: closed.**
  - `assoc2.cjs` is the earlier `geo2/assoc.cjs` with three changes. A cyan `geo-leader` in the label's own group counts as distance 0 when it starts on the label's own solid segment (within 1.5 units) and ends within 4 units of the box. A failure is now a box more than 30 units from its own segment, or more than 10 units nearer another line. It also records any leader that crosses another line.
  - Result at all three layouts: 311 labels in 225 passive states, 0 failures, 185 leaders, and no leader crossing another line. Without a leader, the farthest a label sits from its own segment is 24.6 units (21.9 at 768@200%).
  - The three recheck examples now read as the fixer describes.
- **Dropped labels: acceptable.**
  - 72 labels in 68 states, recomputed independently with Python. Every one has |u| or |v| ≤ 1.225 m, about 21 units or less, so the segment is shorter than a quarter of its label.
  - A further 67 "missing" labels are states where u or v is exactly 0, so there is no segment to label.
  - The readout still gives q in every case. Dropping these labels is acceptable.
- **Leaders: clear.** They are thin (1.2 px) and visibly lighter than the solid u/v segments. Each one starts at its segment's midpoint and ends at its label (`sheetA.png`, `sheetB.png`).
- **New minor item: leaders lying along the world y axis.**
  - `lead2.cjs` found 8 of the 225 passive states, at every layout, where a leader runs its whole length (48–54 units) within 4 units of the world y axis:
    - P (4, 2), O (−1, 1) at θ = −135°, −45°, 45° and 135°;
    - P (−3, 1), O (1, −1) at θ = −150°, −60°, 30° and 120°.
  - The world axis then reads as a cyan segment, for example "u ≈ 2.46" hanging under O in `zoom/desktop--3,1-1,-1--150.png`. The label is still attributed correctly.
  - Suggested fix (`FrameDrawing`, `withLeader`): reject a leader whose whole length lies within about 4 units of a world axis, or nudge the label so the leader is off-axis.
  - 30 further leaders share 8–17 units with a world axis or an adjacent line. In the captures that reads as a near-touch, not a defect.
- **F24 tick: closed.** In the left panel, "2" sits to the right of the y axis, off the amber arrow, at all layouts (`zoomF/`). The scanner's F24 and F25 "through 2" hits are gone.
- **Regression scan:** compared with `geo2/scan.log`, nothing new.
  - No console errors or page overflow at any layout.
  - The F14 rotated-box overlap, the F37 polyline and the 768@200% wide KaTeX displays are unchanged from the earlier run.
  - `find-jsx-comma-text.mjs` on the topic .jsx files: 0 hits.

## Closure recheck 3 (2026-10-22, independent closure reviewer)

This recheck covers the coordinator change: `withLeader` now rejects leaders that lie along a world axis. It ran against the production build at http://localhost:4795 at 1280, 390 and 768 px with 200% text. Scratch files are in `conformance/closure/geo4/`:
- `frame-labels/` and `frame-labels.log`: the repo `check-frame-labels-browser.cjs`, covering association and line contact over 450 states per layout;
- `lead3.cjs`, `lead3.log` and `zoom/`: leaders that run along other lines, with captures of the 8 states listed in recheck 2.

Verdict: **not confirmed. Two minor items remain; the lesson's earlier acceptance is unaffected.**

- **Association and line contact: no regression.** At every layout:
  - 0 association failures and 0 line-contact failures in 450 states;
  - the F32 and origin-lab results are unchanged;
  - the static "v ≈ 1.10" world-axis note and the count of haloed labels with a world axis behind them (135, or 156 at 768@200%) match frame-labels-r3.
- **P(4, 2), O(−1, 1) at θ = ±45° and ±135°: improved, not closed.**
  - The leader no longer lies on the world y axis. It starts at the v (or u) segment's midpoint, which coincides with the world origin, and runs slightly slanted just beside the y axis to a label about 2 m below.
  - Leader length within 4 units of the y axis: 63 of 81 units at θ = 45° and 135°, and 35 of 77 units at θ = −45° and −135° (`zoom/desktop-4,2--1,1-45.png`, `tablet200-4,2--1,1--45.png`).
  - The label is still attributed correctly, but the cyan leader reads almost as a second y axis.
- **P(−3, 1), O(1, −1) at θ = −150°, −60°, 30° and 120°: regression.**
  - The u or v label with |coordinate| = 2.4641 is now dropped. Recomputed with Python: q = (2.4641, −3.7321), (−3.7321, −2.4641), (−2.4641, 3.7321) and (3.7321, 2.4641).
  - The passive states with a dropped label rise from 68 to 72, and the leaders drawn fall from 185 to 181, at every layout (`zoom/desktop--3,1-1,-1--150.png`).
  - The earlier drop policy was accepted because every dropped segment had |u| or |v| ≤ 1.225 m. These segments are about 2.5 m (roughly 42 units) long, so the recorded reason no longer covers them. The readout still gives q.
- **Fix for both:** in `withLeader`, try leader starts at 1/3 and 2/3 of the own segment as well as the midpoint, and label spots on both sides. Reject a leader only when more than about 8 units of it lies within 4 units of a world axis. Drop a label only when every candidate fails, and keep drops to |coordinate| ≤ 1.225 m.
- `find-jsx-comma-text.mjs` on GeometryTrigonometry*.jsx: clean. No console errors.

## Closure recheck 4 (2026-10-22, independent closure reviewer)

This recheck covers the coordinator change to `withLeader`. It now runs a strict pass first, which rejects a leader when more than 5 of its 11 samples lie within 4 units of a world axis, and then falls back to the earlier placement. It ran against the fresh production build at http://localhost:4795 at 1280, 390 and 768 px with 200% text. Scratch files are in `conformance/closure/geo5/`:
- `frame-labels/` (including `frame-labels-report.json`) and `frame-labels.log`: the repo `check-frame-labels-browser.cjs`, 450 states per layout;
- `lead3.cjs`, `lead3.log` and `zoom/`: the geo4 leader scan and its 8 captures.

Verdict: **drop regression closed. The along-axis leaders remain in all 8 states (minor).**

- **Dropped labels: closed.**
  - At every layout, 68 passive states have a dropped label, 72 labels in all.
  - Every dropped coordinate has |coordinate| ≤ 1.2247 m, recomputed with Python from q = R(−θ)(P − O).
  - The four P(−3, 1), O(1, −1) states place their 2.4641 labels again.
  - 185 leaders are drawn, the same count as before recheck 3.
- **Association and line contact: no regression.**
  - 0 association failures and 0 line-contact failures in 450 states per layout.
  - F32 and the origin lab are clean.
  - The static "v ≈ 1.10" world-axis note is unchanged.
  - Haloed labels with a world axis behind them number 130, or 151 at 768@200%; before they were 135 and 156.
- **Along-axis leaders: 8 of 8 states still have one, at every layout.**
  - **P(−3, 1), O(1, −1) at θ = −150°, −60°, 30° and 120°.** The strict pass finds nothing, so the fallback lays the 2.46 leader directly on the world y axis for its whole length: 48.1 of 48.1 and 54.3 of 54.3 units. This is the original recheck-2 defect (`zoom/desktop--3,1-1,-1--150.png`).
  - **P(4, 2), O(−1, 1) at θ = ±45° and ±135°.** These pass the strict test because under half of each leader is near the axis, but the leader still runs beside the y axis (`zoom/tablet200-4,2--1,1-45.png`):
    - θ = −45° and −135°: 35.2 of 77.3 units, unchanged;
    - θ = 45° and 135°: 32.6 of 86.8 units, down from 63 of 80.7.
  - Leader-beside-line runs longer than 8 units now total 46 per layout, against 42 in recheck 3.
- **Fix, as in recheck 3:**
  - The leader start is still fixed at the segment midpoint M, which lies on the world axis in these states. In the strict pass, also try starts at 1/3 and 2/3 of the own segment.
  - Make the strict test absolute: reject a leader when more than about 8 units of it lie within 4 units of a world axis.
  - Use the relaxed fallback only when no start passes, and never let it lay a leader fully along an axis.
- `find-jsx-comma-text.mjs` on GeometryTrigonometryDrawings.jsx: clean. No console errors.

## Corrections follow-up 3 (leaders along a world axis)

Corrected 2026-10-22 by the topic author after closure recheck 4; this is not an independent review. Only `GeometryTrigonometryDrawings.jsx` changed, in `withLeader`; the coordinator's interim strict pass was replaced.

| Item | Resolution | Check |
| --- | --- | --- |
| Minor: leaders on or beside a world axis | A leader may now start at 1/2, 1/3 or 2/3 of its own segment, and in later passes at 1/10 to 9/10. Each candidate is scored by how many units of leader lie within 8 units of a world axis, which is wider than the reviewer's 4-unit band so that close parallel runs are caught too. Pass 1 (1/2, 1/3, 2/3) and pass 2 (all starts) allow at most 16 units, what a square crossing costs. Pass 3 (all starts) allows 20, for a slanted crossing. Pass 4 is used only when \|coordinate\| > 1.225 m and allows less than half the leader. A label that passes none is dropped; the relaxed placement that could lay a leader along an axis is gone. Result: 68 passive states drop 72 labels, as before, and every dropped label has \|coordinate\| ≤ 1.00 m. 189 leaders are drawn. In the 8 listed states the leaders no longer lie on the axis. For P(−3, 1), O(1, −1) the leader starts off the midpoint and runs about 12 units right of the y axis. For P(4, 2), O(−1, 1) at ±45° and ±135° it crosses the y axis at a slant. | `check-frame-labels-browser.cjs` gained an along-axis measure: units of each leader within 4 units of a world axis, plus the same measure for leaders within 30° of parallel to that axis. Result in `frame-labels-r4/` and `frame-labels-r4.log` (replacing r3), at 1280, 390 and 768 px with 200% text: maximum 10.9 units, from a crossing at about 47°. 18 leaders exceed 8 units, all slanted crossings; the near-parallel maximum is 9 units. Also 0 association failures, 0 line-contact failures, and F32 and the origin lab are clean. The 8 states were looked at at 768@200%. |

Rerun: `check-conformance-corrections-browser.cjs` into `conformance-corrections-r3/` (replacing r2): no overflow, console errors, raw notation, missing spaces, label overlaps or marks outside; sweep 0 problems in 218 states. Also `check-practice-leaks.mjs` (no unexplained hit), `recompute-corrections-r1.py` (passed) and `find-jsx-comma-text.mjs` (0 hits). The ledger proposal keeps revision 4, with hashes refreshed, including the coordinator's edit of `GeometryTrigonometryDrawings.jsx`.

## Closure recheck 5 (2026-10-22, independent closure reviewer)

This recheck covers corrections follow-up 3, the rewritten `withLeader`. The build at http://localhost:4795 is fresh: `dist/` was written at 03:51 and the newest source, `GeometryTrigonometryDrawings.jsx`, was saved at 03:42. The geometry chunk contains the new 1.225 m pass. Checked at 1280, 390 and 768 px with 200% text. Scratch files are in `conformance/closure/geo6/`:
- `frame-labels/frame-labels-report.json` and `frame-labels.log`: the repo `check-frame-labels-browser.cjs`, 450 states per layout;
- `lead3.cjs`, `lead3.log` and `zoom/`: the geo4 scan, with the 8 listed states, the 6 near-parallel states and one crossing captured;
- `par.cjs` and `par.log`: for each leader, its angle to the nearest world axis and its length within 8 and 12 units of that axis;
- `shots.cjs` and `zoom2/`: the closest parallel cases;
- `console.cjs`.

Verdict: **confirmed.** The along-axis leaders are closed.

- **Drops:** at every layout, 68 passive states drop one label each, 68 labels in all (no more than 72). Recomputed with Python from q = R(−θ)(P − O), every dropped coordinate has |coordinate| ≤ 1.00 m. The follow-up's figure of "72 labels" is a prose slip; the report lists 68.
- **No leader runs along a world axis.** The geo4 scan finds 0 leaders with more than 80% of their length within 4 units of a line, and 37 runs longer than 8 units per layout.
  - In the repo measure, the longest stretch within 4 units of an axis is 10.9 units. All 18 leaders over 8 units are slanted crossings.
  - **The 8 previously listed states are clean:** P(−3, 1), O(1, −1) at −150°, −60°, 30° and 120°, and P(4, 2), O(−1, 1) at ±45° and ±135°. None has a leader along any line at any layout.
    - The 2.46 leader now runs parallel to the y axis about 10 units to its right, with a visible gap (`zoom/desktop--3,1-1,-1--150.png`).
    - The 4,2 leaders cross the y axis at a slant (`zoom/tablet200-4,2--1,1-45.png`).
  - **The six near-parallel cases flagged by the repo measure are slanted crossings near the origin:** P(0, 0), O(−1, 1) at −120°, −30°, 15°, 60°, 105° and 150° (`zoom/tablet200-0,0--1,1-15.png`).
- **Association and line contact:** 0 association failures and 0 line-contact failures in 450 states per layout. 189 leaders are drawn. F32 and the origin lab are clean, and the static "v ≈ 1.10" world-axis note is unchanged. No console errors and no page overflow.
- **Observation (minor, does not block closure):** 68 of 189 leaders per layout are parallel to a world axis (within 20°) at an offset of 7.5–11.5 units. The commonest case is a vertical leader 8.6–11.5 units beside the y axis for 40–64 units. One leader, P(4, 2), O(0, 0) at 15°, sits 7.5–12 units above the x axis and is 2° off parallel. Every one shows a visible gap and a different colour from the axis, and reads as a leader (`zoom2/phone-4,2-0,0-45.png`, `zoom2/phone-4,2-0,0-15.png`). No action required.
- `find-jsx-comma-text.mjs` on GeometryTrigonometryDrawings.jsx: clean.
