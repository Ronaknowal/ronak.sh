# Image & Video Editing with Generative Models: research record

Topic id `image-video-editing-with-generative-models-inpainting-instructpix2pix`. New lesson,
revision 1, full mode. Author record; not an independent review. Sources read 22 December 2026.

## Blueprint (drafted here; no catalogue blueprint exists)

I drafted this blueprint with the plan fields of
`src/learn/data/curriculum/cross-domain-expansion.js`. No shared curriculum file was edited.

- **Title.** Image & Video Editing with Generative Models: Inpainting, InstructPix2Pix
- **Level.** Advanced.
- **Summary.** Change part of an existing picture or clip with a diffusion model and keep the rest:
  partial noising, filling a mask, inversion, shared attention maps, instruction-trained editors,
  consistency between frames, and a two-sided measure of every edit.
- **Prerequisites** (exact catalogue titles): "Diffusion Forward/Reverse Processes & DDIM Sampling",
  "Classifier-Free Guidance (CFG)", "Latent Diffusion & Stable Diffusion" (cross-attention).
- **Outcomes.**
  1. State for an edit what must change and what must stay, and score both with baselines.
  2. Choose a noising strength and explain the trade-off from the share of the source that survives.
  3. Fill a mask with an unmodified model, compute on two pixels why the fill does not fit, and say
     what resampling and mask training change.
  4. Invert a picture with DDIM and explain by hand why guidance breaks the reconstruction and how
     null-text tuning repairs it.
  5. Reuse cross-attention maps to change one word and choose how long to share them.
  6. Explain how InstructPix2Pix makes its training pairs, and compute and set its two scales.
  7. Measure flicker in an edited clip and compare ways to tie frames together.
- **Sequence.** Two halves of an edit → partial noising → replacement → seams and resampling → mask
  input → inversion → attention maps → instructions → video → measuring → library → practice.
- **Visual.** Type: "edit trade-off explorer". Question: "Which method makes the edit at the least
  cost to the rest?" Interaction: change each method's dial, look at source and result side by side,
  and read share edited against change of the kept half.
- **Practice.** Task: what survives the noise by hand; clean pixels pasted into a noisy picture; one
  inversion step up and down with guidance; two-scale special cases; pick the method; read scores;
  run an instruction that asks for no change. Success: numbers reproduced, and each explained by
  what the model saw in training or by what the two measures can and cannot see.
- **Misconceptions.** "Known pixels kept exactly means the fill fits"; "more sampling steps remove
  seams"; "inversion gives the exact noise"; "guidance only sharpens, so it cannot hurt a
  reconstruction"; "a high CLIP score means a good edit"; "the same noise in every frame gives a
  steady video"; "InstructPix2Pix learned from human edits".
- **Sources.** https://arxiv.org/abs/2108.01073 ; https://arxiv.org/abs/2201.09865 ;
  https://arxiv.org/abs/2206.04119 ; https://arxiv.org/abs/2208.01626 ;
  https://arxiv.org/abs/2211.09794 ; https://arxiv.org/abs/2211.09800 ;
  https://arxiv.org/abs/2310.01506 ; https://arxiv.org/abs/2307.10373 ;
  https://huggingface.co/docs/diffusers/using-diffusers/inpaint
- **Depth.** Full.
- **Review focus.** Claims against the lesson's own tables; what the two-pixel result does and does
  not prove; the generated-pairs comparison; no claim that 8 × 20 strips carry to photographs.

## Hurdle map

| Hurdle | What the learner may think | Treatment |
| --- | --- | --- |
| An edit is a trade | A good picture is a good edit | TaskFigure, two measures and their baselines, the same plot in every lab |
| Strength | A quality setting | Share of the source left in the start, StrengthLab with two guides |
| Replacement loop | The model sees the clean known pixels | ReplaceFigure, one pixel by hand, exercise 2 |
| Seams | Caused by a weak model or few steps | TwoPixelLab with an exact model; `two_pixels.py` |
| Inversion | Exact, and guidance is harmless | One pixel by hand, InvertLab, exercise 3 |
| Attention maps | Abstract weights | MapsFigure from the lesson's own model, AttentionLab |
| Two scales | One guidance dial twice | Formula, one pixel by hand, ScalesLab, exercise 4 |
| Flicker | Good frames make a good clip | VideoLab with known motion |

Omitted drawing: the data pipeline of InstructPix2Pix as boxes; the numbered list and the drawing of
four generated pairs carry it.

## Canonical treatment coverage

SDEdit: §2. RePaint: equation 8, resampling, more steps against resampling: §3, §4. Trippe et al.:
§4. GLIDE and Stable Diffusion inpainting: §5. DDIM inversion, null-text inversion: §6. Prompt-to-Prompt
word swap: §7; refinement and re-weighting named. InstructPix2Pix: pairs, filters, dropout, two scales,
limits: §8. Text2Video-Zero, Tune-A-Video, TokenFlow: §9. PIE-Bench and directional similarity: §10.
Left out: per-picture fine-tuning (Imagic, DreamBooth-style methods), dragging, GAN inversion,
personalisation, audio and 3D editing. The survey (2402.17525) was used to check this choice.

## Claim ledger (all read 22 December 2026)

What was opened: the ar5iv or arXiv HTML text of each paper through a page-reading tool that answers
questions about the page (long pages: the first 100,000 characters unless stated), and the diffusers
0.35.2 source on this machine. "Abstract" marks papers of which only the abstract page was read.

| Claim in the lesson | Source and place |
| --- | --- |
| Realism rises and faithfulness falls with t0; 0.3 to 0.6 works well | SDEdit 2108.01073 |
| Replacement step; disharmony is not removed within the step; resampling by j steps, r times; T = 250, j = 10, r = 10 | RePaint 2201.09865 eq. 8, §4.2 |
| Slowing down 0.168, 0.167, 0.179, 0.161 against resampling 0.148, 0.142, 0.134 (LPIPS) | RePaint table 2 |
| Replacement has an error no better model removes; two normal variables, grows with correlation | Trippe et al. 2206.04119 §4.1, prop. D.1, cor. D.2 |
| Filling as conditional sampling, two approximations | Score SDE 2011.13456 app. I.2 |
| Replacement sees only the noised context, edge artefacts; mask and masked image as extra inputs, zero start | GLIDE 2112.10741 §4.3 |
| 5 extra channels, zero start, 440k steps, generated masks, 25% mask everything | Model card stable-diffusion-inpainting |
| Latent blending, lossy decoder, thin masks | Blended Latent Diffusion 2206.02779 §4 |
| Inversion error falls with steps | DDIM 2010.02502 §5.4, table 2 |
| Pivot with w = 1, tuned empty embedding per step, 10 inner steps, 50 steps, about a minute on an A100 | Null-text inversion 2211.09794 |
| Old prompt in the place of the empty one, no tuning; PSNR 23.38 against 26.11 for null-text tuning | Negative-prompt inversion 2305.16807 §3.4, table 1 (opened 22 December) |
| M V with old M and new V; shared for the first, noisy part; refinement, re-weighting | Prompt-to-Prompt 2208.01626 §3, alg. 1 |
| Mask from the difference of two noise predictions | DiffEdit 2210.11427 §3.2 |
| 700 examples, 454,445 pairs, 100 draws per caption pair, CLIP filters, up to 4 kept; dropout 5/5/5%; eq. 3; ranges 1 to 1.5 and 5 to 10; limits | InstructPix2Pix 2211.09800 |
| 10K+ hand-made triplets; fine-tuning on them improves the model | MagicBrush 2306.10012 |
| 10 million examples, 16 tasks | Emu Edit 2311.10089 |
| Source tokens joined to the sequence | FLUX.1 Kontext 2506.15742, abstract |
| Moved latents, attention to the first frame, used with InstructPix2Pix | Text2Video-Zero 2303.13439 §3.3 to §3.5 |
| Attention to the first and the previous frame | Tune-A-Video 2212.11565 |
| Keyframes edited together, features carried; warp errors 3.0 against 11.3 (PnP per frame) | TokenFlow 2307.10373 table 1 |
| 700 images, 10 edit types; background PSNR 17.87 (DDIM inversion), 27.03 (null-text), 27.22 (direct) | Direct Inversion 2310.01506 table 1 |
| Directional CLIP | StyleGAN-NADA 2108.00946 §4.1, eq. 2 |
| Defaults, strength to steps, visited steps, guidance line, channel counts | diffusers 0.35.2, printed by the bridge |
| White is repainted, blur, overlay | diffusers inpainting guide |

## Programmes

Written for this lesson; `ddpm_core.py` is a byte copy of the DDPM lesson's file. See
`public/learn-code/gen-editing/README.md`.

## Results against expectation (all measured on 22 and 23 December 2026)

- Null-text tuning hardly helps this base model: 0.154 to 0.141 at s = 4. The empty prompt is one token,
  so its attention is constant over positions. Negative-prompt inversion was added because it does work here.
- Inverted noise has standard deviation 0.69 to 0.77, not 1.
- Prompt-to-Prompt map sharing changes little here (0.027 to 0.023), because shared noise already keeps
  the layout. The attention mask does show an effect (0.080 to 0.000 at threshold 0.3).
- The mask-trained model (2,000 updates) does not beat replacement or resampling.
- Generated pairs train as good an editor as perfect pairs in this world.
- "Make left three" on a three redraws the digit (0.274): exercise 7.
- Noising and denoising carried frames makes the clip worse, not better.
- Carried video frames are misread because the reader never saw digits so far to the right, not because the picture
  breaks: 39 of 200 at two columns, 38 with wrapped ink cut off, 2 after moving the ink back to column 2.
- The 0.3 attention threshold held on two other draws of 200 scenes (98.0%, 98.5%).
