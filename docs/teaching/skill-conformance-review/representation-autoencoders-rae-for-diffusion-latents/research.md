# Representation Autoencoders (RAE) for Diffusion Latents: research record

Topic id `representation-autoencoders-rae-for-diffusion-latents`, Generative Models module, level
frontier. New lesson, revision 1, full mode. Author record; not an independent review. Sources read
22 and 23 December 2026. Papers were read as arXiv HTML through a fetching tool that answers
questions about the page; numbers below are as that tool transcribed them, and the key tables were
asked for twice. No PDF was opened.

## Blueprint

The catalogue blueprint in `src/learn/data/curriculum/generative-graph-expansion.js` was used as the
minimum and not edited. Its two self-supervised prerequisites ("Self-Distillation (BYOL, DINO,
DINOv2)", "Masked Autoencoders (MAE, BEiT, data2vec)") have no published lesson. DINO and DINOv2 are
taught in section 6 of the published vision transformer lesson, which is linked; MAE and the
contrastive idea are taught in place in section 2.

Additions to the blueprint: the width floor and prediction of clean tokens (JiT); noise-augmented
decoding; REPA and VA-VAE; when to keep a VAE; three later RAE papers.

## Sources opened

| Source | Version, date | Used for |
| --- | --- | --- |
| Zheng, Ma, Tong, Xie, "Diffusion Transformers with Representation Autoencoders", arXiv 2510.11690 | v1, 13 Oct 2025, the only version | sections 3–9 |
| `bytetriper/RAE`, README and `configs/stage2/training/ImageNet256/DiTDH-XL_DINOv2-B.yaml` | main, read 22–23 Dec 2026 | shift base 4096 and dimension 196608, widths [1152, 2048], depths [28, 2], label sampling |
| Yu et al., REPA, arXiv 2410.06940 | read 22 Dec 2026 | section 10 |
| Yao et al., VA-VAE, arXiv 2501.01423 | read 22 Dec 2026 | section 10 |
| Wang et al., DDT, arXiv 2504.05741 | read 22–23 Dec 2026 | wide head; uses REPA's alignment, so it is grouped as "helped by a pretrained encoder" |
| Li and He, "Back to Basics" (JiT), arXiv 2511.13720 | v2, 7 Jan 2026 | section 6, table 2a (JiT-B/16, 200 epochs, guided: clean patch 8.62, velocity 96.53) |
| Esser et al., arXiv 2403.03206 | read 22 Dec 2026 | the shift |
| Singh et al., RAEv2, arXiv 2605.18324 | read 22–23 Dec 2026 | Table of summed layers (DINOv3-L, 80 epochs): 1 layer PSNR 18.93; 7 layers 22.57, unguided 1.65, guided 1.06; 23 layers 27.03, 3.02 (3.01 in another table), guided 1.25. REPA on RAE |
| Tong et al., Scale-RAE, arXiv 2601.16208 | v1, 22 Jan 2026 | table 2, noisy decoding; head at 0.5, 2.4 and 3.1 billion weights (a score is printed only for 0.5) |
| Calvo-González and Fleuret, FlatDINO, arXiv 2602.04873 | v1, 4 Feb 2026 | abstract only |
| Oquab et al., DINOv2, arXiv 2304.07193; He et al., MAE, arXiv 2111.06377 | read 22 Dec 2026 | section 2 |
| diffusers `AutoencoderRAE` documentation | main, read 22–23 Dec 2026; the import is present in the v0.37.0 source | code marked "not run" |

Not opened: the OpenReview PDF of the RAE paper (the site asked for a browser check, left alone).
A search result calls it an ICLR 2026 paper; that is not confirmed and not stated in the lesson.
SigLIP2's own paper was not opened; the lesson only says that it learns from image–text pairs.

## Claim ledger

| Claim in the lesson | Basis |
| --- | --- |
| Probe 84.5 / 79.1 / 68.0 / 8.0%; rFID 0.49 / 0.53 / 0.16 / 0.62 | RAE table 1 |
| 256 × 768 = 196,608 = the image's own count; 48 × 4,096 | arithmetic from the paper's sizes |
| Swap alone 7.13 → 23.08; DiT-S 51.74 → 215.76 | RAE table 2 |
| Shift α = √(m/m₀), m₀ = 4096, 4.81 | RAE section 4.2; α ≈ 6.93 is my arithmetic, confirmed by the repository's two sizes |
| The one-bit case is exact under the shift | own derivation, printed by `noise_and_width.py` |
| Theorem 1, one-image floor (n − d)/n; 0.52, 0.024, 0.0013, 0.27 | RAE section 4.1, table 3 |
| Every eigenvalue is the variance of x plus 1 | Cov(ε − x) = I + Cov(x) for independent x and ε |
| τ = 0.8: 4.81 → 4.28, rFID 0.49 → 0.57; τ = 1.0: 4.20, 0.60 | RAE section 4.3, table 15c |
| MAE-B 16.14, SigLIP2-B 6.69, DINOv2-B 4.81 without noisy decoding | RAE table 15a |
| Head 2 × 2048 against 6 × 1152 and 4 × 2048; 11.70 against 7.13 on the VAE | RAE table 17 and ablations |
| Table 8 values, epochs, weights | RAE table 8, transcribed twice with equal results |
| 1.60 and 1.28 with random labels, balanced labels about 0.1 lower | RAE section 5 and appendix |
| 47× and 16× speed-ups, 2.39 after 720 epochs | RAE, end of section 4, for the plain DiT-XL on the RAE latent, "with same model size"; not the wide-head model |
| SiT 8.61 / 2.06 random, 8.54 / 1.95 balanced; REPA-E 1.26 against RAE 1.28 guided with random labels | RAE table 14 |
| "helped by a pretrained encoder" for REPA, DDT, VA-VAE, REPA-E | each uses DINOv2 alignment |
| "the evidence does not separate meaning from other properties" | my reading; the paper has no control with an equally wide latent without semantics except raw pixels (DiT^DH-XL 30.56, DiT-XL 51.09), which it reports as worse |
| No evidence cited for other image domains | stated as an open question in section 11 |

## Experiments run

Scikit-learn digits, CPU, one thread. Python 3.12.8, PyTorch 2.6.0, NumPy 2.4.4, SciPy 1.16.2,
scikit-learn 1.7.2, diffusers 0.35.2. `encoders.py` was run twice and gave identical latents.

| Question | Result | Agrees with the paper? |
| --- | --- | --- |
| Five-label probe | features 94.7%, wide 83.9%, narrow 80.9%, pixels 82.8% | direction yes, size not comparable |
| Reconstruction RMSE | wide 0.0045, features 0.036, narrow 0.073 | not measured this way there |
| One-digit loss against the floor | 0.07 to 0.10 above the floor at widths 16, 32, 48; depth does not help; a wide head reaches 0.07 | yes |
| Which latent draws best (three seeds) | reader Fréchet narrow 0.57, wide 0.86, features 1.12; right digit features 99.6% | **no**: the plain narrow latent wins |
| Shift | helps wide (1.02 to 0.86); features level on reader, worse on pixels, better on right digits | partly |
| Width 32 for 64-number tokens | 5.50 against 1.12; narrow latent under the same cut 0.60 against 0.57 | yes |
| Wide head on width 32 | 1.00, below width 64 throughout, at 8% more multiply-adds | yes |
| Predicting clean tokens at width 32 | 1.79 against 5.50 at equal cost | in line with JiT |
| REPA loss on the narrow latent | no visible difference | no |
| Noise of size 0.3 on real latents, then decoding (`decoder_test.py`) | reader Fréchet narrow 0.57, wide 0.09, features 0.64, against 0.07, 0.00, 0.02 without noise | not measured there |
| Decoder trained on noisy latents | RMSE 0.036 to 0.081, Fréchet not better | cost yes, gain no |

Tried and dropped: a small DINO-style student and teacher on the digits. After 500 and 1,500 steps
its five-label probe (85.3% and 84.1% on validation digits) was no better than an untrained encoder
(86.0%), so the lesson uses a contrastive encoder instead. The DiT lesson's `dit_p2.pt` was not
reused: it works on pixels, and no comparison here needs it.

## Training curves

The blueprint asks to compare training curves and for a recorded loss curve. The lesson has none of its
own. `train_runs.py` saves only the averaged final weights, not the loss history, so the saved runs
cannot give a curve, and the 36 networks were not trained again for it. A velocity loss would also not
compare the three latents, because each predicts a different target. In place of a curve the lesson
shows final losses against the floor (`width_floor.py`), the scores of the finished networks, and the
paper's FID after several epochs in the lab of section 9.
