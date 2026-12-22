# Controllable Generation (ControlNet, IP-Adapter, T2I-Adapter): research record

Topic id `controllable-generation-controlnet-ip-adapter-t2i-adapter`. New lesson, revision 1, full
mode. Author record; not an independent review. Sources read 22 December 2026.

## Blueprint (drafted here; no catalogue blueprint exists)

I drafted this blueprint with the plan fields of
`src/learn/data/curriculum/cross-domain-expansion.js`. No shared curriculum file was edited.

- **Title.** Controllable Generation (ControlNet, IP-Adapter, T2I-Adapter)
- **Level.** Advanced.
- **Summary.** Add a second kind of condition to a trained text-to-image diffusion model without
  retraining it: a spatial map through a locked model with a trainable copy and zero-initialised
  joins (ControlNet) or a light side network (T2I-Adapter), and a reference image through
  decoupled cross-attention (IP-Adapter); then set, trade off and combine the strengths.
- **Prerequisites** (exact catalogue titles): "Latent Diffusion & Stable Diffusion" (§7
  cross-attention), "Classifier-Free Guidance (CFG)" (the scale s), "Denoising Diffusion
  Probabilistic Models (DDPM)" (noise prediction and its loss).
- **Outcomes.**
  1. Say what a spatial condition adds to a prompt and score adherence with an overlap measure and
     its baselines.
  2. Write the ControlNet equation, show the prediction is unchanged at the start, and derive by
     hand why a zero-initialised join receives a gradient while the weights behind it wait.
  3. Compare training from scratch, fine-tuning without a lock, a copy with random joins, a copy
     with zero joins and an adapter on small, partial paired data, over several seeds.
  4. Compute decoupled cross-attention by hand and say what one shared softmax changes.
  5. Choose conditioning strength together with guidance scale; describe control timing.
  6. Add two separately trained controls and describe what happens where they disagree.
  7. Map all parts to diffusers' ControlNetModel, MultiControlNetModel, T2IAdapter and IP-Adapter.
- **Sequence.** What a prompt cannot say → lock, copy, zero convolutions → the gradient at zero →
  the comparison → T2I-Adapter → IP-Adapter → strength and guidance → combining → library →
  deeper: sudden convergence, ControlNet++, ControlNet-XS, transformers → practice.
- **Visual.** Type: "conditioning-variant comparison explorer". Question: "Which way of adding a
  spatial condition learns it from few pairs, and what does it do to what the model already knew?"
  Interaction: choose digits inside or outside the pairs, a checkpoint and a measure; read five
  variants with seed ranges against the prompt-only baseline, and look at their samples.
- **Practice.** Task: a zero convolution with a bias by hand; diagnose a ReLU after the join; text
  and image tokens by hand; count the join parameters of Stable Diffusion's ControlNet; pick the
  mechanism for four requests; run a blank map through a trained control. Success: numbers
  reproduced, and each explained by which factor is zero, what is aligned, or what was trained on.
- **Misconceptions.** "A layer initialised at zero cannot learn"; "the lock guarantees that the
  controlled output is as good as the base model's"; "strength 0 and an empty map are the same";
  "an IP-Adapter copies the layout or the exact identity of the reference"; "more guidance means
  more adherence to the map"; "two controls that were trained apart always add cleanly".
- **Sources.** https://arxiv.org/abs/2302.05543 ; https://arxiv.org/abs/2302.08453 ;
  https://arxiv.org/abs/2308.06721 ; https://arxiv.org/abs/2404.07987 ;
  https://arxiv.org/abs/2312.06573 ; https://arxiv.org/abs/2411.15098 ;
  https://github.com/lllyasviel/ControlNet/blob/main/docs/faq.md ;
  https://huggingface.co/docs/diffusers/using-diffusers/controlnet ;
  https://huggingface.co/docs/diffusers/using-diffusers/ip_adapter
- **Depth.** Full.
- **Review focus.** The gradient argument and its exact condition; claims against the seed spread;
  the overlap's baselines; what the lock does and does not guarantee; no claim that 8 × 8 results
  carry to photographs.

## Hurdle map

| Hurdle | What the learner may think | Treatment |
| --- | --- | --- |
| Why words do not place things | A longer prompt would do | ConditionFigure: five fours, their maps, prompt-only samples and their overlap |
| Where the copy attaches | It replaces or wraps the model | WiringFigure: locked, copied and joined parts of the real small network |
| Zero initialisation | Zero weights never train | Two partial derivatives, a hand update, ZeroLab (three starts), autograd and the real network in `zero_conv.py` |
| What the lock buys | It must score best everywhere | CompareLab with seed ranges, digits inside and outside the pairs, and the map-off test |
| Adapter against copy | Same thing, smaller | AdapterFigure: no x_t input, runs once |
| Decoupled attention | Appending tokens is equivalent | Hand numbers, AttendLab (two softmaxes or one), measured comparison of both |
| Strength and guidance | One dial for "stronger" | StrengthLab: strength × guidance × agreeing or contradicting prompt |
| Several controls | They average | CombineLab: half maps from the same or another digit |

Omitted drawing: a separate picture of diffusers' classes; the program's printed checks carry it.

## Canonical treatment coverage

ControlNet paper: equations 1–3 (§2), zero convolution gradient (§3, from the FAQ), the U-Net
wiring (§2), prompt dropping and sudden convergence (§11), guidance resolution weighting and guess
mode (§10), composition (§9), ablation of the zero start (§5, own measurement). T2I-Adapter: four-scale
addition, one run per image, weighted composition, time-step sampling (§6, §8). IP-Adapter:
decoupled attention, projection tokens, scale, simple adapter comparison, limits (§7). Later
systems: ControlNet++, ControlNet-XS, OminiControl (§11). Left out: Uni-ControlNet, GLIGEN,
training recipes for detectors, InstantStyle's per-layer scales, subject fine-tuning (named only as the
alternative for exact identity).

## Claim ledger (all read 22 December 2026)

| Claim in the lesson | Source and place |
| --- | --- |
| Datasets for specific conditions about 100K; LAION-5B behind Stable Diffusion | ControlNet, introduction (ar5iv text of 2302.05543) |
| y_c = F(x;Θ) + Z(F(x + Z(c;Θz1);Θc);Θz2); 1 × 1, weight and bias zero | ControlNet §3.1, eq. 2 |
| Copy of 12 encoder blocks and the middle; outputs to 12 skips and the middle; small encoder from 512 to 64 | ControlNet §3.2; diffusers 0.35.2 `ControlNetModel` source and bridge output |
| Half of the prompts emptied; sudden convergence usually within 10K steps | ControlNet §3.3, fig. 4 |
| Gradient of a zero convolution | ControlNet repository, docs/faq.md; re-derived and checked with autograd |
| Several controls added directly | ControlNet §3.4; bridge output |
| Gaussian instead of zero start drops performance to about that of ControlNet-lite | ControlNet §4.2, fig. 8 |
| T2I-Adapter: four scales, addition, weighted sums; 77M, 18M, 5M; encoder 17.36 vs both 18.08; more training at noisy steps | T2I-Adapter (ar5iv 2302.08453) §3.3 and experiments |
| ControlNet 361M | ControlNet-XS and IP-Adapter table 1; bridge output |
| Decoupled cross-attention, same Q; K′, V′ initialised from K, V; 4 tokens; ~22M; λ = 1 in training | IP-Adapter §3.2.2, eq. 5 |
| CLIP-I 0.828 vs 0.648 (T2I-Adapter style) and 0.616 (ControlNet shuffle), COCO2017 validation | IP-Adapter table 1 |
| Decoupled better than the simple adapter | IP-Adapter §4.4.1, fig. 10 |
| Similar content and style, not a guaranteed identity | IP-Adapter, conclusion |
| ADE20K mIoU 32.55 / 12.61 / 43.64; one-step reward | ControlNet++ (2404.07987v4) |
| 55M vs 361M; FID 16.36 vs 19.01 (depth), 15.13 vs 21.18 (edges); zero convolutions kept; random start | ControlNet-XS (2312.06573) |
| Condition tokens, shared/shifted positions, about 0.1% of a 12B model | OminiControl (2411.15098v6) |
| Defaults: control on both guidance halves; guess mode logspace 0.1–1; control_guidance_start/end | diffusers 0.35.2 source; guess-mode factors printed by the bridge |
| `load_ip_adapter`, `set_ip_adapter_scale`; model ids in the unrun listing | diffusers IP-Adapter and ControlNet guides |

## Programmes

Written for this lesson; `ddpm_core.py` and `ldm_core.py` are byte copies of the DDPM and latent
diffusion lessons' files. See `public/learn-code/controllable/README.md`.
