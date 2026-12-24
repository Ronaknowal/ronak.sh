# Video Generation Architectures & Training: research record

Topic id `video-generation-architectures-training`. New lesson, revision 1, full mode. Author record; not
an independent review. Sources read 23 December 2026.

## Blueprint (drafted here; no catalogue blueprint exists)

I drafted this blueprint with the plan fields of `src/learn/data/curriculum/cross-domain-expansion.js`.
No shared curriculum file was edited.

- **Title.** Video Generation Architectures & Training
- **Level.** Frontier (as in the catalogue).
- **Summary.** Turn a latent image generator into a video generator: shapes and tokens of a clip, causal
  video autoencoders, attention over space and time, inflation of image models, training at scale, long
  clips, and evaluation that counts consistency and motion.
- **Prerequisites** (exact catalogue titles): "DiT (Diffusion Transformers)", "Latent Diffusion & Stable
  Diffusion", "Rectified Flow & Flow Matching", "Self-Attention & Multi-Head Attention". Helpful:
  "Classifier-Free Guidance (CFG)".
- **Outcomes.**
  1. Compute latent frames, tokens and block cost from frames, size, compression and attention rule.
  2. Say which frames a latent frame of a causal autoencoder can depend on, and why frame 1 is apart.
  3. Compare full, alternating, causal and windowed attention by cost and by reach.
  4. Explain how an image model is inflated without changing its pictures at the start.
  5. Explain clip selection, captions, buckets, joint image training, the noise shift and image conditioning.
  6. Explain how a clip is extended and measure how errors build up.
  7. Judge clips by consistency and motion together, next to real clips, and name what FVD misses.
- **Sequence.** Two demands on a clip → shapes and tokens → autoencoder → attention and cost → inflation →
  experiment at equal budget → training at scale → long clips → evaluation → published systems → practice.
- **Visual.** Type: "space-time token and cost explorer". Question: "What does a clip cost, and which frames
  can influence which?" Interaction: change frames, size, compression and attention; read tokens, cost and
  the frame-to-frame map.
- **Practice.** Token count and pair share; a causal encoder on a live camera; a misleading comparison;
  composed shifts; reach of a window; clips played backwards. Success: numbers reproduced and each explained.
- **Misconceptions.** "Low flicker means a good video"; "causal autoencoder means causal transformer";
  "alternating attention can compare any two tokens directly"; "FVD measures motion"; "more tokens only
  cost proportionally more"; "closed systems' architectures are known".
- **Depth.** Full.
- **Review focus.** Equal-budget claims against the tables; the limits of a toy world; what is published
  about named systems.

## Scope decisions and overlap

| Topic | Taught elsewhere | Treatment here |
| --- | --- | --- |
| Patchify, adaLN-Zero, block cost | DiT | Named and linked; one sum reused with a third axis |
| Autoencoder training, latent scaling | Latent Diffusion | Linked; only what time adds |
| Velocity target, Euler sampling | Flow Matching | Linked; the resolution shift is explained here because more tokens cause it |
| Guidance | CFG | Linked; only the static-video effect of guidance on the past |
| Flicker of edited clips | Image & Video Editing, section 9 | Linked; here the motion is measured too, and clips are generated |
| FID, sample size, asking people | Evaluation Metrics | Linked; only what is new for clips |
| Visual tokens for understanding, tubelets | Multimodal Tokenization, section 9 | Not repeated; here tokens come from a causal autoencoder and serve generation |
| Distillation to few steps | Consistency Models | Linked at the end and where fast causal models depend on it |
| Sora | Landmark entry `sora` (planned) | Linked with "(planned)", not described |

Topic note (2026-12-23, "Scope after the overlap review"): followed. The named systems Runway Gen-3,
Kling and Wan are covered in section 10 as far as they are published, both modules are served by one text
without reference to a neighbouring lesson, and Sora stays separate. The note file itself was not edited.

Changes against the requested points: none dropped. Added from research: the content bias of FVD rebuilt in
miniature, and the shift argument with its assumption, because both correct common misunderstandings.
Left out at first without a reason: audio. Since the recheck of 23 December 2026 a marked deeper part of section 7 covers sound and
picture generated together (LTX-2, with MiniMax-H3 as the contrast), because the newest open families do it. Codecs belong to
Audio Synthesis Fundamentals and any-to-any models to their own lesson, both linked with "(planned)". Still left out: camera and pose control, sampling caches, super-resolution cascades
beyond a mention, reinforcement-learning stages beyond a mention, U-Net era models in detail.

## Hurdle map

| Hurdle | What the learner may think | Treatment |
| --- | --- | --- |
| Consistency | Steady means good | ClipFigure with a frozen clip; three measures with real values |
| Shapes | Frames and latent frames are the same | PipelineFigure with one clip's numbers; FlowCheck |
| Patch to token | A token is a slab, or keeps its place by itself | PatchFigure: one 1 × 2 × 2 patch, its place in the list, its frame, row and column |
| Causal | A property of the whole model | CausalLab for the autoencoder, AttentionLab for the transformer |
| Alternating attention | Two blocks equal one full block | Reach against direct comparison, head example, DetourFigure |
| Cost | Attention is always the bottleneck | Two-part sum, BudgetLab, share of pairs in the readout |
| Inflation | New layers must hurt pictures | One value by hand with a gate, InflateFigure, identity in the experiment |
| Shift | A magic constant | Constant-picture argument, ratio form, ShiftLab |
| Error build-up | A longer clip needs only more calls | LevelsFigure, RolloutLab with the true continuation |
| FVD | Sees everything a viewer sees | Same Fréchet distance in two readers' features |

## Claim ledger (all read 23 December 2026)

What was opened: arXiv abstract or HTML pages, project pages and repositories through a page-reading tool
that answers questions about a page (long papers: only the parts that the tool returned, often the first
100,000 characters), the saved text of the diffusers Wan page, and the diffusers 0.35.2 source on this machine.

| Claim in the lesson | Source |
| --- | --- |
| Latent [1+T/4, H/8, W/8] with 16 channels; first frame only compressed in space; feature cache with chunks of at most 4 frames; patches (1,2,2); full attention; text by cross-attention; stages 256 pictures, 192, 480, 720; image conditioning by empty frames, mask, zero start; 1.3B width 1536, 30 blocks; 14B width 5120, 40 blocks | Wan 2503.20314 and the Wan 2.1 repository |
| Two networks for high and low noise, 27B in total, 14B active; 5B model with 4 × 16 × 16; 28 July 2025 | Wan 2.2 repository |
| flow_shift 5 for 720-line and 3 for 480-line clips | diffusers Wan page |
| Causal convolutions with padding before the clip, separate first frame, pictures as one-frame clips | MAGVIT-v2 2310.05737 |
| Flicker 93.2 for the image baseline, 86.3 for the chosen variant; head example for full attention; packing; clips with minimal change score higher | CogVideoX 2408.06072, table 1 and figure 5 |
| 4 × 8 × 8, 16 channels; full attention; four training sets (256, 360, 540, 720 lines) from ever stricter filters and a fifth of about 1M clips chosen by people (section 3.1); structured captions; buckets by duration and aspect ratio with maximal batch; shift 7 for 50 steps, 17 below 20; first-frame token at timestep 0 | HunyuanVideo 2412.03603 |
| 8.3B, 4 × 16 × 16, 32 channels, sparse attention, separate super-resolution | HunyuanVideo 1.5 2511.18870 |
| 8 × 32 × 32, 128 channels, 1:192; decoder does the last denoising step; full attention; 1.9B; shift by token count; per-token timestep; 5 s in about 2 s on an H100 | LTX-Video 2501.00103 |
| 8 × 8 × 8; 73,728 tokens; 30B; full attention; pictures first, then joint; FVD-like measures did not agree with raters | Movie Gen 2410.13720 |
| Shift from the constant-picture argument, sqrt(m/n), 3.0 at 1024² after human preference | Stable Diffusion 3 2403.03206 |
| FVD about 202 to about 58 with eight extra pictures per clip | Video Diffusion Models 2204.03458, table 4 |
| Frozen image layers with learned mixing; frozen base with zero-initialised motion module; all layers trained, 580M to 152M clips, cuts give about four times the clips, filters on optical flow, on-screen text, text-image match and aesthetics (cuts compared with those in the metadata) | Video LDM 2304.08818; AnimateDiff 2307.04725; Stable Video Diffusion 2311.15127 |
| Independent noise per frame, history shown with a little noise, long rollouts where baselines diverge | Diffusion Forcing 2407.01392 |
| High history guidance (scale 3 and above) gives nearly static clips | History-guided video diffusion 2502.06764, section 6.3 |
| Block-causal student, 9.4 frames per second, first output after 1.3 s; its full-attention teacher takes 219.2 s for 10 s of video, CogVideoX-5B 208.6 s (table 3) | CausVid 2412.07772 |
| Training on the model's own outputs with a cache, 17 frames per second on one H100, degradation beyond the training length | Self Forcing 2506.08009 |
| Fixed context size, endpoints first against drifting | FramePack 2504.12626 |
| FVD definition and agreement with raters | 1812.01717 |
| Blur: +3.6% (FaceForensics), +35.7% (Sky). Elastic warping: +51.3%, +123.5% (appendix, table 5). Frozen clips cut FVD by 32% to 55% (table 2) | 2404.12391 |
| More than 4,000 clips to settle; features not Gaussian | Beyond FVD (JEDi) 2410.05203 |
| 16 dimensions, dynamic degree | VBench 2311.17982 |
| Bodies, physics, common sense | VBench-2.0 2503.21755 |
| Gen-3 Alpha: videos and images jointly, dense captions, 17 June 2024 | Runway research page |
| Kling: diffusion transformer, own 3D VAE for joint compression in space and time, full attention, two minutes, 30 fps, 1080p, 10 June 2024 | Kuaishou press release (PR Newswire through ycharts.com) |
| Kling-Omni: transformer with a vision-language model, windowed super-resolution, 150 calls to 10 | 2512.16776 |
| LTX-2: 6 January 2026; two streams, 14B and 5B (abstract, section 3.1; the conclusion says 13B and 3B); order of a block; video position in three axes, sound in time only, time alone between the streams; sound tokens of about 1/25 s; argument for joint generation in the introduction, no run without the link found; drift beyond about 20 s, speakers confused | 2601.03233, full text |
| LTX-2 compression 8 × 32 × 32, 128 channels; time counted in seconds for both streams | Lightricks code documentation and configuration; diffusers source `transformer_ltx2.py` |
| LTX-2.3 5 March 2026, LTX-2.5 11 August 2026; 22B; diffusion decoder beside a convolutional one in 2.5. Compression of 2.5 is not on its card, so the table limits the factors to LTX-2 | ltx.io release notes; model cards |
| MiniMax-H3: announced 31 July 2026, weights 3 August 2026; 33B, about 13B in adaLN branches; one stream; 4 × 16 × 16, 24 channels; sparse attention in the last training stage, released code full attention; licence excludes the EU, the UK, South Korea and the USA | model card, licence, minimax.io announcements |
| Runway Gen-4.5, 1 December 2025; Runway's newest own text-to-video model on 23 December 2026; no architecture, size, compression or data stated | Runway research page; developer documentation |
| Kling 4.5 Preview, 14 December 2026; up to 45 s, speech, music, effects; nothing on how it is built | kling.ai blog |
| Wan 3.0, 13 August 2026, as a service; newest general text-to-video weights are Wan 2.2 | Alibaba Cloud blog; Wan-AI on Hugging Face |

Could not be opened: Kuaishou's investor pages and docs.ltx.video refuse automated reading. No date rests on them; the date of
Kling 3.0 is therefore not printed.

"Not published" statements mean: not found in the documents named, on the date read.

## The experiment: settings, and what changed before the reported runs

- World in the reported runs: 8 frames of 8 × 12 pixels, one `load_digits` digit sliding one pixel per frame
  left or right, turning at the edges. Networks: width 64, four adaLN-Zero blocks, patches of 4 × 4, batches
  of 32, Adam 0.002 with warm-up and cosine, average with decay 0.998 corrected for its start at zero.
- **Changed after pilots.** The first design had 12 × 12 frames, eight directions and patches of 3 × 3.
  After 4,000 steps (one seed per network) all networks drew broken digits: the frame reader named the
  asked digit in 38% (full), 52% (alternating) and 62% (one frame at a time) of frames, one-pixel moves were
  51%, 73% and 29%. Ten further pilots tried width, patch side, moves of a whole patch, predicting the clean clip and the
  narrower world. The narrower world with 4 × 4 patches was the only one that learned within the time, so it was
  chosen for all networks. No pilot was used to compare networks in the lesson.
- **Changed after one seed.** The long clips were first planned with 44 frames of 270 digits. After seeing
  seed 1 of the network with a clean past (drawing error 0.008 rising to 0.032) and of the network with free
  levels (0.046 to 0.140), the length was raised to 204 frames and the number of digits cut to 100, to see
  whether the errors stay bounded. Methods, seeds and the two
  measures (place, drawing) stayed the same.
- **Measure added after the results.** The share of lost drawings (difference above 0.213) was added after the full
  204-frame results and strips had been seen, because the mean hid that a few clips fail completely. The threshold is the
  redrawn-digit value that `clip_metrics.py` had already given; no other threshold was tried. The page
  says that this measure came later.
- The half-and-half split of the inflated network, the budget rule, the three seeds and the three noise
  levels of the past were fixed before their runs.
- Baselines: real held-out clips, real training clips, real first frames frozen, the one-frame network
  started from one noise, and for long clips the last real frame held still.
- In eight frames every digit visits the same multiset of places, so the frame distance between two sets of
  clips of the same digits is exactly 0. The lesson says so.

## Practice answers

1. 15 × 1,350 = 20,250 tokens; 52.3%; 3.6%. 2. 14 latent frames; after frame 41. 3. A almost always sets off to the
right: per-clip measures cannot see it, the motion reader's distance can, the frame reader's cannot. Scratch run with 540 real held-out clips all setting
off right, five draws: flicker 0, distance 1, one-pixel 1.000, digit 0.983, frame distance 0.00, motion distance 1,389 to 1,532 (both directions: 0.15 to
6.01). 4. Shift 9; 0.75. 5. w = 2; 199 of 1,681 frame pairs, 11.8%. 6. Run in a
scratch copy: flicker 0, distance 1.00, one-pixel 1.000, frame distance 0.00, motion distance 11.94 (forward 1.51). With
all eight combinations of start and direction equally common, four draws gave forward 1.80, 1.76, 7.66, 2.13 and
backward 0.77, 1.63, 3.71, 1.03.
