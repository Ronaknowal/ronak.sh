# Energy-Based Models: research record

Topic id `energy-based-models-ebms`, Generative Models module. New lesson, revision 1, full mode.
Author record; not an independent review. Sources read 22 and 23 December 2026.

## Drafted blueprint (no catalogue blueprint existed)

**Drafted by the lesson author** from the lesson-authoring skill, the primary sources below and the
coordinator's topic points, in the plan fields of `cross-domain-expansion.js`. No shared curriculum
file was edited.

- **Title / level / depth:** Energy-Based Models; advanced; core.
- **Summary:** Turn a list of energies into probabilities, train energies with and without sampling
  where the true density is known, and tell a learned density from a sampler that only looks right.
- **Prerequisites (exact catalogue titles):** Generative Modelling: Density, Likelihood & Sampling;
  Score-Based Models & SDEs; Monte Carlo Methods (MCMC, Metropolis-Hastings, HMC, NUTS);
  Boltzmann Machines & Restricted Boltzmann Machines (RBM) (linked for section 6); GAN Fundamentals
  (linked for section 8).
- **Outcomes:** (1) turn energies into probabilities and say which questions need Z; (2) say why Z
  blocks likelihood training; (3) derive and compute the data term and the model term; (4) sample with
  Metropolis's rule and Langevin steps and explain unmixed chains; (5) name four places to start the
  chains and what each can hide; (6) explain CD and persistence on an RBM with exact loss;
  (7) train with score matching, denoising and noise contrast, and say what each cannot see;
  (8) find an energy in a denoiser, a classifier and a discriminator; (9) combine energies and say when
  a constant matters; (10) judge where energies are useful.
- **Sequence:** the lesson's sections 1 to 11 in order.
- **Visual question and lab:** "Do the chains show what the energy learned?" (ChainsLab: learned
  density with chains at seven lengths, eight training rules). Also StripLab, TermsLab, NoiseLab,
  ComposeLab.
- **Practice and success criterion:** seven tasks with other energies, chains and noise; success is
  every number reproduced and the failing condition named before the program is run.
- **Misconceptions:** an energy is a probability; a falling data energy means learning; samples from
  data-started chains prove the energy; persistent chains are always better than CD-1; rebuilding error
  tracks likelihood; score matching learns group weights; a classifier already contains a model of its
  inputs; energies can always be mixed without their constants; a GAN critic is a log-density.
- **Sources (URLs):** in the claim ledger.
- **Review focus:** signs of the gradient and of the slopes; which numbers are exact; one-change
  comparisons in section 6; what the plane results do and do not show; the wording of paper results.

## Hurdle map with visual decisions

| Hurdle | Representation |
| --- | --- |
| Energy to probability; only differences matter | StripLab: eight bars, energies beside them, "add 5" |
| Why the model term is needed | TermsLab: energy curve and both densities, data term alone against both |
| Chains can hide the learned density | ChainsLab: shaded density with 300 chains on top |
| What each rule learns | RulesFigure: six maps on one brightness scale; tables |
| Is the wrong share due to the gap? | `narrow_gap.py`: the same training with the crescents closer, five seeds |
| Long runs of CD and persistence | BarsFigure, BarsLossFigure: exact loss with seed ranges over the rebuilding error |
| Choice of noise | NoiseLab: densities, best classifier, expected error of log Z |
| Same softmax, other energy | LogitsFigure |
| Does the logit level mean anything? | DigitChainsFigure |
| When a constant matters | ComposeLab |

## What standard treatments cover, and choices made here

- Covered: everything in Song and Kingma's tutorial except sliced score matching, Stein discrepancies
  and adversarial training, which are left out; diffusion recovery likelihood is not covered.
- Added: exact checks. The plane, the bars and the strips are small enough to compute Z, so each rule
  is scored by its density and not by its samples.
- The RBM lesson already builds the model, block sampling, CD and PCD and trains on digits. Section 6
  uses another data set and one question: what happens in a long run.
- Notation: E energy, p = exp(-E)/Z, c for the free constant, eta for the Langevin step with noise
  sqrt(eta), as in the score-based models lesson.

## Coverage of the coordinator's topic points

| Point | Where |
| --- | --- |
| energy as unnormalised log-density, by hand | 1 |
| partition function, why it blocks likelihood | 2 |
| data term minus model term | 3 |
| Langevin and MCMC, short and unmixed chains | 4, 5 |
| contrastive divergence, persistent chains, RBM | 5, 6 |
| score matching, denoising, noise contrast | 7 |
| diffusion scores, JEM, GAN critics | 8, 9 |
| composing energies | 10 |
| uses and failures | 11 |

## Claim ledger

| Claim | Source and place read |
| --- | --- |
| Gradient of log Z, three families of training, their links | Song and Kingma, https://arxiv.org/abs/2101.03288 v2 (17 Feb 2021), eq. 1-6, 18-29 |
| Product of experts; CD and its neglected term | Hinton, TR 2000-004, https://www.cs.toronto.edu/~hinton/absps/tr00-004.pdf, first five pages read as images |
| Persistent chains; small rates; rate falling to zero; better exact likelihood than CD-1 on MNIST with 25 hidden units | Tieleman 2008, https://www.cs.toronto.edu/~tijmen/pcd/pcd.pdf, sections 3, 4.5, Figures 1-2 |
| Likelihood can fall steadily under CD and PCD; rebuilding error does not show it; weight decay can help | Fischer and Igel 2010, abstract only; not open access |
| Score matching objective, conditions, consistency | Hyvarinen 2005, JMLR 6, Theorems 1-2, Corollary 3 |
| Denoising score matching | Vincent 2011, as derived in the score-based models lesson; paper not opened here |
| NCE; the constant as a parameter; noise must cover the data; asymptotic variance | Gutmann and Hyvarinen 2012, JMLR 13, section 1, Theorems 1-3, section 2.4 |
| Blindness to weights of separated groups | Zhang and colleagues 2022, https://arxiv.org/abs/2209.07396 v3, section 2 |
| Short runs as a generator | Nijkamp and colleagues 2019, https://arxiv.org/abs/1904.09770 v4 |
| Long runs of earlier image energies oversaturate; 2-D version | Nijkamp and colleagues, https://arxiv.org/abs/1903.12370 v4, abstract, Figures 2, 3, 6, sections 2.3, 4 |
| Kept chains with 5% restarts; FID 40.58 single unconditional; detection better than other likelihood models | Du and Mordatch 2019, https://arxiv.org/abs/1903.08689 v6, sections 3.2, 4, table read against its column order |
| Logits as energy; 92.9%; 95.8% for the baseline (4.2% error), 6.4% error without batch normalisation; divergence and restarts; calibration, robustness | Grathwohl and colleagues 2020, https://arxiv.org/abs/1912.03263, eq. 5-8, Tables 1 and 3, sections 5-6, appendix H |
| Discriminator correction; Inception Score 8.22 to 9.09 | Che and colleagues 2020, https://arxiv.org/abs/2003.06060 v3, Theorem 1, experiments |
| Conjunction, disjunction, negation | Du, Li and Mordatch 2020, https://arxiv.org/abs/2004.06030 v3, section 3.2 |
| Summed scores are not the score of a blurred product; repair with chain steps | Du and colleagues 2023, https://arxiv.org/abs/2302.11552, eq. 8-12, HTML copy |
| FID 3.34, 8.61, 3.68, 2.45; two phases | Balcerak and colleagues 2025, https://arxiv.org/abs/2504.10612 v5, Table 1, HTML copy; the authors' own table |
| Energies need not be normalised; wide sense of "energy-based" | LeCun and colleagues 2006, NYU copy, sections 1 and 1.3, partial read |
| Log Z error formula in the noise lab | derived from Gutmann and Hyvarinen Theorem 3 with one unknown constant and equal sample sizes: n var = 1/I - 2, I = integral of pq/(p+q); checked by 400 simulations |

All measured numbers come from the `.stdout.txt` files in `public/learn-code/ebm/`, or from
`src/learn/data/ebm-models.js` for the labs.
