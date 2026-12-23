# 3D Generation (Text-to-3D, Score Distillation Sampling): research record

Topic id `3d-generation-text-to-3d-score-distillation-sampling`, Generative Models module. New lesson,
revision 1, full mode. Author record; not an independent review. Sources read 23 December 2026.

## Drafted blueprint (no catalogue blueprint existed)

**Drafted by the lesson author** from the lesson-authoring skill, the primary sources below and the
coordinator's topic points, in the plan fields of `cross-domain-expansion.js`. No shared curriculum
file was edited. The catalogue title is kept.

- **Title / level / depth:** 3D Generation (Text-to-3D, Score Distillation Sampling); frontier; core.
- **Summary:** Optimise a 3D scene from the noise guesses of a frozen 2D diffusion model, derive exactly
  what that update aims for, and measure where it collapses, overshoots or grows a second face.
- **Prerequisites (exact catalogue titles):** Denoising Diffusion Probabilistic Models (DDPM);
  Classifier-Free Guidance (CFG); Score-Based Models & SDEs; Latent Diffusion & Stable Diffusion (only
  for section 10); Evaluation Metrics for Generative Models (FID, IS, CLIP Score) (only for section 12).
- **Outcomes:** (1) name four 3D forms and compute a pixel along a ray; (2) explain why one view leaves
  depth free; (3) derive SDS from the diffusion loss and name the dropped factor; (4) state what SDS
  minimises for an exact critic, and what it does not do; (5) predict the effect of the noise range,
  the weighting and guidance; (6) measure collapse against sampling and held-out data; (7) explain VSD
  and why a group of one is SDS; (8) recognise and test Janus, over-saturation and painted shape;
  (9) compare distillation, reconstruction and 3D diffusion; (10) judge a 3D evaluation.
- **Sequence:** the lesson's sections 1 to 12 in order.
- **Visual question and lab:** "What must the critic know for the back of the head to be a back?"
  (HeadLab). Also CamerasLab, StopLab, ParticlesLab.
- **Practice and success criterion:** seven tasks with other rays, critics and reports; success is every
  number reproduced and each failure matched with a test that could refute it.
- **Misconceptions:** SDS is the gradient of the diffusion loss; SDS samples from the picture model;
  another seed gives another object; more guidance only means better prompt match; a good front view means
  good shape; VSD also removes the effect of guidance; the printed SDS loss shows progress.
- **Sources (URLs):** in the claim ledger.
- **Review focus:** sign and direction of the update; the condition "exact critic"; which head settings
  were chosen by the author; the meaning of the front judge; wording of paper results.

## Hurdle map with visual decisions

| Hurdle | Representation |
| --- | --- |
| How can a picture model make a 3D thing? | GrowthFigure (real run), LoopFigure |
| Forms of 3D output | FormsFigure: one slice, four ways |
| Rendering and its derivative | RayFigure with `one_ray.py` |
| One view leaves depth free | CamerasLab |
| Where SDS stops; noise range; guidance | StopLab: descended curve above the photos' density |
| Collapse on real data | DigitsFigure |
| What a group changes, what it does not | ParticlesLab |
| Camera knowledge and Janus | HeadLab: eight views, front-like ones framed |
| Shape hidden by texture | BoardFigure |

## Overlapping topics

| Topic | What was read | Decision |
| --- | --- | --- |
| Denoising Diffusion Probabilistic Models (DDPM) | sections 5, 6, 8 | link; noising formula restated in one line |
| Score-Based Models & SDEs | sections 1, 2 | link for scores |
| Classifier-Free Guidance (CFG) | all, and its programs | link; same convention for s; blobs and digit network reused |
| Consistency Models & Distillation | section headings and its mention of score distillation | link only; it names adversarial diffusion distillation, does not teach SDS |
| Diffusion alignment | sections 6, 8 | link; gradient into the generator, not into a scene |
| Evaluation metrics | sections 7, 10 | link; only the 3D-specific part here |
| 3D Vision (NeRF & 3D Gaussian Splatting) (planned) | its topic note | owns scene representation from photographs; named "(planned)"; only the compositing sum is taught here |
| Video Generation; Diffusion samplers (planned) | catalogue titles | no overlap |

Topic inventory (`build-curriculum-inventory.mjs --topic`): planned, no blueprint, no destination note. The
one open entry shown is the unassigned bit-manipulation note, which does not concern this topic.

## Coverage of the coordinator's topic points

| Point | Where |
| --- | --- |
| 3D forms, renderer, differentiable rendering | 2, 3 |
| little 3D data; 2D model as critic | 1, 4 |
| SDS: loss, gradient, dropped factor, weighting, residual, guidance; what it optimises | 4, 5, 6 |
| CPU experiment, over-smoothing measured, sampling, VSD repair | 6, 7, 8, 9 |
| Janus, over-saturation, geometry hidden by texture; camera conditioning, multi-view | 9 |
| feed-forward reconstruction, native 3D diffusion | 11 |
| evaluation and limits | 12 |
| lab with timestep range, guidance, views | StopLab, HeadLab, CamerasLab |

## Data decision

Real data: the 8 x 8 digits used by the diffusion lessons. The 3D critic is made data (40 heads, 40 pots)
because no 3D or multi-view data set is on the machine and downloads are not allowed; it makes the critic
exact, so failures cannot be blamed on training.

## Settings chosen after seeing results

- Share of front pictures without directions: 0.75. With a fair share (5/16) and an earlier schedule no
  front appeared. The page shows the sweep (`front_share.py`).
- Share of wrong "back" labels: 0.95, chosen because lower shares gave no clear second face. The page
  says so and shows the sweep.
- Learning rates, steps (600, 2,000, 3,000) and grid size were set in short trials for stable end points.

## Claim ledger

Accessed 23 December 2026. arXiv papers read as HTML copies (arxiv.org/html or ar5iv).

| Claim | Source and place read |
| --- | --- |
| Loss, full gradient, SDS, KL form; unreliable Jacobian at small noise; subtracted noise as control variate; t uniform in (.02, .98); w = sigma squared; guidance weight 100; Imagen 64 x 64; shaded and textureless renders; view words; 15,000 iterations, about 1.5 h, TPUv4 with 4 chips; limits | DreamFusion, https://arxiv.org/abs/2209.14988, eq. 1-4, App. A.4, section 3, discussion |
| CLIP R-Precision L/14: 79.7 colour, 58.5 geometry | DreamFusion, evaluation table |
| Same idea by the chain rule | Score Jacobian Chaining, https://arxiv.org/abs/2212.00774, eq. 10-11 |
| VSD, theorems, SDS as Dirac case, LoRA with camera, CFG 7.5, one particle in comparisons, hours, Janus still possible; 2D FID 90.09 / 68.02 / 66.68 / 47.91 | ProlificDreamer, https://arxiv.org/abs/2305.16213, section 3, App. G-K |
| Janus from preference for typical views and prompt conflict; 29.3% to 68.3% on 41 prompts | https://arxiv.org/abs/2303.15413 |
| Image plus relative camera; Objaverse | Zero-1-to-3, https://arxiv.org/abs/2303.11328 |
| Four orthogonal views, attention across views, about 350K objects, no Janus rate | MVDream, https://arxiv.org/abs/2308.16512 |
| Shape first from normal maps, then material | Fantasia3D, https://arxiv.org/abs/2303.13873, sections 4.2, 4.3 |
| 500M parameters, 730,648 + 220,219 training items, 5 s, blurry hidden sides | LRM, https://arxiv.org/abs/2311.04400 |
| Four views then reconstruction, about 20 s | Instant3D, https://arxiv.org/abs/2311.06214 |
| 64-cubed grid, about 20K active cells, two stages, about 500K assets | TRELLIS, https://arxiv.org/abs/2412.01506 |
| 4B parameters, image input, materials, about 3 s and 17 s on H100 | TRELLIS.2, https://arxiv.org/abs/2512.14692 v1; first 100,000 characters of the HTML read, limitations appendix not read |
| 300 prompts, Spearman .78 against .46, 24.4 and 49.4 | T3Bench, https://arxiv.org/abs/2310.02977 |
| SDS and VSD against samplers by FID | https://arxiv.org/abs/2406.09417 |
| Volume rendering sum; alpha blending of Gaussians | NeRF https://arxiv.org/abs/2003.08934 eq. 3; 3DGS https://arxiv.org/abs/2308.04079 eq. 1-3 |
| 5.85 billion pairs; over 10 million objects | abstracts of https://arxiv.org/abs/2210.08402 and https://arxiv.org/abs/2307.05663 |
| Target trick, defaults 100, .02, .98 | threestudio, stable_diffusion_guidance.py, github.com/threestudio-project/threestudio |
| One-step generator trained with a difference of two scores | Distribution Matching Distillation, https://arxiv.org/abs/2311.18828 v4, abstract |

Checked by derivation and by program, not by citation: the KL identity (`sds_step.py`), group of one equals
SDS, coincidence of stops (`lamp_landscape.py`), target trick (`library_loss.py`).
