# Conditioning, Stability & Numerical Analysis — design r2 (corrections)

Corrects [design-r1.md](design-r1.md) in response to [independent-design-review-r1.md](independent-design-review-r1.md). **design-r1 stays the base; where they differ, r2 wins.** Every number below is computed by [design-fixtures-r2.py](design-fixtures-r2.py) (all summation inputs written as float literals); output in [design-fixtures-r2.stdout.txt](design-fixtures-r2.stdout.txt). Python 3.12.8, NumPy 2.4.4, ml_dtypes 0.5.3, PyTorch 2.6.0. Stops for design closure; no lesson source changed.

## Material findings

### M1 — Python `sum` (fixtures A)

The r1 claim came from int ones in the fixture. With float items, CPython 3.12 `sum` uses Neumaier compensation: `sum([2.0**53, 1.0, 1.0, 1.0, 1.0])` gives 2⁵³+4, the same as `fsum`. Corrected teaching:

- The **naive left fold** is the baseline that returns 2⁵³ on `[2⁵³, 1.0, 1.0, 1.0, 1.0]` (the lesson's scratch loop, not the built-in).
- **From Python 3.12, built-in `sum` over floats is compensated but not correctly rounded.** Counterexample: `sum([2.0**53, 1.0, 2.0**-53])` returns 2⁵³ while `math.fsum` returns 2⁵³+2, the correctly rounded value of 2⁵³+1+2⁻⁵³ (the compensation 1+2⁻⁵³ rounds to 1, and 2⁵³+1 is a tie that rounds to even).
- One sentence, marked as measured on 3.12.8: mixing int items into a float sum bypasses the compensation (`sum([1e16, 1, -1e16])` gives 0.0, with `1.0` it gives 1.0); later versions may differ.
- Misconception 5 is rewritten as: "Python's `sum` is now exact for floats" — it is compensated, so it repairs `[1e16, 1.0, −1e16]`, but the three-term counterexample above shows it is not correctly rounded; `fsum` is.
- New fact from the corrected fixtures used in CS11: on the reordered input `[1e16, −1e16, 1.0]` the naive fold returns 1.0 but this balanced tree returns 0.0 (it adds −1e16+1.0 first). That keeps r1's point that a balanced tree is not better on every order.

All lesson code uses float literals for summation inputs.

### M2 — One-pass variance depends on the accumulation (fixtures C)

For 10⁹+(4, 7, 13, 16) in binary64, exact sample variance 30:

| Accumulation of Σx² and Σx | One-pass result |
| --- | --- |
| left-to-right float64 loop (the lesson's scratch loop; also `np.sum` on these four values) | −170.66666666666666 (= −512/3) |
| Python 3.12 built-in `sum` | 0.0 |
| `math.fsum` | 0.0 |
| two-pass, Welford | 30.0 |

Teaching: the error has two sources. Each square already rounded when stored (the float64 gap at 10¹⁸ is 128; stored squares differ from the exact squares by −16, −49, −41, 0), and the large sums round again (gap 512 at 4×10¹⁸). Even an exact sum of the stored squares returns 0, not 30. The prose says the one-pass formula "can return zero or even a negative value", names the loop that gives −512/3, and never quotes one universal number. Welford's four steps (means 10⁹+4, +5.5, +8, +10; M₂ 0, 4.5, 42, 90) are traced in CS07.

### M3 — Adam ε and float16 (fixtures F)

Corrected claim, with its condition: **if the optimizer itself runs in float16** (e.g. a model converted with `.half()` and then Adam), its stabilizer ε_Adam=1e-8 is stored as 0 (it is below 2⁻²⁵, half the smallest float16 subnormal), and the second-moment estimate also underflows: (1−0.999)·(10⁻⁴)² = 10⁻¹¹ → 0. Measured in PyTorch 2.6 with float16 parameters and one Adam step: a zero gradient gives **NaN**, a gradient of 10⁻⁴ gives **−inf**. The same steps in float32 give 1.0 and 0.999000072479248.

CS14 stays as the **remedy**, not the failure: master weights and optimizer state in float32 (where ε_Adam survives), float16 only for forward/backward compute, loss scaled. The failure gets its own small drawing CS14a (one Adam step with each quantity's stored value in float16, showing v → 0 and ε → 0 and the 0/0 or x/0). Adam's decay rates are written in words ("the second-moment decay rate 0.999"), never as β₁, β₂.

### M4 — Practice 13 redesigned (fixtures G)

Two parts:

1. Smallest gradient 2⁻²⁰, largest 50, float16. Staying normal needs a scale 2ᵏ with k ≥ 6; avoiding overflow needs 50·2ᵏ ≤ 65504, so k ≤ 10. Answer: any k in 6…10; choose 2¹⁰ for the most headroom below the smallest value, or 2⁸ to leave room for growth. The solution explains both.
2. Smallest gradient 2⁻³⁰ instead: normal needs k ≥ 16, overflow allows k ≤ 10 — **no single power of two works**. The learner names the options: accept subnormal storage (nonzero needs only k ≥ 6, at reduced precision), use bfloat16 (float32's exponent range), or scale tensors separately. This is the deliberate lesson: one tensor-wide scale cannot cover an arbitrary dynamic range.

The loss-scaling exactness statement gains its condition (minor 5): multiplying by a power of two changes only the exponent **while every scaled and unscaled value stays in the normal range**. Fixture: 10⁻⁸·2¹⁶ is normal in float16; unscaled in float32 its relative error is 2.83×10⁻⁴, below float16's u=4.88×10⁻⁴.

### M5 — Practice leaks (fixtures L)

The r1 leak check compared numbers only and was wrong. Corrections, with body fixtures kept and practice values changed:

| Practice | r2 body/lab/example content that leaked it | New practice values and answer (solution only) |
| --- | --- | --- |
| 3 change the measurement direction | example programme loops over ε=1/128, prints (3/2, 1/2), 257/256 | ε=1/32, Δb₂=1/128: x=(3/4, 5/4), relative change 1/4, bound 65/128 |
| 5 reduction order | example prints `[1e16, 3.0, −1e16]` results | `[1e16, 5.0, −1e16]`: naive, balanced, Kahan 4.0; Neumaier, fsum, built-in `sum` 5.0 |
| 7 disturbance plateau | lab L6 offers q=1/2, ±0.01 patterns; body row 23 prints plateau 1/50 | q=1/3, d=1/40, n=6: constant 91/2430 = (3/80)(1−3⁻⁶), alternating magnitude 91/4860, limit 3/80 |
| 8 smaller start error | body row 24 prints e₈=255/64 for N=8 | N=6 with starting error 2h²=1/18: e₆=7/2 = 2(2⁶−1)/36, requiring the two-mode derivation with changed constants |

The September example programmes are kept except that their loops stop at the body fixtures (ε=1/16, the published orders); the old practice-only cases are removed from them. **Leak-check protocol for content sign-off:** grep the body, drawings, labs, example programmes and their recorded outputs for every practice solution value and for each task's distinctive inputs and phrases, and record the result in the content record. Practice 11's and 13's answers are now computed (below) so they can be checked too.

### M6 — Terms before teaching; float16 range in core

- **CS01 in §1** draws five nodes: target in the world → intended data → stored data → exact answer of the stored problem → computed answer, with three labelled links (model: long-dash; data/representation: dotted; arithmetic: solid) and **only the forward-error arc**. The backward-error arc is added when CS01 is redrawn in §5 (CS10 context), where backward error is taught. Concept-map rows 1 and 13 updated accordingly.
- **Core range sentence in §2 (row 5):** float16's largest value is 65504, so eˣ overflows float16 for x above ln 65504 ≈ 11.09 (float32 and bfloat16 ≈ 88.72, float64 ≈ 709.78). This sits in core before any float16 use; practices 11 and 13 depend only on core.
- **Row 9's failure text corrected:** after shifting by the maximum every exponent is ≤ 0, so nothing overflows. The overflow belongs to the *unshifted* float16 evaluation, which fails for every entry above 11.09.

### M7 — Digit-by-digit cancellation (fixtures J)

New drawing **CS05a**, placed in §3 before the evaluation graph CS05: an aligned-bit strip in the 4-bit toy format already taught in §2. For x=3/32: 1+x = 1.00011₂ exactly, stored as 1.001₂ = 1.125 (the trailing bits fall off the four-bit significand); √1.125 = 1.0607 stores as 1.000₂ = 1. The subtraction 1−1 cancels every leading bit and returns 0, although the exact f(x) is 0.045825. The rationalized path gives 3/64 = 0.046875. The strip shows which bits fell off before the subtraction, and the zero bits it exposes. A caption line connects it to binary64: 1+2⁻⁵⁴ loses its last bit in the same way (stored exactly 1). CS07 reuses the same strip style for the low bits of (10⁹+vᵢ)² lost beyond 2⁻⁵² relative.

## Minor findings

1. **"Machine epsilon".** Keep one sentence: "libraries call gap(1) `eps` (`np.finfo(...).eps`, `torch.finfo(...).eps`, `sys.float_info.epsilon` all equal 2⁻⁵²); some texts call u machine epsilon." CS04's column heading reads "gap(1) = finfo.eps".
2. **CS03 uses a toy format with range** (fixtures I): 4 significant bits, exponents −2…1, so smallest normal 1/4, subnormal gap 1/32, largest 15/4. The relative half-gap visibly wobbles from u=1/16 at 1 down toward u/2 (1/30 at 15/8) within each binade; subnormals show the growing relative gap; the overflow wall sits at 15/4. Binary64 constants are stated in reflowing text beside it.
3. **Summation growth wording** (fixtures K). n·u is the first-order form of the deterministic bound γₙ₋₁ ≈ (n−1)u = 0.0596 relative to Σ|xᵢ| (= |s| for this positive data). Higham & Mary (2019) give a probabilistic bound λ√n·u holding with probability at least 1−2n·exp(−λ²(1−u)²/2) for independent mean-zero rounding errors; at 99 %, λ = 6.18 and the bound is 3.69×10⁻⁴. The observed naive float32 error 1.268×10⁻⁶ is about 21u₃₂, far below both; NumPy's pairwise sum gives 1.70×10⁻⁸. CS12 shows these four bars with those labels. The exact theorem statement will be checked against the paper text before content sign-off.
4. **Normal equations.** Row 22 states the full-column-rank condition for κ₂(AᵀA)=κ₂(A)² and adds two sentences: for a backward-stable QR solve the forward error is about κu + κ²u·tan θ (θ the angle between b and the range of A), while the normal equations give about κ²u regardless of θ; this fixture has a zero residual (θ=0), so QR wins outright. Matrix Decompositions does not own backward stability (it has none); a routing note will be added to `docs/teaching/topic-notes/matrix-decompositions-svd-qr-cholesky-lu.md` at content time (proposal file in this folder for the coordinator).
5. Loss-scaling condition — folded into M4.
6. **bfloat16:** "usually needs no loss scaling, because its exponent range matches float32's; it still has only 8 significant bits."
7. **FP8 in CS04** (fixtures E): E4M3fn has no infinity and uses the top exponent for finite values up to 448; an out-of-range cast gives NaN (1000 → NaN in ml_dtypes and torch). E5M2 follows IEEE conventions (10⁵ → inf). The bit-field drawing marks this difference and does not draw reserved exponents for E4M3.
8. **Log-sum-exp reuses Entropy §7.** §3's subsection recalls Entropy §7's shift by name and link with its symbols m = max zⱼ and s = Σe^{zⱼ−m}, then adds only: why the shift is exact algebra, the overflow walls per dtype, the underflow side (entries far below m become 0 harmlessly), and the Blanchard–Higham–Higham accuracy result. CS06 is a reduced redraw of Entropy's E30 plus the dtype walls, not a new picture. Fixture values: m=1000, s=1.5032147244080551, log-sum-exp 1000.4076059644444.
9. **Symbols.**
   - Loss scale is written 2ᵏ (no letter), so s keeps Entropy's meaning.
   - Sample variance is written "var" in prose and code; κ₂ in row 22 is written in words ("the 2-norm condition number").
   - η is backward error here; at the Numerical Methods §6 link one sentence notes that NM used η for a sample-error bound. CS14 writes "learning rate" in words.
   - ρ stays the disturbance bound; §7 does not name RMSProp.
   - **Reading change is Δb₂** (R2), so x = (1 − Δb₂/ε, 1 + Δb₂/ε), matching ΔA₂₁, Δb₂ in the backward-error witnesses; the practice-10 hint becomes Δx₂ = Δb₂/ε. r1's β is withdrawn.
10. **Numerical Methods continuity.** CS02 opens by recalling NM's drawing NM25 (the stored neighbourhood of 1, 1+10⁻²⁰ = 1) and says what is new: the whole lattice, cells and ties. CS05a/CS05 recall NM24 (10¹²+x cancellation) and add the reformulation.
11. **L5 control** is the input order (three float orders: `[1e16, 1.0, −1e16]`, `[1e16, −1e16, 1.0]`, `[2⁵³, 1.0, 1.0, 1.0, 1.0]`); all methods (naive, balanced, Kahan, Neumaier, fsum, built-in `sum`) appear simultaneously as rows with their trees and results. One control.
12. **Fixture labels** fixed in r2: the log-sum-exp is computed in float64 with fsum and labelled so; the nonnormal trace is labelled for v₀=(0, 1) and its peak 10 is attained at n=1 and n=2 (then 7.5, 5); the stalled-counter check tests the stall point directly (seconds, not minutes).
13. Row 1 and CS01 text now match the five-node set (M6).
14. Higham & Mary 2019 and Micikevicius et al. 2018 will be read in full before content sign-off (claim ledger keeps the status "to read").

## Answers adopted (R1–R5)

- **R1:** log-sum-exp stays core in §3 but short, recovering Entropy §7 (minor 8); formats §2 Deeper, variance §3 Deeper and the training step §7 Deeper unchanged.
- **R2:** Δb₂ (minor 9).
- **R3:** the refinement iterate table stays a table, with a column naming the precision that computed each entry (float32 solve, float64 residual, float64 iterate), and a pointer to the CS13 link it acts on.
- **R4:** CS10 draws the normwise and componentwise witnesses **side by side, statically** in core (no control). The scaling toggle ("second row ×10⁶: off / on") moves into the Deeper scaling subsection as its own single-control lab L4; it shows η 5×10⁻⁷ → 1/2 and η_c 1 → 1.
- **R5:** practice 11 strengthened (fixtures H): z=(50, 52, 48, −∞) with a masked entry, float16. Every finite unshifted exponential overflows (all exceed 11.09). Shifted log-sum-exp 52.142932, stored in float16 as 52.15625 (float16 gap at 52 is 2⁻⁵ = 1/32; storage error 0.013318 < 1/64); softmax (0.11731, 0.86681, 0.01588, 0). The task asks for the float16 storage error and the masked entry's probability, and which dtype should accumulate s (float32). Answers appear in the solution only.

## Updated concept-map rows (replace r1 rows)

| # | Change |
| --- | --- |
| 1 | CS01 five nodes, three links, forward-error arc only |
| 5 | adds the core float16 range sentence and the ln(max) overflow thresholds |
| 7 | CS05a aligned-bit strip precedes CS05 |
| 9 | recovers Entropy §7 m and s; failure text corrected |
| 10 | variance by accumulation table; CS07 shows both rounding sources |
| 11–12 | reading change Δb₂ |
| 13 | CS10 static side-by-side witnesses; backward-error arc added to CS01 redraw |
| 15 | scaling lab L4 (one control) in Deeper |
| 16 | L5 control = input order; all methods as rows |
| 18 | probabilistic-bound wording and four labelled bars |
| 21 | CS14 remedy + CS14a float16-optimizer failure; bf16 "usually needs no loss scaling" |
| 22 | full-column-rank condition, tan θ sentence, routing note for QR stability |
| 23–24 | body keeps q=1/2, d=1/100 and N=8; practices 7 and 8 use changed values |
