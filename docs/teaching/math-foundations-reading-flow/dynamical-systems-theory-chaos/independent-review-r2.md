# Dynamical Systems Theory & Chaos — independent review (stage 4, revision 2)

Reviewer: an independent agent (not the author), 17 October 2026. Read-only on lesson source. This review covers the whole prepared content (which had never been independently reviewed) and the runtime together. Bar reference: `ordinary-differential-equations-linear-systems`, viewed side by side at 768 px with 200% text.

## Reviewed source identity

The SHA-256 sums of every reviewed file (the topic file, all `DynamicalSystems*.jsx`, `dynamical-systems-reading.css`, `dynamical-systems-reading-models.js`, `dynamical-systems-reading-examples.js`, `dynamical-systems-models.js`) were taken before the build. They are in the reviewer scratch file `source-hashes.txt`. Disposable scratch lives at `%TEMP%/claude/.../scratchpad/dynamical-review/` and is not evidence to retain.

## Method

- **Programmes.** I extracted all 13 programmes from `dynamical-systems-reading-examples.js` and ran each with `python -B -I` (Python 3.12.8, NumPy 2.4.4, SciPy 1.16.2). Every stdout matches its displayed "Expected result". Every displayed program is byte-identical to `content-prepared/programmes/`. Downloads use the same `code` string through `CodeBlock`; this lesson has no `public/learn-assets` folder.
- **Independent recomputation** (my own scripts, not the author's checker):
  - Lorenz RK4 wing switches from (1, 1, 1), h = 0.005: the first sign change is at index 103 (t = 0.515), as the path leaves the origin. The first wing switch is at index 2,710 (t = 13.55), followed by 6 more before t = 24.
  - Benettin QR spectrum, RK4 h = 0.01 over 1,000 time units: (0.914, −0.0001, −14.581), sum −13.6666. This is consistent with 0.906 / 0 / −14.57 within finite-time variation.
  - Superstable Rₖ = 2, 3.236068, 3.4985617, 3.5546409, 3.5666674, 3.5692435. Gap ratios 4.7089, 4.6808, 4.6630, 4.6684.
  - Two-cycle (0.513045, 0.799455), multiplier 0.16; 1 + √6 and 1 + √8.
  - λ(3.9) = 0.49126 from x₀ = 0.2 (1,000 discarded / 2,000 averaged); about 0.496 over 10⁶ terms.
  - The modified energy ½(q² + p² − hqp) is invariant to rounding at h = 0.1, 0.5 and 1.9.
  - Exact fractions for the tent word LRRLRLLRRL: interval [315/1024, 79/256], point 316/1025, itinerary reproduced.
  - By hand: D07 remainder; r = 3 two-step expansion η − 18η³ − 27η⁴; 4 + 2r − r²; the fold thresholds ∓2/(3√3); the W sublevel set [√3/2, √5/2]; the Hopf vector sum (−0.175, 0.6); 2r|sin(φ/2)|; e^(−π); ψ conjugacy values; arcsine CDF 1/3 and 1/3; all fifteen practice answers, including the section-detector table (2.5, 1), (3.75, 0.8) and task 9's 19.0023.
- **Rendered pages.** I built a fresh `dist-dynamical-review`, served it on 127.0.0.1:5844 (port confirmed free), and drove it with Playwright on Edge.
  - All 56 drawings were captured at 1280 px, 390 px and 768 px with 200% root text, plus 40 non-default lab states at each layout: 368 images.
  - Freshness was confirmed from rendered text: the ψ(y) sentence, η = x − x*, and "learning rate η" are all present.
  - No page or console errors. No page-level horizontal overflow.
  - I looked at all 17 drawings the author had not opened, at all three layouts, and at every desktop state image. I looked at phone and 200% images for the unopened drawings and for representative states (D09, D24, D30, D32, D38, D42, D45, D48). Readouts of all states were logged and checked against the numbers.
  - I did not do a screen-reader pass.

## Findings

Severity: **material** blocks readiness. **Minor** should be fixed but does not block.

### Correctness

**1. [correctness, material] D09 readout states a false limit at a = 0.**
- Location: `DynamicalSystemsLandscapeDrawings.jsx:39–45` (`destination`) and the D09 readout.
- Cause: when the t = 8 RK4 state is more than 0.05 from an attractor, the readout reports that state as the limit.
- Evidence: at a = 0, x₀ = −1.5 it reads "moves right and approaches −0.2466". Clicking a = 0 from the default x₀ = 0.2 gives "approaches 0.156" (x(8) = 0.2/√1.64). The true limit is 0, by the algebraic decay that the prose itself teaches in §2–3. This is the lab's marginal case, so the readout teaches the wrong conclusion exactly where the lesson argues against it.
- Fix: report the limit from the phase-line analysis (the nearest attractor in the direction of motion, or 0 for a ≤ 0), and report the t = 8 value separately as "at t = 8 the state is …".

**2. [correctness / encoding, material] D45 marks every Lorenz equilibrium with the open "repelling" marker at every ρ.**
- Location: `DynamicalSystemsNumericsDrawings.jsx:61`.
- Evidence: §3 establishes that filled means attracting and open means repelling. At ρ = 0.5 the origin is globally attracting. At ρ = 10, C± are attracting: in `desk-rho10-D45` the white end state sits on the open "repelling" C+ marker, and D44 shows convergence to (4.90, 4.90, 9.01). Only at ρ = 28 is "open" right for all three points.
- Fix: draw the markers by stability. Use filled for an attractor; use a distinct saddle marker for the origin when ρ > 1, explained once locally. Alternatively use a neutral marker plus the text "stability not assessed here", which matches the prose "Finding these equilibria does not establish that they attract."

**3. [correctness, minor] The planar limit-set statement drops a condition.**
- Location: topic file, line 179.
- The sentence "can only approach equilibria, periodic orbits or chains of equilibria joined by connecting orbits" needs finitely many equilibria (the standard Poincaré–Bendixson trichotomy).
- Fix: add "(with finitely many equilibria)".

**4. [correctness, minor] The Feigenbaum universality claim is overstated.**
- Location: topic file, line 200.
- "found the same limit for every smooth one-hump map with a quadratic maximum" overstates it. Feigenbaum gave numerical evidence and a renormalization explanation for a broad class of unimodal maps; the proof came later (Lanford 1982).
- Fix: say "for a broad class of smooth one-hump maps … later proved by computer-assisted analysis".

**5. [correctness, minor] Hartman–Grobman for maps lacks a condition.**
- Location: topic file, line 79.
- The parenthesis defines hyperbolicity for maps, but the theorem is stated for flows only. If a reader applies it to maps, the version they need requires a local diffeomorphism (invertible A).
- Fix: add "for a map, a local diffeomorphism with no multiplier on the unit circle".

**6. [correctness, minor] Small imprecisions.**
- `LaterSections.jsx:47`: Benettin et al. used Gram–Schmidt re-orthonormalization; QR is the equivalent modern implementation. Say "Gram–Schmidt (equivalently QR)".
- The §9 programme description omits `max_step=0.01` in `dynamics_lorenz.py`. That setting does constrain the internal mesh, which sits awkwardly beside the sentence that `t_eval` does not.
- §8 Deeper glosses transitivity as "some orbit visits every open region". The covering argument directly gives the U, V form; the dense orbit follows (Baire). This is acceptable, but the wording is loose.

### Learning experience

**7. [learning, material] Labs carry controls their question does not need, and one control acts on nothing visible.**
- D45 shows the shared ρ choice and update-index slider (`NumericsDrawings.jsx:72`). D45 draws a fixed `cursor={4800}`, so the slider does nothing to D45 (compare `desk-rho28-i3000-D45` with the default). The white point in D45 is unexplained.
- Duplicate slider plus typed-number pairs for the same value appear in D09/D10, D14, D22/D24/D25, D27 and D40. `visuals-and-labs.md` says to drop duplicate numeric and slider inputs.
- D24 offers seven controls (a, r₀ slider, r₀ text, φ text, φ shortcuts, time, reset) for the question "does the phase gap persist?". D32 offers five.
- D40's and D42's reset buttons are labelled "Reset word LR, y = 0.2, middle interval", which names state from other figures.
- Fix:
  - Remove the controls from D45, or make D45 follow the cursor and say so.
  - Keep one input per quantity.
  - Give D24 only φ (plus its shortcut) and time.
  - Give each figure a reset labelled with its own state.

**8. [learning, material] Inverse-branch notation conflicts between prose, drawing and practice.**
- §8 defines L and R as halves and itinerary letters, then writes "Thus L(R(u)) = 0.5 − u/4" (`LaterSections.jsx:62`), where L and R silently mean the inverse branches.
- D37 labels the same operations L⁻¹ and R⁻¹.
- Practice 10's hint defines "R(u) = 1 − u/2 and L(u) = u/2". Its solution and the `cylinder` description use R(L(u)).
- A reader who takes L to be the forward branch (T = 2y) gets the composition wrong, and composition order is exactly what this passage warns about.
- Fix: use L⁻¹(R⁻¹(u)) throughout, matching D37, or define named inverse maps once, before first use.

**9. [learning, material] The flow-field symbol collides with the map symbol at the point the lesson teaches the distinction.**
- §1 fixes F as an update map and f as a rate field.
- §2 (topic file, line 69) calls the flow field of D07 "F(q, p) = (−q + q², −2p)". It then says the Jacobian maps a state disturbance to a *rate* disturbance, and two paragraphs later says "J and A are the Jacobians of f and F".
- The §2 check question (rate −2 versus multiplier −2) depends on keeping these apart. The collision is inherited from the manuscript.
- Fix: rename it f(q, p).

**10. [learning, minor] Symbols or terms used before they are taught, or reused silently.**
- "use a = 1" (line 148) appears before the radius equation r′ = ar − r³ introduces a in §5. Its earlier meaning was the pitchfork parameter.
- "Lyapunov times" (`LaterSections.jsx:171`, practice 12 solution at line 249) is never defined. Define the Lyapunov time 1/λ beside the forecast-horizon formula in §7.
- η returns as the learning rate in §11 and D54 (line 160) after the author introduced η as the disturbance symbol. The §6 change of r is announced; this one is not. Add one clause.
- ε is reused as the forecast tolerance in §7. This is harmless, but a clause would help.
- "uniformly hyperbolic" (line 124) is not defined. The earlier "hyperbolic equilibrium" is a different notion. Give a one-line gloss.

**11. [learning, minor] The half-filled marker is misused.**
- The half marker means "attracts from the filled side only" (§3, D14/D15).
- D17 (`PlaneDrawings.jsx:98`) draws the centre equilibrium with it. A centre is stable but not attracting, so it is not one-sided.
- D08's boundary marks (`StateDrawings.jsx:205, 215`) reuse it for "test inconclusive".
- Fix: use a distinct ring for "neutral / inconclusive" and explain it once.

**12. [learning, minor] Colour roles drift within linked views.**
- D27: the legend says blue is "feed back: across to the diagonal", but completed horizontal moves are redrawn amber (`desk-x0.9-upd8-D27`). Only the current step is blue.
- D44 draws the same trajectory amber in x–z and blue in x–y. The white point links them, but under this lesson's grammar amber and blue mean first object versus comparison.
- D42 has an unlabelled amber vertical bar, offset from x = 0.25.

**13. [learning, minor] D32 at x₀ = 0.5 hides the critical-term lesson.**
- After D33's zero-derivative point, a reader who types x₀ = 0.5 into D32 gets "finite tangent average 0.49937". The 1,000-update burn-in has silently discarded the −∞ term.
- Practice 8 warns against exactly this ("so the critical term cannot be lost through burn-in").
- Fix: add one readout clause noting that the discarded transient includes x₀'s critical derivative.

**14. [learning, minor] Matrices are given as Python nested lists, never as cell grids.**
- D07, D08, D51 and D55 captions and prose give matrices as `[[0, 2], [0, 0]]`. The module vocabulary says matrices are cell grids with row and column meanings.
- The vector-action drawings are the right primary picture for dynamics. Still, D55's ordered product BA would gain from one small 2 × 2 cell grid per matrix showing which entry moves e₂ to e₁.
- D49 and D51 use h = 0.5 without stating it on the figure.

**15. [learning, minor] Cross-lesson continuity with the ODE lesson.**
- §1 (existence and blow-up), §4 (`expm`), §9 (RK4, events) and §10 (Euler stability versus accuracy) re-teach material that `ordinary-differential-equations-linear-systems` §§3, 6 and 10–11 cover, with a different cooling fixture (k = 2, x₀ = 8 versus k = 0.2/min, 40 K). Nothing links back to those sections.
- The ODE lesson is later in syllabus order (49 versus 35), so this is optional. But the closing paragraph names it only as "a broader solution-method route".
- Fix: add one line at §10 pointing to ODE §10 for local versus global error.

**16. [learning, minor] Process and test vocabulary remains in displayed code.**
- `lorenz_rk4_scratch.py` comment: "These six-decimal reference states are retained DOP853 outputs."
- `dynamics_practice.py` uses a variable named `fixture`.
- The RK4 programme also names the Lorenz coordinates `q, p, z`, while the prose says x, y, z.
- Fix: rename them, regenerate, and rerun the output check.

### Rendering

**17. [rendering, minor] Label collisions and clipping on drawings the author had not opened.**
- D04: the "1" tick, the start dot and "locally valid near t=0" overlap, at all three layouts.
- D23: the "12.566" tick is clipped at the right edge, at 1280 px and 390 px.
- D33: both y-ticks read "0.975" (window height 0.0006), so the axis says nothing. Use 0.9744 / 0.975, or label "F(0.5) − 0.0006".
- D36, D39: interval bars overprint their 0 / 0.5 / 1 tick labels.
- D41: the arrows cross "0.2 via L" and "target after one tent step".
- D45 at 390 px: "(8.485, 8.485, 27)" and the schematic text ("one direction stretched", "not to scale") are clipped at the right.
- D49: "Δp = −h q = −0.5" and "(1, −0.5)" overlap the increment arrow.
- D10 at a = 0, x₀ = −1.5: the "downhill" label is clipped off the top.
- D38 at 390 px: the itinerary words are truncated ("LRRL…").
- Corner tick collisions recur on the equal-scale planes ("−1.6┐ −1.6", "−1.5┐ −1.5").
- Caret notation ("2^−n", "10^−6", "10^−12") appears in D39's caption and the D32 hints, while the prose uses superscripts.
- "1 updates" appears in the D38 readout for a one-letter word.

**18. [rendering, minor; consistent with the reference] At 768 px with 200% text, 55 of 56 drawings scroll inside their own region.**
- Each scrolling drawing repeats the "Scroll sideways…" hint. Paired panels (D23, D51) repeat it twice and show about 10% of each panel.
- Key features start offscreen: D13's a > 0 branches, D04's pole, D51's parallelograms.
- I compared the ODE reference at the same setting. It behaves the same way (180 scroll hints), so this is a module-wide limit rather than a regression.
- Fix (lowest-cost improvement): stack D23 and D51 panels vertically below about 900 CSS px of effective width.
- Phone label size: median rendered SVG label is about 12.7 px, versus about 15 px in the ODE reference.

## Verified clean

- **Stability definitions.** The four-property table, including that C may exceed 1. Strict spectral tests with the inconclusive boundary. ±x³ counterexamples.
- **Theorem statements.** Hartman–Grobman for flows (topology, not rates). Lyapunov / LaSalle with compactness and properness. Pitchfork, saddle-node, Hopf normal forms and their nondegeneracy caveat. The hysteresis quasistatic caveat. Poincaré–Bendixson hypotheses (apart from finding 3). The trapping annulus.
- **Logistic and tent analysis.** Logistic invariance range. Two-cycle factorization and stability interval. r = 1 and r = 3 nonlinear analysis. Feigenbaum numbers. Li–Yorke statement. Banks et al. on infinite metric spaces. Tent stretching, mixing, dense periodic points, sensitivity argument and conjugacy. Arcsine law with its almost-everywhere ergodic qualification. Dyadic finite-grid orbit.
- **Lyapunov exponents.** Definition with existence caveat. λ reuse explained. Tangent versus pair. Saturation. Forecast horizon 18.4 and +13.8.
- **Lorenz.** Equilibria, divergence −41/3, exponent 0.906 / 0 / −14.57 and its source (Sprott 0.9056). Tucker 2002. Shadowing and Hammel–Yorke–Grebogi 1987. The first wing switch claim (t ≈ 13.55, index 2,710; the t ≈ 0.5 sign change is the departure from the origin, not a wing switch). RK4 first rate (0, 26, −5/3).
- **Integrators.** Euler kh < 2. Forward-Euler energy factor (1 + h²). Symplectic area, modified energy and its |h| < 2 condition.
- **ML connections, checked against the cited sources.** Edge of stability, with its explanatory limit stated. Pascanu et al. Jacobian products. The BA = diag(0, 4) example. Engelken, Wolf and Abbott 2023 (PRR 5, 043044). Poole 2016 and Schoenholz 2017. Neural ODE. Pathak 2018 (PRL 120, 024102). All bibliographic volumes and pages are correct.
- **Labs show computed trajectories.** Centre, spiral, saddle, transient and Hopf use exact solutions. D10's time trace uses RK4. Lorenz uses RK4. Atlas, cobweb, pair, tent and energy are all computed live. Readouts match the numbers: ln 2 transient 1.520691; D24 0.382683 / 0.765367; D25 0.481834, 0.499172, e^(−4πa); D29 0.16; D30 three values at 3.83; D32 0.49126 / −0.693147 / exact zero / invalid-δ alert; D38 LRR and the 10-letter word; D42 1/3 and 1; D48 multipliers; D53 3761.581923.
- **Process language.** None in learner prose. The remaining "retained" and "preserved" are subject meanings. No empty headings. No duplicated bridge sentences found in the reread.
- **Practice.** The fifteen tasks change numbers and context, with hints and explained solutions. The practice programme output matches.

## Disposition

Not ready. Close findings 1, 2, 7, 8 and 9. Then rerun the D09 / D45 readout states and the affected screenshots at all three layouts. Rerun the practice-programme output check only if the code names in finding 16 change. Minor findings can be batched in the same correction pass.

## Closure (17 October 2026, same reviewer)

I checked the author's corrections table (`reading-flow-revision.md`) against the current source and against a fresh private build. The build was `dist-dynamical-review`, served on 127.0.0.1:5844 (port confirmed free first; afterwards the server was stopped, the port confirmed free, and the dist deleted). I used Edge through Playwright at 1280 px, 390 px and 768 px with 200% text.

**Checks**
- **Programmes:** 13/13 outputs match, and the embedded code is identical to `content-prepared/programmes/`.
- **Browser:** no page or console errors at any layout, and no page-level overflow.
- **Rendered text:** contains no `L(R(`, `R(L(` or `F(q, p)`.
- **Repeated sentences:** none in the desktop page text.
- **Link:** the ODE §10 anchor exists in the ODE lesson.

**Material findings: all closed.**
1. D09 now takes the limit from the phase line.
   - At a = 0 from x₀ = 0.2 it reads "limit is 0, reached only algebraically slowly. At t = 8 the computed state is 0.1562" (the value is 0.2/√1.64).
   - From x₀ = −1.5 it gives −0.2466.
   - At a = 0.25 it gives −0.5. The D14 fold case is correct.
2. D45 markers follow the Jacobian.
   - ρ = 0.5: the origin attracts.
   - ρ = 10: the origin is a saddle and C± attract.
   - ρ = 28: all three are saddles.
   - The threshold 24.7368 = σ(σ+β+3)/(σ−β−1) is correct, and the readouts agree with the markers.
7. Control rows now give one input per quantity.
   - D45 has only ρ and its own reset.
   - D24 has φ, time and reset; D32 has r, δ, update and reset.
   - Every reset names its own figure's state.
   - No prose describes a removed control. The remaining instructions (§4 "Edit either initial component", §7 "Edit the signed difference", §8 "Append or remove", "Move y") all match the controls still present.
8. The tent inverses read L⁻¹(R⁻¹(u)) in prose, in D37 (target → R⁻¹ → L⁻¹, as rendered) and in practice 10.
9. The §2 flow field is f(q, p).

**Minor findings 3–6 and 10–18: closed as described in the table.** Confirmed in source or rendering:
- **Theorem conditions:** finitely many equilibria; Lanford 1982 cited; the diffeomorphism condition; Gram–Schmidt (equivalently QR).
- **Programme description:** `max_step` explained.
- **Definitions and symbol reuse:**
  - The transitivity definition is now in U, V form.
  - The reuse of a is announced, and Lyapunov time 1/λ is defined correctly (the horizon equals (1/λ)·ln(ε/|δ₀|)).
  - The reuse of ε and of η as the learning rate is announced.
  - "Uniformly hyperbolic" is glossed.
- **Markers:** the neutral marker is used in D08 and D17 and explained in their key and readout.
- **Colour:** D27 completed legs keep their colours; D44 draws both projections in one colour.
- **Drawings:**
  - D55 now has cell grids, and D49 and D51 state h = 0.5.
  - D33 uses a relative axis.
  - Labels in D04, D36 and D41 no longer collide, and the D45 phone text is no longer clipped.
- **Layout:** paired panels (D23, D51) stack at 768 px with 200% text. Single drawings still scroll inside their region at that setting, as in the ODE reference. This is an accepted limit.
- **Programmes:** the process wording in the code is gone.

**New, minor (not blocking): D45 equilibrium labels collide at ρ = 10.**
- Location: `DynamicalSystemsNumericsDrawings.jsx:73`.
- Cause: the code places C+'s label to its left (anchor "end", x − 12) and C−'s label to its right. At ρ = 10 the points are only ±4.9 on a 50-unit span, so the labels meet as "C−C+" next to C+ (seen at desktop and phone).
- Suggested fix: swap the sides (C+ to the right, C− to the left).

**Carried over, minor:** the §10 sentence "at h = 0.5 the update reaches zero after one step" still assumes k = 2, which is stated only in D48's label. Add "(with k = 2)".

**Disposition:** accepted. The independent-review r2 findings are closed. The two minor items above can be fixed during integration without re-review.
