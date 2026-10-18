# Dynamical Systems Theory & Chaos — reading-flow revision (ledger revision 3)

Mode: improve (full), 17 October 2026, under the lesson-authoring skill as updated 10 October 2026. This record completes ledger revision 3, which had been opened for content on 9 October and never closed; per the ledger contract it is completed rather than replaced by a new revision. Stages 1–3 are done (research, content correction, implementation and author checks). Independent review (stage 4) and integration (stage 6) are not done.

## Starting point

- Published lesson: the September revision-2 page (`DynamicalSystemsLabs.jsx`, inline `dynamical-systems-examples.js`), card-style labs, 11 sections. Rollback copies with SHA-256 sums: `original/published-before-r2/` (git-ignored by `.gitignore` line 70, local only; the same files are also in git history).
- Prepared packet: `manuscript-r1.md`, `visual-specifications-r1.md` (56 drawing contracts, 11 staged investigations), 13 programme/output pairs under `content-prepared/programmes/`. Its author self-reading is `content-author-reading-r1.md`; no independent content review had happened.

The packet was strong: complete explanations, correct qualifications (local vs global, finite vs asymptotic), whole programmes and fifteen solved tasks. It was consumed as the content base and corrected as below. It was not rewritten for its own sake.

## Deep-dive research and coverage map

The topic was absent from `docs/teaching/deep-research-registry.json`, so the full pass applied.

Canonical treatments checked against the packet: Strogatz, *Nonlinear Dynamics and Chaos* (2nd ed., 2015), chs. 2–3, 5–8, 9–10; Hirsch, Smale and Devaney, *Differential Equations, Dynamical Systems, and an Introduction to Chaos* (3rd ed., 2013), chs. 8–11, 14–15. Original papers: Lorenz (1963); Feigenbaum (1978); Li and Yorke (1975); Banks et al. (1992); Benettin et al. (1980); Tucker (2002); Hammel, Yorke and Grebogi (1987). ML connections, each cited with venue and year in the lesson: Cohen et al. (ICLR 2021, arXiv:2103.00065), Pascanu, Mikolov and Bengio (ICML 2013, arXiv:1211.5063), Poole et al. (NeurIPS 2016, arXiv:1606.05340), Schoenholz et al. (ICLR 2017, arXiv:1611.01232), Engelken, Wolf and Abbott (Phys. Rev. Research 5, 2023), Chen et al. (NeurIPS 2018, arXiv:1806.07366), Pathak et al. (PRL 120, 2018). SciPy `expm`/`solve_ivp` API claims re-checked against current documentation wording; outputs re-executed (see checks).

### Present and correct (kept)
State and clock; flow vs map; Euler as a new discrete system; local existence and finite-time blow-up; ε–δ stability vs attraction vs exponential stability; linearization as disturbance→rate; strict spectral tests and inconclusive boundaries; phase lines, basins, Lyapunov functions and LaSalle; pitchfork, saddle-node, hysteresis (quasistatic, with caveat); phase portraits, nullclines, centre/spiral/saddle; nonnormal transient growth; Hopf normal form, orbital vs phase convergence, Poincaré section and radial multiplier e^(−4πa); trapping annulus and Poincaré–Bendixson; logistic map, cobweb, two-cycle multiplier, period doubling, windows, finite atlas; tangent products, Lyapunov exponent, critical zero derivative, positive-rate fixed orbit, renormalization, forecast horizon; tent map, itinerary intervals, mixing, dense periodic points, conjugacy to logistic-4, invariant density, ergodic qualification, finite-grid orbit; Lorenz equilibria, divergence, projections; vector RK4; adaptive solver clocks; Euler instability; symplectic Euler, area, modified energy, h = 2 degeneracy; gradient descent as Euler; ordered Jacobian products; rollout error feedback; fifteen practice tasks.

### Missing or under-developed (added)
- Hyperbolicity and Hartman–Grobman: what linearization preserves (topology, not rates); centre manifolds named as the next tool (§2 Deeper).
- Feigenbaum's constant with computed superstable parameters and gap ratios, and Li–Yorke (period three) (§6 Deeper).
- Why period-three windows matter structurally (Li–Yorke), and the window's exact opening 1 + √8.
- Reusing λ deliberately: Lyapunov exponents generalize eigenvalue real parts / ln|μ| (§7). This also resolves an apparent symbol reuse.
- Benettin's QR re-orthonormalization for exponent spectra (§7); logarithmic payoff of better initial measurements (13.8 updates per factor 1000 at λ = 0.5).
- Devaney's definition and the Banks et al. result that transitivity + dense periodic points imply sensitivity (§8 Deeper).
- Lorenz largest exponent ≈ 0.906 and the full spectrum (0.906, 0, −14.57), and Tucker's computer-assisted proof (§9 Deeper).
- Shadowing: why finite-time statistics of numerical chaotic orbits can be meaningful (§9 Deeper).
- Why chaos needs three dimensions for autonomous flows (planar limit-set alternatives), connecting §5 to §9.
- ML practice (§11): edge of stability (sharpness ≈ 2/η) as the direct consequence of the 1 − ηk multiplier, with its explanatory limit stated; exploding/vanishing gradients as Jacobian products; Lyapunov spectra of RNNs; order-to-chaos transition and trainable depth; neural ODEs; reservoir-computing forecasts judged in Lyapunov times and long-run statistics; practice 12 now asks for horizons in Lyapunov times.

### Deliberately excluded (with destination)
Center-manifold reduction and normal-form computation; homoclinic/heteroclinic bifurcations, Smale horseshoe and symbolic dynamics beyond the tent itinerary; fractal and information dimensions; Kolmogorov–Sinai entropy; Koopman operator methods; delay embedding (Takens) and chaos inference from data; KAM theory. These need more analysis than the lesson's prerequisites and are signposted in Further learning (Strogatz, HSD, Menon). Stochastic forcing belongs to the next topic (Itô calculus).

### Misconceptions taught against
Irregular means chaotic; negative eigenvalues mean immediate shrinkage; magnitude-one multiplier means unstable; far-apart endings mean chaos (basin boundaries); negative divergence proves a strange attractor; solver tolerance bounds forecast error; invariant distribution describes every orbit; positive finite exponent means chaos; a projected crossing violates uniqueness; modified energy conservation means energy conservation; the tent itinerary word is applied in reading order; orbital attraction means phase locking.

## Content corrections to the prepared manuscript

1. **Symbol collisions.** δ meant both the ε–δ starting radius and a linear disturbance in §2, and a displacement in the §6 r = 3 analysis. Linear disturbances are now η throughout §2 and §6 (D07 already used η); δ stays for the stability radius and for finite differences between two actual starts (§7). The conjugacy coordinate h(y) collided with the step size h of §§1, 9, 10; it is now ψ(y) in prose, drawings, practice 10/14 and Further learning. r changes meaning from radius (§5) to logistic growth (§6); §6 now states the change. λ's reuse for Lyapunov exponents is now explained as a generalization (above).
2. **Process language removed from learner text:** "preserved/retained/original programme", "the dedicated … lesson", "course identity was checked … not watched", execution-environment bookkeeping, "introduced only after h has been explained", and test-code "fixture" wording in practice.
3. **Environment statement** now matches this revision's re-execution (Python 3.12, NumPy 2.4, SciPy 1.16) instead of older version strings.
4. **Programme interpretation added** for `dynamics_exponent.py` (2.5 → ln 0.5, 3.2 → ln(0.16)/2), so printed numbers are explained rather than left bare.
5. **D33/D34 made static drawings.** The packet gave the critical-state and fixed-reference cases their own editors; each asks one fixed question about one exceptional state, so editors would be controls the question does not need (skill: minimal controls). Values are computed live in the drawing.
6. **D34 horizon 22 instead of 30.** From 0.750001 at r = 4 the floating-point partner reaches exactly 1.0 near update 24 and then sits at 0 — a binary64 artefact unrelated to the lesson's point. The drawing now stops before it.
7. **L3 clock 0–6 instead of 0–4π.** The transient is over by t ≈ 6 and the drawings show [0, 6]; with T = 4π the default cursor sat off the plotted window.
8. **D44 prose pointer.** At ρ = 28 from (1, 1, 1) the RK4 path spirals around one wing until t ≈ 13.55 (first switch at index 2,710), so the specified default index 2,400 shows no switching. The prose now tells the reader to move past index 2,710. The default was kept.
9. D27 and D29's later regime extensions (r = 1, 2.5, 3 and 3.5–4) were not built; D30's atlas jump buttons and D32's r choice cover those regimes without adding parameter controls to the fixed-point lab.

## Implementation (production paths)

- Lesson body: `src/learn/data/topics/dynamical-systems-theory-chaos.jsx` (sections 1–6) and `src/learn/components/lesson-labs/DynamicalSystemsLaterSections.jsx` (7–11, practice, endings). Stable ID, URL and the eleven section anchors (`1-choose-a-state-and-a-clock` … `11-transfer-the-reasoning-and-practise`) are unchanged.
- Drawings: `DynamicalSystemsStateDrawings.jsx` (D01–D08), `…LandscapeDrawings.jsx` (D09–D15, L1), `…PlaneDrawings.jsx` (D16–D26, L2–L4), `…MapDrawings.jsx` (D27–D35, L5–L7), `…TentDrawings.jsx` (D36–D43, L8), `…NumericsDrawings.jsx` (D44–D56, L9–L11); registry and helpers `…ReadingFlow.jsx`; primitives `…ReadingPrimitives.jsx`; CSS `dynamical-systems-reading.css`.
- Models: existing `src/learn/data/dynamical-systems-models.js` (unchanged, reused) plus `src/learn/data/dynamical-systems-reading-models.js` (Hopf radius, transient split, two-cycle, tent words, RK4 probe fixture). Programmes: `src/learn/data/dynamical-systems-reading-examples.js`, generated byte-for-byte by `build-reading-examples-r2.py` from `content-prepared/programmes/`.
- Shared files: none edited. Uses `lesson-flow.css` and `LessonFlow.jsx` (`FlowLab`, `FlowControls`, `FlowSlider`, `FlowChoice`, `FlowReadout`) by import only.
- The superseded `DynamicalSystemsLabs.jsx`, `dynamical-systems-labs.css` and `dynamical-systems-examples.js` are no longer imported by anything; they were left in place (not deleted) for the coordinator to decide.

### Visual decisions
Every one of the 56 contracts is a real drawing (axes, curves, vectors, intervals, matrices as actions, tables only for the RK4 probe values). Colour roles per the packet's grammar, consistent across the lesson: amber first coordinate/reference, blue second coordinate/comparison, violet derived radius/tangent, coral forward-Euler/correction, pale dashed exact reference; markers filled = attracting, open = repelling, half = attracting from one side only, neutral (dashed ring with a centre dot) = a centre or a case the linear test cannot decide, saddle (ringed cross) = some directions attract and at least one repels (neutral and saddle were added in the review corrections below; keys draw the same marker glyphs). Each investigation family (`createFamily`) shares state only across its own figures and has a scoped reset; the lesson resets all families on mount. Additional drawing beyond the packet: a magnified tip panel in D07 (the 0.01 remainder was invisible at the specified scale).

## Failure-mode check (SKILL.md 1–15)

1 figures precede their walkthrough throughout; no card frames. 2 η/ψ/r/λ fixes above; controls appear only at the figure whose ideas are taught. 3 foundational objects drawn: state (D01), rate vs increment (D02), phase line (D09), phase plane and nullclines (D16–17), cobweb (D27), itinerary intervals (D36–39), RK4 probes (D46). 4 labs trimmed (D33/D34 static; no regime extensions). 5 necessary conditions retained (C¹, hyperbolicity, compactness, almost-everywhere, |h| < 2). 6 colour roles stable; the one deliberate change (oscillator rotation direction §10) is explained locally. 7 cautions stated once per mechanism. 8 every claim below has an artifact. 9 see browser checks; 768 px/200% internal scroll recorded honestly. 10 no frozen receipts touched; evidence written to new `runtime-author-r2/`. 11 changed sections reread; no duplicated bridges found. 12 process language removed (grep for preserved/retained/fixture/author/browser checked; remaining uses are subject meaning). 13 numbers recomputed (below). 14 every browser run used a fresh build on 127.0.0.1:5834 with the port confirmed free; final run after the last edit. 15 no sentence-box figures; matrices shown as vector actions.

## Checks actually run (17 October 2026)

- All 13 programmes re-executed with Python 3.12.8, NumPy 2.4.4, SciPy 1.16.2 (system Python; `scratch/lesson-tools` is absent): every stdout matches the recorded output except a missing trailing newline in the stored files.
- New prose numbers computed by `check-deep-dive-numbers-r2.py` (output `deep-dive-numbers-r2.stdout.txt`): superstable parameters 2, 3.2360680, 3.4985617, 3.5546409, 3.5666674, 3.5692435; gap ratios 4.7089, 4.6808, 4.6630, 4.6684; window opening 3.828427; Lorenz largest exponent 0.9082 (h = 0.005) and 0.9055 (h = 0.0025) over 2,000 time units; equilibria ±8.485281, z = 27; divergence −13.666667. Hand-checked: r = 3 two-step expansion η − 18η³ − 27η⁴; ln(3/8) = −0.980829; sin²(0.2π) = 0.345492, sin²(0.1π) = 0.095492; ln(1000)/0.5 = 13.8; LRR interval [1/4, 3/8] and point 2/7; first Lorenz wing switch t = 13.55.
- Production build into `dist-dynamical-systems`: succeeded on every iteration (final build after the last edit).
- Browser (`browser-check-r2.cjs`, Edge via Playwright, 1280 px, 390 px, 768 px with 200% root text): final run 42/42 — all 56 drawings visible at each layout, no page-level horizontal overflow, no page or console errors, section anchors present, and live-value checks for D09/D10 sharing, invalid-draft alert and reset, D14 fold, D18 saddle horizon, D20 exact ln 2 (1.520691; start (1, 0) → (0.5, 0)), D24 limit 0.382683, D25 returns/multiplier and a ≤ 0 case, D27 update 3, D29 multiplier 0.16, D30 r = 3.83 period three, D32 exponents 0.49126 (x₀ = 0.2) and −0.693147 and invalid δ, D38 LR and LRR, D40 commuting paths, D42 presets, D45 equilibria at ρ = 10, D48 h = 1.5 growth, D53 endpoint energies at h = 0.5 and 0.1, and keyboard operation of the D16 time slider. Results: `runtime-author-r2/browser-results.json`.
- Internal horizontal scroll: none at 1280 px; at 390 px only the D46 probe table; at 768 px/200% text every drawing except D55 scrolls inside its own labelled, keyboard-focusable region, because drawings keep reader-size labels by holding a 20rem minimum width. This matches the module's accepted ODE and Entropy lessons; it is a known limit, not a pass.
- Screenshots: about 180 captured per run; I opened and inspected 44 across the iterations: desktop D01–D03, D06–D12, D14–D16, D19–D21, D24–D32, D34, D35, D37, D38, D42–D44, D46–D48, D52–D54 and D56 (several in changed states), phone D09/D16/D38/D46 and 768/200% D25. Not opened by me: D04, D05, D13, D17, D18, D22, D23, D33, D36, D39, D40, D41, D45, D49, D50, D51, D55 (their values are covered by the live checks or computed from exact formulas, but their painted layout is unreviewed). Defects found by looking and fixed: clipped D01 label; invisible D07 remainder (new zoom panel); flattened D09/D10/D14 curves (tightened ranges); D21, D25, D26, D31, D35, D38, D42, D53, D54 label collisions; D30 tick collision; float residue (−2.45 × 10⁻¹⁶) in centre readouts; D34 arithmetic artefact; D55 desktop overflow; phone labels ~11 px (raised to ~13 px). Representative final images are in `runtime-author-r2/`.
- Not done: independent review; screen-reader pass; reduced-motion (no animation exists); lazy-load failure/retry; normal-reader integration; `npm run check:*` (coordinator owns these).

## Corrections after independent review r2 (17 October 2026)

[independent-review-r2.md](independent-review-r2.md) found 5 material and 13 minor issues. The original author began the corrections and was stopped when the session ended; a replacement author audited the on-disk edits against each finding, completed the rest and reran the checks. Disposition:

| # | Finding | Resolution |
| --- | --- | --- |
| 1 | D09 reported the t = 8 state as the limit at a = 0 | `destination()` now takes the limit from the phase line. At a = 0 from x₀ = −1.5 the readout says "its limit is 0, reached only algebraically slowly. At t = 8 the computed state is −0.2466" (= −1.5/√37). The same rule serves the fold lab. |
| 2 | D45 drew every Lorenz equilibrium as repelling | Markers come from the Jacobian per ρ: origin filled for ρ < 1, saddle for ρ > 1; C± filled below ρ ≈ 24.7368 (Routh–Hurwitz), saddles above. The readout states the same. Checked at ρ = 0.5, 10, 28. |
| 3 | Planar limit sets lacked finitely many equilibria | Added. |
| 4 | Feigenbaum universality overstated | Now "a broad class … explained by renormalization"; Lanford's computer-assisted proof cited. |
| 5 | Hartman–Grobman for maps lacked the diffeomorphism condition | Added (invertible Jacobian, no multiplier on the unit circle). |
| 6 | Benettin method, `max_step`, transitivity wording | Gram–Schmidt (equivalently QR); `max_step=0.01` explained as a separate solver choice; transitivity wording tightened. |
| 7 | Excess and inert lab controls | D45 has only ρ and its own reset. One input per quantity throughout (no slider + typed-box pairs). D24 has φ, time and reset; D32 has r, δ and update (x₀ fixed at 0.2). Every reset names its own figure's state. |
| 8 | Tent inverse branches written two ways | L⁻¹(R⁻¹(u)) everywhere: prose, D37, practice 10 hint and solution, `cylinder` description. |
| 9 | F named the flow field in §2 | Renamed f(q, p). |
| 10 | Symbols used before taught or silently reused | "use a = 1" introduces the radius rule's parameter; Lyapunov time 1/λ defined in §7; η's reuse as learning rate and ε's reuse as tolerance announced; "uniformly hyperbolic" glossed. |
| 11 | Half marker misused for a centre and for "inconclusive" | New neutral marker (D08 boundary marks, D17 centre), explained in D08's key and D17's readout. Keys now draw the actual marker glyphs (fixing D45's key, which showed a plain ring for the ringed-cross saddle). |
| 12 | Colour drift in D27, D44, D42 | D27 completed legs keep evaluate = amber, feed back = blue; D44 draws both projections in the first-object colour with the shared white point; D42's bar is labelled "probability". |
| 13 | D32 at x₀ = 0.5 hid the critical term | Resolved by construction: D32 no longer edits x₀, so the burn-in cannot silently discard a critical derivative; D33 and practice 8 teach that case. |
| 14 | Matrices only as nested lists; h unstated on D49/D51 | D55 has a 2 × 2 cell grid for each of A and B, with the entry that moves the vector shaded; D49 and D51 state h = 0.5 on the drawing. |
| 15 | No link back to the ODE lesson | §10 links ODE §10 for local versus global error. |
| 16 | Process vocabulary in programmes | "retained DOP853 outputs" and `fixture` renamed; Lorenz coordinates are x, y, z. All 13 programmes rerun; outputs unchanged and embedded copies match. |
| 17 | Label collisions | D04, D23, D33 (relative axis), D41, D45 at 390 px, D49, D38 itinerary, equal-scale corner ticks, caret notation and "1 updates" fixed by the first author. Fixed in this pass: D36 interval rows respaced (tick labels ran into the next row); D10 "downhill" label clipped at x₀ = ±1.5 (now anchored inward); "12.566" clipped on phone in D16, D18, D22 and D24 (right margin, as D23). |
| 18 | 768 px / 200% internal scroll; paired panels | D23 and D51 stack vertically. `.dyn-pair` now wraps by a font-relative minimum (20rem), so D06, D07, D08, D28, D36, D42, D44 and D52 stack at 768 px with 200% text as well as on phone (checked in the browser). Single drawings still scroll internally at that setting, as in the ODE reference. |

Correction checks (all on a fresh `dist-dynamical-systems` build, port 5834 confirmed free before and after):

- Programmes: 13/13 stdout identical to the recorded outputs (Python 3.12.8, NumPy 2.4.4, SciPy 1.16.2), and the 13 embedded examples equal the prepared files.
- `browser-check-r2.cjs` (updated for the corrections): 46/46 at 1280 px, 390 px and 768 px with 200% text, including the D09 limit at a = 0 and 0.25, the D45 stability at ρ = 0.5, 10 and 28, D45 having no slider, and D09 having one input per quantity. Fresh text was confirmed rendered ("algebraically" in the D09 readout).
- Extra captures inspected: D09/D10 at a = 0 with x₀ = −1.5 and +1.5, D08, D17, D28, D36, D42, D44, D45 at all three layouts; desktop D04, D18, D23, D33, D39, D41, D49; phone D16, D38, D45. Pair stacking measured in the DOM at each layout.

Non-blocking items from the reviewer's closure, fixed before integration: D45's C+ and C− labels collided as "C−C+" at ρ = 10 (each label now sits on its own outer side); the §10 sentence now reads "with k = 2 and h = 0.5, kh = 1, so the update reaches zero after one step". Also fixed while checking: key marker glyphs stayed 18 px at 200% text and the ringed cross was nearly invisible; they now scale with the text. Rechecked on a fresh build: D45 at ρ = 10 and 28 at 1280 px, 390 px and 768 px with 200% text (inspected), the new sentence rendered at all three, and `browser-check-r2.cjs` 46/46.

## Open findings and limits

- Single drawings scroll inside their own region at 768 px with 200% text, as in the module's accepted ODE and Entropy lessons.
- Phone SVG labels render at roughly 13 px.
- D44's default index shows one wing only (prose points past 2,710).
- Unused legacy runtime files remain (`DynamicalSystemsLabs.jsx`, `dynamical-systems-labs.css`, `dynamical-systems-examples.js`; coordinator decision).
- Not run by the author: screen-reader pass, `npm run check:*` (coordinator owns these).

## Next action

Reviewer confirms closure of independent-review-r2 findings; then coordinator integration and registry entry.
