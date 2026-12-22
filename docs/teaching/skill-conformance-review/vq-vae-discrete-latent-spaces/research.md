# VQ-VAE & Discrete Latent Spaces: research record

Topic id `vq-vae-discrete-latent-spaces`, Generative Models module, section "Variational
Autoencoders", level advanced, third topic of its section (before: `vae-elbo`; after:
`hierarchical-conditional-vaes`). New lesson, revision 1, full mode. Author record; not an
independent review. Sources read 18 December 2026 (web pages) unless stated.

## Drafted blueprint (no catalogue blueprint existed)

`track-definitions.js` lists only the title and level, and `cross-domain-expansion.js` has no
`plan(...)` entry or prerequisite list for this title. **This blueprint was drafted by the lesson
author**, in the field layout of `plan(...)` in `src/learn/data/curriculum/cross-domain-expansion.js`.
It lives only in this record; no shared curriculum file was edited.

- **Title / level / depth:** VQ-VAE & Discrete Latent Spaces; advanced; core.
- **Summary:** Replace a VAE's continuous code with choices from a learned codebook, train through
  the choices with the straight-through estimator, keep every codebook row in use, and learn a
  prior over the choices so that new codes can be sampled and audited.
- **Prerequisites (exact catalogue titles):** VAE & ELBO; Autoencoders & Denoising Autoencoders;
  K-Means & Hierarchical Clustering; Causal Language Modeling (Next-Token Prediction);
  Backpropagation & Automatic Differentiation. Linked where used, not re-taught.
- **Outcomes:**
  1. Quantise vectors to the nearest codebook row by hand and with a matrix product, and relate
     the lookup to k-means assignment.
  2. Write the three loss terms with stop-gradients and say where each sends its gradient; explain
     the straight-through copy and its bias.
  3. Derive the bound log p(x) ≥ log p(x | z_q) + log p(k) for a one-hot posterior, and explain
     why the KL term is constant (log K per position) under a uniform training prior.
  4. Implement a VQ-VAE from scratch in NumPy and in PyTorch and match them on one state.
  5. Diagnose dead codebook rows from usage and perplexity, and compare restarts, moving
     averages and data-based starts.
  6. Fit priors over codes (counted and a small network), score them on held-out codes, and turn
     their cost into a bound.
  7. Sample from the priors and audit fidelity, coverage and copying separately, judging exact
     copies against the held-out rate at which unseen images share a training image's code.
- **Sequence:** (1) anatomy of a VQ-VAE on one digit; (2) nearest-row lookup by hand, matrix
  product, k-means link; (3) straight-through estimator, loss with stop-gradients, worked
  gradient, line lab; (4) the bound and the constant KL; (5) NumPy and PyTorch implementations,
  trained codebook plane, codebook size against error; (6) dead rows, restarts, moving averages,
  codebook lab; (7) priors over codes and the bound; (8) sampling audit with copies, prior lab;
  (9) deeper: VQ-VAE-2, residual VQ, FSQ, Gumbel-softmax/dVAE, rotation trick, VQGAN, onward links.
- **Visual (type / question / interaction):** codebook plane with encoder outputs and cells, plus
  a one-dimensional straight-through line / "What does the encoder hear from the decoder, and when
  does one step change the code?" / move the encoder output and the commitment weight and watch the
  copied slope, the step and whether the cell changes. Further labs: a codebook trained live on
  fixed encoder outputs (start, update rule, restarts), and a prior sampler with hand-chosen codes.
- **Practice task / success:** quantise and compute gradients for changed codebooks; compute a
  bound from bits; diagnose a dead-codebook log; perplexity by hand; design a copying audit; a
  class-conditional prior as a programming extension / numbers reproduced, a reasoned diagnosis,
  and an audit that keeps fidelity, coverage and copying apart.
- **Misconceptions:** the straight-through gradient is the true derivative (§3, §5 check row);
  moving averages fix dead rows (§6 run and check); the codebook and commitment terms are part of
  the ELBO (§4); a VQ-VAE samples by itself without a prior (§7); higher sample fidelity means a
  better generator even when samples copy training codes, and its converse, that any exact copy means
  memorising, which the held-out match rate (38% of test images here) refutes for short codes (§8); a lower bound of one model can be
  ranked against another model's looser bound (§7).
- **Sources:** see the claim ledger below (URLs).
- **Review focus:** label placement in lab states, every number recomputed from program output,
  symbol reuse (β here is the commitment weight, not the β-VAE's KL weight; said in §3).

### Departures from the coordinator's scope, and why

- The prior is a counted per-quarter table, a counted chain and a small PyTorch network
  (4 × 16 one-hot inputs → 48 tanh → 4 × 16 scores, 6,256 weights), not a PixelCNN or transformer:
  the code has only four positions, and the lesson says so plainly.
- The encoder is shared over four 4 × 4 quarters so that a code is a small spatial grid of
  indices, and outputs are two-dimensional so that the codebook can be drawn. The VAE lesson's
  same split and scaling are reused.

## Canonical treatments and coverage

- **Primary paper:** van den Oord, Vinyals, Kavukcuoglu (2017), https://arxiv.org/abs/1711.00937
  (abstract page, v2 30 May 2018) and the ar5iv HTML. Read: eq. 1 (one-hot q), the constant KL
  log K under a uniform prior, eq. 3 with sg and β = 0.25 (robust 0.1–2.0), §3.2 gradient copying
  and the Jensen bound, §3.3 uniform prior in training then PixelCNN/WaveNet, §4.1 architecture and
  4.67 bits/dim lower bound on CIFAR-10, §4.2 128×128×3 → 32×32, K = 512, factor 42.6, appendix A.1
  EMA with γ = 0.99 (not used in their experiments). The paper does not discuss dead rows.
- **Treatment 2:** Lilian Weng, "From Autoencoder to Beta-VAE",
  https://lilianweng.github.io/posts/2018-08-12-vae/ (VQ-VAE and VQ-VAE-2 sections): lookup,
  straight-through, three loss terms, EMA, two-stage prior (PixelSNAIL-style attention for VQ-VAE-2).
- **Treatment 3 (library tutorial):** Sayak Paul, Keras example "Vector-Quantized Variational
  Autoencoders", https://keras.io/examples/generative/vq_vae/ (created 2021-07-21, modified
  2026-03-06): MNIST, 128 rows of 16, β = 0.25, `x + stop_gradient(quantized - x)`, PixelCNN prior
  trained afterwards on 7 × 7 grids; no usage statistics.
- **Site treatment:** `multimodal-tokenization.jsx` §4–7 (codebook address, straight-through loss,
  EMA, residual VQ) — linked rather than repeated; this lesson adds the generative side (bound,
  priors, sampling audit, dead rows on real training, FSQ).

Coverage decisions: core — lookup, STE, three terms, bound, implementations, dead rows and
remedies, priors, sampling audit. Deeper (§9) — VQ-VAE-2, residual VQ (routed to the multimodal
lesson), FSQ (run here), Gumbel-softmax/dVAE (stated, not run), rotation trick (stated), VQGAN
(stated), latent diffusion and autoregressive image models (planned lessons). Not covered: soft-EM
training (Roy et al.) beyond the EMA correspondence; lookup-free quantisation; codebook
normalisation details (mentioned as a remedy only).

## Claim ledger

| Claim in the lesson | Source (read 18 Dec 2026) / evidence |
| --- | --- |
| One-hot q; KL constant log K with uniform prior; loss eq. 3; β = 0.25, robust 0.1–2.0; gradient copied; bound by Jensen; prior uniform in training, PixelCNN/WaveNet afterwards; ImageNet 32×32, K = 512, factor 42.6; EMA γ = 0.99 in appendix A.1 | van den Oord et al. 2017, https://ar5iv.labs.arxiv.org/html/1711.00937 |
| Commitment term keeps encoder outputs from growing while rows chase them | same paper §3.2 (reason given for the commitment term) |
| Discrete codes suit some data; avoids posterior collapse with powerful decoders | same paper, abstract and introduction |
| Straight-through estimator | Bengio, Léonard, Courville 2013, https://arxiv.org/abs/1308.3432 |
| EMA as interpolation towards the k-means M-step | Roy et al. 2018, https://ar5iv.labs.arxiv.org/html/1805.11063 |
| Codebook collapse; random restarts to encoder outputs of the current batch; three levels; codebook 2048 | Dhariwal et al. 2020 (Jukebox), https://ar5iv.labs.arxiv.org/html/2005.00341 §3.1, §5.2 |
| VQ-VAE-2: 32×32 top and 64×64 bottom for 256×256, 512 rows of 64, EMA γ 0.99, attention priors, ~30× faster | Razavi et al. 2019, https://ar5iv.labs.arxiv.org/html/1906.00446 |
| FSQ: bounded and rounded numbers, implicit grid codebook, no auxiliary losses, usage near 100%; VQ below 50% usage above 2^11 rows; L_i ≥ 5 | Mentzer et al. 2023, https://ar5iv.labs.arxiv.org/html/2309.15505 |
| Gumbel-softmax eq. 2, τ → 0 one-hot, straight-through variant §2.2 | Jang, Gu, Poole 2016, https://ar5iv.labs.arxiv.org/html/1611.01144 |
| DALL·E dVAE: 32×32 grid, 8,192 options, τ 1 → 1/16, KL weight 6.6 improves codebook use, context 192× shorter | Ramesh et al. 2021, https://ar5iv.labs.arxiv.org/html/2102.12092 |
| VQGAN: perceptual + patch adversarial loss, transformer prior, f = 16, |Z| = 1024 | Esser et al. 2021, https://ar5iv.labs.arxiv.org/html/2012.09841 |
| Rotation trick: keeps angle/magnitude in the gradient; better reconstruction and usage in 11 settings | Fifty et al. 2024, https://arxiv.org/abs/2410.06424 |
| Every number about the lesson's own models | program stdout in `public/learn-code/vq-vae/*.stdout.txt` (Python 3.12.8, NumPy 2.4.4, PyTorch 2.6.0 CPU, scikit-learn 1.7.2) |
| Prior-cost steps exceed six standard errors (0.055, 0.073, 0.068 nats on 271 test images) | printed by `code_priors.py` (also `checks.py`) |
| Off-data rates ±1.5 points | binomial errors, `checks.py` |
| Held-out baseline: 96 of 269 validation and 103 of 271 test codes match a training code; 991 distinct training codes; off-data 0.000 among matching test images and 0.083 among the rest; network samples 0.007 / 0.216, chain 0.038 / 0.372 | printed by `code_priors.py` |
| Untrained encoder outputs lie within −0.17 to 0.39 | author check, same script |
| [15, 8, 5, 2] costs 16.54 bits under the network prior; one-change codes at 10.74 bits (on the data) and 12.72 bits (off the data) | author check, same script |
| VAE comparison numbers (test KL 5.41 nats, pixel error 0.0358, off-data 10.0%, ELBO 9.09, IWAE 13.97), autoencoder 0.0356, mean image 0.0740 | `vae-elbo.jsx` and `public/learn-code/vae/*.stdout.txt` |

## Implementation owners

Lookup, STE, codebook term, commitment, EMA, restarts, FSQ rounding, counted and network priors,
sampling audit: taught and implemented here (NumPy and PyTorch). Residual VQ: owned by the
multimodal tokenization lesson. Gumbel-softmax training, VQGAN losses, PixelCNN at scale: named,
owned by planned lessons (autoregressive image models, latent diffusion) or out of scope.
