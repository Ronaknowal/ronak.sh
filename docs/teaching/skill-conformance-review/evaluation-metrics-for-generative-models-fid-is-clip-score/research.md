# Evaluation Metrics for Generative Models (FID, IS, CLIP Score): research record

Topic id `evaluation-metrics-for-generative-models-fid-is-clip-score`, catalogue section "Other
Generative Approaches", level intermediate. New lesson, revision 1, full mode. Author record; not
an independent review. Sources read 22 December 2026.

## Blueprint (drafted here; no catalogue blueprint exists)

I drafted this blueprint. The catalogue lists only the title and level, and no shared curriculum
file was edited. It uses the plan fields of `src/learn/data/curriculum/cross-domain-expansion.js`.

- **Summary.** Score seven image generators, five of them broken on purpose, with the Inception
  Score, the Fréchet distance (FID), KID, precision, recall, density, coverage, a copy check and
  CLIP score; find what each score misses; and write a report that supports a decision.
- **Prerequisites** (exact catalogue titles): "Entropy, Cross-Entropy & KL Divergence" (KL between
  discrete distributions). Used for their generated digits only: "Latent Diffusion & Stable
  Diffusion", "VAE & ELBO". Linked as helpful: "Generative Modelling: Density, Likelihood &
  Sampling" (§6), "VQ-VAE & Discrete Latent Spaces" (§8), "Classifier-Free Guidance (CFG)" (§6),
  "f-Divergences & Integral Probability Metrics" (§6, MMD), "Hypothesis Testing & Confidence
  Intervals" (§7), mode collapse (§1), GAN fundamentals (§9). Linked as planned, no anchors: the
  diffusion-alignment lesson and the CLIP / vision–language lesson.
- **Outcomes.** 1. Compute an Inception Score by hand and name its blind spots. 2. Compute a
  Fréchet distance in one dimension and read its two parts. 3. Explain the b/n excess, extrapolate
  it, and refuse comparisons at different sample counts. 4. State why KID is unbiased and why that
  is not precision. 5. Read precision, recall, density and coverage together. 6. Check for copies
  against held-out data and state which alterations were searched. 7. Use CLIP score with its
  failures in mind. 8. Test an evaluation pipeline on real data. 9. Size a human comparison with
  repeated raters. 10. Write a metric report.
- **Sequence.** What a score can see → Inception Score → FID → sample count and KID → precision,
  recall, density, coverage → copies → prompt agreement and CLIP score → pipeline → people →
  report.
- **Visual.** Type: "metric blind-spot bench". Question: "Which fault does each score miss?"
  Interaction: seven labs. Live: Inception Score from certainty and variety; Fréchet distance of
  two 2-D Gaussians; k-nearest-neighbour balls with four scores; votes with repeated raters.
  Saved: distance against 1/n with separate sample counts; nearest training images with a
  held-out line; CLIP scores of five images.
- **Practice.** Task: a three-class Inception Score; a two-feature Fréchet distance; an
  extrapolation from two sample counts; three unlabelled score sheets; a rater design; a mirrored
  copier; an open report plan. Success: the learner predicts a score's reaction before computing it
  and names what it cannot show.
- **Misconceptions.** "A higher Inception Score means more realistic images"; "FID 0 means equal
  distributions"; "FID is a property of the generator alone"; "unbiased means reliable"; "high
  recall means good coverage"; "a good FID rules out copying"; "a higher CLIP score means the
  prompt was followed"; "600 votes are 600 independent votes".
- **Sources.** The URLs in the claim ledger.
- **Depth.** Intermediate: every score from its definition, run on 8 × 8 digits; published
  weights only for CLIP ViT-B/32.
- **Review focus.** Direction of every bias; comparisons inside the real-data range; that the
  stand-in extractor is named wherever a number could be taken for an FID; CLIP examples presented
  as examples, not rates; practice leaks.

## Scope and departures

- Inception-v3 weights are not on this machine. A 64-unit digit classifier stands in for them; the
  opening, sections 1 and 8 and `data-provenance.md` say so.
- CLIP ViT-B/32 was in the local cache and was run offline. Nothing was downloaded or installed.
- `torchmetrics` is not installed. Its program is on the page marked "not run". Scores were
  checked against scikit-learn and NumPy instead (`library_check.py`).
- No human data were collected. The votes lab computes what a study could conclude, and says so.
- Resizing: on enlarged digits the smoothing resize does more damage than the plain one, the
  opposite of the clean-fid result on photographs. The page reports both and says why.
- KID's cubic kernel compares moments up to the third, so it misses the two-hump case too. This is
  shown rather than hidden; the Gaussian kernel sees it.
- The feature extractor and the copier share the training images. The "real" range in
  `report.py` (lowest to highest of 400 draws) also uses training images. Stated in section 10 and in
  `data-provenance.md`.
- The FID authors' repository says small samples *underestimate* the true FID. Our runs and Chong
  and Forsyth show overestimation; the references note the disagreement.
- Position: the text never says where the lesson sits in a module (coordinator's rule).

## Coverage of the assigned points

| Point | Where |
| --- | --- |
| Gather fidelity, coverage, Fréchet, copy rates without repeating | §1, §5, §6, with links |
| Inception Score and its blind spots | §2 |
| Fréchet distance by hand; Gaussian assumption | §3 |
| Bias, extrapolation, KID | §4 |
| Precision, recall, density, coverage | §5 |
| Memorisation checks | §6 |
| CLIP score and failures; label errors | §7 |
| Preprocessing, extractor, sample count | §8, §4 |
| Human preference studies | §9 |
| Metric report | §10 |
| Saved samples of other lessons | latent diffusion, VAE (all sections); CFG (§7); DDPM, DDIM, flow matching, consistency (§4) |

Anchors are the section numbers and titles; the diffusion-alignment lesson can rely on
`#7-clip-score-does-the-image-match-the-prompt` (with its part "When a score becomes the target"),
`#9-asking-people` and `#10-a-report-that-supports-a-decision`.

## Claim ledger

| Claim | Source | Read |
| --- | --- | --- |
| IS definition, exponential of mean KL | https://arxiv.org/abs/1606.03498 §4 | full text |
| 1 ≤ IS ≤ classes; 9.737 against 10.852 (11.5%); images near 900 | https://arxiv.org/abs/1801.01973 | full text |
| FID formula, last pooling layer | https://arxiv.org/abs/1706.08500 eq. 6 | first 100k characters by the author, the rest by the reviewer |
| FID of the paper uses training images as the reference | same paper | reviewer, round 1 |
| Advice: at least 10,000 images, more than 2,048 | https://github.com/bioinf-jku/TTUR | README |
| KID, cubic kernel, unbiased estimator | https://arxiv.org/abs/1801.01401 | full text |
| Excess of order 1/n, generator dependent; line in 1/n | https://arxiv.org/abs/1911.07023 | full text |
| Improved precision and recall, k = 3, VGG-16 features (network confirmed by the reviewer) | https://arxiv.org/abs/1904.06991 | full text |
| Density, coverage, k = 5, expected coverage about 1 − 1/2^k | https://arxiv.org/abs/2002.09797 | full text |
| CLIP trained on 400 million pairs | https://arxiv.org/abs/2103.00020 | abstract, confirmed by the independent reviewer in round 1 |
| CLIP-S factor 2.5; cosines about 0 to 0.4; prefix “A photo depicts” (reviewer) | https://arxiv.org/abs/2104.08718 | full text |
| 100 × max(cos, 0); 77 tokens | torchmetrics CLIPScore documentation | page |
| Relations 59%, attributes 62%, chance 50% | https://arxiv.org/abs/2210.01936 | full text |
| Detector checks agree with people more than CLIP score, mostly on counting | https://arxiv.org/abs/2310.11513 | page |
| Resizers without smoothing alias; FID above 4 between libraries on real photographs | https://arxiv.org/abs/2104.11222 | full text |
| FID 5.30 to 1.78 by choosing images | https://arxiv.org/abs/2203.06026 | full text |
| Inception features not normal; CMMD; 92.5% preference against FID 21.40 and 18.42 | https://arxiv.org/abs/2401.09603 | full text |
| 41 models, 207,000 judgements, over 1,000 people, no strong metric; DINOv2 | https://arxiv.org/abs/2306.04675 | full text |
| 175 million images, 350,000 prompts, 109 confirmed; better FID with more leakage | https://arxiv.org/abs/2301.13188 | full text |
| 37 papers, 20 with human evaluation, none with agreement | https://arxiv.org/abs/2304.01816 | full text |

Local claims (every score in the text) come from the `*.py.stdout.txt` files, except: practice 6
(run in a scratch copy of `report.py`), the check answer 4.64 and the practice arithmetic (by
hand, checked in Python), lab states (computed with `gen-metrics-models.js` under Node), and the
sentence that generated 1s and 7s fall in the balls of real 8s and 9s (separate check: 13 and 3
generated 1s, 0 and 13 generated 7s).

## Practice answers

1. p(y) = (0.5, 0.375, 0.125), mean KL 0.801, score 2.23, maximum 3. 2. P: 1 + 1 = 2; Q: 0 + 1 = 1.
3. b = 20,000, c = 8.4, 8.8 at 50,000. 4. X copies, Y plays safe, Z scatters. 5. 238 and 48.7% to
61.3%; 455 and 50.4% to 59.6%. 6. IS 5.34, FD 7.49, KID 492, 0.563, 0.419, 0.296, 0.343, 0.002.
7. Open; parts of a strong plan listed.

## Leak check

Practice answers were searched for in all rendered text, drawing labels, code and outputs outside the
practice section, with every program loaded. Two values matched, 0.125 and 1.32; both are unrelated
entries in output tables (a median distance and the end of a Fréchet distance range). No state of the
votes lab shows problem 5's effective counts or intervals.
