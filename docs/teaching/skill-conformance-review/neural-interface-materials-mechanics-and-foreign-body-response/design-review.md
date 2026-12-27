# Design review: Neural Interface Materials, Mechanics and Foreign-Body Response (row 37)

Reviewer: independent design reviewer, Neuro round 34 (27 December 2026). Reviewed `research.md` (stage 1) and
`pilots/` in this folder, against the nine checks of the neuro design brief, "Ownership, wave five" and the carried
rules.

## Verdict

**REQUIRED CHANGES: 8.** This is a careful, honest design.
- The material-free ratio P_cr/k_tip is a real teaching find.
- The fourth-root bending length is derived exactly.
- Every sourced figure carries its species, design and sample size, including Thelin's sections counted as samples
  and Sankar's single rat.
- The impedance experiment has a control that removes the stated cause (roughening off).
- There are no fabrication instructions, no device-safety claims and no clinical claims.

One line is not by construction as claimed (M3, required 1). The label sweep must move out of a practice task
(required 2). The rest are symbols, drawings and prerequisite links.

## Hand checks

**D1 is correct.**
- Carbon fibre 7 µm: J_s = π(7 µm)⁴/64 = 1.18 × 10⁻²² m⁴, so Y J_s = 2.76 × 10⁻¹¹ N m².
- Polyimide 15 × 100 µm: J_s = 2.81 × 10⁻²⁰ m⁴, so Y J_s = 7.03 × 10⁻¹¹ N m².
- So the ratio is 2.5-fold in Y J_s against 94-fold in modulus.

**D2 is correct.**
- For silicon with k_w = 1 kPa: ℓ_bend = (4 × 5.03 × 10⁻⁹ / 10³)^{1/4} = 2.12 mm.
- (179/2.5)^{1/4} = 2.91.
- Δ/δ_b depends on ℓ_s/ℓ_bend alone, by the scaling.

**D3 is correct.** π²Y J_s/(K_e ℓ_s)² ÷ 3Y J_s/ℓ_s³ = π²ℓ_s/(3K_e²).
- At ℓ_s = 2 mm this gives 13.4 mm (K_e 0.7) and 1.64 mm (K_e 2). So k_tip 0.1 N/m buckles at 1.34 mN, or 0.164 mN at
  K_e 2.
- The review's 5.88 is 0.7² × 12.

**M3 is stated beforehand as expected, but it is not exact by construction as written.**
- The target is the mean slip over the last 200 µm, which is signed. Near the tip the slip changes sign: the table
  gives tip slip +0.624 at ratio 1, −0.219 at 2, −0.048 at 4. So the target is not monotone in ℓ_s/ℓ_bend.
- The 200 µm window is also a different fraction of ℓ_bend from design to design.
- Arm (iv) therefore determines the target as a function, but its Spearman correlation need not be 1. The sentence
  "(iv) is exact by construction" is wrong for this target (required 1).
- The whole-shank mean slip in the table (.988, .849, .463, .250, .167) is monotone at the printed points.

**Brain modulus.** 10⁻⁶ GPa = 1 kPa, and 0.1–1.2 MPa is **100 to 1,200 times** that, not "100×".

## Required changes

1. **M3: fix the target or the claim.**
   - Use a target that ℓ_s/ℓ_bend determines monotonically. The recommended one is the mean slip over the whole
     shank. Show its monotonicity across 0.25–8 in the E1 output. Then (iv)'s Spearman of 1 is a check by
     construction and is printed as such.
   - The alternative is to keep the tip-zone target, drop "exact by construction" and print (iv)'s Spearman as a
     result.
   - Either way, (iii) k_tip's closeness is stated as "differs only through k_w ℓ_s". Its success line stays.

2. **The leak label sweep belongs in the finals, not a practice task (question 4).**
   - The label (≥ 0.1 tip areas) bears on L1–L6, so its sensitivity is part of the result. Add label settings {0.05,
     0.2} to E2's settings, with every arm re-tuned.
   - Practice 5 then changes to a quantity not in the finals (for example label 0.3, or a noise level off the grid),
     so its answer stays unleaked.
   - The 50 % leak share stays swept in the settings, as designed.

3. **Brain modulus (question 2): two columns, no default.**
   - Every table and verdict that depends on Y_t is printed at both reported figures (≈ 1 kPa; 0.1 MPa, the low end of
     the rat range), with the source sentence for each.
   - Pilot A's single 1 kPa column becomes two columns.
   - Lab 1's brain-modulus control has no preselected value: it opens showing both lines.
   - The text says "100 to 1,200 times", not "100×".

4. **The bed constant (question 1): accepted as a [choice],** under these conditions:
   - It is called "the simplest bed that has a length scale" and its stop conditions are listed: no shear, no
     viscoelasticity, quasi-static.
   - c is swept over 1–3.
   - The page says that ℓ_bend moves only by 3^{1/4} = 1.32 across that sweep, so the conclusions are insensitive to
     c. Brain modulus is the factor that matters (required 3).
   - The untested quasi-static assumption is marked "not tested" (wave-five rule).

5. **Symbols (question 3; recorded in neuro-terms.md, round 34).**
   - (a) **CPE exponent n** is accepted. N6 already uses n for it, and row 36 takes it over unchanged, so there is no
     clash: the meaning is the same.
   - (b) **CPE coefficient Q_CPE**, always subscripted. Bare Q is N1's charge, which row 36 keeps.
   - (c) **Crack area S_cr** (tip areas), following row 36's S_geo. A is N3's.
   - (d) **R_s and R_ct** follow row 36 and N6.
   - (e) **Shank width and thickness** become **b_s** and **h_s**. w with a subscript is now the weight family (rounds
     28 and 31), and t is time.
   - (f) **Bed factor c** becomes **c_w**. Bare c is the criterion.
   - (g) **Slip.** The slip function becomes **ζ(x)**. Bare Δ is the change operator everywhere (ΔV_ab, Δt). ζ is
     used elsewhere only as N2's ζ_prep, so it is free bare.
   - (h) **Normalised position** is written x/ℓ_bend. ξ is N19's preferred direction.
   - (i) **Accepted:** Y, J_s (subscripted; bare J is Fisher information), Y J_s, k_tip, k_w, ℓ_s, D_s, ℓ_bend, δ_b,
     K_e, P_cr, R_en, R_cell, C_cell, R_sp, r_g, C_ins.
   - (j) If round 36 (the second reviewer's) rules differently on any interface element, row 37 follows round 36. The
     self-contained box with a "(planned)" link is fine until row 36's page exists.

6. **Drawings.**
   - (a) Add a drawing of **buckling and the support cases**: a shank under axial load, bowed, with the four K_e cases
     (clamped–clamped, clamped–pinned, pinned–pinned, clamped–free) and their effective lengths. Place it before the
     insertion-window plot.
   - (b) Drawing 1's motion arrows (2–25 µm, 1–3 µm) carry "as reported by Weltman et al." on the drawing. The species
     is not in what was read, so none is shown.
   - (c) The spectra drawing marks the 1 kHz crossing from the shipped program's values.

7. **Prerequisites for the derivations (wave-five rule).**
   - The fourth-order beam equation and its e^{±ξ}cos ξ solution need a link to *Ordinary Differential Equations &
     Linear Systems*.
   - The impedance algebra needs *Complex Numbers, Fourier & Laplace Transforms* or N6's Deeper section.
   - Use exact catalogue titles, with "(planned)" where no page exists.

8. **Device-safety and evidence wording.**
   - (a) Answer 3's "That is why soft probes are put in with shuttles or coatings" becomes "Soft probes are put in
     with shuttles or coatings, which, in the review's words, 'increase the acute damage during insertion'". The page
     states no reason of its own for practice.
   - (b) The insertion window is stated for the reported probe sizes and for rat cortex with the dura absent, as D3
     says. "Gentle and insertable" is never offered as a design target.
   - (c) Pilot B's calendar and never-failed arms score .50 by construction. They are printed as checks, not results.
   - (d) Barrese: answer 4 uses the abstract's numbers, with "Utah-type arrays, rhesus macaques" beside them.
   - (e) Sankar: "one rat" is stated at every use, and the share of electrodes that fell stays unprinted ([para]).
   - (f) Stiller's Tables 1 and 2 and Guljakow's medians are printed only after the page-image check, as planned.

## Rulings on the remaining questions

- **Question 5 (circuit-fitting arm): not added.** It knows the true circuit form, so it is closer to a limit than to
  a rival. It is costly, and row 36's note records that such fits can give narrow intervals that miss. Name it once
  under "where our description stops".
- **Budget:** 10 processor minutes, ask at 8. Accepted. The label settings (required 2) add about a minute.

## The nine checks, briefly

- **Correct and complete:**
  - Every catalogue item is placed: rigid vs flexible; stiffness, strain and micromotion; surface response;
    corrosion, delamination and encapsulation; longitudinal measurements.
  - The visual (cross-section and failure map) and the labs are there.
  - The practice trade-off matrix separates measured from assumed.
  - There are no fabrication instructions.
- **Order:** cane → what tissue does → stiffness → moving brain → insertion → months → engineer. Each section has a
  bridge and a need.
- **Overlap:** N4's timeline is linked, not redrawn. N6, N7, N13 and N15 are linked. Row 36's elements are used in a
  box. Packaging is forward.
- **Pictures and labs:** drawings 1–10 are given, plus required 6. Both labs play at once and each has a null case.
- **Evidence:**
  - Species, design and sample size are stated everywhere.
  - Refused documents are named nowhere, and the review's figures that cite them are not used.
  - The 404 paper may appear only as "not read by us".
- **Practice:** answers are not in the body. Lab 1's list must not reach Practice 1's design, as already noted.
  Required 2 fixes Practice 5.
- **Fit:** required 5.
- **Neuro evidence:**
  - Markers are present.
  - Rivals are not softened: the modulus rule, the area rule, the tip stiffness (which nearly wins, as the opening
    says), the calendar, the 1 kHz rule, never failed. The limit is never ranked.
  - Failed lines are carried to the opening, answer, table and Readiness.
  - The time step is the frequency-grid check.
- **One course:** recorded in neuro-terms.md, round 34.

## Optional suggestions

- Lab 2 could show the 1 kHz cancellation directly: one slider moving encapsulation and leak together until |Z| at
  1 kHz returns to its day-one value, while 10 Hz does not.
- The failure map could carry the share of each failure class from Barrese as small bars, with "Utah-type arrays,
  macaques" in the caption.
