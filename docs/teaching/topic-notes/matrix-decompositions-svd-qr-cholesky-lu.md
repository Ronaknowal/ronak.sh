# Authoring notes: Matrix Decompositions (SVD, QR, Cholesky, LU)

Canonical topic ID: matrix-decompositions-svd-qr-cholesky-lu

## 2026-10-18 — Backward stability: why least squares uses QR rather than the normal equations

- Status: open
- Origin: conditioning-stability-numerical-analysis, [design r2](../math-foundations-reading-flow/conditioning-stability-numerical-analysis/design-r2.md) minor 4, raised in its [independent design review](../math-foundations-reading-flow/conditioning-stability-numerical-analysis/independent-design-review-r1.md) minor 4.
- Destination and ownership rationale: this lesson teaches LU, QR, Cholesky and SVD but contains no backward-stability content (the design reviewer's search for "stabl", "Householder" and "backward" found none). It is the natural owner of why Householder QR and pivoted LU are backward stable and what that buys. Conditioning owns condition numbers and backward error and states the comparison only briefly.
- Idea and learning benefit: the learner can explain why least squares by QR is preferred to the normal equations, with the exact condition. For a backward-stable QR solve the forward error is about κu + κ²u·tan θ, where θ is the angle between b and the range of A; forming AᵀA gives about κ²u regardless of θ. With a zero residual QR wins outright; with a large residual both pay κ².
- Existing coverage: Conditioning (planned revision) states the comparison in two sentences in a Deeper block, with fixture rows (1,1), (1,1±2⁻²⁷). Matrix Decompositions §3 and §6 teach QR and small-residual cautions without this analysis.
- Proposed treatment: a Deeper subsection after §6 with the tan θ comparison on a changed fixture, linking Conditioning for κ and backward error.
- Prerequisites and boundaries: requires condition number and backward error from Conditioning; keep the bound as an estimate, stating that constants and norms follow Trefethen & Bau.
- Evidence: Trefethen & Bau, Numerical Linear Algebra, Lectures 16–19; Higham, Accuracy and Stability of Numerical Algorithms, 2nd ed., Ch. 19–20. Not yet re-read for this note.
- Resolution: not yet reviewed
- Implementation/verification links: none yet
