# Graph Generative Models (GraphRNN, DiGress, Molecule Diffusion): research record

Topic id `graph-generative-models-graphrnn-digress-molecule-diffusion`, Deep Learning module, section
"Graph Neural Networks", level frontier. New lesson, revision 1, full mode. Author record; not an
independent review. Sources read 17 December 2026 unless stated.

## Scope source and departures

Blueprint: `generativeGraphBlueprints` in `src/learn/data/curriculum/generative-graph-expansion.js`.
Every outcome, sequence step, misconception, the visual question and the practice task is taught
(map below). Departures, with reasons:

- **DDPM prerequisite is not published.** `denoising-diffusion-probabilistic-models-ddpm` has no entry
  in `src/learn/data/lesson-manifest.json` (checked 17 December 2026). The lesson therefore teaches the
  minimal diffusion idea locally (section 4: corrupt in many small steps with a known closed form,
  train a network to predict the clean data, walk back one step at a time) and only for the
  categorical case it needs. The Gaussian forward process for coordinates (section 6) is stated with
  its two numbers α and σ and no derivation. Gap recorded for the coordinator: once DDPM is published,
  section 4 should link its forward-process and reverse-step sections and can shorten.
- **No real molecular dataset.** QM9, MOSES or GuacaMol would need a download. The lesson builds an
  exhaustive toy dataset instead (every connected molecule of 2–5 heavy atoms C/N/O with single and
  double bonds within valence, 3,643 molecules). This mirrors how QM9 was built (an enumeration under
  rules), which makes the QM9 novelty caveat concrete. The page says plainly that the data were
  generated for the lesson.
- **No RDKit.** Not installed; not installed by us. Validity uses a transparent valence-and-connectivity
  rule written in the lesson (`graphgen_common.problems`). An RDKit route (`rdkit_bridge.py`) is
  supplied, written from the RDKit documentation, and labelled as not run, with no output shown. The
  review focus "keep chemical validity checks tool-based" is met by naming the rule as a tool with
  known limits (section 7) and by the RDKit bridge; the page never presents toy validity as chemistry.
- **EDM is not trained here.** An E(3)-equivariant 3D model would add a second large training run. The
  graph-transformer lesson already implements the EGNN coordinate layer that EDM uses (linked, section
  7 of that lesson). This lesson teaches what is new for generation: joint noise on positions and
  types, the zero-centre-of-mass subspace, and bond inference from distances, with a NumPy programme and
  a lab. Recorded as a deliberate boundary.
- **Temporal graphs and link prediction** are owned by their neighbouring lessons and only linked.

## Canonical treatments and coverage check

1. You et al. (2018), GraphRNN, arXiv 1802.08773, HTML v3: §2.1 orderings and p(π)=1/n!, Eq. 3 (p(G)
   as a sum over sequences), Eq. 4 autoregressive factorization with an end token, Eq. 5–7 graph-level
   GRU, GraphRNN-S vs GraphRNN edge-level RNN, §2.3.4 BFS ordering, Proposition 1 and Corollary 1 (M
   bounded by BFS frontier; O(Mn)), App. A.1 (M chosen empirically per dataset), §4.3 MMD on degree,
   clustering and orbit statistics, Table 1.
2. Vignac et al. (2023), DiGress, ICLR, arXiv 2209.14734 HTML v4: §3.1 Eq. 2 transitions on node and
   edge one-hots, closed form with Q̄ = Q¹…Qᵗ, upper triangle noised then symmetrized; §2 uniform
   transitions; §4.1 Eq. 6 marginal transitions, Theorem 4.1, cosine schedule, sparsity argument
   (Fig. 2); Eq. 3 loss = node CE + λ·edge CE; Lemma 3.1 equivariance, 3.2 invariant loss (no graph
   matching), 3.3 exchangeability; Eq. 4–5 reverse step marginalizing over the predicted clean graph;
   §4.2/App. B.2 structural and spectral extra features; Tables 2–4; App. F.2 validity via RDKit
   without correction, QM9 novelty 33.4% with implicit hydrogens; Table 7 size extrapolation; App. F.3
   ~20% of GuacaMol molecules cannot be mapped back to SMILES; Table 6 marginal vs uniform ablation.
3. Hoogeboom et al. (2022), EDM, ICML, arXiv 2203.17003 HTML v2: Eq. 1 and 13–14 Gaussian noise on
   [x, h]; §3.1 zero-centre-of-gravity subspace ("impossible to have a non-zero distribution that is
   invariant to translations"); §3.2 EGNN noise predictor; §3.3 one-hot types with noise, scaled input
   0.25·h; §5.1 bonds from distances and types, App. C bond tables with margins 10/5/3 pm; atom and
   molecule stability definitions; Tables 1–2; App. C caveats ("validity could artificially be
   increased by reducing the number of bonds"; strict bond rules disadvantage 3D models; novelty not
   reported for QM9, citing Vignac & Frossard on QM9 as an exhaustive enumeration; log-likelihoods
   unbounded).
4. O'Bray et al. (2022), Evaluation Metrics for Graph Generative Models, ICLR, arXiv 2106.01098 HTML v3:
   §4 MMD sensitive to kernel and σ ("can therefore lead to an arbitrary ranking of models"), §4.1 no
   inherent scale and not monotone in perturbation, §4.3 any model can rank first with suitable
   parameters, §5 recommendations (report train-vs-test MMD as scale; choose kernel/σ by perturbation
   experiments, not by candidate models).
5. Polykovskiy et al. (2020), MOSES, arXiv 1811.12823 HTML v5, §4: validity by RDKit parser; Unique@k on
   the first k valid molecules; novelty = share not present in the training set; all metrics except
   validity computed on valid molecules.
6. Renz et al., failure modes of molecule generators — paper pages (ScienceDirect, ChemRxiv) refused
   automated access (HTTP 403). Only the authors' code repository README was read
   (github.com/ml-jku/mgenerators-failure-modes): "By just making tiny changes to training set
   molecules we get high scores on the Guacamol benchmark", and the AddCarbon model is the
   distribution-learning experiment. The lesson cites only this README sentence, and its own
   "add a carbon" baseline is the lesson's experiment, not a reproduction of their numbers.
7. Hamilton, Graph Representation Learning (free draft), chapter on deep generative models — named in
   further learning as an alternate explanation; the chapter's section list (graph VAEs, GANs,
   autoregressive models incl. GraphRNN, evaluation) was not re-read in this session beyond its table of
   contents; annotation limited to that.
8. RDKit documentation (rdkit.Chem.rdmolfiles): `MolToSmiles(..., canonical=True)` default.

Headline facts from the canonical treatments and where they sit: the n!/|Aut| ordering count (§2);
BFS ordering and bandwidth M (§3); degree statistics can match while global structure is lost (§3
results, configuration-model baseline); uniform vs marginal noise and sparsity (§4); equivariant
denoiser ⇒ invariant loss ⇒ no ordering or matching (§5); reverse step by marginalizing over the
predicted clean graph (§5); zero-CoM and bonds-from-distances (§6); validity/uniqueness/novelty
definitions, QM9-as-enumeration, MMD kernel sensitivity, copy/edit baselines (§7).

## Seven questions per concept (condensed)

- **Orderings.** Problem: a graph has no first node, but a sequence model needs one. Mechanism:
  n! orderings, n!/|Aut| distinct matrices. Why it matters: p(G) sums p over all sequences that write
  G; intractable for large n. Failure: training on one fixed ordering learns that ordering's
  quirks; uniqueness computed on matrices overcounts. Alternatives: canonical orderings, BFS,
  order-free (equivariant) models. Practice: GraphRNN trains on random BFS orders and reports MMD;
  DiGress avoids orderings.
- **GraphRNN.** Mechanism: graph GRU over S_i, edge GRU over bits. Why: chain rule on sequences.
  Failure: sequence length O(n²) without BFS; long-range dependencies; limited to orderings seen;
  likelihood of G not computed. Implementations: M set empirically; GraphRNN-S independent bits.
- **Discrete diffusion.** Mechanism: Q_t = α I + (1−α) 1 mᵀ; Q̄_t same form with ᾱ. Why marginal: limit
  distribution keeps sparsity; Theorem 4.1. Failure: independent noise per edge, structure only via
  the denoiser; Θ(n²) cost; validity not guaranteed (DiGress 85.7% on MOSES).
- **Equivariant denoiser.** Lemma 3.1–3.3. Failure: an equivariant network cannot by itself break
  symmetry of identical inputs — the noise does; extra features help (cycles, spectra).
- **3D molecules.** Zero-CoM subspace; E(3) via EGNN; bonds post hoc from distances. Failure:
  validity depends on bond rule and margins; atom vs molecule stability gap (98.7 vs 82.0 on QM9).
- **Evaluation.** Validity, uniqueness, novelty, distribution statistics; blind spots: validity can be
  inflated by fewer bonds; uniqueness must compare up to isomorphism; novelty is low on exhaustive
  datasets; copying and tiny edits score well; MMD values depend on kernel and σ and have no scale;
  duplicates across splits leak. Usefulness (synthesizability, properties) is not measured by any.

Misconceptions collected (from the papers' own warnings and the blueprint) and where the lesson meets
them: "a valid molecule is useful" (§7, §8); "matching degree statistics shows global structure" (§3
results, lab §7, practice 7); "uniqueness of adjacency matrices = uniqueness of graphs" (§2, §7 lab
toggle); "high novelty means creativity" (§7 add-a-carbon baseline); "a lower MMD is a better
generator, comparable across papers" (§7); "diffusion noise must be uniform" (§4 lab); "equivariant
means the model ignores node order, so it cannot generate different nodes" (§5).

## Coverage map

| Idea | Decision | Where |
| --- | --- | --- |
| Graph as node-type vector + edge-type matrix | core | §1, AnatomyFigure |
| n! orderings, automorphisms, n!/|Aut| matrices | core | §2, OrderingLab, `graph_orderings.py` |
| p(G) as a sum over sequences | core | §2 equation |
| GraphRNN graph/edge RNNs, S_i, end token | core | §3, GraphRnnFigure, GrowLab |
| BFS ordering and bandwidth M | core | §3, GrowLab, programme |
| GraphRNN results vs baselines, MMD | core | §3, `graphrnn_rings.py`, RingsFigure |
| Minimal diffusion idea (DDPM unpublished) | core, local | §4 |
| Categorical transitions, uniform vs marginal | core | §4, NoiseLab |
| Equivariant denoiser, invariant loss, exchangeability | core | §5, DenoiseLoopFigure |
| Reverse step by marginalizing over clean prediction | core | §5, ReverseFigure, programme |
| Extra structural features | deeper | §5 (degree feature used; cycles/spectra described) |
| 3D coordinates, zero CoM, EGNN | core (EGNN linked) | §6 |
| Bonds from distances, margins, stability | core | §6, BondRuleLab, `coordinates_edm.py` |
| Validity/uniqueness/novelty/distribution, blind spots | core | §7, EvalLab, `evaluate_molecules.py` |
| Leakage via relabelled duplicates across splits | core | §7, programme |
| MMD kernel/σ sensitivity | deeper | §7 |
| Size extrapolation, conditional generation, scaling Θ(n²) | deeper | §8 |
| Usefulness, synthesizability | named limit | §7–8 |
| Graph VAEs/GANs/score-based (GDSS) and newer flow methods | omitted | not read for this lesson; further learning points to a survey chapter |

## Claim ledger

| Claim in the lesson | Source and locator | Verified |
| --- | --- | --- |
| GraphRNN writes S_i, the links of node i to earlier nodes; end-of-sequence token | You et al., Eq. 2, 4 | read |
| p(G) is the sum of p(S^π) over sequences that write G; each ordering equally likely | You et al., §2.1, Eq. 3 | read |
| Graph-level GRU plus edge-level GRU; GraphRNN-S samples bits independently | You et al., Eq. 5–7 | read |
| BFS orderings: fewer sequences; only M entries needed; M set from data | You et al., §2.3.4, Prop. 1, Cor. 1, App. A.1 | read |
| MMD on degree, clustering and orbit statistics | You et al., §4.3 | read |
| Forward process on one-hots; Q̄ product; upper triangle then symmetrize | Vignac et al., §3.1 Eq. 2 | read |
| Marginal transitions; product of marginals optimal prior; sparsity motivation; cosine schedule | Vignac et al., §4.1 Eq. 6, Thm 4.1, Fig. 2 | read |
| Loss = node CE + λ edge CE | Vignac et al., Eq. 3 | read (λ value not read; our λ = 5 is our choice) |
| Equivariant network; invariant loss, no matching; exchangeable samples | Vignac et al., Lemmas 3.1–3.3 | read |
| Reverse step sums over predicted clean categories | Vignac et al., Eq. 4–5 | read |
| QM9 99.0 valid, 96.2 unique; MOSES 85.7/100/95.0; GuacaMol 85.2/100/99.9 | Vignac et al., Tables 2–4 | read |
| QM9 novelty 33.4% with implicit H; validity without correction, RDKit | Vignac et al., App. F.2 | read |
| Joint Gaussian noise on positions and one-hot types | Hoogeboom et al., Eq. 13–14, §3.3 | read |
| Zero-CoM subspace and the reason | Hoogeboom et al., §3.1 | read |
| Bonds from distances and types with margins | Hoogeboom et al., §5.1, App. C | read |
| Atom stability 98.7, molecule stability 82.0 (QM9, EDM); data 99.0 / 95.2 | Hoogeboom et al., Table 1 | read |
| "validity could artificially be increased by reducing the number of bonds"; novelty not reported for QM9 | Hoogeboom et al., App. C, §5.1 | read |
| MMD rankings change with kernel and σ; no inherent scale; report train–test MMD | O'Bray et al., §4, §4.1, §4.3, §5 | read |
| Novelty = share of generated molecules not in training; metrics on valid molecules | Polykovskiy et al., §4 | read |
| Tiny edits of training molecules score high on GuacaMol | Renz et al. code README | README only |
| RDKit MolToSmiles canonical by default | RDKit docs, rdmolfiles | read |

Every number the lesson attributes to the lesson's own programmes comes from their verbatim output
(saved in the session scratch folder and shown on the page). Recomputations of lab numbers are listed
in review.md.
