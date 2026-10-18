# Category Theory: independent design review r1

Reviewer: independent design reviewer (did not author design r1). Date 17 October 2026. Scope: `design-r1.md`, `design-fixtures-r1.py` and its saved output, the published lesson (`src/learn/data/topics/category-theory-emerging-use-in-ml.jsx`, `CategoryTheoryLabs.jsx`, `category-theory-examples.js`), the catalogue blueprint, the prerequisite lessons (Sets/Logic, Matrix Calculus, Probability & Bayes, Topology/TDA) and the lessons that share material with this one (Abstract Algebra, Graph Transformers & Geometric DL, Backpropagation). I read files only and wrote nothing except this review. Scratch work is in the session scratchpad under `category-design-review/`.

## Evidence produced

- `python -B design-fixtures-r1.py` was rerun from a scratch copy. The output **matches the saved `design-fixtures-r1.stdout.txt` byte for byte** (diff empty, exit 0). I checked every number design-r1 states against it: 6/18/12 arrows, the 4×2 matrix composite, 2 paths per length, the s1 violation, 318 of 1,080, (−1,1,−1,5), (−1,2,0,8) vs (−4,1,0,6), the mediator counts, 4 of 9 pairs, 5/8, 7/10 · 49/100 · 21/50, the derivative 2 vs 0, the tangent and cotangent chain −1→−4→−192 and 2→96→384, the w(wx+b) values 14/8/52/8, the lens values 64/384, 256 adjunction pairs, 1,024 → 4, (5,2,−1,2), (2,0,0,0) vs (0,3,0,0), 0.841471/1.620907, and 2 old pairs → 4 new pairs with 2 reached. All are correct.
- **DisCoPy 1.2.2 probe**, run in a scratch venv outside the repository on Python 3.12.8 with `pip install discopy==1.2.2`. `deviceOf >> siteOf` has dom Sensor and cod Site. A `Functor(ob=…, ar=…, cod=python.Category())` gives `F(route)('s2') == 'South'`. For the interchange law, raw `==` is False and `normal_form()` equality is True. All four API claims are confirmed. Two further facts matter for scope (finding 10). First, `normal_form` raises `NotImplementedError` on a diagram that is not boundary-connected; `(f>>g)@(f>>g)` with scalar boxes was tested. Second, `symmetric.Diagram.normal_form` is the same function as `monoidal.Diagram.normal_form`.
- Extra checks I wrote for this review (`extra.py`):
  - With p = 1/3: copy (2/3,0,0,1/3), independent (4/9,2/9,2/9,1/9), disagreement 4/9.
  - The alternative practice-7 data in finding 2 give 5 compatible pairs, and (s0,t1) is not one of them.
  - The lens backward value at x=2, dz=2 is 384, the same as practice 10's answer.
  - For the L7 map, f∘f⁻¹∘f = f on all 16 S and f⁻¹∘f∘f⁻¹ = f⁻¹ on all 16 T.
  - Preimage ⊣ ∀_f holds on all 256 pairs, and ∀_f({a,c}) = {1,3}.
  - Convolution commutes with shift^k for k = 0..3, and the sum is shift-invariant (2 = 2).
  - With flip fixed, sort passes on 10 of 40 lists, exactly those with at most one distinct value.

## Material findings

**1. Practice 10's answer is printed by the new lens worked example (number leak).**
- *Evidence:* fixture I4 and the planned C17 drawing compose f = x² and g = y³ at x = 2 with dz = 2, giving backward value 384. Practice 10 (kept) asks for exactly that cotangent pass on the same functions, point and cotangent, and its answer is 2→96→384. The design's leak check covers C16 only. Separately, L6 says "a second preset x² then y³ is static in C16" and gives no values. If those are x=2, v=−1, w=2, that drawing leaks practice 10 as well.
- *Fix:* give the lens worked example its own values, e.g. the lab's x+1 then y² at x = 1, or f = x² and g = y³ at x = 1, dz = 1, which gives backward 6. Fix the C16 static preset at values that differ from practice 10. Add both to the fixtures.

**2. The changed practice 7 breaks its own second question and is the worked pullback mirrored.**
- *Evidence:* the current prompt also asks "Can a job choosing s0 and t1 factor through them?", and its solution says the sites differ. With the new data (s0 at N, s1 and s2 at S; t0 and t1 at N, t2 at S), s0 and t1 are both at N, so the pair *is* compatible and the reasoned solution becomes false. The new data are also C12's data with sensors and technicians swapped. That gives the same 2×1 + 1×2 structure and the same count of 4, so a learner can copy the pattern.
- *Fix:* use s0 at N, s1 and s2 at S, and t0 at N, t1 and t2 at S. This gives 5 pairs: (s0,t0), (s1,t1), (s1,t2), (s2,t1), (s2,t2). The s0/t1 question keeps its answer (verified). Add this data to fixture M.

**3. Moving practice 9 to p = 3/10 does not avoid the leak.**
- *Evidence:* L5's slider runs over 0–100 % in 1 % steps (`CategoryTheoryLabs.jsx` `Range` default `step = 1`), so 30 % is reachable and the lab shows the practice answer. The design itself says p = 1/4 was reachable. 3/10 is just as reachable.
- *Fix:* make the practice value unreachable or restructure the task. For example, set the slider step to 5 % and ask for p = 1/3 in exact fractions (2/3,0,0,1/3; 4/9,2/9,2/9,1/9; disagreement 4/9, all verified), plus the general disagreement 2p(1−p). Or combine copying with the keep-3/4 channel from §7.

**4. R4: the proposed renames create new clashes.**
- *Evidence:*
  - **K** is already the simplicial complex in this lesson's §3 ("H_k(K)", "inclusion K→L"), and the Topology prerequisite uses K, K₀, K₁ and Kₐ throughout.
  - Practice 5 names the constant functor **K**.
  - Renaming the channel P→K therefore puts three meanings on one letter.
  - In §8 the cotangent is **w** while the worked example's parameter is also **w** (prediction w(wx+b), dL/dw). This clash is inherited, and the design keeps it and names L6's control "w".
  - Matrix Calculus, the prerequisite, names the output cotangent **q** (Jᵀq).
  - **T** means the Option monad (§6 deeper, "Write T=Option"), the tangent map (§8) and the target subset (§9).
- *Fix:*
  - Name the channels κ(y|x) and λ, or keep P and Q and write the product object as A×B or Π. Rename practice 5's functor Const_ℕ.
  - Name the cotangent q, as in Matrix Calculus, and link it there.
  - Drop T=Option and write Option. Keep T for the tangent map and T for the target subset, and say once that they differ.
  - Lowercase h_A for the hom functor also collides with the arrow h. Prefer Hom(−,A).

**5. Groups and actions are used in §4 but never taught: a missing bridge in the concept map.**
- *Evidence:* in the catalogue's math-module order, Abstract Algebra comes *after* this lesson (navigation index ~29,488 vs ~21,622), and the design itself calls it "later in the catalogue". The recorded prerequisites include no group theory. The §4 "Symmetry is naturality" plan relies on a group G, its one-object category BG, a G-set as a functor BG→Set, and the cyclic shift as "the group generator". The concept map has no step that teaches any of these. §2 already contains the bridge (the table row "A monoid as a category"), but none of C02–C05 draws it.
- *Fix:* before C10, add a short teaching step:
  1. A group is a monoid whose arrows all have inverses. Draw the one-object category with its loops (the shifts r⁰…r³), either as part of C10 or as a small drawing in §2.
  2. A functor BG→Set picks one set (the length-4 signals) and sends each loop to a bijection. That is an action.
  3. Naturality needs checking only on the generator r, because the functor laws carry it to r², r³ and r⁰ (verified for k = 0..3).

  R1 itself is answered under "Answers" below.

**6. Equivalence of categories in §2 uses natural isomorphism two sections before naturality is taught (failure mode 2).**
- *Evidence:* the §2 "Deeper" paragraph says "composites are naturally isomorphic to the respective identity translations", and the design keeps it in §2. Natural transformations arrive in §4. The paragraph also never names isomorphism of categories, which is the contrast the claim needs: equal to the identity versus naturally isomorphic to it.
- *Fix:* move the equivalence paragraph to the end of §4, after natural isomorphism (reversal) has been taught. State there that an isomorphism of categories requires G∘F = id and F∘G = id, while an equivalence requires only natural isomorphisms G∘F ≅ id and F∘G ≅ id. Keep monic/epic in §2.

**7. L6's cotangent control appears before the cotangent is taught, and the lab's question does not need it (failure modes 2 and 4).**
- *Evidence:* the §5 order is "C16 lanes, L6, reverse sensitivities". L6's question is "Where must g′ be evaluated?", and its controls are x and the output cotangent w. Cotangents are introduced only in the next subsection. The current lab has the same flaw.
- *Fix:* give L6 a single control, x, to answer its question. Either draw the cotangent lane as a static part of C16 after the reverse-sensitivity prose, or place a second small lab, controlled by the cotangent, after that prose.

**8. Colour and shape meanings conflict across connected drawings (failure mode 6).**
- *Evidence:*
  - In C08, cyan dashed is assigned both to "the comparison route" and to "the second translation G". The amber route η_A then G(f) contains G(f), so that arrow would be both amber and cyan.
  - C14 draws Option as a wire *splitting* into a None bypass and a Some path, which is an either/or choice. C15 draws a copy node as a wire splitting into two, which means both. Once §6 has taught string diagrams, a splitting wire means copying, so C14 would teach the opposite meaning with the same mark.
  - C06's functor arrows are dashed, but in the module vocabulary dashed means a comparison operand. Dotted is the auxiliary mark.
- *Fix:*
  - Colour encodes *route* only: amber solid for component-first, cyan dashed for translate-first. Distinguish F and G by labelled rows or regions and by position. Keep the same route-to-colour mapping in C08, L3 and C10. State it once: "translate then convert" is cyan dashed, "convert then translate" is amber. That is "shift then convolve" versus "convolve then shift" in C10.
  - Draw C14 as one Option(B)-typed wire through a Kleisli box. Or, if the branches are kept, draw them with a distinct switch glyph labelled "one of", with only the taken branch lit, and say it is a flowchart, not a string diagram.
  - Draw the functor mapping arrows in C06 dotted.

## Minor findings

**9. R2: the lens scope is correct; tighten the attribution.**
- *Correct as planned:* fixture I4's composition law `put_{g∘f}(x, dz) = put_f(x, put_g(f(x), dz))` is exactly the composition in Cruttwell et al. 2022 (ESOP) of the lenses produced by their reverse-derivative functor R: C → Lens(C).
- *Tightening:*
  - Attribute reverse derivative categories to Cockett et al. 2020 (CSL).
  - Say "reads the forward value f(x)", which an implementation saves or recomputes, rather than implying the mathematics stores anything.
  - Parameters enter through their Para construction. Name it, don't teach it.
  - Connect fan-out to the w(wx+b) example: the reverse derivative of copying is addition, which is why the two uses of the parameter sum.
  - Say the framework specifies what reverse mode computes, not how efficient a tape is.
  - Fong–Spivak–Tuyéras's learners are related to lenses but are not literally these lenses (Fong & Johnson 2019 make the connection). Keep the two papers distinct.

**10. Scope the DisCoPy claim.**
- *Evidence:* `normal_form` decides equality only for boundary-connected diagrams (`NotImplementedError` otherwise, verified). In `discopy.symmetric` it is the planar monoidal normal form and does not apply symmetry rewrites.
- *Fix:*
  - Phrase the claim as "equality up to the interchange law, for connected diagrams like this one", not "modulo the axioms".
  - State that DisCoPy draws diagrams top to bottom while the lesson draws them left to right, and that `>>` is diagrammatic order, the reverse of ∘.

**11. R1 detail.**
- *Correct as planned:* the direction and scope are right. Natural transformations between covariant functors BG→Set are exactly the equivariant maps for the corresponding left actions, and the square η(g·x) = g·η(x) is C08 with F(A) = F(B) = X.
- *Additions:*
  1. Exactness relies on *circular* padding. Zero padding, stride and pooling break exact translation equivariance; Abstract Algebra makes the same caution for resampling.
  2. The fixture computes cross-correlation, the deep-learning "convolution". Say so once.
  3. Show that input and output actions may differ. Invariance is naturality into the trivial action. The sum works as an example (2 = 2, verified), and it pairs with practice 5's length map into a constant functor.
  4. Give a dictionary to the later lesson's notation F(P_g x) = Q_g F(x), since this lesson's F is a functor.
  5. "Riehl Ex. 1.6.9-type" looks wrong. Riehl §1.6 is the diagram-chase section; G-objects as functors from BG and equivariant maps as natural transformations appear in §1.3–1.4. Verify the exact example number against the PDF before citing it.
  6. Link onward owners: Abstract Algebra `#representations` and Graph Transformers & Geometric DL §7 "Build an equivariant coordinate update". This lesson owns only the "naturality" reading.

**12. The triangle identities are vacuous in a preorder.** Every parallel pair of arrows is equal there, so "checking" them teaches nothing, and no fixture computes them. Teach their content instead: f(f⁻¹(f(S))) = f(S) and f⁻¹(f(f⁻¹(T))) = f⁻¹(T). Both hold on all 16 cases for the L7 map (verified). Add them to the fixtures.

**13. Wording for Σ/Δ/Π.**
- *Evidence:* "Δ (pullback of instances along a schema map)" collides with *pullback* as just taught in §5. The capstone merge is a morphism of instances of one schema, not a Σ/Δ/Π migration along a schema map.
- *Fix:*
  - Write Δ_F as precomposition (restriction) along F. Say the capstone does not change the schema.
  - Add the bridge from §9: image ⊣ preimage ⊣ ∀_f is the subset-level shadow of Σ ⊣ Δ ⊣ Π. Preimage ⊣ ∀_f holds on all 256 pairs, and ∀_f({a,c}) = {1,3} (verified).

**14. R5: the labs.**
- Seven labs are sufficient. L1, L4, L5 and L7 answer their questions with their controls.
- L2 has three interactions (row click, site select, a "repair" button). Drop repair, because setting the stored site is the repair.
- Fixing L3 at flip is acceptable. Sort then passes exactly on the 10 of 40 lists with at most one distinct value (verified), a clean contrast with reverse and length. Show the all-maps count (318 of 1,080) and "order-preserving maps pass" in the prose next to the lab, since a fixed order-reversing map never shows them.
- See finding 7 for L6.

**15. C02 at phone width.** Eighteen arrows on six nodes will crowd at 390 px. Draw the 7 covering arrows solid and the 5 composites faint, and state the 6 identities in a legend. This keeps "all arrows" visible without loops.

**16. Fixture G's interchange check is tautological.** It compares `compose(hh,ff)[a]` with `hh[ff[a]]`, which is the definition of `compose`. Replace it with an evaluation of (h×k)∘(f×g) on actual pairs, compared with (h∘f)×(k∘g).

**17. Practice 11 repeats the §9 unit example.** Both use S = {a} with "adds b". Change one of them, e.g. practice 11 with S = {b,c}: f(S) = {0,1}, and the round trip adds a.

**18. The dated "used for today" section.**
- The honesty is good. Avoid absolutes:
  - Write "mainstream frameworks do not use categorical vocabulary in their APIs, although JAX's composable `jvp`/`vjp` correspond to the tangent and lens views".
  - Write "these papers do not claim an advantage over standard implementations". Cruttwell et al. report small sanity experiments.
- Optional citations: Cho & Jacobs 2019 beside Fritz. Fritz's definition of a deterministic morphism (copy is natural for it) is the precise name for §7's "copying is not natural for arbitrary stochastic arrows", and it closes a loop back to §4.

**19. String diagrams change the drawing convention (R3).** Earlier drawings draw objects as nodes and arrows as edges; string diagrams draw objects as wires and arrows as boxes. This dual convention needs one explicit local sentence (failure mode 6). Show one composite in both notations in C13.

## Answers to R1–R5

- **R1:** correct in direction and scope (finding 11). The material gap is that groups and actions are untaught (finding 5).
- **R2:** within source. Tighten the attribution and the wording about saving values (finding 9).
- **R3:** §6 is the right place. Every string-diagram figure (C13–C15, C17) comes after it, and the §4 square should stay conventional. Add the convention-switch sentence (finding 19) and keep C14 from using branching wires (finding 8).
- **R4:** yes, there are clashes: K with the simplicial complex and practice 5's functor, w with the parameter and with Matrix Calculus's q, and three meanings of T (finding 4). H reserved for homology is fine. P(A|B) in Bayes is a probability, not a channel. Renaming away from P is still wise, but not to K.
- **R5:** sufficient, with the L6 fix (finding 7) and the L2 trim. Fixing L3 at flip is acceptable (finding 14).

## Verified clean

- Category axioms and the identity laws.
- The functor laws, including the List proof, the constant functor and preservation of isomorphisms.
- The naturality equation G(f)∘η_A = η_B∘F(f) and its direction.
- The product universal property, its uniqueness up to unique isomorphism, terminal and initial objects, the tagged coproduct, the pullback as a set of compatible pairs, and limits as universal cones.
- The image ⊣ preimage direction, the unit and counit containments, and the left adjoint preserving unions but not intersections.
- The 1,024 → 4 Yoneda count.
- Kleisli associativity and the monad laws.
- FinStoch composition, the row convention, the failure of copy versus independence, and the Bayes round trip.
- The tangent map's functoriality and the Backprop-as-Functor hypotheses: step size, and invertibility of the loss derivative.
- The capstone, including its non-surjectivity.
- Every fixture number.
- DisCoPy 1.2.2 API behaviour.
- Prerequisite anchors exist: Sets/Logic §6–§8, Matrix Calculus §4–§5, Bayes §2, Topology §3, and Abstract Algebra `#orbits` and `#representations`.
- The new numbers in practice 13 and 14 do not appear elsewhere.
- Practice 8's new input 5 → 6/5 is not printed by the `option` programme, which uses −1, 0, 3.
- The design keeps a sound set of exclusions (2-categories, Kan extensions, ZX, DisCoCat).
- The design identifies the card framing and the process language in Sources ("not reviewed", "full-video viewing … not claimed").

No lesson source was changed and nothing was committed.

## Closure r2

Checked against `design-r2.md`, which overrides r1 wherever the two differ. I reran `python -B design-fixtures-r2.py` from a scratch copy. Its output matches the saved `design-fixtures-r2.stdout.txt` exactly (exit 0). Sections A–F match r1's output except the heading of the rewritten section G. Every r2 value agrees with the fixture output:
- N1 (1, 6), N1b (1→4→4) and the five N1c pairs.
- N2: 5 pairs, and (s0,t1) is incompatible.
- N3: 2/3, 4/9 and 2/9; 1/3 is not a 5 % slider value.
- N5, N9 (28 + 24 = 52), N12, N13, N14, N17, and G (59,049 pairs).

The DisCoPy claims are unchanged from r1, and the r1 probe still covers them.

**Disposition.** Findings 1–8 (material) and 9–19 (minor) are all resolved as recorded in design-r2.

**Leak search.** I searched both design files for each practice answer: 36, 6/10, the five pairs, 4/9, −192/96/384, {a,b,c}, (5,2,−1,2) and 0.841471. Outside the practice rows, these appear only in design-r1's superseded lens line (384), which r2 replaces with 6.

**New problems.** r2 adds no ordering, notation or scope problem. C02b and the group sentence come before §4. Equivalence now comes after natural isomorphism. The route colours match across C08, L3 and C10: η first is amber, translate first is cyan.

**Non-blocking notes**
- (a) L7's map agrees with practice 11's map on a, b and c. Choosing S = {b,c} in the lab shows the first half of practice 11's answer; the T half differs. Consider giving practice 11 a different map.
- (b) L3's "length" option is the finite evidence for practice 5. That is acceptable, because practice 5 asks for a proof.
- (c) `v` names both an arrow or probe (§10) and the input tangent (§8). The sections are separate, but say so once.
- (d) I did not independently open the Riehl Ex. 1.3.9 and 1.4.4(iv) citations. The author records checking them in the PDF.

**Verdict: design accepted for content writing.**
