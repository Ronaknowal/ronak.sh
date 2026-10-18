# Category Theory: design r2 (corrections to design r1)

Topic ID `category-theory-emerging-use-in-ml` · 17 October 2026 · status: awaiting closure of [independent-design-review-r1.md](independent-design-review-r1.md). **[design-r1.md](design-r1.md) remains the base; where the two differ, r2 wins.** New and changed values come from [design-fixtures-r2.py](design-fixtures-r2.py) ([saved output](design-fixtures-r2.stdout.txt)), sections G and N; sections A–M reproduce r1's output unchanged. No lesson source has changed.

## Material findings

| # | Finding | Resolution in r2 |
| --- | --- | --- |
| 1 | Lens worked example (x², y³ at x=2, dz=2 → 384) and an unspecified C16 preset leak practice 10 | **C17 / lens prose** use f=x², g=y³ at **x=1, dz=1**: forward 1, backward 6 (N1). **C16's static cotangent lane** uses the lab's own f=x+1, g=y² at **x=1, q=1**: forward points 1→2→4, cotangent 1→4→4 (N1b). Practice 10 keeps x=2, v=−1, q=2 (answer −1→−4→−192 and 2→96→384), now printed nowhere else. |
| 2 | New practice 7 data make (s0,t1) compatible and mirror C12 | Reviewer's data: s0 at N, s1, s2 at S; t0 at N, t1, t2 at S → **5 pairs** (s0,t0), (s1,t1), (s1,t2), (s2,t1), (s2,t2); (s0,t1) incompatible, so the second question and its solution stay true (N2). C12 keeps its 4-of-9 data. |
| 3 | p=3/10 reachable on the 1 % slider | **L5 slider moves in 5 % steps** (0–100 %). Practice 9 asks for **p = 1/3** in exact fractions: copy (2/3, 0, 0, 1/3), independent (4/9, 2/9, 2/9, 1/9), disagreement 4/9, plus the general disagreement 2p(1−p). 1/3 is not a slider value (N3). |
| 4 | Renames clash (K, w, T, h_A) | Final symbol table below: channels **κ, λ** (κ(y\|x)); constant functor in practice 5 **Const_ℕ**; output cotangent **q**, as Matrix Calculus writes Jᵀq, linked to its §5; **Option** written out (no T=Option); **T** = tangent map only; target subset in §9 is **U**; hom functor **Hom(−, A)**; reverse conditional in Bayes reversal **κ†** (read "κ dagger"), said once to depend on the prior. K stays the simplicial complex (Topology), H the homology functor. |
| 5 | Groups/actions untaught before §4's equivariance | New teaching step at the start of "Symmetry is naturality", before C10. (i) §2's monoid-as-category row is now **drawn** (new small drawing **C02b**: one object, loops r⁰, r¹, r², r³ for the four cyclic shifts, composite r³∘r² = r¹ labelled), and the sentence "a **group** is a monoid in which every arrow has an inverse; its one-object category is written BG" is added there. (ii) In §4: a functor BG→Set chooses one set (length-4 signals) and sends each loop to a bijection with r⁰ ↦ identity and composites preserved — that is exactly a **group action**. (iii) Naturality need only be checked on the generator r: the functor laws carry it to r², r³ and r⁰ (N5: true for k = 0..3; r⁴ = r⁰). Abstract Algebra `#orbits` is linked as optional further reading, not assumed. |
| 6 | Equivalence of categories in §2 uses natural isomorphism before §4 | Moved to the end of §4, after reversal is shown to be a natural isomorphism. Text there contrasts **isomorphism of categories** (G∘F = id and F∘G = id, literally) with **equivalence** (G∘F ≅ id and F∘G ≅ id, naturally). Monic/epic stays in §2. |
| 7 | L6 cotangent control before cotangents are taught | **L6 has one control, x**, and answers only "where must g′ be evaluated?": readout shows correct g′(f(x))·f′(x) and the wrong g′(x)·f′(x) (at x = −2…2: (−2, −4), (0, −2), (2, 0), (4, 2), (6, 4), N1c). The cotangent lane of C16 is drawn **static after** the reverse-sensitivity prose, with the N1b values. No cotangent control anywhere. |
| 8 | Colour/shape conflicts | **Colour encodes route only** in every square (C08, L3, C10): amber solid = "convert then translate" (η first; in C10 "shift then convolve" is cyan, "convolve then shift" amber — stated once in prose where C08 first appears, then reused unchanged). F and G are distinguished by labelled rows and position, never by hue. **C14** is drawn as one Option(B)-typed wire through a single Kleisli box, with the None/Some cases as a small labelled case table under the box — no branching wire, so a splitting wire keeps its §6–§7 meaning of copying. **C06** functor mapping arrows are **dotted** (module vocabulary: dotted = auxiliary construction). |

## Minor findings

| # | Resolution |
| --- | --- |
| 9 | Lens subsection attributes reverse derivative categories to Cockett et al. 2020 (CSL, LIPIcs 152:18) and lens composition put_{g∘f}(x, dz) = put_f(x, put_g(f(x), dz)) to Cruttwell et al. 2022 (ESOP). Wording: backward "reads the forward value f(x), which an implementation saves or recomputes". Para named, not taught. Fan-out bridge: the reverse derivative of copying is addition, so the two uses of w in w(wx+b) contribute 28 + 24 = 52 (N9). States that the framework specifies *what* reverse mode computes, not tape efficiency. Fong–Spivak–Tuyéras learners are kept distinct from these lenses, with Fong & Johnson 2019 (arXiv:1903.03671) named as the paper connecting them. |
| 10 | DisCoPy claim phrased "equality up to the interchange law, checked with `normal_form()` for connected diagrams like this one"; one sentence that DisCoPy draws top to bottom while the lesson draws left to right, and that `>>` is diagrammatic order (first, then), the reverse of ∘. |
| 11 | Citations: Riehl Example 1.3.9 (functors BG → C are G-objects) and Example 1.4.4(iv) (natural transformations between them are G-equivariant maps), checked in the author PDF. Added: exactness needs **circular** padding (zero padding, stride and pooling break exact shift equivariance); the fixture computes cross-correlation, which deep-learning libraries call convolution; input and output actions may differ, and **invariance** is naturality into the trivial action (sum: 2 = 2, N5), paired with practice 5's length into Const_ℕ; dictionary to the later notation F(P_g x) = Q_g F(x), noting this lesson's F is a functor; onward links to Abstract Algebra `#representations` and Graph Transformers & Geometric DL §7. This lesson owns only the naturality reading. |
| 12 | Triangle identities taught by their content: f(f⁻¹(f(S))) = f(S) and f⁻¹(f(f⁻¹(U))) = f⁻¹(U), true on all 16 cases for the L7 map (N12); the vacuous preorder "check" is dropped. |
| 13 | Σ/Δ/Π paragraph: Δ_F is precomposition (restriction) of instances along a schema functor F; Σ_F ⊣ Δ_F ⊣ Π_F (Spivak 2012). The capstone merge is a morphism of instances of one schema, not a migration along a schema change — said explicitly. Bridge from §9: image ⊣ preimage ⊣ ∀_f is the subset-level shadow (preimage ⊣ ∀_f on all 256 pairs; ∀_f({a,c}) = {1,3}, N13). The word "pullback" is not used for Δ. |
| 14 | L2: repair button dropped (setting the stored site is the repair); controls = sensor row click + stored-site select. L3 fixed at flip (2,1,0); prose beside it gives the all-maps count (318 of 1,080 sort failures) and states that sort passes with flip on exactly the 10 of 40 lists having at most one distinct value (N14), and that order-preserving maps pass. |
| 15 | C02 at phone width: 7 covering arrows solid, 5 composite arrows faint, 6 identities listed in the caption legend; no loops drawn. |
| 16 | Fixture G replaced: (h×k)∘(f×g) and (h∘f)×(k∘g) evaluated on 59,049 actual pairs, all equal (G). |
| 17 | Practice 11 changed to S = {b, c} with map a, b → 0, c → 1 into {0, 1, 2}: f(S) = {0, 1}, round trip f⁻¹(f(S)) = {a, b, c} adds a; f(f⁻¹({0, 2})) = {0} drops 2 (N17). The §9 unit example keeps S = {a}. |
| 18 | §11 wording: "mainstream frameworks do not use categorical vocabulary in their APIs, although JAX's composable `jvp` and `vjp` correspond to the tangent and lens views"; "these papers do not claim an advantage over standard implementations; Cruttwell et al. report small sanity experiments". Cho & Jacobs 2019 (MSCS 29(7):938–971) added beside Fritz; §7 names Fritz's **deterministic morphisms** (those for which copying is natural), closing the loop to §4. |
| 19 | §6 opens string diagrams with one explicit sentence: earlier drawings show objects as nodes and arrows as edges; string diagrams show objects as wires and arrows as boxes. C13 shows one composite g∘f in both notations side by side before the interchange law. |

## Final symbol table (supersedes design r1 §6 "Notation")

| Symbol | One meaning |
| --- | --- |
| A, B, C, X, Y, Z | objects |
| f, g, h, k, u, v | arrows (u, v also probes in §10) |
| g∘f | composite, right to left; `>>` only in DisCoPy code, explained |
| F, G | functors; H = homology functor Hₖ only |
| K, L | simplicial complexes (Topology), §3 only |
| η | natural transformation (components η_A); θ for the Yoneda transformation |
| Const_ℕ | constant functor (practice 5) |
| Hom(X, A), Hom(−, A) | hom-set, hom functor |
| P, π_A, π_B, ⟨a,b⟩ | product object, projections, mediator |
| r, BG | cyclic shift generator, one-object category of a group |
| κ, λ; κ† | stochastic channels; Bayes reverse conditional |
| T, Df_x | tangent map, Jacobian at x |
| v, q | input tangent, output cotangent (as Matrix Calculus) |
| w, b | model parameters in w(wx+b) only |
| S, U | source subset, target subset (§9) |
| f(S), f⁻¹(U), ∀_f | image, preimage, universal image |

## Updated lab table (supersedes design r1 §6 "Labs")

| Lab | Controls |
| --- | --- |
| L1 | starting element |
| L2 | click a sensor row; stored-site select |
| L3 | transformation (reverse / sort / length); input list |
| L4 | candidate; click a cell |
| L5 | chance of 1, 0–100 % in 5 % steps |
| L6 | input x only |
| L7 | click source elements; click target elements |

## Updated practice table (rows changed from design r1 §6)

| Task | r2 |
| --- | --- |
| 7 | 5-pair data above (N2) |
| 9 | p = 1/3 and 2p(1−p) (N3) |
| 10 | unchanged; no longer printed elsewhere (finding 1) |
| 11 | S = {b, c} (N17) |

## Drawing list changes

Adds **C02b** (BG for the four cyclic shifts) in §2. C06 functor arrows dotted; C08/C10 route colours as finding 8; C13 adds the two-notation comparison; C14 single wire + case table; C16 static cotangent lane after the prose with N1b values; C17 uses N1 values.
