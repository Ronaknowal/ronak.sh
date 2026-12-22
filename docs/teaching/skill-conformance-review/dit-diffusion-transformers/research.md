# DiT (Diffusion Transformers): research record

Topic id `dit-diffusion-transformers`, Generative Models module, section "Diffusion Models", level
frontier, after "Controllable Generation (ControlNet, IP-Adapter, T2I-Adapter)" and before
"Representation Autoencoders (RAE) for Diffusion Latents". New lesson, revision 1, full mode.
Author record; not an independent review. Sources read 22 December 2026.

## Blueprint (drafted here; no catalogue blueprint exists)

I drafted this blueprint: the catalogue lists only the title and level, and no shared curriculum
file was edited. It uses the plan fields of `src/learn/data/curriculum/cross-domain-expansion.js`.
A coordinator may copy it into the catalogue.

- **Title.** DiT (Diffusion Transformers). **Level.** frontier.
- **Summary.** Replace the convolutional noise predictor of a diffusion model with a transformer:
  patchify the noisy grid into tokens, give them positions, tell every block the noise step and the
  class through adaptive layer norms whose gates start at zero, unpatchify to noise and variance,
  and read the published compute-versus-FID scaling with its conditions; then joint text–image
  attention (MMDiT) at the level of ideas.
- **Prerequisites** (exact catalogue titles): "Denoising Diffusion Probabilistic Models (DDPM)";
  "Diffusion Forward/Reverse Processes & DDIM Sampling"; "Latent Diffusion & Stable Diffusion";
  "Self-Attention & Multi-Head Attention"; "Transformer Block Architecture". Linked as helpful:
  "Classifier-Free Guidance (CFG)", "Rectified Flow & Flow Matching", positional encodings, vision
  transformers, cross-attention architectures.
- **Outcomes.**
  1. Patchify and unpatchify a grid, and compute token count, numbers per token and multiply-adds
     for a given side, channel count, patch side and width.
  2. Explain why position codes are needed and what a two-dimensional sine–cosine code provides.
  3. Describe in-context, cross-attention, adaLN and adaLN-Zero conditioning and what each costs.
  4. Work an adaLN-Zero step by hand; show it is the identity at the start; explain from the
     gradients how it still learns.
  5. Say what the 2C output channels are and which samplers need the variance half.
  6. Compare a small DiT with a convolutional network at matched multiply-adds, with seeds and
     sampling noise stated, and say what the comparison does not show.
  7. State the DiT scaling result with its conditions and name a counterexample to "compute alone
     decides FID" in the paper's own table.
  8. Describe MMDiT's joint attention and what it adds to cross-attention.
- **Sequence.** Whole network → patchify → cost → positions → four conditioning blocks → adaLN-Zero
  by hand and its gradients → output head → DiT against convolution → four blocks across seeds →
  published scaling and conditions → MMDiT → costs, variants, limits → practice.
- **Visual.** Type: "patch-and-compute explorer". Question: "What does the patch size change?"
  Interaction: choose the patch side and a patch, and read token count, attention pairs and
  multiply-adds live. Further labs: one gated step with scale, shift and gate sliders; four networks
  against training compute; four blocks with one mark per seed; the paper's twelve models joined by
  size or by patch side.
- **Practice.** Task: token and cost arithmetic for another model; a gated step and its first
  update by hand; diagnose a wrong unpatchify; separate a compute budget from a step count; split a
  joint attention table; remove one zero and predict the gradient table. Success: the numbers match
  and each is explained by the mechanism.
- **Misconceptions.** "A zero gate can never open"; "adaLN gives each patch its own instruction";
  "a smaller patch means a larger network"; "Gflops alone fix FID"; "DiT works in pixels";
  "MMDiT shares its weights between text and image"; "a lower mean over three seeds proves a win".
- **Sources.** https://arxiv.org/abs/2212.09748 ; https://github.com/facebookresearch/DiT ;
  https://arxiv.org/abs/2403.03206 ; https://arxiv.org/abs/2310.00426 ;
  https://arxiv.org/abs/2209.12152 ; https://arxiv.org/abs/2401.08740 ;
  https://arxiv.org/abs/2102.09672 ;
  https://openai.com/index/video-generation-models-as-world-simulators/ ;
  https://huggingface.co/docs/diffusers/api/pipelines/dit
- **Depth.** One complete pass in sections 1–7 and 9; section 8, sections 10–11 and practice 5–6
  deeper.
- **reviewFocus.** The cost formula against Table 4; adaLN-Zero identity and gradient order; claims
  of sections 7–8 against the printed seeds; conditions of the scaling result; no practice answer
  visible outside practice.

## Claim ledger

| # | Claim | Source or check |
| --- | --- | --- |
| 1 | N = (I/p)²; halving p gives 4 times the tokens and at least 4 times the Gflops; little change in weights | DiT §3.2; `patch_count.py` |
| 2 | Cost 12Nd² + 2N²d per block; the paper's Gflops are multiply-adds | own derivation; `patch_count.py` matches all 12 models of Table 4 within 0.02 billion |
| 3 | ViT-style fixed sine–cosine positions | DiT §3.2 and `models.py` |
| 4 | Four blocks; in-context tokens removed after the last block; cross-attention about 15% overhead; one adaLN function for all tokens | DiT §3.2 |
| 5 | Conditioning runs, XL/2, 400K steps: 119.37/449/35.24, 137.62/598/26.14, 118.56/600/25.21, 118.64/675/19.47 | DiT Table 4 |
| 6 | Identity at the start; the final linear map is also zero; the order in which parts receive gradients | DiT §3.2, `models.py`; `identity_block.py` |
| 7 | Precedents: zero-initialised last batch-norm scale, zeroed last convolution in diffusion U-Nets | DiT §3.2 |
| 8 | Decoder: adaptive norm, linear map to p×p×2C, noise and covariance; variance interpolation on a log scale | DiT §3.2; Nichol and Dhariwal §3.1 |
| 9 | Sizes S/B/L/XL; twelve FIDs and costs | DiT Tables 1 and 4 |
| 10 | 7M steps: 9.62 without guidance, 2.27 with scale 1.5; LDM-4-G 3.60, StyleGAN-XL 2.30 | DiT Table 2 |
| 11 | 512×512: 524.60 Gflops | DiT Table 3 |
| 12 | S/2 and B/4 agree, L/8 and XL/8 at similar cost score far worse | own reading of Table 4, marked as such in the lesson |
| 13 | L/2 with 1,000 steps 80.7 Tflops, FID-10K 25.9; XL/2 with 128 steps 15.2 Tflops, 23.7 | DiT §5 |
| 14 | Training compute = Gflops × batch × steps × 3; small models become inefficient | DiT §5 |
| 15 | MMDiT: separate weights per modality, sequences joined for attention, 154 text tokens, 16-channel latent, 2×2 patches, modulation from step and pooled text, normalised queries and keys; better than DiT, CrossDiT, the UViT of Hoogeboom et al. 2023 (not Bao et al.'s U-ViT); validation loss tracks other scores | SD3 §4, §5 |
| 16 | PixArt-α: 27% of the DiT's parameters in adaLN projections, not useful there because no class condition is used; adaLN-single | PixArt-α §2.3 |
| 17 | U-ViT: all inputs as tokens, long skips found crucial | U-ViT abstract, §3 |
| 18 | SiT: the same network, FID 2.06 at 256×256 | SiT abstract, §4 |
| 19 | Sora: diffusion transformer on spacetime patches | OpenAI report |
| 20 | Weight counts 674.8 million (library, one embedding copy) and 674.8 million (own network) | `diffusers_bridge.py` |
| 21 | At equal steps finer patches lead throughout training; at equal training compute XL/2 overtakes XL/4 only after roughly 10¹⁰ Gflops (10¹⁹ multiply-adds) | DiT §5, figures 6 and 9; reopened 23 December 2026 |
| 22 | Guided results use guidance on the first three of four noise channels | DiT appendix A |

Not used: a value for the correlation between Gflops and FID. The text of the paper says "strong
negative correlation"; its figure's number was not visible in the version read, so none is quoted.

## Results of the experiments

Full tables: `public/learn-code/dit/*.py.stdout.txt`. Data: 8 × 8 digits, 1,257 training images,
540 held out (269 validation, 271 test). Training seeds 1, 2, 3; each network sampled three times.

- **Learning rates** (validation error, 1,000 steps, seed 0, five rates each): convolutional 0.004,
  adaLN-Zero 0.008, the other three blocks 0.004. The networks with p = 4, p = 1 and without
  positions use 0.008 without a search of their own.
- **Reference.** Three sets of 540 training images against the held-out ones: 0.59, 0.62, 0.43.
- **Convolutional (3.58 million per call) against p = 2 (3.40 million).** Noise error lower for the
  convolution in every seed at 500, 1,000 and 2,000 steps; at 4,000 steps 0.0721–0.0726 against
  0.0716–0.0723, and Fréchet 0.64–0.72 against 0.63–0.76: both overlap. Right digit 0.861
  against 0.971; the two receive the class differently, so the cause is open.
- **Patch size.** p = 4 at 1.40 trillion multiply-adds: Fréchet mean 0.76, noise error 0.0759–0.0762.
  At 1.30–1.37 trillion the others are at 2.90–4.20; they reach 0.67–0.71 at 5.2–5.5 trillion. p = 1
  was trained for only 1,000 steps (5.68 trillion): mean 2.95.
- **Four blocks.** adaLN-Zero has the lowest noise error in every seed at 500, 1,000 and 2,000 steps.
  Its Fréchet range overlaps the in-context range each time. The other three are not ranked. At
  rates 0.001 and 0.002 (one seed) in-context was ahead of adaLN-Zero.
- **No positions.** Noise error 0.138–0.139 and Fréchet about 27 after 2,000 steps; its prediction for
  shuffled patches equals the shuffled prediction up to 9.5e-07.

## Practice answers

1. 1,024 tokens of 64 numbers, 32.21 billion; 256 of 256, 7.45 billion; ratio 4.32; equal terms at
   9,216 tokens.
2. (a) (5, 1.25, 4, −1). (b) only α; α = (0.1, 0.2, 0.05, −0.1); output (4.9, 1.2, 4.95, 0.9).
3. 8 of 16 right; caught by a round trip on distinct numbers.
4. 6.05 × 10¹⁸; about 66,400 steps; the table compares at equal steps, not at this budget.
5. 1,536 image tokens; 1,690² = 2,856,100; new parts 260,260 weights, 9.1%.
6. Loss 4.4805 at step 1; gates 6.1 and patch embedding 4.6 at step 1; the rest at step 2. Run
   22 December 2026 on a copy of the folder.
