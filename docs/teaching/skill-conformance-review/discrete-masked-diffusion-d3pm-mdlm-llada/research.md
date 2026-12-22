# Discrete & Masked Diffusion (D3PM, MDLM, LLaDA): research record

Topic id `discrete-masked-diffusion-d3pm-mdlm-llada`, level advanced. New lesson, revision 1, full
mode. Author record; not an independent review. Sources read 22 December 2026.

## Scope

The catalogue blueprint in `src/learn/data/curriculum/generative-graph-expansion.js` is the minimum
scope. How each part is met:

| Blueprint item | Where |
| --- | --- |
| Discrete forward process, transition matrices, absorbing mask | sections 1–3, `transition_matrices.py` |
| Masked loss as weighted cross-entropy | section 4, `exact_bounds.py`, `d3_core.py` |
| Parallel unmasking against autoregressive decoding: likelihood, speed, controllability | sections 5, 7, 8, 9 |
| Sequence: corrupt, marginals, train, weight, unmask, same prompt for both | sections 1–8 in that order |
| Visual: corruption timeline with per-step unmasking; "Which tokens are fixed together, and what can a later step still change?" | `CorruptLab`, `BoundLab`, `UnmaskLab`, `TextLab` |
| Practice: absorbing corruption and masked loss for a toy vocabulary | practice 8, with practice 4 as its exact answer |
| Misconceptions: not BERT with a sampler; few steps are not free | sections 4 and 6; section 5 and practice 4 |
| Review focus: keep discrete- and continuous-time weights distinct; refresh large-model claims | section 4 ("Keep the two weights apart"); section 9, dated releases |

Departures. (1) The interaction asks for one lab with mask rate, schedule and tokens per step; the
lesson splits it over four small labs, each at the place where its question arises. (2) The schedule
is treated in section 4 (the integral does not depend on it, the finite chain does) and in practice 2,
not as a lab control. (3) The blueprint's misconception says the weighting is what makes the loss a
bound. The lesson teaches this and also reports that on the toy language networks trained without
the weight score as well or better when the bound is measured: the weight makes the number a bound,
not the network better.

## Notation

`α_t` per-step keep-probability, `ᾱ_t` its running product, `π` the redraw distribution (the graph
lesson calls it `m`; the lesson says so), `m_t = 1 − ᾱ_t` the mask rate, `r_t = (m_t − m_{t−1})/m_t`
the reveal probability, `C(m)` expected total cross-entropy at rate `m`, `c_k` mean cross-entropy per
hidden word with `k` hidden. Matrices act on row vectors, as in D3PM. MDLM's `α_t` is our `ᾱ_t`.

Derivation checked by enumeration: `∫ (1/m) C(L,k) m^k (1−m)^{L−k} dm = B(k, L−k+1) C(L,k) = 1/k`, so
the integral equals `Σ_k c_k`; for the ideal denoiser this is the entropy (chain rule averaged over
orders), confirmed to four decimals with three schedules by `exact_bounds.py`. The finite-chain
bound uses the exact weights `r_t` and equals the integral only in the limit.

## Claim ledger

| Claim | Source, place |
| --- | --- |
| Transition matrices, posterior, uniform and absorbing forms, x0-prediction | Austin et al., arXiv 2107.03006v3, §3 eq. 3, 6, 7, §3.3 eq. 4 |
| Linear mask rate gives β_t = 1/(T−t+1) | same, App. A.7 |
| BERT as a one-step diffusion; next-token model as deterministic masking | same, §4 |
| text8: absorbing ≤ 1.45 (1000 steps), 1.56 (20); uniform ≤ 1.61, 1.79; AR transformer 1.23 | same, Table 1 |
| Weighted cross-entropy, discrete and continuous weights, schedule invariance, low-discrepancy rates, skipped evaluations | Sahoo et al., arXiv 2406.07524v2, eq. 8–13, §3.4, §3.5.1, §4.1 |
| One Billion Word perplexities 27.04 / 22.32 / 76.90; 23.00 / 20.86 | same, LM1B table |
| Own version, called mathematically equivalent to D3PM, 28.51 on the same benchmark (discrete time, without carry-over and zero masking); training recipes the largest contribution | same, §5.3, Table 8, §6 |
| Same objective derived independently | Shi et al., arXiv 2406.04329 |
| No step number needed; equivalence with any-order AR | Ou et al., arXiv 2406.03736, Theorems 1, 2 |
| Any-order AR objective | Hoogeboom et al., arXiv 2110.02037 |
| LLaDA: 8B, 2.3T tokens, loss with 1/t, bound, tuning on responses, algorithms 4–5, GSM8K 21.3 → 70.0, tables 1 and 4. Version 1 (14 February 2025) has other GSM8K and BBH figures | Nie et al., arXiv 2502.09992v3, 18 October 2025 |
| Sampler defaults (128 steps, length 128, blocks), 64-bit Gumbel noise, CFG at two evaluations | ML-GSAI/LLaDA `generate.py` |
| Slower than AR: fixed length, no cache, best at steps = length | same repository, README |
| LLaDA 2.0 (16B, 100B MoE, converted from AR) and 2.1 (token editing, speed) | arXiv 2512.15745, 2602.08676, abstracts |
| MaskGIT: confidence-based parallel decoding | Chang et al., arXiv 2202.04200, abstract |
| Block diffusion | Arriola et al., arXiv 2503.09573, abstract |
| Fast-dLLM: approximate cache, confidence threshold | Wu et al., arXiv 2505.22618, abstract |
| 32-bit Gumbel noise lowers entropy | Zheng et al., arXiv 2409.02908 |
| Labels of −100 not scored | Hugging Face transformers documentation, BERT |

Not run and said so: LLaDA. No statement about its samples is this lesson's own measurement.

## Experiments

See `public/learn-code/discrete-diffusion/README.md`. All on the CPU, one or two threads, seeds stated in
the programmes. Exact quantities (toy language) are enumerated. The text model's masked score is an
upper bound estimated by hiding every number of characters from 1 to 64, labelled as a bound wherever
it appears; the next-token score is exact.

Text experiment. 27 characters, three novels (origin in data-provenance.md), 77,788 training
characters, 18,432 for tuning, 225 test windows of 64. Width 96, 3 layers, dropout 0.1, learning rate
2e-3, batch 32, one thread; the step with the best tuning score is kept. A first version without the
per-distance attention score left the masked model at 3.22 bits after 6,000 steps, so `d3_core.py`
has the option `distances=True`, used by both text models alike and off in every toy run.

| Model | Seed | Kept step | Test bits per character |
| --- | --- | --- | --- |
| next token | 0, 1 | 1000, 1000 | 2.391, 2.388 (exact) |
| masked, 6,000 steps | 0, 1 | 6000, 6000 | 2.753, 2.760 (upper bound) |
| masked, 18,000 steps | 0 | 18000 | 2.522 (upper bound) |
| counting, 4 characters | none | none | 2.378 (exact) |

The 18,000-step run was added after the tuning scores showed the masked model still improving at the
end while the next-token model had overfitted since step 1,000. The page says it is one seed and
that it had three times the training. The next-token model would not gain from more steps.
