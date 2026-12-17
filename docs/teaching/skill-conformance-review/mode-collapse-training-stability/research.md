# Mode Collapse & Training Stability — research record and claim ledger

Topic id `mode-collapse-training-stability`, module Generative Models, section "GANs", level
advanced (from `src/learn/data/generated/navigation.js`). Revision 1, full mode, researched,
written and implemented 17 December 2026.

## Drafted blueprint (no catalogue blueprint existed)

The catalogue lists this topic only by title; the generated inventory
(`node scripts/build-curriculum-inventory.mjs --topic mode-collapse-training-stability --work full`)
reports `designStatus: individual-design-required`, no prerequisites and no destination note.
**The author drafted the blueprint below** for this revision, using the fields of the plans in
`src/learn/data/curriculum/cross-domain-expansion.js`, from the lesson-authoring skill and the
primary sources in the claim ledger (Goodfellow's NIPS 2016 tutorial, Metz et al. 2017,
Salimans et al. 2016, Mescheder et al. 2018, Miyato et al. 2018, Heusel et al. 2017 and the
PacGAN analysis of Lin et al. 2018). It is recorded here only; the shared curriculum files and
the blueprint index were not edited.

- **Purpose (summary).** A GAN can produce realistic samples and still leave out most of the
  data. Measure that failure as coverage on a known mixture, explain it as the generator chasing
  the current discriminator inside rotating game dynamics, learn to diagnose it when the losses
  look healthy, and compare the standard remedies honestly on one toy problem under one budget.
- **Prerequisites.** Generative Adversarial Networks (GAN Fundamentals): value function,
  optimal discriminator, non-saturating loss, alternating updates, the momentum run that
  collapsed and the Dirac game (alternating steps cycle, simultaneous steps spiral out).
  Generative Modelling: Density, Likelihood & Sampling: fidelity versus coverage, k-NN
  precision/recall counting. Supporting: Spectral Normalization & Gradient Penalty (power
  iteration, WGAN-GP; linked, not repeated); GAN Variants (WGAN; linked as one remedy among
  several, being written in parallel).
- **Outcomes.**
  1. Define mode collapse operationally and measure it on a mixture of Gaussians: good-sample
     share (fidelity side) and modes covered (coverage side), and explain why each alone misleads.
  2. Explain why collapse happens: the generator's best response to a fixed discriminator is a
     point mass at the discriminator's favourite place; one generator step moves nearby samples
     together; the discriminator then lowers that place; the pair rotates (the Dirac game) instead
     of settling.
  3. Diagnose a run: say what the discriminator and generator losses do and do not reveal
     (log 4 plateau during a full rotation through the modes) and read coverage over time on fixed
     noise.
  4. State each remedy as a change to the game — unrolling (the generator sees K future
     discriminator steps), minibatch features (the discriminator sees the batch), R1
     (zero-centred gradient penalty on real data), spectral normalisation (a Lipschitz cap per
     layer), two time-scales (separate learning rates) — and derive on the Dirac game which of
     them remove the rotation (R1 eigenvalues, unrolling) and which do not (constant two rates).
  5. Implement each remedy with tensor operations and autograd (unrolled Adam look-ahead,
     Salimans' minibatch layer, R1 with `create_graph`, one-step power iteration) and bridge the
     spectral normalisation to `torch.nn.utils.parametrizations.spectral_norm`.
  6. Run and read a fair comparison: one toy, one step budget, hyperparameters chosen on
     separate validation seeds, five evaluation seeds per method, compute cost reported, and
     conclusions no larger than the seed spread allows.
- **Sequence.** (1) The ring and how to count coverage. (2) A GAN rotating through the modes.
  (3) Why the generator chases. (4) Diagnosis: losses versus coverage. (5) Remedies as changes to
  the game, each on the Dirac game first. (6) One budget, five seeds: the comparison. (7) Practice.
- **Visual question and lab.** Primary: "Which modes does this generator cover, and does a high
  share of good samples tell you?" — toggle the generator's modes and its spread on the ring; see
  good share, modes covered and the per-mode counts. Further labs: replay of a saved plain run
  with the discriminator's map and the generator's push; the Dirac game with a remedy and its
  strength; the comparison across methods and seeds with each run's final samples and coverage
  trace.
- **Practice.** Count coverage by hand on a small sample set; predict from given traces which run
  collapsed; compute R1's eigenvalues for a new strength and say whether the path spirals;
  diagnose an unrolled loop that detaches the look-ahead; read a seed table and write a claim it
  supports; run a changed experiment (a new mixture or new hyperparameter) and report seed spread.
- **Misconceptions.** (a) A flat D loss at log 4 means training has converged. (b) High sample
  quality means no collapse. (c) Mode collapse is caused by the JS divergence / fixed by switching
  divergence (Goodfellow 2016 argues training dynamics). (d) Taking more discriminator steps is
  unrolling. (e) Two learning rates guarantee convergence (the theorem needs decaying rates with
  a(n) = o(b(n)); constant rates still cycle on the Dirac game). (f) One good seed shows a remedy
  works. (g) Spectral normalisation always stabilises (it did not here at our settings).
- **Sources.** See the claim ledger.
- **Depth.** Specialist (advanced level in the catalogue).
- **Review focus.** Hyperparameter settings and result tables against the saved runs; the R1
  eigenvalue derivation; any wording that ranks remedies beyond the measured spread.

## Departures from the drafted blueprint and from the sources

- Ring standard deviation 0.05 (Metz et al.: 0.02; PacGAN/VEEGAN: 0.01, radius 1) so modes and the
  good-sample disc are visible; recorded in `data-provenance.md`.
- Coverage rule: a mode is covered at ≥ 1% of samples as good samples (literature: any sample within
  3 sd). Both stated in section 1.
- Networks follow Metz et al. appendix A in shape (G: 2 × 128 ReLU; D: input / 4, 1 × 128 ReLU), but
  z has 16 dimensions (Metz: 256), Adam lr 1e-3 (Metz: 1e-4) and the non-saturating loss (Metz used
  the minimax generator loss), so 6,000 steps fit a CPU. Batch 128 (unstated in Metz).
- Unrolling unrolls Adam by hand from the real discriminator's Adam state with fixed minibatches, as
  Metz et al. describe (2.3 and 3: fixed minibatches did not matter).
- Minibatch layer: B = 8, C = 4, self term left out (adds a constant 1 in the paper's sum).
- A planned "chase" lab on a discrete 8-mode softmax game was dropped: prototyped in
  `scratchpad/mcol/proto/chase.py`, the softmax generator converged for every setting tried (no
  collapse), so it would have taught the wrong lesson. The chase is shown instead with the saved
  discriminator maps of a real run (replay lab), which measured the effect directly.
- Real data (skill requirement): Fisher's iris petals, bundled with scikit-learn (no download),
  section 7. No real multimodal 2-D dataset with known modes is local.

## Claim ledger (all pages read 17 December 2026)

| Claim in the lesson | Source and locator | Verified |
| --- | --- | --- |
| Ring of 8 Gaussians, radius 2, sd 0.02; G 2 × 128 ReLU, D input/4, 1 hidden ReLU layer, Adam 1e-4 β1 0.5 | Metz et al. 2017, arXiv 1611.02163, appendix A | Read in extracted PDF text |
| Plain GAN rotates through the modes and never spreads out; unrolling converges | Metz et al., 3.1 and figure 2 caption | Read |
| Surrogate f_K, two-term gradient, K = 0 is plain GAN, K → ∞ second term vanishes (Danskin), difference from k extra D steps, best reply to fixed D is a point mass, chase description | Metz et al., 2.2–2.5, eqs. 6–12 | Read |
| Unrolled Adam; fixed minibatches for the unroll | Metz et al., 2.2 and 3 | Read |
| Mode collapse / Helvetica; min-max vs max-min, generator minimisation in inner loop; simultaneous GD privileges neither and often behaves like max-min; not caused by a particular cost function; minibatch features and unrolled GANs as remedies; GANs often oscillate | Goodfellow 2016 tutorial, arXiv 1701.00160, 5.1 and 5.1.1 (ar5iv HTML) | Read (paraphrased; full PDF too large to fetch) |
| Feature matching formula; minibatch discrimination tensor T, c_b = exp(−L1), o(x_i)_b sum, concatenation, computed separately for real and fake; "race toward a single point" | Salimans et al. 2016, arXiv 1606.03498, 3.1–3.2 | Read |
| Dirac-GAN definition; eigenvalues ±f′(0)i; simultaneous GD unstable (Lemma 2.4); alternating eigenvalues on unit circle for α = √(n_g n_d) h f′(0) ≤ 2 (Lemma 2.5); WGAN with fixed critic steps does not converge (Lemma 3.1); penalty γψ²/2, eigenvalues −γ/2 ± √(γ²/4 − f′(0)²), critical γ = 2|f′(0)|, convergence for small enough learning rates (Lemma 3.3); R1 and R2 definitions (eqs. 9–10); realisability assumption I; 2-D experiments with γ ∈ {1, 3, 10}, R1/R2 slightly better than unregularised | Mescheder et al. 2018, arXiv 1801.04406, sections 2–5 and supplement | Read |
| W/σ(W); power iteration v ← Wᵀu/‖Wᵀu‖, u ← Wv/‖Wv‖, σ ≈ uᵀWv; u reused; one round sufficient | Miyato et al. 2018, arXiv 1802.05957, 2.1–2.2, appendix A, Algorithm 1 | Read |
| PyTorch spectral_norm signature, n_power_iterations = 1, power step on each access in training mode, 15 iterations at registration (observed) | docs.pytorch.org 2.15 page; local run with PyTorch 2.6.0 (`spectral_norm_check.py`) | Read; the 15-iteration init is inferred from the local output agreeing to 1e-5 after one access, stated as such in prose |
| TTUR: separate rates b(n), a(n); assumptions A1 (Lipschitz gradients; ReLU networks do not satisfy) and A2 (Robbins–Monro, a(n) = o(b(n))) | Heusel et al. 2017, arXiv 1706.08500, section 2, eq. 1, A1–A2 | Read |
| Mode lost when no sample within x = 3 sd; high-quality samples; 2-D ring/grid; MD 4.3 ± 0.8 modes on ring, good on grid, "sensitive to experiment settings"; 98.9% within 3 sd for one 2-D Gaussian | Lin et al. (PacGAN), arXiv 1712.04086, section 3, Table 1 and text after it | Read; 1 − e^(−4.5) = 0.9889 recomputed in `count_coverage.py` |
| Iris copy taken from Fisher's paper, same as R, not as UCI | `load_iris().DESCR`, scikit-learn 1.7.2 (local) | Read locally |

## Computational evidence (all outputs verbatim stdout of local runs)

Python 3.12.8, NumPy 2.4.4, PyTorch 2.6.0, scikit-learn 1.7.2, Windows laptop CPU, 2 threads per run.
`count_coverage.py`, `dirac_remedies.py`, `spectral_norm_check.py`, `time_methods.py`,
`iris_petals.py`, `train_ring.py` (30 evaluation runs, 16 validation runs), `compare_remedies.py`
(validation and evaluation summaries). The JS models in `src/learn/data/modecollapse-model.js`
reproduce `dirac_remedies.py` to the printed precision except the chaotic "D/G = 4" row (4.31 in JS
against 4.29 in Python, last-bit differences in tanh amplified by a growing path; the lesson quotes
the Python value). Replay readouts quoted in section 2 (134°, 230°, 96°, 45°–119°, the lap 40° →
328° → 40°) were computed with the lab's own functions (`scratchpad/mcol/proto/replay_readout.mjs`).
Practice 6's answer comes from three separate `--gamma 3` runs kept only in this record
(`practice6-r1-gamma3.txt`), not in any public file.
