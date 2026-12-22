# Autoregressive Image Models (PixelCNN, ImageGPT, VAR): research record

Topic id `autoregressive-image-models-pixelcnn-imagegpt-var`, Generative Models module, level advanced.
New lesson, revision 1, full mode. Author record; not an independent review. Sources read 22 December 2026.

## Drafted blueprint (no catalogue blueprint existed)

**Drafted by the lesson author** from the lesson-authoring skill, the primary sources below and the
coordinator's topic points. No shared curriculum file was edited.

- **Title / level / depth:** Autoregressive Image Models (PixelCNN, ImageGPT, VAR); advanced; core.
- **Summary:** Write an image one piece at a time with an exact probability for every piece, then change
  what a piece is and which pieces are written together, and measure what each choice costs.
- **Prerequisites (exact catalogue titles):** Generative Modelling: Density, Likelihood & Sampling;
  Convolution, Pooling & Receptive Fields; Self-Attention & Multi-Head Attention; VQ-VAE & Discrete
  Latent Spaces (for section 8).
- **Outcomes:** (1) factorise an image distribution in a chosen order, by hand, and say why an order is
  needed; (2) build masks A and B, and test what an output may read; (3) find the blind spot and explain
  the two-stack repair; (4) score images exactly in bits per dimension and say what may be compared;
  (5) count passes, with and without a cache; (6) count tokens and attention pairs for pixels, palettes
  and learned codes; (7) explain what next-scale prediction draws in parallel and what that assumes;
  (8) describe what temperature, top-k and guidance trade; (9) compare with diffusion without
  mixing likelihoods, steps and seconds.
- **Sequence:** the lesson's sections 1 to 11 in order.
- **Visual question and lab:** "What does the network expect at each pixel, given the pixels before it?"
  (ScanLab, slider over 64 pixels). Also ReachLab (blind spot against depth), FinishLab (completions
  against rows given and temperature), ScaleLab (a picture from coarse to fine).
- **Practice and success criterion:** seven tasks with other data (weather, a 5 x 5 kernel, an audio
  model, a deeper pyramid); success is every number reproduced and the audio leak found by a test.
- **Misconceptions:** the order changes the true distribution; mask B everywhere is safe; more layers
  close the blind spot; a lower cost in bits means better pictures; a cache removes the passes; scale by
  scale is always less arithmetic; the likeliest level at every step gives the likeliest picture.
- **Sources (URLs):** in the claim ledger.
- **Review focus:** causality of every model; discrete cost against density against bound; one change per
  comparison; seeds; conditions attached to published numbers.

## Hurdle map with visual decisions

| Hurdle | Representation |
| --- | --- |
| Conditional distribution per pixel | ScanLab: known pixels, 17 bars, running bits |
| An order is a choice | WorldFigure and the printed two-order factorisation |
| Masks A and B | KernelFigure: one kernel, three outputs |
| Blind spot | ReachLab: read, too far, never |
| Message from the vertical to the horizontal stack | StacksFigure: one-way arrow |
| Where the bits go | CostFigure, BitsFigure |
| Sampling is sequential | FinishLab; printed times with and without a cache |
| Learned tokens | TokensFigure: two stages |
| Drawing groups together | OrdersFigure, BlocksFigure, ScaleLab |
| Sampling settings | SamplesFigure, TradeFigure, GuidedFigure |

## Choices and departures

- The models have 17 grey levels and 64 pixels, no colour. Colour order is described, not trained.
- The transformer keeps the question ("what is at place i?") apart from the slots it reads, so that any
  order or grouping is only a change of mask. ImageGPT shifts the sequence instead; the library program
  shows that form.
- All networks start at the per-pixel histograms, as the flow lesson's networks do.
- The pyramid uses rounded averages and no learned codebook or decoder, so it is lossless and has an exact
  probability for its tokens. It is a stand-in for VAR's idea, not a small VAR. The lesson says so.
- "Spread, in groups" follows the conditional-independence idea of Reed and colleagues (2017), whose
  abstract only was read.
- Two-stack network: kernels of 2 x 3 and 1 x 2 cells; the paper's vertical stack uses n x n maps.

## Coverage of the coordinator's points

| Point | Where |
| --- | --- |
| chain rule by hand; why an order | 1, 2 |
| masks A and B, blind spot, gated fix | 3, 4 |
| exact likelihood, bits per dimension | 5 |
| slow sampling | 6 |
| pixels as tokens and cost | 7 |
| learned tokens, VQGAN, Parti, LlamaGen | 8 |
| next-scale prediction | 9 |
| temperature, top-k, guidance | 10 |
| comparison with diffusion | 11 |

## Claim ledger: what was opened, and where

| Claim | Source and place read |
| --- | --- |
| Row-by-row factorisation, red-green-blue order, masks A and B, 256-way softmax, parallel training and sequential generation, CIFAR-10 3.14 / 3.07 / 3.00, discrete costs comparable with uniform dequantisation | van den Oord, Kalchbrenner, Kavukcuoglu (2016), https://arxiv.org/abs/1601.06759, HTML copy (ar5iv), sections 2, 3, 5 and tables |
| Blind spot up to a quarter of the potential receptive field, two stacks, one-way message, gate, class bias, CIFAR-10 3.03, less than half the training time of PixelRNN, class label barely moves likelihood but improves looks | van den Oord and colleagues (2016), https://arxiv.org/abs/1606.05328, HTML copy and PDF text, sections 2.2 to 2.4, 3 |
| Logistic mixture, whole-pixel conditioning, 2.92; softmax ablation limited to their architecture; overfitted model with poor samples | Salimans and colleagues (2017), https://openreview.net/forum?id=BJrFC6ceg, PDF text, sections 2, 3.4 |
| Palette of 512 colours, 3 times shorter, resolutions 32, 48, 64, attention logits "tens of thousands" of times larger at 224, sizes, best features in the middle, limits; 6.8B weights, 64 x 64, 72.0% probe on features of five layers, 100 million web images added for this model | Chen and colleagues (2020), Generative Pretraining from Pixels, **version 2**, https://cdn.openai.com/papers/Generative_Pretraining_from_Pixels_V2.pdf, PDF text, abstract, sections 3 to 3.3, 4, 6. The ICML proceedings PDF (https://proceedings.mlr.press/v119/chen20s/chen20s.pdf), also opened, has iGPT-L (1.4B) as its largest model and 69.0% |
| 16 x 16 codes, codebook 1,024 in most models and 16,384 in the class-conditional ImageNet model (section 4 and the hyperparameter table, PDF text), sliding window, order study (row by row 4.767 best, subsampled 5.015 worst) | Esser, Rombach, Ommer (2021), https://arxiv.org/abs/2012.09841, HTML copy, sections 3, 4, appendix F |
| 8,192 codes, 32 x 32 tokens, 350M to 20B weights, COCO FID 14.10 to 7.23, 16 samples per prompt reranked | Yu and colleagues (2022), https://arxiv.org/abs/2206.10789, HTML copy, first 100,000 characters |
| 16,384 codes of 8 numbers, 256 tokens, row by row, FID 2.18, top-k and guidance trends, serving speedups of 326% to 414% for models of 111M to 1.4B weights (Table 7, PDF text) | Sun and colleagues (2024), https://arxiv.org/abs/2406.06525, HTML copy |
| Next-scale factorisation, block mask, no mask with a cache, 10 steps, Table 1, ablation Table 3, cost proof counting recomputation (Appendix B) | Tian and colleagues (2024), https://arxiv.org/abs/2404.02905, HTML copy and PDF text |
| Map sizes 1, 2, 3, 4, 5, 6, 8, 10, 13, 16 and later FID values | VAR repository README and code, https://github.com/FoundationVision/VAR |
| Errors of early scales travel to later ones; 0.8 s for 1024 x 1024 | Han and colleagues (2024), Infinity, https://arxiv.org/abs/2412.04431, HTML copy (questions put to the page, not read end to end) |
| Continuous tokens with a diffusion loss | Li and colleagues (2024), MAR, https://arxiv.org/abs/2406.11838, HTML copy |
| Orders randomised in training | Yu and colleagues (2024), RAR, https://arxiv.org/abs/2411.00776, HTML copy |
| Groups of pixels treated as independent, logarithmic number of steps | Reed and colleagues (2017), https://proceedings.mlr.press/v70/reed17a.html, abstract only |
| Dequantisation bound; likelihood and sample quality largely independent | Theis, van den Oord, Bethge (2016), https://arxiv.org/abs/1511.01844, HTML copy |

The published FID values come from the papers' own tables, with different sizes, training budgets,
sampling settings and, for "-re" rows, rejected samples. VAR's paper (version 2) gives 1.92 for its largest
model and the repository README 1.97; the lesson names which one it uses.
